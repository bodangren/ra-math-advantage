import { beforeEach, describe, expect, it, vi } from "vitest";
import { getCredentialByUsername } from "../../../convex/auth";
import { getClassExport } from "../../../convex/exports";
const mocks = vi.hoisted(() => ({ query: vi.fn(), token: vi.fn() }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: mocks.query,
  internal: { auth: { getCredentialByUsername: "credential" } },
}));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(path);
  },
}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => ({ value: "token" }) }) }));
vi.mock("@math-platform/core-auth", async (original) => ({
  ...(await original()),
  verifySessionToken: mocks.token,
  getAuthJwtSecret: () => "secret",
}));
const claims = {
  sub: "student",
  username: "alice",
  role: "student",
  organizationId: "org",
  iat: 1,
  exp: 9999999999,
};
const credential = {
  _id: "credential",
  profileId: "student",
  username: "alice",
  role: "student",
  organizationId: "org",
  isActive: true,
  passwordHash: "hash",
  passwordSalt: "salt",
  passwordHashIterations: 120000,
};
const request = () => new Request("http://localhost", { headers: { cookie: "bm_session=token" } });
describe("review authentication boundaries", () => {
  beforeEach(() => {
    mocks.token.mockResolvedValue(claims);
    mocks.query.mockResolvedValue(credential);
  });
  it("accepts the real active credential query response", async () => {
    const query = {
      withIndex() {
        return this;
      },
      unique: async () => credential,
    };
    const result = await (getCredentialByUsername as any)._handler(
      { db: { query: () => query, get: async () => ({}) } },
      { username: "alice" },
    );
    mocks.query.mockResolvedValue(result);
    const { requireStudentRequestClaims } = await import("@/lib/auth/server");
    expect(await requireStudentRequestClaims(request())).toEqual(claims);
  });
  it.each(["profileId", "role", "organizationId"])("rejects changed %s", async (field) => {
    mocks.query.mockResolvedValue({ ...credential, [field]: "changed" });
    const { requireStudentRequestClaims } = await import("@/lib/auth/server");
    expect(await requireStudentRequestClaims(request())).toMatchObject({ status: 401 });
  });
  it.each(["getRequestSessionClaims", "requireRequestSessionClaims"] as const)(
    "%s rejects an inactive account",
    async (name) => {
      mocks.query.mockResolvedValue(null);
      const result = await (await import("@/lib/auth/server"))[name](request());
      if (name === "getRequestSessionClaims") expect(result).toBeNull();
      else expect(result).toMatchObject({ status: 401 });
    },
  );
  it("rejects a session from before the last password update", async () => {
    const { getServerSessionClaims } = await import("@/lib/auth/server");
    mocks.token.mockResolvedValue({ ...claims, iat: 1000 });
    for (const [sessionsValidFrom, valid] of [
      [999_000, true],
      [1_000_900, true],
      [1_001_000, false],
    ] as const) {
      mocks.query.mockResolvedValue({ ...credential, sessionsValidFrom });
      expect((await getServerSessionClaims()) !== null).toBe(valid);
    }
  });
  it("revokes a teacher request and server page after deactivation", async () => {
    mocks.token.mockResolvedValue({ ...claims, role: "teacher" });
    mocks.query.mockResolvedValue(null);
    const { requireTeacherRequestClaims, getServerSessionClaims } =
      await import("@/lib/auth/server");
    expect(await requireTeacherRequestClaims(request())).toMatchObject({ status: 401 });
    expect(await getServerSessionClaims()).toBeNull();
  });
  it.each([
    ["teacher", "/student/im3/lesson/module-1-lesson-1", "/teacher/im3/lesson/module-1-lesson-1"],
    ["admin", "/student/im3/lesson/1.2", "/teacher/im3/lesson/1.2"],
    ["teacher", "/student/dashboard", "/teacher/dashboard"],
    ["admin", "/student/dashboard", "/teacher/dashboard"],
  ])("sends an active %s from %s to %s on the server", async (role, path, expected) => {
    mocks.token.mockResolvedValue({ ...claims, role });
    mocks.query.mockResolvedValue({ ...credential, role });
    const { requireStudentSessionClaims } = await import("@/lib/auth/server");
    await expect(requireStudentSessionClaims(path)).rejects.toThrow(new Error(expected));
  });
  it("keeps an active student on the student lesson", async () => {
    const { requireStudentSessionClaims } = await import("@/lib/auth/server");
    expect(await requireStudentSessionClaims("/student/im3/lesson/1.2")).toEqual(claims);
  });
  it("keeps the exercise, form and pair in one return address after a session ends", async () => {
    mocks.query.mockResolvedValue(null);
    const { requireStudentSessionClaims } = await import("@/lib/auth/server");
    const path =
      "/student/im3/prerequisites?skill=math.us-hs.skill.add-subtract-and-multiply-radicals&form=2&pair=681-786";
    const error = await requireStudentSessionClaims(path).catch((e: Error) => e.message);
    const destination = new URL(String(error), "https://school.test");
    expect(destination.searchParams.get("redirect")).toBe(path);
    expect([...destination.searchParams.keys()]).toEqual(["redirect"]);
  });
  it("keeps exports internal", () => {
    for (const fn of [getClassExport]) expect((fn as any).isInternal).toBe(true);
  });
});
