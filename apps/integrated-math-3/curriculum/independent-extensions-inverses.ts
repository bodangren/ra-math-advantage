import type { Lesson11Practice } from "../lib/activities/lesson-1-1-practice";
import { lesson42Examples } from "./lesson-4-2-revised";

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

export const inverseExtensions: Readonly<
  Record<string, { after: number; practice: Lesson11Practice }>
> = {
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
