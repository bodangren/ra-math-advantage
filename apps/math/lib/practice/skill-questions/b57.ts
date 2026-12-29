import { choice, q, round, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
const minus = (text: string) => text.replace("-", "−");
/** A number as text, with a real minus sign and commas for thousands. */
const show = (x: number) =>
  minus(round(x, 6).toLocaleString("en-US", { maximumFractionDigits: 6 }));
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const ratio = (top: number, bottom: number) => {
  const g = gcd(top, bottom);
  return bottom === g ? show(top / g) : `${show(top / g)}/${bottom / g}`;
};
/** " + 3" or " − 3". Zero gives no text. */
const plus = (x: number) => (x === 0 ? "" : x > 0 ? ` + ${show(x)}` : ` − ${show(-x)}`);
const term = (k: number, name: string) => `${k === 1 ? "" : k === -1 ? "−" : show(k)}${name}`;
const linear = (m: number, c: number, name = "x") => `${term(m, name)}${plus(c)}`;
/** A polynomial or a similar sum. A coefficient of 0 gives no text. */
const sum = (...terms: [coefficient: number, name: string][]) =>
  terms
    .filter(([k]) => k !== 0)
    .map(([k, name], i) => {
      const size = Math.abs(k) === 1 && name ? name : `${show(Math.abs(k))}${name}`;
      return i === 0 ? `${k < 0 ? "−" : ""}${size}` : `${k < 0 ? " − " : " + "}${size}`;
    })
    .join("");
/** 2^x, (1/2)^(3x − 1) and so on. */
const power = (base: string, exponent: string) =>
  `${/^(\d+|e)$/.test(base) ? base : `(${base})`}^${/^(\d+|[a-z])$/.test(exponent) ? exponent : `(${exponent})`}`;
const scaled = (k: number, text: string) => (k === 1 ? text : `${show(k)} · ${text}`);
const lower = (n: number) => String(n).replace(/\d/g, (d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)]);
/** log₂(x), ln(x), log(x) or log_(1/3)(x). */
const log = (base: number, argument: string) =>
  base === Math.E
    ? `ln(${argument})`
    : base === 10
      ? `log(${argument})`
      : base < 1
        ? `log_(1/${Math.round(1 / base)})(${argument})`
        : `log${lower(base)}(${argument})`;
const list = (values: readonly (number | string)[]) =>
  values.map((v) => (typeof v === "number" ? show(v) : v)).join("; ");
/** A choice with the correct option in a position that changes with i. */
const placed = (label: string, i: number, correct: string, ...others: string[]): Field => {
  const spot = i % (others.length + 1);
  return [label, correct, [...others.slice(0, spot), correct, ...others.slice(spot)]];
};
const FRACTION = "You can enter a fraction such as −3/4.";
const EXACT = "Give exact values. You can enter a fraction such as −3/4.";
const LAST = "Do not round before the last step.";

// ---------- 951: a·b^x form ----------

const [PRODUCTS, QUOTIENTS] = [
  // K, B, c, d, n for K·B^(cx + d) and an input increase of n
  [
    [5, 2, 3, -2, 2],
    [1, 3, 2, -1, 3],
    [7, 2, 2, 3, 3],
    [4, 5, 1, -2, 3],
    [2, 3, 2, 2, 2],
    [9, 2, 4, -3, 2],
    [6, 4, 1, -1, 3],
    [10, 3, 2, -2, 2],
    [3, 2, 3, 1, 3],
    [1, 5, 2, 1, 2],
    [2, 3, 3, -2, 2],
    [1, 2, 5, -4, 2],
  ],
  // p, q, c, d, n for (p/q)^(cx + d) and an input increase of n
  [
    [1, 2, 4, -1, 2],
    [2, 3, -2, 1, 2],
    [3, 5, 2, -1, 2],
    [2, 1, -3, 2, 2],
    [1, 3, -2, 2, 2],
    [3, 4, 2, 1, 2],
    [5, 2, -1, -2, 3],
    [1, 4, 2, -2, 2],
    [3, 2, -3, 1, 2],
    [4, 1, -2, -1, 2],
    [2, 5, 1, -2, 3],
    [5, 3, 2, -1, 2],
  ],
];
// R, r, c, d, K for K·(R^r)^((cx + d)/r)
const ROOTS = [
  [2, 3, 1, 4, 1],
  [3, 2, 1, 3, 1],
  [2, 2, 3, -2, 5],
  [5, 2, 1, -1, 1],
  [3, 3, 2, 1, 2],
  [2, 4, 3, 1, 1],
  [2, 3, 2, -1, 6],
  [10, 2, 1, 3, 4],
  [3, 4, 1, 2, 1],
  [2, 5, 3, 2, 3],
  [7, 2, 1, -1, 2],
  [4, 3, 1, 2, 1],
];
// B, m, h, A, T for B^h·(B^m)^x and A²·(T²)^x
const REVERSED = [
  [2, 3, 4, 5, 3],
  [3, 2, -1, 4, 5],
  [6, 2, 1, 7, 2],
  [5, 2, -2, 3, 4],
  [2, 5, -3, 6, 7],
  [10, 3, 2, 2, 6],
  [3, 4, 2, 8, 5],
  [7, 2, -1, 9, 3],
  [2, 4, 5, 10, 4],
  [4, 3, -2, 5, 6],
  [2, 6, -1, 11, 2],
  [5, 3, 1, 12, 7],
];
// K, B, h, c for K·B^(x + h) and K·B^(cx)
const MOVES = [
  [3, 2, 4, 3],
  [9, 3, -2, 2],
  [2, 5, 2, 3],
  [24, 2, -3, 5],
  [7, 3, 3, 4],
  [6, 4, -1, 2],
  [5, 10, 2, 3],
  [40, 2, -4, 6],
  [2, 3, 1, 3],
  [50, 5, -2, 2],
  [3, 6, 2, 3],
  [12, 4, -2, 4],
];
const form = "in the form a · b^x";

const standardForm = rotate(
  (i) => {
    const [K, B, c, d, n] = at(PRODUCTS, i);
    return q(
      `Write f(x) = ${scaled(K, power(show(B), linear(c, d)))} ${form}. Then find the factor that multiplies the output when the input increases by ${n} units. ${EXACT}`,
      [
        ["Initial value a", K * B ** d],
        ["Base b", B ** c],
        [`Output factor for an input increase of ${n} units`, B ** (c * n)],
      ],
      "Write the exponent as a sum. Make a separate power for the constant. Then use the power of a power for the part with x.",
    );
  },
  (i) => {
    const [p, r, c, d, n] = at(QUOTIENTS, i);
    return q(
      `Write g(x) = ${power(ratio(p, r), linear(c, d))} ${form}. Then find the factor that multiplies the output when the input increases by ${n} units. ${EXACT}`,
      [
        ["Initial value a", (p / r) ** d],
        ["Base b", (p / r) ** c],
        [`Output factor for an input increase of ${n} units`, (p / r) ** (c * n)],
      ],
      "Separate the power of the constant from the power with x. A negative exponent gives a reciprocal.",
    );
  },
  (i) => {
    const [R, r, c, d, K] = at(ROOTS, i);
    return q(
      `Write p(x) = ${scaled(K, power(show(R ** r), `(${linear(c, d)})/${r}`))} ${form}. First write the base ${R ** r} as a power with the exponent ${r}. ${EXACT}`,
      [
        [`Positive number N with N^${r} = ${R ** r}`, R],
        ["Initial value a", K * R ** d],
        ["Base b", R ** c],
      ],
      "Replace the base with the smaller number and its exponent. Multiply the exponents. Then separate the constant power.",
    );
  },
  (i) => {
    const [B, m, h, A, T] = at(REVERSED, i);
    const first = h > 0 ? show(B ** h) : `(1/${show(B ** -h)})`;
    return q(
      `Use equivalent forms. 1. Write f(x) = ${first} · ${show(B ** m)}^x as one power ${B}^(kx + h). 2. Write g(x) = ${A * A} · ${T * T}^x as the square (A · B^x)², with A > 0 and B > 0.`,
      [
        ["Part 1: k", m],
        ["Part 1: h", h],
        ["Part 2: A", A],
        ["Part 2: B", T],
      ],
      `In part 1, write each number as a power of ${B}. In part 2, use the power of a product. The exponent 2 applies to each factor.`,
    );
  },
  (i) => {
    const [K, B, h, c] = at(MOVES, i);
    const g = scaled(K, `${B}^x`);
    return q(
      `The graph of g(x) = ${g} moves ${Math.abs(h)} ${Math.abs(h) === 1 ? "unit" : "units"} to the ${h > 0 ? "left" : "right"}. The new rule is f(x) = ${scaled(K, power(show(B), linear(1, h)))}. A vertical dilation of g also gives the graph of f. A horizontal dilation of g gives the rule p(x) = ${scaled(K, power(show(B), `${c}x`))}. ${EXACT}`,
      [
        ["Factor k of the vertical dilation, if f(x) = k · g(x)", B ** h],
        [`Number a, if f(x) = a · ${B}^x`, K * B ** h],
        [`Base b, if p(x) = ${K} · b^x`, B ** c],
      ],
      "Write the power with a sum in the exponent as a product of two powers. Compare the result with g.",
    );
  },
);

// ---------- 952: exponential models ----------

// a, p, r, c for a·(p/r)^x + c
const HIDDEN = [
  [64, 1, 2, -1],
  [6, 2, 1, 1],
  [81, 1, 3, 4],
  [5, 3, 1, -2],
  [16, 3, 2, 7],
  [48, 1, 2, 5],
  [3, 4, 1, -6],
  [81, 2, 3, 10],
  [2, 5, 1, 3],
  [160, 1, 2, -8],
  [625, 3, 5, 20],
  [32, 5, 2, -12],
];
// room, first difference, p, r, first time, step, k. The difference changes by p/r in each step.
const ROOMS = [
  [18, 36, 1, 2, 2, 2, 3],
  [25, -32, 1, 2, 3, 3, 4],
  [20, 54, 1, 3, 1, 1, 3],
  [22, 81, 2, 3, 5, 5, 3],
  [24, -16, 1, 2, 2, 2, 3],
  [16, 48, 3, 4, 4, 4, 3],
  [15, 45, 3, 5, 3, 3, 3],
  [23, -27, 2, 3, 4, 4, 3],
  [19, 32, 1, 2, 10, 10, 4],
  [21, 60, 1, 2, 6, 6, 4],
  [26, 81, 1, 3, 8, 8, 3],
  [17, 50, 2, 5, 5, 5, 3],
];
// a, p, r, first time, second time
const TWO_TIMES = [
  [100, 2, 1, 1, 4],
  [135, 2, 3, 1, 3],
  [48, 3, 2, 1, 4],
  [320, 1, 2, 2, 5],
  [500, 6, 5, 1, 3],
  [1000, 4, 5, 1, 3],
  [7, 3, 1, 2, 4],
  [243, 2, 3, 1, 4],
  [64, 5, 4, 1, 3],
  [625, 3, 5, 1, 3],
  [5, 4, 1, 1, 3],
  [256, 3, 4, 1, 3],
];
const UNITS: [
  start: number,
  percent: number,
  text: string,
  unit: string,
  small: string,
  parts: number,
  count: number,
][] = [
  [39645, -17, "A car costs $39,645 and loses 17% of its value", "year", "months", 12, 30],
  [50, 13, "A deer herd has 50 animals and grows 13%", "year", "months", 12, 42],
  [1391, 7, "A video has 1,391 viewers and the number grows 7%", "minute", "seconds", 60, 150],
  [8200, 6.5, "A town has 8,200 people and grows 6.5%", "year", "quarters", 4, 18],
  [960, -12, "A pond holds 960 liters and loses 12% of its water", "week", "days", 7, 25],
  [240, 45, "A culture has 240 cells and grows 45%", "day", "hours", 24, 60],
  [15400, -9, "A boat costs $15,400 and loses 9% of its value", "year", "months", 12, 20],
  [3100, 18, "A site has 3,100 users and the number grows 18%", "week", "days", 7, 24],
  [720, -30, "A sample has 720 active atoms and loses 30% of them", "hour", "minutes", 60, 95],
  [2600, 4.2, "An account holds $2,600 and grows 4.2%", "year", "quarters", 4, 27],
  [5400, -22, "A lake has 5,400 fish and loses 22% of them", "year", "months", 12, 17],
  [310, 60, "A plant patch covers 310 square meters and grows 60%", "month", "days", 30, 47],
];
const FACTOR_TIMES: [
  text: string,
  start: number,
  factor: number,
  change: string,
  every: number,
  unit: string,
  time: number,
][] = [
  ["The number of bacteria in a culture", 170, 2, "doubles", 3, "hour", 7],
  ["The milligrams of a medicine in the body", 480, 1 / 2, "falls to one half", 5, "hour", 8],
  ["The number of people in a town", 6200, 2, "doubles", 28, "year", 10],
  ["The grams of a substance in a sample", 950, 1 / 3, "falls to one third", 9, "day", 4],
  ["The number of insects in a field", 140, 3, "triples", 4, "week", 6],
  ["The number of fish in a lake", 3700, 1 / 2, "falls to one half", 11, "year", 6],
  ["The number of users of an app", 860, 4, "becomes 4 times as large", 7, "month", 5],
  ["The liters of fuel in a tank", 1260, 1 / 4, "falls to one quarter", 6, "hour", 5],
  ["The number of yeast cells in a dish", 750, 5, "becomes 5 times as large", 8, "hour", 3],
  ["The millivolts across a part", 5400, 1 / 3, "falls to one third", 4, "second", 7],
  ["The number of trees in a forest", 2300, 2, "doubles", 19, "year", 12],
  ["The number of active atoms in a sample", 8100, 1 / 2, "falls to one half", 13, "minute", 20],
];

const exponentialModels = rotate(
  (i) => {
    const [a, p, r, c] = at(HIDDEN, i);
    const f = (x: number) => (a * p ** x) / r ** x + c;
    return q(
      `For x = 0, 1, 2, 3 and 4, the outputs f(x) are ${list([0, 1, 2, 3, 4].map(f))}, in that order. The outputs do not have a constant ratio. If you subtract one number c from each output, the results have a constant ratio. Write the model f(x) = a · b^x + c. ${EXACT}`,
      [
        ["Number c (it can be negative)", c],
        ["Number a", a],
        ["Base b", p / r],
        ["Output f(5)", f(5)],
      ],
      "Find the differences between consecutive outputs. Subtraction of c does not change them. Their ratio is also b. Then find the number c that gives this ratio.",
    );
  },
  (i) => {
    const [room, d, p, r, start, step, k] = at(ROOMS, i);
    const f = (n: number) => room + (d * p ** n) / r ** n;
    const target = f(k);
    const thing = d > 0 ? "A hot metal part cools" : "A cold bottle becomes warmer";
    return q(
      `${thing} in a room at ${room} °C. Its temperature is ${show(f(0))} °C at minute ${start} and ${show(f(2))} °C at minute ${start + 2 * step}. Use the model T(t) = ${room} + a · b^t, with b > 0. The difference from the room temperature changes by the same factor in equal times. ${EXACT}`,
      [
        [
          `Factor for the temperature difference in ${step} ${step === 1 ? "minute" : "minutes"}`,
          p / r,
        ],
        ["Number a (it can be negative)", (d * r) / p],
        [`Temperature at minute ${start + step}, in °C`, f(1)],
        [`Time t when the temperature is ${show(target)} °C, in minutes`, start + k * step],
      ],
      "Subtract the room temperature from each temperature first. Find the factor between the two differences. Then divide the time into equal steps.",
    );
  },
  (i) => {
    const [a, p, r, t1, t2] = at(TWO_TIMES, i);
    const f = (t: number) => (a * p ** t) / r ** t;
    const thing = p > r ? "A culture has" : "A patient has";
    const unit = p > r ? "cells" : "milligrams of a medicine in the body";
    return q(
      `${thing} ${show(f(t1))} ${unit} at t = ${t1} ${t1 === 1 ? "hour" : "hours"} and ${show(f(t2))} ${unit} at t = ${t2} hours. The amount changes by the same factor each hour. Write the model A(t) = a · b^t, with b > 0. ${FRACTION}`,
      [
        ["Number a (exact)", a],
        ["Base b (exact)", p / r],
        [`Amount at t = ${t2 + 1} hours (exact)`, f(t2 + 1)],
        [
          "Percent change each hour, to one decimal place (negative for a decrease)",
          round((p / r - 1) * 100, 1),
        ],
      ],
      "Write one equation for each point. Divide the second equation by the first. This removes a and leaves a power of b.",
    );
  },
  (i) => {
    const [start, percent, text, unit, small, parts, count] = at(UNITS, i);
    const b = 1 + percent / 100;
    return q(
      `${text} each ${unit}. Model the amount at first with time in ${unit}s. Then write the same model with time m in ${small}: A(m) = a · k^m. One ${unit} has ${parts} ${small}. ${LAST}`,
      [
        [`Factor for one ${unit}`, round(b, 4)],
        [
          `Factor k for one ${small.slice(0, -1)}, to five decimal places`,
          round(b ** (1 / parts), 5),
        ],
        [
          `Amount after ${count} ${small}, to the nearest whole number`,
          Math.round(start * b ** (count / parts)),
        ],
      ],
      `Find the factor from the percent change. The factor k must give the factor for one ${unit} when you multiply by it ${parts} times.`,
    );
  },
  (i) => {
    const [text, start, factor, change, every, unit, time] = at(FACTOR_TIMES, i);
    const b = factor ** (1 / every);
    return q(
      `${text} is ${show(start)} at the start. It ${change} every ${every} ${unit}s. Write the model N(t) = a · b^t, with t in ${unit}s. ${LAST}`,
      [
        ["Number a", start],
        ["Base b, to four decimal places", round(b, 4)],
        [
          `Percent change each ${unit}, to one decimal place (negative for a decrease)`,
          round((b - 1) * 100, 1),
        ],
        [
          `Value of N(${time}), to the nearest whole number`,
          Math.round(start * factor ** (time / every)),
        ],
      ],
      `The base b is the factor for one ${unit}. If you multiply by b ${every} times, you must get the factor for ${every} ${unit}s.`,
    );
  },
);

// ---------- 953: three model families ----------

type Situation = [subject: string, unit: string, input: string];
const RISING_THINGS: Situation[] = [
  ["The area of a plant patch", "square meters", "weeks"],
  ["The paint for a wall with extra panels", "liters", "panels"],
  ["The mass of a crystal", "grams", "days"],
  ["The height of water in a tank", "centimeters", "minutes"],
  ["The cost of a machine part", "dollars", "years"],
];
const FALLING_THINGS: Situation[] = [
  ["The mass of an ice block", "grams", "hours"],
  ["The height of water in a tank with a leak", "centimeters", "minutes"],
  ["The value of a used machine", "dollars", "years"],
  ["The amount of fuel in a tank", "liters", "days"],
  ["The brightness of a lamp", "units", "meters"],
];
const GROWING = [
  [24, 35, 54],
  [12, 20, 48],
  [9, 14, 25],
  [32, 42, 50],
  [20, 28, 45],
  [16, 21, 36],
  [5, 12, 45],
  [25, 32, 49],
  [10, 21, 40],
  [45, 61, 80],
  [50, 62, 72],
  [36, 40, 49],
  [3, 10, 27],
  [7, 12, 28],
  [100, 118, 144],
];
const FALLING = [
  [48, 28, 12],
  [90, 61, 40],
  [100, 83, 64],
  [64, 45, 36],
  [75, 50, 27],
  [36, 20, 9],
  [81, 50, 36],
  [50, 40, 32],
  [98, 70, 50],
  [80, 44, 20],
  [144, 120, 100],
  [27, 11, 3],
  [125, 98, 80],
  [200, 165, 128],
  [72, 47, 32],
];
const WIDE = [
  [5, 30, 80],
  [81, 180, 256],
  [80, 35, 5],
  [16, 40, 81],
  [256, 400, 625],
  [243, 120, 48],
  [32, 65, 162],
  [3, 14, 48],
  [625, 420, 256],
  [48, 100, 243],
  [162, 90, 32],
  [7, 40, 112],
  [96, 30, 6],
  [2, 30, 162],
  [1250, 850, 512],
];
const LATER_START = [
  [6, 54],
  [12, 27],
  [40, 10],
  [20, 45],
  [90, 40],
  [8, 50],
  [100, 64],
  [18, 32],
  [72, 50],
  [10, 90],
  [45, 20],
  [75, 108],
  [63, 28],
  [50, 98],
  [24, 96],
];
/** Factors that are fractions, so that 5/3 is an exact key. */
const FACTORS = [1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((r) =>
  [1, 2, 3, 4, 5, 6, 7, 8, 9].map((p) => p / r),
);
const exact = (x: number) => FACTORS.find((f) => Math.abs(f - x) < 1e-7) ?? x;
const threeModels = (rows: number[][], step: number) => (i: number) => {
  const [y0, y1, y2] = at(rows, i);
  const [subject, unit, input] = at(y2 > y0 ? RISING_THINGS : FALLING_THINGS, i + step);
  const a = (y2 - 2 * y1 + y0) / (2 * step * step);
  return q(
    `${subject} is ${y0}, ${y1} and ${y2} ${unit} at x = 0, ${step} and ${2 * step} ${input}. Construct three models. Put the line L(x) = ${y0} + mx and the exponential model E(x) = ${y0} · k^x through the first and last points. Put the quadratic Q(x) = ${y0} + bx + ax² through all three points. Use k > 0. ${EXACT}`,
    [
      ["Slope m of the line", (y2 - y0) / (2 * step)],
      ["Factor k of the exponential model", exact((y2 / y0) ** (1 / (2 * step)))],
      ["Coefficient a of x² in the quadratic", a],
      ["Coefficient b of x in the quadratic", (y1 - y0) / step - a * step],
    ],
    `For k, write an equation with the last point and isolate the power. For the quadratic, substitute x = ${step} and x = ${2 * step}. This gives two equations for a and b.`,
  );
};
const dataModels = rotate(
  threeModels(GROWING, 1),
  threeModels(FALLING, 1),
  threeModels(WIDE, 2),
  (i) => {
    const [y1, y3] = at(LATER_START, i);
    const [subject, unit, input] = at(y3 > y1 ? RISING_THINGS : FALLING_THINGS, i + 3);
    const [m, k] = [(y3 - y1) / 2, exact(Math.sqrt(y3 / y1))];
    return q(
      `${subject} is ${y1} ${unit} at x = 1 and ${y3} ${unit} at x = 3 ${input}. There is no measurement at x = 0. Construct the line L(x) = mx + c and the exponential model E(x) = a · k^x through both points. Use k > 0. ${EXACT}`,
      [
        ["Slope m of the line", m],
        ["Constant c of the line", y1 - m],
        ["Factor k of the exponential model", k],
        ["Number a of the exponential model", y1 / k],
      ],
      "The input increases by 2 from the first point to the second point. Find the rate and the factor for one unit. Then go back one unit from x = 1.",
    );
  },
);

// ---------- 954: residual analysis ----------

// c, m, p, r for L(t) = c + mt and E(t) = c·(p/r)^t
const RIVALS = [
  [4, 4, 2, 1],
  [16, 14, 3, 2],
  [64, -12, 1, 2],
  [5, 9, 2, 1],
  [32, 20, 3, 2],
  [96, -20, 1, 2],
  [10, 30, 2, 1],
];
const ERRORS = [
  [0.3, -0.4, 0.2],
  [-0.6, 0.1, 0.5],
  [0.4, 0.7, -0.3],
  [-0.2, -0.5, 0.8],
];
const SCATTERED = [
  [2, -3, 1, 3, -2, -1],
  [-1, 2, 3, -2, 1, -3],
  [3, -1, -2, 2, -3, 1],
  [-2, 1, -1, 3, -3, 2],
  [1, 3, -2, -1, 2, -3],
];
const BENT = [
  [4, 1, -2, -3, 0, 5],
  [-5, -1, 3, 2, 1, -4],
  [6, 2, -1, -4, -2, 4],
  [-3, 0, 2, 4, 1, -5],
];
const ONE_SIDE = [
  [1, 2, 4, 7, 11, 16],
  [-2, -3, -5, -8, -12, -17],
  [1, 3, 5, 8, 13, 19],
  [-1, -3, -6, -9, -13, -18],
];
const NO_PATTERN = "No clear pattern around 0";
const CURVE = "Curved pattern around 0";
const SAME_SIDE = "Same sign, and farther from 0 at larger inputs";
// c, b, a for c + bx + ax², and the first of four inputs
const ORDERS = [
  [16, 4.5, 0, 3],
  [4, 2, 0.5, 2],
  [12, 6, 0, 1],
  [8, 3, 1, 3],
  [20, 2.5, 0.5, 2],
];
const ORDER_ERRORS = [
  [0.4, 0, 0.6, -0.2],
  [-0.5, 0.2, 0, 0.7],
  [0, -0.6, 0.3, -0.8],
];
const RESULTS = [
  "Shortage: the job needs more than the order",
  "Spare material: the job needs less than the order",
  "The order is exactly correct",
];
// c, p, r, capacity
const TANKS = [
  [4, 2, 1, 150],
  [16, 3, 2, 200],
  [3, 2, 1, 400],
  [32, 3, 2, 250],
  [2, 3, 1, 1500],
];
const INSIDE = "Between measured minutes, below the capacity";
const OUTSIDE = "After the measured minutes, below the capacity";
const ABOVE = "Above the capacity, so it is not possible";

const residualAnalysis = rotate(
  (i) => {
    const [c, m, p, r] = at(RIVALS, i);
    const linearWins = i % 2 === 1;
    const errors = at(ERRORS, i);
    const xs = [2, 3, 4];
    const L = (t: number) => c + m * t;
    const E = (t: number) => (c * p ** t) / r ** t;
    const seen = xs.map((t, k) => round((linearWins ? L : E)(t) + errors[k], 1));
    const [first, second] = [L, E].map((f) => xs.map((t, k) => round(seen[k] - f(t), 4)));
    const worst = (list: number[]) => Math.max(...list.map(Math.abs));
    const show1 = at([0, 1, 2], i);
    const show2 = at([1, 2, 0], i);
    return q(
      `Two models predict the liters in a tank after t minutes: L(t) = ${sum([c, ""], [m, "t"])} and E(t) = ${c} · ${power(ratio(p, r), "t")}. The measured amounts are ${list(seen)} liters at minutes 2, 3 and 4. Find all residuals (measured minus predicted). Then compare the largest absolute errors.`,
      [
        [`Residual of L at minute ${xs[show1]}`, first[show1]],
        [`Residual of E at minute ${xs[show2]}`, second[show2]],
        ["Largest absolute error of L", worst(first)],
        ["Largest absolute error of E", worst(second)],
        choice(
          "Model with the smaller largest absolute error",
          linearWins ? "L" : "E",
          linearWins ? "E" : "L",
        ),
      ],
      "Evaluate each model at each minute. Subtract the prediction from the measured amount. For the error size, use the absolute value.",
    );
  },
  (i) => {
    const size = at([0.1, 0.2, 0.5, 0.3, 0.4], i);
    const side = at(ONE_SIDE, i);
    const lists = [at(SCATTERED, i), at(BENT, i), side].map((l) =>
      l.map((v) => round(v * size, 1)),
    );
    const names = [NO_PATTERN, CURVE, SAME_SIDE];
    // The order of the three patterns changes with i.
    const order = at(
      [
        [0, 1, 2],
        [1, 2, 0],
        [2, 0, 1],
        [0, 2, 1],
        [2, 1, 0],
        [1, 0, 2],
      ],
      i,
    );
    return q(
      `Three models A, B and C predict the same data at x = 1, 2, 3, 4, 5 and 6. The residuals (measured minus predicted) are, in order: ${order.map((k, j) => `Model ${"ABC"[j]}: ${list(lists[k])}`).join(". ")}. Plot each set of residuals against x. Describe each plot. Then decide which model the plots support.`,
      [
        ...order.map((k, j): Field => [`Pattern for model ${"ABC"[j]}`, names[k], names]),
        ["Largest absolute error of the supported model", Math.max(...lists[0].map(Math.abs))],
        choice(
          "Predictions of the model with residuals on one side of 0",
          side[0] > 0 ? "Too low at each input" : "Too high at each input",
          side[0] > 0 ? "Too high at each input" : "Too low at each input",
          "Exact at each input",
        ),
      ],
      "Follow the signs from left to right. A good model has small residuals on both sides of 0 without a clear shape.",
    );
  },
  (i) => {
    const [c, b, a, start] = at(ORDERS, i);
    const errors = at(ORDER_ERRORS, i);
    const xs = [0, 1, 2, 3].map((k) => start + k);
    const f = (x: number) => c + b * x + a * x * x;
    const needs = xs.map((x, k) => round(f(x) + errors[k], 1));
    const residuals = xs.map((x, k) => round(needs[k] - f(x), 4));
    // Shortage, spare material and an exact order change from question to question.
    const result = (i + Math.floor(i / 3)) % 3;
    const signs = residuals.map((v) => (v > 0 ? 0 : v < 0 ? 1 : 2));
    const spot = at(
      [0, 1, 2, 3].filter((k) => signs[k] === result),
      Math.floor(i / 2),
    );
    return q(
      `The model M(x) = ${sum([c, ""], [b, "x"], [a, "x²"])} predicts the liters of paint for x extra panels. For x = ${xs.join(", ")}, the jobs use ${list(needs)} liters. A crew orders exactly the predicted amount for each job. Validate the model with the residuals (used minus predicted).`,
      [
        [`Residual at x = ${xs[spot]}, in liters`, residuals[spot]],
        [`Result of the order at x = ${xs[spot]}`, RESULTS[result], RESULTS],
        ["Number of these four jobs with a shortage", residuals.filter((v) => v > 0).length],
        ["Largest absolute error, in liters", Math.max(...residuals.map(Math.abs))],
      ],
      "Find the predicted amount for each job. Subtract it from the used amount. Then decide what the sign means for the crew.",
    );
  },
  (i) => {
    const [c, p, r, capacity] = at(TANKS, i);
    const E = (t: number) => (c * p ** t) / r ** t;
    const errors = at(ERRORS, i + 1);
    const seen = [1, 2, 4].map((t, k) => round(E(t) + errors[k], 1));
    let last = 0;
    while (E(last + 1) <= capacity) last++;
    const asked = i % 3 === 0 ? 3 : i % 3 === 1 ? last : last + 1;
    const status = E(asked) > capacity ? ABOVE : asked < 4 ? INSIDE : OUTSIDE;
    return q(
      `The model E(t) = ${c} · ${power(ratio(p, r), "t")} predicts the liters in a tank after t minutes. The measured amounts are ${list(seen)} liters at minutes 1, 2 and 4. The tank holds at most ${capacity} liters. Check the model against the data and the context.`,
      [
        [
          "Largest absolute error at the measured minutes, in liters",
          Math.max(...seen.map((y, k) => round(Math.abs(y - E([1, 2, 4][k])), 4))),
        ],
        [`Prediction E(${asked}), in liters (exact)`, E(asked)],
        ["Last whole minute with a prediction that the tank can hold", last],
        [`Prediction for minute ${asked}`, status, [INSIDE, OUTSIDE, ABOVE]],
      ],
      "Compare each measured amount with its prediction. Then evaluate the model minute by minute and compare the results with the tank.",
    );
  },
);

// ---------- 955: compositions ----------

// m, n, p, s, input for f(x) = mx + n and g(x) = x² + px + s
const LINE_AND_SQUARE = [
  [4, -5, -2, 4, 3],
  [3, 2, 5, -1, -2],
  [-2, 3, 4, 1, 2],
  [5, -1, -3, 2, 4],
  [2, 7, -4, -3, -1],
  [-3, 1, 2, 6, 3],
  [6, -2, 1, -5, 2],
  [-1, 4, -6, 3, 5],
  [3, -4, 0, 7, -3],
  [-4, 2, 3, -2, -1],
  [2, -9, 6, 5, 1],
  [7, 1, -1, 3, 2],
];
// c, s, d, sign for f(x) = x² − c with x ≥ s, and g(x) = d + sign·x
const LIMITED = [
  [2, 0, 3, -1],
  [5, 1, 4, 1],
  [-3, 2, 6, -1],
  [7, 0, -2, 1],
  [1, -1, 5, -1],
  [4, 3, 1, 1],
  [-6, 0, 7, -1],
  [9, -2, -4, 1],
  [3, 4, 9, -1],
  [-1, 1, -5, 1],
  [8, 2, 3, -1],
  [6, -3, 2, 1],
  [-2, 2, 4, 1],
  [-5, 0, -7, -1],
  [7, 0, 4, 1],
  [-9, 4, 7, -1],
  [5, 3, 7, 1],
  [9, 0, 4, -1],
  [-7, 4, -1, 1],
  [-9, 1, 8, -1],
];
// m, n, b, c for (√(mx + n))² + b√(mx + n) + c
const WITH_ROOT = [
  [3, 1, 4, 5],
  [2, 3, -5, 1],
  [-2, 7, 3, -4],
  [5, -1, 2, 6],
  [-3, 10, -4, 2],
  [4, 5, 6, -3],
  [-1, 6, -2, 8],
  [6, -5, 7, -1],
  [-5, 11, 5, 3],
  [2, -9, -3, 4],
  [-4, 13, 1, -6],
  [7, 2, -6, 9],
  [3, -1, -5, -6],
  [-6, 12, -6, 2],
  [7, -3, 3, -4],
  [2, -7, 2, -7],
  [4, -3, -4, 6],
  [4, 9, 1, 1],
  [3, 6, 2, -2],
  [-3, 7, 4, -6],
];
const F_TABLES = ["35124", "42531", "25413", "51342", "23154", "54213"];
const G_TABLES = ["41352", "53214", "31542", "24135", "45321", "12453", "52413"];
// K, B, a, b, input for h(x) = K·B^x and k(x) = a − bx
const GROWTH_CHAINS = [
  [3, 2, 3, 2, 2],
  [2, 3, 5, 3, 2],
  [4, 2, 1, 1, 3],
  [2, 4, 7, 4, 2],
  [5, 2, 4, 3, 1],
  [2, 5, 1, 2, 1],
  [3, 4, 6, 2, 4],
  [6, 2, 5, 2, 4],
  [2, 6, 3, 1, 1],
  [4, 3, 2, 3, 1],
  [3, 5, 8, 3, 3],
  [2, 10, 5, 1, 7],
  [4, 4, 4, 3, 1],
  [3, 5, 2, 2, 1],
  [2, 2, 6, 2, 4],
  [7, 3, 2, 2, 1],
  [4, 4, 6, 1, 4],
  [3, 2, 1, 2, 2],
  [3, 3, 8, 4, 2],
  [4, 5, 4, 1, 2],
];

const compositions = rotate(
  (i) => {
    const [m, n, p, s] = at(LINE_AND_SQUARE, i);
    const lineInside = (i + Math.floor(i / 12)) % 2 === 0;
    return q(
      `Let f(x) = ${linear(m, n)} and g(x) = ${sum([1, "x²"], [p, "x"], [s, ""])}. 1. Write ${lineInside ? "g(f(x))" : "f(g(x))"} as Ax² + Bx + C. 2. Write the composition in the other order. Give its x-coefficient and its constant term.`,
      [
        ["A", lineInside ? m * m : m],
        ["B", lineInside ? 2 * m * n + p * m : m * p],
        ["C", lineInside ? n * n + p * n + s : m * s + n],
        ["Other order: coefficient of x", lineInside ? m * p : 2 * m * n + p * m],
        ["Other order: constant term", lineInside ? m * s + n : n * n + p * n + s],
      ],
      "Find the inner function first. Replace each x in the outer rule with the full inner expression. Put this expression in parentheses.",
    );
  },
  (i) => {
    const [c, s, d, sign] = at(LIMITED, i);
    const limit = (s - d) * sign;
    const rules = [`x ≥ ${show(limit)}`, `x ≤ ${show(limit)}`, `x ≥ ${show(s)}`, `x ≤ ${show(s)}`];
    const all = [...new Set([...rules, "All real numbers", `x ≥ ${show(d + 11)}`])].slice(0, 5);
    const options = all.map((_, k) => at(all, i + k));
    return q(
      `Let f(x) = ${sum([1, "x²"], [-c, ""])}, but only for x ≥ ${show(s)}. Let g(x) = ${sign > 0 ? linear(1, d) : `${show(d)} − x`} for all real x. Find both compositions and their domains.`,
      [
        ["Coefficient of x in f(g(x)) after you expand it", 2 * d * sign],
        ["Constant term of f(g(x)) after you expand it", d * d - c],
        ["Domain of f(g(x))", sign > 0 ? rules[0] : rules[1], options],
        ["Constant term of g(f(x))", d - sign * c],
        ["Domain of g(f(x))", rules[2], options],
      ],
      "The input of the outer function must be in its domain. For f(g(x)), write a condition for the full output of g.",
    );
  },
  (i) => {
    const [m, n, b, c] = at(WITH_ROOT, i);
    const inside = m > 0 ? linear(m, n) : `${n} − ${term(-m, "x")}`;
    return q(
      `Let k(x) = ${sum([1, "x²"], [b, "x"], [c, ""])} and p(x) = √(${inside}). Write k(p(x)) as Ax + B√(${inside}) + C. The domain is all x that are ${m > 0 ? "greater than or equal to" : "less than or equal to"} a number D. ${FRACTION}`,
      [
        ["A", m],
        ["B", b],
        ["C", n + c],
        ["D", -n / m],
      ],
      "Replace each x in k with the square root. The square of the root removes the root. The expression below the root sign must not be negative.",
    );
  },
);
const compositionValues = rotate(
  (i) => {
    const [m, n, p, s, r] = at(LINE_AND_SQUARE, i + 3);
    const f = (x: number) => m * x + n;
    const g = (x: number) => x * x + p * x + s;
    const w = i < 12 ? r : -r - 1;
    return q(
      `Let f(x) = ${linear(m, n)} and g(x) = ${sum([1, "x²"], [p, "x"], [s, ""])}. Evaluate each composition at the given input.`,
      [
        [`f(g(${show(w)}))`, f(g(w))],
        [`g(f(${show(w)}))`, g(f(w))],
        [`f(f(${show(w)}))`, f(f(w))],
      ],
      "Calculate the inner function first. Then put its output in the outer function. The order of the functions is important.",
    );
  },
  (i) => {
    const f = (x: number) => Number(at(F_TABLES, i)[x - 1]);
    const g = (x: number) => Number(at(G_TABLES, i)[x - 1]);
    const [a, b, c, d] = [0, 2, 3, 1].map((k) => ((i + k) % 5) + 1);
    const row = (h: (x: number) => number) => [1, 2, 3, 4, 5].map(h).join(", ");
    return q(
      `A table gives two functions at x = 1, 2, 3, 4 and 5. The outputs f(x) are ${row(f)}, in that order. The outputs g(x) are ${row(g)}, in that order. Evaluate each composition.`,
      [
        [`f(g(${a}))`, f(g(a))],
        [`g(f(${b}))`, g(f(b))],
        [`f(f(${c}))`, f(f(c))],
        [`(g ∘ f ∘ g)(${d})`, g(f(g(d)))],
      ],
      "Start with the function next to the input. Its output is the input of the next function. Read the correct row at each step.",
    );
  },
  (i) => {
    const [K, B, a, b, r] = at(GROWTH_CHAINS, i);
    const h = (x: number) => K * B ** x;
    const k = (x: number) => a - b * x;
    const [m, n] = [at([4, 3, -2, 5], i), at([-5, 2, 7], i)];
    const g = (x: number) => x * x + m * x;
    const w = at([1, 2, -1, 3, 0], i);
    return q(
      `Let h(x) = ${K} · ${B}^x, k(x) = ${a} − ${term(b, "x")}, g(x) = ${sum([1, "x²"], [m, "x"])} and f(x) = ${linear(3, n)}. Evaluate each composition. ${EXACT}`,
      [
        [`h(k(${r}))`, h(k(r))],
        ["h(h(0))", h(h(0))],
        [`(f ∘ g ∘ k)(${show(w)})`, 3 * g(k(w)) + n],
      ],
      "Work from the inside to the outside. For three functions, start with the function on the right.",
    );
  },
);

// ---------- 956: decomposition ----------

// A, m, n, even exponent, C, input for A(mx + n)^e + C
const OUTER_POWERS = [
  [4, 2, 5, 6, -3, -2],
  [1, 3, -4, 4, 7, 2],
  [-2, 5, 1, 8, 3, 0],
  [3, 4, -7, 10, -1, 2],
  [5, 2, -3, 4, 2, 1],
  [-1, 7, 6, 6, 9, -1],
  [2, 3, 8, 12, -5, -3],
  [6, 5, -9, 4, 1, 2],
  [-3, 2, 9, 10, 4, -5],
  [7, 6, -5, 8, -2, 1],
  [2, 4, 3, 6, 11, -1],
  [-5, 3, -10, 4, 6, 3],
  [8, 2, 1, 14, -9, 0],
  [3, 7, -8, 6, 5, 1],
  [-4, 5, 12, 4, -7, -2],
];
// K, n, m, s for K/√(n + mx) and the outer rule K/√(x + s)
const ROOT_BELOW = [
  [1, 5, -2, 0],
  [3, -7, 4, 2],
  [2, 9, -4, 3],
  [1, 1, 3, -4],
  [5, 8, -3, 1],
  [4, -5, 2, 6],
  [1, 11, -5, -2],
  [7, 6, 5, 1],
  [2, -3, -4, 5],
  [6, 10, 7, -3],
  [3, 13, -6, 4],
  [1, -9, 8, -1],
  [8, 4, -7, 9],
  [5, 2, 9, 7],
  [9, -1, -3, -6],
];
/** A, B, C of the outer rule, a number for the inner rule, and the input. */
const HIDDEN_SQUARES = [
  [3, -5, 1, 2, 3],
  [2, -5, 4, 3, 2],
  [1, 6, -7, 3, 9],
  [2, 3, -4, 5, 1],
  [1, -7, 6, 3, 2],
  [5, 2, -1, 2, 2],
  [4, -3, 5, 5, 2],
  [3, -1, 2, -2, 4],
  [2, 7, -3, 5, 1],
  [1, -4, 8, 3, -1],
  [3, 5, -6, 2, 4],
  [1, -9, 3, 4, -2],
  [4, -11, 2, 2, 16],
  [6, -7, 9, 4, 1],
  [5, -8, 3, 2, 2],
];
// K, m, n, c, input for K/(mx + n) + c
const RECIPROCALS = [
  [5, 3, -6, 2, 3],
  [4, 2, 7, -3, 1],
  [9, 5, -2, 4, 1],
  [2, 4, -10, 5, 3],
  [7, 6, 9, -1, -1],
  [3, 2, -5, 8, 4],
  [8, 7, 4, -6, 0],
  [6, 3, 8, 3, -2],
  [10, 4, -3, -7, 2],
  [2, 5, 15, 9, -1],
  [12, 8, -4, -5, 2],
  [5, 9, 6, 7, 0],
  [3, 10, -7, -2, 1],
  [4, 6, 15, 6, -2],
  [11, 2, -9, -8, 1],
];
const SIDES = [
  "Less than the boundary number",
  "Less than or equal to the boundary number",
  "Greater than the boundary number",
  "Greater than or equal to the boundary number",
];

const decompositions = rotate(
  (i) => {
    const [A, m, n, e, C, t] = at(OUTER_POWERS, i);
    const inner = linear(m, n);
    const H = (inside: string, exponent: string) =>
      `${term(A, `(${inside})^${exponent}`)}${plus(C)}`;
    return q(
      `Write H(x) = ${H(inner, String(e))} as f(g(x)) in three ways. 1. The inner function is g(x) = ${inner}. 2. The inner function is g(x) = (${inner})². 3. The inner function is g(x) = ${term(m, "x")}. Find the missing number in each outer function. Check with H(${show(t)}).`,
      [
        [`Part 1: P, if f(x) = ${H("x", "P").replace("(x)", "x")}`, e],
        [`Part 2: R, if f(x) = ${H("x", "R").replace("(x)", "x")}`, e / 2],
        [`Part 3: S, if f(x) = ${H("x + S", String(e))}`, n],
        [`H(${show(t)})`, A * (m * t + n) ** e + C],
      ],
      "Cover the inner expression and write x in its place. The outer function contains all operations that come after the inner function.",
    );
  },
  (i) => {
    const [K, n, m, s] = at(ROOT_BELOW, i);
    const inside = m > 0 ? linear(m, n) : `${show(n)} − ${term(-m, "x")}`;
    // Each third question has the root in the numerator. Then the boundary is in the domain.
    const above = i % 3 === 2;
    const rule = (text: string) => {
      const root = text === "x" ? "√x" : `√(${text})`;
      return above ? term(K, root) : `${K}/${root}`;
    };
    return q(
      `Write R(x) = ${rule(inside)} as f(g(x)). The outer function is f(x) = ${rule(linear(1, s))}. The inner function is g(x) = Mx + N. Find g. Then find the real domain of R. ${FRACTION}`,
      [
        ["M", m],
        ["N", n - s],
        ["Boundary number of the domain", -n / m],
        [
          "The domain contains the numbers that are",
          SIDES[(m > 0 ? 2 : 0) + (above ? 1 : 0)],
          SIDES,
        ],
      ],
      "Put g(x) in the position of x in f. The expression below the root sign must become the same as in R. For the domain, look at the root and at each denominator.",
    );
  },
  (i) => {
    const [A, B, C, b, t] = at(HIDDEN_SQUARES, i);
    const kind = i % 5;
    const f = (x: number) => A * x * x + B * x + C;
    const [H, g, value]: [string, string, number] =
      kind === 0
        ? [
            sum(
              [A, `${A === 1 ? "" : " · "}${b * b}^x`],
              [B, `${Math.abs(B) === 1 ? "" : " · "}${b}^x`],
              [C, ""],
            ),
            `${b}^x`,
            f(b ** t),
          ]
        : kind === 1
          ? [sum([A, `x^${2 * b}`], [B, `x^${b}`], [C, ""]), `x^${b}`, f(t ** b)]
          : kind === 2
            ? [sum([A, "x"], [B, "√x"], [C, ""]), "√x", f(Math.sqrt(t))]
            : kind === 3
              ? [
                  sum([A, "x²"], [2 * A * b + B, "x"], [A * b * b + B * b + C, ""]),
                  linear(1, b),
                  f(t + b),
                ]
              : [
                  sum([A, `(${linear(b, 1)})²`], [B * b, "x"], [B + C, ""]),
                  linear(b, 1),
                  f(b * t + 1),
                ];
    const domain = kind === 2 ? " for x ≥ 0" : "";
    return q(
      `Write H(x) = ${H}${domain} as a composition f(g(x)). The inner function is g(x) = ${g}. The outer function has the form f(x) = Ax² + Bx + C. Check your functions with H(${show(t)}).`,
      [
        ["A", A],
        ["B", B],
        ["C", C],
        [`H(${show(t)})`, value],
      ],
      kind > 2
        ? "Expand A(g(x))² + B · g(x) + C. Compare the coefficient of x² first. Then compare the coefficient of x and the constant."
        : "Write one term of H as the square of the inner function. Then write H with only this inner function.",
    );
  },
  (i) => {
    const [K, m, n, c, t] = at(RECIPROCALS, i);
    const line = linear(m, n);
    const pair = (f: string, g: string) => `f(x) = ${f}, g(x) = ${g}`;
    const early = pair(`${K}/x${plus(c)}`, line);
    const late = pair(linear(K, c), `1/(${line})`);
    const wrong = [
      pair(line, `${K}/x${plus(c)}`),
      pair(`${K}/x`, linear(m, n + c)),
      pair(`1/x${plus(c)}`, `${K}(${line})`),
      pair(linear(K, c), line),
    ];
    return q(
      `Choose two functions with f(g(x)) = H(x), where H(x) = ${K}/(${line})${plus(c)}. Check your choice by substitution. Then find the number that is not in the domain and evaluate H. ${EXACT}`,
      [
        placed(
          "Functions f and g",
          i,
          i % 2 === 0 ? early : late,
          ...[0, 1, 2].map((k) => at(wrong, i + k)),
        ),
        ["Input that is not in the domain of H", -n / m],
        [`H(${show(t)})`, K / (m * t + n) + c],
      ],
      "Replace x in f with the full expression for g. Compare the result with H. A denominator cannot be 0.",
    );
  },
);

// ---------- 958: graph of the inverse ----------

/** [numerator, denominator] of the base, and two inputs to plot. */
const PLOT_BASES = [
  [3, 1, 2],
  [1, 2, 3],
  [5, 1, 2],
  [1, 3, 2],
  [2, 1, 4],
  [2, 3, 2],
  [4, 1, 3],
  [1, 4, 2],
  [3, 2, 3],
  [1, 5, 2],
  [6, 1, 2],
  [3, 4, 2],
  [5, 2, 2],
  [2, 5, 2],
  [10, 1, 3],
];
const DOWN_TO = "y decreases without bound when x approaches 0 from the right";
const UP_TO = "y increases without bound when x approaches 0 from the right";
const EDGE = [
  DOWN_TO,
  UP_TO,
  "y approaches 0 when x increases without bound",
  "y approaches 0 when x decreases without bound",
];
const SHAPES = [
  "Increasing and concave up",
  "Increasing and concave down",
  "Decreasing and concave up",
  "Decreasing and concave down",
];
// base (negative: 1/base), two inputs u and w
const RULE_BASES = [
  [4, -1, 3],
  [8, -2, 1],
  [-4, -2, 3],
  [9, 2, -1],
  [16, 1, -1],
  [-9, 2, -1],
  [25, -1, 2],
  [-8, 1, -2],
  [7, 3, -2],
  [12, -1, 2],
  [-6, -3, 1],
  [6, 3, -1],
  [11, 2, -1],
  [-7, 1, -2],
  [-10, -3, 2],
];
// B, first exponent p, exponent s of a second point
const REFLECTED = [
  [2, 3, -1],
  [3, 2, 4],
  [4, -1, 3],
  [2, 5, -2],
  [5, 2, 3],
  [3, -1, 2],
  [10, 2, -1],
  [2, -2, 6],
  [4, 2, -1],
  [6, 2, -1],
  [2, 6, -4],
  [5, -1, 2],
  [3, 4, -2],
  [7, 2, -1],
  [2, -4, 5],
];
const TEST_INPUTS = [
  [-3, 0, 0.2, 1, 6],
  [-5, -1, 0, 0.4, -2],
  [2, 0.5, 9, -4, 7],
  [-2, 0, -0.5, 3, 8],
  [0, 0.1, 4, 12, -6],
];
const baseText = (p: number, r: number) => ratio(p, r);

const inverseGraphs = rotate(
  (i) => {
    const [p, r, n] = at(PLOT_BASES, i);
    const f = (x: number) => (x < 0 ? r ** -x / p ** -x : p ** x / r ** x);
    const grows = p > r;
    return q(
      `Plot f(x) = ${power(baseText(p, r), "x")} at x = −1, 0, 1 and ${n}. Reflect each point across the line y = x. Then draw the graph of the inverse through the new points. ${EXACT}`,
      [
        ["Image of the point with x = −1: first coordinate", f(-1)],
        [`Image of the point with x = ${n}: first coordinate`, f(n)],
        [`Image of the point with x = ${n}: second coordinate`, n],
        ["Shape of the inverse graph", grows ? SHAPES[1] : SHAPES[2], SHAPES],
        ["Behavior of the inverse graph near its asymptote", grows ? DOWN_TO : UP_TO, EDGE],
      ],
      "Calculate the output for each input. A reflection across y = x exchanges the two coordinates. The asymptote of f is also reflected.",
    );
  },
  (i) => {
    const [code, u, w] = at(RULE_BASES, i);
    const size = Math.abs(code);
    const [own, other] = code > 0 ? [size, 1 / size] : [1 / size, size];
    const [mine, reverse] = code > 0 ? [show(size), `1/${size}`] : [`1/${size}`, show(size)];
    const f = (x: number) => (code * x > 0 ? size ** Math.abs(x) : 1 / size ** Math.abs(x));
    return q(
      `Let f(x) = ${power(mine, "x")}. Find the points on the graph of f at x = ${show(u)} and x = ${show(w)}. Reflect them across the line y = x to construct the inverse graph. Then choose the rule of the inverse. ${EXACT}`,
      [
        [`First coordinate of the image of the point with x = ${show(u)}`, f(u)],
        [`First coordinate of the image of the point with x = ${show(w)}`, f(w)],
        [`Second coordinate of the image of the point with x = ${show(w)}`, w],
        placed(
          "Rule of the inverse graph",
          i,
          `y = ${log(own, "x")}`,
          `y = ${log(other, "x")}`,
          `y = ${power(reverse, "x")}`,
          `y = x^${code > 0 ? mine : `(${mine})`}`,
        ),
      ],
      "Find the output of f for each input. Exchange the coordinates of each point. The rule of the inverse must give the new second coordinate.",
    );
  },
  (i) => {
    const [B, p, s] = at(REFLECTED, i);
    const e = at([4, -2, 1, 3, -3], i);
    return q(
      `The graph of f(x) = ${B}^x contains the point P with x = ${show(p)}. The point Q is the reflection of P across the line y = x. Q is on the graph of the inverse. Find Q and two more points on the graph of the inverse. ${EXACT}`,
      [
        ["First coordinate of Q", B ** p],
        ["Second coordinate of Q", p],
        [`Point on the inverse graph with second coordinate ${show(s)}: first coordinate`, B ** s],
        [
          `Point on the inverse graph with first coordinate ${e < 0 ? ratio(1, B ** -e) : show(B ** e)}: second coordinate`,
          e,
        ],
      ],
      "Find the output of f for P. Exchange the coordinates to get Q. Each point on the inverse graph is a reflection of a point on the graph of f.",
    );
  },
  (i) => {
    const [p, r] = at(PLOT_BASES, i + 4);
    const f = (x: number) => (x < 0 ? r ** -x / p ** -x : p ** x / r ** x);
    const e = at([3, -1, 2, 4, -3], i);
    const inputs = at(TEST_INPUTS, i);
    return q(
      `A student makes a table for the inverse of f(x) = ${power(baseText(p, r), "x")}. The table must contain points that are reflections of points of f across y = x. ${EXACT}`,
      [
        [
          `Output of the inverse at the input ${e < 0 ? ratio(r ** -e, p ** -e) : ratio(p ** e, r ** e)}`,
          e,
        ],
        ["Input of the inverse that has the output −2", f(-2)],
        ["Input of the inverse that has the output 1", p / r],
        [
          `Quantity of the numbers ${list(inputs)} that are in the domain of the inverse`,
          inputs.filter((v) => v > 0).length,
        ],
      ],
      "An input of the inverse is an output of f. Think about which numbers can be outputs of f.",
    );
  },
);

// ---------- 959: identify inverses ----------

// base numerator, denominator, first input of the table, step of the inputs, exponent for the question
const POWER_TABLES = [
  [2, 1, 0, 1, 6],
  [1, 3, 0, 1, -2],
  [3, 1, -1, 1, 4],
  [1, 2, -2, 1, -5],
  [5, 1, 0, 1, 4],
  [2, 1, 1, 2, 9],
  [1, 4, -1, 1, -2],
  [4, 1, 0, 1, 5],
  [1, 2, 0, 2, -3],
  [3, 1, 0, 2, 5],
  [10, 1, -1, 1, 5],
  [1, 5, -1, 1, -3],
  [6, 1, -1, 1, 3],
  [1, 3, -2, 1, -4],
  [7, 1, 0, 1, -2],
];
// base numerator, denominator, two exponents on the graph, two exponents for the questions
const GRAPHED = [
  [5, 1, 2, 3, 4, -1],
  [1, 3, 2, 3, 4, -2],
  [2, 1, 3, 5, 7, -2],
  [1, 2, 2, 4, 5, -3],
  [3, 1, 2, 4, 5, -2],
  [1, 5, 2, 3, 4, -2],
  [4, 1, 2, 3, 5, -1],
  [1, 4, 2, 3, -3, 1],
  [6, 1, 2, 3, 1, -2],
  [1, 6, 2, 3, -2, 1],
  [10, 1, 2, 3, 5, -3],
  [1, 10, 2, 3, -4, 1],
  [7, 1, 2, 3, 1, -1],
  [1, 7, 2, 3, -3, 1],
  [8, 1, 2, 3, 1, -1],
];
// a, given exponent, left exponent, right exponent
const RATES = [
  [2, 3, 1, 4],
  [3, 2, 1, 3],
  [4, 3, 0, 2],
  [5, 2, 0, 3],
  [2, 5, 2, 6],
  [3, 4, 0, 3],
  [6, 2, 1, 2],
  [10, 3, 0, 2],
  [2, 6, 3, 5],
  [4, 2, 1, 3],
  [7, 2, 0, 2],
  [5, 3, 1, 2],
  [3, 3, 2, 4],
  [2, 4, 0, 5],
  [8, 2, 1, 2],
];
// R, u, w: the input factor is R^u, the output step is u/w and the base is R^w
const LOG_TABLES = [
  [2, 3, 1],
  [3, 2, 1],
  [2, 1, 2],
  [5, 2, 1],
  [3, 1, 2],
  [2, 2, 3],
  [2, 4, 1],
  [5, 1, 2],
  [3, 2, 3],
  [2, 3, 2],
  [10, 2, 1],
  [2, 1, 3],
  [3, 3, 1],
  [2, 3, 4],
  [6, 2, 1],
];

const identifyInverses = rotate(
  (i) => {
    const [p, r, first, step, e] = at(POWER_TABLES, i);
    const value = (n: number) => (n < 0 ? ratio(r ** -n, p ** -n) : ratio(p ** n, r ** n));
    const inputs = [0, 1, 2, 3].map((k) => first + k * step);
    const row = (xs: (number | string)[], ys: (number | string)[]) =>
      `x: ${list(xs)}. y: ${list(ys)}`;
    const outputs = inputs.map(value);
    return q(
      `A table gives f(x) = b^x. ${row(inputs, outputs)}. Find the table of the inverse of f. Then use the inverse. ${EXACT}`,
      [
        placed(
          "Table of the inverse of f",
          i,
          row(outputs, inputs),
          row(
            inputs,
            inputs.map((n) => value(-n)),
          ),
          row(outputs, [...inputs].reverse()),
          row(inputs, [...outputs].reverse()),
        ),
        ["Base b", p / r],
        [`Output of the inverse at the input ${value(e)}`, e],
        ["Input of the inverse that has the output −2", (p / r) ** -2],
      ],
      "The inverse exchanges the inputs and the outputs of f. Its output is the exponent that gives the input.",
    );
  },
  (i) => {
    const [p, r, n1, n2, e1, e2] = at(GRAPHED, i);
    const value = (e: number) => (e < 0 ? ratio(r ** -e, p ** -e) : ratio(p ** e, r ** e));
    const size = Math.max(p, r);
    const own = p > r ? size : 1 / size;
    return q(
      `The graph of f(x) = b^x contains the points (0, 1), (${n1}, ${value(n1)}) and (${n2}, ${value(n2)}). Identify the inverse of f. Then find points on the inverse graph. ${EXACT}`,
      [
        choice(
          "Inverse of f",
          `y = ${log(own, "x")}`,
          `y = ${log(1 / own < 1 ? 1 / size : size, "x")}`,
          `y = ${log(size * size, "x")}`,
          `y = ${power(p > r ? `1/${size}` : show(size), "x")}`,
        ),
        [`Output of the inverse at the input ${value(e1)}`, e1],
        [`Output of the inverse at the input ${value(e2)}`, e2],
        [`Input of the inverse that has the output ${n2 + 1}`, (p / r) ** (n2 + 1)],
      ],
      "Find the base b from one point. Exchange the coordinates of the points. Then compare the new points with each rule.",
    );
  },
  (i) => {
    const [a, n, left, right] = at(RATES, i);
    return q(
      `The graph of f(x) = a^x contains the point (${n}, ${show(a ** n)}), with a > 0. Its inverse is y = log_a(x). Find the outputs of the inverse at x = ${show(a ** left)} and x = ${show(a ** right)}. ${EXACT}`,
      [
        ["Base a", a],
        [`Output of the inverse at x = ${show(a ** left)}`, left],
        [`Output of the inverse at x = ${show(a ** right)}`, right],
        [`Input of the inverse that has the output ${right + 1}`, a ** (right + 1)],
      ],
      "Find the base first. For the inverse, ask which exponent gives each input. The output of the inverse is this exponent.",
    );
  },
  (i) => {
    const [R, u, w] = at(LOG_TABLES, i);
    const from = i % 2 === 0 ? 0 : -1;
    const steps = [0, 1, 2, 3].map((k) => k + from);
    const input = (k: number) => (k < 0 ? ratio(1, R ** (-k * u)) : show(R ** (k * u)));
    return q(
      `The function g is the inverse of f(x) = b^x. A table gives g at the inputs ${steps.map(input).join("; ")}. The outputs are ${steps.map((k) => ratio(k * u, w)).join("; ")}, in that order. Find the base b. Then use the inverse pairs. ${EXACT}`,
      [
        ["Factor from one input to the next input", R ** u],
        ["Base b", R ** w],
        ["f(2)", R ** (2 * w)],
        [`g(${show(R ** (4 * u))})`, (4 * u) / w],
      ],
      "Each pair (input, output) of g gives the pair (output, input) of f. The base b is the input of g that has the output 1.",
    );
  },
);

// ---------- 960: equations ----------

// B, p, m1, c1, r, m2, c2 for (B^p)^(m1·x + c1) = (B^r)^(m2·x + c2)
const SAME_BASE = [
  [2, 2, 1, 1, 3, 0, 1],
  [2, 3, 3, -2, 1, 1, 5],
  [3, 2, 2, 0, 3, 1, 2],
  [2, -1, 5, 7, 2, 1, 0],
  [3, 1, 1, -1, 2, 2, 5],
  [2, 2, 2, -3, 1, 1, 0],
  [5, 2, 1, 4, 1, -3, 1],
  [3, -1, 2, 1, 3, 1, -4],
  [2, 4, 1, -1, 3, 2, 3],
  [5, -1, 3, -2, 2, 0, 1],
  [3, 4, 1, 2, 3, -1, 1],
  [2, 5, 2, -1, 4, 1, 2],
  [2, -3, 2, -3, 1, -1, -4],
  [3, -2, 2, -2, 1, 1, 2],
  [5, -2, 1, 2, 1, -1, 5],
  [2, 3, 1, -2, 1, 2, -1],
  [3, -2, 1, 5, 3, -2, 1],
  [5, -3, 1, -2, 3, -2, -1],
  [2, -2, 2, -2, 3, -1, -3],
  [3, -3, 1, 4, 2, -1, 4],
];
// A, b, m, c, D, right side. The base 0 means e.
const ISOLATE = [
  [1, 2, 1, 3, 5, 26],
  [-4, 0, 1, 0, 3, -7],
  [3, 5, 2, -1, 4, 40],
  [2, 0, 3, -2, -5, 19],
  [1, 4, 1, 3, -7, 2],
  [5, 0, -2, 1, 8, 68],
  [-2, 3, 1, -4, 50, 6],
  [4, 0, 2, 5, -9, 23],
  [6, 7, 3, -1, 2, 80],
  [-3, 0, 1, -6, 20, 2],
  [2, 6, -1, 4, 11, 65],
  [7, 0, 4, 3, 1, 78],
  [6, 2, 2, 6, 6, 51],
  [6, 0, 4, 3, -4, 44],
  [2, 7, 3, 3, 8, 70],
  [1, 4, 4, -3, 6, 87],
  [2, 0, -2, -1, 3, 9],
  [6, 3, 3, -4, 1, 88],
  [2, 0, 2, 1, 2, 85],
  [6, 5, 2, 5, -1, 63],
];
// A, base, m, c, D, n for A·log_b(mx + c) + D = A·n + D. The base 0 means e.
const ONE_LOG = [
  [2, 3, 1, 3, 4, 3],
  [3, 4, 1, 0, 2, -3],
  [5, 0, -1, 2, 1, 3],
  [-2, 2, 3, -1, 7, 5],
  [4, 10, 2, 6, -3, 2],
  [2, 0, 3, -4, 5, 2],
  [-3, 5, 1, 9, 2, 2],
  [6, 3, 4, 1, -5, -1],
  [3, 0, 2, 7, -8, 4],
  [-5, 2, -3, 5, 4, 3],
  [2, 6, 5, -3, 9, 2],
  [4, 0, 1, -9, 10, 1.5],
  [-2, 10, 2, 3, -1, 2],
  [-4, 0, 1, -8, 5, 2],
  [-5, 4, 1, -9, -5, 3],
  [5, 2, 3, -9, -8, 2],
  [-4, 3, 4, 7, -5, 1],
  [-3, 0, 3, 4, -8, 3],
  [6, 2, 2, -2, -8, 4],
  [6, 5, 3, -1, 7, 3],
];
// base, p, r, one root, type. 0: x − p and x − r. 1: p − x and r − x. 2: x − p and r − x.
const TWO_LOGS = [
  [0, 1, 4, 6, 0],
  [10, 3, 8, -2, 1],
  [2, 0, 6, 2, 2],
  [3, -2, 3, 5, 0],
  [0, 5, 2, 1, 1],
  [10, 1, 12, 4, 2],
  [2, -3, 4, 5, 0],
  [5, 6, 1, -3, 1],
  [0, -4, 5, 2, 2],
  [10, -5, 2, 4, 0],
  [3, 9, 4, 3, 1],
  [6, 2, 11, 5, 2],
  [0, 1, -3, 7, 0],
  [2, 1, 12, -5, 1],
  [10, -1, 5, 3, 2],
  [3, 6, -2, 8, 0],
  [0, 4, 2, 0, 1],
  [2, -6, 11, 5, 2],
  [10, 3, -2, 10, 0],
  [3, 2, 5, -3, 1],
];
// base, a, c, d, e, k for log(ax + c) − log(dx + e) = log(k)
const DIFFERENCES = [
  [0, 1, 1, 3, -5, 7],
  [3, 2, -1, 1, 3, 4],
  [2, 3, -2, 1, 1, 5],
  [10, 5, 2, 1, 1, 3],
  [0, 4, 3, 1, -2, 6],
  [5, 1, -8, 1, 2, 3],
  [2, 7, 1, 2, -3, 5],
  [10, 2, -5, 1, 4, 6],
  [3, 1, 9, 2, -4, 2],
  [0, 3, 4, 1, 6, 5],
  [2, 6, -1, 1, -4, 9],
  [10, 1, -3, 2, 1, 2],
  [0, 4, 4, 2, -6, 4],
  [3, 4, -9, 1, -4, 5],
  [10, 6, -2, 3, -7, 3],
  [2, 6, 2, 1, -3, 3],
  [0, 1, 7, 1, -7, 3],
  [3, 1, -1, 1, 8, 2],
  [10, 3, 7, 1, -8, 2],
  [2, 6, 8, 1, 2, 7],
];
const real = (b: number) => b || Math.E;
const ONLY = [
  "Only the smaller candidate",
  "Only the larger candidate",
  "Both candidates",
  "No candidate",
];

// p, m, c, B, k for p^(mx + c) = B^(kx)
const TWO_BASES = [
  [3, 1, 2, 5, 1],
  [2, 3, -2, 7, 1],
  [5, 2, 3, 3, 1],
  [4, 1, -3, 9, 2],
  [7, 1, 4, 2, 1],
  [2, 1, 5, 3, 2],
  [6, 2, -5, 5, 1],
  [3, 4, 2, 10, 1],
  [10, 1, -2, 7, 3],
  [5, 3, 4, 6, 1],
  [8, 1, 3, 3, 1],
  [2, 5, -4, 11, 1],
  [9, 1, 2, 4, 3],
  [7, 2, -3, 12, 1],
  [3, 2, 5, 2, 1],
  [6, 1, -4, 13, 2],
  [4, 3, 5, 7, 2],
  [11, 1, 3, 2, 2],
  [5, 1, -6, 8, 3],
  [2, 2, 7, 15, 1],
];

const exponentialEquations = rotate(
  (i) => {
    const [B, p, m1, c1, r, m2, c2] = at(SAME_BASE, i);
    const base = (e: number) => (e < 0 ? `1/${B ** -e}` : show(B ** e));
    const right = m2 === 0 ? show((B ** r) ** c2) : power(base(r), linear(m2, c2));
    return q(
      `Solve ${power(base(p), linear(m1, c1))} = ${right}. Write both sides as powers of ${B}. Give exact solutions. You can enter a fraction such as −3/4.`,
      [
        [`Coefficient of x in the left exponent, with base ${B}`, p * m1],
        ["Solution x", (r * c2 - p * c1) / (p * m1 - r * m2)],
      ],
      "Write each base as a power of the common base. Multiply the exponents. If the bases are equal, the exponents are equal.",
    );
  },
  (i) => {
    const [A, b, m, c, D, right] = at(ISOLATE, i);
    const P = (right - D) / A;
    const text = power(b ? show(b) : "e", linear(m, c));
    const left = A < 0 ? `${show(D)} − ${scaled(-A, text)}` : `${scaled(A, text)}${plus(D)}`;
    const L = log(real(b), fractionText(right - D, A));
    const solve = (inside: string, shift: number) => {
      const top = `${inside}${plus(shift)}`;
      if (m === 1) return `x = ${top}`;
      const end = Math.abs(m) === 1 ? "" : `/${Math.abs(m)}`;
      return `x = ${m < 0 ? "−" : ""}${shift === 0 ? top : `(${top})`}${end}`;
    };
    return q(
      `Solve ${left} = ${show(right)}. Isolate the power first. Then use a logarithm. ${LAST}`,
      [
        ["Value of the isolated power (exact)", P],
        choice(
          "Exact solution",
          solve(L, -c),
          solve(L, c || 1),
          solve(fractionText(right - D, A), -c),
          solve(log(real(b), show(Math.abs(right))), -c),
        ),
        ["Solution, to three decimal places", round((Math.log(P) / Math.log(real(b)) - c) / m, 3)],
      ],
      "Undo the operations outside the power first. Then change the equation to logarithmic form.",
    );
  },
  (i) => {
    const [p, m, c, B, k] = at(TWO_BASES, i);
    const ln = (n: number, base: number) => `${n === 1 ? "" : `${show(n)} `}ln ${base}`;
    return q(
      `Solve ${power(show(p), linear(m, c))} = ${power(show(B), linear(k, 0))}. The two bases are not powers of one number. Take a logarithm of both sides. ${LAST}`,
      [
        placed(
          "Exact solution",
          i,
          `x = (${ln(c, p)})/(${ln(k, B)} − ${ln(m, p)})`,
          `x = (${ln(c, p)})/(${ln(k, B)} + ${ln(m, p)})`,
          `x = (${ln(c, B)})/(${ln(k, B)} − ${ln(m, p)})`,
          `x = (${ln(c, p)})/(${ln(k, p)} − ${ln(m, B)})`,
        ),
        [
          "Solution, to three decimal places",
          round((c * Math.log(p)) / (k * Math.log(B) - m * Math.log(p)), 3),
        ],
      ],
      "Move each exponent in front of its logarithm. Collect the terms with x on one side. Then factor out x and divide.",
    );
  },
);
const logarithmicEquations = rotate(
  (i) => {
    const [A, b, m, c, D, n] = at(ONE_LOG, i);
    const inside = m < 0 ? `${show(c)} − ${term(-m, "x")}` : linear(m, c);
    const right = A * n + D;
    const text = log(real(b), inside);
    const left = A < 0 ? `${show(D)} − ${show(-A)} ${text}` : `${show(A)} ${text}${plus(D)}`;
    const x = (real(b) ** n - c) / m;
    return q(
      `Solve ${left} = ${show(right)}. Isolate the logarithm first. Then change to exponential form. Check that the argument is positive. ${b ? FRACTION : LAST}`,
      [
        ["Value of the isolated logarithm", n],
        b ? ["Exact solution x", x] : ["Solution x, to three decimal places", round(x, 3)],
      ],
      "Undo the operations outside the logarithm. The value of the logarithm is the exponent of the base.",
    );
  },
  (i) => {
    const [b, p, r, root, type] = at(TWO_LOGS, i);
    const argument = (s: number, sign: number) => (sign > 0 ? linear(1, -s) : `${show(s)} − x`);
    const [s1, s2] = type === 0 ? [1, 1] : type === 1 ? [-1, -1] : [1, -1];
    const product = s1 * (root - p) * s2 * (root - r);
    const other = p + r - root;
    const [low, high] = [Math.min(root, other), Math.max(root, other)];
    return q(
      `Solve ${log(real(b), argument(p, s1))} + ${log(real(b), argument(r, s2))} = ${log(real(b), show(product))}. Condense the left side. Solve the quadratic equation. Then test each candidate in the original equation.`,
      [
        ["Smaller candidate", low],
        ["Larger candidate", high],
        [
          "Candidates that are solutions",
          type === 0 ? ONLY[1] : type === 1 ? ONLY[0] : ONLY[2],
          ONLY,
        ],
      ],
      "Write the sum of logarithms as one logarithm of a product. Set the arguments equal. Each original argument must be positive.",
    );
  },
  (i) => {
    const [b, a, c, d, e, k] = at(DIFFERENCES, i);
    const x = (k * e - c) / (a - k * d);
    const second = (d * (k * e - c) + e * (a - k * d)) / (a - k * d);
    return q(
      `Solve ${log(real(b), linear(a, c))} − ${log(real(b), linear(d, e))} = ${log(real(b), show(k))}. Find the candidate. Then substitute it into both arguments on the left side. ${EXACT}`,
      [
        ["Candidate x", x],
        [`Value of ${linear(a, c)} at the candidate`, k * second],
        [`Value of ${linear(d, e)} at the candidate`, second],
        choice(
          "Conclusion",
          second > 0 ? "The candidate is a solution" : "The candidate is extraneous",
          second > 0 ? "The candidate is extraneous" : "The candidate is a solution",
        ),
      ],
      "Write the difference of logarithms as one logarithm of a quotient. Set the arguments equal. Multiply by the denominator.",
    );
  },
);

// ---------- 961: inequalities ----------

const SIGNS = ["<", "≤", ">", "≥"];
const flip = (s: string) => ({ "<": ">", "≤": "≥", ">": "<", "≥": "≤" })[s] ?? s;
const WORDS: Record<string, string> = {
  "<": "x < E",
  "≤": "x ≤ E",
  ">": "x > E",
  "≥": "x ≥ E",
};
const DIRECTIONS = Object.values(WORDS);
// p, r, m, c, n for (p/r)^(mx + c) and (p/r)^n
const POWER_LIMITS = [
  [1, 3, 1, -2, 2],
  [2, 1, 3, 1, -4],
  [1, 4, 1, -1, -2],
  [1, 2, 2, 3, 4],
  [5, 1, -2, 1, 3],
  [2, 3, 3, -1, 2],
  [1, 5, -1, 4, 1],
  [3, 1, 4, -3, 3],
  [3, 4, 2, 5, 2],
  [1, 10, 1, -6, -3],
  [4, 1, -3, 2, -2],
  [1, 2, -2, -1, -5],
  [2, 5, 3, 2, 4],
  [3, 1, 4, 6, 1],
  [1, 2, 3, 5, 3],
];
// a as p/r, m, c, second base B with exponent kx (k = 0: the number B)
const UNEQUAL = [
  [6, 1, 2, -5, 5, 3],
  [3, 1, 1, 4, 20, 0],
  [1, 2, 2, 1, 7, 0],
  [2, 1, 3, -1, 7, 1],
  [5, 1, 2, -3, 90, 0],
  [2, 5, 1, -2, 6, 0],
  [4, 1, 1, 3, 3, 2],
  [7, 1, -1, 2, 30, 0],
  [3, 1, 2, 1, 10, 1],
  [3, 4, 3, 2, 6, 0],
  [2, 1, -2, 5, 50, 0],
  [5, 1, 1, -4, 2, 3],
  [1, 3, 4, 6, 12, 0],
  [3, 1, -2, 1, 15, 0],
  [2, 1, 2, 1, 5, 2],
];
// base, m, c, n for log_b(mx + c) and n
const LOG_ABOVE = [
  [2, 1, -4, 3],
  [3, 1, 2, 2],
  [5, -1, 7, 1],
  [2, 3, -2, 4],
  [10, 2, 6, 2],
  [4, -2, 5, 2],
  [3, 4, 1, 3],
  [2, 1, 5, -1],
  [6, -3, 10, 2],
  [5, 2, -9, 2],
  [3, -1, -4, -1],
  [2, 5, 3, 5],
  [4, 2, 8, 2],
  [2, 4, -8, 3],
  [3, 5, -3, 3],
  [6, -3, 3, 2],
  [2, 3, -9, 1],
  [3, -2, 4, 2],
  [5, 3, -1, 2],
  [10, -2, 9, 1],
];
// 1/base, m, c, n
const LOG_BELOW = [
  [2, 1, -2, -2],
  [3, 1, 1, -1],
  [4, -1, 6, -1],
  [2, 2, 5, 1],
  [5, 3, -4, -2],
  [3, -2, 7, -2],
  [10, 1, 3, -2],
  [2, 4, -1, -4],
  [4, -3, 8, -2],
  [3, 5, 2, 1],
  [6, 2, -3, -1],
  [2, -1, -5, -3],
  [2, 5, 3, -3],
  [10, 2, -7, -2],
  [3, -4, 7, -2],
  [2, 4, -5, 1],
  [2, -1, 2, 1],
  [3, 2, 2, -1],
  [4, -1, 8, -1],
  [5, -2, 7, -1],
];
// base (negative: 1/base), m1, c1, m2, c2 for log(m1·x + c1) and log(m2·x + c2), with m1 > m2 > 0
const LOG_BOTH = [
  [3, 2, -1, 1, 4],
  [-2, 3, -7, 1, 5],
  [10, 5, -4, 2, 8],
  [-3, 4, -9, 3, 1],
  [2, 3, -10, 1, -2],
  [-5, 2, -3, 1, 6],
  [4, 6, -5, 2, 3],
  [-4, 5, -12, 1, 4],
  [5, 4, -7, 1, 11],
  [-10, 7, -6, 3, 10],
  [6, 2, -9, 1, -1],
  [-2, 6, -11, 1, 9],
  [3, 4, 1, 3, 4],
  [-4, 2, -9, 1, 4],
  [5, 6, -5, 2, 5],
  [-5, 4, 2, 3, 5],
  [2, 5, 2, 4, 3],
  [-3, 4, 3, 3, 4],
  [10, 2, -9, 1, 10],
  [-2, 4, -3, 1, 8],
];
/** The solution of a logarithmic inequality. x − E has the sign s. The domain is x > D or x < D. */
const interval = (s: string, right: boolean): Field => {
  const more = s === ">" || s === "≥";
  const closed = s === "≤" || s === "≥";
  const between = right ? ["D < x < E", "D < x ≤ E"] : ["E < x < D", "E ≤ x < D"];
  const away = right ? ["x > E", "x ≥ E"] : ["x < E", "x ≤ E"];
  const [set, all] = [more === right ? away : between, right ? "x < E" : "x > E"];
  return ["Solution set", set[closed ? 1 : 0], [...between, ...away, all]];
};

const exponentialInequalities = rotate(
  (i) => {
    const [p, r, m, c, n] = at(POWER_LIMITS, i);
    const s = at(SIGNS, i + Math.floor(i / 4));
    const right = n < 0 ? ratio(r ** -n, p ** -n) : ratio(p ** n, r ** n);
    let out = p > r ? s : flip(s);
    if (m < 0) out = flip(out);
    return q(
      `Solve ${power(ratio(p, r), linear(m, c))} ${s} ${right}. Write the right side as a power of ${ratio(p, r)}. Let E be the value of x at which both sides are equal. ${EXACT}`,
      [
        [`Exponent on the right side, with base ${ratio(p, r)}`, n],
        ["E", (n - c) / m],
        ["Solution", WORDS[out], DIRECTIONS],
      ],
      "Decide if the power increases or decreases when its exponent increases. Then compare the exponents. Check the sign of the coefficient of x.",
    );
  },
  (i) => {
    const [p, r, m, c, B, k] = at(UNEQUAL, i);
    const s = at(SIGNS, i + 1 + Math.floor(i / 4));
    const slope = m * Math.log(p / r) - k * Math.log(B);
    const E = ((k ? 0 : Math.log(B)) - c * Math.log(p / r)) / slope;
    const out = slope > 0 ? s : flip(s);
    return q(
      `Solve ${power(ratio(p, r), linear(m, c))} ${s} ${k ? power(show(B), linear(k, 0)) : B}. Take a logarithm of both sides. Let E be the value of x at which both sides are equal. ${LAST}`,
      [
        ["E, to three decimal places", round(E, 3)],
        ["Solution", WORDS[out], DIRECTIONS],
      ],
      "Use the Power Property to move each exponent in front of its logarithm. Collect the terms with x. Check the sign of the number before you divide.",
    );
  },
);
const logarithmicInequalities = rotate(
  (i) => {
    const [b, m, c, n] = at(LOG_ABOVE, i);
    const s = at(SIGNS, i + Math.floor(i / 4));
    return logQuestion(b, m, c, n, s, m > 0 ? s : flip(s));
  },
  (i) => {
    const [b, m, c, n] = at(LOG_BELOW, i);
    const s = at(SIGNS, i + 2 + Math.floor(i / 4));
    return logQuestion(1 / b, m, c, n, s, m > 0 ? flip(s) : s);
  },
  (i) => {
    const [code, m1, c1, m2, c2] = at(LOG_BOTH, i);
    const b = code > 0 ? code : -1 / code;
    const s = at(["<", "≥", ">", "≤", "≤", ">"], i);
    return q(
      `Solve ${log(b, linear(m1, c1))} ${s} ${log(b, linear(m2, c2))}. The two arguments must be positive. The domain is x > D. Let E be the value of x at which both sides are equal. ${EXACT}`,
      [
        ["D", Math.max(-c1 / m1, -c2 / m2)],
        ["E", (c2 - c1) / (m1 - m2)],
        interval(b > 1 ? s : flip(s), true),
      ],
      "Find the domain from both arguments. Then compare the arguments. The base tells you if the inequality sign must change.",
    );
  },
);
function logQuestion(b: number, m: number, c: number, n: number, s: string, out: string) {
  const inside = m < 0 && c > 0 ? `${c} − ${term(-m, "x")}` : linear(m, c);
  return q(
    `Solve ${log(b, inside)} ${s} ${show(n)}. Let D be the value of x at which the argument is 0. Let E be the value of x at which both sides are equal. ${EXACT}`,
    [
      ["D", -c / m],
      ["E", ((b < 1 ? Math.round(1 / b) ** -n : b ** n) - c) / m],
      interval(out, m > 0),
    ],
    "The argument must be positive. Decide if the logarithm increases or decreases when its argument increases. Combine both conditions.",
  );
}
/** top/bottom as a fraction in lowest terms, with a positive denominator. */
function fractionText(top: number, bottom: number) {
  return bottom < 0 ? ratio(-top, -bottom) : ratio(top, bottom);
}

// ---------- 962: logarithmic models ----------

const LEARNING: [text: string, input: string][] = [
  ["The proficiency score of a student", "hours of practice"],
  ["The salary of a worker, in thousands of dollars,", "years of experience"],
  ["The height of a tree, in meters,", "years"],
  ["The number of known words, in hundreds,", "weeks of study"],
];
// x1, y1, x2, y2, x3
const TWO_POINTS = [
  [5, 40, 30, 72, 100],
  [2, 43, 5, 57, 20],
  [3, 11, 10, 14.5, 25],
  [4, 62, 15, 48, 40],
  [2, 25, 12, 61, 30],
  [6, 90, 21, 71, 50],
  [3, 7, 20, 19, 8],
  [5, 34, 16, 55, 10],
  [7, 31, 45, 58, 80],
  [2, 46, 9, 28, 5],
  [4, 18.5, 26, 33, 60],
  [8, 120, 35, 88, 15],
];
// x1, factor, y1, change for one factor. The second point is two factors later.
const EQUAL_FACTORS = [
  [6, 3, 30, -6],
  [2, 5, 14, 4],
  [4, 2, 50, -7],
  [3, 4, 8, 5],
  [10, 3, 65, -9],
  [5, 2, 21, 3.5],
  [7, 4, 48, -11],
  [2, 6, 12, 8],
  [8, 3, 90, -12.5],
  [1.5, 2, 6, 2.5],
  [4, 5, 77, -13],
  [9, 2, 33, 6],
];
// reference, first power of 10, second power, a, b, third power
const SCALES = [
  [2, 1, 2, 1, 3, 4],
  [5, 2, 4, 7, -2, 3],
  [3, -1, 2, 6, 4, 5],
  [4, 1, 3, 20, 10, 6],
  [8, -2, 1, 9, -5, 3],
  [6, 2, 5, -4, 6, 1],
  [2.5, 1, 4, 30, -7, 2],
  [7, -3, -1, 15, 2.5, 2],
  [1.5, 3, 5, 12, 8, 4],
  [9, -1, 1, 50, -12, 2],
  [12, 1, 2, 3, 1.5, 5],
  [20, -2, 2, 64, 9, 1],
];
// a, x2, y2, x3
const FROM_ONE = [
  [2, 6, 10, 15],
  [-2, 16, 3, 9],
  [4, 9, 16, 20],
  [35, 12, 14, 8],
  [18, 25, 41, 60],
  [60, 8, 47, 4],
  [7, 30, 29, 11],
  [82, 14, 55, 40],
  [11, 5, 19, 3],
  [44, 20, 23, 32],
  [-5, 18, 12, 6],
  [100, 11, 68, 25],
];
// a, b, errors, input of the prediction
const NOTED: [a: number, b: number, errors: number[], x: number][] = [
  [12, 7, [0.3, -0.4, 0.2, 0.5, -0.6], 40],
  [80, -9, [-0.5, 0.6, 0.1, -0.4, 0.2], 7],
  [25, 18, [0.7, -0.2, -0.8, 0.4, 0.3], 60],
  [6, 3.5, [-0.1, 0.3, -0.3, 0.2, -0.2], 12],
  [150, -21, [0.9, -0.6, 0.4, -1.1, 0.5], 45],
  [40, 11, [-0.6, 0.2, 0.7, -0.5, 0.1], 6],
];
/** The least-squares line for y and ln x. A calculator gives the same result with LnReg. */
const logFit = (xs: number[], ys: number[]) => {
  const us = xs.map(Math.log);
  const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length;
  const [u, y] = [mean(us), mean(ys)];
  const b =
    us.reduce((s, x, k) => s + (x - u) * (ys[k] - y), 0) / us.reduce((s, x) => s + (x - u) ** 2, 0);
  return { a: y - b * u, b };
};

const logModels = rotate(
  (i) => {
    const [x1, y1, x2, y2, x3] = at(TWO_POINTS, i);
    const [text, input] = at(LEARNING, i);
    const what =
      y2 > y1
        ? `${text} is ${y1} after ${x1} ${input} and ${y2} after ${x2} ${input}.`
        : `The score of a sensor is ${y1} at a distance of ${x1} meters and ${y2} at ${x2} meters.`;
    const b = (y2 - y1) / Math.log(x2 / x1);
    const a = y1 - b * Math.log(x1);
    return q(
      `${what} Construct the model L(x) = a + b ln(x) through both points. Then predict L(${x3}). ${LAST}`,
      [
        ["b, to three decimal places", round(b, 3)],
        ["a, to three decimal places", round(a, 3)],
        [`L(${x3}), to two decimal places`, round(a + b * Math.log(x3), 2)],
      ],
      "Write one equation for each point. Subtract one equation from the other to remove a. Keep the full calculator value of b.",
    );
  },
  (i) => {
    const [x1, k, y1, d] = at(EQUAL_FACTORS, i);
    return q(
      `A sensor score is S(d) = a + b ln(d) at a distance of d meters. The score is ${y1} at ${x1} meters and ${show(y1 + 2 * d)} at ${show(x1 * k * k)} meters. Use the fact that equal factors of the distance give equal changes of the score. ${LAST}`,
      [
        [`Exact change of the score when the distance is multiplied by ${k}`, d],
        [`Exact score at ${show(x1 * k)} meters`, y1 + d],
        [`Exact score at ${show(x1 * k ** 3)} meters`, y1 + 3 * d],
        ["b, to three decimal places", round(d / Math.log(k), 3)],
      ],
      `Find how many times you multiply the first distance by ${k} to get the second distance. For b, use the property for the difference of two logarithms.`,
    );
  },
  (i) => {
    const [ref, e1, e2, a, b, e3] = at(SCALES, i);
    const value = (e: number) => show(ref * 10 ** e);
    return q(
      `A sensor compares a signal A with the reference A₀ = ${ref} micrometers. The score is S(A) = a + b log(A/A₀), with base 10. A signal of ${value(e1)} micrometers gives the score ${show(a + b * e1)}. A signal of ${value(e2)} micrometers gives the score ${show(a + b * e2)}. Construct the model. ${EXACT}`,
      [
        ["b", b],
        ["a", a],
        [`Score for a signal of ${value(e3)} micrometers`, a + b * e3],
      ],
      "Divide each signal by the reference first. Find the common logarithm of each quotient. Then write two equations for a and b.",
    );
  },
  (i) => {
    const [a, x2, y2, x3] = at(FROM_ONE, i);
    const b = (y2 - a) / Math.log(x2);
    return q(
      `A model has the form f(x) = a + b ln(x). Its values are f(1) = ${show(a)} and f(${x2}) = ${y2}. Construct the model. Then predict f(${x3}) and decide how the prediction uses the interval from 1 to ${x2}. ${LAST}`,
      [
        ["a", a],
        ["b, to three decimal places", round(b, 3)],
        [`f(${x3}), to two decimal places`, round(a + b * Math.log(x3), 2)],
        choice(
          "Type of the prediction",
          x3 < x2 ? "Interpolation" : "Extrapolation",
          x3 < x2 ? "Extrapolation" : "Interpolation",
        ),
      ],
      "Find ln(1) first. This gives a immediately. Then use the second point to find b.",
    );
  },
  (i) => {
    const [a, b, errors, x3] = at(NOTED, i);
    const xs = i < 6 ? [2, 4, 9, 16, 25] : [1, 3, 8, 15, 30];
    const ys = xs.map((x, k) => round(a + b * Math.log(x) + errors[k] * (i < 6 ? 1 : -1), 1));
    const fit = logFit(xs, ys);
    const x = i < 6 ? x3 : x3 + 5;
    return q(
      `A table has the inputs x = ${xs.join(", ")} and the outputs y = ${list(ys)}, in that order. Use a logarithmic regression (LnReg) on a calculator to construct the model y = a + b ln(x). ${LAST}`,
      [
        ["a, to two decimal places", round(fit.a, 2)],
        ["b, to two decimal places", round(fit.b, 2)],
        [
          `Predicted output at x = ${x}, to one decimal place`,
          round(fit.a + fit.b * Math.log(x), 1),
        ],
      ],
      "Enter the inputs in one list and the outputs in a second list. Use the full calculator values of a and b for the prediction.",
    );
  },
);

// ---------- 963: semi-log plots, fit ----------

const RISES = "Straight line with a positive slope";
const FALLS = "Straight line with a negative slope";
const BENDS = "Not a straight line";
const LINES = [RISES, FALLS, BENDS];
/** Three data types for each question: 0 growth, 1 decay, 2 not exponential. */
const MIXES = [
  "021",
  "210",
  "102",
  "201",
  "012",
  "220",
  "120",
  "002",
  "211",
  "122",
  "010",
  "200",
  "021",
  "112",
  "202",
];
const RISING = [
  [3, 2],
  [5, 3],
  [16, 1.5],
  [2, 4],
  [40, 2.5],
  [7, 2],
  [64, 1.25],
];
const SINKING = [
  [100, 0.5],
  [81, 1 / 3],
  [250, 0.4],
  [64, 0.75],
  [320, 0.25],
  [625, 0.2],
];
const OTHER = [
  [2, 5, 10, 17],
  [4, 9, 14, 19],
  [6, 12, 20, 30],
  [90, 70, 50, 30],
  [3, 5, 9, 17],
];
// Input lists with unequal steps
const UNEVEN = [
  [0, 1, 3, 4],
  [1, 3, 4, 7],
  [0, 2, 3, 6],
  [2, 3, 5, 9],
  [1, 2, 5, 7],
];
const FORMULAS: ((i: number) => [string, (t: number) => number])[] = [
  (i) => {
    const [a, b] = [at([2, 5, 3, 7], i), at([2, 3, 1.5], i)];
    return [`${a} · ${b}^t`, (t) => a * b ** t];
  },
  (i) => {
    const [a, b] = [at([90, 40, 200], i), at([0.5, 0.8, 0.3, 0.6], i)];
    return [`${a} · ${b}^t`, (t) => a * b ** t];
  },
  (i) => {
    const [a, b] = [at([2, 7, 4], i), at([2, 3, 5, 4], i)];
    return at<[string, (t: number) => number]>(
      [
        [`${a} + ${b}^t`, (t) => a + b ** t],
        [`${a} + ${b}t`, (t) => a + b * t],
        [`${a} + ${b}t²`, (t) => a + b * t * t],
      ],
      i,
    );
  },
];
// base of the logarithm, first height, heights change for 1 unit, input list, bend
const HEIGHTS = [
  [2, 1, 1, 0],
  [10, 4, -1, 0],
  [2, 3, 1, 1],
  [3, 0, 1, 0],
  [2, 9, -1, 2],
  [10, 1, 0.5, 0],
  [5, 5, -1, 0],
  [2, 0, 2, 1],
  [3, 12, -2, 0],
  [2, 6, -1, 2],
  [10, 0, 1, 1],
  [2, 8, -0.5, 0],
  [3, 1, 2, 2],
  [2, 20, -2, 0],
  [2, 5, 0.5, 0],
];

const semiLogFit = rotate(
  (i) => {
    const types = [...at(MIXES, i)].map(Number);
    const sets = types.map((type, k) => {
      if (type === 2) return at(OTHER, i + k);
      const [a, b] = at(type === 0 ? RISING : SINKING, i + k);
      return [0, 1, 2, 3].map((n) => round(a * b ** n, 6));
    });
    const j = i % 3;
    return q(
      `Three data sets have the inputs x = 1, 2, 3 and 4. ${sets.map((ys, k) => `Set ${"ABC"[k]}: y = ${list(ys)}.`).join(" ")} Make a semi-log plot for each set. Use the height log(y), with base 10. Compare the slopes of the segments between consecutive points. Only a straight line that is not horizontal supports an exponential model. ${LAST}`,
      [
        ...types.map((type, k): Field => [`Semi-log plot of set ${"ABC"[k]}`, LINES[type], LINES]),
        [
          `Slope of the segment from x = 3 to x = 4 for set ${"ABC"[j]}, to three decimal places`,
          round(Math.log10(sets[j][3]) - Math.log10(sets[j][2]), 3),
        ],
      ],
      "Find log(y) for each output. Subtract consecutive heights. In a straight line, all segments have the same slope.",
    );
  },
  (i) => {
    const xs = at(UNEVEN, i);
    const type = i % 3;
    const [a, b] = at(
      type === 0
        ? RISING.slice(0, 2)
        : [
            [4096, 0.5],
            [4096, 0.25],
          ],
      i,
    );
    const ys =
      type === 2
        ? xs.map((x) => at([x * x + 3 * x + 2, 5 + 6 * x, 2 ** x + 6], Math.floor(i / 3)))
        : xs.map((x) => a * b ** x);
    const slope = (k: number) => (Math.log10(ys[k + 1]) - Math.log10(ys[k])) / (xs[k + 1] - xs[k]);
    return q(
      `The inputs x = ${xs.join(", ")} have the outputs y = ${list(ys)}, in that order. The input steps are not equal. Use a semi-log plot with the height log(y), base 10, to decide if an exponential model is appropriate. ${LAST}`,
      [
        ["Slope of the first segment, to three decimal places", round(slope(0), 3)],
        ["Slope of the second segment, to three decimal places", round(slope(1), 3)],
        ["Slope of the last segment, to three decimal places", round(slope(2), 3)],
        choice("Conclusion", ...order3(type)),
      ],
      "For each segment, divide the change of log(y) by the change of x. Then compare the three slopes.",
    );
  },
  (i) => {
    const types = [...at(MIXES, i + 4)].map(Number);
    const rules = types.map((type, k) => FORMULAS[type](i + 2 * k));
    const j = (i + 1) % 3;
    const f = rules[j][1];
    return q(
      `Three functions are P(t) = ${rules[0][0]}, Q(t) = ${rules[1][0]} and R(t) = ${rules[2][0]}. Evaluate each function at t = 0, 1, 2 and 3. Decide what each function looks like on a semi-log plot. The height is log(y), with base 10. ${LAST}`,
      [
        ...types.map((type, k): Field => [`Semi-log plot of ${"PQR"[k]}`, LINES[type], LINES]),
        [
          `Slope from t = 0 to t = 2 for ${"PQR"[j]} on the semi-log plot, to three decimal places`,
          round((Math.log10(f(2)) - Math.log10(f(0))) / 2, 3),
        ],
      ],
      "Find log(y) at each input. The plot is a straight line only if log(y) changes by equal amounts in equal steps.",
    );
  },
  (i) => {
    const [n, start, m, bend] = at(HEIGHTS, i);
    const xs = at(
      [
        [0, 1, 2, 3],
        [0, 2, 4, 6],
        [1, 2, 4, 5],
      ],
      i,
    );
    const zs = xs.map((x) => start + m * (x - xs[0]));
    if (bend) zs[bend] += bend;
    const slope = (k: number) => (zs[k + 1] - zs[k]) / (xs[k + 1] - xs[k]);
    const type = bend ? 2 : m > 0 ? 0 : 1;
    return q(
      `A semi-log plot shows points at the heights ${log(n, "y")} = ${list(zs)} for x = ${xs.join(", ")}, in that order. The data values y are not on the plot. Read the plot. Then decide if an exponential model is appropriate. ${EXACT}`,
      [
        ["Slope of the first segment", slope(0)],
        ["Slope of the second segment", slope(1)],
        ["Factor from the first y value to the last y value", n ** (zs[3] - zs[0])],
        choice("Conclusion", ...order3(type)),
      ],
      `Divide the change of the height by the change of x. One unit of height multiplies y by ${n}.`,
    );
  },
);
function order3(type: number): [string, ...string[]] {
  const all = [
    "Appropriate: exponential growth",
    "Appropriate: exponential decay",
    "Not appropriate: the slopes are different",
  ];
  return [all[type], ...all.filter((_, k) => k !== type)];
}

// ---------- 964: linearization ----------

// n, slope as p/r, a, first input, input step for the points of y = a·n^(px/r)
const EXACT_LINES = [
  [2, 1, 1, 3, 1, 2],
  [3, 1, 1, 5, 0, 2],
  [2, -1, 1, 96, 1, 2],
  [4, 1, 2, 7, 0, 2],
  [5, 1, 1, 2, 1, 1],
  [2, 2, 1, 5, 0, 2],
  [3, -1, 1, 162, 1, 1],
  [9, 1, 2, 4, 1, 1],
  [10, 1, 1, 6, 0, 1],
  [2, 3, 1, 3, 0, 1],
  [2, -2, 1, 320, 0, 1],
  [8, 1, 3, 9, 1, 2],
  [3, 2, 1, 2, 0, 1],
  [10, -1, 1, 7000, 0, 1],
  [2, 1, 1, 11, 2, 1],
];
// x1, y1, x2, y2, x3
const COMMON_LOG_LINES = [
  [1, 10, 4, 800, 6],
  [0, 5, 3, 42, 5],
  [2, 90, 5, 12, 7],
  [1, 4, 6, 210, 4],
  [0, 730, 4, 58, 2],
  [2, 15, 7, 960, 4],
  [1, 300, 4, 31, 3],
  [3, 8, 5, 47, 8],
  [0, 26, 5, 900, 7],
  [2, 640, 8, 17, 5],
  [1, 7, 5, 130, 9],
  [0, 1200, 3, 95, 4],
  [4, 36, 9, 560, 6],
  [2, 480, 6, 23, 3],
  [1, 19, 3, 88, 6],
];
// n, c, m, input for log_n(y) = c + mx
const GIVEN_LINES = [
  [10, 2, 0.5, 3],
  [2, 3, -0.4, 5],
  [10, 1.2, 0.08, 10],
  [3, 2, 0.6, 4],
  [10, 3.5, -0.25, 6],
  [2, 5.5, 0.75, 3],
  [10, 0.4, 0.31, 6],
  [5, 1.5, 0.2, 8],
  [10, 2.7, -0.12, 9],
  [2, 6, -1.3, 2],
  [10, 1, 0.45, 7],
  [3, 4.2, -0.5, 6],
  [10, 3, -0.6, 4],
  [2, 1.8, 0.9, 6],
  [5, 3, -0.35, 5],
];
// n, p, h, x0, first exponent: y = n^(first + p·k) at x = x0 + h·k
const STEPPED = [
  [3, 2, 2, 1, 1],
  [2, 1, 3, 1, 2],
  [2, -1, 3, 0, 8],
  [3, 1, 10, 10, 2],
  [5, 1, 2, 1, 1],
  [2, 3, 2, 4, 0],
  [10, -1, 4, 2, 5],
  [2, 2, 3, 5, 3],
  [3, -1, 2, 3, 6],
  [2, -2, 3, 1, 9],
  [10, 1, 5, 0, 1],
  [5, -1, 3, 2, 5],
  [2, 1, 4, 6, 5],
  [3, 1, 6, 3, 1],
  [2, -3, 4, 0, 13],
];

const linearization = rotate(
  (i) => {
    const [n, p, r, a, x0, step] = at(EXACT_LINES, i);
    const y = (x: number) => round(a * n ** ((p * x) / r), 9);
    return q(
      `An exponential model y = a · b^x contains the points (${x0}, ${show(y(x0))}) and (${x0 + 2 * step}, ${show(y(x0 + 2 * step))}). Let z = ${log(n, "y")}. The points (x, z) are on the line z = mx + c. The constant is c = ${log(n, "K")}. ${EXACT}`,
      [
        ["Slope m of the line", p / r],
        ["Number K", a],
        ["Base b of the exponential model", round(n ** (p / r), 9)],
        [`Output y of the model at x = ${x0 + step}`, y(x0 + step)],
      ],
      `Subtract the two z values. The difference is a logarithm of a quotient with base ${n}. Divide it by the change of x. Then go back to y with a power of ${n}.`,
    );
  },
  (i) => {
    const [x1, y1, x2, y2, x3] = at(COMMON_LOG_LINES, i);
    const m = Math.log10(y2 / y1) / (x2 - x1);
    const c = Math.log10(y1) - m * x1;
    return q(
      `The labels on a semi-log plot are the original y values. A straight line on the plot goes through the data points (${x1}, ${y1}) and (${x2}, ${y2}). Write the line log(y) = c + mx, with base 10. Then write the model y = a · b^x. ${LAST}`,
      [
        ["m, to four decimal places", round(m, 4)],
        ["c, to four decimal places", round(c, 4)],
        ["b, to three decimal places", round(10 ** m, 3)],
        ["a, to two decimal places", round(10 ** c, 2)],
        [`y at x = ${x3}, to the nearest whole number`, Math.round(10 ** (c + m * x3))],
      ],
      "Take the common logarithm of each y value. Find the slope between the two new points. Then use powers of 10 to go back to y.",
    );
  },
  (i) => {
    const [n, c, m, x] = at(GIVEN_LINES, i);
    return q(
      `A line on a semi-log plot has the equation ${log(n, "y")} = ${sum([c, ""], [m, "x"])}. Write the model for the original data as y = a · b^x. ${LAST}`,
      [
        ["a, to three decimal places", round(n ** c, 3)],
        ["b, to three decimal places", round(n ** m, 3)],
        [`y at x = ${x}, to two decimal places`, round(n ** (c + m * x), 2)],
      ],
      `Write the equation in exponential form with base ${n}. Then make a product of two powers. One power contains x.`,
    );
  },
  (i) => {
    const [n, p, h, x0, first] = at(STEPPED, i);
    const ks = [0, 1, 2, 3];
    const c = first * h - p * x0;
    return q(
      `The inputs x = ${ks.map((k) => x0 + h * k).join(", ")} have the outputs y = ${list(ks.map((k) => n ** (first + p * k)))}, in that order. Take ${log(n, "y")} to linearize the data. Write the line ${log(n, "y")} = c + mx and the model y = a · b^x. ${FRACTION}`,
      [
        ["Slope m (exact)", p / h],
        ["Constant c (exact)", c / h],
        ["Base b, to three decimal places", round(n ** (p / h), 3)],
        [`Output y of the model at x = ${x0 + 4 * h} (exact)`, n ** (first + 4 * p)],
      ],
      `Find the logarithm of each output. These heights change by equal amounts. The input step is ${h}, not 1.`,
    );
  },
);

const id = (name: string) => `math.us-hs.skill.${name}`;
export const b57: SkillQuestions[] = [
  { id: id("manipulate-exponential-expressions-into-standard-form"), make: standardForm },
  {
    id: id("model-with-exponential-functions-and-handle-hidden-proportionality"),
    make: exponentialModels,
  },
  { id: id("fit-three-function-families-to-data"), make: dataModels },
  { id: id("validate-function-models-with-residual-analysis"), make: residualAnalysis },
  { id: id("compute-and-analyze-function-compositions"), make: compositions },
  { id: id("evaluate-compositions-of-functions-for-given-values"), make: compositionValues },
  { id: id("decompose-a-function-into-a-composition"), make: decompositions },
  { id: id("construct-an-inverse-graph-for-an-exponential-function"), make: inverseGraphs },
  { id: id("identify-inverses-of-exponential-functions"), make: identifyInverses },
  { id: id("solve-exponential-and-logarithmic-equations"), make: logarithmicEquations },
  {
    id: id("solve-exponential-equations-by-rewriting-or-by-logarithms"),
    make: exponentialEquations,
  },
  { id: id("solve-exponential-and-logarithmic-inequalities"), make: logarithmicInequalities },
  {
    id: id("solve-exponential-inequalities-by-comparing-exponents-or-by-logarithms"),
    make: exponentialInequalities,
  },
  { id: id("construct-logarithmic-models-from-data"), make: logModels },
  { id: id("assess-exponential-fit-from-a-semi-log-plot"), make: semiLogFit },
  { id: id("use-semi-log-plots-to-linearize-exponential-data"), make: linearization },
];
