import { fitPolynomialRegression } from "./polynomial-regression";

export interface LogarithmicRegression {
  /** Intercept in y = a + b ln(x). */
  intercept: number;
  /** Slope in y = a + b ln(x). */
  slope: number;
  /** Coefficient of determination against the original y-values. */
  rSquaredOriginal: number | null;
  /** GraphingCanvas-compatible expression for y = a + b ln(x). */
  expression: string;
  /** Predicts y from an original x-value with the unrounded fit. */
  evaluate: (x: number) => number;
}

function graphNumber(value: number): string {
  return String(value).replace(/e([+-]?\d+)$/, "*10^($1)");
}

/** Fits y = a + b ln(x) by least squares. Repeated rows remain separate observations. */
export function fitLogarithmicRegression(
  rows: readonly { x: number; y: number }[],
): LogarithmicRegression | null {
  if (
    rows.length < 2 ||
    rows.some(({ x, y }) => !Number.isFinite(x) || x <= 0 || !Number.isFinite(y))
  ) {
    return null;
  }

  const transformed = rows.map(({ x, y }) => ({ x: Math.log(x), y }));
  if (transformed.some(({ x }) => !Number.isFinite(x))) return null;
  const fit = fitPolynomialRegression(transformed, 1);
  if (!fit) return null;

  const [intercept, slope] = fit.coefficients;
  if (!Number.isFinite(intercept) || !Number.isFinite(slope)) return null;
  const evaluate = (x: number) => (Number.isFinite(x) && x > 0 ? fit.evaluate(Math.log(x)) : NaN);

  return {
    intercept,
    slope,
    rSquaredOriginal: fit.rSquared,
    expression: `(${graphNumber(intercept)})+(${graphNumber(slope)})*ln(x)`,
    evaluate,
  };
}
