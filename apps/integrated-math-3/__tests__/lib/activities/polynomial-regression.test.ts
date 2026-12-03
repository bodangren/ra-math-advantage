import { describe, expect, it } from "vitest";
import { evaluateFunction } from "@math-platform/graphing-core";
import { fitPolynomialRegression } from "@/lib/activities/polynomial-regression";

const sales = [
  1140, 1144, 1113, 1134, 1164, 1180, 1364, 1436, 1246, 1235, 1419, 1773, 1930, 2255, 2779,
].map((y, x) => ({ x, y }));

describe("polynomial least-squares regression", () => {
  it("reproduces the four sales models and predicts the next year's sales", () => {
    const expectedRSquared = [0.68863, 0.91345, 0.9645, 0.97348];
    expectedRSquared.forEach((expected, i) => {
      expect(fitPolynomialRegression(sales, i + 1)?.rSquared).toBeCloseTo(expected, 5);
    });
    const fit = fitPolynomialRegression(sales, 4)!;
    [1139.912195, -43.6132535, 26.44767438, -3.862237421, 0.1999380264].forEach((expected, i) => {
      expect(fit.coefficients[i]).toBeCloseTo(expected, 5);
    });
    expect(fit.evaluate(15)).toBeCloseTo(3523.2514, 4);
    expect(evaluateFunction(fit.expression, 15)).toBeCloseTo(fit.evaluate(15), 7);
  });

  it("fits repeated observations and predicts accurately with large input offsets", () => {
    const base = 1e9;
    const rows = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4].map((dx, i) => ({
      x: base + dx,
      y: 2 * dx ** 4 - 3 * dx + 1 + (i % 2 === 0 ? -1 : 1),
    }));
    const fit = fitPolynomialRegression(rows, 4)!;
    expect(fit.evaluate(base + 5)).toBeCloseTo(1236, 8);
    expect(evaluateFunction(fit.expression, base + 5)).toBeCloseTo(1236, 7);
  });

  it("reports undefined R² for a constant output", () => {
    const fit = fitPolynomialRegression(
      [
        { x: 0, y: 7 },
        { x: 1, y: 7 },
        { x: 2, y: 7 },
      ],
      2,
    )!;
    expect(fit.rSquared).toBeNull();
    expect(fit.evaluate(3)).toBeCloseTo(7);
  });

  it("rejects missing rows, insufficient distinct inputs, nonfinite data, and unsupported degrees", () => {
    expect(fitPolynomialRegression([], 1)).toBeNull();
    expect(
      fitPolynomialRegression(
        [
          { x: 1, y: 4 },
          { x: 1, y: 5 },
          { x: 1, y: 6 },
        ],
        1,
      ),
    ).toBeNull();
    expect(
      fitPolynomialRegression(
        [
          { x: 0, y: 0 },
          { x: 1, y: 1 },
          { x: 1, y: 1 },
        ],
        2,
      ),
    ).toBeNull();
    expect(
      fitPolynomialRegression(
        [
          { x: 0, y: 0 },
          { x: 1, y: NaN },
        ],
        1,
      ),
    ).toBeNull();
    expect(
      fitPolynomialRegression(
        [
          { x: 0, y: 0 },
          { x: Infinity, y: 4 },
        ],
        1,
      ),
    ).toBeNull();
    for (const degree of [0, 1.5, 5]) expect(fitPolynomialRegression(sales, degree)).toBeNull();
  });
});
