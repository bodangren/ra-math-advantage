import type { Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";
import { lesson51Examples } from "./lesson-5-1-revised";

const reals = ["all real numbers", "all reals", "R", "ℝ", "(-infinity,infinity)", "(-inf,inf)"];
const infinity = [
  "∞",
  "+∞",
  "infinity",
  "increases without bound",
  "approaches infinity",
  "f(x)→∞",
];
const negativeInfinity = [
  "−∞",
  "negative infinity",
  "decreases without bound",
  "approaches negative infinity",
];
const zero = ["0", "approaches 0", "f(x)→0", "approaches 0 from above"];
const parity = ["even", "odd", "neither even nor odd"];

function choice(id: string, label: string, options: string[], index: number) {
  return { id, label, options, answer: options[index] };
}

function powerGraph(rule: string, base: number) {
  const growth = base > 1;
  const after = growth ? 1 : 6;
  const source = lesson51Examples[after - 1].independent;
  const points = [-2, -1, 0, 1, 2].map((x) => ({ x, y: base ** x }));
  const maximum = Math.ceil(Math.max(points[0].y, points[4].y)) + 1;
  return {
    after,
    practice: {
      prompt: `Graph f(x) = ${rule}. Enter the rule using ^ for powers. Complete the table and plot all five points. Use exact values or round both the table and the plot to the nearest hundredth. Give the domain, range, y-intercept, horizontal asymptote${growth ? ", direction of change" : ""} and both end behaviors.`,
      acceptRoundedPlotFromTable: true,
      table: source.table,
      fields: [
        { id: "rule", label: "Function rule", answer: [rule] },
        ...source.table!.rows.map(({ fieldId, input }, i) => ({
          id: fieldId,
          label: "f(" + input + ")",
          answer: { value: points[i].y, tolerance: 0.005 },
        })),
        { id: "domain", label: "Domain", answer: reals },
        { id: "range", label: "Range", answer: ["y>0", "(0,infinity)", "positive real numbers"] },
        { id: "intercept", label: "Y-intercept as a point", answer: ["(0,1)"] },
        ...(growth
          ? [
              choice(
                "direction",
                "Direction of change",
                ["decreasing", "increasing", "constant"],
                1,
              ),
            ]
          : []),
        { id: "asymptote", label: "Horizontal asymptote as an equation", answer: ["y=0"] },
        {
          id: growth ? "left-end" : "left",
          label: "Value approached as x → −∞",
          answer: growth ? zero : infinity,
        },
        {
          id: growth ? "right-end" : "right",
          label: "Value approached as x → ∞",
          answer: growth ? infinity : zero,
        },
      ],
      graph: {
        ...source.graph!,
        range: [-1, maximum],
        expectedPoints: points,
        instruction:
          "Use coordinate entry to plot all five points. The rule you enter draws the curve.",
      },
    } satisfies Lesson11Practice,
  };
}

function shiftedGraph(base: number, k: number) {
  const offset = k > 0 ? "+" + k : String(k);
  return {
    after: 3,
    practice: {
      prompt: `The marked points lie on the graph of g(x) = f(x) + k, where f(x) = ${base}^x. Read the graph to find k. Write the rule for g. Give its domain, range, y-intercept, horizontal asymptote and both end behaviors.`,
      fields: [
        { id: "k", label: "Vertical translation k", answer: k },
        {
          id: "rule",
          label: "Rule for g using ^ for powers",
          answer: [
            base + "^x" + offset,
            "f(x)" + offset,
            "g(x)=" + base + "^x" + offset,
            "g(x)=f(x)" + offset,
          ],
        },
        { id: "domain", label: "Domain of g", answer: reals },
        { id: "range", label: "Range of g", answer: ["y>" + k, "(" + k + ",infinity)"] },
        { id: "y-intercept", label: "Y-intercept value", answer: k + 1 },
        { id: "asymptote", label: "Horizontal asymptote as an equation", answer: ["y=" + k] },
        {
          id: "left-end",
          label: "Value approached by g as x → −∞",
          answer: [
            String(k),
            "approaches " + k,
            "approaches " + k + " from above",
            "g(x) approaches " + k + " from above",
          ],
        },
        { id: "right-end", label: "Value approached by g as x → ∞", answer: infinity },
      ],
      graph: {
        domain: [-3, 4],
        range: [Math.min(-1, k - 1), Math.max(2, base ** 2 + k + 2)],
        axisLabels: ["x", "g(x)"],
        points: [-2, -1, 0, 1, 2].map((x) => ({ x, y: base ** x + k, label: x === 0 || x === 2 })),
        instruction: "The marked points show part of the graph. Describe the full function.",
      },
    } satisfies Lesson11Practice,
  };
}

const prices = [72.5, 86.52, 103.26, 123.24, 147.07, 175.52];

function classification(suffix: number, display: string, base: number) {
  const comparison = (value: string) =>
    base > 1 ? [value + ">1", "1<" + value] : ["0<" + value + "<1", "1>" + value + ">0"];
  return [
    { id: "base" + suffix, label: "Base of " + display + "^x", answer: base },
    {
      id: "compare" + suffix,
      label: "Compare the base with 1. Include 0 for decay.",
      answer: [...comparison(display.replace(/[()]/g, "")), ...comparison(String(base))],
    },
    choice(
      "type" + suffix,
      "Classification of " + display + "^x",
      ["growth", "decay"],
      base > 1 ? 0 : 1,
    ),
  ];
}

function piecewise(
  base: number,
  shift: number,
  slope: number,
  intercept: number,
  reference: number,
) {
  const source = lesson51Examples[7].independent;
  const expRule = `-(1/${base})^x+${shift}`;
  const lineRule = `-${slope}x+${intercept}`;
  const exp = (x: number) => shift - base ** -x;
  const line = (x: number) => intercept - slope * x;
  const peak = line(-1);
  return {
    after: 8,
    practice: {
      prompt: `Graph f with the two rules below. Use ^ for powers. The first branch excludes x = −1. The second branch includes it. Enter both endpoint heights in the table. Plot their common point once. Compare both functions over their full domains.

- Use ${expRule} for x < −1.
- Use ${lineRule} for x ≥ −1.

The dashed curve is g(x) = ${reference} − ${reference} · 2^x. Give the domain, range, intercepts, variation, signs, extrema, symmetry and end behavior of each function.`,
      table: source.table,
      fields: [
        { id: "exp-rule", label: "Exponential branch rule", answer: [expRule] },
        { id: "line-rule", label: "Linear branch rule", answer: { polynomial: lineRule } },
        { id: "exp-domain", label: "Exponential branch domain", answer: ["x<-1"] },
        { id: "line-domain", label: "Linear branch domain", answer: ["x>=-1"] },
        { id: "e-3", label: "Exponential branch at x = −3", answer: exp(-3) },
        { id: "e-2", label: "Exponential branch at x = −2", answer: exp(-2) },
        { id: "limit", label: "Height of the open endpoint at x = −1", answer: exp(-1) },
        { id: "l-1", label: "Height of the closed endpoint at x = −1", answer: peak },
        { id: "l0", label: "Linear branch at x = 0", answer: line(0) },
        { id: "l1", label: "Linear branch at x = 1", answer: line(1) },
        { id: "endpoint", label: "Included point at x = −1", answer: "(-1," + peak + ")" },
        { id: "domain", label: "Domain of f", answer: reals },
        { id: "range", label: "Range of f", answer: ["y<=" + peak, "(-infinity," + peak + "]"] },
        {
          id: "intercepts",
          label: "Y-intercept of f as a point",
          answer: ["(0," + intercept + ")", ...(intercept === 4.5 ? ["(0,9/2)"] : [])],
        },
        { id: "zero-left", label: "Left zero of f", answer: base === 3 ? -2 : -3 },
        { id: "zero-right", label: "Right zero of f", answer: intercept / slope },
        choice(
          "variation",
          "How f changes",
          [
            "decreases then increases",
            "increases to x = −1 then decreases",
            "always increases",
            "always decreases",
          ],
          1,
        ),
        choice(
          "sign",
          "Sign of f away from its zeros",
          [
            "positive between the zeros and negative outside",
            "negative between the zeros and positive outside",
            "always positive",
            "always negative",
          ],
          0,
        ),
        choice(
          "extrema",
          "Extrema of f",
          ["minimum at x = −1 and no maximum", "no extrema", "maximum at x = −1 and no minimum"],
          2,
        ),
        choice("symmetry", "Symmetry of f", parity, 2),
        { id: "left-end", label: "Value approached by f as x → −∞", answer: negativeInfinity },
        { id: "right-end", label: "Value approached by f as x → ∞", answer: negativeInfinity },
        { id: "g-intercept", label: "Point where g crosses both axes", answer: ["(0,0)", "0"] },
        { id: "g-domain", label: "Domain of g", answer: reals },
        {
          id: "g-range",
          label: "Range of g",
          answer: ["y<" + reference, "(-infinity," + reference + ")"],
        },
        choice("g-variation", "How g changes", ["increasing", "decreasing", "constant"], 1),
        choice(
          "g-sign",
          "Sign of g",
          [
            "negative for x < 0 and positive for x > 0",
            "positive for x < 0 and negative for x > 0",
            "always positive",
            "always negative",
          ],
          1,
        ),
        choice(
          "g-extrema",
          "Extrema of g",
          ["no extrema", "maximum at the origin", "minimum at the origin"],
          0,
        ),
        choice(
          "g-ends",
          "End behavior of g",
          [
            "left to −∞, right to " + reference,
            "left to " + reference + ", right to ∞",
            "left to " + reference + ", right to −∞",
            "left to ∞, right to −∞",
          ],
          2,
        ),
        choice("g-symmetry", "Symmetry of g", parity, 2),
      ],
      graph: {
        ...source.graph!,
        domain: [-4, 5],
        range: [Math.min(-6, exp(-3) - 2), peak + 2],
        axisLabels: ["x", "y"],
        functions: [
          {
            expression: reference + "-" + reference + "*2^x",
            label: "g",
            color: "#64748b",
            dashed: true,
          },
        ],
        expectedPoints: [-3, -2, -1, 0, 1].map((x) => ({ x, y: x < -1 ? exp(x) : line(x) })),
        instruction:
          "Enter each branch rule and domain. Plot five distinct points on f. Compare f with the dashed graph of g.",
      },
    } satisfies Lesson11Practice,
  };
}

const observations = [1, -3, 0, 4, -1, 2, -4, 3, -2].map((x) => ({ x, y: (x * x) / 2 + 2 }));

export const modelExtensions: Readonly<
  Record<string, { after: number; practice: Lesson11Practice }>
> = {
  "5.1-9": powerGraph("4^x", 4),
  "5.1-10": powerGraph("(9/5)^x", 9 / 5),
  "5.1-11": shiftedGraph(2, -5),
  "5.1-12": shiftedGraph(3, 4),
  "5.1-13": {
    after: 4,
    practice: {
      prompt:
        "In 2022 a yearly pass costs 72.50 dollars. Its price grows by 3.6% each year. Let t be the number of years after 2022. Write the price model C(t). Complete the table and plot all six points. Use the full growth factor. Round each price to the nearest cent only after calculation. Give the price and year after 25 increases.",
      table: lesson51Examples[3].independent.table,
      fields: [
        { id: "factor", label: "Annual growth factor", answer: 1.036 },
        { id: "model", label: "Price model using t and ^ for powers", answer: ["72.5(1.036)^t"] },
        ...prices.map((answer, i) => ({
          id: "c" + 5 * i,
          label: "Price at t = " + 5 * i + " in dollars",
          answer,
        })),
        {
          id: "estimate",
          label: "Price after 25 years in dollars",
          answer: ["$175.52", "175.52 dollars", "175.52 USD"],
        },
        { id: "year", label: "Calendar year after 25 increases", answer: 2047 },
      ],
      graph: {
        ...lesson51Examples[3].independent.graph!,
        axisLabels: ["Time, t (years after 2022)", "Price, C(t) (dollars)"],
        range: [0, 200],
        expectedPoints: prices.map((y, i) => ({ x: i * 5, y })),
      },
    },
  },
  "5.1-14": {
    after: 5,
    practice: {
      prompt:
        "Classify the functions 0.62^x, (13/8)^x and 0.995^x. Give each base. For growth, compare the base with 1. For decay, show the base between 0 and 1. Give the type of change.",
      fields: [
        ...classification(20, "0.62", 0.62),
        ...classification(21, "(13/8)", 13 / 8),
        ...classification(22, "0.995", 0.995),
      ],
    },
  },
  "5.1-15": {
    after: 5,
    practice: {
      prompt:
        "For 1.018^x, (7/16)^x and (9/4)^x, give each base and classify the change. Write an inequality comparing each base with 1. Include 0 in your inequality for a decay factor.",
      fields: [
        ...classification(20, "1.018", 1.018),
        ...classification(21, "(7/16)", 7 / 16),
        ...classification(22, "(9/4)", 9 / 4),
      ],
    },
  },
  "5.1-16": powerGraph("(3/4)^x", 3 / 4),
  "5.1-17": powerGraph("(2/5)^x", 2 / 5),
  "5.1-18": piecewise(3, 9, 2, 4, 2),
  "5.1-19": piecewise(2, 8, 1.5, 4.5, 3),
  "5.5-3": {
    after: 1,
    practice: {
      prompt:
        "Plot all nine observations. Choose a linear, quadratic or exponential model. Identify the feature of the graph that supports your choice.\n\n| x | y |\n|---:|---:|\n" +
        observations.map(({ x, y }) => "| " + x + " | " + y + " |").join("\n"),
      fields: [
        choice("family", "Best model family", ["linear", "exponential", "quadratic"], 2),
        choice(
          "reason",
          "Feature that supports the choice",
          [
            "constant first differences",
            "one turning point",
            "constant ratio between successive outputs for equal input steps",
          ],
          1,
        ),
      ],
      graph: {
        domain: [-5, 5],
        range: [0, 12],
        axisLabels: ["x", "y"],
        discretePoints: true,
        coordinateEntry: true,
        expectedPoints: observations,
        instruction: "Plot all nine observations as separate points. Leave them unconnected.",
      },
    },
  },
};
