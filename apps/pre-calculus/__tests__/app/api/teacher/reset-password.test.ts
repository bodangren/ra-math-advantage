import { webcrypto } from "node:crypto";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { topic11Db } from "../../../convex/topic11Db";
import { getCredentialByUsername } from "@/convex/auth";
import { resetStudentPassword } from "@/convex/course";
import { POST } from "@/app/api/teacher/reset-password/route";
import { POST as login } from "@/app/api/auth/login/route";

const mocks = vi.hoisted(() => ({ claims: vi.fn(), mutate: vi.fn(), query: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireTeacherRequestClaims: mocks.claims }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalMutation: mocks.mutate,
  fetchInternalQuery: mocks.query,
  internal: {
    course: { resetStudentPassword: "reset" },
    auth: { checkAuthAttempt: "limit", getCredentialByUsername: "credentials" },
  },
}));

function request(path: string, body: Record<string, unknown>) {
  return new Request("https://school.test/api/" + path, {
    method: "POST",
    headers: { origin: "https://school.test", "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

let database: ReturnType<typeof topic11Db>;
beforeEach(() => {
  vi.stubGlobal("crypto", webcrypto);
  vi.stubEnv("AUTH_JWT_SECRET", crypto.randomUUID());
  database = topic11Db();
  mocks.claims.mockResolvedValue({ sub: "teacher", role: "teacher" });
  mocks.mutate.mockImplementation((ref, args) => {
    if (ref === "limit") return { allowed: true };
    if (ref === "reset") return Reflect.get(resetStudentPassword, "_handler")(database.ctx, args);
    throw new Error("Unexpected mutation");
  });
  mocks.query.mockImplementation((ref, args) => {
    if (ref === "credentials")
      return Reflect.get(getCredentialByUsername, "_handler")(database.ctx, args);
    throw new Error("Unexpected query");
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

const target = { studentId: "student", classId: "class" };
const reset = (body: Record<string, unknown> = target) =>
  POST(request("teacher/reset-password", body));

it("signs in the student with the new password and rejects the previous one", async () => {
  const signIn = async (password: string) =>
    (await login(request("auth/login", { username: "student", password }))).status;
  const first = await reset();
  expect(first.status).toBe(200);
  expect(first.headers.get("cache-control")).toBe("no-store");
  const { password } = await first.json();
  expect(await signIn(password)).toBe(200);
  const second = await reset();
  expect(second.status).toBe(200);
  expect(await signIn(password)).toBe(401);
  expect(await signIn((await second.json()).password)).toBe(200);
  expect(database.rows.auth_credentials[0].passwordHash).toBeUndefined();
  expect(database.rows.auth_credentials[1].password).toBeUndefined();
});

it("requires a teacher session and a class and rejects supplied teacher IDs", async () => {
  mocks.claims.mockResolvedValueOnce(new Response(null, { status: 401 }));
  expect((await reset()).status).toBe(401);
  expect((await reset({ studentId: "student" })).status).toBe(403);
  expect((await reset({ ...target, teacherId: "teacher" })).status).toBe(400);
  expect(mocks.mutate).not.toHaveBeenCalled();
});

it.each([
  ["inactive teacher", "auth_credentials", 0, { isActive: false }],
  ["inactive student", "auth_credentials", 1, { isActive: false }],
  ["different account", "auth_credentials", 1, { profileId: "other" }],
  ["wrong credential role", "auth_credentials", 1, { role: "teacher" }],
  ["admin without a teacher profile", "profiles", 0, { role: "admin" }],
  ["wrong student role", "profiles", 1, { role: "teacher" }],
  ["different teacher", "classes", 0, { teacherId: "other" }],
  ["archived class", "classes", 0, { archived: true }],
  ["withdrawn student", "class_enrollments", 0, { status: "withdrawn" }],
  ["different class", "class_enrollments", 0, { classId: "other" }],
  ["future enrollment", "class_enrollments", 0, { enrolledAt: Date.now() + 1000000 }],
  ["invalid enrollment date", "class_enrollments", 0, { enrolledAt: Number.NaN }],
] as const)("denies a reset for %s", async (_, table, index, changes) => {
  Object.assign(database.rows[table][index], changes);
  const response = await reset();
  expect(response.status).toBe(403);
  expect(Object.keys(await response.json())).toEqual(["error"]);
  expect(database.rows.auth_credentials[1].passwordHash).toBeUndefined();
});

it("denies a student who moved to another organization", async () => {
  database.rows.profiles[1].organizationId = "other";
  database.rows.auth_credentials[1].organizationId = "other";
  expect((await reset()).status).toBe(403);
  expect(database.rows.auth_credentials[1].passwordHash).toBeUndefined();
});

it("rejects another username linked to the same student", async () => {
  const entries = database.rows.auth_credentials;
  entries.push({ ...entries[1], _id: "extra", username: "other" });
  expect((await reset()).status).toBe(403);
  expect(entries[1].passwordHash).toBeUndefined();
});

it.each(["auth_credentials", "class_enrollments"])("rejects duplicate %s", async (table) => {
  const entries = database.rows[table];
  entries.push({ ...entries.at(-1), _id: "extra" });
  expect((await reset()).status).toBe(403);
  expect(database.rows.auth_credentials[1].passwordHash).toBeUndefined();
});
