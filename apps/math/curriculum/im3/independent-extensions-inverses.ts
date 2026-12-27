import type { Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";
import { lesson42Examples } from "./lesson-4-2-revised";
import { lesson61Examples } from "./lesson-6-1-revised";
import { lesson63Examples } from "./lesson-6-3-revised";

type Answer = Lesson11Practice["fields"][number]["answer"];
type Point = { x: number; y: number };
const polynomial = (expression: string) => ({ polynomial: expression });

function reflection(after: number, prompt: string, answers: Answer[], original: Point[]) {
  const source = lesson42Examples[after - 1].independent;
  const inverse = original.map(({ x, y }) => ({ x: y, y: x }));
  const values = original.flatMap(({ x, y }) => [x, y]);
  const bounds: [number, number] = [Math.min(...values) - 1, Math.max(...values) + 1];
  return {
    after,
    practice: {
      prompt,
      fields: source.fields.map((field, i) => ({ ...field, answer: answers[i] })),
      graph: {
        ...source.graph!,
        domain: bounds,
        range: bounds,
        expectedPoints: [...original, ...inverse],
      },
    },
  };
}

function trapezoid(pairs: [number, number][]) {
  const vertices = pairs.map(([x, y], i) => "QRST"[i] + "(" + x + "," + y + ")").join(", ");
  return reflection(
    1,
    `The vertices of a trapezoid are $${vertices}$. Enter the coordinates of the inverse relation in the order Q, R, S, T. Plot the original vertices in that order. Then plot the inverse vertices in the same order. The graph closes each trapezoid.`,
    pairs.flatMap(([x, y]) => [y, x]),
    pairs.map(([x, y]) => ({ x, y })),
  );
}

function line(rule: string, expanded: string, inverse: string, points: Point[]) {
  return reflection(
    2,
    `Find the inverse of $f(x)=${rule}$. Expand the original rule. Write the equation after exchanging x and y in the expanded rule. Enter both functions in expanded form. Plot the original points at $x=${points[0].x}$ and $x=${points[1].x}$. Plot their reflections on the inverse line.`,
    [polynomial("x=" + expanded.replace("x", "y")), polynomial(expanded), polynomial(inverse)],
    points,
  );
}

function parabola(shift: number) {
  const rule = "x^2" + (shift > 0 ? "+" : "") + shift;
  const inside = "(x" + (shift > 0 ? "-" : "+") + Math.abs(shift) + ")";
  const bothRoots = ["sqrt", "√"].flatMap((symbol) => {
    const root = symbol + inside;
    return ["±" + root, "+/-" + root, root + ",-" + root, "-" + root + "," + root];
  });
  return reflection(
    3,
    `Find the inverse relation of $f(x)=${rule}$. Write the equation after exchanging x and y. Enter both branches with ± or +/- before sqrt(...). Choose the inverse function for the decreasing branch of f. Include the vertex. Enter both function rules and both domains. Use an inequality with x first or an interval. Plot the points on f at $x=-2,-1,0$. Plot their reflections on the inverse.`,
    [
      polynomial("x=" + rule.replace("x", "y")),
      bothRoots,
      ["-sqrt" + inside],
      ["x<=0"],
      ["x>=" + shift],
      polynomial(rule),
    ],
    [-2, -1, 0].map((x) => ({ x, y: x * x + shift })),
  );
}

function letterPuzzle(word: string, m: number, b: number) {
  const source = lesson42Examples[3].independent;
  const term = (b > 0 ? "+" : "") + b;
  const letters = [...word].map((letter) => letter.charCodeAt(0) - 64);
  const codes = letters.map((x) => m * x + b);
  // Keep the source IDs for the review of each position. The new puzzle supplies its own labels.
  const rows = source.table!.rows.map(({ fieldId }, i) => ({ fieldId, input: "Code " + codes[i] }));
  return {
    after: 4,
    practice: {
      prompt: `A puzzle uses A = 1 through Z = 26. It assigns code $c(x)=${m}x${term}$ to letter number x. Exchange x and y. Find the inverse in expanded form. Complete the table in order. Apply c to each letter number to check your work. Write the word and choose the meaning of the inverse.`,
      table: { rows },
      fields: [
        { ...source.fields[0], answer: polynomial("x=" + m + "y" + term) },
        {
          ...source.fields[1],
          answer: polynomial("1/" + m + "x" + (b < 0 ? "+" : "") + -b + "/" + m),
        },
        ...rows.map(({ fieldId }, i) => ({
          id: fieldId,
          label: "Letter number in position " + (i + 1),
          answer: letters[i],
        })),
        ...codes.map((answer, i) => ({ ...source.fields[2 + letters.length + i], answer })),
        { id: "message", label: "Word", answer: [word] },
        {
          id: "inverse-meaning",
          label: "Meaning of the inverse",
          options: [
            "Letter number to code",
            "Code to letter number",
            "Position in the word to code",
          ],
          answer: "Code to letter number",
        },
      ],
    },
  };
}

const allReals = [
  "all real numbers",
  "all reals",
  "R",
  "(-infinity,infinity)",
  "(-infinity,+infinity)",
  "(-inf,inf)",
];

function equations(left: string, ...right: string[]) {
  return right.flatMap((value) => [left + "=" + value, value + "=" + left]);
}

function inverseModel(start: number, base: number) {
  const ratio = "A/" + start;
  const answers: Record<string, Answer> = {
    "independent-44-divide": equations(ratio, base + "^x", "(" + base + ")^x"),
    "independent-44-solution": equations(
      "x",
      `log_(${base})(${ratio})`,
      `log_${base}(${ratio})`,
      `log(${ratio})/log(${base})`,
      `ln(${ratio})/ln(${base})`,
    ),
    "independent-44-base": base,
    "independent-44-argument": ratio,
    "independent-44-exponent": "x",
  };
  return {
    after: 4,
    practice: {
      prompt: `An account balance in dollars after $x$ years follows the model $A=${start}(${base})^x$. Divide both sides by the initial balance. Enter the resulting equation. Solve for $x$ in terms of $A$. Identify the base, argument and unknown exponent. Use log_b(value) for a logarithm with base b. You can also enter a quotient of logarithms.`,
      fields: lesson61Examples[3].independent.fields.map(({ id, label }) => ({
        id,
        label: id === "independent-44-divide" ? "After dividing by " + start : label,
        answer: answers[id],
      })),
    },
  };
}

const comparison = lesson61Examples[4].independent;
const comparisonAnswers: Record<string, Answer> = {
  "independent-25-rule": "log_(1/8)(x)",
  "independent-27-rule": "log_5(x)",
  domain: ["x>0", "0<x", "(0,∞)", "(0,+∞)"],
  range: allReals,
  "y-intercept": ["none", "no", "does not exist", "DNE", "no y-intercept"],
};

function commonLogs(after: 3 | 5, prompt: string, answers: Record<string, Answer>) {
  return {
    after,
    practice: {
      prompt,
      fields: lesson63Examples[after - 1].independent.fields.map((field) => ({
        ...field,
        label: field.label.replace(/^#\d+ /, ""),
        answer: answers[field.id],
      })),
    },
  };
}

function solvePower(base: number, a: number, b: number, target: number, solution: number) {
  const exponent = `(${a}x-${b})`;
  const logBase = `log(${base})`;
  const logTarget = `log(${target})`;
  const quotient = logTarget + "/" + logBase;
  const numeratorTerm = b + logBase;
  const denominator = "(" + a + logBase + ")";
  return commonLogs(
    3,
    `Solve $${base}^{${a}x-${b}}=${target}$ with common logarithms. Enter a full equation at each step. Use log(value) and put the entire exponent in parentheses. Apply the power rule. Isolate $x$ with a quotient of logarithms. Round the solution to four decimal places.`,
    {
      "independent-12-log-equation": equations(`log(${base}^${exponent})`, logTarget),
      "independent-12-power-property": equations(
        logTarget,
        exponent + logBase,
        exponent + "*" + logBase,
        logBase + exponent,
        logBase + "*" + exponent,
      ),
      "independent-12-isolate": equations(
        "x",
        `(${b}+${quotient})/${a}`,
        `(${quotient}+${b})/${a}`,
        `(${logTarget}+${numeratorTerm})/${denominator}`,
        `(${numeratorTerm}+${logTarget})/${denominator}`,
      ),
      "independent-12-solution": solution,
    },
  );
}

export const inverseExtensions: Readonly<
  Record<string, { after: number; practice: Lesson11Practice }>
> = {
  "6.1-9": inverseModel(750, 1.06),
  "6.1-10": inverseModel(1200, 1.03),
  "6.1-11": {
    after: 5,
    practice: {
      prompt: String.raw`Compare $f(x)=\log_{1/8}(x)$ and $g(x)=\log_5(x)$. Enter both rules using log_b(x). Curve 1 is $f$. Curve 2 is $g$. Put a fractional base in parentheses. Plot the points with outputs $-1,0,1$ on each curve. Plot a shared point only once. Give the common graph properties. Describe the direction and end behavior of each curve.`,
      fields: comparison.fields.map(({ id, label, answer }) => ({
        id,
        label: label.replace("#25", "f").replace("#27", "g"),
        answer: comparisonAnswers[id] ?? answer,
      })),
      graph: {
        ...comparison.graph!,
        expectedPoints: [
          { x: 8, y: -1 },
          { x: 1, y: 0 },
          { x: 1 / 8, y: 1 },
          { x: 1 / 5, y: -1 },
          { x: 5, y: 1 },
        ],
      },
    },
  },
  "6.3-7": solvePower(7, 3, 2, 90, 1.4375),
  "6.3-8": solvePower(4, 5, 3, 72, 1.217),
  "6.3-9": commonLogs(
    5,
    String.raw`Evaluate $\log_3(0.6)$ with the change of base formula. Write the equation using log_b(value) and common logarithms. Enter the quotient of common logarithms. Give each logarithm to at least eight decimal places. Use full precision to round the quotient to four decimal places.`,
    {
      "independent-26-change-base": "log_3(0.6)=log(0.6)/log(3)",
      "independent-26-common-logs": "log(0.6)/log(3)",
      "independent-26-numerator": Math.log10(0.6),
      "independent-26-denominator": Math.log10(3),
      "independent-26-value": -0.465,
    },
  ),
  "4.2-7": trapezoid([
    [-7, 1],
    [-1, 1],
    [-3, 5],
    [-6, 5],
  ]),
  "4.2-8": trapezoid([
    [1, -7],
    [1, -3],
    [6, -2],
    [6, -8],
  ]),
  "4.2-9": line("3(x-2)+1", "3x-5", "1/3x+5/3", [
    { x: 0, y: -5 },
    { x: 3, y: 4 },
  ]),
  "4.2-10": line("-4(x+1)+5", "-4x+1", "-1/4x+1/4", [
    { x: -1, y: 5 },
    { x: 2, y: -7 },
  ]),
  "4.2-11": parabola(5),
  "4.2-12": parabola(-5),
  "4.2-13": letterPuzzle("QUADRATIC", 5, 8),
  "4.2-14": letterPuzzle("REFLECTED", 6, -5),
  "4.2-15": {
    after: 5,
    practice: {
      prompt:
        "Let $h(x)=11-4x$ and $g(x)=(11-x)/4$. Substitute each function into the other. Simplify the two compositions. Give the domain of each function. Use both compositions to decide whether the functions are inverses.",
      fields: [
        { id: "h-after-g", label: "Simplified h(g(x))", answer: polynomial("x") },
        { id: "g-after-h", label: "Simplified g(h(x))", answer: polynomial("x") },
        { id: "domain-h", label: "Domain of h", answer: allReals },
        { id: "domain-g", label: "Domain of g", answer: allReals },
        {
          id: "inverse-conclusion",
          label: "Are h and g inverses?",
          options: ["Yes", "No"],
          answer: "Yes",
        },
      ],
    },
  },
};
