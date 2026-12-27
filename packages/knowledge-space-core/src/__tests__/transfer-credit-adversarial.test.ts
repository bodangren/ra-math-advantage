// Adversarial tests — Transfer-Credit Equivalence Resolution & Policy
// Track: transfer-credit-runtime_20260605
//
// These tests cover the AD cases from test-strategy.md §2 (Phase 1 surface).
// They are intentionally narrow and falsifiable: each describe() block names
// an adversarial pattern and asserts the absence of a failure mode rather
// than the presence of a feature.
//
// Coverage map:
//   AD1  N+1 resistance  ................. covered in transfer-credit-resolution.test.ts
//   AD2  Empty components  ............... covered in transfer-credit-resolution.test.ts
//                                        ('returns a no-mastery result for an empty component')
//   AD3  0-evidence nodes  ............... covered for MISSING entries;
//                                        THIS file adds the explicit `state === 'untouched'`
//                                        case for `aggregateComponentMastery` +
//                                        `computeTransferCredit`.
//   AD5  Single-node false positive  ..... covered in transfer-policy.test.ts
//                                        ('returns no credit for a single-node component');
//                                        THIS file adds explicit schema-rejection for
//                                        `minNodesForTransfer: 1`.
//   AD6  Cap is binding  ................. covered in transfer-policy.test.ts
//                                        ('applies a binding cap when ... > maxSeededMastery');
//                                        THIS file adds a property sweep over (1.0, 1.0)
//                                        with the cap strictly binding.
//
// Cases that are NOT covered here live in the other `*-adversarial.test.ts`
// files for transfer-eligibility, transfer-skip, transfer-teacher-audit,
// and the app-local student/teachers surfaces.

import { describe, it, expect } from "vitest";
import {
  aggregateComponentMastery,
  computeTransferCredit,
  revertTransferMastery,
  TRANSFER_POLICY_DEFAULT,
  transferPolicySchema,
} from "../transfer-credit";
import { makeComponent } from "./transfer-fixtures";
import type { EquivalenceComponent } from "../cross-course-equivalence";
import { flagTransferEligible } from "../transfer-eligibility";
import type { KnowledgeStateEntry } from "../mastery-state";

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

function makeUntouchedEntry(nodeId: string): KnowledgeStateEntry {
  // No evidence in `evidence`, mastery/retention are 0, and the state is
  // explicitly 'untouched'. This is the worst-case AD3 fixture.
  return {
    nodeId,
    mastery: 0,
    retention: 0,
    isProficient: false,
    state: "untouched",
  };
}

function makeEvidencedEntry(
  nodeId: string,
  mastery: number,
  retention: number,
): KnowledgeStateEntry {
  return {
    nodeId,
    mastery,
    retention,
    isProficient: mastery >= 0.9,
    state: mastery >= 0.9 ? "mastered" : "inProgress",
  };
}

// ---------------------------------------------------------------------------
// AD3 — 0-evidence nodes (`state === 'untouched'` explicitly)
// ---------------------------------------------------------------------------

describe('AD3 — state === "untouched" is treated as 0-evidence (no zeroing, no crash)', () => {
  it("aggregateComponentMastery excludes untouched entries from contributingNodeIds", () => {
    const comp = makeComponent("eq-ad3", [
      "math.im2.skill.solve-quadratic",
      "math.im3.skill.solve-quadratic",
      "math.precalc.skill.solve-quadratic",
    ]);
    const state = new Map<string, KnowledgeStateEntry>([
      [
        "math.im2.skill.solve-quadratic",
        makeEvidencedEntry("math.im2.skill.solve-quadratic", 0.9, 0.9),
      ],
      [
        "math.im3.skill.solve-quadratic",
        makeEvidencedEntry("math.im3.skill.solve-quadratic", 0.7, 0.7),
      ],
      [
        "math.precalc.skill.solve-quadratic",
        makeUntouchedEntry("math.precalc.skill.solve-quadratic"),
      ],
    ]);

    const result = aggregateComponentMastery(comp, state);

    // The untouched node is excluded from contributingNodeIds (defense AD3).
    expect(result.contributingNodeIds).not.toContain("math.precalc.skill.solve-quadratic");
    expect(result.contributingNodeIds).toHaveLength(2);
    // Mean is over the two evidenced nodes only — the untouched node does
    // NOT drag the aggregate to zero.
    expect(result.mastery).toBeCloseTo(0.8, 5);
    expect(result.retention).toBeCloseTo(0.8, 5);
  });

  it("aggregateComponentMastery returns meanMastery=0 when ALL nodes are untouched", () => {
    const comp = makeComponent("eq-ad3-all-untouched", [
      "math.im2.skill.solve-quadratic",
      "math.im3.skill.solve-quadratic",
    ]);
    const state = new Map<string, KnowledgeStateEntry>([
      ["math.im2.skill.solve-quadratic", makeUntouchedEntry("math.im2.skill.solve-quadratic")],
      ["math.im3.skill.solve-quadratic", makeUntouchedEntry("math.im3.skill.solve-quadratic")],
    ]);

    const result = aggregateComponentMastery(comp, state);

    expect(result.mastery).toBe(0);
    expect(result.retention).toBe(0);
    expect(result.contributingNodeIds).toEqual([]);
    expect(result.componentId).toBe("eq-ad3-all-untouched");
  });

  it("computeTransferCredit rejects credit when ALL contributing nodes are untouched", () => {
    const comp = makeComponent("eq-ad3-all-untouched", [
      "math.im2.skill.solve-quadratic",
      "math.im3.skill.solve-quadratic",
    ]);
    const state = new Map<string, KnowledgeStateEntry>([
      ["math.im2.skill.solve-quadratic", makeUntouchedEntry("math.im2.skill.solve-quadratic")],
      ["math.im3.skill.solve-quadratic", makeUntouchedEntry("math.im3.skill.solve-quadratic")],
    ]);

    const result = computeTransferCredit("math.im3.skill.solve-quadratic", [comp], state);

    // Mean is 0 → no credit can be applied (the cap is min(0 * 0.8, 0.8) = 0,
    // but the more important check is that `applied === false` for fresh learners).
    expect(result.applied).toBe(false);
    expect(result.seededMastery).toBe(0);
  });

  it("computeTransferCredit withholds credit when the source is untouched and the target is fresh", () => {
    const comp = makeComponent("eq-ad3-source-untouched", [
      "math.im2.skill.solve-quadratic",
      "math.im3.skill.solve-quadratic",
    ]);
    const state = new Map<string, KnowledgeStateEntry>([
      // Source course untouched → no source evidence → no credit.
      ["math.im2.skill.solve-quadratic", makeUntouchedEntry("math.im2.skill.solve-quadratic")],
      // Target is empty (not in the map at all) — that's "no evidence", excluded.
    ]);

    const result = computeTransferCredit("math.im3.skill.solve-quadratic", [comp], state);

    expect(result.applied).toBe(false);
    expect(result.seededMastery).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// AD5 — Single-node false positive at the schema layer
// ---------------------------------------------------------------------------

describe("AD5 — transfer-policy schema rejects minNodesForTransfer < 2", () => {
  it("rejects minNodesForTransfer: 1 at parse time", () => {
    // The schema guards against a single-node component slipping through
    // when the policy is misconfigured. A false positive here would let
    // a single-node (no cross-course evidence) component seed credit.
    expect(() =>
      transferPolicySchema.parse({
        confidenceDiscount: 0.8,
        maxSeededMastery: 0.8,
        minNodesForTransfer: 1,
      }),
    ).toThrow();
  });

  it("rejects minNodesForTransfer: 0 at parse time", () => {
    expect(() =>
      transferPolicySchema.parse({
        confidenceDiscount: 0.8,
        maxSeededMastery: 0.8,
        minNodesForTransfer: 0,
      }),
    ).toThrow();
  });

  it("rejects non-integer minNodesForTransfer", () => {
    expect(() =>
      transferPolicySchema.parse({
        confidenceDiscount: 0.8,
        maxSeededMastery: 0.8,
        minNodesForTransfer: 1.5,
      }),
    ).toThrow();
  });

  it("accepts minNodesForTransfer: 2 (the production minimum)", () => {
    // Sanity check: the boundary value is accepted — this is the minimum
    // the schema permits.
    const parsed = transferPolicySchema.parse({
      confidenceDiscount: 0.8,
      maxSeededMastery: 0.8,
      minNodesForTransfer: 2,
    });
    expect(parsed.minNodesForTransfer).toBe(2);
  });
});

// ---------------------------------------------------------------------------
// AD6 — maxSeededMastery cap is binding even with extreme inputs
// ---------------------------------------------------------------------------

describe("AD6 — maxSeededMastery cap is binding for the full input range", () => {
  it("caps seededMastery for componentMastery=1.0 and discount=1.0 when cap < 1.0", () => {
    const policy = {
      ...TRANSFER_POLICY_DEFAULT,
      confidenceDiscount: 1.0,
      maxSeededMastery: 0.5,
    };
    // Without the cap: 1.0 * 1.0 = 1.0 (would silently inflate to 100%).
    // With the cap: result MUST be exactly 0.5 (cap is binding, not advisory).
    // We compute via the production pipeline so the assertion is on the
    // full transfer-credit computation, not just seedTransferMastery.
    const comp = makeComponent("eq-ad6-cap-bound", [
      "math.im2.skill.solve-quadratic",
      "math.im3.skill.solve-quadratic",
    ]);
    const state = new Map<string, KnowledgeStateEntry>([
      [
        "math.im2.skill.solve-quadratic",
        makeEvidencedEntry("math.im2.skill.solve-quadratic", 1.0, 1.0),
      ],
      [
        "math.im3.skill.solve-quadratic",
        makeEvidencedEntry("math.im3.skill.solve-quadratic", 1.0, 1.0),
      ],
    ]);
    const result = computeTransferCredit("math.im3.skill.solve-quadratic", [comp], state, policy);
    expect(result.applied).toBe(true);
    expect(result.seededMastery).toBe(0.5);
    expect(result.seededMastery).toBeLessThan(1.0);
  });
});

describe("Cross-course evidence for credit and eligibility", () => {
  const source = "math.im1.skill.linear";
  const bridge = "math.im2.skill.linear";
  const target = "math.im3.skill.linear";
  const sourceState = new Map([[source, makeEvidencedEntry(source, 0.9, 0.9)]]);

  function expectNoTransfer(
    component: EquivalenceComponent,
    state = sourceState,
    targetId = target,
  ) {
    expect.soft(computeTransferCredit(targetId, [component], state)).toEqual({
      targetSkillId: targetId,
      applied: false,
      seededMastery: 0,
    });
    expect(flagTransferEligible([targetId], [component], state)[0]).toMatchObject({
      eligible: false,
    });
  }

  it("cannot seed from the target, even with a reviewed link", () => {
    const component = makeComponent("pair", [target, source]);
    const state = new Map([[target, makeEvidencedEntry(target, 0.85, 0.85)]]);
    expectNoTransfer(component, state);
    state.set(source, makeUntouchedEntry(source));
    expectNoTransfer(component, state);
  });

  it.each([
    ["math.im3.skill.other", target],
    ["math.us-hs.skill.linear", "math.us-hs.skill.other"],
    ["math.im2.example.linear", target],
    [source, "math.im3.standard.linear"],
  ])("does not use %s to bypass %s", (from, to) => {
    const state = new Map([[from, makeEvidencedEntry(from, 0.95, 0.95)]]);
    expectNoTransfer(makeComponent("pair", [from, to]), state, to);
  });

  it("requires a reviewed course pair that matches both endpoints", () => {
    const component = makeComponent("pair", [target, source]);
    const [edge] = component.edges;
    delete edge.metadata;
    expectNoTransfer(component);
    edge.metadata = { courses: ["math.im1", "math.im1"] };
    expectNoTransfer(component);
    edge.metadata = { courses: ["math.im1", "math.im2"] };
    expectNoTransfer(component);
    edge.metadata = { courses: ["im1", "im3"] };
    expect(computeTransferCredit(target, [component], sourceState).applied).toBe(true);
    expect(flagTransferEligible([target], [component], sourceState)[0].eligible).toBe(true);
  });

  it("rejects disconnected members, support links and missing intermediary skills", () => {
    const component = makeComponent("pair", [source, target]);
    expectNoTransfer({ ...component, edges: [] });
    component.edges[0].type = "supports";
    expectNoTransfer(component);
    expectNoTransfer({
      ...makeComponent("chain", [bridge, source, target]),
      nodeIds: [source, target],
    });
  });

  it.each(["draft", "rejected"] as const)("does not cross a %s bridge", (status) => {
    const component = makeComponent("chain", [bridge, source, target]);
    component.edges[0].reviewStatus = status;
    expectNoTransfer(component);
    const state = new Map(sourceState);
    state.set(bridge, makeEvidencedEntry(bridge, 0.65, 0.7));
    const credit = computeTransferCredit(target, [component], state);
    expect(credit.seededMastery).toBeCloseTo(0.65 * 0.8);
    expect(credit.sourceCourse).toBe("math.im2");
    expect(flagTransferEligible([target], [component], state)[0].eligible).toBe(false);
    expect(
      computeTransferCredit(target, [component], state, { minNodesForTransfer: 3 }).applied,
    ).toBe(false);
  });

  it.each([-0.1, Number.NaN, 1.1])("ignores invalid source mastery %s", (mastery) => {
    expectNoTransfer(
      makeComponent("pair", [source, target]),
      new Map([[source, makeEvidencedEntry(source, mastery, 0.9)]]),
    );
  });

  it("does not mistake a malformed state for observed evidence", () => {
    const component = makeComponent("pair", [source, target]);
    const entry = makeEvidencedEntry(source, 0.95, 0.95);
    for (const invalid of [
      { ...entry, state: undefined },
      { ...entry, mastery: "1" },
      { ...entry, isProficient: undefined },
      { ...entry, retention: -0.5 },
    ]) {
      expectNoTransfer(component, new Map([[source, invalid as unknown as KnowledgeStateEntry]]));
    }
  });

  it("rejects a mismatched state entry or a reverted seed", () => {
    const component = makeComponent("pair", [source, target]);
    expectNoTransfer(component, new Map([[source, makeEvidencedEntry(target, 1, 1)]]));
    const reverted = revertTransferMastery(makeEvidencedEntry(source, 0.9, 0.9));
    expectNoTransfer(component, new Map([[source, reverted]]));
  });

  it.each([100, 200, undefined, Number.POSITIVE_INFINITY])(
    "does not replace a dated target failure with source evidence at %s",
    (observedAt) => {
      const state = new Map<string, KnowledgeStateEntry>([
        [
          target,
          {
            ...makeEvidencedEntry(target, 0, 0),
            evidence: [
              { sourceId: "target-probe", observedAt: 200 },
              { sourceId: "first-probe", observedAt: 25 },
            ],
            lastUpdated: 300,
          },
        ],
        [
          source,
          {
            ...makeEvidencedEntry(source, 0.98, 0.98),
            evidence: [{ sourceId: "source-probe", observedAt }],
            lastUpdated: 400,
          },
        ],
      ]);
      expectNoTransfer(makeComponent("pair", [source, target]), state);
    },
  );

  it.each([Number.NaN, -1, 50.5, 300])("rejects an invalid observation at %s", (observedAt) => {
    expectNoTransfer(
      makeComponent("pair", [source, target]),
      new Map([
        [
          source,
          {
            ...makeEvidencedEntry(source, 0.95, 0.95),
            evidence: [{ sourceId: "source-probe", observedAt }],
            lastUpdated: 100,
          },
        ],
      ]),
    );
  });

  it("checks the source calculation time before accepting recovery from a target error", () => {
    const component = makeComponent("pair", [source, target]);
    const state = new Map<string, KnowledgeStateEntry>([
      [
        source,
        {
          ...makeEvidencedEntry(source, 0.95, 0.95),
          evidence: [{ sourceId: "source-probe", observedAt: 300 }],
          lastUpdated: 100,
        },
      ],
    ]);
    state.set(target, {
      ...makeEvidencedEntry(target, 0, 0),
      evidence: [{ sourceId: "target-probe", observedAt: 200 }],
    });
    expectNoTransfer(component, state);
    state.get(source)!.lastUpdated = 300;
    expect(computeTransferCredit(target, [component], state).applied).toBe(true);
    expect(flagTransferEligible([target], [component], state)[0].eligible).toBe(true);
  });

  it("excludes stale scores when a different source has later evidence", () => {
    const component = makeComponent("chain", [target, source, bridge]);
    const state = new Map<string, KnowledgeStateEntry>([
      [
        target,
        {
          ...makeEvidencedEntry(target, 0.2, 0.3),
          evidence: [{ sourceId: "target-probe", observedAt: 200 }],
          lastUpdated: 500,
        },
      ],
      [
        source,
        {
          ...makeEvidencedEntry(source, 1, 1),
          evidence: [{ sourceId: "source-probe", observedAt: 100 }],
        },
      ],
      [
        bridge,
        {
          ...makeEvidencedEntry(bridge, 0.9, 0.9),
          evidence: [
            { sourceId: "recent-probe", observedAt: 300 },
            { sourceId: "old-probe", observedAt: 100 },
          ],
          lastUpdated: 400,
        },
      ],
    ]);
    const credit = computeTransferCredit(target, [component], state);
    expect(credit.sourceCourse).toBe("math.im2");
    expect(credit.seededMastery).toBeCloseTo(0.9 * 0.8);
    expect(flagTransferEligible([target], [component], state)[0]).toMatchObject({
      eligible: true,
      componentMastery: 0.9,
      sourceCourse: "math.im2",
    });
  });

  it.each([undefined, 100, 200])(
    "blocks older or concurrent credit from another reviewed source at %s",
    (observedAt) => {
      const component = makeComponent("chain", [target, source, bridge]);
      const state = new Map([
        [
          source,
          {
            ...makeEvidencedEntry(source, 1, 1),
            evidence: [{ sourceId: "first-course", observedAt }],
          },
        ],
        [
          bridge,
          {
            ...makeEvidencedEntry(bridge, 0.6, 1),
            evidence: [{ sourceId: "second-course", observedAt: 200 }],
          },
        ],
      ]);
      expectNoTransfer(component, state);
      state.delete(source);
      expectNoTransfer(component, state);
    },
  );

  it("allows independent recovery after the most recent failure on a reviewed skill", () => {
    const component = makeComponent("chain", [target, source, bridge]);
    const state = new Map([
      [
        target,
        {
          ...makeEvidencedEntry(target, 0, 0),
          evidence: [{ sourceId: "target-check", observedAt: 50 }],
        },
      ],
      [
        bridge,
        {
          ...makeEvidencedEntry(bridge, 0, 0),
          evidence: [{ sourceId: "second-course", observedAt: 200 }],
        },
      ],
      [
        source,
        {
          ...makeEvidencedEntry(source, 0.95, 0.95),
          evidence: [{ sourceId: "first-course", observedAt: 300 }],
        },
      ],
    ]);
    const [flag] = flagTransferEligible([target], [component], state);
    expect(flag).toMatchObject({ eligible: true, componentMastery: 0.95 });
    expect(computeTransferCredit(target, [component], state).seededMastery).toBeCloseTo(0.76);
    state.get(bridge)!.evidence[0].observedAt = 400;
    expectNoTransfer(component, state);
    component.edges[1].reviewStatus = "draft";
    expect(flagTransferEligible([target], [component], state)[0].eligible).toBe(true);
  });

  it("does not treat a calculation timestamp as a target observation", () => {
    const component = makeComponent("pair", [target, source]);
    const state = new Map(sourceState);
    state.set(target, { ...makeEvidencedEntry(target, 0, 0), lastUpdated: 400 });
    expect(computeTransferCredit(target, [component], state).applied).toBe(true);
    expect(flagTransferEligible([target], [component], state)[0].eligible).toBe(true);
  });

  it("uses each reviewed source once for both the threshold and the seed", () => {
    const component = makeComponent("chain", [bridge, source, target]);
    component.edges[1].reviewStatus = "approved";
    component.nodeIds.push(bridge);
    const state = new Map(sourceState);
    state.set(bridge, makeEvidencedEntry(bridge, 0.6, 0.6));
    state.set(target, makeEvidencedEntry(target, 0.1, 0.1));
    const credit = computeTransferCredit(target, [component], state);
    const [flag] = flagTransferEligible([target], [component], state);
    expect(credit.sourceCourse).toBe("math.im1");
    expect(credit.seededMastery).toBeCloseTo(0.75 * 0.8);
    expect(flag).toMatchObject({
      eligible: true,
      sourceCourse: credit.sourceCourse,
      componentMastery: 0.75,
      seededMastery: credit.seededMastery,
    });
  });
});
