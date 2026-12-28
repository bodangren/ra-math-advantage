import { beforeEach, expect, it, vi } from "vitest";
import { PASSWORD_HASH_ITERATIONS } from "@math-platform/core-auth/constants";
import { hashPassword } from "@math-platform/core-auth/session";
import { POST as manage } from "@/app/api/teacher/classes/route";
import { POST as login } from "@/app/api/auth/login/route";
import * as auth from "@/convex/auth";
import { makeRosterMockCtx, type ProfileRow } from "../../../convex/_helpers/mockRosterCtx";
import type { Id } from "@/convex/_generated/dataModel";

const mocks = vi.hoisted(() => ({
  teacher: vi.fn(),
  mutation: vi.fn(),
  query: vi.fn(),
  cookie: vi.fn(),
  hashPasswords: vi.fn(),
}));
vi.mock("@/lib/auth/passwords", async () => ({
  hashPasswords: mocks.hashPasswords,
  verifyPassword: (await import("@math-platform/core-auth/session")).verifyPassword,
}));
vi.mock("@/lib/auth/server", () => ({ requireTeacherRequestClaims: mocks.teacher }));
vi.mock("next/headers", () => ({ cookies: async () => ({ set: mocks.cookie }) }));
vi.mock("@math-platform/core-auth", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@math-platform/core-auth")>()),
  signSessionToken: async () => "session",
  getAuthJwtSecret: () => "fixture",
}));
vi.mock("@/lib/convex/server", () => ({
  internal: {
    auth: {
      bulkCreateStudentAccounts: "bulk",
      getCredentialByUsernameIncludingInactive: "credential",
    },
    rateLimits: { checkLoginAttempt: "limit", resetLoginAttempts: "reset" },
  },
  fetchInternalMutation: mocks.mutation,
  fetchInternalQuery: mocks.query,
}));

const teacherId = "owner" as Id<"profiles">;
const school = "school" as Id<"organizations">;
const classId = "section" as Id<"classes">;
const owner: ProfileRow = {
  _id: teacherId,
  username: "owner",
  organizationId: school,
  role: "teacher",
  _creationTime: 1,
  createdAt: 1,
  updatedAt: 1,
};
function fixture() {
  return makeRosterMockCtx({
    profiles: [{ ...owner }],
    courses: [
      { courseKey: "im1", isActive: true },
      { courseKey: "im3", isActive: true },
      { courseKey: "im2", isActive: false },
    ],
    classes: [
      {
        _id: classId,
        teacherId,
        name: "Period 1",
        courseKey: "im1",
        archived: false,
        _creationTime: 1,
        createdAt: 1,
        updatedAt: 1,
      },
    ],
    authCredentials: [
      {
        _id: "account" as Id<"auth_credentials">,
        profileId: owner._id,
        organizationId: school,
        role: "teacher",
        username: owner.username,
        isActive: true,
        passwordHash: "fixture",
        passwordSalt: "fixture",
        passwordHashIterations: 1,
        _creationTime: 1,
        createdAt: 1,
        updatedAt: 1,
      },
    ],
  });
}
let ctx: ReturnType<typeof fixture>;
const bulk = (args: object) => Reflect.get(auth.bulkCreateStudentAccounts, "_handler")(ctx, args);
const student = (preferredUsername: string) => ({
  preferredUsername,
  passwordHash: "fixture",
  passwordSalt: "fixture",
  passwordHashIterations: 1,
});
const input = {
  teacherProfileId: teacherId,
  classId,
  courseKey: "im1",
  students: [student("math_01"), student("math_02")],
};
const request = (body: object, origin = "https://school.test") =>
  new Request("https://school.test/api/teacher/classes", {
    method: "POST",
    headers: { origin, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
const values = {
  action: "bulk",
  classId,
  courseKey: "im1",
  format: "lines",
  roster: "math_01\nmath_02",
};
beforeEach(() => {
  vi.resetAllMocks();
  mocks.hashPasswords.mockImplementation((inputs: { password: string; salt: string }[]) =>
    Promise.all(
      inputs.map(({ password, salt }) => hashPassword(password, salt, PASSWORD_HASH_ITERATIONS)),
    ),
  );
  ctx = fixture();
  mocks.teacher.mockResolvedValue({ sub: teacherId, role: "teacher" });
  mocks.mutation.mockImplementation(async (ref, args) => {
    if (ref === "limit") return { allowed: true, reservation: {} };
    if (ref === "reset") return;
    if (ref === "bulk") return bulk(args);
    throw new Error("Unexpected mutation");
  });
  mocks.query.mockImplementation(async (ref, args) => {
    if (ref !== "credential") throw new Error("Unexpected query");
    return Reflect.get(auth.getCredentialByUsernameIncludingInactive, "_handler")(ctx, args);
  });
});
it.each([
  ["lines", "Math_01\r\n\nmath_02"],
  ["csv", '\uFEFF"alias"\r\n"math_01"\r\nmath_02\r\n'],
])(
  "creates, enrolls and signs in both students from %s without exposing credentials to storage",
  async (format, roster) => {
    const result = await manage(request({ ...values, format, roster }));
    expect(result.status).toBe(200);
    expect(result.headers.get("cache-control")).toBe("no-store");
    const { students } = await result.json();
    expect(students.length).toBe(2);
    expect(mocks.hashPasswords.mock.calls.length).toBe(1);
    const [batch] = mocks.hashPasswords.mock.calls[0];
    expect(batch.length).toBe(students.length);
    expect(mocks.mutation).toHaveBeenCalledTimes(1);
    const args = mocks.mutation.mock.calls[0][1];
    expect(args).toMatchObject({ teacherProfileId: teacherId, classId, courseKey: "im1" });
    expect(ctx.classEnrollments).toHaveLength(2);
    for (const [index, details] of students.entries()) {
      expect(Object.keys(details).sort()).toEqual(["password", "username"]);
      expect(details.username).toBe("math_0" + (index + 1));
      const student = args.students[index];
      expect(student.preferredUsername).toBe(details.username);
      expect(student.passwordHashIterations).toBe(PASSWORD_HASH_ITERATIONS);
      expect(
        batch[index].password === details.password && batch[index].salt === student.passwordSalt,
      ).toBe(true);
      expect(
        JSON.stringify([args, ctx.authCredentials, ctx.profiles, ctx.classEnrollments]).includes(
          details.password,
        ),
      ).toBe(false);
      const profile = ctx.profiles.find((p) => p.username === details.username)!;
      expect(profile).toMatchObject({
        role: "student",
        displayName: details.username,
        organizationId: school,
        metadata: { createdBy: teacherId },
      });
      expect(ctx.classEnrollments).toContainEqual(
        expect.objectContaining({ classId, studentId: profile._id, status: "active" }),
      );
      expect((await login(request(details))).status).toBe(200);
      expect(
        await Reflect.get(auth.listCourseAccess, "_handler")(ctx, { profileId: profile._id }),
      ).toEqual([{ courseKey: "im1", status: "active" }]);
    }
    expect(mocks.cookie).toHaveBeenCalledTimes(2);
  },
);
it("creates no accounts or enrollments if the password batch fails", async () => {
  mocks.hashPasswords.mockRejectedValueOnce(new Error("internal details"));
  const result = await manage(request(values));
  expect(result.status).toBe(503);
  expect(await result.text()).not.toMatch(/internal details|password/i);
  expect(mocks.mutation.mock.calls.length).toBe(0);
  expect(ctx.insertSpy.mock.calls.length).toBe(0);
});
it("rejects invalid and duplicate rosters before writes and reports no passwords", async () => {
  for (const invalid of [
    { roster: " " },
    { roster: "valid\nBAD alias" },
    { roster: "abc\nABC" },
    { roster: 'abc\n"def', format: "csv" },
    { roster: "alias\nabc,", format: "csv" },
    { roster: 'alias\n"abc', format: "csv" },
    { roster: "email\na@b.io", format: "csv" },
    { roster: Array.from({ length: 101 }, (_, i) => "x" + i).join("\n") },
    { teacherProfileId: "other" },
    { organizationId: "other" },
    { courseKey: "unknown" },
  ]) {
    const result = await manage(request({ ...values, ...invalid }));
    expect(result.status).toBe(400);
    expect(await result.text()).not.toContain("password");
  }
  mocks.teacher.mockResolvedValueOnce(new Response(null, { status: 401 }));
  expect((await manage(request(values))).status).toBe(401);
  expect((await manage(request(values, "https://other.test"))).status).toBe(403);
  expect(mocks.mutation).not.toHaveBeenCalled();
  expect(mocks.hashPasswords.mock.calls.length).toBe(0);
});
it("rejects duplicate profiles and credentials across organizations without creating the first account", async () => {
  ctx.profiles.push({
    ...owner,
    _id: "outside" as Id<"profiles">,
    organizationId: "other" as Id<"organizations">,
    username: "math_02",
  });
  const result = await manage(request(values));
  expect(result.status).toBe(409);
  expect(result.headers.get("cache-control")).toBe("no-store");
  expect(await result.text()).not.toContain("password");
  ctx.profiles.pop();
  ctx.authCredentials.push({
    ...ctx.authCredentials[0],
    _id: "existing" as Id<"auth_credentials">,
    username: "math_02",
    profileId: "outside" as Id<"profiles">,
    isActive: false,
  });
  expect(await bulk(input)).toMatchObject({ ok: false });
  expect(ctx.insertSpy).not.toHaveBeenCalled();
});
it("rejects invalid internal batches, unauthorized teachers and stale course selections before writing", async () => {
  for (const students of [
    [],
    [student("a"), student("a")],
    [student("a"), student("bad alias")],
    Array.from({ length: 101 }, (_, i) => student("s" + i)),
  ])
    expect(await bulk({ ...input, students })).toMatchObject({ ok: false });
  for (const change of [{ classId: "other" }, { courseKey: "im3" }, { teacherProfileId: "other" }])
    expect(await bulk({ ...input, ...change })).toMatchObject({ ok: false });
  const section = ctx.classes[0];
  section.teacherId = "other" as Id<"profiles">;
  expect(await bulk(input)).toMatchObject({ ok: false });
  section.teacherId = teacherId;
  section.archived = true;
  expect(await bulk(input)).toMatchObject({ ok: false });
  section.archived = false;
  section.courseKey = "im2";
  expect(await bulk({ ...input, courseKey: "im2" })).toMatchObject({ ok: false });
  section.courseKey = "im1";
  ctx.profiles[0].role = "student";
  expect(await bulk(input)).toMatchObject({ ok: false });
  ctx.profiles[0].role = "teacher";
  ctx.authCredentials[0].isActive = false;
  expect(await bulk(input)).toMatchObject({ ok: false });
  expect(ctx.insertSpy).not.toHaveBeenCalled();
});
it("enrolls the maximum supported batch in a legacy IM3 class", async () => {
  delete ctx.classes[0].courseKey;
  expect(
    await bulk({
      ...input,
      courseKey: "im3",
      students: Array.from({ length: 100 }, (_, i) => student("s" + i)),
    }),
  ).toMatchObject({ ok: true, totalCreated: 100 });
  expect(ctx.classEnrollments).toHaveLength(100);
});
it("does not echo backend errors", async () => {
  mocks.mutation.mockRejectedValue(new Error("internal data"));
  const response = await manage(request(values));
  expect(response.status).toBe(503);
  expect(await response.text()).not.toContain("internal data");
});
