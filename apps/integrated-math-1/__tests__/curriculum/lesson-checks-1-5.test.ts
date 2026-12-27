// @vitest-environment node
import { expect, it } from "vitest";
import { lessonChecks } from "../../lib/lesson-checks-1-5";

function keys(lesson: string, index = 0) {
  const [module, number] = lesson.split(".");
  const check = lessonChecks[`module-${module}-lesson-${number}`][index];
  return [check.entry, check.step, check.retry, check.returnTask].map((q) => q.answer);
}

it("uses grouping, distribution and substitution before absolute value", () => {
  expect(keys("1.2").map((value) => Number(value.replace("−", "-")))).toEqual([
    4 * (-3) ** 2 - 7,
    21 - (12 / 3) * 2,
    5 * (-2) ** 2 - 6,
    8 - 3 * (-4) ** 2,
  ]);
  expect(keys("1.4")).toEqual(["7 + 1.75 = 8.75", "17", "4.5", "15 − 1.2 = 13.8"]);
  expect(keys("1.5").map((value) => Number(value.replace("−", "-")))).toEqual([
    Math.abs(3 * -5 + 4) - 2,
    2 * -7 + 5,
    6 - (-2) ** 2 * 3,
    4 + 2 * Math.abs(5 * -3 + 8),
  ]);
});

it("checks the equation, its solution and the signs of substituted inputs", () => {
  expect(keys("2.2")).toEqual(["9p = 108, p = $12", "−8", "7", "d − 16 = 39, d = 55 km"]);
  expect(keys("2.3")).toEqual(["x = −5, 4(−5) + 7 = −13", "−17", "21", "x = 6, 3(6 − 4) = 6"]);
  expect(keys("3.2").map((value) => Number(value.replace("−", "-")))).toEqual([
    (-5) ** 2 + 3 * -5 + 4,
    9 - 4 * -2,
    2 * (-6) ** 2 + -6,
    7 - (-3) ** 2 + 4 * -3,
  ]);
});

it("checks the selected equations against both given points", () => {
  const pairs = [
    [keys("5.1", 1)[0], 1, -3, 6, 7],
    [keys("5.1", 1)[3], -1, 13, 3, -3],
    [keys("5.3", 1)[0], 2, 10, 5, 19],
    [keys("5.3", 1)[1], 1, 6, 4, 0],
    [keys("5.3", 1)[2], -1, -6, 3, 14],
    [keys("5.3", 1)[3], 3, 20, 8, 5],
  ] as const;
  for (const [answer, x1, y1, x2, y2] of pairs) {
    const m = (y2 - y1) / (x2 - x1);
    const b = y1 - m * x1;
    expect(answer).toBe(`y = ${m}x ${b < 0 ? "−" : "+"} ${Math.abs(b)}`.replace("-", "−"));
  }
});

it("distinguishes the rate and initial amount and solves for missing intercepts", () => {
  expect(keys("4.3")).toEqual(["C = 8n + 25", "y = −6x + 11", "y = 4x − 9", "M = −5t + 74"]);
  expect(keys("5.1")).toEqual(["y = 4x + 15", "y = 3x − 11", "y = −2x − 8", "y = −3x + 7"]);
  expect(keys("5.1", 1).slice(1, 3)).toEqual(["−3", "1/2"]);
});

it("distinguishes finding a slope from using a known point in point-slope form", () => {
  expect(keys("5.2")).toEqual([
    "H − 46 = −2(t − 3)",
    "y − 8 = 6(x + 3)",
    "y + 1 = −4(x − 5)",
    "S − 70 = 9(w − 4)",
  ]);
  expect(keys("5.2", 1)).toEqual(["y − 5 = −2(x + 3)", "3", "−1/2", "y + 5 = 4(x − 1)"]);
  expect(keys("5.2", 2)).toEqual([
    "y + 7 = 3(x + 2)",
    "y + 8 = 2(x + 4)",
    "y − 9 = −3(x − 7)",
    "y − 6 = −5(x + 1)",
  ]);
});

it("interprets trends without inferring a cause", () => {
  expect(keys("5.3")).toEqual([
    "Taller trees tend to have wider trunks.",
    "Negative",
    "Positive",
    "Longer trips tend to leave less charge.",
  ]);
  expect(keys("5.4")).toEqual([
    "Both counts tend to rise together. A larger crowd could increase both.",
    "A colder day could increase both.",
    "A larger town could have more of both.",
    "The counts are related. More rain could increase both.",
  ]);
});

it("recovers input units and retains all pairs when an output occurs twice", () => {
  expect(keys("5.6")).toEqual([
    "7 hours",
    "Meters in, seconds out",
    "Dollars in, kilograms out",
    "6 minutes",
  ]);
  expect(keys("5.6", 1)).toEqual([
    "No. Add (8, 3).",
    "{(6, −1), (6, 4), (3, 9)}",
    "{(−2, 7), (4, 0), (4, 1)}",
    "Yes. All three pairs are reversed.",
  ]);
});

it("checks an inverse operation before solving and checking the original equation", () => {
  expect(keys("2.3", 1)).toEqual([
    "x = 5, 5(5) − 8 = 17",
    "Subtract 9, m = −7",
    "Multiply by 6, t = −24",
    "x = −8, 3(−8 + 1) = −21",
  ]);
});

it("collects terms on both sides after expanding or clearing denominators", () => {
  expect(keys("2.4")).toEqual(["2x = 20, x = 10", "12", "−2", "2x + 8 = 3x − 3, x = 11"]);
});

it("checks each incorrect entry and return choice without revealing the answer", () => {
  const prompts = new Set<string>();
  for (const check of Object.values(lessonChecks).flat()) {
    for (const task of [check.entry, check.returnTask]) {
      const wrong = task.choices.filter((choice) => choice !== task.answer);
      const hints = task.choiceChecks ?? {};
      expect(Object.keys(hints).sort(), task.prompt).toEqual(wrong.sort());
      for (const choice of wrong) {
        const hint = hints[choice].trim();
        expect(hint, choice).not.toBe("");
        expect(hint).not.toMatch(/[:;]/);
        expect(hint).not.toContain(task.answer);
        expect(prompts.has(hint), hint).toBe(false);
        prompts.add(hint);
      }
    }
  }
  expect(prompts.size).toBe(94);
});

it("separates the sign of a square, the scope of an exponent and a missing power", () => {
  const hints = lessonChecks["module-1-lesson-2"][0].entry.choiceChecks!;
  expect(hints["−43"]).toContain("negative factors");
  expect(hints["137"]).toContain("coefficient");
  expect(hints["−19"]).toContain("exponent");
});

it("distinguishes the overall trend from an exception and checks inverse pairs separately from units", () => {
  const trend = lessonChecks["module-5-lesson-3"][0].entry.choiceChecks!;
  expect(trend["Taller trees tend to have narrower trunks."]).toContain("overall");
  expect(trend["Every taller tree has a wider trunk."]).toContain("5 m and 6 m");
  const [units, pairs] = lessonChecks["module-5-lesson-6"];
  expect(units.entry.choiceChecks!["7 dollars"]).toContain("unit");
  expect(units.entry.choiceChecks!["10 hours"]).toContain("19");
  expect(pairs.entry.choiceChecks!["No. Add (3, 8)."]).toContain("coordinates");
  expect(pairs.entry.choiceChecks!["Yes. Each output needs only one pair."]).toContain("both");
});

it("checks the missed operation without repeating a correct slope, trend or unit", () => {
  const powers = lessonChecks["module-1-lesson-2"][0];
  expect(powers.entry.choicePractice?.["137"].retry.prompt).toMatch(/value of 6 × 3²\?$/);
  const distance = lessonChecks["module-1-lesson-5"][0];
  const [given, points] = lessonChecks["module-5-lesson-1"];
  const [trend, fit] = lessonChecks["module-5-lesson-3"];
  const inverse = lessonChecks["module-5-lesson-6"][0];
  const cases = [
    [powers, "−43", "56", "1.1", (-6) ** 2, (-8) ** 2],
    [powers, "137", "−136", "1.1", 2 * 5 ** 2, 6 * 3 ** 2],
    [distance, "−13", "−10", "1.5", Math.abs(-12), Math.abs(-16)],
    [given, "y = 4x − 1", "y = −3x − 23", "2.2", 9 - (-8), -13 - (-18)],
    [given, "y = 4x + 7", "y = −3x − 8", "4.3", "(0, 6)", "(0, −7)"],
    [points, "y = 2x − 3", "y = −4x + 13", "4.3", "(0, 6)", "(0, −7)"],
    [
      trend,
      "Every taller tree has a wider trunk.",
      "Every longer trip leaves less charge.",
      "5.3",
      "(2, 8) and (3, 7)",
      "(5, 3) and (6, 5)",
    ],
    [fit, "y = 3x + 3", "y = −3x + 30", "5.3", 13 - 2 * 4, 8 - (-2) * 2],
    [inverse, "10 hours", "10.8 minutes", "2.3", (53 - 8) / 5, (39 - 11) / 7],
  ] as const;
  for (const [check, entry, later, source, a, b] of cases) {
    const help = check.entry.choicePractice?.[entry];
    expect(help, entry).toBeDefined();
    expect(help).toBe(check.returnTask.choicePractice?.[later]);
    expect(help!.earlierLesson).toBe("Integrated Math 1, Lesson " + source);
    expect([help!.step.answer, help!.retry.answer]).toEqual([String(a), String(b)]);
  }
  expect(fit.returnTask.choicePractice?.["y = −3x + 20"]).toBe(
    points.entry.choicePractice?.["y = 2x − 3"],
  );
  expect(powers.entry.choicePractice?.["−19"]).toBe(powers.entry.choicePractice?.["−43"]);
  expect(points.entry.choicePractice?.["y = x/2 − 3.5"]).toBeUndefined();
  expect(inverse.returnTask.choicePractice?.["6 meters"]).toBeUndefined();
});

it("binds each alternate pair to an incorrect choice with a matching hint", () => {
  const seen = new Set<string>();
  for (const check of Object.values(lessonChecks).flat()) {
    for (const target of [check.entry, check.returnTask]) {
      for (const [choice, practice] of Object.entries(target.choicePractice ?? {})) {
        expect(target.choices).toContain(choice);
        expect(choice).not.toBe(target.answer);
        expect(target.choiceChecks?.[choice]).toBeTruthy();
        expect(practice.step.prompt).not.toBe(practice.retry.prompt);
        for (const q of [practice.step, practice.retry]) {
          expect(q.choices.filter((c) => c === q.answer)).toHaveLength(1);
          expect(new Set(q.choices).size).toBe(q.choices.length);
          expect(q.explanation.length).toBeGreaterThan(25);
          seen.add(q.prompt);
        }
      }
    }
  }
  expect(seen.size).toBe(20);
});

it("checks the signs, equations, linear models and inverse relations on fresh targets", () => {
  const answers = (id: string) =>
    lessonChecks["module-" + id.replace(".", "-lesson-")].map((c) => c.confirmation?.answer);
  expect(answers("1.2")).toEqual([String(2 * (-6) ** 2 - 11)]);
  expect(answers("1.4")).toEqual(["24 + 1.8 = 25.8", "2a + 18"]);
  expect(answers("1.5")).toEqual([String(3 * Math.abs(4 * -4 + 7) - 5)]);
  expect(answers("2.2")).toEqual(["6p = 102, p = $17"]);
  expect(answers("2.3")).toEqual(["x = −4, 7(−4) + 9 = −19", "x = 3, −5(3 − 7) = 20"]);
  expect(answers("2.4")).toEqual(["5x + 15 = 2x − 9, x = −8"]);
  expect(answers("3.2")).toEqual([String(3 * (-5) ** 2 + 6 * -5 - 8)]);
  expect(answers("4.3")).toEqual(["V = 136 − 8t"]);
  expect(answers("5.1")).toEqual(["y = 5x + 13", "y = −3x + 2"]);
  expect(answers("5.2")).toEqual(["D − 56 = −7(t − 5)", "y − 3 = 5(x − 2)", "y + 4 = −2(x + 3)"]);
  expect(answers("5.3")).toEqual([
    "Higher elevations tend to have lower temperatures.",
    "y = 4x − 3",
  ]);
  expect(answers("5.4")).toEqual(["A larger crowd could increase both counts."]);
  expect(answers("5.6")).toEqual([
    (131 - 23) / 12 + " minutes",
    "No. Replace (−2, 7) with (7, −2).",
  ]);
});

it("checks signed factors, sequence differences and residual subtraction separately", () => {
  expect(keys("1.4", 1)).toEqual(["−3x + 12", "15", "8", "−4t − 10"]);
  const signed = (id: string) =>
    keys(id).map((value) => Number(value.replace("−", "-")));
  expect(signed("4.5")).toEqual([1 - 6, 2 - 9, -6 - 3, -8 - -12]);
  expect(signed("5.5")).toEqual([-2 - 3, 7 - 11, 0 - 6, 4 - -3]);
  expect(lessonChecks["module-4-lesson-5"][0].confirmation?.answer).toBe("−2.5");
  expect(lessonChecks["module-5-lesson-5"][0].confirmation?.answer).toBe("5");
});

it("preserves a correct constant or sign when the student misses a different operation", () => {
  const variable = lessonChecks["module-1-lesson-4"][1];
  const coefficient = variable.entry.choicePractice?.["−13x + 12"];
  expect(coefficient).toBeDefined();
  expect(coefficient).toBe(variable.returnTask.choicePractice?.["−16t − 10"]);
  expect(coefficient?.step.answer).toBe("−4p");
  expect(coefficient?.retry.answer).toBe("3a");
  expect(variable.entry.choicePractice?.["−3x − 12"]).toBeUndefined();

  const sequence = lessonChecks["module-4-lesson-5"][0];
  const gaps = sequence.entry.choicePractice?.["−10"];
  expect(gaps).toBeDefined();
  expect(gaps).toBe(sequence.returnTask.choicePractice?.["8"]);
  expect(gaps?.step.answer).toBe(String(6 - 4));
  expect(Number(gaps?.retry.answer.replace("−", "-"))).toBe((-9 - 3) / (5 - 2));
  expect(sequence.entry.choicePractice?.["5"]).toBeUndefined();
});
