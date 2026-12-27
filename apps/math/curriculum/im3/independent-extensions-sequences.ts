import type { Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";
import { lesson54Examples } from "./lesson-5-4-revised";

type Answer = Lesson11Practice["fields"][number]["answer"];

// Keep the source field order, numeric tolerance and set grading.
function exercise(after: number, prompt: string, answers: Answer[], labels?: string[]) {
  const source = lesson54Examples[after - 1].independent;
  return {
    after,
    practice: {
      prompt,
      fields: source.fields.map((field, i) => ({
        ...field,
        label: labels?.[i] ?? field.label,
        answer:
          typeof answers[i] === "number" ? { value: answers[i], tolerance: 1e-8 } : answers[i],
      })),
    },
  };
}

function compare(a: string, b: string, ratios: string[], ratio: number, fraction: string) {
  return exercise(
    1,
    `Compare the two sequences. Divide each term by the previous term. List the ratios in order, separated by commas. Use reduced fractions throughout each list or use decimals throughout. Decide whether each sequence is geometric.

- A. ${a}
- B. ${b}`,
    [
      ratios,
      ["no", "not constant"],
      ["no", "not geometric"],
      [fraction, String(ratio)].map((value) => [value, value, value].join(",")),
      ratio,
      ["yes", "geometric"],
    ],
    [
      "A. Successive ratios",
      "A. Are the ratios constant?",
      "A. Is the sequence geometric?",
      "B. Successive ratios",
      "B. Common ratio",
      "B. Is the sequence geometric?",
    ],
  );
}

function plot(terms: number[], range: [number, number]) {
  const source = lesson54Examples[1].independent;
  const { after, practice } = exercise(
    2,
    `The geometric sequence starts with $${terms.slice(0, 3).join(",")},\\ldots$. Find the common ratio and the next three terms. Complete the table. Plot each of the six terms as a separate point. Give the domain and range of these six terms as sets.`,
    [terms[1] / terms[0], ...terms, "{1,2,3,4,5,6}", "{" + terms.join(",") + "}"],
  );
  return {
    after,
    practice: {
      ...practice,
      table: source.table,
      graph: {
        ...source.graph!,
        range,
        expectedPoints: terms.map((y, i) => ({ x: i + 1, y })),
      },
    },
  };
}

function growth(context: string, ratio: number, months: number, years: number) {
  const periods = (years * 12) / months;
  const factor = ratio ** periods;
  return exercise(
    3,
    `${context} Count today as period zero. Write the multiplier after n periods as a power. Convert ${years} years to complete periods. Substitute the period count into your model. Report the multiplier and describe the comparison in words.`,
    [
      1,
      ratio,
      [ratio + "^n", "1*" + ratio + "^n"],
      periods,
      [ratio + "^" + periods, String(factor)],
      factor,
      [
        "times as many",
        "times the original",
        "times the original number",
        "times the initial number",
        "times the current number",
        "times",
        "fold",
      ],
    ],
    [
      "Multiplier at period zero",
      `Growth factor per ${months}-month period`,
      "Multiplier in terms of n",
      `Number of periods in ${years} years`,
      "Power with the period count substituted",
      "Value of the multiplier",
      "Unit for the comparison",
    ],
  );
}

function formula(first: number, ...bases: string[]) {
  return bases.flatMap((base) => {
    const expression = first + "(" + base + ")^(n-1)";
    return [expression, "a_n=" + expression, "aₙ=" + expression];
  });
}

function rules(first: number, ratio: number, third: number, denominator: number) {
  const initial = third * denominator ** 2;
  const base = "1/" + denominator;
  const substitution = ["a_1", "a₁"].flatMap((symbol) =>
    [symbol + "(" + base + ")^2", symbol + "/" + denominator ** 2].flatMap((side) => [
      third + "=" + side,
      side + "=" + third,
    ]),
  );
  return exercise(
    4,
    `Find the first term and common ratio of each geometric sequence. Write an explicit rule for each sequence starting at index 1. For B, show the equation for the third term before solving for the first. Type a_1 for the first term and a_n for the general term.

- A. $${first},${first * ratio},${first * ratio ** 2},\\ldots$
- B. $a_3=${third}$ and $r=\\frac{1}{${denominator}}$`,
    [
      first,
      ratio,
      formula(first, String(ratio)),
      1 / denominator,
      substitution,
      initial,
      formula(initial, base, ...(denominator === 4 ? ["0.25"] : [])),
    ],
    [
      "A. First term",
      "A. Common ratio",
      "A. Explicit formula",
      "B. Common ratio",
      "B. Equation for the third term",
      "B. First term",
      "B. Explicit formula",
    ],
  );
}

function convert(
  first: number,
  base: string,
  ratio: number,
  secondFirst: string,
  secondRatio: number,
) {
  const [top, bottom] = secondFirst.split("/").map(Number);
  const recursive = ["a_n=", "aₙ="].flatMap((lhs) =>
    ["a_(n-1)", "a_{n-1}", "aₙ₋₁"].flatMap((previous) => [
      lhs + secondRatio + previous,
      lhs + secondRatio + "*" + previous,
    ]),
  );
  return exercise(
    5,
    `Change A to an explicit rule. Change B to a recursive rule. Give the first term, common ratio and valid integer indices for each. Use a_n for the current term and a_(n-1) for the previous term. Type >= for the inclusive lower bound.

- A. $a_1=${first}$ and $a_n=(${base})a_{n-1}$ for $n\\ge 2$.
- B. $a_n=(${secondFirst})(${secondRatio})^{n-1}$ for $n\\ge 1$.`,
    [
      first,
      ratio,
      formula(first, base, String(ratio)),
      ["n>=1", "1<=n"],
      top / bottom,
      secondRatio,
      recursive,
      ["n>=2", "2<=n"],
    ],
    [
      "A. First term",
      "A. Common ratio",
      "A. Explicit formula",
      "A. Explicit formula indices",
      "B. First term",
      "B. Common ratio",
      "B. Recursive formula",
      "B. Recursive formula indices",
    ],
  );
}

function means(first: number, ratio: number) {
  const last = first * ratio ** 4;
  const list = (r: number, full: boolean) => {
    const values = [first * r, first * r ** 2, first * r ** 3];
    const terms = full ? [first, ...values, last] : values;
    return [terms.join(","), terms.join(";")];
  };
  return exercise(
    6,
    `Insert three terms between ${first} and ${last} to form a geometric sequence. Count the ratio steps. Find every real common ratio and give the three means in order for each ratio. Check each result by listing all five terms. Separate terms with commas.`,
    [
      first,
      last,
      4,
      ratio,
      list(ratio, false),
      -ratio,
      list(-ratio, false),
      list(ratio, true),
      list(-ratio, true),
    ],
  );
}

export const sequenceExtensions: Readonly<
  Record<string, { after: number; practice: Lesson11Practice }>
> = {
  "5.4-10": compare(
    "80, 40, 30, 15, 12",
    "250, −50, 10, −2",
    ["1/2,3/4,1/2,4/5", "0.5,0.75,0.5,0.8"],
    -0.2,
    "-1/5",
  ),
  "5.4-11": compare(
    "8, 12, 24, 36, 45",
    "−16, 24, −36, 54",
    ["3/2,2,3/2,5/4", "1.5,2,1.5,1.25"],
    -1.5,
    "-3/2",
  ),
  "5.4-12": plot([-112, 56, -28, 14, -7, 3.5], [-130, 70]),
  "5.4-13": plot([7, -14, 28, -56, 112, -224], [-250, 130]),
  "5.4-14": growth(
    "Every 16 months, a design library has four times as many patterns as in the previous period.",
    4,
    16,
    4,
  ),
  "5.4-15": growth(
    "In a model, the number of files in an archive increases by a factor of five every 15 months.",
    5,
    15,
    5,
  ),
  "5.4-16": rules(6, -4, 11, 3),
  "5.4-17": rules(-5, -5, 7, 4),
  "5.4-18": convert(-6, "1/5", 0.2, "3/4", 7),
  "5.4-19": convert(11, "-1/2", -0.5, "-5/3", -3),
  "5.4-20": means(3, 4),
  "5.4-21": means(2, 5),
};
