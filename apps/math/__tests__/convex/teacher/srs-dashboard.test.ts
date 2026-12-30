import { describe, it, expect, vi } from "vitest";
import { getTeacherSrsDashboardData } from "@/convex/teacher";
import credit from "@/curriculum/im3/skill-graph/im3-independent-practice-credit.json";
import {
  IM3_EQUATION_RATE_NODE,
  IM3_EQUATION_RATE_INDEPENDENT_ACTIVITY_ID,
} from "@/lib/practice/learning-evidence-pilot";
import type { Id } from "@/convex/_generated/dataModel";
import {
  getClassSrsHealth,
  getWeakObjectivesHandler,
  getStrugglingStudentsHandler,
  getMisconceptionSummaryHandler,
} from "@/convex/teacher/srs_queries";
import type { TeacherProficiencyView, ObjectivePriority } from "@math-platform/srs-engine";

function makeTeacherSrsMockCtx(
  overrides: {
    confirmationAt?: number;
    enrollments?: Array<{
      _id: Id<"class_enrollments">;
      classId: Id<"classes">;
      studentId: Id<"profiles">;
      status: "active" | "withdrawn" | "completed";
      enrolledAt: number;
      createdAt: number;
      updatedAt: number;
    }>;
    profiles?: Array<{
      _id: Id<"profiles">;
      username: string;
      displayName?: string | null;
      role: "student" | "teacher" | "admin";
      organizationId: Id<"organizations">;
    }>;
    cards?: Array<{
      _id: Id<"srs_cards">;
      studentId: Id<"profiles">;
      objectiveId: string;
      problemFamilyId: string;
      stability: number;
      difficulty: number;
      state: "new" | "learning" | "review" | "relearning";
      dueDate: string;
      elapsedDays: number;
      scheduledDays: number;
      reps: number;
      lapses: number;
      lastReview?: string;
      createdAt: number;
      updatedAt: number;
    }>;
    sessions?: Array<{
      _id: Id<"srs_sessions">;
      studentId: Id<"profiles">;
      startedAt: number;
      completedAt?: number;
      plannedCards: number;
      completedCards: number;
      config: unknown;
    }>;
    classes?: Array<{
      _id: Id<"classes">;
      name: string;
      teacherId: Id<"profiles">;
    }>;
    reviews?: Array<{
      _id: Id<"srs_review_log">;
      cardId: Id<"srs_cards">;
      studentId: Id<"profiles">;
      rating: string;
      reviewedAt: number;
      evidence: { misconceptionTags?: string[]; [key: string]: unknown };
    }>;
  } = {},
) {
  const {
    enrollments = [],
    profiles = [],
    cards = [],
    sessions = [],
    classes = [],
    reviews = [],
  } = overrides;

  const enrollmentQueryMock = {
    withIndex: vi
      .fn()
      .mockImplementation(
        (
          _indexName: string,
          fn: (q: { eq: (field: string, value: unknown) => unknown }) => void,
        ) => {
          let capturedClassId: Id<"classes"> | null = null;
          const mockQ = {
            eq: vi.fn().mockImplementation((field: string, value: unknown) => {
              if (field === "classId") {
                capturedClassId = value as Id<"classes">;
              }
              return mockQ;
            }),
          };
          fn(mockQ);
          const captured = capturedClassId;
          return {
            collect: vi.fn().mockResolvedValue(enrollments.filter((e) => e.classId === captured)),
          };
        },
      ),
  };

  const profileQueryMock = {
    withIndex: vi
      .fn()
      .mockImplementation(
        (
          _indexName: string,
          fn?: (q: { eq: (field: string, value: unknown) => unknown }) => void,
        ) => {
          let capturedOrgId: Id<"organizations"> | null = null;
          if (fn) {
            const mockQ: {
              eq: (
                field: string,
                value: unknown,
              ) => { eq: (field: string, value: unknown) => unknown };
            } = {
              eq: (field: string, value: unknown) => {
                if (field === "organizationId") {
                  capturedOrgId = value as Id<"organizations">;
                }
                return mockQ;
              },
            };
            fn(mockQ as Parameters<typeof fn>[0]);
          }
          return {
            collect: vi
              .fn()
              .mockResolvedValue(
                profiles.filter((p) => !capturedOrgId || p.organizationId === capturedOrgId),
              ),
          };
        },
      ),
  };

  const cardQueryMock = {
    withIndex: vi
      .fn()
      .mockImplementation(
        (
          _indexName: string,
          fn?: (q: {
            eq: (
              field: string,
              value: unknown,
            ) => { eq: (field: string, value: unknown) => unknown };
          }) => void,
        ) => {
          let capturedStudentId: Id<"profiles"> | null = null;
          if (fn) {
            const mockQ: {
              eq: (
                field: string,
                value: unknown,
              ) => { eq: (field: string, value: unknown) => unknown };
            } = {
              eq: (field: string, value: unknown) => {
                if (field === "studentId") {
                  capturedStudentId = value as Id<"profiles">;
                }
                return mockQ;
              },
            };
            fn(mockQ);
          }
          return {
            take: async (n: number) =>
              cards.filter((c) => c.studentId === capturedStudentId).slice(0, n),
            collect: vi
              .fn()
              .mockResolvedValue(
                cards.filter((c) => !capturedStudentId || c.studentId === capturedStudentId),
              ),
          };
        },
      ),
  };

  const sessionQueryMock = {
    withIndex: vi
      .fn()
      .mockImplementation(
        (
          _indexName: string,
          fn?: (q: {
            eq: (
              field: string,
              value: unknown,
            ) => { eq: (field: string, value: unknown) => unknown };
          }) => void,
        ) => {
          let capturedStudentId: Id<"profiles"> | null = null;
          if (fn) {
            const mockQ: {
              eq: (
                field: string,
                value: unknown,
              ) => { eq: (field: string, value: unknown) => unknown };
            } = {
              eq: (field: string, value: unknown) => {
                if (field === "studentId") {
                  capturedStudentId = value as Id<"profiles">;
                }
                return mockQ;
              },
            };
            fn(mockQ);
          }
          return {
            collect: vi
              .fn()
              .mockResolvedValue(
                sessions.filter((s) => !capturedStudentId || s.studentId === capturedStudentId),
              ),
            order: vi.fn().mockReturnThis(),
          };
        },
      ),
  };

  const classQueryMock = {
    withIndex: vi
      .fn()
      .mockImplementation(
        (
          _indexName: string,
          fn?: (q: { eq: (field: string, value: unknown) => unknown }) => void,
        ) => {
          let capturedClassId: Id<"classes"> | null = null;
          if (fn) {
            const mockQ: { eq: (field: string, value: unknown) => unknown } = {
              eq: (field: string, value: unknown) => {
                if (field === "_id") {
                  capturedClassId = value as Id<"classes">;
                }
                return mockQ;
              },
            };
            fn(mockQ);
          }
          return {
            collect: vi.fn().mockResolvedValue(classes),
            first: vi
              .fn()
              .mockResolvedValue(classes.find((c) => c._id === capturedClassId) ?? null),
          };
        },
      ),
  };

  const reviewQueryMock = {
    withIndex: (_name: string, apply: (q: unknown) => void) => {
      let id: string | undefined;
      let since = -Infinity;
      let until = Infinity;
      const range = {
        eq(_field: string, value: string) {
          id = value;
          return range;
        },
        gte(_field: string, value: number) {
          since = value;
          return range;
        },
        lte(_field: string, value: number) {
          until = value;
          return range;
        },
      };
      apply(range);
      return {
        collect: async () =>
          reviews.filter(
            (r) => r.studentId === id && r.reviewedAt >= since && r.reviewedAt <= until,
          ),
      };
    },
  };

  const mockQuery = vi.fn().mockImplementation((tableName: string) => {
    if (tableName === "learning_evidence")
      return {
        withIndex: vi.fn().mockReturnThis(),
        order: vi.fn().mockReturnThis(),
        filter: vi.fn().mockReturnThis(),
        first: vi
          .fn()
          .mockResolvedValue(
            overrides.confirmationAt === undefined
              ? null
              : { occurredAt: overrides.confirmationAt },
          ),
      };
    if (tableName === "class_enrollments") return enrollmentQueryMock;
    if (tableName === "profiles") return profileQueryMock;
    if (tableName === "srs_cards") return cardQueryMock;
    if (tableName === "srs_sessions") return sessionQueryMock;
    if (tableName === "classes") return classQueryMock;
    if (tableName === "srs_review_log") return reviewQueryMock;
    return {
      withIndex: vi.fn().mockReturnValue({
        collect: vi.fn().mockResolvedValue([]),
        first: vi.fn().mockResolvedValue(null),
      }),
    };
  });

  const mockGet = vi.fn().mockImplementation((tableName: string, id?: string) => {
    if (!id) {
      if (tableName === "teacher-1")
        return Promise.resolve({ _id: tableName, role: "teacher", organizationId: "org" });
      return Promise.resolve(classes.find((c) => c._id === tableName) ?? null);
    }
    if (tableName === "profiles") {
      return Promise.resolve(profiles.find((p) => p._id === id) ?? null);
    }
    if (tableName === "classes") {
      return Promise.resolve(classes.find((c) => c._id === id) ?? null);
    }
    if (tableName === "srs_cards") {
      return Promise.resolve(cards.find((c) => c._id === id) ?? null);
    }
    return Promise.resolve(null);
  });

  return {
    db: {
      query: mockQuery,
      get: mockGet,
    },
    mockQuery,
    mockGet,
  };
}

async function getClassSrsHealthHandler(
  ctx: import("@/convex/_generated/server").QueryCtx,
  args: { classId: string },
) {
  return (
    getClassSrsHealth as unknown as {
      _handler(
        ctx: unknown,
        args: { userId: string; classId: string },
      ): Promise<{
        totalActiveStudents: number;
        practicedToday: number;
        avgStabilityDays: number;
        totalCards: number;
      } | null>;
    }
  )._handler(ctx, { ...args, userId: "teacher-1" });
}

describe("getTeacherSrsDashboardData", () => {
  it("starts a new practice day at midnight in Bangkok and counts each day once", async () => {
    const classId = "class-1" as Id<"classes">;
    const studentId = "s1" as Id<"profiles">;
    const midnight = Date.parse("2027-01-05T00:00:00+07:00");
    const minute = 60_000;
    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math", teacherId: "teacher-1" as Id<"profiles"> }],
      profiles: [
        {
          _id: studentId,
          role: "student",
          username: "Taylor",
          organizationId: "org" as Id<"organizations">,
        },
      ],
      enrollments: [
        {
          _id: "e" as Id<"class_enrollments">,
          classId,
          studentId,
          status: "active",
          createdAt: 1,
          updatedAt: 1,
          enrolledAt: 1,
        },
      ],
      sessions: [-1, 1, 420].map((offset) => ({
        _id: String(offset) as Id<"srs_sessions">,
        studentId,
        startedAt: midnight + (offset - 1) * minute,
        completedAt: midnight + offset * minute,
        completedCards: 1,
        plannedCards: 1,
        config: {},
      })),
    });
    const query = getTeacherSrsDashboardData as unknown as {
      _handler(ctx: unknown, args: unknown): Promise<unknown>;
    };
    for (const [offset, practicedToday, streak] of [
      [-1, 1, 1],
      [0, 0, 1],
      [419, 1, 2],
      [420, 1, 2],
    ]) {
      const now = midnight + offset * minute;
      expect(await query._handler({ db }, { userId: "teacher-1", classId, now })).toMatchObject({
        classHealth: { practicedToday },
        streaks: [{ studentId, streak }],
      });
    }
  });

  it("scopes all panels to the same active students in each group", async () => {
    const classId = "class-1" as Id<"classes">;
    const ids = Array.from({ length: 43 }, (_, i) => ("s" + i) as Id<"profiles">);
    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math", teacherId: "teacher-1" as Id<"profiles"> }],
      profiles: ids.map((_id, i) => ({
        _id,
        username: _id,
        role: i === 41 ? "teacher" : "student",
        organizationId: (i === 42 ? "other" : "org") as Id<"organizations">,
      })),
      enrollments: [...ids, ids[0]].map((studentId, i) => ({
        _id: ("e" + i) as Id<"class_enrollments">,
        classId,
        studentId,
        status: "active",
        createdAt: 1,
        updatedAt: 1,
        enrolledAt: i === 40 ? 101 : 1,
      })),
      cards: ids.map((studentId, i) => ({
        _id: ("card" + i) as Id<"srs_cards">,
        studentId,
        objectiveId: "F.IF.1",
        problemFamilyId: "set",
        stability: 3,
        difficulty: 3,
        state: "review",
        dueDate: "1970-01-01T00:00:00.001Z",
        elapsedDays: 0,
        scheduledDays: 1,
        reps: 1,
        lapses: 0,
        createdAt: 1,
        updatedAt: 1,
      })),
      reviews: ids.flatMap((studentId, i) =>
        [90, 110].map((reviewedAt) => ({
          _id: (studentId + reviewedAt) as Id<"srs_review_log">,
          studentId,
          cardId: ("card" + i) as Id<"srs_cards">,
          rating: "again",
          reviewedAt,
          evidence: { misconceptionTags: ["sign"] },
        })),
      ),
    });
    const query = getTeacherSrsDashboardData as unknown as {
      _handler(ctx: unknown, args: unknown): Promise<unknown>;
    };
    for (let reportStart = 0; reportStart < 40; reportStart += 4) {
      const group = ids.slice(reportStart, reportStart + 4);
      expect(
        await query._handler({ db }, { userId: "teacher-1", classId, reportStart, now: 100 }),
      ).toMatchObject({
        reportStudentIds: ids.slice(0, 40),
        nextStart: reportStart === 36 ? null : reportStart + 4,
        classHealth: { totalCards: 4 },
        overdueLoad: {
          totalOverdue: 4,
          perStudent: group.map((studentId) => ({ studentId, overdueCount: 1 })),
        },
        strugglingStudents: group.map((studentId) => ({ studentId })),
        misconceptions: [{ tag: "sign", count: 4 }],
      });
    }
  });
  async function load(
    failedTable?: string,
    links = [
      { problemFamilyId: "set", objectiveId: "F.IF.1", stability: 2 },
      { problemFamilyId: "set", objectiveId: "F.IF.1", stability: 5 },
    ],
    confirmationAt?: number,
  ) {
    const classId = "class-1" as Id<"classes">;
    const studentId = "s1" as Id<"profiles">;
    const { db } = makeTeacherSrsMockCtx({
      confirmationAt,
      classes: [{ _id: classId, name: "Math", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments: [
        {
          _id: "e" as Id<"class_enrollments">,
          classId,
          studentId,
          status: "active",
          createdAt: 0,
          updatedAt: 0,
          enrolledAt: 1,
        },
      ],
      profiles: [
        {
          _id: studentId,
          role: "student",
          username: "Taylor",
          organizationId: "org" as Id<"organizations">,
        },
      ],
      cards: links.map((link, i) => ({
        _id: String(i) as Id<"srs_cards">,
        studentId,
        ...link,
        difficulty: 3,
        state: "review" as const,
        dueDate: "2020-01-01T00:00:00Z",
        elapsedDays: 0,
        scheduledDays: 1,
        reps: 1,
        lapses: 0,
        createdAt: 0,
        updatedAt: 0,
      })),
      reviews: links.flatMap(({ problemFamilyId }, i) =>
        problemFamilyId.startsWith("math.im3.")
          ? [
              {
                _id: ("review" + i) as Id<"srs_review_log">,
                cardId: String(i) as Id<"srs_cards">,
                studentId,
                rating: "again",
                reviewedAt: Date.now() - 60_000,
                evidence: { misconceptionTags: ["sign"] },
              },
            ]
          : [],
      ),
      sessions: [
        {
          _id: "session" as Id<"srs_sessions">,
          studentId,
          startedAt: 0,
          completedAt: Date.now(),
          completedCards: 2,
          plannedCards: 2,
          config: {},
        },
      ],
    });
    const query = (table: string) => {
      if (table !== failedTable) return db.query(table);
      const failure = {
        withIndex: () => failure,
        filter: () => failure,
        collect: async () => {
          throw new Error("query failed");
        },
      };
      return failure;
    };
    return (
      getTeacherSrsDashboardData as unknown as {
        _handler(ctx: unknown, args: { userId: string; classId: string }): Promise<unknown>;
      }
    )._handler({ db: { ...db, query } }, { userId: "teacher-1", classId });
  }
  it("omits unconfirmed pilot cards from teacher counts and keeps ordinary practice", async () => {
    const links = [
      {
        problemFamilyId: IM3_EQUATION_RATE_INDEPENDENT_ACTIVITY_ID,
        objectiveId: IM3_EQUATION_RATE_NODE,
        stability: 1,
      },
      { problemFamilyId: "set", objectiveId: "F.IF.1", stability: 5 },
    ];
    expect(await load(undefined, links)).toMatchObject({
      classHealth: { totalCards: 1, avgStabilityDays: 5 },
      overdueLoad: { totalOverdue: 1, perStudent: [{ overdueCount: 1 }] },
      strugglingStudents: [{ overdueCount: 1, weakestObjective: "F.IF.1", avgStabilityDays: 5 }],
      misconceptions: [],
    });
    // Confirmation makes the review due. It cannot validate the earlier mistake.
    expect(await load(undefined, links, Date.now() - 30_000)).toMatchObject({
      classHealth: { totalCards: 2 },
      overdueLoad: { totalOverdue: 2 },
      misconceptions: [],
    });
    expect(await load(undefined, links, Date.now() - 120_000)).toMatchObject({
      misconceptions: [{ tag: "sign", count: 1, affectedObjectives: [IM3_EQUATION_RATE_NODE] }],
    });
  });
  it("excludes held, withdrawn and mismatched cards from overdue counts and student urgency", async () => {
    const current = credit.assigned["1.1-1"];
    const stale = [
      {
        problemFamilyId: "math.im3.lesson.1.1.example-3.independent",
        objectiveId: current,
        stability: 1,
      },
      {
        problemFamilyId: "math.im3.lesson.4.4.example-1.independent",
        objectiveId: credit.withdrawn["4.4-1"],
        stability: 0.5,
      },
      {
        problemFamilyId: "math.im3.lesson.1.1.example-2.independent",
        objectiveId: current,
        stability: 2,
      },
    ];
    expect(await load(undefined, stale)).toMatchObject({
      misconceptions: [],
      classHealth: { totalCards: 0, totalActiveStudents: 0 },
      overdueLoad: { totalOverdue: 0, perStudent: [{ overdueCount: 0 }] },
      strugglingStudents: [],
    });
    expect(
      await load(undefined, [
        ...stale,
        {
          problemFamilyId: "math.im3.lesson.1.1.example-1.independent",
          objectiveId: current,
          stability: 3,
        },
        { problemFamilyId: "set", objectiveId: "F.IF.1", stability: 5 },
      ]),
    ).toMatchObject({
      classHealth: { totalCards: 2, avgStabilityDays: 4 },
      overdueLoad: { totalOverdue: 2, perStudent: [{ overdueCount: 2 }] },
      strugglingStudents: [{ overdueCount: 2, weakestObjective: current, avgStabilityDays: 4 }],
      misconceptions: [{ tag: "sign", count: 1, affectedObjectives: [current] }],
    });
  });
  it("reports card-weighted stability in days and preserves empty findings", async () => {
    expect(await load()).toMatchObject({
      classHealth: { avgStabilityDays: 3.5, totalCards: 2, practicedToday: 1 },
      strugglingStudents: [{ avgStabilityDays: 3.5, overdueCount: 2 }],
      misconceptions: [],
    });
  });
  it("distinguishes a failed misconception lookup from an empty result", async () => {
    expect(await load("srs_review_log")).toMatchObject({
      misconceptions: null,
      weakObjectives: null,
      strugglingStudents: [{ overdueCount: 2 }],
    });
  });
  it("keeps the cards when sessions fail", async () => {
    expect(await load("srs_sessions")).toMatchObject({
      classHealth: { practicedToday: null, totalCards: 2 },
      streaks: null,
      strugglingStudents: [{ overdueCount: 2 }],
    });
  });
  it("keeps streaks when cards fail", async () => {
    expect(await load("srs_cards")).toMatchObject({
      classHealth: null,
      overdueLoad: null,
      streaks: [{ displayName: "Taylor", streak: 1 }],
      strugglingStudents: null,
      misconceptions: [],
    });
  });
});

async function getOverdueLoadHandler(
  ctx: import("@/convex/_generated/server").QueryCtx,
  args: { classId: string },
) {
  const classDocId = args.classId as Id<"classes">;

  const enrollments = await ctx.db
    .query("class_enrollments")
    .withIndex("by_class", (q) => q.eq("classId", classDocId))
    .collect();

  const activeStudents = enrollments.filter((e) => e.status === "active");
  const studentIds = activeStudents.map((e) => e.studentId);

  const now = new Date().toISOString();

  const perStudent: Array<{ studentId: string; overdueCount: number }> = [];
  let totalOverdue = 0;

  for (const studentId of studentIds) {
    const cards = await ctx.db
      .query("srs_cards")
      .withIndex("by_student", (q) => q.eq("studentId", studentId))
      .collect();

    const overdueCards = cards.filter((c) => c.dueDate < now);
    const overdueCount = overdueCards.length;
    totalOverdue += overdueCount;
    perStudent.push({ studentId, overdueCount });
  }

  return {
    totalOverdue,
    perStudent,
  };
}

async function getPracticeStreaksHandler(
  ctx: import("@/convex/_generated/server").QueryCtx,
  args: { classId: string; limit?: number },
) {
  const limit = args.limit ?? 5;
  const classDocId = args.classId as Id<"classes">;

  const enrollments = await ctx.db
    .query("class_enrollments")
    .withIndex("by_class", (q) => q.eq("classId", classDocId))
    .collect();

  const activeStudents = enrollments.filter((e) => e.status === "active");

  const now = Date.now();
  const todayStart = new Date(now);
  todayStart.setUTCHours(0, 0, 0, 0);
  const todayMs = todayStart.getTime();
  const yesterdayMs = todayMs - 24 * 60 * 60 * 1000;

  const studentStreaks: Array<{ studentId: string; displayName: string; streak: number }> = [];

  for (const enrollment of activeStudents) {
    const profile = await ctx.db.get("profiles", enrollment.studentId);
    if (!profile) continue;

    const sessions = await ctx.db
      .query("srs_sessions")
      .withIndex("by_student", (q) => q.eq("studentId", enrollment.studentId))
      .collect();

    const completedSessions = sessions.filter((s) => s.completedAt !== undefined);

    if (completedSessions.length === 0) continue;

    const uniqueDays = Array.from(
      new Set(
        completedSessions.map((s) => {
          const d = new Date(s.completedAt!);
          return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
        }),
      ),
    ).sort((a, b) => b - a);

    const mostRecent = uniqueDays[0];
    let streak = 0;

    if (mostRecent === todayMs || mostRecent === yesterdayMs) {
      streak = 1;
      let checkDay = mostRecent;
      for (let i = 1; i < uniqueDays.length; i++) {
        const expected = checkDay - 24 * 60 * 60 * 1000;
        if (uniqueDays[i] === expected) {
          streak++;
          checkDay = uniqueDays[i];
        } else if (uniqueDays[i] < expected) {
          break;
        }
      }
    }

    if (streak > 0) {
      studentStreaks.push({
        studentId: enrollment.studentId,
        displayName: profile.displayName ?? profile.username,
        streak,
      });
    }
  }

  studentStreaks.sort((a, b) => b.streak - a.streak);
  return studentStreaks.slice(0, limit);
}

describe("getClassSrsHealthHandler", () => {
  it("does not disclose health for an unavailable class", async () => {
    const { db } = makeTeacherSrsMockCtx({ classes: [] });

    const result = await getClassSrsHealthHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "nonexistent" },
    );

    expect(result).toBeNull();
  });

  it("returns zero counts for class with no enrollments", async () => {
    const classId = "class-1" as Id<"classes">;
    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments: [],
    });

    const result = await getClassSrsHealthHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
    );

    expect(result).not.toBeNull();
    expect(result!.totalActiveStudents).toBe(0);
    expect(result!.practicedToday).toBe(0);
    expect(result!.avgStabilityDays).toBe(0);
    expect(result!.totalCards).toBe(0);
  });

  it("returns total active students count correctly", async () => {
    const classId = "class-1" as Id<"classes">;
    const student1Id = "student-1" as Id<"profiles">;
    const student2Id = "student-2" as Id<"profiles">;

    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments: [
        {
          _id: "enr-1" as Id<"class_enrollments">,
          classId,
          studentId: student1Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          _id: "enr-2" as Id<"class_enrollments">,
          classId,
          studentId: student2Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      cards: [
        {
          _id: "card-1" as Id<"srs_cards">,
          studentId: student1Id,
          objectiveId: "obj-1",
          problemFamilyId: "pf-1",
          stability: 50,
          difficulty: 3,
          state: "review",
          dueDate: "2026-04-20T00:00:00.000Z",
          elapsedDays: 2,
          scheduledDays: 5,
          reps: 3,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          _id: "card-2" as Id<"srs_cards">,
          studentId: student2Id,
          objectiveId: "obj-1",
          problemFamilyId: "pf-1",
          stability: 30,
          difficulty: 3,
          state: "review",
          dueDate: "2026-04-20T00:00:00.000Z",
          elapsedDays: 1,
          scheduledDays: 3,
          reps: 1,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      sessions: [],
    });

    const result = await getClassSrsHealthHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
    );

    expect(result).not.toBeNull();
    expect(result!.totalActiveStudents).toBe(2);
    expect(result!.totalCards).toBe(2);
  });

  it("calculates mean stability across all cards", async () => {
    const classId = "class-1" as Id<"classes">;
    const student1Id = "student-1" as Id<"profiles">;

    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments: [
        {
          _id: "enr-1" as Id<"class_enrollments">,
          classId,
          studentId: student1Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      cards: [
        {
          _id: "card-1" as Id<"srs_cards">,
          studentId: student1Id,
          objectiveId: "obj-1",
          problemFamilyId: "pf-1",
          stability: 60,
          difficulty: 3,
          state: "review",
          dueDate: "2026-04-20T00:00:00.000Z",
          elapsedDays: 2,
          scheduledDays: 5,
          reps: 3,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          _id: "card-2" as Id<"srs_cards">,
          studentId: student1Id,
          objectiveId: "obj-1",
          problemFamilyId: "pf-2",
          stability: 40,
          difficulty: 3,
          state: "review",
          dueDate: "2026-04-20T00:00:00.000Z",
          elapsedDays: 1,
          scheduledDays: 3,
          reps: 1,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      sessions: [],
    });

    const result = await getClassSrsHealthHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
    );

    expect(result).not.toBeNull();
    expect(result!.totalCards).toBe(2);
    expect(result!.avgStabilityDays).toBe(50);
  });

  it("counts students who practiced today", async () => {
    const classId = "class-1" as Id<"classes">;
    const student1Id = "student-1" as Id<"profiles">;
    const student2Id = "student-2" as Id<"profiles">;

    const todayStart = new Date();
    todayStart.setUTCHours(0, 0, 0, 0);
    const todayMs = todayStart.getTime();
    const yesterdayMs = todayMs - 24 * 60 * 60 * 1000;

    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments: [
        {
          _id: "enr-1" as Id<"class_enrollments">,
          classId,
          studentId: student1Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          _id: "enr-2" as Id<"class_enrollments">,
          classId,
          studentId: student2Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      cards: [],
      sessions: [
        {
          _id: "session-1" as Id<"srs_sessions">,
          studentId: student1Id,
          startedAt: yesterdayMs,
          completedAt: yesterdayMs + 30 * 60 * 1000,
          plannedCards: 10,
          completedCards: 10,
          config: {},
        },
        {
          _id: "session-2" as Id<"srs_sessions">,
          studentId: student2Id,
          startedAt: todayMs,
          completedAt: todayMs + 30 * 60 * 1000,
          plannedCards: 5,
          completedCards: 5,
          config: {},
        },
      ],
    });

    const result = await getClassSrsHealthHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
    );

    expect(result).not.toBeNull();
    expect(result!.practicedToday).toBe(1);
  });
});

describe("getOverdueLoadHandler", () => {
  it("returns zero overdue when no students enrolled", async () => {
    const { db } = makeTeacherSrsMockCtx({ classes: [] });

    const result = await getOverdueLoadHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "nonexistent" },
    );

    expect(result).not.toBeNull();
    expect(result!.totalOverdue).toBe(0);
    expect(result!.perStudent).toEqual([]);
  });

  it("returns zero overdue for class with no cards", async () => {
    const classId = "class-1" as Id<"classes">;
    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments: [],
      cards: [],
    });

    const result = await getOverdueLoadHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
    );

    expect(result).not.toBeNull();
    expect(result!.totalOverdue).toBe(0);
    expect(result!.perStudent).toEqual([]);
  });

  it("correctly identifies overdue cards", async () => {
    const classId = "class-1" as Id<"classes">;
    const student1Id = "student-1" as Id<"profiles">;
    const student2Id = "student-2" as Id<"profiles">;

    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments: [
        {
          _id: "enr-1" as Id<"class_enrollments">,
          classId,
          studentId: student1Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          _id: "enr-2" as Id<"class_enrollments">,
          classId,
          studentId: student2Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      cards: [
        {
          _id: "card-1" as Id<"srs_cards">,
          studentId: student1Id,
          objectiveId: "obj-1",
          problemFamilyId: "pf-1",
          stability: 30,
          difficulty: 3,
          state: "review",
          dueDate: "2020-01-01T00:00:00.000Z",
          elapsedDays: 100,
          scheduledDays: 7,
          reps: 3,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          _id: "card-2" as Id<"srs_cards">,
          studentId: student1Id,
          objectiveId: "obj-1",
          problemFamilyId: "pf-1",
          stability: 30,
          difficulty: 3,
          state: "review",
          dueDate: "2030-01-01T00:00:00.000Z",
          elapsedDays: 0,
          scheduledDays: 7,
          reps: 3,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          _id: "card-3" as Id<"srs_cards">,
          studentId: student2Id,
          objectiveId: "obj-1",
          problemFamilyId: "pf-1",
          stability: 30,
          difficulty: 3,
          state: "review",
          dueDate: "2020-01-01T00:00:00.000Z",
          elapsedDays: 100,
          scheduledDays: 7,
          reps: 3,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
    });

    const result = await getOverdueLoadHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
    );

    expect(result).not.toBeNull();
    expect(result!.totalOverdue).toBe(2);
    expect(result!.perStudent).toHaveLength(2);
    const s1Overdue = result!.perStudent.find((s) => s.studentId === student1Id);
    const s2Overdue = result!.perStudent.find((s) => s.studentId === student2Id);
    expect(s1Overdue!.overdueCount).toBe(1);
    expect(s2Overdue!.overdueCount).toBe(1);
  });
});

describe("getPracticeStreaksHandler", () => {
  it("returns empty array for class with no students", async () => {
    const classId = "class-1" as Id<"classes">;
    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments: [],
    });

    const result = await getPracticeStreaksHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
    );

    expect(result).toEqual([]);
  });

  it("returns students sorted by streak length descending", async () => {
    const classId = "class-1" as Id<"classes">;
    const student1Id = "student-1" as Id<"profiles">;
    const student2Id = "student-2" as Id<"profiles">;

    const todayStart = new Date();
    todayStart.setUTCHours(0, 0, 0, 0);
    const todayMs = todayStart.getTime();
    const yesterdayMs = todayMs - 24 * 60 * 60 * 1000;
    const twoDaysAgoMs = todayMs - 2 * 24 * 60 * 60 * 1000;

    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments: [
        {
          _id: "enr-1" as Id<"class_enrollments">,
          classId,
          studentId: student1Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          _id: "enr-2" as Id<"class_enrollments">,
          classId,
          studentId: student2Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      profiles: [
        {
          _id: student1Id,
          username: "student1",
          displayName: "Alice Student",
          role: "student",
          organizationId: "org-1" as Id<"organizations">,
        },
        {
          _id: student2Id,
          username: "student2",
          displayName: "Bob Student",
          role: "student",
          organizationId: "org-1" as Id<"organizations">,
        },
      ],
      sessions: [
        {
          _id: "session-s1-1" as Id<"srs_sessions">,
          studentId: student1Id,
          startedAt: todayMs,
          completedAt: todayMs + 30 * 60 * 1000,
          plannedCards: 10,
          completedCards: 10,
          config: {},
        },
        {
          _id: "session-s1-2" as Id<"srs_sessions">,
          studentId: student1Id,
          startedAt: yesterdayMs,
          completedAt: yesterdayMs + 30 * 60 * 1000,
          plannedCards: 10,
          completedCards: 10,
          config: {},
        },
        {
          _id: "session-s1-3" as Id<"srs_sessions">,
          studentId: student1Id,
          startedAt: twoDaysAgoMs,
          completedAt: twoDaysAgoMs + 30 * 60 * 1000,
          plannedCards: 10,
          completedCards: 10,
          config: {},
        },
        {
          _id: "session-s2-1" as Id<"srs_sessions">,
          studentId: student2Id,
          startedAt: todayMs,
          completedAt: todayMs + 30 * 60 * 1000,
          plannedCards: 5,
          completedCards: 5,
          config: {},
        },
        {
          _id: "session-s2-2" as Id<"srs_sessions">,
          studentId: student2Id,
          startedAt: yesterdayMs,
          completedAt: yesterdayMs + 30 * 60 * 1000,
          plannedCards: 5,
          completedCards: 5,
          config: {},
        },
      ],
    });

    const result = await getPracticeStreaksHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
    );

    expect(result).toHaveLength(2);
    expect(result[0].displayName).toBe("Alice Student");
    expect(result[0].streak).toBe(3);
    expect(result[1].displayName).toBe("Bob Student");
    expect(result[1].streak).toBe(2);
  });

  it("caps at top 5 by default", async () => {
    const classId = "class-1" as Id<"classes">;

    const todayStart = new Date();
    todayStart.setUTCHours(0, 0, 0, 0);
    const todayMs = todayStart.getTime();
    const yesterdayMs = todayMs - 24 * 60 * 60 * 1000;

    const enrollments = [];
    const sessions = [];
    const profiles = [];

    for (let i = 0; i < 10; i++) {
      const studentId = `student-${i}` as Id<"profiles">;
      enrollments.push({
        _id: `enr-${i}` as Id<"class_enrollments">,
        classId,
        studentId,
        status: "active" as const,
        enrolledAt: Date.now(),
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      profiles.push({
        _id: studentId,
        username: `student${i}`,
        displayName: `Student ${i}`,
        role: "student" as const,
        organizationId: "org-1" as Id<"organizations">,
      });
      sessions.push({
        _id: `session-${i}` as Id<"srs_sessions">,
        studentId,
        startedAt: todayMs,
        completedAt: todayMs + 30 * 60 * 1000,
        plannedCards: 5,
        completedCards: 5,
        config: {},
      });
      sessions.push({
        _id: `session-${i}-y` as Id<"srs_sessions">,
        studentId,
        startedAt: yesterdayMs,
        completedAt: yesterdayMs + 30 * 60 * 1000,
        plannedCards: 5,
        completedCards: 5,
        config: {},
      });
    }

    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments,
      profiles,
      sessions,
    });

    const result = await getPracticeStreaksHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
    );

    expect(result).toHaveLength(5);
  });

  it("excludes students with no completed sessions", async () => {
    const classId = "class-1" as Id<"classes">;
    const student1Id = "student-1" as Id<"profiles">;
    const student2Id = "student-2" as Id<"profiles">;

    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments: [
        {
          _id: "enr-1" as Id<"class_enrollments">,
          classId,
          studentId: student1Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          _id: "enr-2" as Id<"class_enrollments">,
          classId,
          studentId: student2Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      profiles: [
        {
          _id: student1Id,
          username: "student1",
          displayName: "Active Student",
          role: "student",
          organizationId: "org-1" as Id<"organizations">,
        },
        {
          _id: student2Id,
          username: "student2",
          displayName: "Inactive Student",
          role: "student",
          organizationId: "org-1" as Id<"organizations">,
        },
      ],
      sessions: [
        {
          _id: "session-1" as Id<"srs_sessions">,
          studentId: student1Id,
          startedAt: Date.now(),
          completedAt: Date.now(),
          plannedCards: 10,
          completedCards: 10,
          config: {},
        },
      ],
    });

    const result = await getPracticeStreaksHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
    );

    expect(result).toHaveLength(1);
    expect(result[0].displayName).toBe("Active Student");
  });
});

function makeMockProficiencyView(
  overrides: Partial<TeacherProficiencyView> &
    Pick<TeacherProficiencyView, "objectiveId" | "classProficientCount">,
): TeacherProficiencyView {
  return {
    standardCode: overrides.objectiveId,
    standardDescription: "",
    priority: "essential" as ObjectivePriority,
    proficiencyLabel: "in_progress",
    retentionStrength: 0.5,
    practiceCoverage: 0.5,
    fluencyConfidence: "medium",
    evidenceConfidence: "medium",
    isProficient: false,
    problemFamilyDetails: [],
    missingBaselines: [],
    lowConfidenceReasons: [],
    guidance: "",
    classAvgRetention: 0.5,
    classStrugglingStudents: [],
    ...overrides,
  };
}

describe("getWeakObjectivesHandler", () => {
  it("returns empty array when no students enrolled", async () => {
    const { db } = makeTeacherSrsMockCtx({ enrollments: [] });

    const result = await getWeakObjectivesHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
      async () => [],
    );

    expect(result).toEqual([]);
  });

  it("returns only objectives where <50% of class is proficient", async () => {
    const classId = "class-1" as Id<"classes">;
    const student1Id = "student-1" as Id<"profiles">;
    const student2Id = "student-2" as Id<"profiles">;

    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments: [
        {
          _id: "enr-1" as Id<"class_enrollments">,
          classId,
          studentId: student1Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          _id: "enr-2" as Id<"class_enrollments">,
          classId,
          studentId: student2Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
    });

    const mockProficiency: TeacherProficiencyView[] = [
      makeMockProficiencyView({
        objectiveId: "obj-1",
        classProficientCount: 0,
        classAvgRetention: 0.3,
        classStrugglingStudents: [student1Id, student2Id],
        priority: "essential",
        standardCode: "S1",
        standardDescription: "Objective 1",
      }),
      makeMockProficiencyView({
        objectiveId: "obj-2",
        classProficientCount: 1,
        classAvgRetention: 0.9,
        classStrugglingStudents: [],
        priority: "essential",
        standardCode: "S2",
        standardDescription: "Objective 2",
      }),
      makeMockProficiencyView({ objectiveId: "unseen", classProficientCount: 0 }),
    ];

    const result = await getWeakObjectivesHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
      async () => mockProficiency,
    );

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ evidenceCount: 2, studentCount: 2 });
    const group = await getWeakObjectivesHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1", studentIds: [student1Id, student2Id] },
      async () => mockProficiency,
    );
    expect(group).toHaveLength(2);
    expect(group[1]).toMatchObject({
      objectiveId: "obj-2",
      proficientPercent: 100,
      evidenceCount: 1,
      studentCount: 2,
    });
    expect(result[0].objectiveId).toBe("obj-1");
    expect(result[0].proficientPercent).toBe(0);
    expect(result[0].avgRetention).toBe(0.3);
    expect(result[0].strugglingStudentCount).toBe(2);
    expect(result[0].standardCode).toBe("S1");
    expect(result[0].standardDescription).toBe("Objective 1");
  });

  it("sorts by essential priority first, then proficiency ascending", async () => {
    const classId = "class-1" as Id<"classes">;
    const student1Id = "student-1" as Id<"profiles">;
    const student2Id = "student-2" as Id<"profiles">;

    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments: [
        {
          _id: "enr-1" as Id<"class_enrollments">,
          classId,
          studentId: student1Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          _id: "enr-2" as Id<"class_enrollments">,
          classId,
          studentId: student2Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
    });

    const mockProficiency: TeacherProficiencyView[] = [
      makeMockProficiencyView({
        objectiveId: "obj-supporting",
        classProficientCount: 0,
        classStrugglingStudents: [student1Id],
        classAvgRetention: 0.3,
        priority: "supporting",
      }),
      makeMockProficiencyView({
        objectiveId: "obj-essential-low",
        classProficientCount: 0,
        classStrugglingStudents: [student1Id],
        classAvgRetention: 0.2,
        priority: "essential",
      }),
      makeMockProficiencyView({
        objectiveId: "obj-essential-high",
        classProficientCount: 0,
        classStrugglingStudents: [student1Id],
        classAvgRetention: 0.5,
        priority: "essential",
      }),
      makeMockProficiencyView({
        objectiveId: "obj-extension",
        classProficientCount: 0,
        classStrugglingStudents: [student1Id],
        classAvgRetention: 0.1,
        priority: "extension",
      }),
    ];

    const result = await getWeakObjectivesHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
      async () => mockProficiency,
    );

    expect(result).toHaveLength(4);
    expect(result[0].objectiveId).toBe("obj-essential-low");
    expect(result[1].objectiveId).toBe("obj-essential-high");
    expect(result[2].objectiveId).toBe("obj-supporting");
    expect(result[3].objectiveId).toBe("obj-extension");
  });

  it("returns empty result when all objectives proficient", async () => {
    const classId = "class-1" as Id<"classes">;
    const student1Id = "student-1" as Id<"profiles">;

    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments: [
        {
          _id: "enr-1" as Id<"class_enrollments">,
          classId,
          studentId: student1Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
    });

    const mockProficiency: TeacherProficiencyView[] = [
      makeMockProficiencyView({
        objectiveId: "obj-1",
        classProficientCount: 1,
        classAvgRetention: 0.9,
        priority: "essential",
      }),
    ];

    const result = await getWeakObjectivesHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
      async () => mockProficiency,
    );

    expect(result).toEqual([]);
  });

  it("returns empty result when no proficiency data yet", async () => {
    const classId = "class-1" as Id<"classes">;
    const student1Id = "student-1" as Id<"profiles">;

    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments: [
        {
          _id: "enr-1" as Id<"class_enrollments">,
          classId,
          studentId: student1Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
    });

    const result = await getWeakObjectivesHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
      async () => [],
    );

    expect(result).toEqual([]);
  });
});

describe("getStrugglingStudentsHandler", () => {
  it("returns empty array when no students enrolled", async () => {
    const { db } = makeTeacherSrsMockCtx({ enrollments: [] });

    const result = await getStrugglingStudentsHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
    );

    expect(result).toEqual([]);
  });

  it("returns empty array when no students have SRS cards", async () => {
    const classId = "class-1" as Id<"classes">;
    const student1Id = "student-1" as Id<"profiles">;

    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments: [
        {
          _id: "enr-1" as Id<"class_enrollments">,
          classId,
          studentId: student1Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      cards: [],
    });

    const result = await getStrugglingStudentsHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
    );

    expect(result).toEqual([]);
  });

  it("returns students ranked by overdue count then average stability", async () => {
    const classId = "class-1" as Id<"classes">;
    const student1Id = "student-1" as Id<"profiles">;
    const student2Id = "student-2" as Id<"profiles">;
    const student3Id = "student-3" as Id<"profiles">;

    const pastDue = "2020-01-01T00:00:00.000Z";
    const futureDue = "2030-01-01T00:00:00.000Z";

    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments: [
        {
          _id: "enr-1" as Id<"class_enrollments">,
          classId,
          studentId: student1Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          _id: "enr-2" as Id<"class_enrollments">,
          classId,
          studentId: student2Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          _id: "enr-3" as Id<"class_enrollments">,
          classId,
          studentId: student3Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      profiles: [
        {
          _id: student1Id,
          username: "student1",
          displayName: "Alice",
          role: "student",
          organizationId: "org-1" as Id<"organizations">,
        },
        {
          _id: student2Id,
          username: "student2",
          displayName: "Bob",
          role: "student",
          organizationId: "org-1" as Id<"organizations">,
        },
        {
          _id: student3Id,
          username: "student3",
          displayName: "Carol",
          role: "student",
          organizationId: "org-1" as Id<"organizations">,
        },
      ],
      cards: [
        {
          _id: "card-1" as Id<"srs_cards">,
          studentId: student1Id,
          objectiveId: "obj-a",
          problemFamilyId: "pf-1",
          stability: 10,
          difficulty: 3,
          state: "review",
          dueDate: pastDue,
          elapsedDays: 100,
          scheduledDays: 7,
          reps: 3,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          _id: "card-2" as Id<"srs_cards">,
          studentId: student1Id,
          objectiveId: "obj-b",
          problemFamilyId: "pf-2",
          stability: 20,
          difficulty: 3,
          state: "review",
          dueDate: pastDue,
          elapsedDays: 100,
          scheduledDays: 7,
          reps: 3,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          _id: "card-3" as Id<"srs_cards">,
          studentId: student2Id,
          objectiveId: "obj-a",
          problemFamilyId: "pf-1",
          stability: 15,
          difficulty: 3,
          state: "review",
          dueDate: pastDue,
          elapsedDays: 100,
          scheduledDays: 7,
          reps: 3,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          _id: "card-4" as Id<"srs_cards">,
          studentId: student2Id,
          objectiveId: "obj-b",
          problemFamilyId: "pf-2",
          stability: 25,
          difficulty: 3,
          state: "review",
          dueDate: futureDue,
          elapsedDays: 0,
          scheduledDays: 7,
          reps: 3,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          _id: "card-5" as Id<"srs_cards">,
          studentId: student3Id,
          objectiveId: "obj-a",
          problemFamilyId: "pf-1",
          stability: 30,
          difficulty: 3,
          state: "review",
          dueDate: futureDue,
          elapsedDays: 0,
          scheduledDays: 7,
          reps: 3,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          _id: "card-6" as Id<"srs_cards">,
          studentId: student3Id,
          objectiveId: "obj-b",
          problemFamilyId: "pf-2",
          stability: 40,
          difficulty: 3,
          state: "review",
          dueDate: futureDue,
          elapsedDays: 0,
          scheduledDays: 7,
          reps: 3,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
    });

    const result = await getStrugglingStudentsHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
    );

    expect(result).toHaveLength(3);
    expect(result[0].studentId).toBe(student1Id);
    expect(result[0].overdueCount).toBe(2);
    expect(result[0].avgStabilityDays).toBe(15);
    expect(result[0].weakestObjective).toBe("obj-a");

    expect(result[1].studentId).toBe(student2Id);
    expect(result[1].overdueCount).toBe(1);
    expect(result[1].avgStabilityDays).toBe(20);

    expect(result[2].studentId).toBe(student3Id);
    expect(result[2].overdueCount).toBe(0);
    expect(result[2].avgStabilityDays).toBe(35);
  });

  it("includes correct student names", async () => {
    const classId = "class-1" as Id<"classes">;
    const student1Id = "student-1" as Id<"profiles">;

    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments: [
        {
          _id: "enr-1" as Id<"class_enrollments">,
          classId,
          studentId: student1Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      profiles: [
        {
          _id: student1Id,
          username: "student1",
          displayName: "Alice Student",
          role: "student",
          organizationId: "org-1" as Id<"organizations">,
        },
      ],
      cards: [
        {
          _id: "card-1" as Id<"srs_cards">,
          studentId: student1Id,
          objectiveId: "obj-1",
          problemFamilyId: "pf-1",
          stability: 50,
          difficulty: 3,
          state: "review",
          dueDate: "2030-01-01T00:00:00.000Z",
          elapsedDays: 0,
          scheduledDays: 7,
          reps: 3,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
    });

    const result = await getStrugglingStudentsHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
    );

    expect(result).toHaveLength(1);
    expect(result[0].displayName).toBe("Alice Student");
  });

  it("limits to top 10 students by default", async () => {
    const classId = "class-1" as Id<"classes">;
    const enrollments = [];
    const profiles = [];
    const cards = [];

    for (let i = 0; i < 15; i++) {
      const studentId = `student-${i}` as Id<"profiles">;
      enrollments.push({
        _id: `enr-${i}` as Id<"class_enrollments">,
        classId,
        studentId,
        status: "active" as const,
        enrolledAt: Date.now(),
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      profiles.push({
        _id: studentId,
        username: `student${i}`,
        displayName: `Student ${i}`,
        role: "student" as const,
        organizationId: "org-1" as Id<"organizations">,
      });
      cards.push({
        _id: `card-${i}` as Id<"srs_cards">,
        studentId,
        objectiveId: "obj-1",
        problemFamilyId: "pf-1",
        stability: 50 - i,
        difficulty: 3,
        state: "review" as const,
        dueDate: "2020-01-01T00:00:00.000Z",
        elapsedDays: 100,
        scheduledDays: 7,
        reps: 3,
        lapses: 0,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    }

    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments,
      profiles,
      cards,
    });

    const result = await getStrugglingStudentsHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
    );

    expect(result).toHaveLength(10);
  });

  it("breaks ties on weakest objective by lowest avg stability then most overdue", async () => {
    const classId = "class-1" as Id<"classes">;
    const student1Id = "student-1" as Id<"profiles">;

    const pastDue = "2020-01-01T00:00:00.000Z";
    const futureDue = "2030-01-01T00:00:00.000Z";

    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments: [
        {
          _id: "enr-1" as Id<"class_enrollments">,
          classId,
          studentId: student1Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      profiles: [
        {
          _id: student1Id,
          username: "student1",
          displayName: "Alice",
          role: "student",
          organizationId: "org-1" as Id<"organizations">,
        },
      ],
      cards: [
        {
          _id: "card-1" as Id<"srs_cards">,
          studentId: student1Id,
          objectiveId: "obj-a",
          problemFamilyId: "pf-1",
          stability: 20,
          difficulty: 3,
          state: "review",
          dueDate: pastDue,
          elapsedDays: 100,
          scheduledDays: 7,
          reps: 3,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          _id: "card-2" as Id<"srs_cards">,
          studentId: student1Id,
          objectiveId: "obj-a",
          problemFamilyId: "pf-2",
          stability: 20,
          difficulty: 3,
          state: "review",
          dueDate: futureDue,
          elapsedDays: 0,
          scheduledDays: 7,
          reps: 3,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          _id: "card-3" as Id<"srs_cards">,
          studentId: student1Id,
          objectiveId: "obj-b",
          problemFamilyId: "pf-3",
          stability: 10,
          difficulty: 3,
          state: "review",
          dueDate: pastDue,
          elapsedDays: 100,
          scheduledDays: 7,
          reps: 3,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
    });

    const result = await getStrugglingStudentsHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
    );

    expect(result).toHaveLength(1);
    expect(result[0].weakestObjective).toBe("obj-b");
  });
});

describe("getMisconceptionSummaryHandler", () => {
  it("returns empty array when no students enrolled", async () => {
    const { db } = makeTeacherSrsMockCtx({ enrollments: [] });

    const result = await getMisconceptionSummaryHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
    );

    expect(result).toEqual([]);
  });

  it("returns empty array when no review logs exist", async () => {
    const classId = "class-1" as Id<"classes">;
    const student1Id = "student-1" as Id<"profiles">;

    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments: [
        {
          _id: "enr-1" as Id<"class_enrollments">,
          classId,
          studentId: student1Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      cards: [
        {
          _id: "card-1" as Id<"srs_cards">,
          studentId: student1Id,
          objectiveId: "obj-1",
          problemFamilyId: "pf-1",
          stability: 30,
          difficulty: 3,
          state: "review",
          dueDate: "2030-01-01T00:00:00.000Z",
          elapsedDays: 0,
          scheduledDays: 7,
          reps: 1,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      reviews: [],
    });

    const result = await getMisconceptionSummaryHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
    );

    expect(result).toEqual([]);
  });

  it("aggregates misconceptionTags from review logs in last 7 days", async () => {
    const classId = "class-1" as Id<"classes">;
    const student1Id = "student-1" as Id<"profiles">;
    const card1Id = "card-1" as Id<"srs_cards">;

    const now = Date.now();
    const threeDaysAgo = now - 3 * 24 * 60 * 60 * 1000;
    const tenDaysAgo = now - 10 * 24 * 60 * 60 * 1000;

    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments: [
        {
          _id: "enr-1" as Id<"class_enrollments">,
          classId,
          studentId: student1Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      cards: [
        {
          _id: card1Id,
          studentId: student1Id,
          objectiveId: "obj-1",
          problemFamilyId: "pf-1",
          stability: 30,
          difficulty: 3,
          state: "review",
          dueDate: "2030-01-01T00:00:00.000Z",
          elapsedDays: 0,
          scheduledDays: 7,
          reps: 1,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      reviews: [
        {
          _id: "rev-1" as Id<"srs_review_log">,
          cardId: card1Id,
          studentId: student1Id,
          rating: "again",
          reviewedAt: threeDaysAgo,
          evidence: { misconceptionTags: ["sign-error"] },
        },
        {
          _id: "rev-2" as Id<"srs_review_log">,
          cardId: card1Id,
          studentId: student1Id,
          rating: "again",
          reviewedAt: tenDaysAgo,
          evidence: { misconceptionTags: ["sign-error"] },
        },
      ],
    });

    const result = await getMisconceptionSummaryHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
    );

    expect(result).toHaveLength(1);
    expect(result[0].tag).toBe("sign-error");
    expect(result[0].count).toBe(1);
  });

  it("applies query-level date filter to exclude old reviews", async () => {
    const classId = "class-1" as Id<"classes">;
    const student1Id = "student-1" as Id<"profiles">;
    const card1Id = "card-1" as Id<"srs_cards">;

    const now = Date.now();
    const fiveDaysAgo = now - 5 * 24 * 60 * 60 * 1000;
    const twentyDaysAgo = now - 20 * 24 * 60 * 60 * 1000;

    const { db, mockQuery } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments: [
        {
          _id: "enr-1" as Id<"class_enrollments">,
          classId,
          studentId: student1Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      cards: [
        {
          _id: card1Id,
          studentId: student1Id,
          objectiveId: "obj-1",
          problemFamilyId: "pf-1",
          stability: 30,
          difficulty: 3,
          state: "review",
          dueDate: "2030-01-01T00:00:00.000Z",
          elapsedDays: 0,
          scheduledDays: 7,
          reps: 1,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      reviews: [
        {
          _id: "rev-1" as Id<"srs_review_log">,
          cardId: card1Id,
          studentId: student1Id,
          rating: "again",
          reviewedAt: fiveDaysAgo,
          evidence: { misconceptionTags: ["recent-error"] },
        },
        {
          _id: "rev-2" as Id<"srs_review_log">,
          cardId: card1Id,
          studentId: student1Id,
          rating: "again",
          reviewedAt: twentyDaysAgo,
          evidence: { misconceptionTags: ["old-error"] },
        },
      ],
    });

    const result = await getMisconceptionSummaryHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
    );

    expect(result).toHaveLength(1);
    expect(result[0].tag).toBe("recent-error");
    expect(result[0].count).toBe(1);

    const reviewQueryCall = mockQuery.mock.calls.find((c) => c[0] === "srs_review_log");
    expect(reviewQueryCall).toBeDefined();
  });

  it("returns tags with frequency count and affected objectives", async () => {
    const classId = "class-1" as Id<"classes">;
    const student1Id = "student-1" as Id<"profiles">;
    const card1Id = "card-1" as Id<"srs_cards">;
    const card2Id = "card-2" as Id<"srs_cards">;

    const now = Date.now();
    const recentTime = now - 2 * 24 * 60 * 60 * 1000;

    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments: [
        {
          _id: "enr-1" as Id<"class_enrollments">,
          classId,
          studentId: student1Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      cards: [
        {
          _id: card1Id,
          studentId: student1Id,
          objectiveId: "obj-1",
          problemFamilyId: "pf-1",
          stability: 30,
          difficulty: 3,
          state: "review",
          dueDate: "2030-01-01T00:00:00.000Z",
          elapsedDays: 0,
          scheduledDays: 7,
          reps: 1,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          _id: card2Id,
          studentId: student1Id,
          objectiveId: "obj-2",
          problemFamilyId: "pf-2",
          stability: 30,
          difficulty: 3,
          state: "review",
          dueDate: "2030-01-01T00:00:00.000Z",
          elapsedDays: 0,
          scheduledDays: 7,
          reps: 1,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      reviews: [
        {
          _id: "rev-1" as Id<"srs_review_log">,
          cardId: card1Id,
          studentId: student1Id,
          rating: "again",
          reviewedAt: recentTime,
          evidence: { misconceptionTags: ["sign-error", "distribution-error"] },
        },
        {
          _id: "rev-2" as Id<"srs_review_log">,
          cardId: card2Id,
          studentId: student1Id,
          rating: "again",
          reviewedAt: recentTime,
          evidence: { misconceptionTags: ["sign-error"] },
        },
      ],
    });

    const result = await getMisconceptionSummaryHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
    );

    expect(result).toHaveLength(2);
    expect(result[0].tag).toBe("sign-error");
    expect(result[0].count).toBe(2);
    expect(result[0].affectedObjectives).toContain("obj-1");
    expect(result[0].affectedObjectives).toContain("obj-2");

    expect(result[1].tag).toBe("distribution-error");
    expect(result[1].count).toBe(1);
    expect(result[1].affectedObjectives).toContain("obj-1");
  });

  it("sorts by frequency descending", async () => {
    const classId = "class-1" as Id<"classes">;
    const student1Id = "student-1" as Id<"profiles">;
    const card1Id = "card-1" as Id<"srs_cards">;
    const card2Id = "card-2" as Id<"srs_cards">;
    const card3Id = "card-3" as Id<"srs_cards">;

    const now = Date.now();
    const recentTime = now - 2 * 24 * 60 * 60 * 1000;

    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments: [
        {
          _id: "enr-1" as Id<"class_enrollments">,
          classId,
          studentId: student1Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      cards: [
        {
          _id: card1Id,
          studentId: student1Id,
          objectiveId: "obj-1",
          problemFamilyId: "pf-1",
          stability: 30,
          difficulty: 3,
          state: "review",
          dueDate: "2030-01-01T00:00:00.000Z",
          elapsedDays: 0,
          scheduledDays: 7,
          reps: 1,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          _id: card2Id,
          studentId: student1Id,
          objectiveId: "obj-2",
          problemFamilyId: "pf-2",
          stability: 30,
          difficulty: 3,
          state: "review",
          dueDate: "2030-01-01T00:00:00.000Z",
          elapsedDays: 0,
          scheduledDays: 7,
          reps: 1,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          _id: card3Id,
          studentId: student1Id,
          objectiveId: "obj-3",
          problemFamilyId: "pf-3",
          stability: 30,
          difficulty: 3,
          state: "review",
          dueDate: "2030-01-01T00:00:00.000Z",
          elapsedDays: 0,
          scheduledDays: 7,
          reps: 1,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      reviews: [
        {
          _id: "rev-1" as Id<"srs_review_log">,
          cardId: card1Id,
          studentId: student1Id,
          rating: "again",
          reviewedAt: recentTime,
          evidence: { misconceptionTags: ["rare-error"] },
        },
        {
          _id: "rev-2" as Id<"srs_review_log">,
          cardId: card2Id,
          studentId: student1Id,
          rating: "again",
          reviewedAt: recentTime,
          evidence: { misconceptionTags: ["common-error", "common-error"] },
        },
        {
          _id: "rev-3" as Id<"srs_review_log">,
          cardId: card3Id,
          studentId: student1Id,
          rating: "again",
          reviewedAt: recentTime,
          evidence: { misconceptionTags: ["common-error"] },
        },
      ],
    });

    const result = await getMisconceptionSummaryHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
    );

    expect(result).toHaveLength(2);
    expect(result[0].tag).toBe("common-error");
    expect(result[0].count).toBe(3);
    expect(result[1].tag).toBe("rare-error");
    expect(result[1].count).toBe(1);
  });

  it("respects configurable time window", async () => {
    const classId = "class-1" as Id<"classes">;
    const student1Id = "student-1" as Id<"profiles">;
    const card1Id = "card-1" as Id<"srs_cards">;

    const now = Date.now();
    const fiveDaysAgo = now - 5 * 24 * 60 * 60 * 1000;
    const tenDaysAgo = now - 10 * 24 * 60 * 60 * 1000;

    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments: [
        {
          _id: "enr-1" as Id<"class_enrollments">,
          classId,
          studentId: student1Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      cards: [
        {
          _id: card1Id,
          studentId: student1Id,
          objectiveId: "obj-1",
          problemFamilyId: "pf-1",
          stability: 30,
          difficulty: 3,
          state: "review",
          dueDate: "2030-01-01T00:00:00.000Z",
          elapsedDays: 0,
          scheduledDays: 7,
          reps: 1,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      reviews: [
        {
          _id: "rev-1" as Id<"srs_review_log">,
          cardId: card1Id,
          studentId: student1Id,
          rating: "again",
          reviewedAt: fiveDaysAgo,
          evidence: { misconceptionTags: ["recent-error"] },
        },
        {
          _id: "rev-2" as Id<"srs_review_log">,
          cardId: card1Id,
          studentId: student1Id,
          rating: "again",
          reviewedAt: tenDaysAgo,
          evidence: { misconceptionTags: ["old-error"] },
        },
      ],
    });

    const result7Days = await getMisconceptionSummaryHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
    );
    expect(result7Days).toHaveLength(1);
    expect(result7Days[0].tag).toBe("recent-error");

    const result14Days = await getMisconceptionSummaryHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1", sinceDays: 14 },
    );
    expect(result14Days).toHaveLength(2);
  });

  it("handles reviews with no misconceptionTags", async () => {
    const classId = "class-1" as Id<"classes">;
    const student1Id = "student-1" as Id<"profiles">;
    const card1Id = "card-1" as Id<"srs_cards">;
    const card2Id = "card-2" as Id<"srs_cards">;

    const now = Date.now();
    const recentTime = now - 2 * 24 * 60 * 60 * 1000;

    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments: [
        {
          _id: "enr-1" as Id<"class_enrollments">,
          classId,
          studentId: student1Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      cards: [
        {
          _id: card1Id,
          studentId: student1Id,
          objectiveId: "obj-1",
          problemFamilyId: "pf-1",
          stability: 30,
          difficulty: 3,
          state: "review",
          dueDate: "2030-01-01T00:00:00.000Z",
          elapsedDays: 0,
          scheduledDays: 7,
          reps: 1,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          _id: card2Id,
          studentId: student1Id,
          objectiveId: "obj-2",
          problemFamilyId: "pf-2",
          stability: 30,
          difficulty: 3,
          state: "review",
          dueDate: "2030-01-01T00:00:00.000Z",
          elapsedDays: 0,
          scheduledDays: 7,
          reps: 1,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      reviews: [
        {
          _id: "rev-1" as Id<"srs_review_log">,
          cardId: card1Id,
          studentId: student1Id,
          rating: "good",
          reviewedAt: recentTime,
          evidence: {},
        },
        {
          _id: "rev-2" as Id<"srs_review_log">,
          cardId: card2Id,
          studentId: student1Id,
          rating: "again",
          reviewedAt: recentTime,
          evidence: { misconceptionTags: ["sign-error"] },
        },
      ],
    });

    const result = await getMisconceptionSummaryHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
    );

    expect(result).toHaveLength(1);
    expect(result[0].tag).toBe("sign-error");
    expect(result[0].count).toBe(1);
  });

  it("deduplicates tags across reviews for same objective", async () => {
    const classId = "class-1" as Id<"classes">;
    const student1Id = "student-1" as Id<"profiles">;
    const card1Id = "card-1" as Id<"srs_cards">;

    const now = Date.now();
    const recentTime = now - 2 * 24 * 60 * 60 * 1000;

    const { db } = makeTeacherSrsMockCtx({
      classes: [{ _id: classId, name: "Math Class", teacherId: "teacher-1" as Id<"profiles"> }],
      enrollments: [
        {
          _id: "enr-1" as Id<"class_enrollments">,
          classId,
          studentId: student1Id,
          status: "active",
          enrolledAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      cards: [
        {
          _id: card1Id,
          studentId: student1Id,
          objectiveId: "obj-1",
          problemFamilyId: "pf-1",
          stability: 30,
          difficulty: 3,
          state: "review",
          dueDate: "2030-01-01T00:00:00.000Z",
          elapsedDays: 0,
          scheduledDays: 7,
          reps: 1,
          lapses: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      reviews: [
        {
          _id: "rev-1" as Id<"srs_review_log">,
          cardId: card1Id,
          studentId: student1Id,
          rating: "again",
          reviewedAt: recentTime,
          evidence: { misconceptionTags: ["sign-error"] },
        },
        {
          _id: "rev-2" as Id<"srs_review_log">,
          cardId: card1Id,
          studentId: student1Id,
          rating: "again",
          reviewedAt: recentTime + 1000,
          evidence: { misconceptionTags: ["sign-error"] },
        },
        {
          _id: "rev-3" as Id<"srs_review_log">,
          cardId: card1Id,
          studentId: student1Id,
          rating: "again",
          reviewedAt: recentTime + 2000,
          evidence: { misconceptionTags: ["sign-error"] },
        },
      ],
    });

    const result = await getMisconceptionSummaryHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { classId: "class-1" },
    );

    expect(result).toHaveLength(1);
    expect(result[0].tag).toBe("sign-error");
    expect(result[0].count).toBe(3);
    expect(result[0].affectedObjectives).toEqual(["obj-1"]);
  });
});
