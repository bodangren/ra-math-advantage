import { describe, it, expect, vi, onTestFinished } from "vitest";
import type { Id } from "@/convex/_generated/dataModel";
import { calculateStreak, getPracticeStatsHandler } from "@/convex/srs/dashboard";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

describe("calculateStreak", () => {
  it("counts 06:30 and 09:00 on one school day in Bangkok as one day", () => {
    const early = Date.parse("2027-01-04T23:30:00Z");
    const later = Date.parse("2027-01-05T02:00:00Z");
    expect(calculateStreak([early, later], later)).toBe(1);
    expect(calculateStreak([early - MS_PER_DAY, early], later)).toBe(2);
  });

  it("returns 0 when no completed sessions", () => {
    expect(calculateStreak([], Date.now())).toBe(0);
  });

  it("returns 1 when practiced today only", () => {
    const today = Date.UTC(2026, 3, 25, 0, 0, 0);
    const now = Date.UTC(2026, 3, 25, 14, 0, 0);
    expect(calculateStreak([today + 3600000], now)).toBe(1);
  });

  it("returns 1 when practiced yesterday only", () => {
    const yesterday = Date.UTC(2026, 3, 24, 12, 0, 0);
    const now = Date.UTC(2026, 3, 25, 14, 0, 0);
    expect(calculateStreak([yesterday], now)).toBe(1);
  });

  it("returns 0 when most recent practice was 2+ days ago", () => {
    const twoDaysAgo = Date.UTC(2026, 3, 23, 12, 0, 0);
    const now = Date.UTC(2026, 3, 25, 14, 0, 0);
    expect(calculateStreak([twoDaysAgo], now)).toBe(0);
  });

  it("counts consecutive days backward from most recent", () => {
    const now = Date.UTC(2026, 3, 25, 14, 0, 0);
    const today = Date.UTC(2026, 3, 25, 10, 0, 0);
    const yesterday = Date.UTC(2026, 3, 24, 10, 0, 0);
    const twoDaysAgo = Date.UTC(2026, 3, 23, 10, 0, 0);
    expect(calculateStreak([today, yesterday, twoDaysAgo], now)).toBe(3);
  });

  it("stops counting at a gap in consecutive days", () => {
    const now = Date.UTC(2026, 3, 25, 14, 0, 0);
    const today = Date.UTC(2026, 3, 25, 10, 0, 0);
    const yesterday = Date.UTC(2026, 3, 24, 10, 0, 0);
    const threeDaysAgo = Date.UTC(2026, 3, 22, 10, 0, 0);
    expect(calculateStreak([today, yesterday, threeDaysAgo], now)).toBe(2);
  });

  it("deduplicates multiple sessions on the same day", () => {
    const now = Date.UTC(2026, 3, 25, 14, 0, 0);
    const today1 = Date.UTC(2026, 3, 25, 9, 0, 0);
    const today2 = Date.UTC(2026, 3, 25, 13, 0, 0);
    const yesterday = Date.UTC(2026, 3, 24, 10, 0, 0);
    expect(calculateStreak([today1, today2, yesterday], now)).toBe(2);
  });

  it("works when starting from yesterday instead of today", () => {
    const now = Date.UTC(2026, 3, 25, 14, 0, 0);
    const yesterday = Date.UTC(2026, 3, 24, 10, 0, 0);
    const twoDaysAgo = Date.UTC(2026, 3, 23, 10, 0, 0);
    const threeDaysAgo = Date.UTC(2026, 3, 22, 10, 0, 0);
    expect(calculateStreak([yesterday, twoDaysAgo, threeDaysAgo], now)).toBe(3);
  });

  it("handles long streak correctly", () => {
    const now = Date.UTC(2026, 3, 25, 14, 0, 0);
    const timestamps: number[] = [];
    for (let i = 0; i < 30; i++) {
      timestamps.push(Date.UTC(2026, 3, 25 - i, 10, 0, 0));
    }
    expect(calculateStreak(timestamps, now)).toBe(30);
  });
});

function makeDashboardMockCtx(
  overrides: {
    sessions?: Array<{
      _id: Id<"srs_sessions">;
      studentId: Id<"profiles">;
      startedAt: number;
      completedAt?: number;
      plannedCards: number;
      completedCards: number;
      config: unknown;
    }>;
    queueItems?: Array<{ _id: string }>;
    runtimeMode?: "compare" | "v3_2" | "rollback_v2";
  } = {},
) {
  const { sessions = [], runtimeMode } = overrides;

  const sessionQueryMock = {
    withIndex: vi
      .fn()
      .mockImplementation(
        (
          _indexName: string,
          fn?: (q: { eq: (field: string, value: unknown) => unknown }) => void,
        ) => {
          if (fn) {
            const mockQ: { eq: () => typeof mockQ } = {
              eq: vi.fn().mockReturnThis(),
            };
            fn(mockQ);
          }
          return {
            collect: vi.fn().mockResolvedValue(sessions),
            take: vi.fn().mockResolvedValue(sessions),
            order: vi.fn().mockReturnThis(),
          };
        },
      ),
  };

  const mockQuery = vi.fn().mockImplementation((tableName: string) => {
    if (tableName === "srs_sessions") return sessionQueryMock;
    if (tableName === "srs_runtime_controls") {
      return {
        withIndex: vi.fn().mockReturnValue({
          first: vi.fn().mockResolvedValue(
            runtimeMode === undefined
              ? null
              : {
                  _id: "runtime-1" as Id<"srs_runtime_controls">,
                  scope: "im3",
                  mode: runtimeMode,
                  migrationVersion: "kst-srs.v3.2",
                  updatedAt: 0,
                },
          ),
        }),
      };
    }
    return {
      withIndex: vi.fn().mockReturnValue({
        collect: vi.fn().mockResolvedValue([]),
        order: vi.fn().mockReturnThis(),
      }),
    };
  });

  return {
    db: {
      query: mockQuery,
    },
  };
}

vi.mock("@/convex/queue/queue", () => ({
  resolveDailyPracticeQueueResult: vi.fn().mockResolvedValue({
    items: [],
    reviewLoad: { reviewLoadState: "normal" },
  }),
}));

describe("getPracticeStatsHandler", () => {
  it("returns streak 0 and dueCount 0 when no sessions and no queue", async () => {
    const { db } = makeDashboardMockCtx();
    const { resolveDailyPracticeQueueResult } = await import("@/convex/queue/queue");
    (resolveDailyPracticeQueueResult as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      items: [],
      reviewLoad: { reviewLoadState: "normal" },
    });

    const result = await getPracticeStatsHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { studentId: "student-1" },
    );

    expect(result.streak).toBe(0);
    expect(result.dueCount).toBe(0);
    expect(result.lastPracticedAt).toBeNull();
  });

  it("ignores empty closures and future work when dating a streak", async () => {
    const now = Date.UTC(2026, 11, 27, 12);
    const studentId = "student-1" as Id<"profiles">;
    const session = (completedAt: number, completedCards: number) => ({
      _id: String(completedAt) as Id<"srs_sessions">,
      studentId,
      startedAt: completedAt - 3600000,
      plannedCards: 3,
      completedAt,
      completedCards,
      config: {},
    });
    const read = async (sessions: ReturnType<typeof session>[]) => {
      const { db } = makeDashboardMockCtx({ sessions });
      return getPracticeStatsHandler(
        { db } as unknown as import("@/convex/_generated/server").QueryCtx,
        { studentId, asOfDate: new Date(now).toISOString() },
      );
    };
    expect(await read([session(now, 0), session(now - MS_PER_DAY, 0)])).toMatchObject({
      streak: 0,
      lastPracticedAt: null,
    });
    const yesterday = now - MS_PER_DAY;
    expect(
      await read([
        session(now + 1, 1),
        session(now, 0),
        session(yesterday - 1000, 1),
        session(yesterday, 1),
      ]),
    ).toMatchObject({
      streak: 1,
      lastPracticedAt: new Date(yesterday).toISOString(),
    });
  });

  it("returns streak 1 when practiced today", async () => {
    const now = Date.now();
    const todayStart = new Date(now);
    todayStart.setUTCHours(0, 0, 0, 0);
    const todayMs = todayStart.getTime();

    const { db } = makeDashboardMockCtx({
      sessions: [
        {
          _id: "session-1" as Id<"srs_sessions">,
          studentId: "student-1" as Id<"profiles">,
          startedAt: todayMs,
          completedAt: now,
          plannedCards: 5,
          completedCards: 5,
          config: {},
        },
      ],
    });

    const { resolveDailyPracticeQueueResult } = await import("@/convex/queue/queue");
    (resolveDailyPracticeQueueResult as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      items: [],
      reviewLoad: { reviewLoadState: "normal" },
    });

    const result = await getPracticeStatsHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { studentId: "student-1" },
    );

    expect(result.streak).toBe(1);
    expect(result.lastPracticedAt).not.toBeNull();
  });

  it("returns streak 3 for three consecutive days", async () => {
    // Near midnight, "30 minutes later" can be another school day.
    vi.useFakeTimers({ now: Date.UTC(2027, 0, 6, 5), toFake: ["Date"] });
    onTestFinished(() => void vi.useRealTimers());
    const now = Date.now();
    const todayStart = new Date(now);
    todayStart.setUTCHours(0, 0, 0, 0);
    const todayMs = todayStart.getTime();
    const yesterdayMs = todayMs - MS_PER_DAY;
    const twoDaysAgoMs = todayMs - 2 * MS_PER_DAY;

    const { db } = makeDashboardMockCtx({
      sessions: [
        {
          _id: "session-1" as Id<"srs_sessions">,
          studentId: "student-1" as Id<"profiles">,
          startedAt: twoDaysAgoMs,
          completedAt: twoDaysAgoMs + 30 * 60 * 1000,
          plannedCards: 5,
          completedCards: 5,
          config: {},
        },
        {
          _id: "session-2" as Id<"srs_sessions">,
          studentId: "student-1" as Id<"profiles">,
          startedAt: yesterdayMs,
          completedAt: yesterdayMs + 30 * 60 * 1000,
          plannedCards: 5,
          completedCards: 5,
          config: {},
        },
        {
          _id: "session-3" as Id<"srs_sessions">,
          studentId: "student-1" as Id<"profiles">,
          startedAt: todayMs,
          completedAt: now,
          plannedCards: 5,
          completedCards: 5,
          config: {},
        },
      ],
    });

    const { resolveDailyPracticeQueueResult } = await import("@/convex/queue/queue");
    (resolveDailyPracticeQueueResult as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      items: [],
      reviewLoad: { reviewLoadState: "normal" },
    });

    const result = await getPracticeStatsHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { studentId: "student-1" },
    );

    expect(result.streak).toBe(3);
  });

  it("ignores sessions without completedAt", async () => {
    const { db } = makeDashboardMockCtx({
      sessions: [
        {
          _id: "session-1" as Id<"srs_sessions">,
          studentId: "student-1" as Id<"profiles">,
          startedAt: Date.now(),
          plannedCards: 5,
          completedCards: 0,
          config: {},
        },
      ],
    });

    const { resolveDailyPracticeQueueResult } = await import("@/convex/queue/queue");
    (resolveDailyPracticeQueueResult as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      items: [],
      reviewLoad: { reviewLoadState: "normal" },
    });

    const result = await getPracticeStatsHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { studentId: "student-1" },
    );

    expect(result.streak).toBe(0);
    expect(result.lastPracticedAt).toBeNull();
  });

  it("uses asOfDate for streak calculation instead of Date.now()", async () => {
    const referenceDate = "2026-04-25T14:00:00.000Z";
    const todayMs = Date.UTC(2026, 3, 25, 0, 0, 0);
    const yesterdayMs = todayMs - MS_PER_DAY;
    const twoDaysAgoMs = todayMs - 2 * MS_PER_DAY;

    const { db } = makeDashboardMockCtx({
      sessions: [
        {
          _id: "session-1" as Id<"srs_sessions">,
          studentId: "student-1" as Id<"profiles">,
          startedAt: twoDaysAgoMs,
          completedAt: twoDaysAgoMs + 30 * 60 * 1000,
          plannedCards: 5,
          completedCards: 5,
          config: {},
        },
        {
          _id: "session-2" as Id<"srs_sessions">,
          studentId: "student-1" as Id<"profiles">,
          startedAt: yesterdayMs,
          completedAt: yesterdayMs + 30 * 60 * 1000,
          plannedCards: 5,
          completedCards: 5,
          config: {},
        },
        {
          _id: "session-3" as Id<"srs_sessions">,
          studentId: "student-1" as Id<"profiles">,
          startedAt: todayMs,
          completedAt: todayMs + 30 * 60 * 1000,
          plannedCards: 5,
          completedCards: 5,
          config: {},
        },
      ],
    });

    const { resolveDailyPracticeQueueResult } = await import("@/convex/queue/queue");
    (resolveDailyPracticeQueueResult as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      items: [],
      reviewLoad: { reviewLoadState: "normal" },
    });

    const result = await getPracticeStatsHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { studentId: "student-1", asOfDate: referenceDate },
    );

    expect(result.streak).toBe(3);
  });

  it("returns dueCount from queue length", async () => {
    const { db } = makeDashboardMockCtx();

    const { resolveDailyPracticeQueueResult } = await import("@/convex/queue/queue");
    (resolveDailyPracticeQueueResult as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      items: [{ _id: "item-1" }, { _id: "item-2" }, { _id: "item-3" }],
      reviewLoad: { reviewLoadState: "saturated" },
    });

    const result = await getPracticeStatsHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { studentId: "student-1" },
    );

    expect(result.dueCount).toBe(3);
    expect(result.reviewLoadState).toBe("saturated");
  });

  it("uses the rollback flag to restore the v2 review-day message while retaining the canonical queue", async () => {
    const { db } = makeDashboardMockCtx({ runtimeMode: "rollback_v2" });
    const { resolveDailyPracticeQueueResult } = await import("@/convex/queue/queue");
    (resolveDailyPracticeQueueResult as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      items: [{ _id: "item-1" }],
      reviewLoad: { reviewLoadState: "saturated" },
    });

    const result = await getPracticeStatsHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { studentId: "student-1" },
    );

    expect(result.dueCount).toBe(1);
    expect(result.reviewLoadState).toBe("normal");
  });
});
