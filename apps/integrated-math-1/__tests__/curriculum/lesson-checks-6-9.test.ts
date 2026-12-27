// @vitest-environment node
import { expect, it } from "vitest";
import { lessonChecks } from "../../lib/lesson-checks-6-9";
import { lessonChecks as early } from "../../lib/lesson-checks-1-5";
import { lessonChecks as geometry } from "../../lib/lesson-checks-10-14";
import practice from "../../curriculum/lesson-practice.json";

function answers(lesson: string, index = 0) {
  const { entry, step, retry, returnTask } =
    lessonChecks["module-" + lesson.replace(".", "-lesson-")][index];
  return [entry.answer, step.answer, retry.answer, returnTask.answer];
}

it("distinguishes equal counts with different endpoints in compound inequalities and systems", () => {
  const integers = Array.from({ length: 17 }, (_, index) => index - 8);
  const compound = lessonChecks["module-6-lesson-3"][0];
  const system = lessonChecks["module-7-lesson-5"][1];
  for (const [item, accepts] of [
    [compound.entry, (x: number) => -5 <= 2 * x + 1 && 2 * x + 1 < 3],
    [compound.returnTask, (n: number) => -5 < 3 * n + 1 && 3 * n + 1 <= 7],
    [compound.confirmation!, (t: number) => 5 < 2 * t + 1 && 2 * t + 1 <= 13],
    [system.entry, (y: number) => y >= 3 - 2 && 2 * 3 + y < 11],
    [system.returnTask, (y: number) => y > 2 * 2 - 5 && 2 + y <= 4],
    [system.confirmation!, (y: number) => y >= -1 - 1 && y - 2 * -1 < 4],
  ] as const) {
    const values = integers.filter(accepts);
    expect(item.answer).toBe(values.join(", ").replaceAll("-", "−"));
    const swapped = item.choices.find(
      (choice) => choice !== item.answer && choice.split(", ").length === values.length,
    );
    expect(swapped).toBeDefined();
    if (item !== compound.confirmation && item !== system.confirmation)
      expect(item.choiceChecks?.[swapped!]).toMatch(/test|substitute/i);
  }
  expect([compound.step.answer, compound.retry.answer]).toEqual(["Include −2", "Exclude 5"]);
  expect([system.step.answer, system.retry.answer]).toEqual([
    "No, 10 < 10 is false",
    "Yes, 3 ≥ 3 is true",
  ]);
});

it("checks equal groups and a strict minimum in Lesson 6.5", () => {
  const checks = lessonChecks["module-6-lesson-5"];
  const pairs = checks[0].confirmation!;
  expect(pairs.prompt).toMatch(/equal numbers/i);
  expect(pairs.answer).toBe(String(Math.floor(67 / (5 + 2))));
  const minimum = checks[4];
  expect(minimum.entry.prompt).toMatch(/more than \$60.*minimum/i);
  expect(minimum.entry.answer).toBe(String(Math.floor(60 / 6) + 1));
  expect(minimum.entry.choiceChecks?.["10"]).toMatch(/exactly|equal/i);
  expect(minimum.entry.choiceChecks?.["16"]).toMatch(/higher|most|larger/i);
  const best = minimum.entry.choicePractice?.["16"];
  expect(best).toBeDefined();
  expect(best).toBe(minimum.returnTask.choicePractice?.["15"]);
  expect(best?.step.answer).toBe("$28");
  expect(best?.retry.answer).toBe("$45");
  expect(minimum.entry.choicePractice?.["10"]).toBeUndefined();
  expect(minimum.returnTask.choicePractice?.["9"]).toBeUndefined();
  expect(minimum.step.answer).toBe("No, exactly $42");
  expect(minimum.retry.answer).toBe("Yes, $53");
  expect(minimum.returnTask.answer).toBe(String(Math.floor(72 / 8) + 1));
  expect(minimum.returnTask.explanation).toMatch(/9.*72.*10.*80/);
  expect(minimum.confirmation!.answer).toBe("11 items with 9, 10 or 11 posters");
  const possible = Array.from({ length: 12 }, (_, p) => p).filter(
    (p) => 4 * (11 - p) + 7 * p > 70,
  );
  expect(possible).toEqual([9, 10, 11]);
  expect(minimum.confirmation!.prompt).toMatch(/minimum number.*all possible poster counts/);
  expect(minimum.confirmation!.explanation).toMatch(/10.*70.*68.*71/);
});

it("keeps each earlier question separate from the target and the scored checkpoint", () => {
  const prompts = new Set(
    Object.values(practice).flatMap(({ checkpoint, review }) => [
      checkpoint.prompt,
      review.step.prompt,
      review.retry.prompt,
      review.specific.prompt,
    ]),
  );
  const all = Object.values(lessonChecks).flat();
  expect(all).toHaveLength(30);
  for (const { entry, step, retry, returnTask } of all) {
    for (const q of [entry, step, retry, returnTask]) {
      expect(prompts.has(q.prompt)).toBe(false);
      prompts.add(q.prompt);
      expect(q.choices).toContain(q.answer);
      expect(new Set(q.choices).size).toBe(q.choices.length);
      expect(q.choices.length).toBeGreaterThanOrEqual(3);
      expect(q.explanation.trim()).not.toBe("");
    }
  }
});

it("separates endpoint inclusion, direction, limits on cost and minimum revenue", () => {
  expect(answers("6.1")).toEqual([
    "Open at 5, left",
    "Closed at −3, right",
    "Open at 2, right",
    "Closed at −4, left",
  ]);
  expect(answers("6.1", 1)).toEqual(["7 + 3n ≤ 34", "w ≥ 18", "d < 12", "9t > 135"]);
});

it("distinguishes exterior unions from simultaneous bounds", () => {
  expect(answers("6.4")).toEqual([
    "x < −2 or x > 10",
    "x ≤ −5 or x > 2",
    "x < 1 or x ≥ 9",
    "x ≤ −6 or x ≥ 2",
  ]);
  expect(answers("6.4", 1)).toEqual(["−7 ≤ x ≤ 1", "−2 < x ≤ 4", "3 ≤ x < 8", "−1 < x < 5"]);
});

it("checks the best whole number, the boundary, division by a positive factor and a point off the line", () => {
  expect(answers("6.5")).toEqual([
    String(Math.floor((71 - 3 * 8) / 6)),
    "Yes, 43 kg",
    "No, $52",
    String(Math.floor((105 - 4 * 7) / 9)),
  ]);
  expect(answers("6.5", 1)).toEqual([
    "y ≥ −2x + 5, solid, above",
    "Dashed, below",
    "Solid, below",
    "y < 3x − 4, dashed, below",
  ]);
  expect(answers("6.5", 2)).toEqual(["y ≤ 2x + 3, below", "z > −4", "t ≤ 7", "y > −3x − 2, above"]);
  expect(answers("6.5", 3)).toEqual([
    "Solid, away from (0, 0)",
    "No, 6 < 6 is false",
    "Yes, −3 ≥ −5 is true",
    "Dashed, toward (1, 0)",
  ]);
});

it("uses the input of the crossing and shows the elimination equation", () => {
  expect(answers("7.1")).toEqual(["(4, 9), x = 4", "(−2, 5)", "(3, −4)", "(−3, 2), x = −3"]);
  expect(answers("7.3")).toEqual([
    "3x = 12, (4, −1)",
    "Subtract to cancel y",
    "Add to cancel x",
    "7y = 21, (2, 3)",
  ]);
});

it("distinguishes elapsed time from the output and compounds over the requested interval", () => {
  expect(answers("8.1")).toEqual([
    `${6 * 2 ** 4} cells after 4 hours`,
    "45 liters after 7 minutes",
    "12 grams after 3 days",
    `${160 * 0.5 ** 3} mg after 3 hours`,
  ]);
  expect(answers("8.4")).toEqual([
    `${((1.12 ** 2 - 1) * 100).toFixed(2)}% growth`,
    "7.5% growth",
    "16% growth",
    `${((1 - 0.8 ** 3) * 100).toFixed(1)}% decay`,
  ]);
});

it("subtracts the minimum and finds both quartiles from ordered halves", () => {
  const a = [-2, 4, 6, -8, 6, 1],
    b = [-13, -4, -11, -9];
  expect(answers("9.4")).toEqual(
    [a, [-8, -3, -5, -8], [4, 1, 9, 4, 7], b].map((xs, i) =>
      String(i === 0 || i === 3 ? Math.max(...xs) - Math.min(...xs) : Math.max(...xs)).replace(
        "-",
        "−",
      ),
    ),
  );
  expect(answers("9.4", 1)).toEqual(["2, 5, 9, 14, 18", "7", "5.5", "1, 4, 8, 11, 16"]);
});

it("uses the stated group or the whole sample for a two-way table", () => {
  expect(answers("9.7")).toEqual(["60%, 40% / 30%, 70%", "65%", "35%", "25%, 75% / 80%, 20%"]);
  expect(answers("9.7", 1)).toEqual(["15%, 35% / 30%, 20%", "12%", "18%", "20%, 10% / 25%, 45%"]);
  expect(answers("9.7", 2)).toEqual([
    "75% of A ride",
    "Of the hikers, 40% camp",
    "Of the campers, 55% hike",
    "60% of riders are in B",
  ]);
  expect(answers("9.7", 3)).toEqual([
    "12% are blue circles, 32% are blue",
    "18% of all cards are red stars",
    "45% of all cards are stars",
    "15% are green squares, 55% are squares",
  ]);
});

it("uses joint cells, row and column totals and differences in percentage points", () => {
  expect(answers("9.7", 4)).toEqual(["13", "6", "9", "16"]);
  expect(answers("9.7", 5)).toEqual(["37", "24", "32", "41"]);
  expect(answers("9.7", 6)).toEqual([
    "A by 15 percentage points",
    "Of the runners, 62% stretch",
    "Of the swimmers, 70% compete",
    "B by 10 percentage points",
  ]);
});

it("requires a correct slope as well as the boundary and shaded side", () => {
  const { entry, returnTask } = lessonChecks["module-6-lesson-5"][1];
  for (const { choices, answer } of [entry, returnTask]) {
    const graph = answer.slice(answer.indexOf(","));
    expect(choices.some((choice) => choice !== answer && choice.endsWith(graph))).toBe(true);
  }
});

it("asks students to plot both lines without giving the crossing", () => {
  const { step, retry } = lessonChecks["module-7-lesson-1"][0];
  for (const { prompt, answer } of [step, retry]) {
    expect(prompt).toMatch(/^Plot y = .+ and y = .+/);
    expect(prompt).not.toMatch(/units (left|right|up|down)/);
    expect(prompt).not.toContain(answer);
  }
});

it("states the two possible roll types before calculating the remaining count", () => {
  const { entry } = lessonChecks["module-9-lesson-7"][5];
  expect(entry.prompt).toContain("Each roll is either plain or seeded.");
  expect(entry.answer).toBe(String(60 - 17 - 6));
});

it("chooses both connectors and checks the endpoints", () => {
  expect(answers("6.4", 2)).toEqual([
    "x > −2 and x < 4, then x ≤ −2 or x ≥ 4",
    "−5 < x ≤ 7",
    "x < −1 or x ≥ 3",
    "x < −4 or x > 2, then x ≥ −4 and x ≤ 2",
  ]);
});

it("plots each line before distinguishing all three types of systems", () => {
  expect(answers("7.1", 1)).toEqual([
    "One, none, infinitely many",
    "(0, 5) and (1, 2)",
    "(0, 4) and (6, 0)",
    "Infinitely many, none, one",
  ]);
});

it("separates the choice of scale factors from the cancellation and solution", () => {
  expect(answers("7.4")).toEqual([
    "3 and 2, 13x = 26, (2, −1)",
    "5 and 2",
    "4 and 3",
    "3 and 2, 17y = 51, (−1, 3)",
  ]);
  expect(answers("7.4", 1)).toEqual([
    "11x = 33, (3, −2)",
    "5x = 15, (3, 1)",
    "3y = 6, (−1, 2)",
    "11y = 44, (−2, 4)",
  ]);
});

it("requires every inequality to hold and checks equality at a strict boundary", () => {
  expect(answers("7.5")).toEqual([
    "Only (3, 1)",
    "No, 9 < 9 is false",
    "Yes, −1 ≥ −1 is true",
    "Only (−2, 4)",
  ]);
});

it("checks only the incorrect entry and return choices in modules 6 through 9", () => {
  let count = 0;
  for (const check of Object.values(lessonChecks).flat()) {
    for (const stage of ["entry", "returnTask"] as const) {
      const task = check[stage];
      const label = check.title + " " + stage;
      const prompts = task.choiceChecks ?? {};
      const wrong = task.choices.filter((choice) => choice !== task.answer);
      expect(Object.keys(prompts).sort(), label).toEqual([...wrong].sort());
      expect(new Set(Object.values(prompts)).size, label).toBe(wrong.length);
      for (const choice of wrong) {
        const prompt = prompts[choice];
        expect(prompt, label).toMatch(/\?$/);
        expect(prompt, label).not.toMatch(
          /[:;]|you (forgot|mistook|confused|missed)|the answer is/i,
        );
        expect(prompt, label).not.toBe(task.explanation);
        if (task.answer.length > 5) expect(prompt, label).not.toContain(task.answer);
        count++;
      }
    }
  }
  expect(count).toBe(126);
});

it("separates direction, inclusion, elimination, repeated growth and table denominators", () => {
  const line = lessonChecks["module-6-lesson-1"][0].returnTask.choiceChecks!;
  expect(line["Closed at −4, right"]).toMatch(/divid.*−3/i);
  expect(line["Open at −4, left"]).toMatch(/equality|equal to/i);

  const elimination = lessonChecks["module-7-lesson-4"][1].entry.choiceChecks!;
  expect(elimination["11x = 17, (3, 2)"]).toMatch(/8.*3|3.*8/);
  expect(elimination["11x = 33, (3, 2)"]).toMatch(/x = 3.*y|y.*x = 3/);

  const growth = lessonChecks["module-8-lesson-4"][0].entry.choiceChecks!;
  expect(growth["24% growth"]).toMatch(/second year/i);
  expect(growth["125.44% growth"]).toMatch(/original|starting/i);

  const column = lessonChecks["module-9-lesson-7"][2].returnTask.choiceChecks!;
  expect(column["60% of B ride"]).toMatch(/denominator|column total/i);
  expect(column["40% of riders are in B"]).toMatch(/numerator|count.*B/i);
});

it("gives all 68 checks a fresh final problem with one selectable answer", () => {
  const checks = [early, lessonChecks, geometry].flatMap((bank) => Object.values(bank).flat());
  expect(checks).toHaveLength(68);
  const used = new Set(
    Object.values(practice).flatMap(({ checkpoint, review, paper }) => [
      checkpoint.prompt,
      review.step.prompt,
      review.retry.prompt,
      review.specific.prompt,
      paper.prompt,
    ]),
  );
  for (const check of checks) {
    for (const target of [check.entry, check.returnTask]) {
      used.add(target.prompt);
      for (const pair of [check, ...Object.values(target.choicePractice ?? {})]) {
        used.add(pair.step.prompt);
        used.add(pair.retry.prompt);
      }
    }
  }
  for (const { title, confirmation: q } of checks) {
    expect(q, title).toBeDefined();
    if (!q) continue;
    expect(used.has(q.prompt), title).toBe(false);
    used.add(q.prompt);
    expect(q.choices).toContain(q.answer);
    expect([3, 4]).toContain(q.choices.length);
    expect(new Set(q.choices).size).toBe(q.choices.length);
    expect(q.explanation.trim().length).toBeGreaterThan(25);
  }
});
it("checks the final bounds, systems, factors and table denominators", () => {
  const keys = (id: string) =>
    lessonChecks["module-" + id.replace(".", "-lesson-")].map((c) => c.confirmation?.answer);
  expect(keys("6.1")).toEqual(["Open at 7, right", "13 + 4n ≤ 65"]);
  expect(keys("6.4")).toEqual([
    "x < −1 or x > 7",
    "−6 ≤ x ≤ 2",
    "x ≤ −5 or x ≥ 3, then −5 < x < 3",
    "All real numbers, then no solution",
  ]);
  expect(keys("6.5")).toEqual([
    String(Math.floor(67 / (5 + 2))),
    "y ≥ 4x − 6, solid, above",
    "y < −2x + 7, below",
    "Solid, away from (2, 1)",
    "11 items with 9, 10 or 11 posters",
  ]);
  expect(keys("7.1")).toEqual(["(5, 8), x = 5", "None, one, infinitely many"]);
  expect(keys("7.3")).toEqual(["5x = 15, (3, −2)"]);
  expect(keys("7.4")).toEqual(["2 and 3, 17x = 34, (2, 1)", "14x = 42, (3, −1)"]);
  expect(keys("7.5")).toEqual(["Only (4, 3)", "−2, −1, 0, 1"]);
  expect(keys("8.1")).toEqual([5 * 3 ** 3 + " plants after 3 weeks"]);
  expect(keys("8.4")).toEqual([((1.1 ** 3 - 1) * 100).toFixed(1) + "% growth"]);
  expect(keys("9.4")).toEqual([String(9 - -17), "−8, −3, 3, 9, 13"]);
  expect(keys("9.7")).toEqual([
    "40%, 60% / 75%, 25%",
    "20%, 40% / 25%, 15%",
    "70% of swimmers are in A",
    "35% are red pens, 60% are red",
    String(31 - (42 - 23)),
    String(87 - 26 - 14),
    "B by " + ((16 / 20) * 100 - (27 / 36) * 100) + " percentage points",
  ]);
});

it("compares an absolute value with a negative bound before splitting into cases", () => {
  expect(answers("6.4", 3)).toEqual(["No solution", "0", "No", "All real numbers"]);
  const task = lessonChecks["module-6-lesson-4"][3];
  expect(task.entry.prompt).toContain("≤ −");
  expect(task.returnTask.prompt).toContain("> −");
  expect(task.confirmation!.prompt).toContain("≥");
});
