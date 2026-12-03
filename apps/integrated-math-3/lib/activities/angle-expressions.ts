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
    .replaceAll("·", "*");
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

export function readExactTrigonometricValue(input: unknown): number | undefined {
  if (typeof input !== "string" || input.length > 150) return undefined;
  const expression = input
    .toLowerCase()
    .replace(/√(\d+)/g, "sqrt($1)")
    .replace(/√\(/g, "sqrt(")
    .replaceAll("−", "-")
    .replaceAll("·", "*")
    .replace(/\s/g, "");
  if (!/^[\d+*/().-]+$/.test(expression.replaceAll("sqrt(", "("))) return undefined;
  const value = evaluateFunction(expression, 0);
  return Number.isFinite(value) ? value : undefined;
}
