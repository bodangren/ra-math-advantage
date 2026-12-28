import { IM3_PROBLEM_FAMILIES } from "@math-platform/math-content/problem-families/im3";
import { describe, it, expect, vi } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { buildIm3ProfitModelIndependentSeedDocuments } from "@/convex/seed/seed_lesson_1_1";
import {
  lookupVariantForScheduling,
  processSubmissionSrsHandler,
} from "@/convex/srs/submissionSrs";
import type { Id } from "@/convex/_generated/dataModel";
import type { MutationCtx } from "@/convex/_generated/server";

const mockNow = "2026-04-16T12:00:00.000Z";

function makeMockCtx(
  overrides: {
    activity?: Record<string, unknown>;
    standardCode?: string;
    duplicate?: "practice_items" | "practice_variants";
    practiceItem?: {
      _id: Id<"practice_items">;
      activityId: Id<"activities">;
      variantKey: string;
      legacyProblemFamilyId?: string;
      practiceItemId: string;
      variantLabel: string;
    } | null;
    practiceVariant?: {
      _id: Id<"practice_variants">;
      variantKey: string;
      componentKey: string;
      displayName: string;
      description: string;
      objectiveIds: string[];
      difficulty: string;
    } | null;
    baseline?: {
      _id: Id<"timing_baselines">;
      variantKey: string;
      sampleCount: number;
      medianActiveMs: number;
      p25ActiveMs: number;
      p75ActiveMs: number;
      p90ActiveMs: number;
      lastComputedAt: string;
      minSamplesMet: boolean;
    } | null;
  } = {},
) {
  const { practiceItem, practiceVariant, baseline } = overrides;
  const tableRows: Record<string, unknown> = {
    practice_items: practiceItem ?? null,
    practice_variants: practiceVariant ?? null,
    competency_standards: null,
    objective_policies: null,
    timing_baselines: baseline ?? null,
  };
  const mockQuery = vi.fn((table: string) => ({
    withIndex: vi.fn(
      (
        indexName: string,
        buildIndex: (q: { eq: (field: string, value: unknown) => unknown }) => unknown,
      ) => {
        const indexValues = new Map<string, unknown>();
        const indexQuery = {
          eq: (field: string, value: unknown) => {
            indexValues.set(field, value);
            return indexQuery;
          },
        };
        buildIndex(indexQuery);

        const row =
          table === "practice_variants" &&
          indexName === "by_variantKey" &&
          indexValues.get("variantKey") !== practiceVariant?.variantKey
            ? null
            : (tableRows[table] ?? null);

        return {
          async *[Symbol.asyncIterator]() {
            if (row) yield row;
          },
          first: vi.fn().mockResolvedValue(row),
          collect: async () => (row ? [row] : []),
          take: async () => (!row ? [] : overrides.duplicate === table ? [row, row] : [row]),
        };
      },
    ),
  }));

  const mockInsert = vi.fn().mockResolvedValue("card-doc-1" as Id<"srs_cards">);
  const mockReplace = vi.fn().mockResolvedValue(undefined);
  const mockRunMutation = vi.fn().mockResolvedValue(undefined);
  const mockRunQuery = vi.fn().mockResolvedValue(null);

  return {
    db: {
      get: async (id: string) =>
        id === "standard-1"
          ? overrides.standardCode
            ? { code: overrides.standardCode }
            : null
          : (overrides.activity ?? { componentKey: practiceVariant?.componentKey }),
      query: mockQuery,
      insert: mockInsert,
      replace: mockReplace,
    },
    runMutation: mockRunMutation,
    runQuery: mockRunQuery,
    mockQuery,
    mockRunMutation,
    mockRunQuery,
  };
}

function makeSubmissionEnvelope(overrides: Record<string, unknown> = {}) {
  return {
    contractVersion: "practice.v1",
    activityId: "act-1",
    mode: "independent_practice",
    status: "submitted",
    attemptNumber: 1,
    submittedAt: mockNow,
    answers: { part1: "answer" },
    parts: [
      {
        partId: "part1",
        rawAnswer: "answer",
        normalizedAnswer: "answer",
        isCorrect: true,
      },
    ],
    ...overrides,
  };
}

describe("graded legacy IM3 activities", () => {
  const activityId = "act-1" as Id<"activities">;
  const shared = IM3_PROBLEM_FAMILIES.find(
    (f) => f.variantKey === "graphing-explorer:quadratic-vertex-form",
  )!;
  const unique = IM3_PROBLEM_FAMILIES.find(
    (f) =>
      IM3_PROBLEM_FAMILIES.filter(
        (g) => g.componentKey === f.componentKey && g.objectiveIds[0] === f.objectiveIds[0],
      ).length === 1,
  )!;
  function fixture(family = unique) {
    const { variantKey, componentKey, objectiveIds } = family;
    return {
      activity: { _id: activityId, componentKey, standardId: "standard-1", srsEligible: true },
      standardCode: objectiveIds[0],
      practiceItem: {
        _id: "pi-1" as Id<"practice_items">,
        activityId,
        variantKey,
        legacyProblemFamilyId: variantKey,
        practiceItemId: variantKey + ":" + activityId,
        variantLabel: "Set A",
      },
      practiceVariant: { ...family, _id: "pf-1" as Id<"practice_variants"> },
    };
  }
  const valid = fixture();
  const sharedItem = fixture(shared);
  it.each([
    [
      "missing standard",
      { ...valid, activity: { componentKey: unique.componentKey, _id: activityId } },
    ],
    ["removed standard", { ...valid, standardCode: undefined }],
    [
      "conflicting variant family",
      { ...valid, practiceVariant: { ...valid.practiceVariant, legacyProblemFamilyId: "another" } },
    ],
    ["other objective", { ...valid, standardCode: "unrelated" }],
    ["disabled activity", { ...valid, activity: { ...valid.activity, srsEligible: false } }],
    ["changed activity", { ...valid, activity: { ...valid.activity, componentKey: "different" } }],
    [
      "another parent key",
      { ...valid, practiceItem: { ...valid.practiceItem, legacyProblemFamilyId: "elsewhere" } },
    ],
    [
      "conflicting activity key",
      { ...valid, practiceItem: { ...valid.practiceItem, variantKey: "elsewhere" } },
    ],
    [
      "changed primary objective",
      {
        ...valid,
        practiceVariant: { ...valid.practiceVariant, objectiveIds: ["unrelated"] as string[] },
      },
    ],
    [
      "changed component",
      { ...valid, practiceVariant: { ...valid.practiceVariant, componentKey: "other" } },
    ],
    ["duplicate activity links", { ...valid, duplicate: "practice_items" as const }],
    ["duplicate variants", { ...valid, duplicate: "practice_variants" as const }],
    ["ambiguous generated link", sharedItem],
  ] as const)("does not schedule a review for %s", async (_, input) => {
    const ctx = makeMockCtx(input);
    const result = await processSubmissionSrsHandler(ctx as unknown as MutationCtx, {
      studentId: "student-1",
      activityId,
      submission: makeSubmissionEnvelope(),
    });
    expect(result).toEqual({ ok: false, skipped: true, reason: "no_blueprint" });
    expect(ctx.db.insert).not.toHaveBeenCalled();
  });
  it.each([
    valid,
    {
      ...sharedItem,
      practiceItem: { ...sharedItem.practiceItem, practiceItemId: "assigned-vertex" },
    },
  ])("keeps a verified item on its primary standard", async (input) => {
    const ctx = makeMockCtx(input);
    expect(
      await lookupVariantForScheduling(ctx as unknown as MutationCtx, activityId),
    ).toMatchObject({
      variantKey: input.practiceVariant.variantKey,
      objectiveId: input.standardCode,
    });
  });
});

describe("processSubmissionSrsHandler", () => {
  it("resolves the generated profit-model practice item to its exact graph node", async () => {
    const nodeId = "math.im3.skill.1.1.build-and-simplify-a-quadratic-profit-model-from-context";
    const activityId = "activities:profit-model-independent" as Id<"activities">;
    const documents = buildIm3ProfitModelIndependentSeedDocuments(activityId, 123);
    const ctx = makeMockCtx({
      practiceItem: {
        _id: "practice_items:profit-model-independent" as Id<"practice_items">,
        ...documents.item,
      },
      practiceVariant: {
        _id: "practice_variants:profit-model-independent" as Id<"practice_variants">,
        ...documents.variant,
      },
    });

    await expect(
      lookupVariantForScheduling(ctx as unknown as MutationCtx, activityId),
    ).resolves.toEqual({
      variantKey: `${nodeId}.independent_practice`,
      objectiveId: nodeId,
      schedulerContext: {
        objectivePriority: "essential",
        config: { requestRetentionByPriority: {} },
      },
    });
  });

  it("persists profit-model SRS evidence for the exact graph node", async () => {
    const nodeId = "math.im3.skill.1.1.build-and-simplify-a-quadratic-profit-model-from-context";
    const stableActivityId = `${nodeId}.independent_practice`;
    const activityId = "activities:profit-model-independent" as Id<"activities">;
    const documents = buildIm3ProfitModelIndependentSeedDocuments(activityId, 123);
    const storedActivity = documents.activity;
    const ctx = makeMockCtx({
      practiceItem: {
        _id: "practice_items:profit-model-independent" as Id<"practice_items">,
        ...documents.item,
      },
      practiceVariant: {
        _id: "practice_variants:profit-model-independent" as Id<"practice_variants">,
        ...documents.variant,
      },
    });
    const answers = Object.fromEntries(
      storedActivity.props.blanks.map((blank) => [blank.id, blank.correctAnswer]),
    );
    const submission = buildPracticeSubmissionEnvelope({
      activityId,
      mode: "independent_practice",
      status: "graded",
      submittedAt: mockNow,
      answers,
      parts: storedActivity.props.blanks.map((blank) => ({
        partId: blank.id,
        rawAnswer: blank.correctAnswer,
        isCorrect: true,
        score: 1,
        maxScore: 1,
      })),
    });

    const result = await processSubmissionSrsHandler(ctx as unknown as MutationCtx, {
      studentId: "student-profit-model",
      activityId,
      submission,
    });

    expect(result.ok).toBe(true);
    expect(result).toMatchObject({ cardId: "card-doc-1" });
    const cardInserts = ctx.db.insert.mock.calls.filter(([table]) => table === "srs_cards");
    expect(cardInserts).toHaveLength(1);
    expect(cardInserts[0]?.[1]).toMatchObject({
      objectiveId: nodeId,
      variantKey: stableActivityId,
    });
    const reviewInserts = ctx.db.insert.mock.calls.filter(([table]) => table === "srs_review_log");
    expect(reviewInserts).toHaveLength(1);
    expect(reviewInserts[0]?.[1]).toMatchObject({
      cardId: "card-doc-1",
      studentId: "student-profit-model",
    });
  });

  it("returns skipped when no practice item exists for activity", async () => {
    const ctx = makeMockCtx({ practiceItem: null });

    const result = await processSubmissionSrsHandler(ctx as unknown as MutationCtx, {
      studentId: "student-1",
      activityId: "act-1",
      submission: makeSubmissionEnvelope(),
    });

    expect(result).toEqual({ ok: false, skipped: true, reason: "no_blueprint" });
  });

  it("returns skipped when practice item exists but practice variant is missing", async () => {
    const ctx = makeMockCtx({
      practiceItem: {
        _id: "pi-1" as Id<"practice_items">,
        activityId: "act-1" as Id<"activities">,
        variantKey: "pf-1",
        practiceItemId: "pi-1",
        variantLabel: "A",
      },
      practiceVariant: null,
    });

    const result = await processSubmissionSrsHandler(ctx as unknown as MutationCtx, {
      studentId: "student-1",
      activityId: "act-1",
      submission: makeSubmissionEnvelope(),
    });

    expect(result).toEqual({ ok: false, skipped: true, reason: "no_blueprint" });
  });

  it("uses the canonical legacy key for a composite practice item variant key", async () => {
    const canonicalVariantKey = "quadratic.graph.v1";
    const activityId = "act-1";
    const ctx = makeMockCtx({
      practiceItem: {
        _id: "pi-1" as Id<"practice_items">,
        activityId: activityId as Id<"activities">,
        variantKey: `${canonicalVariantKey}:${activityId}`,
        legacyProblemFamilyId: canonicalVariantKey,
        practiceItemId: "pi-1",
        variantLabel: "A",
      },
      practiceVariant: {
        _id: "pf-doc-1" as Id<"practice_variants">,
        variantKey: canonicalVariantKey,
        componentKey: "step-by-step-solver",
        displayName: "Test Family",
        description: "Test description",
        objectiveIds: ["obj-1"],
        difficulty: "standard",
      },
    });

    await expect(
      lookupVariantForScheduling(ctx as unknown as MutationCtx, activityId),
    ).resolves.toEqual({
      variantKey: canonicalVariantKey,
      objectiveId: "obj-1",
      schedulerContext: {
        objectivePriority: "essential",
        config: { requestRetentionByPriority: {} },
      },
    });
  });

  it("processes submission and returns success when blueprint exists", async () => {
    const ctx = makeMockCtx({
      practiceItem: {
        _id: "pi-1" as Id<"practice_items">,
        activityId: "act-1" as Id<"activities">,
        variantKey: "pf-1",
        practiceItemId: "pi-1",
        variantLabel: "A",
      },
      practiceVariant: {
        _id: "pf-doc-1" as Id<"practice_variants">,
        variantKey: "pf-1",
        componentKey: "step-by-step-solver",
        displayName: "Test Family",
        description: "Test description",
        objectiveIds: ["obj-1"],
        difficulty: "standard",
      },
    });

    ctx.mockRunQuery.mockResolvedValue(null);

    const result = await processSubmissionSrsHandler(ctx as unknown as MutationCtx, {
      studentId: "student-1",
      activityId: "act-1",
      submission: makeSubmissionEnvelope(),
    });

    expect(result.ok).toBe(true);
    if (!result.ok || result.skipped) return;
    expect(result.cardId).toBe("card-doc-1");
    expect(result.reviewId).toMatch(/^rev_/);

    expect(ctx.mockRunMutation).not.toHaveBeenCalled();
  });

  it("fails the job when the review cannot be saved", async () => {
    const ctx = makeMockCtx({
      practiceItem: {
        _id: "pi-1" as Id<"practice_items">,
        activityId: "act-1" as Id<"activities">,
        variantKey: "pf-1",
        practiceItemId: "pi-1",
        variantLabel: "A",
      },
      practiceVariant: {
        _id: "pf-doc-1" as Id<"practice_variants">,
        variantKey: "pf-1",
        componentKey: "step-by-step-solver",
        displayName: "Test Family",
        description: "Test description",
        objectiveIds: ["obj-1"],
        difficulty: "standard",
      },
    });

    ctx.mockRunQuery.mockRejectedValue(new Error("store failure"));

    const job = {
      studentId: "student-1",
      activityId: "act-1",
      submission: makeSubmissionEnvelope(),
    };
    await expect(processSubmissionSrsHandler(ctx as unknown as MutationCtx, job)).rejects.toThrow(
      "Review update failed for submission act-1-1: store failure",
    );
    expect(ctx.db.insert).not.toHaveBeenCalled();

    ctx.mockRunQuery.mockResolvedValue(null);
    expect(await processSubmissionSrsHandler(ctx as unknown as MutationCtx, job)).toMatchObject({
      ok: true,
    });
    expect(ctx.db.insert.mock.calls.map(([table]) => table)).toEqual([
      "srs_cards",
      "srs_review_log",
    ]);
  });

  it("uses atomic saveCardAndReview to avoid separate runMutation calls", async () => {
    const ctx = makeMockCtx({
      practiceItem: {
        _id: "pi-1" as Id<"practice_items">,
        activityId: "act-1" as Id<"activities">,
        variantKey: "pf-1",
        practiceItemId: "pi-1",
        variantLabel: "A",
      },
      practiceVariant: {
        _id: "pf-doc-1" as Id<"practice_variants">,
        variantKey: "pf-1",
        componentKey: "step-by-step-solver",
        displayName: "Test Family",
        description: "Test description",
        objectiveIds: ["obj-1"],
        difficulty: "standard",
      },
    });

    ctx.mockRunQuery.mockResolvedValue(null);

    const result = await processSubmissionSrsHandler(ctx as unknown as MutationCtx, {
      studentId: "student-1",
      activityId: "act-1",
      submission: makeSubmissionEnvelope(),
    });

    expect(result.ok).toBe(true);
    // Direct DB inserts via processReviewHandler should have been called
    expect(ctx.db.insert).toHaveBeenCalled();
    expect(ctx.mockRunMutation).not.toHaveBeenCalled();
  });

  it("looks up timing baseline when available", async () => {
    const ctx = makeMockCtx({
      practiceItem: {
        _id: "pi-1" as Id<"practice_items">,
        activityId: "act-1" as Id<"activities">,
        variantKey: "pf-1",
        practiceItemId: "pi-1",
        variantLabel: "A",
      },
      practiceVariant: {
        _id: "pf-doc-1" as Id<"practice_variants">,
        variantKey: "pf-1",
        componentKey: "step-by-step-solver",
        displayName: "Test Family",
        description: "Test description",
        objectiveIds: ["obj-1"],
        difficulty: "standard",
      },
      baseline: {
        _id: "bl-1" as Id<"timing_baselines">,
        variantKey: "pf-1",
        sampleCount: 20,
        medianActiveMs: 5000,
        p25ActiveMs: 3000,
        p75ActiveMs: 7000,
        p90ActiveMs: 9000,
        lastComputedAt: mockNow,
        minSamplesMet: true,
      },
    });

    ctx.mockRunQuery.mockResolvedValue(null);

    const result = await processSubmissionSrsHandler(ctx as unknown as MutationCtx, {
      studentId: "student-1",
      activityId: "act-1",
      submission: makeSubmissionEnvelope({
        timing: {
          startedAt: mockNow,
          submittedAt: mockNow,
          wallClockMs: 5000,
          activeMs: 5000,
          idleMs: 0,
          pauseCount: 0,
          focusLossCount: 0,
          visibilityHiddenCount: 0,
          confidence: "high",
        },
      }),
    });

    expect(result.ok).toBe(true);
    if (!result.ok || result.skipped) return;
    expect(result.cardId).toBe("card-doc-1");
  });
});
