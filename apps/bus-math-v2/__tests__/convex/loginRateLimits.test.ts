import { describe, expect, it, vi, beforeEach } from "vitest";
import {
  checkAndIncrementLoginRateLimitHandler,
  cleanupStaleLoginRateLimitsHandler,
  finishLoginAttemptHandler,
} from "../../convex/loginRateLimits";
import { hashIpAddress } from "../../lib/auth/ip-hash";

const LOGIN_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_STALE_ENTRY_THRESHOLD_MS = 24 * 60 * 60 * 1000;

const mockGetUserIdentity = vi.fn();
const mockQuery = vi.fn();
const mockWithIndex = vi.fn();
const mockUnique = vi.fn();
const mockCollect = vi.fn();
const mockFilter = vi.fn();
const mockInsert = vi.fn().mockResolvedValue("new_id_123");
const mockPatch = vi.fn().mockResolvedValue(undefined);
const mockDelete = vi.fn().mockResolvedValue(undefined);

function createMockCtx(role: string | null = "admin", authenticated = true) {
  mockGetUserIdentity.mockResolvedValue(
    authenticated ? { email: role ? "admin@example.com" : undefined } : null,
  );

  mockUnique.mockResolvedValue(null);
  mockCollect.mockResolvedValue([]);
  mockFilter.mockReturnValue({ take: vi.fn().mockResolvedValue([]) });
  mockWithIndex.mockReturnValue({ unique: mockUnique, collect: mockCollect, filter: mockFilter });

  mockQuery.mockImplementation((table: string) => {
    if (table === "profiles") {
      return {
        withIndex: vi.fn().mockImplementation((_idx: string, handler: (q: unknown) => unknown) => {
          const chainableEq = { eq: () => chainableEq };
          handler({ eq: () => chainableEq });
          return {
            unique: vi.fn().mockResolvedValue(role ? { role, email: "admin@example.com" } : null),
          };
        }),
      };
    }
    return { withIndex: mockWithIndex, collect: mockCollect, filter: mockFilter };
  });

  return {
    auth: { getUserIdentity: mockGetUserIdentity },
    db: {
      query: mockQuery,
      insert: mockInsert,
      patch: mockPatch,
      delete: mockDelete,
    },
  };
}

describe("loginRateLimits handler", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("checkAndIncrementLoginRateLimitHandler", () => {
    it("creates new window with attempts=1 on first request", async () => {
      const ctx = createMockCtx();
      mockUnique.mockResolvedValue(null);

      const result = await checkAndIncrementLoginRateLimitHandler(ctx as never, {
        ipHash: "abc123",
      });

      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(4);
      expect(result.windowExpiresAt).toBeGreaterThan(Date.now());
      expect(mockInsert).toHaveBeenCalledWith("login_rate_limits", {
        ipHash: "abc123",
        requestCount: 1,
        windowStart: expect.any(Number),
        createdAt: expect.any(Number),
        updatedAt: expect.any(Number),
      });
    });

    it("increments attempts within active window", async () => {
      const ctx = createMockCtx();
      const existingWindowStart = Date.now();
      mockUnique.mockResolvedValue({
        _id: "entry_123" as never,
        ipHash: "abc123",
        requestCount: 2,
        windowStart: existingWindowStart,
        createdAt: existingWindowStart,
        updatedAt: existingWindowStart,
      });

      const result = await checkAndIncrementLoginRateLimitHandler(ctx as never, {
        ipHash: "abc123",
      });

      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(2);
      expect(mockPatch).toHaveBeenCalledWith("entry_123" as never, {
        requestCount: 3,
        updatedAt: expect.any(Number),
      });
    });

    it("allows exactly 5 requests in window", async () => {
      const ctx = createMockCtx();
      const existingWindowStart = Date.now();
      mockUnique.mockResolvedValue({
        _id: "entry_123" as never,
        ipHash: "abc123",
        requestCount: 4,
        windowStart: existingWindowStart,
        createdAt: existingWindowStart,
        updatedAt: existingWindowStart,
      });

      const result = await checkAndIncrementLoginRateLimitHandler(ctx as never, {
        ipHash: "abc123",
      });

      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(0);
    });

    it("blocks 6th request within same window", async () => {
      const ctx = createMockCtx();
      const existingWindowStart = Date.now();
      mockUnique.mockResolvedValue({
        _id: "entry_123" as never,
        ipHash: "abc123",
        requestCount: 5,
        windowStart: existingWindowStart,
        createdAt: existingWindowStart,
        updatedAt: existingWindowStart,
      });

      const result = await checkAndIncrementLoginRateLimitHandler(ctx as never, {
        ipHash: "abc123",
      });

      expect(result.allowed).toBe(false);
      expect(result.remaining).toBe(0);
      expect(result.windowExpiresAt).toBe(existingWindowStart + LOGIN_RATE_LIMIT_WINDOW_MS);
    });

    it("resets window after expiry", async () => {
      const ctx = createMockCtx();
      const oldWindowStart = Date.now() - LOGIN_RATE_LIMIT_WINDOW_MS - 1000;
      mockUnique.mockResolvedValue({
        _id: "entry_123" as never,
        ipHash: "abc123",
        requestCount: 5,
        windowStart: oldWindowStart,
        createdAt: oldWindowStart,
        updatedAt: oldWindowStart,
      });

      const result = await checkAndIncrementLoginRateLimitHandler(ctx as never, {
        ipHash: "abc123",
      });

      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(4);
      expect(mockPatch).toHaveBeenCalledWith("entry_123" as never, {
        requestCount: 1,
        windowStart: expect.any(Number),
        updatedAt: expect.any(Number),
      });
    });
  });

  describe("Shared school address", () => {
    function classroom(existing?: {
      requestCount: number;
      windowStart: number;
      pending?: string[];
    }) {
      const ctx = createMockCtx();
      let record = existing;
      mockUnique.mockImplementation(async () => (record ? { ...record, _id: "shared" } : null));
      mockInsert.mockImplementation(async (_table, fields) => {
        record = fields;
        return "shared";
      });
      mockPatch.mockImplementation(async (_id, fields) => {
        record = { ...record!, ...fields };
      });
      const ipHash = "school";
      return {
        reserve: (attemptId: string) =>
          checkAndIncrementLoginRateLimitHandler(ctx as never, { ipHash, attemptId }),
        finish: (attemptId: string, success: boolean) =>
          finishLoginAttemptHandler(ctx as never, { ipHash, attemptId, success }),
        record: () => record,
      };
    }
    it("lets one class sign in without erasing previous unsuccessful checks", async () => {
      const { reserve, finish, record } = classroom({ windowStart: Date.now(), requestCount: 2 });
      for (let i = 0; i < 26; i++) {
        const id = "request-" + i;
        expect(await reserve(id)).toMatchObject({ allowed: true, remaining: 2 });
        await finish(id, true);
        expect(record()?.requestCount).toBe(2);
      }
    });
    it("bounds checks in progress and settles each one only once", async () => {
      const { reserve, finish, record } = classroom();
      for (const id of ["a", "b", "c", "d", "e"]) expect((await reserve(id)).allowed).toBe(true);
      expect(await reserve("waiting")).toMatchObject({ allowed: false, busy: true });
      expect(record()?.pending).toHaveLength(5);
      await finish("b", false);
      await finish("b", true);
      await finish("unknown", true);
      expect(record()?.requestCount).toBe(5);
      await finish("c", true);
      await finish("c", true);
      expect(record()?.requestCount).toBe(4);
      expect(await reserve("waiting")).toMatchObject({ allowed: true, remaining: 0 });
      for (const id of ["a", "d", "e", "waiting"]) await finish(id, false);
      expect(await reserve("held")).toMatchObject({ allowed: false, busy: false });
      expect(record()?.requestCount).toBe(5);
      expect(record()?.pending).toEqual([]);
    });
    it("counts an interrupted request but stops asking the class to wait for it", async () => {
      vi.useFakeTimers();
      try {
        const { reserve, record } = classroom({ requestCount: 4, windowStart: Date.now() });
        await reserve("interrupted");
        expect(await reserve("later")).toMatchObject({ allowed: false, busy: true });
        vi.advanceTimersByTime(60000);
        expect(await reserve("later")).toMatchObject({ allowed: false, busy: false });
        expect(record()?.requestCount).toBe(5);
      } finally {
        vi.useRealTimers();
      }
    });

    it("keeps attempts from a prior Worker in the count and clears old records at expiry", async () => {
      const ctx = createMockCtx();
      const earlier = {
        _id: "earlier",
        requestCount: 2,
        windowStart: Date.now(),
        pending: ["previous"],
        ipHash: "shared",
      };
      mockUnique.mockResolvedValue(earlier);
      await checkAndIncrementLoginRateLimitHandler(ctx as never, { ipHash: "shared" });
      expect(mockPatch).toHaveBeenCalledWith("earlier", {
        requestCount: 3,
        updatedAt: expect.any(Number),
      });
      mockUnique.mockResolvedValue({
        ...earlier,
        windowStart: Date.now() - LOGIN_RATE_LIMIT_WINDOW_MS - 1,
      });
      await checkAndIncrementLoginRateLimitHandler(ctx as never, { ipHash: "shared" });
      expect(mockPatch).toHaveBeenLastCalledWith(
        "earlier",
        expect.objectContaining({ requestCount: 1, pending: [] }),
      );
    });

    it("drops old reservations on expiry and ignores late success", async () => {
      const { reserve, finish, record } = classroom({
        requestCount: 5,
        windowStart: Date.now() - LOGIN_RATE_LIMIT_WINDOW_MS - 100,
        pending: ["old"],
      });
      expect((await reserve("new")).allowed).toBe(true);
      await finish("old", true);
      expect(record()).toMatchObject({ requestCount: 1, pending: ["new"] });
      await finish("new", true);
      expect(record()).toMatchObject({ requestCount: 0, pending: [] });
    });
  });

  it("keeps ten failed checks on one account independent of the rest of the class", async () => {
    const ctx = createMockCtx();
    const rows = new Map<string, { _id: string; requestCount: number }>();
    mockWithIndex.mockImplementation((index, where) => {
      expect(index).toBe("by_username");
      const key = where({
        eq: (key: string, name: string) => {
          expect(key).toBe("username");
          return name;
        },
      });
      return { unique: () => rows.get(key) ?? null };
    });
    mockInsert.mockImplementation(async (_, data) =>
      rows.set(data.username, { ...data, _id: data.username }),
    );
    mockPatch.mockImplementation(async (id, data) => Object.assign(rows.get(id)!, data));
    async function check(username: string, success = false) {
      const attempt = { username, attemptId: crypto.randomUUID() };
      const result = await checkAndIncrementLoginRateLimitHandler(ctx as never, attempt);
      if (result.allowed) await finishLoginAttemptHandler(ctx as never, { ...attempt, success });
      return result.allowed;
    }
    for (let i = 0; i < 10; i++) expect(await check("first")).toBe(true);
    expect(await check("first")).toBe(false);
    for (let i = 0; i < 6; i++) expect(await check("class" + i)).toBe(true);
    expect(await check("teacher", true)).toBe(true);
    expect(rows.get("teacher")?.requestCount).toBe(0);
    expect(await check("first")).toBe(false);
  });

  describe("cleanupStaleLoginRateLimitsHandler", () => {
    it("deletes only stale entries", async () => {
      const ctx = createMockCtx("admin");
      const now = Date.now();
      const staleThreshold = now - LOGIN_STALE_ENTRY_THRESHOLD_MS;

      const staleEntries = [
        {
          _id: "stale_1" as never,
          ipHash: "ip1",
          requestCount: 1,
          windowStart: staleThreshold - 1000,
          createdAt: staleThreshold - 1000,
          updatedAt: staleThreshold - 1000,
        },
        {
          _id: "stale_2" as never,
          ipHash: "ip2",
          requestCount: 2,
          windowStart: staleThreshold - 2000,
          createdAt: staleThreshold - 2000,
          updatedAt: staleThreshold - 2000,
        },
      ];
      const take = vi.fn().mockResolvedValue(staleEntries);
      mockWithIndex.mockReturnValue({ take });

      const result = await cleanupStaleLoginRateLimitsHandler(ctx as never);

      expect(mockGetUserIdentity).not.toHaveBeenCalled();
      expect(mockWithIndex).toHaveBeenCalledWith("by_window", expect.any(Function));
      expect(take).toHaveBeenCalledWith(100);
      expect(result.deletedCount).toBe(2);
      expect(mockDelete).toHaveBeenCalledWith("stale_1" as never);
      expect(mockDelete).toHaveBeenCalledWith("stale_2" as never);
    });

    it("returns zero when no stale entries exist", async () => {
      const ctx = createMockCtx("admin");
      mockWithIndex.mockReturnValue({ take: vi.fn().mockResolvedValue([]) });

      const result = await cleanupStaleLoginRateLimitsHandler(ctx as never);

      expect(result.deletedCount).toBe(0);
    });
  });

  describe("hashIpAddress utility", () => {
    it("produces deterministic output for same input", () => {
      const hash1 = hashIpAddress("192.168.1.1");
      const hash2 = hashIpAddress("192.168.1.1");
      expect(hash1).toBe(hash2);
    });

    it("produces different output for different inputs", () => {
      const hash1 = hashIpAddress("192.168.1.1");
      const hash2 = hashIpAddress("192.168.1.2");
      expect(hash1).not.toBe(hash2);
    });

    it("produces 32-character hex string", () => {
      const hash = hashIpAddress("127.0.0.1");
      expect(hash).toMatch(/^[a-f0-9]{32}$/);
    });

    it("handles IPv6 address", () => {
      const hash = hashIpAddress("::1");
      expect(hash).toMatch(/^[a-f0-9]{32}$/);
    });
  });
});
