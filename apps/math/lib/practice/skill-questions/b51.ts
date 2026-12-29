import { q, round, samples, yes, type Chart, type Field } from "../im3-questions";
import { FORMS, type SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. Seed 60 is seed 0 again. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor((seed % FORMS) / cases.length));
/** One option of the list is correct. The others are wrong. */
const oneOf = (label: string, correct: string, options: readonly string[]): Field => [
  label,
  correct,
  [...options],
];
/** Removes the binary error of a short decimal, and negative zero. */
const tidy = (x: number) => round(x, 9) + 0;
const num = (x: number) => String(tidy(x)).replace("-", "−");
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const ratio = (top: number, bottom: number) => {
  const g = gcd(top, bottom) * Math.sign(bottom);
  return bottom === g ? num(top / g) : `${num(top / g)}/${bottom / g}`;
};
/** A sum such as 3x² − x + 2. A coefficient of 1 is not shown. Zero terms are left out. */
const sum = (...terms: [coefficient: number, name: string][]) =>
  terms
    .map(([c, name]): [number, string] => [tidy(c), name])
    .filter(([c]) => c !== 0)
    .map(([c, name], i) => {
      const size = Math.abs(c) === 1 && name ? name : `${Math.abs(c)}${name}`;
      return i === 0 ? (c < 0 ? "−" : "") + size : (c < 0 ? " − " : " + ") + size;
    })
    .join("") || "0";
/** A sum of terms such as 2 sin θ. There is a space between a number and its function. */
const spaced = (...terms: [coefficient: number, name: string][]) =>
  sum(...terms.map(([c, name]): [number, string] => [c, name && ` ${name}`]))
    .replace(/ {2,}/g, " ")
    .replace(/^− /, "−")
    .trim();
const poly = (a: number, b: number, c: number, v = "x") => sum([a, `${v}²`], [b, v], [c, ""]);
const line = (m: number, n: number, v = "x") => sum([m, v], [n, ""]);
const pt = (x: number, y: number) => `(${num(x)}, ${num(y)})`;
/** The first value from start whose answers need rounding and are not close to a rounding tie. */
const clear = (start: number, step: number, places: number, answers: (v: number) => number[]) => {
  const bad = (x: number) => {
    const part = (((x * 10 ** places) % 1) + 1) % 1;
    return Number.isNaN(part) || part < 1e-6 || part > 1 - 1e-6 || Math.abs(part - 0.5) < 0.08;
  };
  let v = start;
  while (answers(v).some(bad)) v += step;
  return v;
};
/** The two real solutions of ax² + bx + c = 0, for a > 0. */
const solve = (a: number, b: number, c: number) => {
  const root = Math.sqrt(b * b - 4 * a * c);
  return [(-b - root) / (2 * a), (-b + root) / (2 * a)];
};
const FRACTION = "You can enter a fraction such as −11/3.";

// ---------- 712: completing the square in context ----------

const squareInContext = rotate(
  (i) => {
    const a = at([16, 5, 4, 2, 3, 8], i);
    const t = 1 + ((i * 3) % 5);
    const gap = 2 * (1 + ((i + Math.floor(i / 6)) % 4));
    const thing = at(["A cart rolls down a ramp", "A sled slides down a hill"], i);
    return q(
      `${thing}. After t seconds it is d(t) = ${sum([a, "t²"], [a * gap, "t"])} feet from the start, for t ≥ 0. Complete the square to find when the distance is ${a * t * (t + gap)} feet.`,
      [
        [
          "Number that you add to each side after you divide by the coefficient of t²",
          gap ** 2 / 4,
        ],
        ["Solution that the time domain rejects", -t - gap],
        ["Time (seconds)", t],
      ],
      "Set d(t) equal to the given distance. Divide each side by the coefficient of t². Then find half of the coefficient of t.",
    );
  },
  (i) => {
    const feet = i % 2 === 0;
    const a = feet ? 16 : 5;
    const p = at([2, 3, 4, 5, 2.5, 6, 1.5, 4, 3, 2, 3.5, 5], i);
    const m = at([1, 2, 3, 1, 0.5, 3, 0.5, 1, 1, 1, 1.5, 4], i);
    const s = at([5, 4, 8, 2, 20, 10, 6, 3, 12, 7, 4, 1], i);
    const k = a * p * p + s;
    const u = feet ? "feet" : "meters";
    return q(
      `The height of a ball after t seconds is h(t) = ${sum([-a, "t²"], [2 * a * p, "t"], [s, ""])} ${u}. Complete the square to write h(t) = ${num(-a)}(t − p)² + k. Then use this form to find when the ball falls past a height of ${num(k - a * m * m)} ${u}.`,
      [
        ["Time of the greatest height, p (seconds)", p],
        [`Greatest height, k (${u})`, k],
        [`Later time at ${num(k - a * m * m)} ${u} (seconds)`, p + m],
      ],
      "Take out the coefficient of t² from the first two terms. Then complete the square inside the parentheses.",
    );
  },
  (i) => {
    const feet = i % 2 === 1;
    const a = feet ? 16 : 5;
    const p = 1 + ((i * 2) % 5) / 2 + (i > 5 ? 1 : 0);
    const s = clear(3 + ((i * 5) % 11), 1, 2, (v) => [p + Math.sqrt(p * p + v / a)]);
    const u = feet ? "feet" : "meters";
    const thing = at(["model rocket", "stone", "tennis ball"], i);
    return q(
      `A ${thing} leaves a platform. Its height after t seconds is h(t) = ${sum([-a, "t²"], [2 * a * p, "t"], [s, ""])} ${u}. Complete the square to find the greatest height. Then find when the ${thing} reaches the ground.`,
      [
        [`Greatest height (${u})`, a * p * p + s],
        [
          "Time when it reaches the ground, to the nearest hundredth of a second",
          round(p + Math.sqrt(p * p + s / a)),
        ],
      ],
      "Write h(t) in vertex form. At the ground, the height is 0. Reject a negative time.",
    );
  },
  (i) => {
    const wall = i % 2 === 0;
    const a = wall ? 2 : 1;
    const x = 6 + ((i * 5) % 13);
    const m = 1 + (i % 5);
    const top = a * x * x;
    const fence = 4 * x;
    return q(
      `${wall ? `A farmer has ${fence} m of fence for three sides of a rectangular pen. A wall is the fourth side.` : `A farmer uses ${fence} m of fence for all four sides of a rectangular pen.`} For a width of x m, the area is A(x) = ${sum([-a, "x²"], [2 * a * x, "x"])} m². Complete the square to find the width that gives the greatest area. Then find the widths that give an area of ${top - a * m * m} m².`,
      [
        ["Width for the greatest area (m)", x],
        ["Greatest area (m²)", top],
        [`Larger width for ${top - a * m * m} m² (m)`, x + m],
      ],
      "Take out the coefficient of x². Complete the square to find the vertex. Then set the vertex form equal to the given area.",
    );
  },
  (i) => {
    const k = at([1, 2, 5, 10, 4, 3], i);
    const x = 3 + ((i * 3) % 7);
    const price = 5 + ((i * 7) % 12);
    const count = k * (price + 2 * x);
    const m = 1 + (i % 3);
    const top = k * (price + x) ** 2;
    const goal = top - k * m * m;
    const item = at(["ticket", "T-shirt", "meal", "poster"], i);
    return q(
      `A club sells ${count} ${item}s when one ${item} costs $${price}. Each price increase of $1 loses ${k} sale${k > 1 ? "s" : ""}. After x increases, the revenue is R(x) = ${poly(-k, count - k * price, price * count)} dollars. Complete the square to find the greatest revenue. Then find when the revenue is $${goal}.`,
      [
        ["Number of increases for the greatest revenue", x],
        ["Greatest revenue (dollars)", top],
        [`Larger number of increases that gives $${goal}`, x + m],
      ],
      "Take out the coefficient of x² from the first two terms. Find the vertex form of R(x) first.",
    );
  },
);

// ---------- 715: solve by completing the square ----------

const ADDED = "Number that you add to each side to complete the square";

const completeSquare = rotate(
  (i) => {
    const h = at([-3, 4, 2, -5, 6, -1, -4, 5, 1, -7, 3, -2], i);
    const m = at([5, 3, 6, 2, 4, 7, 1, 8, 9, 3, 7, 5], i);
    const c = h * h - m * m;
    return q(
      `Solve ${poly(1, -2 * h, c)} = 0 by completing the square.`,
      [
        [ADDED, h * h],
        ["Smaller solution", h - m],
        ["Larger solution", h + m],
      ],
      "Move the constant term to the right side. Then find the square of half the coefficient of x.",
    );
  },
  (i) => {
    const h = at([3, -4, 5, -2, 1, -6, 7, 2, -3, 4, -5, 6], i);
    const s = at([7, 11, 3, 5, 6, 10, 13, 2, 15, 14, 17, 19], i);
    const a = at([1, 2, 1, 3], i);
    return q(
      `Solve ${poly(a, -2 * a * h, a * (h * h - s))} = 0 by completing the square. ${a > 1 ? `First divide each side by ${a}. ` : ""}Write the solutions as x = p ± √s, where s is a positive number.`,
      [
        [ADDED, h * h],
        ["p", h],
        ["s", s],
      ],
      "Get x² and the x-term alone on the left side. After you complete the square, take the two square roots.",
    );
  },
  (i) => {
    const whole = i % 2 === 0;
    const r = at([1, 3, -1, 5, 2, -3, -2, 7, 4, -5, 3, 1], i);
    const s = at([-5, -2, -7, 1, 6, 2, -8, -1, -2, 3, -9, -4], i);
    const a = whole ? at([2, 3, 5, 4], i / 2) : 2;
    // The solutions are r and s, or r/2 and s.
    const [x1, x2] = whole ? [r, s] : [r / 2, s];
    return q(
      `Solve ${poly(a, -a * (x1 + x2), a * x1 * x2)} = 0 by completing the square. First divide each side by ${a}. ${FRACTION}`,
      [
        [ADDED, ((x1 + x2) / 2) ** 2],
        ["Smaller solution", Math.min(x1, x2)],
        ["Larger solution", Math.max(x1, x2)],
      ],
      "After you divide, the coefficient of x² is 1. Move the constant term. Then use half of the new coefficient of x.",
    );
  },
  (i) => {
    const r = at([1, 2, -1, 3, 4, -2, 5, 1, -3, 6, 2, -4], i);
    const s = at([-6, -7, 8, -4, 9, 5, -8, 4, -10, -1, 11, -9], i);
    return q(
      `Solve ${i % 2 ? `${sum([1, "x²"], [-(r + s), "x"])} = ${num(-r * s)}` : `${poly(1, -(r + s), r * s)} = 0`} by completing the square. ${FRACTION}`,
      [
        [ADDED, ((r + s) / 2) ** 2],
        ["Smaller solution", Math.min(r, s)],
        ["Larger solution", Math.max(r, s)],
      ],
      "Half of an odd number is a fraction. Keep the fraction when you square it.",
    );
  },
  (i) => {
    const h = at([-2, 3, 5, -4, 1, -6, 4, -3, -5, 2, -1, 7], i);
    const s = at([-5, 0, 7, -3, 0, 6, -10, 0, 12, -1, 0, 20], i);
    return q(
      `Complete the square for ${poly(1, -2 * h, h * h - s)} = 0. Write the equation as (x + p)² = r. Then use r to find how many different real solutions the equation has.`,
      [
        ["p", -h],
        ["r", s],
        ["Number of different real solutions (0, 1 or 2)", Math.sign(s) + 1],
      ],
      "Move the constant term first. Then add the same number to each side. Think about the square of a real number.",
    );
  },
);

// ---------- 716: models that need the Quadratic Formula ----------

const quadraticModels = rotate(
  (i) => {
    const d = 2 + ((i * 3) % 7);
    const size = (A: number) => solve(1, d, -A)[1];
    const area = clear(30 + ((i * 17) % 90), 1, 1, (v) => [size(v)]);
    const thing = at(["rug", "garden", "poster", "floor", "sign"], i);
    const u = at(["feet", "meters", "inches"], i);
    return q(
      `A rectangular ${thing} is ${d} ${u} longer than it is wide. Its area is ${area} square ${u}. Write a quadratic equation for the width. Use the Quadratic Formula.`,
      [
        [`Width, to the nearest tenth (${u})`, round(size(area), 1)],
        [`Length, to the nearest tenth (${u})`, round(size(area) + d, 1)],
      ],
      "Let w be the width. Write the length with w. Then write the equation in standard form.",
    );
  },
  (i) => {
    const feet = i % 2 === 0;
    const a = feet ? 16 : 5;
    const v = feet ? 48 + 8 * ((i * 3) % 7) : 20 + ((i * 3) % 11);
    const s = 3 + ((i * 2) % 5);
    const H = clear(Math.floor((v * v) / (8 * a)) + i, 1, 2, (x) => solve(a, -v, x - s));
    const [t1, t2] = solve(a, -v, H - s);
    const u = feet ? "feet" : "meters";
    return q(
      `A player kicks a ball. Its height after t seconds is h(t) = ${poly(-a, v, s, "t")} ${u}. Use the Quadratic Formula to find when the ball is ${H} ${u} high.`,
      [
        ["Earlier time, to the nearest hundredth of a second", round(t1)],
        ["Later time, to the nearest hundredth of a second", round(t2)],
      ],
      "Set h(t) equal to the given height. Move all terms to one side before you find a, b and c.",
    );
  },
  (i) => {
    const a = i % 3 === 2 ? 2 : 1;
    const b = 2 + ((i * 5) % 9);
    const zero = (c: number) => solve(a, b, -c)[1];
    const c = clear(40 + ((i * 37) % 150), 1, 1, (v) => [zero(v)]);
    return q(
      `A shop models its profit from n items as P(n) = ${poly(a, b, -c, "n")} dollars. Here n is a whole number. Use the Quadratic Formula to find when the model gives zero profit. Then find the smallest number of items that gives a positive profit.`,
      [
        ["Positive solution of P(n) = 0, to the nearest tenth", round(zero(c), 1)],
        ["Smallest number of items with a positive profit", Math.floor(zero(c)) + 1],
      ],
      "Find the positive solution first. Then test the whole numbers on each side of it.",
    );
  },
  (i) => {
    const d = 3 + ((i * 2) % 9);
    const height = (A: number) => solve(1, d, -2 * A)[1];
    const area = clear(20 + ((i * 13) % 70), 1, 1, (v) => [height(v)]);
    const u = at(["cm", "m", "in", "ft"], i);
    return q(
      `The base of a triangular sail is ${d} ${u} longer than its height. The area is ${area} ${u}². The area of a triangle is half of the base times the height. Use the Quadratic Formula to find the height and the base.`,
      [
        [`Height, to the nearest tenth (${u})`, round(height(area), 1)],
        [`Base, to the nearest tenth (${u})`, round(height(area) + d, 1)],
      ],
      "Let h be the height. Write the base with h. Multiply each side of the area equation by 2.",
    );
  },
  (i) => {
    const k = at([2, 4, 5, 3], i);
    const n = k * (24 + ((i * 7) % 20));
    const goal = clear(Math.floor((n * n) / (5 * k)), 1, 2, (v) => solve(k, -n, v));
    const [low, high] = solve(k, -n, goal);
    const item = at(["hats", "candles", "mugs"], i);
    return q(
      `At a price of x dollars, a shop sells ${n} − ${k}x ${item} each week. The revenue is the price times the number of ${item}. Use the Quadratic Formula to find the two prices that give a revenue of $${goal}.`,
      [
        ["Lower price, to the nearest cent (dollars)", round(low)],
        ["Higher price, to the nearest cent (dollars)", round(high)],
      ],
      "Multiply the price by the number of items. Set the product equal to the revenue. Then write the equation in standard form.",
    );
  },
  (i) => {
    const b = at([1, 1.1, 1.5, 0.8, 1.2], i);
    const speed = (d: number) => solve(0.05, b, -d)[1];
    const d = clear(60 + ((i * 31) % 140), 1, 1, (v) => [speed(v)]);
    return q(
      `On one road, a car that travels at s miles per hour needs D = 0.05s² + ${b === 1 ? "" : b}s feet to stop. A driver stopped in ${d} feet. Use the Quadratic Formula to find the speed.`,
      [["Speed, to the nearest tenth (miles per hour)", round(speed(d), 1)]],
      "Set D equal to the stopping distance. Write the equation in standard form. A speed cannot be negative.",
    );
  },
);

// ---------- 717: discriminant ----------

const DISCRIMINANT = "Discriminant of the equation in standard form";
const ROOTS = "Number of different real solutions (0, 1 or 2)";
/** Coefficients whose discriminant is negative, zero and positive for i = 0, 1, 2 and so on. */
const threeSigns = (i: number, shift: number) => {
  const j = i + shift;
  if (i % 3 === 1) {
    const [m, n] = [1 + (j % 3), at([5, -3, 4, -1, 7, -2, 1], j)];
    return [m * m, 2 * m * n, n * n];
  }
  const a = 1 + ((j * 2) % 5);
  const b = at([-2, 3, 7, -6, 5, -4, 9], j);
  const limit = Math.floor((b * b) / (4 * a));
  return i % 3 === 0 ? [a, b, limit + 1 + (j % 4)] : [a, b, limit - 1 - ((j * 3) % 7)];
};

const discriminant = rotate(
  (i) => {
    const [a, b, c] = threeSigns(i, 0).map((v) => (i % 4 === 3 ? -v : v));
    return q(
      `Find the discriminant of ${poly(a, b, c)} = 0. How many different real solutions does the equation have?`,
      [
        [DISCRIMINANT, b * b - 4 * a * c],
        [ROOTS, Math.sign(b * b - 4 * a * c) + 1],
      ],
      "Write a, b and c with their signs. Put them in b² − 4ac. Then compare the result with 0.",
    );
  },
  (i) => {
    const [a, b, c] = threeSigns(i, 4);
    const text = [
      `${sum([a, "x²"], [b, "x"])} = ${num(-c)}`,
      `${sum([a, "x²"])} = ${line(-b, -c)}`,
      `${sum([a, "x²"], [c, ""])} = ${sum([-b, "x"])}`,
      `${line(b, c)} = ${sum([-a, "x²"])}`,
    ][Math.floor(i / 3)];
    return q(
      `Write ${text} in standard form ax² + bx + c = 0 with a = ${a}. Find the discriminant. How many different real solutions does the equation have?`,
      [
        ["c in standard form", c],
        [DISCRIMINANT, b * b - 4 * a * c],
        [ROOTS, Math.sign(b * b - 4 * a * c) + 1],
      ],
      "Move all terms to one side first. A term changes its sign when it moves to the other side.",
    );
  },
  (i) => {
    const [a, b, c] = threeSigns(i, 8).map((v) => (i % 4 === 1 ? -v : v));
    return q(
      `Do not draw the graph of y = ${poly(a, b, c)}. Use the discriminant of the related equation to find how many x-intercepts the graph has.`,
      [
        ["Discriminant of the related equation", b * b - 4 * a * c],
        ["Number of x-intercepts (0, 1 or 2)", Math.sign(b * b - 4 * a * c) + 1],
      ],
      "At an x-intercept, y = 0. Each different real solution gives one x-intercept.",
    );
  },
  (i) => {
    const a = at([1, 2, 1, 4, 3, 1], i);
    const n = at([3, 2, -5, 3, -2, 4, -4, 3, 6, -1, 4, -7], i);
    const b = 2 * a * n;
    const k = a * n * n + at([2, -1, -3, 1], i);
    const D = b * b - 4 * a * k;
    return q(
      `The equation ${sum([a, "x²"], [b, "x"])} + k = 0 has a constant term k. Find the value of k that gives exactly one real solution. Then use the discriminant for k = ${num(k)}.`,
      [
        ["Value of k for exactly one real solution", a * n * n],
        [`Discriminant for k = ${num(k)}`, D],
        [`Number of different real solutions for k = ${num(k)} (0, 1 or 2)`, Math.sign(D) + 1],
      ],
      "Write the discriminant with k. For exactly one real solution, set it equal to 0.",
    );
  },
  (i) => {
    const feet = i % 2 === 0;
    const a = feet ? 16 : 5;
    const p = 1 + (i % 4);
    const v = 2 * a * p;
    const s = 2 + ((i * 3) % 7);
    const H = a * p * p + s + at([6, 0, -4], i);
    const D = v * v - 4 * a * (H - s);
    const u = feet ? "feet" : "meters";
    return q(
      `The height of a baton after t seconds is h(t) = ${poly(-a, v, s, "t")} ${u}. To find when the height is ${H} ${u}, write ${a}t² − ${v}t + c = 0. Use the discriminant to find how many times the model gives this height.`,
      [
        ["c", H - s],
        ["Discriminant", D],
        ["Number of times (0, 1 or 2)", Math.sign(D) + 1],
      ],
      "Set h(t) equal to the given height. Move all terms to the side that makes the coefficient of t² positive.",
    );
  },
);

// ---------- 719: line and parabola by graphing ----------

/** y = a(x − r)(x − s) + mx + n in standard form. It meets y = mx + n at x = r and x = s. */
const through = (a: number, r: number, s: number, m: number, n: number) =>
  poly(a, m - a * (r + s), a * r * s + n);
const crossings = (r: number, s: number, m: number, n: number): Field[] => [
  ["x-coordinate of the left intersection", r],
  ["y-coordinate of the left intersection", m * r + n],
  ["x-coordinate of the right intersection", s],
  ["y-coordinate of the right intersection", m * s + n],
];
const crossingChart = (a: number, r: number, s: number, m: number, n: number): Chart => ({
  kind: "curve",
  points: samples(r - 1, s + 1, 60, (x) => a * (x - r) * (x - s) + m * x + n),
  comparison: samples(r - 1, s + 1, 2, (x) => m * x + n),
  description: `A solid parabola that opens ${a > 0 ? "upward" : "downward"} and a dashed line. They meet at two points. The question gives their equations.`,
});
const TABLE = "Make a table of values for each equation. Use the same x-values in the two tables.";

const systemGraphs = rotate(
  (i) => {
    const h = at([0, 1, -2, 3, 0, -1, 2, -3, 4, 0, 1, -4], i);
    const v = at([-4, -3, 1, -5, 2, -9, 0, -2, -1, -7, 3, -6], i);
    const m = at([1, 2, 3, 2, 1, 3, 2, 1, 3, 3, 1, 2], i);
    const a = i % 4 === 3 ? -1 : 1;
    return q(
      `Graph y = ${poly(a, -2 * a * h, a * h * h + v)} and y = ${num(v + a * m * m)} on the same grid. Give the vertex of the parabola. Then give the x-coordinates of the two solutions of the system.`,
      [
        ["x-coordinate of the vertex", h],
        ["y-coordinate of the vertex", v],
        ["Smaller x-coordinate of a solution", h - m],
        ["Larger x-coordinate of a solution", h + m],
      ],
      "Find the axis of symmetry first. The second equation is a horizontal line.",
    );
  },
  (i) => {
    const r = at([-1, 0, -2, 1, -3, -2], i);
    const s = r + at([3, 2, 4, 3, 2, 3, 4], i);
    const m = at([1, -1, 2, -2, 1], i);
    const n = at([1, 3, -1, 2, 0, -2, 4], i);
    return q(
      `The graph shows y = ${through(1, r, s, m, n)} as a solid curve and y = ${line(m, n)} as a dashed line. Read the two intersection points. Check each point in the two equations.`,
      crossings(r, s, m, n),
      "Find the points that are on the curve and on the line. A solution has two coordinates.",
      crossingChart(1, r, s, m, n),
    );
  },
  (i) => {
    const r = at([-1, 0, -3, -2, 1, -4], i);
    const s = r + at([4, 1, 3, 5, 2], i);
    const m = at([2, -1, 1, -2, 3, -3, 1], i);
    const n = at([1, 4, -2, 3, -5, 2], i + 1);
    return q(
      `Graph y = ${through(1, r, s, m, n)} and y = ${line(m, n)} on the same grid. Give the coordinates of the two intersections.`,
      crossings(r, s, m, n),
      TABLE,
    );
  },
  (i) => {
    const h = at([2, -1, 3, -2, 1, -3, 4, 0, 5, -4, 6, -5], i);
    const v = at([1, 4, -2, 3, -5, 2, -1, 6, -3, 5, 0, -6], i);
    const a = i % 2 ? -1 : 1;
    const shifts = at(
      [
        [-3, 0, 4],
        [2, -2, 0],
        [0, 3, -1],
      ],
      i,
    );
    return q(
      `Graph y = ${poly(a, -2 * a * h, a * h * h + v)}. On the same grid, draw the lines y = ${shifts.map((d) => num(v + d)).join(", y = ")}. Find how many points each line has in common with the parabola.`,
      [
        ...shifts.map((d): Field => [
          `Number of common points with y = ${num(v + d)}`,
          1 + Math.sign(a * d),
        ]),
        ["x-coordinate of the point where one line only touches the parabola", h],
      ],
      "Find the vertex first. Then decide if the parabola opens upward or downward.",
    );
  },
  (i) => {
    const r = at([-2, -1, 0, -3, 1], i);
    const s = r + at([2, 3, 4, 3], i);
    const m = at([1, -1, 2, 0, -2, 1, 0], i);
    const n = at([2, 5, 1, 3, 4, -1], i);
    return q(
      `The graph shows y = ${through(-1, r, s, m, n)} as a solid curve and y = ${line(m, n)} as a dashed line. Read the two solutions of the system. Check each solution in the two equations.`,
      crossings(r, s, m, n),
      "Each solution is a point on the curve and on the line. Put its x-coordinate in the two equations.",
      crossingChart(-1, r, s, m, n),
    );
  },
);

// ---------- 720: line and parabola by algebra ----------

const pairFields = (r: number, s: number, m: number, n: number): Field[] => [
  ["Smaller x-value", r],
  ["y-value for the smaller x-value", m * r + n],
  ["Larger x-value", s],
  ["y-value for the larger x-value", m * s + n],
];

const systemAlgebra = rotate(
  (i) => {
    const r = at([-1, 2, -4, 1, -3, 0, -6, 3], i);
    const s = r + at([6, 1, 9, 4, 7], i);
    const m = at([1, -1, 3, -2, 2, -4, 5], i);
    const n = at([5, -1, 2, 7, -3, -6], i);
    return q(
      `Solve the system by substitution: y = ${through(1, r, s, m, n)} and y = ${line(m, n)}.`,
      pairFields(r, s, m, n),
      "The two expressions are equal to y. Set them equal to each other. Then get 0 on one side.",
    );
  },
  (i) => {
    const r = at([2, -3, -1, 1, -5, 0], i);
    const s = r + at([1, 5, 3, 6, 2, 8, 4], i);
    const m = at([-1, 2, -3, 1, -2, 4], i);
    const n = at([-1, 4, 6, -2, 3], i);
    const text =
      m < 0
        ? `${sum([-m, "x"], [1, "y"])} = ${num(n)}`
        : `${sum([m, "x"], [-1, "y"])} = ${num(-n)}`;
    return q(
      `Solve the system algebraically: y = ${through(1, r, s, m, n)} and ${text}.`,
      pairFields(r, s, m, n),
      "Solve the linear equation for y. Then substitute the result in the quadratic equation.",
    );
  },
  (i) => {
    // x² + Bx + C = 0 has 0, 1 or 2 real solutions.
    const h = at([1, -2, 3, 2, 4, -1, -3, 5, 0], i);
    const [B, C] = [-2 * h + 0, h * h + at([3, 0, -5, 2, 0, -7], i)];
    const m = at([2, -1, 3, -4, 1], i);
    const n = at([-3, 5, 1, -2, 6, 4, -7], i);
    return q(
      `Use algebra to find how many solutions this system has: y = ${poly(1, B + m, C + n)} and y = ${line(m, n)}. First write one equation in the form x² + Bx + C = 0.`,
      [
        ["B", B],
        ["C", C],
        ["Number of solutions of the system (0, 1 or 2)", 1 - Math.sign(C - h * h)],
      ],
      "Substitute for y and move all terms to one side. Then use the discriminant.",
    );
  },
  (i) => {
    const r = at([-2, 1, -5, 3, -1, 0, -4], i);
    const s = r + at([5, 3, 8, 2, 7, 10], i);
    const m = at([1, 4, -2, 3, -1], i);
    const n = at([3, -4, 6, 1, -5, 8, 2], i);
    const b = m - r - s;
    return q(
      `Solve the system by elimination: ${sum([1, "x²"], [b, "x"], [-1, "y"])} = ${num(-r * s - n)} and ${sum([m, "x"], [-1, "y"])} = ${num(-n)}.`,
      pairFields(r, s, m, n),
      "The two equations have the same y-term. Subtract the second equation from the first equation.",
    );
  },
  (i) => {
    const a = at([2, -1, 3, -2], i);
    const r = at([-1, 2, 0, -3, 1], i);
    const s = r + at([2, 4, 1, 5, 3, 6], i);
    const m = at([1, -2, 4, 3, -1, 2, -3], i);
    const n = at([4, 1, -3, 6, -2], i);
    return q(
      `Solve the system algebraically: y = ${through(a, r, s, m, n)} and y = ${line(m, n)}.`,
      pairFields(r, s, m, n),
      `Set the two expressions for y equal. Get 0 on one side. Then divide each term by ${num(a)}.`,
    );
  },
);

// ---------- 721: line and parabola in context ----------

const HILL = [
  "The ball starts at this point",
  "The ball lands on the hill at this point",
  "The ball is at its greatest height at this point",
];
const COMPARE = [
  "The revenue is greater than the cost",
  "The cost is greater than the revenue",
  "The revenue is equal to the cost",
];
const CEILING = [
  "The ball does not reach this height",
  "The ball only touches this height, at its highest point",
  "The ball passes this height on the way up and on the way down",
];

const systemContexts = rotate(
  (i) => {
    const a = at([1, 0.5, 2, 1], i);
    const x = at([6, 8, 3, 5, 9, 12, 4, 7, 10, 14, 2, 8], i);
    const m = at([2, 1, 3, 0.5, 1.5], i);
    return q(
      `A ball starts at the bottom of a hill. Its path is y = ${sum([-a, "x²"], [m + a * x, "x"])}. The hill is the line y = ${sum([m, "x"])}. Here x is the horizontal distance and y is the height, in meters. Find where the ball lands on the hill. Then explain the solution of the system ${i % 2 ? "at (0, 0)" : "that has the larger x-value"}.`,
      [
        ["Horizontal distance of the landing point (m)", x],
        ["Height of the landing point (m)", m * x],
        oneOf("Meaning of the solution that the question names", HILL[i % 2 ? 0 : 1], HILL),
      ],
      "At each solution, the path and the hill have the same height. Set the two expressions for y equal.",
    );
  },
  (i) => {
    const a = i % 2 ? 5 : 16;
    const [t1, t2] = at(
      [
        [1, 2],
        [1.5, 4],
        [0.5, 1.5],
        [2, 3],
        [1, 3],
        [3, 5],
      ],
      i,
    );
    const m = at([4, 2, 6, 3, 8], i);
    const n = a * t1 * t2 + 3 + ((i * 5) % 13);
    const u = i % 2 ? "meters" : "feet";
    return q(
      `After t seconds, a ball has a height of ${poly(-a, m + a * (t1 + t2), n - a * t1 * t2, "t")} ${u}. A drone has a height of ${line(m, n, "t")} ${u}. Find the two times when the ball and the drone have the same height.`,
      [
        ["Earlier time (seconds)", t1],
        ["Later time (seconds)", t2],
        [`Height of the ball and the drone at the later time (${u})`, m * t2 + n],
      ],
      `Set the two heights equal. Get 0 on one side. Then divide each term by ${num(-a)}.`,
    );
  },
  (i) => {
    const a = at([1, 2, 0.5], Math.floor(i / 3) + i);
    const r = at([10, 20, 6, 12, 8], i);
    const s = r + at([20, 30, 14, 40], i);
    const m = at([4, 5, 3, 6, 2], i + 1);
    const N = [r + 4, i % 2 ? s + 6 : r - 4, i % 2 ? s : r][i % 3];
    return q(
      `A shop makes n lamps. The revenue is R(n) = ${sum([-a, "n²"], [m + a * (r + s), "n"])} dollars. The cost is C(n) = ${line(m, a * r * s, "n")} dollars. At a break-even point, the revenue is equal to the cost. Find the two break-even points. Then compare the revenue and the cost for ${N} lamps.`,
      [
        ["Smaller break-even number of lamps", r],
        ["Larger break-even number of lamps", s],
        ["Cost at the smaller break-even number (dollars)", m * r + a * r * s],
        oneOf(`Meaning of the model at n = ${N}`, COMPARE[i % 3], COMPARE),
      ],
      "Set R(n) equal to C(n). After you solve, find which graph is higher at the given number of lamps.",
    );
  },
  (i) => {
    const feet = i % 2 === 0;
    const a = feet ? 16 : 5;
    const p = at([1, 0.5, 2, 1.5], i);
    const s = 3 + ((i * 2) % 5);
    // Height of the line minus the greatest height: above, equal and below.
    const H = tidy(a * p * p + s + at([5, 0, feet ? -4 : -1.25], i));
    const u = feet ? "feet" : "meters";
    const place = at(["A wire", "A balloon", "The top of a tree"], i + Math.floor(i / 3));
    return q(
      `The height of a ball after t seconds is h(t) = ${poly(-a, 2 * a * p, s, "t")} ${u}. ${place} is at y = ${num(H)} ${u}. Write the system as one equation ${a}t² − ${num(2 * a * p)}t + c = 0. Use it to decide what the ball does.`,
      [
        ["c", H - s],
        ["Number of real solutions (0, 1 or 2)", i % 3],
        oneOf("Meaning in this model", CEILING[i % 3], CEILING),
      ],
      "Set h(t) equal to the height of the line. Then find how many real solutions the equation has.",
    );
  },
  (i) => {
    const a = at([2, 1, 3, 1.5], i);
    const t = at([6, 10, 5, 8, 9, 12, 7], i);
    const back = at([2, 4, 1, 6, 3], i);
    return q(
      `At time 0, a truck is ${num(a * t * back)} feet in front of a motorcycle. The motorcycle starts from rest. After x seconds, the motorcycle is at y = ${sum([a, "x²"])} feet. The truck is at y = ${line(a * (t - back), a * t * back)} feet. Find when the motorcycle reaches the truck.`,
      [
        ["Time when the motorcycle reaches the truck (seconds)", t],
        ["Distance of the motorcycle from its start at this time (feet)", a * t * t],
        ["Solution of the equation that has no meaning here", -back],
      ],
      "Set the two positions equal. The equation has two solutions. Time starts at 0.",
    );
  },
);

// ---------- 722: linear, quadratic or exponential ----------

const MODELS = ["Linear", "Quadratic", "Exponential"] as const;
type Model = (typeof MODELS)[number];
/** The outputs at steps 0, 1, 2 and so on, and the constant number of the pattern. */
const pattern = (type: Model, j: number, count = 5) => {
  const steps = Array.from({ length: count }, (_, k) => k);
  if (type === "Linear") {
    const [s, d] = [at([3, 20, -4, 50, 7, 1], j), at([4, -3, 5, -6, 2.5, 7, -2], j)];
    return { ys: steps.map((k) => s + d * k), key: d };
  }
  if (type === "Quadratic") {
    const [a, b, c] = [
      at([2, -1, 3, 1, -2, 4], j),
      at([1, 9, -3, 2, 12, 0, 5], j),
      at([3, 2, 5, -1, 4], j),
    ];
    return { ys: steps.map((k) => a * k * k + b * k + c), key: 2 * a };
  }
  const [s, r] = [at([2, 48, 5, 80, 1, 16, 3], j), at([3, 0.5, 2, 0.5, 4, 1.5], j)];
  return { ys: steps.map((k) => s * r ** k), key: r };
};
const table = (xs: number[], ys: number[]) => xs.map((x, k) => pt(x, ys[k])).join(", ");
const TYPE = "Best type of model";
const PATTERN_HINT =
  "Find the first differences. Then find the second differences and the ratios of consecutive y-values. Look for a constant number that is not 0.";

const modelType = rotate(
  (i) => {
    const type = MODELS[i % 3];
    const { ys, key } = pattern(type, i);
    const x0 = at([0, 1, -2, 0, 3], i);
    return q(
      `A table gives the points ${table(
        ys.map((_, k) => x0 + k),
        ys,
      )}. Use differences and ratios to select a model.`,
      [
        oneOf(TYPE, type, MODELS),
        ["Constant first difference, second difference or ratio that shows this model", key],
      ],
      PATTERN_HINT,
    );
  },
  (i) => {
    const type = MODELS[(i + 1) % 3];
    const { ys, key } = pattern(type, i + 5);
    const step = at([2, 5, 10, 3], i);
    return q(
      `The x-values of this table have equal steps of ${step}. The points are ${table(
        ys.map((_, k) => k * step),
        ys,
      )}. Use differences and ratios of the y-values to select a model.`,
      [
        oneOf(TYPE, type, MODELS),
        ["Constant first difference, second difference or ratio that shows this model", key],
      ],
      PATTERN_HINT,
    );
  },
  (i) => {
    const type = MODELS[(i + 2) % 3];
    const j = Math.floor(i / 3);
    const noise = at(
      [
        [0, 0.1, -0.1, 0, 0.1],
        [0.1, 0, 0.1, -0.1, 0],
      ],
      i,
    );
    const [start, slope] = at(
      [
        [12, 6],
        [4, 5],
        [40, -7],
        [30, -4],
      ],
      j,
    );
    const { f, key } = {
      Linear: { f: (k: number) => start + slope * k, key: slope },
      Quadratic: { f: (k: number) => (2 + j) * k * k + (3 - j) * k + 10, key: 4 + 2 * j },
      Exponential: { f: (k: number) => (30 + 10 * j) * (2 + (j % 3)) ** k, key: 2 + (j % 3) },
    }[type];
    return q(
      `Measured data has small errors. A scientist records the points ${table(
        noise.map((_, k) => k),
        noise.map((e, k) => f(k) + e),
      )}. Use differences and ratios to select the best model.`,
      [
        oneOf(TYPE, type, MODELS),
        [
          "Nearly constant first difference, second difference or ratio, to the nearest whole number",
          key,
        ],
      ],
      "Look for differences or ratios that are almost equal. Compare all three patterns before you decide.",
    );
  },
  (i) => {
    const order = [
      [0, 1, 2],
      [1, 2, 0],
      [2, 0, 1],
      [0, 2, 1],
      [2, 1, 0],
      [1, 0, 2],
    ][i % 6].map((k) => MODELS[k]);
    const sets = order.map((type, k) => pattern(type, i + k, 4));
    const letters = ["Table A", "Table B", "Table C"];
    return q(
      `Three tables use x = 0, 1, 2, 3. ${sets.map((s, k) => `${letters[k]} has y = ${s.ys.map(num).join(", ")}.`).join(" ")} One table is linear, one is quadratic and one is exponential.`,
      [
        ...MODELS.map((m) => oneOf(`${m} table`, letters[order.indexOf(m)], letters)),
        ["Constant second difference of the quadratic table", sets[order.indexOf("Quadratic")].key],
      ],
      "Check the first differences of each table. For the other tables, compare the second differences and the ratios.",
    );
  },
  (i) => {
    const type = MODELS[i % 3];
    const { ys, key } = pattern(type, i + 9);
    const next = {
      Linear: ys[4] + key,
      Quadratic: ys[4] + (ys[4] - ys[3]) + key,
      Exponential: ys[4] * key,
    }[type];
    return q(
      `${at(["A sensor records a value y after x minutes.", "A scientist records a quantity y on day x."], i)} The points (x, y) are ${table(
        ys.map((_, k) => k),
        ys,
      )}. Select a model. Then continue its pattern to find y at x = 5.`,
      [oneOf(TYPE, type, MODELS), ["y at x = 5", next]],
      `${PATTERN_HINT} Then use that number for one more step.`,
    );
  },
);

// ---------- 723: equations from differences and ratios ----------

const quadraticFields = (a: number, b: number, c: number): Field[] => [
  ["a", a],
  ["b", b],
  ["c", c],
];

const modelEquation = rotate(
  (i) => {
    const a = at([3, 2, -1, 1, -2, 4, 0.5, -3], i);
    const b = at([2, 1, 5, -4, 0, -3, 1.5], i);
    const c = at([1, 3, -2, 6, 10], i);
    const ys = [0, 1, 2, 3].map((x) => a * x * x + b * x + c);
    return q(
      `For x = 0, 1, 2, 3, the y-values are ${ys.map(num).join(", ")}. A quadratic function fits the data. Write its equation in the form y = ax² + bx + c.`,
      quadraticFields(a, b, c),
      "For x-steps of 1, the second difference is 2a. The y-value at x = 0 gives c. Then use one more point.",
    );
  },
  (i) => {
    const type = MODELS[(i + 1) % 3];
    const j = Math.floor(i / 3);
    const f = {
      Linear: (x: number) => at([7, -3, 12, 5, -8], j) * x + at([4, 60, -5, 21, 90], j),
      Quadratic: (x: number) =>
        at([2, -1, 3, 5, -2], j) * x * x + at([1, 10, -4, 2, 20], j) * x + at([3, 5, 8, -6, 1], j),
      Exponential: (x: number) => at([4, 320, 2, 5, 64], j) * at([2, 0.5, 3, 2, 1.5], j) ** x,
    }[type];
    const [a, b] = {
      Linear: [f(1) - f(0), f(0)],
      Quadratic: [(f(2) - 2 * f(1) + f(0)) / 2, (4 * f(1) - f(2) - 3 * f(0)) / 2],
      Exponential: [f(0), f(1) / f(0)],
    }[type];
    const goal = at([6, 8, 7], j);
    const last = type === "Exponential" ? at([7, 5, 6, 8, 4], j) : goal;
    return q(
      `A table gives the points ${table([0, 1, 2, 3], [0, 1, 2, 3].map(f))}. Use differences and ratios to select a model. Write its equation in the form y = ax + b, y = a · bˣ or y = ax² + bx + c. Then use the equation to predict y at x = ${last}.`,
      [
        oneOf(TYPE, type, MODELS),
        ["a in your equation", a],
        ["b in your equation", b],
        [`Predicted y at x = ${last}`, f(last)],
      ],
      "Select the model first. A linear or exponential equation uses the y-value at x = 0 and the constant number. A quadratic equation needs a, b and c.",
    );
  },
  (i) => {
    const feet = i % 2 === 0;
    const a = feet ? -16 : -5;
    const b = feet ? 80 + 8 * ((i * 3) % 8) : 25 + ((i * 3) % 14);
    const c = (i * 7) % 11;
    const h = (t: number) => a * t * t + b * t + c;
    const u = feet ? "feet" : "meters";
    return q(
      `At t = 0, 1, 2, 3 seconds, the height of a rocket is ${[0, 1, 2, 3].map((t) => num(h(t))).join(", ")} ${u}. Write a quadratic model h(t) = at² + bt + c. Then predict the height at t = 4.`,
      [...quadraticFields(a, b, c), [`Height at t = 4 (${u})`, h(4)]],
      "Find the second difference of the heights first. It is 2a.",
    );
  },
  (i) => {
    const a = at([1, 2, -1, 3, -2, 1.5, 4], i);
    const b = at([3, -5, 8, 0, -1, 2], i);
    const c = at([2, 7, -3, -8, 5, 4, -1, 9], i);
    const x0 = i % 3 === 2 ? 2 : 1;
    const xs = [0, 1, 2, 3].map((k) => x0 + k);
    return q(
      `A quadratic function goes through the points ${table(
        xs,
        xs.map((x) => a * x * x + b * x + c),
      )}. The table does not show x = 0. Write the equation in the form y = ax² + bx + c.`,
      quadraticFields(a, b, c),
      "The second difference is constant. Use it to continue the first differences to the left until x = 0.",
    );
  },
);

// ---------- 726: sums and differences of functions ----------

const X2 = "Coefficient of x²";
const X1 = "Coefficient of x";
const X0 = "Constant term";
const three = ([a, b, c]: number[]): Field[] => [
  [X2, a],
  [X1, b],
  [X0, c],
];

const addFunctions = rotate(
  (i) => {
    const f = [at([4, 2, 7, 3], i), at([-3, 5, -8, 1, -6], i), at([2, -9, 4, -1, 6, -5], i)];
    const g = [at([1, 5, 3, 2], i + 1), at([5, -7, 2, 9], i), at([-6, 3, 8, -2, 10], i)];
    return q(
      `Let f(x) = ${poly(f[0], f[1], f[2])} and g(x) = ${poly(g[0], g[1], g[2])}. Find (f + g)(x).`,
      three(f.map((v, k) => v + g[k])),
      "Write f(x) + g(x). Then combine the like terms.",
    );
  },
  (i) => {
    const f = [at([1, 3, 6, 2], i), at([4, -5, 7, -2, 3], i), at([-8, 1, -3, 5, 9, -4], i)];
    const g = [at([5, 2, -4, 9], i + 1), at([-6, 2, -1, 8], i), at([7, -10, 3, -5, 6], i)];
    return q(
      `Let f(x) = ${poly(f[0], f[1], f[2])} and g(x) = ${poly(g[0], g[1], g[2])}. Find (f − g)(x).`,
      three(f.map((v, k) => v - g[k])),
      "Put g(x) in parentheses. The subtraction changes the sign of each term of g(x).",
    );
  },
  (i) => {
    const f = [0, at([1, -2, 5, 3], i), at([-9, 4, 6, -7, 2], i)];
    const g = [at([3, -2, 1, 4, -5], i), at([-2, 6, -7, 3], i), at([5, -1, -8, 10, 7, 12], i)];
    const h = [0, at([-6, 3, -4, 7, 2], i), 0];
    const sumFirst = i % 2 === 0;
    return q(
      `Let f(x) = ${poly(f[0], f[1], f[2])}, g(x) = ${poly(g[0], g[1], g[2])} and h(x) = ${sum([h[1], "x"])}. Find ${sumFirst ? "(g − h)(x) + f(x)" : "(f + h)(x) − g(x)"}.`,
      three(f.map((v, k) => (sumFirst ? g[k] - h[k] + v : v + h[k] - g[k]))),
      "Do the operation in the parentheses first. Watch the sign of each term that you subtract.",
    );
  },
  (i) => {
    const f = [at([2, -1, 4, 3, -5], i), at([0, 3, -6, 5], i), at([-7, 1, 0, 2], i), i - 5 || 6];
    const g = [0, at([4, -8, 5, -3], i + 1), at([-2, 9, -5, 6, 3], i), at([8, -4, 1, -9], i)];
    const cubic = ([a, b, c, d]: number[]) => sum([a, "x³"], [b, "x²"], [c, "x"], [d, ""]);
    const minus = i % 3 > 0;
    return q(
      `Let f(x) = ${cubic(f)} and g(x) = ${cubic(g)}. Find (${minus ? "g − f" : "f + g"})(x).`,
      [
        ["Coefficient of x³", minus ? -f[0] : f[0]],
        ...three([1, 2, 3].map((k) => (minus ? g[k] - f[k] : f[k] + g[k]))),
      ],
      "Write 0 for the coefficient of a term that is missing. Then line up the like terms.",
    );
  },
  (i) => {
    const f = [at([3, 1, -2, 5], i), 0, at([4, -6, 9, 1, -3], i)];
    const g = [at([-1, 4, 6], i), at([7, -5, 2, 8], i), at([-2, 3, 5, -8, 11], i)];
    const m = at([2, 3, 4, 5, 2, 3], i);
    const minus = i % 2 === 1;
    return q(
      `Let f(x) = ${sum([f[2], ""], [f[0], "x²"])} and g(x) = ${sum([g[1], "x"], [g[2], ""], [g[0], "x²"])}. Let h(x) = ${m}f(x) ${minus ? "−" : "+"} g(x). Find h(x).`,
      three(f.map((v, k) => m * v + (minus ? -g[k] : g[k]))),
      `Multiply each term of f(x) by ${m} first. The terms are not in standard order.`,
    );
  },
);

// ---------- 727: products of functions in context ----------

const multiplyFunctions = rotate(
  (i) => {
    const W = at([12, 10, 16, 14, 18, 8], i);
    const L = W + at([8, 5, 4, 10, 6], i);
    const x = at([1.5, 2, 1, 2.5, 3], i);
    const u = at(["inch", "centimeter"], i);
    return q(
      `Cut a square of side x ${u}${i % 2 ? "s" : "es"} from each corner of a ${L}-${u} by ${W}-${u} sheet. Fold up the sides to make an open box. Write functions for the length and the width of the base. Multiply them to get the area A(x) = 4x² + bx + c.`,
      [
        ["b", -2 * (L + W)],
        ["c", L * W],
        ["The side x must be positive and less than", W / 2],
        [
          `Area of the base when x = ${x} (square ${u}${i % 2 ? "s" : "es"})`,
          (L - 2 * x) * (W - 2 * x),
        ],
      ],
      "Each side of the sheet loses x at the two ends. For the limit, the length and the width must be positive.",
    );
  },
  (i) => {
    const p = 5 + ((i * 3) % 11);
    const k = at([2, 5, 4, 3], i);
    const n = k * (12 + ((i * 5) % 14));
    const x = 2 + (i % 4);
    const change = i % 2 === 1;
    const R = (v: number) => (p + v) * (n - k * v);
    const options = [
      `The total revenue in dollars after ${x} increases`,
      `The change in total revenue in dollars after ${x} increases`,
      `The revenue in dollars from one ticket after ${x} increases`,
      `The total revenue in dollars when a ticket costs $${x}`,
    ];
    return q(
      `After x price increases, one ticket costs p(x) = ${p} + x dollars. A theater then sells n(x) = ${n} − ${k}x tickets. Multiply the functions to get the revenue R(x) = ${num(-k)}x² + bx + c.`,
      [
        ["b", n - k * p],
        ["c", p * n],
        ["Greatest x-value that does not give a negative number of tickets", n / k],
        [change ? `R(${x}) − R(0)` : `R(${x})`, change ? R(x) - R(0) : R(x)],
        oneOf(
          `Meaning of ${change ? `R(${x}) − R(0)` : `R(${x})`}`,
          options[change ? 1 : 0],
          options,
        ),
      ],
      "Multiply each term of p(x) by each term of n(x). The price for one ticket times the number of tickets gives dollars.",
    );
  },
  (i) => {
    const [a, m] = [4 + ((i * 3) % 9), 1 + (i % 3)];
    const [b, n] = [3 + ((i * 5) % 8), 1 + ((i + Math.floor(i / 3)) % 4)];
    const t = 2 + ((i * 2) % 5);
    const [l, w] = [a + m * t, b + n * t];
    const options = [
      `The area of the garden after ${t} years, in square meters`,
      `The increase in the area during ${t} years, in square meters`,
      `The distance around the garden after ${t} years, in meters`,
      `The increase in the length during ${t} years, in meters`,
    ];
    const change = i % 2 === 0;
    return q(
      `A rectangular garden grows. After t years its length is ℓ(t) = ${line(m, a, "t")} meters and its width is w(t) = ${line(n, b, "t")} meters. Find the product P(t) = ℓ(t) · w(t).`,
      [
        ["Coefficient of t²", m * n],
        ["Coefficient of t", m * b + n * a],
        ["Constant term", a * b],
        [change ? `P(${t}) − P(0)` : `P(${t})`, change ? l * w - a * b : l * w],
        oneOf(
          `Meaning of ${change ? `P(${t}) − P(0)` : `P(${t})`}`,
          options[change ? 1 : 0],
          options,
        ),
      ],
      "Use the Distributive Property. Then combine the two t-terms. Think about the unit of meters times meters.",
    );
  },
  (i) => {
    const people = 20 + 5 * ((i * 3) % 7);
    const more = 2 + (i % 4);
    const each = 40 + 10 * ((i * 2) % 5);
    const less = 1 + (i % 3);
    const t = 3 + ((i * 3) % 5);
    const later = at([0, 1, 0, 2], i);
    const options = [
      `The liters that all the people use in one day, ${t} years from now`,
      `The liters that one person uses in one day, ${t} years from now`,
      `The number of people in the town, ${t} years from now`,
    ];
    const names = [`P(${t}) · w(${t})`, `w(${t})`, `P(${t})`];
    const [P, w] = [people + more * t, each - less * t];
    return q(
      `In t years, a town will have P(t) = ${line(more, people, "t")} people. Each person will use w(t) = ${each} − ${less === 1 ? "" : less}t liters of water in one day. Write the product T(t) = P(t) · w(t). Then find ${names[later]} and its meaning.`,
      [
        ["Coefficient of t² in T(t)", -more * less],
        ["Coefficient of t in T(t)", more * each - less * people],
        ["Constant term of T(t)", people * each],
        [`Value of ${names[later]}`, [P * w, w, P][later]],
        oneOf(`Meaning of ${names[later]}`, options[later], options),
      ],
      "Multiply each term of P(t) by each term of w(t). The number of people times the liters for each person gives liters.",
    );
  },
);

// ---------- 728: sums and differences in context ----------

const OPERATIONS = ["f(t) + g(t)", "f(t) − g(t)", "g(t) − f(t)"];

const sumModels = rotate(
  (i) => {
    const price = at([10, 12, 8, 15, 9], i);
    const each = at([4, 5, 3, 6], i);
    const [room, setup] = [at([20, 35, 50, 45, 60, 80], i), at([10, 25, 14, 30], i)];
    const n = at([12, 20, 15, 30, 25, 5, 18], i);
    const item = at(["tickets", "shirts", "calendars"], i);
    return q(
      `A club sells n ${item} at $${price} each. The room costs $${room}. Printing costs $${setup} plus $${each} for each item. Add the expense functions to get the total cost C(n). Then subtract C(n) from the revenue to get the profit P(n).`,
      [
        ["Coefficient of n in C(n)", each],
        ["Constant term of C(n)", room + setup],
        ["Coefficient of n in P(n)", price - each],
        ["Constant term of P(n)", -room - setup],
        [`P(${n}) (dollars; use a negative number for a loss)`, (price - each) * n - room - setup],
      ],
      "Write one function for each expense and one for the revenue. Subtract the complete cost.",
    );
  },
  (i) => {
    const [c, d] = [at([3, 1, 2, 1], i), at([1, 2, 4, 3, 0.5], i)];
    const [a, b] = [c + at([1, 2, 3, 4, 2], i), d + at([2, 3, 1, 5, 4, 6], i)];
    const t = 2 + (i % 5);
    const place = at(["moving walkway", "river boat", "long conveyor belt"], i);
    return q(
      `During a test, a person walks at f(t) = ${line(a, b, "t")} feet per second. A ${place} moves at g(t) = ${line(c, d, "t")} feet per second. The speed relative to the ground is the sum when they move in the same direction. It is the difference when the person walks in the opposite direction.`,
      [
        ["Same direction: coefficient of t", a + c],
        ["Same direction: constant term", b + d],
        ["Opposite direction: coefficient of t", a - c],
        ["Opposite direction: constant term", b - d],
        [
          `Speed after ${t} seconds in the opposite direction (feet per second)`,
          (a - c) * t + b - d,
        ],
      ],
      "Add the two functions for the same direction. For the opposite direction, subtract g(t) from f(t).",
    );
  },
  (i) => {
    const kind = i % 3;
    const t = at([4, 5, 6, 3, 8], i);
    const [ra, rb] = [at([5, 2, 9, 4], i), at([3, 7, 6, 8, 10], i)];
    const b0 = at([80, 120, 95, 140], i);
    // A − B at time t is positive, zero or negative.
    const target = [6 + i, 0, -4 - i][kind];
    const a0 = b0 + (rb - ra) * t + target;
    const who = ["Tank A has more water", "The tanks have equal amounts", "Tank B has more water"];
    return q(
      `Tank A has ${a0} liters of water and gets ${ra} liters each minute. Tank B has ${b0} liters and gets ${rb} liters each minute. Write a function for each tank. Then write D(t) = A(t) − B(t).`,
      [
        ["Coefficient of t in D(t)", ra - rb],
        ["Constant term of D(t)", a0 - b0],
        [`D(${t}) (liters)`, target],
        oneOf(`Meaning of D(${t})`, who[kind], who),
      ],
      "Write each function with its rate and its initial amount. Subtract all of B(t). Then use the sign of the result.",
    );
  },
  (i) => {
    const a = at([1, 2, 0.5, 1, 3], i);
    const p = at([40, 60, 30, 50, 75, 90], i);
    const k = at([8, 12, 5, 10], i);
    const c = at([100, 150, 60, 80, 120, 200, 90], i);
    const n = at([10, 12, 20, 6, 8], i);
    return q(
      `For n bags, a company has a revenue of R(n) = ${sum([p, "n"], [-a, "n²"])} dollars and a cost of C(n) = ${sum([c, ""], [k, "n"])} dollars. Subtract to find the profit P(n). Then find the profit for ${n} bags.`,
      [
        ["Coefficient of n² in P(n)", -a],
        ["Coefficient of n in P(n)", p - k],
        ["Constant term of P(n)", -c],
        [`Profit for ${n} bags (dollars)`, -a * n * n + (p - k) * n - c],
      ],
      "Profit is revenue minus cost. The subtraction changes the sign of each term of C(n).",
    );
  },
  (i) => {
    const kind = i % 3;
    const [a, b] = [at([6, 3, 8, 5], i), at([20, 45, 12, 30, 50], i)];
    const [c, d] = [at([2, 7, 4, 9, 1], i), at([15, 60, 25, 8], i)];
    const ask = [
      "the total money in the two accounts",
      "how much more money Ana has than Ben",
      "how much more money Ben has than Ana",
    ][kind];
    const [m, n] = [
      [a + c, b + d],
      [a - c, b - d],
      [c - a, d - b],
    ][kind];
    return q(
      `After t weeks, Ana has f(t) = ${line(a, b, "t")} dollars and Ben has g(t) = ${line(c, d, "t")} dollars. Write a function for ${ask}. A negative output is possible for a difference.`,
      [
        oneOf("Operation", OPERATIONS[kind], OPERATIONS),
        ["Coefficient of t in the new function", m],
        ["Constant term of the new function", n],
      ],
      "Decide if the question asks for a total or for a difference. For a difference, the order is important.",
    );
  },
);

// ---------- 729: domains of combined functions ----------

const root = (inside: string) => (inside === "x" ? "√x" : `√(${inside})`);
const OPEN = "Some combinations do not accept all real numbers.";

const combinedDomains = rotate(
  (i) => {
    const a = at([0, 1, -2, 3, 0, 4, -5, 2, 0, 6], i);
    const m = at([2, 3, 4, 2, 5], i);
    const least = at([4, 2, -3, 1, 3, 5, 0, -1, 6, 7], i);
    const n = a - m * least;
    const rootFirst = i % 2 === 0;
    const [r, l] = rootFirst ? ["f", "g"] : ["g", "f"];
    return q(
      `Let ${r}(x) = ${root(line(1, -a))} and ${l}(x) = ${line(m, n)}. ${OPEN} Find the least real x-value in each domain.`,
      [
        ["Least x for f(x) · g(x)", a],
        ["Least x for f(g(x))", rootFirst ? least : a],
        ["Least x for g(f(x))", rootFirst ? a : least],
      ],
      "In a composition, start with the inner function. The number under a square root cannot be negative.",
    );
  },
  (i) => {
    const a = at([0, 2, -1, 1, 0, -3, 4, 0, -2, 3], i);
    const m = at([2, 1, 3, 4, 5], i);
    const top = at([5, 7, 2, 3, 1, 6, 8, 4, 10, 9], i);
    const n = a + m * top;
    return q(
      `Let f(x) = ${root(line(1, -a))} and g(x) = ${sum([n, ""], [-m, "x"])}. The domains of f(x) − g(x) and f(g(x)) are different. Find the limit of each domain. Then find f(g(${num(top - m)})).`,
      [
        ["Least x for f(x) − g(x)", a],
        ["Greatest x for f(g(x))", top],
        [`f(g(${num(top - m)}))`, m],
      ],
      "For f(g(x)), write an inequality with g(x) under the square root. Watch the inequality sign when you divide by a negative number.",
    );
  },
  (i) => {
    const [r, s] = at(
      [
        [1, 2],
        [2, 1],
        [3, 1],
        [1, 3],
        [2, 3],
        [3, 2],
        [4, 1],
        [1, 4],
        [2, 4],
        [4, 3],
      ],
      i,
    );
    const x = at([3, 1, 5, 0, -2, 4], i);
    const [low, high] = [x - r * r, x + s * s];
    const op = at(["+", "−", "·"], i);
    const value = op === "+" ? r + s : op === "−" ? r - s : r * s;
    return q(
      `Let f(x) = ${root(line(1, -low))} and g(x) = ${root(sum([high, ""], [-1, "x"]))}. Let h(x) = f(x) ${op} g(x). Find the domain of h. Then find h(${num(x)}).`,
      [
        ["Least x in the domain of h", low],
        ["Greatest x in the domain of h", high],
        [`h(${num(x)})`, value],
      ],
      "An input must be in the domain of f and in the domain of g. Write one inequality for each square root.",
    );
  },
  (i) => {
    const a = at([2, -4, 5, 1, -1, 7, 0, 3, -6, 4], i);
    const b = at([6, -1, 2, 4, 3, -5, 8, -2, 0, 9], i);
    const m = at([2, 3, 1, 4], i);
    return q(
      `Let f(x) = ${root(line(1, -a))} and g(x) = ${root(line(m, -m * b))}. Find the least x-value in the domain of f, of g and of ${i % 2 ? "f − g" : "f + g"}.`,
      [
        ["Least x for f", a],
        ["Least x for g", b],
        [`Least x for ${i % 2 ? "f − g" : "f + g"}`, Math.max(a, b)],
      ],
      "Write an inequality for each square root. The new function needs an output from f and an output from g.",
    );
  },
  (i) => {
    const a = at([3, -2, 5, 1, -4, 7, 2, -1, 6, 4], i);
    const c = at([1, 5, -3, 4, 8, -6], i);
    const s = at([2, 3, 1, 4, 5], i);
    return q(
      `Let f(x) = ${root(line(1, -a))} and g(x) = ${sum([1, "x²"], [c, ""])}. Write g(f(x)) in the form x + k. Then find the domain and one value of g(f(x)).`,
      [
        ["k", c - a],
        ["Least x in the domain of g(f(x))", a],
        [`g(f(${num(a + s * s)}))`, s * s + c],
      ],
      "The rule gets simpler, but the input must still go through f first.",
    );
  },
  (i) => {
    const m = at([2, 4, 5, 3], i);
    const empty = at([4, 1, 3, 2, 5], i);
    const wait = 1 + (i % 3);
    const r = at([m === 4 ? 4 : m, 2 * m, m], i);
    // The reading at time T is r: mT − m·empty − m·wait = r².
    const first = empty + wait;
    const T = first + (r * r) / m;
    return q(
      `A tank holds g(t) = ${m}t − ${m * empty} liters at time t minutes, for t ≥ ${empty}. A sensor changes a volume of v liters to the reading f(v) = √(v − ${m * wait}). The composition f(g(t)) gives the reading at time t.`,
      [
        ["Volume when the sensor first gives a reading (liters)", m * wait],
        ["Least t in the domain of f(g(t)) (minutes)", first],
        [`Reading at t = ${num(T)}`, r],
      ],
      "The sensor uses the volume as its input. Write an inequality for g(t) and solve it for t.",
    );
  },
);

// ---------- 733: verify identities ----------

const [D, P, Q, R, C] = [
  "Distributive Property",
  "Pythagorean identity",
  "Quotient identity",
  "Reciprocal identity",
  "Divide out a common factor",
];
const REASONS = [D, P, Q, R, C];
const EXCLUDED = ["cos θ = 0", "sin θ = 0", "sin θ = 0 or cos θ = 0", "No angle is excluded"];
type Proof = {
  /** The first line is the left side. The last line is the right side. */
  lines: string[];
  reasons: string[];
  excluded: 0 | 1 | 2;
  /** Wrong expressions for line 2 and for line 3. */
  wrong: [string[], string[]];
};
const PROOFS: Proof[] = [
  {
    lines: ["cos²θ + tan²θ · cos²θ", "cos²θ + (sin²θ/cos²θ) · cos²θ", "cos²θ + sin²θ", "1"],
    reasons: [Q, C],
    excluded: 0,
    wrong: [
      [
        "cos²θ + (cos²θ/sin²θ) · cos²θ",
        "cos²θ + (1/cos²θ) · cos²θ",
        "cos²θ + (sin θ/cos θ) · cos²θ",
      ],
      ["cos²θ + 1", "cos²θ − sin²θ", "cos²θ · sin²θ"],
    ],
  },
  {
    lines: ["cos θ · (sec θ − cos θ)", "cos θ · sec θ − cos²θ", "1 − cos²θ", "sin²θ"],
    reasons: [D, R],
    excluded: 0,
    wrong: [
      ["cos θ · sec θ − cos θ", "cos θ · sec θ + cos²θ", "sec θ − cos²θ"],
      ["cos θ − cos²θ", "cos²θ − 1", "1 + cos²θ"],
    ],
  },
  {
    lines: ["cot θ · (cot θ + tan θ)", "cot²θ + cot θ · tan θ", "cot²θ + 1", "csc²θ"],
    reasons: [D, R],
    excluded: 2,
    wrong: [
      ["cot²θ + tan θ", "cot θ + cot θ · tan θ", "cot²θ + tan²θ"],
      ["cot²θ", "cot²θ − 1", "2 cot²θ"],
    ],
  },
  {
    lines: ["sin θ · (csc θ − sin θ)", "sin θ · csc θ − sin²θ", "1 − sin²θ", "cos²θ"],
    reasons: [D, R],
    excluded: 1,
    wrong: [
      ["sin θ · csc θ − sin θ", "csc θ − sin²θ", "sin θ · csc θ + sin²θ"],
      ["1 + sin²θ", "sin θ − sin²θ", "sin²θ − 1"],
    ],
  },
  {
    lines: ["tan θ · (cot θ + tan θ)", "tan θ · cot θ + tan²θ", "1 + tan²θ", "sec²θ"],
    reasons: [D, R],
    excluded: 2,
    wrong: [
      ["cot θ + tan²θ", "tan θ · cot θ + tan θ", "tan²θ · cot θ"],
      ["tan²θ", "1 − tan²θ", "2 tan²θ"],
    ],
  },
  {
    lines: ["sin²θ + cot²θ · sin²θ", "sin²θ + (cos²θ/sin²θ) · sin²θ", "sin²θ + cos²θ", "1"],
    reasons: [Q, C],
    excluded: 1,
    wrong: [
      [
        "sin²θ + (sin²θ/cos²θ) · sin²θ",
        "sin²θ + (1/sin²θ) · sin²θ",
        "sin²θ + (cos θ/sin θ) · sin²θ",
      ],
      ["sin²θ + 1", "sin²θ − cos²θ", "sin²θ · cos²θ"],
    ],
  },
  {
    lines: ["csc θ · cot²θ + csc θ", "csc θ · (cot²θ + 1)", "csc θ · csc²θ", "csc³θ"],
    reasons: [D, P],
    excluded: 1,
    wrong: [
      ["csc θ · cot²θ", "csc²θ · (cot²θ + 1)", "csc θ · (cot²θ + csc θ)"],
      ["csc θ · sec²θ", "csc θ · sin²θ", "csc θ · tan²θ"],
    ],
  },
  {
    lines: ["sec θ · tan²θ + sec θ", "sec θ · (tan²θ + 1)", "sec θ · sec²θ", "sec³θ"],
    reasons: [D, P],
    excluded: 0,
    wrong: [
      ["sec θ · tan²θ", "sec²θ · (tan²θ + 1)", "sec θ · (tan²θ + sec θ)"],
      ["sec θ · csc²θ", "sec θ · cos²θ", "sec θ · cot²θ"],
    ],
  },
  {
    lines: ["(1 − sin²θ) · tan²θ", "cos²θ · tan²θ", "cos²θ · (sin²θ/cos²θ)", "sin²θ"],
    reasons: [P, Q],
    excluded: 0,
    wrong: [
      ["sec²θ · tan²θ", "tan²θ − sin²θ", "sin²θ · tan²θ"],
      ["cos²θ · (cos²θ/sin²θ)", "cos²θ · (1/cos²θ)", "cos²θ · (sin θ/cos θ)"],
    ],
  },
  {
    lines: ["(1 − cos²θ) · cot²θ", "sin²θ · cot²θ", "sin²θ · (cos²θ/sin²θ)", "cos²θ"],
    reasons: [P, Q],
    excluded: 1,
    wrong: [
      ["csc²θ · cot²θ", "cot²θ − cos²θ", "cos²θ · cot²θ"],
      ["sin²θ · (sin²θ/cos²θ)", "sin²θ · (1/sin²θ)", "sin²θ · (cos θ/sin θ)"],
    ],
  },
  {
    lines: ["(sec²θ − 1) · cos²θ", "tan²θ · cos²θ", "(sin²θ/cos²θ) · cos²θ", "sin²θ"],
    reasons: [P, Q],
    excluded: 0,
    wrong: [
      ["cot²θ · cos²θ", "sin²θ · cos²θ", "sec²θ · sin²θ"],
      ["(cos²θ/sin²θ) · cos²θ", "(1/cos²θ) · cos²θ", "(sin θ/cos θ) · cos²θ"],
    ],
  },
  {
    lines: ["(csc²θ − 1) · sin²θ", "cot²θ · sin²θ", "(cos²θ/sin²θ) · sin²θ", "cos²θ"],
    reasons: [P, Q],
    excluded: 1,
    wrong: [
      ["tan²θ · sin²θ", "cos²θ · sin²θ", "csc²θ · cos²θ"],
      ["(sin²θ/cos²θ) · sin²θ", "(1/sin²θ) · sin²θ", "(cos θ/sin θ) · sin²θ"],
    ],
  },
  {
    lines: ["sin²θ · (1 + cot²θ)", "sin²θ · csc²θ", "sin²θ · (1/sin²θ)", "1"],
    reasons: [P, R],
    excluded: 1,
    wrong: [
      ["sin²θ · sec²θ", "sin²θ + cot²θ", "sin²θ · tan²θ"],
      ["sin²θ · (1/cos²θ)", "sin²θ · (1/sin θ)", "sin²θ · cos²θ"],
    ],
  },
  {
    lines: ["cos²θ · (1 + tan²θ)", "cos²θ · sec²θ", "cos²θ · (1/cos²θ)", "1"],
    reasons: [P, R],
    excluded: 0,
    wrong: [
      ["cos²θ · csc²θ", "cos²θ + tan²θ", "cos²θ · cot²θ"],
      ["cos²θ · (1/sin²θ)", "cos²θ · (1/cos θ)", "cos²θ · sin²θ"],
    ],
  },
  {
    lines: ["csc θ · tan θ · cos θ", "csc θ · (sin θ/cos θ) · cos θ", "csc θ · sin θ", "1"],
    reasons: [Q, C],
    excluded: 2,
    wrong: [
      ["csc θ · (cos θ/sin θ) · cos θ", "csc θ · (1/cos θ) · cos θ", "csc θ · (1/sin θ) · cos θ"],
      ["csc θ · cos θ", "csc θ", "csc θ · sin²θ"],
    ],
  },
];
const missingLine = (blank: 1 | 2) => (i: number) => {
  const { lines, reasons, excluded, wrong } = PROOFS[(i * (blank === 1 ? 1 : 2) + blank - 1) % 15];
  const steps = lines
    .map((s, k) => (k === blank ? `Line ${k + 1} is missing.` : `Line ${k + 1}: ${s}.`))
    .join(" ");
  // The order of the options does not show the correct one.
  const others = wrong[blank - 1];
  const place = i % 4;
  const options = [...others.slice(0, place), lines[blank], ...others.slice(place)];
  return q(
    `Verify the identity ${lines[0]} = ${lines[3]}. The work changes only the left side. ${steps} Complete line ${blank + 1}.`,
    [
      oneOf(`Line ${blank + 1}`, lines[blank], options),
      oneOf(`Reason that changes line ${blank} to line ${blank + 1}`, reasons[blank - 1], REASONS),
      oneOf("The original identity excludes each angle with", EXCLUDED[excluded], EXCLUDED),
    ],
    `Find the part that is different in line ${blank} and line ${blank + 2}. A function with a denominator of 0 is not defined.`,
  );
};
const SIX = ["sin θ", "cos θ", "tan θ", "sec θ", "csc θ", "cot θ"];
/** [expression with coefficients, coefficient, function]. */
const simplification = (i: number, a: number, b: number): [string, number, string] =>
  (
    [
      [`${a} tan θ · ${b} cos θ`, a * b, "sin θ"],
      [`${a} csc²θ · tan θ − ${a} tan θ`, a, "cot θ"],
      [`${a} sin θ · ${b} sec θ`, a * b, "tan θ"],
      [`${a} cos θ + ${a} sin θ · tan θ`, a, "sec θ"],
      [`${a} cot θ · ${b} sin θ`, a * b, "cos θ"],
      [`${a} sin θ + ${a} cos θ · cot θ`, a, "csc θ"],
      [`(${a} − ${a} cos²θ) · ${b} csc θ`, a * b, "sin θ"],
      [`${a} cos θ · ${b} csc θ`, a * b, "cot θ"],
      [`(${a} sec²θ − ${a}) · ${b} cot θ`, a * b, "tan θ"],
      [`${a} tan θ · ${b} csc θ`, a * b, "sec θ"],
      [`${a} sec θ − ${a} sin θ · tan θ`, a, "cos θ"],
      [`${a} cot θ · ${b} sec θ`, a * b, "csc θ"],
      [`${a} csc θ − ${a} cos θ · cot θ`, a, "sin θ"],
      [`(${a} − ${a} sin²θ) · ${b} sec θ`, a * b, "cos θ"],
      [`(${a} + ${a} cot²θ) · ${b} sin θ`, a * b, "csc θ"],
    ] as [string, number, string][]
  )[i];
type Sides = (s: number, c: number) => number;
/**
 * [text, left side, right side], with s = sin θ and c = cos θ. The claims 5, 7 and 13 are true
 * at the test angle, but they are not identities.
 */
const CLAIMS: [string, Sides, Sides][] = [
  ["sin²θ/(1 − sin²θ) = tan²θ", (s) => (s * s) / (1 - s * s), (s, c) => (s / c) ** 2],
  ["1 + tan θ = sec θ", (s, c) => 1 + s / c, (_, c) => 1 / c],
  ["sec θ − cos θ = sin θ · tan θ", (_, c) => 1 / c - c, (s, c) => (s * s) / c],
  ["(sin θ + cos θ)² = 1", (s, c) => (s + c) ** 2, () => 1],
  ["cot θ + tan θ = sec θ · csc θ", (s, c) => c / s + s / c, (s, c) => 1 / (s * c)],
  ["csc θ + cot θ = 2", (s, c) => (1 + c) / s, () => 2],
  ["cos²θ − sin²θ = 1 − 2 sin²θ", (s, c) => c * c - s * s, (s) => 1 - 2 * s * s],
  ["12 cot θ = 13 cos θ", (s, c) => (12 * c) / s, (_, c) => 13 * c],
  ["(1 + sin θ)/cos θ = cos θ/(1 − sin θ)", (s, c) => (1 + s) / c, (s, c) => c / (1 - s)],
  ["sec²θ − csc²θ = 1", (s, c) => 1 / (c * c) - 1 / (s * s), () => 1],
  ["csc²θ − 1 = cot²θ", (s) => 1 / (s * s) - 1, (s, c) => (c / s) ** 2],
  ["cot θ · cos θ = sin θ", (s, c) => (c * c) / s, (s) => s],
  ["(1 − cos θ)/sin θ = sin θ/(1 + cos θ)", (s, c) => (1 - c) / s, (s, c) => s / (1 + c)],
  ["3 tan θ = 5 sin θ", (s, c) => (3 * s) / c, (s) => 5 * s],
  ["sin²θ · sec²θ = sec²θ − 1", (s, c) => (s / c) ** 2, (_, c) => 1 / (c * c) - 1],
];

const verifyIdentities = rotate(
  missingLine(1),
  (i) => {
    const [text, k, f] = simplification(i, 2 + (i % 5), 2 + ((i * 2) % 3));
    return q(
      `Simplify ${text}. Write the result as K times one trigonometric function. Use the values of θ for which the expression is defined.`,
      [["K", k], oneOf("Function", f, SIX)],
      "Write each function with sin θ and cos θ. Take out a common factor if there is one. Look for a Pythagorean identity.",
    );
  },
  missingLine(2),
  (i) => {
    const [text, left, right] = CLAIMS[i];
    const [x, y, h] = at(
      [
        [4, 3, 5],
        [3, 4, 5],
        [12, 5, 13],
        [5, 12, 13],
      ],
      i,
    );
    return q(
      `A student says that ${text} is an identity. Test it for an acute angle with sin θ = ${y}/${h} and cos θ = ${x}/${h}. Then use known identities to decide if it is true for each angle in its domain. You can enter a fraction such as 5/19.`,
      [
        ["Value of the left side", left(y / h, x / h)],
        ["Value of the right side", right(y / h, x / h)],
        yes("Is the equation an identity?", i % 2 === 0),
      ],
      "Find the other function values from sin θ and cos θ. Different values disprove an identity. Equal values at one angle do not prove it.",
    );
  },
);

// ---------- 736: identities with angle sums and differences ----------

const VALUES = ["−√3/2", "−√2/2", "−1/2", "1/2", "√2/2", "√3/2"];
const RAD = Math.PI / 180;
const sinOf = (d: number) => Math.sin(d * RAD);
const cosOf = (d: number) => Math.cos(d * RAD);
const exact = (v: number) =>
  VALUES[
    [-Math.sqrt(3) / 2, -Math.SQRT1_2, -0.5, 0.5, Math.SQRT1_2, Math.sqrt(3) / 2].findIndex(
      (x) => Math.abs(x - v) < 1e-9,
    )
  ];
type Wave = "sin" | "cos";
/** The coefficients of cos θ and sin θ in f(d° + oθ). */
const expand = (f: Wave, d: number, o: number) =>
  f === "sin" ? [sinOf(d), o * cosOf(d)] : [cosOf(d), -o * sinOf(d)];
const PARTS = [
  "1",
  "tan A",
  "tan B",
  "cot A",
  "cot B",
  "tan A · tan B",
  "cot A · cot B",
  "cot A · tan B",
  "tan A · cot B",
];

const sumIdentities = rotate(
  (i) => {
    const f: Wave = i % 4 < 2 ? "cos" : "sin";
    const g: Wave = f === "cos" ? "sin" : "cos";
    const d = at([60, 30, 45], i);
    const o = i < 6 ? 1 : -1;
    const good = i % 2 === 0;
    const o2 = good ? -o : o;
    const [left, right] = [expand(f, d, o), expand(g, 90 - d, o2)];
    const op = (v: number) => (v > 0 ? "+" : "−");
    return q(
      `Decide if ${f}(${d}° ${op(o)} θ) = ${g}(${90 - d}° ${op(o2)} θ) is an identity. Expand each side. Write each result as A cos θ + B sin θ.`,
      [
        oneOf("Left side: A", exact(left[0]), VALUES),
        oneOf("Left side: B", exact(left[1]), VALUES),
        oneOf("Right side: A", exact(right[0]), VALUES),
        oneOf("Right side: B", exact(right[1]), VALUES),
        yes("Is the equation an identity?", good),
      ],
      "Use a sum or difference identity on each side. Replace the values at 30°, 45° and 60°. Then compare the coefficients.",
    );
  },
  (i) => {
    const f: Wave = i % 2 ? "cos" : "sin";
    const turn = 1 + (Math.floor(i / 2) % 3);
    const o = i < 6 ? 1 : -1;
    const angle = i % 4 < 2 ? `${90 * turn}°` : ["π/2", "π", "3π/2"][turn - 1];
    const [s, c] = [Math.round(sinOf(90 * turn)), Math.round(cosOf(90 * turn))];
    const [S, K] = f === "sin" ? [c, o * s] : [-o * s, c];
    const results = ["sin θ", "−sin θ", "cos θ", "−cos θ"];
    const result = results[S === 1 ? 0 : S === -1 ? 1 : K === 1 ? 2 : 3];
    return q(
      `Use a ${o > 0 ? "sum" : "difference"} identity to rewrite ${f}(θ ${o > 0 ? "+" : "−"} ${angle}). Write the expansion as A sin θ + B cos θ. Use sin ${angle} = ${num(s)} and cos ${angle} = ${num(c)}. Then complete the identity ${f}(θ ${o > 0 ? "+" : "−"} ${angle}) = ?`,
      [["A", S + 0], ["B", K + 0], oneOf("Right side of the identity", result, results)],
      "Write the identity with two products. Then put in the two given values.",
    );
  },
  (i) => {
    const f: Wave = i % 2 ? "cos" : "sin";
    const p = at([1, 2, 3, 1, 5, 4], i);
    const r = at([1, -2, 3, -1, 2, -3, 4], i);
    const names = f === "sin" ? ["sin A cos B", "cos A sin B"] : ["cos A cos B", "sin A sin B"];
    // f(A + B) and f(A − B) have opposite signs in the second product only.
    const second = (f === "sin" ? 1 : -1) * (p - r);
    const real = [p + r, second];
    const good = i % 4 < 2;
    const claim = good ? real : [second, p + r];
    const named = (values: number[]) => spaced([values[0], names[0]], [values[1], names[1]]);
    return q(
      `Expand ${spaced([p, `${f}(A + B)`], [r, `${f}(A − B)`])} with the sum and difference identities. Combine like terms. Then decide if the expression is equal to ${named(claim)} for all angles A and B.`,
      [
        [`Coefficient of ${names[0]}`, real[0]],
        [`Coefficient of ${names[1]}`, real[1]],
        yes("Is it equal for all angles A and B?", good),
      ],
      "Write each expansion in parentheses. Multiply each product by the coefficient in front. Then combine like terms.",
    );
  },
  (i) => {
    const a = [45, 135, 225, 315][i % 4];
    const t = a === 45 || a === 225 ? 1 : -1;
    const kind = Math.floor(i / 4);
    const [text, p, k, r] = [
      [`tan(${a}° + θ)`, t, 1, -t],
      [`tan(${a}° − θ)`, t, -1, t],
      [`tan(θ − ${a}°)`, -t, 1, t],
    ][kind] as [string, number, number, number];
    return q(
      `Verify an identity of the form ${text} = (P + Q tan θ)/(1 + R tan θ).${a > 90 ? ` Use tan ${a}° = ${num(t)}.` : ""} Find P, Q and R.`,
      [
        ["P", p],
        ["Q", k],
        ["R", r],
      ],
      "Use the sum or difference identity for tangent. Compare the signs in the numerator and in the denominator.",
    );
  },
  (i) => {
    const f: Wave = i % 2 ? "cos" : "sin";
    const o = [1, -1, -1, 1][i % 4];
    const den = [
      ["cos A · cos B", ["tan A", "tan B"], ["1", "tan A · tan B"]],
      ["sin A · sin B", ["cot B", "cot A"], ["cot A · cot B", "1"]],
      ["sin A · cos B", ["1", "cot A · tan B"], ["cot A", "tan B"]],
      ["cos A · sin B", ["tan A · cot B", "1"], ["cot B", "tan A"]],
    ][Math.floor(i / 2) % 4] as [string, string[], string[]];
    const [first, second] = f === "sin" ? den[1] : den[2];
    // The last four questions use the other sign.
    const op = i < 8 ? o : -o;
    const minus = f === "sin" ? op < 0 : op > 0;
    return q(
      `Verify an identity for ${f}(A ${op > 0 ? "+" : "−"} B)/(${den[0]}). Expand the numerator. Divide each of its two products by the denominator, in the same order as in the standard identity. Simplify each quotient.`,
      [
        oneOf("First quotient", first, PARTS),
        oneOf("Second quotient", second, PARTS),
        oneOf("Sign between the two quotients", minus ? "−" : "+", ["+", "−"]),
      ],
      "Write two fractions with the same denominator. Divide out the common factors. Then use the quotient identities.",
    );
  },
);

// ---------- 738: half-angle identities ----------

const TRIPLES = [
  [3, 4, 5],
  [12, 5, 13],
  [8, 15, 17],
  [24, 7, 25],
  [4, 3, 5],
  [5, 12, 13],
  [15, 8, 17],
  [7, 24, 25],
  [20, 21, 29],
];
const QUADRANTS = ["Quadrant I", "Quadrant II", "Quadrant III", "Quadrant IV"];
const FORMS_2A = ["cos²A − sin²A", "2 cos²A − 1", "1 − 2 sin²A"];
const NESTED = ["√(2 + √3)/2", "√(2 − √3)/2", "√(2 + √2)/2", "√(2 − √2)/2"];
const NESTED_VALUES = [
  Math.sqrt(2 + Math.sqrt(3)) / 2,
  Math.sqrt(2 - Math.sqrt(3)) / 2,
  Math.sqrt(2 + Math.SQRT2) / 2,
  Math.sqrt(2 - Math.SQRT2) / 2,
];
const HALF_FRACTION = "You can enter a fraction such as −3/19.";

const halfAngles = rotate(
  (i) => {
    const sine = i % 2 === 0;
    const [top, bottom] = at(
      [
        [1, 9],
        [-1, 3],
        [2, 5],
        [-3, 7],
        [1, 4],
        [-5, 8],
        [3, 11],
        [-7, 9],
        [5, 6],
        [-2, 7],
        [4, 13],
        [-9, 10],
        [7, 12],
        [-1, 6],
        [8, 15],
      ],
      i,
    );
    const f = sine ? "sin" : "cos";
    if (i === 14)
      return q(
        `Let cos²(θ/2) = ${ratio(top, bottom)}. Find sin²(θ/2). Then put A = θ/2 in the form of cos 2A that contains sin A and cos A. Use it to find cos θ. ${HALF_FRACTION}`,
        [
          oneOf("Form of cos 2A that you use", FORMS_2A[0], FORMS_2A),
          ["sin²(θ/2)", 1 - top / bottom],
          ["cos θ", (2 * top) / bottom - 1],
        ],
        "The sum of sin²(θ/2) and cos²(θ/2) is 1. When A = θ/2, 2A = θ.",
      );
    const isolated = ["(1 − cos θ)/2", "(1 + cos θ)/2", "(cos θ − 1)/2", "1 − cos θ"];
    return q(
      `Derive the half-angle identity for ${sine ? "sine" : "cosine"}. Start with a form of cos 2A that contains only ${f} A. Put A = θ/2. Then find ${f}²(θ/2) when cos θ = ${ratio(top, bottom)}. ${HALF_FRACTION}`,
      [
        oneOf("Form of cos 2A that you use", FORMS_2A[sine ? 2 : 1], FORMS_2A),
        oneOf("The square that you find, in terms of cos θ", isolated[sine ? 0 : 1], isolated),
        [`${f}²(θ/2) for the given value`, (1 + (sine ? -top : top) / bottom) / 2],
      ],
      `When A = θ/2, 2A = θ. Solve the equation for ${f}²(θ/2). Then put in the value of cos θ.`,
    );
  },
  (i) => {
    // θ/2 has a circle point (±x/h, ±y/h).
    const [x, y, h] = TRIPLES[(i * 2) % 9];
    const turn = i % 4;
    const [from, to] = [180 * turn, 180 * (turn + 1)];
    const top = x * x - y * y;
    return q(
      `Let cos θ = ${ratio(top, h * h)} and ${from}° < θ < ${to}°. Find sin(θ/2) and cos(θ/2) with the half-angle identities. ${HALF_FRACTION}`,
      [
        oneOf("Quadrant of θ/2", QUADRANTS[turn], QUADRANTS),
        ["sin(θ/2)", (turn < 2 ? y : -y) / h],
        ["cos(θ/2)", (turn === 0 || turn === 3 ? x : -x) / h],
      ],
      "Divide each part of the inequality for θ by 2. The quadrant of θ/2 gives the two signs.",
    );
  },
  (i) => {
    const half = at([75, 22.5, 165, 67.5, 105, 157.5, 15, 112.5], i);
    const f: Wave = (i + (i > 7 ? 1 : 0)) % 2 ? "cos" : "sin";
    const v = f === "sin" ? sinOf(half) : cosOf(half);
    const size = NESTED[NESTED_VALUES.findIndex((n) => Math.abs(n - Math.abs(v)) < 1e-9)];
    const full = 2 * half;
    const signs = ["Positive", "Negative"];
    return q(
      `Find the exact value of ${f} ${half}° with a half-angle identity.${full > 90 ? ` Use cos ${full}° = ${exact(cosOf(full))}.` : ""}`,
      [
        ["Angle θ for which θ/2 is the given angle (degrees)", full],
        oneOf(`Sign of ${f} ${half}°`, signs[v > 0 ? 0 : 1], signs),
        oneOf(`${f} ${half}° without its sign`, size, NESTED),
      ],
      "Multiply the given angle by 2. Put the cosine of the result in the identity. Then write one fraction under the square root.",
    );
  },
  (i) => {
    const [x, y, h] = TRIPLES[[0, 1, 2, 3, 8][i % 5]];
    const wide = i % 2 === 1;
    // cos θ = (a² − b²)/h² and sin θ = 2ab/h², with a and b in the order that gives the quadrant.
    const [big, small] = [Math.max(x, y), Math.min(x, y)];
    const [a, b] = wide ? [small, big] : [big, small];
    const cosine = (a * a - b * b) / (h * h);
    const below = i % 4 > 1;
    const quadrant = below
      ? wide
        ? "180° < θ < 270°"
        : "270° < θ < 360°"
      : wide
        ? "90° < θ < 180°"
        : "0° < θ < 90°";
    return q(
      `Let sin θ = ${ratio((below ? -2 : 2) * a * b, h * h)} and ${quadrant}. First find cos θ. Then find sin(θ/2) and cos(θ/2). ${HALF_FRACTION}`,
      [
        ["cos θ", cosine],
        ["sin(θ/2)", b / h],
        ["cos(θ/2)", (below ? -a : a) / h],
      ],
      "Use sin²θ + cos²θ = 1 and the quadrant of θ to find cos θ. Then find the quadrant of θ/2.",
    );
  },
);

// ---------- 739: trigonometric equations on a restricted domain ----------

/** An equation as text and as left side minus right side, for θ in degrees. */
type Equation = [text: string, difference: (d: number) => number];
const tanOf = (d: number) => (Math.abs(cosOf(d)) < 1e-9 ? NaN : Math.tan(d * RAD));
const S3 = Math.sqrt(3);
const S2 = Math.SQRT2;
/** All solutions of these equations are multiples of 7.5°. */
const solutions = (f: (d: number) => number, from: number) =>
  Array.from({ length: 48 }, (_, k) => from + 7.5 * k).filter((d) => Math.abs(f(d)) < 1e-9);
const DOMAINS: [from: number, text: string, radians: boolean][] = [
  [0, "0° ≤ θ < 360°", false],
  [0, "0 ≤ θ < 2π", true],
  [-180, "−180° ≤ θ < 180°", false],
];
const MULTIPLE = "Give each angle as a multiple of π. For example, enter 3/11 for 3π/11.";
const onDomain =
  (equations: () => Equation[], shift: number, hint: string) =>
  (i: number): Question => {
    const [text, f] = equations()[i];
    const [from, domain, radians] = at(DOMAINS, i + shift);
    const found = solutions(f, from);
    const unit = radians ? "multiple of π" : "degrees";
    const value = (d: number) => (radians ? tidy(d) / 180 : d);
    return q(
      `Solve ${text} for ${domain}. Find all the solutions in this interval.${radians ? ` ${MULTIPLE}` : ""}`,
      [
        ["Number of solutions in the interval", found.length],
        [`Smallest solution (${unit})`, value(found[0])],
        [`Largest solution (${unit})`, value(found[found.length - 1])],
      ],
      hint,
    );
  };

const LINEAR = (): Equation[] => [
  ["2 sin θ − √3 = 0", (d) => 2 * sinOf(d) - S3],
  ["2 cos θ + 1 = 0", (d) => 2 * cosOf(d) + 1],
  ["tan θ + 1 = 0", (d) => tanOf(d) + 1],
  ["√2 sin θ + 1 = 0", (d) => S2 * sinOf(d) + 1],
  ["2 cos θ − √3 = 0", (d) => 2 * cosOf(d) - S3],
  ["4 sin θ + 3 = 1", (d) => 4 * sinOf(d) + 2],
  ["√3 tan θ − 1 = 0", (d) => S3 * tanOf(d) - 1],
  ["5 cos θ + √2 = 3 cos θ", (d) => 2 * cosOf(d) + S2],
  ["√3 tan θ + 3 = 0", (d) => S3 * tanOf(d) + 3],
  ["3 sin θ = sin θ + √2", (d) => 2 * sinOf(d) - S2],
];
const QUADRATIC = (): Equation[] => [
  ["2 cos²θ − cos θ − 1 = 0", (d) => 2 * cosOf(d) ** 2 - cosOf(d) - 1],
  ["2 sin²θ + sin θ − 1 = 0", (d) => 2 * sinOf(d) ** 2 + sinOf(d) - 1],
  ["tan²θ − tan θ = 0", (d) => tanOf(d) ** 2 - tanOf(d)],
  ["2 cos²θ + 3 cos θ + 1 = 0", (d) => 2 * cosOf(d) ** 2 + 3 * cosOf(d) + 1],
  ["2 sin²θ − 5 sin θ + 2 = 0", (d) => 2 * sinOf(d) ** 2 - 5 * sinOf(d) + 2],
  ["2 cos²θ = cos θ", (d) => 2 * cosOf(d) ** 2 - cosOf(d)],
  ["2 sin²θ − 3 sin θ + 1 = 0", (d) => 2 * sinOf(d) ** 2 - 3 * sinOf(d) + 1],
  ["2 cos²θ + 7 cos θ + 3 = 0", (d) => 2 * cosOf(d) ** 2 + 7 * cosOf(d) + 3],
  ["2 sin²θ + sin θ = 0", (d) => 2 * sinOf(d) ** 2 + sinOf(d)],
  ["2 cos²θ + cos θ − 1 = 0", (d) => 2 * cosOf(d) ** 2 + cosOf(d) - 1],
];
const DOUBLE = (): Equation[] => [
  ["cos 2θ + 3 cos θ = 1", (d) => cosOf(2 * d) + 3 * cosOf(d) - 1],
  ["cos 2θ = sin θ", (d) => cosOf(2 * d) - sinOf(d)],
  ["sin 2θ = sin θ", (d) => sinOf(2 * d) - sinOf(d)],
  ["cos 2θ + sin θ = 0", (d) => cosOf(2 * d) + sinOf(d)],
  ["sin 2θ = √2 cos θ", (d) => sinOf(2 * d) - S2 * cosOf(d)],
  ["cos 2θ + 3 sin θ = 2", (d) => cosOf(2 * d) + 3 * sinOf(d) - 2],
  ["sin 2θ + cos θ = 0", (d) => sinOf(2 * d) + cosOf(d)],
  ["cos 2θ = cos θ", (d) => cosOf(2 * d) - cosOf(d)],
  ["sin 2θ = √3 sin θ", (d) => sinOf(2 * d) - S3 * sinOf(d)],
  ["cos 2θ + 5 cos θ + 3 = 0", (d) => cosOf(2 * d) + 5 * cosOf(d) + 3],
];
const PYTHAGOREAN = (): Equation[] => [
  ["2 cos²θ + 3 sin θ = 3", (d) => 2 * cosOf(d) ** 2 + 3 * sinOf(d) - 3],
  ["2 sin²θ + cos θ = 1", (d) => 2 * sinOf(d) ** 2 + cosOf(d) - 1],
  ["sec²θ = tan θ + 1", (d) => tanOf(d) ** 2 - tanOf(d)],
  ["2 cos²θ − sin θ = 1", (d) => 2 * cosOf(d) ** 2 - sinOf(d) - 1],
  ["2 sin²θ + 3 cos θ = 3", (d) => 2 * sinOf(d) ** 2 + 3 * cosOf(d) - 3],
  ["2 cos²θ + sin θ = 2", (d) => 2 * cosOf(d) ** 2 + sinOf(d) - 2],
  ["4 sin²θ + 4 cos θ = 5", (d) => 4 * sinOf(d) ** 2 + 4 * cosOf(d) - 5],
  ["2 cos²θ = 1 − sin θ", (d) => 2 * cosOf(d) ** 2 - 1 + sinOf(d)],
  ["2 sin²θ − 3 cos θ = 3", (d) => 2 * sinOf(d) ** 2 - 3 * cosOf(d) - 3],
  ["4 cos²θ + 4 sin θ = 5", (d) => 4 * cosOf(d) ** 2 + 4 * sinOf(d) - 5],
];
const MANY = (): Equation[] => [
  ["tan²θ = 3", (d) => tanOf(d) ** 2 - 3],
  ["2 cos 2θ = 1", (d) => 2 * cosOf(2 * d) - 1],
  ["4 cos²θ = 1", (d) => 4 * cosOf(d) ** 2 - 1],
  ["tan 2θ = 1", (d) => tanOf(2 * d) - 1],
  ["4 sin²θ = 3", (d) => 4 * sinOf(d) ** 2 - 3],
  ["2 sin θ · cos θ = cos θ", (d) => 2 * sinOf(d) * cosOf(d) - cosOf(d)],
  ["2 sin 2θ + √3 = 0", (d) => 2 * sinOf(2 * d) + S3],
  ["tan θ · sin θ = sin θ", (d) => tanOf(d) * sinOf(d) - sinOf(d)],
  ["2 cos²θ = 1", (d) => 2 * cosOf(d) ** 2 - 1],
  ["sin 2θ = 1", (d) => sinOf(2 * d) - 1],
];

const trigEquations = rotate(
  onDomain(
    LINEAR,
    0,
    "Get the trigonometric function alone. Find the reference angle. Then use the sign to find the quadrants.",
  ),
  onDomain(
    QUADRATIC,
    1,
    "Get 0 on one side. Factor the expression as a quadratic in the trigonometric function. Sine and cosine cannot be greater than 1 or less than −1.",
  ),
  onDomain(
    DOUBLE,
    2,
    "Replace the double angle with an identity. Get 0 on one side and factor. Do not divide by an expression that can be 0.",
  ),
  onDomain(
    PYTHAGOREAN,
    0,
    "Use a Pythagorean identity to write the equation with only one trigonometric function. Then factor.",
  ),
  (i) => {
    // c·g(θ) = e + o·h(θ). Squaring gives a quadratic in h.
    const g: Wave = i % 2 ? "cos" : "sin";
    const h: Wave = i % 2 ? "sin" : "cos";
    const strong = i % 4 > 1;
    const c = strong ? S3 : 1;
    const e = i < 4 || i === 9 ? 1 : -1;
    const o = [1, 1, 1, 1, 1, 1, 1, 1, -1, -1][i];
    const of = (f: Wave, d: number) => (f === "sin" ? sinOf(d) : cosOf(d));
    const right = o > 0 ? `${h} θ ${e > 0 ? "+" : "−"} 1` : `${num(e)} − ${h} θ`;
    const [, domain, radians] = DOMAINS[i % 3 === 1 ? 1 : 0];
    const difference = (d: number) => c * of(g, d) - e - o * of(h, d);
    const good = solutions(difference, 0);
    const candidates = solutions((d) => (c * of(g, d)) ** 2 - (e + o * of(h, d)) ** 2, 0);
    const rejected = candidates.filter((d) => !good.includes(d));
    const unit = radians ? "multiple of π" : "degrees";
    const value = (d: number) => (radians ? d / 180 : d);
    return q(
      `Solve ${strong ? "√3 " : ""}${g} θ = ${right} for ${domain}. Square each side of the equation as it is written. Use an identity to get an equation in ${h} θ only. Check each candidate in the original equation.${radians ? ` ${MULTIPLE}` : ""}`,
      [
        [`Smaller solution (${unit})`, value(good[0])],
        [`Larger solution (${unit})`, value(good[1])],
        [`Candidate that you reject (${unit})`, value(rejected[0])],
      ],
      "Squaring can add an angle for which the two sides have opposite signs. Compare the two sides of the original equation.",
    );
  },
  onDomain(
    MANY,
    1,
    "A square root has a positive and a negative value. For an angle of 2θ, find all values of 2θ in two full turns.",
  ),
);

// ---------- 740: check solutions with a graph ----------

/** The angle in units of 1/12 of π, as text in radians. */
const piText = (t: number) => {
  if (t === 0) return "0";
  const g = gcd(t, 12);
  return `${t / g === 1 ? "" : t / g}π${g === 12 ? "" : `/${12 / g}`}`;
};
const list = (items: string[]) => `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
/** Two curves over one full turn. One horizontal unit is step degrees. */
const turnChart = (
  step: number,
  f: (d: number) => number,
  g: (d: number) => number,
  dashed: string,
): Chart => ({
  kind: "curve",
  points: samples(0, 360 / step, 96, (x) => f(x * step)),
  comparison: samples(0, 360 / step, 96, (x) => g(x * step)),
  description: `A solid curve and a dashed ${dashed} from 0° to 360°. The question gives their equations. One unit on the horizontal axis is ${step}°.`,
});

const graphChecks = rotate(
  (i) => {
    const f: Wave = i % 2 ? "sin" : "cos";
    const k = VALUES[[3, 1, 5, 4, 0, 2, 1, 3, 4, 5, 2, 0][i]];
    // Reference angle in units of 15°.
    const ref = k.includes("√3")
      ? f === "sin"
        ? 4
        : 2
      : k.includes("√2")
        ? 3
        : f === "sin"
          ? 2
          : 4;
    const positive = !k.startsWith("−");
    const all = [ref, 12 - ref, 12 + ref, 24 - ref];
    const of = (t: number) => (f === "sin" ? sinOf(15 * t) : cosOf(15 * t));
    const good = all.filter((t) => of(t) > 0 === positive);
    // The rejected angle has the opposite height, or a different reference angle in a good quadrant.
    const near = [2, 3, 4].filter((r) => r !== ref)[Math.floor(i / 4) % 2];
    const bad =
      i % 4 < 2
        ? all.filter((t) => of(t) > 0 !== positive)[Math.floor(i / 4) % 2]
        : [near, 12 - near, 12 + near, 24 - near].filter((t) => of(t) > 0 === positive)[
            Math.floor(i / 4) % 2
          ];
    const named = [...good, bad].sort((a, b) => a - b).map(piText);
    return q(
      `Graph y = ${f} θ and y = ${k} for 0 ≤ θ < 2π. A student lists ${list(named)} as solutions of ${f} θ = ${k}. Use the graph to find the angle that you must reject.`,
      [
        ["Angle that you reject, as a multiple of π (for example, enter 2/11 for 2π/11)", bad / 12],
        oneOf("Height of the curve at this angle", exact(of(bad)), VALUES),
        oneOf(
          "At this angle, the curve is",
          of(bad) < of(good[0]) ? "Below the line" : "Above the line",
          ["Above the line", "Below the line", "On the line"],
        ),
      ],
      "Mark the three angles on the graph. A solution is at a point where the curve meets the line.",
    );
  },
  (i) => {
    const a = 1 + (i % 3);
    const [g, h]: Wave[] = i % 2 ? ["cos", "sin"] : ["sin", "cos"];
    const e = i < 6 ? 1 : -1;
    const of = (f: Wave, d: number) => (f === "sin" ? sinOf(d) : cosOf(d));
    const left = (d: number) => a * of(g, d);
    const right = (d: number) => a * (of(h, d) + e);
    const steps = [0, 90, 180, 270];
    const good = steps.filter((d) => Math.abs(left(d) - right(d)) < 1e-9);
    const bad = steps.filter((d) => !good.includes(d));
    const k = a === 1 ? "" : `${a} `;
    return q(
      `The graph shows y = ${k}${g} θ as a solid curve and y = ${k}${h} θ ${e > 0 ? "+" : "−"} ${a} as a dashed curve. One unit on the horizontal axis is 45°. Algebra gives the candidates 0°, 90°, 180° and 270° for ${k}${g} θ = ${k}${h} θ ${e > 0 ? "+" : "−"} ${a}. Use the graph to check them for 0° ≤ θ < 360°.`,
      [
        ["Smaller solution (degrees)", good[0]],
        ["Larger solution (degrees)", good[1]],
        [`Height of the solid curve at ${bad[0]}°`, Math.round(left(bad[0])) + 0],
        [`Height of the dashed curve at ${bad[0]}°`, Math.round(right(bad[0])) + 0],
      ],
      "Find each candidate on the horizontal axis. Compare the heights of the two curves there.",
      turnChart(45, left, right, "curve"),
    );
  },
  (i) => {
    const a = at([2, 4, -2, 6], i);
    const mid = at([1, 0, 3, -1, 2], i);
    const half = i % 2 ? -1 : 1;
    const k = mid + (half * a) / 2;
    const good = half > 0 ? [60, 300] : [120, 240];
    const bad = at(half > 0 ? [120, 240] : [60, 300], Math.floor(i / 2));
    const y = (d: number) => a * cosOf(d) + mid;
    const rule = spaced([a, "cos θ"], [mid, ""]);
    return q(
      `The graph shows y = ${rule} as a solid curve and y = ${num(k)} as a dashed line. One unit on the horizontal axis is 30°. A student lists ${list([...good, bad].sort((x, z) => x - z).map((d) => `${d}°`))} as solutions of ${rule} = ${num(k)}. Use the graph to check the list.`,
      [
        ["Smaller correct solution (degrees)", good[0]],
        ["Larger correct solution (degrees)", good[1]],
        ["Angle that you reject (degrees)", bad],
        ["Height of the curve at the angle that you reject", mid - (half * a) / 2],
      ],
      "Find where the solid curve meets the dashed line. Multiply the horizontal reading by 30°.",
      turnChart(30, y, () => k, "line"),
    );
  },
  (i) => {
    const f: Wave = i % 2 ? "cos" : "sin";
    const a = at([2, 3, 1, 4], i);
    const mid = at([1, -1, 2, 0, 3], i);
    const count = i % 3;
    // Above the maximum or below the minimum, at an extreme value, and between them.
    const side = i % 4 < 2 ? 1 : -1;
    const k = mid + side * [a + 1, a, 0][count];
    const y = (d: number) => a * (f === "sin" ? sinOf(d) : cosOf(d)) + mid;
    const rule = spaced([a, `${f} θ`], [mid, ""]);
    const claim = (count + 1 + (Math.floor(i / 3) % 2)) % 3;
    return q(
      `The graph shows y = ${rule} for one full turn. The dashed line is the midline. A student says that ${rule} = ${num(k)} has ${claim} solution${claim === 1 ? "" : "s"} for 0° ≤ θ < 360°. Draw the line y = ${num(k)} on the graph. Find the correct number of solutions.`,
      [
        ["Greatest height of the curve", mid + a],
        ["Least height of the curve", mid - a],
        ["Correct number of solutions", count],
      ],
      "Compare the height of the line with the greatest and the least height of the curve. Count the points where they meet.",
      {
        ...turnChart(45, y, () => mid, "midline"),
        description:
          "One full turn of a solid wave and its dashed midline. One unit on the horizontal axis is 45°. The question gives the equation of the wave.",
      },
    );
  },
  (i) => {
    const f: Wave = i % 2 ? "cos" : "sin";
    const a = at([2, 3, 1, 4], i);
    const mid = at([1, 2, -1, 0, 3], i);
    const level = [0, 1, -1][Math.floor(i / 2) % 3];
    const k = mid + a * level;
    const wave = (d: number) => (f === "sin" ? sinOf(2 * d) : cosOf(2 * d));
    const found = solutions((d) => wave(d) - level, 0);
    const rule = spaced([a, `${f} 2θ`], [mid, ""]);
    const half = found.filter((d) => d < 180).length;
    return q(
      `The graph shows y = ${rule} as a solid curve and y = ${num(k)} as a dashed line. One unit on the horizontal axis is 45°. A student solves ${rule} = ${num(k)} and finds only the solution${half === 1 ? "" : "s"} less than 180°. Use the graph to find all the solutions for 0° ≤ θ < 360°.`,
      [
        ["Total number of solutions", found.length],
        ["Smallest solution (degrees)", found[0]],
        ["Largest solution (degrees)", found[found.length - 1]],
      ],
      "Count each point where the curve meets the line. The interval includes 0°, but it does not include 360°.",
      turnChart(
        45,
        (d) => a * wave(d) + mid,
        () => k,
        "line",
      ),
    );
  },
);

const entry = (name: string, make: SkillQuestions["make"]): SkillQuestions => ({
  id: `math.us-hs.skill.${name}`,
  make,
});

export const b51: SkillQuestions[] = [
  entry("apply-completing-the-square-to-real-world-problems-involving", squareInContext),
  entry("solve-quadratic-equations-by-completing-the-square", completeSquare),
  entry("source-objective-3-4", quadraticModels),
  entry("use-the-discriminant-to-determine-the-number-and-type-of-sol", discriminant),
  entry("source-objective-1-5", systemGraphs),
  entry("source-objective-2-5", systemAlgebra),
  entry("source-objective-3-5", systemContexts),
  entry("source-objective-1-6", modelType),
  entry("source-objective-2-6", modelEquation),
  entry("source-objective-1-7", addFunctions),
  entry("source-objective-2-7", multiplyFunctions),
  entry("source-objective-3-7", sumModels),
  entry("source-objective-4-4", combinedDomains),
  entry("verify-trigonometric-identities-using-fundamental-relationsh", verifyIdentities),
  entry("verify-identities-with-angle-sums-and-differences", sumIdentities),
  entry("derive-and-apply-half-angle-identities", halfAngles),
  entry("solve-trigonometric-equations-on-a-restricted-domain-using-a", trigEquations),
  entry("use-graphical-methods-to-verify-solutions-of-trigonometric-e", graphChecks),
];
