import type { Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";
import { lesson22Examples } from "./lesson-2-2-revised";

type Extension = { after: number; practice: Lesson11Practice };

function polynomial(
  after: 1 | 2,
  rule: string,
  values: number[],
  conclusions: [string, string] | [number, number],
): Extension {
  const source = lesson22Examples[after - 1].independent;
  const expectedPoints = source.table!.rows.map(({ input }, i) => ({
    x: Number(input),
    y: values[i],
  }));
  const answers = [...values, ...conclusions];
  const prompt =
    after === 1
      ? `Complete the table for $g(x)=${rule}$. Plot all five points to draw the quartic curve. Use changes in sign to locate the two real zeros. Give each interval between consecutive integers in the form (a, b).`
      : `Complete the table for $f(x)=${rule}$. Plot all seven points to draw the cubic curve. Estimate the x-coordinate of the relative maximum and the x-coordinate of the relative minimum. Round each input to the nearest integer.`;
  return {
    after,
    practice: {
      prompt,
      table: source.table,
      fields: source.fields.map((field, i) => ({ ...field, answer: answers[i] })),
      graph: { ...source.graph!, coordinateEntry: true, expectedPoints },
    },
  };
}

function salary(year: number, values: number[]): Extension {
  const source = lesson22Examples[4].independent;
  const period = year + " to " + (year + values.length - 1);
  const expectedPoints = values.map((y, x) => ({ x, y }));
  const change = values[values.length - 1] - values[0];
  const elapsed = values.length - 1;
  const rate = change / elapsed;
  const axis = "Years since " + year;
  return {
    after: 5,
    practice: {
      prompt: `The table gives a fictional employee’s annual salary. Use ${year} as year 0. Plot the six points. Use the secant line to estimate the average rate of change from ${period}. Then use the exact endpoint values to calculate the signed change and the average rate. State the overall direction of change.

| ${axis} | Annual salary (dollars) |
| ---: | ---: |
${expectedPoints.map(({ x, y }) => "| " + x + " | " + y + " |").join("\n")}`,
      graph: {
        ...source.graph!,
        axisLabels: [axis, "Annual salary (dollars)"],
        expectedPoints,
        instruction: "The secant connects the points at the earliest and latest years you plot.",
      },
      fields: [
        { ...source.fields[0], answer: { value: rate, tolerance: 550 } },
        { ...source.fields[1], answer: change },
        { id: "elapsed", label: "Elapsed years from " + period, answer: elapsed },
        { ...source.fields[3], answer: rate },
        {
          id: "direction",
          label: "Did the annual salary increase or decrease from " + period + "?",
          answer: change > 0 ? ["increase", "increased"] : ["decrease", "decreased"],
        },
      ],
    },
  };
}

export const extremaExtensions: Readonly<Record<string, Extension>> = {
  "2.2-6": polynomial(1, "2x^4+2x^2-3", [37, 1, -3, 1, 37], ["(-1,0)", "(0,1)"]),
  "2.2-7": polynomial(1, "x^4+x^3+x^2+2x-2", [6, -3, -2, 3, 30], ["(-2,-1)", "(0,1)"]),
  "2.2-8": polynomial(2, "2x^3+3x^2-12x-39", [-30, -19, -26, -39, -46, -35, 6], [-2, 1]),
  "2.2-9": polynomial(2, "-2x^3+3x^2+12x-35", [10, -31, -42, -35, -22, -15, -26], [2, -1]),
  "2.2-10": salary(2016, [48300, 51100, 50700, 59400, 63900, 67900]),
  "2.2-11": salary(2018, [73300, 72000, 64000, 67750, 61300, 59550]),
};
