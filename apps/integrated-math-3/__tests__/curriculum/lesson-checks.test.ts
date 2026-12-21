import { describe, expect, it } from "vitest";
import { lessonChecks } from "../../lib/lesson-checks";

const stages = ["entry", "step", "retry", "returnTask"] as const;

describe("Integrated Math 3 optional lesson checks", () => {
  it("covers the 15 earlier steps at their first lesson, including both uses of function evaluation", () => {
    const placements = Object.entries(lessonChecks).map(([lesson, checks]) => [
      lesson,
      checks.map((check) => check.earlierLesson),
    ]);
    expect(Object.fromEntries(placements)).toEqual({
      "1.1": ["Integrated Math 2, Lesson 8.1", "Integrated Math 1, Lesson 4.2"],
      "1.5": ["Integrated Math 2, Lesson 12.5"],
      "1.6": ["Integrated Math 2, Lesson 12.6"],
      "3.4": ["Integrated Math 1, Lesson 3.2"],
      "4.1": ["Integrated Math 2, Lesson 12.9"],
      "4.2": ["Integrated Math 2, Lesson 12.9"],
      "4.3": ["Integrated Math 2, Lesson 10.4", "Integrated Math 2, Lesson 10.5"],
      "4.5": ["Integrated Math 2, Lesson 10.6", "Integrated Math 2, Lesson 10.6"],
      "7.3": ["Integrated Math 1, Lesson 3.2"],
      "8.1": ["Integrated Math 1, Lesson 9.3", "Integrated Math 1, Lesson 9.3"],
      "9.2": ["Integrated Math 2, Lesson 4.5"],
    });
  });

  it("offers four distinct problems per check with one selectable answer and worked feedback", () => {
    const checks = Object.values(lessonChecks).flat();
    expect(new Set(checks.map((check) => check.title.trim())).size).toBe(15);
    const questions = checks.flatMap((check) => stages.map((stage) => check[stage]));
    expect(new Set(questions.map(({ prompt }) => prompt.trim())).size).toBe(60);
    for (const { prompt, choices, answer, explanation } of questions) {
      expect(prompt).not.toMatch(/hint|integrated math|worksheet|see above/i);
      expect([3, 4]).toContain(choices.length);
      expect(new Set(choices.map((choice) => choice.trim())).size).toBe(choices.length);
      expect(choices).toContain(answer);
      expect(explanation.trim().length).toBeGreaterThan(20);
      expect(explanation).not.toBe(answer);
    }
  });

  it("uses only feasible times and preserves the order of each signed rate", () => {
    const [flight, rate] = lessonChecks["1.1"];
    expect(flight.entry.answer).toBe("[0, 3] and [0, 20]");
    expect(flight.returnTask.answer).toBe("[0, 7] and [0, 80]");
    expect(rate.entry.answer).toBe("−4 and −3.9");
    expect(rate.returnTask.answer).toBe("5 and 5.2");
  });

  it("keeps nonreal roots distinct from irrational real roots", () => {
    const [square] = lessonChecks["1.5"];
    const [classify] = lessonChecks["1.6"];
    expect(square.entry.answer).toContain("4 ± 3i");
    expect(square.returnTask.answer).toContain("−5 ± 2i");
    expect(square.step.answer).toBe(String((14 / 2) ** 2));
    expect(square.retry.answer).toBe(String((-18 / 2) ** 2));
    expect(classify.entry.answer).toContain("40, two irrational real roots");
    expect(classify.returnTask.answer).toContain("−15, two nonreal roots");
  });

  it("retains zero coefficients, quotient exclusions and undefined table entries", () => {
    const [synthetic] = lessonChecks["3.4"];
    const [functions] = lessonChecks["4.1"];
    const [branches] = lessonChecks["7.3"];
    expect(synthetic.entry.answer).toBe("2, −4, 5, −6");
    expect(synthetic.returnTask.answer).toBe("−1, −1, −3, −18");
    expect(functions.entry.answer).toContain("x ≠ 3");
    expect(functions.returnTask.answer).toContain("x ≠ −4");
    expect(branches.entry.answer).toContain("−3, −7, undefined, 5, 1");
    expect(branches.returnTask.answer).toContain("4, 10, undefined, −6, 0");
  });

  it("checks both orders and restricts the square before the inverse return", () => {
    const [inverse] = lessonChecks["4.2"];
    expect(inverse.entry.answer).toBe("x for x ≥ 0, |x| for all real x. No.");
    expect(inverse.step.answer).toBe("24 and 6");
    expect(inverse.retry.answer).toBe("7 and 9");
    expect(inverse.returnTask.prompt).toContain("t ≥ 0");
    expect(inverse.returnTask.answer).toBe("s for s ≥ 1, t for t ≥ 0. Yes.");
  });

  it("separates root index, principal sign, distribution and like radicals", () => {
    const [power, principal] = lessonChecks["4.3"];
    const [distribute, combine] = lessonChecks["4.5"];
    for (const task of [distribute.entry, distribute.step, distribute.retry, distribute.returnTask]){
      expect(task.prompt).toContain(" × (");
    }
    expect(power.entry.answer).toContain("1/25");
    expect(power.returnTask.answer).toContain("1/8");
    expect(principal.entry.answer).toContain("7|x|√2");
    expect(principal.returnTask.answer).toContain("5|t|√3");
    expect(distribute.entry.answer).toBe("10 + 2√3");
    expect(distribute.returnTask.answer).toBe("8 + √5");
    expect(combine.entry.answer).toBe("3√7");
    expect(combine.returnTask.answer).toBe("4√5");
  });

  it("checks wording separately from the sample and distinguishes reciprocal ratios", () => {
    const [wording, selection] = lessonChecks["8.1"];
    expect(wording.step.answer).toMatch(/excellent/);
    expect(wording.retry.answer).toMatch(/waste/);
    expect(selection.entry.answer).toMatch(/convenience/i);
    expect(selection.returnTask.answer).toMatch(/voluntary/i);
    const [triangle] = lessonChecks["9.2"];
    expect(triangle.entry.answer).toBe("21/29, 20/29, 21/20, 29/21, 29/20, 20/21");
    expect(triangle.returnTask.answer).toBe("45/53, 28/53, 45/28, 53/45, 53/28, 28/45");
  });
});
