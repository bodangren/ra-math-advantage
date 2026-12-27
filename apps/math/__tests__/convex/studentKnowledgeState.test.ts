/**
 * Phase 4 — Task 2: Convex query test (GREEN).
 *
 * Tests the getStudentKnowledgeStateHandler exported from
 * convex/student/knowledge_state.ts. Uses mock-ctx pattern.
 */

import { describe, it, expect, vi } from "vitest";
import type { Id } from "@/convex/_generated/dataModel";

import { getStudentKnowledgeStateHandler } from "@/convex/student/knowledge_state";

import { DefaultSrsToKstBridge } from "@math-platform/knowledge-space-core";
import {
  currentStudentReviewCards,
  getKnowledgeProficiencyInputs,
  getObjectiveProficiencyHandler,
  getStudentProficiencySummaryHandler,
  getTeacherClassProficiencyHandler,
} from "@/convex/objectiveProficiency";
import credit from "@/curriculum/im3/skill-graph/im3-independent-practice-credit.json";
import prereleaseTitles from "@/curriculum/im3/skill-graph/prerelease-skill-titles.json";
import { studentVisualizationV1Schema } from "@math-platform/knowledge-space-practice";

import { loadFullCurriculumGraph } from "@/lib/curriculum/skill-graph-loader";
import { IM3_GUIDED_VARIANT_KEY, IM3_PILOT_NODE } from "@/lib/practice/learning-evidence-pilot";

// ---------------------------------------------------------------------------
// Mock Convex ctx (follows studentVisualization.test.ts pattern)
// ---------------------------------------------------------------------------

interface SrsCardRow {
  _id: Id<"srs_cards">;
  _creationTime: number;
  studentId: Id<"profiles">;
  objectiveId: string;
  variantKey: string;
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
}

interface SrsReviewLogRow {
  _id: Id<"srs_review_log">;
  _creationTime: number;
  cardId: Id<"srs_cards">;
  studentId: Id<"profiles">;
  rating: string;
  submissionId?: string;
  reviewId?: string;
  evidence: unknown;
  stateBefore: unknown;
  stateAfter: unknown;
  reviewedAt: number;
}

interface MakeMockCtxOptions {
  confirmationAt?: number;
  timedVariant?: string;
  srsCards?: SrsCardRow[];
  srsReviewLogs?: SrsReviewLogRow[];
  variants?: Array<{ variantKey: string; objectiveIds: string[] }>;
}

function makeMockCtx(options: MakeMockCtxOptions = {}) {
  const { srsCards = [], srsReviewLogs = [], variants = [] } = options;
  const queryCalls: string[] = [];

  const rowsByTable: Record<string, unknown[]> = {
    timing_baselines: options.timedVariant
      ? [
          {
            variantKey: options.timedVariant,
            minSamplesMet: true,
            sampleCount: 20,
            medianActiveMs: 1000,
          },
        ]
      : [],
    activity_submissions: options.timedVariant
      ? [
          {
            userId: STUDENT_ID,
            activityId: "old",
            submissionData: { attemptNumber: 1, timing: { activeMs: 500 } },
          },
        ]
      : [],
    learning_evidence:
      options.confirmationAt === undefined
        ? []
        : [
            {
              learnerId: STUDENT_ID,
              nodeId: PILOT_NODE_ID,
              origin: "teacher_led",
              mode: "teaching",
              occurredAt: options.confirmationAt,
            },
          ],
    srs_cards: srsCards,
    srs_review_log: srsReviewLogs,
    practice_variants: variants,
  };

  const queryMock = vi.fn().mockImplementation((tableName: string) => {
    queryCalls.push(tableName);
    const rows = rowsByTable[tableName] ?? [];

    return {
      withIndex: vi
        .fn()
        .mockImplementation(
          (
            _indexName: string,
            builder?: (q: { eq: (field: string, value: unknown) => unknown }) => unknown,
          ) => {
            let filtered: unknown[] = [...rows];
            const eqChain = {
              eq: (field: string, value: unknown) => {
                filtered = filtered.filter((r) => (r as Record<string, unknown>)[field] === value);
                return eqChain;
              },
              lte: (field: string, value: number) => {
                filtered = filtered.filter((r) => (r as Record<string, number>)[field] <= value);
                return eqChain;
              },
            };
            if (builder) builder(eqChain);
            const finalFiltered = filtered;
            return {
              order: vi.fn().mockReturnThis(),
              filter: vi.fn().mockReturnThis(),
              collect: () => Promise.resolve(finalFiltered),
              take: () => Promise.resolve(finalFiltered),
              first: () => Promise.resolve(finalFiltered[0] ?? null),
              unique: () => Promise.resolve(finalFiltered[0] ?? null),
            };
          },
        ),
      collect: () => Promise.resolve(rows),
      first: () => Promise.resolve(rows[0] ?? null),
      unique: () => Promise.resolve(rows[0] ?? null),
    };
  });

  return {
    db: { get: async (id: string) => ({ _id: id, courseKey: "im3" }), query: queryMock },
    queryCalls,
  };
}

// ---------------------------------------------------------------------------
// Helper: build a minimal SRS card fixture
// ---------------------------------------------------------------------------

const STUDENT_ID = "profiles_test_kst" as Id<"profiles">;
const PILOT_NODE_ID = IM3_PILOT_NODE;
const PROFIT_MODEL_NODE_ID =
  "math.im3.skill.1.1.build-and-simplify-a-quadratic-profit-model-from-context";

function makeSrsCard(overrides: Partial<SrsCardRow> = {}): SrsCardRow {
  return {
    _id: `srs_cards_${overrides.objectiveId ?? "default"}` as Id<"srs_cards">,
    _creationTime: 1_780_000_000_000,
    studentId: STUDENT_ID,
    objectiveId: PILOT_NODE_ID,
    variantKey: "graphing-quadratics",
    stability: 10,
    difficulty: 0.3,
    state: "review",
    dueDate: "2026-07-05T00:00:00.000Z",
    elapsedDays: 0,
    scheduledDays: 1,
    reps: 5,
    lapses: 0,
    lastReview: "2026-07-03T00:00:00.000Z",
    createdAt: 1_780_000_000_000,
    updatedAt: 1_780_000_000_000,
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("Phase 4 — getStudentKnowledgeStateHandler (Convex query)", () => {
  it("handler exists as a named export for mock-ctx testing", () => {
    expect(typeof getStudentKnowledgeStateHandler).toBe("function");
  });

  it("returns a serializable JSON payload (no Map instances)", async () => {
    const ctx = makeMockCtx();
    const result = await getStudentKnowledgeStateHandler(
      ctx as unknown as Parameters<typeof getStudentKnowledgeStateHandler>[0],
      { studentId: STUDENT_ID },
    );

    const json = JSON.stringify(result);
    const parsed = JSON.parse(json);
    expect(parsed).toBeDefined();
    expect(typeof parsed).toBe("object");
    expect(Array.isArray(parsed)).toBe(false);
  });

  it("queries srs_cards and srs_review_log for the student (batched reads, no N+1)", async () => {
    const card = makeSrsCard({ objectiveId: PILOT_NODE_ID });
    const ctx = makeMockCtx({ srsCards: [card] });

    await getStudentKnowledgeStateHandler(
      ctx as unknown as Parameters<typeof getStudentKnowledgeStateHandler>[0],
      { studentId: STUDENT_ID },
    );

    expect(ctx.queryCalls).toContain("srs_cards");
    expect(ctx.queryCalls).toContain("srs_review_log");
  });

  it("produces a valid StudentVisualizationV1 payload", async () => {
    const { nodes } = loadFullCurriculumGraph();
    const pilotNode = nodes.find((node) => node.id === PILOT_NODE_ID);
    if (!pilotNode) {
      throw new Error(`Missing approved IM3 pilot node: ${PILOT_NODE_ID}`);
    }

    const card = makeSrsCard({
      objectiveId: pilotNode.id,
      lastReview: new Date().toISOString(),
    });
    expect(card.objectiveId).toBe(PILOT_NODE_ID);
    const ctx = makeMockCtx({ srsCards: [card] });

    const result = await getStudentKnowledgeStateHandler(
      ctx as unknown as Parameters<typeof getStudentKnowledgeStateHandler>[0],
      { studentId: STUDENT_ID },
    );

    const parseResult = studentVisualizationV1Schema.safeParse(result);
    expect(parseResult.success).toBe(true);
    if (!parseResult.success) {
      throw new Error("Student knowledge state did not match StudentVisualizationV1.");
    }
    expect(parseResult.data.mastered).toEqual([]);
  });

  it("does not treat a guided review alone as objective proficiency", async () => {
    const reviewedAt = Date.now();
    const card = makeSrsCard({
      objectiveId: IM3_PILOT_NODE,
      variantKey: IM3_GUIDED_VARIANT_KEY,
      state: "review",
      reps: 5,
      lastReview: new Date(reviewedAt).toISOString(),
    });
    expect(card.objectiveId).toBe(IM3_PILOT_NODE);
    expect(card.variantKey).toBe(IM3_GUIDED_VARIANT_KEY);

    const reviewLog: SrsReviewLogRow = {
      _id: "srs_review_log_guided" as Id<"srs_review_log">,
      _creationTime: reviewedAt,
      cardId: card._id,
      studentId: STUDENT_ID,
      rating: "good",
      evidence: {},
      stateBefore: {},
      stateAfter: {},
      reviewedAt,
    };
    const ctx = makeMockCtx({
      srsCards: [card],
      srsReviewLogs: [reviewLog],
    });

    const result = await getStudentKnowledgeStateHandler(
      ctx as unknown as Parameters<typeof getStudentKnowledgeStateHandler>[0],
      { studentId: STUDENT_ID },
    );

    const parseResult = studentVisualizationV1Schema.safeParse(result);
    expect(parseResult.success).toBe(true);
    if (!parseResult.success) {
      throw new Error("Student knowledge state did not match StudentVisualizationV1.");
    }
    const masteredIds = parseResult.data.mastered.map((node) => node.nodeId);
    expect(masteredIds).not.toContain(IM3_PILOT_NODE);
    expect(masteredIds).not.toContain(`${IM3_PILOT_NODE}.guided_practice`);
  });

  it("requires objective evidence beyond a single profit-model card", async () => {
    const { nodes } = loadFullCurriculumGraph();
    const profitModelNode = nodes.find((node) => node.id === PROFIT_MODEL_NODE_ID);
    expect(profitModelNode?.id).toBe(PROFIT_MODEL_NODE_ID);

    const card = makeSrsCard({
      objectiveId: PROFIT_MODEL_NODE_ID,
      variantKey: `${PROFIT_MODEL_NODE_ID}.independent_practice`,
      state: "review",
      reps: 5,
      lastReview: new Date().toISOString(),
    });
    const ctx = makeMockCtx({ srsCards: [card] });

    const result = await getStudentKnowledgeStateHandler(
      ctx as unknown as Parameters<typeof getStudentKnowledgeStateHandler>[0],
      { studentId: STUDENT_ID },
    );

    const parseResult = studentVisualizationV1Schema.safeParse(result);
    expect(parseResult.success).toBe(true);
    if (!parseResult.success) {
      throw new Error("Student knowledge state did not match StudentVisualizationV1.");
    }
    expect(parseResult.data.mastered).toEqual([]);
  });

  it("returns empty buckets when student has no SRS cards", async () => {
    const ctx = makeMockCtx({ srsCards: [], srsReviewLogs: [] });

    const result = await getStudentKnowledgeStateHandler(
      ctx as unknown as Parameters<typeof getStudentKnowledgeStateHandler>[0],
      { studentId: STUDENT_ID },
    );

    const parseResult = studentVisualizationV1Schema.safeParse(result);
    expect(parseResult.success).toBe(true);
    if (parseResult.success) {
      expect(parseResult.data.mastered.length).toBe(0);
    }
  });

  it("handler is per-student — accepts explicit studentId (auth is at server-component level)", async () => {
    // The handler does NOT reject other student IDs — it's an internal query.
    // Authorization is handled by requireStudentSessionClaims in the page.
    // This test verifies the handler works correctly with any valid studentId.
    const otherStudentId = "profiles_other_student" as Id<"profiles">;
    const ctx = makeMockCtx();

    const result = await getStudentKnowledgeStateHandler(
      ctx as unknown as Parameters<typeof getStudentKnowledgeStateHandler>[0],
      { studentId: otherStudentId },
    );

    // Should return a valid payload for any student (auth is upstream)
    const parseResult = studentVisualizationV1Schema.safeParse(result);
    expect(parseResult.success).toBe(true);
  });
});

it("does not award mastery from a review-state card without proficiency evidence", async () => {
  const ctx = makeMockCtx({
    srsCards: [makeSrsCard({ stability: 1000, lastReview: new Date().toISOString() })],
  });
  const result = await getStudentKnowledgeStateHandler(ctx as never, { studentId: STUDENT_ID });
  expect(result.mastered).toEqual([]);
});

it("excludes pilot cards from all proficiency views until the teacher confirms before review", async () => {
  const card = makeSrsCard();
  const reviewedAt = Date.parse(card.lastReview ?? "");
  const now = reviewedAt + 20;
  const studentId = STUDENT_ID;
  const objectiveId = PILOT_NODE_ID;
  for (const confirmationAt of [undefined, reviewedAt + 1, reviewedAt - 1]) {
    const ctx = makeMockCtx({
      confirmationAt,
      srsCards: [card],
      variants: [{ variantKey: card.variantKey, objectiveIds: [objectiveId] }],
    }) as never;
    const count = confirmationAt === reviewedAt - 1 ? 1 : 0;
    const objective = await getObjectiveProficiencyHandler(ctx, { studentId, objectiveId });
    expect.soft(objective.problemFamilyDetails).toHaveLength(count);
    expect.soft(await getStudentProficiencySummaryHandler(ctx, { studentId })).toHaveLength(count);
    expect
      .soft(
        await getTeacherClassProficiencyHandler(ctx, {
          classId: "test",
          studentIds: [studentId],
          now,
        }),
      )
      .toHaveLength(count);
    const inputs = await getKnowledgeProficiencyInputs(ctx, studentId, [card], [], now);
    expect.soft(inputs.cards).toHaveLength(count);
    expect
      .soft((await getKnowledgeProficiencyInputs(ctx, studentId, [card], [], reviewedAt - 2)).cards)
      .toHaveLength(0);
  }
});

it("keeps an earlier timed success out of a pilot card's later confirmed grade", async () => {
  const card = makeSrsCard();
  const now = Date.parse(card.lastReview ?? "");
  const studentId = STUDENT_ID;
  const objectiveId = card.objectiveId;
  const reviews = [now - 20, now].map((reviewedAt, i) => ({
    _id: ("review-" + i) as Id<"srs_review_log">,
    _creationTime: reviewedAt,
    reviewedAt,
    studentId,
    cardId: card._id,
    rating: "Good",
    evidence: { baseRating: "Good" },
    stateBefore: {},
    stateAfter: {},
    submissionId: i === 0 ? "old-1" : undefined,
  }));
  for (const confirmationAt of [now - 10, now - 30]) {
    const ctx = makeMockCtx({
      confirmationAt,
      timedVariant: card.variantKey,
      srsCards: [card],
      srsReviewLogs: reviews,
      variants: [{ variantKey: card.variantKey, objectiveIds: [objectiveId] }],
    }) as never;
    const result = await getObjectiveProficiencyHandler(ctx, { studentId, objectiveId });
    const inputs = await getKnowledgeProficiencyInputs(
      ctx,
      studentId,
      [card],
      reviews as never,
      now,
    );
    for (const view of [result, inputs.assessed[0], inputs.current[0]]) {
      expect.soft(view.practiceCoverage).toBe(1);
      expect
        .soft(view.problemFamilyDetails[0].fluencyConfidence)
        .toBe(confirmationAt <= now - 20 ? "high" : "none");
    }
  }
});

it("retains earned proficiency between entry and exit thresholds on repeated reads", async () => {
  vi.useFakeTimers();
  const assessedAt = Date.parse("2026-09-01T00:00:00Z");
  vi.setSystemTime(assessedAt);
  try {
    const cards = [1, 2, 3].map((index) =>
      makeSrsCard({
        _id: `card-${index}` as Id<"srs_cards">,
        variantKey: `variant-${index}`,
        stability: 10,
        lastReview: new Date(assessedAt).toISOString(),
      }),
    );
    const ctx = makeMockCtx({
      confirmationAt: assessedAt - 1,
      srsCards: cards,
      variants: cards.map((card) => ({
        variantKey: card.variantKey,
        objectiveIds: [PILOT_NODE_ID],
      })),
    });
    const read = () => getStudentKnowledgeStateHandler(ctx as never, { studentId: STUDENT_ID });
    expect((await read()).mastered.map((node) => node.nodeId)).toContain(PILOT_NODE_ID);
    vi.setSystemTime(assessedAt + 20 * 86_400_000);
    expect((await read()).mastered.map((node) => node.nodeId)).toContain(PILOT_NODE_ID);
    expect((await read()).mastered.map((node) => node.nodeId)).toContain(PILOT_NODE_ID);
    vi.setSystemTime(assessedAt + 100 * 86_400_000);
    expect((await read()).reviewDue.map((node) => node.nodeId)).toContain(PILOT_NODE_ID);
  } finally {
    vi.useRealTimers();
  }
});

it("shows earned prerelease skills in history without changing readiness or recommendations", async () => {
  const now = new Date().toISOString();
  const baseline = await getStudentKnowledgeStateHandler(makeMockCtx() as never, {
    studentId: STUDENT_ID,
  });
  for (const [objectiveId, title] of Object.entries(prereleaseTitles)) {
    const cards = [1, 2, 3].map((i) =>
      makeSrsCard({
        _id: `card-${i}` as Id<"srs_cards">,
        objectiveId,
        variantKey: `variant-${i}`,
        lastReview: now,
      }),
    );
    const variants = cards.map(({ variantKey }) => ({ variantKey, objectiveIds: [objectiveId] }));
    const read = (srsCards: SrsCardRow[]) =>
      getStudentKnowledgeStateHandler(makeMockCtx({ srsCards, variants }) as never, {
        studentId: STUDENT_ID,
      });
    expect(await read(cards.slice(0, 1))).toEqual(baseline);
    const history = await read(cards);
    expect(history.mastered).toContainEqual(
      expect.objectContaining({ nodeId: objectiveId, title: title.split(": ").at(-1) }),
    );
    expect(history.ready).toEqual(baseline.ready);
    expect(history.nearlyReady).toEqual(baseline.nearlyReady);
    expect(history.recommendedNext).toEqual(baseline.recommendedNext);
    expect(history.edges).toEqual(baseline.edges);
  }
});

it("keeps a logged IM3 miss distinct from a new card when both have zero successful practice", async () => {
  const objectiveId = credit.assigned["1.4-1"];
  const now = Date.now();
  const variantKey = "math.im3.lesson.1.4.example-1.independent";
  const card = makeSrsCard({ objectiveId, variantKey, lastReview: new Date(now).toISOString() });
  const ctx = makeMockCtx({ variants: [{ variantKey, objectiveIds: [objectiveId] }] });
  const review = {
    cardId: card._id,
    studentId: STUDENT_ID,
    reviewedAt: now - 10,
    rating: "Again",
    evidence: { baseRating: "Again" },
  };
  for (const logged of [false, true]) {
    const inputs = await getKnowledgeProficiencyInputs(
      ctx as never,
      STUDENT_ID,
      [card] as never,
      (logged ? [review] : []) as never,
      now,
    );
    for (const proficiencyResults of [inputs.assessed, inputs.current]) {
      expect(proficiencyResults[0].practiceCoverage).toBe(0);
      if (logged)
        expect(proficiencyResults[0]).toMatchObject({
          hasScoredReview: true,
          observedAt: review.reviewedAt,
        });
      else expect(proficiencyResults[0]).not.toHaveProperty("observedAt");
      const { evidence } = new DefaultSrsToKstBridge().buildLearnerState(
        {
          cards: [{ cardId: String(card._id), objectiveId, lastReviewedAt: now }],
          proficiencyResults,
        },
        now,
      );
      if (logged) {
        expect(evidence).toEqual([
          {
            sourceId: objectiveId,
            observedAt: review.reviewedAt,
            retention: 0,
            isProficient: false,
          },
        ]);
      } else expect(evidence).toEqual([{ sourceId: objectiveId }]);
    }
  }
});

it("dates each IM3 objective from its last scored log on an eligible card", async () => {
  const now = Date.parse("2026-10-01T12:00:00Z");
  const objectiveId = credit.assigned["1.4-1"];
  const other = credit.assigned["1.4-7"];
  const cards = [1, 2, 4, 7].map((n) =>
    makeSrsCard({
      _id: `card-${n}` as Id<"srs_cards">,
      variantKey: `math.im3.lesson.1.4.example-${n}.independent`,
      objectiveId: n === 7 ? other : objectiveId,
      lastReview: new Date(now).toISOString(),
    }),
  );
  const [first, second, unlisted, separate] = cards;
  const variants = cards
    .filter((card) => card !== unlisted)
    .map(({ variantKey }) => ({ variantKey, objectiveIds: [objectiveId, other] }));
  const ctx = makeMockCtx({ variants });
  const score = (card: SrsCardRow, reviewedAt: number) => ({
    studentId: STUDENT_ID,
    cardId: card._id,
    reviewedAt,
    rating: "Good",
    evidence: { baseRating: "Good", timingAdjusted: false, reasons: [] },
  });
  const reset = {
    ...score(first, now),
    rating: "Again",
    evidence: { action: "teacher_reset", objectiveId },
  };
  const logs = [
    score(first, now - 20),
    score(first, now - 40),
    score(second, now - 30),
    score(separate, now - 10),
    score(unlisted, now - 5),
    reset,
  ];
  const invalid = [
    score(second, now + 1),
    score(second, now - 0.5),
    score(second, -1),
    { ...score(second, now), studentId: "other" },
  ];
  for (const [history, scored] of [
    [logs, true],
    [[...logs].reverse(), true],
    [[reset], false],
    [invalid, false],
  ] as const) {
    const inputs = await getKnowledgeProficiencyInputs(
      ctx as never,
      STUDENT_ID,
      cards,
      history as never,
      now,
    );
    for (const results of [inputs.assessed, inputs.current]) {
      if (!scored) {
        for (const result of results) {
          expect(result.hasScoredReview).toBe(false);
          expect(result.practiceCoverage).toBe(0);
          expect(result).not.toHaveProperty("observedAt");
        }
      } else {
        expect(results).toMatchObject([
          { objectiveId, hasScoredReview: true, observedAt: now - 20 },
          { objectiveId: other, hasScoredReview: true, observedAt: now - 10 },
        ]);
      }
    }
  }
});

it("excludes other courses' variant keys from mastery while keeping historical IM3 reviews", async () => {
  const objectiveId = credit.assigned["1.4-1"];
  const now = new Date().toISOString();
  const read = async (keys: string[]) => {
    const srsCards = keys.map((variantKey) =>
      makeSrsCard({ _id: variantKey as Id<"srs_cards">, objectiveId, variantKey, lastReview: now }),
    );
    const ctx = makeMockCtx({
      srsCards,
      variants: keys.map((variantKey) => ({ variantKey, objectiveIds: [objectiveId] })),
    }) as never;
    const args = { studentId: STUDENT_ID };
    const state = await getStudentKnowledgeStateHandler(ctx, args);
    const summary = await getStudentProficiencySummaryHandler(ctx, args);
    return {
      mastered: state.mastered.map((node) => node.nodeId),
      labels: summary.map((row) => row.proficiencyLabel),
    };
  };

  const foreign = [1, 2, 4].map((n) => `math.im2.lesson.1.4.example-${n}.independent`);
  const legacy = ["factoring-1", "factoring-2", "im3-factoring-3"];
  expect.soft(await read(foreign)).toEqual({ mastered: [], labels: [] });
  for (const key of [
    "math.im1.skill.linear",
    "im2-perpendicular-bisector",
    "math.precalc.skill.1.1",
    "appc:1.1",
  ]) {
    expect.soft(await read([...legacy.slice(0, 2), key]), key).toEqual({
      mastered: [],
      labels: ["in_progress"],
    });
  }
  expect(await read([...legacy, ...foreign])).toEqual({
    mastered: [objectiveId],
    labels: ["proficient"],
  });
});

it("keeps saved review cards for held, withdrawn and mismatched lessons out of skill credit", async () => {
  const now = new Date().toISOString();
  const objectiveId = credit.assigned["2.4-2"];
  const cards = ["1.1-3", "4.4-1", "1.1-1"].map((key, index) => {
    const [lesson, number] = key.split("-");
    return makeSrsCard({
      _id: ("card-" + index) as Id<"srs_cards">,
      objectiveId,
      variantKey: "math.im3.lesson." + lesson + ".example-" + number + ".independent",
      lastReview: now,
    });
  });
  const context = (srsCards: SrsCardRow[]) =>
    makeMockCtx({
      srsCards,
      variants: srsCards.map(({ variantKey, objectiveId }) => ({
        variantKey,
        objectiveIds: [objectiveId],
      })),
    }) as never;
  const args = { studentId: STUDENT_ID };
  const baseline = await getStudentKnowledgeStateHandler(context([]), args);
  const stale = context(cards);
  expect(await getStudentKnowledgeStateHandler(stale, args)).toEqual(baseline);
  expect(await getStudentProficiencySummaryHandler(stale, args)).toEqual([]);

  for (const [key, former] of Object.entries(credit.withdrawn)) {
    const [lesson, number] = key.split("-");
    const old = makeSrsCard({
      objectiveId: former,
      variantKey: "math.im3.lesson." + lesson + ".example-" + number + ".independent",
      lastReview: now,
    });
    expect(await getStudentProficiencySummaryHandler(context([old]), args), key).toEqual([]);
  }

  const valid = makeSrsCard({
    objectiveId,
    variantKey: "math.im3.lesson.2.4.example-2.independent",
    lastReview: now,
  });
  const summary = await getStudentProficiencySummaryHandler(context([valid]), args);
  expect(summary).toHaveLength(1);
  expect(await getStudentProficiencySummaryHandler(context([...cards, valid]), args)).toEqual(
    summary,
  );
});

it("counts only IM3 factoring evidence available at the review date", async () => {
  const studentId = STUDENT_ID;
  const objectiveId = credit.assigned["1.4-1"];
  const now = Date.now();
  const tomorrow = now + 86_400_000;
  const variants = ["factoring-1", "factoring-2", "im3-factoring-3"].map((variantKey) => ({
    variantKey,
    objectiveIds: [objectiveId],
  }));
  for (const [when, logged, expected] of [
    [[tomorrow, tomorrow, tomorrow], true, 0],
    [[now, now, tomorrow], true, 2],
    [[now, now, tomorrow], false, 2],
    [[now, now, now], true, 3],
    [[now, now, now], false, 3],
  ] as const) {
    const srsCards = when.map((time, index) =>
      makeSrsCard({
        _id: ("factor-" + index) as Id<"srs_cards">,
        variantKey: variants[index].variantKey,
        objectiveId,
        lastReview: new Date(time).toISOString(),
      }),
    );
    const srsReviewLogs = logged
      ? srsCards.map((card, index) => ({
          _id: ("score-" + index) as Id<"srs_review_log">,
          _creationTime: when[index],
          studentId,
          cardId: card._id,
          reviewedAt: when[index],
          rating: "Good",
          evidence: { baseRating: "Good" },
          stateBefore: {},
          stateAfter: {},
        }))
      : [];
    const ctx = makeMockCtx({ variants, srsCards, srsReviewLogs }) as never;
    const state = await getStudentKnowledgeStateHandler(ctx, { studentId });
    expect
      .soft(state.mastered.map((item) => item.nodeId))
      .toEqual(expected === 3 ? [objectiveId] : []);
    const teacher = await getTeacherClassProficiencyHandler(ctx, {
      classId: "class",
      studentIds: [studentId],
      now,
    });
    expect.soft(teacher[0]?.classProficientCount ?? 0).toBe(Number(expected === 3));
    const summary = await getStudentProficiencySummaryHandler(ctx, { studentId, now });
    expect
      .soft(summary[0]?.proficiencyLabel)
      .toBe(expected === 3 ? "proficient" : expected ? "in_progress" : undefined);
    const objective = await getObjectiveProficiencyHandler(ctx, { studentId, objectiveId, now });
    expect.soft(objective.problemFamilyDetails).toHaveLength(expected);
    expect.soft(objective.isProficient).toBe(expected === 3);
    if (expected === 3) {
      const later = { studentId, now: now + 365 * 86_400_000 };
      const due = await getStudentProficiencySummaryHandler(ctx, later);
      expect.soft(due[0]?.proficiencyLabel).toBe("in_progress");
      const decayed = await getObjectiveProficiencyHandler(ctx, { ...later, objectiveId });
      expect.soft(decayed.isProficient).toBe(false);
      const undated = await getStudentProficiencySummaryHandler(ctx, { studentId });
      expect.soft(undated[0]?.proficiencyLabel).toBe("proficient");
    }
  }
});

it("keeps upcoming IM3 practice but excludes future cards and review results", async () => {
  const now = Date.now();
  const tomorrow = new Date(now + 86_400_000).toISOString();
  const objectiveId = credit.assigned["1.4-1"];
  const available = makeSrsCard({
    objectiveId,
    variantKey: "factoring-1",
    createdAt: now - 10,
    lastReview: new Date(now).toISOString(),
    dueDate: tomorrow,
  });
  const upcoming = makeSrsCard({
    objectiveId,
    variantKey: "factoring-2",
    createdAt: now,
    state: "new",
    reps: 0,
    lastReview: undefined,
    dueDate: tomorrow,
  });
  const future = makeSrsCard({ objectiveId, variantKey: "factoring-3", lastReview: tomorrow });
  const cards = [available, upcoming, future, { ...upcoming, createdAt: now + 1 }];
  const ctx = makeMockCtx({ srsCards: cards }) as never;
  expect(await currentStudentReviewCards(ctx, STUDENT_ID, now)).toEqual([available, upcoming]);
});

it("does not infer a legacy success when the only log for a card is after the cutoff", async () => {
  const now = Date.now();
  const objectiveId = credit.assigned["1.4-1"];
  const variantKey = "factoring-1";
  const card = makeSrsCard({ objectiveId, variantKey, lastReview: new Date(now).toISOString() });
  const ctx = makeMockCtx({ variants: [{ variantKey, objectiveIds: [objectiveId] }] }) as never;
  const result = await getKnowledgeProficiencyInputs(
    ctx,
    STUDENT_ID,
    [card] as never,
    [
      {
        studentId: STUDENT_ID,
        cardId: card._id,
        reviewedAt: now + 1,
        rating: "Good",
        evidence: { baseRating: "Good" },
      },
    ] as never,
    now,
  );
  expect(result.current).toEqual([]);
});
