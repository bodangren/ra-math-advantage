import type { Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";

const realNumbers = [
  "all real numbers",
  "all reals",
  "R",
  "(-infinity,infinity)",
  "(-infinity,+infinity)",
  "(-inf,inf)",
];
const nonnegative = [
  "[0,infinity)",
  "[0,+infinity)",
  "[0,inf)",
  "nonnegative numbers",
  "nonnegative real numbers",
  "nonnegative values",
];
const rising = ["positive infinity", "+infinity", "infinity", "+inf", "inf"];
const falling = ["negative infinity", "-infinity", "-inf"];

function ends(
  coefficient: number,
  degree: number,
  left: string[],
  right: string[],
  range: string[],
) {
  return {
    after: 1,
    practice: {
      prompt: `For $h(x)=${coefficient}x^${degree}$, give the leading coefficient and degree. State the limit of the output at each end. Give the domain and range in interval notation. Type infinity for ∞.`,
      fields: [
        { id: "leading-coefficient", label: "Leading coefficient", answer: coefficient },
        { id: "degree", label: "Degree", answer: degree },
        { id: "left-end", label: "Limit of h(x) as x approaches −∞", answer: left },
        { id: "right-end", label: "Limit of h(x) as x approaches +∞", answer: right },
        { id: "domain", label: "Domain", answer: realNumbers },
        { id: "range", label: "Range", answer: range },
      ],
    },
  };
}

function pressure(device: string, symbol: string, a: number) {
  const practice: Lesson11Practice = {
    prompt: `For ${device}, let x be the magnitude of flow in liters per second (L/s). The model gives the pressure drop in kilopascals (kPa) as $${symbol}(x)=${a}x^2$. The model allows zero flow and has no upper limit on flow. Find the axis of symmetry. Choose two different integer offsets from 1 to 3. Use the full polynomial to complete the table and plot five points, including negative inputs. Give the domain of the polynomial, the domain for flow and the range shared by both. Use interval notation.`,
    quadraticTable: { a, b: 0, c: 0 },
    fields: [
      { id: "axis", label: "Axis of symmetry (enter the x-coordinate)", answer: 0 },
      { id: "formal-domain", label: "Domain of the polynomial", answer: realNumbers },
      {
        id: "context-domain",
        label: "Domain for flow magnitude x",
        answer: [...nonnegative, "x>=0", "0<=x", "nonnegative flow rates"],
      },
      {
        id: "range",
        label: "Range of " + symbol + " for both domains",
        answer: [
          ...nonnegative,
          "y>=0",
          "0<=y",
          symbol + ">=0",
          "0<=" + symbol,
          symbol + "(x)>=0",
          "0<=" + symbol + "(x)",
        ],
      },
    ],
    graph: {
      domain: [-4, 4],
      range: [-a, 10 * a],
      axisLabels: ["Flow x (L/s)", "Pressure " + symbol + " (kPa)"],
      coordinateEntry: true,
      instruction:
        "Plot the five ordered pairs for the full polynomial. Only inputs in the flow domain describe the physical model.",
    },
  };
  return { after: 2, practice };
}

function classify(
  expressions: string,
  variables: string,
  a: [number, number],
  b: [number, number],
  d: [number, number],
) {
  return {
    after: 3,
    practice: {
      prompt: `Treat each letter as an independent variable. For A, B and D, give the degree and leading coefficient. For C, decide whether the expression is a polynomial in one variable. Answer yes or no. Give the number of different variables as your reason.

${expressions}`,
      fields: [
        { id: "a-degree", label: "A. Degree", answer: a[0] },
        { id: "a-leading-coefficient", label: "A. Leading coefficient", answer: a[1] },
        { id: "b-degree", label: "B. Degree", answer: b[0] },
        { id: "b-leading-coefficient", label: "B. Leading coefficient", answer: b[1] },
        {
          id: "c-classification",
          label: "C. Polynomial in one variable?",
          answer: [
            "no",
            "not a polynomial in one variable",
            "not a one-variable polynomial",
            "polynomial in two variables",
            "bivariate polynomial",
          ],
        },
        {
          id: "c-reason",
          label: "C. Number of different variables",
          answer: [
            "2",
            "two",
            "2 variables",
            "two variables",
            "it has two variables",
            "contains " + variables,
            variables,
          ],
        },
        { id: "d-degree", label: "D. Degree", answer: d[0] },
        { id: "d-leading-coefficient", label: "D. Leading coefficient", answer: d[1] },
      ],
    },
  };
}

export const powerExtensions: Readonly<
  Record<string, { after: number; practice: Lesson11Practice }>
> = {
  "2.1-7": ends(5, 6, rising, rising, [...nonnegative, "y>=0", "0<=y", "h(x)>=0", "0<=h(x)"]),
  "2.1-8": ends(-4, 7, rising, falling, realNumbers),
  "2.1-9": pressure("a water pipe", "R", 5),
  "2.1-10": pressure("an air filter", "P", 7),
  "2.1-11": classify(
    `A. $4-9r^7+2r^3$

B. $(2x^3-1)(-5x^2+3x)$

C. $p^2q-6p+q^3$

D. $11z^4-3z^2+5$`,
    "p and q",
    [7, -9],
    [5, -10],
    [4, 11],
  ),
  "2.1-12": classify(
    `A. $8s^3+2-4s$

B. $(4x^2+1)(3x^5-2)$

C. $2m^3-mn+5n^2$

D. $1+6t^2-13t^8$`,
    "m and n",
    [3, 8],
    [7, 12],
    [8, -13],
  ),
};
