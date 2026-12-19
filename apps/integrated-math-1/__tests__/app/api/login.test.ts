import { beforeEach, expect, it, vi } from "vitest";
import { POST } from "@/app/api/auth/login/route";
import { getCredentialByUsername } from "@/convex/auth";

const { query, verify, sign } = vi.hoisted(() => ({
  query: vi.fn(),
  verify: vi.fn(),
  sign: vi.fn(),
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: query,
  internal: { auth: { getCredentialByUsername: "credential" } },
}));
vi.mock("@math-platform/core-auth", () => ({
  getAuthJwtSecret: vi.fn(),
  SESSION_COOKIE_NAME: "session",
  verifyPassword: verify,
  signSessionToken: sign,
}));
const row = {
  _id: "credential",
  profileId: "learner",
  organizationId: "class",
  username: "account",
  role: "student",
  isActive: true,
  passwordHash: "mock-digest",
  passwordSalt: "mock-salt",
  passwordHashIterations: 10000,
};
const owner = {
  _id: "learner",
  username: row.username,
  organizationId: row.organizationId,
  role: row.role,
};
function read(profile: Partial<typeof owner> | null, credential = row) {
  const db = {
    get: async () => profile,
    query: () => ({ withIndex: () => ({ unique: async () => credential }) }),
  };
  return (
    getCredentialByUsername as unknown as {
      _handler: (ctx: { db: typeof db }, args: { username: string }) => Promise<unknown>;
    }
  )._handler({ db }, { username: row.username });
}
const submit = (password: unknown = crypto.randomUUID()) =>
  POST(
    new Request("http://localhost/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username: row.username, password }),
    }),
  );
beforeEach(() => {
  vi.resetAllMocks();
  sign.mockResolvedValue(crypto.randomUUID());
});
it.each(["student", "teacher", "admin"])(
  "uses the existing password verifier for %s and returns no verifier fields",
  async (role) => {
    query.mockResolvedValue(await read({ ...owner, role }, { ...row, role }));
    verify.mockResolvedValue(true);
    const response = await submit();
    expect(response.status).toBe(200);
    expect(verify.mock.calls[0][1]).toEqual({
      passwordHash: row.passwordHash,
      salt: row.passwordSalt,
      iterations: row.passwordHashIterations,
    });
    expect(sign.mock.calls[0][0]).toEqual({
      sub: row.profileId,
      username: row.username,
      role,
      organizationId: row.organizationId,
    });
    expect(await response.json()).toEqual({ success: true });
    expect(response.headers.has("set-cookie")).toBe(true);
  },
);
it("does not sign in an inactive account or a different profile", async () => {
  expect(await read(owner, { ...row, isActive: false })).toBeNull();
  for (const profile of [
    null,
    { ...owner, username: "other" },
    { ...owner, role: "teacher" },
    { ...owner, organizationId: "other" },
  ]) {
    expect(await read(profile)).toBeNull();
  }
});
it("rejects a malformed input before checking the account", async () => {
  expect((await submit({})).status).toBe(400);
  expect(query).not.toHaveBeenCalled();
});
it("never signs a session when verification fails", async () => {
  query.mockResolvedValue(await read(owner));
  verify.mockResolvedValue(false);
  const response = await submit();
  expect(response.status).toBe(401);
  expect(response.headers.has("set-cookie")).toBe(false);
  expect(sign).not.toHaveBeenCalled();
});
