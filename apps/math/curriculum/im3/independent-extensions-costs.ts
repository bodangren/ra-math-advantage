import type { Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";
import { lesson74Examples } from "./lesson-7-4-revised";

function cost(a: number, b: number) {
  const source = lesson74Examples[1].independent;
  const limit = a / 4;
  const value = (x: number) => (a * x - b) / (4 * x);
  const answers: Record<string, Lesson11Practice["fields"][number]["answer"]> = {
    "independent-7-function": `(${a}x-${b})/(4x)`,
    "independent-7-zero": b / a,
    "independent-7-y-intercept": ["none", "no y-intercept", "does not exist", "DNE"],
    "independent-7-horizontal-asymptote": "y=" + limit,
    "independent-7-end-behavior-left": limit,
    "independent-7-end-behavior-right": limit,
    // Keep the diagnostic ID but ask for a count outside the table.
    "independent-7-at-6": value(12),
  };
  const expectedPoints = source.table!.rows.map(({ input, fieldId }) => {
    const x = Number(input);
    const y = value(x);
    answers[fieldId] = y;
    return { x, y };
  });
  return {
    after: 2,
    practice: {
      prompt: String.raw`A factory makes $x$ parts. Its model gives the cost in cents per part as $f(x)=\frac{${a}x-${b}}{4x}$. Enter the rule. Give the algebraic domain and the physical domain. Find the algebraic zero and the y-intercept, if any. Write both asymptote equations. Give both end limits of the algebraic model.

Complete the table. Use exact fractions for values that do not have a terminating decimal. Plot the four table points only. Give the cost per part when the factory makes 12 parts.`,
      fields: source.fields.map(({ id, label, answer }) => ({
        id,
        label:
          id === "independent-7-at-6"
            ? "Cost at 12 parts (cents per part)"
            : label.replace(/^#7 /, ""),
        answer: answers[id] ?? answer,
      })),
      table: source.table,
      graph: {
        ...source.graph!,
        domain: [-1, 7] as [number, number],
        range: [0, limit + 1] as [number, number],
        expectedPoints,
        instruction:
          "Enter each count and cost in the coordinate boxes. Use fractions for exact values. Leave the four points separate.",
      },
    },
  };
}

export const costExtensions: Readonly<
  Record<string, { after: number; practice: Lesson11Practice }>
> = {
  "7.4-7": cost(28, 12),
  "7.4-8": cost(32, 8),
};
