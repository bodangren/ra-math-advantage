import { expect, it } from "vitest";
import { polynomialsRecovery } from "@/lib/precalc/practice/polynomials-recovery";
import { polynomialsTransfer } from "@/lib/precalc/practice/polynomials-transfer";

const routes = [
  [867, ["coefficient"], "1, Lesson 3.2", ["−4x³", "6x⁴", "−9"]],
  [867, ["left"], "3, Lesson 2.1", ["Positive", "Negative", "+∞"]],
  [867, ["right"], "3, Lesson 2.1", ["Negative", "Positive", "−∞"]],
  [868, ["degree"], "2, Lesson 11.1", ["−3x³", "5x³", "5 and 7"]],
  [868, ["coefficient"], "2, Lesson 11.3", ["−10", "−3", "2"]],
  [872, ["lower", "upper"], "2, Lesson 11.7", ["−8 and 8", "−5 and 5", "−3 and 3"]],
  [872, ["lowerCount", "upperCount"], "3, Lesson 3.5", ["5", "4", "7"]],
  [872, ["crossings"], "3, Lesson 3.5", ["+, +", "+, −", "−6 only"]],
  [870, ["imaginary"], "3, Lesson 3.5", ["5 + 2i", "−4 − 3i", "6"]],
  [870, ["multiplicity"], "3, Lesson 3.5", ["3", "2", "4"]],
  [870, ["linear"], "3, Lesson 1.3", ["8", "−6", "10"]],
  [870, ["constant"], "3, Lesson 1.3", ["13", "41", "50"]],
  [870, ["degree"], "3, Lesson 3.5", ["4", "5", "9"]],
  [760, ["lower", "upper"], "3, Lesson 1.4", ["−4 and 3", "−3 and 6", "(−∞, −2] ∪ {4}"]],
  [760, ["signs"], "3, Lesson 1.7", ["Positive", "Negative", "+, −, −"]],
  [760, ["solution"], "3, Lesson 1.7", ["[−3, 5]", "(−4, 2)", "{−5} ∪ [3, ∞)"]],
  [874, ["degree"], "2, Lesson 11.1", ["−3x³", "5x³", "5 and 7"]],
  [874, ["coefficient"], "3, Lesson 2.5", ["12", "−20", "−18"]],
  [874, ["left"], "3, Lesson 2.1", ["Positive", "Negative", "+∞"]],
  [874, ["right"], "3, Lesson 2.1", ["Negative", "Positive", "−∞"]],
] as const;
it.each(routes)("checks the operation for row %i, part %s", (row, ids, lesson, keys) => {
  for (const part of ids) {
    const check = polynomialsRecovery(row, part)!;
    expect(check.earlierLesson).toBe("Integrated Math " + lesson);
    const questions = [check.step, check.retry, check.returnTask];
    expect(questions.map((q) => q.answer)).toEqual(keys);
    expect(new Set(questions.map((q) => q.prompt)).size).toBe(3);
    for (const q of questions) {
      expect([3, 4]).toContain(q.choices.length);
      expect(new Set(q.choices).size).toBe(q.choices.length);
      expect(q.choices).toContain(q.answer);
      expect(q.explanation.length).toBeGreaterThan(25);
    }
  }
});
it("checks the product of the constants only when both leading powers cancel", () => {
  for (let attempt = 1; attempt <= 24; attempt++) {
    const seed = (attempt - 1) % 12;
    const [degree] = polynomialsTransfer(868, seed)!.parts;
    const product = degree.answer === 2 + (seed % 4);
    const check = polynomialsRecovery(868, "coefficient", attempt)!;
    expect([check.step.answer, check.retry.answer, check.returnTask.answer]).toEqual(
      product ? ["−12", "12", "20"] : ["−10", "−3", "2"],
    );
  }
});

it("routes exactly the scored parts in every variant and separates operations", () => {
  for (const row of [760, 867, 868, 870, 872, 874]) {
    const expected = routes.filter((r) => r[0] === row);
    for (let seed = 0; seed < 12; seed++) {
      const parts = polynomialsTransfer(row, seed)!.parts;
      expect(parts.map((p) => p.id).sort()).toEqual(expected.flatMap((r) => r[1]).sort());
      expect(new Set(parts.map((p) => polynomialsRecovery(row, p.id)?.title)).size).toBe(
        expected.length,
      );
    }
    for (const bad of ["unknown", "constructor", "toString", "__proto__", ""])
      expect(polynomialsRecovery(row, bad)).toBeUndefined();
  }
  expect(polynomialsRecovery(866, "degree")).toBeUndefined();
});
