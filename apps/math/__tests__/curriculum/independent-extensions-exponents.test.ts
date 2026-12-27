// @vitest-environment node
import { expect, it } from "vitest";
import { authoredPractice } from "@/lib/activities/server-grading";
import {
  gradeLesson11Practice,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";

function grade(
  lesson: string,
  n: number,
  parent: number,
  values: (string | number)[],
  plot?: { x: number; y: number }[],
) {
  const practice = authoredPractice(lesson, n, "independent")!;
  expect(practice).toBeDefined();
  const template = authoredPractice(lesson, parent, "independent")!;
  expect(practice.prompt).not.toBe(template.prompt);
  expect(practice.fields.map((f) => f.id)).toEqual(template.fields.map((f) => f.id));
  expect(JSON.stringify(publicLesson11Practice(practice))).not.toMatch(/"answer"|"expectedPoints"/);
  const answers = Object.fromEntries(practice.fields.map(({ id }, i) => [id, String(values[i])]));
  const correct = { ...answers, ...(plot ? { plot } : {}) };
  const marked = gradeLesson11Practice(practice, correct, true);
  expect(marked.filter((p) => !p.isCorrect).map((p) => p.partId)).toEqual([]);
  expect(marked).toHaveLength(values.length + (plot ? 1 : 0));
  for (const part of marked) {
    const miss = part.partId;
    const changed = { ...correct, [miss]: miss === "plot" ? [{ x: 1, y: 1 }] : "34567" };
    expect(
      gradeLesson11Practice(practice, changed, true)
        .filter((p) => !p.isCorrect)
        .map((p) => p.partId),
      miss,
    ).toEqual([miss]);
  }
  return practice;
}
it.each([
  [5, 18, 0.75, 7, 3.28, 3.3],
  [6, 14, 0.8, 6, 3.8, 3.8],
])(
  "checks the plotted time and both whole-year values for example %i",
  (n, start, factor, target, x, years) => {
    const crossing = Math.log(target / start) / Math.log(factor);
    expect(Number(crossing.toFixed(2))).toBe(x);
    expect(Number(crossing.toFixed(1))).toBe(years);
    expect(start * factor ** 3).toBeGreaterThan(target);
    expect(start * factor ** 4).toBeLessThan(target);
    const task = grade(
      "5.2",
      n,
      2,
      [
        start + "(" + factor + ")^x",
        target,
        x,
        target,
        (start * factor ** 3).toFixed(2),
        (start * factor ** 4).toFixed(2),
        years,
      ],
      [{ x, y: target }],
    );
    expect(task.graph).toMatchObject({
      findIntersections: true,
      horizontalTargetField: "target",
      exponentialFunctions: [{ fieldId: "model", variable: "x" }],
    });
    expect(task.table?.rows.map((row) => row.fieldId)).toEqual(["b3", "b4"]);
  },
);
it.each([
  [7, 3400, 0.048, 12, 7, 4754.57],
  [8, 1850, 0.056, 2, 9, 3041.22],
])(
  "compounds the periodic rate for the exact number of periods in example %i",
  (n, p, r, periods, t, balance) => {
    let value = p;
    for (let k = 0; k < periods * t; k++) value *= 1 + r / periods;
    expect(Number(value.toFixed(2))).toBe(balance);
    grade("5.2", n, 3, [
      p,
      r,
      periods,
      t,
      r / periods,
      periods * t,
      p + "*(1+" + r + "/" + periods + ")^" + periods * t,
      balance,
    ]);
  },
);
it("includes the boundary after division by a negative coefficient", () => {
  grade("5.2", 9, 4, [
    "(2^-3)^(2x+5)≤(2^2)^(x-1/2)",
    "2^(-6x-15)≤2^(2x-1)",
    "-6x-15≤2x-1",
    "-8x≤14",
    "x≥-7/4",
    "[-7/4,∞)",
  ]);
  for (const x of [-2, -1.75, -1, 0])
    expect((1 / 8) ** (2 * x + 5) <= 4 ** (x - 0.5)).toBe(x >= -7 / 4);
});
it("keeps a negative coefficient for an odd power of a negative product", () => {
  grade("5.3", 5, 1, [1, "14-8=6", "e^6", -8, "5x*3=15x", "-8e^(15x)", -9, "12-4=8", "-9e^8"]);
});
it("squares the full coefficient and subtracts exponents in a quotient", () => {
  grade("5.3", 6, 1, [1, "17+(-6)=11", "e^11", 16, "3x(2)=6x", "16e^(6x)", -6, "14-5=9", "-6e^9"]);
});
