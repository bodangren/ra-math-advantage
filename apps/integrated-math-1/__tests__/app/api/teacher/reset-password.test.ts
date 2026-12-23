// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  getAuthJwtSecret,
  SESSION_COOKIE_NAME,
  signSessionToken,
  type UserRole,
} from "@math-platform/core-auth";
import { POST as reset } from "@/app/api/teacher/reset-password/route";
import { POST as login } from "@/app/api/auth/login/route";
import { database, invoke } from "../../../helpers/database";

vi.mock("@/lib/convex/server", async () => ({
  internal: { teacher: await import("@/convex/teacher"), auth: await import("@/convex/auth") },
  fetchInternalQuery: (fn: unknown, args: unknown) => invoke(fn, store.ctx, args),
  fetchInternalMutation: (fn: unknown, args: unknown) => invoke(fn, store.ctx, args),
}));
let store: ReturnType<typeof database>;
const target = { studentId: "student", classId: "class" };
beforeEach(() => {
  vi.stubEnv("AUTH_JWT_SECRET", crypto.randomUUID());
  store = database();
  const { tables } = store;
  tables.profiles = ["teacher", "student", "admin"].map((role) => ({
    _id: role,
    username: role,
    role,
    organizationId: "school",
  }));
  tables.auth_credentials = tables.profiles.map(({ _id, ...account }) => ({
    ...account,
    _id: _id + "-credential",
    profileId: _id,
    isActive: true,
  }));
  tables.classes = [{ _id: "class", teacherId: "teacher", archived: false }];
  tables.class_enrollments = [{ _id: "enrollment", ...target, status: "active" }];
});
afterEach(() => vi.unstubAllEnvs());
function post(path: string, body: object, cookie = "") {
  const origin = "https://school.test";
  return new Request(origin + "/api/" + path, {
    method: "POST",
    headers: { origin, cookie, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}
async function request(role: UserRole = "teacher", body: object = target) {
  const token = await signSessionToken(
    { sub: role, username: role, role, organizationId: "school" },
    getAuthJwtSecret(),
  );
  return reset(post("teacher/reset-password", body, SESSION_COOKIE_NAME + "=" + token));
}
it("lets the enrolled student sign in only with the latest password", async () => {
  async function issue() {
    const response = await request();
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toContain("no-store");
    return (await response.json()).password;
  }
  const signIn = async (password: string) =>
    (await login(post("auth/login", { username: "student", password }))).status;
  const first = await issue();
  expect(await signIn(first)).toBe(200);
  const second = await issue();
  expect(await signIn(first)).toBe(401);
  expect(await signIn(second)).toBe(200);
  expect(store.tables.auth_credentials.length).toBe(3);
  expect(store.tables.auth_credentials.some((row) => "password" in row)).toBe(false);
});
it("requires a teacher session and a selected class even for an administrator", async () => {
  expect((await reset(post("teacher/reset-password", target))).status).toBe(401);
  expect((await request("student")).status).toBe(403);
  expect((await request("admin")).status).toBe(403);
  expect((await request("teacher", { studentId: "student" })).status).toBe(403);
  expect(store.tables.auth_credentials.some((row) => "passwordHash" in row)).toBe(false);
  store.tables.classes[0].teacherId = "admin";
  expect((await request("admin")).status).toBe(200);
});
it.each(["auth_credentials", "class_enrollments"])("rejects duplicate %s rows", async (table) => {
  const rows = store.tables[table];
  rows.push({ ...rows[table === "auth_credentials" ? 1 : 0], _id: "duplicate" });
  expect((await request()).status).toBe(403);
  expect(store.tables.auth_credentials.some((row) => "passwordHash" in row)).toBe(false);
});
it.each([
  ["classes", 0, { archived: true }],
  ["classes", 0, { teacherId: "admin" }],
  ["class_enrollments", 0, { status: "withdrawn" }],
  ["class_enrollments", 0, { classId: "another" }],
  ["auth_credentials", 0, { isActive: false }],
  ["auth_credentials", 1, { isActive: false }],
  ["auth_credentials", 1, { username: "mismatch" }],
  ["profiles", 0, { organizationId: "other" }],
  ["profiles", 0, { role: "student" }],
  ["profiles", 1, { role: "teacher" }],
  ["profiles", 1, { organizationId: "other" }],
] as const)("rejects a changed %s record %i (%j)", async (table, id, change) => {
  const { tables } = store;
  Object.assign(tables[table][id], change);
  if (table === "profiles") Object.assign(tables.auth_credentials[id], change);
  const response = await request();
  expect(response.status).toBe(403);
  expect("password" in (await response.json())).toBe(false);
  expect(tables.auth_credentials.some((row) => "passwordHash" in row)).toBe(false);
});
