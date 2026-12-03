export interface PolynomialRegression {
  /** Coefficients of 1, x, x², and higher powers, in ascending order. */
  coefficients: number[];
  /** The coefficient of determination. A constant response has no defined R². */
  rSquared: number | null;
  /** A fitted curve for GraphingCanvas. */
  expression: string;
  /** Predicts an output using the unrounded fit in scaled coordinates. */
  evaluate: (x: number) => number;
}

// The graph expression parser accepts integer powers of ten instead of scientific notation.
function graphNumber(value: number): string {
  return String(value).replace(/e([+-]?\d+)$/, "*10^($1)");
}

/** Fits a polynomial of degree 1 through 4 to all observations by least squares. */
export function fitPolynomialRegression(
  rows: readonly { x: number; y: number }[],
  degree: number,
): PolynomialRegression | null {
  if (!Number.isInteger(degree) || degree < 1 || degree > 4 || rows.length <= degree) return null;

  let min = Infinity;
  let max = -Infinity;
  let meanY = 0;
  for (const [i, { x, y }] of rows.entries()) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    min = Math.min(min, x);
    max = Math.max(max, x);
    meanY += (y - meanY) / (i + 1);
  }
  const center = min / 2 + max / 2;
  const scale = Math.max(max - center, center - min);
  if (!Number.isFinite(scale) || scale === 0) return null;

  // Append each observation to the QR factorization with Givens rotations.
  // Scaling x to [-1, 1] keeps the polynomial columns comparable in magnitude.
  const size = degree + 1;
  const upper = Array.from({ length: size }, () => Array<number>(size + 1).fill(0));
  for (const { x, y } of rows) {
    const t = (x - center) / scale;
    const row = Array.from({ length: size }, (_, power) => t ** power);
    row.push(y);
    for (let column = 0; column < size; column++) {
      if (row[column] === 0) continue;
      const pivot = upper[column];
      const length = Math.hypot(pivot[column], row[column]);
      const cosine = pivot[column] / length;
      const sine = row[column] / length;
      pivot[column] = length;
      for (let j = column + 1; j <= size; j++) {
        const old = pivot[j];
        pivot[j] = cosine * old + sine * row[j];
        row[j] = cosine * row[j] - sine * old;
      }
    }
  }

  const scaled = Array<number>(size);
  const rankTolerance = Number.EPSILON * size * Math.sqrt(rows.length);
  for (let i = degree; i >= 0; i--) {
    if (upper[i][i] <= rankTolerance) return null;
    let rhs = upper[i][size];
    for (let j = i + 1; j < size; j++) rhs -= upper[i][j] * scaled[j];
    scaled[i] = rhs / upper[i][i];
  }

  // Expand the scaled polynomial only for the displayed standard-form coefficients.
  let coefficients = [scaled[degree]];
  for (let i = degree - 1; i >= 0; i--) {
    const next = [scaled[i], ...coefficients.map((value) => value / scale)];
    for (let j = 0; j < coefficients.length; j++) next[j] -= center * next[j + 1];
    coefficients = next;
  }
  if (!coefficients.every(Number.isFinite)) return null;

  const evaluate = (x: number) => {
    const t = (x - center) / scale;
    return scaled.reduceRight((sum, value) => sum * t + value);
  };
  const total = rows.reduce((sum, { y }) => sum + (y - meanY) ** 2, 0);
  const residual = rows.reduce((sum, { x, y }) => sum + (y - evaluate(x)) ** 2, 0);
  if (!Number.isFinite(total) || !Number.isFinite(residual)) return null;
  const variable = `((x-(${graphNumber(center)}))/(${graphNumber(scale)}))`;
  const expression = scaled
    .map(graphNumber)
    .reduceRight((sum, value) => `((${sum})*${variable}+(${value}))`);
  return {
    coefficients,
    rSquared: total === 0 ? null : 1 - residual / total,
    expression,
    evaluate,
  };
}
