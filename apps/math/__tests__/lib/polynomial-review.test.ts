import { describe, expect, it } from "vitest";
import { lesson14Examples } from "@/curriculum/im3/lesson-1-4-revised";
import { lesson21Examples } from "@/curriculum/im3/lesson-2-1-revised";
import { lesson22Examples } from "@/curriculum/im3/lesson-2-2-revised";
import { lesson23Examples } from "@/curriculum/im3/lesson-2-3-revised";
import { lesson32Examples } from "@/curriculum/im3/lesson-3-2-revised";
import { gradeLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { polynomialChecks, polynomialSteps } from "@/lib/activities/polynomial-review";

const tasks = {
  "1.4-7": lesson14Examples[6],
  "2.1-1": lesson21Examples[0],
  "2.2-5": lesson22Examples[4],
  "2.3-6": lesson23Examples[5],
  "3.2-4": lesson32Examples[3],
  "3.2-5": lesson32Examples[4],
} as const;

describe("polynomial recovery", () => {
  for (const [task, example] of Object.entries(tasks)) {
    it("covers every scored Independent part for " + task, () => {
      const steps = polynomialSteps[task as keyof typeof tasks];
      const actual = gradeLesson11Practice(example!.independent, {}, true);
      expect(Object.keys(steps).sort()).toEqual(actual.map((p) => p.partId).sort());
      const checks = Object.values(steps).map((key) => polynomialChecks[key]);
      expect(new Set(checks.map((check) => check.retry)).size).toBe(1);
      for (const check of checks) {
        expect(check.teacher.trim()).not.toBe("");
        for (const exercise of [check, check.retry]) {
          expect(exercise.prompt.trim()).not.toBe("");
          expect(exercise.hint.trim()).not.toBe("");
          const labels = exercise.fields.map((field) => field[0]);
          expect(new Set(labels).size).toBe(labels.length);
          for (const field of exercise.fields) {
            if (field.length === 3) {
              expect(field[2]).toContain(field[1]);
              expect(new Set<string>(field[2]).size).toBe(field[2].length);
              expect(field[2].length).toBeGreaterThan(1);
            } else expect(Number.isFinite(field[1])).toBe(true);
          }
        }
      }
    });
  }

  it("checks both complex roots and the signed fourth-power monomial", () => {
    const fields = polynomialChecks[polynomialSteps["1.4-7"]["zero-form"]].retry.fields;
    const coefficient = 11;
    expect(fields.map((f) => f[1])).toEqual([
      coefficient ** 2,
      "(x + 11i)(x − 11i)",
      -coefficient,
      coefficient,
      -(coefficient ** 2),
      -(coefficient ** 2),
    ]);
    const limits = polynomialChecks[polynomialSteps["2.1-1"].degree].retry.fields;
    expect(limits.map((f) => f[1])).toEqual([2, 6, "+∞", "+∞", "All real numbers", "y ≥ 0"]);
  });

  it("separates the physical side from the two nonreal roots", () => {
    const probe = polynomialChecks[polynomialSteps["3.2-5"]["large-side"]];
    expect(probe.prompt).toContain("i√3");
    expect(probe.fields[0][1]).toBe(9);
    expect(probe.fields[1][1]).toBe(9 ** 3);
  });

  it("uses the plotted endpoints and the total elapsed time", () => {
    expect(Object.keys(polynomialSteps["2.2-5"]).slice(0, 2)).toEqual(["plot", "estimate"]);
    const fields = polynomialChecks[polynomialSteps["2.2-5"].plot].retry.fields;
    const visits = [96, 82, 90, 72];
    const years = [0, 1, 2, 4];
    const change = visits[3]! - visits[0]!;
    expect(fields.map((f) => f[1])).toEqual([
      years.map((year, i) => "(" + year + ", " + visits[i] + ")").join(", "),
      "Between −8 and −4",
      change,
      4,
      change / 4,
      "Decrease",
    ]);
  });

  it("checks partial products and their sum by convolution", () => {
    const fields = polynomialChecks[polynomialSteps["2.3-6"].product].retry.fields;
    const rows = [3, 2, -1].map((a) => [1, -3, 2].map((b) => a * b));
    const sum = [0, 0, 0, 0, 0];
    rows.forEach((row, i) =>
      row.forEach((coef, j) => {
        sum[i + j] = sum[i + j]! + coef;
      }),
    );
    expect(fields.map((f) => f[1])).toEqual([...rows.flat(), ...sum]);
  });

  it("checks zeros, multiplicity, volumes and the nonreal roots", () => {
    const factors = polynomialChecks[polynomialSteps["3.2-4"]["zero-root"]].retry.fields;
    expect(factors.map((f) => f[1])).toEqual([2, 3, -7, -3, 0, 7, 2]);
    for (const x of [-3, 0, 7]) expect(x ** 4 - 4 * x ** 3 - 21 * x ** 2).toBe(0);
    const fields = polynomialChecks[polynomialSteps["3.2-5"]["cube-value"]].retry.fields;
    const multiplier = 0.5;
    const volumeCoefficient = 1 - multiplier ** 3;
    const cube = 1512 / volumeCoefficient;
    const side = Math.cbrt(cube);
    expect(fields.map((f) => f[1])).toEqual([
      multiplier,
      volumeCoefficient,
      1512,
      cube,
      side,
      side ** 2,
      -side / 2,
      side / 2,
      side,
      multiplier * side,
    ]);
  });
});
