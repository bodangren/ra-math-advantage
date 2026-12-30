import { beforeEach, describe, expect, it, vi } from "vitest";

const mockFetchInternalQuery = vi.fn();
const mockFetchInternalMutation = vi.fn();
const mockVerifyPassword = vi.fn();
const mockSignSessionToken = vi.fn();
const mockCookies = vi.fn();
const mockCookieSet = vi.fn();

vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: mockFetchInternalQuery,
  fetchInternalMutation: mockFetchInternalMutation,
  internal: {
    auth: {
      getCredentialByUsername: "internal.auth.getCredentialByUsername",
    },
    loginRateLimits: {
      finishLoginAttempt: "internal.loginRateLimits.finishLoginAttempt",
      checkAndIncrementLoginRateLimit: "internal.loginRateLimits.checkAndIncrementLoginRateLimit",
    },
  },
}));

vi.mock("@/lib/auth/session", () => ({
  signSessionToken: mockSignSessionToken,
}));
vi.mock("@/lib/auth/passwords", () => ({
  verifyPassword: mockVerifyPassword,
}));

vi.mock("next/headers", () => ({
  cookies: mockCookies,
}));

const { POST } = await import("../../../../../app/api/auth/login/route");

function buildRequest(body: unknown, ip: string = "127.0.0.1") {
  return new Request("http://localhost/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-real-ip": ip },
    body: JSON.stringify(body),
  });
}

describe("POST /api/auth/login", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCookies.mockResolvedValue({ set: mockCookieSet });
    mockSignSessionToken.mockResolvedValue("signed-session-token");
    mockFetchInternalMutation.mockResolvedValue({
      allowed: true,
      remaining: 4,
      windowExpiresAt: Date.now() + 15 * 60 * 1000,
    });
  });

  it("rejects existing demo accounts in production before checking credentials", async () => {
    vi.stubEnv("NODE_ENV", "production");
    try {
      for (const username of ["demo_teacher", " demo_student ", "DEMO_ADMIN"]) {
        const response = await POST(buildRequest({ username, password: crypto.randomUUID() }));
        expect(response.status).toBe(401);
      }
      expect(mockFetchInternalMutation).not.toHaveBeenCalled();
      expect(mockFetchInternalQuery).not.toHaveBeenCalled();
      expect(mockCookieSet).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("returns 400 for invalid request body", async () => {
    const request = new Request("http://localhost/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{invalid",
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json).toEqual({ error: "Invalid request body" });
    expect(mockFetchInternalQuery).not.toHaveBeenCalled();
  });

  it("rejects non-text fields before reserving a check", async () => {
    for (const body of [
      null,
      { username: 42, password: "sample" },
      { username: "student", password: {} },
    ]) {
      const response = await POST(buildRequest(body));
      expect(response.status).toBe(400);
    }
    expect(mockFetchInternalMutation).not.toHaveBeenCalled();
    expect(mockFetchInternalQuery).not.toHaveBeenCalled();
  });

  it("withholds the session when the reservation cannot be settled", async () => {
    mockFetchInternalMutation
      .mockResolvedValueOnce({ allowed: true, busy: false })
      .mockRejectedValueOnce(new Error("Unavailable"));
    mockFetchInternalQuery.mockResolvedValue({
      profileId: "id",
      username: "student",
      role: "student",
    });
    mockVerifyPassword.mockResolvedValue(true);
    const response = await POST(buildRequest({ username: "student", password: "sample" }));
    expect(response.status).toBe(503);
    expect(mockSignSessionToken).not.toHaveBeenCalled();
    expect(mockCookieSet).not.toHaveBeenCalled();
  });

  it("returns 400 when username or password is missing", async () => {
    const response = await POST(buildRequest({ username: "", password: "" }));
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json).toEqual({ error: "Username and password are required" });
    expect(mockFetchInternalQuery).not.toHaveBeenCalled();
  });

  it("returns 401 when the credential does not exist", async () => {
    mockFetchInternalQuery.mockResolvedValue(null);

    const response = await POST(buildRequest({ username: "demo_student", password: "demo123" }));
    const json = await response.json();

    expect(response.status).toBe(401);
    expect(json).toEqual({ error: "Invalid login credentials" });
    expect(mockFetchInternalQuery).toHaveBeenCalledWith("internal.auth.getCredentialByUsername", {
      username: "demo_student",
    });
  });

  it("returns 401 when the password is invalid", async () => {
    mockFetchInternalQuery.mockResolvedValue({
      profileId: "profile-1",
      username: "demo_student",
      role: "student",
      organizationId: "org-1",
      passwordSalt: "salt",
      passwordHashIterations: 120000,
      passwordHash: "hash",
    });
    mockVerifyPassword.mockResolvedValue(false);

    const response = await POST(buildRequest({ username: "demo_student", password: "wrong" }));
    const json = await response.json();

    expect(response.status).toBe(401);
    expect(json).toEqual({ error: "Invalid login credentials" });
    expect(mockCookieSet).not.toHaveBeenCalled();
    expect(mockFetchInternalMutation).toHaveBeenLastCalledWith(
      "internal.loginRateLimits.finishLoginAttempt",
      { ...mockFetchInternalMutation.mock.calls[0][1], success: false },
    );
  });

  it("sets session cookie and returns ok for valid credentials", async () => {
    mockFetchInternalQuery.mockResolvedValue({
      profileId: "profile-1",
      username: "demo_student",
      role: "student",
      organizationId: "org-1",
      passwordSalt: "salt",
      passwordHashIterations: 120000,
      passwordHash: "hash",
    });
    mockVerifyPassword.mockResolvedValue(true);

    const response = await POST(buildRequest({ username: "demo_student", password: "demo123" }));
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json).toEqual({ ok: true });

    const reservation = mockFetchInternalMutation.mock.calls[0][1];
    expect(reservation.attemptId).toEqual(expect.any(String));
    expect(mockFetchInternalMutation).toHaveBeenLastCalledWith(
      "internal.loginRateLimits.finishLoginAttempt",
      { ...reservation, success: true },
    );
    expect(mockSignSessionToken).toHaveBeenCalledWith(
      {
        sub: "profile-1",
        username: "demo_student",
        role: "student",
        organizationId: "org-1",
      },
      expect.any(String),
      60 * 60 * 12,
    );

    expect(mockCookieSet).toHaveBeenCalledWith(
      "bm-signin",
      expect.any(String),
      expect.objectContaining({ path: "/", httpOnly: false }),
    );
    expect(mockCookieSet).toHaveBeenCalledWith(
      "bm_session",
      "signed-session-token",
      expect.objectContaining({
        httpOnly: true,
        sameSite: "lax",
        path: "/",
      }),
    );
  });

  it("waits for a place before the first account lookup and makes only one check", async () => {
    mockFetchInternalMutation.mockResolvedValueOnce({
      allowed: false,
      busy: true,
      windowExpiresAt: Date.now() + 900000,
    });
    mockFetchInternalQuery.mockResolvedValue(null);
    vi.useFakeTimers();
    try {
      const request = POST(buildRequest({ username: "student", password: "sample" }));
      await vi.advanceTimersByTimeAsync(0);
      expect(mockFetchInternalQuery).not.toHaveBeenCalled();
      await vi.runAllTimersAsync();
      expect((await request).status).toBe(401);
      expect(mockFetchInternalQuery).toHaveBeenCalledTimes(1);
      const reserve = mockFetchInternalMutation.mock.calls[0];
      expect(mockFetchInternalMutation.mock.calls[1]).toEqual(reserve);
      expect(mockFetchInternalMutation).toHaveBeenLastCalledWith(
        "internal.loginRateLimits.finishLoginAttempt",
        { ...reserve[1], success: false },
      );
    } finally {
      vi.useRealTimers();
    }
  });

  it("ends a busy wait without a credential lookup", async () => {
    mockFetchInternalMutation.mockResolvedValue({
      allowed: false,
      busy: true,
      windowExpiresAt: Date.now() + 900000,
    });
    vi.useFakeTimers();
    try {
      const request = POST(buildRequest({ username: "student", password: "sample" }));
      await vi.runAllTimersAsync();
      const result = await request;
      expect(result.status).toBe(429);
      expect(Number(result.headers.get("Retry-After"))).toBeLessThanOrEqual(5);
      expect(mockFetchInternalMutation.mock.calls.length).toBeLessThan(40);
      expect(mockFetchInternalQuery).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it("stops immediately if a waiting class reaches the failed check limit", async () => {
    const denied = { allowed: false, busy: false, windowExpiresAt: Date.now() + 900000 };
    mockFetchInternalMutation
      .mockResolvedValueOnce({ ...denied, busy: true })
      .mockResolvedValueOnce(denied);
    vi.useFakeTimers();
    try {
      const request = POST(buildRequest({ username: "student", password: "sample" }));
      await vi.runAllTimersAsync();
      const result = await request;
      expect(result.status).toBe(429);
      expect(Number(result.headers.get("Retry-After"))).toBeGreaterThan(890);
      expect(mockFetchInternalMutation).toHaveBeenCalledTimes(2);
      expect(mockFetchInternalQuery).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it("uses the trimmed account for sign-in limits regardless of forwarding headers", async () => {
    mockFetchInternalQuery.mockResolvedValue(null);
    for (const ip of ["192.0.2.1", "192.0.2.2"]) {
      const request = buildRequest({ username: " learner  ", password: crypto.randomUUID() }, ip);
      request.headers.set("x-forwarded-for", ip);
      expect((await POST(request)).status).toBe(401);
    }
    for (const [, args] of mockFetchInternalMutation.mock.calls) {
      expect(args.username).toBe("learner");
      expect(args).not.toHaveProperty("ipHash");
    }
  });

  it("returns 429 when rate limited", async () => {
    mockFetchInternalMutation.mockResolvedValue({
      allowed: false,
      remaining: 0,
      windowExpiresAt: Date.now() + 15 * 60 * 1000,
    });

    const response = await POST(buildRequest({ username: "demo_student", password: "demo123" }));
    const json = await response.json();

    expect(response.status).toBe(429);
    expect(json).toEqual({ error: "Too many login attempts. Please try again later." });
    expect(response.headers.get("Retry-After")).toBeTruthy();
    expect(mockFetchInternalQuery).not.toHaveBeenCalled();
  });

  it("returns 503 when rate limit check fails", async () => {
    mockFetchInternalMutation.mockRejectedValue(new Error("Convex unavailable"));

    const response = await POST(buildRequest({ username: "demo_student", password: "demo123" }));
    const json = await response.json();

    expect(response.status).toBe(503);
    expect(json).toEqual({ error: "Authentication service unavailable" });
    expect(mockFetchInternalQuery).not.toHaveBeenCalled();
  });

  it("releases the reservation and returns 503 when internal auth lookup fails", async () => {
    mockFetchInternalQuery.mockRejectedValue(new Error("Missing CONVEX_DEPLOY_KEY"));

    const response = await POST(buildRequest({ username: "demo_student", password: "demo123" }));
    const json = await response.json();

    expect(response.status).toBe(503);
    expect(mockFetchInternalMutation).toHaveBeenLastCalledWith(
      "internal.loginRateLimits.finishLoginAttempt",
      { ...mockFetchInternalMutation.mock.calls[0][1], success: true },
    );
    expect(json).toEqual({ error: "Authentication service unavailable" });
    expect(mockCookieSet).not.toHaveBeenCalled();
  });
});
