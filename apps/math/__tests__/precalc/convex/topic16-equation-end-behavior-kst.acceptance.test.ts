import { describe, expect, it } from "vitest";

import type { Id } from "@/convex/_generated/dataModel";
import type { QueryCtx } from "@/convex/_generated/server";
import {
  PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_GUIDED_ACTIVITY_ID,
  PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_INDEPENDENT_ACTIVITY_ID,
  PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_NODE_ID,
  PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_WORKED_ACTIVITY_ID,
} from "@/lib/precalc/learning-evidence/precalc-pilot";
import { vi } from "vitest";

const LEARNER_ID = "profiles:topic16-equation-end-behavior-kst-learner" as Id<"profiles">;
const FOREIGN_LEARNER_ID = "profiles:topic16-equation-end-behavior-kst-foreign" as Id<"profiles">;
const NOW = Date.parse("2026-08-21T12:00:00.000Z");
const TITLE = "Determine polynomial end behavior from equations";
const DAY = 24 * 60 * 60 * 1000;

type Row = Record<string, unknown> & { _id: string };
type KnowledgeStateHandler = (
  ctx: QueryCtx,
  args: { learnerId: Id<"profiles">; now: number },
) => Promise<unknown>;

async function getKnowledgeStateExports() {
  const importedModule = await vi.importActual<Record<string, unknown>>(
    "@/convex/precalc/learningEvidence",
  );
  return {
    query: importedModule.getPrecalculusTopic16PolynomialEquationEndBehaviorKnowledgeState,
    handler:
      importedModule.getPrecalculusTopic16PolynomialEquationEndBehaviorKnowledgeStateHandler as
        | KnowledgeStateHandler
        | undefined,
  };
}

function requireHandler(handler: KnowledgeStateHandler | undefined): KnowledgeStateHandler {
  if (!handler) throw new Error("Missing Topic 1.6 knowledge-state handler export.");
  return handler;
}

function createQueryHarness(cards: readonly Row[] = []) {
  const queryEvents: string[] = [];
  const queryConditions: Array<Record<string, unknown>> = [];
  const writes: string[] = [];
  let collectCalls = 0;

  const query = (tableName: string) => ({
    withIndex: (
      indexName: string,
      configure: (query: { eq(field: string, value: unknown): unknown }) => unknown,
    ) => {
      queryEvents.push(`${tableName}:${indexName}`);
      if (tableName !== "srs_cards" || indexName !== "by_student_and_objective") {
        throw new Error("The Topic 1.6 KST query must use the exact student/objective SRS index.");
      }

      const conditions = new Map<string, unknown>();
      const index = {
        eq(field: string, value: unknown) {
          conditions.set(field, value);
          return index;
        },
      };
      configure(index);
      queryConditions.push(Object.fromEntries(conditions));

      return {
        collect: async () => {
          collectCalls += 1;
          return cards.filter((card) =>
            [...conditions].every(([field, value]) => card[field] === value),
          );
        },
      };
    },
  });

  const failWrite = (operation: string) => async () => {
    writes.push(operation);
    throw new Error(`The read-only KST query must not ${operation}.`);
  };

  return {
    ctx: {
      db: {
        query,
        insert: failWrite("insert"),
        patch: failWrite("patch"),
        delete: failWrite("delete"),
      },
    } as unknown as QueryCtx,
    queryEvents,
    queryConditions,
    writes,
    get collectCalls() {
      return collectCalls;
    },
  };
}

function makeCard(problemFamilyId: string, overrides: Partial<Row> = {}): Row {
  return {
    _id: `srs_cards:topic16-equation-end-behavior-${problemFamilyId.split(".").at(-1) ?? "variant"}`,
    studentId: LEARNER_ID,
    objectiveId: PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_NODE_ID,
    problemFamilyId,
    stability: 1,
    difficulty: 5,
    state: "review",
    dueDate: "2026-08-22T12:00:00.000Z",
    elapsedDays: 0,
    scheduledDays: 1,
    reps: 1,
    lapses: 0,
    lastReview: "2026-08-21T11:00:00.000Z",
    createdAt: NOW - 60_000,
    updatedAt: NOW - 60_000,
    ...overrides,
  };
}

function expectReadOnlyQuery(harness: ReturnType<typeof createQueryHarness>, expectedCalls = 1) {
  expect(harness.queryEvents).toEqual(
    Array.from({ length: expectedCalls }, () => "srs_cards:by_student_and_objective"),
  );
  expect(harness.queryConditions).toEqual(
    Array.from({ length: expectedCalls }, () => ({
      studentId: LEARNER_ID,
      objectiveId: PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_NODE_ID,
    })),
  );
  expect(harness.collectCalls).toBe(expectedCalls);
  expect(harness.writes).toEqual([]);
}

function expectState(status: "not_started" | "in_progress" | "mastered" | "decaying") {
  return {
    nodeId: PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_NODE_ID,
    title: TITLE,
    status,
    readiness: "ready" as const,
  };
}

describe("getPrecalculusTopic16PolynomialEquationEndBehaviorKnowledgeState", () => {
  it("exports the internal query and returns the exact bounded no-card state", async () => {
    const { query, handler } = await getKnowledgeStateExports();
    expect(query).toBeDefined();
    expect(handler).toBeDefined();
    const run = requireHandler(handler);
    const harness = createQueryHarness();

    await expect(run(harness.ctx, { learnerId: LEARNER_ID, now: NOW })).resolves.toStrictEqual(
      expectState("not_started"),
    );

    expectReadOnlyQuery(harness);
  });

  it.each([
    ["no card", []],
    [
      "Worked-only card",
      [makeCard(PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_WORKED_ACTIVITY_ID)],
    ],
    [
      "unknown family",
      [makeCard(`${PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_NODE_ID}.unknown`)],
    ],
    [
      "other objective",
      [
        makeCard(PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_INDEPENDENT_ACTIVITY_ID, {
          objectiveId: "math.precalc.skill.1.4.identify-relative-and-absolute-extrema-from-graphs",
        }),
      ],
    ],
    [
      "foreign learner",
      [
        makeCard(PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_INDEPENDENT_ACTIVITY_ID, {
          studentId: FOREIGN_LEARNER_ID,
        }),
      ],
    ],
  ] as const)("ignores %s and returns not started", async (_label, cards) => {
    const { handler } = await getKnowledgeStateExports();
    const run = requireHandler(handler);
    const harness = createQueryHarness(cards);

    await expect(run(harness.ctx, { learnerId: LEARNER_ID, now: NOW })).resolves.toStrictEqual(
      expectState("not_started"),
    );

    expectReadOnlyQuery(harness);
  });

  it.each([
    ["Guided", PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_GUIDED_ACTIVITY_ID],
    ["Independent", PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_INDEPENDENT_ACTIVITY_ID],
  ] as const)("checks progress from a single %s family", async (label, problemFamilyId) => {
    const { handler } = await getKnowledgeStateExports();
    const run = requireHandler(handler);
    const harness = createQueryHarness([makeCard(problemFamilyId)]);

    await expect(run(harness.ctx, { learnerId: LEARNER_ID, now: NOW })).resolves.toStrictEqual(
      expectState(label === "Guided" ? "not_started" : "in_progress"),
    );

    expectReadOnlyQuery(harness);
  });

  it("keeps one Independent family in progress across replays with Guided, Worked and unknown cards", async () => {
    const { handler } = await getKnowledgeStateExports();
    const run = requireHandler(handler);
    const harness = createQueryHarness([
      makeCard(PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_GUIDED_ACTIVITY_ID),
      makeCard(PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_INDEPENDENT_ACTIVITY_ID, {
        _id: "srs_cards:topic16-equation-end-behavior-independent",
      }),
      makeCard(PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_WORKED_ACTIVITY_ID, {
        _id: "srs_cards:topic16-equation-end-behavior-worked",
      }),
      makeCard(`${PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_NODE_ID}.unknown`, {
        _id: "srs_cards:topic16-equation-end-behavior-unknown",
      }),
    ]);

    const first = await run(harness.ctx, { learnerId: LEARNER_ID, now: NOW });
    const replay = await run(harness.ctx, { learnerId: LEARNER_ID, now: NOW });

    expect(first).toStrictEqual(expectState("in_progress"));
    expect(replay).toStrictEqual(first);
    expectReadOnlyQuery(harness, 2);
  });

  it("keeps aged work in progress with numeric and ISO review times", async () => {
    const { handler } = await getKnowledgeStateExports();
    const run = requireHandler(handler);
    const oldReview = NOW - 365 * DAY;
    const harness = createQueryHarness([
      makeCard(PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_GUIDED_ACTIVITY_ID, {
        stability: 1,
        elapsedDays: 0,
        lastReview: oldReview,
      }),
      makeCard(PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_INDEPENDENT_ACTIVITY_ID, {
        _id: "srs_cards:topic16-equation-end-behavior-aged-independent",
        stability: 1,
        elapsedDays: 0,
        lastReview: new Date(oldReview).toISOString(),
      }),
    ]);

    await expect(run(harness.ctx, { learnerId: LEARNER_ID, now: NOW })).resolves.toStrictEqual(
      expectState("in_progress"),
    );

    expectReadOnlyQuery(harness);
  });

  it("keeps one Independent family in progress when lastReview is invalid", async () => {
    const { handler } = await getKnowledgeStateExports();
    const run = requireHandler(handler);
    const harness = createQueryHarness([
      makeCard(PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_GUIDED_ACTIVITY_ID, {
        elapsedDays: 0,
        lastReview: "not-a-valid-review-time",
      }),
      makeCard(PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_INDEPENDENT_ACTIVITY_ID, {
        _id: "srs_cards:topic16-equation-end-behavior-invalid-independent",
        elapsedDays: 0,
        lastReview: "not-a-valid-review-time",
      }),
    ]);

    await expect(run(harness.ctx, { learnerId: LEARNER_ID, now: NOW })).resolves.toStrictEqual(
      expectState("in_progress"),
    );

    expectReadOnlyQuery(harness);
  });
});
