import { expect, it } from "vitest";
import { ratesRecovery } from "@/lib/precalc/practice/rates-recovery";
import { ratesTransfer } from "@/lib/precalc/practice/rates-transfer";

const cases = [
  [859, ["rate1", "rate2", "rate3"], "Integrated Math 1, Lesson 4.2", ["−4", "−3/2", "−2"]],
  [
    862,
    ["rate1", "rate2", "rate3", "rate4"],
    "Integrated Math 1, Lesson 4.2",
    ["−4", "−3/2", "−2"],
  ],
  [859, ["order"], "AP Precalculus, Topic 1.2", ["K", "N", "R, P, Q"]],
  [862, ["least"], "AP Precalculus, Topic 1.2", ["K", "N", "R, P, Q"]],
  [
    864,
    ["rate1", "rate2", "rate3", "rate4"],
    "Integrated Math 3, Lesson 1.1",
    ["−3", "4", "−8 m/s, descending"],
  ],
  [
    865,
    ["rate1", "rate2", "rate3", "rate4"],
    "Integrated Math 3, Lesson 1.1",
    ["−3", "4", "−8 m/s, descending"],
  ],
  [864, ["prediction"], "AP Precalculus, Topic 1.3", ["−7", "17", "4"]],
  [864, ["model"], "AP Precalculus, Topic 1.3", ["Linear", "Quadratic", "Neither"]],
  [
    865,
    ["concavity"],
    "AP Precalculus, Topic 1.3",
    ["The graph is concave up.", "Concave down", "No quadratic fits"],
  ],
  [
    866,
    ["velocity1", "velocity2", "velocity3"],
    "AP Precalculus, Topic 1.2",
    ["−4 m/s", "5 m/s", "−3 m/s"],
  ],
  [866, ["sign"], "AP Precalculus, Topic 1.1", ["Zero", "Negative", "Positive"]],
  [866, ["trend"], "AP Precalculus, Topic 1.3", ["Increases", "Decreases", "Increasing"]],
  [866, ["speed"], "Integrated Math 1, Lesson 1.5", ["7 m/s", "4 m/s", "Decreasing"]],
  [
    640,
    ["local-maximum", "local-minimum"],
    "Integrated Math 2, Lesson 8.3",
    ["−6", "5", "2 and 6"],
  ],
  [
    640,
    ["absolute-maximum", "absolute-minimum"],
    "Integrated Math 2, Lesson 8.3",
    ["(4, 8)", "(1, −4) and (5, −4)", "(2, 7) and (8, 7)"],
  ],
] as const;

it.each(cases)("checks the missed operation for row %i and part %j", (row, parts, lesson, keys) => {
  const check = ratesRecovery(row, parts[0])!;
  expect(check.earlierLesson).toBe(lesson);
  expect(check.title.trim()).not.toBe("");
  for (const id of parts) expect(ratesRecovery(row, id)).toEqual(check);
  const questions = [check.step, check.retry, check.returnTask];
  expect(questions.map((q) => q.answer)).toEqual(keys);
  expect(new Set(questions.map((q) => q.prompt)).size).toBe(3);
  for (const q of questions) {
    expect([3, 4]).toContain(q.choices.length);
    expect(new Set(q.choices).size).toBe(q.choices.length);
    expect(q.choices).toContain(q.answer);
    expect(q.explanation.length).toBeGreaterThan(16);
  }
});

it("covers all 30 parts without routing unrelated IDs or merging different errors", () => {
  const titles = new Set<string>();
  for (const [row, parts] of cases) {
    titles.add(ratesRecovery(row, parts[0])!.title);
  }
  expect(titles.size).toBe(12);
  expect(cases.flatMap(([, parts]) => parts)).toHaveLength(30);
  for (const row of [859, 862, 864, 865, 866, 640]) {
    const ids = cases.filter(([r]) => r === row).flatMap(([, parts]) => parts);
    for (let seed = 0; seed < 12; seed++) {
      expect(
        ratesTransfer(row, seed)!
          .parts.map((p) => p.id)
          .sort(),
      ).toEqual(ids.slice().sort());
    }
    for (const id of [
      "",
      "unknown",
      "toString",
      "rate5",
      "rate01",
      "velocity4",
      "absolute-max",
      "order",
      "model",
      "trend",
      "speed",
      "rate4",
      "least",
      "prediction",
      "concavity",
    ]) {
      if (!ids.some((part) => part === id)) expect(ratesRecovery(row, id)).toBeUndefined();
    }
  }
  expect(ratesRecovery(856, "rate1")).toBeUndefined();
});
