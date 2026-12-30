import {
  normalizeMathInput,
  normalizeMathNotation,
  numericAnswer,
} from "@math-platform/practice-core";
import { matchesTrigonometricModel } from "./trigonometric-plot";
import {
  coterminalInDirection,
  readPreviousTrigonometricValue,
  matchesExactRatio,
  readPiMultiple,
  type StandardAngleDrawing,
  type WorkedStandardAngle,
} from "./angle-expressions";
import type {
  ChartBuilder,
  ReferenceChart,
  NormalArea,
  NormalCalculatorSetup,
} from "./statistical-display";
import { matchesPopulationList, type PopulationStatisticsList } from "./population-statistics";
import { matchesFactoredProduct } from "./factored-product-answer";
import {
  integerPowers,
  logNotation,
  matchesDomainForm,
  matchesStatedNumber,
  matchesWrittenForm,
  matchesLogForm,
  matchesStepForm,
  singleVariableInput,
  unfinishedLog,
  withoutName,
} from "./practice-step-form";
import { matchesRationalFunction, rationalLineExpression } from "./rational-function";
import { matchesExpandedPolynomial } from "./expanded-polynomial-answer";
import type { ModelFamily } from "./model-family-regression";
import type {
  ProbabilitySimulationSetup,
  ProbabilitySimulationStatistic,
} from "./probability-simulation";
import { matchesLogarithmicFunction } from "./logarithmic-function";
import { matchesExponentialFunction } from "./exponential-function";
import {
  matchesRadicalFunction,
  parseRadicalFunction,
  type RadicalVariable,
} from "./radical-function";
import {
  parseClosedDomainRay,
  parseDomainRay,
  parseRestrictedInverseExpression,
} from "./restricted-inverse-graph";

export { parseExpandedUnivariatePolynomial as expandedPolynomialCoefficients } from "./expanded-polynomial-answer";

export const FREE_PLOT_LIMIT = 12;
export const LESSON11_COMPONENT = "lesson-1-1-practice";

type Lesson11Mode = "worked" | "guided" | "independent";
type Point = { x: number; y: number };
type Quadratic = { a: number; b: number; c: number };
type ExpectedAnswer =
  | number
  | string
  | string[]
  | { value: number; tolerance: number }
  | { polynomial: string };
type Lesson11Field = {
  id: string;
  label: string;
  hint?: string;
  answer: ExpectedAnswer;
  options?: string[];
  reviewText?: true;
  answerFormat?:
    | "exactX"
    | "exactY"
    | "fraction"
    | "fractionOrSixPlaces"
    | "exactValue"
    | "percent"
    | "midline"
    | "degrees"
    | "numberSet"
    | `excluded${"X" | "Y" | "A" | "W" | "R" | "N"}`
    | "factoredProduct"
    | "logConversion"
    | "commonDenominatorSum"
    | "closedRay"
    | "variableSet"
    | "numberList"
    | "trigExact"
    | "piMultiple"
    | "positiveCoterminal"
    | "negativeCoterminal";
};
type PracticeTable = { rows: { input: string; fieldId: string }[] };
type Lesson11Graph = {
  domain: [number, number];
  range: [number, number];
  axisLabels?: [string, string];
  rayFromOrigin?: boolean;
  sinusoidMidlineFieldId?: string;
  trigBranches?: {
    kind: "tangent" | "reciprocal";
    poleFieldIds: string[];
    midlineFieldId: string;
  };
  radianTicks?: number;
  xTickStep?: number;
  trigModelFieldId?: string;
  exactPointLabels?: boolean;
  functions?: {
    expression: string;
    label?: string;
    color?: string;
    orientation?: "horizontal";
    dashed?: boolean;
    shade?: "above" | "below";
    samplingBounds?: [number, number];
  }[];
  points?: (Point & { label?: boolean; type?: "test" | "openEndpoint" | "closedEndpoint" })[];
  instruction?: string;
  fitDegree?: 1 | 3 | 4;
  freePlot?: boolean;
  discretePoints?: boolean;
  coordinateEntry?: boolean;
  findIntersections?: boolean;
  intersectionDigits?: number;
  horizontalTargetField?: string;
  functionFields?: string[];
  restrictedFunctions?: {
    fieldId: string;
    domainFieldId: string;
    kind: "polynomial" | "squareRoot";
    showEndpoint?: boolean;
  }[];
  radicalFunctions?: { fieldId: string; domainFieldId?: string; variable?: RadicalVariable }[];
  exponentialFunctions?: {
    fieldId: string;
    variable?: string;
    domainFieldId?: string;
    label?: string;
  }[];
  logarithmicFunctions?: { fieldId: string }[];
  rationalFunctions?: { fieldId: string; variable?: string; plot?: boolean }[];
  rationalAsymptotes?: {
    fieldId: string;
    orientation: "vertical" | "horizontal" | "slant";
    axis?: string;
  }[];
  rationalHoles?: { xFieldId: string; yFieldId: string }[];
  functionTables?: {
    orientation?: "horizontal";
    rows: { input: number; fieldId: string }[];
  }[];
  polygonSizes?: [number, number];
  plotInequality?: boolean;
  interval?: {
    domain: [number, number];
    endpoints?: number[];
    region?: "between" | "outside";
    closed?: boolean;
  };
  expectedPoints?: Point[];
};

type FamilyRegression = {
  families: ModelFamily[];
  evaluation: { axis: "x" | "y"; value: number };
  coefficientPlaces?: number;
  repeatPoint?: Point;
};

export type Lesson11Practice = {
  prompt: string;
  caseSensitive?: boolean;
  fields: Lesson11Field[];
  alternateRationalization?: Record<string, string[]>;
  graph?: Lesson11Graph;
  trigonometricModel?: { fieldId: string; domain: [number, number] };
  quadraticTable?: Quadratic;
  testPoint?: (Quadratic | { radical: string }) & {
    relation: "at-least" | "less-than" | "greater-than";
  };
  verification?: string;
  table?: PracticeTable;
  acceptRoundedPlotFromTable?: true;
  zeroTool?: boolean;
  regression?: { points: Point[]; forecastX: number };
  familyRegression?: FamilyRegression & { expectedFamily: ModelFamily };
  populationStatistics?: PopulationStatisticsList[];
  chartBuilder?: ChartBuilder;
  angleDrawing?: StandardAngleDrawing;
  referenceChart?: ReferenceChart;
  standardNormalTable?: boolean;
  normalCdf?: NormalCalculatorSetup;
  probabilitySimulation?: ProbabilitySimulationSetup & {
    resultBindings: {
      fieldId: string;
      statistic: ProbabilitySimulationStatistic;
      referenceFrequency?: number;
    }[];
  };
};

export type Lesson11Example = {
  number: number;
  title: string;
  worked: string;
  teacherCheck?: Record<"worked" | "guided" | "independent", string>;
  workedAfterGraph?: string;
  workedGraph?: Lesson11Graph;
  workedChart?: ReferenceChart;
  workedNormalRegion?: NormalArea;
  workedAngle?: WorkedStandardAngle;
  guided: Lesson11Practice;
  independent: Lesson11Practice;
};

export type Lesson11PublicProps = {
  prompt?: string;
  fields?: Omit<Lesson11Field, "answer" | "answerFormat">[];
  graph?: Omit<Lesson11Graph, "expectedPoints">;
  quadraticTable?: Quadratic;
  plot?: boolean;
  pointCount?: number;
  regression?: Lesson11Practice["regression"];
  familyRegression?: FamilyRegression;
  populationStatistics?: PopulationStatisticsList[];
  chartBuilder?: ChartBuilder;
  angleDrawing?: StandardAngleDrawing;
  referenceChart?: ReferenceChart;
  standardNormalTable?: boolean;
  normalCdf?: NormalCalculatorSetup;
  normalRegion?: NormalArea;
  displayAngle?: WorkedStandardAngle;
  probabilitySimulation?: ProbabilitySimulationSetup;
  verification?: string;
  table?: PracticeTable;
  zeroTool?: boolean;
};

export function lesson11ActivityId(exampleNumber: number, mode: Lesson11Mode) {
  return `math.im3.lesson.1.1.example-${exampleNumber}.${mode}`;
}

export function publicLesson11Practice(practice: Lesson11Practice): Lesson11PublicProps {
  const { prompt, fields, graph, quadraticTable, verification, table, zeroTool, regression } =
    practice;
  const pointCount = graph?.expectedPoints?.length;
  let simulation: ProbabilitySimulationSetup | undefined;
  if (practice.probabilitySimulation) {
    const { resultBindings: _bindings, ...setup } = practice.probabilitySimulation;
    simulation = setup;
  }

  const familyRegression = practice.familyRegression && {
    families: practice.familyRegression.families,
    evaluation: practice.familyRegression.evaluation,
    ...(practice.familyRegression.coefficientPlaces !== undefined
      ? { coefficientPlaces: practice.familyRegression.coefficientPlaces }
      : {}),
    ...(practice.familyRegression.repeatPoint
      ? { repeatPoint: practice.familyRegression.repeatPoint }
      : {}),
  };
  if (graph?.polygonSizes) {
    const [originalSize, inverseSize] = graph.polygonSizes;
    if (
      graph.polygonSizes.length !== 2 ||
      !Number.isInteger(originalSize) ||
      !Number.isInteger(inverseSize) ||
      originalSize < 3 ||
      inverseSize < 3 ||
      !graph.expectedPoints ||
      originalSize + inverseSize !== graph.expectedPoints.length
    ) {
      throw new Error("Polygon sizes must be valid and match the authored expected points.");
    }
  }
  const publicGraph = graph && {
    domain: graph.domain,
    range: graph.range,
    ...(graph.axisLabels ? { axisLabels: graph.axisLabels } : {}),
    ...(graph.rayFromOrigin ? { rayFromOrigin: true } : {}),
    ...(graph.radianTicks ? { radianTicks: graph.radianTicks } : {}),
    ...(graph.xTickStep ? { xTickStep: graph.xTickStep } : {}),
    ...(graph.sinusoidMidlineFieldId
      ? { sinusoidMidlineFieldId: graph.sinusoidMidlineFieldId }
      : {}),
    ...(graph.trigBranches ? { trigBranches: graph.trigBranches } : {}),
    ...(graph.trigModelFieldId ? { trigModelFieldId: graph.trigModelFieldId } : {}),
    ...(graph.exactPointLabels ? { exactPointLabels: true } : {}),
    ...(graph.functions ? { functions: graph.functions } : {}),
    ...(graph.points && !graph.polygonSizes ? { points: graph.points } : {}),
    ...(graph.instruction ? { instruction: graph.instruction } : {}),
    ...(graph.fitDegree ? { fitDegree: graph.fitDegree } : {}),
    ...(graph.freePlot ? { freePlot: true } : {}),
    ...(graph.discretePoints ? { discretePoints: true } : {}),
    ...(graph.coordinateEntry ? { coordinateEntry: true } : {}),
    ...(graph.findIntersections ? { findIntersections: true } : {}),
    ...(graph.intersectionDigits !== undefined
      ? { intersectionDigits: graph.intersectionDigits }
      : {}),
    ...(graph.horizontalTargetField ? { horizontalTargetField: graph.horizontalTargetField } : {}),
    ...(graph.functionFields ? { functionFields: graph.functionFields } : {}),
    ...(graph.restrictedFunctions ? { restrictedFunctions: graph.restrictedFunctions } : {}),
    ...(graph.radicalFunctions ? { radicalFunctions: graph.radicalFunctions } : {}),
    ...(graph.exponentialFunctions ? { exponentialFunctions: graph.exponentialFunctions } : {}),
    ...(graph.logarithmicFunctions ? { logarithmicFunctions: graph.logarithmicFunctions } : {}),
    ...(graph.rationalFunctions ? { rationalFunctions: graph.rationalFunctions } : {}),
    ...(graph.rationalAsymptotes ? { rationalAsymptotes: graph.rationalAsymptotes } : {}),
    ...(graph.rationalHoles ? { rationalHoles: graph.rationalHoles } : {}),
    ...(graph.functionTables ? { functionTables: graph.functionTables } : {}),
    ...(graph.polygonSizes ? { polygonSizes: graph.polygonSizes } : {}),
    ...(graph.plotInequality ? { plotInequality: true } : {}),
    ...(graph.interval ? { interval: { domain: graph.interval.domain } } : {}),
  };
  return {
    prompt,
    fields: fields.map(({ id, label, hint, options, reviewText }) => ({
      id,
      label,
      ...(hint ? { hint } : {}),
      ...(options ? { options } : {}),
      ...(reviewText ? { reviewText } : {}),
    })),
    ...(publicGraph ? { graph: publicGraph } : {}),
    ...(quadraticTable ? { quadraticTable } : {}),
    ...(verification ? { verification } : {}),
    ...(quadraticTable || graph?.expectedPoints || graph?.findIntersections || graph?.polygonSizes
      ? { plot: true }
      : {}),
    ...(pointCount && pointCount !== 3 && !graph?.freePlot ? { pointCount } : {}),
    ...(table ? { table } : {}),
    ...(zeroTool ? { zeroTool } : {}),
    ...(regression ? { regression } : {}),
    ...(familyRegression ? { familyRegression } : {}),
    ...(practice.populationStatistics
      ? { populationStatistics: practice.populationStatistics }
      : {}),
    ...(practice.chartBuilder ? { chartBuilder: practice.chartBuilder } : {}),
    ...(practice.angleDrawing ? { angleDrawing: practice.angleDrawing } : {}),
    ...(practice.referenceChart ? { referenceChart: practice.referenceChart } : {}),
    ...(practice.standardNormalTable ? { standardNormalTable: true } : {}),
    ...(practice.normalCdf ? { normalCdf: practice.normalCdf } : {}),
    ...(simulation ? { probabilitySimulation: simulation } : {}),
  };
}

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[−–]/g, "-")
    .replace(/²/g, "^2")
    .replace(/×/g, "*")
    .replace(/≥/g, ">=")
    .replace(/≤/g, "<=")
    .replace(/∞/g, "infinity")
    .replace(/ℝ/g, "allrealnumbers")
    .replace(/\b(?:usd|dollars)\b|\$|\s+/g, "")
    .replace(/(\d|[tx])\*\(/g, "$1(")
    .replace(/[.;]+$/, "");
}

export function lesson11NumericInput(value: unknown): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : NaN;
  if (typeof value !== "string" || value.length > 240) return NaN;
  // Keep spaces between digits until we can distinguish a mixed number from a mistyped value.
  const input = normalizeMathInput(value)
    .trim()
    .replace(/–/g, "-")
    .replace(/^x\s*=\s*/i, "")
    .replace(/[.;]+$/, "")
    .replace(/^(?:usd\b|\$)\s*|\s*\b(?:usd|dollars)$/gi, "")
    .replace(/(?<=\d),(?=\d{3}(?:\D|$))/g, "");
  const mixed = /^([+-]?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(input);
  if (mixed) {
    const [, sign, whole, top, bottom] = mixed;
    if (Number(top) >= Number(bottom)) return NaN;
    return (sign === "-" ? -1 : 1) * (Number(whole) + Number(top) / Number(bottom));
  }
  if (/[\d.]\s+[\d.]/.test(input)) return NaN;
  const text = input.replace(/\s+/g, "");
  const numeric = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;
  const [top, bottom, extra] = text.split("/");
  if (
    !numeric.test(top) ||
    (bottom !== undefined && (!numeric.test(bottom) || !Number(bottom) || extra !== undefined))
  )
    return NaN;
  const n = Number(top) / Number(bottom ?? 1);
  return Number.isFinite(n) ? n : NaN;
}

export function degreeInput(value: unknown) {
  if (typeof value !== "string") return lesson11NumericInput(value);
  if (value.length > 240 || /[=$a-z]|[\d０-９]\s+[\d０-９]/i.test(value)) return NaN;
  return lesson11NumericInput(value.trim().replace(/°$/, ""));
}

/** Read an equation with the named variable on either side. Keep the student's answer unchanged. */
export function lessonEquationInput(value: unknown, name?: string) {
  if (typeof value !== "string" || value.length > 240 || !value.includes("=")) return value;
  const [expression, right, extra] = value.split("=");
  if (extra !== undefined) return value;
  const label = right.trim().toLowerCase();
  // Preserve the function argument for the rule parser to check.
  if (label === (name ?? "y").toLowerCase() || (!name && /^[a-z]\(\s*[a-z]\s*\)$/.test(label)))
    return label + "=" + expression;
  return value;
}

export function rationalAsymptoteInput(
  value: unknown,
  orientation: "vertical" | "horizontal",
  axis = orientation === "vertical" ? "x" : "y",
) {
  if (typeof value !== "string") return lesson11NumericInput(value);
  if (value.length > 240) return NaN;
  if (!value.includes("=")) return lesson11NumericInput(value);
  const [name, number, extra] = value.split("=");
  return name.trim().toLowerCase() === axis.toLowerCase() && extra === undefined
    ? lesson11NumericInput(number)
    : NaN;
}

function bisectSignChange(
  evaluate: (x: number) => number,
  left: number,
  right: number,
  rejectDoubleEndpointRoot = false,
): number | null {
  const leftValue = evaluate(left);
  const rightValue = evaluate(right);
  if (!Number.isFinite(leftValue) || !Number.isFinite(rightValue)) return null;
  if (leftValue === 0 && rightValue === 0 && rejectDoubleEndpointRoot) return null;
  if (leftValue === 0) return left;
  if (rightValue === 0) return right;
  if (Math.sign(leftValue) === Math.sign(rightValue)) return null;
  for (let i = 0; i < 50; i++) {
    const midpoint = left + (right - left) / 2;
    const midpointValue = evaluate(midpoint);
    if (!Number.isFinite(midpointValue)) return null;
    if (midpointValue === 0) return midpoint;
    if (Math.sign(midpointValue) === Math.sign(leftValue)) left = midpoint;
    else right = midpoint;
  }
  return left + (right - left) / 2;
}

export function bisectPolynomialIntersection(
  coefficients: readonly number[],
  target: number,
  lower: number,
  upper: number,
  domain: readonly [number, number],
): number | null {
  if (
    coefficients.length < 1 ||
    coefficients.length > 5 ||
    !coefficients.every(Number.isFinite) ||
    !Number.isFinite(target) ||
    !Number.isFinite(lower) ||
    !Number.isFinite(upper) ||
    !Number.isFinite(domain[0]) ||
    !Number.isFinite(domain[1]) ||
    domain[0] >= domain[1] ||
    lower < domain[0] ||
    upper > domain[1] ||
    lower >= upper
  )
    return null;

  const evaluate = (x: number) => {
    let value = 0;
    for (let index = coefficients.length - 1; index >= 0; index--) {
      value = value * x + coefficients[index];
    }
    return value - target;
  };
  const crossing = bisectSignChange(evaluate, lower, upper, true);
  if (crossing === null) return null;
  const rounded = Math.round(crossing * 100) / 100;
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function bisectGraphIntersection(
  first: (input: number) => number,
  second: (input: number) => number,
  lower: number,
  upper: number,
  domain: readonly [number, number],
  digits = 2,
): Point | null {
  if (
    ![lower, upper, ...domain].every(Number.isFinite) ||
    lower < domain[0] ||
    upper > domain[1] ||
    lower >= upper
  ) {
    return null;
  }
  const x = bisectSignChange((input) => first(input) - second(input), lower, upper, true);
  if (x === null) return null;
  const y = first(x);
  if (!Number.isFinite(y)) return null;
  const scale = 10 ** (Number.isInteger(digits) && digits >= 0 && digits <= 6 ? digits : 2);
  const round = (value: number) => Math.round(value * scale) / scale || 0;
  return { x: round(x), y: round(y) };
}

export function lessonKeyboardInput(value: unknown) {
  if (typeof value !== "string" || value.length > 240) return value;
  return normalizeMathNotation(value);
}

export function divisionInput(value: unknown) {
  return typeof value === "string" && value.length <= 240 ? value.replaceAll("÷", "/") : value;
}

function quadraticNumber(value: unknown) {
  return lesson11NumericInput(lessonKeyboardInput(value));
}

export function lesson11TableInputs(axis: unknown, rawOffsets: unknown): number[] {
  const center = quadraticNumber(divisionInput(axis));
  if (!Number.isFinite(center) || !Array.isArray(rawOffsets) || rawOffsets.length !== 2) return [];
  const [small, large] = rawOffsets.map(quadraticNumber).sort((a, b) => a - b);
  if (![small, large].every((n) => Number.isInteger(n) && n >= 1 && n <= 3) || small === large)
    return [];
  return [center - large, center - small, center, center + small, center + large];
}

export function practicePolynomial(value: unknown): [number, number, number] | undefined {
  const polynomial = readPracticePolynomial(value);
  if (!polynomial) return;
  const { coefficients, scale } = polynomial;
  const asNumber = (value: bigint) => Number(value) / Number(scale);
  return [asNumber(coefficients[0]), asNumber(coefficients[1]), asNumber(coefficients[2])];
}

function readPracticePolynomial(value: unknown) {
  if (typeof value !== "string" || value.length > 240 || /[\d.]\s+[\d.]/.test(value)) return;
  const text = normalize(value);
  if (text.indexOf("=") !== text.lastIndexOf("=")) return;
  // Identify the input before collecting terms. A function label must use the same input.
  const label = /^(?:[a-z]\(([xt])\)|[yrh]|0)=/.exec(text);
  const expression = label ? text.slice(label[0].length) : text.replace(/=0$/, "");
  const variable = expression.match(/[xt]/)?.[0];
  if (!variable || label?.[0][0] === variable || (label?.[1] && label[1] !== variable)) return;
  if (expression.includes(variable === "x" ? "t" : "x")) return;
  const rhs = expression
    .replace(/t/g, "x")
    .replace(/(?<=^|[+-])\.(?=\d)/g, "0.")
    .replace(/(?<=\d),(?=\d{3}(?:\D|$))/g, "");
  if (
    !/^[+-]?(?:(?:\d+(?:\.\d+)?\*?)?x(?:\^2)?|\d+(?:\.\d+)?)(?:[+-](?:(?:\d+(?:\.\d+)?\*?)?x(?:\^2)?|\d+(?:\.\d+)?))*$/.test(
      rhs,
    )
  )
    return;
  // Keep decimal coefficients exact. Rounding can change the number of real roots.
  const places = Math.max(0, ...(rhs.match(/\.\d+/g) ?? []).map((digits) => digits.length - 1));
  const scale = BigInt("1" + "0".repeat(places));
  const coefficients = [BigInt(0), BigInt(0), BigInt(0)];
  for (const term of rhs.match(/[+-]?[^+-]+/g) ?? []) {
    const degree = term.endsWith("^2") ? 2 : term.endsWith("x") ? 1 : 0;
    const scalar = term.split("x")[0].replace(/\*$/, "");
    const [whole, fraction = ""] = scalar.split(".");
    const integer = /^[+-]?$/.test(whole) ? whole + "1" : whole;
    coefficients[degree] += BigInt(integer + fraction.padEnd(places, "0"));
  }
  return { variable, coefficients, scale };
}

export function lessonZeroEstimate(
  [c, b, a]: [number, number, number],
  left: number,
  right: number,
): number | null {
  if (!Number.isFinite(left) || !Number.isFinite(right) || left >= right || a === 0) return null;
  const value = (x: number) => (a * x + b) * x + c;
  return bisectSignChange(value, left, right);
}

// Check the two addends, not just their total. A common multiple is valid.
function matchesCommonDenominatorSum(raw: unknown, answer: string) {
  if (typeof raw !== "string" || raw.length > 240) return false;
  const sum = /^(-?\d+)\/(-?\d+)\+(-?\d+)\/(-?\d+)$/;
  if (/\d\s+\d/.test(raw)) return false;
  const text = raw.replace(/[−–]/g, "-").replace(/\s+/g, "");
  const actual = sum.exec(text.replace(/(^|\+)\((-?\d+\/-?\d+)\)(?=\+|$)/g, "$1$2"));
  const expected = sum.exec(answer);
  if (!actual || !expected) return false;
  const [a, d, b, other] = actual.slice(1).map(BigInt);
  if (d === BigInt(0) || d !== other) return false;
  const [x, m, y, n] = expected.slice(1).map(BigInt);
  return (a * m === x * d && b * n === y * d) || (b * m === x * d && a * n === y * d);
}

export function normalizeFraction(value: string): string | null {
  const parts = value.match(/^([+-]?)(\d+)\/([+-]?)(\d+)$/);
  if (!parts) return null;
  const [, numeratorSign, rawNumerator, denominatorSign, rawDenominator] = parts;
  const numerator = rawNumerator.replace(/^0+(?=\d)/, "");
  const denominator = rawDenominator.replace(/^0+(?=\d)/, "");
  if (denominator === "0") return null;
  const negative = numerator !== "0" && (numeratorSign === "-") !== (denominatorSign === "-");
  return `${negative ? "-" : ""}${numerator}/${denominator}`;
}

function matchesClosedRay(raw: unknown, forms: string[], earlier: boolean) {
  if (typeof raw !== "string" || raw.length > 240 || /[\d.]\s+[\d.]|\$|usd|dollars/i.test(raw)) {
    return false;
  }
  // Only the finite endpoint may vary. The authored form fixes the variable and direction.
  const text = normalize(raw);
  const number = /[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:\/[+-]?(?:\d+(?:\.\d+)?|\.\d+))?/;
  const actual = text.match(number)?.[0];
  const expected = forms[0]?.match(number)?.[0];
  if (!actual || !expected || !forms.includes(text.replace(actual, expected))) return false;
  return matchesExpandedPolynomial(normalizeFraction(actual) ?? actual, expected, false, earlier);
}

// Some tasks ask for a direction in words. Others store the same shift as a signed number.
function equivalentShift(raw: unknown, answer: ExpectedAnswer, horizontal: boolean) {
  if (typeof raw !== "string" || raw.length > 240) return false;
  function signed(text: string) {
    const value = normalizeMathInput(text).trim().toLowerCase();
    if (/^[+-]?\d+(?:\.0+)?$/.test(value)) return Number(value);
    const first = /^(left|right|up|down)\s+(\d+)(?:\s+units?)?$/.exec(value);
    const last = /^(\d+)(?:\s+units?)?\s+(left|right|up|down)$/.exec(value);
    const direction = first?.[1] ?? last?.[2];
    const amount = Number(first?.[2] ?? last?.[1]);
    if (direction === (horizontal ? "left" : "down")) return -amount;
    if (direction === (horizontal ? "right" : "up")) return amount;
  }
  const target = Array.isArray(answer)
    ? answer[0] === "none"
      ? 0
      : signed(answer[0])
    : typeof answer === "object" && "value" in answer
      ? answer.value
      : answer;
  return typeof target === "number" && signed(raw) === target;
}

function matches(
  raw: unknown,
  expected: ExpectedAnswer,
  functionForm = false,
  positiveScale = false,
  earlier = false,
): boolean {
  if (typeof expected === "number") return Math.abs(lesson11NumericInput(raw) - expected) <= 1e-8;
  if (!Array.isArray(expected) && typeof expected === "object") {
    if ("polynomial" in expected)
      return matchesExpandedPolynomial(raw, expected.polynomial, functionForm, earlier);
    return Math.abs(lesson11NumericInput(raw) - expected.value) <= expected.tolerance;
  }
  if (typeof raw !== "string" || raw.length > 240) return false;
  const value = normalize(raw);
  return [expected].flat().some((answer) => {
    const key = normalize(answer);
    const expectedPolynomial = readPracticePolynomial(key);
    if (expectedPolynomial && /[\d.]\s+[\d.]/.test(raw)) return false;
    if (key.startsWith("x=") && Number.isFinite(lesson11NumericInput(key))) {
      return lesson11NumericInput(raw) === lesson11NumericInput(key);
    }
    if (value === key) return true;
    if (key.includes("/") && value.includes("/")) {
      const expectedFraction = normalizeFraction(key);
      if (expectedFraction) return normalizeFraction(value) === expectedFraction;
    }
    const requiresZeroEquation = /^0=|=0$/.test(key);
    if (requiresZeroEquation !== /^0=|=0$/.test(value)) return false;
    if (!expectedPolynomial) return false;
    const actual = readPracticePolynomial(raw);
    if (actual?.variable !== expectedPolynomial.variable) return false;
    const coefficients = expectedPolynomial.coefficients;
    if (positiveScale && requiresZeroEquation && coefficients[2] > 0) {
      const lead = actual.coefficients[2];
      return (
        lead > 0 &&
        coefficients.every((c, i) => c * lead === actual.coefficients[i] * coefficients[2])
      );
    }
    return coefficients.every(
      (c, i) => c * actual.scale === actual.coefficients[i] * expectedPolynomial.scale,
    );
  });
}

function parseNumberSet(raw: unknown): Set<number> | null {
  if (typeof raw !== "string" || raw.length > 240) return null;
  const text = raw.trim();
  const entries = /^\{.*\}$/.test(text) ? text.slice(1, -1) : text;
  const values = new Set(entries.split(",").map(lesson11NumericInput));
  return values.has(NaN) ? null : values;
}

function sortedVariableList(raw: unknown): string | undefined {
  if (typeof raw !== "string" || raw.length > 240) return;
  const text = raw
    .trim()
    .replace(/^\{(.*)\}$/, "$1")
    // "x≠0 and y≠0" names the same variables as "x,y".
    .replace(/\s*(?:≠|!=)\s*0(?![\d.])/g, "")
    .replace(/\s*,?\s+and\s+/gi, ",")
    .trim();
  if (!/^[a-z](?:(?:\s*,\s*|\s+)[a-z])*$/i.test(text)) return;
  return text
    .split(/\s*,\s*|\s+/)
    .sort()
    .join(",");
}

function samePoints(
  raw: unknown,
  expected: Point[],
  tableValues?: ReadonlyMap<number, number>,
): boolean {
  return (
    Array.isArray(raw) &&
    raw.length === expected.length &&
    expected.every((point) =>
      raw.some(
        (value: unknown) =>
          typeof value === "object" &&
          value !== null &&
          "x" in value &&
          "y" in value &&
          typeof value.x === "number" &&
          typeof value.y === "number" &&
          ((Math.abs(value.x - point.x) <= 1e-8 && Math.abs(value.y - point.y) <= 1e-8) ||
            (value.x === point.x && value.y === tableValues?.get(point.x))),
      ),
    )
  );
}

function samePointsInOrder(raw: unknown, expected: Point[]): boolean {
  return (
    Array.isArray(raw) &&
    raw.length === expected.length &&
    expected.every((point, index) => {
      const value: unknown = raw[index];
      return (
        typeof value === "object" &&
        value !== null &&
        "x" in value &&
        "y" in value &&
        typeof value.x === "number" &&
        typeof value.y === "number" &&
        Math.abs(value.x - point.x) <= 1e-8 &&
        Math.abs(value.y - point.y) <= 1e-8
      );
    })
  );
}

function testPointChecks(
  practice: Lesson11Practice,
  answers: Record<string, unknown>,
  acceptDivisionSign: boolean,
): Record<string, boolean> {
  const { graph, testPoint } = practice;
  if (!graph || !testPoint) return {};
  const read = (id: string) => (acceptDivisionSign ? divisionInput(answers[id]) : answers[id]);
  const x = lesson11NumericInput(read("test-x"));
  const y = rationalAsymptoteInput(read("test-y"), "horizontal");
  const radical = "radical" in testPoint;
  const value = radical
    ? (parseRadicalFunction(testPoint.radical)?.evaluate(x) ?? NaN)
    : (testPoint.a * x + testPoint.b) * x + testPoint.c;
  const valid =
    (radical
      ? Number.isFinite(value)
      : Number.isInteger(x) && Number.isInteger(y) && y !== value) &&
    x >= graph.domain[0] &&
    x <= graph.domain[1] &&
    y >= graph.range[0] &&
    y <= graph.range[1];
  const satisfies =
    testPoint.relation === "at-least"
      ? y >= value
      : testPoint.relation === "greater-than"
        ? y > value
        : y < value;
  return {
    "test-x": valid,
    "test-y": valid,
    "test-value":
      valid &&
      (radical
        ? Math.abs(lesson11NumericInput(read("test-value")) - value) <= 0.01
        : matches(read("test-value"), value)),
    "test-satisfies": valid && matches(answers["test-satisfies"], String(satisfies)),
  };
}

// Enforce the requested form before any equivalent-answer path can award credit.
function breaksStatedForm(field: Lesson11Field, raw: unknown, parsed: unknown, omitUnits: boolean) {
  if ((typeof raw !== "string" && typeof raw !== "number") || field.options) return false;
  const { label, answer } = field;
  const input = normalizeMathInput(String(raw)).trim().replaceAll("÷", "/");
  if (
    omitUnits &&
    ((input.includes("$") && !(label.endsWith("in dollars?") && /^\$\s*\d/.test(input))) ||
      (label.includes("without the ° sign") && input.includes("°")) ||
      /\b(?:usd|dollars?)\b/i.test(input) ||
      (field.answerFormat !== "percent" && input.includes("%")))
  )
    return true;
  if (/\bas a decimal\b/i.test(label) && /[%/]/.test(input)) return true;
  if (!/nearest|\bto \w+ decimal/i.test(label) || /at least/i.test(label)) return false;
  const value =
    typeof answer === "number"
      ? answer
      : typeof answer === "object" && "value" in answer
        ? answer.value
        : undefined;
  if (value === undefined) return false;
  if (field.answerFormat === "degrees") return degreeInput(input) !== value;
  // Graph and variable checks already read the name in equations such as y=63.98.
  const number = field.answerFormat === "percent" ? input.replace(/%$/, "") : parsed;
  return (
    input.includes("/") ||
    (lesson11NumericInput(number) !== value && !matchesStatedNumber(input, value, 0, label))
  );
}

// Compare integer fractions before conversion to a rounded number.
function namedFraction(raw: unknown, key: string, allowRounded: boolean) {
  if (typeof raw !== "string" || raw.length > 240) return false;
  const [top, bottom] = key.split("/").map(BigInt);
  const input = normalizeMathInput(raw).trim().replaceAll("÷", "/");
  const terms = /^([+-]?\d+)\s*\/\s*([+-]?\d+)$/.exec(input);
  if (terms)
    return BigInt(terms[2]) !== BigInt(0) && BigInt(terms[1]) * bottom === BigInt(terms[2]) * top;
  return (
    allowRounded &&
    /^[+-]?\d*\.\d{1,6}$/.test(input) &&
    Number(input) === Number((Number(top) / Number(bottom)).toFixed(6))
  );
}

export function gradeLesson11Practice(
  practice: Lesson11Practice,
  answers: Record<string, unknown>,
  requireInputs = false,
  savedRule?:
    | "joinedDigits"
    | "shiftText"
    | "roundedRatio"
    | "centerY"
    | "keyboard"
    | "textForms"
    | "stepForms"
    | "equationSides"
    | "divisionSign",
): { partId: string; rawAnswer: unknown; isCorrect: boolean; score: number; maxScore: number }[] {
  // The last rubric accepted ÷ only in written steps. It did not read the written forms,
  // usual words and units of matchesWrittenForm and matchesStatedNumber.
  const rule = savedRule === "divisionSign" ? undefined : savedRule;
  // stepForms compared the written steps, but not the forms that logNotation, withoutName
  // and matchesDomainForm read.
  const currentRule = rule === undefined || rule === "equationSides";
  const earlierRule = currentRule || rule === "stepForms" ? undefined : rule;
  const previous =
    earlierRule === "keyboard" || earlierRule === "textForms" ? undefined : earlierRule;
  const omitUnits = !!practice.prompt?.includes("Do not enter units.");
  const gradeOnce = (partId: string, isCorrect: boolean) => ({
    partId,
    rawAnswer: answers[partId] ?? "",
    isCorrect,
    score: isCorrect ? 1 : 0,
    maxScore: 1,
  });
  const pointChecks = testPointChecks(practice, answers, !savedRule);
  const restrictedFunctions = practice.graph?.restrictedFunctions ?? [];
  const functionFields = new Set([
    ...(practice.graph?.functionFields ?? []),
    ...restrictedFunctions
      .filter(({ kind }) => kind === "polynomial")
      .map(({ fieldId }) => fieldId),
  ]);
  const domainFields = new Set(restrictedFunctions.map(({ domainFieldId }) => domainFieldId));
  const radicalFields = new Set(
    restrictedFunctions.filter(({ kind }) => kind === "squareRoot").map(({ fieldId }) => fieldId),
  );
  const radicalFunctions = new Map(
    practice.graph?.radicalFunctions?.map(({ fieldId, variable }) => [fieldId, variable ?? "x"]),
  );
  const exponentialFunctions = new Map(
    practice.graph?.exponentialFunctions?.map(({ fieldId, variable }) => [
      fieldId,
      variable ?? "x",
    ]),
  );
  const logarithmicFields = new Set(
    practice.graph?.logarithmicFunctions?.map(({ fieldId }) => fieldId),
  );
  const rationalFunctions = new Map(
    practice.graph?.rationalFunctions?.map(({ fieldId, variable }) => [fieldId, variable ?? "x"]),
  );
  const rationalAsymptotes = new Map(
    practice.graph?.rationalAsymptotes?.map(({ fieldId, ...settings }) => [fieldId, settings]),
  );
  const rayFields = new Map<string, string>();
  for (const { domainFieldId, showEndpoint } of restrictedFunctions) {
    if (showEndpoint) rayFields.set(domainFieldId, "x");
  }
  for (const { domainFieldId, variable } of [
    ...(practice.graph?.exponentialFunctions ?? []),
    ...(practice.graph?.radicalFunctions ?? []),
  ]) {
    if (domainFieldId) rayFields.set(domainFieldId, variable ?? "x");
  }
  const graph = practice.graph;
  const trigonometricModel =
    practice.trigonometricModel ??
    (graph?.trigModelFieldId
      ? { fieldId: graph.trigModelFieldId, domain: graph.domain }
      : undefined);
  const scoredFields = practice.fields.filter(({ reviewText }) => !reviewText);
  // Choose and grade one solution path with the same keyboard form. Store the original answer.
  function readField({ id, options }: Lesson11Field) {
    const value = answers[id];
    const input =
      practice.quadraticTable || ((!earlierRule || earlierRule === "textForms") && !options)
        ? lessonKeyboardInput(value)
        : value;
    return !savedRule && !options ? divisionInput(input) : input;
  }
  // Use the first recognizable step if the multiplier is wrong. Keep the rest of the work on that path.
  let alternate = practice.alternateRationalization;
  if (alternate) {
    for (const field of scoredFields) {
      const { id, answer } = field;
      if (!Object.hasOwn(alternate, id)) continue;
      const input = readField(field);
      const raw = currentRule && typeof input === "string" ? integerPowers(input) : input;
      if (matches(raw, alternate[id])) break;
      if (matches(raw, answer)) {
        alternate = undefined;
        break;
      }
    }
  }
  const parts = scoredFields.map((field) => {
    const { id, answer: original, answerFormat } = field;
    const grade = (partId: string, isCorrect: boolean) =>
      gradeOnce(
        partId,
        savedRule
          ? isCorrect
          : !breaksStatedForm(field, answers[id], raw, omitUnits) && (isCorrect || readsAsKey()),
      );
    const answer = alternate && Object.hasOwn(alternate, id) ? alternate[id] : original;
    let raw = readField(field);
    if (answerFormat === "fraction" || answerFormat === "fractionOrSixPlaces") {
      // Some fractions replaced text keys. Reproduce their earlier comparison on saved work.
      if (Array.isArray(answer) && savedRule) return gradeOnce(id, matches(raw, answer));
      const key = Array.isArray(answer) ? answer[0] : answer;
      if (typeof key !== "string") return gradeOnce(id, false);
      const rounded = answerFormat === "fractionOrSixPlaces";
      if (savedRule) {
        const [top, bottom] = key.split("/").map(Number);
        return gradeOnce(
          id,
          matches(raw, rounded ? { value: top / bottom, tolerance: 1e-6 } : top / bottom),
        );
      }
      return gradeOnce(id, namedFraction(raw, key, rounded));
    }
    if (
      !savedRule &&
      practice.caseSensitive &&
      (typeof answer === "string" || Array.isArray(answer))
    ) {
      const input = raw;
      return gradeOnce(
        id,
        typeof input === "string" &&
          input.length <= 240 &&
          [answer]
            .flat()
            .some((key) => input === key || matchesWrittenForm(input, key, field.label, true)),
      );
    }
    // An array of keys with choices also accepts the typed answers of an earlier version.
    const choicesOnly = field.options && !Array.isArray(answer);
    function readsAsKey() {
      const input = readField(field);
      // A test-point check depends on the other answers of the student.
      if (pointChecks[id] !== undefined || choicesOnly || answerFormat) return false;
      if (omitUnits && typeof answer !== "string" && !Array.isArray(answer)) return false;
      // A space inside <= or inside a number can hide a typing error.
      if (typeof input !== "string" || input.length > 240 || /[<>]\s+=|[\d.]\s+[\d.]/.test(input))
        return false;
      if (typeof answer === "number") return matchesStatedNumber(input, answer, 1e-8, field.label);
      if (typeof answer === "object" && "value" in answer)
        return matchesStatedNumber(input, answer.value, answer.tolerance, field.label);
      if (typeof answer !== "string" && !Array.isArray(answer)) return false;
      const keys = [answer].flat();
      const text = integerPowers(logNotation(input));
      // A student can write "and" between two values.
      const list =
        keys.some((key) => key.includes(",")) && !/[a-z]{4}/i.test(text)
          ? text.replace(/\s*,?\s+and\s+/gi, ",")
          : text;
      if (list !== text && matches(list, answer)) return true;
      if (
        /\bsolution\b/i.test(field.label) &&
        /[<>≤≥∞]|infinity/.test(keys[0]) &&
        matchesDomainForm(text, keys, field.label, /interval notation/i.test(practice.prompt ?? ""))
      )
        return true;
      return keys.some((key) => matchesWrittenForm(text, integerPowers(key), field.label));
    }
    const compareForms = !earlierRule && !choicesOnly;
    const readForms = currentRule && !choicesOnly;
    // These equations name a variable or function. Zero form and volume steps specify a side.
    if (!rule && typeof raw === "string" && raw.includes("=")) {
      if (id === "swapped-equation" || graph?.trigBranches?.poleFieldIds.includes(id))
        raw = lessonEquationInput(raw, "x");
      else if (logarithmicFields.has(id) || exponentialFunctions.has(id))
        raw = lessonEquationInput(raw);
      else if (
        answerFormat === "midline" ||
        id === graph?.sinusoidMidlineFieldId ||
        id === graph?.trigBranches?.midlineFieldId ||
        id === graph?.horizontalTargetField
      )
        raw = lessonEquationInput(raw, "y");
      else if (id.endsWith("asymptote") || trigonometricModel?.fieldId === id) {
        const key = Array.isArray(answer) ? answer[0] : answer;
        if (typeof key === "string" && key.includes("="))
          raw = lessonEquationInput(raw, key.split("=")[0].trim());
      }
    }
    if (readForms && typeof raw === "string" && raw.length <= 240) raw = logNotation(raw);
    if (
      readForms &&
      !answerFormat &&
      /\b(?:domain|range|interval)\b/i.test(field.label) &&
      typeof raw === "string" &&
      raw.length <= 240 &&
      !/[\d.]\s+[\d.]/.test(raw) &&
      (typeof answer === "string" || Array.isArray(answer)) &&
      matchesDomainForm(
        raw,
        [answer].flat(),
        field.label,
        /\binterval\b/i.test(field.label) || /interval notation/i.test(practice.prompt ?? ""),
      )
    )
      return grade(id, true);
    if (compareForms && typeof raw === "string" && raw.length <= 240) {
      if (typeof answer === "object" && "polynomial" in answer) {
        raw =
          !savedRule && practice.caseSensitive
            ? integerPowers(raw)
            : singleVariableInput(integerPowers(raw), answer.polynomial);
      } else if (answerFormat === "factoredProduct" && typeof answer === "string") {
        raw = singleVariableInput(integerPowers(raw), answer);
      } else if (rationalFunctions.has(id)) {
        raw = singleVariableInput(integerPowers(raw), rationalFunctions.get(id)!);
      } else if (!answerFormat && (typeof answer === "string" || Array.isArray(answer))) {
        raw = integerPowers(raw);
      }
    }
    // Some exact keys are text. Convert the keyboard form without rounding the fraction.
    if (
      typeof raw === "string" &&
      raw.length <= 240 &&
      /[０-９＋－．／]/.test(raw) &&
      numericAnswer(raw) !== undefined
    ) {
      raw = normalizeMathInput(raw);
    }
    if (
      !previous &&
      /^(?:(?:f|g|guided|independent)-)?(horizontal|vertical)$/.test(id) &&
      equivalentShift(raw, answer, id.endsWith("horizontal"))
    )
      return grade(id, true);
    // Only coordinate fields and horizontal targets accept a y label.
    const ordinate =
      (!savedRule && /^y-intercept\b/i.test(field.label)) ||
      /(?:^|-)(?:test|first|second|center|crossing|intersection|inverse-[a-z]|point-\d+)-y$/.test(
        id,
      ) ||
      /-(?:ordinate|y-coordinate)$/.test(id) ||
      graph?.rationalHoles?.some(({ yFieldId }) => id === yFieldId);
    if (
      (id === graph?.horizontalTargetField || (ordinate && previous !== "centerY")) &&
      (typeof answer === "number" || (typeof answer === "object" && "value" in answer))
    )
      raw = rationalAsymptoteInput(raw, "horizontal");
    else if (
      readForms &&
      !answerFormat &&
      // The rules for an excluded value and a midline read the name.
      !/^(?:restriction|excluded(?:-.*)?)$/.test(id) &&
      id !== graph?.sinusoidMidlineFieldId &&
      id !== graph?.trigBranches?.midlineFieldId &&
      typeof raw === "string" &&
      (typeof answer === "number" || (typeof answer === "object" && "value" in answer))
    ) {
      if (!savedRule && raw.indexOf("=") !== raw.lastIndexOf("=")) return gradeOnce(id, false);
      raw = withoutName(raw, field.label, practice.prompt);
    }
    if (answerFormat === "numberList") return grade(id, matchesPopulationList(raw, answer));
    // A space in a mixed number is significant. Only the numeric parser handles mixed numbers.
    if (
      previous !== "joinedDigits" &&
      (typeof answer === "string" || Array.isArray(answer)) &&
      typeof raw === "string" &&
      /[\d.]\s+[\d.]/.test(raw)
    )
      return grade(id, false);
    if (practice.quadraticTable && typeof raw === "string" && raw.length <= 240) {
      if (id === "vertex") {
        // Only drop trailing decimal zeros in a complete ordered pair.
        const pair = /^\s*\(\s*([-−–+]?\d+)(?:\.0+)?\s*,\s*([-−–+]?\d+)(?:\.0+)?\s*\)\s*$/.exec(
          raw,
        );
        if (pair) return grade(id, matches("(" + pair[1] + "," + pair[2] + ")", answer));
      }
      if (id === "domain" || id === "formal-domain" || id === "range") {
        return grade(id, matches(raw.replace(/,\s*\+\s*(?:∞|infinity)\s*\)\s*$/i, ",∞)"), answer));
      }
    }
    if (answerFormat === "exactX" || answerFormat === "exactY" || answerFormat === "exactValue") {
      const input = typeof raw === "number" ? String(raw) : raw;
      if (
        typeof answer !== "string" ||
        typeof input !== "string" ||
        input.length > 240 ||
        /[\d.]\s+[\d.]/.test(input)
      )
        return grade(id, false);
      const text = input.replace(/\s+/g, "").replace(/[−–]/g, "-");
      const value =
        answerFormat === "exactValue"
          ? text
          : text.replace(answerFormat === "exactX" ? /^x=/i : /^y=/i, "");
      return grade(
        id,
        /^[+\d./-]+$/.test(value) &&
          matchesExpandedPolynomial(normalizeFraction(value) ?? value, answer, false, !!savedRule),
      );
    }
    if (
      !answerFormat &&
      id === "zero-form" &&
      !practice.table &&
      (typeof answer === "string" || Array.isArray(answer))
    ) {
      if (typeof raw !== "string" || raw.length > 240) return grade(id, false);
      // Lesson 1.4 requires zero on the right. Lesson 1.8 shows zero on the left after substitution.
      const equation = raw
        .trim()
        .toLowerCase()
        .replace(/[.;]+$/, "");
      const system = scoredFields.some(
        (field) => field.id === "linear-x" || field.id === "first-y",
      );
      return grade(
        id,
        [answer]
          .flat()
          .some(
            (key) =>
              matchesExpandedPolynomial(equation, key, false, !!savedRule) ||
              (system &&
                matchesExpandedPolynomial(equation, "0=" + key.split("=")[0], false, !!savedRule)),
          ),
      );
    }
    if (
      !answerFormat &&
      typeof raw === "string" &&
      (id === "restriction" || id === "excluded" || id.startsWith("excluded-"))
    ) {
      // Lesson 2.4 names the variable in the field ID or in the private quotient polynomial.
      const quotient = scoredFields.find((field) => field.id === "quotient")?.answer;
      const variable =
        /^excluded-([a-z])$/.exec(id)?.[1] ??
        (typeof quotient === "object" && "polynomial" in quotient
          ? quotient.polynomial.match(/[a-z]/)?.[0]
          : undefined);
      if (variable) {
        if (raw.length > 240) return grade(id, false);
        const value = raw
          .trim()
          .toLowerCase()
          .replace(/^([a-z])\s*(?:≠|!=|=)\s*/, (prefix, axis) => (axis === variable ? "" : prefix));
        return grade(id, !/[a-z=$]/.test(value) && matches(value, answer));
      }
    }
    if (answerFormat === "closedRay" && Array.isArray(answer)) {
      return grade(id, matchesClosedRay(raw, answer, !!savedRule));
    }
    if (answerFormat === "logConversion") {
      if (typeof raw !== "string" || raw.length > 240 || /[\d.]\s+[\d.]/.test(raw))
        return grade(id, false);
      // Compare decimals without rounding. Keep each quotient in its original order.
      const input = raw
        .toLowerCase()
        .replace(/\s+/g, "")
        .replace(/log_10(?=\()/g, "log")
        .replace(/[\d.]+/g, (token) => {
          if (!/^\d*\.\d+$/.test(token)) return token;
          return (token.startsWith(".") ? "0" + token : token).replace(/\.?0+$/, "");
        });
      return grade(
        id,
        [answer]
          .flat()
          .some((key) => input === key || input === String(key).split("=").reverse().join("=")),
      );
    }
    if (answerFormat === "commonDenominatorSum" && typeof answer === "string") {
      return grade(id, matchesCommonDenominatorSum(raw, answer));
    }
    if (answerFormat === "factoredProduct" && typeof answer === "string") {
      return grade(id, matchesFactoredProduct(raw, answer));
    }
    if (answerFormat === "variableSet") {
      const actual = sortedVariableList(raw);
      return grade(id, actual !== undefined && actual === sortedVariableList(answer));
    }
    if (trigonometricModel?.fieldId === id) {
      return grade(
        id,
        [answer]
          .flat()
          .some((key) => matchesTrigonometricModel(raw, key, trigonometricModel.domain)),
      );
    }
    if (
      answerFormat === "midline" ||
      id === practice.graph?.sinusoidMidlineFieldId ||
      id === practice.graph?.trigBranches?.midlineFieldId
    ) {
      return grade(id, matches(rationalAsymptoteInput(raw, "horizontal"), answer));
    }
    if (answerFormat === "trigExact" && typeof raw === "string") {
      if (!previous)
        return grade(
          id,
          [answer].flat().some((key) => matchesExactRatio(raw, key)),
        );
      if (matches(raw, answer, false)) return grade(id, true);
      const value = readPreviousTrigonometricValue(raw);
      return grade(
        id,
        value !== undefined &&
          [answer].flat().some((key) => {
            const authored = readPreviousTrigonometricValue(key);
            if (authored === undefined) return false;
            const usesRadical = typeof key === "string" && /√|sqrt/.test(key);
            return (
              (!usesRadical || /√|sqrt/.test(raw.toLowerCase())) &&
              Math.abs(value - authored) < 1e-9
            );
          }),
      );
    }
    if (answerFormat === "degrees" || answerFormat === "piMultiple") {
      const value =
        practice.graph?.trigBranches?.poleFieldIds.includes(id) && typeof raw === "string"
          ? raw.replace(/^\s*x\s*=\s*/i, "")
          : raw;
      if (answerFormat === "degrees") return grade(id, matches(degreeInput(value), answer));
      if (typeof value === "string" && value.includes("=")) return grade(id, false);
      // Read (5π)/6 as 5π/6.
      const coefficient = readPiMultiple(
        readForms && typeof value === "string"
          ? value.replace(/^\s*([+\-−]?)\s*\(([\d.\s*·×]*(?:π|pi)\s*)\)(?=\s*\/)/i, "$1$2")
          : value,
      );
      if (typeof answer === "number") {
        return grade(
          id,
          matches(coefficient === undefined ? value : coefficient * Math.PI, answer),
        );
      }
      const expected = readPiMultiple(answer);
      return grade(
        id,
        expected !== undefined &&
          coefficient !== undefined &&
          Math.abs(coefficient - expected) < 1e-9,
      );
    }
    if (
      (answerFormat === "positiveCoterminal" || answerFormat === "negativeCoterminal") &&
      typeof answer === "number"
    ) {
      const direction = answerFormat === "positiveCoterminal" ? 1 : -1;
      const actual = degreeInput(raw);
      return grade(id, coterminalInDirection(actual, answer - direction * 360, direction));
    }
    if (answerFormat === "percent" && typeof raw === "string") {
      return grade(id, raw.length <= 240 && matches(raw.trim().replace(/%$/, ""), answer));
    }
    if (answerFormat === "numberSet" || answerFormat?.startsWith("excluded")) {
      let values = raw;
      if (readForms && answerFormat === "numberSet" && typeof raw === "string") {
        const degrees = /degree|°|\bangle|θ|\\theta/i.test(field.label + (practice.prompt ?? ""));
        values = raw
          .replace(/\s*,?\s+(?:and|or)\s+/gi, ",")
          .split(",")
          .map((entry) => withoutName(entry, field.label, practice.prompt))
          .map((entry) => (degrees ? entry.replace(/°\s*$/, "") : entry))
          .join(",");
      }
      if (answerFormat !== "numberSet" && typeof raw === "string") {
        if (raw.length > 240) return grade(id, false);
        const axis = answerFormat.slice(-1).toLowerCase();
        values = raw
          .trim()
          .toLowerCase()
          .replace(/^([a-z])\s*∉\s*(\{.*\})$/, (text, variable, set) =>
            variable === axis ? set : text,
          )
          .replace(/(^|,)\s*([a-z])\s*(?:≠|!=)\s*/g, (text, comma, variable) =>
            variable === axis ? comma : text,
          );
        if (/[a-z=]/i.test(String(values))) return grade(id, false);
      }
      const actual = parseNumberSet(values);
      const expected = parseNumberSet(answer);
      return grade(
        id,
        Boolean(
          actual &&
          expected &&
          actual.size === expected.size &&
          [...expected].every((value) => actual.has(value)),
        ),
      );
    }
    const rationalVariable = rationalFunctions.get(id);
    if (rationalVariable && (typeof answer === "string" || Array.isArray(answer))) {
      return grade(
        id,
        [answer].flat().some((value) => matchesRationalFunction(raw, value, rationalVariable)),
      );
    }
    // Lesson 5.1 asks for the equation of a horizontal line.
    if (/^(?:[fg]-)?asymptote$/.test(id) && Array.isArray(answer) && answer[0]?.startsWith("y=")) {
      if (typeof raw !== "string" || !/^\s*y\s*=[\s\d.+−–\/-]+$/i.test(raw))
        return grade(id, false);
      const actual = rationalAsymptoteInput(raw, "horizontal");
      return grade(
        id,
        answer.some((key) => actual === rationalAsymptoteInput(key, "horizontal")),
      );
    }
    const asymptote = rationalAsymptotes.get(id);
    if (
      asymptote &&
      (typeof answer === "string" || typeof answer === "number" || Array.isArray(answer))
    ) {
      if (asymptote.orientation === "slant") {
        const expression = rationalLineExpression(raw);
        return grade(
          id,
          [answer]
            .flat()
            .some(
              (value) =>
                typeof value === "string" &&
                matchesExpandedPolynomial(expression, value.replace(/^y=/, ""), false, !!savedRule),
            ),
        );
      }
      const { orientation, axis } = asymptote;
      const actual = rationalAsymptoteInput(raw, orientation, axis);
      return grade(
        id,
        [answer]
          .flat()
          .some(
            (value) => Math.abs(actual - rationalAsymptoteInput(value, orientation, axis)) <= 1e-8,
          ),
      );
    }
    const rayVariable = rayFields.get(id);
    if (rayVariable && (typeof answer === "string" || Array.isArray(answer))) {
      const actual = parseDomainRay(raw, rayVariable);
      return grade(
        id,
        Boolean(
          actual &&
          [answer].flat().some((value) => {
            const expected = parseDomainRay(value, rayVariable);
            return (
              expected?.closed === actual.closed &&
              expected.bounds[0] === actual.bounds[0] &&
              expected.bounds[1] === actual.bounds[1]
            );
          }),
        ),
      );
    }
    if (logarithmicFields.has(id) && (typeof answer === "string" || Array.isArray(answer))) {
      return grade(
        id,
        [answer].flat().some((value) => matchesLogarithmicFunction(raw, value, "x", currentRule)),
      );
    }
    const exponentialVariable = exponentialFunctions.get(id);
    if (exponentialVariable && (typeof answer === "string" || Array.isArray(answer))) {
      return grade(
        id,
        [answer]
          .flat()
          .some((value) => matchesExponentialFunction(raw, value, exponentialVariable)),
      );
    }
    const radicalVariable = radicalFunctions.get(id);
    if (radicalVariable && (typeof answer === "string" || Array.isArray(answer))) {
      return grade(
        id,
        [answer].flat().some((value) => matchesRadicalFunction(raw, value, radicalVariable)),
      );
    }
    if (domainFields.has(id) && (typeof answer === "string" || Array.isArray(answer))) {
      const actual = parseClosedDomainRay(raw);
      return grade(
        id,
        Boolean(
          actual &&
          [answer].flat().some((value) => {
            const expected = parseClosedDomainRay(value);
            return expected !== undefined && expected[0] === actual[0] && expected[1] === actual[1];
          }),
        ),
      );
    }
    if (radicalFields.has(id) && (typeof answer === "string" || Array.isArray(answer))) {
      const actual = parseRestrictedInverseExpression(raw)?.expression;
      return grade(
        id,
        Boolean(
          actual &&
          [answer]
            .flat()
            .some((value) => parseRestrictedInverseExpression(value)?.expression === actual),
        ),
      );
    }
    // A specified coefficient for the related function alone does not constrain the zero equation.
    const positiveScale =
      id === "zero-form" &&
      !!practice.table &&
      (!!savedRule || !/zero on one side and leading coefficient/i.test(practice.prompt));
    const correct =
      pointChecks[id] ?? matches(raw, answer, functionFields.has(id), positiveScale, !!savedRule);
    if (
      !correct &&
      compareForms &&
      !answerFormat &&
      pointChecks[id] === undefined &&
      typeof raw === "string" &&
      raw.length <= 240 &&
      (typeof answer === "string" || Array.isArray(answer))
    ) {
      const input = normalize(rule ? raw : raw.replace(/[·⋅]/g, "*").replaceAll("÷", "/"));
      if (readForms && unfinishedLog(raw, field.label)) return grade(id, false);
      return grade(
        id,
        [answer]
          .flat()
          .some(
            (key) =>
              matchesStepForm(input, normalize(integerPowers(key)), id, field.label) ||
              (readForms && matchesLogForm(raw, integerPowers(key), field.label)),
          ),
      );
    }
    return grade(id, correct);
  });
  if (practice.familyRegression && practice.familyRegression.families.length > 1) {
    parts.push(
      gradeOnce(
        "model-family",
        answers["model-family"] === practice.familyRegression.expectedFamily,
      ),
    );
  }
  const quadratic = practice.quadraticTable;
  let expectedPoints = practice.graph?.expectedPoints;
  if (quadratic) {
    const { a, b, c } = quadratic;
    const axis = -b / (2 * a);
    const input = lesson11TableInputs(axis, answers.offsets);
    const readTable = (value: unknown) =>
      lessonKeyboardInput(savedRule ? value : divisionInput(value));
    const correctAxis = Math.abs(lesson11NumericInput(readTable(answers.axis)) - axis) <= 1e-8;
    const table = Array.isArray(answers.table) ? answers.table : [];
    expectedPoints = input.map((x) => ({ x, y: a * x ** 2 + b * x + c }));
    const studentInputs = Array.isArray(answers.inputs) ? answers.inputs : [];
    const validInputs =
      !requireInputs ||
      (studentInputs.length === 5 &&
        input.length === 5 &&
        input.every((x, index) => matches(readTable(studentInputs[index]), x)));
    if (requireInputs) parts.push(gradeOnce("inputs", correctAxis && validInputs));
    parts.push(
      gradeOnce("offsets", input.length === 5),
      gradeOnce(
        "table",
        correctAxis &&
          validInputs &&
          table.length === 5 &&
          expectedPoints.length === 5 &&
          expectedPoints.every((point, index) => matches(readTable(table[index]), point.y)),
      ),
    );
    parts.push(
      gradeOnce(
        "plot",
        correctAxis &&
          validInputs &&
          expectedPoints.length === 5 &&
          samePoints(answers.plot, expectedPoints),
      ),
    );
  } else if (expectedPoints) {
    // Allow only the student's accepted output for the same input. Keep exact points valid.
    const tableValues = new Map<number, number>();
    if (practice.acceptRoundedPlotFromTable && practice.table) {
      for (const { input, fieldId } of practice.table.rows) {
        const part = parts.find(({ partId }) => partId === fieldId);
        if (part?.isCorrect) {
          const output = savedRule ? part.rawAnswer : divisionInput(part.rawAnswer);
          tableValues.set(lesson11NumericInput(input), lesson11NumericInput(output));
        }
      }
    }
    const polygonSizes = practice.graph?.polygonSizes;
    const polygonValid =
      !polygonSizes ||
      (polygonSizes.length === 2 &&
        polygonSizes.every((size) => Number.isInteger(size) && size >= 3) &&
        polygonSizes[0] + polygonSizes[1] === expectedPoints.length);
    parts.push(
      gradeOnce(
        "plot",
        polygonValid &&
          (polygonSizes
            ? samePointsInOrder(answers.plot, expectedPoints)
            : samePoints(answers.plot, expectedPoints, tableValues)),
      ),
    );
  }
  return parts;
}
