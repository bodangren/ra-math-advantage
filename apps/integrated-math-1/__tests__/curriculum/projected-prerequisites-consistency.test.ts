import { describe, expect, it } from "vitest";
import { knowledgeSpaceSchema } from "@math-platform/knowledge-space-core";
import { projectTeacherEvidence } from "@math-platform/knowledge-space-practice";
import graph from "../../curriculum/skill-graph/edges.json";
import standards from "../../curriculum/skill-graph/standard-edges.json";
import queue from "../../curriculum/skill-graph/edge-review-queue.json";
import standalone from "../../curriculum/skill-graph/projection/srs-input.json";
import teacher from "../../curriculum/skill-graph/projection/teacher-evidence-map.json";
import activityMap from "../../curriculum/skill-graph/projection/practice-v1-activity-map.json";

const pair = (sourceId: string, targetId: string) => `${sourceId} -> ${targetId}`;
const canonicalPairs = new Set(
  graph.edges
    .filter((edge) => edge.reviewStatus !== "rejected" && (edge.type === "prerequisite_for" || edge.type === "prerequisite"))
    .map((edge) => pair(edge.sourceId, edge.targetId)),
);
const projectionPairs = (rows: typeof standalone.srsInputs) => new Set(
  rows.flatMap((row) => row.prerequisites.map((sourceId) => pair(sourceId, row.nodeId))),
);
const stalePairs = [
  ["math.im1.skill.2.7.solve-literal-equations-and-formulas-for-a-specified-variabl", "math.im1.skill.3.1.express-a-relation-as-a-table-a-graph-a-mapping-and-a-set-of"],
  ["math.im1.skill.3.1.express-a-relation-as-a-table-a-graph-a-mapping-and-a-set-of", "math.im1.skill.3.2.determine-whether-a-relation-represented-as-a-graph-table-ma"],
  ["math.im1.skill.3.2.determine-whether-a-relation-represented-as-a-graph-table-ma", "math.im1.skill.3.3.determine-whether-a-function-represented-by-a-graph-equation"],
  ["math.im1.skill.3.3.determine-whether-a-function-represented-by-a-graph-equation", "math.im1.skill.3.4.estimate-and-interpret-the-x-and-y-intercepts-of-a-function"],
  ["math.im1.skill.3.4.estimate-and-interpret-the-x-and-y-intercepts-of-a-function", "math.im1.skill.3.5.identify-line-symmetry-in-the-graph-of-a-function-and-determ"],
  ["math.im1.skill.3.5.identify-line-symmetry-in-the-graph-of-a-function-and-determ", "math.im1.skill.3.6.sketch-graphs-of-real-world-functions-from-verbal-descriptio"],
  ["math.im1.skill.3.6.sketch-graphs-of-real-world-functions-from-verbal-descriptio", "math.im1.skill.4.1.graph-linear-equations-by-making-a-table-of-values-and-by-fi"],
  ["math.im1.skill.8.6.find-the-first-several-terms-of-a-sequence-given-a-recursive", "math.im1.skill.9.1.calculate-the-mean-median-and-mode-of-a-data-set"],
  ["math.im1.skill.9.1.calculate-the-mean-median-and-mode-of-a-data-set", "math.im1.skill.9.2.analyze-data-displays-to-draw-conclusions-and-answer-questio"],
  ["math.im1.skill.9.2.construct-dot-plots-bar-graphs-and-histograms-to-represent-d", "math.im1.skill.9.3.identify-sample-bias-in-survey-and-sampling-methods-and-expl"],
  ["math.im1.skill.9.3.recognize-biased-survey-questions-and-identify-whose-interes", "math.im1.skill.9.4.calculate-the-range-interquartile-range-and-standard-deviati"],
  ["math.im1.skill.9.4.determine-the-five-number-summary-and-construct-a-box-plot-f", "math.im1.skill.9.5.choose-appropriate-measures-of-center-and-spread-based-on-wh"],
  ["math.im1.skill.9.5.construct-and-interpret-histograms-and-box-plots-to-visualiz", "math.im1.skill.9.6.construct-and-interpret-box-plots-and-histograms-to-compare"],
  ["math.im1.skill.9.6.describe-how-adding-or-multiplying-every-value-in-a-data-set", "math.im1.skill.9.7.construct-and-complete-two-way-frequency-tables-from-verbal"],
  ["math.im1.skill.9.7.construct-and-complete-two-way-frequency-tables-from-verbal", "math.im1.skill.10.1.differentiate-between-synthetic-geometry-and-analytic-geomet"],
  ["math.im1.skill.10.1.understand-the-structure-of-an-axiomatic-system-and-distingu", "math.im1.skill.10.2.draw-and-label-figures-that-accurately-represent-given-geome"],
  ["math.im1.skill.10.2.identify-and-name-points-lines-and-planes-from-geometric-fig", "math.im1.skill.10.3.apply-the-segment-addition-postulate-to-find-missing-segment"],
  ["math.im1.skill.10.3.find-the-length-of-a-segment-by-reading-coordinates-from-a-n", "math.im1.skill.10.4.apply-the-distance-formula-to-solve-real-world-problems"],
].map(([sourceId, targetId]) => pair(sourceId, targetId));
const validPair = pair("math.im1.skill.9.1.determine-the-median-of-a-data-set", "math.im1.skill.9.4.determine-the-five-number-summary-of-a-data-set");

describe("projected prerequisite consistency", () => {
  it("keeps the same table construction link in both Lesson 9.7 catalogs", () => {
    const tableLink = {
      sourceId: "math.im1.lesson.9.7",
      targetId: "math.im1.skill.9.7.construct-and-complete-two-way-frequency-tables-from-verbal",
      type: "contains",
    };
    const canonical = graph.edges.find((edge) => edge.id === "math.im1.edge.1092");
    expect(canonical).toMatchObject({ ...tableLink, reviewStatus: "draft", confidence: "high" });
    for (const { edges } of [graph, standards]) {
      expect(edges.filter((edge) => edge.id === canonical?.id)).toEqual([canonical]);
      expect(edges.filter((edge) =>
        edge.sourceId === tableLink.sourceId && edge.targetId === tableLink.targetId && edge.type === tableLink.type,
      )).toEqual([canonical]);
    }
  });

  it("keeps the restored lesson links as sourced draft content", () => {
    const edges = graph.edges.filter((edge) => /^math\.im1\.g(49|50|51|53|54|55)\./.test(edge.id));
    expect(edges).toHaveLength(74);
    const endpoints = new Set(edges.flatMap((edge) => [edge.sourceId, edge.targetId]));
    const nodes = graph.nodes.filter((node) => endpoints.has(node.id));
    for (const edge of knowledgeSpaceSchema.parse({ nodes, edges }).edges) {
      expect(edge.reviewStatus).toBe("draft");
      expect(["contains", "appears_in_context"]).toContain(edge.type);
    }
  });

  it("keeps the review queue aligned with low-confidence prerequisites", () => {
    const expected = graph.edges
      .filter((edge) => edge.type === "prerequisite_for" && edge.confidence === "low" && edge.reviewStatus !== "rejected")
      .map(({ id, sourceId, targetId }) => [id, sourceId, targetId]);
    const actual = queue.lowConfidencePrerequisites.map(({ edgeId, sourceId, targetId }) => [edgeId, sourceId, targetId]);
    expect(actual.sort()).toEqual(expected.sort());
    expect(queue.counts.lowConfidencePrerequisites).toBe(actual.length);
    expect(graph.meta.totalEdges).toBe(graph.edges.length);
  });

  it("requires a mathematical reason before using a lesson sequence as a prerequisite", () => {
    const sequence = graph.edges.filter((edge) => edge.derivationMethod === "lesson-sequence-prerequisite-v1");
    const requirements = sequence.filter((edge) => edge.type === "prerequisite_for");
    expect(requirements.map((edge) => edge.id).sort()).toEqual([
      "math.im1.edge.1230", // One-step to multi-step equations.
      "math.im1.edge.1231", // Variables on both sides.
      "math.im1.edge.1257", // Compound conditions in absolute-value inequalities.
    ]);
    expect(requirements.every((edge) => edge.weight === 0.5 && edge.reviewStatus === "draft")).toBe(true);
    expect(sequence.some((edge) => edge.rationale?.startsWith("Lesson-sequence prerequisite"))).toBe(false);
    const support = sequence.filter((edge) => edge.type === "supports");
    expect(support).toHaveLength(25);
    expect(support.every((edge) => edge.reviewStatus === "draft" && !canonicalPairs.has(pair(edge.sourceId, edge.targetId)))).toBe(true);
    expect(support.map((edge) => edge.id)).toContain("math.im1.edge.1186");
    // Translation does not establish the properties of equality.
    expect(sequence.some((edge) => edge.id === "math.im1.edge.1187")).toBe(false);
  });

  it("shows every active skill and only the current prerequisite targets in both teacher views", () => {
    const active = graph.nodes.filter((node) => node.reviewStatus !== "rejected");
    const ids = new Set(active.map((node) => node.id));
    const { nodes, edges } = knowledgeSpaceSchema.parse({
      nodes: active,
      edges: graph.edges.filter((edge) => edge.reviewStatus !== "rejected" && ids.has(edge.sourceId) && ids.has(edge.targetId)),
    });
    const current = projectTeacherEvidence(nodes, edges);
    const targets = new Set(edges.filter((edge) => edge.type === "prerequisite_for").map((edge) => edge.targetId));
    for (const view of [teacher, activityMap.teacherEvidence]) {
      expect(view.skills).toHaveLength(current.skills.length);
      expect(view.skills).toEqual(current.skills);
      expect(view.prerequisiteGaps).toEqual(current.prerequisiteGaps);
      expect(new Set(view.skills.filter((row) => !row.prerequisitesMet).map((row) => row.nodeId))).toEqual(targets);
    }
  });

  it("keeps both projection copies equal to direct canonical relationships", () => {
    expect(graph.edges.some((edge) => edge.type === "prerequisite")).toBe(false);
    const first = projectionPairs(standalone.srsInputs);
    const second = projectionPairs(activityMap.srsInputs);
    expect(first).toEqual(second);
    expect(first).toEqual(canonicalPairs);
  });

  it("does not require median calculation to plot a supplied summary", () => {
    const boxPlot = "math.im1.skill.9.4.construct-a-box-plot-from-a-five-number-summary";
    for (const rows of [standalone.srsInputs, activityMap.srsInputs]) {
      expect(rows.find((row) => row.nodeId === boxPlot)).toMatchObject({
        prerequisites: [],
        generatorReady: false,
      });
    }
  });

  it("removes all stale sequence pairs and keeps the valid median relationship", () => {
    for (const pairs of [projectionPairs(standalone.srsInputs), projectionPairs(activityMap.srsInputs)]) {
      for (const stale of stalePairs) expect(pairs).not.toContain(stale);
      expect(pairs).toContain(validPair);
    }
    expect(graph.edges.filter((edge) => pair(edge.sourceId, edge.targetId) === validPair && edge.type === "prerequisite_for")).toHaveLength(1);
  });
});
