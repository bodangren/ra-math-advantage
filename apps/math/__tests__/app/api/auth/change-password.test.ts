import { describe, it, expect, vi, beforeEach } from "vitest";

const mockRequireActiveRequestSessionClaims = vi.fn();
const mockFetchInternalQuery = vi.fn();
const mockSetCookie = vi.fn();
vi.mock("next/headers", () => ({ cookies: async () => ({ set: mockSetCookie }) }));
const mockFetchInternalMutation = vi.fn();
vi.mock("@/lib/auth/server", () => ({
  requireActiveRequestSessionClaims: mockRequireActiveRequestSessionClaims,
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: mockFetchInternalQuery,
  fetchInternalMutation: mockFetchInternalMutation,
  internal: {
    auth: {
      getCredentialByUsername: "auth:getCredentialByUsername",
      changeOwnPassword: "auth:changeOwnPassword",
    },
  },
}));
import {
  SESSION_COOKIE_NAME,
  generatePasswordSalt,
  getAuthJwtSecret,
  verifySessionToken,
  hashPassword,
  PASSWORD_HASH_ITERATIONS,
  verifyPassword,
} from "@math-platform/core-auth";
const mockVerifyPassword = vi.fn(verifyPassword);
const mockHashPassword = vi.fn(
  (password: string, salt: string, iterations = PASSWORD_HASH_ITERATIONS) =>
    hashPassword(password, salt, iterations),
);
vi.mock("@/lib/auth/passwords", () => ({
  verifyPassword: mockVerifyPassword,
  hashPassword: mockHashPassword,
}));
const validChange = {
  currentPassword: "correct",
  newPassword: "NewPass1!",
  confirmPassword: "NewPass1!",
};
const identity = { sub: "p1", username: "alice", role: "student", organizationId: "school" };
const passwordSalt = generatePasswordSalt();
const credential = {
  id: "credential",
  profileId: "p1",
  username: "alice",
  role: "student",
  organizationId: "school",
  isActive: true,
  passwordHash: await hashPassword("correct", passwordSalt, PASSWORD_HASH_ITERATIONS),
  passwordSalt,
  passwordHashIterations: PASSWORD_HASH_ITERATIONS,
};
const makeRequest = (body: unknown) =>
  new Request("http://localhost/api/auth/change-password", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { origin: "http://localhost", "Content-Type": "application/json" },
  });

describe("POST /api/auth/change-password", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockVerifyPassword.mockReset();
    mockHashPassword.mockReset();
  });

  it("returns 401 when not authenticated", async () => {
    mockRequireActiveRequestSessionClaims.mockResolvedValue(
      new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 }),
    );
    const { POST } = await import("@/app/api/auth/change-password/route");
    const res = await POST(
      makeRequest({ currentPassword: "a", newPassword: "b", confirmPassword: "b" }),
    );
    expect(res.status).toBe(401);
  });

  it("returns 400 when passwords do not match", async () => {
    mockRequireActiveRequestSessionClaims.mockResolvedValue(identity);
    const { POST } = await import("@/app/api/auth/change-password/route");
    const res = await POST(
      makeRequest({ currentPassword: "old", newPassword: "new1", confirmPassword: "new2" }),
    );
    expect(res.status).toBe(400);
  });

  it("returns 403 when current password is wrong", async () => {
    mockRequireActiveRequestSessionClaims.mockResolvedValue(identity);
    mockFetchInternalQuery.mockResolvedValue(credential);
    const { POST } = await import("@/app/api/auth/change-password/route");
    const res = await POST(
      makeRequest({
        currentPassword: "wrong",
        newPassword: "NewPass1!",
        confirmPassword: "NewPass1!",
      }),
    );
    expect(res.status).toBe(403);
    expect(mockSetCookie).not.toHaveBeenCalled();
  });

  it("returns 200 when password changed successfully", async () => {
    mockRequireActiveRequestSessionClaims.mockResolvedValue(identity);
    mockFetchInternalQuery.mockResolvedValue(credential);
    mockFetchInternalMutation.mockResolvedValue({ ok: true, username: "alice" });
    const { POST } = await import("@/app/api/auth/change-password/route");
    const res = await POST(makeRequest(validChange));
    expect(mockVerifyPassword.mock.calls.length).toBe(1);
    expect(mockHashPassword.mock.calls.length).toBe(1);
    const [input, stored] = mockVerifyPassword.mock.calls[0];
    expect(input === validChange.currentPassword).toBe(true);
    expect(stored.salt === credential.passwordSalt).toBe(true);
    expect(stored.passwordHash === credential.passwordHash).toBe(true);
    expect(stored.iterations).toBe(PASSWORD_HASH_ITERATIONS);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
    // Earlier sessions end. This browser gets a new session.
    const [[cookie, token]] = mockSetCookie.mock.calls;
    expect(cookie).toBe(SESSION_COOKIE_NAME);
    const renewed = await verifySessionToken(token, getAuthJwtSecret());
    expect(renewed).toMatchObject(identity);
    expect(renewed!.iat).toBeGreaterThan(Date.now() / 1000 - 60);
    const [ref, args] = mockFetchInternalMutation.mock.calls[0];
    const [next, salt, iterations = PASSWORD_HASH_ITERATIONS] = mockHashPassword.mock.calls[0];
    expect(next === validChange.newPassword).toBe(true);
    expect(salt === args.passwordSalt && salt !== passwordSalt).toBe(true);
    expect(iterations).toBe(PASSWORD_HASH_ITERATIONS);
    expect(args.passwordHashIterations).toBe(PASSWORD_HASH_ITERATIONS);
    expect(args.passwordHash === (await mockHashPassword.mock.results[0].value)).toBe(true);
    expect(ref).toBe("auth:changeOwnPassword");
    expect(args.expected).toEqual(credential);
    const { changeOwnPassword } = await import("@/convex/auth");
    const patch = vi.fn();
    const profile = {
      _id: "p1",
      username: "alice",
      role: "student",
      organizationId: "school",
      metadata: { keep: true },
    };
    const row = { ...credential, _id: credential.id };
    const query = {
      withIndex(
        index: string,
        select: (q: { eq: (field: string, id: string) => void }) => unknown,
      ) {
        expect(index).toBe("by_profile");
        const eq = vi.fn();
        select({ eq });
        expect(eq).toHaveBeenCalledWith("profileId", profile._id);
        return { take: async () => [row] };
      },
    };
    let schoolExists = false;
    const ctx = {
      db: {
        get: async (id: string) =>
          id === profile._id
            ? profile
            : schoolExists && id === profile.organizationId
              ? { _id: id }
              : null,
        query: () => query,
        patch,
      },
    };
    const invoke = () =>
      (
        changeOwnPassword as unknown as {
          _handler: (ctx: unknown, args: unknown) => Promise<unknown>;
        }
      )._handler(ctx, args);
    expect(await invoke()).toMatchObject({ ok: false });
    expect(patch).not.toHaveBeenCalled();
    schoolExists = true;
    row.passwordHash = "newer";
    expect(await invoke()).toMatchObject({ ok: false });
    expect(patch).not.toHaveBeenCalled();
    row.passwordHash = credential.passwordHash;
    expect(await invoke()).toMatchObject({ ok: true });
    expect(patch).toHaveBeenCalledWith(
      "p1",
      expect.objectContaining({
        metadata: { keep: true, lastPasswordChangedAt: expect.any(String) },
      }),
    );
  });
  it.each(["verification", "hashing"])(
    "stops after a %s failure without a Worker fallback",
    async (stage) => {
      mockRequireActiveRequestSessionClaims.mockResolvedValue(identity);
      mockFetchInternalQuery.mockResolvedValue(credential);
      mockFetchInternalMutation.mockResolvedValue({ ok: true, username: identity.username });
      const error = new Error("Operation unavailable");
      if (stage === "verification") mockVerifyPassword.mockRejectedValueOnce(error);
      else {
        mockVerifyPassword.mockResolvedValueOnce(true);
        mockHashPassword.mockRejectedValueOnce(error);
      }
      const { POST } = await import("@/app/api/auth/change-password/route");
      const derive = vi.spyOn(crypto.subtle, "deriveBits");
      try {
        const response = await POST(makeRequest(validChange));
        expect(response.status).toBe(503);
        expect(await response.json()).toEqual({ error: "Could not confirm the password change." });
        expect(mockVerifyPassword.mock.calls.length).toBe(1);
        expect(mockHashPassword.mock.calls.length).toBe(stage === "verification" ? 0 : 1);
        expect(derive.mock.calls.length).toBe(0);
        expect(mockFetchInternalMutation.mock.calls.length).toBe(0);
      } finally {
        derive.mockRestore();
      }
    },
  );
});
