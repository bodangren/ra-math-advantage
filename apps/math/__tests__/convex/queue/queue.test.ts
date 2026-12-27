import { describe, it, expect, vi } from "vitest";
import { IM3_PROBLEM_FAMILIES } from "@math-platform/math-content/problem-families/im3";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";
import { getPracticeStatsHandler } from "@/convex/srs/dashboard";
import {
  getDailyPracticeQueueHandler,
  resolveDailyPracticeQueueResult,
  resolveDailyPracticeQueue,
  resolveQueueItems,
} from "@/convex/queue/queue";
import {
  buildIm3EquationRateGuidedSeedDocuments,
  buildIm3GuidedPilotSeedDocuments,
  buildIm3PilotSeedDocuments,
} from "@/convex/seed/seed_lesson_1_1";
import type { Id } from "@/convex/_generated/dataModel";
import type { SrsCardState } from "@math-platform/srs-engine";
import {
  IM3_MASTERY_ADVANTAGE_ACTIVITY_ID,
  IM3_GUIDED_PRACTICE_ACTIVITY_ID,
  IM3_GRAPH_GUIDED_SEED_2_ACTIVITY_ID,
  IM3_PILOT_NODE,
  IM3_PILOT_VARIANT_KEY,
} from "@/lib/practice/learning-evidence-pilot";

function makeMockCtx(
  overrides: {
    cards?: SrsCardState[];
    policies?: Array<{
      _id: Id<"objective_policies">;
      standardId: Id<"competency_standards">;
      policy: string;
      courseKey: string;
      priority: number;
    }>;
    standards?: Record<
      string,
      { _id: Id<"competency_standards">; code: string; isActive?: boolean }
    >;
    variants?: typeof IM3_PROBLEM_FAMILIES;
    practiceItems?: Array<{
      _id: Id<"practice_items">;
      variantKey: string;
      legacyProblemFamilyId?: string;
      activityId: Id<"activities">;
      practiceItemId: string;
      variantLabel: string;
    }>;
    activities?: Record<
      string,
      {
        _id: Id<"activities">;
        componentKey: string;
        props: Record<string, unknown>;
        displayName: string;
        standardId?: Id<"competency_standards">;
        stableActivityId?: string;
        masteryNodeId?: string;
        srsEligible?: boolean;
        approval?: { status: string };
      }
    >;
    teacherExposure?: boolean;
  } = {},
) {
  const {
    cards = [],
    policies = [],
    standards = {},
    variants = [],
    practiceItems = [],
    activities = {},
    teacherExposure = false,
  } = overrides;

  const cardQueryMock = {
    withIndex: vi.fn().mockReturnValue({
      async *[Symbol.asyncIterator]() {
        yield* cards.map((card) => ({
          _id: card.cardId as Id<"srs_cards">,
          studentId: card.studentId as Id<"profiles">,
          objectiveId: card.objectiveId,
          variantKey: card.variantKey,
          stability: card.stability,
          difficulty: card.difficulty,
          state: card.state,
          dueDate: card.dueDate,
          elapsedDays: card.elapsedDays,
          scheduledDays: card.scheduledDays,
          reps: card.reps,
          lapses: card.lapses,
          lastReview: card.lastReview ?? undefined,
          createdAt: new Date(card.createdAt).getTime(),
          updatedAt: new Date(card.updatedAt).getTime(),
        }));
      },
    }),
  };

  const policyQueryMock = {
    withIndex: vi.fn().mockReturnValue({
      collect: vi.fn().mockResolvedValue(policies),
      take: vi.fn().mockResolvedValue(policies),
    }),
  };

  const practiceItemKeyQueries: string[] = [];
  const practiceItemCollectQueries: string[] = [];
  const practiceItemQueryMock = {
    withIndex: vi
      .fn()
      .mockImplementation(
        (
          _indexName: string,
          fn: (q: { eq: (field: string, value: string) => unknown }) => void,
        ) => {
          let capturedVariantKey: string | null = null;
          let activityId: string | undefined;
          const mockQ = {
            eq: vi.fn().mockImplementation((field: string, value: string) => {
              if (field === "variantKey") {
                capturedVariantKey = value;
              }
              if (field === "activityId") activityId = value;
              return {};
            }),
          };
          fn(mockQ);
          return {
            collect: vi.fn().mockImplementation(() => {
              if (capturedVariantKey !== null) {
                practiceItemCollectQueries.push(capturedVariantKey);
              }
              return Promise.resolve(
                practiceItems.filter((item) => item.variantKey === capturedVariantKey),
              );
            }),
            take: vi.fn().mockImplementation((limit: number) => {
              if (capturedVariantKey !== null) practiceItemKeyQueries.push(capturedVariantKey);
              return Promise.resolve(
                practiceItems
                  .filter((item) =>
                    activityId
                      ? item.activityId === activityId
                      : item.variantKey === capturedVariantKey,
                  )
                  .slice(0, limit),
              );
            }),
          };
        },
      ),
  };

  const mockGet = vi
    .fn()
    .mockImplementation((id: Id<"competency_standards"> | Id<"activities">) => {
      if (id in standards) return Promise.resolve(standards[id] ?? null);
      if (id in activities) return Promise.resolve(activities[id] ?? null);
      return Promise.resolve(null);
    });

  const mockQuery = vi.fn().mockImplementation((tableName: string) => {
    if (tableName === "srs_cards") return cardQueryMock;
    if (tableName === "objective_policies") return policyQueryMock;
    if (tableName === "practice_items") return practiceItemQueryMock;
    if (tableName === "phase_sections") return { withIndex: () => [] };
    if (tableName === "practice_variants") {
      return {
        withIndex: (_index: string, apply: (q: unknown) => void) => {
          let matches = variants;
          apply({
            eq: (_field: string, key: string) => {
              matches = variants.filter((v) => v.variantKey === key);
            },
          });
          return { take: async (n: number) => matches.slice(0, n) };
        },
      };
    }
    if (tableName === "srs_runtime_controls")
      return { withIndex: () => ({ first: async () => null }) };
    if (tableName === "srs_sessions")
      return { withIndex: () => ({ order: () => ({ take: async () => [] }) }) };
    if (tableName === "learning_evidence") {
      return {
        withIndex: vi.fn().mockReturnValue({
          order: () => ({
            filter: () => ({
              first: async () =>
                teacherExposure ? { origin: "teacher_led", mode: "teaching", occurredAt: 1 } : null,
            }),
          }),
        }),
      };
    }
    return { withIndex: vi.fn().mockReturnValue({ collect: vi.fn().mockResolvedValue([]) }) };
  });

  return {
    db: {
      query: mockQuery,
      get: mockGet,
    },
    cardQueryMock,
    policyQueryMock,
    practiceItemQueryMock,
    practiceItemKeyQueries,
    practiceItemCollectQueries,
    mockGet,
  };
}

const baseCard: SrsCardState = {
  cardId: "card-1",
  studentId: "student-1",
  objectiveId: "HSA-SSE.B.3",
  variantKey: "m1-qf-factoring-1",
  stability: 0,
  difficulty: 0,
  state: "new",
  dueDate: new Date().toISOString(),
  elapsedDays: 0,
  scheduledDays: 0,
  reps: 0,
  lapses: 0,
  lastReview: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const mockStudentId = "student-1" as Id<"profiles">;

it("adds missing quiz feedback in the daily queue without changing teacher feedback or scoring", async () => {
  const activityId = "quiz" as Id<"activities">;
  const componentKey = "comprehension-quiz";
  const first = {
    id: "q1",
    type: "multiple_choice",
    prompt: "What is i^2?",
    options: ["1", "-1", "i", "-i"],
    correctAnswer: "-1",
  };
  const second = {
    id: "q2",
    type: "multiple_choice",
    prompt: "What is the conjugate of 3 + 4i?",
    options: ["3 - 4i", "-3 + 4i", "4 + 3i", "3i + 4"],
    correctAnswer: "3 - 4i",
    explanation: "Reflect the point across the real axis.",
  };
  const props = { questions: [first, second] };
  const stored = structuredClone(props);
  const { db } = makeMockCtx({
    practiceItems: [
      {
        _id: "item" as Id<"practice_items">,
        variantKey: baseCard.variantKey,
        activityId,
        practiceItemId: "item",
        variantLabel: "Complex numbers",
      },
    ],
    activities: {
      quiz: { _id: activityId, componentKey, props, displayName: "Complex numbers" },
    },
  });
  const [item] = await resolveQueueItems({ db } as never, [
    { card: baseCard, objectivePriority: "essential", isOverdue: false, daysOverdue: 0 },
  ]);
  expect(props).toEqual(stored);
  expect(item.props).toEqual({
    activityId,
    questions: [{ ...first, explanation: expect.stringContaining("-1") }, second],
  });
  const submission = buildPracticeSubmissionEnvelope({
    activityId,
    mode: "independent_practice",
    answers: { q1: "-1", q2: "-3 + 4i" },
  });
  const grade = (quizProps: Record<string, unknown>) =>
    gradeServerOwnedSubmission({ id: activityId, componentKey, props: quizProps }, submission);
  const result = grade(item.props);
  expect(result).toEqual(grade(stored));
  expect(result).toMatchObject({ score: 1, maxScore: 2 });
});

describe("getDailyPracticeQueueHandler", () => {
  const legacy = IM3_PROBLEM_FAMILIES.find(
    (v) => v.variantKey === "step-by-step-solver:graphing-quadratics-from-equation",
  )!;
  const legacyCard = {
    ...baseCard,
    variantKey: legacy.variantKey,
    objectiveId: legacy.objectiveIds[0],
    state: "review" as const,
    stability: 3,
    reps: 1,
  };
  const args = { studentId: mockStudentId, asOfDate: baseCard.dueDate };

  function legacyContext(cards: SrsCardState[], code?: string) {
    const activityId = "legacy" as Id<"activities">;
    const standardId = "standard" as Id<"competency_standards">;
    const seed = buildIm3EquationRateGuidedSeedDocuments("guided" as Id<"activities">, 1);
    const { db } = makeMockCtx({
      cards,
      teacherExposure: true,
      variants: [legacy],
      policies: [
        {
          _id: "policy" as Id<"objective_policies">,
          standardId,
          courseKey: "integrated-math-3",
          policy: "essential",
          priority: 1,
        },
      ],
      standards: {
        [standardId]: { _id: standardId, code: code ?? legacyCard.objectiveId, isActive: true },
      },
      practiceItems: [
        { _id: "pilot" as Id<"practice_items">, ...seed.item },
        {
          _id: "old" as Id<"practice_items">,
          variantKey: legacy.variantKey,
          legacyProblemFamilyId: legacy.variantKey,
          activityId,
          practiceItemId: legacy.variantKey + ":" + activityId,
          variantLabel: "Set A",
        },
      ],
      activities: {
        guided: { _id: seed.item.activityId, ...seed.activity },
        legacy: {
          _id: activityId,
          componentKey: legacy.componentKey,
          displayName: legacy.displayName,
          props: {},
          ...(code && { standardId }),
        },
      },
    });
    return { db } as unknown as import("@/convex/_generated/server").QueryCtx;
  }

  it.each([undefined, "HSA-APR.A.1"])(
    "excludes an unrelated legacy standard %s before offering the guided question",
    async (code) => {
      const ctx = legacyContext([legacyCard], code);
      expect(
        await resolveQueueItems(ctx, [
          { card: legacyCard, objectivePriority: "essential", isOverdue: false, daysOverdue: 0 },
        ]),
      ).toEqual([]);
      const result = await resolveDailyPracticeQueueResult(ctx, args);
      expect(result.items.map((item) => item.props.activityId)).toEqual(["guided"]);
      expect(result.dueReviewCount).toBe(0);
      expect(result.reviewLoad.dueWithinHorizon).toBe(0);
    },
  );

  it("keeps the original card after the variant receives the canonical standard code", async () => {
    const card = { ...legacyCard, objectiveId: legacyCard.objectiveId.replace(/^HS/, "") };
    expect(card.objectiveId).not.toBe(legacyCard.objectiveId);
    const ctx = legacyContext([card], legacyCard.objectiveId);
    const items = await resolveQueueItems(ctx, [
      { card, objectivePriority: "essential", isOverdue: false, daysOverdue: 0 },
    ]);
    expect(items.map((item) => item.props.activityId)).toEqual(["legacy"]);
  });

  it("keeps missing legacy items out of the candidate limit and backlog", async () => {
    const missing = Array.from({ length: 100 }, (_, i) => ({
      ...legacyCard,
      cardId: "missing-" + i,
      variantKey: "graphing-explorer:quadratic-vertex-form",
    }));
    const ctx = legacyContext([...missing, legacyCard], legacyCard.objectiveId);
    const result = await resolveDailyPracticeQueueResult(ctx, args);
    expect(result.items.map((item) => item.props.activityId)).toEqual(["legacy"]);
    expect(result).toMatchObject({
      dueReviewCount: 1,
      deferredReviewCount: 0,
      backlog: false,
      newCardsSuppressed: false,
      reviewLoad: { dueWithinHorizon: 1 },
    });
    expect(await getPracticeStatsHandler(ctx, args)).toMatchObject({ dueCount: 1 });
  });

  it("checks each card's objective when a valid legacy item is shared", async () => {
    const wrong = { ...legacyCard, cardId: "wrong", objectiveId: "HSA-APR.A.1" };
    for (const cards of [
      [legacyCard, wrong],
      [wrong, legacyCard],
    ]) {
      const ctx = legacyContext(cards, legacyCard.objectiveId);
      const items = await resolveQueueItems(
        ctx,
        cards.map((card) => ({
          card,
          objectivePriority: "essential",
          isOverdue: false,
          daysOverdue: 0,
        })),
      );
      expect(items.map((item) => item.card.cardId)).toEqual([legacyCard.cardId]);
      expect((await resolveDailyPracticeQueueResult(ctx, args)).dueReviewCount).toBe(1);
    }
  });

  it("keeps the first Guided question and dashboard count when an unlinked lesson card has the wrong skill", async () => {
    const activityId = "equation" as Id<"activities">;
    const seed = buildIm3EquationRateGuidedSeedDocuments(activityId, 1);
    const standardId = "standard" as Id<"competency_standards">;
    const { db } = makeMockCtx({
      teacherExposure: true,
      cards: [
        {
          ...baseCard,
          variantKey: "math.im3.lesson.1.1.example-1.independent",
          state: "review",
          stability: 3,
          reps: 1,
        },
      ],
      standards: { [standardId]: { _id: standardId, code: baseCard.objectiveId } },
      policies: [
        {
          _id: "policy" as Id<"objective_policies">,
          standardId,
          courseKey: "integrated-math-3",
          policy: "essential",
          priority: 1,
        },
      ],
      practiceItems: [{ _id: "item" as Id<"practice_items">, ...seed.item }],
      activities: { [activityId]: { _id: activityId, ...seed.activity } },
    });
    const args = { studentId: mockStudentId, asOfDate: baseCard.dueDate };
    const ctx = { db } as unknown as import("@/convex/_generated/server").QueryCtx;
    expect(await getPracticeStatsHandler(ctx, args)).toMatchObject({ dueCount: 1 });
    const queue = await resolveDailyPracticeQueueResult(ctx, args);
    expect(queue.items.map((item) => item.card.variantKey)).toEqual([seed.item.variantKey]);
    expect(queue.dueReviewCount).toBe(0);
    expect(queue.reviewLoad.dueWithinHorizon).toBe(0);
  });

  it("keeps course-only reviews outside the candidate limit and daily quotas", async () => {
    const publishedKey = "published-family";
    const draftKeys = Array.from({ length: 100 }, (_, i) => `course-family-${i}`);
    const { db } = makeMockCtx({
      cards: [
        ...draftKeys.map((variantKey) => ({
          ...baseCard,
          cardId: variantKey,
          variantKey,
          state: "review" as const,
        })),
        { ...baseCard, cardId: "published", variantKey: publishedKey },
      ],
      policies: [
        {
          _id: "policy" as Id<"objective_policies">,
          standardId: "std" as Id<"competency_standards">,
          courseKey: "integrated-math-3",
          priority: 1,
          policy: "essential",
        },
      ],
      standards: { std: { _id: "std" as Id<"competency_standards">, code: baseCard.objectiveId } },
      practiceItems: [...draftKeys, publishedKey].map((key) => ({
        _id: key as Id<"practice_items">,
        variantKey: key,
        activityId: key as Id<"activities">,
        practiceItemId: key,
        variantLabel: key,
      })),
      activities: {
        ...Object.fromEntries(
          draftKeys.map((key, i) => [
            key,
            {
              _id: key as Id<"activities">,
              componentKey: "lesson-1-1-practice",
              displayName: "Lesson",
              props: {},
              srsEligible: false,
              stableActivityId: `math.im3.lesson.2.4.example-${i + 1}.independent`,
            },
          ]),
        ),
        [publishedKey]: {
          _id: publishedKey as Id<"activities">,
          componentKey: "quiz",
          displayName: "Published",
          props: {},
        },
      },
    });
    const result = await resolveDailyPracticeQueueResult({ db } as never, {
      studentId: mockStudentId,
      asOfDate: baseCard.dueDate,
    });
    expect(result.items.map((item) => item.card.cardId)).toEqual(["published"]);
    expect(result).toMatchObject({
      dueReviewCount: 0,
      deferredReviewCount: 0,
      backlog: false,
      newCardsSuppressed: false,
      reviewLoad: { dueWithinHorizon: 1 },
    });
  });

  it("returns empty queue for student with no cards", async () => {
    const { db } = makeMockCtx({ cards: [] });

    const result = await getDailyPracticeQueueHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { studentId: mockStudentId, asOfDate: new Date().toISOString() },
    );

    expect(result).toEqual([]);
  });

  it("returns ordered queue items for a student with cards", async () => {
    const cards: SrsCardState[] = [
      { ...baseCard, cardId: "card-1", state: "new", objectiveId: "HSA-SSE.B.3" },
    ];
    const policies = [
      {
        _id: "policy-1" as Id<"objective_policies">,
        standardId: "std-1" as Id<"competency_standards">,
        policy: "essential",
        courseKey: "integrated-math-3",
        priority: 1,
      },
    ];
    const standards = {
      "std-1": { _id: "std-1" as Id<"competency_standards">, code: "HSA-SSE.B.3" },
    };
    const practiceItems = [
      {
        _id: "pi-1" as Id<"practice_items">,
        variantKey: "m1-qf-factoring-1",
        activityId: "act-1" as Id<"activities">,
        practiceItemId: "pi-a",
        variantLabel: "variant-1",
      },
    ];
    const activities = {
      "act-1": {
        _id: "act-1" as Id<"activities">,
        componentKey: "step-by-step-solver",
        props: { problemType: "factoring" },
        displayName: "Factoring Practice",
      },
    };

    const { db } = makeMockCtx({ cards, policies, standards, practiceItems, activities });

    const result = await getDailyPracticeQueueHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { studentId: mockStudentId, asOfDate: new Date().toISOString() },
    );

    expect(result).toHaveLength(1);
    expect(result[0].card.cardId).toBe("card-1");
    expect(result[0].card.variantKey).toBe("m1-qf-factoring-1");
    expect(result[0].objectivePriority).toBe("essential");
    expect(result[0].isOverdue).toBe(false);
  });

  it("joins card data with objective policy from competency_standards", async () => {
    const cards: SrsCardState[] = [
      {
        ...baseCard,
        cardId: "card-1",
        variantKey: "m1-family-a",
        state: "new",
        objectiveId: "HSA-SSE.B.3",
      },
      {
        ...baseCard,
        cardId: "card-2",
        variantKey: "m1-family-b",
        state: "review",
        dueDate: "2024-01-01T00:00:00.000Z",
        objectiveId: "HSA-REI.B.4",
      },
    ];
    const policies = [
      {
        _id: "policy-1" as Id<"objective_policies">,
        standardId: "std-1" as Id<"competency_standards">,
        policy: "essential",
        courseKey: "integrated-math-3",
        priority: 1,
      },
      {
        _id: "policy-2" as Id<"objective_policies">,
        standardId: "std-2" as Id<"competency_standards">,
        policy: "supporting",
        courseKey: "integrated-math-3",
        priority: 2,
      },
    ];
    const standards = {
      "std-1": { _id: "std-1" as Id<"competency_standards">, code: "HSA-SSE.B.3" },
      "std-2": { _id: "std-2" as Id<"competency_standards">, code: "HSA-REI.B.4" },
    };
    const practiceItems = [
      {
        _id: "pi-1" as Id<"practice_items">,
        variantKey: "m1-family-a",
        activityId: "act-1" as Id<"activities">,
        practiceItemId: "pi-a",
        variantLabel: "variant-1",
      },
      {
        _id: "pi-2" as Id<"practice_items">,
        variantKey: "m1-family-b",
        activityId: "act-2" as Id<"activities">,
        practiceItemId: "pi-b",
        variantLabel: "variant-1",
      },
    ];
    const activities = {
      "act-1": {
        _id: "act-1" as Id<"activities">,
        componentKey: "step-by-step-solver",
        props: { problemType: "factoring" },
        displayName: "Factoring Practice",
      },
      "act-2": {
        _id: "act-2" as Id<"activities">,
        componentKey: "graphing-explorer",
        props: { problemType: "graphing" },
        displayName: "Graphing Practice",
      },
    };

    const { db } = makeMockCtx({ cards, policies, standards, practiceItems, activities });

    const result = await getDailyPracticeQueueHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { studentId: mockStudentId, asOfDate: "2024-01-15T00:00:00.000Z" },
    );

    expect(result).toHaveLength(2);
    const newItem = result.find(
      (r: { card: { variantKey: string } }) => r.card.variantKey === "m1-family-a",
    );
    const reviewItem = result.find(
      (r: { card: { variantKey: string } }) => r.card.variantKey === "m1-family-b",
    );
    expect(newItem?.objectivePriority).toBe("essential");
    expect(reviewItem?.objectivePriority).toBe("supporting");
    expect(reviewItem?.isOverdue).toBe(true);
  });

  it("calls buildDailyQueue with correct arguments", async () => {
    const cards: SrsCardState[] = [
      { ...baseCard, cardId: "card-1", state: "new", objectiveId: "HSA-SSE.B.3" },
    ];
    const policies = [
      {
        _id: "policy-1" as Id<"objective_policies">,
        standardId: "std-1" as Id<"competency_standards">,
        policy: "essential",
        courseKey: "integrated-math-3",
        priority: 1,
      },
    ];
    const standards = {
      "std-1": { _id: "std-1" as Id<"competency_standards">, code: "HSA-SSE.B.3" },
    };
    const practiceItems = [
      {
        _id: "pi-1" as Id<"practice_items">,
        variantKey: "m1-qf-factoring-1",
        activityId: "act-1" as Id<"activities">,
        practiceItemId: "pi-a",
        variantLabel: "variant-1",
      },
    ];
    const activities = {
      "act-1": {
        _id: "act-1" as Id<"activities">,
        componentKey: "step-by-step-solver",
        props: { problemType: "factoring" },
        displayName: "Factoring Practice",
      },
    };

    const { db, cardQueryMock, policyQueryMock } = makeMockCtx({
      cards,
      policies,
      standards,
      practiceItems,
      activities,
    });

    await getDailyPracticeQueueHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { studentId: mockStudentId, asOfDate: "2024-01-15T00:00:00.000Z" },
    );

    expect(cardQueryMock.withIndex).toHaveBeenCalledWith("by_student", expect.any(Function));
    expect(policyQueryMock.withIndex).toHaveBeenCalledWith("by_courseKey", expect.any(Function));
  });
});

describe("getDailyPracticeQueueHandler - Phase 2: Queue Item Resolution", () => {
  it("resolves queue item to practice activity with componentKey and props", async () => {
    const cards: SrsCardState[] = [
      {
        ...baseCard,
        cardId: "card-1",
        variantKey: "m1-family-a",
        state: "new",
        objectiveId: "HSA-SSE.B.3",
      },
    ];
    const policies = [
      {
        _id: "policy-1" as Id<"objective_policies">,
        standardId: "std-1" as Id<"competency_standards">,
        policy: "essential",
        courseKey: "integrated-math-3",
        priority: 1,
      },
    ];
    const standards = {
      "std-1": { _id: "std-1" as Id<"competency_standards">, code: "HSA-SSE.B.3" },
    };
    const practiceItems = [
      {
        _id: "pi-1" as Id<"practice_items">,
        variantKey: "m1-family-a",
        activityId: "act-1" as Id<"activities">,
        practiceItemId: "pi-a",
        variantLabel: "variant-1",
      },
    ];
    const activities = {
      "act-1": {
        _id: "act-1" as Id<"activities">,
        componentKey: "step-by-step-solver",
        props: { problemType: "factoring", difficulty: "easy" },
        displayName: "Factoring Practice",
      },
    };

    const { db } = makeMockCtx({ cards, policies, standards, practiceItems, activities });

    const result = await getDailyPracticeQueueHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { studentId: mockStudentId, asOfDate: new Date().toISOString() },
    );

    expect(result).toHaveLength(1);
    expect(result[0]).toHaveProperty("componentKey", "step-by-step-solver");
    expect(result[0]).toHaveProperty("props");
    expect(result[0].props).toEqual({
      problemType: "factoring",
      difficulty: "easy",
      activityId: "act-1",
    });
  });

  it("keeps one exact pilot offer after its first review and injects its immutable DB activity ID", async () => {
    const pilotStableActivityId = IM3_MASTERY_ADVANTAGE_ACTIVITY_ID;
    const pilotNodeId = IM3_PILOT_NODE;
    const seededPilotActivity = buildIm3PilotSeedDocuments(
      "pilot-activity-document-1" as never,
      0,
    ).activity;
    const activityProps = seededPilotActivity.props;
    const cards: SrsCardState[] = [
      {
        ...baseCard,
        cardId: "pilot-card-1",
        variantKey: pilotStableActivityId,
        state: "review",
        objectiveId: pilotNodeId,
        reps: 1,
        elapsedDays: 1,
        scheduledDays: 1,
        lastReview: "2026-08-18T12:00:00.000Z",
      },
    ];
    const policies = [
      {
        _id: "pilot-policy-1" as Id<"objective_policies">,
        standardId: "pilot-standard-1" as Id<"competency_standards">,
        policy: "essential",
        courseKey: "integrated-math-3",
        priority: 1,
      },
    ];
    const standards = {
      "pilot-standard-1": {
        _id: "pilot-standard-1" as Id<"competency_standards">,
        code: pilotNodeId,
      },
    };
    const practiceItems = [
      {
        _id: "pilot-practice-item-1" as Id<"practice_items">,
        variantKey: pilotStableActivityId,
        activityId: "pilot-activity-document-1" as Id<"activities">,
        practiceItemId: "pilot-practice-item",
        variantLabel: "Pilot",
      },
    ];
    const activities = {
      "pilot-activity-document-1": {
        _id: "pilot-activity-document-1" as Id<"activities">,
        ...seededPilotActivity,
        srsEligible: true,
        approval: { status: "approved" },
        displayName: "Graph Quadratic Functions",
      },
    };

    const { db } = makeMockCtx({
      cards,
      policies,
      standards,
      practiceItems,
      activities,
      teacherExposure: true,
    });

    const result = await resolveDailyPracticeQueue(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { studentId: mockStudentId, asOfDate: new Date().toISOString() },
      {
        nodes: [{ id: pilotNodeId, kind: "skill", reviewStatus: "approved" }],
        blueprints: [{ nodeId: pilotNodeId, reviewStatus: "approved" }],
      },
    );

    expect(result).toHaveLength(1);
    expect(result[0]?.card).toMatchObject({
      variantKey: pilotStableActivityId,
      state: "review",
      reps: 1,
    });
    expect(result[0]?.props).toEqual({
      ...activityProps,
      activityId: "pilot-activity-document-1",
      stableActivityId: pilotStableActivityId,
      masteryNodeId: pilotNodeId,
      srsEligible: true,
      practiceMode: "independent_practice",
    });
    expect(activityProps).toEqual({
      equation: "y = -x^2 - 1",
      variant: "plot_from_equation",
      responseVariant: "table_graph",
      domain: [-5, 5],
      range: [-10, 10],
    });
    expect(result[0]?.props).not.toHaveProperty("answerSchema");
    expect(result[0]?.props).not.toHaveProperty("vertex_x");
    expect(result[0]?.props).not.toHaveProperty("vertex_y");
    expect(result[0]?.props).not.toHaveProperty("direction");
    expect(result[0]?.props).not.toHaveProperty("y_intercept");
  });

  it("excludes a selected-node card that points to a generic activity", async () => {
    const { db } = makeMockCtx({
      cards: [{ ...baseCard, objectiveId: IM3_PILOT_NODE, variantKey: "generic-family" }],
      policies: [
        {
          _id: "policy" as Id<"objective_policies">,
          standardId: "standard" as Id<"competency_standards">,
          policy: "essential",
          courseKey: "integrated-math-3",
          priority: 1,
        },
      ],
      standards: {
        standard: { _id: "standard" as Id<"competency_standards">, code: IM3_PILOT_NODE },
      },
      practiceItems: [
        {
          _id: "item" as Id<"practice_items">,
          variantKey: "generic-family",
          activityId: "activity" as Id<"activities">,
          practiceItemId: "item",
          variantLabel: "Generic",
        },
      ],
      activities: {
        activity: {
          _id: "activity" as Id<"activities">,
          componentKey: "comprehension-quiz",
          props: {},
          displayName: "Generic",
        },
      },
    });
    const result = await resolveDailyPracticeQueue(
      { db } as never,
      { studentId: mockStudentId, asOfDate: new Date().toISOString() },
      {
        nodes: [{ id: IM3_PILOT_NODE, kind: "skill", reviewStatus: "approved" }],
        blueprints: [{ nodeId: IM3_PILOT_NODE, reviewStatus: "approved" }],
      },
    );
    expect(result).toEqual([]);
  });

  it("excludes a generic card whose activity claims the selected node", async () => {
    const { db } = makeMockCtx({
      cards: [{ ...baseCard, objectiveId: "HSA-SSE.B.3", variantKey: "generic-family" }],
      policies: [
        {
          _id: "policy" as Id<"objective_policies">,
          standardId: "standard" as Id<"competency_standards">,
          policy: "essential",
          courseKey: "integrated-math-3",
          priority: 1,
        },
      ],
      standards: {
        standard: { _id: "standard" as Id<"competency_standards">, code: "HSA-SSE.B.3" },
      },
      practiceItems: [
        {
          _id: "item" as Id<"practice_items">,
          variantKey: "generic-family",
          activityId: "activity" as Id<"activities">,
          practiceItemId: "item",
          variantLabel: "Generic",
        },
      ],
      activities: {
        activity: {
          _id: "activity" as Id<"activities">,
          componentKey: "comprehension-quiz",
          props: {},
          displayName: "Generic",
          masteryNodeId: IM3_PILOT_NODE,
        },
      },
    });
    const result = await resolveDailyPracticeQueue(
      { db } as never,
      { studentId: mockStudentId, asOfDate: new Date().toISOString() },
      {
        nodes: [{ id: IM3_PILOT_NODE, kind: "skill", reviewStatus: "approved" }],
        blueprints: [{ nodeId: IM3_PILOT_NODE, reviewStatus: "approved" }],
      },
    );
    expect(result).toEqual([]);
  });

  it("does not exempt a malformed seed-2 claim from the selected-node guard", async () => {
    const { db } = makeMockCtx({
      cards: [
        {
          ...baseCard,
          objectiveId: IM3_PILOT_NODE,
          variantKey: IM3_GRAPH_GUIDED_SEED_2_ACTIVITY_ID,
        },
      ],
      policies: [
        {
          _id: "policy" as Id<"objective_policies">,
          standardId: "standard" as Id<"competency_standards">,
          policy: "essential",
          courseKey: "integrated-math-3",
          priority: 1,
        },
      ],
      standards: {
        standard: { _id: "standard" as Id<"competency_standards">, code: IM3_PILOT_NODE },
      },
      practiceItems: [
        {
          _id: "item" as Id<"practice_items">,
          variantKey: IM3_GRAPH_GUIDED_SEED_2_ACTIVITY_ID,
          activityId: "activity" as Id<"activities">,
          practiceItemId: "item",
          variantLabel: "Seed 2",
        },
      ],
      activities: {
        activity: {
          _id: "activity" as Id<"activities">,
          componentKey: "graphing-explorer",
          props: {},
          displayName: "Malformed",
          stableActivityId: "generic-family",
          masteryNodeId: IM3_PILOT_NODE,
          srsEligible: true,
        },
      },
    });
    const result = await resolveDailyPracticeQueue(
      { db } as never,
      { studentId: mockStudentId, asOfDate: new Date().toISOString() },
      {
        nodes: [{ id: IM3_PILOT_NODE, kind: "skill", reviewStatus: "approved" }],
        blueprints: [{ nodeId: IM3_PILOT_NODE, reviewStatus: "approved" }],
      },
    );
    expect(result).toEqual([]);
  });

  it.each(["props", "grading"] as const)("excludes changed selected %s", async (changedField) => {
    const generated = buildIm3GuidedPilotSeedDocuments("activity" as never, 1).activity;
    const changed =
      changedField === "props"
        ? { ...generated, props: { ...generated.props, equation: "y = x^2" } }
        : { ...generated, gradingConfig: { ...generated.gradingConfig, passingScore: 1 } };
    const { db } = makeMockCtx({
      cards: [
        { ...baseCard, objectiveId: IM3_PILOT_NODE, variantKey: IM3_GUIDED_PRACTICE_ACTIVITY_ID },
      ],
      policies: [
        {
          _id: "policy" as Id<"objective_policies">,
          standardId: "standard" as Id<"competency_standards">,
          policy: "essential",
          courseKey: "integrated-math-3",
          priority: 1,
        },
      ],
      standards: {
        standard: { _id: "standard" as Id<"competency_standards">, code: IM3_PILOT_NODE },
      },
      practiceItems: [
        {
          _id: "item" as Id<"practice_items">,
          variantKey: IM3_GUIDED_PRACTICE_ACTIVITY_ID,
          activityId: "activity" as Id<"activities">,
          practiceItemId: "item",
          variantLabel: "Guided",
        },
      ],
      activities: {
        activity: {
          _id: "activity" as Id<"activities">,
          ...changed,
          approval: { status: "approved" },
          srsEligible: true,
        },
      },
      teacherExposure: true,
    });
    const result = await resolveDailyPracticeQueue(
      { db } as never,
      { studentId: mockStudentId, asOfDate: new Date().toISOString() },
      {
        nodes: [{ id: IM3_PILOT_NODE, kind: "skill", reviewStatus: "approved" }],
        blueprints: [{ nodeId: IM3_PILOT_NODE, reviewStatus: "approved" }],
      },
    );
    expect(result).toEqual([]);
  });

  it("skips card when no practice item exists for its problem family", async () => {
    const cards: SrsCardState[] = [
      {
        ...baseCard,
        cardId: "card-1",
        variantKey: "m1-no-practice-item",
        state: "new",
        objectiveId: "HSA-SSE.B.3",
      },
    ];
    const policies = [
      {
        _id: "policy-1" as Id<"objective_policies">,
        standardId: "std-1" as Id<"competency_standards">,
        policy: "essential",
        courseKey: "integrated-math-3",
        priority: 1,
      },
    ];
    const standards = {
      "std-1": { _id: "std-1" as Id<"competency_standards">, code: "HSA-SSE.B.3" },
    };
    const practiceItems: Array<{
      _id: Id<"practice_items">;
      variantKey: string;
      activityId: Id<"activities">;
      practiceItemId: string;
      variantLabel: string;
    }> = [];
    const activities = {};

    const { db } = makeMockCtx({ cards, policies, standards, practiceItems, activities });

    const result = await getDailyPracticeQueueHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { studentId: mockStudentId, asOfDate: new Date().toISOString() },
    );

    expect(result).toHaveLength(0);
  });

  it("skips card gracefully when practice item has no activity", async () => {
    const cards: SrsCardState[] = [
      {
        ...baseCard,
        cardId: "card-1",
        variantKey: "m1-family-no-activity",
        state: "new",
        objectiveId: "HSA-SSE.B.3",
      },
    ];
    const policies = [
      {
        _id: "policy-1" as Id<"objective_policies">,
        standardId: "std-1" as Id<"competency_standards">,
        policy: "essential",
        courseKey: "integrated-math-3",
        priority: 1,
      },
    ];
    const standards = {
      "std-1": { _id: "std-1" as Id<"competency_standards">, code: "HSA-SSE.B.3" },
    };
    const practiceItems = [
      {
        _id: "pi-1" as Id<"practice_items">,
        variantKey: "m1-family-no-activity",
        activityId: "act-nonexistent" as Id<"activities">,
        practiceItemId: "pi-no-act",
        variantLabel: "variant-1",
      },
    ];
    const activities = {};

    const { db } = makeMockCtx({ cards, policies, standards, practiceItems, activities });

    const result = await getDailyPracticeQueueHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { studentId: mockStudentId, asOfDate: new Date().toISOString() },
    );

    expect(result).toHaveLength(0);
  });

  it("presents due reviews before new cards after resolving activities", async () => {
    const cards: SrsCardState[] = [
      {
        ...baseCard,
        cardId: "card-1",
        variantKey: "m1-family-a",
        state: "new",
        objectiveId: "HSA-SSE.B.3",
      },
      {
        ...baseCard,
        cardId: "card-2",
        variantKey: "m1-family-b",
        state: "review",
        dueDate: "2024-01-01T00:00:00.000Z",
        objectiveId: "HSA-REI.B.4",
      },
    ];
    const policies = [
      {
        _id: "policy-1" as Id<"objective_policies">,
        standardId: "std-1" as Id<"competency_standards">,
        policy: "supporting",
        courseKey: "integrated-math-3",
        priority: 1,
      },
      {
        _id: "policy-2" as Id<"objective_policies">,
        standardId: "std-2" as Id<"competency_standards">,
        policy: "essential",
        courseKey: "integrated-math-3",
        priority: 1,
      },
    ];
    const standards = {
      "std-1": { _id: "std-1" as Id<"competency_standards">, code: "HSA-SSE.B.3" },
      "std-2": { _id: "std-2" as Id<"competency_standards">, code: "HSA-REI.B.4" },
    };
    const practiceItems = [
      {
        _id: "pi-1" as Id<"practice_items">,
        variantKey: "m1-family-a",
        activityId: "act-1" as Id<"activities">,
        practiceItemId: "pi-a",
        variantLabel: "variant-1",
      },
      {
        _id: "pi-2" as Id<"practice_items">,
        variantKey: "m1-family-b",
        activityId: "act-2" as Id<"activities">,
        practiceItemId: "pi-b",
        variantLabel: "variant-1",
      },
    ];
    const activities = {
      "act-1": {
        _id: "act-1" as Id<"activities">,
        componentKey: "step-by-step-solver",
        props: { problemType: "factoring" },
        displayName: "Factoring",
      },
      "act-2": {
        _id: "act-2" as Id<"activities">,
        componentKey: "graphing-explorer",
        props: { problemType: "quadratic" },
        displayName: "Graphing",
      },
    };

    const { db } = makeMockCtx({ cards, policies, standards, practiceItems, activities });

    const result = await getDailyPracticeQueueHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { studentId: mockStudentId, asOfDate: "2024-01-15T00:00:00.000Z" },
    );

    expect(result).toHaveLength(2);
    expect(result[0].componentKey).toBe("graphing-explorer");
    expect(result[1].componentKey).toBe("step-by-step-solver");
    expect(result[0].props).toEqual({ problemType: "quadratic", activityId: "act-2" });
    expect(result[1].props).toEqual({ problemType: "factoring", activityId: "act-1" });
  });
});

describe("getDailyPracticeQueueHandler - batch resolution performance", () => {
  it("batches standard lookups instead of one per policy record", async () => {
    const cards: SrsCardState[] = [
      { ...baseCard, cardId: "card-1", state: "new", objectiveId: "HSA-SSE.B.3" },
    ];
    const policies = [
      {
        _id: "policy-1" as Id<"objective_policies">,
        standardId: "std-1" as Id<"competency_standards">,
        policy: "essential",
        courseKey: "integrated-math-3",
        priority: 1,
      },
      {
        _id: "policy-2" as Id<"objective_policies">,
        standardId: "std-1" as Id<"competency_standards">,
        policy: "essential",
        courseKey: "integrated-math-3",
        priority: 1,
      },
      {
        _id: "policy-3" as Id<"objective_policies">,
        standardId: "std-1" as Id<"competency_standards">,
        policy: "essential",
        courseKey: "integrated-math-3",
        priority: 1,
      },
    ];
    const standards = {
      "std-1": { _id: "std-1" as Id<"competency_standards">, code: "HSA-SSE.B.3" },
    };
    const practiceItems = [
      {
        _id: "pi-1" as Id<"practice_items">,
        variantKey: "m1-qf-factoring-1",
        activityId: "act-1" as Id<"activities">,
        practiceItemId: "pi-a",
        variantLabel: "variant-1",
      },
    ];
    const activities = {
      "act-1": {
        _id: "act-1" as Id<"activities">,
        componentKey: "step-by-step-solver",
        props: { problemType: "factoring" },
        displayName: "Factoring Practice",
      },
    };

    const { db, mockGet } = makeMockCtx({ cards, policies, standards, practiceItems, activities });

    await getDailyPracticeQueueHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { studentId: mockStudentId, asOfDate: new Date().toISOString() },
    );

    const standardGetCalls = mockGet.mock.calls.filter((call) =>
      String(call[0]).startsWith("std-"),
    );
    expect(standardGetCalls).toHaveLength(1);
  });

  it("batches queue lookups by unique problem family plus one fixed pilot-candidate check", async () => {
    const cards: SrsCardState[] = [
      {
        ...baseCard,
        cardId: "card-1",
        variantKey: "m1-family-a",
        state: "new",
        objectiveId: "HSA-SSE.B.3",
      },
      {
        ...baseCard,
        cardId: "card-2",
        variantKey: "m1-family-a",
        state: "new",
        objectiveId: "HSA-SSE.B.3",
      },
      {
        ...baseCard,
        cardId: "card-3",
        variantKey: "m1-family-a",
        state: "new",
        objectiveId: "HSA-SSE.B.3",
      },
    ];
    const policies = [
      {
        _id: "policy-1" as Id<"objective_policies">,
        standardId: "std-1" as Id<"competency_standards">,
        policy: "essential",
        courseKey: "integrated-math-3",
        priority: 1,
      },
    ];
    const standards = {
      "std-1": { _id: "std-1" as Id<"competency_standards">, code: "HSA-SSE.B.3" },
    };
    const practiceItems = [
      {
        _id: "pi-1" as Id<"practice_items">,
        variantKey: "m1-family-a",
        activityId: "act-1" as Id<"activities">,
        practiceItemId: "pi-a",
        variantLabel: "variant-1",
      },
    ];
    const activities = {
      "act-1": {
        _id: "act-1" as Id<"activities">,
        componentKey: "step-by-step-solver",
        props: { problemType: "factoring" },
        displayName: "Factoring Practice",
      },
    };

    const { db, practiceItemKeyQueries, practiceItemCollectQueries, mockGet } = makeMockCtx({
      cards,
      policies,
      standards,
      practiceItems,
      activities,
    });

    await getDailyPracticeQueueHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { studentId: mockStudentId, asOfDate: new Date().toISOString() },
    );

    expect(practiceItemKeyQueries).toEqual(["m1-family-a"]);
    expect(practiceItemCollectQueries.every((key) => key === IM3_PILOT_VARIANT_KEY)).toBe(true);

    const activityGetCalls = mockGet.mock.calls.filter((call) =>
      String(call[0]).startsWith("act-"),
    );
    expect(activityGetCalls).toHaveLength(1);
  });

  it("resolves multiple unique problem families in parallel", async () => {
    const cards: SrsCardState[] = [
      {
        ...baseCard,
        cardId: "card-1",
        variantKey: "m1-family-a",
        state: "new",
        objectiveId: "HSA-SSE.B.3",
      },
      {
        ...baseCard,
        cardId: "card-2",
        variantKey: "m1-family-b",
        state: "new",
        objectiveId: "HSA-REI.B.4",
      },
      {
        ...baseCard,
        cardId: "card-3",
        variantKey: "m1-family-c",
        state: "new",
        objectiveId: "HSA-REI.B.4",
      },
    ];
    const policies = [
      {
        _id: "policy-1" as Id<"objective_policies">,
        standardId: "std-1" as Id<"competency_standards">,
        policy: "essential",
        courseKey: "integrated-math-3",
        priority: 1,
      },
      {
        _id: "policy-2" as Id<"objective_policies">,
        standardId: "std-2" as Id<"competency_standards">,
        policy: "essential",
        courseKey: "integrated-math-3",
        priority: 1,
      },
    ];
    const standards = {
      "std-1": { _id: "std-1" as Id<"competency_standards">, code: "HSA-SSE.B.3" },
      "std-2": { _id: "std-2" as Id<"competency_standards">, code: "HSA-REI.B.4" },
    };
    const practiceItems = [
      {
        _id: "pi-1" as Id<"practice_items">,
        variantKey: "m1-family-a",
        activityId: "act-1" as Id<"activities">,
        practiceItemId: "pi-a",
        variantLabel: "variant-1",
      },
      {
        _id: "pi-2" as Id<"practice_items">,
        variantKey: "m1-family-b",
        activityId: "act-2" as Id<"activities">,
        practiceItemId: "pi-b",
        variantLabel: "variant-1",
      },
      {
        _id: "pi-3" as Id<"practice_items">,
        variantKey: "m1-family-c",
        activityId: "act-3" as Id<"activities">,
        practiceItemId: "pi-c",
        variantLabel: "variant-1",
      },
    ];
    const activities = {
      "act-1": {
        _id: "act-1" as Id<"activities">,
        componentKey: "step-by-step-solver",
        props: { problemType: "factoring" },
        displayName: "Factoring Practice",
      },
      "act-2": {
        _id: "act-2" as Id<"activities">,
        componentKey: "graphing-explorer",
        props: { problemType: "quadratic" },
        displayName: "Graphing Practice",
      },
      "act-3": {
        _id: "act-3" as Id<"activities">,
        componentKey: "comprehension-quiz",
        props: { topic: "sampling" },
        displayName: "Comprehension Quiz",
      },
    };

    const { db, practiceItemKeyQueries, practiceItemCollectQueries, mockGet } = makeMockCtx({
      cards,
      policies,
      standards,
      practiceItems,
      activities,
    });

    const result = await getDailyPracticeQueueHandler(
      { db } as unknown as import("@/convex/_generated/server").QueryCtx,
      { studentId: mockStudentId, asOfDate: new Date().toISOString() },
    );

    expect(result).toHaveLength(3);

    expect(practiceItemKeyQueries).toEqual(["m1-family-a", "m1-family-b", "m1-family-c"]);
    expect(practiceItemCollectQueries.every((key) => key === IM3_PILOT_VARIANT_KEY)).toBe(true);

    const activityGetCalls = mockGet.mock.calls.filter((call) =>
      String(call[0]).startsWith("act-"),
    );
    expect(activityGetCalls).toHaveLength(3);
    expect(new Set(activityGetCalls.map((call) => String(call[0])))).toEqual(
      new Set(["act-1", "act-2", "act-3"]),
    );
  });
});
