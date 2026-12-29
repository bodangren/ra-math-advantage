import { q, choice, round, graphInputs, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
/** Gives a varied whole number from 0 to n − 1. The sequence is the same in each run. */
type Vary = (n: number) => number;

/** Gives each list of cases its own number sequence. The order of the lists in this file is fixed. */
let lists = 0;
/** Finds `count` different parameter sets. `build` returns undefined for values that it rejects. */
function cases<T>(count: number, build: (vary: Vary, found: number) => T | undefined): T[] {
  const list: T[] = [];
  const seen = new Set<string>();
  const start = ++lists * 104729;
  for (let k = 1; list.length < count; k++) {
    if (k > 200000) throw new Error("Not enough different parameter sets.");
    let state = start + k * 7919;
    const vary: Vary = (n) => {
      state = (state + 0x6d2b79f5) | 0;
      let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
      mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed);
      return ((mixed ^ (mixed >>> 14)) >>> 0) % n;
    };
    const item = build(vary, list.length);
    const key = JSON.stringify(item);
    if (item === undefined || seen.has(key)) continue;
    seen.add(key);
    list.push(item);
  }
  return list;
}

/** Seeds rotate through the kinds of question. Each kind has its own list of cases. */
function rotate(id: string, ...kinds: ((index: number) => Question)[]): SkillQuestions {
  return {
    id: `math.us-hs.skill.${id}`,
    make: (seed) => kinds[seed % kinds.length](Math.floor(seed / kinds.length)),
  };
}
/** One kind of question: a list of cases and the text for one case. */
function kind<T>(
  count: number,
  build: (vary: Vary, found: number) => T | undefined,
  write: (item: T) => Question,
) {
  const list = cases(count, build);
  return (index: number) => write(list[index % list.length]);
}

const pick = <T>(vary: Vary, list: readonly T[]) => list[vary(list.length)];
const between = (vary: Vary, low: number, high: number) => low + vary(high - low + 1);
/** True if the rounded value is clear: the exact value is not close to a rounding tie. */
const clear = (x: number, places: number) => {
  const part = Math.abs(x) * 10 ** places;
  return Math.abs(part - Math.floor(part) - 0.5) > 0.02;
};
const oneOf = (label: string, correct: string, options: readonly string[]) =>
  choice(label, correct, ...options.filter((option) => option !== correct));

/** A choice field. The correct option moves one position with each turn. */
const turned = (label: string, turn: number, correct: string, ...others: string[]): Field => {
  const options = [...others];
  options.splice(turn % (others.length + 1), 0, correct);
  return [label, correct, options];
};

const show = (n: number) => String(n).replace("-", "−");
const comma = (n: number) => show(n).replace(/\d+/, (d) => d.replace(/\B(?=(\d{3})+$)/g, ","));
const small = (n: number, digits: string) => String(n).replace(/\d/g, (d) => digits[Number(d)]);
const lower = (n: number) => small(n, "₀₁₂₃₄₅₆₇₈₉");
const raised = (n: number) => small(n, "⁰¹²³⁴⁵⁶⁷⁸⁹").replace("-", "⁻");
const upper = (n: number) => (n === 1 ? "" : raised(n));
/** " + 3" or " − 3". Zero gives no text. */
const plus = (n: number) => (n === 0 ? "" : n > 0 ? ` + ${comma(n)}` : ` − ${comma(-n)}`);
const times = (m: number, v: string) => (m === 1 ? v : m === -1 ? `−${v}` : `${show(m)}${v}`);
/** The linear expression mx + c. A negative m comes second: 6 − 2x. */
const linear = (m: number, c: number, v = "x") =>
  m < 0 && c > 0 ? `${c} − ${times(-m, v)}` : times(m, v) + plus(c);
const power = (base: string | number, exponent: string) =>
  `${base}^${/^\w$/.test(exponent) ? exponent : `(${exponent})`}`;
/** The text of b^p. A negative p gives a unit fraction. */
const powerText = (b: number, p: number) => (p < 0 ? `1/${comma(b ** -p)}` : comma(b ** p));
const baseText = (b: number, p: number) => (p < 0 ? `(1/${comma(b ** -p)})` : String(b ** p));
const log = (base: number, argument: string) =>
  `${base < 1 ? `log_(1/${Math.round(1 / base)})` : `log${lower(base)}`}${/^(\w|\d+)$/.test(argument) ? ` ${argument}` : `(${argument})`}`;

const relations = ["<", ">", "≤", "≥"] as const;
type Relation = (typeof relations)[number];
const flip = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" } as const;
const solutions = {
  "<": "x < c, or (−∞, c)",
  "≤": "x ≤ c, or (−∞, c]",
  ">": "x > c, or (c, ∞)",
  "≥": "x ≥ c, or [c, ∞)",
};
const solution = (relation: Relation) =>
  oneOf("Solution", solutions[relation], Object.values(solutions));

const ranges = {
  inside: "Interpolation: the input is inside the data range",
  above: "Extrapolation: the input is above the data range",
  below: "Extrapolation: the input is below the data range",
};
const rangeOf = (x: number, from: number, to: number) =>
  x < from ? ranges.below : x > to ? ranges.above : ranges.inside;
const predictionType = (x: number, from: number, to: number) =>
  oneOf("Type of prediction", rangeOf(x, from, to), Object.values(ranges));

// ---------- 121 Scatter plots ----------
type Pairs = {
  text: string;
  across: string;
  up: string;
  x0: number;
  dx: number;
  y0: number;
  dy: number;
};
const pairStories: Pairs[] = [
  {
    text: "A manager uses the number of workers on a job to predict the time for the job.",
    across: "Number of workers",
    up: "Time (minutes)",
    x0: 4,
    dx: 2,
    y0: 96,
    dy: -7,
  },
  {
    text: "A family uses the age of a child to predict the monthly cost of food.",
    across: "Age (years)",
    up: "Monthly cost (dollars)",
    x0: 2,
    dx: 3,
    y0: 120,
    dy: 26,
  },
  {
    text: "A coach uses the hours of practice to predict the points in a game.",
    across: "Practice (hours)",
    up: "Points",
    x0: 1,
    dx: 1,
    y0: 6,
    dy: 2,
  },
  {
    text: "A store uses the outdoor temperature to predict the number of cold drinks that it sells.",
    across: "Temperature (°C)",
    up: "Cold drinks sold",
    x0: 12,
    dx: 3,
    y0: 140,
    dy: 55,
  },
  {
    text: "A driver uses the distance of a trip to predict the fuel that the car needs.",
    across: "Distance (km)",
    up: "Fuel (liters)",
    x0: 20,
    dx: 25,
    y0: 3,
    dy: 2,
  },
  {
    text: "A buyer uses the age of a bike to predict its price.",
    across: "Age (years)",
    up: "Price (dollars)",
    x0: 1,
    dx: 1,
    y0: 460,
    dy: -48,
  },
  {
    text: "A biologist uses the depth of the water to predict its temperature.",
    across: "Depth (meters)",
    up: "Water temperature (°C)",
    x0: 5,
    dx: 5,
    y0: 24,
    dy: -2,
  },
];
const steps = [1, 2, 5, 10, 20, 50, 100, 200];
/** Six pairs near a line, in mixed order. The horizontal values are different. */
function pairData(vary: Vary, story: Pairs) {
  const order = [3, 0, 5, 1, 4, 2];
  const turn = vary(6);
  const unit = Math.max(1, Math.floor(Math.abs(story.dy) / 4));
  return order.map((_, j) => {
    const t = order[(j + turn) % 6];
    return [
      story.x0 + story.dx * t + (story.dx > 2 ? vary(2) : 0),
      story.y0 + story.dy * t + unit * (vary(5) - 2),
    ] as [number, number];
  });
}
const pairText = (points: [number, number][]) =>
  points.map(([x, y]) => `(${comma(x)}, ${comma(y)})`).join(", ");
const byInput = (points: [number, number][]) => [...points].sort((a, b) => a[0] - b[0]);

const scatter = rotate(
  "construct-scatter-plots-from-paired-data",
  kind(
    20,
    (vary, found) => {
      const story = pairStories[found % pairStories.length];
      const points = pairData(vary, story);
      const top = Math.max(...points.map(([, y]) => y));
      const step = steps.find((s) => 10 * s >= top);
      const [first, second] = [points[vary(3)], points[3 + vary(3)]];
      return step && points.every(([, y]) => y > 0) && first[1] !== second[1]
        ? { story, points, step, first, second }
        : undefined;
    },
    ({ story, points, step, first, second }) =>
      q(
        `${story.text} Each pair is (${story.across}, ${story.up}): ${pairText(points)}. Prepare a scatter plot on paper. The vertical axis starts at 0 and has 10 equal intervals. One interval can stand for 1, 2, 5, 10, 20, 50, 100 or 200 units.`,
        [
          oneOf("Variable on the horizontal axis", story.across, [
            story.across,
            story.up,
            "Day of the measurement",
          ]),
          ["Smallest interval size that lets all six points fit", step],
          [
            `With this interval size, how many intervals above 0 is the point at ${first[0]}? Enter a decimal if necessary`,
            round(first[1] / step, 4),
          ],
          [
            `How many intervals above 0 is the point at ${second[0]}? Enter a decimal if necessary`,
            round(second[1] / step, 4),
          ],
        ],
        "Put the variable that makes the prediction on the horizontal axis. Then compare the greatest vertical value with 10 intervals.",
      ),
  ),
  kind(
    20,
    (vary, found) => {
      const story = pairStories[(found * 2 + 1) % pairStories.length];
      const points = pairData(vary, story).slice(0, 5);
      return points.every(([, y]) => y > 0) ? { story, points } : undefined;
    },
    ({ story, points }) => {
      const sorted = byInput(points);
      return q(
        `${story.text} The two lists have the same order. ${story.across}: ${points.map(([x]) => x).join(", ")}. ${story.up}: ${points.map(([, y]) => comma(y)).join(", ")}. Make the scatter plot. Type the height of each point to plot it.`,
        sorted.map(([x, y]): Field => [`Height of the point at ${x} on the horizontal axis`, y]),
        "The first number of one list goes with the first number of the other list. Find each horizontal value in its list first.",
        graphInputs(
          sorted.map(([x]) => x),
          sorted.map(([, y]) => y),
          `Horizontal axis: ${story.across}. Vertical axis: ${story.up}. A point appears when you type its height.`,
        ),
      );
    },
  ),
  kind(
    20,
    (vary, found) => {
      const stories = [
        ["hours of practice", "goals"],
        ["days of training", "push-ups"],
        ["years of school", "books read"],
        ["cups of water", "centimeters of growth"],
        ["kilometers of the trip", "stops"],
      ];
      const xs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(() => vary(10) < 7).slice(0, 6);
      if (xs.length < 6) return undefined;
      const points = xs.map((x) => [x, between(vary, 1, 10)] as [number, number]);
      const bad = vary(6);
      const wrong = points[bad][1] + pick(vary, [-3, -2, 2, 3]);
      if (wrong < 1 || wrong > 10 || Math.max(...points.map(([, y]) => y)) < 9) return undefined;
      const turn = 1 + vary(5);
      const table = points.map((_, j) => points[(j * 5 + turn) % 6]);
      return {
        names: stories[found % 5],
        table,
        points,
        bad,
        wrong,
        missing: found % 2 === 1,
      };
    },
    ({ names: [across, up], table, points, bad, wrong, missing }) => {
      const drawn = missing
        ? points.filter((_, j) => j !== bad)
        : points.map(([x, y], j): [number, number] => [x, j === bad ? wrong : y]);
      const [x, y] = points[bad];
      const chart: Chart = {
        kind: "scatter",
        points: drawn,
        description: `A scatter plot with ${drawn.length} points: ${pairText(drawn)}.`,
      };
      const data = `The data pairs are (${across}, ${up}): ${pairText(table)}.`;
      return missing
        ? q(
            `${data} A student plots the data, but one point is missing from the scatter plot. Find the missing point.`,
            [
              ["Horizontal coordinate of the missing point", x],
              ["Vertical coordinate of the missing point", y],
            ],
            "Find each data pair on the scatter plot. Read the horizontal axis first.",
            chart,
          )
        : q(
            `${data} A student plots the data, but one point has the wrong height. Find and correct this point.`,
            [
              ["Horizontal coordinate of the wrong point", x],
              ["Height at which the student plotted the point", wrong],
              ["Correct height of the point", y],
            ],
            "Compare each point on the scatter plot with its data pair. Read the horizontal axis first.",
            chart,
          );
    },
  ),
);

// ---------- 724 Regression equations and R² ----------
/** Least-squares line for v against u, with the coefficient of determination. */
function lineFit(u: number[], v: number[]) {
  const mean = (list: number[]) => list.reduce((sum, item) => sum + item, 0) / list.length;
  const [mu, mv] = [mean(u), mean(v)];
  const b = mean(u.map((a, j) => (a - mu) * (v[j] - mv))) / mean(u.map((a) => (a - mu) ** 2));
  const a = mv - b * mu;
  const r2 = 1 - mean(v.map((y, j) => (y - a - b * u[j]) ** 2)) / mean(v.map((y) => (y - mv) ** 2));
  return { a, b, r2 };
}
/** Least-squares parabola y = ax² + bx + c. */
function parabolaFit(xs: number[], ys: number[]) {
  // Remove the linear part of x², then fit the remainder.
  const square = lineFit(
    xs,
    xs.map((x) => x * x),
  );
  const line = lineFit(xs, ys);
  const extra = xs.map((x) => x * x - square.a - square.b * x);
  const a =
    extra.reduce((sum, e, j) => sum + e * ys[j], 0) / extra.reduce((sum, e) => sum + e * e, 0);
  const b = line.b - a * square.b;
  const c = line.a - a * square.a;
  const mean = ys.reduce((sum, y) => sum + y, 0) / ys.length;
  const r2 =
    1 -
    ys.reduce((sum, y, j) => sum + (y - a * xs[j] ** 2 - b * xs[j] - c) ** 2, 0) /
      ys.reduce((sum, y) => sum + (y - mean) ** 2, 0);
  return { a, b, c, r2 };
}
type Model = { name: string; rule: string; r2: number; at: (x: number) => number };
function models(xs: number[], ys: number[]): Record<"linear" | "quadratic" | "exponential", Model> {
  const line = lineFit(xs, ys);
  const curve = parabolaFit(xs, ys);
  const growth = lineFit(xs, ys.map(Math.log));
  const [m, k] = [round(line.b, 1), round(line.a, 1)];
  const [a, b, c] = [round(curve.a, 2), round(curve.b, 1), round(curve.c, 1)];
  const [start, factor] = [round(Math.exp(growth.a), 1), round(Math.exp(growth.b), 3)];
  return {
    linear: {
      name: "Linear",
      rule: `y = ${linear(m, k).replace(/^(.*) − (.*x)$/, "−$2 + $1")}`,
      r2: round(line.r2, 3),
      at: (x) => m * x + k,
    },
    quadratic: {
      name: "Quadratic",
      rule: `y = ${times(a, "x²")}${b < 0 ? ` − ${comma(-b)}x` : ` + ${comma(b)}x`}${plus(c)}`,
      r2: round(curve.r2, 3),
      at: (x) => a * x * x + b * x + c,
    },
    exponential: {
      name: "Exponential",
      rule: `y = ${comma(start)}(${factor})^x`,
      r2: round(growth.r2, 3),
      at: (x) => start * factor ** x,
    },
  };
}
const fitStories = [
  ["the number y of visitors to a park, in hundreds", "x years after 2010"],
  ["the price y of one share of a company, in dollars", "x months after January"],
  ["the monthly sales y of a product, in thousands of dollars", "x months after its release"],
  ["the water level y in a reservoir, in centimeters", "x weeks after 1 May"],
  ["the number y of bike rentals in a city, in thousands", "x years after 2015"],
  ["the mean number y of passengers on a train", "x hours after 6:00 a.m."],
];
const regression = rotate(
  "source-objective-3-6",
  kind(
    60,
    (vary, found) => {
      const from = 2 + vary(3);
      const xs = [0, 1, 2, 3, 4, 5].map((j) => from + j);
      const shape = found % 3;
      const noise = () => (vary(9) - 4) / 2;
      // The pair of models rotates, and so does the model that fits better.
      const ys =
        shape === 0
          ? (([h, a, k]) => xs.map((x) => round(k + a * (x - h) ** 2 + noise(), 1)))([
              from + 1 + vary(5),
              pick(vary, [-3, -2.5, -2, 2, 2.5, 3]),
              90 + 5 * vary(9),
            ])
          : shape === 1
            ? ((start, factor) =>
                xs.map((x) => round(start * factor ** x * (1 + noise() / 60), 1)))(
                20 + 5 * vary(8),
                pick(vary, [1.3, 1.4, 1.6, 1.8, 1.9, 0.62, 0.7]),
              )
            : ((m, k) => xs.map((x) => round(k + m * x + noise() * 2, 1)))(
                pick(vary, [-9, -8, 7, 8, 9, 11]),
                100 + 4 * vary(9),
              );
      if (ys.some((y) => y < 4 || y > 2000)) return undefined;
      const fits = models(xs, ys);
      const [good, other] =
        shape === 0
          ? [fits.quadratic, pick(vary, [fits.linear, fits.exponential])]
          : shape === 1
            ? [fits.exponential, found % 2 ? fits.quadratic : fits.linear]
            : [fits.linear, fits.exponential];
      const place = Math.floor(found / 3) % 3;
      const input = place === 0 ? from + 2.5 : place === 1 ? from + 7 + vary(2) : from - 2;
      const value = good.at(input);
      return good.r2 - other.r2 >= 0.003 &&
        good.r2 > 0.8 &&
        good.r2 < 0.9995 &&
        value > 1 &&
        clear(value, 1)
        ? { story: fitStories[(found * 5 + place) % 6], from, xs, ys, good, other, input, value }
        : undefined;
    },
    ({ story, from, xs, ys, good, other, input, value }) => {
      const [one, two] = [good, other].sort((a, b) => a.rule.length - b.rule.length);
      return q(
        `A table gives ${story[0]}, ${story[1]}: ${pairText(xs.map((x, j) => [x, ys[j]]))}. A calculator gives two regression models. ${one.name}: ${one.rule}, with R² = ${one.r2}. ${two.name}: ${two.rule}, with R² = ${two.r2}. Compare the two models. Use the equation of the better model to predict y for x = ${input}.`,
        [
          choice("Model that fits the data better", good.name, other.name),
          ["Percent of the variation in y that the better model explains", round(100 * good.r2, 1)],
          [
            `Prediction for x = ${input}. Use the equation as shown. Round to one decimal place`,
            round(value, 1),
          ],
          oneOf("How reliable is the prediction?", rangeOf(input, from, from + 5), [
            ...Object.values(ranges),
          ]),
        ],
        "Compare each R² with 1. Then substitute the input in the equation of the better model. Compare the input with the inputs in the table.",
      );
    },
  ),
);
// The options of the last field state the reason for the reliability.
const reliability: Record<string, string> = {
  [ranges.inside]: "More reliable: x is inside the data range",
  [ranges.above]: "Less reliable: x is above the data range, and the pattern can change",
  [ranges.below]: "Less reliable: x is below the data range, and the pattern can be different",
};
const regressionSet: SkillQuestions = {
  id: regression.id,
  make: (seed) => {
    const question = regression.make(seed);
    const [label, key, options] = question.fields[3];
    question.fields[3] = [
      label,
      reliability[key as string],
      options!.map((option) => reliability[option]).sort(),
    ];
    return question;
  },
};

// ---------- 808 Exponential equations ----------
const greatestPower: Record<number, number> = { 2: 6, 3: 5, 5: 3, 6: 2, 7: 2, 10: 3 };
/** (b^p)^(mx + c) and (b^r)^(nx + d) are equal at x. */
type SameBase = {
  b: number;
  p: number;
  r: number;
  m: number;
  c: number;
  n: number;
  d: number;
  x: number;
};
function sameBase(vary: Vary, signs: [number, number]): SameBase | undefined {
  const b = pick(vary, [2, 2, 3, 3, 5, 6, 7, 10]);
  const p = signs[0] * between(vary, 1, greatestPower[b]);
  const r = signs[1] * between(vary, 1, greatestPower[b]);
  const [m, n] = [between(vary, 1, 5), between(vary, 0, 4)];
  const [c, d] = [between(vary, -7, 7), n ? between(vary, -7, 7) : between(vary, 1, 4)];
  const slope = p * m - r * n;
  const x = (r * d - p * c) / slope;
  if (p === r || (Math.abs(p) === 1 && Math.abs(r) === 1 && b === 10)) return undefined;
  if (!slope || !Number.isInteger(x) || x === 0 || Math.abs(x) > 12) return undefined;
  if (Math.abs(p * (m * x + c)) > 60 || (!n && b ** Math.abs(r * d) > 100000)) return undefined;
  return { b, p, r, m, c, n, d, x };
}
const leftSide = ({ b, p, m, c }: SameBase) => power(baseText(b, p), linear(m, c));
const rightSide = ({ b, r, n, d }: SameBase) =>
  n ? power(baseText(b, r), linear(n, d)) : powerText(b, r * d);
const commonBaseHint =
  "Write both sides as powers of the same base. A reciprocal has a negative exponent. Then compare the exponents.";
const sameBaseEquation = (item: SameBase) =>
  q(
    `Solve the equation ${leftSide(item)} = ${rightSide(item)}. Then check your answer in both sides.`,
    [
      ["x, as an integer or a fraction", item.x],
      [
        `Check: at this x, each side is equal to ${item.b}^n. Enter n`,
        item.p * (item.m * item.x + item.c),
      ],
    ],
    commonBaseHint,
  );
const exponentialEquations = rotate(
  "solve-exponential-equations-in-one-variable",
  kind(
    15,
    (vary) => {
      const item = sameBase(vary, [1, 1]);
      return item && item.n && item.p > 1 ? item : undefined;
    },
    sameBaseEquation,
  ),
  kind(15, (vary, found) => sameBase(vary, found % 3 ? [-1, 1] : [1, -1]), sameBaseEquation),
  kind(
    15,
    (vary) => {
      const b = pick(vary, [2, 3, 4, 5, 6, 10]);
      const r = between(vary, 1, b < 4 ? 6 : 3);
      const [a, m, c, extra] = [
        between(vary, 2, 9),
        pick(vary, [1, 2, 3, 4, -1, -2]),
        between(vary, -5, 5),
        pick(vary, [0, 0, 4, 7, -5, -8]),
      ];
      const x = (r - c) / m;
      return a !== b && x !== 0 && Number.isInteger(12 * x)
        ? { a, b, m, c, r, extra, x }
        : undefined;
    },
    ({ a, b, m, c, r, extra, x }) =>
      q(
        `Solve the equation ${a} · ${power(b, linear(m, c))}${plus(extra)} = ${comma(a * b ** r + extra)}. First isolate the power.`,
        [
          [`Value of ${power(b, linear(m, c))}`, b ** r],
          ["x, as an integer or a fraction", x],
        ],
        "Undo the operations outside the power first. Then write the number as a power of the same base.",
      ),
  ),
  kind(
    15,
    (vary) => {
      const [top, bottom] = pick(vary, [
        [2, 3],
        [3, 4],
        [2, 5],
        [3, 5],
        [4, 5],
        [5, 6],
        [2, 7],
      ]);
      const [m, n] = [between(vary, 1, 5), between(vary, 0, 4)];
      const [c, d] = [between(vary, -8, 8), between(vary, 1, 3)];
      const x = (-d - c) / (m + n);
      return x !== 0 && Number.isInteger(6 * x) ? { top, bottom, m, c, n, d, x } : undefined;
    },
    ({ top, bottom, m, c, n, d, x }) =>
      q(
        `Solve the equation ${power(`(${top}/${bottom})`, linear(m, c))} = ${n ? power(`(${bottom}/${top})`, linear(n, d)) : `${bottom ** d}/${top ** d}`}. Then check your answer in both sides.`,
        [
          ["x, as an integer or a fraction", x],
          [
            `Check: at this x, each side is equal to (${top}/${bottom})^n. Enter n, as an integer or a fraction`,
            m * x + c,
          ],
        ],
        commonBaseHint,
      ),
  ),
);

// ---------- 809 Exponential inequalities ----------
const sameBaseInequality = ([item, sign]: [SameBase, Relation]) => {
  // A power with base b > 1 keeps the direction of its exponents.
  const slope = item.p * item.m - item.r * item.n;
  return q(
    `Solve the inequality ${leftSide(item)} ${sign} ${rightSide(item)}. Let c be the boundary value.`,
    [["c, as an integer or a fraction", item.x], solution(slope > 0 ? sign : flip[sign])],
    "Write both sides as powers of the same base. Compare this base with 1 before you compare the exponents.",
  );
};
const wanted = (found: number, slope: number) => {
  const relation = relations[(found * 3 + 1) % 4];
  return slope > 0 ? relation : flip[relation];
};
const exponentialInequalities = rotate(
  "solve-exponential-inequalities-in-one-variable",
  kind(
    30,
    (vary, found): [SameBase, Relation] | undefined => {
      const item = sameBase(vary, [1, 1]);
      if (!item || item.p === 1) return undefined;
      const slope = item.p * item.m - item.r * item.n;
      return (found % 3 === 0) === slope < 0 ? [item, wanted(found, slope)] : undefined;
    },
    sameBaseInequality,
  ),
  kind(
    30,
    (vary, found): [SameBase, Relation] | undefined => {
      const item = sameBase(vary, found % 2 ? [-1, -1] : found % 4 ? [-1, 1] : [1, -1]);
      return item && [item, wanted(found + 2, item.p * item.m - item.r * item.n)];
    },
    sameBaseInequality,
  ),
);
const logInequalities = rotate(
  "solve-exponential-inequalities-by-using-common-logarithms",
  kind(
    30,
    (vary, found) => {
      const a = pick(vary, [2, 3, 5, 6, 7, 8, 11, 12, 0.6, 0.8, 0.3, 1.5]);
      const m = pick(vary, [1, 2, 3, 4, -1, -2, 5]);
      const c = between(vary, -6, 6);
      const n = a < 1 ? pick(vary, [0.07, 0.2, 0.45, 3, 12]) : between(vary, 13, 190);
      const slope = m * Math.log10(a);
      const x = (Math.log10(n) - c * Math.log10(a)) / slope;
      const direct = Math.log(n) / Math.log(a);
      return (found % 3 === 0) === slope < 0 &&
        Math.abs(direct - Math.round(direct)) > 0.05 &&
        clear(slope, 4) &&
        clear(x, 4)
        ? { a, m, c, n, slope, x, sign: wanted(found + 1, slope) }
        : undefined;
    },
    ({ a, m, c, n, slope, x, sign }) =>
      q(
        `Solve the inequality ${power(a, linear(m, c))} ${sign} ${n} by using common logarithms (base 10). Let c be the boundary value. Do not round before the last step.`,
        [
          [
            "Coefficient of x after you take common logarithms and distribute, to four decimal places",
            round(slope, 4),
          ],
          ["c, to four decimal places", round(x, 4)],
          solution(slope > 0 ? sign : flip[sign]),
        ],
        "Take the common logarithm of both sides. Use the Power Property. Find the sign of the number that you divide by.",
      ),
  ),
  kind(
    30,
    (vary, found) => {
      const [a, b] = [pick(vary, [2, 3, 5, 6, 7, 11]), pick(vary, [2, 3, 4, 5, 8, 9, 10, 12])];
      const [m, n] = [between(vary, 1, 4), between(vary, 1, 4)];
      const c = between(vary, -5, 5);
      const slope = m * Math.log10(a) - n * Math.log10(b);
      const x = (-c * Math.log10(a)) / slope;
      return c !== 0 &&
        a % b !== 0 &&
        b % a !== 0 &&
        (found % 2 === 0) === slope < 0 &&
        Math.abs(slope) > 0.08 &&
        clear(slope, 4) &&
        clear(x, 4)
        ? { a, b, m, n, c, slope, x, sign: wanted(found + 3, slope) }
        : undefined;
    },
    ({ a, b, m, n, c, slope, x, sign }) =>
      q(
        `Solve the inequality ${power(a, linear(m, c))} ${sign} ${power(b, linear(n, 0))} by using common logarithms (base 10). Collect all terms with x on the left side. Let c be the boundary value. Do not round before the last step.`,
        [
          ["Coefficient of x on the left side, to four decimal places", round(slope, 4)],
          ["c, to four decimal places", round(x, 4)],
          solution(slope > 0 ? sign : flip[sign]),
        ],
        "Take the common logarithm of both sides. Use the Power Property and distribute. Find the sign of the coefficient before you divide.",
      ),
  ),
);

// ---------- Change of base ----------
/** A base and an argument whose logarithm is not close to a whole number. */
const unequalBase = (vary: Vary) => {
  const [b, n] = [pick(vary, [2, 3, 4, 5, 6, 7, 8, 9, 11, 12]), between(vary, 2, 200)];
  const value = Math.log(n) / Math.log(b);
  return Math.abs(value - Math.round(value)) > 0.05 &&
    [value, Math.log10(n), Math.log10(b), Math.log(n), Math.log(b)].every((x) => clear(x, 4))
    ? { b, n, value }
    : undefined;
};
const baseHint =
  "Change of Base Formula: logₐ n = log n / log a. You can use any base for the two logarithms.";
const changeOfBase = rotate(
  "evaluate-logarithms-with-the-change-of-base-formula",
  kind(15, unequalBase, ({ b, n, value }) =>
    q(
      `Write log${lower(b)} ${n} as a quotient of two common logarithms (base 10). Then find its value with a calculator. Do not round before the last step.`,
      [
        ["Numerator of the quotient, to four decimal places", round(Math.log10(n), 4)],
        ["Denominator of the quotient, to four decimal places", round(Math.log10(b), 4)],
        [`Value of log${lower(b)} ${n}, to four decimal places`, round(value, 4)],
      ],
      baseHint,
    ),
  ),
  kind(
    15,
    (vary, found) => {
      const item = unequalBase(vary);
      return item && item.n > item.b ? { ...item, found } : undefined;
    },
    ({ b, n, value, found }) =>
      q(
        `Evaluate log${lower(b)} ${n}. First find the two whole numbers next to the value. Then use natural logarithms.`,
        [
          ["Greatest whole number that is less than the value", Math.floor(value)],
          turned(
            "Expression with the same value",
            found,
            `ln ${n} / ln ${b}`,
            `ln ${b} / ln ${n}`,
            `ln(${n}/${b})`,
            `ln ${n} − ln ${b}`,
          ),
          ["Value, to four decimal places", round(value, 4)],
        ],
        baseHint,
      ),
  ),
  kind(
    15,
    (vary) => {
      const [a, m] = pick(vary, [
        [2, 2],
        [2, 3],
        [2, 4],
        [2, 5],
        [3, 2],
        [3, 3],
        [3, 4],
        [5, 2],
        [5, 3],
        [10, 2],
        [10, 3],
      ] as const);
      const v = between(vary, -9, 14);
      return v !== 0 && v !== m ? { a, m, v } : undefined;
    },
    ({ a, m, v }) =>
      q(
        `For x > 0, log${lower(a ** m)} x = k · log${lower(a)} x. Find k. Then find log${lower(a ** m)} x for the number x with log${lower(a)} x = ${show(v)}.`,
        [
          ["k, as an integer or a fraction", 1 / m],
          [`log${lower(a ** m)} x, as an integer or a fraction`, v / m],
        ],
        `Write log${lower(a ** m)} x as a quotient of logarithms with base ${a}. Then evaluate the denominator.`,
      ),
  ),
  kind(
    15,
    (vary) => {
      const item = unequalBase(vary);
      if (!item) return undefined;
      const [c, k] = [between(vary, 2, 9), between(vary, -12, 15)];
      const total = c * item.value + k;
      return clear(total, 3) && k !== 0 ? { ...item, c, k, total } : undefined;
    },
    ({ b, n, c, k, value, total }) =>
      q(
        `Let f(x) = ${c} log${lower(b)} x${plus(k)}. Find f(${n}). Do not round before the last step.`,
        [
          [`log${lower(b)} ${n}, to four decimal places`, round(value, 4)],
          [`f(${n}), to three decimal places`, round(total, 3)],
        ],
        baseHint,
      ),
  ),
);

// ---------- 811 Continuous compounding ----------
const amounts = [450, 600, 750, 850, 1200, 1500, 2400, 3200, 5000, 6800, 8000, 12500];
type Deposit = { principal: number; percent: number; time: number; balance: number };
function deposit(vary: Vary, time: number): Deposit | undefined {
  const [principal, percent] = [pick(vary, amounts), between(vary, 8, 79) / 10];
  const balance = principal * Math.exp((percent / 100) * time);
  return clear(balance, 2) && clear(balance - principal, 2)
    ? { principal, percent, time, balance }
    : undefined;
}
const rateField = (percent: number): Field => [
  "Annual rate r as a decimal",
  round(percent / 100, 6),
];
const compoundHint =
  "Write the rate as a decimal. Write the time in years. Then use A = Pe^(rt) and keep the unrounded value of the power.";
const compounding = rotate(
  "calculate-a-continuously-compounded-balance",
  kind(
    15,
    (vary) => deposit(vary, between(vary, 3, 18)),
    ({ principal, percent, time, balance }) =>
      q(
        `An account starts with $${comma(principal)}. It earns ${percent}% interest per year, compounded continuously. Find the balance after ${time} years. Nobody adds or removes money.`,
        [
          rateField(percent),
          ["Exponent rt", round((percent * time) / 100, 6)],
          ["Balance in dollars, to the nearest cent", round(balance, 2)],
        ],
        compoundHint,
      ),
  ),
  kind(
    15,
    (vary) => {
      const months = pick(vary, [3, 6, 9, 15, 18, 21, 27, 30, 42]);
      const item = deposit(vary, months / 12);
      return item && { ...item, months };
    },
    ({ principal, percent, months, time, balance }) =>
      q(
        `A bank account has $${comma(principal)}. The balance grows continuously at an annual rate of ${percent}%. Find the balance after ${months} months. Nobody adds or removes money.`,
        [
          ["Time t in years, as a decimal or a fraction", time],
          rateField(percent),
          ["Balance in dollars, to the nearest cent", round(balance, 2)],
        ],
        compoundHint,
      ),
  ),
  kind(
    15,
    (vary) => deposit(vary, between(vary, 2, 15)),
    ({ principal, percent, time, balance }) =>
      q(
        `A student deposits $${comma(principal)} and leaves it for ${time} years. The interest rate is ${percent}% per year with continuous compounding. How much interest does the account earn?`,
        [
          ["Balance in dollars, to the nearest cent", round(balance, 2)],
          ["Interest in dollars, to the nearest cent", round(balance - principal, 2)],
        ],
        "First find the balance with A = Pe^(rt). Write the rate as a decimal. Then remove the amount that the student deposited.",
      ),
  ),
  kind(
    15,
    (vary, found) => {
      const time = between(vary, 3, 16);
      const [a, b] = [deposit(vary, time), deposit(vary, time)];
      return a &&
        b &&
        a.principal !== b.principal &&
        a.percent < b.percent === a.principal > b.principal &&
        a.balance > b.balance === (found % 2 === 0) &&
        Math.abs(a.balance - b.balance) < 0.25 * a.balance
        ? { a, b, time }
        : undefined;
    },
    ({ a, b, time }) =>
      q(
        `Account A starts with $${comma(a.principal)} and earns ${a.percent}% per year. Account B starts with $${comma(b.principal)} and earns ${b.percent}% per year. Both accounts compound interest continuously. Compare the balances after ${time} years.`,
        [
          ["Balance of account A in dollars, to the nearest cent", round(a.balance, 2)],
          ["Balance of account B in dollars, to the nearest cent", round(b.balance, 2)],
          choice(
            "Account with the greater balance",
            a.balance > b.balance ? "Account A" : "Account B",
            a.balance > b.balance ? "Account B" : "Account A",
          ),
        ],
        compoundHint,
      ),
  ),
);

// ---------- 821 Interpolation and extrapolation ----------
type Prediction = {
  text: string;
  rule: string;
  at: (x: number) => number;
  from: number;
  to: number;
  inputs: [number, number, number, number, number];
  output: string;
  /** The model uses years after this year. */
  year?: number;
  ask: "assumption" | "restriction";
  limit: string[];
  /** The first event makes the model unreliable. */
  event: string[];
};
const predictions: Prediction[] = [
  {
    text: "The model gives the height of a candle, in centimeters, x hours after a person lights it.",
    rule: "h(x) = −2x + 24",
    at: (x) => -2 * x + 24,
    from: 2,
    to: 7,
    inputs: [4.5, 9, 0.5, 10.5, 6.5],
    output: "Predicted height in centimeters",
    ask: "restriction",
    limit: [
      "The height cannot be less than 0 cm",
      "The height must increase with time",
      "The time must be a whole number of hours",
      "The height must always be greater than 24 cm",
    ],
    event: [
      "A wind makes the candle burn faster",
      "The candle burns 2 cm in one hour",
      "A person records the height each hour",
      "The candle is 24 cm high at the start",
    ],
  },
  {
    text: "The model gives the volume of water in a tank, in liters, x minutes after a pump starts.",
    rule: "V(x) = 150x + 400",
    at: (x) => 150 * x + 400,
    from: 3,
    to: 12,
    inputs: [15, 1, 7.5, 20, 10.5],
    output: "Predicted volume in liters",
    ask: "restriction",
    limit: [
      "The volume cannot be greater than the capacity of the tank",
      "The volume must decrease with time",
      "The volume must be less than 400 liters",
      "The time must be a whole number of minutes",
    ],
    event: [
      "The flow from the pump becomes slower",
      "The pump adds 150 liters in one minute",
      "The tank holds 400 liters at the start",
      "A person reads the volume two times",
    ],
  },
  {
    text: "The model gives the height of a ball, in meters, x seconds after a throw.",
    rule: "h(x) = −5x² + 30x + 2",
    at: (x) => -5 * x * x + 30 * x + 2,
    from: 1,
    to: 4,
    inputs: [0.5, 2.5, 5, 3.5, 5.5],
    output: "Predicted height in meters",
    ask: "restriction",
    limit: [
      "The model stops when the ball hits the ground",
      "The height must always increase",
      "The height must always be less than 2 meters",
      "The time must be greater than 6 seconds",
    ],
    event: [
      "The ball hits a wall",
      "The ball goes up and then comes down",
      "The throw starts 2 meters above the ground",
      "A person measures the time in seconds",
    ],
  },
  {
    text: "The model gives the population of a town x years after 2010.",
    rule: "P(x) = 8,000(1.02)^x",
    at: (x) => 8000 * 1.02 ** x,
    from: 2,
    to: 11,
    inputs: [6, 15, 0, 18, 9],
    output: "Predicted population, to the nearest whole number",
    year: 2010,
    ask: "assumption",
    limit: [
      "The population grows by the same percent each year",
      "The population grows by the same number of people each year",
      "The population is the same each year",
      "The population doubles each year",
    ],
    event: [
      "A large factory closes and many families move away",
      "The population grows by 2% in one year",
      "The town counts its people each year",
      "The population was 8,000 in 2010",
    ],
  },
  {
    text: "The model gives the attendance at a festival x years after 2005.",
    rule: "A(x) = 240x + 1,500",
    at: (x) => 240 * x + 1500,
    from: 1,
    to: 11,
    inputs: [20, 8, 0, 4, 17],
    output: "Predicted attendance",
    year: 2005,
    ask: "assumption",
    limit: [
      "The attendance increases by about the same number each year",
      "The attendance increases by the same percent each year",
      "The attendance stays at 1,500 people",
      "The attendance is greatest in 2005",
    ],
    event: [
      "The festival moves to a much larger city",
      "The attendance increases by 240 people in one year",
      "1,500 people attended the festival in 2005",
      "The festival counts its visitors each year",
    ],
  },
  {
    text: "The model gives the amount of a medicine in the body, in milligrams, x hours after a dose.",
    rule: "M(x) = 200(0.8)^x",
    at: (x) => 200 * 0.8 ** x,
    from: 2,
    to: 7,
    inputs: [1, 4, 9, 6, 0],
    output: "Predicted amount in milligrams, to one decimal place",
    ask: "assumption",
    limit: [
      "The body removes the same percent of the medicine each hour",
      "The body removes the same number of milligrams each hour",
      "The patient takes a new dose each hour",
      "The amount of medicine does not change",
    ],
    event: [
      "The patient takes a second dose",
      "20% of the medicine leaves the body in one hour",
      "The dose was 200 milligrams",
      "A nurse records the amount each hour",
    ],
  },
  {
    text: "The model gives the height of a young tree, in centimeters, x years after a person plants it.",
    rule: "h(x) = 45x + 60",
    at: (x) => 45 * x + 60,
    from: 1,
    to: 6,
    inputs: [3.5, 12, 5.5, 0, 10],
    output: "Predicted height in centimeters",
    ask: "assumption",
    limit: [
      "The tree grows by the same amount each year",
      "The tree grows more slowly each year",
      "The tree doubles its height each year",
      "The tree stops growing after the first year",
    ],
    event: [
      "A disease stops the growth of the tree",
      "The tree grows 45 cm in one year",
      "The tree was 60 cm high at the start",
      "A person measures the tree each year",
    ],
  },
  {
    text: "The model gives the value of a car, in dollars, when the car is x years old.",
    rule: "V(x) = 24,000(0.85)^x",
    at: (x) => 24000 * 0.85 ** x,
    from: 1,
    to: 7,
    inputs: [10, 5, 0, 12, 3],
    output: "Predicted value in dollars, to the nearest dollar",
    ask: "assumption",
    limit: [
      "The car loses the same percent of its value each year",
      "The car loses the same number of dollars each year",
      "The value of the car increases each year",
      "The value of the car is 0 dollars after 7 years",
    ],
    event: [
      "The car has a serious accident",
      "The car loses 15% of its value in one year",
      "The new car cost 24,000 dollars",
      "The owner records the value each year",
    ],
  },
  {
    text: "The model gives the fuel economy of a car, in miles per gallon, at x miles per hour.",
    rule: "E(x) = −0.01x² + x + 10",
    at: (x) => -0.01 * x * x + x + 10,
    from: 30,
    to: 65,
    inputs: [20, 75, 45, 10, 55],
    output: "Predicted fuel economy in miles per gallon",
    ask: "restriction",
    limit: [
      "The fuel economy cannot be negative",
      "The fuel economy must increase with each increase in speed",
      "The speed must be greater than 65 miles per hour",
      "The speed must be a multiple of 10",
    ],
    event: [
      "The car pulls a heavy trailer",
      "The car goes at 50 miles per hour",
      "The fuel economy is 35 miles per gallon at x = 50",
      "The driver records the speed",
    ],
  },
  {
    text: "The model gives the daily revenue of a movie theater, in dollars, for a ticket price of x dollars.",
    rule: "R(x) = −20x² + 400x",
    at: (x) => -20 * x * x + 400 * x,
    from: 5,
    to: 13,
    inputs: [8, 3, 16, 11, 18],
    output: "Predicted revenue in dollars",
    ask: "restriction",
    limit: [
      "The ticket price cannot be negative or greater than 20 dollars",
      "The ticket price must be a multiple of 5 dollars",
      "The revenue must increase with each increase in price",
      "The revenue must be greater than 2,000 dollars",
    ],
    event: [
      "A second theater opens across the street",
      "The ticket price is 10 dollars",
      "The revenue is 2,000 dollars at a price of 10 dollars",
      "The theater counts its tickets each day",
    ],
  },
  {
    text: "The model gives the number of bacteria in a dish x hours after a test starts.",
    rule: "N(x) = 50(2)^x",
    at: (x) => 50 * 2 ** x,
    from: 1,
    to: 6,
    inputs: [9, 0, 4, 11, 3],
    output: "Predicted number of bacteria",
    ask: "assumption",
    limit: [
      "The bacteria always have enough food and space to double each hour",
      "The number of bacteria increases by 50 each hour",
      "Half of the bacteria die each hour",
      "The number of bacteria stops at 100",
    ],
    event: [
      "The food in the dish runs out",
      "The number of bacteria doubles in one hour",
      "The test starts with 50 bacteria",
      "A scientist counts the bacteria each hour",
    ],
  },
  {
    text: "The model gives the depth of snow, in centimeters, x days after a storm.",
    rule: "d(x) = −3x + 40",
    at: (x) => -3 * x + 40,
    from: 2,
    to: 8,
    inputs: [1, 5.5, 11, 7.5, 12],
    output: "Predicted depth in centimeters",
    ask: "restriction",
    limit: [
      "The depth cannot be less than 0 cm",
      "The depth must increase with time",
      "The depth must always be greater than 40 cm",
      "The number of days must be less than 2",
    ],
    event: [
      "A second storm brings new snow",
      "The depth decreases by 3 cm in one day",
      "The depth was 40 cm after the storm",
      "A person measures the depth each day",
    ],
  },
];
const interpolation: SkillQuestions = {
  id: "math.us-hs.skill.distinguish-interpolation-from-extrapolation",
  make: (seed) => {
    const item = predictions[seed % predictions.length];
    const turn = Math.floor(seed / predictions.length);
    const x = item.inputs[turn % 5];
    const places = item.output.includes("one decimal")
      ? 1
      : item.output.includes("nearest")
        ? 0
        : 2;
    const { year } = item;
    return q(
      `${item.text} The model is ${item.rule}. The data that made the model cover ${year ? `the years ${year + item.from} to ${year + item.to}` : `the inputs from x = ${item.from} to x = ${item.to}`}. Make a prediction for ${year ? `the year ${year + x}` : `x = ${x}`}. Then evaluate the prediction.`,
      [
        ...(year ? [["Input x for this year", x] as Field] : []),
        [item.output, round(item.at(x), places)],
        predictionType(x, item.from, item.to),
        turn % 2
          ? oneOf("Event that makes the model unreliable", item.event[0], item.event)
          : oneOf(
              item.ask === "assumption"
                ? "Assumption that the model makes"
                : "Restriction that the model needs",
              item.limit[0],
              item.limit,
            ),
      ],
      "Substitute the input in the model. Then compare the input with the smallest and the greatest input of the data.",
    );
  },
};

// ---------- 822 Logarithmic graphs ----------
const directions = ["Increasing", "Decreasing", "Increasing, then decreasing"];
const limits = ["f(x) → ∞", "f(x) → −∞", "f(x) → 0"];
const direction = (up: boolean) =>
  oneOf("Direction of the graph", directions[up ? 0 : 1], directions);
const limit = (label: string, up: boolean) => oneOf(label, limits[up ? 0 : 1], limits);
const logRule = (a: number, b: number, argument: string, k: number) =>
  `f(x) = ${a === 1 ? "" : a === -1 ? "−" : `${show(a)} `}${log(b, argument)}${plus(k)}`;
const movedGraph = kind(
  10,
  (vary, found) => {
    const a = (found % 2 ? -1 : 1) * between(vary, 1, 4);
    const b = pick(vary, [2, 3, 4, 5, 10]);
    const [h, k] = [between(vary, -6, 6), between(vary, -5, 5)];
    return h !== 0 && k !== 0 ? { a, b, h, k } : undefined;
  },
  ({ a, b, h, k }) => {
    const outputs = b === 3 ? [0, 1, 2] : [-1, 0, 1];
    const xs = outputs.map((y) => round(h + b ** y, 4));
    const ys = outputs.map((y) => a * y + k);
    return q(
      `Graph ${logRule(a, b, linear(1, -h), k)} as a transformation of the parent graph y = ${log(b, "x")}. Start with the parent points that have the outputs ${outputs.map(show).join(", ")}. Type the height of each new point to plot it.`,
      [
        ...xs.map((x, j): Field => [`Height of the new point at x = ${show(x)}`, ys[j]]),
        ["Vertical asymptote: x =", h],
        limit("Behavior as x → ∞", a > 0),
      ],
      "The number inside the parentheses moves each point left or right. The number in front multiplies each parent output. The last number moves each point up or down.",
      graphInputs(
        xs,
        ys,
        "The new points on the graph of f. A point appears when you type its height.",
      ),
    );
  },
);
const shiftsAndIntercept = kind(
  10,
  (vary, found) => {
    const b = pick(vary, [2, 3, 4, 5, 6, 10]);
    const a = (found % 2 ? 1 : -1) * between(vary, 1, 4);
    const e = pick(vary, [-1, 1, 2, 1, 2]);
    const h = between(vary, -7, 7);
    return h !== 0 ? { a, b, e, h, k: -a * e } : undefined;
  },
  ({ a, b, e, h, k }) =>
    q(
      `Analyze the graph of ${logRule(a, b, linear(1, -h), k)}. Compare it with the parent graph y = ${log(b, "x")}.`,
      [
        ["Horizontal shift. Enter a negative number for a shift to the left", h],
        ["Vertical shift. Enter a negative number for a shift down", k],
        ["x-intercept: x =, as an integer or a fraction", h + b ** e],
        limit("Behavior as x gets close to the vertical asymptote from the right", a < 0),
      ],
      "Compare the rule with a log(x − h) + k. For the x-intercept, set f(x) equal to 0 and isolate the logarithm.",
    ),
);
const logGraphs = rotate(
  "analyze-logarithmic-function-properties",
  kind(
    20,
    (vary, found) => {
      const b = between(vary, 2, 12);
      const high = pick(
        vary,
        [2, 3].filter((e) => b ** e <= 144),
      );
      return { b, high, fraction: found % 2 === 1 };
    },
    ({ b, high, fraction }) => {
      const at = (y: number) => (fraction ? b ** -y : b ** y);
      return q(
        `Graph ${logRule(1, fraction ? 1 / b : b, "x", 0)}. Find the points on the graph that have the outputs ${show(-high)}, −1 and 1. Then describe the graph.`,
        [
          [`Input x for the output ${show(-high)}, as an integer or a fraction`, at(-high)],
          ["Input x for the output −1, as an integer or a fraction", at(-1)],
          ["Input x for the output 1, as an integer or a fraction", at(1)],
          direction(!fraction),
          limit("Behavior as x → 0 from the right", fraction),
        ],
        "Write y = f(x) in exponential form. Then substitute each output for y.",
      );
    },
  ),
  (index) => (index % 2 ? shiftsAndIntercept : movedGraph)(Math.floor(index / 2)),
  kind(
    20,
    (vary, found) => {
      const [right, up] = [found % 2 === 0, Math.floor(found / 2) % 2 === 0];
      const m = (right ? 1 : -1) * between(vary, 1, 5);
      const c = between(vary, -9, 9);
      const [a, k] = [pick(vary, [1, 2, 3, 5, -1, -2, -4]), between(vary, -6, 6)];
      const b = pick(vary, [2, 3, 4, 7, 10, 1 / 2, 1 / 5]);
      const rises = a * m * Math.log(b) > 0;
      return c !== 0 && k !== 0 && Math.abs(m) + Math.abs(c) > 3 && rises === up
        ? { a, b, m, c, k, right, rises }
        : undefined;
    },
    ({ a, b, m, c, k, right, rises }) => {
      const forms = ["x > p", "x < p", "x ≥ p", "x ≤ p"];
      return q(
        `Analyze the function ${logRule(a, b, linear(m, c), k)}. The vertical asymptote is x = p.`,
        [
          ["p, as an integer or a fraction", -c / m],
          oneOf("Domain", forms[right ? 0 : 1], forms),
          direction(rises),
          limit("Behavior as x gets close to p inside the domain", right !== rises),
        ],
        "The argument of a logarithm must be positive. For the direction, check the base, the sign in front of the logarithm and the sign of x in the argument.",
      );
    },
  ),
);

// ---------- 823 Inverses ----------
const swapHint =
  "Write y for f(x). Exchange x and y. Isolate the power or the logarithm. Then change the form and solve for y.";
const inverses = rotate(
  "find-inverses-of-exponential-and-logarithmic-functions",
  kind(
    15,
    (vary) => {
      const [a, b] = [between(vary, 2, 9), pick(vary, [2, 3, 4, 5, 6, 7, 10])];
      const [h, k] = [between(vary, -6, 6), between(vary, -12, 12)];
      return a !== b && h && k ? { a, b, h, k, e: vary(4) } : undefined;
    },
    ({ a, b, h, k, e }) =>
      q(
        `Find the inverse of f(x) = ${a} · ${power(b, linear(1, -h))}${plus(k)}. Isolate the power first, and do not change the fraction after that. Write the inverse in the form f⁻¹(x) = ${log(b, "(x − p)/q")} + r. A value can be negative.`,
        [
          ["p", k],
          ["q", a],
          ["r", h],
          [`Value of f⁻¹(${comma(a * b ** e + k)})`, e + h],
        ],
        swapHint,
      ),
  ),
  kind(
    15,
    (vary) => {
      const [a, b] = [pick(vary, [2, 3, 4, 5, -2, -3]), pick(vary, [2, 3, 5, 6, 7, 10])];
      const [h, k] = [between(vary, -8, 8), between(vary, -9, 9)];
      return h && k ? { a, b, h, k, e: vary(4) } : undefined;
    },
    ({ a, b, h, k, e }) =>
      q(
        `Find the inverse of ${logRule(a, b, linear(1, -h), k)}. Write it in the form f⁻¹(x) = ${b}^((x − p)/q) + r. A value can be negative.`,
        [
          ["p", k],
          ["q", a],
          ["r", h],
          [`Value of f⁻¹(${comma(e * a + k)})`, b ** e + h],
        ],
        swapHint,
      ),
  ),
  kind(
    15,
    (vary) => {
      const [m, b] = [between(vary, 2, 6), pick(vary, [2, 3, 4, 5, 6, 8, 10])];
      const [c, k] = [between(vary, -7, 7), between(vary, -20, 20)];
      return c && k ? { m, b, c, k, e: vary(4) } : undefined;
    },
    ({ m, b, c, k, e }) =>
      q(
        `Find the inverse of f(x) = ${power(b, linear(m, c))}${plus(k)}. Write it in the form f⁻¹(x) = A · ${log(b, "x − p")} + B. A value can be negative or a fraction.`,
        [
          ["p", k],
          ["A", 1 / m],
          ["B", -c / m],
          [`Value of f⁻¹(${comma(b ** e + k)})`, (e - c) / m],
        ],
        swapHint,
      ),
  ),
  kind(
    15,
    (vary, found) => {
      const [text, input, output] = [
        ["The value of an account, V dollars,", "years", "V"],
        ["The mass of a chemical, M grams,", "days", "M"],
        ["The number of cells in a dish, N,", "hours", "N"],
        ["The gas pressure in a tank with a leak, P kilopascals,", "hours", "P"],
      ][found % 4];
      const a = 100 * between(vary, 2, 40);
      const rule = { text, input, output, a };
      if (found % 4 === 0)
        return { ...rule, base: 1 + between(vary, 2, 12) / 100, k: 1, d: 1, e: 1 + vary(3) };
      const base = found % 4 === 2 ? pick(vary, [2, 3, 4]) : 10;
      const k = (found % 4 === 2 ? 1 : -1) * (found % 4 === 2 ? 1 : pick(vary, [3, 7, 9, 11]));
      return {
        ...rule,
        base,
        k,
        d: found % 4 === 2 ? between(vary, 2, 9) : pick(vary, [20, 50, 100]),
        e: found % 4 === 2 ? 1 + vary(3) : -1 - vary(2),
      };
    },
    ({ text, input, output, a, base, k, d, e }) => {
      const exponent = d === 1 ? "t" : `${times(k, "t")}/${d}`;
      const known = round(a * base ** e, 4);
      return q(
        `${text} depends on t, the number of ${input}. The model is ${output} = ${comma(a)} · ${power(base, exponent)}. Solve for t when ${output} is known. Write the result in the form t = q · log_b(${output}/p). The base b of the logarithm is the base of the power.`,
        [
          ["b", base],
          ["p", a],
          ["q, as an integer or a fraction. It can be negative", d / k],
          [`Value of t when ${output} = ${comma(known)}, as an integer or a fraction`, (e * d) / k],
        ],
        "Divide both sides by the number in front of the power. Then change to logarithmic form and isolate t.",
      );
    },
  ),
);

// ---------- 824 Logarithmic and exponential form ----------
/** b^(top/bottom) is an integer or a unit fraction for each row. */
const rootBases: [number, number][] = [
  [4, 2],
  [9, 2],
  [16, 2],
  [25, 2],
  [36, 2],
  [49, 2],
  [8, 3],
  [27, 3],
  [64, 3],
  [125, 3],
  [16, 4],
  [81, 4],
  [32, 5],
];
type LogFact = { b: number; exponent: number; text: string; value: number; valueText: string };
function logFact(vary: Vary, turn: number): LogFact {
  if (turn % 3 === 2) {
    const [b, bottom] = pick(vary, rootBases);
    const top = pick(vary, bottom === 2 ? [1, 3] : bottom === 4 ? [1, 3] : [1, 2]);
    const value = Math.round(b ** (1 / bottom)) ** top;
    return { b, exponent: top / bottom, text: `${top}/${bottom}`, value, valueText: comma(value) };
  }
  const b = between(vary, 2, 12);
  const e = between(vary, 2, b < 4 ? 7 : b < 8 ? 4 : 3) * (turn % 3 ? -1 : 1);
  return {
    b,
    exponent: e,
    text: show(e),
    value: b ** e,
    valueText: e < 0 ? `1/${comma(b ** -e)}` : comma(b ** e),
  };
}
const logForms = rotate(
  "write-logarithmic-expressions-in-exponential-form-and-write",
  kind(
    20,
    (vary, found) => {
      const [fact, b, n] = [logFact(vary, found), between(vary, 2, 9), between(vary, 2, 4)];
      return b !== fact.b && b ** n < 2500 ? { fact, b, n } : undefined;
    },
    ({ fact, b, n }) =>
      q(
        `1. Write ${log(fact.b, "").replace("()", "")}(${fact.valueText}) = ${fact.text} in the exponential form B^E = N. 2. Use the exponential form to find x in ${log(b, "x")} = ${n}. You can enter fractions.`,
        [
          ["Part 1: base B", fact.b],
          ["Part 1: exponent E", fact.exponent],
          ["Part 1: result N", fact.value],
          ["Part 2: x", b ** n],
        ],
        "A logarithm is an exponent. Find the base first. Then ask which number the power gives.",
      ),
  ),
  kind(
    20,
    (vary, found) => {
      const [fact, b, n] = [logFact(vary, found + 1), between(vary, 2, 10), between(vary, 2, 5)];
      return b !== fact.b && b ** n < 2500 ? { fact, b, n } : undefined;
    },
    ({ fact, b, n }) =>
      q(
        `1. Write ${Number.isInteger(fact.exponent) ? `${fact.b}${raised(fact.exponent)}` : `${fact.b}^(${fact.text})`} = ${fact.valueText} in the logarithmic form log_B(N) = E. 2. Use the exponential form to find the value of ${log(b, String(b ** n))}. You can enter fractions.`,
        [
          ["Part 1: base B", fact.b],
          ["Part 1: argument N", fact.value],
          ["Part 1: value E of the logarithm", fact.exponent],
          ["Part 2: value of the logarithm", n],
        ],
        "The base of the power is also the base of the logarithm. The value of a logarithm is an exponent.",
      ),
  ),
  kind(
    20,
    (vary, found) => {
      const inner = () => linear(pick(vary, [1, 2, 3, 5]), between(vary, -9, 9));
      const [b, c] = [between(vary, 2, 12), between(vary, 2, 12)];
      const outer = () => pick(vary, ["y", "2y", "3y", "y + 1", "y − 4", "5y", "y/2"]);
      const [e1, f1, e2, f2] = [inner(), outer(), inner(), outer()];
      return b !== c && ![e1, e2].includes("x") && e1 !== e2 && f1 !== f2
        ? { b, c, e1, f1, e2, f2, turn: found }
        : undefined;
    },
    ({ b, c, e1, f1, e2, f2, turn }) => {
      const wrap = (text: string) => (/^\w+$/.test(text) && !/^\d/.test(text) ? text : `(${text})`);
      const base = (text: string) => `log_${wrap(text)}`;
      return q(
        `Choose the equivalent equation for each equation. Equation 1: log${lower(b)}(${e1}) = ${f1}. Equation 2: ${c}^${wrap(f2)} = ${e2}. Each logarithm has a positive argument.`,
        [
          turned(
            "Exponential form of equation 1",
            turn,
            `${b}^${wrap(f1)} = ${e1}`,
            `${b}^${wrap(e1)} = ${f1}`,
            `${wrap(f1)}^${b} = ${e1}`,
            `${wrap(e1)}^${b} = ${f1}`,
          ),
          turned(
            "Logarithmic form of equation 2",
            turn + 1 + Math.floor(turn / 4),
            `log${lower(c)}(${e2}) = ${f2}`,
            `log${lower(c)}(${f2}) = ${e2}`,
            `${base(e2)}(${c}) = ${f2}`,
            `${base(f2)}(${c}) = ${e2}`,
          ),
        ],
        "In both forms, find the base and the exponent. A logarithm is equal to the exponent.",
      );
    },
  ),
);

// ---------- 825 Properties of logarithms ----------
const logProperties = rotate(
  "expand-and-condense-logarithmic-expressions",
  kind(
    15,
    (vary, found) => {
      const [b, m] = [pick(vary, [2, 3, 4, 5, 6, 7, 10]), between(vary, 1, 5)];
      const [r, t] = [between(vary, 1, 7), between(vary, 1, 6)];
      return b ** m <= 1000 && (r > 1 || t > 1) ? { b, m, r, t, shape: found % 3 } : undefined;
    },
    ({ b, m, r, t, shape }) => {
      const [n, x, y] = [comma(b ** m), `x${upper(r)}`, `y${upper(t)}`];
      const inside = [`${n}${x}/${y}`, `${x}${y}/${n}`, `${x}/(${n}${y})`][shape];
      return q(
        `Expand ${log(b, inside)} for x > 0 and y > 0. Write it as A + B · ${log(b, "x")} + C · ${log(b, "y")}. A value can be negative.`,
        [
          ["A", shape ? -m : m],
          ["B", r],
          ["C", shape === 1 ? t : -t],
        ],
        "Use the Product Property for factors and the Quotient Property for the denominator. Then use the Power Property for each exponent.",
      );
    },
  ),
  kind(
    15,
    (vary, found) => {
      const [b, n, m] = [between(vary, 2, 11), between(vary, 2, 9), between(vary, 2, 4)];
      const [r, t] = [between(vary, 2, 7), between(vary, 1, 6)];
      return n ** m <= 1000 && b !== n ? { b, n, m, r, t, first: found % 2 === 0 } : undefined;
    },
    ({ b, n, m, r, t, first }) => {
      const terms = [`${r} ${log(b, "x")}`, `${m} ${log(b, String(n))}`];
      const y = `${t === 1 ? "" : `${t} `}${log(b, "y")}`;
      return q(
        `Condense ${first ? `${terms[0]} + ${terms[1]} − ${y}` : `${terms[1]} − ${y} + ${terms[0]}`} into one logarithm, for x > 0 and y > 0. Write it as log${lower(b)}(N · x^R / y^T).`,
        [
          ["N", n ** m],
          ["R", r],
          ["T", t],
        ],
        "Use the Power Property first. Move each coefficient to the exponent. Then use the Product Property and the Quotient Property.",
      );
    },
  ),
  kind(
    15,
    (vary, found) => {
      const [b, k] = [pick(vary, [2, 3, 4, 5, 6, 8, 10]), pick(vary, [2, 3, 5, 6, 7, 10, 11, 12])];
      const [m, n] = [between(vary, 1, 4), between(vary, 1, 3)];
      const shape = found % 3;
      const value = round(Math.log(k) / Math.log(b), 4);
      const coprime = ![2, 3, 5, 7].some((prime) => b % prime === 0 && k % prime === 0);
      return coprime && b ** m * k ** n < 3500 && (shape < 2 || n > 1)
        ? { b, k, m, n, shape, value }
        : undefined;
    },
    ({ b, k, m, n, shape, value }) => {
      const target =
        shape === 0
          ? comma(b ** m * k ** n)
          : shape === 1
            ? `${comma(b ** m)}/${comma(k ** n)}`
            : comma(k ** n);
      const [whole, factor] = shape === 0 ? [m, n] : shape === 1 ? [m, -n] : [0, n];
      return q(
        `Use log${lower(b)} ${k} ≈ ${value} to approximate log${lower(b)}(${target}). First write the argument as ${b}^m · ${k}^n. Use the properties of logarithms. Do not use the logarithm key of a calculator.`,
        [
          ["Exponent m. It can be 0", whole],
          ["Exponent n. It can be negative", factor],
          [
            `Approximate value of log${lower(b)}(${target}), to four decimal places`,
            round(whole + factor * value, 4),
          ],
        ],
        `Factor the argument. Use only powers of ${b} and ${k}. Then write a sum or a difference of logarithms.`,
      );
    },
  ),
  kind(
    15,
    (vary, found) => {
      const [b, m] = [pick(vary, [2, 3, 4, 5, 6, 10]), between(vary, 1, 4)];
      const [r, t] = [between(vary, 2, 6), between(vary, 1, 6)];
      return b ** m <= 1000 ? { b, m, r, t, minus: found % 2 === 1 } : undefined;
    },
    ({ b, m, r, t, minus }) =>
      q(
        `Write ${minus ? `${r} ${log(b, "x")} − ${t === 1 ? "" : `${t} `}${log(b, "y")} − ${m}` : `${m} + ${r} ${log(b, "x")} + ${t === 1 ? "" : `${t} `}${log(b, "y")}`} as one logarithm, for x > 0 and y > 0. Write it as log${lower(b)}(N · x^R · y^T). N can be a fraction. An exponent can be negative.`,
        [
          ["N", minus ? 1 / b ** m : b ** m],
          ["R", r],
          ["T", minus ? -t : t],
        ],
        `Write the number ${m} as a logarithm with base ${b}. Then use the Power Property for each coefficient.`,
      ),
  ),
);

// ---------- 826 Logarithmic equations ----------
const logEquations = rotate(
  "solve-logarithmic-equations-using-properties-of-equality",
  kind(
    12,
    (vary, found) => {
      const fact = logFact(vary, found % 2 ? 2 : 0);
      const [a, d] = [pick(vary, [1, 1, 2, 3, 4, 5]), pick(vary, [0, 0, 4, 7, -3, -6])];
      const [m, c] = [between(vary, 1, 5), between(vary, -9, 9)];
      const x = (fact.value - c) / m;
      const right = a * fact.exponent + d;
      return fact.value <= 700 && Number.isInteger(2 * x) && x && Number.isInteger(2 * right)
        ? { fact, a, d, m, c, x, right }
        : undefined;
    },
    ({ fact, a, d, m, c, x, right }) =>
      q(
        `Solve the equation ${a === 1 ? "" : `${a} `}${log(fact.b, linear(m, c))}${plus(d)} = ${Number.isInteger(right) ? show(right) : `${show(2 * right)}/2`}.`,
        [
          [`Value of the argument ${linear(m, c)}`, fact.value],
          ["x, as an integer or a fraction", x],
        ],
        "Isolate the logarithm. Then write the equation in exponential form.",
      ),
  ),
  kind(
    12,
    (vary, found) => {
      const b = between(vary, 2, 12);
      const [m, n] = [between(vary, 1, 7), between(vary, 1, 7)];
      const [x, value] = [between(vary, -6, 9), between(vary, 1, 30) * (found % 5 < 2 ? -1 : 1)];
      const [c, d] = [value - m * x, value - n * x];
      return m !== n && x && c && d && Math.abs(c) < 40 && Math.abs(d) < 40
        ? { b, m, c, n, d, x, value }
        : undefined;
    },
    ({ b, m, c, n, d, x, value }) =>
      q(
        `Use the Property of Equality to solve ${log(b, linear(m, c))} = ${log(b, linear(n, d))}. Then check the candidate in the original equation.`,
        [
          ["Candidate for x from the equation of the arguments", x],
          ["Value of each argument at this candidate", value],
          oneOf(
            "Solution of the original equation",
            value > 0 ? "The candidate is a solution" : "There is no solution",
            [
              "The candidate is a solution",
              "There is no solution",
              "Each real number is a solution",
            ],
          ),
        ],
        "The bases are the same. Set the arguments equal. A logarithm has a value only for a positive argument.",
      ),
  ),
  kind(
    12,
    (vary, found) => {
      const [b, lead] = [between(vary, 2, 12), between(vary, 1, 2)];
      const small = between(vary, -7, 5);
      const large = small + between(vary, 1, 9);
      const [m, n] = [pick(vary, [1, 2, 3, 4, 5, -1, -2]), between(vary, -9, 20)];
      const [low, high] = [m * small + n > 0, m * large + n > 0];
      if (!m || m * small + n === 0 || m * large + n === 0) return undefined;
      const answer = [2, 0, 1, 2, 0, 1, 3][found % 7];
      if ((low && high ? 2 : low ? 0 : high ? 1 : 3) !== answer) return undefined;
      const [p, r] = [m - lead * (small + large), lead * small * large + n];
      return p && Math.abs(r) < 60 ? { b, lead, p, r, m, n, small, large, answer } : undefined;
    },
    ({ b, lead, p, r, m, n, small, large, answer }) =>
      q(
        `Solve ${log(b, `${times(lead, "x²")}${p > 0 ? " + " : " − "}${times(Math.abs(p), "x")}${plus(r)}`)} = ${log(b, linear(m, n))}. Find both candidates. Then check them in the original equation.`,
        [
          ["Smaller candidate", small],
          ["Larger candidate", large],
          oneOf(
            "Solutions of the original equation",
            ["Only the smaller candidate", "Only the larger candidate", "Both candidates", "None"][
              answer
            ],
            ["Only the smaller candidate", "Only the larger candidate", "Both candidates", "None"],
          ),
        ],
        "The bases are the same. Set the arguments equal and solve the quadratic equation. Then find the value of an original argument at each candidate.",
      ),
  ),
  kind(
    12,
    (vary, found) => {
      const b = pick(vary, [2, 3, 4, 5, 6, 10]);
      if (found % 2) {
        // log(mx + c) − log(x + d) = log k
        const [m, c, d, k] = [
          between(vary, 2, 7),
          between(vary, -9, 20),
          between(vary, -6, 9),
          between(vary, 2, 9),
        ];
        const x = (k * d - c) / (m - k);
        return m !== k && c && d && Number.isInteger(x) && x + d > 0 && x && Math.abs(x) < 30
          ? { b, quotient: true as const, m, c, d, k, x }
          : undefined;
      }
      // log x + log(x + c) = log(x · (x + c)), with a positive solution
      const [x, c] = [between(vary, 1, 12), between(vary, -9, 9)];
      const product = x * (x + c);
      const e = Math.round(Math.log(product) / Math.log(b));
      const whole = b ** e === product;
      return c && x + c > 0 && product > 5 && (found % 4 === 0) === whole
        ? { b, quotient: false as const, c, x, right: whole ? show(e) : log(b, String(product)) }
        : undefined;
    },
    (item) =>
      item.quotient
        ? q(
            `Solve ${log(item.b, linear(item.m, item.c))} − ${log(item.b, linear(1, item.d))} = ${log(item.b, String(item.k))}. First write the left side as one logarithm.`,
            [
              ["x", item.x],
              [`Check: value of ${linear(1, item.d)} at this x`, item.x + item.d],
            ],
            "Use the Quotient Property on the left side. Then set the arguments equal.",
          )
        : q(
            `Solve ${log(item.b, "x")} + ${log(item.b, linear(1, item.c))} = ${item.right}. First write the left side as one logarithm. Then check each candidate in the original equation.`,
            [
              ["Smaller candidate", Math.min(item.x, -item.x - item.c)],
              ["Larger candidate", Math.max(item.x, -item.x - item.c)],
              ["Solution of the original equation", item.x],
            ],
            "Use the Product Property on the left side. Write the equation without logarithms. Each original argument must be positive.",
          ),
  ),
  kind(
    12,
    (vary, found) => {
      if (found % 3 === 0) {
        const [e, level] = [between(vary, 4, 7), between(vary, 62, 99)];
        const x = 10 ** (level / 10 - e);
        return x > 5 && x < 600 && clear(x, 0) ? { type: 0, given: level, e, x } : undefined;
      }
      const given =
        found % 3 === 1 ? between(vary, 41, 89) / 10 : between(vary, 101, 149) + vary(2) / 2;
      const exponent = found % 3 === 1 ? 11.8 + 1.5 * given : given / 10;
      const e = Math.floor(exponent);
      const x = 10 ** (exponent - e);
      return exponent - e > 0.03 && exponent - e < 0.97 && clear(x, 2)
        ? { type: found % 3, given, e, x }
        : undefined;
    },
    ({ type, given, e, x }) =>
      type === 0
        ? q(
            `The loudness L of a sound, in decibels, is L = 10 log₁₀ R. One singer has the relative intensity 10^${e}. A choir with x equal singers has R = x · 10^${e}. Find x for a loudness of ${given} decibels.`,
            [
              ["Value of log₁₀ R", given / 10],
              ["x, to the nearest whole number", round(x, 0)],
            ],
            "Substitute the loudness for L. Isolate the logarithm. Then write the equation in exponential form.",
          )
        : q(
            type === 1
              ? `The energy E of an earthquake, in ergs, satisfies log₁₀ E = 11.8 + 1.5M. M is the magnitude. An earthquake has the magnitude ${given}. Find E in scientific notation, E = s × 10^n.`
              : `The loudness L of a siren, in decibels, is L = 10 log₁₀ R. R is the relative intensity. A siren has a loudness of ${given} decibels. Find R in scientific notation, R = s × 10^n.`,
            [
              [
                type === 1 ? "Value of log₁₀ E" : "Value of log₁₀ R",
                round(type === 1 ? 11.8 + 1.5 * given : given / 10, 4),
              ],
              ["s, with 1 ≤ s < 10, to two decimal places", round(x, 2)],
              ["n", e],
            ],
            "Substitute the given number. Isolate the logarithm. Then write the equation in exponential form.",
          ),
  ),
);

// ---------- 827 Evaluate logarithms ----------
/** log of b^r with base b^p. */
type CommonBase = { b: number; p: number; r: number };
function commonBase(vary: Vary, signs: [number, number]): CommonBase | undefined {
  const b = pick(vary, [2, 2, 2, 3, 3, 5, 6, 7, 10]);
  const most = { 2: 8, 3: 6, 5: 4, 6: 3, 7: 3, 10: 4 }[b]!;
  const p = signs[0] * between(vary, 1, Math.min(most, 6));
  const r = signs[1] * between(vary, 1, most);
  return Math.abs(p) === 1 && Math.abs(r) === 1 ? undefined : { b, p, r };
}
const evaluateLog = ({ b, p, r }: CommonBase) => {
  const name = `log${p < 0 ? `_(1/${comma(b ** -p)})` : lower(b ** p)}(${powerText(b, r)})`;
  return q(
    `Evaluate ${name} without a calculator. Let y = ${name}. Write the exponential form of this equation. Then write both sides with base ${b}: ${b}^(Ay) = ${b}^C.`,
    [
      ["A", p],
      ["C", r],
      ["Value of the logarithm, as an integer or a fraction", r / p],
    ],
    "In exponential form, the base of the logarithm is the base of the power. Write this base and the argument as powers of the same number.",
  );
};
const noInteger = (item: CommonBase | undefined) =>
  item && Math.abs(item.p) > 1 && !Number.isInteger(item.r / item.p) ? item : undefined;
const logValues = rotate(
  "evaluate-and-convert-logarithmic-expressions",
  kind(15, (vary) => noInteger(commonBase(vary, [1, 1])), evaluateLog),
  kind(15, (vary) => noInteger(commonBase(vary, [1, -1])), evaluateLog),
  kind(15, (vary, found) => commonBase(vary, [-1, found % 3 ? 1 : -1]), evaluateLog),
  kind(
    15,
    (vary, found) => {
      const e = pick(vary, [-4, -3, -2, -1, 2, 3, 4, 5]);
      const [b, n] = [between(vary, 2, 12), pick(vary, [-3, -2, 0, 1, 2, 3])];
      const c = between(vary, 2, 9);
      const m = pick(vary, [-3, -2, 2, 3]);
      return b !== c && b !== 10 ? { e, b, n, c, m, tail: found % 3 } : undefined;
    },
    ({ e, b, n, c, m, tail }) => {
      const ten = e < 0 ? `0.${"0".repeat(-e - 1)}1` : comma(10 ** e);
      // Two exact logarithms and one equation in the opposite direction.
      const last: Field =
        tail === 0
          ? [`x in ${log(c, "x")} = ${show(m)}, as an integer or a fraction`, c ** m]
          : tail === 1
            ? [`Base b in log_b(${powerText(c, m)}) = ${show(m)}, with b > 0`, c]
            : [`Value of ${log(1 / c, powerText(c, m))}`, -m];
      return q(
        `Evaluate log(${ten}), ${log(b, powerText(b, n))} and the last item without a calculator. The notation log with no base means base 10. Use the exponential form of each equation.`,
        [[`Value of log(${ten})`, e], [`Value of ${log(b, powerText(b, n))}`, n], last],
        "For each logarithm, ask: to which exponent must I raise the base to get the argument?",
      );
    },
  ),
);

// ---------- 828 Logarithmic model by graph intersection ----------
type LogModel = {
  /** The story uses # for the target quantity. */
  text: string;
  a: number;
  k: number;
  b: number;
  c: number;
  /** One model unit in the units of the target. */
  unit: number;
  first: number;
  gap: number;
  last: string;
  answer: (x: number) => number;
};
const inYears = (year: number) => ({
  last: `The input x = 0 is the start of ${year}. In which calendar year does this occur?`,
  answer: (x: number) => year + Math.floor(x),
});
const inDays = {
  last: "Time in days, to the nearest day. Use the unrounded x",
  answer: (x: number) => round(7 * x, 0),
};
const logModels: LogModel[] = [
  {
    text: "gives a deer population in hundreds, x years after 2012. Find when there are # deer.",
    a: 2,
    k: 10,
    b: 9,
    c: 2,
    unit: 100,
    first: 1.15,
    gap: 0.1,
    ...inYears(2012),
  },
  {
    text: "gives the revenue of a restaurant in thousands of dollars. The input x is the advertising cost in thousands of dollars. Find the cost for a revenue of $#.",
    a: 180,
    k: 35,
    b: 4,
    c: 0,
    unit: 1000,
    first: 1.2,
    gap: 0.2,
    last: "Advertising cost, to the nearest hundred dollars. Use the unrounded x",
    answer: (x) => 100 * round(10 * x, 0),
  },
  {
    text: "gives the number of members of a club in hundreds, x years after 2015. Find when there are # members.",
    a: 5,
    k: 4,
    b: 3,
    c: 1,
    unit: 100,
    first: 1.2,
    gap: 0.25,
    ...inYears(2015),
  },
  {
    text: "gives the total downloads of a game in thousands, x weeks after its release. Find when there are # downloads.",
    a: 1,
    k: 3,
    b: 2,
    c: 1,
    unit: 1000,
    first: 1.2,
    gap: 0.6,
    ...inDays,
  },
  {
    text: "gives the depth of water in a tank in tens of centimeters, x hours after a valve opens. Find when the depth is # cm.",
    a: 9,
    k: -2,
    b: 2,
    c: 1,
    unit: 10,
    first: 1.1,
    gap: 0.4,
    last: "Time in minutes, to the nearest minute. Use the unrounded x",
    answer: (x) => round(60 * x, 0),
  },
  {
    text: "gives the height of a plant in centimeters, x weeks after it appears. Find when the height is # mm.",
    a: 10,
    k: 12,
    b: 5,
    c: 1,
    unit: 10,
    first: 0.5,
    gap: 0.25,
    ...inDays,
  },
  {
    text: "gives the number of users of a library in thousands, x years after 2010. Find when there are # users.",
    a: 3,
    k: 6,
    b: 6,
    c: 3,
    unit: 1000,
    first: 1.05,
    gap: 0.15,
    ...inYears(2010),
  },
  {
    text: "gives the weekly sales of a song in thousands of copies, x weeks after its release. Find when the sales are # copies per week.",
    a: 90,
    k: -12,
    b: 4,
    c: 1,
    unit: 1000,
    first: 0.6,
    gap: 0.3,
    ...inDays,
  },
  {
    text: "gives the number of fish in a lake in hundreds, x years after 2014. Find when there are # fish.",
    a: 4,
    k: 5,
    b: 7,
    c: 1,
    unit: 100,
    first: 0.7,
    gap: 0.2,
    ...inYears(2014),
  },
  {
    text: "gives the number of trees in a forest in thousands, x years after 2008. Find when there are # trees.",
    a: 1.5,
    k: 2,
    b: 3,
    c: 2,
    unit: 1000,
    first: 1.3,
    gap: 0.3,
    ...inYears(2008),
  },
  {
    text: "gives the weekly rentals of a bike shop in hundreds, x weeks after it opens. Find when there are # rentals in a week.",
    a: 2,
    k: 4,
    b: 5,
    c: 1,
    unit: 100,
    first: 0.75,
    gap: 0.2,
    ...inDays,
  },
  {
    text: "gives the price of a laptop in hundreds of dollars, x months after its release. Find when the price is $#.",
    a: 12,
    k: -1.5,
    b: 2,
    c: 1,
    unit: 100,
    first: 2.2,
    gap: 0.4,
    last: "Time in years, to one decimal place. Use the unrounded x",
    answer: (x) => round(x / 12, 1),
  },
];
const logIntersection: SkillQuestions = {
  id: "math.us-hs.skill.solve-a-logarithmic-model-by-graph-intersection",
  make: (seed) => {
    const { text, a, k, b, c, unit, first, gap, last, answer } = logModels[seed % logModels.length];
    const level = round(first + gap * (Math.floor(seed / logModels.length) % 5), 4);
    const target = round(a + k * level, 4);
    const x = b ** level - c;
    const argument = linear(1, c);
    return q(
      `The model f(x) = ${a}${plus(k).replace(/\d.*/, "")}${Math.abs(k)} ${log(b, argument)} ${text.replace("#", comma(round(target * unit, 2)))} Isolate the logarithm. Write it with common logarithms (base 10) as log(${argument})/D. Then graph the two sides and find the intersection.`,
      [
        ["Target value of f(x), in the units of the model", target],
        [`Value of ${log(b, argument)} at the target`, level],
        ["Denominator D, to four decimal places", round(Math.log10(b), 4)],
        ["x-coordinate of the intersection, to two decimal places", round(x, 2)],
        [last, answer(x)],
      ],
      "Change the target to the units of the model. Isolate the logarithm. The Change of Base Formula gives D. Graph the constant as a horizontal line and the logarithm as a curve.",
    );
  },
};

// ---------- 829 Common logarithms ----------
const commonHint =
  "Isolate the power. Take the common logarithm of both sides. Use the Power Property to move the exponent to the front.";
const notExact = (a: number, n: number) => {
  const e = Math.log(n) / Math.log(a);
  return Math.abs(e - Math.round(e)) > 0.02;
};
const commonLogs = rotate(
  "solve-exponential-equations-by-using-common-logarithms",
  kind(
    15,
    (vary) => {
      const [a, n] = [between(vary, 2, 15), between(vary, 13, 480)];
      const [m, c] = [pick(vary, [1, 2, 3, 4, 5, -2]), between(vary, -7, 7)];
      const x = (Math.log10(n) / Math.log10(a) - c) / m;
      return a !== 10 && n !== 100 && c && notExact(a, n) && clear(Math.log10(n), 4) && clear(x, 4)
        ? { a, n, m, c, x }
        : undefined;
    },
    ({ a, n, m, c, x }) =>
      q(
        `Solve ${power(a, linear(m, c))} = ${n} by using common logarithms (base 10). Do not round before the last step.`,
        [
          [`log ${n}, to four decimal places`, round(Math.log10(n), 4)],
          ["x, to four decimal places", round(x, 4)],
        ],
        commonHint,
      ),
  ),
  kind(
    15,
    (vary) => {
      const [a, m] = [between(vary, 2, 13), between(vary, 1, 4)];
      const [front, extra] = [between(vary, 2, 9), pick(vary, [-19, -12, -7, 5, 8, 14, 30])];
      const n = between(vary, 15, 320);
      const x = Math.log10(n) / (m * Math.log10(a));
      return a !== 10 && notExact(a, n) && clear(x, 4) ? { a, m, front, extra, n, x } : undefined;
    },
    ({ a, m, front, extra, n, x }) =>
      q(
        `Solve ${front} · ${power(a, linear(m, 0))}${plus(extra)} = ${comma(front * n + extra)} by using common logarithms (base 10). Do not round before the last step.`,
        [
          [`Value of ${power(a, linear(m, 0))}`, n],
          ["x, to four decimal places", round(x, 4)],
        ],
        commonHint,
      ),
  ),
  kind(
    15,
    (vary) => {
      const [a, b] = [between(vary, 2, 13), between(vary, 2, 13)];
      const [m, c] = [between(vary, 1, 4), between(vary, -6, 6)];
      const slope = m * Math.log10(a) - Math.log10(b);
      const x = (c * Math.log10(b)) / slope;
      return a !== b &&
        c &&
        Math.abs(slope) > 0.06 &&
        notExact(a, b) &&
        notExact(b, a) &&
        clear(slope, 4) &&
        clear(x, 4)
        ? { a, b, m, c, slope, x }
        : undefined;
    },
    ({ a, b, m, c, slope, x }) =>
      q(
        `Solve ${power(a, linear(m, 0))} = ${power(b, linear(1, c))} by using common logarithms (base 10). Collect all terms with x on the left side. Do not round before the last step.`,
        [
          ["Coefficient of x on the left side, to four decimal places", round(slope, 4)],
          ["x, to four decimal places", round(x, 4)],
        ],
        "Take the common logarithm of both sides. Use the Power Property and distribute. Then factor out x.",
      ),
  ),
  kind(
    15,
    (vary, found) => {
      const a = found % 2 ? between(vary, 12, 95) / 100 : 1 + between(vary, 11, 95) / 1000;
      const n = found % 2 ? between(vary, 2, 60) / 100 : between(vary, 13, 90) / 10;
      const c = between(vary, 1, 5);
      const x = Math.log10(n) / Math.log10(a) - c;
      return notExact(a, n) && clear(Math.log10(a), 4) && clear(x, 4) ? { a, n, c, x } : undefined;
    },
    ({ a, n, c, x }) =>
      q(
        `Solve ${power(a, linear(1, c))} = ${n} by using common logarithms (base 10). Do not round before the last step.`,
        [
          [`log ${a}, to four decimal places. It can be negative`, round(Math.log10(a), 4)],
          ["x, to four decimal places", round(x, 4)],
        ],
        commonHint,
      ),
  ),
);

// ---------- 830 Natural logarithmic regression ----------
const logData: [string, string, string, number, number, number[], number][] = [
  ["A club counts its members each year.", "Year", "Members", 150, 95, [1, 2, 3, 4, 5, 6, 7], 0],
  [
    "A chemist measures the mass of a compound each year.",
    "Year",
    "Mass (g)",
    800,
    -48,
    [1, 2, 3, 4, 6, 8, 10],
    0,
  ],
  ["A gardener measures a plant.", "Week", "Height (cm)", 8.4, 9.6, [1, 2, 3, 5, 8, 10], 1],
  [
    "A company counts the phones that it sells each month.",
    "Month",
    "Phones sold",
    320,
    140,
    [2, 3, 4, 5, 6, 8, 9],
    0,
  ],
  [
    "A scientist measures the temperature of a rock after a fire.",
    "Hour",
    "Temperature (°C)",
    240,
    -52,
    [2, 3, 4, 6, 8, 11],
    0,
  ],
  ["A town counts the homes with solar panels.", "Year", "Homes", 62, 118, [1, 2, 4, 5, 7, 9], 0],
  [
    "A runner records the time for one kilometer.",
    "Week",
    "Time (seconds)",
    395,
    -27,
    [1, 2, 3, 4, 5, 7, 9],
    0,
  ],
  [
    "A pollster measures the percent of people who know a new product.",
    "Month",
    "Percent",
    21.5,
    15.2,
    [1, 2, 3, 4, 6, 8],
    1,
  ],
  ["A festival counts its visitors.", "Year", "Visitors", 145, 108, [1, 2, 3, 5, 6, 8, 10, 11], 0],
  [
    "A shop records the price of a used game.",
    "Month",
    "Price (dollars)",
    58.5,
    -11.4,
    [2, 3, 4, 5, 7, 9],
    1,
  ],
  [
    "A biologist measures the length of a fish.",
    "Month",
    "Length (cm)",
    6.2,
    7.3,
    [2, 3, 5, 6, 8, 10],
    1,
  ],
  [
    "An engineer measures the flow from a well.",
    "Day",
    "Flow (liters per minute)",
    96,
    -17.5,
    [1, 2, 3, 4, 6, 9],
    1,
  ],
];
const logRegression = rotate(
  "fit-a-natural-logarithmic-regression",
  kind(
    60,
    (vary, found) => {
      const [text, across, up, a, b, xs, places] = logData[found % 12];
      const unit = Math.abs(b) / 40;
      const [start, rate] = [a * (1 + vary(9) / 20), b * (0.8 + vary(9) / 20)];
      const ys = xs.map((x) => round(start + rate * Math.log(x) + unit * (vary(9) - 4), places));
      const fit = lineFit(xs.map(Math.log), ys);
      const [from, to] = [xs[0], xs[xs.length - 1]];
      const place = (found + Math.floor(found / 12)) % 3;
      const x =
        place === 0
          ? to + between(vary, 3, 14)
          : place === 1
            ? xs[2 + vary(xs.length - 3)] + 0.5
            : from - (from > 1 ? 1 : 0.5);
      const value = fit.a + fit.b * Math.log(x);
      return ys.every((y) => y > 0) &&
        value > 0 &&
        fit.r2 < 0.9994 &&
        [fit.a, fit.b, value].every((n) => clear(n, places + 1)) &&
        clear(fit.r2, 3)
        ? { text, across, up, xs, ys, fit, x, value, from, to, places: places + 1 }
        : undefined;
    },
    ({ text, across, up, xs, ys, fit, x, value, from, to, places }) => {
      const digits = places === 1 ? "one decimal place" : "two decimal places";
      return q(
        `${text} ${across}, x: ${xs.join(", ")}. ${up}, y: ${ys.map(comma).join(", ")}. Enter the data in a graphing calculator. Run a natural logarithmic regression, y = a + b ln x. Then use the unrounded equation to predict y for x = ${x}.`,
        [
          [`a, to ${digits}`, round(fit.a, places)],
          [`b, to ${digits}`, round(fit.b, places)],
          ["R², to three decimal places", round(fit.r2, 3)],
          [`Prediction for x = ${x}, to ${digits}`, round(value, places)],
          predictionType(x, from, to),
        ],
        "Put the x-values in one list and the y-values in a second list. Choose the regression with ln x. Do not choose the linear regression.",
      );
    },
  ),
);

// ---------- 831 Natural logarithm expressions ----------
const naturalLogs = rotate(
  "simplify-expressions-with-natural-logarithms",
  kind(
    15,
    (vary, found) => {
      const [a, b] = [between(vary, 2, 10), between(vary, 2, 12)];
      const [p, r] = [between(vary, 2, 5), between(vary, 1, 4)];
      const minus = found % 3 > 0;
      const n = minus ? a ** p / b ** r : a ** p * b ** r;
      const shares = [2, 3, 5, 7].some((prime) => a % prime === 0 && b % prime === 0);
      return a !== b && shares && n !== 1 && a ** p <= 3200 && b ** r <= 1300 && n < 5000
        ? { a, b, p, r, minus, n }
        : undefined;
    },
    ({ a, b, p, r, minus, n }) =>
      q(
        `Write ${p} ln ${a} ${minus ? "−" : "+"} ${r === 1 ? "" : `${r} `}ln ${b} as a single natural logarithm, ln N.`,
        [
          [`Use the Power Property: ${p} ln ${a} = ln P. Enter P`, a ** p],
          ["N, as an integer or a fraction", n],
        ],
        "Move each coefficient to the exponent. A sum of logarithms gives a product. A difference gives a quotient.",
      ),
  ),
  kind(
    15,
    (vary, found) => {
      const root = pick(vary, [2, 3, 3, 4]);
      const u = between(vary, 2, root === 4 ? 4 : 9);
      const [d, e] = [between(vary, 2, 12), between(vary, 2, 12)];
      const [s1, s2] = [
        [-1, 1],
        [1, -1],
        [-1, -1],
      ][found % 3];
      const n = u * d ** s1 * e ** s2;
      return d !== e && d !== u && u !== e && n !== 1 ? { root, u, d, e, s1, s2, n } : undefined;
    },
    ({ root, u, d, e, s1, s2, n }) =>
      q(
        `Write (1/${root}) ln ${u ** root} ${s1 > 0 ? "+" : "−"} ln ${d} ${s2 > 0 ? "+" : "−"} ln ${e} as a single natural logarithm, ln N.`,
        [
          [`Use the Power Property: (1/${root}) ln ${u ** root} = ln P. Enter P`, u],
          ["N, as an integer or a fraction", n],
        ],
        "A coefficient of 1/n gives an nth root. Then use the Quotient Property and the Product Property from left to right.",
      ),
  ),
  kind(
    15,
    (vary, found) => {
      const b = pick(vary, [2, 2, 3, 3, 5]);
      const [i, j] = [between(vary, 1, 3), between(vary, 1, 3)];
      const [p, r] = [between(vary, 2, 6), between(vary, 1, 5)];
      const minus = found % 4 < 3;
      const e = minus ? j * r - i * p : -i * p - j * r;
      return i !== j && e && Math.abs(e) <= (b === 2 ? 10 : b === 3 ? 7 : 4)
        ? { b, i, j, p, r, minus, e }
        : undefined;
    },
    ({ b, i, j, p, r, minus, e }) =>
      q(
        `Write ${p} ln(1/${b ** i}) ${minus ? "−" : "+"} ${r === 1 ? "" : `${r} `}ln(1/${b ** j}) as a single natural logarithm. Write the argument as a power of ${b} first: ln(${b}^E) = ln N.`,
        [
          ["E", e],
          ["N, as an integer or a fraction", b ** e],
        ],
        "Write each fraction as a power with a negative exponent. Then use the Power Property and combine the exponents.",
      ),
  ),
  kind(
    15,
    (vary, found) => {
      const [a, p] = [between(vary, 2, 6), between(vary, 2, 4)];
      const [d, s] = [between(vary, 2, 12), between(vary, 1, 3)];
      const plusLast = found % 2 === 1;
      return a ** p <= 700 ? { a, p, d, s, plusLast } : undefined;
    },
    ({ a, p, d, s, plusLast }) =>
      q(
        `For x > 0, write ${p} ln(${a}x) ${plusLast ? "+" : "−"} ln(${d}x${upper(s)}) as a single natural logarithm, ln(N · x^R). N can be a fraction. R can be negative or 0.`,
        [
          ["N", plusLast ? a ** p * d : a ** p / d],
          ["R", plusLast ? p + s : p - s],
        ],
        "Raise the full argument of the first logarithm to the power. Then multiply or divide the arguments and combine the powers of x.",
      ),
  ),
);

// ---------- 832 Natural logarithm equations ----------
const naturalHint =
  "Isolate the power of e. Then take the natural logarithm of both sides. It removes the base e.";
const naturalFields = (powerText: string, n: number, x: number): Field[] => [
  [`Value of ${powerText}, as an integer or a fraction`, n],
  ["Natural logarithm of this value, to four decimal places", round(Math.log(n), 4)],
  ["x, to four decimal places", round(x, 4)],
];
const naturalEquation =
  (rows: (vary: Vary) => [front: number, m: number, c: number, extra: number, n: number]) =>
  (vary: Vary) => {
    const [front, m, c, extra, n] = rows(vary);
    const x = (Math.log(n) - c) / m;
    return clear(Math.log(n), 4) && clear(x, 4) && (extra || front === 1)
      ? { front, m, c, extra, n, x }
      : undefined;
  };
const writeNatural = ({
  front,
  m,
  c,
  extra,
  n,
  x,
}: NonNullable<ReturnType<ReturnType<typeof naturalEquation>>>) => {
  const text = power("e", linear(m, c));
  const left =
    front < 0 && extra > 0
      ? `${extra} − ${times(-front, text)}`
      : `${times(front, text)}${plus(extra)}`;
  return q(
    `Solve ${left} = ${comma(front * n + extra)} by using natural logarithms. Do not round before the last step.`,
    naturalFields(text, n, x),
    naturalHint,
  );
};
const cooling = [
  ["A bowl of soup", "°F", 72, 200, 0.032],
  ["A cup of coffee", "°F", 70, 185, 0.045],
  ["A baked potato", "°F", 68, 210, 0.028],
  ["A metal part", "°C", 20, 260, 0.06],
  ["A bottle of water", "°C", 5, 30, 0.024],
] as const;
const naturalEquations = rotate(
  "solve-exponential-equations-by-using-natural-logarithms",
  kind(
    15,
    naturalEquation((vary) => [
      pick(vary, [2, 3, 4, 5, 6, 7]),
      1,
      between(vary, -5, 5),
      between(vary, -12, 12),
      between(vary, 2, 60),
    ]),
    writeNatural,
  ),
  kind(
    15,
    naturalEquation((vary) => [
      pick(vary, [-2, -3, -4, -5, -6]),
      pick(vary, [1, 2, 3]),
      between(vary, -4, 6),
      between(vary, 3, 25),
      between(vary, 2, 45),
    ]),
    writeNatural,
  ),
  kind(
    15,
    naturalEquation((vary) => [
      pick(vary, [1, 2, 4, 5, 8]),
      pick(vary, [0.25, 0.5, 0.2, 0.4, -0.1, -0.5, -2, 4, 5]),
      between(vary, -3, 6),
      between(vary, -9, 15),
      pick(vary, [0.25, 0.5, 0.75, 1.5, 2.5, 6.5, 13, 21, 34, 55]),
    ]),
    writeNatural,
  ),
  kind(
    15,
    (vary, found) => {
      const [thing, unit, room, start, rate] = cooling[found % 5];
      const target = room + Math.round((start - room) * (0.2 + vary(66) / 100));
      const n = (target - room) / (start - room);
      const t = -Math.log(n) / rate;
      return clear(Math.log(n), 4) && clear(t, 1)
        ? { thing, unit, room, start, rate, target, n, t }
        : undefined;
    },
    ({ thing, unit, room, start, rate, target, n, t }) =>
      q(
        `${thing} cools from ${start}${unit} in a room at ${room}${unit}. The temperature after t minutes is T = ${room} + ${start - room}e^(−${rate}t). Find when the temperature is ${target}${unit}. Do not round before the last step.`,
        [
          [`Value of e^(−${rate}t), as a fraction`, n],
          ["Natural logarithm of this value, to four decimal places", round(Math.log(n), 4)],
          ["t in minutes, to one decimal place", round(t, 1)],
        ],
        naturalHint,
      ),
  ),
);

// ---------- 833 Compare exponential models ----------
/** The amount is start · factor^t, or start · e^(rate · t). */
type Growth = { start: number; percent: number; continuous: boolean };
const rateOf = ({ percent, continuous }: Growth) =>
  continuous ? percent / 100 : Math.log(1 + percent / 100);
const amount = (model: Growth, t: number) => model.start * Math.exp(rateOf(model) * t);
const growthText = (name: string, { start, percent, continuous }: Growth, unit: string) =>
  continuous
    ? `The model for ${name} is ${name} = ${comma(start)}e^(${show(round(percent / 100, 4))}t).`
    : `${name} starts at ${comma(start)} and ${percent > 0 ? "increases" : "decreases"} by ${Math.abs(percent)}% each ${unit}.`;
const growthStories = [
  ["A is the balance of a savings account and B is the price of a television, in dollars.", "year"],
  ["A and B are the populations of two villages.", "year"],
  ["A and B are the numbers of cells in two dishes, in thousands.", "hour"],
  ["A and B are the numbers of visitors to two web pages.", "week"],
  ["A and B are the values of two collections, in dollars.", "year"],
] as const;
const decayStories = [
  ["A and B are the masses of two samples, in milligrams.", "day"],
  ["A and B are the values of two machines, in dollars.", "year"],
  ["A and B are the amounts of two chemicals in a lake, in kilograms.", "month"],
] as const;
const comparison = (index: number, kinds: [boolean, boolean], falling: boolean) =>
  kind(
    15,
    (vary, found) => {
      const wait = (found + index) % 2 === 0;
      const stories = falling ? decayStories : growthStories;
      const [slow, fast] = [between(vary, 8, 60) / 10, between(vary, 15, 95) / 10];
      const start = 50 * between(vary, 8, 90);
      const other = 50 * Math.round((start * (0.45 + vary(45) / 100)) / 50);
      const sign = falling ? -1 : 1;
      // The model with the greater rate starts lower, so the two models cross one time.
      const leader = { start: start, percent: sign * (falling ? fast : slow) };
      const follower = { start: other, percent: sign * (falling ? slow : fast) };
      const [a, b] = (wait ? [follower, leader] : [leader, follower]).map((model, j) => ({
        ...model,
        continuous: kinds[j],
      }));
      const t = Math.log(b.start / a.start) / (rateOf(a) - rateOf(b));
      const n = Math.floor(t);
      return fast - slow >= 1 &&
        rateOf(a) > rateOf(b) === wait &&
        t > 2 &&
        t < 45 &&
        t - n > 0.06 &&
        t - n < 0.94 &&
        clear(t, 4) &&
        clear(amount(a, n + 1), 2) &&
        clear(amount(b, n + 1), 2)
        ? {
            story: stories[(found + index) % stories.length],
            a,
            b,
            t,
            wait,
            equal: found % 4 === 3,
          }
        : undefined;
    },
    ({ story: [text, unit], a, b, t, wait, equal }) => {
      const n = Math.floor(t);
      const options = { "t > c": 0, "t < c": 0, "t ≥ c": 0, "t ≤ c": 0 };
      return q(
        `${text} The time t is in ${unit}s, with t ≥ 0. ${growthText("A", a, unit)} ${growthText("B", b, unit)} Find all times when A is ${equal ? "greater than or equal to" : "greater than"} B. The two models are equal at t = c. Do not round before the last step.`,
        [
          ["c, to four decimal places", round(t, 4)],
          oneOf(
            "All these times, for t ≥ 0",
            `t ${wait ? (equal ? "≥" : ">") : equal ? "≤" : "<"} c`,
            Object.keys(options),
          ),
          ["Greatest whole number n that is less than c", n],
          ["Value of A at t = n + 1, to two decimal places", round(amount(a, n + 1), 2)],
          ["Value of B at t = n + 1, to two decimal places", round(amount(b, n + 1), 2)],
        ],
        "Write the two models and the inequality. Take the natural logarithm of both sides. Collect the terms with t and check the sign of the coefficient.",
      );
    },
  );
const compareModels = rotate(
  "compare-exponential-models-at-a-strict-crossing",
  comparison(0, [true, false], false),
  comparison(1, [false, false], false),
  comparison(2, [true, true], false),
  comparison(3, [false, true], true),
);

export const b01: SkillQuestions[] = [
  scatter,
  regressionSet,
  exponentialEquations,
  exponentialInequalities,
  logInequalities,
  compounding,
  interpolation,
  logGraphs,
  inverses,
  logForms,
  logProperties,
  logEquations,
  logValues,
  changeOfBase,
  logIntersection,
  commonLogs,
  logRegression,
  naturalLogs,
  naturalEquations,
  compareModels,
];
