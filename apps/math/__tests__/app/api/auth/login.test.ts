import { describe, it, expect, vi, beforeEach } from "vitest";

const mockFetchInternalQuery = vi.fn();
const mockFetchInternalMutation = vi.fn();
const mockSignSessionToken = vi.fn();
const mockVerifyPassword = vi.fn();
const mockWorkerVerifyPassword = vi.fn();
const mockCookiesSet = vi.fn();
const mockCookies = vi.fn(() => Promise.resolve({ set: mockCookiesSet }));

vi.mock("next/headers", () => ({ cookies: mockCookies }));
vi.mock("@/lib/auth/passwords", () => ({ verifyPassword: mockVerifyPassword }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: mockFetchInternalQuery,
  fetchInternalMutation: mockFetchInternalMutation,
  internal: {
    rateLimits: {
      resetLoginAttempts: "rateLimits:resetLoginAttempts",
      checkLoginAttempt: "rateLimits:checkLoginAttempt",
    },
    auth: {
      getCredentialByUsername: "auth:getCredentialByUsername",
      getCredentialByUsernameIncludingInactive: "auth:getCredentialByUsernameIncludingInactive",
    },
  },
}));
vi.mock("@math-platform/core-auth", () => ({
  signSessionToken: mockSignSessionToken,
  verifyPassword: mockWorkerVerifyPassword,
  SESSION_COOKIE_NAME: "bm_session",
  SESSION_TTL_SECONDS: 43200,
  PASSWORD_HASH_ITERATIONS: 120000,
  getAuthJwtSecret: () => "test-secret",
}));

describe("POST /api/auth/login", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockVerifyPassword.mockReset();
    mockFetchInternalMutation.mockResolvedValue({
      allowed: true,
      reservation: { id: "row", windowStart: 1, ordinal: 1 },
    });
    mockSignSessionToken.mockResolvedValue("signed-token");
    mockCookies.mockResolvedValue({ set: mockCookiesSet });
  });

  it("returns 400 when body is missing username or password", async () => {
    const { POST } = await import("@/app/api/auth/login/route");
    const req = new Request("http://localhost/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username: "", password: "" }),
      headers: { "Content-Type": "application/json" },
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it.each(["username", "password"])(
    "rejects a %s longer than 255 characters before a database read",
    async (field) => {
      const { POST } = await import("@/app/api/auth/login/route");
      const request = new Request("http://localhost/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          username: "student",
          password: "example",
          [field]: "a".repeat(256),
        }),
      });
      expect((await POST(request)).status).toBe(400);
      expect(mockFetchInternalQuery).not.toHaveBeenCalled();
      expect(mockFetchInternalMutation).not.toHaveBeenCalled();
    },
  );

  it("returns 401 when credential not found", async () => {
    mockFetchInternalQuery.mockResolvedValue(null);
    const { POST } = await import("@/app/api/auth/login/route");
    const req = new Request("http://localhost/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username: "nobody", password: "secret" }),
      headers: { "Content-Type": "application/json" },
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("returns 401 when password does not match", async () => {
    mockFetchInternalQuery.mockResolvedValue({
      profileId: "p1",
      username: "alice",
      role: "student",
      organizationId: "org1",
      passwordHash: "hash",
      passwordSalt: "salt",
      passwordHashIterations: 120000,
      isActive: true,
    });
    mockVerifyPassword.mockResolvedValue(false);
    const { POST } = await import("@/app/api/auth/login/route");
    const req = new Request("http://localhost/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username: "alice", password: "wrong" }),
      headers: { "Content-Type": "application/json" },
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("returns the same failure for deactivated credentials", async () => {
    mockFetchInternalQuery.mockResolvedValue({
      profileId: "p1",
      username: "deactivated",
      role: "student",
      organizationId: "org1",
      passwordHash: "hash",
      passwordSalt: "salt",
      passwordHashIterations: 120000,
      isActive: false,
    });
    const { POST } = await import("@/app/api/auth/login/route");
    const req = new Request("http://localhost/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username: "deactivated", password: "secret" }),
      headers: { "Content-Type": "application/json" },
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.error).toBe("Invalid login credentials");
  });

  it.each([
    ["lookup", mockFetchInternalQuery, "private account data"],
    ["verification", mockVerifyPassword, "private verification detail"],
    [
      "iteration limit",
      mockVerifyPassword,
      "Pbkdf2 failed: iteration counts above 100000 are not supported",
    ],
    ["session", mockSignSessionToken, "private session detail"],
  ] as const)("logs only a fixed category on %s failure", async (stage, operation, reason) => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      mockFetchInternalQuery.mockResolvedValue({ isActive: true });
      mockVerifyPassword.mockResolvedValue(true);
      operation.mockRejectedValueOnce(new Error(reason));
      const { POST } = await import("@/app/api/auth/login/route");
      const response = await POST(
        new Request("https://school.example/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ username: "student", password: "example" }),
        }),
      );
      expect(response.status).toBe(500);
      expect(await response.json()).toEqual({ error: "Authentication service unavailable" });
      expect(mockWorkerVerifyPassword.mock.calls.length).toBe(0);
      expect(mockCookiesSet).not.toHaveBeenCalled();
      expect(log.mock.calls).toEqual([["Login route failed", stage]]);
    } finally {
      log.mockRestore();
    }
  });

  it("returns 200 and sets cookie on valid credentials", async () => {
    const credential = {
      profileId: "p1",
      username: "alice",
      role: "student",
      organizationId: "org1",
      passwordHash: "hash",
      passwordSalt: "salt",
      passwordHashIterations: 120000,
      isActive: true,
    };
    mockFetchInternalQuery.mockResolvedValue(credential);
    mockVerifyPassword.mockResolvedValue(true);
    const { POST } = await import("@/app/api/auth/login/route");
    const req = new Request("http://localhost/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username: "alice", password: "correct" }),
      headers: { "Content-Type": "application/json" },
    });
    const { password } = await req.clone().json();
    const res = await POST(req);
    expect(mockVerifyPassword.mock.calls.length).toBe(1);
    const [input, stored] = mockVerifyPassword.mock.calls[0];
    expect(input === password).toBe(true);
    expect(stored).toEqual({
      salt: credential.passwordSalt,
      iterations: credential.passwordHashIterations,
      passwordHash: credential.passwordHash,
    });
    expect(mockWorkerVerifyPassword.mock.calls.length).toBe(0);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({ ok: true });
    expect(mockFetchInternalMutation).toHaveBeenLastCalledWith("rateLimits:resetLoginAttempts", {
      id: "row",
      windowStart: 1,
      ordinal: 1,
    });
    expect(mockCookiesSet).toHaveBeenCalledWith(
      "bm_session",
      "signed-token",
      expect.objectContaining({ httpOnly: true }),
    );
  });
});

describe("login input and attempt limits", () => {
  it.each([null, 1, [], { username: 12, password: "secret" }, { username: "alice", password: {} }])(
    "rejects invalid JSON shapes: %j",
    async (body) => {
      const { POST } = await import("@/app/api/auth/login/route");
      expect(
        (
          await POST(
            new Request("http://localhost", { method: "POST", body: JSON.stringify(body) }),
          )
        ).status,
      ).toBe(400);
    },
  );
  it("returns 429 before password work when attempts are exhausted", async () => {
    mockFetchInternalMutation.mockResolvedValue({
      allowed: false,
      windowExpiresAt: Date.now() + 60000,
    });
    const { POST } = await import("@/app/api/auth/login/route");
    expect(
      (
        await POST(
          new Request("http://localhost", {
            method: "POST",
            body: JSON.stringify({ username: "alice", password: "secret" }),
          }),
        )
      ).status,
    ).toBe(429);
  });
});

// Only commit a mutation after its handler returns. A rejected handler rolls
// back its writes. The HTTP response does not roll back a prior mutation.
async function loginFixture() {
  const { checkLoginAttempt, resetLoginAttempts } = await import("@/convex/rateLimits");
  const { POST } = await import("@/app/api/auth/login/route");
  type Row = {
    _id: string;
    username: string;
    requestCount: number;
    windowStart: number;
    clearedThrough?: number;
  };
  let committed: Row | null = null;
  let nextId = 0;
  type Handler = { _handler(ctx: unknown, args: unknown): Promise<unknown> };
  const mutate = async (ref: string, args: unknown) => {
    let row = structuredClone(committed);
    const db = {
      query: () => ({ withIndex: () => ({ unique: async () => row }) }),
      get: async (id: string) => (row?._id === id ? row : null),
      insert: async (_table: string, data: Omit<Row, "_id">) => {
        row = { ...data, _id: String(++nextId) };
        return row._id;
      },
      patch: async (id: string, data: Partial<Row>) => {
        if (!row || row._id !== id) throw new Error("Missing row");
        row = { ...row, ...data };
      },
      delete: async (id: string) => {
        if (row?._id !== id) throw new Error("Missing row");
        row = null;
      },
    };
    const mutation =
      ref === "rateLimits:checkLoginAttempt" ? checkLoginAttempt : resetLoginAttempts;
    const result = await (mutation as unknown as Handler)._handler({ db }, args);
    committed = row;
    return result;
  };
  mockFetchInternalMutation.mockImplementation(mutate);
  mockFetchInternalQuery.mockResolvedValue({
    username: "alice",
    profileId: "p1",
    role: "student",
    organizationId: "org",
    isActive: true,
  });
  mockVerifyPassword.mockResolvedValue(false);
  mockCookiesSet.mockClear();
  mockSignSessionToken.mockResolvedValue("test");
  const attempt = () =>
    POST(
      new Request("http://localhost", {
        method: "POST",
        body: JSON.stringify({ username: " alice ", password: "test" }),
      }),
    );
  const reserve = async () =>
    (
      (await mutate("rateLimits:checkLoginAttempt", { username: "alice" })) as {
        reservation: unknown;
      }
    ).reservation;
  const reset = (reservation: unknown) => mutate("rateLimits:resetLoginAttempts", reservation);
  return { attempt, reserve, reset, count: () => committed?.requestCount ?? 0 };
}

it("commits failed attempts, clears them on success, and leaves ten new attempts", async () => {
  const clock = vi.spyOn(Date, "now").mockReturnValue(1000);
  try {
    const f = await loginFixture();
    mockFetchInternalQuery.mockResolvedValueOnce(null).mockResolvedValueOnce({ isActive: false });
    for (let i = 1; i <= 9; i++) {
      expect((await f.attempt()).status).toBe(401);
      expect(f.count()).toBe(i);
    }
    mockVerifyPassword.mockResolvedValueOnce(true);
    expect((await f.attempt()).status).toBe(200);
    expect(f.count()).toBe(0);
    for (let i = 1; i <= 10; i++) expect((await f.attempt()).status).toBe(401);
    expect(f.count()).toBe(10);
    mockFetchInternalQuery.mockClear();
    mockVerifyPassword.mockClear();
    const denied = await f.attempt();
    expect(denied.status).toBe(429);
    expect(denied.headers.get("Retry-After")).toBe("900");
    expect(mockFetchInternalQuery).not.toHaveBeenCalled();
    expect(mockVerifyPassword).not.toHaveBeenCalled();
    expect(mockCookiesSet).toHaveBeenCalledTimes(1);
    clock.mockReturnValue(901000);
    expect((await f.attempt()).status).toBe(401);
    expect(f.count()).toBe(1);
  } finally {
    clock.mockRestore();
  }
});
it("retains newer failures when successful sign-ins finish out of order", async () => {
  const f = await loginFixture();
  const first = await f.reserve();
  const second = await f.reserve();
  await f.reserve();
  await f.reset(second);
  expect(f.count()).toBe(1);
  await f.reset(first);
  expect(f.count()).toBe(1);
  const later = await f.reserve();
  await f.reserve();
  await f.reset(later);
  expect(f.count()).toBe(1);
});
it("ignores delayed success from an expired window", async () => {
  const clock = vi.spyOn(Date, "now").mockReturnValue(1000);
  try {
    const f = await loginFixture();
    const stale = await f.reserve();
    clock.mockReturnValue(901000);
    await f.reserve();
    await f.reset(stale);
    expect(f.count()).toBe(1);
  } finally {
    clock.mockRestore();
  }
});
it("does not issue a cookie when the reset cannot commit", async () => {
  const f = await loginFixture();
  const mutate = mockFetchInternalMutation.getMockImplementation()!;
  mockFetchInternalMutation.mockImplementation(async (ref, args) => {
    if (ref === "rateLimits:resetLoginAttempts") throw new Error("unavailable");
    return mutate(ref, args);
  });
  mockVerifyPassword.mockResolvedValueOnce(true);
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  try {
    expect((await f.attempt()).status).toBe(500);
    expect(f.count()).toBe(1);
    expect(mockCookiesSet).not.toHaveBeenCalled();
  } finally {
    log.mockRestore();
  }
});
