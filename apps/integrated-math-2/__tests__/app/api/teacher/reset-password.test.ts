// @vitest-environment node
import { afterEach, expect, it, vi } from "vitest";
import { SESSION_COOKIE_NAME, signSessionToken } from "@math-platform/core-auth";
import { database, invoke } from "../../../helpers/database";
import { POST as reset } from "@/app/api/teacher/reset-password/route";
import { POST as login } from "@/app/api/auth/login/route";

const backend = vi.hoisted(() => ({ run: vi.fn() }));
vi.mock("@/lib/convex/server", async () => ({
  internal: { teacher: await import("@/convex/teacher"), auth: await import("@/convex/auth") },
  fetchInternalQuery: backend.run,
  fetchInternalMutation: backend.run,
}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

async function setup(role: "teacher" | "student" | "admin" = "teacher") {
  const { ctx, db, tables } = database();
  backend.run.mockImplementation((fn, args) => invoke(fn, ctx, args));
  const secret = crypto.randomUUID();
  vi.stubEnv("AUTH_JWT_SECRET", secret);
  const owner = { username: "owner", role, organizationId: "school" };
  const teacherId = await db.insert("profiles", owner);
  await db.insert("auth_credentials", { ...owner, profileId: teacherId, isActive: true });
  const learner = { username: "learner", role: "student", organizationId: "school" };
  // Use IDs in the same format as a request from the app.
  const studentId = "learner1";
  const classId = "math2";
  await db.patch(await db.insert("profiles", learner), { _id: studentId });
  await db.insert("auth_credentials", { ...learner, profileId: studentId, isActive: true });
  await db.patch(await db.insert("classes", { teacherId, archived: false }), { _id: classId });
  await db.insert("class_enrollments", { classId, studentId, status: "active" });
  const token = await signSessionToken({ ...owner, sub: teacherId }, secret);
  const request = (body: unknown = { studentId, classId }) =>
    reset(
      new Request("http://localhost/api/teacher/reset-password", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin: "http://localhost",
          cookie: SESSION_COOKIE_NAME + "=" + token,
        },
        body: JSON.stringify(body),
      }),
    );
  return { request, tables, studentId };
}

function signIn(password: string) {
  return login(
    new Request("http://localhost/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username: "learner", password }),
    }),
  );
}

it("lets the class teacher issue a password that works for student sign-in until replaced", async () => {
  const { request, tables } = await setup();
  const response = await request();
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("no-store");
  const { password } = await response.json();
  expect(Object.values(tables.auth_credentials[1]).includes(password)).toBe(false);
  expect(tables.auth_credentials[0]).not.toHaveProperty("passwordHash");
  const signedIn = await signIn(password);
  expect(signedIn.status).toBe(200);
  expect(await signedIn.json()).toMatchObject({ redirectTo: "/student/dashboard" });
  expect((await request()).status).toBe(200);
  expect((await signIn(password)).status).toBe(401);
});

it("requires the teacher session and the class identifier", async () => {
  const learner = await setup("student");
  expect((await learner.request()).status).toBe(403);
  const { request, studentId, tables } = await setup();
  expect((await request({ studentId })).status).toBe(403);
  expect((await request({ studentId, classId: "missing" })).status).toBe(403);
  tables.auth_credentials[0].isActive = false;
  expect((await request()).status).toBe(401);
});

it("does not issue a password if the enrollment records conflict", async () => {
  const { request, tables } = await setup();
  const enrollments = tables.class_enrollments;
  enrollments.push({ ...enrollments[0], _id: "duplicate", status: "withdrawn" });
  const response = await request();
  expect(response.status).toBe(503);
  expect(await response.json()).not.toHaveProperty("password");
  expect(tables.auth_credentials[1]).not.toHaveProperty("passwordHash");
});

it("applies the same class ownership rule to an administrator", async () => {
  const { request, tables } = await setup("admin");
  expect((await request()).status).toBe(200);
  tables.classes[0].teacherId = "another";
  expect((await request()).status).toBe(403);
});

it.each([
  "inactive student",
  "other organization",
  "staff target",
  "archived class",
  "other owner",
  "withdrawn",
  "not enrolled",
  "mismatched username",
])("prevents a reset for %s", async (scenario) => {
  const { request, tables } = await setup();
  const student = tables.profiles[1];
  const credential = tables.auth_credentials[1];
  switch (scenario) {
    case "inactive student":
      credential.isActive = false;
      break;
    case "other organization":
      student.organizationId = credential.organizationId = "other";
      break;
    case "staff target":
      student.role = credential.role = "teacher";
      break;
    case "archived class":
      tables.classes[0].archived = true;
      break;
    case "other owner":
      tables.classes[0].teacherId = "another";
      break;
    case "withdrawn":
      tables.class_enrollments[0].status = "withdrawn";
      break;
    case "not enrolled":
      tables.class_enrollments.length = 0;
      break;
    case "mismatched username":
      credential.username = "someone";
      break;
  }
  const response = await request();
  expect(response.status).toBe(403);
  expect(await response.json()).not.toHaveProperty("password");
  expect(credential).not.toHaveProperty("passwordHash");
});
