import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  mockGetRequestSessionClaims,
  mockRequireActiveRequestSessionClaims,
  mockFetchInternalMutation,
} = vi.hoisted(() => ({
  mockGetRequestSessionClaims: vi.fn(),
  mockRequireActiveRequestSessionClaims: vi.fn(),
  mockFetchInternalMutation: vi.fn(),
}));
const { mockFetchInternalQuery, mockGeneratePasswordSalt, mockHashPassword, mockVerifyPassword } =
  vi.hoisted(() => ({
    mockFetchInternalQuery: vi.fn(),
    mockGeneratePasswordSalt: vi.fn(),
    mockHashPassword: vi.fn(),
    mockVerifyPassword: vi.fn(),
  }));

vi.mock("@/lib/auth/server", () => ({
  getRequestSessionClaims: mockGetRequestSessionClaims,
  requireActiveRequestSessionClaims: mockRequireActiveRequestSessionClaims,
}));

vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: mockFetchInternalQuery,
  fetchInternalMutation: mockFetchInternalMutation,
  internal: {
    auth: {
      getCredentialByUsername: "internal.auth.getCredentialByUsername",
      changeOwnPassword: "internal.auth.changeOwnPassword",
    },
  },
}));

const { setCookie, sign } = vi.hoisted(() => ({
  setCookie: vi.fn(),
  sign: vi.fn(async () => "fresh-session"),
}));
vi.mock("next/headers", () => ({ cookies: async () => ({ set: setCookie }) }));
vi.mock("@/lib/auth/session", () => ({
  signSessionToken: sign,
  generatePasswordSalt: mockGeneratePasswordSalt,
}));
vi.mock("@/lib/auth/passwords", () => ({
  hashPassword: mockHashPassword,
  verifyPassword: mockVerifyPassword,
}));

const { POST } = await import("../../../../../app/api/auth/change-password/route");

function buildRequest(body: unknown) {
  return new Request("http://localhost/api/auth/change-password", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      cookie: "session=token",
    },
    body: JSON.stringify(body),
  });
}

describe("POST /api/auth/change-password", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetRequestSessionClaims.mockResolvedValue({
      sub: "profile-1",
      username: "demo_student",
      role: "student",
      organizationId: "org-1",
      iat: 1,
      exp: 2,
    });
    mockRequireActiveRequestSessionClaims.mockImplementation(async () => {
      const claims = await mockGetRequestSessionClaims();
      if (!claims) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
      }
      return claims;
    });
    mockFetchInternalQuery.mockResolvedValue({
      profileId: "profile-1",
      username: "demo_student",
      updatedAt: 1,
      passwordSalt: "salt-1",
      passwordHashIterations: 120000,
      passwordHash: "hash-1",
    });
    mockGeneratePasswordSalt.mockReturnValue("fresh-salt");
    mockHashPassword.mockResolvedValue("fresh-hash");
    mockVerifyPassword.mockResolvedValue(true);
  });

  it("rejects long passwords before dispatching a private action", async () => {
    const value = crypto.randomUUID().repeat(8);
    const response = await POST(
      buildRequest({ currentPassword: value, newPassword: value, confirmPassword: value }),
    );
    expect(response.status).toBe(400);
    expect(mockVerifyPassword).not.toHaveBeenCalled();
  });
  it("returns 401 when unauthenticated", async () => {
    mockGetRequestSessionClaims.mockResolvedValue(null);

    const response = await POST(
      buildRequest({
        currentPassword: "old-password",
        newPassword: "new-password",
        confirmPassword: "new-password",
      }),
    );
    const json = await response.json();

    expect(response.status).toBe(401);
    expect(json.error).toMatch(/unauthorized/i);
  });

  it("returns 401 when user session is deactivated", async () => {
    mockRequireActiveRequestSessionClaims.mockResolvedValue(
      Response.json({ error: "Session revoked" }, { status: 401 }),
    );

    const response = await POST(
      buildRequest({
        currentPassword: "old-password",
        newPassword: "new-password",
        confirmPassword: "new-password",
      }),
    );
    const json = await response.json();

    expect(response.status).toBe(401);
    expect(json.error).toMatch(/session revoked/i);
    expect(mockFetchInternalMutation).not.toHaveBeenCalled();
  });

  it("returns 400 when the request body is invalid", async () => {
    const response = await POST(buildRequest({ currentPassword: "" }));
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.error).toMatch(/invalid request payload/i);
  });

  it("returns 400 when the new password confirmation does not match", async () => {
    const response = await POST(
      buildRequest({
        currentPassword: "old-password",
        newPassword: "new-password",
        confirmPassword: "different-password",
      }),
    );
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.error).toMatch(/do not match/i);
    expect(mockFetchInternalMutation).not.toHaveBeenCalled();
  });

  it("returns 400 when the new student password is too short", async () => {
    const response = await POST(
      buildRequest({
        currentPassword: "old-password",
        newPassword: "short",
        confirmPassword: "short",
      }),
    );
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.error).toMatch(/at least 6 characters/i);
    expect(mockFetchInternalMutation).not.toHaveBeenCalled();
  });

  it("returns 403 when the current password is incorrect", async () => {
    mockVerifyPassword.mockResolvedValue(false);

    const response = await POST(
      buildRequest({
        currentPassword: "wrong-password",
        newPassword: "new-password",
        confirmPassword: "new-password",
      }),
    );
    const json = await response.json();

    expect(response.status).toBe(403);
    expect(json.error).toMatch(/current password/i);
    expect(mockFetchInternalMutation).not.toHaveBeenCalled();
  });

  it("changes the password when the request is valid", async () => {
    mockFetchInternalMutation.mockResolvedValue({
      ok: true,
      updatedAt: 2,
      profileId: "profile-1",
      username: "demo_student",
    });

    const response = await POST(
      buildRequest({
        currentPassword: "old-password",
        newPassword: "new-password",
        confirmPassword: "new-password",
      }),
    );
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.ok).toBe(true);
    expect(sign).toHaveBeenCalledWith(
      expect.objectContaining({ credentialUpdatedAt: 2 }),
      expect.any(String),
      43200,
    );
    expect(setCookie).toHaveBeenCalledWith(
      "bm_session",
      "fresh-session",
      expect.objectContaining({ httpOnly: true }),
    );
    expect(json.username).toBe("demo_student");
    expect(mockFetchInternalQuery).toHaveBeenCalledWith("internal.auth.getCredentialByUsername", {
      username: "demo_student",
    });
    expect(mockFetchInternalMutation).toHaveBeenCalledWith(
      "internal.auth.changeOwnPassword",
      expect.objectContaining({
        profileId: "profile-1",
        passwordHash: "fresh-hash",
        passwordSalt: "fresh-salt",
        passwordHashIterations: expect.any(Number),
      }),
    );
  });
});
