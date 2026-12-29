import { choice, graphInputs, q, round, samples, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Point = [number, number];

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
const num = (x: number) => String(x).replace("-", "−");
/** A number after an operation sign. A negative number gets parentheses. */
const inside = (x: number) => (x < 0 ? `(${num(x)})` : num(x));
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const ratio = (top: number, bottom: number) => {
  const g = gcd(top, bottom) * Math.sign(bottom);
  return bottom === g ? num(top / g) : `${num(top / g)}/${bottom / g}`;
};
/** A sum such as −3x² + x − 2. A term with coefficient 0 and a coefficient of 1 are not shown. */
const sum = (...terms: [coefficient: number, name: string][]) =>
  terms
    .filter(([c]) => c !== 0)
    .map(([c, name], i) => {
      const size = Math.abs(c) === 1 && name ? name : `${Math.abs(c)}${name}`;
      return i === 0 ? (c < 0 ? "−" : "") + size : (c < 0 ? " − " : " + ") + size;
    })
    .join("");
const linear = (m: number, b: number, x = "x") => sum([m, x], [b, ""]);
const quadratic = (a: number, b: number, c: number, x = "x") => sum([a, `${x}²`], [b, x], [c, ""]);
/** (3/4)x − 5 for a slope that is a fraction. */
const fractionRule = (top: number, bottom: number, b: number) =>
  `${top < 0 ? "−" : ""}(${Math.abs(top)}/${bottom})x${b === 0 ? "" : ` ${b < 0 ? "−" : "+"} ${Math.abs(b)}`}`;
const pt = ([x, y]: Point) => `(${num(x)}, ${num(y)})`;
const list = (parts: (string | number)[]) => {
  const words = parts.map((p) => (typeof p === "number" ? num(p) : p));
  return `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
};
/** The correct number and other numbers. The correct one is not always in the same position. */
const near3 = (v: number, step: number, i: number) => {
  const first = v - step * (i % 3);
  return [first, first + step, first + 2 * step].map(num);
};
const count = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;
const table = (top: string, xs: (string | number)[], bottom: string, ys: (string | number)[]) =>
  `${top}: ${xs.map((x) => (typeof x === "number" ? num(x) : x)).join(", ")}\n${bottom}: ${ys
    .map((y) => (typeof y === "number" ? num(y) : y))
    .join(", ")}`;
/** The options stay in one order, so the position of the correct one gives no information. */
const pick = (label: string, correct: string, options: string[]): Field => [
  label,
  correct,
  options,
];
const joined = (points: Point[], extra: Partial<Chart> = {}): Chart => ({
  kind: "curve",
  points,
  description: `Straight segments join these points in this order: ${list(points.map(pt))}.`,
  ...extra,
});
const smooth = (
  f: (x: number) => number,
  start: number,
  stop: number,
  read: number[],
  note = "",
): Chart => ({
  kind: "curve",
  points: samples(start, stop, 100, f),
  description: `A smooth curve. It goes through these points: ${list(
    [...new Set(read)].map((x) => pt([round(x), round(f(x))])),
  )}.${note}`,
});
const FRACTION = "You can enter a fraction such as −3/4.";

// ---------- 28: is the relation a function? ----------

const IS_FUNCTION = [
  "Yes. Each input has exactly one output",
  "No. One input has two different outputs",
  "No. Two inputs have the same output",
];

/** Lines that go back to an earlier x-value are not functions. The last two numbers are vertical lines. */
const paths: [Point[], number, number][] = [
  [
    [
      [5, 4],
      [1, 0],
      [5, -4],
    ],
    3,
    1,
  ],
  [
    [
      [-4, -2],
      [-1, 4],
      [2, -1],
      [5, 3],
    ],
    1,
    -3,
  ],
  [
    [
      [-5, 3],
      [-2, 3],
      [1, -4],
      [4, 3],
    ],
    -3,
    3,
  ],
  [
    [
      [-4, 3],
      [2, 4],
      [-2, -1],
      [4, -3],
    ],
    0,
    3,
  ],
  [
    [
      [0, 4],
      [3, 0],
      [0, -4],
      [-3, 0],
      [0, 4],
    ],
    2,
    -1,
  ],
  [
    [
      [-4, 4],
      [0, -2],
      [4, 4],
    ],
    -2,
    1,
  ],
  [
    [
      [-5, 1],
      [-1, 5],
      [-3, -2],
      [3, -2],
    ],
    -2,
    1,
  ],
  [
    [
      [0, 5],
      [3, 1],
      [6, 5],
      [8, 1],
    ],
    5,
    7,
  ],
  [
    [
      [-3, -4],
      [0, 2],
      [3, 2],
      [5, -3],
    ],
    -1,
    4,
  ],
  [
    [
      [-2, 4],
      [-5, 1],
      [3, -3],
    ],
    -4,
    2,
  ],
  [
    [
      [-6, 1],
      [-3, -3],
      [1, -3],
      [4, 4],
    ],
    -5,
    2,
  ],
  [
    [
      [0, 2],
      [4, 4],
      [6, 1],
      [2, -2],
    ],
    3,
    1,
  ],
];
const meets = (points: Point[], x: number) =>
  new Set(
    points.slice(1).flatMap(([x2, y2], i) => {
      const [x1, y1] = points[i];
      return x < Math.min(x1, x2) || x > Math.max(x1, x2)
        ? []
        : [round(y1 + ((y2 - y1) * (x - x1)) / (x2 - x1), 6)];
    }),
  ).size;

const circles = [
  [5, 3, 4],
  [10, 6, 8],
  [13, 5, 12],
  [10, 8, 6],
  [13, 12, 5],
];
/** [equation, x, greatest y, least y] */
const equations: ((a: number, c: number, i: number) => [string, number, number, number])[] = [
  (a, c) => [`x = y² + ${c}`, a * a + c, a, -a],
  (a, c) => [`y = x² − ${c}`, -a, a * a - c, a * a - c],
  (a, c) => [`x + y² = ${a * a + c}`, c, a, -a],
  (a, c) => [`${c + 1}x + y = ${a}`, -2, a + 2 * (c + 1), a + 2 * (c + 1)],
  (_a, _c, i) => {
    const [r, x, y] = at(circles, i);
    return [`x² + y² = ${r * r}`, x, y, -y];
  },
  (a, c) => [`y = (x − ${c})²`, c - a, a * a, a * a],
  (a) => [`y² = ${a}x`, a, a, -a],
  (a, c) => [`y = ${c + 7}`, a, c + 7, c + 7],
];

const recorded: { a: string; b: string; as: number[]; bs: number[] }[] = [
  { a: "parking time in hours", b: "fee in dollars", as: [1, 2, 3, 4, 5], bs: [4, 7, 9, 12, 15] },
  {
    a: "age in years",
    b: "height in centimeters",
    as: [12, 13, 14, 15, 16],
    bs: [148, 152, 157, 163, 170],
  },
  { a: "number of pages", b: "price in dollars", as: [40, 60, 80, 100, 120], bs: [5, 6, 8, 9, 11] },
  {
    a: "distance in kilometers",
    b: "time in minutes",
    as: [2, 3, 5, 6, 8],
    bs: [9, 14, 20, 27, 33],
  },
  { a: "number of players", b: "number of points", as: [5, 6, 7, 8, 9], bs: [21, 24, 30, 33, 38] },
];
/** Positions in the two lists, and the least number of rows to remove. */
const patterns: [number[], number[], number][] = [
  [[0, 1, 2, 3, 4], [0, 1, 1, 2, 3], 1],
  [[0, 1, 1, 2, 3], [0, 1, 2, 3, 4], 1],
  [[0, 1, 2, 3, 4], [0, 2, 1, 4, 3], 0],
  [[0, 0, 1, 2, 3], [0, 1, 2, 2, 3], 2],
  [[0, 1, 2, 3, 4], [1, 0, 1, 2, 1], 2],
  [[0, 1, 1, 1, 2], [3, 0, 2, 4, 1], 2],
  [[0, 1, 2, 3, 4], [4, 3, 2, 1, 0], 0],
  [[0, 0, 1, 2, 3], [0, 1, 1, 2, 3], 1],
];
const STATEMENTS = ["Only statement 1", "Only statement 2", "Both statements", "Neither statement"];

const isFunction = rotate(
  (i) => {
    const a = at([3, -2, 1, 6, -5], i);
    const b = a + at([2, 4, 5, 3], i);
    const c = b + at([1, 3, 2], i);
    const [u, v, w] = [at([8, 5, 9, 2, 7, 4, 1], i), at([1, -3, 0], i), at([-6, 6, 12, 10, -1], i)];
    const third = [c, b, c + 4, a][i % 4];
    const answer = IS_FUNCTION[i % 2];
    return q(
      `A relation has exactly four pairs: ${pt([a, u])}, ${pt([b, v])}, ${pt([c, w])} and (k, ${num(w)}). For two values of k, the relation is not a function. Find these two values. Then use k = ${num(third)}.`,
      [
        ["Smaller value of k", a],
        ["Larger value of k", b],
        pick(`Is the relation a function when k = ${num(third)}?`, answer, IS_FUNCTION),
      ],
      "Compare k with each input. Two pairs with the same input are a problem only if their outputs are different.",
    );
  },
  (i) => {
    const wrong = at([1, 0, 2, 2, 1, 0, 1], i);
    const start = at([2, -3, 4, 0, -1], i);
    const make = (r: number) => {
      const x = [start + r, start + r + 2, start + r + 5, start + r + 6 + (i % 2)];
      const y = [r + 3, 8 - 2 * r, r + 3 + (i % 4), 11 + r].map((v) => v - at([0, 6, 3], i));
      const repeat = (i + r) % 3;
      if (r === wrong) x[3] = x[repeat];
      else if (r === 1 && i % 2 === 0) [x[3], y[3]] = [x[repeat], y[repeat]];
      else y[3] = y[repeat];
      const order = i % 2 ? [3, 1, 0, 2] : [0, 3, 2, 1];
      return { x: order.map((k) => x[k]), y: order.map((k) => y[k]), repeat, all: [x, y] };
    };
    const [p, t, m] = [0, 1, 2].map(make);
    const bad = [p, t, m][wrong];
    const outs = [bad.all[1][3], bad.all[1][bad.repeat]].sort((a, b) => a - b);
    return q(
      `Exactly one of these relations is not a function.\nSet P: ${list(p.x.map((x, k) => pt([x, p.y[k]])))}\nTable T with inputs x and outputs y:\n${table("x", t.x, "y", t.y)}\nMapping M: ${list(m.x.map((x, k) => `${num(x)} → ${num(m.y[k])}`))}`,
      [
        pick("Which relation is not a function?", ["Set P", "Table T", "Mapping M"][wrong], [
          "Set P",
          "Table T",
          "Mapping M",
        ]),
        ["Input that has two different outputs", bad.all[0][3]],
        ["Smaller output of this input", outs[0]],
        ["Larger output of this input", outs[1]],
      ],
      "In each relation, look for an input that occurs two times. Then compare its outputs. A repeated output is not a problem.",
    );
  },
  (i) => {
    const [points, x1, x2] = at(paths, i);
    const fails = points.slice(1).some(([x], k) => x < points[k][0]);
    return q(
      "The diagram shows the complete graph of a relation. Draw the two vertical lines in your mind. Then decide if y is a function of x.",
      [
        [`Number of points where the line x = ${num(x1)} meets the graph`, meets(points, x1)],
        [`Number of points where the line x = ${num(x2)} meets the graph`, meets(points, x2)],
        pick("Is y a function of x?", IS_FUNCTION[fails ? 1 : 0], IS_FUNCTION),
      ],
      "All points on a vertical line have the same input. Count the points of the graph on each line. Then think about all other vertical lines.",
      joined(points),
    );
  },
  (i) => {
    const [text, x, high, low] = at(equations, i)(
      at([2, 3, 4, 5, 6], i),
      at([1, 2, 3, 4, 5, 6, 7], i),
      i,
    );
    return q(
      `Use the equation ${text}. Put x = ${num(x)} into the equation. Find each y-value that makes it true. If there is only one y-value, enter it in the two number fields.`,
      [
        [`Greatest y-value for x = ${num(x)}`, high],
        [`Least y-value for x = ${num(x)}`, low],
        pick("Is y a function of x?", IS_FUNCTION[high === low ? 0 : 1], IS_FUNCTION),
      ],
      "Substitute x and simplify. Test positive and negative numbers for y. A number and its opposite have the same square.",
    );
  },
  (i) => {
    const { a, b, as, bs } = at(recorded, i);
    const [xs, ys, remove] = at(patterns, i);
    const one = new Set(xs).size === 5;
    const two = new Set(ys).size === 5;
    return q(
      `A table has five rows of data.\n${table(
        a[0].toUpperCase() + a.slice(1),
        xs.map((k) => as[k]),
        b[0].toUpperCase() + b.slice(1),
        ys.map((k) => bs[k]),
      )}\nStatement 1: The ${b} is a function of the ${a}.\nStatement 2: The ${a} is a function of the ${b}.`,
      [
        pick(
          "Which statements are true?",
          STATEMENTS[one ? (two ? 2 : 0) : two ? 1 : 3],
          STATEMENTS,
        ),
        ["Smallest number of rows to remove so that the two statements are true", remove],
      ],
      "For statement 1, the first list gives the inputs. For statement 2, the second list gives the inputs. Look for an input with two different outputs.",
    );
  },
);

// ---------- 29, 30: function notation ----------

const algebraicInputs = rotate(
  (i) => {
    const [m, b] = [at([4, -3, 5, -2, 7], i), at([-5, 8, -1, 6, 3, -9, 10], i)];
    const k = at([2, -1, 3, -4], i);
    return q(
      `Let f(x) = ${linear(m, b)}. Write f(${linear(1, k, "n")}) in the form An + B.`,
      [
        ["A, the coefficient of n", m],
        ["B, the constant", m * k + b],
      ],
      "Put the complete input in parentheses in the place of x. Then multiply each term in the parentheses.",
    );
  },
  (i) => {
    const [a, b, c] = [at([1, 2, -1, 3], i), at([-1, 5, -4, 2, 6], i), at([0, 7, -3], i)];
    const k = at([3, -2, 4, 5, -3], i + 1);
    return q(
      `Let g(x) = ${quadratic(a, b, c)}. Write g(${linear(k, 0, "b")}) in the form Ab² + Bb + C.`,
      [
        ["A, the coefficient of b²", a * k * k],
        ["B, the coefficient of b", b * k],
        ["C, the constant", c],
      ],
      `Replace each x with (${linear(k, 0, "b")}). The square of (${linear(k, 0, "b")}) is (${linear(k, 0, "b")})(${linear(k, 0, "b")}).`,
    );
  },
  (i) => {
    const [m, b] = [at([2, -1, 3, 6, -4], i), at([9, -7, 1, 5, -2, 4, -8], i)];
    const [r, s] = [at([5, -2, 3, 4], i), at([1, -6, 8], i)];
    const k = at([-3, 2, 1, 5, -1], i + 2);
    return q(
      `Let f(x) = ${linear(m, b)}. Write ${num(r)} · f(${linear(1, k, "d")}) ${s < 0 ? "−" : "+"} ${Math.abs(s)} in the form Ad + B.`,
      [
        ["A, the coefficient of d", r * m],
        ["B, the constant", r * (m * k + b) + s],
      ],
      "First write the output for the complete input. Then multiply the complete output by the number in front of f. Do the last addition or subtraction at the end.",
    );
  },
  (i) => {
    const [m, b] = [at([-6, 3, -2, 5], i), at([4, -11, 7, 12, -3], i)];
    const [k, j] = [at([2, -3, 4], i), at([5, 1, -2, 3, -6, 7, -4], i)];
    return q(
      `Let h(t) = ${linear(m, b, "t")}. Write h(${linear(k, -j, "k")}) in the form Ak + B.`,
      [
        ["A, the coefficient of k", m * k],
        ["B, the constant", b - m * j],
      ],
      "Replace t with the complete input in parentheses. Multiply the two terms of the input. Then combine the constants.",
    );
  },
  (i) => {
    const [m, b] = [at([3, -5, 8, -7, 2], i), at([-4, 6, 11, -10, 1, 9, -13], i)];
    const k = at([4, 2, 6, 3], i);
    return q(
      `Let f(x) = ${linear(m, b)}. First write f(a + ${k}) in the form Aa + B. Then simplify f(a + ${k}) − f(a).`,
      [
        ["A, the coefficient of a", m],
        ["B, the constant", m * k + b],
        [`Value of f(a + ${k}) − f(a)`, m * k],
      ],
      "Write each output as an expression in a. Put the second output in parentheses before you subtract it.",
    );
  },
);

const numericalInputs = rotate(
  (i) => {
    const [a, b, c] = [
      at([1, 2, -1, 3, -2], i),
      at([-3, 4, 5, -6, 1, -5, 2], i),
      at([0, 7, -4, 10], i),
    ];
    const [r, s] = [-at([4, 3, 2, 5], i + 1), at([6, 3, 2], i)];
    const f = (x: number) => a * x * x + b * x + c;
    return q(
      `Let f(x) = ${quadratic(a, b, c)}. Find f(${num(r)}) and f(${s}).`,
      [
        [`f(${num(r)})`, f(r)],
        [`f(${s})`, f(s)],
      ],
      "Put the input in parentheses in the place of each x. Calculate the power first.",
    );
  },
  (i) => {
    const [m, b, k] = [
      at([3, -4, 6, -2, 5], i),
      at([2, 9, -7, -1], i),
      at([-1, 4, -6, 3, 7, -2, 5], i),
    ];
    const [r, s] = [at([4, -2, 1, -5], i), -at([3, 1, 5, 2, 6], i)];
    const [f, g] = [m * r + b, s * s + k * s];
    const plus = i % 2 === 0;
    return q(
      `Let f(x) = ${linear(m, b)} and g(x) = ${quadratic(1, k, 0)}. Find f(${num(r)}), g(${num(s)}) and ${plus ? `f(${num(r)}) + g(${num(s)})` : `g(${num(s)}) − f(${num(r)})`}.`,
      [
        [`f(${num(r)})`, f],
        [`g(${num(s)})`, g],
        plus ? [`f(${num(r)}) + g(${num(s)})`, f + g] : [`g(${num(s)}) − f(${num(r)})`, g - f],
      ],
      "The letter shows which rule to use. The number in parentheses is the input. Find each output before you combine them.",
    );
  },
  (i) => {
    const [a, b, c] = [
      at([0, 1, 0, -1, 2], i),
      at([5, -3, -2, 4], i),
      at([-6, 8, 1, -9, 3, 7, -2], i),
    ];
    const [k, r, d] = [at([3, 2, -4, 5], i), at([-2, 4, -1], i), at([5, -7, 11, -12, 6], i)];
    const [u, v] = [at([4, 3, 6, 5], i), at([-1, -3, -2], i)];
    const f = (x: number) => a * x * x + b * x + c;
    return q(
      `Let f(x) = ${quadratic(a, b, c)}. Find the value of each expression.`,
      [
        [`${num(k)} · f(${num(r)}) ${d < 0 ? "−" : "+"} ${Math.abs(d)}`, k * f(r) + d],
        [`f(${u}) − f(${num(v)})`, f(u) - f(v)],
      ],
      "Find each output first. Then follow the order of operations. Use parentheses when you subtract a negative output.",
    );
  },
  (i) => {
    const [n, d] = at(
      [
        [3, 4],
        [-2, 3],
        [5, 2],
        [-1, 4],
        [7, 5],
      ],
      i,
    );
    const b = at([-5, 2, 6, -1], i);
    const r = d * at([-2, 3, -4], i);
    const s = at([1, -1], i);
    return q(
      `Let h(x) = ${fractionRule(n, d, b)}. Find h(${num(r)}) and h(${num(s)}). ${FRACTION}`,
      [
        [`h(${num(r)})`, (n * r) / d + b],
        [`h(${num(s)}), as a fraction or a decimal`, (n * s) / d + b],
      ],
      "Multiply the input by the fraction first. Then add or subtract the constant.",
    );
  },
  (i) => {
    const [a, c] = [at([1, 2, 3], i), at([10, 4, 25, 7, 16], i)];
    const [r, d] = [at([3, 5, 2, 4], i), at([0.5, 1.5, 0.2, 2.5, 1.2], i + 1)];
    const f = (x: number) => round(c - a * x * x, 6);
    return q(
      `Let p(t) = ${c} − ${a === 1 ? "" : a}t². Find p(${num(-r)}), p(0) and p(${d}).`,
      [
        [`p(${num(-r)})`, f(-r)],
        ["p(0)", c],
        [`p(${d}), as an exact decimal`, f(d)],
      ],
      `Square the input first. ${a === 1 ? "" : `Then multiply by ${a}. `}Subtract the result from ${c}.`,
    );
  },
);

// ---------- 31, 32: function values in context ----------

type Context = {
  about: string;
  f: string;
  x: string;
  rate: number;
  start: number;
  inputs: number[];
  /** What f(a), the input with output a, the change from 0 to a and the rate mean. */
  value: (a: number) => string;
  input: (a: number) => string;
  part: (a: number) => string;
  each: string;
  change: (a: number, b: number) => string;
  says: (a: number, v: number) => string;
  adds: (a: number, v: number) => string;
  units: [string, string, string];
};
const situations: Context[] = [
  {
    about:
      "A phone plan has a fixed cost and a cost for each phone. {f} gives the cost of the plan, in dollars each month, for x phones.",
    f: "C",
    x: "x",
    rate: 25,
    start: 200,
    inputs: [3, 5, 8, 4],
    value: (a) => `The monthly cost, in dollars, of a plan with ${a} phones`,
    input: (a) => `The number of phones in a plan that costs ${a} dollars each month`,
    part: (a) => `The monthly cost, in dollars, that ${a} phones add to the fixed cost`,
    each: "The monthly cost, in dollars, that one more phone adds",
    change: (a, b) => `The change in monthly cost, in dollars, from ${a} phones to ${b} phones`,
    says: (a, v) => `A plan with ${a} phones costs ${v} dollars each month`,
    adds: (a, v) => `Each of the ${a} phones costs ${v} dollars each month`,
    units: ["Dollars", "Phones", "Phones for each dollar"],
  },
  {
    about: "A pump fills a tank. {f} gives the liters of water in the tank after t minutes.",
    f: "V",
    x: "t",
    rate: 5,
    start: 12,
    inputs: [3, 6, 11, 7],
    value: (a) => `The liters of water in the tank after ${a} minutes`,
    input: (a) => `The number of minutes until the tank holds ${a} liters`,
    part: (a) => `The liters of water that enter the tank in the first ${a} minutes`,
    each: "The liters of water that enter the tank each minute",
    change: (a, b) => `The change in liters of water from ${a} minutes to ${b} minutes`,
    says: (a, v) => `After ${a} minutes, the tank holds ${v} liters`,
    adds: (a, v) => `During the first ${a} minutes, ${v} liters enter the tank`,
    units: ["Liters", "Minutes", "Liters for each minute"],
  },
  {
    about: "A candle burns. {f} gives the height of the candle, in centimeters, after t hours.",
    f: "h",
    x: "t",
    rate: -2,
    start: 26,
    inputs: [5, 9, 4, 12],
    value: (a) => `The height of the candle, in centimeters, after ${a} hours`,
    input: (a) => `The number of hours until the candle is ${a} centimeters high`,
    part: (a) => `The centimeters of candle that burn in the first ${a} hours`,
    each: "The centimeters of candle that burn each hour",
    change: (a, b) => `The change in height, in centimeters, from ${a} hours to ${b} hours`,
    says: (a, v) => `After ${a} hours, the candle is ${v} centimeters high`,
    adds: (a, v) => `During the first ${a} hours, ${v} centimeters of the candle burn`,
    units: ["Centimeters", "Hours", "Centimeters for each hour"],
  },
  {
    about: "A phone is in use. {f} gives the battery level, in percent, after t hours.",
    f: "B",
    x: "t",
    rate: -6,
    start: 96,
    inputs: [4, 7, 12, 10],
    value: (a) => `The battery level, in percent, after ${a} hours`,
    input: (a) => `The number of hours until the battery level is ${a} percent`,
    part: (a) => `The percent of battery that the phone uses in the first ${a} hours`,
    each: "The percent of battery that the phone uses each hour",
    change: (a, b) => `The change in battery level, in percent, from ${a} hours to ${b} hours`,
    says: (a, v) => `After ${a} hours, the battery level is ${v} percent`,
    adds: (a, v) => `During the first ${a} hours, the phone uses ${v} percent of the battery`,
    units: ["Percent", "Hours", "Hours for each percent"],
  },
  {
    about:
      "A taxi has a start fee and a price for each kilometer. {f} gives the cost, in dollars, of a trip of d kilometers.",
    f: "F",
    x: "d",
    rate: 3,
    start: 4,
    inputs: [7, 12, 9, 15],
    value: (a) => `The cost, in dollars, of a trip of ${a} kilometers`,
    input: (a) => `The length, in kilometers, of a trip that costs ${a} dollars`,
    part: (a) => `The cost, in dollars, of ${a} kilometers without the start fee`,
    each: "The cost, in dollars, that one more kilometer adds",
    change: (a, b) => `The change in cost, in dollars, from ${a} kilometers to ${b} kilometers`,
    says: (a, v) => `A trip of ${a} kilometers costs ${v} dollars`,
    adds: (a, v) => `Each of the ${a} kilometers costs ${v} dollars`,
    units: ["Dollars", "Kilometers", "Dollars for each kilometer"],
  },
  {
    about:
      "A climber goes down a mountain. {f} gives the elevation of the climber, in meters, after t minutes.",
    f: "E",
    x: "t",
    rate: -15,
    start: 900,
    inputs: [8, 20, 30, 12],
    value: (a) => `The elevation of the climber, in meters, after ${a} minutes`,
    input: (a) => `The number of minutes until the elevation is ${a} meters`,
    part: (a) => `The meters that the climber goes down in the first ${a} minutes`,
    each: "The meters that the climber goes down each minute",
    change: (a, b) => `The change in elevation, in meters, from ${a} minutes to ${b} minutes`,
    says: (a, v) => `After ${a} minutes, the elevation of the climber is ${v} meters`,
    adds: (a, v) => `During the first ${a} minutes, the climber goes down ${v} meters`,
    units: ["Meters", "Minutes", "Meters for each minute"],
  },
  {
    about:
      "A printer prints a long report. {f} gives the number of printed pages t minutes after a check.",
    f: "N",
    x: "t",
    rate: 7,
    start: 21,
    inputs: [2, 9, 5, 11],
    value: (a) => `The number of printed pages ${a} minutes after the check`,
    input: (a) => `The number of minutes from the check until ${a} pages are printed`,
    part: (a) => `The number of pages that print in the ${a} minutes after the check`,
    each: "The number of pages that print each minute",
    change: (a, b) => `The change in the number of printed pages from ${a} minutes to ${b} minutes`,
    says: (a, v) => `The printer has ${v} printed pages ${a} minutes after the check`,
    adds: (a, v) => `The printer prints ${v} pages in the ${a} minutes after the check`,
    units: ["Pages", "Minutes", "Minutes for each page"],
  },
];
/** Each situation comes back with other numbers. */
const situation = (i: number) => {
  const s = at(situations, i);
  const round7 = Math.floor(i / situations.length);
  const start = s.start + round7 * Math.abs(s.rate) * 2;
  const name = `${s.f}(${s.x}) = ${s.rate < 0 ? `${start} − ${-s.rate}${s.x}` : linear(s.rate, start, s.x)}`;
  return {
    ...s,
    start,
    name,
    intro: s.about.replace("{f}", name),
    told: s.about.replace("{f}", `${s.f}(${s.x})`),
    of: (x: number) => s.rate * x + start,
  };
};
const meanings = (s: Context, a: number) => [s.value(a), s.input(a), s.part(a), s.each];

/** The quantity that f(a) gives, or the quantity n when f(n) = out. */
const meaning = (s: Context, back: boolean, a: number, out: number) =>
  back
    ? choice(`Meaning of n, if ${s.f}(n) = ${out}`, s.input(out), s.value(out), s.part(out), s.each)
    : choice(`Meaning of ${s.f}(${a})`, ...(meanings(s, a) as [string, string, string, string]));

const throws = [
  { about: "A ball goes up from the ground.", who: "ball", a: -5, b: 20, c: 0, ins: [3, 1] },
  { about: "A stone goes up from a bridge.", who: "stone", a: -5, b: 10, c: 40, ins: [1, 3] },
  { about: "A toy rocket goes up from a roof.", who: "rocket", a: -5, b: 30, c: 15, ins: [2, 5] },
  { about: "A ball goes up from a platform.", who: "ball", a: -5, b: 15, c: 20, ins: [2, 3] },
];

const notationInContext = rotate(
  (i) => {
    const s = situation(i);
    const a = at(s.inputs, i);
    const k = at([2, 3, 1, 4], i);
    const out = s.of(at(s.inputs, i + 1));
    return q(
      `${s.intro} Find ${s.f}(${a}). Then write ${s.f}(k + ${k}) in the form Ak + B.`,
      [
        [`${s.f}(${a})`, s.of(a)],
        meaning(s, i % 2 === 1, a, out),
        ["A, the coefficient of k", s.rate],
        ["B, the constant", s.rate * k + s.start],
      ],
      `Replace ${s.x} with the complete input. For the meaning, first find what the input and the output measure.`,
    );
  },
  (i) => {
    const s = situation(i + 3);
    const [a, b] = [at(s.inputs, i), at(s.inputs, i) + at([2, 5, 3], i)];
    const k = at([2, 3, 4], i);
    return q(
      `${s.intro} Find ${s.f}(${b}) − ${s.f}(${a}) and its meaning. Then write ${s.f}(${k}n) in the form An + B.`,
      [
        [`${s.f}(${b}) − ${s.f}(${a})`, s.rate * (b - a)],
        choice(
          `Meaning of ${s.f}(${b}) − ${s.f}(${a})`,
          s.change(a, b),
          s.value(b - a),
          s.input(b - a),
          s.value(b),
        ),
        ["A, the coefficient of n", s.rate * k],
        ["B, the constant", s.start],
      ],
      "Find the two outputs first. A difference of two outputs compares the quantity at two inputs.",
    );
  },
  (i) => {
    const t = at(throws, i);
    const a = t.ins[i % 2];
    const [b, k] = [t.b + 5 * Math.floor(i / 4), at([2, 3, 4], i)];
    const back = i % 3 === 1;
    const options = [
      `The height of the ${t.who}, in meters, after ${a} s`,
      `The time, in seconds, when the ${t.who} is at a height of ${a} m`,
      `The distance, in meters, that the ${t.who} goes up each second`,
      `The change in height, in meters, during second ${a} only`,
    ];
    return q(
      `${t.about} h(t) = ${quadratic(t.a, b, t.c, "t")} gives its height above the ground, in meters, after t seconds. Find h(${a}). Then write h(${k}n) in the form An² + Bn + C.`,
      [
        [`h(${a})`, t.a * a * a + b * a + t.c],
        pick(
          back ? `Meaning of n, if h(n) = ${a}` : `Meaning of h(${a})`,
          options[back ? 1 : 0],
          options,
        ),
        ["A, the coefficient of n²", t.a * k * k],
        ["B, the coefficient of n", b * k],
        ["C, the constant", t.c],
      ],
      `Replace each t with the input. The square of ${k}n is (${k}n)(${k}n).`,
    );
  },
  (i) => {
    const s = situation(i + 5);
    const [a, k] = [at(s.inputs, i + 1), at([1, 2, 3], i)];
    return q(
      `${s.intro} The input r + ${k} is ${k} more than the input r. Find ${s.f}(${a}). Then write ${s.f}(r + ${k}) and find how much it differs from ${s.f}(r).`,
      [
        [`${s.f}(${a})`, s.of(a)],
        choice(`Unit of ${s.f}(${a})`, s.units[0], s.units[1], s.units[2]),
        [`Constant B in ${s.f}(r + ${k}) = Ar + B`, s.rate * k + s.start],
        [`${s.f}(r + ${k}) − ${s.f}(r)`, s.rate * k],
      ],
      "Write the two outputs with r. Then subtract. The terms with r have a sum of 0.",
    );
  },
);

/** [name, rule, calculation, unit, what the rule measures, shape] */
const shapes: [string, string, (e: number) => number, string, string, string][] = [
  ["A", "A(s) = s²", (e) => e * e, "Square centimeters", "area", "square"],
  ["P", "P(s) = 4s", (e) => 4 * e, "Centimeters", "perimeter", "square"],
  ["V", "V(s) = s³", (e) => e * e * e, "Cubic centimeters", "volume", "cube"],
  ["T", "T(s) = 6s²", (e) => 6 * e * e, "Square centimeters", "total surface area", "cube"],
];
const UNITS = ["Centimeters", "Square centimeters", "Cubic centimeters"];

const valuesInContext = rotate(
  (i) => {
    const s = situation(i + 1);
    const a = at(s.inputs, i + 2);
    return q(
      `${s.intro} Find ${s.f}(${a}). Then explain the notation.`,
      [
        [`${s.f}(${a})`, s.of(a)],
        choice(`Unit of ${s.f}(${a})`, s.units[0], s.units[1], s.units[2]),
        meaning(s, i % 2 === 0, a, s.of(at(s.inputs, i + 3))),
      ],
      "Put the input into the rule. Then read in the text what the input measures and what the output measures.",
    );
  },
  (i) => {
    const s = situation(i + 4);
    const a = at(s.inputs, i);
    const b = a + at([3, 4, 2], i);
    const [u, v] = [s.of(a), s.of(b)];
    return q(
      `${s.told} You know that ${s.f}(${a}) = ${u} and ${s.f}(${b}) = ${v}.`,
      [
        choice(
          `What does ${s.f}(${a}) = ${u} tell you?`,
          s.says(a, u),
          s.says(u, a),
          s.adds(a, u),
          s.says(b, u),
        ),
        [`Change in the output from input ${a} to input ${b}, with its sign`, v - u],
        choice("Unit of this change", s.units[0], s.units[1], s.units[2]),
      ],
      "The number in parentheses is the input. The number after the equal sign is the output. For the change, subtract the first output from the second output.",
    );
  },
  (i) => {
    const s = situation(i + 2);
    const a = at(s.inputs, i + 1);
    const lower = at(["value", "input", "part"], i);
    const b = a + 1 + (i % 4);
    // The quantity has this value one step before the second fact.
    const out = s.of(a - 1);
    return q(
      `${s.told} You know two facts. ${s.says(0, s.start)}. ${s.says(a, s.of(a))}. Write the second fact as ${s.f}(p) = r.`,
      [
        ["p", a],
        ["r", s.of(a)],
        [`${s.f}(0)`, s.start],
        choice(
          lower === "value"
            ? `Which quantity is ${s.f}(${b})?`
            : lower === "input"
              ? `Which quantity is n, if ${s.f}(n) = ${out}?`
              : `Which quantity is ${s.f}(${b}) − ${s.f}(${a})?`,
          lower === "part" ? s.change(a, b) : lower === "input" ? s.input(out) : s.value(b),
          ...(lower === "part"
            ? [s.value(b - a), s.input(b)]
            : [s.change(a, b), lower === "value" ? s.input(b) : s.value(out)]),
        ),
      ],
      "The input goes in parentheses. The output goes after the equal sign.",
    );
  },
  (i) => {
    const [f, rule, of, unit, what, shape] = at(shapes, i);
    const e = at([3.5, 6, 2.5], i) + Math.floor(i / 4);
    const side = shape === "cube" ? "edge" : "side";
    const others = shape === "cube" ? ["volume", "total surface area"] : ["area", "perimeter"];
    const other = others.find((o) => o !== what) ?? "";
    const long = (k: string) => `The ${k} of a ${shape} with an ${side} of ${num(e)} cm`;
    const text = (k: string) => long(k).replace("an side", "a side");
    return q(
      `A ${shape} has ${side === "edge" ? "an edge" : "a side"} of s centimeters. The function ${rule} gives its ${what}. Find ${f}(${num(e)}) and explain it.`,
      [
        [`${f}(${num(e)}), as an exact decimal`, round(of(e), 6)],
        pick(`Unit of ${f}(${num(e)})`, unit, UNITS),
        choice(
          `Meaning of ${f}(${num(e)})`,
          text(what),
          text(other),
          `The length of the ${side} of a ${shape} with ${what === "area" ? "an" : "a"} ${what} of ${num(e)} ${{ Centimeters: "", "Square centimeters": "square ", "Cubic centimeters": "cubic " }[unit]}cm`,
        ),
      ],
      "Put the length into the rule. Then decide what the rule measures.",
    );
  },
  (i) => {
    const s = situation(i + 6);
    const [a, b] = [at(s.inputs, i + 3), at(s.inputs, i + 3) + at([4, 2, 5], i)];
    return q(
      `${s.intro} Compare the outputs at the inputs ${a} and ${b}.`,
      [
        [`${s.f}(${a})`, s.of(a)],
        [`${s.f}(${b})`, s.of(b)],
        [`${s.f}(${b}) − ${s.f}(${a})`, s.of(b) - s.of(a)],
        choice(
          `Meaning of ${s.f}(${b}) − ${s.f}(${a})`,
          s.change(a, b),
          s.value(b - a),
          s.input(b - a),
          s.each,
        ),
      ],
      "Find each output first. Then decide what each output measures and what their difference compares.",
    );
  },
);

// ---------- 34: discrete, continuous or neither ----------

const TYPES = ["Discrete", "Continuous", "Neither discrete nor continuous"];
const kinds = {
  0: [
    "the cost of n concert tickets at 12 dollars each",
    "the number of chairs in n full rows of 14 chairs",
    "the number of eggs in n full boxes of 10 eggs",
    "the number of players in n teams of 5 players",
    "the cost of n movie downloads at 3 dollars each",
    "the number of wheels on n bicycles",
    "the number of cards in n full packs of 52 cards",
  ],
  1: [
    "the distance that a person walks in t hours at a constant speed",
    "the volume of water in a tank t minutes after a pump starts",
    "the temperature of a cup of tea t minutes after a person makes it",
    "the cost of w kilograms of rice at 3 dollars per kilogram, for any mass w",
    "the height of a candle after it burns for t hours",
    "the area of a square with a side of s centimeters",
    "the depth of a diver t seconds after the dive starts",
  ],
  2: [
    "the parking fee for t hours, if each started hour costs 4 dollars",
    "the cost to mail a package of w grams, if each started 100 grams costs 2 dollars",
    "the bus fare at an age of t years, if it is 1 dollar below age 12 and 3 dollars from age 12",
    "the money in a box at each moment t of a month, if 50 dollars go in at the end of each week",
    "the bike rental cost for t hours, if each started hour costs 6 dollars",
    "the speed limit at x kilometers on a road, if it changes from 50 to 80 at one sign",
    "the number of full minutes on a clock after t seconds",
  ],
} as Record<number, string[]>;

const continuity = rotate(
  (i) => {
    const type = at([2, 0, 1, 1, 2, 0, 2], i);
    const s = at([1, 2, 1, 3], i);
    const b = at([1, 3, 0, 2, 4], i);
    const c = at([2, 3], i);
    // The parts meet at x = c. In a graph of type 2, the right part starts 3 units higher and falls.
    const f = (x: number) =>
      x > c && type > 0 ? b + s * c + (type === 1 ? x - c : 3 - (x - c)) : b + s * x;
    const spot =
      type === 0 ? at([1.5, 2, 2.5], i) : type === 2 ? c + at([0, 1, 3, 4], i) : c + 1 + (i % 3);
    const known = type > 0 || Number.isInteger(spot);
    const height = type > 0 ? f(spot) : b + s * spot;
    const none = "The function has no value there";
    const ends: Point[] = [
      [0, b],
      [c, f(c)],
      [c, f(c) + 3],
      [c + 5, f(c + 5)],
    ];
    const dots: Point[] = [0, 1, 2, 3, 4].map((x) => [x, b + s * x]);
    return q(
      `The diagram shows the complete graph of f. Each end of a line belongs to the graph. If two ends have the same x-value, only the end of the left part belongs to the graph.`,
      [
        pick("Type of function", TYPES[type], TYPES),
        pick(`Value of f at x = ${num(spot)}`, known ? num(height) : none, [
          ...(type === 2 && spot === c
            ? [height, height + 1, height + 3].map(num)
            : near3(height, 2, i)),
          none,
        ]),
      ],
      "Look for separate points, one line without a break, or parts with a break. For the value, find a point of the graph directly above or below the x-value.",
      type === 0
        ? {
            kind: "scatter",
            points: dots,
            description: `Separate points at ${list(dots.map(pt))}.`,
          }
        : type === 1
          ? joined([
              [0, b],
              [c, f(c)],
              [c + 5, f(c + 5)],
            ])
          : {
              kind: "curve",
              points: ends,
              split: 2,
              description: `The left part joins ${pt(ends[0])} and ${pt(ends[1])}. The right part joins ${pt(ends[2])} and ${pt(ends[3])}. Nothing joins the two parts.`,
            },
    );
  },
  (i) => {
    const [m, b, c] = [at([2, -1, 3, -2, 1], i), at([1, 9, -4, 12], i), at([3, 2, 4], i)];
    const end = m * c + b;
    const same = i % 4 < 2;
    const h = same ? end : end + at([3, -2, 5, -4, 1], i);
    const d = c + at([3, 2], i);
    const whole = same ? 1 : 2;
    const [limits, type] = [
      [`the whole numbers 0, 1, 2 and so on up to ${d}`, 0],
      [`all numbers from 0 to ${c}`, 1],
      [`all numbers from ${c - 1} to ${d}`, whole],
    ][at([0, 2, 1, 2, 0], i)] as [string, number];
    return q(
      `The graph of f has two parts. The first part is the segment y = ${linear(m, b)} for 0 ≤ x ≤ ${c}. The second part is horizontal at y = ${num(h)} for ${c} < x ≤ ${d}. Then g has the same rule as f, but its only inputs are ${limits}.`,
      [
        [`Height of the first part at x = ${c}`, end],
        pick("Type of function f", TYPES[whole], TYPES),
        pick("Type of function g", TYPES[type], TYPES),
      ],
      "Compare the heights where the two parts meet. For g, first look at the inputs that are possible.",
    );
  },
  (i) => {
    const order = at(
      [
        [0, 1, 2],
        [2, 0, 1],
        [1, 1, 0],
        [0, 2, 2],
        [1, 2, 0],
        [2, 1, 1],
        [0, 0, 2],
      ],
      i,
    );
    const texts = order.map((k, j) => at(kinds[k], i + 2 * j + Math.floor(i / 7)));
    return q(
      `Each function gives one quantity for each possible input.\nFunction A: ${texts[0]}.\nFunction B: ${texts[1]}.\nFunction C: ${texts[2]}.`,
      order.map((k, j) => pick(`Type of function ${"ABC"[j]}`, TYPES[k], TYPES)),
      "First ask if the input can be any number in an interval or only separate numbers. Then ask if a small change of the input can make the output jump.",
    );
  },
  (i) => {
    const type = at([1, 2, 0, 2, 0, 1, 0], i);
    const [m, b] = [at([4, 2, 6, -2], i), at([1, -3, 5], i)];
    const x = type === 0 && i % 4 < 2 ? 3 : at([2.5, 1.5, 3, 3.5], i + 1);
    const c = Math.max(1, Math.floor(x) - (i % 2 ? 0 : 1));
    const rule = linear(m, b);
    const text = [
      `f(x) = ${rule}. The domain is {0, 1, 2, 3, 4, 5}.`,
      `f(x) = ${rule}. The domain is all numbers from 0 to 5.`,
      `f(x) = ${rule} for 0 ≤ x ≤ ${c} and f(x) = ${linear(m, b + 3)} for ${c} < x ≤ ${c + 5}. There are no other inputs.`,
    ][type];
    const value = m * x + b + (type === 2 && x > c ? 3 : 0);
    const none = type === 0 && !Number.isInteger(x);
    return q(
      `A function has this rule. ${text}`,
      [
        pick("Type of function", TYPES[type], TYPES),
        pick(`Value of f(${x})`, none ? "There is no value" : num(value), [
          ...near3(value, 3, type === 2 ? 1 : i),
          "There is no value",
        ]),
        [`Output for the greatest input`, type === 2 ? m * (c + 5) + b + 3 : m * 5 + b],
      ],
      "First list or mark all possible inputs. Then decide if the graph is separate points, one line without a break, or parts with a break.",
    );
  },
  (i) => {
    const type = at([2, 1, 0, 0, 2, 1, 1], i);
    const [m, k] = [at([4, 3, 6, 5, 8], i), at([7, 9, 6], i)];
    const x = at([2, 1, 3], i) + (i % 2 ? 0.5 : 0.25);
    const text = [
      `One notebook costs ${m} dollars. The function gives the cost of n notebooks.`,
      `A pump adds ${m} liters each minute without a stop. The function gives the liters that it adds in t minutes.`,
      `A garage charges ${m} dollars for each started hour. The function gives the fee for a time of t hours.`,
    ][type];
    const between = "There is no value, because this input is not possible";
    const value = [between, num(m * x), num(m * Math.ceil(x))][type];
    return q(
      `${text}\n${table("Input", [1, 2, 3, 4], "Output", [m, 2 * m, 3 * m, 4 * m])}`,
      [
        pick("Type of function", TYPES[type], TYPES),
        pick(`Output for the input ${x}`, value, [num(m * x), num(m * Math.ceil(x)), between]),
        [`Output for the input ${k}`, m * k],
      ],
      "The table shows only four inputs. Use the situation to decide what is possible between them.",
    );
  },
);

// ---------- 35: linear or nonlinear ----------

const REASONS = {
  denominator: "A variable is in a denominator",
  product: "Two variables are multiplied",
  power: "A variable has a power that is not 1",
  exponent: "A variable is in an exponent",
};
const nonlinearRules: [keyof typeof REASONS, (a: number, b: number) => string][] = [
  ["denominator", (a, b) => `y = ${a}/x + ${b}`],
  ["product", (a, b) => `${b}xy = ${a * b}`],
  ["power", (a, b) => `y = x² − ${a * b}`],
  ["exponent", (a, b) => `y = ${a}ˣ + ${b}`],
  ["product", (a, b) => `xy − ${a} = ${b}`],
  ["denominator", (a, b) => `${b}/x − y = ${a}`],
  ["power", (a, b) => `${b}x + y² = ${a}`],
];
const linearRules: ((a: number, b: number) => string)[] = [
  (a, b) => `${a}x − ${b}y = ${a * b}`,
  (a, b) => `y = (x + ${a})/${b}`,
  (a, b) => `${b}y + x/${a} = −${a + b}`,
  (a, b) => `y = ${a}(x − ${b})`,
  (a, b) => `y/${b} = x + ${a}`,
];

const GRAPHS = ["Only the solid graph", "Only the dashed graph", "Both graphs", "Neither graph"];

const linearity = rotate(
  (i) => {
    const [a, b] = [at([3, 5, 7, 4, 6], i), at([2, 4, 3], i)];
    const oneLinear = i % 2 === 0;
    const rules = [0, 1, 2].map((k) => at(nonlinearRules, i + k * (i % 3 === 1 ? 3 : 1)));
    const others = [0, 1, 2].map((k) => at(linearRules, i + k));
    const [kind, asked] = rules[0];
    const main = oneLinear ? others[0](a, b) : asked(a, b);
    const rest = oneLinear ? rules.map(([, r]) => r(a, b)) : others.map((r) => r(a, b));
    const four = [...rest.slice(0, i % 4), main, ...rest.slice(i % 4)];
    return q(
      `Look at these equations: ${four.slice(0, 3).join("; ")}; ${four[3]}. Exactly one of them ${oneLinear ? "gives a linear function" : "does not give a linear function"} of x.`,
      [
        pick(oneLinear ? "Linear equation" : "Nonlinear equation", main, four),
        choice(
          `Why is ${asked(a, b)} nonlinear?`,
          REASONS[kind],
          ...Object.values(REASONS).filter((r) => r !== REASONS[kind]),
        ),
      ],
      "In a linear equation, x and y have the power 1. They are not multiplied together. They are not in a denominator or in an exponent.",
    );
  },
  (i) => {
    const gaps = at(
      [
        [2, 2, 3],
        [3, 1, 4],
        [1, 4, 2],
        [5, 2, 1],
        [2, 5, 3],
      ],
      i,
    );
    const x0 = at([0, -2, 1, -5], i);
    const xs = [x0, x0 + gaps[0], x0 + gaps[0] + gaps[1], x0 + gaps[0] + gaps[1] + gaps[2]];
    const [m, b] = [at([3, -2, 5, -4, 6, -7, 2], i), at([5, 11, -8], i)];
    const missing = at([2, 1, 3, 0], i);
    const y = (x: number) => m * x + b;
    return q(
      `A table shows some points of a function.\n${table(
        "x",
        xs,
        "y",
        xs.map((x, k) => (k === missing ? "k" : y(x))),
      )}\nOne value of k makes the function linear.`,
      [
        ["Change in y for each increase of 1 in x", m],
        ["k", y(xs[missing])],
      ],
      "Use two points that you know. Divide the change in y by the change in x. The steps in x are not all equal.",
    );
  },
  (i) => {
    const [m, g, h] = [at([3, -2, 4, -5, 2], i), at([1, 2, 3, 2], i), at([4, 5, 2], i)];
    const [x0, y0] = [at([0, -3, 2], i), at([6, -1, 10, 4, 15, -7, 20], i)];
    const trap = at([0, 1, 2, 0, 1], i);
    // Trap 1: equal changes of y over unequal steps of x. Trap 2: another rate at the end.
    const second = trap === 0 ? m * h : trap === 1 ? m * g : m * h + h * at([1, -1], i);
    const step = trap === 1 && g === h ? h + 1 : h;
    const xs = [x0, x0 + g, x0 + g + step];
    const ys = [y0, y0 + m * g, y0 + m * g + (trap === 0 ? m * step : second)];
    return q(
      `A table shows all the points of a function.\n${table("x", xs, "y", ys)}\nCompare the change in y for each increase of 1 in x. ${FRACTION}`,
      [
        ["From the first point to the second point: change in y for each 1 in x", m],
        [
          "From the second point to the third point: change in y for each 1 in x",
          (ys[2] - ys[1]) / step,
        ],
        pick("The points agree with", trap === 0 ? "A linear function" : "A nonlinear function", [
          "A linear function",
          "A nonlinear function",
        ]),
      ],
      "Divide each change in y by the change in x of the same step. Compare the two results.",
    );
  },
  (i) => {
    const kind = at([0, 3, 1, 2, 1, 0, 3], i);
    const [s, b] = [at([1, -1, 2, -2, 1], i), at([-1, 1, 0], i)];
    const [solidLine, dashedLine] = [kind === 0 || kind === 2, kind === 1 || kind === 2];
    const bend = at([1, 0, 2], i);
    // The window keeps each height on a line of the diagram.
    const [x0, x2] = Math.abs(s) === 2 ? [-1, 3] : [-3, 4];
    const turn = Math.abs(s) === 1 && i % 2 ? 2 : 1;
    const solid: Point[] = [x0, bend, x2].map((x) => [
      x,
      solidLine || x <= bend ? s * x + b : s * bend + b - s * turn * (x - bend),
    ]);
    const t = -s / 2;
    const dashed = dashedLine
      ? ([
          [x0, t * x0 + b + 1],
          [x2, t * x2 + b + 1],
        ] as Point[])
      : samples(x0, x2, 60, (x) => (Math.sign(-s) * x * x) / 4 + b + 1);
    return q(
      "The diagram shows a solid graph and a dashed graph. Read the solid graph at the three x-values. Then decide which graphs show a linear function.",
      [
        [
          `Change in height of the solid graph from x = ${num(x0)} to x = ${bend}`,
          solid[1][1] - solid[0][1],
        ],
        [
          `Change in height of the solid graph from x = ${bend} to x = ${x2}`,
          solid[2][1] - solid[1][1],
        ],
        pick("Which graphs show a linear function?", GRAPHS[kind], GRAPHS),
      ],
      "The graph of a linear function is one straight line. A line that bends or curves is not linear.",
      joined(solid, {
        comparison: dashed,
        description: `The solid graph joins ${list(solid.map(pt))} with straight segments. The dashed graph goes through ${list([-1, 0, 2].map((x) => pt([x, dashedLine ? t * x + b + 1 : (Math.sign(-s) * x * x) / 4 + b + 1])))}.`,
      }),
    );
  },
  (i) => {
    const [a, b, c] = [at([1, 2, 3], i), at([4, -3, 5, -6, 2], i), at([7, -2, 9, -11], i)];
    const straight = i % 2 === 0;
    const d = straight ? -a : -a + at([1, -1, 2], i);
    const e = at([3, -5, 1, 6, -4], i);
    const A = a + d;
    // The first term is only there to give the sign of the next term.
    const rest = sum([1, ""], [d, "x²"], [e, "x"], [c, ""]).replace(/^1/, "");
    return q(
      `Simplify y = ${a === 1 ? "" : a}x(x ${b < 0 ? "−" : "+"} ${Math.abs(b)})${rest}. Write it in the form y = Ax² + Bx + C.`,
      [
        ["A", A],
        ["B", a * b + e],
        ["C", c],
        pick("Type of function", A === 0 ? "Linear" : "Nonlinear", ["Linear", "Nonlinear"]),
      ],
      "Multiply the two terms in the parentheses. Combine like terms. Then look at the term with x².",
    );
  },
);

// ---------- 36: intercepts and sign ----------

const PLACES = [
  "Only between the two x-intercepts",
  "Only on the two outer sides of the x-intercepts",
  "Only to the left of the larger x-intercept",
  "At all x-values except the x-intercepts",
];
/** The two x-intercepts and the sign of the opening. */
const crossings: [number, number, number][] = [
  [-1, 3, 1],
  [-2, 2, -1],
  [1, 3, 1],
  [-3, 1, -1],
  [-1, 2, 1],
  [1, 4, -1],
  [-2, 1, -1],
  [2, 3, 1],
  [-4, 1, 1],
  [-1, 4, -1],
  [-3, 2, 1],
  [-3, -1, -1],
];
const estimates: [number, number, number][] = [
  [-1.8, 3.2, -4.2],
  [-3.1, 1.2, 3.8],
  [-2.2, 4.1, 4.8],
  [-0.8, 3.9, -2.9],
  [-4.2, 1.8, -5.1],
  [-1.1, 2.2, 3.1],
  [-2.9, 2.8, 5.2],
  [-3.8, 0.9, -3.2],
  [-1.2, 4.8, 2.8],
  [-2.1, 1.1, -1.8],
  [-4.8, 1.2, 4.1],
  [-0.9, 2.8, -2.2],
];
/** What the graph shows, the start value, the end time and a rate, with units. */
const runsOut: [string, string, string, string][] = [
  [
    "the fuel in a generator, in liters, against time in hours",
    "The fuel at the start, in liters",
    "The time when no fuel is left, in hours",
    "The fuel that the generator uses each hour, in liters",
  ],
  [
    "the money in an account, in dollars, against time in weeks",
    "The money in the account at the start, in dollars",
    "The time when the account has no money, in weeks",
    "The money that goes out each week, in dollars",
  ],
  [
    "the distance from a bus to its last stop, in kilometers, against time in minutes",
    "The distance to the last stop at the start, in kilometers",
    "The time when the bus is at the last stop, in minutes",
    "The distance that the bus goes each minute, in kilometers",
  ],
  [
    "the water in a pool, in cubic meters, against time in hours",
    "The water in the pool at the start, in cubic meters",
    "The time when the pool is empty, in hours",
    "The water that goes out each hour, in cubic meters",
  ],
  [
    "the pages of a book that are still to read, against time in days",
    "The number of pages to read at the start",
    "The number of days until the book is finished",
    "The number of pages for each day",
  ],
];
const belowZero: [string, string, string, string][] = [
  [
    "the balance of a class fund, in dollars, after x hours",
    "The balance at the start, in dollars",
    "The time when the balance is zero, in hours",
    "When is the balance less than zero?",
  ],
  [
    "the temperature in a cold room, in °C, after x hours",
    "The temperature at the start, in °C",
    "The time when the temperature is 0 °C, in hours",
    "When is the temperature below 0 °C?",
  ],
  [
    "the elevation of a drone above or below the sea, in meters, after x minutes",
    "The elevation at the start, in meters",
    "The time when the drone is at sea level, in minutes",
    "When is the drone below sea level?",
  ],
];
const WHEN = [
  "Only before the x-intercept",
  "Only after the x-intercept",
  "At all times",
  "At no time",
];
/** Start height, first crossing, turn, second crossing, last time and last height. */
const dives: [number, number, number, number, number, number][] = [
  [4, 2, -4, 8, 10, 2],
  [6, 2, -6, 6, 8, 6],
  [2, 1, -4, 7, 9, 2],
  [3, 3, -2, 7, 10, 3],
  [5, 1, -5, 7, 9, 2],
  [4, 4, -3, 8, 10, 6],
  [6, 3, -4, 7, 10, 6],
];
const turnTime = ([p, c1, low]: number[]) => c1 - (low * c1) / p;

const interceptsOfGraph = rotate(
  (i) => {
    const [r1, r2, s] = at(crossings, i);
    const f = (x: number) => s * (x - r1) * (x - r2);
    const negative = (i + Math.floor(i / crossings.length)) % 2 === 0;
    const between = s > 0 === negative;
    const middle = (r1 + r2) / 2;
    return q(
      "The diagram shows part of the graph of f. The curve continues in the same way at both ends. Read the intercepts.",
      [
        ["y-value of the y-intercept", f(0)],
        ["x-value of the smaller x-intercept", r1],
        ["x-value of the larger x-intercept", r2],
        pick(`Where is f ${negative ? "negative" : "positive"}?`, PLACES[between ? 0 : 1], PLACES),
      ],
      `The x-intercepts are on the horizontal axis. The y-intercept is on the vertical axis. The function is ${negative ? "negative where the graph is below" : "positive where the graph is above"} the horizontal axis.`,
      smooth(
        f,
        Math.min(r1 - 1, -1),
        Math.max(r2 + 1, 1),
        [r1 - 0.5, r1 + 0.5, middle, r2 - 0.5, r2 + 0.5],
        ` The curve has a vertical line of symmetry at x = ${num(middle)}. It crosses the horizontal axis at two whole numbers.`,
      ),
    );
  },
  (i) => {
    const [r1, r2, y0] = at(estimates, i);
    const f = (x: number) => (y0 * (x - r1) * (x - r2)) / (r1 * r2);
    const positive = (i + Math.floor(i / estimates.length)) % 2 === 0;
    const between = y0 > 0 === positive;
    return q(
      "The diagram shows part of the graph of f. The curve continues in the same way at both ends. Estimate each intercept to the nearest whole number.",
      [
        ["y-value of the y-intercept, to the nearest whole number", Math.round(y0)],
        ["x-value of the smaller x-intercept, to the nearest whole number", Math.round(r1)],
        ["x-value of the larger x-intercept, to the nearest whole number", Math.round(r2)],
        pick(`Where is f ${positive ? "positive" : "negative"}?`, PLACES[between ? 0 : 1], PLACES),
      ],
      "Find where the curve crosses each axis. Then choose the nearest number on the scale of that axis.",
      smooth(
        f,
        r1 - 0.6,
        r2 + 0.6,
        [r1 - 0.5, r1 + 0.5, r2 - 0.5, r2 + 0.5],
        ` Its height is between ${num(Math.floor(y0))} and ${num(Math.ceil(y0))} on the vertical axis.`,
      ),
    );
  },
  (i) => {
    const d = at(dives, i);
    const s = i % 2 === 0 ? 1 : -1;
    const [p, c1, low, c2, end, last] = d;
    const points: Point[] = [
      [0, s * p],
      [turnTime(d), s * low],
      [end, s * last],
    ];
    const below = s > 0 ? c2 - c1 : c1 + (end - c2);
    return q(
      `The graph shows the elevation of a ${i % 3 === 0 ? "sea bird" : i % 3 === 1 ? "research robot" : "dolphin"} in meters against time in seconds. Sea level is 0 meters. The graph ends at ${end} seconds.`,
      [
        ["Elevation at 0 seconds (meters)", s * p],
        ["First time at sea level (seconds)", c1],
        ["Second time at sea level (seconds)", c2],
        ["Total time below sea level (seconds)", below],
      ],
      "Read the point on the vertical axis first. Then find the two points on the horizontal axis. The function is negative where the graph is below this axis.",
      joined(points),
    );
  },
);

const explainIntercepts = rotate(
  (i) => {
    const [about, start, stop, each] = at(runsOut, i);
    const [b, a] = [at([18, 60, 8, 50, 14, 40, 30], i), at([9, 6, 12, 5, 8], i)];
    const options = at(
      [
        [start, stop, each],
        [stop, each, start],
        [each, start, stop],
      ],
      i,
    );
    return q(
      `The graph is one straight segment. It shows ${about}. Read the two intercepts. Then explain them.`,
      [
        ["y-value of the y-intercept", b],
        ["x-value of the x-intercept", a],
        pick("Meaning of the y-intercept", start, options),
        pick("Meaning of the x-intercept", stop, options),
      ],
      "Find the point on each axis. One coordinate of each point is 0. Use the words on the axes to explain the other coordinate.",
      {
        kind: "curve",
        points: [
          [0, b],
          [a, 0],
        ],
        description: `A straight segment from the vertical axis to the horizontal axis. It goes through ${list([1, 2, 3].map((k) => pt([(a * k) / 4, (b * (4 - k)) / 4])))}. These points divide the segment into four equal parts.`,
      },
    );
  },
  (i) => {
    const [about, start, zero, negative] = at(belowZero, i);
    const [c, b] = [at([3, 5, 4, 2], i), at([10, 20, 5, 15, 30], i)];
    const up = at([1, 0, 0, 1, 1, 0, 1], i) === 1;
    const s = up ? 1 : -1;
    const three = [
      start,
      zero,
      `The change for each ${about.endsWith("hours") ? "hour" : "minute"}`,
    ];
    return q(
      `The graph is a straight line. It shows ${about}. Read the two intercepts. Then explain them.`,
      [
        ["y-value of the y-intercept", -s * b],
        ["x-value of the x-intercept", c],
        pick(negative, WHEN[up ? 0 : 1], WHEN),
        pick("Meaning of the y-intercept", start, three),
        pick("Meaning of the x-intercept", zero, three),
      ],
      "The y-intercept shows the quantity at time 0. The quantity is less than zero where the graph is below the horizontal axis.",
      {
        kind: "curve",
        points: [
          [0, -s * b],
          [2 * c, s * b],
        ],
        description: `A straight line. It ${up ? "rises" : "falls"} from left to right. It goes through ${pt([c / 2, (-s * b) / 2])} and ${pt([(3 * c) / 2, (s * b) / 2])}. It starts on the vertical axis.`,
      },
    );
  },
);

// ---------- 38: end behavior ----------

const [UP, DOWN] = ["f(x) → ∞", "f(x) → −∞"];
const near = (k: number) => `f(x) → ${num(k)}`;
const LEFT = "Left end: as x → −∞";
const RIGHT = "Right end: as x → ∞";
/** The curve in u = x − h, the window in u, and the two ends. The level of the exponential curves is k. */
const curves: [
  (u: number) => number,
  number,
  number,
  "up" | "down" | "level",
  "up" | "down" | "level",
][] = [
  [(u) => -(u ** 3) / 4 + 2 * u, -4, 4, "up", "down"],
  [(u) => u ** 2 / 2 - 3, -4, 4, "up", "up"],
  [(u) => 2 ** u, -6, 3, "level", "up"],
  [(u) => u ** 3 / 5 - 2 * u, -4, 4, "down", "up"],
  [(u) => -(2 ** -u), -3, 6, "down", "level"],
  [(u) => -(u ** 4) / 8 + u ** 2, -3.5, 3.5, "down", "down"],
  [(u) => 2 ** -u, -3, 6, "up", "level"],
  [(u) => -Math.abs(u) + 2, -5, 5, "down", "down"],
  [(u) => -(2 ** u), -6, 3, "level", "down"],
  [(u) => u ** 4 / 10 - u ** 2, -3.6, 3.6, "up", "up"],
  [(u) => -(u ** 3) / 6 - u / 2, -4, 4, "up", "down"],
];

const cooling: [string, string, string, number][] = [
  ["the temperature of a cup of tea, in °C, after t minutes", "T", "The temperature", 1],
  ["the length of a young fish, in centimeters, after t years", "L", "The length", -1],
  [
    "the speed of a boat, in kilometers per hour, t seconds after the motor stops",
    "S",
    "The speed",
    1,
  ],
  [
    "the number of words that a student types each minute after t weeks",
    "W",
    "The number of words",
    -1,
  ],
];

const endBehavior = rotate(
  (i) => {
    const [g, a, b, left, right] = at(curves, i);
    const [h, k] = [at([1, -1, 0, 2], i), at([2, -1, 3, -2, 1], i)];
    const f = (x: number) => g(x - h) + k;
    const to = { up: UP, down: DOWN, level: near(k) };
    const options = [UP, DOWN, near(k)];
    return q(
      "The diagram shows part of the graph of f. Both ends continue in the same way outside the diagram. Describe the end behavior.",
      [pick(LEFT, to[left], options), pick(RIGHT, to[right], options)],
      "Follow the graph to the far left. Decide if the height goes up, goes down or gets close to one number. Then do the same for the far right.",
      smooth(
        f,
        a + h,
        b + h,
        [a, a + 1, a / 2, 0, b / 2, b - 1, b].map((u) => u + h),
      ),
    );
  },
  (i) => {
    const [low, high] = [at([-2, 1, -4, 0, 2], i), at([3, 5, 4], i)];
    const [h, kind] = [at([1, -1, 0, 2], i), i % 4];
    const [l, r] = i % 8 < 4 ? [low, high] : [high, low];
    // Kinds: a step between two levels, a hump over one level, and a curve with one level.
    const f = [
      (u: number) => l + (r - l) / (1 + Math.exp(-1.8 * u)),
      (u: number) => l + (r - l) * 2 ** (u - 1),
      (u: number) => l + (r - l) / (1 + 0.6 * u ** 4),
      (u: number) => r + (l - r) * 2 ** (-u - 1),
    ][kind];
    const far = r > l ? UP : DOWN;
    const ends = [
      [near(l), near(r)],
      [near(l), far],
      [near(l), near(l)],
      [r > l ? DOWN : UP, near(r)],
    ][kind];
    const window = [
      [-5, 5],
      [-7, 2],
      [-6, 6],
      [-2, 7],
    ][kind];
    const options = [UP, DOWN, near(low), near(high)];
    return q(
      "The diagram shows part of the graph of f. Both ends continue in the same way outside the diagram. If an end becomes level, it gets close to a whole number. Describe the end behavior.",
      [pick(LEFT, ends[0], options), pick(RIGHT, ends[1], options)],
      "If an end becomes almost level, read its height on the vertical scale. If it does not become level, decide if it goes up or down.",
      smooth(
        (x) => f(x - h),
        window[0] + h,
        window[1] + h,
        [window[0], window[0] + 1, -1, 0, 1, window[1] - 1, window[1]].map((u) => u + h),
      ),
    );
  },
  (i) => {
    const [left, right] = at(
      [
        ["up", "level"],
        ["down", "up"],
        ["level", "down"],
        ["up", "up"],
        ["down", "level"],
        ["level", "up"],
        ["up", "down"],
        ["down", "down"],
        ["level", "level"],
      ] as const,
      i,
    );
    const [k, w] = [at([4, -3, 7, 2, -6], i), at([3, 5, 2, 8], i)];
    const heights = (end: string, side: number) =>
      end === "level"
        ? [w / 10, w / 100, w / 1000].map((d) => round(k + side * d, 4))
        : [w * 4, w * 370, w * 36500].map((d) => (end === "up" ? d : -d));
    const ys = [...heights(left, -1).reverse(), ...heights(right, 1)];
    const options = [UP, DOWN, near(k), near(-k)];
    const to = { up: UP, down: DOWN, level: near(k) };
    return q(
      `The graph of f goes through these points. The pattern continues at both ends.\n${table("x", [-1000, -100, -10, 10, 100, 1000], "f(x)", ys)}`,
      [pick(LEFT, to[left], options), pick(RIGHT, to[right], options)],
      "For the left end, read the table from x = −10 to x = −1000. For the right end, read it from x = 10 to x = 1000.",
    );
  },
  (i) => {
    const [about, f, what, s] = at(cooling, i);
    const [k, d] = [at([20, 40, 0, 60, 25, 45, 6], i) + (s < 0 ? 30 : 0), at([1, 2, 4], i)];
    const top = at([60, 60, 40], i);
    const t1 = at([5, 3, 1], i) * d - d + (at([5, 3, 1], i) === 1 ? d : 0);
    const value = k + (s * top) / (t1 + d);
    const far = 100 * d - d;
    const options = [
      `${what} rises and gets close to one number`,
      `${what} falls and gets close to one number`,
      `${what} rises without a limit`,
      `${what} falls without a limit`,
    ];
    return q(
      `The function ${f}(t) = ${k === 0 ? "" : `${k} ${s < 0 ? "−" : "+"} `}${top}/(t + ${d}) gives ${about}. The graph continues to the right in the same way for all t ≥ 0.`,
      [
        [`${f}(${t1})`, round(value, 6)],
        [`${f}(${far}), as an exact decimal`, round(k + (s * top) / (100 * d), 6)],
        ["Number that the right end of the graph gets close to", k],
        pick("End behavior as t → ∞", options[s < 0 ? 0 : 1], options),
      ],
      `The denominator t + ${d} gets very large. Decide what happens to the fraction. Then decide what happens to the complete rule.`,
    );
  },
);

// ---------- 39: line symmetry, increasing and decreasing ----------

const noLine = "There is no vertical line of symmetry";
const intervalsOfChange = rotate(
  (i) => {
    const [h, d1, d2] = [at([1, -1, 2, 3, -2], i), at([2, 1, 3, 2], i), at([4, 5, 4], i)];
    const [y0, y1, y2] = at(
      [
        [1, 5, 2],
        [4, -1, 3],
        [-2, 3, 0],
        [5, 1, 6],
        [0, 4, -3],
        [3, -2, 5],
        [2, 6, 3],
      ],
      i,
    );
    const word = i % 2 ? "decrease" : "increase";
    const m = y1 > y0 === (i % 2 === 0);
    const points: Point[] = [
      [h - d2, y2],
      [h - d1, y1],
      [h, y0],
      [h + d1, y1],
      [h + d2, y2],
    ];
    return q(
      `The diagram shows the complete graph of f. Find the two intervals where f ${word}s. Use x-values.`,
      [
        [`Left interval of ${word}: smaller x`, m ? h - d2 : h - d1],
        [`Left interval of ${word}: larger x`, m ? h - d1 : h],
        [`Right interval of ${word}: smaller x`, m ? h : h + d1],
        [`Right interval of ${word}: larger x`, m ? h + d1 : h + d2],
      ],
      "Read the graph from left to right. A function increases where its graph goes up. It decreases where its graph goes down.",
      joined(points),
    );
  },
  (i) => {
    const same = at([1, 0, 0, 1, 1], i) === 1;
    const [h, w] = [at([2, -1, 3, -2], i), at([1, 2, 1], i)];
    const d = Math.min(at([3, 2, 4, 3, 2], i), 5 - w);
    const [level, low] = [at([5, -2, 4, -3, 6], i), at([1, 3, -1], i)];
    const last = same ? h + w + d : h + w + d - 1;
    const points: Point[] = [
      [h - w - d, low],
      [h - w, level],
      [h + w, level],
      [last, same ? low : low + 1 === level ? low - 1 : low + 1],
    ];
    const falls = level > low ? [h + w, last] : [h - w - d, h - w];
    return q(
      "The diagram shows the complete graph of f. Find the interval where f is constant and the interval where f decreases. Use x-values.",
      [
        ["f is constant: smaller x", h - w],
        ["f is constant: larger x", h + w],
        ["f decreases: smaller x", falls[0]],
        ["f decreases: larger x", falls[1]],
      ],
      "Read the graph from left to right. A level part shows that f is constant. A part that goes down shows that f decreases.",
      joined(points),
    );
  },
  (i) => {
    const h = at([1, -2, 0, 2, -1], i);
    const s = i % 4 < 2 ? 1 : -1;
    const f = (x: number) => at([-3, 4, 1], i) + s * (x - h) ** 2;
    const word = i % 2 ? "decreases" : "increases";
    const right = s > 0 === (i % 2 === 0);
    return q(
      `The diagram shows part of the graph of f. Both ends continue in the same way. Find the x-value where the behavior changes. Then find where f ${word}.`,
      [
        ["x-value h where the behavior changes", h],
        pick(`Where does f ${word.slice(0, -1)}?`, right ? "For x > h" : "For x < h", [
          "For x < h",
          "For x > h",
          "For all x",
        ]),
      ],
      "The behavior changes at the turn of the curve. Read the curve from left to right.",
      smooth(
        f,
        h - 3,
        h + 3,
        [-3, -2, -1, 1, 2, 3].map((u) => h + u),
      ),
    );
  },
  (i) => {
    const h = at([1, -2, 0, 2, -1], i);
    const s = i % 4 < 2 ? 1 : -1;
    const d = at([1, 2], i);
    const f = (x: number) =>
      ((s * (d === 1 ? 1 : 0.25)) / 1) * ((x - h) ** 3 - 3 * d * d * (x - h));
    const word = s > 0 ? "decreases" : "increases";
    return q(
      `The diagram shows part of the graph of f. Both ends continue in the same way. The function ${word} on only one interval. Find this interval. Then describe f to the right of it.`,
      [
        [`f ${word}: smaller x`, h - d],
        [`f ${word}: larger x`, h + d],
        pick(`Behavior of f for x > ${num(h + d + 1)}`, s > 0 ? "f increases" : "f decreases", [
          "f increases",
          "f decreases",
          "f is constant",
        ]),
      ],
      "Find the two turns of the curve. The behavior changes there. Read the curve from left to right.",
      smooth(
        f,
        h - 2.2 * d,
        h + 2.2 * d,
        [-2.2, -1.5, -0.5, 0, 0.5, 1.5, 2.2].map((u) => round(h + u * d)),
      ),
    );
  },
);

const lineSymmetry = rotate(
  (i) => {
    const [h, d1, d2] = [at([1, -1, 2, 3, -2], i), at([2, 1, 3, 2], i), at([4, 5, 4], i)];
    const [y0, y1, y2] = at(
      [
        [1, 5, 2],
        [4, -1, 3],
        [-2, 3, 0],
        [5, 1, 6],
        [0, 4, -3],
        [3, -2, 5],
        [2, 6, 3],
      ],
      i,
    );
    const side = i % 2 ? 1 : -1;
    const points: Point[] = [
      [h - d2, y2],
      [h - d1, y1],
      [h, y0],
      [h + d1, y1],
      [h + d2, y2],
    ];
    return q(
      "The diagram shows the complete graph of f. It has one vertical line of symmetry. Find this line. Then find the partner of each given point.",
      [
        ["Line of symmetry: x =", h],
        [`x-value of the partner of ${pt([h + side * d1, y1])}`, h - side * d1],
        [`x-value of the partner of ${pt([h - side * d2, y2])}`, h + side * d2],
      ],
      "A fold along the line of symmetry puts the left half on the right half. Partner points have the same height and the same distance from the line.",
      joined(points),
    );
  },
  (i) => {
    const same = at([1, 0, 0, 1, 1], i) === 1;
    const [h, w] = [at([2, -1, 3, -2], i), at([1, 2, 1], i)];
    const d = Math.min(at([3, 2, 4, 3, 2], i), 5 - w);
    const [level, low] = [at([5, -2, 4, -3, 6], i), at([1, 3, -1], i)];
    const last = same ? h + w + d : h + w + d - 1;
    const points: Point[] = [
      [h - w - d, low],
      [h - w, level],
      [h + w, level],
      [last, same ? low : low + 1 === level ? low - 1 : low + 1],
    ];
    return q(
      "The diagram shows the complete graph of f. Test it for a vertical line of symmetry. For the test, use the line in the middle of the level part. Compare the two ends of the graph.",
      [
        pick("Line of symmetry", same ? `x = ${num(h)}` : noLine, [
          ...near3(h, 1, i).map((x) => `x = ${x}`),
          noLine,
        ]),
        ["Line in the middle of the level part: x =", h],
        ["Distance from this line to the left end of the graph", w + d],
        ["Distance from this line to the right end of the graph", last - h],
        ["Height of the graph at its left end", low],
        ["Height of the graph at its right end", points[3][1]],
      ],
      "For the symmetry test, compare the two sides of the level part. Each point must have a partner at the same height and the same distance from the line.",
      joined(points),
    );
  },
  (i) => {
    const [h, a, b] = [
      at([3, -2, 5, 0, -4], i),
      at([2, 1, 4, 3], i),
      at([8, -3, 12, 5, -6, 1, 10], i),
    ];
    const right = i % 2 === 0;
    const side = right ? 1 : -1;
    const far = at([4, 6, 5, 7], i);
    const second = b + at([3, -2, 4], i);
    return q(
      `The graph of f has the line of symmetry x = ${num(h)}. The points A${pt([h - side * a, b])} and B${pt([h + side * far, second])} are on the graph. Find the partner point of each point on the other side of the line.`,
      [
        ["Partner of A: x-value", h + side * a],
        ["Partner of A: y-value", b],
        ["Partner of B: x-value", h - side * far],
        ["Partner of B: y-value", second],
      ],
      "Partner points have the same height and the same distance from the line.",
    );
  },
  (i) => {
    const [h, k] = [at([2, -1, 3, -2, 1], i), at([1, 5, -4, 7], i)];
    const kind = i % 3;
    const m = 2 * h;
    // x² − 2hx + k and k − (x − h)² have the line x = h. The third rule does not have it.
    const [rule, f] = [
      [quadratic(1, -m, k), (x: number) => x * x - m * x + k],
      [`${num(k)} − (x ${h < 0 ? "+" : "−"} ${Math.abs(h)})²`, (x: number) => k - (x - h) ** 2],
      [quadratic(1, m, k), (x: number) => x * x + m * x + k],
    ][kind] as [string, (x: number) => number];
    const a = at([3, 2, 4], Math.floor(i / 2));
    const passes = kind < 2;
    const YES = "Yes. The heights in each pair are equal";
    const NO = "No. The heights in at least one pair are different";
    return q(
      `Let f(x) = ${rule}. Test the line x = ${num(h)} as a line of symmetry. Compare the heights at equal distances from this line.`,
      [
        [`f(${num(h - 1)})`, f(h - 1)],
        [`f(${num(h + 1)})`, f(h + 1)],
        [`f(${num(h - a)})`, f(h - a)],
        [`f(${num(h + a)})`, f(h + a)],
        pick(`Do these values agree with symmetry about x = ${num(h)}?`, passes ? YES : NO, [
          YES,
          NO,
        ]),
      ],
      "Put each input into the rule. Then compare the first two heights and the last two heights.",
    );
  },
);

// ---------- 40: relative maxima and minima ----------

/** Heights go from 0 to 10 or from −5 to 5. A scale factor keeps them on the lines of the diagram. */
const hills: Point[][] = [
  [
    [0, 0],
    [2, 8],
    [5, 3],
    [8, 10],
    [10, 1],
  ],
  [
    [0, 1],
    [3, 10],
    [6, 2],
    [8, 7],
    [10, 0],
  ],
  [
    [0, 0],
    [1, 7],
    [4, 4],
    [6, 10],
    [9, 2],
  ],
  [
    [0, 2],
    [4, 9],
    [5, 1],
    [7, 10],
    [10, 0],
  ],
  [
    [0, 0],
    [2, 10],
    [7, 5],
    [9, 8],
    [10, 3],
  ],
  [
    [0, 3],
    [3, 6],
    [4, 1],
    [9, 10],
    [10, 0],
  ],
  [
    [0, 0],
    [5, 10],
    [6, 4],
    [8, 9],
    [9, 0],
  ],
];
const waves: Point[][] = [
  [
    [-5, -1],
    [-3, 4],
    [1, -5],
    [4, 2],
  ],
  [
    [-4, 3],
    [-2, -4],
    [2, 5],
    [5, 1],
  ],
  [
    [-5, 0],
    [-1, 5],
    [3, -3],
    [5, 4],
  ],
  [
    [-3, 5],
    [0, -2],
    [4, 3],
    [6, -1],
  ],
  [
    [-6, -3],
    [-4, 2],
    [-1, -4],
    [3, 5],
  ],
  [
    [-4, 1],
    [-1, -3],
    [1, 4],
    [5, -5],
  ],
  [
    [-2, -4],
    [1, 3],
    [5, -1],
    [7, 5],
  ],
];
const places: [string, string, string][] = [
  ["the height of a drone", "meters", "seconds"],
  ["the temperature of a machine", "°C", "hours"],
  ["the number of visitors in a museum", "visitors", "hours"],
  ["the depth of water in a channel", "centimeters", "hours"],
  ["the elevation of a trail", "meters", "kilometers"],
];
const EXTREMA = ["Relative maximum", "Relative minimum", "Neither"];
const extremum = (a: number, b: number, c: number) => (b > a && b > c ? 0 : b < a && b < c ? 1 : 2);
/** Points with bends that are not turns. */
const bends: Point[][] = [
  [
    [0, 0],
    [2, 4],
    [4, 9],
    [6, 2],
    [9, 7],
    [10, 3],
  ],
  [
    [0, 8],
    [1, 5],
    [3, 1],
    [6, 3],
    [8, 10],
    [10, 6],
  ],
  [
    [0, 2],
    [3, 9],
    [5, 6],
    [7, 1],
    [9, 5],
    [10, 4],
  ],
  [
    [0, 10],
    [2, 3],
    [5, 7],
    [6, 8],
    [8, 2],
    [9, 0],
  ],
  [
    [0, 1],
    [1, 6],
    [4, 3],
    [6, 5],
    [7, 10],
    [10, 8],
  ],
  [
    [0, 5],
    [2, 9],
    [4, 8],
    [5, 3],
    [8, 6],
    [10, 0],
  ],
  [
    [0, 9],
    [3, 7],
    [5, 2],
    [6, 6],
    [8, 9],
    [10, 10],
  ],
];
const longs: Point[][] = [
  [
    [0, 2],
    [1, 7],
    [2, 4],
    [4, 10],
    [6, 1],
    [8, 5],
    [9, 3],
    [10, 6],
  ],
  [
    [0, 9],
    [1, 3],
    [3, 6],
    [4, 8],
    [6, 0],
    [7, 5],
    [10, 2],
  ],
  [
    [0, 0],
    [2, 6],
    [3, 1],
    [5, 3],
    [6, 9],
    [8, 4],
    [10, 10],
  ],
  [
    [0, 5],
    [2, 1],
    [4, 8],
    [5, 6],
    [6, 2],
    [9, 4],
    [10, 0],
  ],
  [
    [0, 10],
    [1, 2],
    [3, 9],
    [4, 5],
    [6, 7],
    [8, 3],
    [9, 1],
  ],
];
const shifted = (points: Point[], dx: number, dy: number, sy = 1): Point[] =>
  points.map(([x, y]) => [x + dx, sy * y + dy]);
const ENDS = "Do not count the two ends of the graph as relative maxima or minima.";

const relativeExtrema = rotate(
  (i) => {
    const flip = i % 2 ? -1 : 1;
    const points = shifted(at(waves, i), at([0, 1, -1], i), 0, flip);
    const [a, b] = [points[1], points[2]];
    const [high, low] = a[1] > b[1] ? [a, b] : [b, a];
    return q(
      `The diagram shows the complete graph of f. Read the relative maximum and the relative minimum. ${ENDS}`,
      [
        ["Relative maximum: x-value", high[0]],
        ["Relative maximum: y-value", high[1]],
        ["Relative minimum: x-value", low[0]],
        ["Relative minimum: y-value", low[1]],
      ],
      "Follow the graph from left to right. Find where it changes from up to down and where it changes from down to up.",
      joined(points),
    );
  },
  (i) => {
    const [what, unit, time] = at(places, i);
    const scale = at([1, 5, 2, 10, 3], Math.floor(i / 2));
    const points = at(hills, i).map(([x, y]): Point => [x, y * scale]);
    const [, p, v, r] = points;
    const best = p[1] > r[1] ? p : r;
    const smaller = p[1] > r[1] ? r : p;
    const least = i % 2 === 0;
    return q(
      `The diagram shows ${what} in ${unit} against ${unit === "meters" && time === "kilometers" ? "distance" : "time"} in ${time}. It is the complete graph. ${ENDS}`,
      [
        [`Value at the relative minimum (${unit})`, v[1]],
        [`Horizontal position of the relative minimum (${time})`, v[0]],
        [
          `Value at the ${least ? "smaller" : "greater"} relative maximum (${unit})`,
          (least ? smaller : best)[1],
        ],
        [
          `Horizontal position of the ${least ? "smaller" : "greater"} relative maximum (${time})`,
          (least ? smaller : best)[0],
        ],
      ],
      "The value is on the vertical axis. The horizontal axis shows where it occurs. A relative minimum is lower than the points near it.",
      joined(points),
    );
  },
  (i) => {
    const points = shifted(at(bends, i), -at([0, 4, 2], i), -at([0, 3, 5, 1], i));
    const start = i % 2;
    const asked = [1, 2, 3].map((k) => k + start);
    return q(
      "The diagram shows the complete graph of f. Classify the point of the graph at each x-value. Then find the height at the last one.",
      [
        ...asked.map((k) =>
          pick(
            `Point at x = ${num(points[k][0])}`,
            EXTREMA[extremum(points[k - 1][1], points[k][1], points[k + 1][1])],
            EXTREMA,
          ),
        ),
        [`Height at x = ${num(points[asked[2]][0])}`, points[asked[2]][1]],
      ],
      "Compare each point with the points directly to its left and to its right. A bend is not a maximum or a minimum if the graph continues in the same direction.",
      joined(points),
    );
  },
  (i) => {
    const [d, r] = at(
      [
        [1, 2],
        [2, 4],
        [2, 3],
        [1, 3],
        [1, 4],
        [2, 2],
        [2, 1],
      ],
      i,
    );
    const [h, k] = [at([0, 1, -2, 2, -1], i), at([1, -1, 0], i)];
    const s = i % 2 ? 1 : -1;
    // The turns are at h ± d. Their heights are k ± r.
    const f = (x: number) => k + ((s * r) / (2 * d ** 3)) * ((x - h) ** 3 - 3 * d * d * (x - h));
    return q(
      "The diagram shows part of the graph of f. Both ends continue in the same way. The coordinates of the two turns are whole numbers. Read them.",
      [
        ["Relative maximum: x-value", h - s * d],
        ["Relative maximum: y-value", k + r],
        ["Relative minimum: x-value", h + s * d],
        ["Relative minimum: y-value", k - r],
      ],
      "At a relative maximum, the curve changes from up to down. At a relative minimum, it changes from down to up. Read the two axes at each turn.",
      smooth(
        f,
        h - 2.05 * d,
        h + 2.05 * d,
        [-2, -1.5, -0.5, 0, 0.5, 1.5, 2].map((u) => round(h + u * d)),
      ),
    );
  },
  (i) => {
    const flip = Math.floor(i / 5) % 2 === 1;
    const points = at(longs, i).map(([x, y]): Point => [x, flip ? 10 - y : y]);
    const inner = points.slice(1, -1).map((p, k) => ({
      y: p[1],
      type: extremum(points[k][1], p[1], points[k + 2][1]),
    }));
    const highs = inner.filter((p) => p.type === 0).map((p) => p.y);
    const lows = inner.filter((p) => p.type === 1).map((p) => p.y);
    const least = i >= 10;
    return q(
      `The diagram shows the complete graph of f. Count its relative maxima and minima. ${ENDS}`,
      [
        ["Number of relative maxima", highs.length],
        ["Number of relative minima", lows.length],
        least
          ? ["Smallest y-value of the relative maxima", Math.min(...highs)]
          : ["Greatest y-value of the relative maxima", Math.max(...highs)],
        least
          ? ["Greatest y-value of the relative minima", Math.max(...lows)]
          : ["Smallest y-value of the relative minima", Math.min(...lows)],
      ],
      "Mark each place where the graph changes from up to down. Then mark each place where it changes from down to up.",
      joined(points),
    );
  },
);

// ---------- 42: sketch from a description ----------

const SKETCH = "Sketch the graph on paper.";
const arcs: [string, boolean][] = [
  [
    "A person throws a ball. The height of the ball in meters depends on the time in seconds.",
    true,
  ],
  [
    "A rope hangs between two walls. Its height in meters depends on the distance from the left wall in meters.",
    false,
  ],
  [
    "Water comes from a pipe in an arc. Its height in meters depends on the distance from the pipe in meters.",
    true,
  ],
  [
    "A drone flies down to take a photo and goes up again. Its height in meters depends on the time in seconds.",
    false,
  ],
];
const ARC_SHAPES = [
  "A curve that rises and then falls",
  "A curve that falls and then rises",
  "One straight segment that rises",
  "One straight segment that falls",
];
const steady: [string, string, string, boolean][] = [
  ["A pump removes water from a pool", "liters", "minutes", false],
  ["A student adds money to a savings box", "dollars", "weeks", true],
  ["A candle burns", "millimeters", "minutes", false],
  ["A printer adds pages to a stack", "pages", "minutes", true],
  ["A hiker walks back to the camp", "meters", "minutes", false],
];
const LINE_SHAPES = [
  "A straight segment that rises",
  "A straight segment that falls",
  "A curve that rises, then falls",
  "A horizontal segment",
];
/** Start, then [rate, time] for each of three stages. */
const stages: [number, [number, number][]][] = [
  [
    2,
    [
      [2, 3],
      [0, 2],
      [-4, 2],
    ],
  ],
  [
    9,
    [
      [-1, 3],
      [0, 1],
      [2, 2],
    ],
  ],
  [
    0,
    [
      [5, 4],
      [-2, 3],
      [0, 5],
    ],
  ],
  [
    12,
    [
      [0, 4],
      [-3, 2],
      [1, 6],
    ],
  ],
  [
    5,
    [
      [4, 2],
      [1, 5],
      [-6, 3],
    ],
  ],
  [
    20,
    [
      [-5, 2],
      [3, 4],
      [0, 3],
    ],
  ],
  [
    6,
    [
      [0, 3],
      [7, 2],
      [-2, 4],
    ],
  ],
];
const SEGMENTS = ["First segment", "Second segment", "Third segment"];
const trends: [string, string][] = [
  ["the number of people who answer yes in a poll", "days"],
  ["the number of visitors on a web page each day", "weeks"],
  ["the number of fish in a lake", "months"],
];
const TANK_SHAPES = {
  slow: "Steep at first, then flatter, then steep again",
  fast: "Flat at first, then steeper, then flat again",
  more: "It gets steeper at each change",
  less: "It gets flatter at each change",
};

const sketchFromWords = rotate(
  (i) => {
    const [text, up] = at(arcs, i);
    const [h, a] = [at([3, 2, 4, 5], i), at([1, 2, 1], i)];
    const s = up ? 1 : -1;
    const edge = up ? at([0, 2, 1, 3, 5], i) : a * h * h + at([1, 3, 2], i);
    const turn = edge + s * a * h * h;
    const t = h - 1;
    return q(
      `${text} The graph is a smooth curve with a vertical line of symmetry. It starts at (0, ${edge}). Its ${up ? "highest" : "lowest"} point is (${h}, ${turn}). It also goes through (${t}, ${turn - s * a}). It ends at the height where it started. ${SKETCH} Then give its key features.`,
      [
        ["x-value of the line of symmetry", h],
        ["x-value at the end of the graph", 2 * h],
        [`Another x-value where the height is ${turn - s * a}`, h + 1],
        pick("Shape of the graph", ARC_SHAPES[up ? 0 : 1], ARC_SHAPES),
      ],
      "Mark the start and the turn. Draw the line of symmetry through the turn. Each point has a partner at the same distance on the other side.",
    );
  },
  (i) => {
    const [text, unit, time, up] = at(steady, i);
    const [r, n, t] = [at([20, 15, 4, 12], i), at([9, 12, 15, 8, 10, 20, 14], i), at([3, 5, 2], i)];
    const start = up ? at([30, 45, 60], i) : r * n;
    const stop = up ? start + r * n : 0;
    return q(
      `${text} at a constant rate of ${r} ${unit} each ${time.slice(0, -1)}. The quantity is ${start} ${unit} at the start. The graph stops when the quantity is ${stop} ${unit}. Put ${time} on the horizontal axis and ${unit} on the vertical axis. ${SKETCH} Then give its key features.`,
      [
        [`y-value of the y-intercept (${unit})`, start],
        [`Height of the graph at x = ${t} (${unit})`, start + (up ? r : -r) * t],
        [`x-value at the end of the graph (${time})`, n],
        pick("Shape of the graph", LINE_SHAPES[up ? 0 : 1], LINE_SHAPES),
      ],
      "Mark the start on the vertical axis. A constant rate gives a straight graph. Find how many equal steps lead to the last value.",
    );
  },
  (i) => {
    const [base, parts] = at(stages, i);
    const k = 1 + Math.floor(i / stages.length);
    const start = base * k;
    const ends = parts.reduce<Point[]>(
      (all, [r, t]) => {
        const [x, y] = all[all.length - 1];
        return [...all, [x + t, y + r * k * t]];
      },
      [[0, start]],
    );
    const words = parts.map(([r, t], j) => {
      const how =
        r === 0
          ? "the volume does not change"
          : r > 0
            ? `water goes in at ${count(r * k, "liter")} per minute`
            : `water goes out at ${count(-r * k, "liter")} per minute`;
      return `${["First", "Then", "At the end"][j]}, ${how} for ${count(t, "minute")}.`;
    });
    const steepest = parts.findIndex(
      ([r]) => Math.abs(r) === Math.max(...parts.map(([x]) => Math.abs(x))),
    );
    return q(
      `A tank holds ${start} liters of water at the start. ${words.join(" ")} Put time in minutes on the horizontal axis and volume in liters on the vertical axis. Then enter the volume at the start and at the end of each segment. The app draws your graph below.`,
      [
        ...ends.map(([x, y]): Field => [`Volume at ${count(x, "minute")} (liters)`, y]),
        pick("Steepest segment", SEGMENTS[steepest], SEGMENTS),
      ],
      "Find the time and the volume at the end of each stage. The graph joins these points with straight segments. Compare the sizes of the rates.",
      {
        kind: "curve",
        points: ends,
        description:
          "Your graph. The horizontal axis shows time in minutes. The vertical axis shows volume in liters. The app joins the points that you enter.",
        inputStart: 0,
      },
    );
  },
  (i) => {
    const [what, unit] = at(trends, i);
    const s = i % 2 === 0 ? 1 : -1;
    const [r1, t1] = [at([3, 2, 4, 5], i), at([6, 8, 5], i)];
    const [t2, change] = [at([10, 7, 9, 12], i), at([9, 11, 13, 12, 10], i)];
    const start = at([30, 40, 50, 60, 45], i) + (s < 0 ? 20 : 0);
    const first = start + s * r1 * t1;
    const second = first - s * change;
    const kind = at([0, 1, 0, 2, 1], i);
    const end = s < 0 && kind === 1 ? 2 : kind;
    const limit = second + s * at([25, 20, 15], i);
    const last = [
      `it ${s > 0 ? "rises" : "falls"} again, more and more slowly. It gets close to ${limit}, but it does not go past ${limit}.`,
      "it rises again and continues to rise without a limit.",
      "it does not change.",
    ][end];
    const options = [
      `It gets close to ${limit}`,
      "It rises without a limit",
      `It stays at ${second}`,
      `It gets close to ${start}`,
    ];
    return q(
      `A graph shows ${what} against time in ${unit}. The value is ${start} at the start. It ${s > 0 ? "rises" : "falls"} by ${r1} each ${unit.slice(0, -1)} for ${t1} ${unit}. In the next ${t2} ${unit}, it ${s > 0 ? "falls" : "rises"} by ${change} in total. After that, ${last} ${SKETCH} Then give its key features.`,
      [
        [`Relative ${s > 0 ? "maximum" : "minimum"}: x-value (${unit})`, t1],
        [`Relative ${s > 0 ? "maximum" : "minimum"}: y-value`, first],
        [`Point at the end of the next ${t2} ${unit}: x-value (${unit})`, t1 + t2],
        [`Point at the end of the next ${t2} ${unit}: y-value`, second],
        pick("What does the graph do at its right end?", options[end], options),
      ],
      "Start at the point on the vertical axis. Find the point where each part of the description ends. Then draw the last part to the right.",
    );
  },
  (i) => {
    const speeds = at(
      [
        [4, 1, 4],
        [2, 6, 2],
        [2, 3, 6],
        [6, 2, 1],
        [6, 3, 6],
        [1, 4, 1],
        [1, 2, 4],
      ],
      i,
    );
    const times = at(
      [
        [2, 6, 3],
        [3, 2, 5],
        [4, 3, 2],
        [2, 5, 4],
        [3, 4, 2],
      ],
      i,
    );
    const parts = speeds.map((v, k) => v * times[k]);
    const names = [...new Set(speeds)].sort((a, b) => a - b);
    const width = (v: number) =>
      names.length === 2
        ? v === names[0]
          ? "wide"
          : "narrow"
        : ["wide", "medium", "narrow"][names.indexOf(v)];
    const [a, b, c] = speeds;
    const shape = a > b ? (c > b ? "slow" : "less") : c < b ? "fast" : "more";
    const extra = at([1, 2, 1], i);
    const spot = times[0] + extra;
    return q(
      `Water flows into an empty vase at a constant rate. The vase has three straight parts. The bottom part is ${width(a)} and ${parts[0]} cm high. The middle part is ${width(b)} and ${parts[1]} cm high. The top part is ${width(c)} and ${parts[2]} cm high. The water level rises ${names.map((v) => `${v} cm per minute in a ${width(v)} part`).join(" and ")}. Put time on the horizontal axis and the water level on the vertical axis. ${SKETCH} Then give its key features.`,
      [
        ["Time when the bottom part is full (minutes)", times[0]],
        [`Water level at ${spot} minutes (cm)`, parts[0] + b * extra],
        ["Time when the vase is full (minutes)", times[0] + times[1] + times[2]],
        pick(
          "Shape of the graph from left to right",
          TANK_SHAPES[shape],
          Object.values(TANK_SHAPES),
        ),
      ],
      "Divide the height of each part by the speed of the water level in that part. The graph is steeper where the level rises faster.",
    );
  },
);

// ---------- 43: graph a linear equation from a table or from its intercepts ----------

const standard = (a: number, b: number, c: number) => `${sum([a, "x"], [b, "y"])} = ${num(c)}`;
const PICTURES = ["The solid line", "The dashed line", "Neither line"];
const HAS = ["Only an x-intercept", "Only a y-intercept", "An x-intercept and a y-intercept"];

const graphFromTable = rotate(
  (i) => {
    const [n, d] = at(
      [
        [1, 2],
        [-2, 3],
        [3, 4],
        [-5, 2],
        [4, 3],
      ],
      i,
    );
    const b = at([1, -4, 5], i);
    const xs = [-d * at([1, 2], i), 0, d * at([1, 2, 1], i)];
    return q(
      `You graph y = ${fractionRule(n, d, b)}. Complete the table of values for x = ${list(xs)}. The app plots your points below. They must be on one line.`,
      xs.map((x): Field => [`y when x = ${num(x)}`, (n * x) / d + b]),
      "Put each x-value into the equation. Multiply before you add or subtract.",
      graphInputs(
        xs,
        xs.map((x) => (n * x) / d + b),
        "Your graph. The app plots the points that you enter.",
      ),
    );
  },
  (i) => {
    const [m, b] = [at([-1, 2, 3, -4], i), at([8, -5, 6], i)];
    const [x1, x2] = [at([-2, 1, -3, 4, -1], i), at([2, 5, 3], i)];
    const forms = [
      `y ${b < 0 ? "+" : "−"} ${Math.abs(b)} = ${linear(m, 0)}`,
      `${linear(m, b)} = y`,
      `${linear(-m, 0)} + y = ${num(b)}`,
      `2y = ${linear(2 * m, 2 * b)}`,
      `${num(b)} − y = ${linear(-m, 0)}`,
    ];
    return q(
      `You make a table of values to graph ${at(forms, i)}. Find y for each x-value. The app plots your points below. They must be on one line.`,
      [x1, 0, x2].map((x): Field => [`y when x = ${num(x)}`, m * x + b]),
      "You can first get y alone on one side. Then put each x-value into the equation.",
      graphInputs(
        [x1, 0, x2],
        [x1, 0, x2].map((x) => m * x + b),
        "Your graph. The app plots the points that you enter.",
      ),
    );
  },
  (i) => {
    const [m, b] = [at([2, -1, 1, -2, 3], i), at([-3, 2, -1, 4], i)];
    const kind = at([1, 0, 2, 2, 0, 1, 1], i);
    const [x1, x2] = [at([-2, -1, -3], i), at([1, 3, 2], i)];
    const of = (n: number, c: number): Point[] => [-4, 4].map((x) => [x, n * x + c]);
    const [right, wrong1, wrong2] = [of(m, b), of(-m, b), of(m, -b)];
    const [solid, dashed] = [
      [right, wrong1],
      [wrong2, right],
      [wrong1, wrong2],
    ][kind];
    const read = (l: Point[]) => {
      const s = (l[1][1] - l[0][1]) / 8;
      return list([-3, 0, 3].map((x) => pt([x, l[0][1] + s * (x + 4)])));
    };
    return q(
      `Make a table of values for ${standard(-m, 1, b)}. Then compare your points with the two lines in the diagram.`,
      [
        [`y when x = ${num(x1)}`, m * x1 + b],
        [`y when x = ${x2}`, m * x2 + b],
        pick("Graph of the equation", PICTURES[kind], PICTURES),
      ],
      "Find the y-value for each x-value. The graph of the equation must go through all these points.",
      joined(solid, {
        comparison: dashed,
        description: `The solid line goes through ${read(solid)}. The dashed line goes through ${read(dashed)}.`,
      }),
    );
  },
);

const graphFromIntercepts = rotate(
  (i) => {
    const [p, r] = [at([4, -3, 6, 5, -2], i), at([-5, 2, -7, 3], i)];
    const k = at([1, 2, 1], i);
    const s = i % 3 === 0 ? -1 : 1;
    // The line with intercepts p and r is rx + py = pr.
    const g = gcd(p, r);
    const [a, b, c] = [r, p, p * r].map((v) => (s * k * v) / g);
    return q(
      `You graph ${standard(a, b, c)} with its intercepts. Find the two points that you plot. Then draw the line through them.`,
      [
        ["x-value of the x-intercept", p],
        ["y-value of the y-intercept", r],
        pick("Direction of the line from left to right", -r / p > 0 ? "It rises" : "It falls", [
          "It rises",
          "It falls",
        ]),
      ],
      "The x-intercept is on the x-axis, so its y-value is 0. The y-intercept is on the y-axis, so its x-value is 0.",
    );
  },
  (i) => {
    const [m, p] = [at([2, -6, 3, -4, 5], i), at([-2, 3, 1.5, -5], i)];
    const b = -m * p;
    const byY = i % 3 === 2;
    const text = byY
      ? `x = ${linear(m, p * 2, "y")}`
      : i % 3 === 0
        ? `y = ${b < 0 ? num(b) : b} ${m < 0 ? "−" : "+"} ${Math.abs(m)}x`
        : `y = ${linear(m, b)}`;
    return q(
      `You graph ${text} with its intercepts. Find the two points that you plot. Then draw the line through them. ${FRACTION}`,
      [
        ["x-value of the x-intercept", byY ? p * 2 : p],
        ["y-value of the y-intercept", byY ? (-p * 2) / m : b],
        pick("Direction of the line from left to right", m > 0 ? "It rises" : "It falls", [
          "It rises",
          "It falls",
        ]),
      ],
      "Put y = 0 into the equation and solve for x. Then put x = 0 into the equation and find y.",
    );
  },
  (i) => {
    const [c, d] = [at([-2, 5, 3, -6], i), at([4, -3, 7, -1, 2], i)];
    const [y, x] = [at([6, -8, 1], i), at([-5, 9, 2, 4], i)];
    const kind = at([0, 2, 1, 1, 0, 2, 0], i);
    const k = at([3, 2, 5], i);
    const third = [`${k}x = ${k * (c + 1) || k * 4}`, `${k}y = ${k * d}`, `${k}x + y = ${k * d}`][
      kind
    ].replace(/-/g, "−");
    return q(
      `You graph three lines. Line A is x = ${num(c)}. Line B is y = ${num(d)}. Line C is ${third}.`,
      [
        [`Line A: x-value of the point with y = ${num(y)}`, c],
        [`Line B: y-value of the point with x = ${num(x)}`, d],
        pick("Intercepts of line C", HAS[kind], HAS),
      ],
      "The equation of line A fixes x for each point. The equation of line B fixes y for each point. For line C, put 0 in the place of each variable.",
    );
  },
);

// ---------- 46: rate of change from a graph ----------

const rateContexts: [string, string, string, string][] = [
  ["the water in a tank", "liters", "minutes", "minute"],
  ["the temperature of an oven", "°C", "minutes", "minute"],
  ["the distance of a runner from home", "kilometers", "hours", "hour"],
  ["the money in an account", "dollars", "weeks", "week"],
  ["the height of a plant", "centimeters", "months", "month"],
];
const unitField = (y: string, x: string, one: string) =>
  choice(
    "Unit of the rate of change",
    `${y} per ${one}`,
    `${x} per ${y === "°C" ? "°C" : y.replace(/s$/, "")}`,
    y,
    x,
  );
const PARTS = ["First segment", "Second segment", "Third segment"];

const rateFromGraph = rotate(
  (i) => {
    const [what, y, x, one] = at(rateContexts, i);
    const [x1, x2] = at(
      [
        [2, 6],
        [1, 4],
        [3, 8],
        [0, 5],
        [4, 10],
        [2, 9],
        [5, 7],
      ],
      i,
    );
    // The line goes from 0 to 10 in steps of the scale, so that each point is on a line of the diagram.
    const [scale, down] = [at([1, 2, 5, 10], i), i % 3 === 1];
    const f = (t: number) => (down ? 10 - t : t) * scale;
    return q(
      `The graph shows ${what} in ${y} against time in ${x}. Find the rate of change between the times ${x1} and ${x2}, in ${x}.`,
      [
        [`Change on the vertical axis, with its sign (${y})`, f(x2) - f(x1)],
        ["Rate of change", (f(x2) - f(x1)) / (x2 - x1)],
        unitField(y, x, one),
      ],
      "Read the height of the graph at the two times. Look at the scale of each axis. Then divide the change in height by the change in time.",
      joined([
        [0, f(0)],
        [10, f(10)],
      ]),
    );
  },
  (i) => {
    const [what, y, x] = at(rateContexts, i + 1);
    const scale = at([2, 1, 5], i);
    const points = at(
      [
        [
          [0, 1],
          [2, 9],
          [5, 6],
          [9, 10],
        ],
        [
          [0, 10],
          [4, 2],
          [6, 8],
          [10, 6],
        ],
        [
          [0, 0],
          [5, 5],
          [7, 1],
          [10, 10],
        ],
        [
          [0, 6],
          [3, 0],
          [8, 10],
          [10, 8],
        ],
        [
          [0, 3],
          [1, 8],
          [5, 0],
          [8, 9],
        ],
        [
          [0, 10],
          [2, 4],
          [6, 6],
          [9, 0],
        ],
        [
          [0, 2],
          [4, 10],
          [7, 7],
          [9, 1],
        ],
      ] as Point[][],
      i,
    ).map(([a, b]): Point => [a, b * scale]);
    const rates = [0, 1, 2].map(
      (k) => (points[k + 1][1] - points[k][1]) / (points[k + 1][0] - points[k][0]),
    );
    const least = i % 2 === 1;
    const best = rates.indexOf(least ? Math.min(...rates) : Math.max(...rates));
    const asked = (best + 1 + (i % 2)) % 3;
    return q(
      `The graph has three segments. It shows ${what} in ${y} against time in ${x}. Negative rates are less than positive rates. ${FRACTION}`,
      [
        pick(`Segment with the ${least ? "least" : "greatest"} rate of change`, PARTS[best], PARTS),
        [`Rate of change on that segment (${y} per ${x.slice(0, -1)})`, rates[best]],
        [
          `Rate of change on the ${PARTS[asked].toLowerCase()} (${y} per ${x.slice(0, -1)})`,
          rates[asked],
        ],
      ],
      "Read the two end points of each segment. Divide the change in height by the change in time. A segment that goes down has a negative rate.",
      joined(points),
    );
  },
  (i) => {
    const [what, y, x, one] = at(rateContexts, i + 2);
    const [step, high] = [at([2, 3, 5, 4], i), at([4, 10, 2, 5, 20], i)];
    const [run, rise] = [at([2, 3, 1, 4], i), at([3, -4, 5, -1, 2, -6, 1], i)];
    return q(
      `A line graph shows ${what} in ${y} against time in ${x}. On the time axis, each grid line is ${step} ${x} after the grid line before it. On the vertical axis, each grid line is ${high} ${y} above the grid line below it. From point P to point Q, the line goes ${run} grid ${run === 1 ? "space" : "spaces"} to the right and ${Math.abs(rise)} grid ${Math.abs(rise) === 1 ? "space" : "spaces"} ${rise < 0 ? "down" : "up"}. ${FRACTION}`,
      [
        [`Change in time from P to Q (${x})`, step * run],
        [`Vertical change from P to Q, with its sign (${y})`, high * rise],
        [`Rate of change (${y} per ${one})`, (high * rise) / (step * run)],
      ],
      "Change the grid spaces into the units of each axis first. Then divide the vertical change by the change in time.",
    );
  },
  (i) => {
    const [h, s] = [at([3, 2, 2], i), i % 2 ? 1 : -1];
    const k = s > 0 ? at([0, 1], i) : at([9, 10], i);
    const f = (x: number) => k + s * (x - h) ** 2;
    const [x1, x2] = at(
      [
        [0, 1],
        [1, 3],
        [0, 3],
        [2, 5],
        [1, 2],
        [3, 5],
        [0, 2],
      ],
      i,
    );
    return q(
      `The diagram shows a curve. Find the average rate of change from x = ${x1} to x = ${x2}. This is the rate of change of the straight line between the two points.`,
      [
        [`Height at x = ${x1}`, f(x1)],
        [`Height at x = ${x2}`, f(x2)],
        [`Average rate of change from x = ${x1} to x = ${x2}`, (f(x2) - f(x1)) / (x2 - x1)],
      ],
      "Read the height at each x-value. Then divide the change in height by the change in x.",
      smooth(f, 0, 5, [0, 1, 2, 3, 4, 5]),
    );
  },
);

// ---------- 47: rate of change from a table ----------

const tableContexts: [string, string, string, string, string, number[]][] = [
  ["the members of a school band", "Year", "Members", "members", "year", [24, 4, 6, -3, 9]],
  [
    "the pages that a printer has printed",
    "Minutes",
    "Pages",
    "pages",
    "minute",
    [35, 7, 9, 12, 6],
  ],
  ["the water in a pool", "Hours", "Liters", "liters", "hour", [900, -40, -25, 30, -60]],
  [
    "the height of a sunflower",
    "Weeks",
    "Centimeters",
    "centimeters",
    "week",
    [12, 6, 4.5, 8, 2.5],
  ],
  ["the elevation of a hiker", "Minutes", "Meters", "meters", "minute", [650, 8, -12, 15, -5]],
];
const uneven = [
  [0, 1, 3, 7],
  [1, 4, 6, 11],
  [0, 5, 7, 8],
  [2, 3, 8, 12],
  [0, 2, 6, 9],
  [3, 5, 6, 10],
  [1, 2, 4, 9],
];
/** Rows from a start value and one rate for each interval. */
const rowsFrom = (xs: number[], y0: number, rates: number[]) =>
  xs.reduce<number[]>(
    (ys, x, k) => (k === 0 ? [y0] : [...ys, round(ys[k - 1] + rates[k - 1] * (x - xs[k - 1]), 6)]),
    [],
  );
const ORDER = [
  "The first rate is greater",
  "The second rate is greater",
  "The two rates are equal",
];

const rateFromTable = rotate(
  (i) => {
    const [what, x, y, unit, one, [y0, ...r]] = at(tableContexts, i);
    const xs = at(uneven, i);
    const rates = [0, 1, 2].map((k) => at(r, i + k + Math.floor(i / 5)));
    const ys = rowsFrom(xs, y0, rates);
    return q(
      `The table shows ${what}.\n${table(x, xs, y, ys)}\nFind the rate of change from the last two columns. Then find it from the first two columns.`,
      [
        [`Rate of change from ${xs[2]} to ${xs[3]} (${unit} per ${one})`, rates[2]],
        [`Rate of change from ${xs[0]} to ${xs[1]} (${unit} per ${one})`, rates[0]],
      ],
      "Subtract the two outputs. Subtract the two inputs in the same order. Then divide the change in the output by the change in the input.",
    );
  },
  (i) => {
    const xs = at(uneven, i + 2).map((x) => x - at([4, 2, 6], i));
    const [m, y0] = [at([3, -2, 1.5, -4, 0.5, 7, -2.5], i), at([5, -8, 14, 2], i)];
    const ys = xs.map((x) => m * (x - xs[0]) + y0);
    return q(
      `The table shows a linear function. The steps in x are not equal.\n${table("x", xs, "y", ys)}\n${FRACTION}`,
      [
        ["Change in y from the first column to the last column", ys[3] - ys[0]],
        ["Change in x from the first column to the last column", xs[3] - xs[0]],
        ["Rate of change of the function", m],
      ],
      "Subtract in the same order for x and for y. Take care with negative numbers. Then divide the change in y by the change in x.",
    );
  },
  (i) => {
    const [n, d] = at(
      [
        [2, 3],
        [-3, 4],
        [5, 2],
        [-1, 6],
        [7, 4],
        [-4, 5],
        [3, 8],
      ],
      i,
    );
    const [x1, y1] = [at([-2, 1, -5, 3], i), at([4, -7, 9], i)];
    const equal = i % 5 === 2;
    const e = equal ? 2 * d : at([2, 3, 1], i);
    const m = equal ? n / d : at([-3, 2, 4, -1, 5], i);
    const xs = [x1, x1 + d, x1 + d + e];
    const ys = [y1, y1 + n, y1 + n + (equal ? 2 * n : m * e)];
    return q(
      `The table shows three points of a function.\n${table("x", xs, "y", ys)}\nFind the average rate of change for each step. ${FRACTION}`,
      [
        [`Rate of change from x = ${num(xs[0])} to x = ${num(xs[1])}`, n / d],
        [`Rate of change from x = ${num(xs[1])} to x = ${num(xs[2])}`, m],
        pick("Compare the two rates", ORDER[equal ? 2 : n / d > m ? 0 : 1], ORDER),
      ],
      "For each step, write the change in y over the change in x. Keep the same order of the points in the two parts of the fraction.",
    );
  },
  (i) => {
    const [what, x, y, unit, one, [y0]] = at(tableContexts, i + 1);
    const xs = at(uneven, i + 4);
    const best = at([2, 0, 1, 1, 0, 2, 0], i);
    const base = at(
      [
        [5, 3],
        [4, 1],
        [7, 2],
        [6, 5],
      ],
      i,
    );
    // The largest change of the output is not always on the interval with the greatest rate.
    const rates = [0, 1, 2].map((k) =>
      k === best ? base[0] + base[1] : k === (best + 1) % 3 ? base[0] : base[1],
    );
    const ys = rowsFrom(xs, y0, rates);
    const names = [0, 1, 2].map((k) => `From ${xs[k]} to ${xs[k + 1]}`);
    return q(
      `The table shows ${what}.\n${table(x, xs, y, ys)}\nCompare the average rates of change on the three intervals.`,
      [
        pick("Interval with the greatest rate of change", names[best], names),
        [`Greatest rate of change (${unit} per ${one})`, rates[best]],
        [
          `Rate of change on the interval from ${xs[(best + 2) % 3]} to ${xs[((best + 2) % 3) + 1]} (${unit} per ${one})`,
          rates[(best + 2) % 3],
        ],
      ],
      "The intervals do not have the same length. Divide each change in the output by the length of its interval. Then compare.",
    );
  },
);

// ---------- 49: slope from two points ----------

const SLOPES = ["Positive", "Negative", "Zero", "Undefined"];
const MISTAKES = [
  "The two subtractions use the points in a different order",
  "The change in x is in the numerator",
  "One subtraction of a negative number has a wrong sign",
];
const slopeText = (top: string, bottom: string) => `(${top})/(${bottom})`;
const minus = (a: number, b: number) => `${num(a)} − ${inside(b)}`;

const slopeOfPoints = rotate(
  (i) => {
    const [m, w] = [at([-2, 3, -5, 4, -1, 6, 2], i), at([6, -4, 3, -7, 5], i)];
    const [x, y] = [at([-2, 5, -6], i), at([13, -8, 1, -3], i)];
    const [n, d] = at(
      [
        [5, 2],
        [-3, 4],
        [2, 5],
        [-7, 3],
        [1, 6],
      ],
      i,
    );
    const [u, v] = [at([-3, 4, 1, -5], i), at([-2, 6, -9], i)];
    const k = at([2, -1, 1], i);
    return q(
      `Line A goes through ${pt([x, y])} and ${pt([x + w, y + m * w])}. Line B goes through ${pt([u, v])} and ${pt([u + k * d, v + k * n])}. Find the two slopes. ${FRACTION}`,
      [
        ["Slope of line A", m],
        ["Slope of line B", n / d],
      ],
      "Subtract the y-values. Subtract the x-values in the same order. Then divide the first result by the second result.",
    );
  },
  (i) => {
    const type = at([2, 3, 0, 3, 1, 2, 3], i);
    const [x, y, w, h] = [
      at([5, -4, 6, -7], i),
      at([-4, 9, 2], i),
      at([4, 7, 3, 5, 8], i),
      at([6, 2, 5], i),
    ];
    const other: Point = [
      [x + w, y + h],
      [x + w, y - h],
      [x + w, y],
      [x, y + w + h],
    ][type] as Point;
    const [a, b] = [at([1, -2, 3], i), at([7, -1, 4, 0], i)];
    const [m, run] = [at([0.5, -3, 1.5, -0.5, 2.5], i), at([4, -2, 6], i)];
    return q(
      `Line A goes through ${pt([x, y])} and ${pt(other)}. Line B goes through ${pt([a, b])} and ${pt([a + run, b + m * run])}. ${FRACTION}`,
      [pick("Slope of line A", SLOPES[type], SLOPES), ["Slope of line B", m]],
      "Look at the change in y and the change in x. A fraction with 0 in the numerator is 0. A fraction with 0 in the denominator has no value.",
    );
  },
  (i) => {
    const [x1, y1] = [at([-3, 2, -6, 4], i), at([5, -2, 8, -4, 1], i)];
    const [w, h] = at(
      [
        [4, 10],
        [5, -3],
        [6, 9],
        [8, -2],
        [3, 7],
        [10, 4],
        [7, -14],
      ],
      i,
    );
    // The third mistake needs a negative first coordinate. It is the same as the first one for x2 = 0.
    const kind = x1 < 0 && x1 + w !== 0 ? at([2, 0, 1], i) : at([0, 1], Math.floor(i / 2));
    const [x2, y2] = [x1 + w, y1 + h];
    const work = [
      slopeText(minus(y2, y1), minus(x1, x2)),
      slopeText(minus(x2, x1), minus(y2, y1)),
      slopeText(minus(y2, y1), `${num(x2)} − ${-x1}`),
    ][kind];
    return q(
      `A student finds the slope of the line through ${pt([x1, y1])} and ${pt([x2, y2])}. The student starts with ${work}. This start is not correct. ${FRACTION}`,
      [pick("What is the mistake?", MISTAKES[kind], MISTAKES), ["Correct slope", h / w]],
      "Write the slope as the change in y over the change in x. Compare each part with the start of the student.",
    );
  },
  (i) => {
    const [x, y] = [at([0, -4, 2, -1], i), at([1, 6, -3], i)];
    const [p, r] = [at([2, 4, 1, 5, 3], i), at([6, -2, 5, -4, 1, 3, -5], i)];
    const [s, t] = [at([3, 2, 6], i), at([-3, 5, -6, 2], i)];
    const [a, b, c]: Point[] = [
      [x, y],
      [x + p, y + r],
      [x + p + s, y + r + t],
    ];
    return q(
      `A triangle has the vertices A${pt(a)}, B${pt(b)} and C${pt(c)}. Find the slope of each side. ${FRACTION}`,
      [
        ["Slope of side AB", r / p],
        ["Slope of side BC", t / s],
        ["Slope of side AC", (r + t) / (p + s)],
      ],
      "Use the two end points of each side. Write the change in y over the change in x.",
    );
  },
);

// ---------- 51: slope in real situations ----------

const movers: [string, string, string, string, string][] = [
  [
    "the elevation of a diver, in meters, after x minutes. Sea level is 0",
    "The diver",
    "meters",
    "minute",
    "minutes",
  ],
  [
    "the altitude of an airplane, in meters, after x seconds",
    "The airplane",
    "meters",
    "second",
    "seconds",
  ],
  [
    "the elevation of a cable car, in meters, after x minutes",
    "The cable car",
    "meters",
    "minute",
    "minutes",
  ],
  [
    "the elevation of a trail, in meters, at x kilometers from its start",
    "The trail",
    "meters",
    "kilometer",
    "kilometers",
  ],
];
const RAMP = [
  "It is less steep than the limit",
  "It is steeper than the limit",
  "It has the same slope as the limit",
];
const soils: [string, string][] = [
  ["The soil next to a house", "the wall"],
  ["A garden path", "the gate"],
  ["A parking area", "the building"],
];

const slopeInContext = rotate(
  (i) => {
    const [g, run, next] = [
      at([6, 8, 5, 12, 4, 7, 2.5], i),
      at([300, 200, 400, 1200, 600], i),
      at([500, 700, 900], i),
    ];
    const down = i % 3 === 1;
    const rise = (g * run) / 100;
    const times = at([3, 2, 5, 4], Math.floor(i / 2));
    const ask = i % 2 === 0;
    return q(
      `A road goes ${down ? "down" : "up"} ${round(rise, 6)} meters over a horizontal distance of ${run} meters. The grade of a road is its slope as a percent. Give the size of the grade without a sign.`,
      [
        ["Grade of the road (percent)", g],
        ask
          ? [
              `Vertical distance over ${next} horizontal meters at this grade (meters)`,
              round((g * next) / 100, 6),
            ]
          : [
              `Horizontal distance for a vertical distance of ${g * times} meters (meters)`,
              100 * times,
            ],
      ],
      "Divide the vertical distance by the horizontal distance. Then write the result as a percent. The grade is the same for each part of the road.",
    );
  },
  (i) => {
    const [about, who, unit, one, many] = at(movers, i);
    const [m, x1, w] = [at([-4, 6, -5, 3, 8], i), at([1, 2, 3], i), at([3, 5, 2, 4], i)];
    const y1 = (i % 4 === 0 ? (m < 0 ? -6 : -200) : i % 4 === 1 ? 900 : 350) + 5 * (i % 12);
    const k = at([7, 6, 10], i);
    const y2 = y1 + m * w;
    const way = (up: boolean) => `${who} goes ${up ? "up" : "down"}`;
    return q(
      `A line shows ${about}. The line goes through ${pt([x1, y1])} and ${pt([x1 + w, y2])}.`,
      [
        choice(
          "What does the slope mean?",
          `${way(m > 0)} ${Math.abs(m)} ${unit} each ${one}`,
          `${way(m < 0)} ${Math.abs(m)} ${unit} each ${one}`,
          `${way(m > 0)} ${Math.abs(m * w)} ${unit} each ${one}`,
          `${way(m > 0)} 1 ${unit.slice(0, -1)} every ${Math.abs(m)} ${many}`,
        ),
        [`Change over the next ${k} ${many}, with its sign (${unit})`, m * k],
        [`Value on the line at x = ${x1 + w + k} (${unit})`, y2 + m * k],
      ],
      "Divide the change in the vertical value by the change in x. The sign tells you the direction. Then use this change for each unit of x.",
    );
  },
  (i) => {
    const [rise, limit] = [at([2, 3, 1.5, 2.5], i), at([12, 20, 16], i)];
    const kind = at([0, 1, 2, 1, 0, 0, 1], i);
    const longest = rise * limit;
    const run = kind === 2 ? longest : kind === 0 ? longest + rise * 4 : longest - rise * 2;
    return q(
      `A building rule says that the slope of a wheelchair ramp must not be more than 1/${limit}. A ramp rises ${rise} feet over a horizontal distance of ${run} feet. ${FRACTION}`,
      [
        ["Slope of this ramp", rise / run],
        [`Shortest horizontal distance for a rise of ${rise} feet under the rule (feet)`, longest],
        pick("Compare this ramp with the limit", RAMP[kind], RAMP),
      ],
      `Divide the rise by the horizontal distance. A slope of 1/${limit} means a rise of 1 foot for each ${limit} feet of horizontal distance.`,
    );
  },
  (i) => {
    const [n, d] = at(
      [
        [3, 4],
        [2, 5],
        [5, 4],
        [1, 2],
        [7, 5],
      ],
      i,
    );
    const [k, j] = [at([5, 4, 3, 6], i), at([8, 7, 10], i)];
    const right = i % 2 === 0;
    const s = right ? 1 : -1;
    return q(
      `A boat is at (0, 0) on the surface of the water. A diver is ${d * k} meters to the ${right ? "right" : "left"} of the boat and ${n * k} meters below the surface. A fish is on the line through the boat and the diver. The fish is ${d * j} meters to the ${right ? "right" : "left"} of the boat. Positions to the right and above are positive. ${FRACTION}`,
      [
        ["Slope of the line from the boat to the diver", (-s * n) / d],
        ["Vertical position of the fish, with its sign (meters)", -n * j],
        ["Vertical distance from the diver to the fish (meters, positive)", n * (j - k)],
      ],
      "Write the positions as points. A position below the surface has a negative y-value. The slope is the same along the complete line.",
    );
  },
  (i) => {
    const [what, from] = at(soils, i);
    const [run, m, next] = [
      at([10, 12, 8, 20], i),
      at([0.5, 0.75, 1.25, 1.5, 0.25], i),
      at([30, 16, 24], i),
    ];
    const down = at([1, 0, 0, 1, 0, 1], i) === 1;
    const meanings3 = [
      `The surface goes ${down ? "down" : "up"} the same amount for each foot from ${from}`,
      `The surface goes ${down ? "up" : "down"} the same amount for each foot from ${from}`,
      `The surface is level at all distances from ${from}`,
    ];
    return q(
      `${what} has a constant slope. At a horizontal distance of ${run} feet from ${from}, it is ${m * run} inches ${down ? "lower" : "higher"} than at ${from}. Go from ${from} outward. ${FRACTION}`,
      [
        ["Slope, with its sign (inches per foot)", down ? -m : m],
        [
          `Change in height at ${next} feet from ${from}, with its sign (inches)`,
          (down ? -m : m) * next,
        ],
        choice("What does the slope tell you?", meanings3[0], meanings3[1], meanings3[2]),
      ],
      "Divide the change in height by the horizontal distance. Going down gives a negative slope. Then multiply by the new distance.",
    );
  },
);

// ---------- 52: unknown coordinate from a slope ----------

const slopes: [number, number][] = [
  [-3, 4],
  [2, 3],
  [-5, 2],
  [1, 4],
  [-4, 3],
  [3, 5],
  [7, 2],
];

const unknownCoordinate = rotate(
  (i) => {
    const [n, d] = at(slopes, i);
    const [x1, y1, k] = [at([-3, 2, -5, 1, -4], i), at([7, -1, 4, -6], i), at([2, 1, 3], i)];
    const [x2, y2] = [x1 + d * k, y1 + n * k];
    const slope = ratio(n, d);
    const top = `k − ${inside(y1)}`;
    const bottom = minus(x2, x1);
    return q(
      `The line through ${pt([x1, y1])} and (${num(x2)}, k) has slope ${slope}. Choose the correct slope equation. Then solve it.`,
      [
        choice(
          "Slope equation",
          `${slope} = ${slopeText(top, bottom)}`,
          `${slope} = ${slopeText(bottom, top)}`,
          `${slope} = ${slopeText(`${num(y1)} − k`, bottom)}`,
          `${slope} = ${slopeText(top, `${num(x2)} ${x1 < 0 ? "−" : "+"} ${Math.abs(x1)}`)}`,
        ),
        ["k", y2],
      ],
      "Write the change in y over the change in x. Use the same order of the points in the two parts. Then multiply the two sides by the change in x.",
    );
  },
  (i) => {
    const [m, x1, y1] = [at([-4, 8, 3, -2, 5], i), at([3, -7, 2, -1], i), at([1, 9, -5], i)];
    const w = at([2, -3, 4, 1, -5, 6, -1], i);
    const first = i % 2 === 0;
    const [p, r] = [pt([x1, y1]), `(r, ${num(y1 + m * w)})`];
    return q(
      `The line through ${first ? r : p} and ${first ? p : r} has slope ${num(m)}. Find r.`,
      [
        ["Change in y from the known point to the other point", m * w],
        ["r", x1 + w],
      ],
      "Write the slope equation with r in the denominator. Multiply the two sides by the denominator. Then solve for r.",
    );
  },
  (i) => {
    const [n, d] = at(slopes, i + 2);
    const [x1, y1, k] = [at([6, -4, 0, 9], i), at([-2, 5, 8, -7, 3], i), at([-2, 3, -1], i)];
    return q(
      `The line through ${pt([x1, y1])} and (r, ${num(y1 + n * k)}) has slope ${ratio(n, d)}. Find r.`,
      [
        ["Change in y from the known point to the other point", n * k],
        ["r", x1 + d * k],
      ],
      "Write the slope as the change in y over the change in x. Then solve the proportion for the change in x. Use this change to find r.",
    );
  },
  (i) => {
    const [a, b, c] = [at([-2, 5, 7, -9], i), at([4, -3, 8], i), at([9, 1, -6, 12, -5], i)];
    const [m, x, y, w] = [
      at([2, -3, 6, -1], i),
      at([1, -6, 4], i),
      at([-4, 7, 0, 3, -8], i),
      at([5, 3, 4], i),
    ];
    return q(
      `Find the unknown coordinate for each line.\nLine A goes through (r, ${num(b)}) and ${pt([a, b + at([5, -4, 7], i)])}. Slope: Undefined.\nLine B goes through ${pt([c, b - 1])} and (${num(c + 4)}, s). Slope: 0.\nLine C goes through (${num(x)}, t) and ${pt([x + w, y])}. Slope: ${num(m)}.`,
      [
        ["r", a],
        ["s", b - 1],
        ["t", y - m * w],
      ],
      "A vertical line has no slope value. A horizontal line has slope 0. For line C, write and solve the slope equation.",
    );
  },
);

export const b05: SkillQuestions[] = [
  {
    id: "math.us-hs.skill.determine-whether-a-relation-represented-as-a-graph-table-ma",
    make: isFunction,
  },
  { id: "math.us-hs.skill.evaluate-functions-at-algebraic-inputs", make: algebraicInputs },
  { id: "math.us-hs.skill.evaluate-functions-at-numerical-inputs", make: numericalInputs },
  {
    id: "math.us-hs.skill.evaluate-functions-using-function-notation-for-numerical-and",
    make: notationInContext,
  },
  { id: "math.us-hs.skill.interpret-function-values-in-context", make: valuesInContext },
  {
    id: "math.us-hs.skill.determine-whether-a-function-represented-by-a-graph-equation",
    make: continuity,
  },
  {
    id: "math.us-hs.skill.determine-whether-a-function-represented-by-an-equation-grap",
    make: linearity,
  },
  {
    id: "math.us-hs.skill.estimate-and-interpret-the-x-and-y-intercepts-of-a-function",
    make: interceptsOfGraph,
  },
  {
    id: "math.us-hs.skill.explain-the-intercepts-of-a-graph-in-context",
    make: explainIntercepts,
  },
  {
    id: "math.us-hs.skill.describe-left-and-right-end-behavior-from-a-function-graph",
    make: endBehavior,
  },
  {
    id: "math.us-hs.skill.identify-line-symmetry-in-the-graph-of-a-function-and-determ",
    make: intervalsOfChange,
  },
  { id: "math.us-hs.skill.test-a-graph-for-line-symmetry", make: lineSymmetry },
  {
    id: "math.us-hs.skill.locate-relative-maxima-and-minima-on-a-graph-and-describe-th",
    make: relativeExtrema,
  },
  {
    id: "math.us-hs.skill.sketch-graphs-of-real-world-functions-from-verbal-descriptio",
    make: sketchFromWords,
  },
  {
    id: "math.us-hs.skill.graph-linear-equations-by-making-a-table-of-values-and-by-fi",
    make: graphFromTable,
  },
  {
    id: "math.us-hs.skill.graph-a-linear-equation-from-its-intercepts",
    make: graphFromIntercepts,
  },
  { id: "math.us-hs.skill.calculate-the-rate-of-change-from-a-graph", make: rateFromGraph },
  { id: "math.us-hs.skill.calculate-the-rate-of-change-from-a-table", make: rateFromTable },
  {
    id: "math.us-hs.skill.compute-the-slope-of-a-line-passing-through-two-given-points",
    make: slopeOfPoints,
  },
  {
    id: "math.us-hs.skill.interpret-slope-and-rate-of-change-in-real-world-contexts-in",
    make: slopeInContext,
  },
  {
    id: "math.us-hs.skill.solve-for-an-unknown-coordinate-given-two-points-and-a-targe",
    make: unknownCoordinate,
  },
];
