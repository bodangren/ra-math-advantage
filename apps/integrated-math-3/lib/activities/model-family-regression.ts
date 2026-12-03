import { fitLogarithmicRegression, type LogarithmicRegression } from "./logarithmic-regression";
import { fitPolynomialRegression } from "./polynomial-regression";

export type ModelFamily = "linear" | "quadratic" | "exponential" | "logarithmic";

type RegressionBase = {
  family: ModelFamily;
  /** GraphingCanvas-compatible equation body. */
  expression: string;
  /** R-squared computed against the original y-values for family comparison. */
  rSquaredOriginal: number | null;
  /** Predicts with the unrounded fitted coefficients. */
  evaluate: (x: number) => number;
};

export type PolynomialFamilyRegression = RegressionBase & {
  family: "linear" | "quadratic";
  /** Coefficients of 1, x, and x² in ascending order. */
  coefficients: number[];
  /** No log-y transformation is used for a polynomial model. */
  rSquaredLog: null;
};

export type ExponentialFamilyRegression = RegressionBase & {
  family: "exponential";
  /** Fitted scale in y = scale * growth^x. */
  scale: number;
  /** Fitted positive base in y = scale * growth^x. */
  growth: number;
  /** R-squared for the TI-style linear regression on ln(y). */
  rSquaredLog: number | null;
};

export type ModelFamilyRegression =
  | PolynomialFamilyRegression
  | ExponentialFamilyRegression
  | (RegressionBase & LogarithmicRegression & { family: "logarithmic"; rSquaredLog: null });

function graphNumber(value: number): string {
  return String(value).replace(/e([+-]?\d+)$/, "*10^($1)");
}

function coefficientOfDetermination(
  rows: readonly { x: number; y: number }[],
  evaluate: (x: number) => number,
): number | null {
  let mean = 0;
  for (const [index, row] of rows.entries()) mean += (row.y - mean) / (index + 1);

  let total = 0;
  let residual = 0;
  for (const { x, y } of rows) {
    const prediction = evaluate(x);
    if (!Number.isFinite(prediction)) return null;
    total += (y - mean) ** 2;
    residual += (y - prediction) ** 2;
  }
  if (!Number.isFinite(total) || !Number.isFinite(residual)) return null;
  return total === 0 ? null : 1 - residual / total;
}

/**
 * Fit a linear, quadratic, or TI-style log-linear exponential regression.
 * Repeated rows remain separate observations and therefore retain their weight.
 *
 * @param rows - Observed x-y pairs. Repeated pairs are preserved.
 * @param family - Regression family to fit.
 * @returns The fit and unrounded evaluator, or null when the data cannot support the fit.
 */
export function fitModelFamilyRegression(
  rows: readonly { x: number; y: number }[],
  family: ModelFamily,
): ModelFamilyRegression | null {
  if (family === "linear" || family === "quadratic") {
    const fit = fitPolynomialRegression(rows, family === "linear" ? 1 : 2);
    if (!fit) return null;
    return {
      family,
      coefficients: fit.coefficients,
      expression: fit.expression,
      rSquaredOriginal: fit.rSquared,
      rSquaredLog: null,
      evaluate: fit.evaluate,
    };
  }

  if (family === "logarithmic") {
    const fit = fitLogarithmicRegression(rows);
    return fit ? { family, rSquaredLog: null, ...fit } : null;
  }

  if (family !== "exponential" || rows.length < 2) return null;
  if (rows.some(({ x, y }) => !Number.isFinite(x) || !Number.isFinite(y) || y <= 0)) {
    return null;
  }

  const logFit = fitPolynomialRegression(
    rows.map(({ x, y }) => ({ x, y: Math.log(y) })),
    1,
  );
  if (!logFit) return null;

  const scale = Math.exp(logFit.coefficients[0]);
  const growth = Math.exp(logFit.coefficients[1]);
  if (!Number.isFinite(scale) || !Number.isFinite(growth) || scale <= 0 || growth <= 0) {
    return null;
  }

  const evaluate = (x: number) => scale * growth ** x;
  return {
    family: "exponential",
    scale,
    growth,
    expression: `${graphNumber(scale)}*${graphNumber(growth)}^x`,
    rSquaredOriginal: coefficientOfDetermination(rows, evaluate),
    rSquaredLog: logFit.rSquared,
    evaluate,
  };
}
