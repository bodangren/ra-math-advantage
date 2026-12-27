// Phase 3 — Full bridge → knowledge-state → fringe path tests (kst-srs.v2).
//
// Synthetic fixture coverage: tests buildKstState end-to-end through
// the bridge, getKnowledgeState, and getOuterFringe. Also covers
// the round-trip drift guard for ObjectiveProficiencyResult shape.

import { describe, it, expect } from "vitest";
import { getKnowledgeState, type KnowledgeStateEvidence } from "../knowledge-state-engine";
import { knowledgeStateEntrySchema } from "../mastery-state";
import { makeComponent } from "./transfer-fixtures";
import { aggregateComponentMastery, computeTransferCredit } from "../transfer-credit";
import { flagTransferEligible } from "../transfer-eligibility";
import type { KnowledgeSpace } from "../types";
import type { SrsCardState, ObjectiveProficiencyResult } from "../index";

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const NOW = 1_700_000_000_000;

function makeSkillNode(id: string): KnowledgeSpace["nodes"][number] {
  return {
    id,
    kind: "skill",
    title: `Skill ${id}`,
    domain: "test.pipeline",
    sourceRefs: ["test"],
    reviewStatus: "draft",
    metadata: {},
  };
}

function makePrereqEdge(
  sourceId: string,
  targetId: string,
  weight = 1,
): KnowledgeSpace["edges"][number] {
  return {
    id: `edge.${sourceId}.to.${targetId}`,
    type: "prerequisite_for",
    sourceId,
    targetId,
    weight,
    confidence: "high",
    sourceRefs: ["test"],
    reviewStatus: "draft",
  };
}

function makeDAG(): KnowledgeSpace {
  // A → B → C   (A is prereq for B, B is prereq for C)
  return {
    nodes: [makeSkillNode("A"), makeSkillNode("B"), makeSkillNode("C")],
    edges: [makePrereqEdge("A", "B"), makePrereqEdge("B", "C")],
  };
}

// ---------------------------------------------------------------------------
// Dynamic import
// ---------------------------------------------------------------------------

async function getPipelineModule() {
  const mod = await import("../srs-bridge");
  return mod;
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("buildKstState — full pipeline", () => {
  it("A→B→C DAG: mastered A makes B ready, C blocked", async () => {
    const { buildKstState } = await getPipelineModule();
    const graph = makeDAG();
    const cards: SrsCardState[] = [
      {
        cardId: "card.a",
        objectiveId: "A",
        stability: 30,
        lastReviewedAt: NOW,
        state: "review",
      },
    ];
    const proficiencies: ObjectiveProficiencyResult[] = [
      {
        objectiveId: "A",
        retentionStrength: 1.0,
        practiceCoverage: 0.9,
        isProficient: true,
      },
    ];

    const result = buildKstState(cards, proficiencies, graph, NOW);

    // A should be mastered
    expect(result.state.get("A")!.state).toBe("mastered");

    // B should be ready (in fringe) because A is mastered
    const bFringe = result.fringe.find((f) => f.nodeId === "B");
    expect(bFringe).toBeDefined();
    expect(bFringe!.readinessState).toBe("ready");

    // C should NOT be in fringe (B is not mastered)
    const cFringe = result.fringe.find((f) => f.nodeId === "C");
    expect(cFringe).toBeUndefined();
  });

  it("A→B→C DAG: both A and B mastered makes C ready", async () => {
    const { buildKstState } = await getPipelineModule();
    const graph = makeDAG();
    const cards: SrsCardState[] = [
      {
        cardId: "card.a",
        objectiveId: "A",
        stability: 30,
        lastReviewedAt: NOW,
        state: "review",
      },
      {
        cardId: "card.b",
        objectiveId: "B",
        stability: 30,
        lastReviewedAt: NOW,
        state: "review",
      },
    ];
    const proficiencies: ObjectiveProficiencyResult[] = [
      { objectiveId: "A", retentionStrength: 1.0, practiceCoverage: 0.9, isProficient: true },
      { objectiveId: "B", retentionStrength: 1.0, practiceCoverage: 0.9, isProficient: true },
    ];

    const result = buildKstState(cards, proficiencies, graph, NOW);

    expect(result.state.get("A")!.state).toBe("mastered");
    expect(result.state.get("B")!.state).toBe("mastered");

    // C should be in fringe now (B is mastered)
    const cFringe = result.fringe.find((f) => f.nodeId === "C");
    expect(cFringe).toBeDefined();
    expect(cFringe!.readinessState).toBe("ready");
  });

  it("empty cards and proficiencies → all nodes untouched, only root in fringe", async () => {
    const { buildKstState } = await getPipelineModule();
    const graph = makeDAG();

    const result = buildKstState([], [], graph, NOW);

    expect(result.state.get("A")!.state).toBe("untouched");
    expect(result.state.get("B")!.state).toBe("untouched");
    expect(result.state.get("C")!.state).toBe("untouched");
    // A has no prerequisites → in fringe even when untouched.
    // B and C have prerequisites (not mastered) → blocked.
    const aFringe = result.fringe.find((f) => f.nodeId === "A");
    expect(aFringe).toBeDefined();
    expect(aFringe!.readinessState).toBe("ready");
    expect(result.fringe.find((f) => f.nodeId === "B")).toBeUndefined();
    expect(result.fringe.find((f) => f.nodeId === "C")).toBeUndefined();
  });

  it("custom thresholds passed through to engine", async () => {
    const { buildKstState } = await getPipelineModule();
    const graph = makeDAG();
    // Use proficiency-only (no card) so retention comes from retentionStrength.
    const proficiencies: ObjectiveProficiencyResult[] = [
      { objectiveId: "A", retentionStrength: 0.92, practiceCoverage: 0.9, isProficient: true },
    ];

    // With default thresholds (masteryEnter=0.9), retention 0.92 ≥ 0.9 → mastered
    const defaultResult = buildKstState([], proficiencies, graph, NOW);
    expect(defaultResult.state.get("A")!.state).toBe("mastered");

    // With strict thresholds (masteryEnter=0.95), retention 0.92 < 0.95 → not mastered
    const strictResult = buildKstState([], proficiencies, graph, NOW, { masteryEnter: 0.95 });
    expect(strictResult.state.get("A")!.state).toBe("inProgress");
  });
});

describe("buildKstState — round-trip drift guard", () => {
  it("locally-declared ObjectiveProficiencyResult matches runtime shape", async () => {
    // The ObjectiveProficiencyResult type in srs-bridge.ts is a structural
    // re-declaration (test-strategy §1.4 risk #3). This test constructs
    // a runtime value matching the SRS-engine shape and asserts it passes
    // through the bridge without error.
    const { buildKstState } = await getPipelineModule();
    const graph: KnowledgeSpace = {
      nodes: [makeSkillNode("obj.test")],
      edges: [],
    };

    // Shape matching real srs-engine ObjectiveProficiencyResult
    const proficiency: ObjectiveProficiencyResult = {
      objectiveId: "obj.test",
      retentionStrength: 0.88,
      practiceCoverage: 0.75,
      isProficient: true,
    };

    // Should not throw and should produce a state entry
    const result = buildKstState([], [proficiency], graph, NOW);
    const entry = result.state.get("obj.test");
    expect(entry).toBeDefined();
    expect(entry!.isProficient).toBe(true);
    expect(entry!.retention).toBe(0.88);
  });

  it("round-trips all required ObjectiveProficiencyResult fields", async () => {
    // Verify that objectiveId, retentionStrength, practiceCoverage, and
    // isProficient are all consumed by the bridge. Missing any of these
    // would cause a runtime error or incorrect state.
    const { buildKstState } = await getPipelineModule();
    const graph: KnowledgeSpace = {
      nodes: [makeSkillNode("full.test")],
      edges: [],
    };

    const proficiency: ObjectiveProficiencyResult = {
      objectiveId: "full.test",
      retentionStrength: 0.65,
      practiceCoverage: 0.3,
      isProficient: false,
    };

    const result = buildKstState([], [proficiency], graph, NOW);
    const entry = result.state.get("full.test");
    expect(entry!.isProficient).toBe(false);
    expect(entry!.retention).toBe(0.65);
  });
});

describe("SRS objective observations and transfer", () => {
  const source = "math.im2.skill.linear";
  const target = "math.im3.skill.linear";
  const graph = { nodes: [makeSkillNode(source), makeSkillNode(target)], edges: [] };
  const component = makeComponent("linear", [source, target]);
  const sourceScore = {
    objectiveId: source,
    retentionStrength: 0.95,
    practiceCoverage: 1,
    isProficient: true,
  };
  const targetScore = {
    objectiveId: target,
    retentionStrength: 0,
    practiceCoverage: 1,
    isProficient: false,
  };

  it.each([source, target])(
    "keeps a conflicting result on %s from granting transfer",
    async (objectiveId) => {
      const { buildKstState } = await getPipelineModule();
      const cards = [
        { cardId: "source", objectiveId: source, lastReviewedAt: NOW - 10 },
        {
          cardId: "target",
          objectiveId: target,
          lastReviewedAt: objectiveId === target ? NOW : NOW - 20,
        },
      ];
      const pass = { ...sourceScore, objectiveId };
      const miss = { ...targetScore, objectiveId, retentionStrength: 0.9 };
      const other = objectiveId === source ? targetScore : sourceScore;
      for (const results of [
        [miss, pass],
        [pass, miss],
        [miss, pass, pass],
      ]) {
        const { state } = buildKstState(cards, [other, ...results], graph, NOW);
        expect.soft(state.get(objectiveId)).toMatchObject({ isProficient: false, mastery: 0 });
        expect.soft(computeTransferCredit(target, [component], state).applied).toBe(false);
        expect.soft(flagTransferEligible([target], [component], state)[0].eligible).toBe(false);
      }
    },
  );

  it("keeps the lower retention on a tie and accepts identical results", async () => {
    const { buildKstState } = await getPipelineModule();
    const weaker = { ...sourceScore, retentionStrength: 0.6 };
    for (const results of [
      [weaker, sourceScore],
      [sourceScore, weaker],
    ]) {
      const { state } = buildKstState([], results, graph, NOW);
      expect
        .soft(computeTransferCredit(target, [component], state).seededMastery)
        .toBeCloseTo(0.48);
      expect.soft(flagTransferEligible([target], [component], state)[0].eligible).toBe(false);
    }
    const { state } = buildKstState([], [sourceScore, sourceScore], graph, NOW);
    expect(computeTransferCredit(target, [component], state).seededMastery).toBeCloseTo(0.76);
    expect(flagTransferEligible([target], [component], state)[0].eligible).toBe(true);
  });

  it("does not transfer an invalid retention estimate in either order", async () => {
    const { buildKstState } = await getPipelineModule();
    const invalid = { ...sourceScore, retentionStrength: Number.NaN };
    for (const results of [
      [invalid, sourceScore],
      [sourceScore, invalid],
    ]) {
      const { state } = buildKstState([], results, graph, NOW);
      expect(computeTransferCredit(target, [component], state).applied).toBe(false);
      expect(flagTransferEligible([target], [component], state)[0].eligible).toBe(false);
    }
  });

  it("keeps an IM3 miss open when an IM2 review supplies no new score", async () => {
    const { buildKstState } = await getPipelineModule();
    const cards = [
      { cardId: "old", objectiveId: source, lastReviewedAt: NOW - 30 },
      { cardId: "test", objectiveId: target, lastReviewedAt: NOW - 20 },
      { cardId: "read", objectiveId: source, lastReviewedAt: NOW },
    ];
    const pass = { ...sourceScore, observedAt: NOW - 30 };
    const miss = { ...targetScore, observedAt: NOW - 20 };
    for (const records of [
      [pass, miss],
      [sourceScore, miss],
      [pass, targetScore],
      [sourceScore, targetScore],
    ]) {
      for (const history of [cards, [...cards].reverse(), []]) {
        const { state } = buildKstState(history, records, graph, NOW);
        const [flag] = flagTransferEligible([target], [component], state);
        expect.soft(computeTransferCredit(target, [component], state).applied).toBe(false);
        expect.soft(flag.eligible).toBe(false);
        expect.soft(flag).not.toHaveProperty("componentMastery");
      }
    }
    for (const observedAt of [NOW - 20, NOW - 10]) {
      const latest = { ...pass, observedAt };
      for (const records of [
        [pass, miss, latest],
        [latest, miss, pass],
      ]) {
        const { state } = buildKstState(cards, records, graph, NOW);
        expect.soft(state.get(source)?.evidence).toEqual([{ sourceId: source, observedAt }]);
        expect
          .soft(computeTransferCredit(target, [component], state).applied)
          .toBe(observedAt > miss.observedAt);
        expect
          .soft(flagTransferEligible([target], [component], state)[0].eligible)
          .toBe(observedAt > miss.observedAt);
      }
    }
  });

  it("requires a new result before a successful practice card can replace an earlier miss", async () => {
    const { buildKstState } = await getPipelineModule();
    const older = { ...sourceScore, observedAt: NOW - 20 };
    const newer = { ...targetScore, objectiveId: source, observedAt: NOW - 10 };
    const pass = { ...sourceScore, observedAt: NOW };
    for (const records of [
      [older, newer],
      [newer, older],
    ]) {
      expect(buildKstState([], records, graph, NOW).state.get(source)?.isProficient).toBe(false);
      const { state } = buildKstState([], [pass, ...records], graph, NOW);
      expect(state.get(source)?.isProficient).toBe(true);
      expect(computeTransferCredit(target, [component], state).seededMastery).toBeCloseTo(0.76);
    }
  });

  it("uses only the scored observation time even when a card is more recent", async () => {
    const { DefaultSrsToKstBridge } = await getPipelineModule();
    const bridge = new DefaultSrsToKstBridge();
    const cards = [
      { cardId: "invalid", objectiveId: source, lastReviewedAt: Number.NaN },
      { cardId: "recent", objectiveId: source, lastReviewedAt: NOW - 20 },
      { cardId: "old", objectiveId: source, lastReviewedAt: NOW - 40 },
      { cardId: "future", objectiveId: source, lastReviewedAt: NOW + 1 },
      { cardId: "new", objectiveId: source, lastReviewedAt: NOW, state: "new" as const },
      { cardId: "other", objectiveId: target, lastReviewedAt: NOW },
    ];
    const { evidence } = bridge.buildLearnerState(
      { cards, proficiencyResults: [{ ...sourceScore, observedAt: NOW - 40 }, targetScore] },
      NOW,
    );
    expect(evidence).toEqual([
      { sourceId: source, observedAt: NOW - 40, retention: 0.95, isProficient: true },
      { sourceId: target, retention: 0, isProficient: false },
    ]);
  });

  it.each([undefined, Number.NaN, Number.POSITIVE_INFINITY, -1, NOW - 0.5, NOW + 1])(
    "does not substitute calculation time for review time %s",
    async (lastReviewedAt) => {
      const { DefaultSrsToKstBridge } = await getPipelineModule();
      const bridge = new DefaultSrsToKstBridge();
      const cards = [{ cardId: "only", objectiveId: source, lastReviewedAt }];
      const { evidence } = bridge.buildLearnerState(
        { cards, proficiencyResults: [sourceScore, targetScore] },
        NOW,
      );
      expect(evidence[0]).not.toHaveProperty("observedAt");
      expect(evidence[1]).not.toHaveProperty("observedAt");
    },
  );

  it("a review card alone supplies neither proficiency nor a scored failure", async () => {
    const { buildKstState } = await getPipelineModule();
    const cards: SrsCardState[] = [
      { cardId: "target-review", objectiveId: target, state: "review", lastReviewedAt: NOW },
    ];
    const { state } = buildKstState(cards, [sourceScore], graph, NOW);
    expect(state.get(target)).toMatchObject({
      isProficient: false,
      mastery: 0,
      retention: 0,
      state: "inProgress",
    });
    expect(state.get(target)?.evidence).toBeUndefined();
    expect(computeTransferCredit(target, [component], state).applied).toBe(true);
    expect(computeTransferCredit(source, [component], state).applied).toBe(false);
  });

  it("blocks a skip after a scored miss even when no answer qualifies for coverage", async () => {
    const { buildKstState } = await getPipelineModule();
    const cards = [
      { cardId: "im2", objectiveId: source, lastReviewedAt: NOW - 10 },
      { cardId: "im3", objectiveId: target, lastReviewedAt: NOW },
    ];
    const miss = { ...targetScore, practiceCoverage: 0, hasScoredReview: true };
    const { state } = buildKstState(cards, [sourceScore, miss], graph, NOW);
    expect.soft(computeTransferCredit(target, [component], state).applied).toBe(false);
    expect.soft(flagTransferEligible([target], [component], state)[0].eligible).toBe(false);
  });

  it.each([sourceScore, { ...targetScore, objectiveId: source }])(
    "keeps retention $retentionStrength when an empty result shares the objective",
    async (score) => {
      const { buildKstState } = await getPipelineModule();
      const empty = { ...targetScore, objectiveId: source, practiceCoverage: 0 };
      const expected = buildKstState([], [score], graph, NOW).state.get(source);
      for (const results of [
        [empty, score],
        [score, empty],
      ]) {
        const { state } = buildKstState([], results, graph, NOW);
        expect.soft(state.get(source)).toEqual(expected);
      }
    },
  );

  it.each(["new", "review"] as const)(
    "keeps a valid transfer when another source has only a %s card",
    async (cardState) => {
      const { buildKstState } = await getPipelineModule();
      const other = "math.im1.skill.linear";
      const series = makeComponent("linear", [target, source, other]);
      const seriesGraph = { nodes: series.nodeIds.map(makeSkillNode), edges: [] };
      const cards: SrsCardState[] = [
        { cardId: "source", objectiveId: source, lastReviewedAt: NOW - 10 },
        { cardId: "other", objectiveId: other, state: cardState, lastReviewedAt: NOW },
      ];
      const failure = { ...targetScore, objectiveId: other };
      const empty = { ...failure, practiceCoverage: 0 };
      for (const results of [[sourceScore], [sourceScore, empty]]) {
        const { state } = buildKstState(cards, results, seriesGraph, NOW);
        expect.soft(knowledgeStateEntrySchema.parse(state.get(other)).unscored).toBe(true);
        expect.soft(aggregateComponentMastery(series, state).contributingNodeIds).toEqual([source]);
        expect.soft(computeTransferCredit(target, [series], state).seededMastery).toBeCloseTo(0.76);
        expect.soft(flagTransferEligible([target], [series], state)[0].eligible).toBe(true);
      }

      const scored = buildKstState(cards, [sourceScore, failure], seriesGraph, NOW).state;
      expect(aggregateComponentMastery(series, scored).contributingNodeIds).toEqual([
        other,
        source,
      ]);
      expect(flagTransferEligible([target], [series], scored)[0].eligible).toBe(false);
      if (cardState === "review") {
        expect(computeTransferCredit(target, [series], scored).applied).toBe(false);
      }
    },
  );

  it.each([
    [NOW - 20, false],
    [NOW - 10, false],
    [NOW + 1, false],
    [undefined, false],
    [NOW, true],
  ] as const)(
    "checks a scored source observation at %s against the target result",
    async (lastReviewedAt, allowed) => {
      const { buildKstState } = await getPipelineModule();
      const cards = [
        { cardId: "source", objectiveId: source, lastReviewedAt },
        { cardId: "target", objectiveId: target, lastReviewedAt: NOW - 10 },
      ];
      const { state } = buildKstState(
        cards,
        [
          { ...sourceScore, observedAt: lastReviewedAt },
          { ...targetScore, observedAt: NOW - 10 },
        ],
        graph,
        NOW,
      );
      expect.soft(computeTransferCredit(target, [component], state).applied).toBe(allowed);
      expect(flagTransferEligible([target], [component], state)[0].eligible).toBe(allowed);
      expect(state.get(target)?.evidence).toEqual([{ sourceId: target, observedAt: NOW - 10 }]);
    },
  );
});

describe("Observation order and transfer", () => {
  const source = "math.im2.skill.linear";
  const target = "math.im3.skill.linear";
  const graph = { nodes: [makeSkillNode(source), makeSkillNode(target)], edges: [] };
  const component = makeComponent("linear", [source, target]);
  const pass = { sourceId: source, retention: 1, isProficient: true, observedAt: NOW - 20 };
  const miss = { sourceId: source, retention: 0, isProficient: false, lastReviewedAt: NOW - 10 };

  function checkBothOrders(records: KnowledgeStateEvidence[], allowed: boolean) {
    const results = [records, [...records].reverse()].map((list) => {
      const state = getKnowledgeState({ id: "test" }, list, graph, NOW);
      expect.soft(computeTransferCredit(target, [component], state).applied).toBe(allowed);
      expect.soft(flagTransferEligible([target], [component], state)[0].eligible).toBe(allowed);
      return state;
    });
    expect(results[1]).toEqual(results[0]);
    return results[0];
  }

  it("uses the latest scored source result even when an older success arrives last", () => {
    const state = checkBothOrders([pass, miss], false);
    expect(state.get(source)?.evidence).toEqual([{ sourceId: source, observedAt: NOW - 10 }]);
    checkBothOrders([pass, miss, { ...pass, observedAt: NOW }], true);
  });

  it("does not hide a target miss behind an earlier, undated or unscored record", () => {
    const state = checkBothOrders(
      [
        pass,
        { ...miss, sourceId: target },
        { ...pass, sourceId: target, observedAt: NOW - 30 },
        { ...pass, sourceId: target, observedAt: undefined },
        { sourceId: target, observedAt: NOW },
      ],
      false,
    );
    expect(state.get(target)?.state).toBe("inProgress");
    expect(state.get(target)?.evidence).toEqual([{ sourceId: target, observedAt: NOW - 10 }]);
  });

  it("keeps the weaker result on a timestamp tie and permits an identical replay", () => {
    const tied = { ...pass, observedAt: miss.lastReviewedAt };
    checkBothOrders([miss, tied, tied], false);
    checkBothOrders([{ ...miss, retention: 0.8 }, tied], false);
    checkBothOrders([tied, tied], true);
    const state = checkBothOrders([tied, { ...tied, retention: 0 }], false);
    expect(state.get(source)?.retention).toBe(0);
  });

  it("does not use conflicting undated scores for credit", () => {
    const success = { ...pass, observedAt: undefined };
    const failure = { ...miss, lastReviewedAt: undefined, retention: 0.75 };
    const state = checkBothOrders([success, failure, success], false);
    expect(state.get(source)?.isProficient).toBe(false);
    expect(state.get(source)?.evidence).toEqual([{ sourceId: source }]);
    checkBothOrders([success, failure, pass], true);
    checkBothOrders([success, { sourceId: source }], true);
  });

  it.each([Number.NaN, -1, 1.1, Number.POSITIVE_INFINITY])(
    "keeps the dated failure even if its retention value is invalid (%s)",
    (retention) => {
      checkBothOrders([pass, { ...miss, retention }], false);
      const state = checkBothOrders([pass, { ...miss, sourceId: target, retention }], false);
      expect(state.get(target)?.evidence).toEqual([{ sourceId: target, observedAt: NOW - 10 }]);
    },
  );

  it("keeps undated evidence when there is no dated result", () => {
    checkBothOrders([{ ...pass, observedAt: undefined }], true);
    checkBothOrders(
      [
        { ...pass, observedAt: undefined },
        { ...miss, lastReviewedAt: 0 },
      ],
      false,
    );
  });

  it.each([
    { observedAt: NOW + 1 },
    { observedAt: Number.NaN },
    { observedAt: -1 },
    { observedAt: NOW - 0.5 },
    { observedAt: null, lastReviewedAt: NOW },
    { retention: Number.POSITIVE_INFINITY },
    { retention: 1.1 },
    { retention: Number.NaN },
    { isProficient: "false" },
    { isProficient: undefined },
  ])("cannot grant transfer from invalid or incomplete evidence %j", (fields) => {
    const invalid = { ...pass, ...fields } as KnowledgeStateEvidence;
    const state = checkBothOrders([invalid], false);
    expect(state.get(source)?.mastery).toBe(0);
    checkBothOrders([invalid, miss], false);
  });

  it("does not derive a fresher result from a future review", () => {
    const invalid = {
      sourceId: source,
      stability: 10,
      isProficient: true,
      lastReviewedAt: NOW + 1,
    };
    checkBothOrders([invalid], false);
    checkBothOrders([invalid, miss], false);
    checkBothOrders([invalid, pass], true);
  });
});
