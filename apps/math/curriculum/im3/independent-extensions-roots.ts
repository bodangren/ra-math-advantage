import type { Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";
import { lesson12Examples } from "./lesson-1-2-revised";
import { lesson17Examples } from "./lesson-1-7-revised";

function tableGraph(
  after: number,
  prompt: string,
  answers: Record<string, Lesson11Practice["fields"][number]["answer"]>,
  inputs: number[],
  evaluate: (x: number) => number,
  domain: [number, number],
  range: [number, number],
) {
  const source = lesson12Examples[after - 1].independent;
  const rows = inputs.map((x, i) => ({ input: String(x), fieldId: "table-" + (i + 1) }));
  const expectedPoints = inputs.map((x) => ({ x, y: evaluate(x) }));
  return {
    after,
    practice: {
      prompt,
      fields: source.fields.map(({ id, label }) => {
        const point = expectedPoints[rows.findIndex((row) => row.fieldId === id)];
        return point
          ? { id, label: "y-value when x = " + point.x, answer: point.y }
          : { id, label, answer: answers[id] };
      }),
      graph: { domain, range, expectedPoints, instruction: source.graph!.instruction },
      table: { rows },
    },
  };
}

function pair(a: number, b: number) {
  return [a + "," + b, b + "," + a].flatMap((values) => [
    values,
    "(" + values + ")",
    "{" + values + "}",
  ]);
}

function bracket(lower: number) {
  const upper = lower + 1;
  return [
    "(" + lower + "," + upper + ")",
    lower + "," + upper,
    lower + "<x<" + upper,
    upper + ">x>" + lower,
  ];
}

export const rootExtensions: Readonly<
  Record<string, { after: number; practice: Lesson11Practice }>
> = {
  "1.2-6": tableGraph(
    1,
    "Solve $7-2x^2=12x+25$ by graphing. Move all terms to the right. Keep the leading coefficient 2 for the related function. Find the axis of symmetry. Complete the table and plot the points. State the root and count the intercepts. Describe how the graph meets the x-axis.",
    {
      "zero-form": "0=2x^2+12x+18",
      "related-function": "y=2x^2+12x+18",
      axis: -3,
      root: -3,
      reason: 1,
      contact: ["touches", "touch"],
    },
    [-5, -4, -3, -2, -1],
    (x) => 2 * (x + 3) ** 2,
    [-7, 2],
    [-2, 10],
  ),
  "1.2-7": tableGraph(
    1,
    "Solve $11-4x^2=-32x+75$ by graphing. Put zero on the left. Use a leading coefficient of 4 for the related function. Give the axis of symmetry. Complete the table and plot its points. Use the graph to give the root, the number of intercepts and the type of contact with the x-axis.",
    {
      "zero-form": "0=4x^2-32x+64",
      "related-function": "y=4x^2-32x+64",
      axis: 4,
      root: 4,
      reason: 1,
      contact: ["touches", "touch"],
    },
    [2, 3, 4, 5, 6],
    (x) => 4 * (x - 4) ** 2,
    [-1, 8],
    [-2, 18],
  ),
  "1.2-8": tableGraph(
    2,
    "Two numbers have a sum of 4 and a product of −12. Let one number be x. Express the other in terms of x. Write their product equation with −12 on the right. Put the equation in zero form. Use a leading coefficient of 1 for the table and graph. Plot the points and find both roots. Check the sum and product of the pair.",
    {
      "second-number": "4-x",
      "product-equation": ["x(4-x)=-12", "(4-x)x=-12"],
      "zero-form": "x^2-4x-12=0",
      roots: pair(-2, 6),
      pair: pair(-2, 6),
      "sum-check": 4,
      "product-check": -12,
    },
    [-2, 0, 2, 4, 6],
    (x) => (x + 2) * (x - 6),
    [-4, 8],
    [-18, 8],
  ),
  "1.2-9": tableGraph(
    2,
    "Find two numbers with a sum of 12 and a product of 27. Use x for the first number. Express the second number in terms of x. Write the product equation with 27 on the right. Rewrite it in zero form. For the table and graph, use a leading coefficient of 1. Plot the points. Read the roots and verify the sum and product.",
    {
      "second-number": "12-x",
      "product-equation": ["x(12-x)=27", "(12-x)x=27"],
      "zero-form": "x^2-12x+27=0",
      roots: pair(3, 9),
      pair: pair(3, 9),
      "sum-check": 12,
      "product-check": 27,
    },
    [3, 5, 6, 7, 9],
    (x) => (x - 3) * (x - 9),
    [-1, 11],
    [-11, 9],
  ),
  "1.2-10": tableGraph(
    3,
    "Locate the zeros of $y=x^2-6x+2$. Complete the table and plot the four points. Use the changes in sign to give an interval between consecutive integers for each zero. Enter the smaller integer first.",
    { "left-bracket": bracket(0), "right-bracket": bracket(5) },
    [0, 1, 5, 6],
    (x) => x * x - 6 * x + 2,
    [-2, 8],
    [-9, 6],
  ),
  "1.2-11": tableGraph(
    3,
    "Make a table for $y=-x^2-4x+7$. Plot the four points. Find both crossings of the x-axis. For each crossing, give the two consecutive integers that enclose it. Enter the smaller integer first.",
    { "left-bracket": bracket(-6), "right-bracket": bracket(1) },
    [-6, -5, 1, 2],
    (x) => -x * x - 4 * x + 7,
    [-8, 4],
    [-7, 13],
  ),
  "1.7-6": {
    after: 1,
    practice: {
      prompt: String.raw`Graph $y\ge -x^2+2x+2$. Plot the boundary at $x=-1,0,1,2,3$. Choose the boundary style. Select any point on the grid with integer coordinates that is off the boundary. Test the inequality at that point. Shade the solution region.`,
      testPoint: { a: -1, b: 2, c: 2, relation: "at-least" },
      fields: lesson17Examples[0].independent.fields.map((field) => {
        if (field.id === "test-value") return { ...field, answer: 2 };
        if (field.id === "test-satisfies") return { ...field, answer: "false" };
        return field;
      }),
      graph: {
        domain: [-3, 5],
        range: [-8, 6],
        plotInequality: true,
        expectedPoints: [-1, 0, 1, 2, 3].map((x) => ({ x, y: 3 - (x - 1) ** 2 })),
      },
    },
  },
  "1.7-7": {
    after: 3,
    practice: {
      prompt:
        "Solve $-x^2-2x+8>0$ by graphing. Plot the zeros of the related function. Shade the solution on the number line. Choose the endpoint style and give the solution in interval notation.",
      fields: lesson17Examples[2].independent.fields.map((field) => {
        if (field.id === "solution") return { ...field, answer: "(-4,2)" };
        return field;
      }),
      graph: {
        domain: [-6, 4],
        range: [-10, 11],
        functions: [{ expression: "-x^2-2x+8" }],
        interval: { domain: [-6, 4] },
        expectedPoints: [
          { x: -4, y: 0 },
          { x: 2, y: 0 },
        ],
      },
    },
  },
};
