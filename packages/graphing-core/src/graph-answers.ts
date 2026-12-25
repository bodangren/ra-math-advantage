import { evaluateFunction, type Point } from "./canvas-utils";
import { parseLinear } from "./linear-parser";
import { parseQuadratic } from "./quadratic-parser";

type GraphProblem = {
  equation: string;
  variant?: "plot_from_equation" | "find_intercepts" | "graph_system" | "compare_functions";
  linearEquation?: string;
  points?: [number, number][];
  comparisonAnswer?: "first" | "second";
};

// The existing parsers also accept fragments. Only use them to solve a complete
// polynomial in standard form. An unknown expression must never mean "no roots".
function polynomial(equation: string) {
  const text = equation
    .replace(/\s/g, "")
    .replace(/^(?:y|[a-z]\(x\))=/i, "")
    .replaceAll("²", "^2")
    .replaceAll("−", "-");
  const number = String.raw`(?:\d+(?:\.\d*)?|\.\d+)`;
  const term = `${number}?x`;
  if (new RegExp(`^[+-]?${term}\\^2(?:[+-]${term})?(?:[+-]${number})?$`).test(text))
    return parseQuadratic(text);
  if (new RegExp(`^[+-]?(?:${term}(?:[+-]${number})?|${number})$`).test(text)) {
    const line = parseLinear("y=" + text.replace(/^\+/, ""));
    if (line) return { a: 0, b: line.m, c: line.b };
  }
  return null;
}

/** Return all real roots or intersections. Null means there is no finite answer set. */
export function graphIntersections(equation: string, line = "0"): Point[] | null {
  const left = polynomial(equation),
    right = polynomial(line);
  if (!left || !right || right.a !== 0) return null;
  const a = left.a,
    b = left.b - right.b,
    c = left.c - right.c;
  const d = b * b - 4 * a * c;
  if (!Number.isFinite(d) || (!a && !b && !c)) return null;
  const roots = !a
    ? b
      ? [-c / b]
      : []
    : d < 0
      ? []
      : d === 0
        ? [-b / (2 * a)]
        : [(-b - Math.sqrt(d)) / (2 * a), (-b + Math.sqrt(d)) / (2 * a)];
  const result = roots.map((x) => ({ x, y: right.b * x + right.c }));
  return result.every((point) => Number.isFinite(point.x) && Number.isFinite(point.y))
    ? result
    : null;
}

function isPoint(value: unknown): value is Point {
  return (
    !!value &&
    typeof value === "object" &&
    "x" in value &&
    "y" in value &&
    Number.isFinite(value.x) &&
    Number.isFinite(value.y)
  );
}
function matches(points: Point[], expected: Point[]) {
  if (!expected.length || expected.length !== points.length) return false;
  const sorted = (items: Point[]) => [...items].sort((a, b) => a.x - b.x);
  const targets = sorted(expected);
  return sorted(points).every(
    ({ x, y }, i) => Math.abs(x - targets[i].x) < 0.1 && Math.abs(y - targets[i].y) < 0.1,
  );
}

/** Match the named response to its practice.v1 part on both sides of submission. */
export function graphAnswerFields(variant: GraphProblem["variant"]) {
  switch (variant) {
    case "find_intercepts":
      return { partId: "intercepts", key: "intercepts" };
    case "graph_system":
      return { partId: "intersections", key: "intersections" };
    case "compare_functions":
      return { partId: "comparison", key: "comparisonAnswer" };
    default:
      return { partId: "placed_points", key: "placedPoints" };
  }
}

/** Use the same submitted geometry and tolerance for browser feedback and server grades. */
export function graphAnswerCorrect(problem: GraphProblem, answer: unknown): boolean {
  const { equation, variant, linearEquation, comparisonAnswer } = problem;
  if (variant === "compare_functions")
    return comparisonAnswer !== undefined && answer === comparisonAnswer;
  if (variant === "find_intercepts") {
    const roots = graphIntersections(equation);
    if (!roots || !Array.isArray(answer)) return false;
    if (!roots.length)
      return answer.length === 1 && answer[0]?.type === "no_intercepts" && answer[0]?.data === null;
    if (
      answer.length !== roots.length ||
      !answer.every(
        (entry) => entry?.type === "intercept" && isPoint(entry.data) && entry.data.y === 0,
      )
    )
      return false;
    const points = answer.map((entry) => entry.data);
    return new Set(points.map((p) => p.x)).size === points.length && matches(points, roots);
  }
  if (variant === "graph_system") {
    if (!linearEquation) return false;
    const expected = graphIntersections(equation, linearEquation);
    if (!expected) return false;
    if (!expected.length) return answer === "none";
    return (
      Array.isArray(answer) &&
      answer.length === expected.length &&
      answer.every(isPoint) &&
      new Set(answer.map((p) => p.x)).size === answer.length &&
      matches(answer, expected)
    );
  }
  if (!Array.isArray(answer) || !answer.every(isPoint)) return false;
  if (problem.points?.length) {
    const expected = problem.points.map(([x, y]) => ({ x, y }));
    return (
      expected.every(({ x, y }) => Math.abs(y - evaluateFunction(equation, x)) < 0.1) &&
      matches(answer, expected)
    );
  }
  if (answer.length < 3) return false;
  const sorted = [...answer].sort((a, b) => a.x - b.x);
  return sorted.every(
    ({ x, y }, i) =>
      (!i || x - sorted[i - 1].x >= 0.1) && Math.abs(y - evaluateFunction(equation, x)) < 0.1,
  );
}
