import type { Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";

const allReal = ["all real numbers", "(-infinity,infinity)", "R"];

function endpointFields(left: string, right: string, start: number, end: number, rate: number) {
  return [
    { id: "left-output", label: left, answer: start },
    { id: "right-output", label: right, answer: end },
    { id: "average-rate", label: "Average rate of change", answer: rate },
  ];
}

function imaginaryRoot(n: number, coefficient: number, radicand: number) {
  return {
    after: 1,
    practice: {
      prompt: String.raw`Simplify the principal square root $\sqrt{-${n}}$. Find the largest perfect square that divides $${n}$. Give the principal square root of $-1$. Write your result as $ki\sqrt{r}$ by entering the positive coefficient $k$ and the square-free radicand $r$.`,
      fields: [
        {
          id: "square-factor",
          label: "Largest perfect square factor of " + n,
          answer: coefficient ** 2,
        },
        { id: "imaginary-unit", label: "Principal square root of negative one", answer: "i" },
        { id: "imaginary-coefficient", label: "Positive coefficient k", answer: coefficient },
        { id: "radical-factor", label: "Square-free radicand r", answer: radicand },
      ],
    },
  };
}

export const graphExtensions: Readonly<
  Record<string, { after: number; practice: Lesson11Practice }>
> = {
  "1.1-7": {
    after: 1,
    practice: {
      prompt:
        "Graph h(x) = −x² − 6x − 4. Find the axis of symmetry and the vertex. Choose two different integer offsets from 1 to 3. Use the axis and both pairs of symmetric inputs to make a table. Plot the five points. Give the domain and range.",
      quadraticTable: { a: -1, b: -6, c: -4 },
      fields: [
        { id: "axis", label: "Axis of symmetry", answer: "x=-3" },
        { id: "vertex", label: "Vertex", answer: "(-3,5)" },
        { id: "domain", label: "Domain", answer: allReal },
        { id: "range", label: "Range", answer: ["y<=5", "(-infinity,5]", "5>=y"] },
      ],
      graph: {
        domain: [-7, 2],
        range: [-6, 7],
        instruction: "Plot all five points from your table and sketch the parabola.",
      },
    },
  },
  "1.1-8": {
    after: 1,
    practice: {
      prompt:
        "Graph h(x) = −2x² + 8x − 1. Find the axis and vertex. Choose two different offsets from 1, 2 and 3. Make a table with the vertex and a pair of points for each offset. Plot the points. State the domain and range.",
      quadraticTable: { a: -2, b: 8, c: -1 },
      fields: [
        { id: "axis", label: "Axis of symmetry", answer: "x=2" },
        { id: "vertex", label: "Vertex", answer: "(2,7)" },
        { id: "domain", label: "Domain", answer: allReal },
        { id: "range", label: "Range", answer: ["y<=7", "(-infinity,7]", "7>=y"] },
      ],
      graph: {
        domain: [-3, 7],
        range: [-13, 9],
        instruction: "Plot the five points in the table and sketch the parabola.",
      },
    },
  },
  "1.1-9": {
    after: 2,
    practice: {
      prompt:
        "The red curve shows r. The quadratic function s has vertex (−2, 6) and y-intercept (0, −2). Reflect the intercept across the axis of symmetry and sketch s. Give both maximum values. Name the function with the greater maximum and compare the values with an inequality.",
      fields: [
        { id: "s-reflection", label: "Reflected point on s", answer: "(-4,-2)" },
        { id: "r-maximum", label: "Maximum value of r", answer: 3 },
        { id: "s-maximum", label: "Maximum value of s", answer: 6 },
        { id: "greater", label: "Function with the greater maximum", answer: ["s", "s(x)"] },
        {
          id: "evidence",
          label: "Compare the maximum values with an inequality",
          answer: ["6>3", "3<6"],
        },
      ],
      graph: {
        domain: [-6, 4],
        range: [-6, 8],
        functions: [{ expression: "-(x-1)^2 + 3", color: "red" }],
        points: [
          { x: -1, y: -1 },
          { x: 1, y: 3 },
          { x: 3, y: -1 },
        ],
        expectedPoints: [
          { x: -2, y: 6 },
          { x: 0, y: -2 },
          { x: -4, y: -2 },
        ],
        instruction: "Plot the vertex, the intercept and its reflection to sketch s.",
      },
    },
  },
  "1.1-10": {
    after: 2,
    practice: {
      prompt:
        "The red graph represents r. A quadratic function s has vertex (2, −3) and crosses the y-axis at (0, −7). Use symmetry to find a third point and sketch s. Find both maximum values. Identify the function with the greater maximum and justify your answer with an inequality.",
      fields: [
        { id: "s-reflection", label: "Reflected point on s", answer: "(4,-7)" },
        { id: "r-maximum", label: "Maximum value of r", answer: -1 },
        { id: "s-maximum", label: "Maximum value of s", answer: -3 },
        { id: "greater", label: "Function with the greater maximum", answer: ["r", "r(x)"] },
        {
          id: "evidence",
          label: "Compare the maximum values with an inequality",
          answer: ["-1>-3", "-3<-1"],
        },
      ],
      graph: {
        domain: [-4, 6],
        range: [-9, 2],
        functions: [{ expression: "-(x+1)^2 - 1", color: "red" }],
        points: [
          { x: -3, y: -5 },
          { x: -1, y: -1 },
          { x: 1, y: -5 },
        ],
        expectedPoints: [
          { x: 2, y: -3 },
          { x: 0, y: -7 },
          { x: 4, y: -7 },
        ],
        instruction: "Plot the vertex and the y-intercept of s. Add the reflected point.",
      },
    },
  },
  "1.1-11": {
    after: 4,
    practice: {
      prompt:
        "For h(x) = 2x² − 7x + 11, find the outputs at the endpoints of [−3, 2]. Use them to calculate the average rate of change on this interval.",
      fields: endpointFields("h(−3)", "h(2)", 50, 5, -9),
    },
  },
  "1.1-12": {
    after: 4,
    practice: {
      prompt:
        "Evaluate h(x) = −2x² − 3x + 6 at both ends of [−5, 1]. Find the average rate of change from x = −5 to x = 1.",
      fields: endpointFields("h(−5)", "h(1)", -29, 1, 5),
    },
  },
  "1.1-13": {
    after: 5,
    practice: {
      prompt: `Use the table to find the average rate of change of q on [−3, 3]. Give both endpoint outputs first.

| x | q(x) |
|---:|---:|
| −5 | 6 |
| −3 | −4 |
| −1 | −6 |
| 1 | 0 |
| 3 | 14 |`,
      fields: endpointFields("q(−3)", "q(3)", -4, 14, 3),
    },
  },
  "1.1-14": {
    after: 5,
    practice: {
      prompt: `Read q(−2) and q(6) from the table. Calculate the average rate of change of q from x = −2 to x = 6.

| x | q(x) |
|---:|---:|
| −3 | 0 |
| −2 | 4 |
| 1 | 10 |
| 3 | 9 |
| 6 | 0 |
| 7 | −5 |`,
      fields: endpointFields("q(−2)", "q(6)", 4, 0, -1 / 2),
    },
  },
  "1.3-8": imaginaryRoot(432, 12, 3),
  "1.3-9": imaginaryRoot(704, 8, 11),
};
