import { describe, expect, it } from "vitest";
import type {
  KnowledgeSpaceEdge,
  KnowledgeSpaceNode,
  ReviewStatus,
} from "@math-platform/knowledge-space-core";
import { projectTeacherEvidence } from "../projections/teacher-evidence";
import { projectTeacherVisualization } from "../projections/visualization";

function skill(id: string, reviewStatus: ReviewStatus = "reviewed"): KnowledgeSpaceNode {
  return { id, kind: "skill", title: id, domain: "synthetic", reviewStatus, metadata: {} };
}

function prerequisite(
  sourceId: string,
  reviewStatus: ReviewStatus = "approved",
): KnowledgeSpaceEdge {
  return {
    id: sourceId,
    sourceId,
    targetId: "target",
    type: "prerequisite_for",
    reviewStatus,
    weight: 1,
    confidence: "high",
  };
}

const low = { mastered: 1, total: 5 };
const nodes = [skill("earlier"), skill("target", "approved")];
const edges = [prerequisite("earlier")];

for (const project of [projectTeacherEvidence, projectTeacherVisualization]) {
  describe(project.name, () => {
    it("reports only weak prerequisites when both skills have class results", () => {
      const results = project(
        [...nodes, skill("known"), skill("unknown"), skill("another")],
        [
          ...edges,
          prerequisite("known"),
          prerequisite("unknown"),
          prerequisite("another", "reviewed"),
        ],
        {
          earlier: low,
          target: { mastered: 2, total: 5 },
          known: { mastered: 3, total: 5 },
          another: low,
        },
      );
      expect(results.prerequisiteGaps).toEqual([
        {
          nodeId: "target",
          title: "target",
          missingPrerequisites: ["earlier", "another"],
          blockingLevel: "partial",
        },
      ]);
    });

    it("does not diagnose a gap from missing, invalid or sufficient results", () => {
      for (const counts of [
        { mastered: 0, total: 0 },
        { mastered: -1, total: 5 },
        { mastered: 0.5, total: 5 },
        { mastered: 0, total: 1.5 },
        { mastered: 3, total: 5 },
      ]) {
        expect(project(nodes, edges, { earlier: low, target: counts }).prerequisiteGaps).toEqual(
          [],
        );
        expect(project(nodes, edges, { earlier: counts, target: low }).prerequisiteGaps).toEqual(
          [],
        );
      }
      expect(project(nodes, edges, {}).prerequisiteGaps).toEqual([]);
      expect(project(nodes, edges, { earlier: low }).prerequisiteGaps).toEqual([]);
      expect(project(nodes, edges, { target: low }).prerequisiteGaps).toEqual([]);
    });

    it.each(["draft", "rejected"] as const)("excludes %s links and skills", (status) => {
      const counts = { earlier: low, target: low };
      expect(project(nodes, [prerequisite("earlier", status)], counts).prerequisiteGaps).toEqual(
        [],
      );
      expect(
        project([skill("earlier", status), skill("target")], edges, counts).prerequisiteGaps,
      ).toEqual([]);
      expect(
        project([skill("earlier"), skill("target", status)], edges, counts).prerequisiteGaps,
      ).toEqual([]);
    });
  });
}

it("keeps draft dependencies in the curriculum preview only", () => {
  const draft = [prerequisite("earlier", "draft")];
  expect(projectTeacherEvidence(nodes, draft).prerequisiteGaps).toEqual([
    { nodeId: "target", title: "target", missingPrerequisites: ["earlier"], blockingLevel: "full" },
  ]);
  expect(projectTeacherEvidence(nodes, draft, {}).prerequisiteGaps).toEqual([]);
  expect(projectTeacherVisualization(nodes, draft).prerequisiteGaps).toEqual([]);
});
