import type { Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";
import { lesson73Examples } from "./lesson-7-3-revised";
import { lesson74Examples } from "./lesson-7-4-revised";

type Extension = { after: number; practice: Lesson11Practice };

function reciprocal(h: number, k: number, x: number, y: number): Extension {
  const source = lesson73Examples[4].independent;
  const a = (x - h) * (y - k);
  const rule = a + "/(x" + (h < 0 ? "+" : "-") + Math.abs(h) + ")" + (k > 0 ? "+" : "") + k;
  const answers = [String(h), String(k), x - h, y - k, a, rule];
  return {
    after: 5,
    practice: {
      prompt: String.raw`The blue dashed lines are the asymptotes of a reciprocal graph. The graph passes through the marked point $(${x},${y})$. Use $g(x)=\frac{a}{x-h}+k$. Read $h$ and $k$ from the graph. Find both signed differences at the marked point. Use them to find $a$. Enter your rule. Check that the curve passes through the point.`,
      fields: source.fields.map((field, i) => ({
        ...field,
        label: field.label.replace("#22 ", ""),
        answer: answers[i],
      })),
      graph: {
        ...source.graph!,
        domain: [-8, 8],
        range: [-8, 8],
        functions: [
          { expression: String(h), orientation: "horizontal", dashed: true, color: "#1d4ed8" },
          { expression: String(k), dashed: true, color: "#1d4ed8" },
        ],
        points: [{ x, y, label: true }],
      },
    },
  };
}

const cubic = lesson74Examples[0].independent;
const oblique = lesson74Examples[3].independent;

function slant(a: number, b: number, pole: number): Extension {
  const slope = a === 1 ? "x" : a + "x";
  const numerator = slope + "^2" + (b > 0 ? "+" : "") + b + "x";
  const roots = "{0," + -b / a + "}";
  const intercept = b + a * pole;
  const line = slope + (intercept > 0 ? "+" : "") + intercept;
  const remainder = pole * intercept;
  const rule = "(" + numerator + ")/(x-" + pole + ")";
  const points = oblique.table!.rows.map(({ input }) => {
    const x = Number(input);
    return { x, y: (a * x ** 2 + b * x) / (x - pole) };
  });
  const answers = [
    rule,
    roots,
    "x=" + pole,
    "y=" + line,
    remainder,
    "{" + pole + "}",
    ...points.map((p) => p.y),
  ];
  return {
    after: 4,
    practice: {
      prompt: String.raw`Graph $f(x)=\frac{${numerator}}{x-${pole}}$. Find both zeros and the excluded input. Enter the vertical asymptote. Divide the numerator by the denominator. Give the oblique asymptote and the remainder. Complete the table. Plot all five points on the two branches.`,
      fields: oblique.fields.map((field, i) => ({
        ...field,
        label: field.label.replace("#14 ", ""),
        answer: answers[i],
      })),
      graph: {
        ...oblique.graph!,
        range: [-12, 22],
        expectedPoints: points,
      },
      table: oblique.table,
    },
  };
}

const cubicPoints = cubic.table!.rows.map(({ input }) => {
  const x = Number(input);
  return { x, y: (x ** 3 + 8) / (4 * x - 8) };
});
const cubicAnswers = [
  "(x^3+8)/(4x-8)",
  -2,
  "x=2",
  ["x!=2", "x≠2", "(-∞,2)∪(2,∞)", "(-∞,2)U(2,∞)", "(-infinity,2)U(2,infinity)"],
  3,
  1,
  ["none", "no horizontal asymptote"],
  ...cubicPoints.map((p) => p.y),
];

export const asymptoteExtensions: Readonly<Record<string, Extension>> = {
  "7.3-6": reciprocal(-2, 1, 1, 5),
  "7.3-7": reciprocal(5, -2, -1, 1),
  "7.4-6": {
    after: 1,
    practice: {
      prompt: String.raw`Graph $f(x)=\frac{x^3+8}{4x-8}$. Find the real zero and the vertical asymptote. Write the domain using ≠ or !=. Compare the degrees. Give the horizontal asymptote or enter “none”. Complete the table. Plot two points on each branch.`,
      fields: cubic.fields.map((field, i) => ({
        ...field,
        label: field.label.replace("#4 ", ""),
        answer: cubicAnswers[i],
      })),
      graph: { ...cubic.graph!, expectedPoints: cubicPoints },
      table: cubic.table,
    },
  },
  "7.4-9": slant(1, 3, 2),
  "7.4-10": slant(2, -5, 1.5),
};
