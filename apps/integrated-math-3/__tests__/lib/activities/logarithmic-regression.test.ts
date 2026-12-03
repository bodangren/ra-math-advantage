import { describe, expect, it } from "vitest";
import { evaluateFunction } from "@math-platform/graphing-core";
import { fitLogarithmicRegression } from "@/lib/activities/logarithmic-regression";

describe("logarithmic regression", () => {
  it("fits y = a + b ln(x), predicts at original x, and returns a graph expression", () => {
    const rows = [1, Math.E, Math.E ** 2, Math.E ** 3].map((x) => ({
      x,
      y: 4 + 2 * Math.log(x),
    }));
    const fit = fitLogarithmicRegression(rows)!;
    expect(fit.intercept).toBeCloseTo(4, 10);
    expect(fit.slope).toBeCloseTo(2, 10);
    expect(fit.evaluate(Math.E ** 4)).toBeCloseTo(12, 10);
    expect(fit.rSquaredOriginal).toBeCloseTo(1, 10);
    expect(evaluateFunction(fit.expression, Math.E ** 4)).toBeCloseTo(12, 8);
  });

  it("keeps repeated observations and computes R² against original y values", () => {
    const rows = [
      { x: 1, y: 1 },
      { x: 1, y: 3 },
      { x: Math.E, y: 4 },
      { x: Math.E ** 2, y: 5 },
    ];
    const fit = fitLogarithmicRegression(rows)!;
    const predictions = rows.map(({ x }) => fit.evaluate(x));
    const mean = rows.reduce((sum, row) => sum + row.y, 0) / rows.length;
    const total = rows.reduce((sum, row) => sum + (row.y - mean) ** 2, 0);
    const residual = rows.reduce((sum, row, i) => sum + (row.y - predictions[i]) ** 2, 0);
    expect(fit.rSquaredOriginal).toBeCloseTo(1 - residual / total, 12);
  });

  it("rejects nonpositive x, nonfinite values, and unsupported data", () => {
    expect(fitLogarithmicRegression([])).toBeNull();
    expect(fitLogarithmicRegression([{ x: 1, y: 2 }])).toBeNull();
    expect(
      fitLogarithmicRegression([
        { x: 1, y: 1 },
        { x: 0, y: 2 },
      ]),
    ).toBeNull();
    expect(
      fitLogarithmicRegression([
        { x: -1, y: 1 },
        { x: 2, y: 2 },
      ]),
    ).toBeNull();
    expect(
      fitLogarithmicRegression([
        { x: 1, y: NaN },
        { x: 2, y: 2 },
      ]),
    ).toBeNull();
    expect(
      fitLogarithmicRegression([
        { x: Infinity, y: 1 },
        { x: 2, y: 2 },
      ]),
    ).toBeNull();
    expect(
      fitLogarithmicRegression([
        { x: 2, y: 1 },
        { x: 2, y: 2 },
      ]),
    ).toBeNull();
  });
});
