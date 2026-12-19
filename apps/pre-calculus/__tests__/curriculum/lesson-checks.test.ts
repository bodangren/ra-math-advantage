import { expect, it } from "vitest";
import { lessonChecks } from "@/lib/lesson-checks";

const stages = ["entry", "step", "retry", "returnTask"] as const;

it("keeps the 12 earlier skills on the intended topics, including two separate 1.5 checks", () => {
  const links = Object.fromEntries(
    Object.entries(lessonChecks).map(([topic, checks]) => [
      topic,
      checks.map((check) => check.earlierLesson),
    ]),
  );
  expect(links).toEqual({
    "1.2": ["Integrated Math 3, Lesson 1.1"],
    "1.5": ["Integrated Math 3, Lesson 1.4", "Integrated Math 3, Lesson 3.5"],
    "1.6": ["Integrated Math 1, Lesson 3.5"],
    "1.7": ["Integrated Math 3, Lesson 2.1"],
    "1.8": ["Integrated Math 3, Lesson 7.4"],
    "1.10": ["Integrated Math 3, Lesson 7.4"],
    "2.6": ["Integrated Math 1, Lesson 5.5"],
    "2.7": ["Integrated Math 3, Lesson 4.1"],
    "2.10": ["Integrated Math 1, Lesson 5.6"],
    "3.8": ["Integrated Math 3, Lesson 9.3"],
    "4.3": ["Integrated Math 1, Lesson 4.2"],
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
  expect(titles.size).toBe(12);
  expect(prompts.size).toBe(48);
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
  expect(keys("1.6")).toEqual([
    "Left −∞, right +∞",
    "−∞",
    "+∞",
    "Left −∞, right −∞",
  ]);
  expect(keys("1.7")).toEqual(["y = 0 and y = 2x + 3", "−3x²", "5x³", "y = 3 and y = x − 4"]);
});

it("keeps holes out of solution sets and checks the limiting height in a construction", () => {
  expect(keys("1.8")).toEqual([
    "[−4, −1) ∪ (−1, 2)",
    "Exclude −6 and 3. Zero at −2.",
    "Exclude −5 and 4. Zero at 1.",
    "(−∞, −3) ∪ [2, 5) ∪ (5, ∞)",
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

it("compares signed errors, restricts time and reflects points and asymptotes", () => {
  expect(keys("2.6")).toEqual(["Q with −1, −1, −1", "−3", "4", "L with −1, 0, 0"]);
  expect(keys("2.7")).toEqual([
    "√(49 − 5t), 0 ≤ t ≤ 9.8, 3 m",
    "√(2x − 6), x ≥ 3",
    "√(12 − 3x), x ≤ 4",
    "√(64 − 4t), 0 ≤ t ≤ 16, 6 m/s",
  ]);
  expect(keys("2.10")).toEqual([
    "(3, 0) and (5, 1), x = 2",
    "(6, −1), x = 4",
    "(−3, 0), x = −5",
    "(−3, 0) and (−2, 1), x = −4",
  ]);
});

it("separates a vertical ray or secant from a zero and distinguishes rates from slope", () => {
  expect(keys("3.8")).toEqual([
    "Increasing, (0, 1), ±π/4, period π/2",
    "−1/2 and undefined",
    "−4 and undefined",
    "Decreasing, (0, −2), ±3π/2, period 3π",
  ]);
  expect(keys("4.3")).toEqual(["0, 2, undefined", "Undefined", "−2 and undefined", "3, −9, −3"]);
});

it("connects both tangent graphs to the undefined ratio at a vertical ray", () => {
  const [tangent] = lessonChecks["3.8"];
  for (const task of [tangent.entry, tangent.returnTask]) {
    expect(task.explanation).toContain("±π/2");
    expect(task.explanation).toContain("y/x is undefined");
  }
});
