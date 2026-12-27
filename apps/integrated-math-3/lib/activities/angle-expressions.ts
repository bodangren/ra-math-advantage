import { normalizeMathInput } from "@math-platform/practice-core";
import { evaluateFunction } from "@math-platform/graphing-core/canvas-utils";

const coefficient = "(?:\\d+(?:\\.\\d*)?|\\.\\d+)";
const piInNumerator = new RegExp(`^([+-]?)(?:(${coefficient})\\*?)?pi(?:/(${coefficient}))?$`);
const piAfterFraction = new RegExp(`^([+-]?)\\(?(${coefficient})/(${coefficient})\\)?\\*?pi$`);

export function readPiMultiple(input: unknown): number | undefined {
  if (typeof input !== "string" || input.length > 120) return undefined;
  const expression = input
    .toLowerCase()
    .replace(/\s/g, "")
    .replaceAll("π", "pi")
    .replaceAll("−", "-")
    .replace(/[·×]/g, "*");
  if (expression === "0") return 0;
  if (expression.includes("(") !== expression.includes(")")) return undefined;
  const match = piInNumerator.exec(expression) ?? piAfterFraction.exec(expression);
  if (!match) return undefined;
  const factor = ((match[1] === "-" ? -1 : 1) * Number(match[2] ?? 1)) / Number(match[3] ?? 1);
  return Number.isFinite(factor) ? factor : undefined;
}

export function coterminalInDirection(angle: number, source: number, sign: 1 | -1): boolean {
  const turns = (angle - source) / 360;
  const nearestTurn = Math.round(turns);
  return (
    Number.isFinite(turns) &&
    nearestTurn !== 0 &&
    angle * sign > 0 &&
    Math.abs(turns - nearestTurn) < 1e-9
  );
}

export type StandardAngleDrawing = {
  angleFieldId: string;
  revolutionsFieldId?: string;
};

export type WorkedStandardAngle = { angle: number; revolutions?: number };

// A ratio in Lessons 9.2 and 9.3 has the form n√r/d. Retain all typed digits.
// The graph evaluator below rounds to floating point, so use it only for old scores.
type Ratio = { n: bigint; d: bigint; r: bigint };
const one = BigInt(1);

function exactRatio(input: string): Ratio | undefined {
  if (input.length > 150) return;
  const source = normalizeMathInput(input)
    .trim()
    .toLowerCase()
    .replace(/–/g, "-")
    .replace(/[·×]/g, "*");
  if (/[\d.]\s+[\d.]/.test(source)) return;
  const text = source
    .replace(/\s/g, "")
    .replace(/√(\d+(?:\.\d*)?|\.\d+)/g, "sqrt($1)")
    .replaceAll("√(", "sqrt(");
  const tokens = text.match(/\d+(?:\.\d*)?|\.\d+|sqrt|[()+*/-]/g) ?? [];
  if (tokens.join("") !== text) return;
  let index = 0;
  function factor(): Ratio | undefined {
    const sign = tokens[index] === "-" ? -one : one;
    if (tokens[index] === "+" || tokens[index] === "-") index++;
    const root = tokens[index] === "sqrt";
    if (root) index++;
    const token = tokens[index++];
    if (token === "(") {
      const value = sum();
      if (!value || tokens[index++] !== ")") return;
      const { n, d, r } = value;
      if (!root) return { n: sign * n, d, r };
      if (n < 0 || r !== one) return;
      return n ? { n: sign, d, r: n * d } : value;
    }
    if (root || !token || !/^[\d.]/.test(token)) return;
    const [whole, digits = ""] = token.split(".");
    return { n: sign * BigInt(whole + digits), d: BigInt("1" + "0".repeat(digits.length)), r: one };
  }
  function product(): Ratio | undefined {
    const value = factor();
    if (!value) return;
    while (["*", "/", "(", "sqrt"].includes(tokens[index])) {
      const op = tokens[index];
      if (op === "*" || op === "/") index++;
      const next = factor();
      if (!next) return;
      if (op === "/") {
        if (!next.n) return;
        // Divide by n√r/d by multiplying by d√r/(nr).
        value.n *= next.n < 0 ? -next.d : next.d;
        value.d *= (next.n < 0 ? -next.n : next.n) * next.r;
      } else {
        value.n *= next.n;
        value.d *= next.d;
      }
      value.r *= next.r;
    }
    return value;
  }
  function sum(): Ratio | undefined {
    const value = product();
    if (!value) return;
    while (tokens[index] === "+" || tokens[index] === "-") {
      const op = tokens[index++];
      const next = product();
      if (!next) return;
      if (!next.n) continue;
      if (!value.n) value.r = next.r;
      if (next.r !== value.r) {
        // Combine like radicals such as √12 − √3. Verify the integer factor exactly.
        const productOfRadicands = value.r * next.r;
        const root = Math.sqrt(Number(productOfRadicands));
        if (!Number.isSafeInteger(root) || BigInt(root) * BigInt(root) !== productOfRadicands)
          return;
        next.n *= BigInt(root);
        next.d *= value.r;
      }
      value.n = value.n * next.d + (op === "+" ? next.n : -next.n) * value.d;
      value.d *= next.d;
    }
    return value;
  }
  const value = sum();
  if (index === tokens.length) return value;
}

export function matchesExactRatio(input: string, key: unknown): boolean {
  if (typeof key !== "string") return false;
  if (key === "undefined") return input.trim().toLowerCase() === key;
  const a = exactRatio(input),
    b = exactRatio(key);
  if (!a || !b || a.n * b.n < 0) return false;
  const left = a.n * b.d,
    right = b.n * a.d;
  return left * left * a.r === right * right * b.r;
}

export function readPreviousTrigonometricValue(input: unknown): number | undefined {
  if (typeof input !== "string" || input.length > 150) return undefined;
  const expression = input
    .toLowerCase()
    .replace(/√(\d+)/g, "sqrt($1)")
    .replace(/√\(/g, "sqrt(")
    .replaceAll("−", "-")
    .replace(/[·×]/g, "*")
    .replace(/\s/g, "");
  if (!/^[\d+*/().-]+$/.test(expression.replaceAll("sqrt(", "("))) return undefined;
  const value = evaluateFunction(expression, 0);
  return Number.isFinite(value) ? value : undefined;
}

export function formatRadianTick(value: number, divisionsPerPi: number): string {
  let numerator = Math.round((value / Math.PI) * divisionsPerPi);
  if (!numerator) return "0";
  let denominator = divisionsPerPi;
  for (let factor = divisionsPerPi; factor > 1; factor--) {
    if (numerator % factor === 0 && denominator % factor === 0) {
      numerator /= factor;
      denominator /= factor;
      break;
    }
  }
  const sign = numerator < 0 ? "−" : "";
  const coefficient = Math.abs(numerator) === 1 ? "" : String(Math.abs(numerator));
  return `${sign}${coefficient}π${denominator === 1 ? "" : `/${denominator}`}`;
}
