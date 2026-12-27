import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { lessonChecks } from "@/lib/precalc/lesson-checks";

const stages = ["entry", "step", "retry", "returnTask"] as const;

it("keeps all 37 checks on the intended topics", () => {
  const links = Object.fromEntries(
    Object.entries(lessonChecks).map(([topic, checks]) => [
      topic,
      checks.map((check) => check.earlierLesson),
    ]),
  );
  expect(links).toEqual({
    "1.1": ["Integrated Math 1, Lesson 3.5", "Integrated Math 1, Lesson 4.2"],
    "1.2": [
      "Integrated Math 3, Lesson 1.1",
      "Integrated Math 1, Lesson 4.2",
      "Integrated Math 1, Lesson 4.2",
      "Integrated Math 2, Lesson 12.1",
      "Integrated Math 1, Lesson 4.2",
      "AP Precalculus, Topic 1.2",
    ],
    "1.3": ["Integrated Math 1, Lesson 4.2", "Integrated Math 3, Lesson 1.1"],
    "1.4": [
      "Integrated Math 2, Lesson 11.1",
      "Integrated Math 3, Lesson 2.1",
      "Integrated Math 2, Lesson 8.3",
      "AP Precalculus, Topic 1.3",
      "AP Precalculus, Topic 1.1",
    ],
    "1.5": [
      "Integrated Math 3, Lesson 1.4",
      "Integrated Math 3, Lesson 3.5",
      "Integrated Math 3, Lesson 1.4",
    ],
    "1.6": ["Integrated Math 1, Lesson 3.5"],
    "1.7": ["Integrated Math 3, Lesson 2.1"],
    "1.8": ["Integrated Math 3, Lesson 7.4"],
    "1.10": ["Integrated Math 3, Lesson 7.4"],
    "2.1": ["Integrated Math 1, Lesson 4.5"],
    "2.6": ["Integrated Math 1, Lesson 5.5", "Integrated Math 1, Lesson 8.3"],
    "2.7": ["Integrated Math 3, Lesson 4.1"],
    "2.10": ["Integrated Math 1, Lesson 5.6"],
    "3.8": ["Integrated Math 3, Lesson 9.2"],
    "2.13": ["Integrated Math 3, Lesson 6.1"],
    "4.14": ["AP Precalculus, Topic 4.10"],
    "3.3": ["AP Precalculus, Topic 3.2"],
    "3.13":["AP Precalculus, Topic 3.3","AP Precalculus, Topic 3.3"],
    "3.15": ["AP Precalculus, Topic 1.2"],
    "4.3": ["Integrated Math 1, Lesson 4.2", "AP Precalculus, Topic 1.2"],
    "4.13": ["AP Precalculus, Topic 4.12"],
  });
});

it("gives a distinct entry, earlier step, retry and return with one listed key each", () => {
  const prompts = new Set<string>();
  const titles = new Set<string>();
  for (const check of Object.values(lessonChecks).flat()) {
    titles.add(check.title.trim());
    for (const stage of stages) {
      const { prompt, choices, answer, explanation } = check[stage];
      prompts.add(prompt.trim());
      expect([3, 4]).toContain(choices.length);
      expect(new Set(choices.map((choice) => choice.trim())).size).toBe(choices.length);
      expect(choices).toContain(answer);
      expect(explanation.trim().length).toBeGreaterThan(15);
      expect([prompt, explanation, ...choices].join(" ")).not.toMatch(/\\|\$|<script|mastery/i);
    }
    expect(check.entry.answer).not.toBe(check.returnTask.answer);
    expect(check.step.answer).not.toBe(check.retry.answer);
  }
  expect(titles.size).toBe(37);
  expect(prompts.size).toBe(148);
});

function keys(topic: string, index = 0) {
  return stages.map((stage) => lessonChecks[topic][index][stage].answer);
}

it("distinguishes signed rates, real multiplicities and conjugate pairs", () => {
  expect(keys("1.2")).toEqual([
    "−7 m/s, descending",
    "The volume decreases by 6 L per minute on average.",
    "The height increases by 5 cm per second on average.",
    "−8 m/s, descending",
  ]);
  expect(keys("1.5")).toEqual([
    "−5 crosses (3), 2 touches (2)",
    "−7 and 1",
    "−4 and 3",
    "−3 crosses (5), 4 touches (4)",
  ]);
  expect(keys("1.5", 1)).toEqual([String(3 + 2), "5 + 2i", "−4 − 3i", String(2 + 2 + 2)]);
});

it("uses the correct tail directions, leading terms and asymptotes", () => {
  expect(keys("1.6")).toEqual(["Left −∞, right +∞", "−∞", "+∞", "Left −∞, right −∞"]);
  expect(keys("1.7")).toEqual(["y = 0 and y = 2x + 3", "−3x²", "5x³", "y = 3 and y = x − 4"]);
});

it("keeps holes out of solution sets and checks the limiting height in a construction", () => {
  expect(keys("1.8")).toEqual([
    "(−∞, −2) ∪ (−2, 1) ∪ {3}",
    "Exclude −6 and 3. Zero at −2.",
    "Exclude −5 and 4. Zero at 1.",
    "{−4} ∪ (−1, 6) ∪ (6, ∞)",
  ]);
  expect(keys("1.10")).toEqual([
    "12(x − 4)/[(x − 4)(x + 2)]",
    "Hole at (3, 3), asymptote x = −2",
    "Hole at (−2, −2), asymptote x = 2",
    "−15(x + 1)/[(x + 1)(x − 4)]",
  ]);
  expect(12 / (4 + 2)).toBe(2);
  expect(-15 / (-1 - 4)).toBe(3);
});

it("checks the sign on both sides of a double zero and keeps the hole excluded", () => {
  const [signs] = lessonChecks["1.8"];
  expect(signs.entry.prompt).toContain("[(x − 3)²(x + 2)]/[(x + 2)(x − 1)] ≤ 0");
  expect(signs.entry.choices).toContain("(−∞, 1) ∪ {3}");
  expect(signs.entry.choices).toContain("(−∞, −2) ∪ (−2, 1)");
  expect(signs.entry.explanation).toContain("positive on both sides of 3");
  expect(signs.returnTask.prompt).toContain("[(x + 4)²(x − 6)]/[(x − 6)(x + 1)] ≥ 0");
  expect(signs.returnTask.choices).toContain("{−4} ∪ (−1, ∞)");
  expect(signs.returnTask.choices).toContain("(−1, 6) ∪ (6, ∞)");
  expect(signs.returnTask.explanation).toContain("negative on both sides of −4");
});

it("separates the direction of change from the number of index steps", () => {
  const [check] = lessonChecks["2.1"];
  expect(check.title).toBe("Find the change for one index step");
  expect(keys("2.1")).toEqual(["−3", "−5", "7", "4"]);
  expect(check.confirmation?.answer).toBe("−2.5");
  expect(check.entry.choiceChecks?.["3"]).toMatch(/fall|decrease/);
  expect(check.entry.choicePractice?.["3"]).toBeUndefined();
  expect(check.returnTask.choicePractice?.["−4"]).toBeUndefined();
  const gaps = check.entry.choicePractice?.["−12"];
  expect(gaps?.step.answer).toBe("−6");
  expect(gaps?.retry.answer).toBe("8");
  expect(check.entry.choicePractice?.["−2.4"]).toBe(gaps);
  expect(check.returnTask.choicePractice?.["12"]).toBe(gaps);
  expect(check.returnTask.choicePractice?.["3"]).toBe(gaps);
});

it("checks the per-unit factor, positive base and initial output separately", () => {
  const check = lessonChecks["2.6"][1];
  expect(check.title).toBe("Fit the exponential model through two points");
  expect(keys("2.6", 1)).toEqual(["4·2^x", "3", "1/2", "16·(1/2)^x"]);
  for (const [task, a, b, first, last, y, z] of [
    [check.entry, 4, 2, 2, 4, 16, 64],
    [check.returnTask, 16, 1 / 2, 2, 4, 4, 1],
    [check.confirmation, 5, 3, 1, 4, 15, 405],
  ] as const) {
    expect(task?.answer).toBe(a + "·" + (b === 0.5 ? "(1/2)" : b) + "^x");
    expect([a * b ** first, a * b ** last]).toEqual([y, z]);
  }
  expect(check.entry.choiceChecks?.["4^x"]).toContain("steps");
  expect(check.returnTask.choiceChecks?.["64·(1/4)^x"]).toContain("steps");
  const base = check.entry.choicePractice?.["4·(−2)^x"];
  expect(base?.step.answer).toBe("5/2");
  expect(base?.retry.answer).toBe("1/4");
  expect(check.returnTask.choicePractice?.["16·(−1/2)^x"]).toBe(base);
  const initial = check.entry.choicePractice?.["16·2^x"];
  expect(initial?.step.answer).toBe("5");
  expect(initial?.retry.answer).toBe("56");
  expect(check.returnTask.choicePractice?.["4·(1/2)^x"]).toBe(initial);
});

it("compares signed errors, restricts time and reflects points and asymptotes", () => {
  expect(keys("2.6")).toEqual(["Q with −1, −1, −1", "−3", "4", "L with −1, 0, 0"]);
  expect(keys("2.7")).toEqual([
    "√(49 − 5t), 0 ≤ t ≤ 9.8, 3 m",
    "√(2x − 6), x ≥ 3",
    "1/√(12 − 3x), x < 4",
    "12/√(40 − 4t), 0 ≤ t < 10, 3",
  ]);
  expect(keys("2.10")).toEqual([
    "(1, 0) and (9, 1), x = 0, x > 0",
    "(6, −1), x = 4",
    "(−3, 0), x = −5",
    "(1, 0) and (10, 1), x = 0, x > 0",
  ]);
});

it("distinguishes zero area from a zero divisor in compositions", () => {
  const [composition] = lessonChecks["2.7"];
  expect(composition.entry.explanation).toContain("nonnegative");
  expect(composition.retry.explanation).toContain("12 − 3x > 0");
  expect(composition.returnTask.explanation).toContain("40 − 4t > 0");
  expect(composition.returnTask.explanation).toContain("12/√16 = 3");
  expect(composition.returnTask.choices).toContain("12/√(40 − 4t), 0 ≤ t ≤ 10, 3");
});

it("reflects unshifted exponential graphs with initial value one", () => {
  const [inverse] = lessonChecks["2.10"];
  for (const [task, base] of [[inverse.entry, 9], [inverse.returnTask, 10]] as const) {
    expect(task.prompt).toContain(`y = ${base}ˣ.`);
    expect(task.explanation).toContain("(0, 1)");
    expect(task.explanation).toContain(`(1/${base}, −1)`);
    expect(task.explanation).toContain(`(${base * base}, 2)`);
    expect(task.explanation).toContain("x > 0");
  }
});

it("separates a vertical ray or secant from a zero and distinguishes rates from slope", () => {
  expect(keys("3.8")).toEqual([
    "−1, 1, 3. Increasing. Asymptotes ±π/5. Period 2π/5.",
    "−1/2 and undefined",
    "−4 and undefined",
    "−1, −2, −3. Decreasing. Asymptotes ±5π/2. Period 5π.",
  ]);
  expect(keys("4.3")).toEqual(["0, 2, undefined", "Undefined", "−2 and undefined", "3, −9, −3"]);
});

it("connects both tangent graphs to the undefined ratio at a vertical ray", () => {
  const [tangent] = lessonChecks["3.8"];
  expect(tangent.entry.prompt).toContain("−π/10, 0 and π/10");
  expect(tangent.returnTask.prompt).toContain("−5π/4, 0 and 5π/4");
  expect(tangent.step.explanation).toContain("Examples 3 and 4 in " + tangent.earlierLesson);
  expect(tangent.retry.prompt).not.toContain("(0, −7)");
  for (const task of [tangent.entry, tangent.returnTask]) {
    expect(task.prompt).toMatch(/unit circle/i);
    expect(task.explanation).toContain("−1, 0 and 1");
    expect(task.explanation).toContain("±π/2");
    expect(task.explanation).toContain("y/x is undefined");
  }
});

it("matches the independently reviewed keys for 13 added skill checks", () => {
  expect(keys("1.1", 0)).toEqual([
    "[−6, −2], [3, 7], [−2, 3]",
    "It increases.",
    "It decreases.",
    "[4, 8], [−5, 0], [0, 4]",
  ]);
  expect(keys("1.1", 1)).toEqual([
    "It rises in a straight line, then rises at half the initial rate.",
    "The height rises more slowly.",
    "It rises more steeply.",
    "2 then 6",
  ]);
  expect(keys("1.2", 1)).toEqual(["C", "−4", "−3/2", "Q"]);
  expect(keys("1.2", 2)).toEqual(["C, A, B", "−2", "1/2", "Q, R, P"]);
  expect(keys("1.2", 3)).toEqual(["[3, 8]", "3", "x = −4", "[−2, 5]"]);
  expect(keys("1.2", 4)).toEqual([
    "Volume in the original tank",
    "Elevation falls 18 meters per kilometer.",
    "−7 milliliters per poster",
    "x = distance from the gate, y = distance to the wall",
  ]);
  expect(keys("1.3", 0)).toEqual([
    "Quadratic of degree 2",
    "Yes. Both slopes are 3.",
    "No. The slopes are −2 and −1.",
    "Linear",
  ]);
  expect(keys("1.3", 1)).toEqual([
    "Concave up because the rates increase",
    "−3",
    "4",
    "Concave down because the rates decrease",
  ]);
  expect(keys("1.4", 0)).toEqual(["4 and −4", "−3x³", "5x³", "5 and 7"]);
  expect(keys("1.4", 1)).toEqual([
    "Left up and right down.",
    "6 and −8",
    "9 and −1",
    "Both go down.",
  ]);
  expect(keys("1.4", 2)).toEqual(["0 and 4", "−6", "5", "1 and −4"]);
  expect(keys("1.4", 3)).toEqual([
    "Positive and decreasing",
    "The graph is concave up.",
    "Concave down",
    "Negative and increasing",
  ]);
  expect(keys("1.5", 2)).toEqual(["(−5, 2) ∪ (7, ∞)", "−4 and 3", "−3 and 6", "(−∞, −2] ∪ {4}"]);
});
it("distinguishes an endpoint comparison from a change throughout the interval", () => {
  const text = readFileSync("curriculum/precalc/topics/unit-1-topic-1.2.md", "utf8");
  expect(text).not.toMatch(
    /average rate of change indicates the function is (increasing|decreasing)/i,
  );
  expect(text).toContain("The average rate compares the endpoints");
});

it("checks horizontal sections, both inverse rules and the feasibility of earlier states", () => {
  expect(keys("1.4", 4)).toEqual([
    "Negative and decreasing",
    "Zero",
    "Negative",
    "Positive and decreasing",
  ]);
  expect(keys("2.13")).toEqual([
    "2^(x − 1) − 3, all real x",
    "5³ = 125",
    "log₄(1/16) = −2",
    "log₃(x + 2) + 4, x > −2",
  ]);
  expect(keys("4.14")).toEqual(["More than one", "(14, 6)", "(10, 14)", "No feasible state"]);
});

it("compares local slopes before choosing the least rate", () => {
  expect(keys("1.2", 5)).toEqual(["B, A, C", "K", "N", "R, P, Q"]);
});

it("uses the signed unit circle coordinates and checks for a zero denominator", () => {
  expect(keys("3.3")).toEqual([
    "√3/2, −1/2, −√3",
    "−4/5, 3/5, −4/3",
    "1, 0, undefined",
    "−√2/2, −√2/2, 1",
  ]);
});

it("compares signed radius with distance and coordinate rates with slope", () => {
  expect(keys("3.15")).toEqual([
    "−12/π and −4/π",
    "A loss of 3 L per minute",
    "A gain of 5 m per second",
    "8/π and 4/π",
  ]);
  expect(keys("4.3", 1)).toEqual([
    "−3, 6, −2",
    "A gain of 7 cm per day",
    "A loss of 2 m per second",
    "0, −5, undefined",
  ]);
});

it("distinguishes a matrix product from the reverse product on a column vector", () => {
  expect(keys("4.13")).toEqual([
    "[[1, −2], [0, −1]], (−5, −3), (7, −3)",
    "(3, 2) and (7, 3)",
    "(−2, 1) and (−7, 6)",
    "[[0, −3], [1, 0]], (−6, −1), (−2, −3)",
  ]);
});

it("gives each incorrect entry and return choice its own mathematical check", () => {
  let count = 0;
  for (const check of Object.values(lessonChecks).flat()) {
    for (const stage of ["entry", "returnTask"] as const) {
      const task = check[stage];
      const label = check.title + " " + stage;
      const prompts = task.choiceChecks ?? {};
      const wrong = task.choices.filter((choice) => choice !== task.answer);
      expect(Object.keys(prompts).sort(), label).toEqual([...wrong].sort());
      expect(new Set(Object.values(prompts)).size, label).toBe(wrong.length);
      for (const option of wrong) {
        const prompt = prompts[option];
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
  expect(count).toBe(210);
});

it("checks the mathematical step specific to the selected option", () => {
  const [signs] = lessonChecks["1.8"];
  const domain = signs.entry.choiceChecks!;
  expect(domain["(−∞, 1) ∪ {3}"]).toMatch(/−2.*denominator|denominator.*−2/);
  expect(domain["(−∞, −2) ∪ (−2, 1)"]).toMatch(/3.*zero|zero.*3/);
  expect(domain["(−∞, −2) ∪ (−2, 1] ∪ {3}"]).toMatch(/denominator.*1|1.*denominator/);

  const [composition] = lessonChecks["2.7"];
  const display = composition.returnTask.choiceChecks!;
  expect(display["12/√(40 − 4t), 0 ≤ t ≤ 10, 3"]).toMatch(/denominator.*10|10.*denominator/);
  expect(display["12/√(40 − 4t), 0 ≤ t ≤ 12, 3"]).toMatch(/square root.*1[12]|1[12].*square root/);
  expect(display["12/(40 − 4t), 0 ≤ t < 10, 0.75"]).toMatch(/√|square root/);

  const [transition] = lessonChecks["4.14"];
  const states = transition.returnTask.choiceChecks!;
  expect(states["(−4, 14)"]).toMatch(/negative|nonnegative/);
  expect(states["(4, 6)"]).toMatch(/second row|half of 6/);
  expect(states["(3, 7)"]).toMatch(/today|unchanged/);
});

it("checks the specific operation suggested by each AP answer without repeating a correct step", () => {
  const routes = [
    ["1.5", 1, "2", "8", String(4 + 3), String(2 + 5 + 1)],
    [
      "2.7",
      0,
      "√(49 − 5t), 0 ≤ t ≤ 9.8, 9 m",
      "12/(40 − 4t), 0 ≤ t < 10, 0.75",
      String(Math.sqrt(64)),
      String(30 / Math.sqrt(36)),
    ],
    [
      "2.10",
      0,
      "(1, 0) and (9, 1), x = 0, all real x",
      "(1, 0) and (10, 1), x = 0, all real x",
      "x > 3",
      "x < 7",
    ],
    [
      "3.8",
      0,
      "−1, 1, 3. Increasing. Asymptotes ±π/2. Period π.",
      "−1, −2, −3. Decreasing. Asymptotes ±5π. Period 10π.",
      "±π/6 and π/3",
      "±2π and 4π",
    ],
    [
      "3.8",
      0,
      "−2, 0, 2. Increasing. Asymptotes ±π/5. Period 2π/5.",
      "3, 2, 1. Decreasing. Asymptotes ±5π/2. Period 5π.",
      String(3 * 2 + 4),
      String(-2 * -4 - 3),
    ],
    ["3.15", 0, "−12/π and −12/π", "8/π and 8/π", "−9 and 1", "10 and −4"],
    [
      "4.3",
      0,
      "0, 8, undefined",
      "6, −18, −3",
      String((27 - 7) / (8 - 3)),
      "−" + (19 - 4) / (7 - 2),
    ],
  ] as const;
  for (const [topic, index, first, last, step, retry] of routes) {
    const target = lessonChecks[topic][index];
    const route = target.entry.choicePractice?.[first];
    expect(route, topic + " " + first).toBeDefined();
    expect(target.returnTask.choicePractice?.[last]).toBe(route);
    expect(route?.step.answer).toBe(step);
    expect(route?.retry.answer).toBe(retry);
  }
  const [composition] = lessonChecks["2.7"];
  expect(composition.entry.choicePractice?.["√(49 − 5t), t ≥ 0, 3 m"]).toBeUndefined();
  const [secant, rates] = lessonChecks["4.3"];
  expect(secant.entry.choicePractice?.["0, 2, 0"]).toBeUndefined();
  expect(rates.entry.choicePractice?.["−3, 6, −1/2"]?.step.answer).toBe("−3");
  expect(rates.entry.choicePractice?.["−3, 6, −1/2"]?.retry.answer).toBe("2/5");
  expect(rates.returnTask.choicePractice?.["0, −5, 0"]?.step.answer).toBe("Undefined");
  expect(rates.returnTask.choicePractice?.["0, −5, 0"]?.retry.answer).toBe("0 and undefined");
  expect(lessonChecks["4.14"][0].returnTask.choicePractice?.["(−4, 14)"]?.step.answer).toBe(
    "Neither",
  );
});

it("binds each AP practice pair to a listed wrong answer with one key per new question", () => {
  const targets = Object.values(lessonChecks).flat();
  const seen = new Set(targets.flatMap((target) => stages.map((stage) => target[stage].prompt)));
  const practices = new Set();
  for (const { entry, returnTask } of targets) {
    for (const question of [entry, returnTask]) {
      for (const [choice, practice] of Object.entries(question.choicePractice ?? {})) {
        expect(question.choices).toContain(choice);
        expect(choice).not.toBe(question.answer);
        expect(question.choiceChecks?.[choice]).toBeTruthy();
        if (practices.has(practice)) continue;
        practices.add(practice);
        expect(practice.earlierLesson).toMatch(
          /^(AP Precalculus, Topic |Integrated Math |This lesson, )/,
        );
        for (const item of [practice.step, practice.retry]) {
          expect(seen.has(item.prompt)).toBe(false);
          seen.add(item.prompt);
          expect(new Set(item.choices).size).toBe(item.choices.length);
          expect(item.choices).toContain(item.answer);
          expect(item.explanation.length).toBeGreaterThan(20);
        }
      }
    }
  }
  expect(practices.size).toBeGreaterThanOrEqual(10);
});

it("gives each AP lesson check a fresh confirmation with a worked solution", () => {
  const checks = Object.values(lessonChecks).flat();
  const used = new Set(checks.flatMap((check) => stages.map((stage) => check[stage].prompt)));
  for (const check of checks) {
    for (const challenge of [check.entry, check.returnTask]) {
      for (const route of Object.values(challenge.choicePractice ?? {})) {
        used.add(route.step.prompt);
        used.add(route.retry.prompt);
      }
    }
  }
  for (const check of checks) {
    const task = check.confirmation;
    expect(task, check.title).toBeDefined();
    if (!task) continue;
    expect(used.has(task.prompt.trim())).toBe(false);
    used.add(task.prompt.trim());
    expect([3, 4]).toContain(task.choices.length);
    expect(new Set(task.choices.map((c) => c.trim())).size).toBe(task.choices.length);
    expect(task.choices).toContain(task.answer);
    expect(task.explanation.length).toBeGreaterThan(40);
    expect([task.prompt, task.explanation, ...task.choices].join(" ")).not.toMatch(
      /[;:$]|<script|mastery/i,
    );
  }
});

function confirmKey(topic: string, index = 0) {
  return lessonChecks[topic][index].confirmation?.answer;
}

it("checks the new extrema, signed rates, differences and flow rates", () => {
  expect(confirmKey("1.1")).toBe("[1, 6], [−7, −4], [−4, 1]");
  expect(confirmKey("1.1", 1)).toBe([144 / 36, 144 / 24].join(" then "));
  expect(confirmKey("1.2")).toBe((157 - 67) / (19 - 4) + " m/s, ascending");
  expect(confirmKey("1.2", 1)).toBe("N");
  expect(confirmKey("1.2", 2)).toBe("Z, X, Y");
  expect(confirmKey("1.2", 3)).toBe("[" + -12 / (2 * -3) + ", 9]");
  expect(confirmKey("1.2", 4)).toBe("Length left on the roll");
  expect(confirmKey("1.2", 5)).toBe("V, W, U");
  expect(confirmKey("1.3")).toBe("Quadratic with second differences of 18");
  expect(confirmKey("1.3", 1)).toBe("−6, −4, −2. Concave up.");
  expect(confirmKey("1.4")).toBe("3 and −6");
  expect(confirmKey("1.4", 1)).toBe("Left down and right up.");
  expect(confirmKey("1.4", 2)).toBe("2 and −5");
  const rates = lessonChecks["1.4"][3].confirmation;
  expect(rates?.prompt).toContain("(0, 14), (1, 12), (2, 8) and (3, 2)");
  expect(rates?.explanation).toContain("−2, −4 and −6");
  expect(confirmKey("1.4", 3)).toBe("Negative and decreasing");
  expect(confirmKey("1.4", 4)).toBe("Positive and increasing");
});

it("retains double zeros, excluded inputs and asymptotes in confirmation questions", () => {
  expect(confirmKey("1.5")).toBe("−6 touches (2), 3 crosses (3)");
  expect(confirmKey("1.5", 1)).toBe(String(4 + 1 + 2));
  expect(confirmKey("1.5", 2)).toBe("{−3} ∪ [5, ∞)");
  expect(confirmKey("1.6")).toBe("Left +∞, right −∞");
  expect(confirmKey("1.7")).toBe("y = −2 and y = 3x − 5");
  expect(confirmKey("1.8")).toBe("(−∞, −5) ∪ (−5, 2) ∪ {7}");
  expect(confirmKey("1.10")).toBe(3 * (5 + 3) + "(x − 5)/[(x − 5)(x + 3)]");
});

it("compares signed residuals and checks domains, inverse points and shifts", () => {
  const residuals = [6, 9, 16].map((y, x) => y - (2 * x * x + x + 5));
  expect(confirmKey("2.6")).toBe("Q with " + residuals.join(", "));
  expect(confirmKey("2.7")).toBe("18/√(54 − 6t), 0 ≤ t < 9, " + 18 / Math.sqrt(54 - 6 * 3));
  expect(confirmKey("2.10")).toBe("(1, 0) and (6, 1), x = 0, x > 0");
  expect(confirmKey("2.13")).toBe("4^(x + 3) + 5, all real x");
});

it("checks transformed tangent, polar distances, secants and matrix order", () => {
  expect(lessonChecks["3.3"][0].confirmation?.prompt).toContain("altitude");
  expect(confirmKey("3.3")).toBe("−1/2, √3/2, −√3/3");
  expect(confirmKey("3.8")).toBe("−5, −2, 1. Increasing. Asymptotes ±π/6. Period π/3.");
  expect(confirmKey("3.15")).toBe("−" + (7 + 3) + "/π and " + (7 - 3) + "/π");
  expect(confirmKey("4.3")).toBe(
    [(-12 - -4) / 4, (25 - 9) / 4, (25 - 9) / (-12 - -4)].join(", ").replaceAll("-", "−"),
  );
  expect(confirmKey("4.3", 1)).toBe("0, 7, undefined");
  expect(confirmKey("4.13")).toBe("[[−1, −3], [0, 1]], (−8, 2), (4, 2)");
  expect(confirmKey("4.14")).toBe("(12, 8)");
});

it("distinguishes a half turn from a full turn and the modulus from the argument",()=>{
 expect(keys("3.13")).toEqual(["(−5, 4π/3)","(−3, 4)","(2, −7)","(7, 3π/4)"]);
 expect(confirmKey("3.13")).toBe("(−8, π/6)");
 expect(keys("3.13",1)).toEqual(["6, 5π/6","2π/3","7π/4","10, 7π/6"]);
 expect(confirmKey("3.13",1)).toBe("−3 + 3√3i");
 const c=lessonChecks["3.13"][1];
 const scale=c.entry.choicePractice?.["36, 5π/6"];
 expect(scale?.step.answer).toBe("5");
 expect(c.returnTask.choicePractice?.["100, 7π/6"]).toBe(scale);
});
