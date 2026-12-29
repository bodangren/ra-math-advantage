import { graphInputs, q, round, samples, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
/** A list that is built at its first use. Only 240 rows stay in memory. */
const later = <T>(make: () => T[]) => {
  let rows: T[] | undefined;
  return (i: number) => at((rows ??= mixed(make()).slice(0, 240)), i);
};
/** Puts a list in a mixed order that is always the same. */
const mixed = <T>(list: T[]) => {
  const result = [...list];
  let state = 7;
  for (let i = result.length - 1; i > 0; i--) {
    state = (state * 48271) % 2147483647;
    const j = state % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};
/** Starts a list at another place, so that the correct option has no fixed position. */
const turn = <T>(list: T[], start: number) => list.map((_, i) => at(list, i + start));
/** Each combination of one value from each list. */
const combine = (...lists: (readonly number[])[]) =>
  lists.reduce<number[][]>(
    (rows, list) => rows.flatMap((row) => list.map((v) => [...row, v])),
    [[]],
  );
/** Removes the binary error of a short decimal, and negative zero. */
const tidy = (x: number) => round(x, 9) + 0;
const num = (x: number) => String(tidy(x)).replace("-", "−");
const pt = (x: number, y: number) => `(${num(x)}, ${num(y)})`;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
/** A sum such as 3x − 2y. A coefficient of 1 is not shown. Zero terms are left out. */
const sum = (...terms: [coefficient: number, name: string][]) =>
  terms
    .map(([c, name]): [number, string] => [tidy(c), name])
    .filter(([c]) => c !== 0)
    .map(([c, name], i) => {
      const size = Math.abs(c) === 1 && name ? name : `${Math.abs(c)}${name}`;
      return i === 0 ? (c < 0 ? "−" : "") + size : (c < 0 ? " − " : " + ") + size;
    })
    .join("") || "0";
const poly = (a: number, b: number, c: number, x = "x") => sum([a, `${x}²`], [b, x], [c, ""]);
/** The rule a(x − h)² + k in expanded form. */
const expanded = (a: number, h: number, k: number) => poly(a, -2 * a * h, a * h * h + k);
const vertexForm = (a: number, h: number, k: number) =>
  sum([a, h ? `(x ${h > 0 ? "−" : "+"} ${Math.abs(h)})²` : "x²"], [k, ""]);
/** The options stay in one order, so the position of the correct one gives no information. */
const pick = (label: string, options: string[], correct: string): Field => [
  label,
  correct,
  options,
];
/** Writes √n as k√r. The number r has no square factor. */
const radical = (n: number) => {
  let k = 1;
  for (let d = 2; d * d <= n; d++) while (n % (d * d) === 0) [k, n] = [k * d, n / (d * d)];
  return [k, n];
};
const isSquare = (n: number) => n >= 0 && Number.isInteger(Math.sqrt(n));
const FRACTION = "You can enter a fraction such as −3/4.";
const EXACT = `Do not round. ${FRACTION}`;
const ORDER = "Enter the smaller value first.";

/** A parabola that uses at most 10 grid units of height. Then the grid shows each whole number. */
const arc = (a: number, h: number, k: number, description: string): Chart => {
  const drop = a < 0 ? (k >= 1 ? 9 : 9 + k) : k <= 0 ? 9 : 10 - k;
  const w = Math.min(4, Math.sqrt(drop / Math.abs(a)));
  return {
    kind: "curve",
    points: samples(h - w, h + w, 60, (x) => k + a * (x - h) ** 2),
    description,
  };
};
const ARC_DOWN =
  "A parabola that opens down. The grid has one line for each whole number. Both arms continue beyond the window.";

// ---------- 744: compare maximum values ----------

const compare = (label: string, a: string, b: string, x: number, y: number) => {
  const equal = "The two maximum values are equal";
  return pick(label, [a, b, equal], x > y ? a : x < y ? b : equal);
};
const GAPS = [2, -3, 0, -5, 4, 0, -1, 3, 0, -2, 5, 0];
const WHICH = "Which function has the greater maximum?";

const compareMaximums = rotate(
  (i) => {
    const h = at([1, -2, 3, 0, -3, 2, -1], i);
    const k = at([6, 3, 8, 5, 7, 4, 9, 2], i);
    const a = at([-1, -2, -1], i);
    const h2 = at([2, -1, 3, -2, 1, 4, -3], i * 2);
    const k2 = k + at(GAPS, i);
    const c = k2 - at([1, 2], i) * h2 * h2;
    return q(
      `The graph shows the function r. The quadratic function s has vertex ${pt(h2, k2)} and y-intercept ${pt(0, c)}. Sketch s. Then compare the maximum values of r and s.`,
      [
        ["Maximum value of r", k],
        ["x-coordinate of the reflection of the y-intercept of s", 2 * h2],
        ["Maximum value of s", k2],
        compare(WHICH, "r", "s", k, k2),
      ],
      "Find the highest point of each graph. The maximum value is a height, so use the y-coordinate.",
      arc(a, h, k, ARC_DOWN),
    );
  },
  (i) => {
    const h = at([3, -2, 1, -4, 5, 2, -1, 4], i);
    const k = at([-6, 4, 9, -2, 12, 7, -8, 1, 15], i);
    const a = at([-1, -2, -1, -3], i);
    const h2 = at([3, 0, -1, 4, 2, -3], i);
    const k2 = k - at(GAPS, i + 1);
    const step = at([2, 1, 3], i);
    const a2 = at([-1, -2], i);
    const xs = [0, 1, 2, 3, 4].map((j) => h2 + (j - at([3, 1], i)) * step);
    return q(
      `Compare the functions r and g. The rule of r is r(x) = ${expanded(a, h, k)}. The table shows values of the quadratic function g: ${xs.map((x) => `g(${num(x)}) = ${num(a2 * (x - h2) ** 2 + k2)}`).join(", ")}. Find both maximum values.`,
      [["Maximum value of r", k], ["Maximum value of g", k2], compare(WHICH, "r", "g", k, k2)],
      "For the rule, find the axis of symmetry first. In the table, find two equal values. The axis is halfway between them.",
    );
  },
  (i) => {
    const h = at([2, -3, 5, -1, 4, -6, 1], i);
    const k = at([10, 3, -4, 8, 6, 14, -1, 5], i);
    const h2 = at([-2, 4, 1, 3, -5, 2, -4], i);
    const k2 = k + at(GAPS, i + 5);
    return q(
      `Compare the functions p(x) = ${vertexForm(at([-2, -1, -3, -0.5], i), h, k)} and s(x) = ${expanded(at([-1, -2, -1], i), h2, k2)}. Find both maximum values. Then subtract the smaller maximum from the greater maximum. If they are equal, enter 0 for the difference.`,
      [
        ["Maximum value of p", k],
        ["Maximum value of s", k2],
        compare(WHICH, "p", "s", k, k2),
        ["Difference of the two maximum values", Math.abs(k - k2)],
      ],
      "One rule shows its vertex. For the other rule, find the axis of symmetry and the height at the axis.",
    );
  },
  (i) => {
    const low = at([9, 12, 7, 10, 15], i);
    const d = at([1, -1, 2, -2, 3, -3], i);
    const [k, k2] = [low - at([2, 5, 1, 4], i), low - at([4, 3, 6, 2, 1], i)];
    const best = k === k2 ? k + 1 : k;
    const h = at([1, -2, 3, -1, 2], i);
    const h3 = at([4, 2, -3, 1], i);
    const texts = [
      (f: string) => `${f}(x) = ${expanded(-1, h, best)}`,
      (f: string) =>
        `${f} is quadratic with vertex ${pt(d, low)} and y-intercept ${pt(0, low + 2 * d * d)}`,
      (f: string) => `${f}(x) = ${vertexForm(-2, h3, k2)}`,
    ];
    const names = ["f", "g", "h"];
    // The function in place j has the description (j + i) mod 3.
    const name = (type: number) => names[(((type - i) % 3) + 3) % 3];
    return q(
      `Compare three functions. ${names.map((f, j) => texts[(j + i) % 3](f)).join(". ")}. One of them has no maximum value. Find it. Then compare the maximum values of the other two functions.`,
      [
        pick("Function without a maximum value", names, name(1)),
        ["Greatest maximum value", Math.max(best, k2)],
        pick("Function with the greatest maximum value", names, name(best > k2 ? 0 : 2)),
      ],
      "Decide first if each parabola opens up or down. A parabola that opens up has a minimum value.",
    );
  },
  (i) => {
    const h = at([2, 3, 4], i);
    const k = at([9, 7, 8, 6, 5], i);
    const start = at([1, 0, 2, 3], i);
    const a = (start - k) / (h * h);
    const h2 = at([4, 2, 3, 5], i);
    const k2 = Math.max(3, k + at(GAPS, i + 7));
    // The nozzle of stream B is not below the ground.
    const a2 = at(
      [-2, -1, -0.5, -0.2, -0.1].filter((v) => k2 + v * h2 * h2 >= 0),
      i,
    );
    const end = h + Math.sqrt(k / -a);
    return q(
      `A park has two fountains. The graph shows the height of stream A. The x-axis is the distance from the nozzle. For stream B, the height is B(x) = ${expanded(a2, h2, k2)}. All lengths are in meters. Compare the greatest heights.`,
      [
        ["Greatest height of stream A (m)", k],
        ["Greatest height of stream B (m)", k2],
        compare("Which stream has the greater maximum height?", "Stream A", "Stream B", k, k2),
        ["Difference of the greatest heights (m)", Math.abs(k - k2)],
      ],
      "Read the highest point of the graph. For the rule, find the axis of symmetry and the height at the axis.",
      {
        kind: "curve",
        points: samples(0, end, 60, (x) => k + a * (x - h) ** 2),
        description:
          "The path of the water. It goes up from the nozzle to its highest point. Then it goes down to the x-axis. The grid has one line for each whole number.",
      },
    );
  },
);

// ---------- 745: domain and range in context ----------

const GOODS: [seller: string, items: string][] = [
  ["A park", "permits"],
  ["A theater", "tickets"],
  ["A museum", "passes"],
  ["A shop", "lamps"],
  ["A club", "shirts"],
];
/** [price, step, sales, change of sales]. The best number of steps is positive and whole. */
const increases = later(() =>
  combine(
    [12, 18, 20, 24, 30, 40, 60, 80],
    [2, 3, 4, 5, 6],
    [120, 240, 300, 400, 480],
    [10, 12, 15, 16, 20],
  ).filter(
    ([p, s, n, d]) => p % s === 0 && n % d === 0 && n / d > p / s + 1 && (n / d - p / s) % 2 === 0,
  ),
);
const decreases = later(() =>
  combine(
    [24, 30, 36, 40, 48, 60, 80],
    [2, 3, 4, 5],
    [40, 60, 80, 90, 120],
    [10, 12, 15, 20],
  ).filter(
    ([p, s, n, d]) => p % s === 0 && n % d === 0 && p / s > n / d + 1 && (p / s - n / d) % 2 === 0,
  ),
);
const MODEL = "Use the continuous model. This means that x can also be a number that is not whole.";
const domainRangeFields = (last: number, best: number, name = "revenue ($)"): Field[] => [
  ["Domain: smallest x", 0],
  ["Domain: largest x", last],
  [`Range: smallest ${name}`, 0],
  [`Range: largest ${name}`, best],
];

const contextDomainRange = rotate(
  (i) => {
    const [p, s, n, d] = increases(i);
    const [who, items] = at(GOODS, i);
    const best = (n / d - p / s) / 2;
    return q(
      `${who} sells ${n} ${items} at $${p} each. For each $${s} increase in the price, it sells ${d} fewer ${items}. Let x be the number of $${s} increases. The revenue is the price times the number sold. The price does not go below $${p}, and the number sold cannot be negative. ${MODEL} Give the domain and the range of the revenue function in this context.`,
      domainRangeFields(n / d, (p + s * best) * (n - d * best)),
      "Write the number sold as an expression with x. It must be 0 or more. For the range, find the maximum revenue.",
    );
  },
  (i) => {
    const L = at([40, 60, 72, 100, 28, 84, 120, 52, 96, 36, 64, 88], i);
    const wall = i % 2 === 0;
    // Some gardens have a minimum length for the side x.
    const least = Math.floor(i / 2) % 2 ? at([3, 2, 4, 5], i) : 0;
    const last = L / 2;
    const rule = wall ? `A(x) = x(${L} − 2x)` : `A(x) = x(${last} − x)`;
    const place = wall
      ? `You use ${L} feet of fence for three sides of a rectangular garden. A wall is the fourth side. The two sides that touch the wall are x feet long.`
      : `You use ${L} feet of fence for all four sides of a rectangular garden. One side is x feet long.`;
    const domains = least
      ? [`${least} ≤ x < ${last}`, `0 < x < ${last}`, `${least} ≤ x < ${L}`, `x ≥ ${least}`]
      : [`0 < x < ${last}`, `0 < x < ${L}`, `0 ≤ x ≤ ${L / 4}`, "x > 0"];
    return q(
      `${place} The area in square feet is ${rule}. Each side must be longer than 0 feet.${least ? ` The side x must be at least ${least} feet long.` : ""} Find the domain of A in this context. Then find the upper end of the range.`,
      [
        pick("Domain", turn(domains, i * 3 + Math.floor(i / 4)), domains[0]),
        ["Value of x that gives the greatest area", L / 4],
        ["Range: largest area (ft²)", (L * L) / (wall ? 8 : 16)],
      ],
      "Write an inequality for each side length. Then find the highest point of the area function.",
    );
  },
  (i) => {
    const [p, s, n, d] = decreases(i);
    const [who, items] = at(GOODS, i + 2);
    const best = (p / s - n / d) / 2;
    return q(
      `${who} sells ${n} ${items} at $${p} each. For each $${s} decrease in the price, it sells ${d} more ${items}. Let x be the number of $${s} decreases. The revenue is the price times the number sold. The price does not go above $${p}, and the price cannot be negative. ${MODEL} Give the domain and the range of the revenue function in this context.`,
      domainRangeFields(p / s, (p - s * best) * (n + d * best)),
      "Write the price as an expression with x. It must be 0 or more. For the range, find the maximum revenue.",
    );
  },
  (i) => {
    const T = at([5, 4, 6, 7, 3, 8], i);
    const s = Math.min(at([1, 2, 1, 3, 1, 2, 1], i), T - 1);
    const a = at([16, 5, 16, 5, 4], i);
    const unit = a === 16 ? "feet" : "meters";
    const top = (T - s) / 2;
    return q(
      `You throw a ball from a platform. After t seconds, its height is h(t) = ${a}(t + ${s})(${T} − t) ${unit}. The function is in use from the throw at t = 0 until the ball is on the ground. Find the domain and the range of h in this context.`,
      [
        ["Domain: smallest t (seconds)", 0],
        ["Domain: largest t (seconds)", T],
        ["Time of the greatest height (seconds)", top],
        [`Range: smallest height (${unit})`, 0],
        [`Range: largest height (${unit})`, a * (top + s) * (T - top)],
      ],
      "Time and height cannot be negative. The axis of symmetry is halfway between the two zeros of the rule.",
    );
  },
  (i) => {
    const [p, s, n, d] = increases(i * 3 + 40);
    const [who, items] = at(GOODS, i + 3);
    const best = (n / d - p / s) / 2;
    // The limit is before or after the best number of increases.
    const m = i % 3 === 0 && best > 2 ? best - 1 : best + at([2, 1, 3], i);
    const limit = Math.min(m, n / d - 1);
    const R = (x: number) => (p + s * x) * (n - d * x);
    const top = Math.min(best, limit);
    return q(
      `${who} sells ${items}. After x price increases of $${s}, the revenue in dollars is R(x) = (${p} + ${s}x)(${n} − ${d}x). The owner permits from 0 to ${limit} price increases. ${MODEL} Find the range of R for this domain.`,
      [
        ["Value of x that gives the greatest revenue", top],
        ["Range: smallest revenue ($)", Math.min(R(0), R(limit))],
        ["Range: largest revenue ($)", R(top)],
      ],
      "Find the vertex. Check if it is in the domain. Then calculate the revenue at both ends of the domain.",
    );
  },
);

// ---------- 746: average rate from a graph ----------

const SMOOTH = "The grid has one line for each whole number.";
/** A quadratic curve through two points. The bend q gives its shape. */
const bend =
  ([a, ya]: number[], [b, yb]: number[], bendSize: number) =>
  (x: number) =>
    ya + ((yb - ya) * (x - a)) / (b - a) + bendSize * (x - a) * (x - b);
const READ =
  "Read each height on the graph to the nearest whole number. Use these heights for the estimate.";
const YEARLY: [text: string, unit: string][] = [
  ["the number of snack buyers in millions", "million buyers per year"],
  ["the annual water use of a city in million cubic meters", "million cubic meters per year"],
  ["the annual sales of a company in million dollars", "million dollars per year"],
  ["the number of park visitors in thousands", "thousand visitors per year"],
  ["the number of match viewers in millions", "million viewers per year"],
];
const OFFSETS = [0.1, -0.2, 0.2, -0.1, 0.15, -0.15];

const rateFromGraph = rotate(
  (i) => {
    const [text, unit] = at(YEARLY, i);
    const first = at([2005, 2010, 2012, 2008], i);
    const last = at([10, 8, 5, 4], i);
    const [u, v] = [at([2, 8, 3, 9, 1, 7, 4], i), at([9, 3, 8, 2, 6, 1], i)];
    const w = u === v ? v + 2 : v;
    const [ya, yb] = [u + at(OFFSETS, i), w + at(OFFSETS, i * 2 + 1)];
    const f = bend([0, ya], [last, yb], ((i % 2 ? 1 : -1) * 0.8) / (last * last));
    return q(
      `The graph shows ${text}. The x-axis shows the years since ${first}. Estimate the average rate of change from ${first} to ${first + last}. ${READ} Then use the exact values ${num(ya)} for ${first} and ${num(yb)} for ${first + last} to verify it. ${EXACT}`,
      [
        [`Estimated height at x = ${last}`, w],
        [`Estimated average rate (${unit})`, (w - u) / last],
        [`Average rate from the exact values (${unit})`, tidy((yb - ya) / last)],
      ],
      "Find the change in height. Divide it by the change in x. Keep the sign.",
      {
        kind: "curve",
        points: samples(0, last, 50, f),
        description: `A smooth curve from x = 0 to x = ${last}. ${SMOOTH}`,
      },
    );
  },
  (i) => {
    const [a, width] = [at([-3, 1, -2, -4, 2, -1, 0], i), at([4, 5, 2], i)];
    const b = a + width;
    const [u, v] = [at([3, -4, 2, -2, 4, -3], i), at([-3, 2, 4, -4, 1], i * 2)];
    const w = u === v ? v - 3 : v;
    const [ya, yb] = [u + at(OFFSETS, i + 2), w + at(OFFSETS, i * 5)];
    const f = bend([a, ya], [b, yb], (i % 2 ? 1 : -1) * (width === 2 ? 0.3 : 0.12));
    // The curve continues beyond the interval if it stays in 10 grid units of height.
    const ends = [ya, yb, f(a - 1), f(b + 1)];
    const margin = Math.ceil(Math.max(...ends)) - Math.floor(Math.min(...ends)) > 9 ? 0 : 1;
    return q(
      `The graph shows a function f. Estimate the average rate of change of f from x = ${num(a)} to x = ${num(b)}. ${READ} ${FRACTION}`,
      [
        [`Estimated value of f(${num(a)})`, u],
        [`Estimated value of f(${num(b)})`, w],
        ["Estimated average rate of change", (w - u) / width],
      ],
      "Go from the left x-value to the right x-value. Read both heights. Subtract the first height from the second height.",
      {
        kind: "curve",
        points: samples(a - margin, b + margin, 60, f),
        description: `A smooth curve from x = ${num(a - margin)} to x = ${num(b + margin)}. ${SMOOTH}`,
      },
    );
  },
  (i) => {
    const h = at([4, 5, 3], i);
    const k = at([9, 8, 7, 6], i);
    const a = at([-0.5, -0.25, -1], i);
    // The curve passes through grid points at these three inputs.
    const [p, r, s] = at(
      [
        [2, 4, 6],
        [1, 3, 7],
        [1, 2, 4],
        [0, 2, 4],
        [3, 5, 9],
        [2, 3, 5],
        [0, 4, 6],
        [1, 5, 7],
        [1, 3, 4],
      ],
      i,
    );
    const up = i % 2 === 1;
    const low = at([1, 0], Math.floor(i / 2));
    const f = (x: number) => (up ? low - a * (x - h) ** 2 : k + a * (x - h) ** 2);
    const [one, two] = [(f(r) - f(p)) / (r - p), (f(s) - f(r)) / (s - r)];
    const names = ["The first interval", "The second interval"];
    return q(
      `The graph shows a quadratic function g. It passes through grid points at x = ${p}, x = ${r} and x = ${s}. Read these heights. The first interval is from x = ${p} to x = ${r}. The second interval is from x = ${r} to x = ${s}. Find the average rate of change on each interval. ${FRACTION}`,
      [
        ["Average rate on the first interval", one],
        ["Average rate on the second interval", two],
        [
          "Average rate from the start of the first interval to the end of the second",
          (f(s) - f(p)) / (s - p),
        ],
        pick("Interval with the greater average rate", names, names[one > two ? 0 : 1]),
      ],
      "Use the slope between the two points at the ends of each interval. A positive number is greater than a negative number.",
      {
        kind: "curve",
        points: samples(Math.min(p, h - 3), Math.max(s, h + 3), 60, f),
        description: `A parabola that opens ${up ? "up" : "down"}. ${SMOOTH}`,
      },
    );
  },
  (i) => {
    const grow = i % 2 === 0;
    const width = at([4, 5, 8], i);
    const low = at([1, 2, 1, 3], i) + at([0.1, -0.1, 0.2], i);
    const high = at([9, 8, 7, 6, 9], i) + at([-0.2, 0.1, -0.1, 0.2], i);
    const [ya, yb] = grow ? [low, high] : [high, low];
    const change = Math.round(yb) - Math.round(ya);
    const things = grow
      ? "The graph shows the mass of a culture in grams after x hours."
      : "The graph shows the mass of a medicine in the body in milligrams after x hours.";
    const unit = grow ? "grams per hour" : "milligrams per hour";
    return q(
      `${things} Estimate the average rate of change from x = 0 to x = ${width}. ${READ} The exact values are ${num(ya)} at x = 0 and ${num(yb)} at x = ${width}. Use them to verify the estimate. ${EXACT}`,
      [
        [`Estimated change of the mass (${grow ? "grams" : "milligrams"})`, change],
        [`Estimated average rate (${unit})`, change / width],
        [`Average rate from the exact values (${unit})`, tidy((yb - ya) / width)],
      ],
      "Divide the change in mass by the number of hours. The rate is negative when the mass decreases.",
      {
        kind: "curve",
        points: samples(0, width, 50, (x) => ya * (yb / ya) ** (x / width)),
        description: `A curve that ${grow ? "rises" : "falls"} from x = 0 to x = ${width}. It is not a line. ${SMOOTH}`,
      },
    );
  },
);

// ---------- 749: vertex, y-intercept and symmetry ----------

const DIRECTION = ["Opens up", "Opens down"];
const crossings = (a: number, k: number) => (k === 0 ? 1 : a * k < 0 ? 2 : 0);
const AXES = [2, -1, 3, -4, 1.5, 5, -2.5, 4, -3, 1, -6, 3.5];
const TOPS = [1, -4, 0, 5, -2, 3, 0, -7, 6, -3, 8, 2, 0];
const SHAPES = [-1, 2, 1, -2, 4, -4, 2, -1];

const symmetryGraph = rotate(
  (i) => {
    const [h, k, a] = [at(AXES, i), at(TOPS, i), at(SHAPES, i)];
    const c = tidy(a * h * h + k);
    return q(
      `A quadratic function has vertex ${pt(h, k)} and y-intercept ${pt(0, c)}. Sketch its graph from these features. Use symmetry to plot one more point.`,
      [
        ["Axis of symmetry, x =", h],
        ["x-coordinate of the reflected point", 2 * h],
        ["y-coordinate of the reflected point", c],
        pick("Direction of the parabola", DIRECTION, DIRECTION[a > 0 ? 0 : 1]),
        ["Number of x-intercepts of the sketch", crossings(a, k)],
      ],
      "Draw a vertical line through the vertex. Reflect the y-intercept across this line. Then connect the three points.",
    );
  },
  (i) => {
    const [h, k, a] = [at(AXES, i + 5), at(TOPS, i * 2 + 1), at([1, -1, 2, -2], i)];
    const unit = Number.isInteger(h) ? 1 : 0.5;
    const d = at([2, -3, 4, -1], i) * unit;
    // The second point is not the y-intercept or its reflection.
    const x1 = h + (Math.abs(d) === Math.abs(h) ? d + Math.sign(d) * unit : d);
    const y = (x: number) => tidy(a * (x - h) ** 2 + k);
    return q(
      `The graph of a quadratic function has vertex ${pt(h, k)} and y-intercept ${pt(0, y(0))}. It also passes through ${pt(x1, y(x1))}. Use symmetry to find two more points for the sketch.`,
      [
        ["Reflection of the y-intercept: x-coordinate", 2 * h],
        ["Reflection of the y-intercept: y-coordinate", y(0)],
        [`Reflection of ${pt(x1, y(x1))}: x-coordinate`, 2 * h - x1],
        [`Reflection of ${pt(x1, y(x1))}: y-coordinate`, y(x1)],
      ],
      "Find the horizontal distance from the axis of symmetry to each point. Go the same distance to the other side.",
    );
  },
  (i) => {
    const [h, k, a] = [at(AXES, i + 3), at(TOPS, i * 5 + 2), at(SHAPES, i + 2)];
    const c = tidy(a * h * h + k);
    return q(
      `The graph of a quadratic function has y-intercept ${pt(0, c)}. It also passes through ${pt(2 * h, c)}. Its ${a > 0 ? "minimum" : "maximum"} value is ${num(k)}. Find the vertex and the direction. Then sketch the graph.`,
      [
        ["x-coordinate of the vertex", h],
        ["y-coordinate of the vertex", k],
        pick("Direction of the parabola", DIRECTION, DIRECTION[a > 0 ? 0 : 1]),
        ["Number of x-intercepts of the sketch", crossings(a, k)],
      ],
      "Two points with the same height have the same distance from the axis of symmetry.",
    );
  },
  (i) => {
    const h = at([3, -2, 4, -5, 2, -3, 6, -4], i);
    const [k, a] = [at([4, -3, 1, 6, -5, 2, -1], i), at([-1, 1, 2, -2], i)];
    const c = a * h * h + k;
    const good = pt(2 * h, c);
    const options = [good, pt(-2 * h, c), pt(0, 2 * k - c), pt(2 * h, -c), pt(h, c)];
    return q(
      `A quadratic function has vertex ${pt(h, k)}. Its graph crosses the y-axis at ${pt(0, c)}. You reflect this point across the axis of symmetry and sketch the graph. Which point do you plot? Then describe the graph from x = 0 to x = ${num(2 * h)}.`,
      [
        pick("Reflected point", turn([...new Set(options)], i * 2 + 1), good),
        ["Horizontal distance from the y-axis to the axis of symmetry", Math.abs(h)],
        pick(
          "Path of the sketch from the y-intercept to the reflected point",
          [
            "It goes up, then down",
            "It goes down, then up",
            "It only goes up",
            "It only goes down",
          ],
          a < 0 ? "It goes up, then down" : "It goes down, then up",
        ),
        ["Number of x-intercepts of the sketch", crossings(a, k)],
      ],
      "The axis of symmetry is the vertical line through the vertex. A reflection across it does not change the height.",
    );
  },
);

// ---------- 750: maximum from a graph ----------

const NO_MAXIMUM = "The function has no maximum value";
const maximumFromGraph = rotate(
  (i) => {
    const h = at([1, -2, 3, 0, -3, 4, 2, -1, -4], i);
    const k = at([6, 4, 8, -1, 3, 9, 5, 0, 7, 2, -3], i);
    return q(
      "The graph shows a quadratic function p. Find the maximum value of p. Then give the x-value where the maximum occurs.",
      [
        ["Maximum value of p", k],
        ["x-value where the maximum occurs", h],
      ],
      "Find the highest point of the graph. Decide which coordinate is the value of the function.",
      arc(at([-1, -2, -0.5, -1], i), h, k, ARC_DOWN),
    );
  },
  (i) => {
    const h = at([1, -2, 3, 5, -4, 0, 2, -1], i);
    const k = at([4, 9, -2, 6, 1, 12, -5, 8, 16, 3], i);
    const a = at([-1, -2, -3], i);
    const ds = at(
      [
        [-2, 0, 2],
        [-1, 3, 0, 1],
        [-3, -1, 1, 0],
      ],
      i,
    );
    return q(
      `The graph of a quadratic function is a parabola that opens down. You can read these points on the graph: ${ds.map((d) => pt(h + d, k + a * d * d)).join(", ")}. The highest point of the graph is one of these points. Find the axis of symmetry and the maximum value.`,
      [
        ["Axis of symmetry, x =", h],
        ["Maximum value", k],
      ],
      "Find two points with the same height. The axis of symmetry is halfway between them.",
    );
  },
  (i) => {
    const down = i % 2 === 0;
    const h = at([2, -3, 1, -1, 4, 3, -2], i);
    const k = at([5, 7, -4, -2, -6, 3, 8, -5, 1, -3], i);
    const a = down ? -1 : 1;
    const options = [...new Set([num(k), num(h), num(k + a), num(-k)])];
    return q(
      "The graph shows a quadratic function g. Find its turning point. Then decide if g has a maximum value.",
      [
        ["x-coordinate of the turning point", h],
        ["y-coordinate of the turning point", k],
        pick("Maximum value of g", [...options, NO_MAXIMUM], down ? num(k) : NO_MAXIMUM),
      ],
      "Follow both arms of the graph. If the arms go up without end, no height is the greatest.",
      arc(a, h, k, `A parabola. ${SMOOTH} Both arms continue beyond the window.`),
    );
  },
  (i) => {
    const h = at([2, 3, 4], i);
    const k = at([9, 8, 7, 10, 6], i);
    const c = at([1, 0, 4, 3, 2], i * 2 + Math.floor(i / 5));
    const a = (c - k) / (h * h);
    const [what, x, unit] = at(
      [
        ["a ball", "time in seconds", "meters"],
        ["a jet of water", "distance from the nozzle in meters", "meters"],
        ["a toy rocket", "time in seconds", "feet"],
        ["a jumping fish", "time in tenths of a second", "feet"],
      ],
      i,
    );
    return q(
      `The graph shows the height of ${what} in ${unit}. The x-axis shows the ${x}. Find the maximum height. Then compare it with the height at x = 0.`,
      [
        [`Maximum height (${unit})`, k],
        ["x-value at the maximum height", h],
        [`Difference between the maximum height and the height at x = 0 (${unit})`, k - c],
      ],
      "The maximum height is the y-coordinate of the highest point. The height at the start is on the y-axis.",
      {
        kind: "curve",
        points: samples(0, h + Math.sqrt(k / -a), 60, (t) => k + a * (t - h) ** 2),
        description: `A path that goes up from the y-axis to its highest point and then down to the x-axis. ${SMOOTH}`,
      },
    );
  },
);

// ---------- 753: estimate roots ----------

const rootsOf = (a: number, b: number, c: number) => {
  const w = Math.sqrt(b * b - 4 * a * c);
  return [(-b - w) / (2 * a), (-b + w) / (2 * a)].sort((x, y) => x - y);
};
/** Quadratics with two irrational roots that lie between different pairs of integers. */
const irrational = later(() =>
  combine(
    [1, -1, 2],
    [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6],
    [-7, -5, -4, -3, -2, -1, 1, 2, 3, 5, 7],
  ).filter(([a, b, c]) => {
    const D = b * b - 4 * a * c;
    if (D <= 0 || isSquare(D)) return false;
    const [p, r] = rootsOf(a, b, c);
    return Math.floor(p) !== Math.floor(r) && r - p < 9;
  }),
);
const between = ([p, r]: number[]): Field[] => [
  ["Smaller root: the integer below it", Math.floor(p)],
  ["Smaller root: the integer above it", Math.ceil(p) + 0],
  ["Greater root: the integer below it", Math.floor(r)],
  ["Greater root: the integer above it", Math.ceil(r) + 0],
];
const notNearTie = (x: number, places: number) => {
  const part = Math.abs(x * 10 ** places) % 1;
  return Math.abs(part - 0.5) > 0.06;
};
const roundable = later(() =>
  combine(
    [1, -1, 2],
    [-6, -5, -4, -3, -2, 1, 2, 3, 4, 5],
    [-6, -5, -4, -3, -2, -1, 1, 2, 3],
  ).filter(([a, b, c]) => {
    const D = b * b - 4 * a * c;
    return D > 0 && !isSquare(D) && rootsOf(a, b, c).every((x) => notNearTie(x, 2));
  }),
);
const throws = later(() =>
  combine([24, 32, 35, 40, 50, 60, 64, 70], [1, 1.5, 2, 3, 4, 5, 6]).filter(([v, h]) => {
    const root = rootsOf(-16, v, h)[1];
    // A root very near an integer cannot be located on a graph.
    return notNearTie(root, 1) && Math.abs(root - Math.round(root)) > 0.1;
  }),
);

const estimateRoots = rotate(
  (i) => {
    const [a, b, c] = irrational(i);
    return q(
      `Solve ${poly(a, b, c)} = 0 by graphing. Make a table for the related function and draw the graph. The roots are not integers. For each root, give the two consecutive integers on its two sides.`,
      between(rootsOf(a, b, c)),
      "Find the axis of symmetry. Calculate values at integers on both sides. Look for a change of sign.",
    );
  },
  (i) => {
    const step = at([1, 1, 2, 1, 3], i);
    const [a, b, c] = irrational(i + 60);
    const [p, r] = rootsOf(a, b, c);
    const f = (x: number) => {
      const t = x / step;
      return a * t * t + b * t + c;
    };
    const from = Math.floor(p) - 1;
    const xs = Array.from({ length: Math.ceil(r) + 2 - from }, (_, j) => (from + j) * step);
    return q(
      `The table shows values of a quadratic function f: ${xs.map((x) => `f(${num(x)}) = ${num(f(x))}`).join(", ")}. Between which two consecutive x-values of the table is each zero of f?`,
      [
        ["Smaller zero: the x-value before it", Math.floor(p) * step],
        ["Smaller zero: the x-value after it", Math.ceil(p) * step + 0],
        ["Greater zero: the x-value before it", Math.floor(r) * step],
        ["Greater zero: the x-value after it", Math.ceil(r) * step + 0],
      ],
      "The graph crosses the x-axis where the value changes from positive to negative, or from negative to positive.",
    );
  },
  (i) => {
    const [a, b, c] = roundable(i);
    const roots = rootsOf(a, b, c);
    return q(
      `Use a graph or a table on a calculator to solve ${poly(a, b, c)} = 0. Find where the sign changes. Then use steps of 0.1 and 0.01 to get a more accurate location. ${ORDER}`,
      [
        ["Smaller root, to the nearest hundredth", round(roots[0])],
        ["Greater root, to the nearest hundredth", round(roots[1])],
      ],
      "Find two consecutive integers with values of different signs. Then make the table step smaller in this interval.",
    );
  },
  (i) => {
    const [a, b, c] = irrational(i + 120);
    const [m, n] = [at([2, -1, 3, 1, -2], i), at([1, -3, 2, -5, 4], i)];
    return q(
      `Solve ${sum([a, "x²"], [b + m, "x"], [n, ""])} = ${sum([m, "x"], [n - c, ""])} by graphing. First write the equation with zero on one side. The roots are not integers. For each root, give the two consecutive integers on its two sides.`,
      between(rootsOf(a, b, c)),
      "Subtract the right side from both sides. Then make a table for the related function.",
    );
  },
  (i) => {
    const [v, h] = throws(i);
    const root = rootsOf(-16, v, h)[1];
    return q(
      `You kick a ball. After t seconds, its height is h(t) = ${poly(-16, v, h, "t")} feet. Graph the function. Estimate the time when the ball hits the ground.`,
      [
        ["Integer below the positive root", Math.floor(root)],
        ["Integer above the positive root", Math.ceil(root)],
        ["Time, to the nearest tenth of a second", round(root, 1)],
      ],
      "The ball is on the ground when the height is 0. Use the zero of the graph that fits the situation.",
    );
  },
  (i) => {
    const h = at([1, -2, 0.5, 2, -1, 3, -0.5, 1.5, 0, 2.5], i);
    const k = at([-5, 3, -8, 6, -3, 7, 5, -4.5, 7.5, -3.5], i);
    const a = k < 0 ? 1 : -1;
    const w = Math.sqrt(Math.abs(k));
    return q(
      "The graph shows a quadratic function f. Estimate the solutions of f(x) = 0. The solutions are not integers. For each solution, give the two consecutive integers on its two sides.",
      between([h - w, h + w]),
      "A solution is the x-value where the graph crosses the x-axis. Read the grid lines on its left and right.",
      arc(
        a,
        h,
        k,
        `A parabola that opens ${a > 0 ? "up" : "down"}. It crosses the x-axis at two points between grid lines. ${SMOOTH}`,
      ),
    );
  },
);

// ---------- 754: sum and product ----------

const HOW_MANY = ["Two different numbers", "Two equal numbers", "No real numbers"];
const zeroForm = (S: number, P: number): Field[] => [
  ["b in x² + bx + c = 0", -S + 0],
  ["c in x² + bx + c = 0", P],
];

const sumProduct = rotate(
  (i) => {
    const p = at([8, -3, -9, 11, -14, 4, -12, 7], i);
    const r0 = at([12, 8, -6, 13, 3, 15, -5], i);
    const r = r0 === p ? r0 + 3 : r0;
    return q(
      `Two real numbers have a sum of ${num(p + r)} and a product of ${num(p * r)}. Let x be one of the numbers. Write a product equation. Change it to x² + bx + c = 0. Then graph the related function to find both numbers. ${ORDER}`,
      [
        ...zeroForm(p + r, p * r),
        ["Smaller number", Math.min(p, r)],
        ["Greater number", Math.max(p, r)],
      ],
      "The other number is the sum minus x. Multiply x by this expression.",
    );
  },
  (i) => {
    const kind = (i + Math.floor(i / 3)) % 3;
    const h = at([3, -4, 5, 2, -6, 7, -1, 8, -3, 6, 4, -7, 9, -2, -5], i);
    const k = kind === 0 ? -(at([1, 3, 2, 5, 4], i) ** 2) : kind === 1 ? 0 : at([2, 5, 1, 7, 3], i);
    const [S, P] = [2 * h, h * h + k];
    return q(
      `Do two real numbers with a sum of ${num(S)} and a product of ${num(P)} exist? Let x be one of the numbers. Write the equation as x² + bx + c = 0. Graph the related function y = x² + bx + c. Use its vertex and its x-intercepts to decide.`,
      [
        ...zeroForm(S, P),
        ["x-coordinate of the vertex", h],
        ["y-coordinate of the vertex", k],
        pick("Result", HOW_MANY, HOW_MANY[kind]),
      ],
      "The parabola opens up. Compare the height of its vertex with the x-axis.",
    );
  },
  (i) => {
    const p = at([2.5, -1.5, 0.5, 3.5, -4.5, 1.5, -2.5], i);
    const r = at([4, 6, -8, 10, 2, -6], i);
    return q(
      `Two numbers have a sum of ${num(p + r)} and a product of ${num(p * r)}. Write an equation in the form x² + bx + c = 0. Graph the related polynomial to find both numbers. One number is not an integer. Check the pair. ${ORDER}`,
      [
        ...zeroForm(p + r, p * r),
        ["Smaller number", Math.min(p, r)],
        ["Greater number", Math.max(p, r)],
      ],
      "Write the second number with x and the sum. Find one zero in the table. Use the axis of symmetry to find the other zero.",
    );
  },
  (i) => {
    const p = at([5, 6, 4, 9, 7, 3, 8], i);
    const r = p + at([7, 2, 10, 3, 5, 12], i);
    const [what, unit] = at(
      [
        ["The two dimensions of a rectangular garden", "ft"],
        ["The two shorter sides of a right triangle", "in"],
        ["The two dimensions of a rectangular photo", "cm"],
      ],
      i,
    );
    const S = p + r;
    const product = i % 3 === 1 ? "The product of the two lengths is" : "The area is";
    return q(
      `${what} have a sum of ${S} ${unit}. ${product} ${p * r} ${unit}². Let x be the shorter length. Write the equation x² + bx + c = 0 and graph the related function. Find the axis of symmetry and both lengths.`,
      [
        ["b in x² + bx + c = 0", -S],
        ["Axis of symmetry, x =", S / 2],
        [`Shorter length (${unit})`, p],
        [`Longer length (${unit})`, r],
      ],
      "One length is x. The other length is the sum minus x. The product of the two lengths is given.",
    );
  },
);

// ---------- 755: one real solution ----------

/** Writes ax² + bx + c = 0 with terms on both sides. */
const spread = (a: number, b: number, c: number, m: number) =>
  `${sum([m, ""], [a, "x²"])} = ${sum([-b, "x"], [m - c, ""])}`;
const HS = [-2, 3, -4, 1, 5, -1, 6, -3, 2, 4, -5];

const oneSolution = rotate(
  (i) => {
    const [a, h] = [at([-2, 1, 3, -1, 2, -3], i), at(HS, i)];
    const [b, c] = [-2 * a * h, a * h * h];
    return q(
      `Solve ${spread(a, b, c, at([10, 7, -3, 1, 12, 5], i * 5 + 1))} by graphing. Put zero on one side. Write the related function as f(x) = ax² + bx + c with a = ${num(a)}. Then draw the graph and find the root.`,
      [
        ["b", b],
        ["c", c],
        ["Root of the equation", h],
      ],
      "Move all the terms to one side. Find the axis of symmetry. Then plot points on both sides of the vertex.",
    );
  },
  (i) => {
    const [a, h] = [at([2, -1, 1, -2, 0.5], i), at(HS, i + 4)];
    const xs = at(
      [
        [-2, -1, 1, 2],
        [-4, -2, 1, 2],
        [-1, 1, 2, 3],
        [-3, -1, 2, 4],
      ],
      i,
    ).map((d) => h + d);
    const f = (x: number) => a * (x - h) ** 2;
    return q(
      `Solve ${expanded(a, h, 0)} = 0 by graphing. Let f(x) be the left side. Complete the table. The grid shows each point that you enter. Then find the root.`,
      [...xs.map((x): Field => [`f(${num(x)})`, f(x)]), ["Root of the equation", h]],
      "Calculate each value. Then use the axis of symmetry to find the vertex of the graph.",
      graphInputs(xs, xs.map(f), "The points of the table that you enter."),
    );
  },
  (i) => {
    // The function is a(mx − n)² with a root n/m.
    const m = at([2, 3, 4, 2, 5], i);
    const n = at([1, -5, 7, 3, -1, -7, 9, 11, -3], i);
    const g = gcd(m, n);
    const [u, v] = [m / g, n / g];
    const a = u > 3 ? 1 : at([1, -1, 2], i);
    const [A, B, C] = [a * u * u, -2 * a * u * v, a * v * v];
    return q(
      `Solve ${sum([A, "x²"], [C + at([3, -4, 6, 2], i), ""])} = ${sum([-B, "x"], [at([3, -4, 6, 2], i), ""])} by graphing. Write the related function as f(x) = ax² + bx + c with a = ${num(A)}. The root is not an integer. ${EXACT}`,
      [
        ["b", B],
        ["c", C],
        ["Root of the equation", n / m],
      ],
      "Put zero on one side. The graph touches the x-axis at its vertex. Use the axis of symmetry.",
    );
  },
  (i) => {
    const h = at(HS, i + 2);
    const place = (i + Math.floor(i / 3)) % 3;
    const up = i % 2 ? -1 : 1;
    const others = [
      [at([2, -1, 1], i), at(HS, i + 5), at([3, -4, 2, 5, -1], i)],
      [at([1, -2, -1], i), at(HS, i + 8), at([-2, 1, 4, -3], i)],
    ];
    const rules = [...others];
    rules.splice(place, 0, [up, h, 0]);
    const names = ["Equation I", "Equation II", "Equation III"];
    const other = place === 0 ? 1 : 0;
    const [a2, , k2] = rules[other];
    return q(
      `Three quadratic equations are given. I: ${expanded(rules[0][0], rules[0][1], rules[0][2])} = 0. II: ${expanded(rules[1][0], rules[1][1], rules[1][2])} = 0. III: ${expanded(rules[2][0], rules[2][1], rules[2][2])} = 0. Graph the related functions. Only one equation has exactly one real solution. Find it.`,
      [
        pick("Equation with exactly one real solution", names, names[place]),
        ["The solution of this equation", h],
        [`Number of real solutions of ${names[other]}`, crossings(a2, k2)],
      ],
      "Find the vertex of each parabola. Its height and the direction of the parabola show the number of x-intercepts.",
    );
  },
);

// ---------- 756: complex numbers ----------

/** A complex number such as 4 − 3i. */
const cx = (a: number, b: number) => sum([a, ""], [b, "i"]);
const REALS = [4, -5, 2, 7, -3, 6, 1, -8, 5, 3, -2];
const IMAGS = [-3, 5, 1, -4, 2, 7, -6, 3, -1];
const PARTS = "Write the result as a + bi.";
const result = (a: number, b: number): Field[] => [
  ["a (real part)", tidy(a)],
  ["b (coefficient of i)", tidy(b)],
];

const complexOperations = rotate(
  (i) => {
    const [a, b, c, d] = [at(REALS, i), at(IMAGS, i), at(REALS, i * 2 + 3), at(IMAGS, i * 4 + 2)];
    return q(
      `Multiply (${cx(a, b)})(${cx(c, d)}). ${PARTS}`,
      [
        ["Real number from the product of the two i-terms", -b * d],
        ...result(a * c - b * d, a * d + b * c),
      ],
      "Multiply each term of the first number by each term of the second number. Then replace i² with its value.",
    );
  },
  (i) => {
    const [a, b, c, d] = [at(REALS, i * 3), at(IMAGS, i * 2), at(REALS, i + 5), at(IMAGS, i + 4)];
    const s = i % 3 === 0 ? 1 : -1;
    const [e, f] = i % 3 === 2 ? [at(REALS, i + 1), at(IMAGS, i + 6)] : [0, 0];
    return q(
      `Simplify (${cx(a, b)}) ${s > 0 ? "+" : "−"} (${cx(c, d)})${e ? ` + (${cx(e, f)})` : ""}. ${PARTS}`,
      result(a + s * c + e, b + s * d + f),
      "Combine the real parts. Combine the imaginary parts. A minus sign before parentheses changes both signs.",
    );
  },
  (i) => {
    const [c, d] = at(
      [
        [3, 2],
        [1, -1],
        [2, 1],
        [4, -3],
        [1, 3],
        [5, 2],
        [2, -3],
        [-4, 3],
        [3, -1],
        [0, 2],
        [1, 2],
      ],
      i,
    );
    const [a, b0] =
      i % 3 === 0
        ? [0, at([5, 2, 4], i / 3)]
        : i % 3 === 1
          ? [at([7, 4, 5, 10], Math.floor(i / 3)), 0]
          : [at(REALS, i + 1), at(IMAGS, i)];
    const b = a === c && b0 === d ? b0 + 1 : b0;
    const n = c * c + d * d;
    const top = a && b ? `(${cx(a, b)})` : cx(a, b);
    const bottom = c ? `(${cx(c, d)})` : cx(c, d);
    return q(
      `Simplify the quotient ${top} ÷ ${bottom}. Use the complex conjugate of the divisor. ${PARTS} ${EXACT}`,
      [
        ["Product of the divisor and its conjugate", n],
        ["a (real part)", (a * c + b * d) / n],
        ["b (coefficient of i)", (b * c - a * d) / n],
      ],
      "Write the quotient as a fraction. Multiply the numerator and the denominator by the conjugate of the denominator.",
    );
  },
  (i) => {
    const [m, n] = [at([5, 3, -2, 4, 2], i), at([2, 1, 3, -4, 5, -1], i)];
    const [x, y] = [at([4, -3, 2, 6, -5, 1, 7], i), at([7, 4, -2, 3, -6], i * 2)];
    const [p, r] = [at([-7, 13, 4, -9, 6], i), at([4, -7, 5, -3], i)];
    return q(
      `Find the real numbers x and y that make this equation true: ${sum([m, "x"], [p, ""])} + (${sum([n, "y"], [r, ""])})i = ${cx(m * x + p, n * y + r)}.`,
      [
        ["x", x],
        ["y", y],
      ],
      "Two complex numbers are equal when their real parts are equal and their imaginary parts are equal. Write two equations.",
    );
  },
  (i) => {
    const [a, b] = [at([2, -3, 4, 1, 5, -6], i), at([3, 1, -5, 2, -4, 7, -1], i)];
    if (i % 2)
      return q(
        `Find the product of ${cx(a, b)} and its complex conjugate. Also simplify (${cx(a, b)})². Write the square as a + bi.`,
        [
          ["Product of the number and its conjugate", a * a + b * b],
          ...result(a * a - b * b, 2 * a * b),
        ],
        "The conjugate has the opposite sign before the imaginary part. A square is the product of two equal factors.",
      );
    const [c, d] = [at([7, 3, -1, 4, 2], i), at([-5, 2, -1, 3], i / 2)];
    return q(
      `The voltage in one part of a circuit is the product of the current and the impedance. The current is ${cx(a, b)} amperes. The impedance is ${cx(c, d)} ohms. A second part of the circuit has a voltage of ${cx(3, -d)} volts. Find the sum of the two voltages. ${PARTS}`,
      result(a * c - b * d + 3, a * d + b * c - d),
      "Multiply first. Replace i² with its value. Then add the second voltage.",
    );
  },
);

// ---------- 757: the imaginary unit ----------

const FREE = [2, 3, 5, 6, 7, 10, 11, 13];
const POWERS = ["1", "i", "−1", "−i"];
const SIMPLE = "The number under the radical sign must have no square factor except 1.";

const imaginaryUnit = rotate(
  (i) => {
    const [k, r, j, s] = [at([2, 4, 3, 5, 6], i), at(FREE, i), at([3, 5, 2], i), at(FREE, i + 3)];
    return q(
      `Write each number with i. √(−${k * k * r}) = ki√r and √(−${j * j * s}) = mi√n. The numbers k, r, m and n are positive integers. ${SIMPLE}`,
      [
        ["k", k],
        ["r", r],
        ["m", j],
        ["n", s],
      ],
      "Take −1 out of the radical as i. Then find the greatest square factor of the positive number.",
    );
  },
  (i) => {
    const [k, r, j, s] = [
      at([2, 1, 3, 2, 1, 4], i),
      at([3, 5, 2, 6, 7], i),
      at([1, 3, 2, 1], i),
      at([10, 2, 6, 3, 5, 15, 14], i),
    ];
    const [A, B] = [k * k * r, j * j * s];
    const [c, t] = radical(A * B);
    return q(
      `Simplify √(−${A}) · √(−${B}). First write each factor with i. ${t === 1 ? "The product is an integer c." : `Write the product as c√s. ${SIMPLE}`}`,
      [
        ...(k * j > 1
          ? ([
              [
                "Product of the integers before the radicals, when each factor has the form ki√r",
                k * j,
              ],
            ] as Field[])
          : []),
        ["c", -c],
        ...(t === 1 ? [] : ([["s", t]] as Field[])),
      ],
      "Do not multiply the two negative numbers under one radical. Use i for each factor first. Then use the value of i².",
    );
  },
  (i) => {
    const ns = [i * 4 + 5 + (i % 4), i * 3 + 10, i * 5 + 11];
    const m = at([3, 5, -2, 4, -7], i);
    const e = at([7, 6, 9, 11, 13, 10], i);
    const [real, imag] = [[1, 0, -1, 0][e % 4], [0, 1, 0, -1][e % 4]];
    return q(
      `Use the pattern of the powers of i. Simplify i${sup(ns[0])}, i${sup(ns[1])} and i${sup(ns[2])}. Then write ${num(m)}i${sup(e)} as a + bi.`,
      [
        ...ns.map((n) => pick(`i${sup(n)}`, POWERS, POWERS[n % 4])),
        ["a (real part)", tidy(m * real)],
        ["b (coefficient of i)", tidy(m * imag)],
      ],
      "The powers of i repeat after 4 steps. Divide the exponent by 4 and use the remainder.",
    );
  },
  (i) => {
    const [a, b, c] = [at([3, -4, 2, 5, -6], i), at([-2, 6, 7, -3], i), at([5, 1, -3, 2], i)];
    const first = `(${num(a)}i)(${num(b)}i)`;
    if (i % 3 === 0)
      return q(
        `Simplify ${first}. Then simplify ${first}(${sum([c, "i"])}).`,
        [
          [`Value of ${first}`, -a * b],
          ["Coefficient of i in the second product", -a * b * c],
        ],
        "Multiply the numbers. Then multiply the factors i. Use the value of i².",
      );
    if (i % 3 === 1)
      return q(
        `Simplify ${sum([c, "i"])}(${num(b)}i)². First simplify the square.`,
        [
          [`Value of (${num(b)}i)²`, -b * b],
          ["Coefficient of i in the result", -b * b * c],
        ],
        "The exponent 2 applies to the number and to i.",
      );
    const [m, n] = [at([6, 10, 14, 7, 18], i), at([9, 5, 11, 13], i)];
    const sign = (e: number) => (e % 4 < 2 ? 1 : -1);
    return q(
      `Simplify ${sum([a, `i${sup(m)}`], [b, `i${sup(n)}`])}. Write the result as a + bi.`,
      [
        ["a (real part)", (m % 2 ? 0 : a * sign(m)) + (n % 2 ? 0 : b * sign(n)) + 0],
        ["b (coefficient of i)", (m % 2 ? a * sign(m) : 0) + (n % 2 ? b * sign(n) : 0) + 0],
      ],
      "Simplify each power of i first. Then combine the real terms and the terms with i.",
    );
  },
  (i) => {
    const [r, k, s] = [at([3, 2, 5, 7], i), at([2, 3, 1, 4], i), at([6, 15, 10, 2, 21], i)];
    const [A, B] = [k * k * r, s];
    const [c, t] = radical(A * B);
    return q(
      `Compare two products. P = √(−${A}) · √${B} and Q = √(−${A}) · √(−${B}). ${t === 1 ? "Write P = ci and Q = d." : `Write P = ci√${t} and Q = d√${t}.`} The numbers c and d are integers. They can be negative.`,
      [
        ["c", c],
        ["d", -c],
      ],
      "Write each square root of a negative number with i. Count the factors i in each product.",
    );
  },
);
/** An exponent in small raised digits. */
function sup(n: number) {
  return [...String(n)].map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]).join("");
}

// ---------- 759: factor patterns ----------

const PATTERNS = [
  "Common factor only",
  "Difference of squares",
  "Perfect square trinomial",
  "Other trinomial",
];
/** Two factors (ax + b)(cx + d) for one pattern. */
const factors = (type: number, i: number): number[] => {
  const m = at([1, 3, 2, 1, 5, 4], i);
  const n = at([5, 2, 7, 4, 3, 9, 1, 8], i);
  const g = gcd(m, n);
  const s = i % 2 ? -1 : 1;
  if (type === 0) {
    const [c, d] = [at([4, 1, 3, 5, 2], i), at([1, 3, 2, 7], i)];
    return [at([3, 4, 5, 2, 7, 6], i), 0, c / gcd(c, d), (s * d) / gcd(c, d)];
  }
  if (type === 1) return [m / g, n / g, m / g, -n / g];
  if (type === 2) return [m / g, (s * n) / g, m / g, (s * n) / g];
  return [at([1, 1, 2, 1, 3], i), at([3, -4, 1, -2, 2], i), 1, at([-9, 7, -5, 6, -8, 11], i)];
};
const product = ([a, b, c, d]: number[]) => [a * c, a * d + b * c, b * d];
const PATTERN_NOTE = "“Other trinomial” means a trinomial that is not a perfect square.";
const LETTERS = ["x", "y", "n"];
const binomial = (a: number, b: number, x: string) => sum([a, x], [b, ""]);
/** One correct linear factor and three wrong ones. */
const factorField = (label: string, f: number[], x: string): Field => {
  const [a, b, c, d] = f;
  const good = binomial(c, d, x);
  const roots = [-b / a, -d / c];
  const wrong = [
    [c, -d],
    [c, d + 1],
    [c, d * 2],
    [c + 1, d],
    [c, -d - 2],
    [c + 2, -d],
    [c + 3, d],
  ]
    .filter(([m, n]) => n !== 0 && roots.every((r) => Math.abs(m * r + n) > 1e-9))
    .map(([m, n]) => binomial(m, n, x));
  return [label, good, [good, ...[...new Set(wrong)].slice(0, 3)].sort()];
};

const factorPatterns = rotate(
  (i) => {
    // Three expressions with three different patterns.
    const types = turn(
      [0, 1, 2, 3].filter((t) => t !== i % 4),
      i + Math.floor(i / 4),
    );
    const x = at(LETTERS, i);
    const fs = types.map((t, j) => factors(t, i * 2 + j * 3));
    const [e1, e2, e3] = fs.map((f) => {
      const [a, b, c] = product(f);
      return poly(a, b, c, x);
    });
    return q(
      `Factor each expression completely and name its pattern. I: ${e1}. II: ${e2}. III: ${e3}. ${PATTERN_NOTE}`,
      [
        ...[e1, e2, e3].map((_, j) =>
          pick(`Pattern of ${["I", "II", "III"][j]}`, PATTERNS, PATTERNS[types[j]]),
        ),
        factorField(`One factor of ${["I", "II", "III"][i % 3]}`, fs[i % 3], x),
      ],
      "Look for a common factor first. Count the terms. Then check if the first and last terms are squares.",
    );
  },
  (i) => {
    const type = (i + 2) % 4;
    const x = at(LETTERS, i + 1);
    const f = factors(type, i * 3 + 1 + Math.floor(i / 4));
    const [a, b, c] = product(f);
    const move = at([6, -13, 5, 18, -7], i);
    const m = type === 1 || type === 0 ? 0 : at([2, -3, 0, 5], i);
    return q(
      `Write ${poly(a, b + m, c + move, x)} = ${sum([m, x], [move, ""])} with zero on the right side. Do not solve the equation. Name the pattern of the left side. Then factor the left side completely. ${PATTERN_NOTE}`,
      [
        pick("Pattern", PATTERNS, PATTERNS[type]),
        factorField("One factor of the left side", f, x),
        [`Coefficient of ${x}² on the left side`, a],
        ["Constant term on the left side", c + 0],
      ],
      "Move all the terms to the left side. Count the terms. Then check for a common factor and for squares.",
    );
  },
  (i) => {
    const m = at([1, 2, 3, 1, 5, 4], i);
    const n0 = at([5, 3, 4, 7, 2, 9, 7, 8, 1, 11, 4, 5, 10, 9, 8], i);
    // Without a common factor, the trinomial is factored completely.
    const n = gcd(m, n0) > 1 ? n0 + 1 : n0;
    const [u, v] = [m * m, n * n];
    if (i % 2) {
      const s = i % 4 === 1 ? 1 : -1;
      const good = poly(u, 2 * s * m * n, v);
      const options = [
        good,
        poly(u, 2 * s * m * n, -v),
        poly(u, s * m * n, v),
        poly(u, s * (u + v + 1), v),
      ];
      return q(
        `Look at these expressions: ${turn([...new Set(options)], i).join("; ")}. Which one is a perfect square trinomial? Write it as (ax + b)² with a > 0. Give b with its sign.`,
        [
          ["Perfect square trinomial", good, [...new Set(options)].sort()],
          ["a", m],
          ["b", s * n],
        ],
        "The first and last terms must be positive squares. Then check the middle term.",
      );
    }
    const good = poly(u, 0, -v);
    const options = [good, poly(u, 0, v), poly(u, -n, 0), poly(u, -2 * m * n, v)];
    return q(
      `Look at these expressions: ${turn(options, i / 2).join("; ")}. Which one is a difference of squares? Write it as (ax + b)(ax − b) with a > 0 and b > 0.`,
      [
        ["Difference of squares", good, [...options].sort()],
        ["a", m],
        ["b", n],
      ],
      "This pattern has two terms with a minus sign between them. Each term is a square.",
    );
  },
  (i) => {
    const type = 1 + (i % 3);
    const f = factors(type, i * 7 + 2);
    const k = at([2, 3, 5, 4, 6, 10], i);
    const [a, b, c] = product(f).map((v) => v * k);
    return q(
      `Factor ${poly(a, b, c)} completely. First take out the greatest common factor. Then name the pattern of the expression in the parentheses. ${PATTERN_NOTE}`,
      [
        ["Greatest common factor", k],
        pick("Pattern in the parentheses", PATTERNS.slice(1), PATTERNS[type]),
        factorField("One factor in the completely factored form", f, "x"),
      ],
      "Find the greatest integer that divides every term. Then look at the first and last terms in the parentheses.",
    );
  },
);

// ---------- 760: nonreal roots by factoring ----------

const imaginaryFactors = rotate(
  (i) => {
    const n = at([10, 14, 7, 12, 3, 15, 9, 20, 11, 6, 13, 8], i);
    const m = i % 3 === 1 ? at([5, -4, 12], i) : 0;
    return q(
      `Solve ${sum([1, "x²"], [m, ""])} = ${num(m - n * n)} by factoring over the complex numbers. The zero form is x² + c = 0. The factored form is (x + ki)(x − ki) = 0 with k > 0.`,
      [
        ["c", n * n],
        ["k", n],
        ["Square of the root −ki", -n * n],
      ],
      "Put zero on one side. Write the sum as a difference of two squares. Use i² = −1.",
    );
  },
  (i) => {
    const m = at([6, 5, 8, 3, 2, 7, 4, 9, 10, 3, 5], i);
    const n = at([5, 2, 7, 4, 9, 3, 11, 1, 7, 8, 6], i);
    const g = gcd(m, n);
    const [u, v] = [m / g, n / g];
    const t = i % 2 ? at([3, -5, 8], i) : 0;
    return q(
      `Solve ${sum([u * u, "x²"], [t, ""])} = ${num(t - v * v)} by factoring over the complex numbers. Write the factored form as (ax + bi)(ax − bi) = 0 with a > 0 and b > 0. The roots are x = ±ki with k > 0. ${EXACT}`,
      [
        ["a", u],
        ["b", v],
        ["k", v / u],
      ],
      "Put zero on one side. Find the square root of the coefficient of x² and of the constant. Set each factor equal to zero.",
    );
  },
  (i) => {
    const k = at([5, 3, 2, 7, 4, 6], i);
    const n = at([3, 5, 4, 6, 2, 7, 9, 8], i);
    const s = i % 2 ? -1 : 1;
    return q(
      `Solve ${sum([s * k, "x²"], [s * k * n * n, ""])} = 0 by factoring over the complex numbers. First take out the common factor ${num(s * k)}. The roots are x = ±mi with m > 0. Then check the root mi.`,
      [
        ["Constant in the parentheses after you take out the common factor", n * n],
        ["m", n],
        [`Value of ${num(s * k)}x² for x = mi`, -s * k * n * n],
      ],
      "Divide each term by the common factor. Write the sum in the parentheses as a difference of squares with i.",
    );
  },
  (i) => {
    const n = at([4, 7, 9, 5, 12, 8, 3, 6, 11, 10, 13], i);
    const sets = [`${n} and −${n}`, `${n}i and −${n}i`, `Only ${n}`, `Only ${n}i`];
    const flip = i % 2 === 1;
    const c = at([2, -3, 6, 1], i);
    const real = `x² ${flip ? `= ${n * n}` : `− ${n * n} = 0`}`;
    const nonreal = `${sum([1, "x²"], [c, ""])} = ${num(c - n * n)}`;
    const [one, two] = i % 4 < 2 ? [nonreal, real] : [real, nonreal];
    const answers = i % 4 < 2 ? [1, 0] : [0, 1];
    return q(
      `Solve both equations by factoring. I: ${one}. II: ${two}. Use complex numbers if it is necessary.`,
      [
        pick("Roots of I", sets, sets[answers[0]]),
        pick("Roots of II", sets, sets[answers[1]]),
        ["Product of the two roots of the equation with nonreal roots", n * n],
      ],
      "Write each equation with zero on one side. Compare the sign before the constant. Use i² = −1 for a sum of squares.",
    );
  },
  (i) => {
    const m = at([1, 3, 2, 5, 1, 4], i);
    const n = at([7, 4, 5, 2, 11, 9, 8], i);
    const root = m === 1 ? `${n}i` : `(${n}/${m})i`;
    return q(
      `A quadratic equation has the roots ${root} and −${root}. Its factored form is (${sum([m, "x"])} + bi)(${sum([m, "x"])} − bi) = 0 with b > 0. Its expanded form is ax² + c = 0. Find the numbers.`,
      [
        ["b", n],
        ["a", m * m],
        ["c", n * n],
      ],
      "A root makes one factor equal to zero. Multiply the factors and replace i² with its value.",
    );
  },
);

// ---------- 761: nonreal roots by completing the square ----------

const squareFields = (d: number, e: number, k: number, r: number): Field[] => [
  ["d", d],
  ["e", e],
  ["p", -d],
  ["k", k],
  ...(r === 1 ? [] : ([["r", r]] as Field[])),
];
const squareText = (r: number) =>
  `Write the equation as (x + d)² = e. Then write the roots as ${r === 1 ? "x = p ± ki" : "x = p ± ki√r"} with k > 0.${r === 1 ? "" : ` ${SIMPLE}`}`;
const CENTERS = [3, -2, 5, -4, 1, -6, 7, -1, 4, -3, 2];

const nonrealSquare = rotate(
  (i) => {
    const [d, k] = [at(CENTERS, i), at([2, 5, 3, 1, 4, 6, 7], i)];
    const move = i % 2 ? at([4, -6, 9], i) : 0;
    return q(
      `Solve ${poly(1, 2 * d, d * d + k * k + move)} = ${num(move)} by completing the square. ${squareText(1)}`,
      squareFields(d, -k * k, k, 1),
      "Move the constant to the right side. Then add the square of half the coefficient of x to both sides.",
    );
  },
  (i) => {
    const [a, d] = [at([2, 3, 5, 4, -2], i), at(CENTERS, i + 1)];
    const [k, r] = [at([1, 4, 2, 3, 1, 2], i), at([2, 3, 6, 5, 7, 10], i)];
    return q(
      `Solve ${poly(a, 2 * a * d, a * (d * d + k * k * r))} = 0 by completing the square. ${squareText(r)}`,
      squareFields(d, -k * k * r, k, r),
      "Divide every term by the coefficient of x² first. Then move the constant and complete the square.",
    );
  },
  (i) => {
    const [d, k, r] = [at(CENTERS, i + 6), at([2, 1, 3, 1, 5], i), at([5, 11, 2, 7, 3, 6], i)];
    const e = -k * k * r;
    const m = at([2, -3, 5, -1], i);
    return q(
      `Solve ${sum([1, "x²"], [2 * d + m, "x"])} = ${sum([m, "x"], [e - d * d, ""])} by completing the square. ${squareText(r)}`,
      squareFields(d, e, k, r),
      "Move the x-terms to the left side. The coefficient of x can then give you the number to add.",
    );
  },
  (i) => {
    // The coefficient of x is odd, so d is a half.
    const n = at([3, -5, 1, 7, -9, -1, 5, -3], i);
    const [w, r] = radical(at([3, 7, 11, 4, 9, 12, 27, 5, 25, 20], i));
    const k = w / 2;
    // e must make the constant a short decimal.
    const c = (n * n) / 4 + k * k * r;
    const a = Number.isInteger(c) ? 1 : Number.isInteger(2 * c) ? 2 : 4;
    return q(
      `Solve ${poly(a, a * n, a * c)} = 0 by completing the square. ${squareText(r)} ${EXACT}`,
      squareFields(n / 2, -k * k * r, k, r),
      `${a === 1 ? "Move the constant to the right side." : "Divide every term by the coefficient of x² first."} Half of an odd number is a fraction. Use the fraction in each step.`,
    );
  },
);

// ---------- 762: type of the roots ----------

const TYPES = [
  "Two rational roots",
  "One rational root",
  "Two irrational roots",
  "Two nonreal roots",
];
const typeOf = (D: number) => (D < 0 ? 3 : D === 0 ? 1 : isSquare(D) ? 0 : 2);
const byType = [0, 1, 2, 3].map((type) =>
  later(() =>
    combine(
      [1, 2, 3, 4, 5, -2, -1, 9],
      [-12, -11, -8, -7, -6, -5, -4, -3, 1, 2, 4, 5, 6, 8, 9, 10],
      [-6, -3, -2, 1, 2, 3, 4, 5, 9, 16, -9],
    ).filter(([a, b, c]) => typeOf(b * b - 4 * a * c) === type),
  ),
);
const ORDER_OF_TYPES = [2, 3, 0, 1, 3, 2, 1, 0];

const rootTypes = rotate(
  (i) => {
    const [a, b, c] = byType[at(ORDER_OF_TYPES, i)](i);
    const D = b * b - 4 * a * c;
    return q(
      `Do not solve ${poly(a, b, c)} = 0. Use the discriminant to find the number and the type of the roots.`,
      [["Discriminant", D], pick("Number and type of the roots", TYPES, TYPES[typeOf(D)])],
      "Find a, b and c with their signs. Calculate b² − 4ac. Check its sign. If it is positive, check if it is a perfect square.",
    );
  },
  (i) => {
    const [a, b, c] = byType[at(ORDER_OF_TYPES, i + 3)](i + 30);
    const D = b * b - 4 * a * c;
    const m = at([3, -2, 7, -5, 4], i);
    return q(
      `Do not solve ${sum([a, "x²"], [m, ""])} = ${sum([-b, "x"], [m - c, ""])}. Write it as ${sum([a, "x²"])} + bx + c = 0. Then use the discriminant to describe the roots.`,
      [
        ["b", b],
        ["c", c],
        ["Discriminant", D],
        pick("Number and type of the roots", TYPES, TYPES[typeOf(D)]),
      ],
      "Move all the terms to the left side before you read b and c. Keep the signs.",
    );
  },
  (i) => {
    const t = at(ORDER_OF_TYPES, i + 1);
    const u = (t + 1 + (i % 3)) % 4;
    const [[a, b, c], [d, e, f]] = [byType[t](i + 60), byType[u](i * 2 + 7)];
    const [D, E] = [b * b - 4 * a * c, e * e - 4 * d * f];
    return q(
      `Use the discriminant to describe the roots of two equations. I: ${poly(a, b, c)} = 0. II: ${poly(d, e, f)} = 0.`,
      [
        ["Discriminant of I", D],
        pick("Roots of I", TYPES, TYPES[typeOf(D)]),
        ["Discriminant of II", E],
        pick("Roots of II", TYPES, TYPES[typeOf(E)]),
      ],
      "Calculate b² − 4ac for each equation. The sign gives real or nonreal roots. A perfect square gives rational roots.",
    );
  },
  (i) => {
    const h = at([3, 4, -5, 2, 6, -7, 1, 8, -3, 5, -2, 7, -4, 9, -6], i);
    const a = at([1, 1, 2, 3], i);
    const t = at([2, 0, 3, 2, 0, 1, 3], i);
    const line = a * h * h;
    const w = a === 1 ? 1 : 2;
    const c =
      t === 1
        ? line
        : t === 3
          ? line + at([1, 4, 2], i)
          : t === 0
            ? line - a * w * w
            : line - (a === 1 ? 2 : 1);
    const D = 4 * line * a - 4 * a * c;
    return q(
      `The equation is ${sum([a, "x²"], [2 * a * h, "x"])} + c = 0. The number c is an integer. Use the discriminant to find the values of c in the questions. Then describe the roots for c = ${num(c)}.`,
      [
        ["Value of c that gives one rational root", line],
        ["Smallest integer c that gives two nonreal roots", line + 1],
        [`Discriminant for c = ${num(c)}`, D],
        pick(`Roots for c = ${num(c)}`, TYPES, TYPES[typeOf(D)]),
      ],
      "Write the discriminant with the letter c. It is zero for one root and negative for nonreal roots.",
    );
  },
);

// ---------- 763: nonreal roots by the Quadratic Formula ----------

const nonrealRows = (pass: (a: number, b: number, c: number, r: number) => boolean, as: number[]) =>
  later(() =>
    combine(
      as,
      [-14, -12, -10, -8, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 8, 10],
      [1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 17, 18],
    ).filter(([a, b, c]) => {
      const D = b * b - 4 * a * c;
      return D < 0 && pass(a, b, c, radical(-D)[1]) && gcd(gcd(a, b), c) === 1;
    }),
  );
const surdRows = nonrealRows((a, b, _c, r) => r > 1 && r < 60 && b % (2 * a) === 0, [1, 2, 3]);
const plainRows = nonrealRows((_a, _b, _c, r) => r === 1, [1, 2, 4, 5, 8]);
const fractionRows = nonrealRows(
  (a, b, _c, r) => r > 1 && r < 90 && b % (2 * a) !== 0,
  [1, 2, 3, 4, 5],
);
const formulaFields = (a: number, b: number, c: number): Field[] => {
  const [k, r] = radical(4 * a * c - b * b);
  return [
    ["Discriminant", b * b - 4 * a * c],
    ["p", -b / (2 * a) + 0],
    ["k", k / Math.abs(2 * a)],
    ...(r === 1 ? [] : ([["r", r]] as Field[])),
  ];
};
const formulaText = (a: number, b: number, c: number) =>
  radical(4 * a * c - b * b)[1] === 1
    ? `Write the roots as x = p ± ki with k > 0. ${EXACT}`
    : `Write the roots as x = p ± ki√r with k > 0. ${SIMPLE} ${EXACT}`;
const FORMULA_HINT =
  "Write the equation with zero on one side. Calculate b² − 4ac. Write its square root with i. Then divide both terms by 2a.";

const nonrealFormula = rotate(
  (i) => {
    const [a, b, c] = surdRows(i);
    return q(
      `Solve ${poly(a, b, c)} = 0 by using the Quadratic Formula. ${formulaText(a, b, c)}`,
      formulaFields(a, b, c),
      FORMULA_HINT,
    );
  },
  (i) => {
    const [a, b, c] = plainRows(i);
    return q(
      `Solve ${poly(a, b, c)} = 0 by using the Quadratic Formula. ${formulaText(a, b, c)}`,
      formulaFields(a, b, c),
      FORMULA_HINT,
    );
  },
  (i) => {
    const [a, b, c] = fractionRows(i);
    return q(
      `Solve ${poly(a, b, c)} = 0 by using the Quadratic Formula. ${formulaText(a, b, c)}`,
      formulaFields(a, b, c),
      FORMULA_HINT,
    );
  },
  (i) => {
    const [a, b, c] = (i % 2 ? surdRows : fractionRows)(i + 70);
    const m = at([4, -3, 6, -8, 2], i);
    return q(
      `Solve ${sum([a, "x²"], [m, ""])} = ${sum([-b, "x"], [m - c, ""])} by using the Quadratic Formula. First write it as ${sum([a, "x²"])} + bx + c = 0. ${formulaText(a, b, c)}`,
      formulaFields(a, b, c),
      FORMULA_HINT,
    );
  },
  (i) => {
    const [a, b, c] = (i % 2 ? plainRows : surdRows)(i + 45);
    const good = `${poly(a, b, c)} = 0`;
    // The two other equations have real roots.
    const [d, e, f] = byType[at([2, 0, 1], i)](i + 11);
    const bad = [`${poly(a, b, -c)} = 0`, `${poly(d, e, f)} = 0`];
    const list = [...bad];
    const place = (i + Math.floor(i / 3)) % 3;
    list.splice(place, 0, good);
    const names = ["Equation I", "Equation II", "Equation III"];
    return q(
      `Only one of these equations has nonreal roots. I: ${list[0]}. II: ${list[1]}. III: ${list[2]}. Find it with the discriminant. Then solve it by using the Quadratic Formula. ${formulaText(a, b, c)}`,
      [
        pick("Equation with nonreal roots", names, names[place]),
        ...formulaFields(a, b, c).slice(1),
      ],
      "Calculate b² − 4ac for each equation. A square root of a negative number is not real.",
    );
  },
);

// ---------- 764: quadratic inequalities in two variables ----------

const SIGNS = ["≥", "<", "≤", ">"];
const SHADE = [
  "Solid boundary, shade above it",
  "Dashed boundary, shade below it",
  "Solid boundary, shade below it",
  "Dashed boundary, shade above it",
];
const REVERSED = ["≤", ">", "≥", "<"];
const holds = (y: number, sign: string, v: number) =>
  ({ "≥": y >= v, "<": y < v, "≤": y <= v, ">": y > v })[sign] ?? false;
const shadeField = (s: number) => pick("Boundary and shaded region", SHADE, SHADE[s]);
const V_X = [-1, 2, 0, 3, -2, 1, -3, 4];
const V_Y = [-4, 1, -2, 5, 3, -5, 2, -1, 4];
const OPENS = [1, -1, 2, 1, -2];

const twoVariableInequality = rotate(
  (i) => {
    const s = (i + Math.floor(i / 4)) % 4;
    const [a, h, k] = [at(OPENS, i), at(V_X, i), at(V_Y, i)];
    const xs = at(
      [
        [-2, 0, 1],
        [-1, 1, 2],
        [-2, -1, 2],
      ],
      i,
    ).map((d) => h + d);
    const f = (x: number) => a * (x - h) ** 2 + k;
    return q(
      `Graph y ${SIGNS[s]} ${expanded(a, h, k)}. Find the points of the boundary at x = ${xs.map(num).join(", x = ")}. The grid shows each point that you enter. Then use a test point. Choose the boundary style and the region.`,
      [...xs.map((x): Field => [`Boundary: y at x = ${num(x)}`, f(x)]), shadeField(s)],
      "First graph the related function. Check if the points on the parabola are solutions. Then test one point that is not on it.",
      graphInputs(xs, xs.map(f), "The boundary points that you enter."),
    );
  },
  (i) => {
    const s = (i * 3 + 1 + Math.floor(i / 4)) % 4;
    const [a, h, k] = [at(OPENS, i + 2), at(V_X, i * 3 + 1), at(V_Y, i + 4)];
    const [b, c] = [-2 * a * h, a * h * h + k];
    const text =
      i % 2
        ? `${poly(a, b, c)} ${REVERSED[s]} y`
        : `${sum([1, "y"], [-a, "x²"])} ${SIGNS[s]} ${sum([b, "x"], [c, ""])}`;
    const f = (x: number) => a * (x - h) ** 2 + k;
    const m = h + at([1, -1, 2, -2], i);
    const n = f(m) + at([3, -2, -4, 1], i + Math.floor(i / 4));
    const answers = ["True", "False"];
    return q(
      `Graph ${text}. First write the inequality with y alone on the left side. Find the vertex of the boundary. Then use ${pt(m, n)} as a test point.`,
      [
        ["x-coordinate of the vertex", h],
        ["y-coordinate of the vertex", k],
        [`Height of the boundary at x = ${num(m)}`, f(m)],
        pick(
          `The inequality at the test point ${pt(m, n)} is`,
          answers,
          answers[holds(n, SIGNS[s], f(m)) ? 0 : 1],
        ),
        shadeField(s),
      ],
      "When you change the two sides, turn the inequality sign. Put the coordinates of the test point into the inequality.",
    );
  },
  (i) => {
    const s = (i + 2 + Math.floor(i / 4)) % 4;
    const [a, h, k] = [at(OPENS, i + 1), at(V_X, i + 3), at(V_Y, i * 2 + 1)];
    const f = (x: number) => a * (x - h) ** 2 + k;
    const go = s === 0 || s === 3 ? 1 : -1;
    const strict = s % 2 === 1;
    const [w, z] = [at([1, -1, 2], i), at([-1, 2, 3], i)];
    // A strict inequality does not include its boundary.
    const good = strict ? pt(h + w, f(h + w) + go) : pt(h + w, f(h + w));
    const options = [
      good,
      pt(h + z, f(h + z) - go),
      pt(h, k - 2 * go),
      strict ? pt(h - w, f(h - w)) : pt(h - w, f(h - w) - 2 * go),
    ];
    return q(
      `Graph y ${SIGNS[s]} ${expanded(a, h, k)}. Find the vertex. Choose the boundary style and the region. Then find the point that is a solution.`,
      [
        ["x-coordinate of the vertex", h],
        ["y-coordinate of the vertex", k],
        shadeField(s),
        pick("Point that is a solution", turn(options, i * 2 + Math.floor(i / 3)), good),
      ],
      "Compare the y-coordinate of each point with the height of the parabola at the same x-value.",
    );
  },
  (i) => {
    const s = (i * 3 + Math.floor(i / 4)) % 4;
    const [a, h, k] = [at(OPENS, i + 3), at(V_X, i * 3 + 2), at(V_Y, i + 6)];
    const f = (x: number) => a * (x - h) ** 2 + k;
    const above = s === 0 || s === 3;
    const m = h + at([1, 2, -1, -2, 0], i);
    // The test point is in the region or outside it.
    const inside = i % 3 !== 0;
    const n = f(m) + (above === inside ? 1 : -1) * at([2, 3, 1, 4], i);
    return q(
      `The graph of a quadratic inequality has the boundary y = ${expanded(a, h, k)}. The boundary is a ${s % 2 ? "dashed" : "solid"} parabola. The region that contains ${pt(m, n)} is ${inside ? "shaded" : "not shaded"}. The other region is ${inside ? "not shaded" : "shaded"}. Find the inequality.`,
      [
        [`Height of the boundary at x = ${num(m)}`, f(m)],
        pick(`Symbol in y ? ${expanded(a, h, k)}`, ["<", "≤", ">", "≥"], SIGNS[s]),
      ],
      "Compare the height of the point with the height of the boundary at the same x-value. Then use the boundary style.",
    );
  },
);

// ---------- 765: quadratic inequality in context ----------

const ENDS = ["Both ends", "Only the smaller end", "Only the greater end", "No end"];
const endsField = (low: boolean, high: boolean) =>
  pick(
    "Which ends of the interval are possible values?",
    ENDS,
    ENDS[low ? (high ? 0 : 1) : high ? 2 : 3],
  );
const limits = later(() =>
  combine([3, 4, 5, 6, 7, 8, 9, 10], [5, 6, 7, 8, 9, 10, 12, 14, 15], [1, 2, 3, 4, 5, 6]).filter(
    ([w, l]) => l > w,
  ),
);

const inequalityModel = rotate(
  (i) => {
    const [w, l, x] = limits(i);
    const [what, unit, material] = at(
      [
        ["garden", "ft", "You have soil for"],
        ["patio", "m", "You have stone for"],
        ["mural", "ft", "You have paint for"],
      ],
      i,
    );
    const S = (w + x) * (l + x);
    const strict = i % 4 === 3;
    return q(
      `A ${what} is ${l} ${unit} by ${w} ${unit}. You increase both dimensions by the same length of x ${unit}, with x > 0. ${strict ? `The new area must be less than ${S} ${unit}².` : `${material} at most ${S} ${unit}².`} Write a quadratic inequality with zero on the right side and 1 as the coefficient of x². Test each interval. Find the possible values of x.`,
      [
        ["Coefficient of x in the inequality", w + l],
        ["Constant in the inequality", w * l - S],
        ["Smaller end of the interval for x", 0],
        ["Greater end of the interval for x", x],
        endsField(false, !strict),
      ],
      "Write each new dimension with x. Their product is the new area. Compare it with the limit.",
    );
  },
  (i) => {
    const p = at([10, 6, 15, 8, 20, 12, 5], i);
    const r = p + at([20, 8, 5, 14, 30, 3], i);
    const strict = i % 2 === 1;
    return q(
      `You have ${2 * (p + r)} feet of fence for all four sides of a rectangular play area. The width is x feet. The area must be ${strict ? `more than ${p * r}` : `at least ${p * r}`} square feet. Write an inequality and find the possible widths.`,
      [
        [`Length of the play area when x = ${p + 1} (feet)`, r - 1],
        ["Smaller end of the interval for x (feet)", p],
        ["Greater end of the interval for x (feet)", r],
        endsField(!strict, !strict),
      ],
      "The length and the width together are half of the fence. Write the area with x. Then put zero on one side.",
    );
  },
  (i) => {
    const [a, unit] = i % 2 ? [5, "meters"] : [16, "feet"];
    const p = at([1, 2, 1, 0.5, 1.5], i);
    const r = p + at([2, 1, 3, 4, 1.5, 2.5], i);
    const start = at([0, 5, 2, 6, 3], i);
    const strict = i % 3 !== 0;
    const height = tidy(start + a * p * r);
    return q(
      `You launch a ball. After t seconds, its height is h(t) = ${poly(-a, a * (p + r), start, "t")} ${unit}. Find the time interval in which the height is ${strict ? "more than" : "at least"} ${num(height)} ${unit}. ${EXACT}`,
      [
        ["Smaller end of the time interval (seconds)", p],
        ["Greater end of the time interval (seconds)", r],
        ["Length of this time interval (seconds)", r - p],
        endsField(!strict, !strict),
      ],
      "Write an inequality with the height rule. Put zero on one side. Divide by the common factor before you factor.",
    );
  },
  (i) => {
    const r = at([9, 6, 12, 8, 15, 10, 7], i);
    const m = i % 2 ? -at([2, 3, 4, 1], i) : at([2, 1, 3, 4, 5], i);
    const a = at([10, 5, 20, 50], i);
    const C = -a * m * r;
    // The revenue at x = 0 is the target plus C.
    const target = at([4000, 6000, 9000, 5000, 7500, 20000], i) + (C < 0 ? -C : 0);
    return q(
      `A shop increases the price of a lamp x times. The revenue in dollars is R(x) = ${poly(-a, a * (m + r), C + target)}. The number of increases is 0 or more. The shop needs a revenue of at least $${target}. Write an inequality and test each interval. Find the possible values of x.`,
      [
        ["Smallest possible number of increases", Math.max(0, m)],
        ["Greatest possible number of increases", r],
        ["Number of possible whole numbers of increases", r - Math.max(0, m) + 1],
      ],
      "Subtract the necessary revenue from both sides. Divide by the common factor. A negative divisor turns the inequality sign.",
    );
  },
  (i) => {
    const x = at([2, 3, 1, 4], i);
    const w = x + at([4, 5, 2, 3, 6], i);
    const l = w + at([2, 5, 3, 4, 1, 6], i);
    const S = (w - x) * (l - x);
    return q(
      `A photo is ${l} inches by ${w} inches. You reduce both dimensions by the same length of x inches. The new area must be at most ${S} square inches. Each new dimension must be greater than 0. Write a quadratic inequality with zero on the right side and 1 as the coefficient of x². Find the possible values of x.`,
      [
        ["Coefficient of x in the inequality", -(w + l)],
        ["Constant in the inequality", w * l - S],
        ["Smaller end of the interval for x", x],
        ["Greater end of the interval for x", w],
        endsField(true, false),
      ],
      "Solve the inequality for the area. Then remove the values of x that make a dimension zero or negative.",
    );
  },
);

// ---------- 768: a line and a parabola ----------

const pairFields = ([x1, y1]: number[], [x2, y2]: number[], by = "smaller x"): Field[] => {
  const other = by.replace("smaller", "greater");
  return [
    [`x of the solution with the ${by}`, x1],
    [`y of the solution with the ${by}`, y1],
    [`x of the solution with the ${other}`, x2],
    [`y of the solution with the ${other}`, y2],
  ];
};
/** Two inputs p < r, a slope and an intercept. */
const lineAndRoots = (i: number) => {
  const p = at([-1, -3, 1, -4, 0, -2, 2, -5], i);
  return [
    p,
    p + at([6, 5, 3, 7, 4, 2, 9], i),
    at([1, -2, 3, 2, -1, -3, 4], i),
    at([5, -1, 0, 4, -6, 2, 7, -3, 1], i),
  ];
};

const lineAndParabola = rotate(
  (i) => {
    const [p, r, m, n] = lineAndRoots(i);
    const a = at([1, -1, 1, 2], i);
    return q(
      `Solve the system y = ${poly(a, -a * (p + r) + m, a * p * r + n)} and y = ${sum([m, "x"], [n, ""])}. Write one equation in x. Give both ordered pairs.`,
      pairFields([p, m * p + n], [r, m * r + n]),
      "Set the two expressions for y equal. Put zero on one side. Then find y for each value of x.",
    );
  },
  (i) => {
    // The parabola is x = ay² + by + c.
    const [p, r, m, n] = lineAndRoots(i + 3);
    const a = at([1, 2, -1], i);
    return q(
      `Solve the system x = ${poly(a, -a * (p + r) + m, a * p * r + n, "y")} and ${sum([-1, "x"], [m, "y"])} = ${num(-n)}. Use substitution for x. Give both ordered pairs.`,
      pairFields([m * p + n, p], [m * r + n, r], "smaller y"),
      "Solve the linear equation for x. Substitute the result into the other equation. Then solve for y.",
    );
  },
  (i) => {
    const [p, r, m, n] = lineAndRoots(i + 6);
    // x² = (p + r)x − pr, and y = mx + n. So x² = y + (p + r − m)x − pr − n.
    return q(
      `Solve the system ${sum([1, "x²"], [m - p - r, "x"])} = ${sum([1, "y"], [-p * r - n, ""])} and ${sum([-m, "x"], [1, "y"])} = ${num(n)}. Use elimination or substitution. Give both ordered pairs.`,
      pairFields([p, m * p + n], [r, m * r + n]),
      "Remove y from the system. You then have a quadratic equation in x.",
    );
  },
  (i) => {
    const count = [2, 0, 1][(i + Math.floor(i / 3)) % 3];
    const h = at([2, -1, 3, -2, 1, 4], i);
    const k = count === 1 ? 0 : count === 0 ? at([3, 1, 5], i) : -at([2, 5, 3], i);
    const [, , m, n] = lineAndRoots(i + 2);
    return q(
      `Find how many real solutions the system y = ${poly(1, -2 * h + m, h * h + k + n)} and y = ${sum([m, "x"], [n, ""])} has. Set the two expressions equal. Write the result as x² + bx + c = 0.`,
      [
        ["b", -2 * h],
        ["c", h * h + k],
        ["Number of ordered pairs that solve the system", count],
      ],
      "Each real root of the equation in x gives one ordered pair. Use the discriminant to count the real roots.",
    );
  },
  (i) => {
    const h = at([3, -2, 1, -4, 5, 2, -1], i);
    const [, , m, n] = lineAndRoots(i);
    const a = at([1, -1, 2], i);
    return q(
      `Solve the system y = ${poly(a, -2 * a * h + m, a * h * h + n)} and ${sum([-m, "x"], [1, "y"])} = ${num(n)}. The line touches the parabola at one point. Find this point.`,
      [
        ["x-coordinate", h],
        ["y-coordinate", m * h + n],
      ],
      "Solve the linear equation for y. Substitute the result into the other equation. The equation in x has one root.",
    );
  },
  (i) => {
    const p = at([5, 10, 2, 4, 8], i);
    const r = at([20, 25, 30, 16, 40, 12], i);
    const m = at([10, 20, 15, 30], i);
    const a = at([1, 2, 5], i);
    return q(
      `A company sells x hundred items. The revenue in dollars is y = ${sum([-a, "x²"], [a * (p + r) + m, "x"])}. The cost in dollars is y = ${sum([m, "x"], [a * p * r, ""])}. The company breaks even when the revenue and the cost are equal. Solve the system to find both break-even points.`,
      [
        ["Smaller x at a break-even point", p],
        ["Cost at this point ($)", m * p + a * p * r],
        ["Greater x at a break-even point", r],
        ["Cost at this second point ($)", m * r + a * p * r],
      ],
      "Set the revenue equal to the cost. Put zero on one side. Divide by the common factor. Then factor.",
    );
  },
);

const skill = (id: string, make: SkillQuestions["make"]): SkillQuestions => ({
  id: `math.us-hs.skill.${id}`,
  make,
});

export const b52: SkillQuestions[] = [
  skill("compare-maximum-values-of-quadratic-functions", compareMaximums),
  skill("determine-the-contextual-domain-and-range-of-a-quadratic-model", contextDomainRange),
  skill("estimate-and-verify-average-rate-of-change-from-a-graph", rateFromGraph),
  skill("graph-a-quadratic-from-a-vertex-and-y-intercept-using-symmetry", symmetryGraph),
  skill("identify-a-quadratic-maximum-from-its-graph", maximumFromGraph),
  skill("estimate-roots-by-graphing", estimateRoots),
  skill("find-two-numbers-with-given-sum-and-product-by-graphing", sumProduct),
  skill("solve-a-quadratic-equation-with-one-real-solution-by-graphing", oneSolution),
  skill("perform-operations-with-complex-numbers", complexOperations),
  skill("understand-and-use-the-imaginary-unit-i", imaginaryUnit),
  skill("recognize-special-factor-patterns-gcf-trinomials-difference", factorPatterns),
  skill("solve-quadratic-equations-with-nonreal-roots-by-factoring", imaginaryFactors),
  skill("solve-quadratic-equations-with-nonreal-roots-by-completing-the-square", nonrealSquare),
  skill("distinguish-rational-irrational-and-nonreal-quadratic-roots", rootTypes),
  skill("solve-quadratic-equations-with-nonreal-roots-using-the-quadratic-formula", nonrealFormula),
  skill("graph-quadratic-inequalities-in-two-variables", twoVariableInequality),
  skill("model-and-solve-a-quadratic-inequality-in-context", inequalityModel),
  skill("solve-systems-involving-a-linear-and-a-quadratic-equation", lineAndParabola),
];
