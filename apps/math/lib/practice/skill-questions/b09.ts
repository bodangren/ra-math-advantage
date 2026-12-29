import { q, round, samples, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Point = [number, number];
type Power = [name: string, exponent: number];

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
const pick = (label: string, correct: string, options: string[]): Field => [
  label,
  correct,
  options,
];
const num = (x: number) => String(x).replace("-", "−");
const pt = ([x, y]: Point) => `(${num(x)}, ${num(y)})`;
const FRACTION_NOTE = "You can enter a fraction such as 3/4.";
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
/** The number as an integer or a fraction, for example −1/2. */
const ratio = (x: number) => {
  const d = [1, 2, 3, 4, 5, 6].find((k) => Math.abs(x * k - Math.round(x * k)) < 1e-9) ?? 1;
  return num(Math.round(x * d)) + (d === 1 ? "" : `/${d}`);
};
const sup = (n: number) => [...String(n)].map((c) => (c === "-" ? "⁻" : "⁰¹²³⁴⁵⁶⁷⁸⁹"[+c])).join("");
const pow = (name: string, n: number) => (n === 1 ? name : name + sup(n));
/** A monomial such as −3x²y. A power with exponent 0 is not shown. */
const mono = (c: number, ...powers: Power[]) => {
  const letters = powers
    .filter(([, n]) => n !== 0)
    .map(([v, n]) => pow(v, n))
    .join("");
  if (!letters) return num(c);
  return (c === 1 ? "" : c === -1 ? "−" : num(c)) + letters;
};
/** The text after a term: " + 3", " − 3" or nothing. */
const plus = (k: number) => (k === 0 ? "" : k > 0 ? ` + ${k}` : ` − ${-k}`);
/** A sum such as 2x³ − x. */
const sum = (...terms: [coefficient: number, power: number][]) =>
  terms
    .map(([c, n], i) => {
      const text = mono(Math.abs(c), ["x", n]);
      return i === 0 ? (c < 0 ? "−" : "") + text : (c < 0 ? " − " : " + ") + text;
    })
    .join("");
/** A graph from straight parts. The description gives the same corners as the picture. */
const joined = (points: Point[], comparison?: Point[]): Chart => ({
  kind: "curve",
  points,
  description: `${comparison ? "The solid graph has" : "A graph with"} straight parts through ${points.map(pt).join(", ")}.${comparison ? ` The dashed graph has straight parts through ${comparison.map(pt).join(", ")}.` : ""}`,
  comparison,
});

// ---------- parent functions and transformations ----------

type Parent = {
  name: string;
  f: (u: number) => number;
  show: (inside: string) => string;
  power: number;
};
const inBrackets = (n: number) => (inside: string) =>
  inside === "x" ? pow("x", n) : pow(`(${inside})`, n);
const SQUARE: Parent = { name: "y = x²", f: (u) => u * u, show: inBrackets(2), power: 2 };
const ABS: Parent = { name: "y = |x|", f: Math.abs, show: (s) => `|${s}|`, power: 1 };
const CUBE: Parent = { name: "y = x³", f: (u) => u ** 3, show: inBrackets(3), power: 3 };
const GENERAL: Parent = { name: "y = f(x)", f: (u) => u, show: (s) => `f(${s})`, power: 0 };
const PARENTS = [SQUARE, ABS, CUBE];

/** The number in front of the parent, for example −(1/2). */
const front = (a: number) => {
  const size = Math.abs(a);
  const text = size === 1 ? "" : Number.isInteger(size) ? String(size) : `(${ratio(size)})`;
  return (a < 0 ? "−" : "") + text;
};
/** b times x, for example −x/2. */
const inside = (b: number) => {
  const size = Math.abs(b);
  return (
    (b < 0 ? "−" : "") + (size < 1 ? `x/${Math.round(1 / size)}` : size === 1 ? "x" : `${size}x`)
  );
};
const rule = (p: Parent, a: number, h = 0, k = 0) => front(a) + p.show(`x${plus(-h)}`) + plus(k);
/** The dashed parent graph, for a picture on which the student plots points. */
const plotOnParent = (p: Parent, xs: number[]): Chart => {
  const w = p === CUBE ? 2 : 3;
  return {
    kind: "scatter",
    points: xs.map((x) => [x, 0]),
    description: `The dashed graph is ${p.name}. The picture also shows the points that you enter.`,
    inputStart: 0,
    comparison: samples(-w, w, 48, p.f),
  };
};

// ---------- 637: line and point symmetry ----------

const SYMMETRY = "Symmetry of the graph";
const KINDS = [
  "Line symmetry in a vertical line",
  "Point symmetry",
  "Neither of these two symmetries",
];
/** [distance to the turns, distance to the ends, height of the turns, height of the ends] */
const shapes: [number, number, number, number][] = [
  [1, 3, 2, -1],
  [2, 3, -3, 2],
  [1, 2, 3, 1],
  [2, 4, 2, -2],
  [1, 4, -2, 3],
  [2, 5, 3, -1],
  [1, 3, -1, 4],
];
const AXES = [
  "Symmetric about the y-axis, not about the origin",
  "Symmetric about the origin, not about the y-axis",
  "Not symmetric about the y-axis or the origin",
];
/** [terms of the polynomial, input to test, kind] */
const evenOdd: [[number, number][], number, number][] = [
  [
    [
      [1, 4],
      [-3, 2],
    ],
    2,
    0,
  ],
  [
    [
      [1, 3],
      [-5, 1],
    ],
    2,
    1,
  ],
  [
    [
      [1, 2],
      [-4, 1],
    ],
    3,
    2,
  ],
  [
    [
      [-1, 2],
      [7, 0],
    ],
    3,
    0,
  ],
  [
    [
      [2, 3],
      [1, 1],
    ],
    2,
    1,
  ],
  [
    [
      [1, 3],
      [1, 2],
      [-4, 1],
    ],
    2,
    2,
  ],
  [
    [
      [2, 4],
      [-5, 2],
      [1, 0],
    ],
    2,
    0,
  ],
  [
    [
      [-1, 3],
      [6, 1],
    ],
    3,
    1,
  ],
  [
    [
      [1, 3],
      [4, 0],
    ],
    2,
    2,
  ],
  [
    [
      [3, 2],
      [-8, 0],
    ],
    2,
    0,
  ],
  [
    [
      [1, 5],
      [-9, 1],
    ],
    2,
    1,
  ],
  [
    [
      [1, 4],
      [2, 1],
    ],
    2,
    2,
  ],
  [
    [
      [-1, 4],
      [6, 2],
    ],
    3,
    0,
  ],
  [
    [
      [4, 3],
      [-7, 1],
    ],
    2,
    1,
  ],
  [
    [
      [-2, 2],
      [5, 1],
      [3, 0],
    ],
    3,
    2,
  ],
];
const NONE = "None of these three";
const THREE = ["The y-axis only", "The x-axis only", "The origin only", "All three", NONE];
/** [equation, point on the graph, test of a point, symmetry] */
const relations: [string, Point, (x: number, y: number) => boolean, string][] = [
  ["x² + y² = 25", [3, 4], (x, y) => x * x + y * y === 25, "All three"],
  ["x = y² − 3", [6, 3], (x, y) => x === y * y - 3, "The x-axis only"],
  ["xy = 12", [2, 6], (x, y) => x * y === 12, "The origin only"],
  ["x²y = 18", [3, 2], (x, y) => x * x * y === 18, "The y-axis only"],
  ["x + y = 7", [2, 5], (x, y) => x + y === 7, NONE],
  ["|x| + |y| = 8", [2, 6], (x, y) => Math.abs(x) + Math.abs(y) === 8, "All three"],
  ["xy² = 20", [5, 2], (x, y) => x * y * y === 20, "The x-axis only"],
  ["xy³ = 24", [3, 2], (x, y) => x * y ** 3 === 24, "The origin only"],
  ["y = 2|x| − 7", [5, 3], (x, y) => y === 2 * Math.abs(x) - 7, "The y-axis only"],
  ["x²y + x = 10", [2, 2], (x, y) => x * x * y + x === 10, NONE],
  ["x² + 4y² = 40", [6, 1], (x, y) => x * x + 4 * y * y === 40, "All three"],
  ["x = 3|y| + 1", [7, 2], (x, y) => x === 3 * Math.abs(y) + 1, "The x-axis only"],
  ["x³ = 4y", [2, 2], (x, y) => x ** 3 === 4 * y, "The origin only"],
  ["x² + y = 11", [3, 2], (x, y) => x * x + y === 11, "The y-axis only"],
  ["xy + y = 15", [4, 3], (x, y) => x * y + y === 15, NONE],
];
const curves: [(u: number) => number, half: number, partner: number, isLine: boolean][] = [
  [(u) => u * u, 3, 5, true],
  [(u) => u ** 3 - 3 * u, 2.2, 3, false],
  [(u) => -2 * Math.abs(u), 4, 6, true],
  [(u) => -(u ** 3) / 2, 2, 4, false],
  [(u) => Math.abs(u), 4, 7, true],
  [(u) => u ** 3, 2, 3, false],
  [(u) => -(u * u) / 2, 4, 6, true],
];

const symmetry = rotate(
  (i) => {
    const kind = i % 3;
    const [a, b, p, r] = at(shapes, i);
    const [h, k] = [at([2, -1, 3, -2, 1], i), at([1, 2, -1, 3], i)];
    const s = kind === 1 || (kind === 2 && i % 2 === 0) ? -1 : 1;
    const points: Point[] = [
      [h - b, k + s * r],
      [h - a, k + s * p],
      [h, k],
      [h + a, k + p],
      [h + b, k + r + (kind === 2 ? at([2, -2, 1], i) : 0)],
    ];
    return q(
      `The diagram shows the complete graph of a function. M ${pt([h, k])} is the middle point of the graph. Turn the left end point ${pt(points[0])} by 180° about M. Give the image. Then compare the two halves of the graph and name its symmetry.`,
      [
        ["x-coordinate of the image", h + b],
        ["y-coordinate of the image", 2 * k - points[0][1]],
        pick(SYMMETRY, KINDS[kind], KINDS),
      ],
      "For a half-turn, M is halfway between a point and its image. For line symmetry, fold the graph along the vertical line through M. Test each marked corner.",
      joined(points),
    );
  },
  (i) => {
    const [terms, x, kind] = at(evenOdd, i);
    const f = (v: number) => terms.reduce((total, [c, n]) => total + c * v ** n, 0);
    return q(
      `Let f(x) = ${sum(...terms)}. Find two outputs. Then write f(−x) and decide which symmetry the full graph has.`,
      [
        [`f(${x})`, f(x)],
        [`f(−${x})`, f(-x)],
        pick("Symmetry of the full graph", AXES[kind], AXES),
      ],
      "Two outputs are not a proof. Replace x with −x in the whole rule. Compare the result with f(x) and with −f(x).",
    );
  },
  (i) => {
    const [equation, [a, b], test, kind] = at(relations, i);
    const images: Point[] = [
      [-a, b],
      [a, -b],
      [-a, -b],
    ];
    return q(
      `The point ${pt([a, b])} is on the graph of ${equation}. Test the full graph for symmetry about the y-axis, the x-axis and the origin.`,
      [
        [
          `How many of the points ${images.map(pt).join(", ")} are on the graph?`,
          images.filter(([x, y]) => test(x, y)).length,
        ],
        pick("The graph is symmetric about", kind, THREE),
      ],
      "Replace x with −x, then y with −y, then both. The graph has the symmetry if the new equation is equivalent to the original equation.",
    );
  },
  (i) => {
    const [g, half, u, isLine] = at(curves, i);
    const [h, k] = [at([2, -1, 1, 3, -2], i), at([-2, 1, 3], i)];
    const f = (x: number) => k + g(x - h);
    const side = i % 2 ? -1 : 1;
    const shown = [-half, -1, 0, 1, half].map((d): Point => [round(h + d), round(f(h + d))]);
    return q(
      `The curve in the diagram continues beyond the window in the same way. The point ${pt([h + side * u, f(h + side * u)])} is also on the curve. Name the symmetry. Then use it to find a second point outside the window.`,
      [
        pick(SYMMETRY, KINDS[isLine ? 0 : 1], KINDS),
        ["x-coordinate of the line or the center of symmetry", h],
        ["x-coordinate of the second point", h - side * u],
        ["y-coordinate of the second point", isLine ? f(h - side * u) : 2 * k - f(h + side * u)],
      ],
      "Look for a vertical fold line first. Then look for a center where a half-turn gives the same curve.",
      {
        kind: "curve",
        points: samples(h - half, h + half, 60, f),
        description: `A curve through ${shown.map(pt).join(", ")}. The two ends continue beyond the window.`,
      },
    );
  },
);

// ---------- 638: relative and absolute extrema ----------

/** A smooth curve through the left end, the turns and the right end. */
const smooth = (points: Point[]): Chart => {
  const last = points.length - 2;
  const curve = points.slice(0, -1).flatMap(([x0, y0], j) => {
    const [x1, y1] = points[j + 1];
    return samples(x0, x1, 20, (x) => {
      const t = (x - x0) / (x1 - x0);
      if (j === 0) return y1 + (y0 - y1) * (1 - t) ** 2;
      if (j === last) return y0 + (y1 - y0) * t ** 2;
      return y0 + ((y1 - y0) * (1 - Math.cos(Math.PI * t))) / 2;
    });
  });
  return {
    kind: "curve",
    points: curve,
    description: `A smooth curve. From left to right it goes through ${points.map(pt).join(", ")}. It changes direction only at the points between the two ends.`,
  };
};
/** The left end, two turns and the right end. */
const closed: Point[][] = [
  [
    [0, 0],
    [1, -5],
    [4, 7],
    [5, 3],
  ],
  [
    [-3, 6],
    [-1, 2],
    [2, 5],
    [4, -2],
  ],
  [
    [-4, -3],
    [-2, 4],
    [1, -1],
    [3, 8],
  ],
  [
    [0, 4],
    [2, 9],
    [5, 1],
    [6, 3],
  ],
  [
    [-2, 7],
    [0, -4],
    [3, 2],
    [5, -1],
  ],
  [
    [-5, 1],
    [-3, 6],
    [0, -2],
    [2, 4],
  ],
  [
    [1, 3],
    [3, 8],
    [6, -3],
    [8, 5],
  ],
  [
    [-3, -6],
    [0, 3],
    [2, -2],
    [4, 5],
  ],
  [
    [-1, 9],
    [1, 1],
    [4, 4],
    [6, 2],
  ],
  [
    [-6, -1],
    [-4, -5],
    [-1, 6],
    [1, 0],
  ],
  [
    [0, 8],
    [3, -1],
    [5, 5],
    [7, -4],
  ],
  [
    [-2, 0],
    [1, 7],
    [3, 2],
    [5, 9],
  ],
  [
    [-4, 5],
    [-1, 8],
    [2, -4],
    [3, -2],
  ],
  [
    [-5, -7],
    [-2, 1],
    [0, -3],
    [4, 6],
  ],
  [
    [2, 6],
    [4, 3],
    [6, 7],
    [8, 1],
  ],
];
const MISSING = "Absolute extremum that does not exist";
const missing = [
  "Only the absolute maximum does not exist",
  "Only the absolute minimum does not exist",
  "The two absolute extrema do not exist",
];
/** Turning points from left to right. The number of turns gives the end behavior. */
const turnLists: Point[][] = [
  [
    [-3, 5],
    [0, -2],
    [2, 3],
  ],
  [
    [-4, -1],
    [-1, 6],
    [3, -5],
  ],
  [
    [-2, 7],
    [3, -4],
  ],
  [
    [-5, 2],
    [-2, -6],
    [1, 8],
  ],
  [
    [-3, 4],
    [1, 9],
    [4, -2],
  ],
  [
    [-1, -8],
    [4, 5],
  ],
  [
    [-6, -3],
    [-3, -7],
    [2, 1],
  ],
  [
    [0, -6],
    [3, 2],
    [5, -9],
  ],
  [
    [-4, 3],
    [-1, -5],
  ],
  [
    [-2, 10],
    [1, 4],
    [6, 7],
  ],
  [
    [-5, 0],
    [-1, 11],
    [2, 5],
  ],
  [
    [1, -3],
    [6, 9],
  ],
  [
    [-7, 6],
    [-4, 1],
    [0, 12],
  ],
  [
    [-3, -10],
    [2, -1],
    [7, -4],
  ],
  [
    [-6, 8],
    [2, -7],
  ],
];
const extremaOf = (turns: Point[]) => {
  const firstIsMax = turns[0][1] > turns[1][1];
  const maxima = turns.filter((_, j) => (j % 2 === 0) === firstIsMax);
  const minima = turns.filter((_, j) => (j % 2 === 0) !== firstIsMax);
  const gap = turns.length === 2 ? 2 : firstIsMax ? 1 : 0;
  return { firstIsMax, maxima, minima, gap };
};
const highest = (points: Point[]) => Math.max(...points.map(([, y]) => y));
const lowest = (points: Point[]) => Math.min(...points.map(([, y]) => y));
/** [turns, input where f stops but does not turn] */
const signLists: [Point[], number][] = [
  [
    [
      [-2, 6],
      [1, -3],
      [5, 4],
    ],
    7,
  ],
  [
    [
      [-1, -7],
      [3, 5],
    ],
    0,
  ],
  [
    [
      [0, -4],
      [2, 3],
      [6, -8],
    ],
    -3,
  ],
  [
    [
      [-5, 9],
      [-1, 2],
      [2, 7],
    ],
    4,
  ],
  [
    [
      [-4, 8],
      [2, -6],
    ],
    5,
  ],
  [
    [
      [-3, -2],
      [0, 10],
      [4, 1],
    ],
    6,
  ],
  [
    [
      [1, 12],
      [4, 3],
      [7, 5],
    ],
    -2,
  ],
  [
    [
      [-6, -5],
      [-2, 4],
    ],
    1,
  ],
  [
    [
      [-7, 0],
      [-3, 6],
      [1, -9],
    ],
    3,
  ],
  [
    [
      [2, 7],
      [5, -1],
      [9, 13],
    ],
    0,
  ],
  [
    [
      [-2, 5],
      [6, -10],
    ],
    8,
  ],
  [
    [
      [-4, 1],
      [1, 8],
      [3, -6],
    ],
    5,
  ],
  [
    [
      [-8, 4],
      [-5, -2],
      [0, 3],
    ],
    2,
  ],
  [
    [
      [0, -11],
      [5, 2],
    ],
    7,
  ],
  [
    [
      [-1, 3],
      [2, 14],
      [8, 6],
    ],
    -4,
  ],
];
/** [a, h, k, left end, right end] for f(x) = a(x − h)² + k */
const intervals: [number, number, number, number, number][] = [
  [1, 2, 1, 0, 5],
  [-1, 1, 9, -1, 4],
  [2, -1, -3, -2, 2],
  [1, 6, 2, 0, 4],
  [-2, 3, 10, 1, 4],
  [1, -2, -5, -6, 1],
  [-1, -4, 7, -3, 1],
  [3, 1, -4, -1, 2],
  [-1, 4, 12, 2, 7],
  [1, -5, 3, -4, 0],
  [2, 3, -8, 0, 4],
  [-3, -1, 6, -3, 0],
  [1, 0, -7, -2, 5],
  [-2, 7, 5, 3, 6],
  [-1, 2, -1, -3, 4],
];

const TURN_KINDS = ["Relative maximum", "Relative minimum", "No relative extremum"];
const kindAt = (x: number, kind: number) =>
  pick(`Point of the graph at x = ${num(x)}`, TURN_KINDS[kind], TURN_KINDS);
const extrema = rotate(
  (i) => {
    const points = at(closed, i);
    const [y1, y2] = [points[1][1], points[2][1]];
    const values = points.map(([, y]) => y);
    const findMin = i % 2 === 0;
    const goal = findMin ? Math.min(...values) : Math.max(...values);
    return q(
      `The diagram shows the complete graph of f from x = ${num(points[0][0])} to x = ${num(points[3][0])}. The two end points are part of the graph. Do not count an end point as a relative extremum. An absolute extremum can be at an end point.`,
      [
        ["Value of the relative maximum", Math.max(y1, y2)],
        ["Value of the relative minimum", Math.min(y1, y2)],
        ["Value of the absolute maximum", Math.max(...values)],
        ["Value of the absolute minimum", Math.min(...values)],
        [
          `x-value of the absolute ${findMin ? "minimum" : "maximum"}`,
          points[values.indexOf(goal)][0],
        ],
      ],
      "Find the two points where the curve changes direction. Then compare their heights with the heights of the two ends.",
      smooth(points),
    );
  },
  (i) => {
    const turns = at(turnLists, i);
    const { firstIsMax, maxima, minima, gap } = extremaOf(turns);
    const word = (up: boolean) => (up ? "rises" : "falls");
    const path = turns
      .slice(1)
      .map((p, j) => `${j ? "then " : ""}${word((j % 2 === 0) !== firstIsMax)} to ${pt(p)}`)
      .join(", ");
    return q(
      `From left to right, the graph of a polynomial ${word(firstIsMax)} to ${pt(turns[0])}, ${path}, and then ${word((turns.length % 2 === 0) === firstIsMax)}. The left end and the right end continue without bound.`,
      [
        ...turns.map((p, j) => kindAt(p[0], (j % 2 === 0) === firstIsMax ? 0 : 1)),
        ["Greatest value of a relative maximum", highest(maxima)],
        ["Least value of a relative minimum", lowest(minima)],
        pick(MISSING, missing[gap], missing),
      ],
      "Sketch the path. The graph has a relative extremum at each change of direction. Then see if an end goes above all points or below all points.",
    );
  },
  (i) => {
    const [turns, flat] = at(signLists, i);
    const { firstIsMax, maxima, minima, gap } = extremaOf(turns);
    const bounds = [...turns.map(([x]) => x), flat].sort((a, b) => a - b);
    const positive = (x: number) => (turns.filter(([t]) => t < x).length % 2 === 0) === firstIsMax;
    const signs = [bounds[0] - 1, ...bounds.map((b, j) => (b + (bounds[j + 1] ?? b + 2)) / 2)];
    const names = bounds.map((b, j) =>
      j === 0 ? `x < ${num(b)}` : `${num(bounds[j - 1])} < x < ${num(b)}`,
    );
    names.push(`x > ${num(bounds[bounds.length - 1])}`);
    const list = (up: boolean) =>
      names
        .filter((_, j) => positive(signs[j]) === up)
        .join(", ")
        .replace(/, ([^,]*)$/, " and $1");
    const wantMax = maxima.length === 1;
    return q(
      `f is a polynomial. Its graph rises (the rate of change is positive) for ${list(true)}. Its graph falls (the rate of change is negative) for ${list(false)}. Some values are ${turns.map(([x, y]) => `f(${num(x)}) = ${num(y)}`).join(", ")}. The left end and the right end of the graph continue without bound.`,
      [
        ...bounds.map((b) => {
          const j = turns.findIndex(([x]) => x === b);
          return kindAt(b, j < 0 ? 2 : (j % 2 === 0) === firstIsMax ? 0 : 1);
        }),
        [
          wantMax ? "Least value of a relative minimum" : "Greatest value of a relative maximum",
          wantMax ? lowest(minima) : highest(maxima),
        ],
        pick(MISSING, missing[gap], missing),
      ],
      "A relative extremum occurs only where the rate of change has different signs on the two sides. Then find how each end of the graph continues.",
    );
  },
  (i) => {
    const [a, h, k, left, right] = at(intervals, i);
    const f = (x: number) => a * (x - h) ** 2 + k;
    const inputs = [left, right, ...(h > left && h < right ? [h] : [])];
    const byValue = [...inputs].sort((x, y) => f(x) - f(y));
    const [low, high] = [byValue[0], byValue[byValue.length - 1]];
    return q(
      `Sketch the graph of f(x) = ${rule(SQUARE, a, h, k)} on the closed interval from x = ${num(left)} to x = ${num(right)}. Find the absolute extrema on this interval.`,
      [
        ["Value of the absolute maximum", f(high)],
        ["x-value of the absolute maximum", high],
        ["Value of the absolute minimum", f(low)],
        ["x-value of the absolute minimum", low],
      ],
      "Check if the vertex is in the interval. Find the height at each end. Then compare the heights.",
    );
  },
);

// ---------- 641: graph reflections, stretches and compressions ----------

const SIZE = [
  "Stretched, with no reflection",
  "Stretched and reflected across the x-axis",
  "Compressed, with no reflection",
  "Compressed and reflected across the x-axis",
];
const scales = [2, -3, 1 / 2, -1 / 2, 4, -1 / 4, 3, -2, 3 / 2, -5];
const inputsFor = (p: Parent, i: number) =>
  p === CUBE
    ? at(
        [
          [-2, 1, 2],
          [-1, 1, 2],
          [-2, -1, 2],
        ],
        i,
      )
    : at(
        [
          [-3, 1, 2],
          [-2, 1, 4],
          [-1, 2, 3],
          [-4, -2, 1],
        ],
        i,
      );
const insides = [2, -1 / 2, 3, -1, 1 / 2, -2, 1 / 3, -3, 4, -1 / 4];
const NEARER = [
  "It is multiplied by a number less than 1",
  "It is multiplied by a number greater than 1",
  "It does not change",
];
const segments: Point[][] = [
  [
    [-4, 2],
    [-2, 6],
    [2, -2],
    [4, 4],
  ],
  [
    [-6, -2],
    [0, 4],
    [2, 2],
    [4, 6],
  ],
  [
    [-2, 4],
    [0, -4],
    [4, 2],
    [6, -2],
  ],
  [
    [-4, -6],
    [-2, 2],
    [0, 4],
    [6, -4],
  ],
];
const changes: [text: string, map: (p: Point) => Point][] = [
  ["g(x) = −f(x)", ([x, y]) => [x, -y]],
  ["g(x) = f(−x)", ([x, y]) => [-x, y]],
  ["g(x) = (1/2)f(x)", ([x, y]) => [x, y / 2]],
  ["g(x) = f(2x)", ([x, y]) => [x / 2, y]],
  ["g(x) = −2f(x)", ([x, y]) => [x, -2 * y]],
  ["g(x) = f(x/3)", ([x, y]) => [3 * x, y]],
  ["g(x) = −f(−x)", ([x, y]) => [-x, -y]],
  ["g(x) = 3f(x)", ([x, y]) => [x, 3 * y]],
  ["g(x) = f(−2x)", ([x, y]) => [-x / 2, y]],
];
const tidy = (x: number) => x + 0;

const graphScales = rotate(
  (i) => {
    const p = at(PARENTS, i);
    const a = at(scales, i);
    const xs = inputsFor(p, i);
    return q(
      `Graph y = ${rule(p, a)} as a transformation of the parent function ${p.name}. Enter each height to plot the point. Then compare the new graph with the dashed parent graph in the vertical direction. ${FRACTION_NOTE}`,
      [
        ...xs.map((x): Field => [`y when x = ${num(x)}`, a * p.f(x)]),
        pick(
          "Vertical change of the parent graph",
          SIZE[(Math.abs(a) > 1 ? 0 : 2) + (a < 0 ? 1 : 0)],
          SIZE,
        ),
      ],
      "Find the height of the parent graph at each x-value. Then multiply this height by the number in front.",
      plotOnParent(p, xs),
    );
  },
  (i) => {
    const p = at(PARENTS, i);
    const b = at(insides, i);
    const d = Math.abs(b) < 1 ? 1 : Math.abs(b);
    const [u, v] = [at([1, 2], i) * d, -at([2, 1], i) * d];
    const x = at([2, -1, 1, -2], i) * (Math.abs(b) < 1 ? Math.round(1 / Math.abs(b)) : 1);
    return q(
      `Graph y = ${p.show(inside(b))}. Move points of the parent graph ${p.name} in the horizontal direction only. The point that comes from a parent point must have the same height. Apply each part of the rule, also a reflection.`,
      [
        [`New x-coordinate of the parent point ${pt([u, p.f(u)])}`, u / b],
        [`New x-coordinate of the parent point ${pt([v, p.f(v)])}`, v / b],
        [`Height of the new graph at x = ${num(x)}`, p.f(b * x)],
        pick(
          "Distance of each point from the y-axis",
          NEARER[Math.abs(b) > 1 ? 0 : Math.abs(b) < 1 ? 1 : 2],
          NEARER,
        ),
      ],
      `The new graph has the parent height when the expression in place of x equals the parent x-coordinate. Solve for x.`,
    );
  },
  (i) => {
    const points = at(segments, i);
    const [text, map] = at(changes, i);
    const [A, B] = [points[i % 2], points[2 + (i % 2)]];
    const [a, b] = [map(A), map(B)];
    return q(
      `The diagram shows the graph of y = f(x). Draw the graph of ${text}. Give the new position of two corners or end points of the graph of f.`,
      [
        [`Image of ${pt(A)}: x-coordinate`, tidy(a[0])],
        [`Image of ${pt(A)}: y-coordinate`, tidy(a[1])],
        [`Image of ${pt(B)}: x-coordinate`, tidy(b[0])],
        [`Image of ${pt(B)}: y-coordinate`, tidy(b[1])],
      ],
      "A change outside f changes the heights. A change inside f changes the x-coordinates.",
      joined(points),
    );
  },
);

// ---------- 642: graph shifts ----------

/** Horizontal and vertical shift. Right and up are positive. */
const moves: Point[] = [
  [4, 2],
  [-3, 0],
  [0, -5],
  [2, -4],
  [-5, 3],
  [6, 0],
  [-1, -2],
  [0, 4],
  [-4, -6],
  [3, 5],
  [-2, 1],
];
const graphShifts = rotate(
  (i) => {
    const p = at(PARENTS, i);
    const [h, k] = at(moves, i);
    const xs = at(
      [
        [-2, 1, 2],
        [-1, 1, 2],
        [-2, -1, 1],
      ],
      i,
    ).map((u) => h + u);
    return q(
      `Graph y = ${rule(p, 1, h, k)} as a translation of the parent function ${p.name}. The dashed graph is the parent. Enter each height to plot the point. Then give the new position of the parent point (0, 0).`,
      [
        ...xs.map((x): Field => [`y when x = ${num(x)}`, p.f(x - h) + k]),
        ["New x-coordinate of the point (0, 0)", h],
        ["New y-coordinate of the point (0, 0)", k],
      ],
      "Put each x-value into the rule. The parent point (0, 0) moves to the x-value that makes the expression in place of x equal to 0.",
      plotOnParent(p, xs),
    );
  },
  (i) => {
    const points = at(segments, i);
    const [h, k] = at(moves, i + 3);
    const [A, B] = [points[i % 2], points[3 - (i % 2)]];
    return q(
      `The diagram shows the graph of y = f(x). Draw the graph of y = ${rule(GENERAL, 1, h, k)}. Give the new position of two points of the graph of f.`,
      [
        [`Image of ${pt(A)}: x-coordinate`, A[0] + h],
        [`Image of ${pt(A)}: y-coordinate`, A[1] + k],
        [`Image of ${pt(B)}: x-coordinate`, B[0] + h],
        [`Image of ${pt(B)}: y-coordinate`, B[1] + k],
      ],
      "Each point moves by the same distance and in the same direction. For the x-direction, make the expression in the parentheses equal to the old x-coordinate. Then solve for x.",
      joined(points),
    );
  },
  (i) => {
    const p = at([SQUARE, ABS], i);
    const [h, k] = at(moves, i + 6);
    const u = at([-2, 3, -4, 1, 5], i);
    const x = at([0, 1, -1], i);
    return q(
      `Sketch y = ${rule(p, 1, h, k)}. Start with the parent graph ${p.name} and its points (0, 0) and ${pt([u, p.f(u)])}. Give the key points of the new graph.`,
      [
        ["Vertex: x-coordinate", h],
        ["Vertex: y-coordinate", k],
        [`Image of ${pt([u, p.f(u)])}: x-coordinate`, u + h],
        [`Image of ${pt([u, p.f(u)])}: y-coordinate`, p.f(u) + k],
        [
          `Height of the new graph at x = ${x === 0 ? "0 (the y-intercept)" : num(x)}`,
          p.f(x - h) + k,
        ],
      ],
      "Find how the vertex moves. Move the other parent point by the same distances. Put the last x-value into the new rule.",
    );
  },
);

// ---------- 643: describe translations ----------

const SIDEWAYS = ["Left", "Right", "No horizontal movement"];
const UPDOWN = ["Up", "Down", "No vertical movement"];
const sideways = (h: number) => SIDEWAYS[h < 0 ? 0 : h > 0 ? 1 : 2];
const updown = (k: number) => UPDOWN[k > 0 ? 0 : k < 0 ? 1 : 2];
const FAMILY = [SQUARE, ABS, GENERAL, CUBE];
const phrase = ([h, k]: Point) =>
  [
    h && `${Math.abs(h)} unit${Math.abs(h) === 1 ? "" : "s"} ${h > 0 ? "right" : "left"}`,
    k && `${Math.abs(k)} unit${Math.abs(k) === 1 ? "" : "s"} ${k > 0 ? "up" : "down"}`,
  ]
    .filter(Boolean)
    .join(" and ");

const describeShifts = rotate(
  (i) => {
    const p = at(FAMILY, i);
    const [h, k] = at(moves, i);
    // The vertical shift can also stand in front, as in y = 4 + |x + 6|.
    const text = k !== 0 && i % 3 === 0 ? `${num(k)} + ${rule(p, 1, h)}` : rule(p, 1, h, k);
    return q(
      `Describe the translation from ${p.name} to y = ${text}. Enter 0 units if there is no movement in a direction.`,
      [
        pick("Horizontal direction", sideways(h), SIDEWAYS),
        ["Horizontal distance in units", Math.abs(h)],
        pick("Vertical direction", updown(k), UPDOWN),
        ["Vertical distance in units", Math.abs(k)],
      ],
      "Find the x-value that makes the expression in place of x equal to 0. Compare it with 0. Then look at the number that is added to the output.",
    );
  },
  (i) => {
    const p = at(FAMILY, i + 1);
    const [h, k] = at(
      moves.filter(([a, b]) => a && b),
      i,
    );
    const [u, v]: Point =
      p === GENERAL
        ? [at([2, -3, 5], i), at([4, 7, -1], i)]
        : [at([2, -1, 3], i), p.f(at([2, -1, 3], i))];
    const options = [
      rule(p, 1, h, k),
      rule(p, 1, -h, k),
      rule(p, 1, h, -k),
      rule(p, 1, -h, -k),
    ].map((r) => `y = ${r}`);
    const turned = options.map((_, j) => options[(j + i) % 4]);
    return q(
      `The graph of ${p.name} moves ${phrase([h, k])}. Its shape does not change. The parent graph contains the point ${pt([u, v])}. Describe the new graph.`,
      [
        pick("Rule of the new graph", options[0], turned),
        [`New x-coordinate of ${pt([u, v])}`, u + h],
        [`New y-coordinate of ${pt([u, v])}`, v + k],
      ],
      "Find the new position of the point first. Then test which rule uses the old x-coordinate when you put in the new one.",
    );
  },
  (i) => {
    const p = at([ABS, SQUARE, CUBE], i);
    const [h, k] = at(moves, i + 5);
    const u = at([2, -1, 1, -2], i);
    const from: Point = [u, p.f(u)];
    return q(
      `A translation moves the parent graph ${p.name}. The parent point ${pt(from)} moves to ${pt([u + h, p.f(u) + k])}. Describe the translation. Then find h and k in the new rule y = ${p.show("x − h")} + k.`,
      [
        pick("Horizontal direction", sideways(h), SIDEWAYS),
        pick("Vertical direction", updown(k), UPDOWN),
        ["h in the new rule", h],
        ["k in the new rule", k],
      ],
      "Compare the x-coordinates of the two points. Then compare the y-coordinates. Check your rule with the second point.",
    );
  },
);

// ---------- 644: describe dilations and reflections ----------

const DILATION = [
  "Vertical stretch",
  "Vertical compression",
  "Horizontal stretch",
  "Horizontal compression",
  "No stretch or compression",
];
const MIRROR = ["Across the x-axis", "Across the y-axis", "No reflection"];
/** The factor changes the output (true) or the input (false). */
const single: [number, boolean][] = [
  [-4, true],
  [-3, false],
  [1 / 2, true],
  [1 / 2, false],
  [-1, true],
  [5, false],
  [3, true],
  [-1, false],
  [-1 / 3, true],
  [-1 / 4, false],
  [6, true],
  [1 / 5, false],
  [-3 / 4, true],
];
const powers: [Parent, number][] = [
  [SQUARE, -3],
  [ABS, 1 / 2],
  [CUBE, 2],
  [SQUARE, 1 / 2],
  [CUBE, -1 / 2],
  [ABS, -5],
  [SQUARE, -4],
  [CUBE, 3],
  [ABS, -1 / 3],
  [SQUARE, -1 / 3],
  [CUBE, -1],
  [ABS, 6],
  [SQUARE, 5],
  [CUBE, 1 / 3],
  [ABS, -2],
  [SQUARE, -2],
  [CUBE, -3],
  [ABS, 4],
  [SQUARE, 1 / 4],
  [CUBE, 1 / 2],
];
const VISIBLE = [
  "The rule has a reflection, and it changes the graph",
  "The rule has a reflection, but it does not change the graph",
  "The rule has no reflection across the y-axis",
];
const bothScales: [number, number][] = [
  [2, 3],
  [-3, 1 / 2],
  [1 / 2, -2],
  [-4, -1 / 3],
  [5, -1],
  [-1 / 3, 4],
  [3, 1 / 4],
];
const MIRRORS = [
  "Across the x-axis only",
  "Across the y-axis only",
  "Across the two axes",
  "No reflection",
];

const describeScales = rotate(
  (i) => {
    const [n, outside] = at(single, i);
    const p = at(outside ? FAMILY : [GENERAL, CUBE], i);
    const size = Math.abs(n);
    const factor = outside ? size : 1 / size;
    const type = factor === 1 ? 4 : (outside ? 0 : 2) + (factor > 1 ? 0 : 1);
    return q(
      `Compare the graph of y = ${outside ? rule(p, n) : p.show(inside(n))} with the graph of ${p.name}. Describe the changes as the rule shows them. The scale factor is the number that multiplies the distance of each point from an axis. ${FRACTION_NOTE}`,
      [
        pick("Stretch or compression", DILATION[type], DILATION),
        ["Scale factor (enter 1 if the size does not change)", factor],
        pick("Reflection", MIRROR[n > 0 ? 2 : outside ? 0 : 1], MIRROR),
      ],
      "Decide if the number multiplies the output or x. If it multiplies x, solve to find the new x-coordinate of a parent point.",
    );
  },
  (i) => {
    const [p, b] = at(powers, i);
    const flips = b < 0 ? (p === CUBE ? 0 : 1) : 2;
    return q(
      `Compare the graph of y = ${p.show(inside(b))} with the parent graph ${p.name}. First describe the horizontal change. Then find a number A so that y = ${p === ABS ? "A|x|" : `A${p.show("x")}`} has the same graph. A can be negative. ${FRACTION_NOTE}`,
      [
        ["Horizontal scale factor (a positive number)", 1 / Math.abs(b)],
        ["A", p.f(b)],
        pick("Reflection across the y-axis", VISIBLE[flips], VISIBLE),
      ],
      "To find A, compare the two heights at x = 1. For the reflection, compare the parent height at x with the parent height at −x.",
    );
  },
  (i) => {
    const [a, b] = at(bothScales, i);
    const p = at([GENERAL, CUBE, GENERAL], i);
    const u = at([6, -12, 12], i);
    const v = at([12, -6, 6, -12], i);
    const start: Point = p === CUBE ? [at([1, -1], i), p.f(at([1, -1], i))] : [u, v];
    return q(
      `Compare the graph of y = ${front(a)}${p.show(inside(b))} with the graph of ${p.name}. The graph of ${p.name} contains the point ${pt(start)}. Describe each change that the rule shows. ${FRACTION_NOTE}`,
      [
        ["Vertical scale factor (a positive number)", Math.abs(a)],
        ["Horizontal scale factor (a positive number)", 1 / Math.abs(b)],
        pick("Reflections", MIRRORS[a < 0 ? (b < 0 ? 2 : 0) : b < 0 ? 1 : 3], MIRRORS),
        [`New x-coordinate of ${pt(start)}`, start[0] / b],
        [`New y-coordinate of ${pt(start)}`, start[1] * a],
      ],
      "The number outside multiplies each height. Divide each x-coordinate by the number that multiplies x. A negative number also gives a reflection.",
    );
  },
);

// ---------- 645: write equations from graphs ----------

const corner = (p: Parent) => (p === CUBE ? "center of symmetry" : "vertex");
const FORM_NOTE = "A shift left gives a negative value of h.";
const form = (p: Parent) => `y = a${p === ABS ? "|x − h|" : p.show("x − h")} + k`;
/** [h, k, a, horizontal distance to the second point] */
const written: [number, number, number, number][] = [
  [3, -2, 1, 1],
  [-2, 3, -2, 2],
  [1, 4, 3, -1],
  [-4, -5, 1 / 2, 2],
  [5, 1, -1, -2],
  [-1, 6, -3, 1],
  [2, -7, 2, -2],
  [-6, 2, -1 / 2, -4],
  [4, -3, 4, 1],
  [-3, -1, 5, -1],
  [0, 8, -4, 2],
  [6, 0, 3 / 2, 2],
  [-5, 7, -5, 1],
];
const graphScalesList = [1, -2, 1 / 2, -1, 2, -1 / 2, 3];
const steps: Point[][] = [
  [
    [-2, 0],
    [-1, 3],
    [1, 1],
    [2, 2],
  ],
  [
    [-3, 1],
    [-1, -1],
    [0, 2],
    [2, 0],
  ],
  [
    [-1, -2],
    [0, 1],
    [2, 2],
    [3, -1],
  ],
];

const writeEquations = rotate(
  (i) => {
    const p = at([SQUARE, ABS, CUBE], i);
    const [h, k, a, u] = at(written, i);
    const y = k + a * p.f(u);
    const next = at([3, -3, 4], i);
    return q(
      `A graph has the same basic shape as ${p.name}. Its ${corner(p)} is ${pt([h, k])}. The graph also contains ${pt([h + u, y])}. Write its equation in the form ${form(p)}. ${FORM_NOTE} ${FRACTION_NOTE}`,
      [
        ["a", a],
        ["h", h],
        ["k", k],
        [`Height of the graph at x = ${num(h + next)}`, k + a * p.f(next)],
      ],
      "Put the known values of h and k into the form. Then use the second point to write an equation for a.",
    );
  },
  (i) => {
    const p = at([ABS, SQUARE, CUBE], i);
    const a = at(graphScalesList, i);
    const [h, k] = [at([2, -1, 3, -2, 1], i), at([-3, 4, 1, -2], i)];
    const w = p === CUBE ? 2 : p === ABS ? 4 : 3;
    const f = (x: number) => k + a * p.f(x - h);
    const marks = [-2, 0, 2].map((u): Point => [h + u, f(h + u)]);
    return q(
      `The diagram shows a transformation of the parent graph ${p.name}. The points ${pt(marks[i % 2 ? 0 : 2])} and ${pt(marks[1])} are on the graph. Write its equation in the form ${form(p)}. ${FORM_NOTE} ${FRACTION_NOTE}`,
      [
        ["a", a],
        ["h", h],
        ["k", k],
      ],
      `Read the ${corner(p)} from the graph first. Then use another point to find a. Check the sign of a with the direction of the graph.`,
      {
        kind: "curve",
        points: samples(h - w, h + w, 48, f),
        description: `A curve through ${marks.map(pt).join(", ")}. The two ends continue beyond the window.`,
      },
    );
  },
  (i) => {
    const base = at(steps, i);
    const a = at([1, -1, 1, -1, 2], i);
    const [h, k] = at(moves, i + 2);
    const solid = base.map(([x, y]): Point => [x + h, a * y + k]);
    return q(
      `The dashed graph is y = f(x). The solid graph is a transformation of f. Write the equation of the solid graph in the form y = a · f(x − h) + k. The value of a is 1, −1 or 2. ${FORM_NOTE}`,
      [
        ["a", a],
        ["h", h],
        ["k", k],
      ],
      "Compare the shapes first. Look for a reflection or a change in height. Then follow one end point from the dashed graph to the solid graph.",
      joined(solid, base),
    );
  },
);

// ---------- 649: linear inequalities ----------

const SYMBOLS = ["<", "≤", ">", "≥"];
const PICTURES = [
  "Open circle, line to the left",
  "Closed circle, line to the left",
  "Open circle, line to the right",
  "Closed circle, line to the right",
];
const reversed = (s: number) => (s + 2) % 4;
const solution = (s: number, edge: number): Field[] => [
  pick("Symbol in the solution, with x on the left side", SYMBOLS[s], SYMBOLS),
  ["Number in the solution", edge],
  pick("Graph on the number line", PICTURES[s], PICTURES),
];
const SOLVE = "Then describe the graph of the solution on a number line.";
/** [coefficient size, solution, constant] */
const falling: [number, number, number][] = [
  [3, -4, 5],
  [4, 2, 9],
  [2, -3, 1],
  [5, 3, -2],
  [6, -1, 7],
  [7, 2, -3],
  [3, 5, 8],
  [8, -2, 11],
];
/** [a, b, c, d, solution] for a(x + b) + c ? dx + e */
const twoSides: [number, number, number, number, number][] = [
  [4, -5, 9, 2, 7],
  [2, 3, 0, 5, 5],
  [3, 2, -4, 7, -2],
  [6, -1, 5, 1, 3],
  [2, -4, 1, 6, -3],
  [5, 1, -8, 3, 4],
  [3, -2, 7, 8, 1],
  [7, 2, 3, 4, -5],
  [2, 6, -5, 3, 8],
];
/** [top, bottom, solution, constant] for (top/bottom)x + constant */
const fractions: [number, number, number, number][] = [
  [-1, 3, 9, 5],
  [2, 3, -6, 1],
  [-3, 4, 8, -2],
  [1, 2, -10, 7],
  [-2, 5, -15, 4],
  [5, 6, 12, -3],
  [-1, 4, -12, 6],
  [3, 5, 10, -8],
];
/** [factor, number in the parentheses, solution, constant] for constant − factor(x + number) */
const negativeFactor: [number, number, number, number][] = [
  [2, -3, 5, 0],
  [3, 4, -6, 10],
  [5, -1, 3, 2],
  [4, 2, -1, 0],
  [2, 7, -4, 9],
  [6, -5, 2, -3],
  [3, -8, 7, 0],
];

const linearInequalities = rotate(
  (i) => {
    const [m, x, c] = at(falling, i);
    const s = (i + Math.floor(i / 4)) % 4;
    return q(
      `Solve ${num(c)} − ${m}x ${SYMBOLS[s]} ${num(c - m * x)}. ${SOLVE}`,
      solution(reversed(s), x),
      "Remove the constant from the side with x. Then divide by the coefficient of x. Think about the direction of the symbol.",
    );
  },
  (i) => {
    const [a, b, c, d, x] = at(twoSides, i);
    const s = (3 * i + 1) % 4;
    const e = a * (x + b) + c - d * x;
    const left = `${a}(x${plus(b)})${plus(c)}`;
    const right = `${mono(d, ["x", 1])}${plus(e)}`;
    return q(
      `Solve ${left} ${SYMBOLS[s]} ${right}. ${SOLVE}`,
      solution(a > d ? s : reversed(s), x),
      "Remove the parentheses and combine like terms. Then put all terms with x on one side.",
    );
  },
  (i) => {
    const [top, bottom, x, c] = at(fractions, i);
    const s = (i + 2 + Math.floor(i / 4)) % 4;
    const size = Math.abs(top);
    const term = `${top < 0 ? "−" : ""}${size === 1 ? `x/${bottom}` : `(${size}/${bottom})x`}`;
    return q(
      `Solve ${term}${plus(c)} ${SYMBOLS[s]} ${num((top * x) / bottom + c)}. ${SOLVE}`,
      solution(top > 0 ? s : reversed(s), x),
      "Remove the constant first. Then multiply by the reciprocal of the coefficient of x. Check the sign of this number.",
    );
  },
  (i) => {
    const [m, b, x, c] = at(negativeFactor, i);
    const s = (3 * i) % 4;
    return q(
      `Solve ${c === 0 ? "−" : `${num(c)} − `}${m}(x${plus(b)}) ${SYMBOLS[s]} ${num(c - m * (x + b))}. ${SOLVE}`,
      solution(reversed(s), x),
      "Multiply each term in the parentheses by the negative factor. Combine the constants. Then isolate x.",
    );
  },
);

// ---------- 663 and 666 to 670: rules of exponents ----------

const letters = (i: number) =>
  at(
    [
      ["x", "y"],
      ["a", "b"],
      ["m", "n"],
      ["r", "t"],
      ["p", "w"],
    ],
    i,
  );
/** Letters for questions that use c, d, k, m, n, p, r or w as unknown numbers. */
const plainLetters = (i: number) => {
  return at(
    [
      ["x", "y"],
      ["a", "b"],
      ["u", "v"],
      ["g", "h"],
    ],
    i,
  );
};
const exponent = (v: string): string => `Exponent of ${v}`;
const NONZERO = "All variables are not 0.";

/** [c, a, m, p, r] for (c·xᵃ)ᵐ · (xᵖ)ʳ */
const twoPowers: [number, number, number, number, number][] = [
  [2, 3, 4, 3, 3],
  [3, 2, 3, 4, 2],
  [-2, 4, 3, 2, 5],
  [5, 3, 2, 5, 3],
  [-3, 2, 4, 3, 2],
  [2, 5, 5, 2, 4],
  [4, 2, 3, 6, 2],
  [-2, 1, 6, 4, 3],
  [10, 4, 3, 2, 3],
  [6, 3, 2, 7, 2],
  [-5, 2, 3, 3, 4],
];
/** [c, d, a, b, e, power] for ((c·xᵃ)/(d·xᵇ·yᵉ))ⁿ */
const quotientPowers: [number, number, number, number, number, number][] = [
  [3, 7, 5, 2, 2, 2],
  [2, 5, 6, 4, 3, 3],
  [6, 4, 7, 3, 1, 2],
  [5, 3, 4, 1, 2, 3],
  [8, 6, 9, 4, 5, 2],
  [1, 2, 8, 3, 4, 4],
  [10, 15, 6, 1, 3, 3],
];
const simplifyPowers = rotate(
  (i) => {
    const [c, a, m, p, r] = at(twoPowers, i);
    const [k, d, e, b, g, n] = at(quotientPowers, i);
    const [x, y] = letters(i);
    return q(
      `Simplify each expression. ${NONZERO} Part 1: (${mono(c, [x, a])})${sup(m)} · (${pow(x, p)})${sup(r)}. Part 2: (${mono(k, [x, e])}/(${mono(d, [x, b], [y, g])}))${sup(n)}. ${FRACTION_NOTE}`,
      [
        ["Part 1: number in front", c ** m],
        [`Part 1: exponent of ${x}`, a * m + p * r],
        ["Part 2: number in front (a fraction)", (k / d) ** n],
        [`Part 2: exponent of ${x} in the numerator`, (e - b) * n],
        [`Part 2: exponent of ${y} in the denominator`, g * n],
      ],
      "In part 1, raise each factor to its power before you multiply. In part 2, simplify inside the parentheses first.",
    );
  },
  (i) => {
    const [x, y] = letters(i + 1);
    const c = at([2, 3, -2], i);
    const [a, m, b, less, e, n] = at(
      [
        [3, 2, 4, 5, 3, 2],
        [2, 3, 1, 4, 2, 2],
        [4, 2, 3, 6, 1, 3],
        [1, 3, 5, 2, 4, 2],
        [5, 2, 2, 7, 2, 3],
        [2, 2, 6, 3, 5, 2],
        [3, 3, 2, 8, 3, 2],
      ],
      i,
    );
    const d = at([5, 7, 11], i);
    return q(
      `Simplify ((${mono(c, [x, a])})${sup(m)} · ${pow(x, b)}/(${mono(d, [x, less], [y, e])}))${sup(n)}. ${NONZERO} Write the answer as one fraction.`,
      [
        ["Number in the numerator", c ** (m * n)],
        ["Number in the denominator", d ** n],
        [`Exponent of ${x} in the numerator`, (a * m + b - less) * n],
        [`Exponent of ${y} in the denominator`, e * n],
      ],
      "Work inside the large parentheses first. Multiply the powers in the numerator. Then divide. Use the outside power last.",
    );
  },
  (i) => {
    const [x, y] = letters(i + 2);
    const [c, d] = at(
      [
        [2, 3],
        [3, 5],
        [-1, 4],
        [5, 2],
        [-2, 7],
        [4, 9],
      ],
      i,
    );
    const [a, b, n, g, e, f] = at(
      [
        [3, 2, 2, 4, 3, 3],
        [2, 1, 3, 5, 2, 4],
        [4, 3, 2, 1, 5, 2],
        [1, 2, 3, 6, 4, 2],
        [5, 1, 2, 3, 2, 5],
        [2, 3, 3, 2, 6, 2],
        [3, 4, 2, 5, 3, 4],
      ],
      i,
    );
    return q(
      `Simplify (${mono(c, [x, a])}/(${mono(d, [y, b])}))${sup(n)} · ${pow(x, g)} · (${pow(y, e)})${sup(f)}. The variable ${y} is not 0. Write the number as a fraction in front of the powers. ${FRACTION_NOTE}`,
      [
        ["Number in front (a fraction)", (c / d) ** n],
        [exponent(x), a * n + g],
        [exponent(y), e * f - b * n],
      ],
      "Raise each factor in the first parentheses to the power. Simplify the last factor. Then combine the powers that have the same base.",
    );
  },
);

const multiplyPowers = rotate(
  (i) => {
    const [x, y] = letters(i);
    const [c, a, b, d, e, f] = at(
      [
        [1, 6, 9, 6, 4, 2],
        [3, 2, 1, 5, 4, 3],
        [-4, 5, 2, 7, 1, 6],
        [9, 2, 8, 1, 6, 4],
        [-2, 3, 5, -8, 7, 1],
        [6, 1, 4, 4, 8, 3],
        [5, 7, 3, -3, 2, 2],
        [8, 4, 6, 2, 1, 9],
        [7, 1, 5, 3, 9, 2],
        [-6, 8, 1, 4, 3, 7],
        [2, 5, 6, 10, 5, 1],
        [-5, 1, 3, -7, 8, 8],
        [4, 9, 4, 9, 2, 6],
        [12, 3, 7, -2, 6, 5],
        [-1, 7, 8, 11, 4, 1],
      ],
      i,
    );
    return q(
      `Simplify (${mono(c, [x, a], [y, b])})(${mono(d, [x, e], [y, f])}). Write each variable one time.`,
      [
        ["Number in front", c * d],
        [exponent(x), a + e],
        [exponent(y), b + f],
      ],
      "Multiply the numbers. For each variable, count all its factors in the two parentheses. A variable without an exponent is one factor.",
    );
  },
  (i) => {
    const [x] = letters(i + 2);
    const b = at([3, 5, 7, 4, 6], i);
    const [m, n] = at(
      [
        [4, 5],
        [2, 7],
        [6, 3],
        [1, 8],
        [5, 5],
        [9, 2],
        [3, 1],
      ],
      i,
    );
    const [r, s] = at(
      [
        [2, 3],
        [4, 1],
        [3, 3],
        [5, 2],
      ],
      i,
    );
    const [known, total] = at(
      [
        [4, 11],
        [7, 9],
        [1, 6],
        [5, 14],
        [8, 12],
        [3, 10],
      ],
      i,
    );
    return q(
      `Use the rule for a product of powers with the same base. Part 1: ${pow(String(b), m)} · ${pow(String(b), n)} is one power of ${b}. Part 2: Find the value of 2${sup(r)} · ${pow("2", s)}. Part 3: ${pow(x, known)} · ${x}ᵏ = ${pow(x, total)}.`,
      [
        [`Part 1: exponent of ${b}`, m + n],
        ["Part 2: value", 2 ** (r + s)],
        ["Part 3: k", total - known],
      ],
      "The exponent counts equal factors. Write some of the factors if you are not sure. Do not multiply the two bases.",
    );
  },
  (i) => {
    const [x, y] = letters(i + 1);
    const [c, d, e] = at(
      [
        [2, -3, 5],
        [-1, 4, 7],
        [3, 2, 6],
        [-2, -5, 3],
        [10, -1, -4],
      ],
      i,
    );
    const [a, b, f, g, h] = at(
      [
        [2, 3, 4, 1, 5],
        [1, 6, 2, 3, 3],
        [5, 1, 1, 2, 4],
        [3, 4, 6, 5, 1],
        [4, 2, 3, 1, 1],
        [7, 5, 1, 4, 2],
        [2, 2, 5, 8, 3],
      ],
      i,
    );
    return q(
      `Simplify (${mono(c, [x, a])})(${mono(d, [y, b], [x, f])})(${mono(e, [x, g], [y, h])}). Write each variable one time.`,
      [
        ["Number in front", c * d * e],
        [exponent(x), a + f + g],
        [exponent(y), b + h],
      ],
      "Change the order so that the numbers and equal bases are together. Then multiply each group.",
    );
  },
  (i) => {
    const [x, y] = letters(i + 3);
    const box = i % 2 === 0;
    const [c, d, e] = at(
      [
        [4, 3, 2],
        [5, 2, 6],
        [7, 4, 3],
        [6, 8, 5],
        [9, 3, 4],
        [2, 5, 7],
        [8, 2, 10],
      ],
      i,
    );
    const [a, b, f, g, h, k] = at(
      [
        [2, 1, 3, 2, 1, 4],
        [1, 3, 5, 1, 2, 2],
        [4, 2, 1, 5, 3, 1],
        [3, 1, 1, 6, 6, 2],
      ],
      i,
    );
    const sides = [mono(c, [x, a], [y, b]), mono(d, [x, f], [y, g]), mono(e, [x, h], [y, k])];
    return q(
      box
        ? `A box has a length of ${sides[0]} cm, a width of ${sides[1]} cm and a height of ${sides[2]} cm. Simplify the expression for its volume in cubic centimeters.`
        : `A rectangle has a length of ${sides[0]} cm and a width of ${sides[1]} cm. Simplify the expression for its area in square centimeters.`,
      [
        ["Number in front", c * d * (box ? e : 1)],
        [exponent(x), a + f + (box ? h : 0)],
        [exponent(y), b + g + (box ? k : 0)],
      ],
      "Write the product of the lengths. Then put the numbers together and put the factors with the same base together.",
    );
  },
);

const powerOfPower = rotate(
  (i) => {
    const [x] = letters(i);
    const [m, n] = at(
      [
        [3, 4],
        [5, 2],
        [2, 6],
        [7, 3],
        [4, 5],
        [6, 4],
        [8, 2],
        [9, 3],
        [2, 5],
        [10, 3],
        [3, 7],
        [5, 6],
        [4, 4],
        [6, 3],
        [12, 2],
      ],
      i,
    );
    return q(
      `Write (${pow(x, m)})${sup(n)} as a product of equal factors ${pow(x, m)}. Then write each ${pow(x, m)} as a product of factors ${x}.`,
      [
        [`Number of factors ${pow(x, m)}`, n],
        [`Exponent of ${x} in the simplified power`, m * n],
      ],
      "The outside exponent tells how many times the expression in parentheses is a factor. Count all the factors in the full product.",
    );
  },
  (i) => {
    const [b, m, n] = at(
      [
        [2, 3, 2],
        [3, 2, 2],
        [2, 2, 5],
        [10, 2, 3],
        [2, 4, 2],
        [5, 2, 2],
        [3, 3, 2],
        [2, 3, 3],
        [10, 3, 2],
        [4, 2, 2],
        [2, 2, 2],
        [2, 5, 2],
        [3, 2, 3],
        [7, 2, 2],
        [2, 2, 3],
      ],
      i,
    );
    const [x] = letters(i + 1);
    const [k, total] = at(
      [
        [4, 20],
        [3, 21],
        [6, 18],
        [5, 40],
        [2, 22],
        [7, 28],
        [8, 24],
      ],
      i,
    );
    return q(
      `Part 1: Write (${pow(String(b), m)})${sup(n)} as one power of ${b}. Then find its value. Part 2: Find k in (${x}ᵏ)${sup(k)} = ${pow(x, total)}.`,
      [
        [`Part 1: exponent of ${b}`, m * n],
        ["Part 1: value", b ** (m * n)],
        ["Part 2: k", total / k],
      ],
      "Write the outside power as repeated multiplication. Then count the factors of the base.",
    );
  },
  (i) => {
    const [x, y] = letters(i + 2);
    const [a, b, c] = at(
      [
        [2, 3, 4],
        [3, 2, 2],
        [5, 2, 3],
        [4, 3, 2],
        [2, 2, 6],
        [1, 4, 3],
        [6, 2, 2],
      ],
      i,
    );
    const [m, n] = at(
      [
        [4, 3],
        [2, 7],
        [5, 5],
        [3, 8],
      ],
      i,
    );
    return q(
      `Simplify each expression. Part 1: [(${pow(x, a)})${sup(b)}]${sup(c)}. Part 2: (${pow(y, m)})${sup(n)}.`,
      [
        [`Part 1: exponent of ${x}`, a * b * c],
        [`Part 2: exponent of ${y}`, m * n],
      ],
      "In part 1, simplify the power inside the square brackets first. Then use the outside exponent.",
    );
  },
  (i) => {
    const [x, y] = letters(i + 3);
    const [m, n] = at(
      [
        [3, 4],
        [6, 2],
        [5, 3],
        [2, 7],
        [4, 4],
        [7, 2],
        [9, 5],
      ],
      i,
    );
    const [a, b, c] = at(
      [
        [2, 5, 3],
        [4, 2, 7],
        [3, 3, 1],
        [5, 4, 6],
      ],
      i,
    );
    return q(
      `Compare a power of a power with a product of powers. Part 1: (${pow(x, m)})${sup(n)}. Part 2: ${pow(x, m)} · ${pow(x, n)}. Part 3: (${pow(y, a)})${sup(b)} · ${pow(y, c)}.`,
      [
        [`Part 1: exponent of ${x}`, m * n],
        [`Part 2: exponent of ${x}`, m + n],
        [`Part 3: exponent of ${y}`, a * b + c],
      ],
      "Write the factors in each part. In part 1, a group repeats. In part 2, two groups stand next to each other.",
    );
  },
);

/** Exponents [m, n, outside power]. */
const cubes: [number, number, number][] = [
  [2, 1, 3],
  [4, 3, 2],
  [1, 5, 3],
  [3, 2, 4],
  [6, 1, 2],
  [5, 4, 3],
  [1, 3, 5],
];
const powerOfProduct = rotate(
  (i) => {
    const [x, y] = letters(i);
    const [m, n, p] = at(cubes, i);
    const c = at(p > 3 ? [2, 3] : [3, 5, 2, 4], i);
    return q(
      `Simplify (${mono(c, [x, m], [y, n])})${sup(p)}.`,
      [
        ["Number in front", c ** p],
        [exponent(x), m * p],
        [exponent(y), n * p],
      ],
      "The outside exponent applies to each factor in the parentheses. The number is also a factor.",
    );
  },
  (i) => {
    const [x, y] = letters(i + 1);
    const cube = i % 2 === 0;
    const c = at([4, 7, 5, 9, 10, 6, 2], i);
    const [m, n] = at(
      [
        [2, 1],
        [3, 2],
        [1, 4],
        [5, 1],
        [2, 3],
      ],
      i,
    );
    const p = cube ? 3 : 2;
    return q(
      `A ${cube ? "cube" : "square"} has a side length of ${mono(c, [x, m], [y, n])} centimeters. Simplify the expression for its ${cube ? "volume in cubic" : "area in square"} centimeters.`,
      [
        ["Number in front", c ** p],
        [exponent(x), m * p],
        [exponent(y), n * p],
      ],
      `Use the side length as a factor ${cube ? "three" : "two"} times. Put it in parentheses first.`,
    );
  },
  (i) => {
    const [x, y] = letters(i + 2);
    const [m, n, p] = at(cubes, i + 2);
    const c = -at(p > 3 ? [2, 1, 3] : [2, 4, 5, 1, 6], i);
    return q(
      `Compare two expressions. Part 1: Simplify (${mono(c, [x, m], [y, n])})${sup(p)}. Part 2: Simplify −(${mono(-c, [x, n])})${sup(p)}.`,
      [
        ["Part 1: number in front", c ** p],
        [`Part 1: exponent of ${x}`, m * p],
        [`Part 1: exponent of ${y}`, n * p],
        ["Part 2: number in front", -((-c) ** p)],
        [`Part 2: exponent of ${x}`, n * p],
      ],
      "Check if the negative sign is inside the parentheses. Only a sign inside is raised to the power.",
    );
  },
  (i) => {
    const [x, y] = plainLetters(i);
    const [c, p] = at(
      [
        [3, 3],
        [6, 2],
        [2, 5],
        [4, 3],
        [10, 2],
        [2, 4],
        [5, 3],
        [9, 2],
      ],
      i,
    );
    const [m, n] = at(
      [
        [4, 2],
        [1, 5],
        [3, 1],
        [7, 3],
        [2, 6],
      ],
      i,
    );
    return q(
      `Find the positive number c and the exponents m and n that make this equation true: (c${x}ᵐ${y}ⁿ)${sup(p)} = ${mono(c ** p, [x, m * p], [y, n * p])}.`,
      [
        ["c", c],
        ["m", m],
        ["n", n],
      ],
      "Raise each factor on the left side to the outside power. Then compare it with the matching factor on the right side.",
    );
  },
);

const dividePowers = rotate(
  (i) => {
    const [x, y] = letters(i);
    const [q1, d] = at(
      [
        [-4, 8],
        [4, 6],
        [7, -5],
        [3, 9],
        [-6, -4],
        [5, 2],
        [8, 3],
        [-2, 12],
      ],
      i,
    );
    const [a, b, e] = at(
      [
        [3, 1, 4],
        [9, 3, 2],
        [7, 6, 5],
        [8, 2, 3],
        [5, 4, 7],
        [10, 4, 1],
        [6, 1, 6],
      ],
      i,
    );
    // The second variable can be missing in the denominator. Then it can be 0.
    const kind = i % 3;
    const [bottomX, bottomY] = [kind === 1 ? 0 : b, kind === 2 ? 0 : 1 + (i % 2)];
    const top = mono(q1 * d, [x, a], [y, e + bottomY]);
    const options = [x, y, `${x} and ${y}`, "None of the variables"].map((s, j) =>
      j < 2 ? `Only ${s}` : j === 2 ? `The two variables ${s}` : s,
    );
    return q(
      `Simplify ${top}/(${mono(d, [x, bottomX], [y, bottomY])}). Then use the original denominator to find which variables cannot be 0.`,
      [
        ["Number in front", q1],
        [exponent(x), a - bottomX],
        [exponent(y), e],
        pick("Variables that cannot be 0", options[kind === 0 ? 2 : kind === 1 ? 1 : 0], options),
      ],
      "Divide the numbers. For each variable, remove the same number of factors from the numerator and the denominator. The restriction comes from the denominator before you simplify.",
    );
  },
  (i) => {
    const [b, m, n] = at(
      [
        [26, 6, 4],
        [5, 9, 6],
        [2, 12, 7],
        [10, 11, 5],
        [3, 8, 4],
        [7, 10, 8],
        [4, 7, 4],
        [6, 5, 2],
        [2, 15, 9],
        [9, 6, 4],
        [12, 8, 6],
        [3, 11, 6],
        [10, 9, 2],
        [5, 7, 3],
        [8, 13, 10],
      ],
      i,
    );
    const [x] = letters(i + 1);
    const [top, left] = at(
      [
        [12, 5],
        [9, 7],
        [14, 6],
        [10, 1],
        [8, 3],
        [15, 11],
        [13, 4],
      ],
      i,
    );
    return q(
      `Part 1: Write ${pow(String(b), m)}/${b}${sup(n)} as one power of ${b}. Then find its value. Part 2: Find k in ${pow(x, top)}/${x}ᵏ = ${pow(x, left)}. The variable ${x} is not 0.`,
      [
        [`Part 1: exponent of ${b}`, m - n],
        ["Part 1: value", b ** (m - n)],
        ["Part 2: k", top - left],
      ],
      "Write the factors in the numerator and in the denominator. Equal factors make 1. Count the factors that stay.",
    );
  },
  (i) => {
    const [x, y] = letters(i + 2);
    const [w, l] = at(
      [
        [5, 7],
        [4, 9],
        [6, 3],
        [8, 5],
        [3, 12],
        [7, 6],
        [2, 11],
      ],
      i,
    );
    const [a, b, c, d] = at(
      [
        [2, 1, 5, 3],
        [1, 3, 6, 2],
        [4, 2, 1, 5],
        [3, 5, 4, 1],
        [6, 1, 2, 7],
      ],
      i,
    );
    const box = i % 2 === 1;
    return q(
      `A ${box ? "box" : "rectangle"} has ${box ? "a volume" : "an area"} of ${mono(w * l, [x, a + c], [y, b + d])} ${box ? "cubic" : "square"} centimeters. Its ${box ? "base area" : "width"} is ${mono(w, [x, a], [y, b])} ${box ? "square centimeters" : "centimeters"}. The variables are positive. Simplify the expression for its ${box ? "height" : "length"} in centimeters.`,
      [
        ["Number in front", l],
        [exponent(x), c],
        [exponent(y), d],
      ],
      `Divide the ${box ? "volume by the base area" : "area by the width"}. Divide the numbers. Then work with one variable at a time.`,
    );
  },
  (i) => {
    const [x, y] = letters(i + 3);
    const z = "z";
    const [c, d] = at(
      [
        [32, -8],
        [45, 9],
        [-28, 7],
        [6, 6],
        [-54, -6],
        [40, 5],
        [21, -21],
      ],
      i,
    );
    const [a, b, e] = at(
      [
        [2, 1, 3],
        [5, 4, 1],
        [1, 6, 2],
        [3, 2, 7],
      ],
      i,
    );
    const [f, g, h] = at(
      [
        [1, 1, 2],
        [3, 2, 4],
        [2, 5, 1],
        [4, 3, 3],
        [6, 1, 5],
      ],
      i,
    );
    return q(
      `Simplify (${mono(c, [x, a + f], [y, b + g], [z, e + h])}) ÷ (${mono(d, [x, f], [y, g], [z, h])}). ${NONZERO}`,
      [
        ["Number in front", c / d],
        [exponent(x), a],
        [exponent(y), b],
        [exponent(z), e],
      ],
      "Write the division as a fraction. Divide the numbers. For each variable, count the factors that stay after you remove equal factors.",
    );
  },
);

/** [c, d, exponents a, b, e, outside power] for (c·xᵃ·yᵇ/(d·zᵉ))ⁿ */
const quotientParts: [number, number, number, number, number, number][] = [
  [3, 7, 1, 3, 2, 2],
  [2, 5, 2, 1, 3, 3],
  [4, 3, 3, 2, 1, 2],
  [5, 2, 1, 4, 5, 3],
  [1, 10, 2, 7, 1, 3],
  [2, 3, 4, 1, 2, 4],
  [9, 4, 5, 2, 3, 2],
  [3, 2, 1, 6, 4, 4],
  [6, 5, 2, 3, 4, 2],
  [2, 3, 3, 1, 5, 5],
  [7, 2, 5, 1, 2, 2],
  [3, 10, 4, 3, 1, 3],
  [4, 5, 1, 2, 6, 3],
  [8, 3, 6, 5, 3, 2],
  [1, 2, 3, 4, 1, 5],
];
const powerOfQuotient = rotate(
  (i) => {
    const [x, y] = letters(i);
    const [c, d, a, b, e, n] = at(quotientParts, i);
    return q(
      `Simplify (${mono(c, [x, a], [y, b])}/(${mono(d, ["q", e])}))${sup(n)} for q ≠ 0.`,
      [
        ["Number in the numerator", c ** n],
        [exponent(x), a * n],
        [exponent(y), b * n],
        ["Number in the denominator", d ** n],
        ["Exponent of q in the denominator", e * n],
      ],
      "Raise the numerator and the denominator to the power. In each one, the power applies to each factor.",
    );
  },
  (i) => {
    const [c, d, n] = at(
      [
        [2, 5, 3],
        [3, 4, 2],
        [1, 2, 5],
        [7, 10, 2],
        [2, 3, 4],
        [5, 6, 2],
        [4, 3, 3],
        [9, 5, 2],
      ],
      i,
    );
    const [x, y] = letters(i + 1);
    const [k, a, b, p] = at(
      [
        [5, 2, 7, 2],
        [3, 4, 1, 3],
        [2, 5, 3, 5],
        [10, 1, 6, 3],
        [4, 3, 2, 3],
      ],
      i,
    );
    return q(
      `Part 1: Find (${c}/${d})${sup(n)}. Enter a fraction. Part 2: Simplify (${mono(1, [x, a], [y, b])}/${k})${sup(p)}.`,
      [
        ["Part 1: value", (c / d) ** n],
        [`Part 2: exponent of ${x}`, a * p],
        [`Part 2: exponent of ${y}`, b * p],
        ["Part 2: number in the denominator", k ** p],
      ],
      "Write the power as repeated multiplication of the fraction. Multiply the numerators. Then multiply the denominators.",
    );
  },
  (i) => {
    const [x, y] = letters(i + 2);
    const [c, d, a, , e, n] = at(quotientParts, i + 3);
    const b = 1 + (i % 4);
    return q(
      `Simplify (−${mono(c, [x, a])}/(${mono(d, [y, e], ["z", b])}))${sup(n)}. The variables ${y} and z are not 0. Put a negative sign, if there is one, in the numerator.`,
      [
        ["Number in the numerator", (-c) ** n],
        [`Exponent of ${x}`, a * n],
        ["Number in the denominator", d ** n],
        [exponent(y), e * n],
        [exponent("z"), b * n],
      ],
      "Raise each factor in the numerator and in the denominator to the power. The negative sign is also in the parentheses.",
    );
  },
  (i) => {
    const [x, y] = plainLetters(i);
    const [c, d, n] = at(
      [
        [2, 5, 3],
        [3, 8, 2],
        [5, 4, 3],
        [2, 3, 5],
        [6, 7, 2],
        [3, 2, 4],
        [4, 9, 2],
      ],
      i,
    );
    const [a, b] = at(
      [
        [2, 3],
        [5, 1],
        [3, 4],
        [1, 6],
      ],
      i,
    );
    return q(
      `A power of a quotient is (c${x}ᵐ/(d${y}ᵏ))${sup(n)}. It simplifies to ${mono(c ** n, [x, a * n])}/(${mono(d ** n, [y, b * n])}). The numbers c and d are positive. Find c, d, m and k.`,
      [
        ["c", c],
        ["d", d],
        ["m", a],
        ["k", b],
      ],
      "Raise each factor in the parentheses to the outside power. Compare the result with the given numerator and denominator.",
    );
  },
);

// ---------- 671: negative exponents ----------

const PLACE = ["In the numerator", "In the denominator"];
/** Two fields for a variable with the final exponent n, which is not 0. */
const placed = (v: string, n: number): Field[] => [
  [`Positive exponent of ${v}`, Math.abs(n)],
  pick(`Position of ${v}`, PLACE[n > 0 ? 0 : 1], PLACE),
];
const POSITIVE = "Use only positive exponents.";
const negativeExponents = rotate(
  (i) => {
    const [x, y] = letters(i);
    const [a, b, c, d] = at(
      [
        [6, -7, 4, 2],
        [-3, 5, 2, -4],
        [2, -1, 7, -6],
        [-5, 8, -9, 3],
        [4, 3, -2, 5],
        [-6, -2, 1, 4],
        [3, -4, 8, -9],
        [-2, -8, -7, 1],
        [5, 2, -4, 9],
        [-7, 6, -3, -2],
        [1, -5, 6, 1],
        [8, 3, 2, -8],
      ],
      i,
    );
    return q(
      `Simplify ${mono(1, [x, a], [y, b])}/(${mono(1, [x, c], [y, d])}). ${POSITIVE} ${NONZERO} Give the exponent and the position of each variable.`,
      [...placed(x, a - c), ...placed(y, b - d)],
      "Subtract the exponents for each base. Then a power with a negative exponent changes its position in the fraction.",
    );
  },
  (i) => {
    const [b, n] = at(
      [
        [7, 2],
        [2, 5],
        [3, 4],
        [10, 3],
        [5, 3],
        [4, 2],
        [6, 2],
      ],
      i,
    );
    const [c, d, m] = at(
      [
        [2, 3, 3],
        [5, 4, 2],
        [1, 6, 2],
        [3, 10, 3],
        [2, 7, 2],
      ],
      i,
    );
    const [k, e, r] = at(
      [
        [5, 2, 3],
        [6, 3, 2],
        [12, 2, 4],
        [3, 5, 2],
      ],
      i,
    );
    return q(
      `Write each number without an exponent. Enter an integer or a fraction. Part 1: ${b}${sup(-n)}. Part 2: (${c}/${d})${sup(-m)}. Part 3: ${k} · ${e}${sup(-r)}.`,
      [
        ["Part 1", 1 / b ** n],
        ["Part 2", (d / c) ** m],
        ["Part 3", k / e ** r],
      ],
      "A negative exponent tells you to use the reciprocal of the base. In part 3, the exponent applies only to the number that it follows.",
    );
  },
  (i) => {
    const [x, y] = letters(i + 1);
    const [c, d] = at(
      [
        [2, 4],
        [15, 5],
        [6, 9],
        [12, 3],
        [10, 4],
        [3, 12],
        [8, 20],
      ],
      i,
    );
    const [a, b, e, f] = at(
      [
        [-2, 3, 1, -1],
        [6, -9, 1, -11],
        [-4, -3, -7, 2],
        [5, 2, 8, -3],
        [-1, 4, -6, 9],
      ],
      i,
    );
    return q(
      `Simplify ${mono(c, [x, a], [y, b])}/(${mono(d, [x, e], [y, f])}). ${POSITIVE} ${NONZERO} ${FRACTION_NOTE}`,
      [
        ["Number in front (an integer or a fraction)", c / d],
        ...placed(x, a - e),
        ...placed(y, b - f),
      ],
      "Simplify the number. Subtract the exponents for each base. Take care when you subtract a negative number.",
    );
  },
  (i) => {
    const [x, y] = letters(i + 2);
    const c = at([2, 3, 5, 4, 10], i);
    const [a, b, p] = at(
      [
        [-3, 2, 2],
        [4, -1, 3],
        [-2, 5, 1],
        [1, -6, 2],
        [-5, 3, 3],
        [2, -4, 1],
        [-1, -2, 2],
      ],
      i,
    );
    return q(
      `Simplify (${mono(c, [x, a], [y, b])})${sup(-p)}. ${POSITIVE} ${NONZERO} ${FRACTION_NOTE}`,
      [
        ["Number in front (an integer or a fraction)", 1 / c ** p],
        ...placed(x, -a * p),
        ...placed(y, -b * p),
      ],
      "Raise each factor in the parentheses to the outside power. Multiply the exponents. Then remove the negative exponents.",
    );
  },
  (i) => {
    const [big, small, unit, x, y] = at(
      [
        [3, -5, "meters", "height of a hill", "width of a grain of dust"],
        [2, -3, "millimeters", "length of a cable", "thickness of a film"],
        [-2, -8, "meters", "length of an insect", "length of a virus"],
        [5, -4, "grams", "mass of a truck", "mass of a seed"],
        [-1, -7, "meters", "width of a hand", "length of a light wave"],
        [4, -6, "seconds", "time of a flight", "time of a computer step"],
        [-3, -9, "meters", "width of a wire", "width of a molecule"],
        [6, -2, "liters", "volume of a pool", "volume of a spoon"],
        [1, -5, "meters", "length of a bus", "width of a blood cell"],
        [-4, -6, "grams", "mass of a grain of sand", "mass of a dust particle"],
        [7, -3, "meters", "width of a planet", "length of an ant"],
        [0, -4, "meters", "height of a table", "thickness of a hair"],
      ] as [number, number, string, string, string][],
      i,
    );
    const [k, m] = at(
      [
        [4, 3],
        [5, 1],
        [9, 2],
        [2, 4],
        [8, 5],
      ],
      i,
    );
    return q(
      `In a model, the ${x} is 10${sup(big)} ${unit} and the ${y} is 10${sup(small)} ${unit}. Part 1: The first value is 10ⁿ times the second value. Find n. Part 2: Write the second value as a fraction 1/D without an exponent. Part 3: ${k}/t${sup(-m)} = ${k}tᵏ. Find k.`,
      [
        ["Part 1: n", big - small],
        ["Part 2: D", 10 ** -small],
        ["Part 3: k", m],
      ],
      "Divide the first value by the second value. Subtract the exponents. In part 3, write the negative exponent as a reciprocal first.",
    );
  },
);

// ---------- 672: zero exponents ----------

const zeroExponents = rotate(
  (i) => {
    const b = at([5, 3, 8, 12, 7, 4, 9], i);
    const c = at([6, 2, 10, 4, 11], i);
    const [m, k] = at(
      [
        [3, 4],
        [2, 7],
        [5, 1],
        [4, 9],
      ],
      i,
    );
    const variant = i % 3;
    const swap = i % 4 > 1;
    const [text, value] = [
      [`${c} − ${b}⁰`, c - 1],
      [`${c} · ${b}⁰ + ${k}`, c + k],
      [`${c} − (−${b})⁰`, c - 1],
    ][variant] as [string, number];
    return q(
      `Find the value of each expression. The position of the parentheses is important. Part 1: ${swap ? `−${b}⁰` : `(−${b})⁰`}. Part 2: ${swap ? `(−${b})⁰` : `−${b}⁰`}. Part 3: ${text}. Part 4: ${m} · (${k}/${b + 1})⁰ + 2⁰.`,
      [
        ["Part 1", swap ? -1 : 1],
        ["Part 2", swap ? 1 : -1],
        ["Part 3", value],
        ["Part 4", m + 1],
      ],
      "Find the base of each zero exponent first. A negative sign belongs to the base only if it is inside the parentheses. Then follow the order of operations.",
    );
  },
  (i) => {
    const [a, x] = at(
      [
        [2, -4],
        [3, 2],
        [5, -3],
        [4, 6],
        [-2, 5],
        [7, -1],
        [6, 1 / 2],
        [-3, -8],
      ],
      i,
    );
    const [k, c] = at(
      [
        [1, 0],
        [4, 3],
        [-2, 5],
        [6, -1],
        [3, -7],
      ],
      i,
    );
    const t = at(["t", "x", "n"], i);
    const base = `(${mono(a, [t, 1])}${plus(-a * x)})⁰`;
    return q(
      `Simplify ${k === 1 ? "" : num(k)}${base}${plus(c)}. One value of ${t} is not allowed. Find this value. Then give the value of the expression for all other inputs. ${FRACTION_NOTE}`,
      [
        [`Value of ${t} that is not allowed`, x],
        ["Value of the expression for each allowed input", k + c],
      ],
      "The base of a zero exponent cannot be 0. Write an equation for the input that makes the base 0. For the value, replace only the power.",
    );
  },
  (i) => {
    const [x, y] = letters(i);
    const kind = i % 4;
    const [c, m, n, d] = at(
      [
        [4, 2, 3, 7],
        [6, 5, 2, 9],
        [-3, 4, 1, 2],
        [8, 3, 5, 3],
        [5, 2, 6, 4],
      ],
      i,
    );
    const v = at([2, 3, -1], i);
    const w = at([-2, 3, 4], i);
    // Each row: expression, value at the given inputs, variables that cannot be 0.
    const [text, value, bad] = [
      [`${mono(c, [x, 1])}⁰${pow(y, 2)}`, c * w * w, 0],
      [`${num(c)}(${mono(d, [x, m], [y, n])}/11)⁰`, c, 2],
      [`${pow(x, 2)} + (${mono(d, [y, m])})⁰`, v * v + 1, 1],
      [`${num(c)}(${mono(d, [x, m])}/(${mono(2, [y, n])}))⁰ + ${d}`, c + d, 2],
    ][kind] as [string, number, number];
    const options = [
      `Only ${x}`,
      `Only ${y}`,
      `The two variables ${x} and ${y}`,
      "None of the variables",
    ];
    return q(
      `Look at the expression ${text}. Find its value at ${x} = ${num(v)} and ${y} = ${num(w)}. Then find which variables cannot be 0. The expression must have a value.`,
      [
        ["Value at the given inputs", value],
        pick("Variables that cannot be 0", options[bad], options),
      ],
      "Find the base of the zero exponent. If there are no parentheses, the exponent applies only to the symbol directly before it. Then see which values make this base or a denominator 0.",
    );
  },
  (i) => {
    const [x, y] = letters(i + 1);
    const [k, d] = at(
      [
        [3, 4],
        [-5, 2],
        [7, 3],
        [2, 9],
        [-4, 6],
        [8, 5],
        [6, -7],
      ],
      i,
    );
    const [a, b, e] = at(
      [
        [5, 3, 1],
        [2, 6, 4],
        [4, 5, 2],
        [7, 4, 3],
        [3, 8, 1],
      ],
      i,
    );
    const v = at([2, 3, -2], i);
    return q(
      `Simplify ${mono(k * d, [x, a], [y, b])}/(${mono(d, [x, a], [y, e])}). ${NONZERO} Use the rule for division of powers for each variable. Then find the value when ${x} = 10 and ${y} = ${num(v)}.`,
      [
        [`Exponent of ${x} after you subtract`, 0],
        [`Value of the power of ${x}`, 1],
        [`Exponent of ${y} after you subtract`, b - e],
        [`Value of the expression`, k * v ** (b - e)],
      ],
      "Subtract the exponents for each variable. A nonzero number divided by itself tells you the value of the zero power.",
    );
  },
);

// ---------- 673: radicals and rational exponents ----------

const rootSign = (n: number) => (n === 2 ? "√" : n === 3 ? "∛" : `${sup(n)}√`);
/** [root value, index, power] for (rootⁿ)^(m/n) */
const exactPowers: [number, number, number][] = [
  [2, 5, 3],
  [3, 4, 3],
  [7, 2, 3],
  [5, 3, 2],
  [2, 4, 5],
  [3, 5, 2],
  [10, 3, 2],
  [3, 6, 5],
  [4, 3, 2],
  [9, 2, 3],
  [2, 7, 3],
  [6, 3, 2],
  [5, 2, 3],
  [4, 5, 2],
  [2, 3, 7],
];
const exponentsMN: [number, number][] = [
  [2, 5],
  [3, 4],
  [4, 3],
  [5, 2],
  [2, 3],
  [5, 6],
  [3, 2],
  [7, 4],
];
const rationalExponents = rotate(
  (i) => {
    const [r, n, m] = at(exactPowers, i);
    const [p, s] = at(exponentsMN, i);
    const [x, y] = plainLetters(i);
    const c = at([2, 5, 3, 7], i);
    const [t, e] = at(
      [
        [3, 2],
        [2, 3],
        [4, 3],
        [2, 1],
        [5, 4],
        [3, 1],
        [4, 1],
      ],
      i,
    );
    return q(
      `The variables are positive. Part 1: Write ${c} · ${rootSign(s)}(${pow(x, p)}) as ${c}${x}ᵏ. Part 2: Write ${rootSign(t)}(${x}${pow(y, e)}) as ${x}ᵖ${y}ʳ. Part 3: Write ${r ** n}^(${m}/${n}) with a radical and find its value. ${FRACTION_NOTE}`,
      [
        ["Part 1: k", p / s],
        ["Part 2: p", 1 / t],
        ["Part 2: r", e / t],
        ["Part 3: index of the radical", n],
        ["Part 3: value", r ** m],
      ],
      "The index of the radical becomes one part of the fraction. The power becomes the other part. In part 3, take the root before you use the power.",
    );
  },
  (i) => {
    const [m, n] = at(
      [
        [2, 5],
        [3, 4],
        [2, 3],
        [4, 3],
        [3, 5],
      ],
      i,
    );
    const [x] = plainLetters(i + 1);
    const c = at([7, 5, 3, 11], i);
    const kind = i % 3;
    const all = [
      `${c} · ${rootSign(n)}(${pow(x, m)})`,
      `${rootSign(n)}((${c}${x})${sup(m)})`,
      `${c} · ${rootSign(m)}(${pow(x, n)})`,
      `${rootSign(n)}(${c}${pow(x, m)})`,
    ];
    const text = [`${c}${x}^(${m}/${n})`, `(${c}${x})^(${m}/${n})`, `${c}${x}^(${n}/${m})`][kind];
    const s = at([2, 3, 4, 5, 6, 10, 7], i);
    const faces = i % 2 === 0;
    return q(
      `Part 1: Select the radical form of ${text}. The variable ${x} is positive. Part 2: ${
        faces
          ? `A cube has a volume of V = ${s ** 3} cubic centimeters. Its surface area is 6Vʳ square centimeters. Find r and the surface area.`
          : `A square has an area of A = ${s ** 2} square centimeters. A cube has the same side length. The volume of the cube is Aʳ cubic centimeters. Find r and the volume.`
      } ${FRACTION_NOTE}`,
      [
        pick("Part 1: radical form", all[kind], all),
        ["Part 2: r", faces ? 2 / 3 : 3 / 2],
        [
          faces
            ? "Part 2: surface area in square centimeters"
            : "Part 2: volume in cubic centimeters",
          faces ? 6 * s * s : s ** 3,
        ],
      ],
      "In part 1, see which base the exponent applies to. In part 2, write the side length as a power first. Then square or cube it.",
    );
  },
  (i) => {
    const months = at([3, 4, 6, 8, 9, 2, 10], i);
    const g = gcd(months, 12);
    const [m, n] = [months / g, 12 / g];
    const rate = at([1.047, 1.06, 1.035, 1.08, 1.025], i);
    const price = at([200, 350, 80, 1250], i);
    return q(
      `A price of ${price} dollars is multiplied by ${rate} each year. After t years the price is ${price}(${rate})ᵗ dollars. Find the price after ${months} months. First write the power as a radical in this form: the nth root of ${rate}ᵐ. Use t in lowest terms. ${FRACTION_NOTE}`,
      [
        ["t in years", months / 12],
        ["n, the index of the radical", n],
        ["m, the power inside the radical", m],
        ["Price in dollars, to the nearest cent", round(price * rate ** (months / 12), 2)],
      ],
      "Change the months to a fraction of a year. Write the fraction in lowest terms. Use its two numbers in the radical. Round only at the end.",
    );
  },
  (i) => {
    const [r, n, m] = at(exactPowers, i + 6);
    const c = at([70, 5, 12, 3, 20], i);
    const [out, what] = at(
      [
        ["E", "energy use of an animal in Calories"],
        ["P", "output of a factory in units"],
        ["L", "length of a plant in millimeters"],
        ["T", "time of one orbit in days"],
      ],
      i,
    );
    const [p, s] = at(exponentsMN, i + 3);
    const [x] = plainLetters(i + 2);
    return q(
      `A model for the ${what} is ${out} = ${c}w^(${m}/${n}), where w is the size. Part 1: Write the model as ${out} = ${c}(ᵏ√w)ʲ. Then find ${out} for w = ${r ** n}. Part 2: Write (${rootSign(s)}${x})${sup(p)} as ${x}ʳ for ${x} > 0. ${FRACTION_NOTE}`,
      [
        ["Part 1: k, the index of the radical", n],
        ["Part 1: j, the power", m],
        [`Part 1: ${out}`, c * r ** m],
        ["Part 2: r", p / s],
      ],
      "The denominator of the exponent tells you which root to take. The numerator tells you the power. Multiply by the number in front last.",
    );
  },
);

// ---------- 675: simplify radical expressions ----------

/** Writes the square root of n as [number in front, number under the radical]. */
const squareRoot = (n: number, k = 2): [number, number] => {
  let out = 1;
  for (let b = 2; b ** k <= n; b++) while (n % b ** k === 0) [n, out] = [n / b ** k, out * b];
  return [out, n];
};
const SIMPLE = "Use simplest form: the number under the radical is as small as possible.";
const STAYS = (x: string, y: string) => [`${x} only`, `${y} only`, `${x} and ${y}`, "No variable"];

const simplifyRadicals = rotate(
  (i) => {
    const n = at([52, 72, 180, 98, 75, 128, 63, 162, 80, 245, 108, 150], i);
    const [p, s] = at(
      [
        [8, 12],
        [21, 6],
        [10, 15],
        [6, 18],
        [14, 35],
        [20, 15],
        [27, 6],
        [12, 15],
        [22, 6],
        [24, 10],
        [18, 10],
      ],
      i,
    );
    const [a, b] = squareRoot(n);
    const [c, d] = squareRoot(p * s);
    return q(
      `Simplify each expression. ${SIMPLE} Part 1: Write √${n} as a√b. Part 2: Write √${p} · √${s} as c√d.`,
      [
        ["Part 1: a", a],
        ["Part 1: b", b],
        ["Part 2: c", c],
        ["Part 2: d", d],
      ],
      "Find the greatest perfect square that is a factor. In part 2, multiply the numbers under the radicals first.",
    );
  },
  (i) => {
    const [n, m] = at(
      [
        [75, 7],
        [8, 9],
        [45, 4],
        [98, 5],
        [12, 11],
        [200, 3],
        [54, 5],
        [28, 3],
        [72, 7],
        [147, 10],
        [80, 9],
        [99, 8],
      ],
      i,
    );
    const [d, r, s] = at(
      [
        [2, 5, 3],
        [3, 2, 5],
        [5, 4, 2],
        [7, 3, 2],
        [2, 6, 7],
        [3, 4, 2],
        [6, 2, 5],
      ],
      i,
    );
    const [a, b] = squareRoot(n);
    return q(
      `Simplify each expression. ${SIMPLE} Part 1: Write √(${n}/${m * m}) as a√b/c. Part 2: Write √${r * r * s * d}/√${d} as p√q.`,
      [
        ["Part 1: a", a],
        ["Part 1: b", b],
        ["Part 1: c", m],
        ["Part 2: p", r],
        ["Part 2: q", s],
      ],
      "The root of a quotient is the quotient of the roots. In part 2, divide the numbers under the radicals first.",
    );
  },
  (i) => {
    const [x, y] = letters(i);
    const [p, s] = at(
      [
        [6, 10],
        [3, 15],
        [2, 14],
        [5, 10],
        [6, 3],
        [7, 21],
        [15, 10],
      ],
      i,
    );
    const [a, b, c] = at(
      [
        [3, 1, 4],
        [5, 2, 1],
        [1, 3, 6],
        [4, 3, 3],
        [7, 4, 2],
        [2, 6, 5],
        [3, 6, 3],
        [6, 2, 7],
        [5, 4, 8],
        [1, 8, 1],
        [2, 2, 9],
      ],
      i,
    );
    const total = a + b;
    const [k, r] = squareRoot(p * s);
    const left = (total % 2 ? 1 : 0) + (c % 2 ? 2 : 0);
    const options = STAYS(x, y);
    return q(
      `Simplify √(${mono(p, [x, a])}) · √(${mono(s, [x, b], [y, c])}) for ${x} ≥ 0 and ${y} ≥ 0. Use simplest form.`,
      [
        ["Number in front of the radical", k],
        [`Exponent of ${x} in front of the radical`, Math.floor(total / 2)],
        [`Exponent of ${y} in front of the radical (0 if ${y} is not there)`, Math.floor(c / 2)],
        ["Number under the radical", r],
        pick("Variables under the radical", options[[3, 0, 1, 2][left]], options),
      ],
      "Multiply the expressions under the radicals. Then separate each power into a perfect square and the factor that stays.",
    );
  },
  (i) => {
    const [x, y] = plainLetters(i);
    const [k, r] = at(
      [
        [3, 2],
        [2, 5],
        [-3, 3],
        [5, 2],
        [2, 7],
        [-2, 6],
        [4, 3],
        [10, 2],
      ],
      i,
    );
    const [e, rest] = at(
      [
        [2, 2],
        [1, 1],
        [3, 2],
        [4, 1],
        [2, 1],
      ],
      i,
    );
    const [s, t] = at(
      [
        [2, 5],
        [1, 4],
        [4, 4],
        [2, 3],
        [7, 1],
        [5, 5],
        [2, 9],
      ],
      i,
    );
    const under = r * k ** 3;
    return q(
      `Simplify each expression. The variable ${x} is a real number. Part 1: Write ∛(${mono(under, [x, 3 * e + rest])}) as c${x}ᵐ · ∛(d${x}ⁿ). The number d is positive and as small as possible, and n is 1 or 2. Part 2: Write ∛(${pow(y, s)}) · ∛(${pow(y, t)}) as ${y}ʲ · ∛(${y}ᵏ), where k is 1 or 2. The variable ${y} is also a real number.`,
      [
        ["Part 1: c", k],
        ["Part 1: m", e],
        ["Part 1: d", r],
        ["Part 1: n", rest],
        ["Part 2: j", Math.floor((s + t) / 3)],
        ["Part 2: k", (s + t) % 3],
      ],
      "Find the greatest perfect cube that is a factor of the number. Separate the power of the variable into groups of three factors. In part 2, multiply the expressions under the radicals first.",
    );
  },
  (i) => {
    const [x] = letters(i + 2);
    // [number under the radical, index, exponent under the radical, number in front]
    const [n, index, e, c] = at(
      [
        [16, 2, 2, 4],
        [25, 2, 4, 5],
        [-27, 3, 3, -3],
        [81, 4, 4, 3],
        [343, 3, 6, 7],
        [36, 2, 6, 6],
        [16, 4, 8, 2],
        [-8, 3, 9, -2],
        [49, 2, 2, 7],
        [32, 5, 5, 2],
        [100, 2, 10, 10],
        [9, 2, 8, 3],
      ],
      i,
    );
    const out = e / index;
    const size = Math.abs(c);
    const options = [
      mono(size, [x, out]),
      mono(-size, [x, out]),
      `${size}|${pow(x, out)}|`,
      `−${size}|${pow(x, out)}|`,
    ];
    const absolute = index % 2 === 0 && out % 2 === 1;
    const v = at([-2, -3, -1], i);
    const [top, bottom, root, result] = at(
      [
        [54, 2, 3, 3],
        [50, 2, 2, 5],
        [48, 3, 4, 2],
        [40, 5, 3, 2],
        [98, 2, 2, 7],
        [405, 5, 4, 3],
        [108, 3, 2, 6],
      ],
      i,
    );
    const inner = mono(n, [x, e]);
    return q(
      `Part 1: Simplify ${rootSign(index)}(${inner}). The variable ${x} can be any real number, also a negative number. Use an absolute value only if it is necessary. Part 2: Find ${rootSign(root)}${top}/${rootSign(root)}${bottom}.`,
      [
        pick("Part 1: simplest form", options[absolute ? 2 : c < 0 ? 1 : 0], options),
        [`Part 1: value when ${x} = ${num(v)}`, absolute ? c * Math.abs(v ** out) : c * v ** out],
        ["Part 2: value", result],
      ],
      "An even root is never negative. An odd root has the same sign as the number under the radical. Test your form with a negative number.",
    );
  },
);

const skill = (name: string, make: (seed: number) => Question): SkillQuestions => ({
  id: `math.us-hs.skill.${name}`,
  make,
});

export const b09: SkillQuestions[] = [
  skill("identify-line-and-point-symmetry-of-graphs", symmetry),
  skill("identify-relative-and-absolute-extrema-from-graphs", extrema),
  skill("graph-reflections-stretches-and-compressions-of-parent-funct", graphScales),
  skill("graph-vertical-and-horizontal-shifts-of-parent-functions", graphShifts),
  skill("source-objective-1-10", describeShifts),
  skill("source-objective-2-10", describeScales),
  skill("source-objective-3-10", writeEquations),
  skill("solve-and-graph-one-variable-and-two-variable-linear-inequal", linearInequalities),
  skill("apply-the-product-rule-quotient-rule-and-power-rule-to-simpl", simplifyPowers),
  skill("multiply-powers-with-the-same-base", multiplyPowers),
  skill("raise-a-power-to-a-power", powerOfPower),
  skill("raise-a-product-to-a-power", powerOfProduct),
  skill("divide-powers-with-the-same-base", dividePowers),
  skill("raise-a-quotient-to-a-power", powerOfQuotient),
  skill("rewrite-expressions-with-negative-exponents-using-positive-e", negativeExponents),
  skill("simplify-expressions-with-zero-exponents", zeroExponents),
  skill("simplify-expressions-in-exponential-or-radical-form", rationalExponents),
  skill("simplify-radical-expressions", simplifyRadicals),
];
