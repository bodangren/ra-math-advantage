import fs from "node:fs";
import { describe, expect, it } from "vitest";

const read = (file: string) => fs.readFileSync("curriculum/precalc/" + file, "utf8");
const topic = read("topics/unit-2-topic-2.6.md");
const lesson = read("modules/unit-02-exponential-logarithmic/lesson-2-6/lesson.md");
const sections = lesson
  .split(/^## .+\n\n### Section: text\n\n/gm)
  .slice(1)
  .map((s) => s.trim());
const skill = "math.precalc.skill.2.6.validate-function-models-with-residual-analysis";

describe("Topic 2.6 construction and validation", () => {
  it("assigns the two periods to separate CED objectives", () => {
    const plan = read("unit-2-class-period-plan.md");
    const { periods } = JSON.parse(read("implementation/class-period-packages/unit-2.json"));
    for (const [period, objective, verb] of [
      [13, "2.6.A", "Construct"],
      [14, "2.6.B", "Validate"],
    ] as const) {
      expect(topic).toContain(`LO ${objective}: ${verb}`);
      expect(topic).toContain(`EK ${objective}.1`);
      expect(topic).toContain(`EK ${objective}.2`);
      expect(plan.split("\n").find((line) => line.startsWith(`| ${period} |`))).toContain(
        objective,
      );
      expect(periods[period - 1]).toMatchObject({
        cedTopic: { id: "2.6" },
        competencyTarget: {
          learningObjectiveFamily: objective,
          essentialKnowledgeFamily: objective + ".*",
        },
        dailyPhases: { independentPractice: expect.stringContaining(verb) },
      });
    }
    expect(topic).not.toContain("2.6.A.3");
    const { activities } = JSON.parse(read("implementation/practice-v1/activity-map.json"));
    expect(activities.find((a: { cedTopicId: string }) => a.cedTopicId === "2.6")).toMatchObject({
      gradingConfig: { learningObjectiveFamily: "2.6.B", essentialKnowledgeFamily: "2.6.B.*" },
    });
  });

  it("checks residuals for a fitted regression with non-unit input steps", () => {
    const values = [11, 8.2, 5, 2.3, -1];
    expect(sections[5]).toContain(values.join(", "));
    expect(sections[5]).toContain("11.08 - 1.495x");
    const residuals = values.map((y, i) => Number((y - (11.08 - 1.495 * 2 * i)).toFixed(2)));
    expect(topic).toContain(residuals.join(", "));
  });

  it.each([
    { phase: 3, values: [8, 12, 18, 27.2, 40.4, 60.6, 91.3] },
    { phase: 4, values: [4, 6, 9, 13.2, 18.1, 23.8, 31.1] },
    { phase: 5, values: [16, 20, 25, 29.4, 34.2, 38.3, 42.9] },
  ])(
    "checks each model against the reserved measurements in section $phase",
    ({ phase, values }) => {
      const section = sections[phase];
      const key = phase === 3 ? section : topic;
      expect(section).toContain(values.join(", "));
      expect(section).toMatch(/linear, quadratic, and exponential/i);
      expect(section).toMatch(/residual/i);
      const [start, middle, end] = values;
      const slope = (end - start) / 2;
      const a = (end - 2 * middle + start) / 2;
      const factor = Math.sqrt(end / start);
      for (const [name, predict] of [
        ["L", (x: number) => start + slope * x],
        ["Q", (x: number) => start + (middle - start - a) * x + a * x ** 2],
        ["E", (x: number) => start * factor ** x],
      ] as const) {
        const errors = values.slice(3).map((y, i) => Number((y - predict(i + 3)).toFixed(8)));
        expect(key).toContain(`| $${name}$ | ${errors.join(" | ")} |`);
      }
      if (phase !== 3) expect(section).not.toContain("| $L$ |");
    },
  );

  it("keeps the seed and the two teacher-reviewed draft activities in sync", () => {
    const seed = fs.readFileSync("convex/seed/precalc/seed_lesson_2_6.ts", "utf8");
    expect(sections).toHaveLength(7);
    expect(
      [...seed.matchAll(/markdown:\s*("(?:\\.|[^"\\])*")/g)].map((m) => JSON.parse(m[1])),
    ).toEqual(sections);
    const { blueprints } = JSON.parse(read("skill-graph/blueprints.json"));
    expect(blueprints.find((b: { nodeId: string }) => b.nodeId === skill)).toMatchObject({
      reviewStatus: "draft",
      metadata: { grading: "teacher-reviewed" },
      workedExampleSpec: { rendererProps: { content: sections[3] } },
      guidedPracticeSpec: { rendererProps: { content: sections[4] } },
    });
    const { activities } = JSON.parse(read("skill-graph/projection/practice-v1-activity-map.json"));
    expect(activities.filter((a: { nodeId: string }) => a.nodeId === skill)).toMatchObject([
      { mode: "worked_example", props: { content: sections[3] }, srsEligible: false },
      { mode: "guided_practice", props: { content: sections[4] }, srsEligible: false },
    ]);
  });
});
