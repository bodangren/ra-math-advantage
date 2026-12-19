import { describe, it, expect } from "vitest";
import { buildPublishedCurriculumSeedPlan } from "@/lib/curriculum/published-manifest";
import { unitAssessments } from "@/lib/curriculum/unit-assessments";
import nodes from "@/curriculum/skill-graph/nodes.json";
import edges from "@/curriculum/skill-graph/edges.json";
import blueprints from "@/curriculum/skill-graph/blueprints.json";
import projection from "@/curriculum/skill-graph/projection/practice-v1-activity-map.json";

const { lessons } = buildPublishedCurriculumSeedPlan();
const tasks = lessons.filter((lesson) => lesson.lessonType !== "core_instruction");

describe("Business Math assessment and prerequisite boundaries", () => {
  it.each(tasks)("keeps $slug as a task without aggregate credit", (lesson) => {
    const node = nodes.nodes.find((n) => n.metadata.lessonSlug === lesson.slug)!;
    expect(node.kind).toBe("task_blueprint");
    expect(lesson.activities.length).toBeGreaterThan(0);
    expect(edges.edges.filter((e) => e.from === node.id || e.to === node.id)).toEqual([]);
    expect(projection.activities.filter((a) => a.nodeId === node.id)).toEqual([]);
    const blueprint = blueprints.blueprints.find((b) => b.nodeId === node.id)!;
    expect(blueprint.metadata.activityIds).toEqual([]);
    expect(blueprint.metadata.lessonVersion).toBe(lesson.version.version);
  });

  it.each([2, 3, 4, 5, 6, 7, 8])("publishes fresh independent checks for unit %i", (unit) => {
    const lesson = lessons.find((l) => l.unitNumber === unit && l.orderIndex === 11)!;
    const quiz = lesson.activities.find((a) => a.key.endsWith("-mastery"))!;
    expect(lesson.version.version).toBeGreaterThan(2);
    expect(quiz.props.questions).toEqual(
      unitAssessments[unit].map(({ text, answer }, i) => ({
        id: "q" + (i + 1),
        type: "short-answer",
        text,
        correctAnswer: answer,
      })),
    );
    expect(quiz.gradingConfig).toMatchObject({ maxAttempts: 2, passingScore: 80 });
  });

  it("requires an earlier operation only when the target depends on it", () => {
    const inputs = (target: string) =>
      edges.edges
        .filter((e) => e.to === "math.bm2.skill." + target)
        .map((e) => e.from.replace("math.bm2.skill.", ""));
    expect(inputs("1.4")).toEqual(["1.2"]);
    expect(inputs("2.3")).toEqual(["2.1"]);
    expect(inputs("4.7")).toEqual(["4.5"]);
    for (const label of ["2.2", "4.1", "5.1", "6.1", "7.1", "7.6", "8.1"]) {
      expect(inputs(label), label).toEqual([]);
    }
    expect(
      edges.edges.every((edge) => !edge.rationale.includes("The learner uses this prerequisite")),
    ).toBe(true);
  });
});
