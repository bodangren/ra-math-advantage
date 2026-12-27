import { expect, it } from "vitest";
import { changeTransfer } from "@/lib/precalc/practice/change-transfer";
import { changeRecovery } from "@/lib/precalc/practice/change-recovery";

const cases = [
  [856, "increasing", "1, Lesson 3.5", "It increases.", "[1, 5]", "[−4, 3]"],
  [856, "decreasing", "1, Lesson 3.5", "It decreases.", "[−6, −2]", "[1, 8]"],
  [856, "constant", "1, Lesson 3.5", "Equal outputs", "[−4, 1]", "[2, 9]"],
  [857, "lowerRate upperRate", "1, Lesson 2.7", "3 cm", "4 cm/s", "3 then 6"],
  [857, "joinTime", "1, Lesson 2.2", "8 cm", "3 s", "5 s"],
  [857, "fillTime", "1, Lesson 2.2", "5t = 20, t = 4", "7 s", "9 s"],
  [
    857,
    "graph",
    "1, Lesson 4.2",
    "The height rises more slowly.",
    "It rises more steeply.",
    "(2, 9), (5, 12)",
  ],
  [858, "rate1 rate2 rate3", "3, Lesson 1.1", "−3", "4", "−5 cm/min"],
  [858, "fastest", "3, Lesson 1.1", "4", "B", "C"],
  [858, "largest", "1, Lesson 1.1", "13 − 4", "B", "A"],
  [860, "displacement", "1, Lesson 1.1", "3 − 10", "8 m", "−5 m"],
  [
    860,
    "velocity",
    "3, Lesson 1.1",
    "The volume decreases by 6 L per minute on average.",
    "The height increases by 5 cm per second on average.",
    "−3 m/s",
  ],
  [860, "speed", "1, Lesson 1.5", "|7 − 0| + |3 − 7|", "3 m/s", "4 m/s"],
  [861, "axis", "2, Lesson 12.1", "3", "x = −4", "[−2, 5]"],
  [861, "left right", "AP Precalculus, Topic 1.1", "Left", "Right", "[−2, 6]"],
  [861, "rate", "3, Lesson 1.1", "−9", "−4", "−5"],
  [
    863,
    "quantity",
    "1, Lesson 4.2",
    "Elevation falls 18 meters per kilometer.",
    "−7 milliliters per poster",
    "x = distance from the gate, y = distance to the wall",
  ],
  [863, "intercept", "1, Lesson 4.3", "18", "35", "52"],
  [863, "slope", "1, Lesson 4.2", "−6", "−5", "−4"],
  [863, "stop", "1, Lesson 3.4", "0", "6", "9"],
] as const;
it.each(cases)("checks row %i parts %s", (row, ids, lesson, ...answers) => {
  const parts = ids.split(" ");
  const check = changeRecovery(row, parts[0])!;
  expect(check.earlierLesson).toBe(lesson.startsWith("AP") ? lesson : "Integrated Math " + lesson);
  for (const id of parts) expect(changeRecovery(row, id)).toBe(check);
  const questions = [check.step, check.retry, check.returnTask];
  expect(new Set(questions.map((q) => q.prompt)).size).toBe(3);
  expect(questions.map((q) => q.answer)).toEqual(answers);
  for (const { choices, answer, explanation } of questions) {
    expect(new Set(choices).size).toEqual(choices.length);
    expect([3, 4]).toContain(choices.length);
    expect(choices).toContain(answer);
    expect(explanation.length).toBeGreaterThan(20);
  }
});
it("routes the 24 graded parts to the correct operation on all 12 attempts", () => {
  const titles = new Set<string>();
  for (const row of new Set(cases.map((c) => c[0]))) {
    const ids = cases.filter((c) => c[0] === row).flatMap((c) => c[1].split(" "));
    for (const id of ids) titles.add(changeRecovery(row, id)!.title);
    for (let seed = 0; seed < 12; seed++) {
      expect(changeTransfer(row, seed)!.parts.map((p) => p.id)).toEqual(ids);
    }
    for (const id of ["unknown", "", "constructor", "toString", "__proto__"])
      expect(changeRecovery(row, id)).toBeUndefined();
  }
  expect(titles.size).toBe(cases.length);
  expect(changeRecovery(859, "rate1")).toBeUndefined();
  expect(changeRecovery(0, "axis")).toBeUndefined();
});
