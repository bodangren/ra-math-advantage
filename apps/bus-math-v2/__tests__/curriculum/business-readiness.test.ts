import { a1ToCoordinates, validateSubmission } from "@/lib/activities/spreadsheet-validation";
import { spreadsheetActivityPropsSchemas } from "@/lib/schemas/activities-spreadsheet";
import { describe, it, expect } from "vitest";
import {
  computeWeightedReadiness,
  getOuterFringe,
  type KnowledgeSpace,
  type KnowledgeStateEntry,
} from "@math-platform/knowledge-space-core";
import {
  knowledgeBlueprintSchema,
  projectTeacherEvidence,
} from "@math-platform/knowledge-space-practice";
import { buildPublishedCurriculumManifest } from "@/lib/curriculum/published-manifest";
import { nodes } from "@/curriculum/skill-graph/nodes.json";
import { edges } from "@/curriculum/skill-graph/edges.json";
import { blueprints } from "@/curriculum/skill-graph/blueprints.json";
import { activities } from "@/curriculum/skill-graph/projection/practice-v1-activity-map.json";

const graph: KnowledgeSpace = {
  nodes: nodes
    .filter((n) => n.kind === "skill")
    .map((n) => ({ ...n, kind: "skill", reviewStatus: "reviewed" })),
  edges: edges.map((e) => ({
    id: e.from + "-" + e.to,
    type: "prerequisite_for",
    sourceId: e.from,
    targetId: e.to,
    weight: 1,
    confidence: "high",
    reviewStatus: "reviewed",
    rationale: e.rationale,
  })),
};
const id = (lesson: string) => "math.bm2.skill." + lesson;
const state = new Map<string, KnowledgeStateEntry>();
describe("Curriculum readiness simulation with the shared knowledge space engine", () => {
  it("permits direct entry and identifies only missing skills", () => {
    expect(graph.nodes).toHaveLength(56);
    const available = getOuterFringe(state, graph).map((row) => row.nodeId);
    expect(available).toContain(id("4.1"));
    expect(available).toContain(id("7.1"));
    expect(available).not.toContain(id("4.7"));
    expect(available).not.toContain(id("1.8"));
    const coverage = projectTeacherEvidence(graph.nodes, graph.edges);
    expect(
      coverage.prerequisiteGaps.find((g) => g.nodeId === id("4.7"))?.missingPrerequisites,
    ).toEqual([id("4.5")]);
    expect(
      coverage.skills.every((s) => s.equivalentNodeIds.length === 0 && !s.independentPracticeReady),
    ).toBe(true);
  });
  it("recognizes classification evidence without assuming transaction or payroll proficiency", () => {
    const classification = id("1.2");
    const known = new Map(state);
    known.set(classification, {
      nodeId: classification,
      mastery: 1,
      retention: 1,
      isProficient: true,
      state: "mastered",
    });
    expect(computeWeightedReadiness(id("1.4"), state, graph).state).toBe("blocked");
    expect(computeWeightedReadiness(id("1.4"), known, graph).state).toBe("ready");
    expect(computeWeightedReadiness(id("1.3"), known, graph).state).toBe("blocked");
    expect(computeWeightedReadiness(id("4.7"), known, graph).state).toBe("blocked");
  });
  it("links each reviewed skill to its own example, guided task and individual evidence", () => {
    const plan = buildPublishedCurriculumManifest();
    for (const node of nodes) {
      const bp = knowledgeBlueprintSchema.parse(blueprints.find((b) => b.nodeId === node.id));
      const lesson = plan.lessons.find((l) => l.slug === node.metadata.lessonSlug)!;
      if (lesson.lessonType === "summative_mastery")
        expect(node.description).toBe(lesson.learningObjectives.join(" "));
      expect(node.description).not.toMatch(
        /artifact described in the lesson|Goal Seek|Excel Tables/,
      );
      const mapped = activities.filter((a) => a.nodeId === node.id);
      if (node.kind !== "skill") {
        expect(mapped).toHaveLength(0);
        continue;
      }
      const independent = lesson.activities.find(
        (a) =>
          a.key === mapped.find((row) => row.mode === "independent_practice")?.stableActivityId,
      )!;
      expect(bp.workedExampleSpec?.steps.length).toBeGreaterThan(0);
      expect(bp.guidedPracticeSpec?.checksPerStep.length).toBeGreaterThan(0);
      expect(bp.rendererModeMap.independentPractice).toBe(independent.componentKey);
      expect(bp.independentPracticeSpec?.answerSchema.activityId).toBe(independent.key);
      if (independent.props.teacherReview) {
        expect(bp.independentPracticeSpec?.gradingRules.map((r) => r.partId)).toEqual(
          (independent.props.rubric as { id: string }[]).map((r) => r.id),
        );
      }
      expect(mapped.map((a) => a.mode).sort()).toEqual([
        independent.componentKey === "accounting-equation-event" ? "worked_example" : "assessment",
        "guided_practice",
        "independent_practice",
      ].sort());
    }
  });
});

describe("Teacher diagnosis from the submitted formulas", () => {
  const { lessons } = buildPublishedCurriculumManifest();
  it.each([
    ["unit-6-lesson-8", "B18", "=B6+B8", ["B18"], "B23", "6.6"],
    ["unit-7-lesson-9", "B13", "=B6/B11", ["B13"], "E28", "7.5"],
    ["unit-8-lesson-4", "B9", "=B1+B2-B3+B4+B5", ["B9", "B12"], "B10", "3.4"],
    ["unit-8-lesson-1", "B4", "=2430", ["B4"], "B3", "8.1"],
  ] as const)(
    "isolates the evidence for %s at %s",
    (slug, cell, formula, failed, retained, review) => {
      const activity = lessons
        .find((l) => l.slug === slug)!
        .activities.find((a) => a.props.teacherReview)!;
      const config = spreadsheetActivityPropsSchemas["spreadsheet-evaluator"].parse(activity.props);
      const data = structuredClone(config.initialData!);
      for (const target of config.targetCells) {
        const { row, col } = a1ToCoordinates(target.cell);
        data[row][col].value =
          target.cell === cell ? formula : (target.expectedFormula ?? target.expectedValue);
      }
      const result = validateSubmission(data, config.targetCells, config.sheets);
      expect(result.feedback.filter((c) => !c.isCorrect).map((c) => c.cell)).toEqual(failed);
      expect(result.feedback.find((c) => c.cell === retained)?.isCorrect).toBe(true);
      const rule = config.rubric!.find((rule) => rule.cells.includes(cell))!;
      expect(rule.cells).not.toContain(retained);
      expect(getOuterFringe(state, graph).map((row) => row.nodeId)).toContain(id(review));
    },
  );

  it("keeps investor evidence separate from payroll and the live defense", () => {
    const project = lessons.find((l) => l.slug === "capstone-investor-ready-plan")!;
    const config = spreadsheetActivityPropsSchemas["spreadsheet-evaluator"].parse(
      project.activities[0].props,
    );
    expect(config.rubric!.find((rule) => rule.id === "tour")?.description).toContain(
      "Leave live performance to the teacher",
    );
    expect(config.rubric!.some((rule) => /payroll/i.test(rule.description))).toBe(false);
    expect(config.rubric!.find((rule) => rule.id === "evidence")?.cells).toEqual(["B44", "B48"]);
  });
});
