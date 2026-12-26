import { expect, it } from "vitest";
import type { KnowledgeSpaceNode, KnowledgeSpaceEdge } from "@math-platform/knowledge-space-core";
import {
  projectActivityMap,
  projectSrsInputs,
  projectTeacherEvidence,
  projectTeacherVisualization,
  projectStudentVisualization,
  projectParentVisualization,
  syntheticBlueprint,
} from "../projections";

function node(
  id: string,
  kind: KnowledgeSpaceNode["kind"],
  reviewStatus: KnowledgeSpaceNode["reviewStatus"] = "approved",
): KnowledgeSpaceNode {
  return { id, title: id, kind, reviewStatus, metadata: {}, domain: "test" };
}
function edge(
  sourceId: string,
  targetId: string,
  type: KnowledgeSpaceEdge["type"],
  reviewStatus: KnowledgeSpaceEdge["reviewStatus"] = "approved",
): KnowledgeSpaceEdge {
  return {
    id: sourceId + "-" + targetId,
    type,
    sourceId,
    targetId,
    reviewStatus,
    weight: 1,
    confidence: "high",
  };
}
const nodes = [
  node("kept", "skill"),
  { ...node("old", "skill", "rejected"), independentPracticeReady: true },
  node("example", "worked_example", "rejected"),
  node("code", "standard"),
  node("removed", "standard", "rejected"),
  node("other", "standard"),
];
const edges = [
  edge("kept", "code", "aligned_to_standard"),
  edge("old", "code", "aligned_to_standard"),
  edge("example", "code", "aligned_to_standard"),
  edge("kept", "removed", "aligned_to_standard"),
  edge("kept", "other", "aligned_to_standard", "rejected"),
  edge("old", "kept", "prerequisite_for"),
];
const blueprints = [
  {
    ...syntheticBlueprint,
    nodeId: "kept",
    sourceNodeIds: ["example", "outside"],
    alignmentNodeIds: ["removed", "other", "code"],
  },
];

it("excludes rejected examples and skills from teacher evidence and intervention", () => {
  const evidence = projectTeacherEvidence(nodes, edges);
  expect(evidence.skills).toMatchObject([
    { nodeId: "kept", standardsCovered: ["code"], prerequisitesMet: true },
  ]);
  expect(evidence.standards).toMatchObject([
    { standardId: "code", nodeIds: ["kept"], workedExampleCount: 0 },
    { standardId: "other", nodeIds: [] },
  ]);
  expect(evidence.attemptArtifacts).toEqual([]);
  expect(evidence.prerequisiteGaps).toEqual([]);
  const view = projectTeacherVisualization(nodes, edges, {
    kept: { mastered: 1, total: 2 },
    old: { mastered: 0, total: 2 },
    example: { mastered: 2, total: 2 },
  });
  expect(view.heatmap.map((c) => c.nodeId)).toEqual(["kept"]);
  expect(view.interventionGroups).toEqual([]);
  expect(view.standardsCoverage).toMatchObject([
    { standardId: "code", proficiencyRate: 0.5 },
    { standardId: "other", proficiencyRate: 0 },
  ]);
});
it("keeps a rejected prerequisite out of recommendations and family progress", () => {
  const student = projectStudentVisualization(nodes, edges, { old: "ready" });
  expect(student.blocked).toEqual([]);
  expect(student.edges).toEqual([]);
  expect(student.recommendedNext.map((n) => n.nodeId)).toEqual(["kept"]);
  const family = projectParentVisualization(nodes, edges, { old: "mastered" }, [
    { timestamp: 1, masteredNodeIds: [] },
    { timestamp: 2, masteredNodeIds: ["old"] },
  ]);
  expect(family.nodes).toEqual([]);
  expect(family.progressTrend).toBe("stable");
  expect(family.canDoSummary).not.toContain("old");
});
it("does not restore rejected standards through a blueprint or a review schedule", () => {
  const rows = projectActivityMap(nodes, edges, blueprints);
  expect(rows).toMatchObject([{ sourceNodeIds: ["outside"], alignmentNodeIds: ["code"] }]);
  expect(projectSrsInputs(nodes, edges, blueprints)).toMatchObject([
    { nodeId: "kept", standards: ["code"], prerequisites: [] },
    { nodeId: "old", standards: [], prerequisites: [], generatorReady: false },
  ]);
});

it("never counts worked examples or unreviewed associations in a class standard rate", () => {
  const view = projectTeacherVisualization(
    [...nodes, node("sample", "worked_example")],
    [
      ...edges,
      edge("sample", "code", "aligned_to_standard"),
      edge("kept", "other", "aligned_to_standard", "draft"),
    ],
    { kept: { mastered: 1, total: 2 }, sample: { mastered: 2, total: 2 } },
  );
  expect(view.standardsCoverage).toMatchObject([
    { standardId: "code", proficiencyRate: 0.5 },
    { standardId: "other", proficiencyRate: 0 },
  ]);
});

it("does not count one operation toward proficiency on the full standard", () => {
  const links = [
    {
      ...edge("kept", "code", "aligned_to_standard"),
      metadata: { semanticStatus: "direct_scope" },
    },
    {
      ...edge("part", "code", "aligned_to_standard"),
      metadata: { semanticStatus: "component_of_standard", isPrimary: true },
    },
  ];
  const course = [...nodes, node("part", "skill")];
  const stats = { kept: { mastered: 1, total: 2 }, part: { mastered: 2, total: 2 } };
  const view = projectTeacherVisualization(course, links, stats);
  expect(view.standardsCoverage.find((row) => row.standardId === "code")?.proficiencyRate).toBe(
    0.5,
  );
  expect(
    projectTeacherEvidence(course, links).standards.find((row) => row.standardId === "code")
      ?.nodeIds,
  ).toEqual(["kept", "part"]);
});
