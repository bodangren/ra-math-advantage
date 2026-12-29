import { q, round, samples, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
/** Removes the binary error of a short decimal, and negative zero. */
const tidy = (x: number) => round(x, 9) + 0;
const num = (x: number) => String(tidy(x)).replace("-", "−");
/** A number with a comma for thousands. */
const big = (x: number) => {
  const [whole, part] = String(Math.abs(tidy(x))).split(".");
  const text = whole.replace(/\B(?=(\d{3})+$)/g, ",") + (part ? `.${part}` : "");
  return (x < 0 ? "−" : "") + text;
};
const pt = (x: number, y: number) => `(${num(x)}, ${num(y)})`;
/** A sum such as 3x² − 2x + 1. A coefficient of 1 is not shown. Zero terms are left out. */
const sum = (...terms: [coefficient: number, name: string][]) =>
  terms
    .map(([c, name]): [number, string] => [tidy(c), name])
    .filter(([c]) => c !== 0)
    .map(([c, name], i) => {
      const size = Math.abs(c) === 1 && name ? name : `${Math.abs(c)}${name}`;
      return i === 0 ? (c < 0 ? "−" : "") + size : (c < 0 ? " − " : " + ") + size;
    })
    .join("") || "0";
const POWERS = ["", "", "²", "³", "⁴", "⁵"];
/** Coefficients from the highest power to the constant term. */
type Poly = number[];
const poly = (p: Poly, x = "x") =>
  sum(
    ...p.map((c, i): [number, string] => {
      const power = p.length - 1 - i;
      return [c, power ? x + POWERS[power] : ""];
    }),
  );
const value = (p: Poly, x: number) => tidy(p.reduce((v, c) => v * x + c, 0));
const mul = (a: Poly, b: Poly): Poly => {
  const out: Poly = Array.from({ length: a.length + b.length - 1 }, () => 0);
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j] = tidy(out[i + j] + x * y))));
  return out;
};
const plus = (a: Poly, b: Poly): Poly => {
  const n = Math.max(a.length, b.length);
  const c = (p: Poly, i: number) => p[i - (n - p.length)] ?? 0;
  return Array.from({ length: n }, (_, i) => tidy(c(a, i) + c(b, i)));
};
const times = (p: Poly, k: number): Poly => p.map((c) => tidy(c * k));
/** The polynomial a(x − r)(x − s)… */
const fromRoots = (a: number, ...roots: number[]) =>
  roots.reduce<Poly>((p, r) => mul(p, [1, -r]), [a]);
const factor = (r: number, x = "x") => (r === 0 ? x : `(${sum([1, x], [-r, ""])})`);
/** The options stay in one order, so the position of the correct one gives no information. */
const pick = (label: string, options: string[], correct: string): Field => [
  label,
  correct,
  options,
];
const sorted = (label: string, correct: string, ...others: string[]): Field => [
  label,
  correct,
  [correct, ...others].sort(),
];
const counting = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);
const FRACTION = "You can enter a fraction such as −3/4.";

// ---------- 997: intersection points in context ----------

const TARGET = [
  "No price gives exactly this revenue",
  "Exactly one price gives this revenue",
  "Two different prices give this revenue",
];
/** [a, price at the maximum] for R = −ax² + 2a·h·x. */
const revenues: [number, number][] = [
  [0.1, 20],
  [1, 6],
  [0.2, 15],
  [0.5, 10],
  [0.4, 10],
  [0.25, 12],
  [1, 8],
  [0.5, 12],
  [0.2, 20],
  [2, 5],
];
/** [first time, second time, slope of the drone, start height of the drone] */
const flights: [number, number, number, number][] = [
  [1, 4, 2, 22],
  [1, 3, 3, 16],
  [2, 4, -2, 45],
  [1, 5, 1, 27],
  [2, 3, 4, 31],
  [1, 4, -1, 25],
  [2, 5, 1, 52],
  [1, 3, -2, 25],
  [2, 4, 3, 42],
  [1, 5, -2, 40],
];
const HIGHER = ["The ball", "The drone", "Neither. They are at the same height"];
/** [a, h, k, first line, second line] for y = a(x − h)² + k. */
const levels: [number, number, number, number, number][] = [
  [1, 2, 3, 7, 1],
  [-1, 3, 4, 6, 0],
  [2, 1, -5, -8, 3],
  [-2, 2, 6, 4, 9],
  [1, -3, -4, 0, -4],
  [-1, -2, 7, 7, 8],
  [3, 1, 2, 1, 14],
  [-3, -1, 5, 2, 6],
  [1, 4, -6, -6, -9],
  [2, -2, 1, 9, 0],
];
/** [a, smaller number, larger number, cost for each item] */
const breakEven: [number, number, number, number][] = [
  [1, 10, 40, 12],
  [2, 5, 30, 20],
  [1, 20, 50, 15],
  [0.5, 20, 60, 8],
  [2, 10, 25, 14],
  [1, 15, 60, 10],
  [0.5, 10, 80, 6],
  [1, 25, 40, 18],
  [2, 15, 40, 9],
  [0.5, 30, 100, 5],
];
/** [first t, second t, last second of the model, slope and start of the second object] */
const windows: [number, number, number, number, number][] = [
  [-2, 3, 5, 4, 55],
  [1, 6, 4, 3, 40],
  [1, 4, 6, -2, 65],
  [-1, 5, 7, 6, 42],
  [2, 7, 5, 5, 75],
  [2, 5, 8, 2, 80],
  [-3, 4, 6, -3, 112],
  [3, 8, 6, 1, 125],
  [1, 5, 6, 4, 30],
  [-2, 6, 8, 2, 90],
];
/** [h, lowest value of the left side, highest value of the right side, a, b] */
const facing: [number, number, number, number, number][] = [
  [2, 1, 5, 1, 1],
  [3, 4, 4, 1, 1],
  [-1, 6, 2, 1, 2],
  [1, -3, 1, 2, 1],
  [-2, 5, 3, 1, 1],
  [4, -2, -2, 1, 1],
  [-3, 2, 8, 1, 1],
  [2, 7, 4, 2, 1],
  [-1, 3, 3, 2, 3],
  [3, -6, -1, 1, 1],
];
const quadratic = (a: number, h: number, k: number): Poly => [a, -2 * a * h, a * h * h + k];

const intersectionMeaning = rotate(
  (i) => {
    const [a, h] = at(revenues, i);
    const top = tidy(a * h * h);
    const kind = i % 3;
    const target = kind === 0 ? top + 2 + (i % 4) : kind === 1 ? top : top - 4 - (i % 5);
    return q(
      `A company sells one product. R(x) = ${poly([-a, 2 * a * h, 0])} gives the revenue in thousands of dollars for a price of x dollars. The company wants a revenue of exactly $${big(target * 1000)}. You graph y = R(x) and the horizontal line for the target. Compare the two graphs. Then state what they show about the target.`,
      [
        ["Price that gives the greatest revenue, in dollars", h],
        ["Greatest revenue, in thousands of dollars", top],
        ["Number of intersection points of the two graphs", kind],
        pick("Meaning for the company", TARGET, TARGET[kind]),
      ],
      "Write the target in thousands of dollars. Find the vertex of the revenue graph. Compare its height with the line.",
    );
  },
  (i) => {
    const [t1, t2, m, c] = at(flights, i);
    const drone = (t: number) => m * t + c;
    const ball = (t: number) => drone(t) - 5 * (t - t1) * (t - t2);
    const time = counting(0, t2 + 1);
    const [other, answer] = [
      [(t1 + t2) / 2, HIGHER[0]],
      [t2 + 0.5, HIGHER[1]],
      [t2, HIGHER[2]],
      [t1 - 0.5, HIGHER[1]],
    ][i % 4] as [number, string];
    const says = (t: number, y: number) => `At ${t} s, the ball and the drone are both ${y} m high`;
    return q(
      `A ball and a drone move at the same time. The table values give their heights in meters. Time t, in seconds: ${time.join(", ")}. Ball: ${time.map(ball).join(", ")}. Drone: ${time.map(drone).join(", ")}. The graph of the ball is a parabola. The graph of the drone is a line. The two graphs intersect at two points.`,
      [
        ["Time of the first intersection, in seconds", t1],
        ["Height of the ball at the first intersection, in meters", drone(t1)],
        sorted(
          "Meaning of the second intersection point",
          says(t2, drone(t2)),
          says(drone(t2), t2),
          says(t1, drone(t2)),
          says(t2, drone(t1)),
        ),
        pick(`Which object is higher at t = ${other} s?`, HIGHER, answer),
      ],
      "At an intersection, the two heights are equal at the same time. Compare the two height lists. Then sketch the two graphs.",
    );
  },
  (i) => {
    const [a, h, k, first, second] = at(levels, i);
    const f = quadratic(a, h, k);
    const count = (c: number) => (c === k ? 1 : (c - k) * a > 0 ? 2 : 0);
    return q(
      `You graph y = ${poly(f)} and a horizontal line y = c. The intersection points show the real solutions of ${poly(f)} = c. Give the number of real solutions for each value of c. Then find the value of c that gives exactly one real solution.`,
      [
        [`Number of real solutions for c = ${num(first)}`, count(first)],
        [`Number of real solutions for c = ${num(second)}`, count(second)],
        ["Value of c with exactly one real solution", k],
      ],
      "Find the vertex and the direction of opening. Then decide where each line is relative to the vertex.",
    );
  },
  (i) => {
    const [a, x1, x2, m] = at(breakEven, i);
    const cost: Poly = [m, a * x1 * x2];
    const income: Poly = [-a, a * (x1 + x2) + m, 0];
    const points = [x1, x2].map((x) => `(${x}, ${big(value(cost, x))})`);
    const profit = (x: number) => tidy(value(income, x) - value(cost, x));
    const n = [x1 + 5, x2 + 10, x1 - 5, x2 - 5][i % 4];
    const asked = [x2 + 5, x1, x1 + 2, x2, x1 - 2][i % 5];
    const result = ["Loss", "Zero profit", "Profit"][Math.sign(profit(asked)) + 1];
    return q(
      `A shop sells x items each week. The revenue in dollars is R(x) = ${poly(income)}. The cost in dollars is C(x) = ${poly(cost)}. The two graphs intersect at ${i % 2 ? points.join(" and ") : [...points].reverse().join(" and ")}. Profit is revenue minus cost.`,
      [
        ["Smallest number of items that gives zero profit", x1],
        ["Revenue at this number of items, in dollars", value(cost, x1)],
        [`Profit for ${n} items, in dollars (use a negative number for a loss)`, profit(n)],
        pick(`Result for ${asked} items`, ["Profit", "Loss", "Zero profit"], result),
      ],
      "At an intersection, the revenue equals the cost. Substitute the number of items in both rules to find the profit.",
    );
  },
  (i) => {
    const [t1, t2, last, m, c] = at(windows, i);
    const line: Poly = [m, c];
    const rocket = plus(fromRoots(-5, t1, t2), line);
    const valid = [t1, t2].filter((t) => t >= 0 && t <= last);
    const time = valid[valid.length - 1];
    return q(
      `Two models give heights in meters at t seconds after launch. Rocket: h(t) = ${poly(rocket, "t")}. Balloon: b(t) = ${poly(line, "t")}. The full graphs intersect at t = ${num(t1)} and t = ${num(t2)}. The models are valid only from launch at t = 0 to t = ${last}. Decide which intersection points have a meaning in this situation.`,
      [
        ["Number of intersection points with a meaning in this situation", valid.length],
        ["Last valid time when the heights are equal, in seconds", time],
        ["Height of the rocket and the balloon at this time, in meters", value(line, time)],
      ],
      "Compare each value of t with the first and last valid times. Then substitute a valid time in one of the rules.",
    );
  },
  (i) => {
    const [h, low, high, a, b] = at(facing, i);
    const [left, right] = [quadratic(a, h, low), quadratic(-b, h, high)];
    return q(
      `You graph both sides of ${poly(left)} = ${poly(right)} as two parabolas. They have the same axis of symmetry, x = ${num(h)}. Use the vertices to find how many real solutions the equation has.`,
      [
        [`Lowest value of y = ${poly(left)}`, low],
        [`Highest value of y = ${poly(right)}`, high],
        ["Number of real solutions of the equation", high > low ? 2 : high === low ? 1 : 0],
      ],
      "One parabola opens up and the other opens down. Substitute the axis value in each side. Then compare the two heights.",
    );
  },
);

// ---------- 998: a quadratic equation as two graphs ----------

/** [a, smaller root, larger root, slope, y-intercept of the line, space on the left, space on the right] */
type Cross = [number, number, number, number, number, number, number];
const crossings: Cross[] = [
  [1, -1, 3, 2, 5, 2, 1],
  [1, 0, 3, 1, 2, 1, 2],
  [-1, -2, 2, 1, 1, 1, 1.5],
  [1, -3, 1, 0, 4, 1, 2],
  [2, -1, 1, -1, 3, 1, 1.5],
  [-1, 1, 4, -1, 6, 2, 1],
  [1, -4, -1, 1, 7, 1, 2],
  [-2, 0, 2, 2, 3, 1, 1],
  [1, 1, 5, -1, 5, 1, 1.5],
  [-1, -3, 0, 0, 2, 2, 1],
  [1, -2, 4, 1, 3, 1, 0.5],
  [2, 1, 3, 1, 1, 1, 1],
];
const sides = ([a, p, r, m, k]: readonly number[]): [Poly, Poly] => [
  plus(fromRoots(a, p, r), [m, k]),
  [m, k],
];
/** [a, smaller root, larger root, slope, y-intercept] */
const byTable: number[][] = [
  [1, -1, 2, 3, 2],
  [1, 0, 4, -2, 3],
  [-1, -2, 3, 1, 4],
  [2, -1, 2, 1, 5],
  [1, 1, 3, 4, -1],
  [-1, 0, 3, -2, 5],
  [1, -2, 1, -3, 4],
  [3, 0, 1, 2, -4],
  [1, 2, 4, 5, 1],
  [-2, -1, 1, 3, 6],
  [1, -3, 2, 2, 8],
  [2, 0, 3, -1, 7],
];
/** [a, x of the vertex of the difference, kind, slope, y-intercept]. Kind 0, 1 or 2 is the number of solutions. */
const meetings: number[][] = [
  [1, 1, 2, 1, 2],
  [1, 2, 0, 1, 1],
  [-1, 1, 1, 1, 3],
  [-1, 0, 0, 1, 4],
  [1, -1, 1, 1, 5],
  [-1, 2, 2, -1, 4],
  [1, 0, 1, 1, 3],
  [1, 3, 2, -1, 6],
  [-1, -1, 0, 1, 5],
  [2, 1, 0, -1, 3],
  [-1, 3, 1, -1, 5],
  [2, -1, 2, 1, 4],
];
const chosenPairs: number[][] = [
  [1, 1, 6, 4, 1],
  [1, -4, 2, 3, 5],
  [-1, -1, 4, 2, 7],
  [2, -2, 3, 5, -4],
  [1, -5, -1, -2, 3],
  [-1, 2, 5, -3, 8],
  [3, -1, 2, 4, 6],
  [1, -3, 5, 1, -7],
  [-2, 1, 3, 6, -5],
  [1, 2, 7, -4, 9],
  [2, -3, 0, -5, 2],
  [-1, -6, 1, 3, -2],
];
/** Two times the roots, then the slope and the y-intercept. The coefficient of x² is 2 or −2. */
const halves: number[][] = [
  [2, -1, 4, 3, 1],
  [2, 1, 6, 1, 2],
  [-2, -3, 2, 2, 5],
  [2, -5, 0, -1, 4],
  [2, 2, 5, -3, 6],
  [-2, -2, 3, 1, 3],
  [2, -3, 4, 4, -2],
  [-2, 1, 4, -1, 7],
  [2, -4, 1, 2, 8],
  [2, 3, 8, 3, -1],
  [-2, -1, 2, 5, 2],
  [2, -6, -1, 1, 9],
];

const bothSides = rotate(
  (i) => {
    const row = at(crossings, i);
    const [left, right] = sides(row);
    const [, p, r, , , before, after] = row;
    const chart: Chart = {
      kind: "curve",
      points: samples(p - before, r + after, 60, (x) => value(left, x)),
      comparison: samples(p - before, r + after, 1, (x) => value(right, x)),
      description: `The solid parabola is y = ${poly(left)}. The dashed line is y = ${poly(right)}.`,
    };
    return q(
      `Use the graphs to solve ${poly(left)} = ${poly(right)}. The solid curve is the left side. The dashed line is the right side. Check each solution in the equation.`,
      [
        ["Smaller solution", p],
        ["Larger solution", r],
        ["y-coordinate of the graphs at the larger solution", value(right, r)],
      ],
      "At an intersection, both sides of the equation have the same value. Read the coordinate that you can put in place of x.",
      chart,
    );
  },
  (i) => {
    const row = at(byTable, i);
    const [left, right] = sides(row);
    const [, p, r] = row;
    const spare = [p - 1, r + 1, p + 1][i % 3];
    return q(
      `Solve ${poly(left)} = ${poly(right)} by graphing both sides. Make a table for y = ${poly(left)} and for y = ${poly(right)}. Use the whole numbers from x = ${num(p - 2 + (i % 2))} to x = ${num(r + 1 + (i % 2))}. Draw both graphs and find the intersection points.`,
      [
        [`Value of the left side at x = ${num(spare)}`, value(left, spare)],
        [`Value of the right side at x = ${num(spare)}`, value(right, spare)],
        ["Smaller solution", p],
        ["Larger solution", r],
      ],
      "Substitute each x-value in both sides. Find the rows of the table where the two values are equal.",
    );
  },
  (i) => {
    const [a, h, kind, m, k] = at(meetings, i);
    // With two solutions, the graphs meet at h − reach and h + reach.
    const reach = Math.abs(a) === 2 ? 1 : 2;
    const depth = [2 * Math.sign(a), 0, -a * reach * reach][kind];
    const left = plus(quadratic(a, h, depth), [m, k]);
    const right: Poly = [m, k];
    const x = h + (i % 2 ? 1 : -1) * (reach + 1);
    const both = (u: number, v: number) =>
      `x = ${num(Math.min(u, v))} and x = ${num(Math.max(u, v))}`;
    const options = ["No real solution", `Only x = ${num(h)}`, both(h - reach, h + reach)];
    const chart: Chart = {
      kind: "curve",
      points: samples(h - reach - 1, h + reach + 1, 60, (v) => value(left, v)),
      comparison: samples(h - reach - 1, h + reach + 1, 1, (v) => value(right, v)),
      description: `The solid parabola is y = ${poly(left)}. The dashed line is y = ${poly(right)}.`,
    };
    return q(
      `The solid parabola shows the left side of ${poly(left)} = ${poly(right)}. The dashed line shows the right side. Use the graphs to find all real solutions. Then compare the two sides at x = ${num(x)}.`,
      [
        pick("Real solutions of the equation", options, options[kind]),
        [`Height of the parabola at x = ${num(x)}`, value(left, x)],
        [`Height of the line at x = ${num(x)}`, value(right, x)],
      ],
      "Look for each point that is on both graphs. Its x-coordinate is a solution. Substitute in the equation to check it.",
      chart,
    );
  },
  (i) => {
    const row = at(chosenPairs, i);
    const [left, right] = sides(row);
    const [, p, r] = row;
    const pair = (a: Poly, b: Poly) => `y = ${poly(a)} and y = ${poly(b)}`;
    return q(
      `You want to solve ${poly(left)} = ${poly(right)} with one graph for each side. Select the two functions. Graph them. Then read the solutions from the intersection points.`,
      [
        sorted(
          "Functions to graph",
          pair(left, right),
          pair(left, times(right, -1)),
          pair(plus(left, times(right, -1)), right),
          pair(plus(left, right), right),
        ),
        ["Smaller solution", p],
        ["Larger solution", r],
        ["y-coordinate of the intersection at the smaller solution", value(right, p)],
      ],
      "Do not move terms. Write y equal to the left side. Then write y equal to the right side.",
    );
  },
  (i) => {
    const [a, u, v, m, k] = at(halves, i);
    const [p, r] = [u / 2, v / 2];
    const [left, right] = sides([a, p, r, m, k]);
    const x = i % 2 ? r + 0.5 : p + 0.5;
    return q(
      `Solve ${poly(left)} = ${poly(right)} by graphing both sides. Use steps of 0.5 for x, from x = ${num(p - 0.5 - (i % 2) / 2)} to x = ${num(r + 1 - (i % 2) / 2)}. Find the x-values where the graphs intersect.`,
      [
        [`Value of the left side at x = ${num(x)}`, value(left, x)],
        ["Smaller solution", p],
        ["Larger solution", r],
        ["y-coordinate of the intersection at the larger solution", value(right, r)],
      ],
      "Make a table with one row for each step. Square x before you multiply. Compare the two sides in each row.",
    );
  },
);

// ---------- 999: imaginary solutions by square roots ----------

/** [a, k, constant on the right] for ax² + c = right with x = ±ki. */
const pure: [number, number, number][] = [
  [1, 9, 0],
  [3, 3, 0],
  [2, 5, 6],
  [5, 2, 0],
  [4, 7, -1],
  [1, 12, 5],
  [6, 4, 0],
  [3, 8, 10],
  [2, 11, 0],
  [7, 6, -4],
];
/** [k, r, a, constant on the right] for x = ±ki√r. */
const surds: [number, number, number, number][] = [
  [2, 3, 1, 0],
  [3, 2, 1, 4],
  [5, 2, 2, 0],
  [2, 5, 3, 0],
  [4, 3, 1, -7],
  [3, 5, 2, 6],
  [2, 7, 5, 0],
  [6, 2, 1, 0],
  [10, 3, 1, 8],
  [3, 7, 4, 0],
];
/** [a, h, k, constant on the right] for a(x − h)² + c = right with x = h ± ki. */
const shiftedRoots: [number, number, number, number][] = [
  [1, 3, 4, 0],
  [2, -5, 3, 0],
  [1, -2, 7, 1],
  [3, 6, 2, 0],
  [4, 1, 5, 8],
  [1, -8, 6, 0],
  [5, 4, 3, -2],
  [2, 7, 8, 0],
  [3, -1, 9, 5],
  [1, 10, 11, 0],
];
const claims: [string, number, number][] = [
  ["Nina", 1, 7],
  ["Omar", 2, 3],
  ["Lena", 1, 10],
  ["Mateo", 3, 5],
  ["Aisha", 5, 4],
  ["Ben", 2, 6],
  ["Priya", 4, 3],
  ["Tomas", 1, 13],
  ["Carla", 3, 2],
  ["Marcus", 6, 5],
];
const REASONS = [
  "The square of a real number is never negative",
  "Only 0 has the square 0",
  "A positive number has two real square roots",
];
const rootSurds: [number, number, number][] = [
  [4, 2, 2],
  [-3, 2, 3],
  [1, 3, 5],
  [-6, 5, 2],
  [5, 2, 6],
  [-2, 4, 2],
  [7, 3, 3],
  [-9, 2, 5],
  [2, 6, 3],
  [-1, 5, 7],
];
const square = (a: number, h: number) => `${a === 1 ? "" : a}(${sum([1, "x"], [-h, ""])})²`;

const imaginaryRoots = rotate(
  (i) => {
    const [a, k, right] = at(pure, i);
    return q(
      `Solve ${poly([a, 0, a * k * k + right])} = ${num(right)} by square roots. The two solutions have the form bi, where b is a real number.`,
      [
        ["Value of x² after you isolate it", -k * k],
        ["Value of b for one solution (positive)", k],
        ["Value of b for the other solution (negative)", -k],
      ],
      "First get x² alone on one side. Then take both square roots. Use √(−1) = i.",
    );
  },
  (i) => {
    const [k, r, a, right] = at(surds, i);
    return q(
      `Solve ${poly([a, 0, a * k * k * r + right])} = ${num(right)} by square roots. Write the solutions as ±ki√r. Here k and r are positive whole numbers. The number r has no perfect square factor greater than 1.`,
      [
        ["Value of x² after you isolate it", -k * k * r],
        ["k", k],
        ["r", r],
      ],
      "Get x² alone. Write the square root with i. Then take the largest perfect square out of the radical.",
    );
  },
  (i) => {
    const [a, h, k, right] = at(shiftedRoots, i);
    const c = a * k * k + right;
    return q(
      `Solve ${square(a, h)} ${c < 0 ? "−" : "+"} ${Math.abs(c)} = ${num(right)} by square roots. Write the solutions as a ± bi with b > 0.`,
      [
        [`Value of (${sum([1, "x"], [-h, ""])})² after you isolate it`, -k * k],
        ["Real part a", h],
        ["Positive number b", k],
      ],
      "Isolate the squared parentheses first. Take both square roots. Then solve for x.",
    );
  },
  (i) => {
    const [name, a, k] = at(claims, i);
    return q(
      `${name} says that x = −${k} is a solution of ${poly([a, 0, a * k * k])} = 0, because √(−${k * k}) = −${k}. Check this claim. Then find how small the left side can be for a real number x. Use this value to see if the equation has a real solution. The correct solutions are bi and −bi with b > 0.`,
      [
        [`Value of the left side for x = −${k}`, 2 * a * k * k],
        ["Least value of the left side for all real numbers x", a * k * k],
        ["Positive number b in the correct solutions", k],
      ],
      "Substitute the number in the left side. For a real number, x² is 0 or more. Then isolate x² to find the correct solutions.",
    );
  },
  (i) => {
    const k = at([4, 6, 3, 9, 5, 8, 2, 10, 7, 12], i);
    const n = at([5, 2, 7, 3, 8, 4, 9, 6, 11, 3], i);
    const [a, b, c] = [at([2, 3, 4, 1, 5], i), at([3, 1, 2, 4], i), at([4, 5, 2, 3, 6, 7], i)];
    const up = at([6, 1, 9, 5, 3], i);
    const equations = [
      `${poly([a, 0, a * k * k])} = 0`,
      `${poly([c, 0, up])} = ${up}`,
      `${poly([b, 0, -b * n * n])} = 0`,
    ];
    const order = at(
      [
        [0, 1, 2],
        [2, 0, 1],
        [1, 2, 0],
        [1, 0, 2],
        [2, 1, 0],
      ],
      i,
    );
    const letters = ["A", "B", "C"];
    const kind = (i + 1) % 3;
    return q(
      `Isolate x² in each equation. ${order.map((e, j) => `${letters[j]}: ${equations[e]}`).join(". ")}. One equation has no real solution. Its solutions are bi and −bi with b > 0.`,
      [
        pick("Equation with no real solution", letters, letters[order.indexOf(0)]),
        ["Positive number b in its solutions", k],
        pick(
          `Reason for the number of real solutions of equation ${letters[order.indexOf(kind)]}`,
          REASONS,
          REASONS[kind],
        ),
      ],
      "Compare each isolated value of x² with 0. Decide if a real number can have this square.",
    );
  },
  (i) => {
    const [h, k, r] = at(rootSurds, i);
    const a = at([1, 2, 1, 3], i);
    return q(
      `Solve ${square(a, h)} = −${a * k * k * r} by square roots. Write the solutions as a ± ki√r. Here k and r are positive whole numbers. The number r has no perfect square factor greater than 1.`,
      [
        ["Real part a", h],
        ["k", k],
        ["r", r],
      ],
      "Isolate the square. Write the square root of the negative number with i. Simplify the radical before you solve for x.",
    );
  },
);

// ---------- 1000: the vertex of a quadratic model ----------

/** [start height, start speed, a time before the peak], in feet and seconds. */
const rockets: [number, number, number][] = [
  [1, 128, 2],
  [3, 80, 1],
  [6, 112, 2],
  [5, 96, 1],
  [2, 160, 3],
  [4, 64, 0.5],
  [10, 144, 4],
  [8, 48, 1],
  [12, 192, 5],
  [7, 176, 2.5],
  [20, 32, 0.25],
  [15, 208, 6],
];
const CHANGE = [
  "It increases the whole time",
  "It decreases the whole time",
  "It increases, then decreases",
  "It decreases, then increases",
];
/** The behavior between two inputs. */
const change = (up: boolean, h: number, from: number, to: number) =>
  CHANGE[to <= h ? (up ? 1 : 0) : from >= h ? (up ? 0 : 1) : up ? 3 : 2];
const spans = (h: number, i: number) =>
  [
    [h - 4, h - 1],
    [h - 2, h + 2],
    [h + 1, h + 5],
  ][i % 3];
/** [a, h, k] for the greatest profit. */
const profits: [number, number, number][] = [
  [-2, 20, 500],
  [-5, 12, 320],
  [-1, 25, 400],
  [-4, 15, 650],
  [-3, 18, 472],
  [-10, 9, 510],
  [-2, 32, 1248],
  [-6, 14, 676],
  [-1, 45, 1225],
  [-8, 11, 468],
  [-5, 24, 1880],
  [-4, 21, 1064],
];
const leasts: [text: string, input: string, output: string, a: number, h: number, k: number][] = [
  [
    "C(x) gives the cost in dollars to make one part when a machine makes x parts each hour",
    "number of parts each hour",
    "Least cost of one part, in dollars",
    0.5,
    20,
    14,
  ],
  [
    "C(x) gives the temperature in °C in a cold room x hours after midnight",
    "hours after midnight",
    "Lowest temperature, in °C",
    1,
    6,
    -9,
  ],
  [
    "C(x) gives the height in meters of a bridge cable above the road, x meters from the left tower",
    "distance from the left tower, in meters",
    "Lowest height of the cable, in meters",
    0.02,
    50,
    4,
  ],
  [
    "C(x) gives the fuel use in liters for 100 km at a speed of x tens of km/h",
    "speed, in tens of km/h",
    "Least fuel use, in liters",
    0.2,
    7,
    5,
  ],
];
/** [parts of the perimeter, total length, walls]. With a wall, the fence has three sides. */
const fences: [number, boolean][] = [
  [60, false],
  [40, true],
  [100, false],
  [56, true],
  [84, false],
  [72, true],
  [36, false],
  [120, true],
  [140, false],
  [88, true],
  [48, false],
  [64, true],
];
type Meaning = [text: string, name: string, out: string, inp: string, a: number, step: number];
const meanings: Meaning[] = [
  ["the height in meters of a ball after x seconds", "height", "m", "s", -5, 0],
  ["the depth in meters of a diver after x minutes", "depth", "m", "min", -1, 3],
  ["the water level in centimeters in a tank after x hours", "level", "cm", "h", 2, 1],
  ["the speed in m/s of a car x seconds after the driver sees a curve", "speed", "m/s", "s", 1, 2],
];

const vertexModel = rotate(
  (i) => {
    const [h0, v, t] = at(rockets, i);
    const p = v / 32;
    return q(
      `A firework starts ${h0} ${h0 === 1 ? "foot" : "feet"} above the ground with an upward speed of ${v} feet per second. Use h(t) = −½gt² + v₀t + h₀ with g = 32 feet per second squared. Write the height function. Complete the square to get its vertex form. Then interpret the axis of symmetry and the vertex.`,
      [
        ["Number that you add to the t² and t terms inside the parentheses", p * p],
        ["Time of the greatest height, in seconds", p],
        ["Greatest height, in feet", h0 + 16 * p * p],
        [`Other time with the same height as at t = ${t}, in seconds`, 2 * p - t],
      ],
      "Factor −16 out of the two terms with t. Take half of the new coefficient of t and square it. Keep the function equivalent.",
    );
  },
  (i) => {
    const [a, h, k] = at(profits, i);
    const [from, to] = spans(h, i);
    return q(
      `P(x) = ${poly(quadratic(a, h, k))} gives the weekly profit in dollars when the price is x dollars. Complete the square. Then use the vertex to describe the profit.`,
      [
        ["Number that you add to the x² and x terms inside the parentheses", h * h],
        ["Price that gives the greatest profit, in dollars", h],
        ["Greatest weekly profit, in dollars", k],
        pick(
          `What happens to the profit when the price goes from $${from} to $${to}?`,
          CHANGE,
          change(false, h, from, to),
        ),
      ],
      "Factor the first coefficient out of the terms with x. Complete the square. Read the vertex from a(x − h)² + k.",
    );
  },
  (i) => {
    const [text, input, output, a, h0, k0] = at(leasts, i);
    const turn = Math.floor(i / 4);
    const h = h0 + turn * (h0 >= 20 ? 10 : 1);
    const k = k0 + turn;
    const [from, to] = spans(h, i + turn);
    return q(
      `${text}. The model is C(x) = ${poly(quadratic(a, h, k))}. Complete the square. Then use the vertex to describe the situation.`,
      [
        ["Number that you add to the x² and x terms inside the parentheses", h * h],
        [`Vertex: ${input}`, h],
        [output, k],
        pick(
          `What happens to C(x) from x = ${from} to x = ${to}?`,
          CHANGE,
          change(true, h, from, to),
        ),
      ],
      "Factor the first coefficient out of the terms with x. Complete the square. The sign of this coefficient shows if the vertex is the lowest or the highest point.",
    );
  },
  (i) => {
    const [total, wall] = at(fences, i);
    const h = total / 4;
    const area: Poly = wall ? [-2, total, 0] : [-1, total / 2, 0];
    const best = value(area, h);
    return q(
      `You have ${total} m of fence for a rectangular garden. ${wall ? "One long side is a wall and needs no fence. The width x is the length of each side next to the wall." : "The fence goes along all four sides. The width of the garden is x meters."} The area in square meters is A(x) = ${poly(area)}. Write A(x) in vertex form. Then interpret the vertex.`,
      [
        ["Number that you add to the x² and x terms inside the parentheses", h * h],
        ["Width that gives the greatest area, in meters", h],
        ["Greatest area, in square meters", best],
        ["Other side length at the greatest area, in meters", best / h],
      ],
      "Factor out the negative coefficient first. Complete the square. The vertex gives a width and an area. Divide to find the other side.",
    );
  },
  (i) => {
    const [text, name, out, inp, a, step] = at(meanings, i);
    const turn = Math.floor(i / 4);
    const h = 3 + step + turn;
    const k = (a < 0 ? 4 - a * h * h : 9) + turn + step;
    const says = (word: string, y: number, x: number) =>
      `The ${word} ${name} is ${y} ${out}, at x = ${x} ${inp}`;
    const f = quadratic(a, h, k);
    const [word, wrong] = a < 0 ? ["greatest", "least"] : ["least", "greatest"];
    return q(
      `f(x) = ${poly(f)} gives ${text}. Write f(x) = a(x − h)² + k by completing the square. Then state what the vertex means.`,
      [
        ["h", h],
        ["k", k],
        sorted(
          "Meaning of the vertex",
          says(word, k, h),
          says(wrong, k, h),
          says(word, h, k),
          says(wrong, h, k),
        ),
        [`Other input with the same output as x = ${h - 2}`, h + 2],
      ],
      "Complete the square to find h and k. Use the sign of a to see if the parabola opens up or down. Then connect each number with its unit.",
    );
  },
);

// ---------- 1001: model with a quadratic equation and factor ----------

/** [initial speed in miles per hour, acceleration, time] */
const cars: [number, number, number][] = [
  [30, 2, 5],
  [15, 2, 8],
  [45, 2, 4],
  [15, 4, 6],
  [60, 2, 7],
  [30, 4, 3],
  [15, 2, 12],
  [45, 4, 8],
  [30, 2, 9],
  [60, 4, 5],
  [15, 4, 10],
  [45, 2, 10],
];
const PLACES = ["garden", "room", "stage", "field", "patio", "mural"];
/** [positive root, size of the negative root or the second positive root, target height] */
const throws: [number, number, number][] = [
  [5, 1, 0],
  [3, 1, 40],
  [4, 2, 0],
  [5, 2, 30],
  [6, 1, 0],
  [4, 1, 20],
  [7, 2, 0],
  [6, 2, 15],
  [5, 3, 0],
  [7, 1, 50],
  [8, 3, 0],
  [6, 3, 25],
];
/** [picture width, picture length, frame width] */
const frames: [number, number, number][] = [
  [8, 10, 2],
  [5, 7, 1],
  [12, 16, 3],
  [9, 15, 2],
  [10, 14, 4],
  [6, 12, 3],
  [11, 17, 2],
  [16, 20, 5],
  [7, 9, 4],
  [14, 18, 1],
  [20, 30, 6],
  [13, 15, 3],
];
const zeroForm = (x: string) => `Write the equation as ${x}² + B${x} + C = 0.`;

const factorModel = rotate(
  (i) => {
    const [mph, a, t] = at(cars, i);
    const v = (mph * 22) / 15;
    const [b, c] = [v / (a / 2), -(v * t + (a / 2) * t * t) / (a / 2)];
    return q(
      `A car travels at ${mph} miles per hour. Then it accelerates at ${a} feet per second squared. It travels ${big(v * t + (a / 2) * t * t)} feet while it accelerates. Use d = vt + ½at², where d is in feet and t is in seconds. Find the time. 1 mile is 5,280 feet. ${zeroForm("t")} Then factor.`,
      [
        ["Initial speed, in feet per second", v],
        ["B", b],
        ["C", c],
        ["Solution that is not possible", -(b + t)],
        ["Time, in seconds", t],
      ],
      "Convert the speed to feet per second first. Substitute in the formula. Move all terms to one side and make the coefficient of t² equal to 1.",
    );
  },
  (i) => {
    const w = at([7, 9, 6, 12, 8, 11, 5, 13, 10, 14, 4, 15], i);
    const k = at([3, 5, 8, 4, 7, 2, 9], i);
    const shorter = i % 2 === 1;
    const [x, other] = shorter ? [w + k, w] : [w, w + k];
    return q(
      `The length of a rectangular ${at(PLACES, i)} is ${k} feet more than its width. Its area is ${w * (w + k)} square feet. Let x be the ${shorter ? "length" : "width"} in feet. ${zeroForm("x")} Factor to find both solutions. Then select the possible one.`,
      [
        ["B", shorter ? -k : k],
        ["C", -w * (w + k)],
        ["Solution that is not possible", -other],
        [`${shorter ? "Length" : "Width"}, in feet`, x],
        [`${shorter ? "Width" : "Length"}, in feet`, other],
      ],
      "Write the other side with x. Set the product of the two sides equal to the area. Move all terms to one side.",
    );
  },
  (i) => {
    const [p, r, target] = at(throws, i);
    const down = i % 2 === 1;
    const other = down ? r : -r;
    const [b, c] = [-(p + other), p * other];
    const start = down ? target - 16 * c : -16 * c;
    // The ball starts at a height of 0 or more.
    const lift = Math.max(0, -start) + (down ? 6 : 0);
    const h: Poly = [-16, -16 * b, start + lift];
    return q(
      down
        ? `The height of a ball is h(t) = ${poly(h, "t")} feet, t seconds after the throw. The ball passes a window that is ${big(target + lift)} feet above the ground on the way up and again on the way down. Find the time on the way down. ${zeroForm("t")} Then factor.`
        : `A stone leaves a cliff top. Its height above the sea is h(t) = ${poly(h, "t")} feet, t seconds after the throw. Find the time when it reaches the sea. ${zeroForm("t")} Then factor.`,
      [
        ["B", b],
        ["C", c],
        ["Solution that does not answer the question", other],
        ["Time that answers the question, in seconds", p],
      ],
      "Set the height function equal to the height in the question. Move all terms to one side. Divide each term by −16.",
    );
  },
  (i) => {
    const n = at([7, 12, 9, 14, 6, 11, 16, 8, 13, 10, 15, 18], i);
    const k = at([1, 2, 3, 2, 5], i);
    const negative = i % 2 === 1;
    // The smaller number is x, and the larger one is x + k.
    const x = negative ? -n - k : n;
    const words =
      k === 1
        ? "Two consecutive integers"
        : k === 2
          ? `Two consecutive ${n % 2 ? "odd" : "even"} integers`
          : `Two integers with a difference of ${k}`;
    return q(
      `${words} are both ${negative ? "negative" : "positive"}. Their product is ${n * (n + k)}. Let x be the smaller integer. ${zeroForm("x")} Factor to find both solutions. Then select the one that agrees with the text.`,
      [
        ["B", k],
        ["C", -n * (n + k)],
        ["Solution that does not agree with the text", -x - k],
        ["Smaller integer", x],
        ["Larger integer", x + k],
      ],
      "Write the larger integer with x. Set the product equal to the given number. Move all terms to one side.",
    );
  },
  (i) => {
    const [w, l, x] = at(frames, i);
    const area = (w + 2 * x) * (l + 2 * x);
    return q(
      `A picture is ${w} inches wide and ${l} inches long. A frame of the same width x goes around all four sides. The picture and the frame together have an area of ${big(area)} square inches. Find x. ${zeroForm("x")} Then factor.`,
      [
        ["B", (w + l) / 2],
        ["C", (w * l - area) / 4],
        ["Solution that is not possible", -x - (w + l) / 2],
        ["Width of the frame, in inches", x],
      ],
      "The frame adds x on both sides of the width and of the length. Multiply the total width and the total length. Then divide each term by the coefficient of x².",
    );
  },
);

// ---------- 1002: the Quadratic Formula in a model ----------

/** Both roots of ax² + bx + c = 0, from the smaller to the larger. */
const roots = (a: number, b: number, c: number) => {
  const d = Math.sqrt(b * b - 4 * a * c);
  return [(-b - d) / (2 * a), (-b + d) / (2 * a)].sort((u, v) => u - v);
};
const OBJECTS = ["pumpkin", "ball", "stone", "water balloon", "model rocket"];
/** [start speed in m/s, start height in m] */
const drops: [number, number][] = [
  [11.7, 42],
  [8.5, 20],
  [14, 1.5],
  [6.2, 35],
  [19.6, 5],
  [9.8, 12],
  [12.4, 60],
  [5.5, 8],
  [21, 2],
  [7.3, 27],
  [16.8, 33],
  [10.1, 50],
];
/** [start speed in ft/s, start height, target height] */
const targets: [number, number, number][] = [
  [64, 6, 50],
  [40, 60, 20],
  [80, 5, 90],
  [48, 100, 36],
  [72, 4, 60],
  [96, 10, 120],
  [32, 75, 30],
  [56, 3, 45],
  [88, 40, 10],
  [70, 5, 66],
  [24, 90, 50],
  [100, 6, 140],
];
/** [length minus width, area] */
const plots: [number, number][] = [
  [5, 90],
  [3, 50],
  [8, 120],
  [4, 75],
  [7, 200],
  [2, 60],
  [10, 150],
  [6, 100],
  [9, 85],
  [1, 45],
  [12, 260],
  [11, 140],
];
/** [a, b, c, target profit, limit of the machine]. The input is in hundreds of items. */
const outputs: [number, number, number, number, number, boolean][] = [
  [-2, 30, 20, 60, 8, true],
  [-1, 24, 30, 70, 12, false],
  [-3, 50, 40, 100, 10, true],
  [-2, 45, 50, 120, 9, false],
  [-1, 20, 15, 55, 7, true],
  [-4, 60, 30, 130, 6, false],
  [-2, 38, 25, 90, 10, true],
  [-3, 42, 20, 75, 8, false],
  [-1, 28, 40, 85, 11, true],
  [-5, 70, 45, 120, 9, false],
  [-2, 33, 15, 80, 10, true],
  [-4, 55, 35, 95, 8, false],
];
/** [coefficient of v², coefficient of v, distance in feet] */
const stops: [number, number, number][] = [
  [0.05, 1.1, 150],
  [0.05, 1.1, 90],
  [0.06, 1.5, 200],
  [0.04, 1.2, 120],
  [0.05, 2.2, 240],
  [0.08, 1.4, 175],
  [0.06, 1.1, 85],
  [0.05, 1.5, 300],
  [0.04, 2.1, 160],
  [0.07, 1.3, 210],
  [0.05, 1.8, 65],
  [0.06, 2, 275],
];

const formulaModel = rotate(
  (i) => {
    const [v, h] = at(drops, i);
    const [first, second] = roots(-4.9, v, h);
    return q(
      `The height in meters of a ${at(OBJECTS, i)} is h(t) = ${poly([-4.9, v, h], "t")}, t seconds after launch. Use the Quadratic Formula to find when it reaches the ground. Find both solutions. Then select the valid time.`,
      [
        ["Exact value of b² − 4ac", tidy(v * v + 19.6 * h)],
        ["Solution that is not possible, to the nearest hundredth", round(first)],
        ["Time when it reaches the ground, to the nearest hundredth of a second", round(second)],
      ],
      "Set the height equal to 0. Write a, b and c with their signs. Round only the final values.",
    );
  },
  (i) => {
    const [v, h, target] = at(targets, i);
    const [first, second] = roots(-16, v, h - target);
    return q(
      `The height in feet of a ball is h(t) = ${poly([-16, v, h], "t")}, t seconds after the throw. Use the Quadratic Formula to find when the height is ${target} feet. Write the equation as −16t² + bt + c = 0. Then decide which solutions are possible times.`,
      [
        ["c", h - target],
        ["Smaller solution, to the nearest hundredth", round(first)],
        ["Larger solution, to the nearest hundredth", round(second)],
        ["Number of solutions that are possible times", first >= 0 ? 2 : 1],
      ],
      "Subtract the target height from both sides. Then use the formula with a = −16. The model starts at t = 0.",
    );
  },
  (i) => {
    const [k, area] = at(plots, i);
    const [first, second] = roots(1, k, -area);
    return q(
      `A rectangular ${at(PLACES, i)} is ${k} m longer than it is wide. Its area is ${area} m². Let x be the width in meters. Write a quadratic equation with 0 on one side and 1 as the coefficient of x². Use the Quadratic Formula to solve it.`,
      [
        ["Value of b² − 4ac", k * k + 4 * area],
        ["Solution that is not possible, to the nearest hundredth", round(first)],
        ["Width, to the nearest hundredth of a meter", round(second)],
        ["Length, to the nearest hundredth of a meter", round(second + k)],
      ],
      "Write the length with x. Multiply the two sides. Move the area to the other side before you find a, b and c.",
    );
  },
  (i) => {
    const [a, b, c, target, limit, most] = at(outputs, i);
    const [first, second] = roots(a, b, -c - target);
    return q(
      `P(x) = ${poly([a, b, -c])} gives the monthly profit in thousands of dollars for x hundred items. The factory must make ${most ? `at most ${limit}` : `at least ${limit}`} hundred items each month. Use the Quadratic Formula to find x for a profit of $${big(target * 1000)}. Write the equation as ${sum([a, "x²"], [b, "x"])} + c = 0.`,
      [
        ["c", -c - target],
        ["Smaller solution, to the nearest hundredth", round(first)],
        ["Larger solution, to the nearest hundredth", round(second)],
        ["Valid value of x, to the nearest hundredth", round(most ? first : second)],
      ],
      "Write the target in thousands of dollars. Subtract it from both sides. Compare both solutions with the limit of the factory.",
    );
  },
  (i) => {
    const [a, b, d] = at(stops, i);
    const [first, second] = roots(a, b, -d);
    return q(
      `The model d = ${sum([a, "v²"], [b, "v"])} gives the stopping distance d of a car in feet for a speed of v miles per hour. A car needs ${d} feet to stop. Use the Quadratic Formula to find its speed.`,
      [
        ["Exact value of b² − 4ac", tidy(b * b + 4 * a * d)],
        ["Solution that is not possible, to the nearest tenth", round(first, 1)],
        ["Speed, to the nearest tenth of a mile per hour", round(second, 1)],
      ],
      "Substitute the distance. Move it to the side with v. Then write a, b and c with their signs.",
    );
  },
);

// ---------- 1003: real, imaginary and complex numbers ----------

const KINDS = ["Real number", "Pure imaginary number", "Nonreal number with a nonzero real part"];
const KIND = "Type of number";
const classify = (a: number, b: number) => KINDS[b === 0 ? 0 : a === 0 ? 1 : 2];
const signed = (x: number, text = "") =>
  `${x < 0 ? "−" : "+"} ${text && Math.abs(x) === 1 ? "" : Math.abs(x)}${text}`;
/** Numbers of one kind. The index gives different values and different forms. */
const example = (kind: number, i: number) => {
  const a = at([3, 5, 2, 7, 4, 6, 8], i);
  const b = at([4, 2, 9, 3, 5], i);
  const forms = [
    [
      `√(−${a * a}) · √(−${b * b})`,
      `(${a}i)²`,
      `${a} + 0i`,
      `${b}i⁶`,
      `−√${a * a}`,
      `${a}i · ${b}i`,
      `${b} − i²`,
    ],
    [
      `√(−${a * a})`,
      `0 − ${b}i`,
      `${a}i³`,
      `−√(−${b * b})`,
      `${b}i · i⁴`,
      `√${a * a} · √(−${b * b})`,
      `i² · ${a}i`,
    ],
    [
      `${a} − √(−${b * b})`,
      `i² + ${b}i`,
      `${b} + i³`,
      `−${a} + ${b}i`,
      `√${a * a} + √(−${b * b})`,
      `(${b}i)² − ${a}i`,
      `${a}i⁴ + i⁵`,
    ],
  ];
  return at(forms[kind], i);
};
const kindOrders = [
  [0, 1, 2],
  [2, 0, 0],
  [1, 2, 0],
  [1, 0, 2],
  [2, 2, 1],
  [0, 1, 1],
  [2, 0, 1],
  [0, 2, 1],
  [1, 1, 2],
  [0, 0, 1],
  [1, 2, 2],
  [2, 1, 0],
];
/** [value of k that removes the real part, m, value of k that removes the imaginary part] */
const parameters: [number, number, number][] = [
  [3, 2, -4],
  [-5, 3, 2],
  [6, -1, 4],
  [-2, 4, 3],
  [7, 5, -1],
  [-4, -2, 6],
  [1, 3, -5],
  [8, 2, 3],
  [-6, -3, -2],
  [4, 6, 1],
  [-1, -4, 5],
  [9, 2, -7],
];
const shares: [number, number, number][] = [
  [3, 2, 1],
  [2, 1, 3],
  [1, 3, 2],
  [2, 2, 2],
  [1, 4, 1],
  [3, 1, 2],
  [1, 2, 3],
  [2, 3, 1],
  [4, 1, 1],
  [1, 1, 4],
  [3, 3, 0],
  [2, 4, 0],
];

const numberTypes = rotate(
  (i) => {
    const s = at([3, 5, 2, 7, 4, 6, 9], i);
    const n = at([2, 4, 3, 1, 5], i);
    const kind = i % 3;
    const t = kind === 0 ? -s : at([-2, 4, -8, 1], i) === -s ? 3 : at([-2, 4, -8, 1], i);
    const p = kind === 1 ? n * n : n * n + at([-3, 6, 2, -10, 5], i);
    const [a, b] = [p - n * n, s + t];
    return q(
      `Simplify ${num(p)} + ${n === 1 ? "i²" : `(${n}i)²`} + √(−${s * s}) ${signed(t, "i")}. Write the result as a + bi, where a and b are real numbers. Then classify the number.`,
      [["a", a], ["b", b], pick(KIND, KINDS, classify(a, b))],
      "Use i² = −1. Write the square root with i. Then combine the real terms and the terms with i.",
    );
  },
  (i) => {
    const order = at(kindOrders, i);
    const names = ["A", "B", "C"];
    const shown = order.map((kind, j) => example(kind, 3 * i + 2 * j + Math.floor(i / 7)));
    return q(
      `Simplify each number. Then classify it. ${shown.map((text, j) => `${names[j]}: ${text}`).join(". ")}.`,
      names.map((name, j) => pick(`Type of number ${name}`, KINDS, KINDS[order[j]])),
      "Replace each power of i and each square root of a negative number. Then look for a real part and an imaginary part.",
    );
  },
  (i) => {
    const [r, m, s] = at(parameters, i);
    return q(
      `Let z = (${sum([1, "k"], [-r, ""])}) + (${sum([m, "k"], [-m * s, ""])})i, where k is a real number. Find the values of k that make z a real number and a pure imaginary number.`,
      [
        ["Value of k that makes z a real number", s],
        ["Value of this real number z", s - r],
        ["Value of k that makes z a pure imaginary number", r],
        ["Coefficient of i in this pure imaginary number", tidy(m * (r - s))],
      ],
      "A real number has no term with i. A pure imaginary number has a real part of 0. Write one equation for each condition.",
    );
  },
  (i) => {
    const share = at(shares, i);
    const kinds = share.flatMap((n, kind) => Array.from({ length: n }, () => kind));
    const list = kinds.map((_, j) => {
      const place = (j * 5 + i) % 6;
      return example(kinds[place], i + 2 * place);
    });
    return q(
      `Simplify and classify these six numbers: ${list.join("; ")}. Count the numbers of each type.`,
      [
        ["Number of real numbers", share[0]],
        ["Number of pure imaginary numbers", share[1]],
        ["Number of nonreal numbers with a nonzero real part", share[2]],
      ],
      "Simplify one number at a time to the form a + bi. A number with b = 0 is real. Check a only when b is not 0.",
    );
  },
  (i) => {
    const [u, v, w] = [at([2, 3, 5, 4], i), at([3, 2, 4], i), at([1, 2, 3, 5, 2], i)];
    const d = at([4, -7, 5, -3, 8], i);
    const [text, a, b] = (
      [
        [`(${u}i)(${v}i) ${signed(d, "i")}`, -u * v, d],
        [`(${u}i)(${v}i)(${w === 1 ? "" : w}i)`, 0, -u * v * w],
        [`(${u}i)²(${v}i)² ${signed(d)}`, u * u * v * v + d, 0],
        [`${num(d)} + (${u}i)(${v}i)(${w === 1 ? "" : w}i)`, d, -u * v * w],
        [`(${u}i)(${v}i) + ${u * v} ${signed(d, "i")}`, 0, d],
        [`(${u}i)³ + ${u * u * u}i ${signed(d)}`, d, 0],
      ] as [string, number, number][]
    )[i % 6];
    return q(
      `Simplify ${text}. Write the result as a + bi, where a and b are real numbers. Then classify the number.`,
      [["a", a], ["b", b], pick(KIND, KINDS, classify(a, b))],
      "Multiply the coefficients. Use i² = −1 for each pair of factors i. Then combine like terms.",
    );
  },
);

// ---------- 1004: two polynomial functions in different forms ----------

const GREATER = ["f", "g", "They are equal"];
const greater = (f: number, g: number) => GREATER[f > g ? 0 : f < g ? 1 : 2];
const ENDS = ["Both rise", "Both fall", "Only f rises", "Only g rises"];
const ends = (f: boolean, g: boolean) => ENDS[f ? (g ? 0 : 2) : g ? 3 : 1];
const rises = (p: Poly, side: 1 | -1) => p[0] * (side === 1 || p.length % 2 ? 1 : -1) > 0;
/** Two functions as the first coefficient and the zeros. f is a rule and g is a graph. */
const ruleAndGraph: [f: number[], g: number[]][] = [
  [
    [1, -2, 0, 2],
    [-0.5, -3, 1, 2],
  ],
  [
    [-1, -3, 0, 1],
    [0.5, -2, 0, 3],
  ],
  [
    [2, -1, 1, 3],
    [1, -2, 1, 2],
  ],
  [
    [-1, -1, 2, 4],
    [-0.25, -2, -1, 4],
  ],
  [
    [1, -1, 0, 5],
    [-0.25, -3, -1, 1, 3],
  ],
  [
    [-2, -2, -1, 1],
    [-1, -2, 0, 2],
  ],
  [
    [1, -4, -1, 1],
    [0.25, -4, -1, 2],
  ],
  [
    [-1, 0, 2, 3],
    [0.5, -1, 1, 4],
  ],
  [
    [1, -1, 1, 2, 3],
    [-0.5, -1, 1, 3],
  ],
  [
    [-1, -3, -1, 1, 2],
    [-1, -1, 1, 2],
  ],
  [
    [3, -2, 0, 1],
    [0.25, -2, 0, 2, 3],
  ],
  [
    [-2, -1, 0, 2],
    [0.5, -3, 0, 2],
  ],
];
const ruleAndTable: [f: Poly, g: number[], x: number, y: number][] = [
  [[1, 2, -3, 0], [1, -2, 0, 1], -2, 3],
  [[1, 0, -5, 4], [-1, -1, 1, 3], -1, -2],
  [[-1, 1, 4, -4], [2, -2, 1], 3, -1],
  [[2, 0, -3, 1], [1, -3, -1, 2], -3, 2],
  [[1, -4, 1, 6], [-2, -1, 0, 2], 1, 3],
  [[1, 0, -5, 0, 4], [1, -2, -2, 3], 3, -3],
  [[-1, 3, 0, 1], [1, 0, 1, 3], -2, 2],
  [[1, 1, -4, -4], [-1, -3, 2], -1, 3],
  [[-2, 0, 6, 1], [1, -1, 1, 2], 2, -2],
  [[1, 0, -2, 0, 5], [1, -1, 0, 1, 2], -2, 1],
  [[3, -2, 0, -1], [-1, -2, 2, 3], -1, 1],
  [[-1, 0, 3, 2], [1, -3, -1, 1, 3], 3, -2],
];
/** Zeros of f with a first coefficient, then the degree, first coefficient and y-intercept of g. */
const ruleAndWords: [f: number[], degree: number, lead: number, start: number][] = [
  [[-2, 0, 1, -3], 4, -1, 5],
  [[1, 2, -1, 3], 3, 2, 6],
  [[3, 1, -2], 5, -4, -9],
  [[-1, 1, 1, -2, 4], 4, 3, 2],
  [[2, -1, -1, 2], 3, -5, -4],
  [[-3, 2, 1], 4, -2, -10],
  [[1, 1, 2, -3, -1], 3, 6, 8],
  [[-1, 3, -2, 1], 5, -3, -6],
  [[-2, 1, -1, 2, 2], 3, 1, 8],
  [[4, -1, 1, 2], 4, 5, 3],
  [[1, -3, 2], 5, 1, -7],
  [[-1, -2, 1, -1, 3], 4, -6, -6],
];
/** Tank A is a rule. Tank B is a table for t = 0 to 4. */
const tanks: [a: Poly, b: number[], half: number][] = [
  [[1, -6, 12, 2], [4, 7, 9, 11, 14], 2.5],
  [[1, -3, 4, 5], [6, 6, 10, 15, 25], 1.5],
  [[-1, 5, -2, 8], [7, 12, 16, 18, 19], 0.5],
  [[1, -5, 8, 3], [3, 6, 8, 9, 11], 3.5],
  [[2, -9, 12, 4], [5, 8, 8, 12, 30], 1.5],
  [[-1, 6, -8, 10], [9, 8, 10, 13, 15], 2.5],
  [[1, -4, 3, 12], [10, 11, 12, 12, 21], 0.5],
  [[-2, 9, -4, 6], [8, 9, 18, 20, 23], 1.5],
  [[1, -6, 11, 1], [2, 7, 9, 7, 10], 3.5],
  [[-1, 4, 1, 15], [14, 19, 26, 28, 17], 2.5],
  [[2, -6, 5, 7], [7, 9, 9, 21, 60], 0.5],
  [[1, -3, 1, 9], [8, 9, 7, 13, 29], 3.5],
];
const LIQUID = ["Tank A", "Tank B", "They have the same volume"];
/** [a, m, c] for a(x³ − 3m²x) + c. The turning points are at x = −m and x = m. */
type Bend = [number, number, number];
const bends: [f: Bend, g: Bend][] = [
  [
    [1, 1, 3],
    [0.25, 2, 1],
  ],
  [
    [-1, 1, 2],
    [1, 1, 4],
  ],
  [
    [1, 2, -8],
    [-0.25, 2, 3],
  ],
  [
    [2, 1, 1],
    [1, 1, 2],
  ],
  [
    [-1, 2, -14],
    [0.5, 2, -4],
  ],
  [
    [-2, 1, 5],
    [-0.25, 2, 5],
  ],
  [
    [0.5, 2, -3],
    [-1, 1, 3],
  ],
  [
    [1, 3, -50],
    [0.25, 2, -2],
  ],
  [
    [-3, 1, 0],
    [1, 1, 5],
  ],
  [
    [4, 1, -6],
    [-0.5, 2, -5],
  ],
  [
    [-0.5, 4, -30],
    [-1, 1, 0],
  ],
  [
    [3, 1, -2],
    [0.25, 2, 0],
  ],
];
const bend = ([a, m, c]: Bend): Poly => [a, 0, -3 * a * m * m, c];

const comparePolynomials = rotate(
  (i) => {
    const [f, g] = at(ruleAndGraph, i).map(([a, ...zeros]) => fromRoots(a, ...zeros));
    const [fz, gz] = at(ruleAndGraph, i).map(([, ...zeros]) => zeros);
    const lead = at(ruleAndGraph, i)[0][0];
    const [low, high] = [Math.min(...gz) - 0.5, Math.max(...gz) + 0.5];
    const chart: Chart = {
      kind: "curve",
      points: samples(low, high, 80, (x) => value(g, x)),
      description:
        "The curve shows g near its zeros. Both ends continue in the same direction beyond the window. " +
        `At x = ${num(low)}, the height is about ${num(round(value(g, low), 1))}. At x = ${num(high)}, the height is about ${num(round(value(g, high), 1))}.`,
    };
    const text = `${lead === 1 ? "" : lead === -1 ? "−" : num(lead)}${[...fz]
      .sort((u, v) => Math.abs(u) - Math.abs(v))
      .map((r) => factor(r))
      .join("")}`;
    return q(
      `Compare two polynomial functions. The rule of f is f(x) = ${text}. The graph shows g. All zeros of g are integers, and the graph shows each one.`,
      [
        ["Greatest zero of f", Math.max(...fz)],
        ["Greatest zero of g", Math.max(...gz)],
        pick("Function with the greater y-intercept", GREATER, greater(value(f, 0), value(g, 0))),
        pick(
          "Right ends of the graphs, when x increases without bound",
          ENDS,
          ends(rises(f, 1), rises(g, 1)),
        ),
      ],
      "For f, use the factors and the sign of the leading term. For g, read where the curve crosses each axis and how it leaves the window.",
      chart,
    );
  },
  (i) => {
    const [f, [a, ...zeros], x, y] = at(ruleAndTable, i);
    const g = fromRoots(a, ...zeros);
    const xs = counting(-3, 3);
    return q(
      `Compare two polynomial functions. The rule of f is f(x) = ${poly(f)}. A table gives g. x: ${xs.map(num).join(", ")}. g(x): ${xs.map((v) => num(value(g, v))).join(", ")}.`,
      [
        [`f(${num(x)})`, value(f, x)],
        [
          `Function with the greater value at x = ${num(x)}`,
          greater(value(f, x), value(g, x)),
          GREATER,
        ],
        [`f(${num(y)}) − g(${num(y)})`, tidy(value(f, y) - value(g, y))],
        ["Number of zeros of g in the table", new Set(zeros).size],
      ],
      "Substitute the input in the rule of f. Find the same input in the table of g. A zero is an input with the output 0.",
    );
  },
  (i) => {
    const [[a, ...zeros], degree, lead, start] = at(ruleAndWords, i);
    const f = fromRoots(a, ...zeros);
    const g: Poly = [lead, ...Array.from({ length: degree }, () => 0)];
    const groups = [...new Set(zeros)].map(
      (r) => factor(r) + (zeros.filter((v) => v === r).length === 2 ? "²" : ""),
    );
    const text = `${a === 1 ? "" : a === -1 ? "−" : num(a)}${groups.sort((u, v) => u.length - v.length).join("")}`;
    return q(
      `Compare two polynomial functions. The rule of f is f(x) = ${text}. The function g has degree ${degree}, leading coefficient ${num(lead)} and y-intercept ${num(start)}.`,
      [
        ["Degree of f", zeros.length],
        ["y-intercept of f", value(f, 0)],
        ["Function with the greater y-intercept", greater(value(f, 0), start), GREATER],
        pick(
          "Left ends of the graphs, when x decreases without bound",
          ENDS,
          ends(rises(f, -1), rises(g, -1)),
        ),
      ],
      "Find the leading term of f from the leading terms of its factors. Substitute 0 to find its y-intercept. Use the degree and the sign for each end.",
    );
  },
  (i) => {
    const [a, b, half] = at(tanks, i);
    const [t, u] = [
      [1, 3],
      [3, 2],
      [2, 1],
      [4, 1],
    ][i % 4];
    return q(
      `Two pumps run for 4 minutes. The volume of water in tank A is A(t) = ${poly(a, "t")} liters after t minutes. A table gives the volume in tank B. Time in minutes: 0, 1, 2, 3, 4. Volume in liters: ${b.join(", ")}. Compare the two models.`,
      [
        [`Volume in tank A at t = ${half}, in liters`, value(a, half)],
        [`Volume in A minus volume in B at t = ${t}, in liters`, value(a, t) - b[t]],
        pick(
          `Tank with more water at t = ${u}`,
          LIQUID,
          LIQUID[GREATER.indexOf(greater(value(a, u), b[u]))],
        ),
      ],
      "Substitute the time for each t in the rule. Calculate the powers first. Then compare with the table value at the same time.",
    );
  },
  (i) => {
    const [f, g] = at(bends, i);
    const [fp, gp] = [bend(f), bend(g)];
    const top = ([a, m, c]: Bend) => 2 * Math.abs(a) * m ** 3 + c;
    const [, m] = f;
    const reach = 2 * g[1];
    const chart: Chart = {
      kind: "curve",
      points: samples(-reach, reach, 80, (x) => value(gp, x)),
      description:
        `The curve shows the cubic function g from x = ${-reach} to x = ${reach}. It passes through ${pt(-reach, value(gp, -reach))}, ${pt(0, value(gp, 0))} and ${pt(reach, value(gp, reach))}. It has one relative maximum and one relative minimum.`.replace(
          /= -/g,
          "= −",
        ),
    };
    return q(
      `Compare the turning points of two functions. The rule of f is f(x) = ${poly(fp)}. The turning points of f are at x = −${m} and x = ${m}. The graph shows g. The turning points of g have integer coordinates.`,
      [
        ["Relative maximum value of f", top(f)],
        ["Relative minimum value of f", 2 * f[2] - top(f)],
        ["Relative maximum value of g", top(g)],
        pick("Function with the greater relative maximum", GREATER, greater(top(f), top(g))),
      ],
      "Calculate f at each turning point and compare the two outputs. On the graph, look for the local peak. Do not use the end of the curve.",
      chart,
    );
  },
);

// ---------- 1005: polynomial regression ----------

type Point = [number, number];
/** The least squares polynomial. The inputs are moved to their mean for an accurate result. */
const fit = (points: Point[], degree: number) => {
  const n = points.length;
  const mean = points.reduce((s, [x]) => s + x, 0) / n;
  const size = degree + 1;
  const rows = Array.from({ length: size }, (_, r) => [
    ...Array.from({ length: size }, (_, c) =>
      points.reduce((s, [x]) => s + (x - mean) ** (r + c), 0),
    ),
    points.reduce((s, [x, y]) => s + y * (x - mean) ** r, 0),
  ]);
  for (let c = 0; c < size; c++) {
    let best = c;
    for (let r = c + 1; r < size; r++) if (Math.abs(rows[r][c]) > Math.abs(rows[best][c])) best = r;
    [rows[c], rows[best]] = [rows[best], rows[c]];
    for (let r = 0; r < size; r++) {
      if (r === c) continue;
      const k = rows[r][c] / rows[c][c];
      rows[r] = rows[r].map((v, j) => v - k * rows[c][j]);
    }
  }
  const c = rows.map((row, r) => row[size] / row[r]);
  const f = (x: number) => c.reduceRight((v, k) => v * (x - mean) + k, 0);
  const middle = points.reduce((s, [, y]) => s + y, 0) / n;
  const rest = points.reduce((s, [x, y]) => s + (y - f(x)) ** 2, 0);
  const all = points.reduce((s, [, y]) => s + (y - middle) ** 2, 0);
  return { f, lead: c[degree], r2: 1 - rest / all };
};
/** The zero of f between two inputs with different signs. */
const zeroOf = (f: (x: number) => number, low: number, high: number) => {
  let [a, b] = [low, high];
  for (let k = 0; k < 60; k++) {
    const m = (a + b) / 2;
    if (f(a) * f(m) <= 0) b = m;
    else a = m;
  }
  return (a + b) / 2;
};
const NOISE = [0.4, -0.7, 0.3, 0.8, -0.5, -0.2, 0.6, -0.9, 0.5, 0.1, -0.6];
const dataStories = [
  [
    "A sensor measures the temperature in °C each hour",
    "Hours after midnight",
    "temperature in °C",
  ],
  [
    "A gauge measures the water level in centimeters above a mark. A negative level is below the mark",
    "Hours after the start",
    "water level in centimeters",
  ],
  [
    "A shop records its profit in thousands of dollars. A negative value is a loss",
    "Months after opening",
    "profit in thousands of dollars",
  ],
  [
    "A map gives the height of a trail in meters relative to sea level",
    "Distance from the start, in kilometers",
    "height in meters",
  ],
];
/** [first coefficient, zeros, input for the prediction] */
const curves: Record<2 | 3 | 4, [number, number[], number][]> = {
  2: [
    [1.2, [2.3, 9.4], 9],
    [-0.8, [1.6, 8.7], 4.5],
    [0.9, [3.4, 10.5], 10],
    [-1.5, [-1.2, 6.4], 9],
    [0.6, [-2.4, 5.7], 9.5],
    [-1.1, [2.7, 11.2], 6.5],
    [1.4, [1.3, 6.6], 9],
    [-0.7, [-3.1, 7.3], 2.5],
    [2.1, [4.2, 9.8], 1.5],
    [-1.3, [3.6, 9.1], 10],
    [0.8, [2.8, 12.3], 9],
    [-0.9, [0.7, 6.2], 3.5],
    [1.7, [5.3, 10.6], 2.5],
    [-1.6, [-0.8, 5.4], 1.5],
    [1.1, [-1.7, 4.3], 9],
  ],
  3: [
    [0.3, [1.4, 4.6, 8.7], 9],
    [-0.2, [-1.3, 3.8, 7.6], 5.5],
    [0.25, [2.2, 6.7, 10.4], 4.5],
    [-0.3, [0.6, 5.3, 9.2], 9],
    [0.4, [-2.1, 2.6, 6.3], 9],
    [-0.15, [-3.2, 4.4, 9.7], 6.5],
    [0.35, [1.7, 3.6, 7.8], 9.5],
    [-0.4, [2.4, 5.7, 8.3], 0.5],
    [0.2, [-1.6, 5.6, 11.3], 3.5],
    [-0.25, [1.2, 6.4, 9.6], 4.5],
    [0.45, [3.3, 5.8, 8.6], 1.5],
    [-0.35, [-0.7, 2.7, 8.4], 5.5],
    [0.15, [-4.3, 3.4, 8.8], 9],
    [-0.5, [2.6, 4.7, 7.4], 9],
    [0.3, [0.4, 7.3, 11.6], 2.5],
  ],
  4: [
    [0.06, [-1.4, 2.6, 5.4, 9.3], 9],
    [-0.05, [0.7, 3.4, 7.2, 10.6], 5.5],
    [0.08, [1.3, 3.7, 6.6, 8.8], 0.5],
    [-0.07, [-2.2, 1.6, 6.4, 8.7], 4.5],
    [0.05, [-3.4, 3.3, 7.6, 11.2], 5.5],
    [-0.09, [0.4, 2.7, 5.8, 8.4], 9],
    [0.04, [-1.8, 4.3, 8.6, 12.4], 2.5],
    [-0.06, [1.7, 4.8, 7.4, 9.6], 6.5],
    [0.07, [-0.6, 3.8, 6.2, 9.4], 1.5],
    [-0.08, [-1.2, 2.3, 4.6, 8.8], 6.5],
    [0.09, [1.6, 2.8, 6.7, 9.2], 4.5],
    [-0.04, [-2.7, 3.6, 5.7, 10.3], 1.5],
    [0.05, [0.6, 5.2, 7.8, 10.8], 3.5],
    [-0.1, [2.4, 3.8, 6.3, 7.7], 9],
    [0.08, [-1.1, 1.8, 7.3, 9.7], 4.5],
  ],
};
const DEGREE = { 2: "quadratic", 3: "cubic", 4: "quartic" };
const TOOL = "Use a graphing calculator or another regression tool.";
const dataSet = (degree: 2 | 3 | 4, i: number, shift: number) => {
  const [a, zeros, input] = at(curves[degree], i);
  const rule = fromRoots(a, ...zeros);
  const points = counting(0, 8 + (i % 2)).map((x): Point => {
    return [x, round(value(rule, x) + at(NOISE, x * (1 + (i % 3)) + i + shift), 1)];
  });
  // The student finds one zero inside the data.
  const inside = zeros.filter((r) => r > 1 && r < 8);
  return { points, input, near: Math.floor(at(inside, i)) };
};
const dataText = (points: Point[], [text, across, up]: string[]) =>
  `${text}. ${across}, x: ${points.map(([x]) => x).join(", ")}. ${up[0].toUpperCase() + up.slice(1)}, y: ${points.map(([, y]) => num(y)).join(", ")}. ${TOOL}`;
const zeroField = (near: number, zero: number): Field => [
  `Zero of the model between x = ${near} and x = ${near + 1}, to the nearest tenth`,
  round(zero, 1),
];

/** True if no value is near a rounding tie. Each pair has a value and its number of decimal places. */
const clear = (...values: [number, number][]) =>
  values.every(([v, places]) => Math.abs(((Math.abs(v) * 10 ** places) % 1) - 0.5) > 0.04);
/** The first data set that gives clear rounded answers. */
const clearSet = (degree: 2 | 3 | 4, i: number, start: number) => {
  for (let shift = start; ; shift++) {
    const data = dataSet(degree, i, shift);
    const model = fit(data.points, degree);
    const quadraticR2 = fit(data.points, 2).r2;
    const guess = model.f(data.input);
    const zero = zeroOf(model.f, data.near, data.near + 1);
    const rounded = clear([model.lead, 3], [model.r2, 3], [quadraticR2, 3], [guess, 1], [zero, 1]);
    // The noise repeats after its last value.
    if (rounded || shift === start + NOISE.length)
      return { ...data, model, quadraticR2, guess, zero };
  }
};

const oneFit = (degree: 2 | 3 | 4) => (i: number) => {
  const story = at(dataStories, i + degree);
  const { points, input, near, model, guess, zero } = clearSet(degree, i, 0);
  return q(
    `${dataText(points, story)} Fit a ${DEGREE[degree]} model to all data points. Keep the full coefficients for each calculation. Then graph the model to find a zero.`,
    [
      i % 2
        ? ["R² of the model, to three decimal places", round(model.r2, 3)]
        : [`Coefficient of x${POWERS[degree]}, to three decimal places`, round(model.lead, 3)],
      [`Model value of the ${story[2]} at x = ${input}, to the nearest tenth`, round(guess, 1)],
      zeroField(near, zero),
    ],
    `Enter x in the first list and y in the second list. Run a ${DEGREE[degree]} regression. Store the full equation. Then use the graph and its zero command.`,
  );
};
const polynomialFit = rotate(oneFit(3), oneFit(2), oneFit(4), (i) => {
  const story = at(dataStories, i + 3);
  const { points, input, near, model, quadraticR2, guess, zero } = clearSet(3, i, 5);
  return q(
    `${dataText(points, story)} Fit a quadratic model and a cubic model to all data points. Compare the values of R². Use the model with R² closer to 1 for the last two answers. Keep its full coefficients.`,
    [
      ["R² of the quadratic model, to three decimal places", round(quadraticR2, 3)],
      ["R² of the cubic model, to three decimal places", round(model.r2, 3)],
      [`Value of the ${story[2]} at x = ${input}, to the nearest tenth`, round(guess, 1)],
      zeroField(near, zero),
    ],
    "Run both regressions with the same two lists. Write each R². Then graph the selected model and use the zero command near the given interval.",
  );
});

// ---------- 1006: products with trinomials and volume ----------

/** [coefficient, power] of the monomial, then [coefficient, power] of each term. */
const monomials: [number, number, [number, number][]][] = [
  [
    -3,
    2,
    [
      [2, 3],
      [-5, 1],
      [4, 0],
    ],
  ],
  [
    4,
    1,
    [
      [3, 4],
      [2, 2],
      [-7, 0],
    ],
  ],
  [
    5,
    3,
    [
      [-2, 2],
      [3, 1],
      [-1, 0],
    ],
  ],
  [
    -2,
    1,
    [
      [6, 3],
      [-1, 2],
      [5, 0],
    ],
  ],
  [
    7,
    2,
    [
      [1, 4],
      [-3, 1],
      [2, 0],
    ],
  ],
  [
    -6,
    3,
    [
      [2, 1],
      [4, 0],
      [-3, 2],
    ],
  ],
  [
    3,
    4,
    [
      [5, 1],
      [-2, 0],
      [8, 3],
    ],
  ],
  [
    -1,
    2,
    [
      [7, 3],
      [-4, 2],
      [-9, 0],
    ],
  ],
  [
    8,
    1,
    [
      [-1, 5],
      [2, 3],
      [-3, 0],
    ],
  ],
  [
    -5,
    2,
    [
      [3, 2],
      [6, 1],
      [-2, 0],
    ],
  ],
];
const SUPERSCRIPT = ["", "", "²", "³", "⁴", "⁵", "⁶", "⁷"];
const trinomials: [Poly, Poly][] = [
  [
    [2, -1, 3],
    [1, 2, -1],
  ],
  [
    [1, -3, 0, 1],
    [2, -1, 2],
  ],
  [
    [3, 2, -4],
    [1, -5, 2],
  ],
  [
    [1, 2, 0, -3],
    [1, -1, 4],
  ],
  [
    [1, -4, 5],
    [2, 3, -1],
  ],
  [
    [2, 0, -1, 3],
    [1, 4, -2],
  ],
  [
    [4, 1, -2],
    [3, -2, 5],
  ],
  [
    [1, 0, 3, -2],
    [3, -1, 1],
  ],
  [
    [-1, 3, 2],
    [2, -5, 4],
  ],
  [
    [2, -3, 0, 5],
    [1, 2, -3],
  ],
];
/** [p, s, r, t] for (x + py + s)(x² + rxy + ty²). */
const twoLetters: [number, number, number, number][] = [
  [2, -1, 1, 3],
  [-3, 2, 2, -1],
  [4, -5, -2, 1],
  [-1, 3, 5, 2],
  [3, 4, -1, -2],
  [-2, -3, 3, 4],
  [5, 1, 2, -3],
  [-4, -2, -3, 2],
  [2, 6, 4, -5],
  [-5, 3, 1, 6],
];
const solids: [text: string, length: Poly, width: Poly, height: Poly, x: number][] = [
  ["A storage box", [1, 2], [2, -1], [1, 0], 3],
  ["An aquarium", [2, 5], [1, -2], [1, 0], 4],
  ["A shipping crate", [3, -1], [1, 4], [2, 0], 2],
  ["A cake layer", [4, -3], [2, 1], [1, 0], 2],
  ["A planter", [1, 6], [1, -1], [3, 0], 5],
  ["A concrete block", [2, 3], [2, -5], [1, 0], 4],
  ["A drawer", [5, -2], [1, 3], [1, 0], 3],
  ["A gift box", [1, 7], [3, -4], [2, 0], 2],
  ["A water tank", [4, 1], [1, -3], [2, 0], 5],
  ["A toy chest", [3, 2], [2, -7], [1, 0], 6],
];
/** Length and width of the bottom block, then the part of the volume that each next block has. */
const towers: [Poly, Poly, number, string, number][] = [
  [[4, -3], [2, 1], 2, "half", 2],
  [[1, 2], [4, -4], 2, "half", 3],
  [[3, 1], [3, -2], 3, "one third", 2],
  [[2, 6], [2, -2], 2, "half", 4],
  [[4, 5], [1, -1], 2, "half", 3],
  [[1, 5], [9, -9], 3, "one third", 2],
  [[2, 1], [2, -3], 2, "half", 2],
  [[8, -4], [1, 3], 2, "half", 1],
  [[3, -6], [3, 4], 3, "one third", 3],
  [[4, 2], [2, -6], 2, "half", 4],
];
const sheets: [number, number, number][] = [
  [20, 16, 3],
  [12, 9, 2],
  [30, 20, 4],
  [18, 14, 2],
  [24, 15, 5],
  [40, 25, 6],
  [16, 11, 1],
  [36, 24, 5],
  [28, 17, 3],
  [22, 13, 4],
];
const LETTERS = ["A", "B", "C", "D", "E", "F"];
/** The form Ax³ + Bx² + Cx with a letter for each coefficient. */
const form = (degree: number, last: number) =>
  counting(0, degree - last)
    .map((j) => {
      const power = degree - j;
      return LETTERS[j] + (power ? `x${SUPERSCRIPT[power]}` : "");
    })
    .join(" + ");

const trinomialProducts = rotate(
  (i) => {
    const [c, n, terms] = at(monomials, i);
    const ordered = [...terms].sort((u, v) => v[1] - u[1]);
    const name = (p: number) => (p ? `x${SUPERSCRIPT[p]}` : "");
    return q(
      `Find ${sum([c, name(n)])}(${sum(...terms.map(([k, p]): [number, string] => [k, name(p)]))}). Write the terms in order of decreasing exponents. The first term is Axᵐ. The second term is Bxⁿ. The last term is C${name(n + ordered[2][1])}.`,
      [
        ["A", c * ordered[0][0]],
        ["Exponent m", n + ordered[0][1]],
        ["B", c * ordered[1][0]],
        ["Exponent n", n + ordered[1][1]],
        ["C", c * ordered[2][0]],
      ],
      "Multiply each term in the parentheses by the monomial. Keep the sign of each term. Add the exponents of x.",
    );
  },
  (i) => {
    const [a, b] = at(trinomials, i);
    const product = mul(a, b);
    const degree = product.length - 1;
    const coefficients = product.map((c, j): Field => [LETTERS[j], c]);
    return q(
      `Multiply (${poly(a)})(${poly(b)}). Combine like terms. Write the product as ${form(degree, 0)}. Then give the coefficients with their signs.${degree === 5 ? " You do not enter A." : ""}`,
      degree === 5 ? coefficients.slice(1) : coefficients,
      "Multiply each term of the first trinomial by the full second trinomial. Put like terms in columns before you add.",
    );
  },
  (i) => {
    const [p, s, r, t] = at(twoLetters, i);
    return q(
      `Multiply (${sum([1, "x"], [p, "y"], [s, ""])})(${sum([1, "x²"], [r, "xy"], [t, "y²"])}). Combine like terms. Give the coefficients of these terms in the simplified product.`,
      [
        ["Coefficient of x²y", r + p],
        ["Coefficient of xy²", t + p * r],
        ["Coefficient of y³", p * t],
        ["Coefficient of xy", s * r],
        ["Coefficient of y²", s * t],
      ],
      "Find the nine term products. Terms are like terms only when both variables have the same exponents.",
    );
  },
  (i) => {
    const [text, length, width, height, x] = at(solids, i);
    const volume = mul(mul(length, width), height);
    return q(
      `${text} is a rectangular prism. Its length is ${poly(length)}, its width is ${poly(width)} and its height is ${poly(height)}, all in feet. Write the volume as V(x) = ${form(3, 1)}. Then use the model for x = ${x}.`,
      [
        ["A", volume[0]],
        ["B", volume[1]],
        ["C", volume[2]],
        [`Volume for x = ${x}, in cubic feet`, value(volume, x)],
      ],
      "Multiply the two binomials first. Then multiply each term of the result by the height. Use the three dimensions to check the volume.",
    );
  },
  (i) => {
    const [length, width, part, word, x] = at(towers, i);
    const bottom = mul(mul(length, width), [1, 0]);
    const total = bottom.map((c) => c * (1 + 1 / part + 1 / part ** 2));
    return q(
      `A display has three stacked blocks. The bottom block is a rectangular prism with length ${poly(length)}, width ${poly(width)} and height x, in inches. Each block above it has ${word} of the volume of the block below it. Write the total volume as V(x) = ${form(3, 1)}. ${FRACTION}`,
      [
        ["A", total[0]],
        ["B", total[1]],
        ["C", total[2]],
        [
          `Total volume for x = ${x}, in cubic inches`,
          (value(bottom, x) * (part * part + part + 1)) / part ** 2,
        ],
      ],
      "Find the volume of the bottom block as a polynomial. Multiply it to get the middle block and then the top block. Add the three polynomials.",
    );
  },
  (i) => {
    const [l, w, x] = at(sheets, i);
    const volume = mul(mul([-2, l], [-2, w]), [1, 0]);
    return q(
      `You cut a square with side x from each corner of a sheet of card. The sheet is ${l} cm long and ${w} cm wide. Then you fold up the sides to make an open box with height x. Write the volume as V(x) = ${form(3, 1)}. Then find the volume for x = ${x}.`,
      [
        ["A", volume[0]],
        ["B", volume[1]],
        ["C", volume[2]],
        [`Volume for x = ${x}, in cubic centimeters`, value(volume, x)],
      ],
      "Each cut removes x from both ends of the length and of the width. Write the three dimensions first. Then multiply.",
    );
  },
);

// ---------- 1007: combine two functions from a context ----------

const COMBINE = ["(f + g)(x)", "(f − g)(x)", "(g − f)(x)", "(f · g)(x)", "(f / g)(x)"];
const combination = (index: number) => pick("Combination to use", COMBINE, COMBINE[index]);
/** [start balance, deposit, bills, month] */
const accounts: [number, number, number, number][] = [
  [1750, 925, 840, 6],
  [600, 1200, 1050, 4],
  [2400, 780, 860, 5],
  [950, 1430, 1295, 8],
  [3100, 640, 790, 9],
  [420, 1010, 935, 12],
  [1280, 1550, 1400, 7],
  [5000, 870, 1120, 10],
  [830, 1325, 1260, 3],
  [2150, 990, 1040, 11],
];
/** [name, cost, fee, name, cost, fee, number] */
const orders: [string, number, number, string, number, number, number][] = [
  ["practice shirts", 7.5, 35, "game jerseys", 18, 20, 12],
  ["lunches", 9, 40, "museum tickets", 14.5, 25, 20],
  ["notebooks", 3.25, 15, "calculators", 21, 30, 24],
  ["helmets", 32, 60, "gloves", 12.5, 18, 14],
  ["bus seats", 11, 150, "park passes", 8.75, 45, 32],
  ["aprons", 6.4, 22, "tool kits", 15, 50, 15],
  ["caps", 5.5, 28, "water bottles", 4.75, 16, 40],
  ["song books", 12, 34, "music stands", 26.5, 70, 18],
  ["seed packs", 2.8, 12, "flower pots", 7, 38, 25],
  ["ski rentals", 28, 90, "lift tickets", 41.5, 65, 16],
];
/** [price, price step, number sold, number step, input] */
const sales: [number, number, number, number, number][] = [
  [12, 1, 200, 10, 3],
  [20, 2, 150, 25, 2],
  [15, 1, 80, 8, 4],
  [30, 3, 60, 12, 5],
  [9, 0.5, 400, 40, 6],
  [25, 1, 120, 6, 10],
  [18, 2, 90, 15, 4],
  [40, 5, 50, 10, 3],
  [14, 1, 160, 20, 5],
  [10, 0.5, 300, 30, 4],
];
/** [fixed cost, cost for each new member, members now, input] */
const clubs: [number, number, number, number][] = [
  [600, 20, 20, 10],
  [200, 26, 20, 10],
  [960, 24, 30, 10],
  [90, 21, 9, 15],
  [300, 15, 20, 10],
  [320, 6, 8, 12],
  [640, 30, 40, 24],
  [432, 18, 24, 12],
  [390, 13, 15, 5],
  [525, 27, 35, 25],
];
/** [a, price, fixed cost, cost for each item, input] */
const shops: [number, number, number, number, number][] = [
  [0.5, 60, 400, 20, 30],
  [1, 90, 600, 30, 10],
  [0.2, 40, 300, 12, 50],
  [2, 100, 450, 40, 25],
  [0.5, 75, 900, 25, 80],
  [1, 70, 225, 20, 5],
  [0.1, 30, 500, 10, 60],
  [2, 120, 300, 46, 10],
  [0.4, 52, 800, 16, 20],
  [1, 85, 700, 28, 40],
];
/** [first start, first rate, second start, second rate, input] */
const groups: [string, string, number, number, number, number, number][] = [
  ["men", "women", 7500, 389, 10075, 480, 3],
  ["bus riders", "train riders", 4200, 150, 6100, 95, 6],
  ["day students", "evening students", 860, 45, 540, 30, 8],
  ["city members", "online members", 1500, 60, 2300, 210, 5],
  ["junior players", "adult players", 320, 18, 675, 24, 10],
  ["print readers", "web readers", 5400, 40, 7250, 330, 4],
  ["cats", "dogs", 410, 12, 385, 27, 9],
  ["car trips", "bike trips", 980, 35, 1240, 88, 7],
  ["paper forms", "online forms", 640, 15, 1900, 125, 6],
  ["morning visitors", "afternoon visitors", 730, 22, 910, 41, 11],
];

const combineContexts = rotate(
  (i) => {
    const [start, income, bills, n] = at(accounts, i);
    const swap = i % 2 === 1;
    const balance = `${swap ? "g" : "f"}(x) = ${start} + ${income}x`;
    const paid = `${swap ? "f" : "g"}(x) = ${bills}x`;
    return q(
      `The balance of an account before the bills is ${balance} dollars after x months. The total of the bills is ${paid} dollars. The function h(x) = Ax + B gives the balance after the bills. Combine f and g to find h(x).`,
      [
        combination(swap ? 2 : 1),
        ["A", income - bills],
        ["B", start],
        [`Balance after the bills at x = ${n}, in dollars`, start + (income - bills) * n],
      ],
      "Decide which amount you take away. Write that function in parentheses. Then combine like terms.",
    );
  },
  (i) => {
    const [one, a, b, two, c, d, n] = at(orders, i);
    return q(
      `A group buys ${one} and ${two} for x people. The cost of the ${one} is f(x) = ${poly([a, b])} dollars. The cost of the ${two} is g(x) = ${poly([c, d])} dollars. The function T(x) = Ax + B gives the total cost. Combine f and g to find T(x).`,
      [
        combination(0),
        ["A", a + c],
        ["B", b + d],
        [`Total cost for ${n} people, in dollars`, tidy((a + c) * n + b + d)],
      ],
      "Think about how the two costs make the total. Combine the terms with x. Then combine the two fixed fees.",
    );
  },
  (i) => {
    const [p, down, n, up, x] = at(sales, i);
    const product = mul([-down, p], [up, n]);
    return q(
      `A shop changes a price in x equal steps. The price of one item is f(x) = ${sum([p, ""], [-down, "x"])} dollars. The number of items sold is g(x) = ${sum([n, ""], [up, "x"])}. The function R(x) = Ax² + Bx + C gives the revenue in dollars. Combine f and g to find R(x).`,
      [
        combination(3),
        ["A", product[0]],
        ["B", product[1]],
        ["C", product[2]],
        [`Revenue at x = ${x}, in dollars`, value(product, x)],
      ],
      "Revenue comes from the price of one item and the number of items. Combine the two rules in the same way.",
    );
  },
  (i) => {
    const [fixed, each, members, x] = at(clubs, i);
    const average = (fixed + each * x) / (members + x);
    const start = fixed / members;
    return q(
      `A club has ${members} members. When x new members join, its total monthly cost is f(x) = ${each}x + ${fixed} dollars. The number of members is g(x) = x + ${members}. Combine f and g to find the average cost for one member. ${FRACTION}`,
      [
        combination(4),
        ["Average cost for one member at x = 0, in dollars", start],
        [`Average cost for one member at x = ${x}, in dollars`, average],
        pick(
          `Change in the average cost from x = 0 to x = ${x}`,
          ["It increases", "It decreases", "It stays the same"],
          average > start ? "It increases" : average < start ? "It decreases" : "It stays the same",
        ),
      ],
      "An average shares a total equally. Decide which function gives the total and which one gives the number of members.",
    );
  },
  (i) => {
    const [a, price, fixed, each, n] = at(shops, i);
    const swap = i % 3 === 1;
    const income: Poly = [-a, price, 0];
    const cost: Poly = [each, fixed];
    const profit = plus(income, times(cost, -1));
    const amount = value(profit, n);
    return q(
      `A company makes x items each day. Its revenue is ${swap ? "g" : "f"}(x) = ${poly(income)} dollars. Its cost is ${swap ? "f" : "g"}(x) = ${poly(cost)} dollars. The function P(x) = Ax² + Bx + C gives the profit. Combine f and g to find P(x).`,
      [
        combination(swap ? 2 : 1),
        ["B", profit[1]],
        ["C", profit[2]],
        [`P(${n}), in dollars`, amount],
        pick(
          `Result for ${n} items each day`,
          ["Profit", "Loss", "Zero profit"],
          amount > 0 ? "Profit" : amount < 0 ? "Loss" : "Zero profit",
        ),
      ],
      "Profit is the money that is left after the cost. Subtract every term of the cost. Then use the sign of the result.",
    );
  },
  (i) => {
    const [one, two, a, m, b, k, x] = at(groups, i);
    const total = i % 2 === 0;
    const more = !total && b + k * x > a + m * x;
    const [slope, start] = total ? [m + k, a + b] : more ? [k - m, b - a] : [m - k, a - b];
    return q(
      `A report counts two groups x years after 2020. The number of ${one} is f(x) = ${m}x + ${a}. The number of ${two} is g(x) = ${k}x + ${b}. The function h(x) = Ax + B gives ${total ? `the number of ${one} and ${two} together` : more ? `how many more ${two} than ${one} there are` : `how many more ${one} than ${two} there are`}. Combine f and g to find h(x).`,
      [
        combination(total ? 0 : more ? 2 : 1),
        ["A", slope],
        ["B", start],
        [`h(${x})`, slope * x + start],
      ],
      "Read what h(x) counts. Decide if you put the groups together or compare them. Then combine like terms.",
    );
  },
);

// ---------- 1008: domain and range of a composition ----------

/**
 * [inputs of the first function, their outputs, inputs of the second function, their outputs].
 * In three rows, the second function accepts each output of the first one.
 */
type Chain = [number[], number[], number[], number[]];
const chains: Chain[] = [
  [
    [4, 5, 13, 12],
    [1, 0, 9, 8],
    [1, 10, 0, 9],
    [12, 11, 13, 7],
  ],
  [
    [-7, 4, 8, -3],
    [0, 5, 12, 6],
    [6, -12, 0, 5],
    [8, -5, 3, 1],
  ],
  [
    [-4, 0, -6, 2],
    [-14, -6, -18, 1],
    [-6, -18, -14, -2],
    [4, 13, 9, -3],
  ],
  [
    [2, 3, 5, 7],
    [4, 6, 4, 9],
    [4, 6, 8, 1],
    [10, 15, 20, 25],
  ],
  [
    [-1, 0, 1, 2],
    [3, 5, 3, 11],
    [3, 7, 11, 5],
    [-2, 6, -8, 4],
  ],
  [
    [1, 6, 9, 14],
    [2, -3, 8, 5],
    [5, 2, 12, 10],
    [7, 0, 21, -4],
  ],
  [
    [-5, -2, 3, 8],
    [1, 4, 10, 4],
    [4, 1, 6, 0],
    [-9, 12, 2, 5],
  ],
  [
    [0, 2, 4, 6],
    [-1, -3, -5, -7],
    [-7, -1, -3, 5],
    [3, 8, 3, 14],
  ],
  [
    [10, 20, 30, 40],
    [6, 7, 15, 16],
    [7, 16, 5, 1],
    [32, 45, 18, 27],
  ],
  [
    [-8, -3, 1, 7],
    [2, 9, -4, 9],
    [9, -4, 2, 13],
    [0, 11, -6, 20],
  ],
  [
    [3, 6, 11, 15],
    [-2, 12, 5, 0],
    [12, 0, 7, 9],
    [-1, 14, 6, 2],
  ],
  [
    [-9, -4, 5, 12],
    [8, 3, 8, -10],
    [8, -10, 1, 17],
    [16, -7, 2, 21],
  ],
  [
    [1, 2, 3, 4],
    [10, 14, 18, 22],
    [22, 10, 13, 18],
    [5, 9, 30, -6],
  ],
  [
    [-6, 2, 9, 13],
    [3, -5, 3, 4],
    [-5, 4, 11, 3],
    [18, -11, 1, 24],
  ],
  [
    [5, 7, 10, 16],
    [12, 1, -8, 3],
    [3, 12, -8, 6],
    [2, -13, 19, 4],
  ],
];
const setText = (list: number[]) =>
  `{${[...new Set(list)]
    .sort((a, b) => a - b)
    .map(num)
    .join(", ")}}`;
/** Three different sets that are not the correct set. */
const wrongSets = (correct: string, ...sets: number[][]) =>
  [...new Set(sets.map(setText))].filter((s) => s !== correct).slice(0, 3);
const chainQuestion = (outer: string, inner: string, [xs, us, vs, ys]: Chain, i: number) => {
  const name = `${outer}∘${inner}`;
  const pairs = (a: number[], b: number[]) => `{${a.map((x, j) => pt(x, b[j])).join(", ")}}`;
  const reached = xs.filter((_, j) => vs.includes(us[j]));
  const middle = us.filter((u) => vs.includes(u));
  const out = (x: number) => ys[vs.indexOf(us[xs.indexOf(x)])];
  const range = reached.map(out);
  const lost = xs.filter((x) => !reached.includes(x));
  const [f, g] = outer === "f" ? [pairs(vs, ys), pairs(xs, us)] : [pairs(xs, us), pairs(vs, ys)];
  const x = at(reached, i);
  const [domainText, rangeText] = [setText(reached), setText(range)];
  return q(
    `Two functions are sets of ordered pairs. f = ${f}. g = ${g}. Find ${name}. Then state its domain and its range.`,
    [
      [`(${name})(${num(x)})`, out(x)],
      lost.length === 1
        ? [`Input of ${inner} that is not in the domain of ${name}`, lost[0]]
        : [`Number of inputs of ${inner} that are not in the domain of ${name}`, lost.length],
      sorted(`Domain of ${name}`, domainText, ...wrongSets(domainText, xs, middle, vs, ys)),
      sorted(`Range of ${name}`, rangeText, ...wrongSets(rangeText, ys, middle, reached, us)),
    ],
    `Apply ${inner} first. Look for its output in the inputs of ${outer}. If the output is not there, the original input is not in the domain.`,
  );
};
/** f = a(x − h)² + k in standard form, and g = mx + n. */
const parabolas: [number, number, number, number, number][] = [
  [1, 3, 2, 2, 1],
  [-1, 2, 5, 1, 4],
  [2, -1, -3, 2, 5],
  [-2, 4, 6, -1, 2],
  [1, -2, 7, 3, 1],
  [-3, 1, 4, 2, 3],
  [1, 5, -4, -2, 1],
  [-1, -3, 8, 4, 1],
  [2, 2, 1, 3, -4],
  [-1, 6, -2, 2, 4],
  [3, -4, 5, 1, -7],
  [-2, 0, 9, 5, 5],
  [1, 1, -6, -4, 3],
  [-1, 4, 3, -3, -2],
  [2, 3, -8, 2, -5],
];
/** Linear f = mx + b and g with the power 2 or 3, or f with the power 3 and a quadratic g. */
const mixes: [number, number, 2 | 3, number, number, number][] = [
  [2, -5, 2, 1, 0, 3],
  [-3, 4, 2, 1, 1, -2],
  [-1, 1, 3, 2, 0, 0],
  [3, 2, 2, -1, -2, 5],
  [-2, 7, 2, 2, 3, -1],
  [4, -1, 3, 1, 0, 6],
  [-1, 6, 2, -2, 1, 4],
  [5, 3, 2, 1, -4, -6],
  [2, 9, 3, -1, 0, -4],
  [-4, 2, 2, 3, 2, 1],
  [3, -8, 2, -1, 0, 7],
  [-2, 5, 3, 1, 0, -3],
  [1, 10, 2, 2, -1, -9],
  [-5, 1, 2, -3, 0, -2],
  [6, -7, 3, -2, 0, 5],
];
const REALS = "All real numbers";

const compositionDomain = rotate(
  (i) => chainQuestion("f", "g", at(chains, i), i),
  (i) => {
    const [a, h, k, m, n] = at(parabolas, i);
    const f = quadratic(a, h, k);
    const first = i % 2 === 0;
    const name = first ? "f∘g" : "g∘f";
    // The vertex of f(mx + n), or of m·f(x) + n.
    const [lead, x, y] = first ? [a * m * m, (h - n) / m, k] : [a * m, h, m * k + n];
    const ray = (up: boolean, edge: number) => `y ${up ? "≥" : "≤"} ${num(edge)}`;
    const wrong = [ray(lead < 0, y), ray(lead > 0, x === y ? y + 1 : x), REALS];
    return q(
      `f(x) = ${poly(f)} and g(x) = ${poly([m, n])}. Find (${name})(x) and simplify it. Then use the vertex of the new parabola to find the range of ${name}. ${FRACTION}`,
      [
        [`Coefficient of x² in (${name})(x)`, lead],
        ["x-coordinate of the vertex", x],
        ["y-coordinate of the vertex", y],
        sorted(`Range of ${name}`, ray(lead > 0, y), ...wrong),
      ],
      `Put the full ${first ? "rule of g" : "rule of f"} in place of x in the other function. Expand and combine like terms. Then find the vertex.`,
    );
  },
  (i) => {
    // The same type of data as in the first case, but f is the inner function here.
    const [xs, us, vs, ys] = at(chains, i + 7);
    const move = (list: number[], d: number) => list.map((v) => v + d);
    return chainQuestion("g", "f", [move(xs, 1), move(us, 2), move(vs, 2), move(ys, -1)], i + 1);
  },
  (i) => {
    const [m, b, power, a, h, k] = at(mixes, i);
    const g = power === 2 ? quadratic(a, h, k) : [a, 0, 0, k];
    const f: Poly = [m, b];
    const s = at([2, -1, 3, -2, 1], i);
    const ray = (up: boolean, edge: number) => `y ${up ? "≥" : "≤"} ${num(edge)}`;
    const range = (name: string, up: boolean, edge: number, other: number) => {
      const options = [ray(up, edge), ray(!up, edge), ray(up, other), REALS];
      const correct = power === 3 ? REALS : options[0];
      return sorted(`Range of ${name}`, correct, ...options.filter((o) => o !== correct));
    };
    const edge = m * k + b;
    return q(
      `f(x) = ${poly(f)} and g(x) = ${poly(g)}. Find (f∘g)(x) and (g∘f)(x). Use the type of each new function to find its range.`,
      [
        [`(f∘g)(${num(s)})`, value(f, value(g, s))],
        [`(g∘f)(${num(s)})`, value(g, value(f, s))],
        range("f∘g", a * m > 0, edge, edge === k ? k + 2 : k),
        range("g∘f", a > 0, k, edge === k ? k + 2 : edge),
      ],
      "Apply the inner function first. A linear or cubic result has other outputs than a quadratic result. For a quadratic result, find the vertex.",
    );
  },
);

const makers: [string, (seed: number) => Question][] = [
  ["interpret-the-intersection-points-of-two-graphs-in-context", intersectionMeaning],
  ["solve-a-quadratic-equation-by-graphing-both-sides", bothSides],
  ["solve-quadratic-equations-with-imaginary-solutions-by-squa", imaginaryRoots],
  ["interpret-the-vertex-of-a-quadratic-model", vertexModel],
  ["model-with-a-quadratic-equation-and-solve-it-by-factoring", factorModel],
  ["use-the-quadratic-formula-in-a-model-and-select-the-valid", formulaModel],
  ["classify-real-imaginary-and-complex-numbers", numberTypes],
  ["compare-two-polynomial-functions-in-different-forms", comparePolynomials],
  ["fit-a-polynomial-model-to-data-with-technology", polynomialFit],
  ["multiply-polynomials-with-trinomial-factors-and-model-a-vo", trinomialProducts],
  ["combine-two-functions-from-a-context-and-interpret-the-res", combineContexts],
  ["find-the-domain-and-range-of-a-composition-of-functions", compositionDomain],
];
export const b58: SkillQuestions[] = makers.map(([name, make]) => ({
  id: `math.us-hs.skill.${name}`,
  make,
}));
