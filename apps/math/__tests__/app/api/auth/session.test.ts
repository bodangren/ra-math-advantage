import { describe, it, expect, vi, beforeEach } from "vitest";

const mockFetchInternalQuery = vi.fn();
const mockGetServerSessionClaims = vi.fn();
const mockCookiesGet = vi.fn();
const mockCookiesSet = vi.fn();
const mockCookies = vi.fn(() => Promise.resolve({ get: mockCookiesGet, set: mockCookiesSet }));

vi.mock("next/headers", () => ({ cookies: mockCookies }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: mockFetchInternalQuery,
  internal: { auth: { getAccountSettingsContext: "auth:getAccountSettingsContext" } },
}));
vi.mock("@/lib/auth/server", () => ({ getServerSessionClaims: mockGetServerSessionClaims }));

describe("GET /api/auth/session", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCookies.mockResolvedValue({ get: mockCookiesGet, set: mockCookiesSet });
  });

  it("returns authenticated: false when no cookie", async () => {
    mockCookiesGet.mockReturnValue(undefined);
    const { GET } = await import("@/app/api/auth/session/route");
    const res = await GET();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.authenticated).toBe(false);
  });

  it("returns authenticated: false and clears the cookie for an invalid token or an inactive account", async () => {
    mockCookiesGet.mockReturnValue({ value: "bad-token" });
    mockGetServerSessionClaims.mockResolvedValue(null);
    const { GET } = await import("@/app/api/auth/session/route");
    const res = await GET();
    const body = await res.json();
    expect(body.authenticated).toBe(false);
    expect(mockCookiesSet).toHaveBeenCalledWith(
      "bm_session",
      "",
      expect.objectContaining({ expires: new Date(0) }),
    );
  });

  it("returns authenticated: true with user and profile", async () => {
    mockCookiesGet.mockReturnValue({ value: "valid-token" });
    mockGetServerSessionClaims.mockResolvedValue({
      sub: "p1",
      username: "alice",
      role: "student",
      iat: 0,
      exp: 9999999999,
    });
    mockFetchInternalQuery.mockResolvedValue({
      id: "p1",
      username: "alice",
      role: "student",
      displayName: "Alice",
      organizationId: "org1",
      organizationName: "Demo Org",
    });
    const { GET } = await import("@/app/api/auth/session/route");
    const res = await GET();
    const body = await res.json();
    expect(body.authenticated).toBe(true);
    expect(body.user.username).toBe("alice");
    expect(body.profile).toBeDefined();
  });

  it("keeps the cookie when the account service is unavailable", async () => {
    mockCookiesGet.mockReturnValue({ value: "valid-token" });
    mockGetServerSessionClaims.mockRejectedValue(new Error("offline"));
    const { GET } = await import("@/app/api/auth/session/route");
    await expect(GET()).rejects.toThrow();
    expect(mockCookiesSet).not.toHaveBeenCalled();
  });
});
