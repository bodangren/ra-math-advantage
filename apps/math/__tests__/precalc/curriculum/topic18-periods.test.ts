import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(`curriculum/precalc/${path}`, "utf8");
const notes = read("topics/unit-1-topic-1.8.md");
const plan = read("unit-1-class-period-plan.md");
const { periods } = JSON.parse(read("implementation/class-period-packages/unit-1.json")) as {
  periods: {
    period: number;
    cedTopic: { id: string };
    competencyTarget: { learningObjectiveFamily: string };
    dailyPhases: Record<string, string>;
  }[];
};
const topicPeriods = periods.filter(({ cedTopic }) => cedTopic?.id === "1.8");
const gradedProblem = "(x²−9)/(x²−2x−15)";

describe("Topic 1.8 teacher notes and class periods", () => {
  it("teaches the real-zero objective and the two essential knowledge statements", () => {
    expect(notes).toContain("LO 1.8.A: Determine the zeros of rational functions.");
    expect(notes).toContain("Check real zeros in the original domain.");
    expect(notes.match(/EK 1\.8\.A\.\d+/g)).toEqual(["EK 1.8.A.1", "EK 1.8.A.2"]);
    expect(notes).toMatch(/EK 1\.8\.A\.1:.*domain/);
    expect(notes).toMatch(/EK 1\.8\.A\.2:.*vertical asymptotes.*intervals/);
    expect(topicPeriods.map(({ period }) => period)).toEqual([25, 26, 27]);
    for (const { period, competencyTarget, dailyPhases } of topicPeriods) {
      expect(competencyTarget.learningObjectiveFamily).toBe("1.8.A");
      expect(plan.split("\n").find((line) => line.startsWith(`| ${period} |`))).toContain("1.8.A");
      expect(Object.values(dailyPhases).join(" ")).not.toContain("1.8.A.3");
    }
  });

  it.each([
    [25, "(x−2)/((x+6)(x−3)) ≥ 0", "−, +, −, +", "(−6, 2] ∪ (3, ∞)"],
    [26, "(x²−4)/(x²−10x+25) < 0", "+, −, +, +", "(−2, 2)"],
    [27, "((x−1)(x+2)²)/(x−2) ≥ 0", "+, +, −, +", "(−∞, 1] ∪ (2, ∞)"],
  ])(
    "uses the correct interval signs and solution in period %i",
    (period, expression, signs, solution) => {
      const examples = topicPeriods.find((entry) => entry.period === period)?.dailyPhases
        .scaffoldedExamples;
      for (const source of [notes, examples]) {
        expect(source).toContain(expression);
        expect(source).toContain(`signs are ${signs}`);
        expect(source).toContain(`solution is ${solution}`);
      }
    },
  );

  it("models cancellation on the original domain with a different graded problem", () => {
    const originalExample = "(x²−25)/(x²+x−30)";
    const [notesBeforeIndependent, notesIndependent] = notes.split(
      "## Independent Practice Description",
    );
    const { dailyPhases } = topicPeriods[1];
    const periodPlan = plan.split("\n").find((line) => line.startsWith("| 26 |"));
    for (const worked of [notesBeforeIndependent, dailyPhases.scaffoldedExamples]) {
      expect(worked).toContain(originalExample);
      expect(worked).toContain("Exclude −6 and 5");
      expect(worked).toContain("only zero is −5");
      expect(worked).not.toContain(gradedProblem);
    }
    expect(periodPlan).toContain(originalExample);
    expect(dailyPhases.guidedPractice).toContain("(3x²+x−2)/((x−1)(x+5))");
    expect(dailyPhases.guidedPractice).not.toContain(gradedProblem);
    expect(dailyPhases.independentPractice).toContain(gradedProblem);
    expect(notesIndependent).toContain(gradedProblem);
    expect(notesIndependent).not.toMatch(/zero (?:at x =|is) 3/);
  });

  it("keeps the squared denominator undefined at 1 and retains each graded prompt", () => {
    const phases = topicPeriods.map(({ dailyPhases }) => dailyPhases);
    for (const content of [notes, phases[2].guidedPractice]) {
      expect(content).toContain("1/(x−1)² ≤ 0");
      expect(content).toContain("undefined at x = 1");
      expect(content).toContain("solution is ∅");
    }
    expect(phases.map(({ independentPractice }) => independentPractice)).toMatchObject([
      expect.stringContaining("(2x)/(x+1) < 0"),
      expect.stringContaining(gradedProblem),
      expect.stringContaining("(x+4)/(x−2) ≤ 0"),
    ]);
    expect(phases[2].exitEvidence).not.toContain("(x+4)/(x−2) ≤ 0");
  });
});
