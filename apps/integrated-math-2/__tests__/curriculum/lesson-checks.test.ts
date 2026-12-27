// @vitest-environment node
import { expect, it } from "vitest";
import questions from "../../curriculum/questions.json";
import reviews from "../../curriculum/checkpoint-review.json";
import { lessonChecks } from "../../lib/lesson-checks";

it("places 36 checks and keeps the algebraic methods in Lesson 9.5", () => {
  expect(
    Object.fromEntries(
      Object.entries(lessonChecks).map(([slug, checks]) => [
        slug,
        checks.map((check) => check.earlierLesson),
      ]),
    ),
  ).toEqual({
    "module-1-lesson-2": ["Integrated Math 1, Lesson 11.1"],
    "module-4-lesson-3": ["Integrated Math 1, Lesson 10.7"],
    "module-4-lesson-6": ["Integrated Math 2, Lesson 4.5"],
    "module-7-lesson-6": ["Integrated Math 2, Lesson 7.2"],
    "module-7-lesson-7": ["Integrated Math 2, Lesson 7.7"],
    "module-9-lesson-7": ["Integrated Math 2, Lesson 9.6"],
    "module-10-lesson-4": ["Integrated Math 2, Lesson 10.4"],
    "module-12-lesson-6": ["Integrated Math 2, Lesson 12.6"],
    "module-10-lesson-6": Array(3).fill("Integrated Math 2, Lesson 10.6"),
    "module-12-lesson-5": [
      "Integrated Math 2, Lesson 12.5",
      "Integrated Math 2, Lesson 12.5",
      "Integrated Math 2, Lesson 12.4",
      "Integrated Math 2, Lesson 12.5",
    ],
    "module-12-lesson-9": ["Integrated Math 2, Lesson 12.9", "Integrated Math 1, Lesson 3.2"],
    "module-8-lesson-1": ["Integrated Math 1, Lesson 3.1", "Integrated Math 1, Lesson 6.1"],
    "module-8-lesson-2": ["Integrated Math 2, Lesson 8.1"],
    "module-8-lesson-7": ["Integrated Math 1, Lesson 13.2"],
    "module-12-lesson-2": ["Integrated Math 2, Lesson 8.7"],
    "module-8-lesson-3": ["Integrated Math 1, Lesson 3.5"],
    "module-9-lesson-1": ["Integrated Math 1, Lesson 6.1"],
    "module-9-lesson-2": ["Integrated Math 1, Lesson 6.4"],
    "module-9-lesson-4": ["Integrated Math 1, Lesson 7.1"],
    "module-9-lesson-5": [
      "Integrated Math 1, Lesson 7.2",
      "Integrated Math 1, Lessons 7.3 and 7.4",
    ],
    "module-9-lesson-6": ["Integrated Math 1, Lesson 6.5"],
    "module-9-lesson-9": ["Integrated Math 1, Lesson 6.4"],
    "module-10-lesson-2": ["Integrated Math 2, Lesson 10.1"],
    "module-11-lesson-2": [
      "Integrated Math 1, Lesson 1.4",
      "This lesson, multiplication by a monomial",
      "Integrated Math 1, Lesson 2.4",
    ],
    "module-11-lesson-3": ["Integrated Math 1, Lesson 1.4"],
    "module-11-lesson-6": ["Integrated Math 2, Lesson 11.5"],
  });
});

it("gives a fresh earlier check and a new target without repeating a checkpoint or review", () => {
  const checks = new Set(Object.values(lessonChecks).flat());
  expect(checks.size).toBe(36);
  const prompts = new Set([
    ...Object.values(questions).map((question) => question.prompt),
    ...Object.values(reviews).flatMap((review) => [review.step.prompt, review.retry.prompt]),
  ]);
  for (const check of checks) {
    expect(check.title.trim()).not.toBe("");
    if (!check.confirmation) throw Error("Missing final question for " + check.title);
    for (const task of [check.entry, check.step, check.retry, check.returnTask, check.confirmation]) {
      expect(prompts.has(task.prompt)).toBe(false);
      prompts.add(task.prompt);
      expect(task.prompt.trim()).not.toBe("");
      expect(task.explanation.trim()).not.toBe("");
      expect(task.choices.length).toBeGreaterThanOrEqual(3);
      expect(task.choices.length).toBeLessThanOrEqual(4);
      expect(new Set(task.choices.map((choice) => choice.trim())).size).toBe(task.choices.length);
      expect(task.choices).toContain(task.answer);
    }
  }
});

function answers(slug: string, index = 0) {
  const { entry, step, retry, returnTask } = lessonChecks[slug][index];
  return [entry.answer, step.answer, retry.answer, returnTask.answer];
}

it("checks equal halves before returning to the equation and whole angle", () => {
  const [angle] = lessonChecks["module-1-lesson-2"];
  expect(angle.title).toBe("Rebuild the whole angle from equal halves");
  expect([angle.step.answer, angle.retry.answer]).toEqual([`${2 * 31}°`, `${2 * 42}°`]);
  for (const [task, a, b, c, d] of [
    [angle.entry, 3, 5, 5, -11],
    [angle.returnTask, 4, 3, 6, -7],
    [angle.confirmation!, 3, 7, 5, -15],
  ] as const) {
    const x = (b - d) / (c - a);
    expect(task.answer).toBe(`x = ${x}, ${a * x + b + c * x + d}°`);
    expect(task.choicePractice?.[`x = ${x}, ${a * x + b}°`]).toBeUndefined();
  }
});

it("averages matching coordinates in the plane and then in space", () => {
  const [midpoint] = lessonChecks["module-4-lesson-3"];
  expect(midpoint.title).toBe("Find a midpoint in three dimensions");
  for (const [task, start, end] of [
    [midpoint.entry, [-6, 2, -5], [4, 8, 9]],
    [midpoint.step, [-4, 6], [10, -2]],
    [midpoint.retry, [2, -10], [8, -4]],
    [midpoint.returnTask, [3, -8, -12], [9, 4, -2]],
    [midpoint.confirmation!, [-5, 4, 6], [2, -8, 12]],
  ] as const) {
    const point = (values: readonly number[]) => "(" + values.join(", ").replaceAll("-", "−") + ")";
    expect(task.prompt).toContain(point(start));
    expect(task.prompt).toContain(point(end));
    expect(task.answer).toBe(point(start.map((value, i) => (value + end[i]) / 2)));
  }
});

it("keeps a finite range separate from an interval and lists repeated outputs once", () => {
  expect(answers("module-8-lesson-1")).toEqual(["{−3, 5}", "{−1, 7}", "{2, 6}", "{−2, 4}"]);
  expect(confirmation("8.1")).toBe("−6 ≤ y ≤ 2");
});

it("checks the radicand restriction separately from the square root range", () => {
  expect(answers("module-8-lesson-1", 1)).toEqual([
    "x ≥ −6 and y ≥ 0",
    "x ≥ −8",
    "x ≥ 9",
    "x ≥ 4 and y ≥ 1",
  ]);
  expect(confirmation("8.1", 1)).toBe("x ≥ −3 and y ≥ −2");
});

it("distinguishes whole purchases from continuous time and checks the remaining balance", () => {
  expect(answers("module-8-lesson-2")).toEqual([
    "{0, 1, 2, 3} and {0, 5, 10, 15}",
    "0, 1, 2 or 3",
    "Whole numbers from 0 to 5",
    "{0, 1, 2} and {2, 6, 10}",
  ]);
  expect(confirmation("8.2")).toBe("0 ≤ t ≤ 6 and 0 ≤ V ≤ 18");
});

it("checks interior turns separately from the extrema at included endpoints", () => {
  const [check] = lessonChecks["module-8-lesson-3"];
  expect(check.retry.prompt).toContain("interior local minimum");
  expect(check.retry.explanation).toMatch(/falls.*rises/i);
  expect(check.returnTask.prompt).toContain("absolute minimum");
  expect(answers("module-8-lesson-3")).toEqual([
    "6 and 9",
    "3",
    "(−3, −4)",
    "(2, −5) and (−6, −9)",
  ]);
});

it("checks number-line endpoints and reverses the sign only when solving by negative division", () => {
  expect(answers("module-9-lesson-1")).toEqual([
    "Closed circle at −4, shade right",
    "Open circle at −6, shade left",
    "Closed circle at 7, shade right",
    "Open circle at 6, shade left",
  ]);
});

it("distinguishes reading a crossing from substituting an entire expression", () => {
  expect(answers("module-9-lesson-4")).toEqual(["(3, 4)", "(−4, 3)", "(2, −5)", "(4, 2)"]);
  expect(answers("module-9-lesson-5")).toEqual([
    "(3, 5)",
    "5x − 2(2x + 3) = −4",
    "2x + 3(4 − x) = 7",
    "(−4, 14)",
  ]);
});

it("requires a drawing and a reading of the crossing in each earlier graph check", () => {
  const [check] = lessonChecks["module-9-lesson-4"];
  for (const q of [check.step, check.retry]) {
    expect(q.prompt).toContain("grid");
    expect(q.prompt).toContain("cross");
    expect(q.prompt).not.toContain(q.answer);
    const points = [...q.prompt.matchAll(/\((−?\d+), (−?\d+)\)/g)].map(([, x, y]) => [
      Number(x.replace("−", "-")),
      Number(y.replace("−", "-")),
    ]);
    expect(points).toHaveLength(4);
    const [x, y] = q.answer.slice(1, -1).replaceAll("−", "-").split(", ").map(Number);
    const slopes = [0, 2].map((i) => {
      const [a, b] = points[i];
      const [c, d] = points[i + 1];
      const slope = (d - b) / (c - a);
      expect(b + slope * (x - a)).toBe(y);
      return slope;
    });
    expect(slopes[0]).not.toBe(slopes[1]);
  }
});

it("checks the first missed step in the solution of each system", () => {
  const [substitution, elimination] = lessonChecks["module-9-lesson-5"];
  for (const [stage, x, y, first, second] of [
    ["entry", 3, 5, (x: number) => 3 * x - 4, (x: number, y: number) => 2 * x + y === 11],
    ["returnTask", -4, 14, (x: number) => 2 - 3 * x, (x: number, y: number) => 4 * x + 2 * y === 12],
  ] as const) {
    const task = substitution[stage];
    for (const choice of task.choices) {
      const [u, v] = choice.slice(1, -1).replaceAll("−", "-").split(", ").map(Number);
      const practice = task.choicePractice?.[choice];
      if (second(u, v) && first(u) === v) {
        expect(choice).toBe(task.answer);
        expect(practice).toBeUndefined();
      } else if (u === y && v === x) {
        expect(practice?.earlierLesson).toContain("coordinate order");
      } else if (u === x) {
        expect(practice?.earlierLesson).toContain("finding y");
      } else {
        expect(first(u)).toBe(v);
        expect(practice?.earlierLesson).toContain("both equations");
      }
    }
  }
  for (const [task, a, b] of [[elimination.entry, 2, 3], [elimination.returnTask, 3, 2]] as const) {
    for (const choice of task.choices) {
      if (choice === task.answer) continue;
      const [m, n] = choice.split(".")[0].split(" and ").map(Number);
      const operation = a * m === b * n ? "coordinates" : "multipliers";
      expect(task.choicePractice?.[choice]?.earlierLesson).toContain(operation);
    }
  }
});

it("uses opposite signs for addition and equal signs for subtraction in elimination", () => {
  expect(answers("module-9-lesson-5", 1)).toEqual([
    "3 and 2. (2, 1)",
    "8x = 16",
    "−11x = 44",
    "2 and 3. (−1, 2)",
  ]);
});

it("checks both inequalities and distinguishes strict and inclusive boundaries", () => {
  expect(answers("module-9-lesson-6")).toEqual([
    "No. Only the second inequality holds.",
    "On the boundary and included",
    "On the boundary and excluded",
    "Yes. Both inequalities hold.",
  ]);
});

it("checks both outcomes for an absolute value compared with a negative bound", () => {
  const { returnTask } = lessonChecks["module-9-lesson-9"][0];
  expect(returnTask.prompt).toContain("6 − 2|x − 4| < 10");
  expect(returnTask.prompt).toContain("6 − 2|x − 4| = 10");
  expect(returnTask.explanation).toContain("|x − 4| > −2");
  expect(returnTask.explanation).toContain("|x − 4| = −2");
  expect(answers("module-9-lesson-9")).toEqual([
    "No real numbers",
    "All real numbers",
    "No real numbers",
    "All real numbers, then no real numbers",
  ]);
});

it("keeps signed distribution and combining like terms separate from multiplying powers", () => {
  const [check] = lessonChecks["module-11-lesson-2"];
  expect(check.step.prompt).toContain("−½(8t − 6) + t");
  expect(check.retry.prompt).toContain("−⅔(15m + 12) + 3m");
  expect(answers("module-11-lesson-2")).toEqual([
    "−6x³ + 12x² − 15x",
    "−3t + 3",
    "−7m − 8",
    "−8t⁴ − 6t³ + 12t²",
  ]);
});

it("uses signed distribution before returning to a full polynomial product in Lesson 11.3", () => {
  const [check] = lessonChecks["module-11-lesson-3"];
  expect(check.title).toBe("Multiply two polynomials and combine like terms");
  expect(check.entry.prompt).toContain("(3x − 4)(2x + 5)");
  expect(check.entry.explanation).toContain("6x² + 15x − 8x − 20");
  expect(check.step.prompt).toContain("−3(2t − 5) + 8t");
  expect(check.retry.prompt).toContain("5m − 2(4m + 7)");
  expect(check.returnTask.prompt).toContain("(x − 3)(2x² + 5x − 4)");
  expect(check.returnTask.explanation).toContain("−6x² − 15x + 12");
  expect(answers("module-11-lesson-3")).toEqual([
    "6x² + 7x − 20",
    "2t + 15",
    "−3m − 14",
    "2x³ − x² − 19x + 12",
  ]);
  expect(check.confirmation!.prompt).toContain("(2y + 3)(y² − 4y + 5)");
  expect(confirmation("11.3")).toBe("2y³ − 5y² − 2y + 15");
});

it("checks products of powers before returning to a quotient with a larger denominator exponent", () => {
  const [quotient] = lessonChecks["module-10-lesson-2"];
  expect(quotient.entry.prompt).toContain("≠ 0");
  expect(quotient.returnTask.prompt).toContain("≠ 0");
  expect(answers("module-10-lesson-2")).toEqual(["6m³", "t⁹", "a⁸", "4/p²"]);
});

it("offers distinct ways to review expansion and solving after the squared terms cancel", () => {
  const checks = lessonChecks["module-11-lesson-2"];
  expect(new Set(checks.map((check) => check.title)).size).toBe(3);
  expect(answers("module-11-lesson-2", 1)).toEqual(["5", "−8t² + 10t", "6m² + 21m", "−3"]);
  expect(answers("module-11-lesson-2", 2)).toEqual(["6", "4", "−2", "−4"]);
  const hint = checks[2].returnTask.choiceChecks?.["4"];
  expect(hint).toContain("Subtract 2v from both sides");
  expect(hint).toContain("subtract 7 from both sides");
});

it("uses reverse distribution to factor a quadratic by grouping", () => {
  expect(answers("module-11-lesson-6")).toEqual([
    "(3x − 1)(2x + 3)",
    "4t(2t − 3)",
    "(5a + 3)(a − 2)",
    "(3x − 5)(2x − 1)",
  ]);
});

it("distinguishes conditional counts, feasible vertices and whole-number inputs", () => {
  expect(answers("module-7-lesson-7")).toEqual(["3/5", "2/7", "5/9", "4/7"]);
  expect(answers("module-9-lesson-7")).toEqual([
    "(3, 4)",
    "1 ≤ y ≤ 8 − 2x",
    "x/2 − 3 < y ≤ 4",
    "(5, 3)",
  ]);
});

it("retries subtraction of both terms and subtracts all costs from revenue in Lesson 12.9", () => {
  const [check] = lessonChecks["module-12-lesson-9"];
  expect(check.retry.prompt).toContain("(u − v)(x)");
  expect(check.returnTask.prompt).toContain("profit");
  expect(check.returnTask.prompt).toContain("whole numbers");
  expect(answers("module-12-lesson-9")).toEqual([
    "7n − 30",
    "3x + 9",
    `3x² − ${6 - 2}x + ${7 - -5}`,
    `${18 - (5 + 2)}n − ${20 + 8}`,
  ]);
  expect(check.returnTask.choiceChecks?.["25n + 28"]).toContain("revenue");
  expect(check.returnTask.choiceChecks?.["11n + 28"]).toContain("fixed");
  expect(check.returnTask.choiceChecks?.["15n − 12"]).toContain("shipping");
});

it("checks the input order and separates a product from a composition in Lesson 12.9", () => {
  const check = lessonChecks["module-12-lesson-9"][1];
  const labels = (t: number) => 3 * t;
  const cost = (n: number) => 2 * n + 5;
  const height = (t: number) => 5 * t;
  const reading = (x: number) => 2 * x + 3;
  expect(check.entry.answer).toBe(`c(p(4)) = ${cost(labels(4))}`);
  expect(check.returnTask.answer).toBe(`r(h(2)) = ${reading(height(2))}`);
  expect(check.entry.choiceChecks?.[`p(c(4)) = ${labels(cost(4))}`]).toContain("minutes");
  expect(check.returnTask.choiceChecks?.[`h(r(2)) = ${height(reading(2))}`]).toContain("height");
  expect(check.step.answer).toBe(String(2 * 3 + 1));
  expect(check.retry.answer).toBe(String(3 * 5 - 2));
  expect(confirmation("12.9", 1)).toBe(`w(4) × h(4) = ${(4 + 2) * (2 * 4 + 1)}`);
});

it("checks combining like terms separately from distribution and radical simplification", () => {
  expect(answers("module-10-lesson-6", 0)).toEqual(["6√3 + 2√5", "5√7", "−3√2", "2√2 − √3"]);
  expect(answers("module-10-lesson-6", 1)).toEqual(["6 + 3√10", "6√6", "7 − 2√7", "10 − 4√15"]);
  expect(answers("module-10-lesson-6", 2)).toEqual(["7√2", "−2√3", "9√5", "3√3"]);
});
it("separates compensation, both roots, optimization and the vertex", () => {
  const checks = lessonChecks["module-12-lesson-5"];
  expect(checks.map((c) => c.step.answer)).toEqual(["16", "25", "−4 and 10", "36"]);
  expect(checks.map((c) => c.returnTask.answer)).toEqual([
    "6 m, 36 m²",
    "−18 and 2",
    "−3 and 7",
    "(−5, 2), x = −5",
  ]);
});

it("checks shift signs separately from balancing both sides in Lesson 12.5", () => {
  const [, check] = lessonChecks["module-12-lesson-5"];
  expect(check.returnTask.prompt).toContain("x² + 16x = 36");
  for (const [task, half, rhs] of [
    [check.entry, -4, 9],
    [check.returnTask, 8, 36],
  ] as const) {
    const roots = (center: number, radius: number) =>
      `${center - radius} and ${center + radius}`.replaceAll("-", "−");
    const radius = Math.sqrt(rhs + half ** 2);
    const sign = roots(half, radius);
    const balance = roots(-half, Math.sqrt(rhs));
    expect(task.answer).toBe(roots(-half, radius));
    expect(task.choices).toContain(sign);
    expect(task.choices).toContain(balance);
    expect(task.choicePractice?.[sign]?.step.answer).toBe("(x − 6)²");
    expect(task.choicePractice?.[sign]?.retry.answer).toBe("(y + 5)²");
    expect(task.choicePractice?.[balance]).toBeUndefined();
  }
});

it("distinguishes double counting from multiplying probabilities on a single draw", () => {
  const [check] = lessonChecks["module-7-lesson-6"];
  const probability = (value: string) => {
    const [n, d] = value.split("/").map(Number);
    return n / d;
  };
  for (const [task, total, first, second, both, sum, product] of [
    [check.entry, 20, 8, 10, 3, "9/10", "1/5"],
    [check.returnTask, 24, 12, 8, 5, "5/6", "1/6"],
  ] as const) {
    expect(task.prompt).toContain("at random");
    expect(probability(task.answer)).toBe((first + second - both) / total);
    expect(probability(sum)).toBe((first + second) / total);
    expect(probability(product)).toBe((first * second) / total ** 2);
    expect(task.choiceChecks?.[sum]).toContain("twice");
    expect(task.choiceChecks?.[product]).toContain("multiply");
    expect(task.choicePractice?.[product]).toBeUndefined();
  }
  expect(probability(check.step.answer)).toBe((2 + 3) / 10);
  expect(probability(check.retry.answer)).toBe((2 + 3) / 8);
  expect(probability(confirmation("7.6"))).toBe((14 + 13 - 7) / 30);
});

it("defines the population and random selection for every conditional probability", () => {
  const c = lessonChecks["module-7-lesson-7"][0];
  for (const q of [c.entry, c.step, c.retry, c.returnTask]) expect(q.prompt).toContain("at random");
  expect(c.returnTask.prompt).toContain("30 students");
});

it("uses the horizontal reference, an eye height and an inverse ratio for depression", () => {
  const deg = Math.PI / 180;
  expect(answers("module-4-lesson-6")).toEqual([
    (1.5 + 24 * Math.tan(35 * deg)).toFixed(1) + " m",
    (17 * Math.tan(40 * deg)).toFixed(1) + " cm",
    (Math.atan(7 / 15) / deg).toFixed(1) + "°",
    (Math.atan((32 - 2) / 42) / deg).toFixed(1) + "°",
  ]);
});

it("gives each incorrect entry and return choice its own mathematical check", () => {
  const prompts = new Set<string>();
  const checks = Object.values(lessonChecks).flat();
  for (const check of checks) {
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
  expect(prompts.size).toBe(192);
});

it("distinguishes an endpoint, a reversed condition and a missing square root", () => {
  const inequality = lessonChecks["module-9-lesson-1"][0].entry.choiceChecks!;
  expect(inequality["Open circle at −4, shade right"]).toContain("equality");
  expect(inequality["Closed circle at −4, shade left"]).toContain("divide by −4");
  const probability = lessonChecks["module-7-lesson-7"][0].entry.choiceChecks!;
  expect(probability["3/10"]).toContain("40");
  expect(probability["2/3"]).toContain("runners");
  expect(probability["1/5"]).toContain("both");
  const roots = lessonChecks["module-12-lesson-5"][2].returnTask.choiceChecks!;
  expect(roots["7 only"]).toContain("negative");
  expect(roots["−3 only"]).toContain("positive");
});

it("checks the vertical drop, the reference line and the role of the horizontal distance separately", () => {
  const angle = lessonChecks["module-4-lesson-6"][0].returnTask.choiceChecks!;
  expect(angle["37.3°"]).toContain("marker");
  expect(angle["54.5°"]).toContain("horizontal");
  expect(angle["45.6°"]).toContain("hypotenuse");
});

it("asks whether the proposed multiples cancel and includes zero for absolute value", () => {
  const elimination = lessonChecks["module-9-lesson-5"][1].returnTask;
  expect(elimination.choiceChecks!["3 and 2. (1, −1)"]).toMatch(/does either variable cancel/i);
  const absolute = lessonChecks["module-9-lesson-9"][0].entry;
  expect(absolute.choiceChecks!["x ≤ −5 or x ≥ −1"]).toMatch(/can an absolute value be negative/i);
});

it("checks the missed operation without repeating a correct part of the answer", () => {
  const routes = [
    ["module-10-lesson-4", 0, ["⁶√(x⁵), all real x"], ["t^(3/5), t ≥ 0"], "domain", "v ≥ 0", "All real w"],
    ["module-12-lesson-6", 0, ["76, two"], ["288, two"], "discriminant", "−7", "41"],
    ["module-1-lesson-2", 0, ["x = 3, 28°"], ["x = 2, 22°"], "2.4", "6", "4"],
    ["module-4-lesson-3", 0, ["(−1, 5, 7)"], ["(6, −2, 5)"], "third coordinate", "−2", "3"],
    [
      "module-4-lesson-6",
      0,
      ["16.8 m", "15.3 m"],
      ["37.3°"],
      "height",
      `${1.6 + 12.4} m`,
      `${23 - 4} m`,
    ],
    ["module-7-lesson-6", 0, ["9/10"], ["5/6"], "overlap", "5", "6"],
    ["module-7-lesson-7", 0, ["1/5"], ["3/7"], "numerator", String(15 - 8), String(20 - 11)],
    ["module-8-lesson-1", 0, ["−3 ≤ y ≤ 5"], ["−2 ≤ y ≤ 4"], "8.1", "No", "Yes"],
    ["module-8-lesson-1", 1, ["x ≥ −6 and y ≤ 0"], ["x ≥ 4 and y ≤ 1"], "8.1", "0", "3"],
    [
      "module-8-lesson-2",
      0,
      ["{0, 1, 2, 3} and {0, 1, 2, 3}"],
      ["{0, 1, 2} and {0, 4, 8}"],
      "3.2",
      "8",
      "5",
    ],
    [
      "module-9-lesson-1",
      0,
      ["Closed circle at −4, shade left"],
      ["Open circle at 6, shade right"],
      "negative",
      "x ≥ 5",
      "y < −3",
    ],
    [
      "module-9-lesson-4",
      0,
      ["(2, 2)", "(5, 2)"],
      ["(0, −2)", "(5, 0)"],
      "both lines",
      "First line only",
      "Second line only",
    ],
    [
      "module-9-lesson-5",
      0,
      ["(5, 3)"],
      ["(14, −4)"],
      "Integrated Math 1, Lesson 7.2, coordinate order",
      "(−3, 2)",
      "(6, −5)",
    ],
    [
      "module-9-lesson-5",
      0,
      ["(3, 7)"],
      ["(−4, −10)"],
      "Integrated Math 1, Lesson 7.2, finding y",
      String(2 * 5 - 7),
      String(3 - 2 * -4),
    ],
    [
      "module-9-lesson-5",
      0,
      ["(1, −1)"],
      ["(4, −10)"],
      "Integrated Math 1, Lesson 7.2, checking both equations",
      "First equation only",
      "Both equations",
    ],
    [
      "module-9-lesson-5",
      1,
      ["3 and 2. (1, 2)"],
      ["2 and 3. (1, −1)"],
      "coordinates",
      "(−3, 5)",
      "(4, −2)",
    ],
    [
      "module-9-lesson-5",
      1,
      ["2 and 3. (2, 1)", "2 and 3. (1, 2)"],
      ["3 and 2. (−1, 2)", "3 and 2. (1, −1)"],
      "multipliers",
      "5 and 3",
      "7 and 4",
    ],
    [
      "module-11-lesson-2",
      0,
      ["−6x² + 12x − 15"],
      ["−8t⁴ − 6t² + 12"],
      "Lesson 10.1",
      "m⁵",
      "p³",
    ],
    [
      "module-11-lesson-2",
      0,
      ["−6x³ − 12x² − 15x"],
      ["−8t⁴ − 6t³ − 12t²"],
      "signed coefficients",
      String(-4 * -7),
      String(-6 * -5),
    ],
    [
      "module-11-lesson-6",
      0,
      ["(3x + 1)(2x + 3)"],
      ["(3x − 5)(2x + 1)"],
      "constant term",
      String(-7 * 4).replace("-", "−"),
      String(-3 * -8),
    ],
    ["module-12-lesson-5", 2, ["−1 and 7"], ["−7 and 3"], "shift", "(x − 6)²", "(y + 5)²"],
    [
      "module-12-lesson-9",
      1,
      ["p(4) × c(4) = 156"],
      ["h(2) × r(2) = 70"],
      "composition",
      "7",
      "9",
    ],
    [
      "module-12-lesson-9",
      1,
      ["p(c(4)) = 39"],
      ["h(r(2)) = 35"],
      "order",
      "d(s(6))",
      "m(v(8))",
    ],
    ["module-9-lesson-2", 0, ["12.2 < d < 12.8"], ["19.8 < m < 21"], "endpoints", "Both", "Neither"],
    ["module-9-lesson-2", 0, ["11.9 ≤ d ≤ 13.1"], ["19.2 ≤ m ≤ 21.6"], "distance", "4", "3"],
    ["module-8-lesson-7",0,["(−3, 14)"],["(3, −13)"],"reflection","−18","20"],
    ["module-8-lesson-7",0,["(−3, −18)"],["(3, 16)"],"order","−15","13"],
    ["module-12-lesson-2",0,["y = −8(x + 4)² + 3"],["y = 9(x − 5)² − 2"],"factor","3","−4"],
    ["module-12-lesson-2",0,["y = 2(x + 4)² + 3"],["y = −(x − 5)² − 2"],"opening","Downward","Upward"],
  ] as const;
  const seen = new Set(
    Object.values(lessonChecks)
      .flat()
      .flatMap((check) =>
        [check.entry, check.step, check.retry, check.returnTask].map((question) => question.prompt),
      ),
  );
  for (const [slug, index, entry, returning, operation, stepAnswer, retryAnswer] of routes) {
    const check = lessonChecks[slug][index];
    const practice = check.entry.choicePractice?.[entry[0]];
    if (!practice) throw Error("Missing practice in " + slug);
    expect(practice.earlierLesson).toContain(operation);
    if (operation === "multipliers") {
      const [a, b] = practice.step.answer.split(" and ").map(Number);
      const [c, d] = practice.retry.answer.split(" and ").map(Number);
      expect(6 * a - 10 * b).toBe(0);
      expect(8 * c - 14 * d).toBe(0);
      expect(practice.step.prompt).toContain("addition");
      expect(practice.retry.prompt).toContain("subtraction");
    }
    if (operation === "coordinates") {
      const [x, y] = practice.step.answer.slice(1, -1).replace("−", "-").split(", ").map(Number);
      expect([4 * x, x + 2 * y]).toEqual([-12, 7]);
      const [u, v] = practice.retry.answer.slice(1, -1).replace("−", "-").split(", ").map(Number);
      expect([-5 * u, 2 * u - 3 * v]).toEqual([-20, 14]);
    }
    for (const [task, choices] of [
      [check.entry, entry],
      [check.returnTask, returning],
    ] as const) {
      const expectedChoices = routes
        .filter(([id, i]) => id === slug && i === index)
        .flatMap((route) => [...route[task === check.entry ? 2 : 3]]);
      expect(Object.keys(task.choicePractice ?? {})).toEqual(expectedChoices);
      for (const choice of choices) {
        expect(task.choices).toContain(choice);
        expect(choice).not.toBe(task.answer);
        expect(task.choicePractice?.[choice]).toBe(practice);
      }
    }
    for (const [question, answer] of [
      [practice.step, stepAnswer],
      [practice.retry, retryAnswer],
    ] as const) {
      expect(seen.has(question.prompt)).toBe(false);
      seen.add(question.prompt);
      expect(question.answer).toBe(answer);
      expect(question.choices).toContain(answer);
      expect(new Set(question.choices).size).toBe(question.choices.length);
      expect(question.explanation.length).toBeGreaterThan(20);
    }
  }
});

function confirmation(id: string, index = 0) {
  const check = lessonChecks["module-" + id.replace(".", "-lesson-")][index];
  const question = check.confirmation;
  if (!question) throw Error("Missing final question for " + check.title);
  return question.answer;
}

it("checks conditional counts, the horizontal reference and interior turns on new data", () => {
  const angle = Math.atan((21 - 3) / 31) * 180 / Math.PI;
  expect(confirmation("4.6")).toBe(angle.toFixed(1) + "°");
  expect(confirmation("7.7")).toBe("2/3");
  expect(confirmation("8.3")).toBe("8 and 11");
});

it("confirms the graph, substitution and elimination with a fresh system each", () => {
  expect(confirmation("9.1")).toBe("Closed circle at −3, shade left");
  expect(confirmation("9.4")).toBe("(−2, 5)");
  expect(confirmation("9.5")).toBe("(6, 11)");
  expect(confirmation("9.5",1)).toBe("3 and 2. (4, −1)");
  expect(confirmation("9.6")).toBe("No. Only the first inequality holds.");
  expect(confirmation("9.7")).toBe("(4, 5)");
});

it("distinguishes a bounded interval from a negative upper bound on the same distance", () => {
  const q = lessonChecks["module-9-lesson-9"][0].confirmation!;
  expect(q.prompt).toContain("7 − 3|x + 8| ≥ 1");
  expect(q.prompt).toContain("7 − 3|x + 8| ≥ 13");
  expect(q.explanation).toContain("|x + 8| ≤ −2");
  expect(q.prompt).toContain("7 − 3|x + 8| = 13");
  expect(q.explanation).toContain("|x + 8| = −2");
  expect(q.answer).toBe("−10 ≤ x ≤ −6, then no real numbers for either remaining condition");
});

it("confirms powers, radicals, polynomial operations and factoring with new coefficients", () => {
  expect(confirmation("10.2")).toBe("5/r³");
  expect([0,1,2].map(i=>confirmation("10.6",i))).toEqual(["−2√5 + 7√7","21 + 6√14","8√2"]);
  const product = lessonChecks["module-11-lesson-2"][0].confirmation!;
  expect(product.prompt).toContain("−5a³(2a² − 3a + 4) + 4a⁴");
  expect(product.answer).toBe("−10a⁵ + 19a⁴ − 20a³");
  const x = Number(confirmation("11.2",1));
  expect(x*(6*x+7)-11).toBe(6*x*x+38);
  const y = Number(confirmation("11.2",2));
  expect(y*(3*y+2)+8).toBe(3*y*y+7*y-17);
  expect(confirmation("11.6")).toBe("(4x + 3)(2x − 5)");
});

it("checks the maximum, both root pairs, the axis and the model on new data", () => {
  expect(confirmation("12.5")).toBe("3 s, 47 m");
  expect(confirmation("12.5",1)).toBe("2 and 12");
  expect(confirmation("12.5",2)).toBe("−10 and −2");
  expect(confirmation("12.5",3)).toBe("(7, −4), x = 7");
  expect(confirmation("12.9")).toBe("9n − 52");
});

it("maps points with opposite horizontal shifts and applies the signed scale before moving up or down", () => {
  const [check] = lessonChecks["module-8-lesson-7"];
  const point = (s:string)=>s.slice(1,-1).replaceAll("−","-").split(", ").map(Number);
  for (const [q,x,y,h,a,k] of [[check.entry,2,4,-5,-3,2],[check.returnTask,-1,-5,4,-2,-3],[check.confirmation!,8,-6,-3,0.5,-5]] as const){
    expect(point(q.answer)).toEqual([x+h,a*y+k]);
    if (q!==check.confirmation) {
      expect(q.choices.map(point)).toContainEqual([x-h,a*y+k]);
      expect(q.choices.map(point)).toContainEqual([x+h,-a*y+k]);
      expect(q.choices.map(point)).toContainEqual([x+h,a*(y+k)]);
    }
  }
  expect(point(check.step.answer)).toEqual([7-9,-3+8]);
  expect(point(check.retry.answer)).toEqual([-8+6,4-7]);
});

it("recovers the vertex and vertical factor from a second point for three different parabolas", () => {
  const [check]=lessonChecks["module-12-lesson-2"];
  for(const [q,h,k,x,y] of [[check.entry,-4,3,-2,-5],[check.returnTask,5,-2,8,7],[check.confirmation!,1,7,3,-5]] as const){
    const a=(y-k)/(x-h)**2;
    const rule="y = "+(a===1?"":String(a).replace("-","−"))+"(x "+(h<0?"+ ":"− ")+Math.abs(h)+")² "+(k<0?"− ":"+ ")+Math.abs(k);
    expect(q.answer).toBe(rule);
  }
  expect(check.step.answer).toBe("(−7, 1)");
  expect(check.retry.answer).toBe("(6, −5)");
});

it("uses the allowed distance on each side and tests the interior separately", () => {
  const slug = "module-9-lesson-2";
  const [check] = lessonChecks[slug];
  expect(answers(slug)).toEqual([
    `${12.5 - 0.3} ≤ d ≤ ${12.5 + 0.3}`,
    "Yes. The distance is 2.",
    "No. The distance is 1.",
    `${(204 - 6) / 10} ≤ m ≤ ${(204 + 6) / 10}`,
  ]);
  expect(check.entry.explanation).toContain("|d − 12.5| ≤ 0.3");
  expect(check.returnTask.explanation).toContain("|m − 20.4| ≤ 0.6");
  expect(check.entry.choiceChecks!["12.2 or 12.8 only"]).toContain("12.5");
  expect(check.returnTask.choiceChecks!["19.8 or 21 only"]).toContain("20.4");
  expect(confirmation("9.2")).toBe(`|L − ${(31 + 37) / 2}| ≤ ${(37 - 31) / 2}`);
});

it("converts both ways and distinguishes odd roots from even roots and reciprocals", () => {
  expect(answers("module-10-lesson-4")).toEqual([
    "⁶√(x⁵), x ≥ 0", "5/3", "√(p⁹)", "t^(3/5), all real t",
  ]);
  expect(confirmation("10.4")).toBe("1/√(x⁷), x > 0");
});

it("interprets negative, zero and positive discriminants as distinct real root counts", () => {
  const d = (a: number, b: number, c: number) => b ** 2 - 4 * a * c;
  expect(answers("module-12-lesson-6")).toEqual([
    d(1, -6, 10).toString().replace("-", "−") + ", none",
    "No real roots",
    "One distinct real root",
    d(4, 12, 9) + ", one",
  ]);
  expect(confirmation("12.6")).toBe(d(1, 3, -1) + ", two");
});
