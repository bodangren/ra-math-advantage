import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import checks from "@/curriculum/im3/practice-test-checks.json";
import { getModuleConfig, getRegisteredModules } from "@/lib/practice-tests/modules";
import module2 from "@/lib/practice-tests/modules/module-2";
import module3 from "@/lib/practice-tests/modules/module-3";
it("keys the remainder using substitution at the divisor zero", () => {
  const q = module2.questions.find((q) => q.id === "m2-l4-q3")!;
  const x = -3;
  expect(Number(q.correctAnswer)).toBe(2 * x ** 3 + 5 * x ** 2 - 4 * x - 10);
});
it("keys the parameter that makes x + 1 a factor", () => {
  const q = module3.questions.find((q) => q.id === "m3-l4-q3")!;
  const k = Number(q.correctAnswer);
  expect(2 * (-1) ** 3 + k * (-1) ** 2 - 5 * -1 + 1).toBe(0);
});
it("offers only one correct factor in the factor question", () => {
  const q = module3.questions.find((q) => q.id === "m3-l4-q4")!;
  const valid = [q.correctAnswer, ...q.distractors].filter((answer) => {
    const m = answer.match(/^\(x ([+-]) (\d+)\)$/)!;
    const root = Number(m[2]) * (m[1] === "+" ? -1 : 1);
    return root ** 3 - 3 * root ** 2 - 4 * root + 12 === 0;
  });
  expect(valid).toEqual([q.correctAnswer]);
});

it("derives practice-test totals from answers and rejects repeated questions", async () => {
  const { gradePracticeTest } = await import("@/lib/practice-tests/question-banks");
  const q = module2.questions[0];
  const answers = [{ questionId: q.id, answer: q.correctAnswer }];
  expect(gradePracticeTest(2, answers)).toMatchObject({
    score: 1,
    questionCount: 1,
    perLessonBreakdown: [expect.objectContaining({ correct: 1, total: 1 })],
  });
  expect(() => gradePracticeTest(2, [...answers, ...answers])).toThrow();
  expect(() => gradePracticeTest(3, answers)).toThrow();
});

function question(id: string) {
  const bank = getModuleConfig(Number(id[1]))!;
  const item = bank.questions.find((q) => q.id === id);
  if (!item) throw new Error(`Missing question ${id}`);
  return item;
}

it("uses only scheduled objectives from the question's own lesson", () => {
  for (const number of getRegisteredModules()) {
    const file = `curriculum/im3/implementation/class-period-packages/module-${number}.json`;
    const { periods } = JSON.parse(readFileSync(file, "utf8")) as {
      periods: {
        dayType: string;
        sourceLesson: string;
        objectiveCode?: string;
        embeddedObjectives?: string[];
      }[];
    };
    for (const item of getModuleConfig(number)!.questions) {
      for (const code of item.objectiveTags) {
        expect(
          periods.some(
            (row) =>
              row.dayType === "instruction" &&
              "lesson-" + row.sourceLesson === item.lessonId &&
              (row.objectiveCode === code || row.embeddedObjectives?.includes(code)),
          ),
          item.id,
        ).toBe(true);
      }
    }
  }
});

it.each([
  ["m1-l3-q4", "1g"],
  ["m1-l4-q1-v2", "1i"],
  ["m1-l5-q1", "1l"],
  ["m1-l7-q3-v2", "1r"],
  ["m1-l8-q1-v2", "1u"],
  ["m1-l6-q1", "1n"],
  ["m1-l6-q3", "1o"],
  ["m2-l3-q3", "2f"],
  ["m3-l4-q2", "3f"],
  ["m4-l4-q4", "4h"],
  ["m5-l2-q1", "5c"],
  ["m5-l2-q3", "5d"],
  ["m5-l5-q1", "5h"],
  ["m5-l5-q3", "5h"],
  ["m6-l2-q3", "6d"],
  ["m6-l5-q2-v2", "6j"],
  ["m7-l5-q1", "7i"],
  ["m7-l5-q2", "7j"],
  ["m8-l2-q1-v2", "8c"],
  ["m8-l2-q4-v2", "8d"],
  ["m8-l3-q3-v2", "8e"],
  ["m9-l5-q2", "9j"],
  ["m9-l5-q4", "9k"],
])("identifies the particular lesson objective in %s", (id, code) => {
  expect(question(id).objectiveTags).toEqual([code]);
});

it.each([
  "m1-l2-q4", // A y-intercept does not interpret a root.
  "m1-l7-q4", // The response does not require a graph.
  "m2-l4-q4", // The given remainder does not require division.
  "m3-l3-q4", // Recognizing an identity does not prove it.
  "m5-l3-q1", // Recalling e does not analyze an expression.
  "m5-l5-q2", // The doubling pattern is given. The question checks the time conversion.
  "m6-l5-q1", // The equation has no growth model.
  "m8-l3-q2-v2", // The question stops at the variance.
  "m9-l7-q3", // A range does not give a particular angle.
])("leaves supporting question %s without a direct objective", (id) => {
  expect(question(id).objectiveTags).toEqual([]);
});

it("keeps all 208 questions attached to the lesson shown in the score report", () => {
  const ids = new Set<string>();
  const prompts = new Set<string>();
  for (const number of getRegisteredModules()) {
    const bank = getModuleConfig(number)!;
    for (const lesson of bank.lessons) {
      const items = bank.questions.filter((q) => q.lessonId === lesson.lessonId);
      expect(items).toHaveLength(4);
      for (const item of items) {
        expect(item.lessonTitle, item.id).toBe(lesson.title);
        expect(new Set([item.correctAnswer, ...item.distractors]).size, item.id).toBe(4);
        expect(item.explanation, item.id).not.toMatch(/\b(first|second|third|fourth) option/i);
        ids.add(item.id);
        prompts.add(item.prompt);
      }
    }
  }
  expect(ids.size).toBe(208);
  expect(prompts.size).toBe(208);
});

it("defines simple random samples and gives the systematic sample a random start", () => {
  expect(question("m8-l1-q1").explanation).toMatch(/every group of 100/i);
  expect(question("m8-l1-q2").prompt).toMatch(/random/i);
});

it("compares experimental and theoretical probabilities and models a random event", () => {
  const spinner = question("m8-l2-q1-v2");
  expect(spinner.prompt).toMatch(/3 of 10.*32.*80/);
  expect(spinner.correctAnswer).toBe(`${(32 / 80 - 3 / 10).toFixed(2)} higher`);
  const simulation = question("m8-l2-q2-v2");
  expect(simulation.prompt).toMatch(/15%.*1 through 100/);
  const valid = [simulation.correctAnswer, ...simulation.distractors].filter((range) => {
    const [low, high] = range.split(" through ").map(Number);
    return high - low + 1 === 15;
  });
  expect(valid).toEqual([simulation.correctAnswer]);
  const trial = question("m8-l2-q3-v2");
  const digits = [4, 8, 6, 1, 5, 2, 7, 9, 4, 3];
  expect(trial.prompt).toContain(digits.join(", "));
  expect(Number(trial.correctAnswer)).toBe(digits.filter((n) => n <= 4).length / digits.length);
  const result = question("m8-l2-q4-v2");
  expect(result.prompt).toMatch(/4 to 16.*outside/);
  expect(
    [result.correctAnswer, ...result.distractors].map(Number).filter((n) => n < 4 || n > 16),
  ).toEqual([20]);
  expect(result.correctAnswer).toBe("20");
});

it("finds population statistics using every value and the population divisor", () => {
  const mean = (values: number[]) => values.reduce((s, x) => s + x, 0) / values.length;
  const variance = (values: number[]) => mean(values.map((x) => (x - mean(values)) ** 2));
  const sd = (values: number[]) => Math.sqrt(variance(values));
  const center = question("m8-l3-q1-v2");
  expect(center.prompt).toMatch(/2, 4, 6, 8.*4, 7, 10/);
  expect(center.correctAnswer).toBe(`A = ${mean([2, 4, 6, 8])} and B = ${mean([4, 7, 10])}`);
  const spread = question("m8-l3-q2-v2");
  expect(spread.prompt).toContain("3, 5, 7, 9");
  expect(Number(spread.correctAnswer)).toBe(variance([3, 5, 7, 9]));
  const deviation = question("m8-l3-q3-v2");
  expect(deviation.prompt).toContain("3, 3, 9, 9");
  expect(Number(deviation.correctAnswer)).toBe(sd([3, 3, 9, 9]));
  const compare = question("m8-l3-q4-v2");
  const a = [4, 4, 8, 8];
  const b = [2, 2, 10, 10];
  expect(compare.prompt).toMatch(/4, 4, 8, 8.*2, 2, 10, 10/);
  expect(mean(a)).toBe(mean(b));
  expect(sd(b)).toBe(2 * sd(a));
  expect(compare.correctAnswer).toBe("Same mean. B has twice the standard deviation of A.");
});

it("uses approximate normal tails and holds other margin of error inputs fixed", () => {
  expect(question("m8-l4-q3").explanation).toMatch(/about 95%/i);
  expect(question("m8-l5-q1").prompt).toContain("percentage points");
  for (const id of ["m8-l5-q3", "m8-l5-q4"]) {
    expect(question(id).prompt).toMatch(/same confidence level/i);
    expect(question(id).explanation).toContain("\\sqrt");
  }
});

it("uses the actual quadratic when guiding a student after a wrong answer", () => {
  expect(question("m1-l2-q2").explanation).toContain("(x - 1)(x - 3)");
  expect(question("m1-l4-q4").prompt).toContain("\\pm 4");
  expect(question("m1-l5-q1").explanation).toContain("(x + 3)^2 - 9");
  expect(question("m1-l5-q4").prompt).toMatch(/divide.*both sides/i);
  expect(question("m1-l5-q4").explanation).not.toContain("must be 1");
  expect(question("m1-l6-q2").distractors).not.toContain("Two complex solutions");
  expect(question("m1-l7-q4").explanation).toContain("|x| < 4");
});

it.each([
  ["m1-l3-q4", "±√9"],
  ["m1-l4-q3", "(x + 1)(2x + 3)"],
  ["m1-l7-q1", "x > -1 and x < 5"],
  ["m3-l5-q2", "(x - 2)(x + 1)(x^2 - 2x + 2)"],
  ["m4-l5-q3", "√18"],
  ["m4-l5-q4", "(5√2)/√4"],
  ["m6-l5-q4", "Compound interest"],
  ["m7-l1-q1", "36x^2y / 6xy"],
  ["m7-l1-q3", "(x^2 - 9) / (2x - 6)"],
  ["m9-l4-q4", "y = 4 + sin(x)"],
  ["m9-l5-q4", "y = cot(x)"],
  ["m9-l6-q4", "Shift down 1 unit and reflect over x-axis"],
])("removes equivalent, repeated or overlapping choices in %s", (id, duplicate) => {
  expect(question(id).distractors).not.toContain(duplicate);
});

it("uses a graph sign change to locate a zero and specifies real coefficients", () => {
  const graph = question("m2-l2-q2-v2");
  expect(graph.prompt).toContain("(-1, 2), (0, -3)");
  expect(graph.correctAnswer).toBe("−1 and 0");
  expect(graph.explanation).toMatch(/continuous/i);
  expect(question("m2-l2-q3").explanation).toMatch(/even degree/);
  expect(question("m2-l2-q4").prompt).toMatch(/real coefficients/);
  expect(question("m2-l4-q2").prompt).toMatch(/zero.*c/);
});

it("states the solution set and counts roots with multiplicity", () => {
  expect(question("m3-l2-q3").prompt).toContain("real");
  expect(question("m3-l5-q3").prompt).toMatch(/multiplicity/i);
  expect(question("m3-l5-q3").distractors).not.toContain("At most 5");
  for (const id of ["m3-l5-q2", "m3-l5-q4"]) {
    expect(question(id).explanation).toMatch(/nonreal/i);
  }
});

it("requires an inverse and accepts the only point on the cube root graph", () => {
  expect(question("m4-l2-q3").prompt).toMatch(/one-to-one/);
  expect(question("m4-l3-q4").prompt).toContain("x > 0");
  const item = question("m4-l4-q4");
  const points = [item.correctAnswer, ...item.distractors].filter((point) => {
    const [x, y] = point.slice(1, -1).split(",").map(Number);
    return (y - 2) ** 3 === x;
  });
  expect(points).toEqual([item.correctAnswer]);
});

it("identifies a common base, graphs the natural exponential and sums a finite series", () => {
  expect(question("m5-l2-q4").prompt).toMatch(/same base/);
  const graph = question("m5-l3-q3-v2");
  expect(graph.prompt).toContain("e^x + 4");
  expect(graph.correctAnswer).toBe("It shifts up 4 units");
  const sum = question("m5-l4-q4-v2");
  expect(sum.prompt).toMatch(/48.*1\/2.*first five/);
  expect(Number(sum.correctAnswer)).toBe(48 + 24 + 12 + 6 + 3);
});

it("preserves logarithm domains, uses a change of base and applies exponential decay", () => {
  expect(question("m6-l2-q1").prompt).toMatch(/x > 0.*y > 0/);
  expect(question("m6-l2-q3").prompt).toMatch(/x > 0.*y > 0/);
  const base = question("m6-l3-q4-v2");
  expect(base.prompt).toContain("log_3(11)");
  expect(base.correctAnswer).toBe("log(11)/log(3)");
  expect(3 ** (Math.log10(11) / Math.log10(3))).toBeCloseTo(11);
  expect(question("m6-l4-q2").explanation).toMatch(/exponential.*inverse/i);
  const decay = question("m6-l5-q2-v2");
  expect(decay.prompt).toMatch(/320.*6 days.*40/);
  expect(decay.correctAnswer).toBe("After 18 days");
  expect(320 * 0.5 ** (18 / 6)).toBe(40);
});

it("preserves exclusions in rational expressions and distinguishes holes from poles", () => {
  expect(question("m7-l1-q1").prompt).toMatch(/x \\ne 0.*y \\ne 0/);
  expect(question("m7-l1-q2").explanation).toMatch(/-2.*zero divisor|divisor.*-2/);
  expect(question("m7-l1-q3").prompt).toMatch(/-2.*3/);
  expect(question("m7-l1-q4").prompt).toMatch(/multiplication/);
  expect(question("m7-l2-q3").explanation).toContain("x \\ne 4");
  expect(question("m7-l4-q4").correctAnswer).toMatch(/reduced denominator.*nonzero/i);
  expect(question("m7-l6-q3").explanation).toMatch(/x \\ne 0.*x \\ne -1/);
});

it("uses one complete cycle in Lesson 9.3 before frequency scaling in Lesson 9.4", () => {
  const item = question("m9-l3-q1-v2");
  expect(item.lessonId).toBe("lesson-9-3");
  expect(item.prompt).toMatch(/one complete cycle.*x=-3.*x=8/);
  expect(Number(item.correctAnswer)).toBe(8 - -3);
  expect(item.objectiveTags).toEqual([]);
  expect(getModuleConfig(9)!.questions.some((q) => q.id === "m9-l3-q1")).toBe(false);
  const check = checks[item.id as keyof typeof checks];
  expect(check.prompt).toMatch(/horizontal distance.*x=-2.*x=5/);
  expect(check.correctAnswer).toBe("5 − (−2)");
  expect(check.distractor).toBe("5 − 2");
});

it("distinguishes period from a repeat and accounts for vertical translations", () => {
  expect(question("m9-l4-q4").explanation).toMatch(/midline/);
  expect(question("m9-l5-q1").prompt).toMatch(/least positive/);
  expect(question("m9-l5-q3").explanation).toMatch(/nonzero/);
});

it("distinguishes a binomial coefficient from the coefficient of the expanded term", () => {
  const middle = question("m2-l5-q4");
  expect(middle.explanation).toMatch(/binomial coefficient is 6/i);
  expect(middle.correctAnswer).toBe("24x^2");
});

it("separates same-base rewriting and model choice from similar exponential prompts", () => {
  expect(question("m5-l2-q4").prompt).toMatch(/left side unchanged/i);
  expect(question("m5-l5-q1").prompt).toMatch(/equal.*20, 30, 45/);
  expect(question("m5-l5-q1").explanation).toMatch(/1\.5/);
  expect(question("m6-l4-q2").prompt).toContain("\\ln(e^2 \\cdot e^3)");
  expect(Number(question("m6-l4-q2").correctAnswer)).toBe(2 + 3);
});

it("checks both numerator and denominator before reporting intercepts or asymptotes", () => {
  expect(question("m7-l4-q1").explanation).toContain("5 + 2 = 7");
  expect(question("m7-l4-q3").explanation).toContain("4 + 1 = 5");
  expect(question("m7-l3-q4").explanation).toContain("xy = 1");
});

it("checks the zero product, feasible time and common outputs in Module 1", () => {
  expect(question("m1-l4-q1-v2").correctAnswer).toBe("x = −3 or x = 4");
  expect(question("m1-l7-q3-v2").correctAnswer).toBe(
    "From launch through 5 seconds, including both times.",
  );
  expect(question("m1-l8-q1-v2").correctAnswer).toBe(
    "At 2 seconds both heights are 6 m. At 4 seconds both are 8 m.",
  );
});
