import assert from "node:assert/strict";
import { describe, expect, it } from "vitest";
import { evaluateFunction } from "@math-platform/graphing-core";
import { fitModelFamilyRegression } from "@/lib/activities/model-family-regression";

describe("linear, quadratic, and exponential model-family regression", () => {
  it("reuses least squares for linear and quadratic fits", () => {
    const linear = fitModelFamilyRegression(
      [
        { x: 0, y: 1 },
        { x: 1, y: 3 },
        { x: 2, y: 5 },
      ],
      "linear",
    );
    assert.ok(linear?.family === "linear");
    expect(linear?.coefficients[0]).toBeCloseTo(1);
    expect(linear?.coefficients[1]).toBeCloseTo(2);
    expect(linear?.rSquaredOriginal).toBeCloseTo(1);
    expect(linear?.rSquaredLog).toBeNull();
    expect(linear?.evaluate(4)).toBeCloseTo(9);

    const quadratic = fitModelFamilyRegression(
      [-2, -1, 0, 1, 2].map((x) => ({ x, y: x * x + 2 * x + 3 })),
      "quadratic",
    );
    assert.ok(quadratic?.family === "quadratic");
    expect(quadratic?.coefficients[0]).toBeCloseTo(3);
    expect(quadratic?.coefficients[1]).toBeCloseTo(2);
    expect(quadratic?.coefficients[2]).toBeCloseTo(1);
    expect(quadratic?.rSquaredOriginal).toBeCloseTo(1);
    expect(quadratic?.evaluate(3)).toBeCloseTo(18);
  });

  it("fits TI-style exponential regression and predicts with full precision", () => {
    const fit = fitModelFamilyRegression(
      [0, 1, 2, 3].map((x) => ({ x, y: 2 * 3 ** x })),
      "exponential",
    );
    assert.ok(fit?.family === "exponential");
    expect(fit?.scale).toBeCloseTo(2);
    expect(fit?.growth).toBeCloseTo(3);
    expect(fit?.rSquaredLog).toBeCloseTo(1);
    expect(fit?.rSquaredOriginal).toBeCloseTo(1);
    expect(fit?.evaluate(1.5)).toBeCloseTo(2 * 3 ** 1.5);
    expect(evaluateFunction(fit!.expression, 1.5)).toBeCloseTo(fit!.evaluate(1.5), 10);
  });

  it("reports exponential log-y and original-y R-squared separately", () => {
    const coffee = [
      [0, 1],
      [16, 17],
      [18, 55],
      [20, 116],
      [22, 272],
      [24, 677],
      [26, 1412],
      [28, 2498],
      [30, 4709],
      [32, 7225],
      [34, 10241],
      [36, 15011],
      [38, 16635],
      [40, 17003],
    ].map(([x, y]) => ({ x, y }));
    const fit = fitModelFamilyRegression(coffee, "exponential");
    expect(fit?.rSquaredLog).toBeCloseTo(0.964201, 5);
    expect(fit?.rSquaredOriginal).toBeCloseTo(-0.080637, 5);
    expect(fit?.evaluate(10)).toBeCloseTo(10.324919, 5);
    expect(fit?.evaluate(42)).toBeCloseTo(70115.8766, 3);
  });

  it("preserves repeated observations in the fit", () => {
    const withDuplicate = fitModelFamilyRegression(
      [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
        { x: 2, y: 100 },
        { x: 2, y: 100 },
      ],
      "linear",
    );
    const withoutDuplicate = fitModelFamilyRegression(
      [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
        { x: 2, y: 100 },
      ],
      "linear",
    );
    expect(withDuplicate?.evaluate(0)).toBeCloseTo(-18.18181818, 6);
    expect(withoutDuplicate?.evaluate(0)).toBeCloseTo(-16.66666667, 6);
  });

  it("rejects nonpositive exponential responses and invalid or insufficient data", () => {
    expect(
      fitModelFamilyRegression(
        [
          { x: 0, y: 1 },
          { x: 1, y: 0 },
        ],
        "exponential",
      ),
    ).toBeNull();
    expect(
      fitModelFamilyRegression(
        [
          { x: 0, y: 1 },
          { x: 1, y: -2 },
        ],
        "exponential",
      ),
    ).toBeNull();
    expect(fitModelFamilyRegression([{ x: 1, y: 2 }], "linear")).toBeNull();
    expect(
      fitModelFamilyRegression(
        [
          { x: 0, y: 1 },
          { x: Number.NaN, y: 2 },
        ],
        "linear",
      ),
    ).toBeNull();
    expect(
      fitModelFamilyRegression(
        [
          { x: 2, y: 1 },
          { x: 2, y: 3 },
          { x: 2, y: 4 },
        ],
        "exponential",
      ),
    ).toBeNull();
  });
});
