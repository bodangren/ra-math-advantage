import { choice, q, round, yes, type Field } from "../im3-questions";
import { later, type SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Pair = [number, number];
type Matrix = number[][];

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
const num = (x: number) => String(x).replace("-", "−");
/** A polynomial such as 4x² + 9y² − 16x. A coefficient of 1 is not shown. Zero terms are left out. */
const sum = (...terms: [coefficient: number, name: string][]) =>
  terms
    .filter(([c]) => c !== 0)
    .map(([c, name], i) => {
      const size = Math.abs(c) === 1 && name ? name : `${Math.abs(c)}${name}`;
      return i === 0 ? (c < 0 ? "−" : "") + size : (c < 0 ? " − " : " + ") + size;
    })
    .join("") || "0";
const point = (x: number, y: number) => `(${num(x)}, ${num(y)})`;
const vector = (x: number, y: number) => `⟨${num(x)}, ${num(y)}⟩`;
const shifted = (name: string, h: number) => sum([1, name], [-h, ""]);
const over = (top: string, bottom: number) => (bottom === 1 ? top : `${top}/${bottom}`);
const rad = (degrees: number) => (degrees * Math.PI) / 180;
const deg = (radians: number) => (radians * 180) / Math.PI;
/** The direction angle from 0° to 360°. */
const direction = (x: number, y: number) => (deg(Math.atan2(y, x)) + 360) % 360;
const between = ([a, b]: Pair, [c, d]: Pair) =>
  deg(Math.acos((a * c + b * d) / (Math.hypot(a, b) * Math.hypot(c, d))));
/** Removes the small floating-point error of an exact decimal. */
const exact = (x: number) => round(x, 9) + 0;

const FRACTION = "You can enter a fraction such as −3/4.";
const DIGITS = "Keep all digits until the last step.";
const TENTH = "to the nearest tenth";
const HUNDREDTH = "to the nearest hundredth";
const ENTRY = "Entry (r, c) is in row r and column c.";

const CENTERS: Pair[] = [
  [2, -1],
  [-3, 2],
  [1, -4],
  [4, 3],
  [-2, -5],
  [5, -2],
  [-1, 3],
  [3, 1],
  [-4, -1],
  [2, 5],
  [-5, 4],
  [1, 2],
  [-3, -2],
];
const TRIPLES: [number, number, number][] = [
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
const SIGNS: Pair[] = [
  [1, 1],
  [-1, 1],
  [-1, -1],
  [1, -1],
];
/** A vector with a whole-number length. */
const wholeVector = (i: number, turn = 0) => {
  const [x, y, h] = at(TRIPLES, i);
  const [sx, sy] = at(SIGNS, i + turn);
  return { x: sx * x, y: sy * y, h };
};

// ---------- 979: classify and analyze conics ----------

const TYPES = [
  "Circle",
  "Ellipse that is not a circle",
  "Parabola",
  "Hyperbola",
  "One point",
  "Two lines",
  "No graph",
];
/** A(x − h)² + B(y − k)² = R in general form. */
const general = (A: number, B: number, [h, k]: Pair, R: number) =>
  `${sum([A, "x²"], [B, "y²"], [-2 * A * h, "x"], [-2 * B * k, "y"])} = ${num(R - A * h * h - B * k * k)}`;
/** [A, B, horizontal radius, vertical radius] */
const ELLIPSES: [number, number, number, number][] = [
  [4, 9, 3, 2],
  [9, 4, 2, 3],
  [1, 4, 4, 2],
  [16, 9, 3, 4],
  [4, 1, 3, 6],
  [9, 25, 5, 3],
  [9, 1, 1, 3],
  [9, 16, 4, 3],
];
const CIRCLES: Pair[] = [
  [1, 4],
  [2, 3],
  [1, 7],
  [3, 2],
];
/** [A, B, distance from the center to a vertex] */
const HYPERBOLAS: [number, number, number][] = [
  [1, 4, 3],
  [4, 1, 2],
  [9, 4, 2],
  [1, 9, 5],
  [4, 25, 3],
  [16, 1, 1],
  [1, 1, 4],
  [4, 9, 5],
  [25, 1, 2],
  [1, 2, 6],
  [3, 1, 4],
  [1, 16, 3],
];
const OPENINGS = ["Up", "Down", "Left", "Right"];
const PARABOLA_FACTORS: Pair[] = [
  [1, 4],
  [2, 1],
  [1, 2],
  [3, 1],
  [1, 8],
  [1, 1],
];
/** [A, B, C] of Ax² + By² = C. */
const CENTRAL: [number, number, number][] = [
  [9, 16, 144],
  [-9, 1, 81],
  [3, 3, 75],
  [25, 4, 100],
  [4, -25, 100],
  [1, 1, 49],
  [16, 9, 144],
  [-4, 1, 64],
  [2, 2, 72],
  [4, 1, 36],
  [9, -4, 36],
  [5, 5, 45],
];
/** The points of a central conic on one axis, for the square of the coordinate on this axis. */
const crossings = (square: number, horizontal: boolean): [string, ...string[]] => {
  const size = Math.sqrt(Math.abs(square));
  const pair = (n: number) =>
    horizontal ? `${point(-n, 0)} and ${point(n, 0)}` : `${point(0, -n)} and ${point(0, n)}`;
  const options = [pair(size), pair(size * size), "No points", "Only (0, 0)"];
  const correct = square > 0 ? options[0] : options[2];
  return [correct, ...options.filter((option) => option !== correct)];
};
const DEGENERATE: Pair[] = [
  [4, 9],
  [1, 4],
  [2, 3],
  [9, 4],
  [3, 5],
  [1, 2],
  [4, 1],
];
const SQUARES_HINT =
  "Group the x-terms and group the y-terms. Take out the coefficient of each square. Then complete each square and keep the equation balanced.";

const classifyConics = rotate(
  (i) => {
    const center = at(CENTERS, i);
    const [h, k] = center;
    if (i % 3 === 2) {
      const [A, r] = at(CIRCLES, Math.floor(i / 3));
      return q(
        `Classify the graph of ${general(A, A, center, A * r * r)}. Complete the squares to find the features.`,
        [
          ["Type of the graph", TYPES[0], TYPES],
          ["x-coordinate of the center", h],
          ["y-coordinate of the center", k],
          ["Radius", r],
        ],
        SQUARES_HINT,
      );
    }
    const [A, B, a, b] = at(ELLIPSES, i - Math.floor(i / 3));
    const right = i % 2 === 0;
    return q(
      `Classify the graph of ${general(A, B, center, A * a * a)}. Complete the squares to find the features.`,
      [
        ["Type of the graph", TYPES[1], TYPES],
        ["x-coordinate of the center", h],
        ["y-coordinate of the center", k],
        [`x-coordinate of the ${right ? "rightmost" : "leftmost"} point`, right ? h + a : h - a],
        [`y-coordinate of the ${right ? "lowest" : "highest"} point`, right ? k - b : k + b],
      ],
      SQUARES_HINT,
    );
  },
  (i) => {
    const [A, B, p] = at(HYPERBOLAS, i);
    const center = at(CENTERS, i + 5);
    const sideways = i % 2 === 0;
    // A vertical hyperbola uses the first number with y.
    const equation = sideways
      ? general(A, -B, center, A * p * p)
      : general(-B, A, center, A * p * p);
    return q(
      `Classify the graph of ${equation}. Complete the squares to find the features.`,
      [
        ["Type of the graph", TYPES[3], TYPES],
        [
          "Directions in which the two branches open",
          sideways ? "Left and right" : "Up and down",
          ["Left and right", "Up and down"],
        ],
        ["x-coordinate of the center", center[0]],
        ["y-coordinate of the center", center[1]],
        ["Distance from the center to each vertex", p],
      ],
      SQUARES_HINT,
    );
  },
  (i) => {
    const [L, size] = at(PARABOLA_FACTORS, i + Math.floor(i / 6));
    const M = i % 4 < 2 ? size : -size;
    const [h, k] = at(CENTERS, i + 9);
    const sideways = i % 2 === 0;
    // L(y − k)² = M(x − h), or the same equation with x and y exchanged.
    const equation = sideways
      ? sum([L, "y²"], [-M, "x"], [-2 * L * k, "y"], [L * k * k + M * h, ""])
      : sum([L, "x²"], [-2 * L * h, "x"], [-M, "y"], [L * h * h + M * k, ""]);
    return q(
      `Classify the graph of ${equation} = 0. Then write it as x − h = a(y − k)² or as y − k = a(x − h)². ${FRACTION}`,
      [
        ["Type of the graph", TYPES[2], TYPES],
        ["Value of a", L / M],
        [
          "Direction in which the graph opens",
          OPENINGS[(sideways ? 2 : 0) + (M > 0 === sideways ? 1 : 0)],
          OPENINGS,
        ],
        ["x-coordinate of the vertex", h],
        ["y-coordinate of the vertex", k],
      ],
      "Only one variable has a square. Put the other variable alone on one side. Then complete the square.",
    );
  },
  (i) => {
    const [A, size] = at(DEGENERATE, i);
    const kind = [1, 4, 6, 5][i % 4];
    const B = kind === 5 ? -size : size;
    const R = kind === 1 ? at([36, 20, 12], i) : kind === 6 ? at([-1, -8, -15], i) : 0;
    const [h, k] = at(CENTERS, 3 * i + 2);
    return q(
      `Complete the squares in ${general(A, B, [h, k], R)}. Write the equation as ${sum([A, "(x − h)²"], [B, "(y − k)²"])} = R. Then use R to decide what the graph is.`,
      [
        ["h", h],
        ["k", k],
        ["R", R],
        ["Type of the graph", TYPES[kind], TYPES],
      ],
      `${SQUARES_HINT} Then check if the left side can be equal to R.`,
    );
  },
  (i) => {
    const [A, B, C] = at(CENTRAL, i);
    const type = A === B ? 0 : A * B > 0 ? 1 : 3;
    const equation = A > 0 ? sum([A, "x²"], [B, "y²"]) : sum([B, "y²"], [A, "x²"]);
    return q(
      `Classify the graph of ${equation} = ${C}. Divide to get 1 on the right side. Then find the points where the graph meets the axes.`,
      [
        ["Type of the graph", TYPES[type], TYPES],
        choice("Points on the x-axis", ...crossings(C / A, true)),
        choice("Points on the y-axis", ...crossings(C / B, false)),
        [
          "Distance from the origin to the nearest point of the graph",
          Math.sqrt(Math.min(...[C / A, C / B].filter((v) => v > 0))),
        ],
      ],
      "Compare the signs and the sizes of the two coefficients. Use y = 0 for the x-axis and x = 0 for the y-axis.",
    );
  },
);

// ---------- 980: construct a conic equation ----------

/** [a, distance along the axis of the squared variable] */
const PARABOLA_DATA: Pair[] = [
  [-3, 2],
  [2, 1],
  [-0.5, 4],
  [0.25, 4],
  [-2, 3],
  [1, -3],
  [-1, 2],
  [3, -1],
  [-0.25, 2],
  [0.5, -2],
  [-4, 1],
  [1.5, 2],
];
const RADII: Pair[] = [
  [5, 4],
  [2, 7],
  [6, 3],
  [1, 4],
  [8, 5],
  [3, 2],
  [4, 9],
  [7, 3],
  [2, 5],
  [10, 6],
  [3, 8],
  [9, 1],
];
const CIRCLE_STEPS: Pair[] = [
  [3, 4],
  [-2, 5],
  [6, 1],
  [-4, -3],
  [2, -3],
  [5, 2],
  [-1, 4],
  [7, -1],
  [-3, 6],
  [4, 2],
  [-5, -4],
];
/** [center to vertex, step along the opening, step across it, other denominator] */
const HYPERBOLA_DATA: [number, number, number, number][] = [
  [3, 5, 4, 9],
  [4, 5, 3, 16],
  [3, 6, 3, 3],
  [2, 4, 6, 12],
  [1, 3, 4, 2],
  [6, 10, 8, 36],
  [5, 13, 12, 25],
  [2, 6, 4, 2],
  [4, 5, 6, 64],
  [1, 2, 3, 3],
  [6, 10, 4, 9],
  [3, 6, 6, 12],
];
const PLACES = ["Inside the circle", "On the circle", "Outside the circle"];

const constructConics = rotate(
  (i) => {
    const [a, d] = at(PARABOLA_DATA, i);
    const [h, k] = at(CENTERS, i + 3);
    const sideways = i % 3 !== 2;
    const [x, y] = sideways ? [h + a * d * d, k + d] : [h + d, k + a * d * d];
    const form = (p: number, r: number, side: boolean) =>
      side
        ? `${shifted("x", p)} = a(${shifted("y", r)})²`
        : `${shifted("y", r)} = a(${shifted("x", p)})²`;
    return q(
      `A parabola has the vertex ${point(h, k)} and a ${sideways ? "horizontal" : "vertical"} axis of symmetry. It passes through P${point(x, y)}. Write its equation. Then use symmetry to find a second point. ${FRACTION}`,
      [
        choice(
          "Form of the equation",
          form(h, k, sideways),
          form(-h, -k, sideways),
          form(h, k, !sideways),
          form(-h, -k, !sideways),
        ),
        ["Value of a", a],
        [
          "Direction in which the parabola opens",
          OPENINGS[(sideways ? 2 : 0) + (a > 0 === sideways ? 1 : 0)],
          OPENINGS,
        ],
        sideways
          ? ["y-coordinate of the other point that has the same x-coordinate as P", k - d]
          : ["x-coordinate of the other point that has the same y-coordinate as P", h - d],
      ],
      "The axis of symmetry tells you which variable has the square. Substitute the vertex first. Then substitute P to find a.",
    );
  },
  (i) => {
    const [a, b] = at(RADII, i);
    const [h, k] = at(CENTERS, i + 6);
    const data =
      i % 2 === 0
        ? `Its horizontal axis has the endpoints ${point(h - a, k)} and ${point(h + a, k)}. Its vertical axis has the endpoints ${point(h, k - b)} and ${point(h, k + b)}.`
        : `Its center is ${point(h, k)}. Its rightmost point is ${point(h + a, k)}. Its lowest point is ${point(h, k - b)}.`;
    return q(
      `An ellipse has a horizontal axis and a vertical axis. ${data} Write its equation as (x − h)²/M + (y − k)²/N = 1.`,
      [
        ["h", h],
        ["k", k],
        ["M", a * a],
        ["N", b * b],
      ],
      "Find the center first. Then find the horizontal distance and the vertical distance from the center to the ellipse.",
    );
  },
  (i) => {
    const [dx, dy] = at(CIRCLE_STEPS, i);
    const [h, k] = at(CENTERS, i + 1);
    const spot = i % 3;
    // The turned step has the same length. The other steps are one unit shorter or longer.
    const test =
      spot === 1
        ? [h + dy, k - dx]
        : [h - dx + (spot === 0 ? Math.sign(dx) : -Math.sign(dx)), k + dy];
    const data =
      i % 2 === 0
        ? `The endpoints of a diameter of a circle are ${point(h - dx, k - dy)} and ${point(h + dx, k + dy)}.`
        : `A circle has the center ${point(h, k)} and passes through ${point(h + dx, k + dy)}.`;
    return q(
      `${data} Write its equation as (x − h)² + (y − k)² = R. Then use the equation to test the point T${point(test[0], test[1])}.`,
      [
        ["h", h],
        ["k", k],
        ["R", dx * dx + dy * dy],
        ["Position of T", PLACES[spot], PLACES],
      ],
      "Find the center and the square of the radius. Then substitute the coordinates of T in the left side.",
    );
  },
  (i) => {
    const [a, along, across, other] = at(HYPERBOLA_DATA, i);
    const [h, k] = at(CENTERS, i + 8);
    const sideways = i % 2 === 0;
    const [v, w, p] = sideways
      ? [point(h - a, k), point(h + a, k), point(h + along, k + across)]
      : [point(h, k - a), point(h, k + a), point(h + across, k + along)];
    return q(
      `A hyperbola has the vertices ${v} and ${w}. It passes through ${p}. Its equation has the squares (x − h)²/M and (y − k)²/N. One square is subtracted from the other square, and the result is 1. Find the equation.`,
      [
        ["h", h],
        ["k", k],
        [
          "Square with the positive sign",
          sideways ? "(x − h)²/M" : "(y − k)²/N",
          ["(x − h)²/M", "(y − k)²/N"],
        ],
        ["M", sideways ? a * a : other],
        ["N", sideways ? other : a * a],
      ],
      "The center is the midpoint between the vertices. The line through the vertices shows which square is positive. Substitute the given point to find the last number.",
    );
  },
  (i) => {
    const [a, d] = at(PARABOLA_DATA, i + 4);
    const [h, k] = at(CENTERS, 2 * i + 1);
    const pass = i % 2 === 0;
    const e = d === 1 || d === -1 ? 2 * d : d / 2;
    const test: Pair = [h + a * e * e + (pass ? 0 : a > 0 ? 1 : -1), k - e];
    return q(
      `A parabola opens to the ${a > 0 ? "right" : "left"}. Its vertex is ${point(h, k)}, and it passes through ${point(h + a * d * d, k + d)}. Write its equation as x = a(y − k)² + h. Then use the equation. ${FRACTION}`,
      [
        ["Value of a", a],
        ["x-coordinate of the point where the parabola meets the x-axis", h + a * k * k],
        yes(`Is the point ${point(test[0], test[1])} on the parabola?`, pass),
      ],
      "Substitute the vertex and the given point to find a. A point on the x-axis has y = 0.",
    );
  },
);

// ---------- 981: parametrize conics ----------

const conic = (s: 1 | -1, a: number, b: number, h: number, k: number) => {
  const X = over(`(${shifted("x", h)})²`, a * a);
  const Y = over(`(${shifted("y", k)})²`, b * b);
  return s === 1 ? [X, Y] : [Y, X];
};
const CIRCULAR = ["sin t", "cos t", "tan t", "sec t"];
const BRANCHES = ["right", "upper", "left", "lower"];
const TURNS = ["Clockwise", "Counterclockwise"];
const POSITIONS = ["rightmost", "highest", "leftmost", "lowest"];
const quarterSin = (n: number) => [0, 1, 0, -1][((n % 4) + 4) % 4];
const quarterCos = (n: number) => quarterSin(n + 1);

const parametrizeConics = rotate(
  (i) => {
    const [a, b] = at(RADII, i + 1);
    const [h, k] = at(CENTERS, i + 2);
    const right = i % 2 === 0;
    const counter = i % 4 < 2;
    const [X, Y] = conic(1, a, b, h, k);
    return q(
      `Parametrize the ellipse ${X} + ${Y} = 1 for 0 ≤ t ≤ 2π. Start at the ${right ? "rightmost" : "leftmost"} point. Move ${counter ? "counterclockwise" : "clockwise"}. Use x = A + B cos t and y = C + D sin t.`,
      [
        ["A", h],
        ["B", right ? a : -a],
        ["C", k],
        ["D", right === counter ? b : -b],
      ],
      "Use t = 0 to find the start. Then decide if y must increase or decrease just after the start.",
    );
  },
  (i) => {
    const round_ = i % 4 === 3;
    const [A, B, a, b] = round_ ? [1, 1, at([3, 6, 4], i), at([3, 6, 4], i)] : at(ELLIPSES, i + 3);
    const center = at(CENTERS, i + 4);
    const [h, k] = center;
    const top = i % 2 === 0;
    const counter = i % 4 === 1 || i % 4 === 2;
    return q(
      `Complete the squares in ${general(A, B, center, A * a * a)}. Then parametrize the curve for 0 ≤ t ≤ 2π. Start at the ${top ? "highest" : "lowest"} point. Move ${counter ? "counterclockwise" : "clockwise"}. Use x = A + B sin t and y = C + D cos t.`,
      [
        ["A", h],
        ["B", top === counter ? -a : a],
        ["C", k],
        ["D", top ? b : -b],
      ],
      "The completed squares give the center and the two radii. Use t = 0 to check the start. Then decide if x must increase or decrease just after the start.",
    );
  },
  (i) => {
    const [a, b] = at(RADII, i + 4);
    const [h, k] = at(CENTERS, i + 10);
    const branch = i % 4;
    const sideways = branch % 2 === 0;
    const side = branch < 2 ? 1 : -1;
    const [first, second] = conic(sideways ? 1 : -1, a, b, h, k);
    return q(
      `Parametrize the ${BRANCHES[branch]} branch of the hyperbola ${first} − ${second} = 1 for −π/2 < t < π/2. Use x = A + B f(t) and y = C + D g(t). One of the functions f and g is tan t. Use a positive number as the coefficient of tan t.`,
      [
        ["Function f(t) in the rule for x", sideways ? "sec t" : "tan t", CIRCULAR],
        ["A", h],
        ["B", sideways ? side * a : a],
        ["C", k],
        ["D", sideways ? b : side * b],
      ],
      "Compare the equation with sec²t − tan²t = 1. On this interval, sec t is always positive. Choose the sign that gives the correct branch.",
    );
  },
  (i) => {
    const [a, b] = at(RADII, i + 7);
    const [h, k] = at(CENTERS, 2 * i);
    const useSin = i % 2 === 0;
    const sa = i % 4 < 2 ? a : -a;
    const sb = i % 3 === 0 ? -b : b;
    const px = (n: number) => h + sa * (useSin ? quarterSin(n) : quarterCos(n));
    const py = (n: number) => k + sb * (useSin ? quarterCos(n) : quarterSin(n));
    // The target is one, two or three quarter turns after the start.
    const n = 1 + ((i + Math.floor(i / 3)) % 3);
    const target = [
      [h + a, k],
      [h, k + b],
      [h - a, k],
      [h, k - b],
    ].findIndex(([x, y]) => x === px(n) && y === py(n));
    const cross = (px(0) - h) * (py(1) - k) - (py(0) - k) * (px(1) - h);
    const [X, Y] = conic(1, a, b, h, k);
    return q(
      `The equations x = ${sum([h, ""], [sa, useSin ? " sin t" : " cos t"])} and y = ${sum([k, ""], [sb, useSin ? " cos t" : " sin t"])} parametrize the ellipse ${X} + ${Y} = 1 for 0 ≤ t ≤ 2π. Find the start and the direction. Then find when the path reaches the ${POSITIONS[target]} point. Give this t as a multiple of π. For example, enter 3/4 for 3π/4.`,
      [
        ["x-coordinate of the start", px(0)],
        ["y-coordinate of the start", py(0)],
        ["Direction of the motion", TURNS[cross > 0 ? 1 : 0], TURNS],
        [`Value of t at the ${POSITIONS[target]} point (multiple of π)`, n / 2],
      ],
      "Make a table for t = 0, π/2, π and 3π/2. Mark the points in this order.",
    );
  },
);

// ---------- new: parametrize the graph of a function and its inverse ----------

/** Coefficients of y = ax² + bx + c. */
const CURVE_RULES: [number, number, number][] = [
  [1, 0, -3],
  [2, 0, 1],
  [1, 2, 0],
  [-1, 0, 4],
  [1, -3, 2],
  [3, 0, -5],
  [-2, 1, 3],
  [1, 4, -1],
  [2, -5, 0],
  [-1, 6, 2],
  [1, -1, 7],
];
const SUBSTITUTIONS: Pair[] = [
  [2, 1],
  [3, -1],
  [-1, 2],
  [2, -3],
  [4, 1],
  [-2, 5],
  [1, 4],
];

const parametrizeFunctions = rotate(
  (i) => {
    const p = at([2, -3, 1, -1, 4, -2, 3], i);
    const c = at([1, -4, 3, -2, 5], i);
    const right = i % 2 === 0;
    const T = right ? p + 2 + (i % 3) : p - 2 - (i % 3);
    // Half of the curves have x as the squared side, so the inverse has the square in y.
    const vertical = i % 4 < 2;
    const rule = (r: number, name = "t") => sum([1, `(${sum([1, name], [-r, ""])})²`], [c, ""]);
    const pair = (r: number, first: boolean) =>
      first ? `x = ${rule(r)}, y = t` : `x = t, y = ${rule(r)}`;
    const [free, bound] = vertical ? ["x", "y"] : ["y", "x"];
    const height = (T - p) ** 2 + c;
    return q(
      `The curve is ${bound} = ${rule(p, free)} for ${free} ${right ? "≥" : "≤"} ${num(p)}. Use ${free} = t to parametrize it. Then parametrize the inverse relation with the same values of t.`,
      [
        [`${right ? "Smallest" : "Largest"} value of t`, p],
        choice(
          "Parametrization of the inverse relation",
          pair(p, vertical),
          pair(p, !vertical),
          pair(-p, vertical),
          pair(-p, !vertical),
        ),
        [`Inverse: x when t = ${num(T)}`, vertical ? height : T],
        [`Inverse: y when t = ${num(T)}`, vertical ? T : height],
      ],
      "Each point (a, b) of the curve gives the point (b, a) of the inverse. The values of t do not change.",
    );
  },
  (i) => {
    const [a, b, c] = at(CURVE_RULES, i);
    const [m, k] = at(SUBSTITUTIONS, i);
    const t = at([2, -1, 3], i);
    const y = [a * m * m, 2 * a * m * k + b * m, a * k * k + b * k + c];
    return q(
      `Represent the curve y = ${sum([a, "x²"], [b, "x"], [c, ""])} with a parameter t. Use x = ${sum([m, "t"], [k, ""])} for all real numbers t. Write y = At² + Bt + C. Then find the point of the curve for t = ${num(t)}.`,
      [
        ["A", y[0]],
        ["B", y[1]],
        ["C", y[2]],
        [`x-coordinate for t = ${num(t)}`, m * t + k],
        [`y-coordinate for t = ${num(t)}`, y[0] * t * t + y[1] * t + y[2]],
      ],
      "Substitute the expression for x in the equation of the curve. The equation must be true for each t.",
    );
  },
  (i) => {
    const cube = i % 2 === 0;
    const c = at([2, -5, 1, 4, -3, 0, 6], i);
    const [from, to] = cube
      ? at(
          [
            [-2, 1],
            [0, 2],
            [-1, 3],
            [1, 2],
            [-3, 0],
          ] as Pair[],
          i,
        )
      : at(
          [
            [0, 4],
            [1, 9],
            [4, 16],
            [0, 25],
            [9, 16],
          ] as Pair[],
          i,
        );
    const f = (x: number) => (cube ? x ** 3 : Math.sqrt(x)) + c;
    return q(
      `Represent the curve y = ${cube ? "x³" : "√x"}${c ? ` ${c > 0 ? "+" : "−"} ${Math.abs(c)}` : ""} for ${num(from)} ≤ x ≤ ${num(to)} with x = t. Then use the same values of t to parametrize the inverse relation. Find the first point and the last point of the inverse relation as t increases.`,
      [
        ["First point of the inverse: x-coordinate", f(from)],
        ["First point of the inverse: y-coordinate", from],
        ["Last point of the inverse: x-coordinate", f(to)],
        ["Last point of the inverse: y-coordinate", to],
      ],
      "The curve has the points (t, f(t)). The inverse relation has the points (f(t), t).",
    );
  },
);

// ---------- 982: angle between vectors and length of the sum ----------

/** [length, direction angle, length, direction angle] */
const DIRECTED: [number, number, number, number][] = [
  [7, 225, 4, 0],
  [5, 300, 8, 60],
  [7, 30, 3, 150],
  [4, 135, 9, 270],
  [10, 330, 6, 45],
  [3, 240, 8, 90],
  [9, 60, 5, 315],
  [2, 210, 7, 60],
  [8, 0, 10, 120],
  [12, 315, 5, 180],
  [6, 150, 10, 300],
  [5, 45, 12, 345],
];
const FIRST: Pair[] = [
  [4, 1],
  [-3, 5],
  [2, -6],
  [-5, -3],
  [7, 3],
  [1, -4],
  [-6, 4],
  [3, 8],
  [-2, -7],
  [6, -1],
  [-4, 3],
];
const SECOND: Pair[] = [
  [2, 5],
  [6, 1],
  [-3, -2],
  [4, -7],
  [-1, 6],
  [-8, 3],
  [5, 4],
];
/** [length, length, angle between] */
const OPEN_ANGLES: [number, number, number][] = [
  [6, 9, 60],
  [5, 7, 110],
  [8, 5, 45],
  [4, 11, 135],
  [10, 6, 75],
  [7, 7, 100],
  [12, 5, 30],
  [9, 8, 150],
  [3, 10, 80],
  [6, 12, 125],
  [11, 4, 50],
  [5, 14, 165],
];
const ANGLE_TYPES = ["Acute", "Right", "Obtuse"];
/** [object, its speed and direction, push, its speed and direction, unit] */
const DRIFTS: [string, number, number, string, number, number, string][] = [
  ["A boat", 12, 20, "the current", 5, 75, "km/h"],
  ["A plane", 240, 110, "the wind", 40, 10, "km/h"],
  ["A swimmer", 3, 90, "the current", 2, 215, "km/h"],
  ["A drone", 15, 200, "the wind", 6, 290, "m/s"],
  ["A kayak", 6, 305, "the current", 4, 40, "km/h"],
  ["A bird", 32, 160, "the wind", 18, 250, "km/h"],
  ["A ship", 25, 80, "the current", 7, 350, "km/h"],
  ["A balloon", 9, 35, "the wind", 14, 185, "m/s"],
  ["A robot boat", 5, 255, "the current", 3, 130, "m/s"],
  ["A glider", 90, 325, "the wind", 35, 70, "km/h"],
  ["A canoe", 5, 170, "the current", 6, 65, "km/h"],
  ["A model plane", 20, 10, "the wind", 8, 235, "m/s"],
];
const TAILS = "Put the tails of the two vectors together.";
const parts = (m: number, d: number): Pair => [m * Math.cos(rad(d)), m * Math.sin(rad(d))];
const gap = (a: number, b: number) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));

const vectorAngles = rotate(
  (i) => {
    const [m, a, n, b] = at(DIRECTED, i);
    const [u, v] = [parts(m, a), parts(n, b)];
    return q(
      `Vector u has length ${m} and direction angle ${a}°. Vector v has length ${n} and direction angle ${b}°. Find the components of each vector. Then find the dot product, the angle between the vectors and the length of their sum. ${DIGITS}`,
      [
        [`u · v, ${TENTH}`, round(u[0] * v[0] + u[1] * v[1], 1)],
        ["Angle between u and v, from 0° to 180° (degrees)", gap(a, b)],
        [`Length of u + v, ${TENTH}`, round(Math.hypot(u[0] + v[0], u[1] + v[1]), 1)],
      ],
      "Use the cosine and the sine of each direction angle to find the components. Then u · v = |u||v| cos φ gives the angle.",
    );
  },
  (i) => {
    const u = at(FIRST, i);
    const v = at(SECOND, 2 * i + 3);
    return q(
      `For u = ${vector(...u)} and v = ${vector(...v)}, find the dot product, the angle between the vectors and the length of their sum. ${DIGITS}`,
      [
        ["u · v", u[0] * v[0] + u[1] * v[1]],
        [`Angle between u and v, ${TENTH} of a degree`, round(between(u, v), 1)],
        [`Length of u + v, ${HUNDREDTH}`, round(Math.hypot(u[0] + v[0], u[1] + v[1]), 2)],
      ],
      "Find u · v and the two lengths. Divide the dot product by the product of the lengths to get cos φ. Then use the inverse cosine.",
    );
  },
  (i) => {
    const [m, n, angle] = at(OPEN_ANGLES, i);
    const u = parts(m, 0);
    const v = parts(n, angle);
    return q(
      `Two forces u and v act on one point. Their magnitudes are ${m} N and ${n} N. The angle between them is ${angle}°. Find the dot product and the magnitude of the resultant force u + v. Then turn v to the opposite direction. ${DIGITS}`,
      [
        [`u · v, ${TENTH}`, round(u[0] * v[0], 1)],
        [`Magnitude of u + v in newtons, ${TENTH}`, round(Math.hypot(u[0] + v[0], v[1]), 1)],
        ["Angle between u and −v (degrees)", 180 - angle],
        [`Magnitude of u − v in newtons, ${TENTH}`, round(Math.hypot(u[0] - v[0], v[1]), 1)],
      ],
      "Put u on the positive x-axis. Then write the components of v with the given angle and add the components.",
    );
  },
  (i) => {
    const [a, b] = at(FIRST, i + 3);
    const kind = i % 3;
    const scale = at([2, -1, 1, -2], i);
    const [c, d] = at(SECOND, i + 1);
    const flip = a * c + b * d > 0 === (kind === 0) ? 1 : -1;
    // The turned vector (−b, a) is perpendicular to (a, b).
    const v: Pair = kind === 1 ? [-scale * b, scale * a] : [flip * c, flip * d];
    return q(
      `${TAILS} For u = ${vector(a, b)} and v = ${vector(...v)}, use the dot product to find the type of the angle between them. Then find the length of the sum. ${DIGITS}`,
      [
        ["u · v", exact(a * v[0] + b * v[1])],
        ["Type of the angle between u and v", ANGLE_TYPES[kind], ANGLE_TYPES],
        [`Length of u + v, ${TENTH}`, round(Math.hypot(a + v[0], b + v[1]), 1)],
      ],
      "The lengths are positive, so the dot product and cos φ have the same sign. Decide which angles give this sign.",
    );
  },
  (i) => {
    const [thing, m, a, push, n, b, unit] = at(DRIFTS, i);
    const [u, v] = [parts(m, a), parts(n, b)];
    return q(
      `${thing} moves at ${m} ${unit} with direction angle ${a}°. The velocity of ${push} is ${n} ${unit} with direction angle ${b}°. The sum of these two vectors is the resulting velocity. Measure each direction angle counterclockwise from east. ${DIGITS}`,
      [
        ["Angle between the two vectors, from 0° to 180° (degrees)", gap(a, b)],
        [`East component of the sum in ${unit}, ${TENTH}`, round(u[0] + v[0], 1)],
        [`North component of the sum in ${unit}, ${TENTH}`, round(u[1] + v[1], 1)],
        [`Resulting speed in ${unit}, ${TENTH}`, round(Math.hypot(u[0] + v[0], u[1] + v[1]), 1)],
      ],
      "Find the east and north components of each vector. Add the components. Then find the length of the sum.",
    );
  },
);

// ---------- 983: angle with the Law of Cosines ----------

/** The first letter is the vertex of the angle. */
const NAMES = [
  ["O", "A", "B"],
  ["B", "A", "C"],
  ["C", "A", "B"],
  ["P", "Q", "R"],
  ["N", "M", "P"],
  ["R", "P", "Q"],
  ["A", "B", "C"],
  ["T", "R", "S"],
];
/** [side, side, opposite side] */
const SIDES: [number, number, number][] = [
  [7, 5, 8],
  [6, 9, 12],
  [4, 8, 6],
  [10, 7, 5],
  [3, 5, 7],
  [9, 11, 13],
  [8, 7, 13],
  [12, 5, 9],
  [6, 6, 10],
  [6, 8, 10],
  [6, 11, 15],
  [7, 10, 12],
  [5, 12, 13],
  [4, 10, 12],
  [11, 12, 6],
];
const PAIRS: [Pair, Pair][] = [
  [
    [3, 4],
    [5, 0],
  ],
  [
    [2, 6],
    [7, 1],
  ],
  [
    [-4, 3],
    [2, 5],
  ],
  [
    [6, -2],
    [3, 7],
  ],
  [
    [-5, -1],
    [-2, 6],
  ],
  [
    [1, 8],
    [-6, 2],
  ],
  [
    [4, -5],
    [-3, -4],
  ],
  [
    [8, 2],
    [-1, 5],
  ],
  [
    [-7, 3],
    [-2, -5],
  ],
  [
    [5, 5],
    [6, -3],
  ],
  [
    [0, 7],
    [4, 2],
  ],
  [
    [-3, -6],
    [5, -4],
  ],
  [
    [9, 1],
    [2, 8],
  ],
  [
    [-6, 4],
    [3, 3],
  ],
  [
    [7, -4],
    [1, 6],
  ],
];
const sideField = ([v, a, b]: string[]): Field => [
  `Side opposite the angle ${a}${v}${b}`,
  [a, b].sort().join(""),
  [
    [v, a],
    [v, b],
    [a, b],
  ].map((s) => s.sort().join("")),
];
const LAW_HINT =
  "Find the three side lengths. The side that joins the two tips is opposite the angle. Then solve the Law of Cosines for the cosine of the angle.";

const lawOfCosinesAngle = rotate(
  (i) => {
    const [a, b] = at(PAIRS, i);
    const names = at(NAMES, i);
    const [V, A, B] = names;
    return q(
      `Draw the arrows from ${V}(0, 0) to ${A}${point(...a)} and from ${V}(0, 0) to ${B}${point(...b)}. Find the angle ${A}${V}${B} with the Law of Cosines. ${DIGITS}`,
      [
        sideField(names),
        ["Square of the length of that side", (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2],
        [`Angle ${A}${V}${B}, ${TENTH} of a degree`, round(between(a, b), 1)],
      ],
      LAW_HINT,
    );
  },
  (i) => {
    const [a, b] = at(PAIRS, i + 6);
    const [h, k] = at(CENTERS, i);
    const names = at(NAMES, i + 3);
    const [V, A, B] = names;
    return q(
      `Two arrows start at ${V}${point(h, k)}. One ends at ${A}${point(h + a[0], k + a[1])}. The other ends at ${B}${point(h + b[0], k + b[1])}. Use the Law of Cosines to find the angle between the arrows. ${DIGITS}`,
      [
        sideField(names),
        [`Square of the length of ${V}${A}`, a[0] ** 2 + a[1] ** 2],
        ["Square of the length of the opposite side", (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2],
        [`Angle between the arrows, ${TENTH} of a degree`, round(between(a, b), 1)],
      ],
      LAW_HINT,
    );
  },
  (i) => {
    const [m, n, p] = at(SIDES, i);
    const cos = (m * m + n * n - p * p) / (2 * m * n);
    const type = cos > 0 ? 0 : cos < 0 ? 2 : 1;
    return q(
      `Vector u has length ${m}, and vector v has length ${n}. ${TAILS} The distance between their tips is ${p}. Find the angle φ between the vectors with the Law of Cosines. ${FRACTION}`,
      [
        ["Exact value of cos φ", cos],
        [`φ, ${TENTH} of a degree`, round(deg(Math.acos(cos)), 1)],
        ["Type of the angle φ", ANGLE_TYPES[type], ANGLE_TYPES],
      ],
      "The two vectors and the segment between their tips form a triangle. The segment is opposite φ.",
    );
  },
  (i) => {
    const [a, b] = at(PAIRS, i + 11);
    const [h, k] = at(CENTERS, i + 7);
    const [one, two, place] = at(
      [
        ["Drone 1", "Drone 2", "a station"],
        ["Hiker 1", "Hiker 2", "a camp"],
        ["Boat 1", "Boat 2", "a dock"],
        ["Cyclist 1", "Cyclist 2", "a bridge"],
      ],
      i,
    );
    return q(
      `${one} and ${two} leave ${place} at ${point(h, k)} on a map. ${one} goes straight to ${point(h + a[0], k + a[1])}. ${two} goes straight to ${point(h + b[0], k + b[1])}. The coordinates are in kilometers. Use the Law of Cosines to find the angle between the two displacement vectors. ${DIGITS}`,
      [
        [
          `Distance between the two end points in kilometers, ${HUNDREDTH}`,
          round(Math.hypot(a[0] - b[0], a[1] - b[1]), 2),
        ],
        [`Angle between the vectors, ${TENTH} of a degree`, round(between(a, b), 1)],
      ],
      LAW_HINT,
    );
  },
);

// ---------- 984: unit vectors ----------

const PLAIN: Pair[] = [
  [3, -1],
  [-1, 2],
  [2, 5],
  [-4, -1],
  [1, 1],
  [-2, 3],
  [5, -4],
  [-3, -7],
  [6, 1],
  [-5, 2],
  [4, -7],
  [1, -6],
];
const WAYS = ["The same direction as v", "The opposite direction to v", "Perpendicular to v"];

const unitVectors = rotate(
  (i) => {
    const { x, y, h } = wholeVector(i);
    const s = 1 + (i % 3);
    const [a, b] = [x * s, y * s];
    const text = i % 2 === 0 ? `v = ${sum([a, "i"], [b, "j"])}` : `v = ${vector(a, b)}`;
    return q(
      `Write the unit vector in the direction of ${text} as ${i % 2 === 0 ? "ai + bj" : "⟨a, b⟩"}. ${FRACTION}`,
      [
        ["Length of v", h * s],
        ["a", x / h],
        ["b", y / h],
      ],
      "Find the length of v. A unit vector has length 1 and must keep the direction of v.",
    );
  },
  (i) => {
    const { x, y, h } = wholeVector(i + 4, 1);
    const [divisor, size, same] = [
      [-h, 1, false],
      [2 * h, 1 / 2, true],
      [-3 * h, 1 / 3, false],
      [h * h, 1 / h, true],
    ][i % 4] as [number, number, boolean];
    return q(
      `Let v = ${vector(x, y)}. A student wants the unit vector in the direction of v. The student divides each component of v by ${num(divisor)}. Describe the student's result. Then find the correct unit vector. ${FRACTION}`,
      [
        ["Length of the student's result", size],
        ["Direction of the student's result", WAYS[same ? 0 : 1], WAYS],
        ["First component of the correct unit vector", x / h],
        ["Second component of the correct unit vector", y / h],
      ],
      "Division by a number changes the length of a vector. The sign of the number decides if the direction is reversed.",
    );
  },
  (i) => {
    const [a, b] = at(PLAIN, i);
    const n = a * a + b * b;
    const text = (p: string, r: string) => `⟨${p}, ${r}⟩`;
    return q(
      `Find the unit vector in the direction of v = ${vector(a, b)}. Give the exact form. Then give each component as a decimal.`,
      [
        choice(
          "Exact form of the unit vector",
          text(`${num(a)}/√${n}`, `${num(b)}/√${n}`),
          text(`${num(a)}/${n}`, `${num(b)}/${n}`),
          text(`${num(-a)}/√${n}`, `${num(-b)}/√${n}`),
          text(sum([a, `√${n}`]), sum([b, `√${n}`])),
        ),
        ["First component, to the nearest thousandth", round(a / Math.sqrt(n), 3)],
        ["Second component, to the nearest thousandth", round(b / Math.sqrt(n), 3)],
      ],
      "Square the components and add them. The length is the square root of this sum.",
    );
  },
  (i) => {
    const { x, y, h } = wholeVector(2 * i + 1, 2);
    const size = at([10, 26, 3, 7, 20, 6, 15], i);
    const opposite = i % 2 === 1;
    const s = opposite ? -1 : 1;
    return q(
      `Vector w has length ${size} and ${opposite ? "the opposite direction to" : "the same direction as"} v = ${vector(x, y)}. First find the unit vector in the direction of w. Then find w. ${FRACTION}`,
      [
        ["First component of the unit vector", (s * x) / h],
        ["Second component of the unit vector", (s * y) / h],
        ["First component of w", (s * size * x) / h],
        ["Second component of w", (s * size * y) / h],
      ],
      "Make a vector of length 1 first. Then multiply it by the necessary length.",
    );
  },
  (i) => {
    const { x, y, h } = wholeVector(i + 2, 3);
    const s = i % 2 === 0 ? 1 : 2;
    const [p, r] = at(CENTERS, i + 5);
    return q(
      `A robot moves in a straight line from P${point(p, r)} to Q${point(p + s * x, r + s * y)}. The coordinates are in meters. Find the unit vector in the direction of the motion. ${FRACTION}`,
      [
        ["Distance from P to Q in meters", h * s],
        ["First component of the unit vector", x / h],
        ["Second component of the unit vector", y / h],
      ],
      "Subtract the coordinates of the start from the coordinates of the end. Then divide this vector by its length.",
    );
  },
);

// ---------- 985: vector operations, and new: characteristics of a vector ----------

const LENGTHS_AND_ANGLES: [number, number, number][] = [
  [10, 60, -2],
  [8, 135, 3],
  [6, 210, -3],
  [12, 300, 0.5],
  [5, 20, -4],
  [9, 155, 2],
  [14, 250, -0.5],
  [7, 320, -1],
  [20, 110, 1.5],
  [4, 45, -5],
  [15, 190, 4],
  [11, 280, -2],
];
const RELATIONS = ["The same", "Opposite", "Perpendicular"];

const vectorCharacteristics = rotate(
  (i) => {
    const [x, y] = at(FIRST, i + 1);
    const [h, k] = at(CENTERS, i + 3);
    return q(
      `Vector u goes from P${point(h, k)} to Q${point(h + x, k + y)}. Find its components, its length and its direction angle. Measure the direction angle counterclockwise from the positive x-axis. Use 0° ≤ θ < 360°.`,
      [
        ["Horizontal component of u", x],
        ["Vertical component of u", y],
        [`Length of u, ${HUNDREDTH}`, round(Math.hypot(x, y), 2)],
        [`Direction angle of u, ${TENTH} of a degree`, round(direction(x, y), 1)],
      ],
      "Subtract the start from the end. Sketch the vector to find its quadrant before you calculate the angle.",
    );
  },
  (i) => {
    const [m] = at(LENGTHS_AND_ANGLES, i);
    const a = at(LENGTHS_AND_ANGLES, 5 * i + 2 + Math.floor(i / 12))[1];
    const [x, y] = parts(m, a);
    const thing = at(["Vector v", "A force", "The velocity of a boat", "A displacement"], i);
    return q(
      `${thing} has length ${m} and direction angle ${a}°. Find its components. Then find the quadrant of its direction when the tail is at the origin.`,
      [
        [`Horizontal component, ${HUNDREDTH}`, round(x, 2)],
        [`Vertical component, ${HUNDREDTH}`, round(y, 2)],
        ["Quadrant (1, 2, 3 or 4)", Math.floor(a / 90) + 1],
      ],
      "The cosine of the direction angle gives the horizontal component. The sine gives the vertical component.",
    );
  },
  (i) => {
    const [x, y] = at(SECOND, i + 1);
    const [h, k] = at(CENTERS, 2 * i + 1);
    return q(
      `Vector w = ${vector(x, y)} has its tail at P${point(h, k)}. Find its head Q. Then find its length and its direction angle. Measure the direction angle counterclockwise from the positive x-axis. Use 0° ≤ θ < 360°.`,
      [
        ["x-coordinate of Q", h + x],
        ["y-coordinate of Q", k + y],
        [`Length of w, ${HUNDREDTH}`, round(Math.hypot(x, y), 2)],
        [`Direction angle of w, ${TENTH} of a degree`, round(direction(x, y), 1)],
      ],
      "Add the components to the coordinates of the tail. The position of the tail does not change the length or the direction.",
    );
  },
);

const vectorOperations = rotate(
  (i) => {
    const u = at(FIRST, i + 5);
    const v = at(SECOND, i + 2);
    const [c, d] = at(
      [
        [3, -2],
        [-2, 1],
        [1, 4],
        [2, 3],
        [-1, -3],
        [4, -1],
        [-3, 2],
        [1, -2],
      ] as Pair[],
      i,
    );
    return q(
      `Let u = ${vector(...u)} and v = ${vector(...v)}. Find ${sum([c, "u"], [d, "v"])}. Then find the dot product u · v.`,
      [
        ["First component of the vector", c * u[0] + d * v[0]],
        ["Second component of the vector", c * u[1] + d * v[1]],
        ["u · v", u[0] * v[0] + u[1] * v[1]],
      ],
      "Multiply each component by its scalar. Then combine matching components. A dot product is one number, not a vector.",
    );
  },
  (i) => {
    const [m, a] = at(LENGTHS_AND_ANGLES, i);
    const c = at(LENGTHS_AND_ANGLES, 7 * i + Math.floor(i / 12))[2];
    const name = `${c === -1 ? "−" : num(c)}v`;
    return q(
      `Vector v has length ${m} and direction angle ${a}°. Find the length and the direction angle of ${name}. Use 0° ≤ θ < 360°.`,
      [
        [`Length of ${name}`, Math.abs(c) * m],
        [`Direction angle of ${name} (degrees)`, c > 0 ? a : (a + 180) % 360],
      ],
      "The scalar multiplies the length by its absolute value. A negative scalar reverses the direction.",
    );
  },
  (i) => {
    const u = at(FIRST, i + 8);
    const v = at(SECOND, 3 * i + 4);
    const words = ([x, y]: Pair) =>
      `${Math.abs(x)} km ${x > 0 ? "east" : "west"} and ${Math.abs(y)} km ${y > 0 ? "north" : "south"}`;
    const [x, y] = [u[0] + v[0], u[1] + v[1]];
    const thing = at(["hiker", "ship", "drone", "truck"], i);
    return q(
      `A ${thing} moves ${words(u)}. Then the ${thing} moves ${words(v)}. Write each part as a vector. Put the tail of the second vector at the head of the first vector. East and north are the positive directions. Find the total displacement. Then find the vector that takes the ${thing} back to the start.`,
      [
        ["East component of the total displacement (km)", x],
        ["North component of the total displacement (km)", y],
        ["East component of the vector that goes back to the start (km)", -x + 0],
        ["North component of the vector that goes back to the start (km)", -y + 0],
      ],
      "Movement to the west or to the south has a negative component. Add matching components. Multiply the sum by −1 for the way back.",
    );
  },
  (i) => {
    const { x, y } = wholeVector(i + 1);
    const c = at([-2, 3, -4, 2, -3, 5, 4], i);
    const right = i % 2 === 0;
    const s = at([1, -2, 2, -1, 3], i);
    const v: Pair = right ? [-s * y, s * x] : [s * y, s * x];
    return q(
      `Let u = ${vector(x, y)} and v = ${vector(...v)}. Find the vector w = ${num(c)}u and compare its direction with u. Then use the dot product to compare u with v.`,
      [
        ["First component of w", c * x],
        ["Second component of w", c * y],
        ["Direction of w compared with the direction of u", RELATIONS[c > 0 ? 0 : 1], RELATIONS],
        ["u · v", exact(x * v[0] + y * v[1])],
        yes("Is u perpendicular to v?", right),
      ],
      "Multiply each component by the scalar. The sign of the scalar decides the direction. Two nonzero vectors are perpendicular only when their dot product is 0.",
    );
  },
);

// ---------- 986: vector-valued position functions ----------

/** The rule c0 + c1·t + c2·t² + c3·t³ as text, with the highest power first. */
const rule = (...c: number[]) =>
  sum(...c.map((v, p): [number, string] => [v, ["", "t", "t²", "t³"][p]]).reverse());
const value = (c: number[], t: number) => c.reduce((total, v, p) => total + v * t ** p, 0);
const position = (x: number[], y: number[]) => `⟨${rule(...x)}, ${rule(...y)}⟩`;
const INTERVALS: Pair[] = [
  [1, 3],
  [0, 4],
  [2, 5],
  [1, 5],
  [0, 2],
  [2, 6],
  [3, 5],
  [1, 4],
];
const CURVES = ["Circle", "Ellipse that is not a circle", "Line segment", "Parabola"];
const HEADINGS = ["Right and up", "Left and up", "Left and down", "Right and down"];

const positionFunctions = rotate(
  (i) => {
    const [t1, t2] = at(INTERVALS, i);
    const x = [at([0, 3, -1, 2, -4], i), at([2, -3, 4, 1, -2, 5], i)];
    const y = [at([9, -2, 5, 1, 12, -6, 0], i), at([0, 1, -3], i), at([-1, 2, 1, -2], i)];
    const [dx, dy] = [value(x, t2) - value(x, t1), value(y, t2) - value(y, t1)];
    return q(
      `The position of a robot in meters is p(t) = ${position(x, y)} for ${t1} ≤ t ≤ ${t2}, with t in seconds. Find its displacement vector and its average velocity vector on this interval. ${FRACTION}`,
      [
        ["Horizontal component of the displacement (m)", dx],
        ["Vertical component of the displacement (m)", dy],
        ["Horizontal component of the average velocity (m/s)", dx / (t2 - t1)],
        ["Vertical component of the average velocity (m/s)", dy / (t2 - t1)],
      ],
      "Find the position at the end and at the start. Subtract the start from the end. Then divide by the elapsed time.",
    );
  },
  (i) => {
    const [t1, t2] = at(
      [
        [-1, 2],
        [0, 3],
        [-2, 1],
        [1, 3],
        [-1, 1],
      ] as Pair[],
      i,
    );
    const x = [0, at([-1, 2, -3, 5], i), 0, 1];
    const y = [at([1, -5, 4, 0], i), at([2, -1, 3, -4, 5, -2, 1], i)];
    const [dx, dy] = [value(x, t2) - value(x, t1), value(y, t2) - value(y, t1)];
    return q(
      `For r(t) = ${position(x, y)}, find the displacement from t = ${num(t1)} to t = ${num(t2)}. Then find the length of the displacement vector.`,
      [
        [`First component of r(${num(t1)})`, value(x, t1) + 0],
        ["First component of the displacement", dx],
        ["Second component of the displacement", dy],
        [`Length of the displacement, ${HUNDREDTH}`, round(Math.hypot(dx, dy), 2)],
      ],
      "Substitute each value of t in both component functions. Be careful with the powers of a negative number.",
    );
  },
  (i) => {
    const circle = i % 2 === 0;
    const a = at([3, 5, 2, 4, 6, 7], i);
    const b = circle ? a : at([2, 8, 9], i);
    const n1 = i % 3;
    const n2 = n1 + 1 + (i % 2);
    const angle = (n: number) => ["0", "π/2", "π", "3π/2", "2π"][n];
    const swap = i % 4 >= 2;
    const [f, g] = swap ? [quarterSin, quarterCos] : [quarterCos, quarterSin];
    return q(
      `The position vector is r(t) = ⟨${a} ${swap ? "sin" : "cos"} t, ${b} ${swap ? "cos" : "sin"} t⟩ for 0 ≤ t ≤ 2π. Find the displacement from t = ${angle(n1)} to t = ${angle(n2)}. Then name the curve that the tip of r(t) traces on the full interval.`,
      [
        ["First component of the displacement", a * (f(n2) - f(n1))],
        ["Second component of the displacement", b * (g(n2) - g(n1))],
        ["Curve that the tip traces", CURVES[circle ? 0 : 1], CURVES],
      ],
      "Find the two position vectors and subtract. To name the curve, compare the largest horizontal and vertical distances from the origin.",
    );
  },
  (i) => {
    const [t1, t2] = at(INTERVALS, i + 3);
    const x = [at([-3, 1, 0, 4], i), at([-2, 3, 1, -4, 2], i), 1];
    const y = [at([5, -1, 8], i), at([-3, 2, -1, 4], i)];
    const end = [value(x, t2), value(y, t2)];
    const move = [end[0] - value(x, t1), end[1] - value(y, t1)];
    return q(
      `The position of a boat in kilometers is p(t) = ${position(x, y)} from t = ${t1} to t = ${t2} hours. Find where the boat is at the end. Then find its distance from the origin and the length of its displacement.`,
      [
        [`Horizontal coordinate at t = ${t2}`, end[0]],
        [`Vertical coordinate at t = ${t2}`, end[1]],
        [
          `Distance from the origin at t = ${t2} in kilometers, ${HUNDREDTH}`,
          round(Math.hypot(end[0], end[1]), 2),
        ],
        [
          `Length of the displacement in kilometers, ${HUNDREDTH}`,
          round(Math.hypot(move[0], move[1]), 2),
        ],
      ],
      "The distance from the origin uses only the final position. The displacement uses the final position and the first position.",
    );
  },
  (i) => {
    const { x: u, y: v, h } = wholeVector(3 * i + Math.floor(i / 4), 2 * i);
    const [a, b] = at(CENTERS, i + 2);
    const T = 2 + (i % 5);
    return q(
      `A cart has the position r(t) = ${position([a, u], [b, v])} meters for 0 ≤ t ≤ ${T}, with t in seconds. Describe its motion.`,
      [
        [
          "Direction of the motion",
          HEADINGS[SIGNS.findIndex(([p, r]) => p * u > 0 && r * v > 0)],
          HEADINGS,
        ],
        ["Speed in meters per second", h],
        ["Distance that the cart travels in meters", h * T],
        ["Horizontal coordinate at the end", a + u * T],
        ["Vertical coordinate at the end", b + v * T],
      ],
      "The coefficients of t are the components of the velocity. The speed is the length of this vector.",
    );
  },
);

// ---------- 987: construct a position function ----------

const MOVERS = ["cart", "camera", "drone", "rover", "robot"];
const sideways = (u: number) => `${Math.abs(u)} m/s ${u > 0 ? "right" : "left"}`;
const upright = (v: number) => `${Math.abs(v)} m/s ${v > 0 ? "up" : "down"}`;
const FORM = "Write its position in meters as r(t) = ⟨A + Bt, C + Dt⟩.";

const buildPosition = rotate(
  (i) => {
    const [a, b] = at(CENTERS, i);
    const { x: u, y: v, h } = wholeVector(i, 1);
    const T = 3 + (i % 4);
    const f = (p: number, r: number, s: number, w: number) =>
      `⟨${sum([p, ""], [r, "t"])}, ${sum([s, ""], [w, "t"])}⟩`;
    return q(
      `A ${at(MOVERS, i)} starts at ${point(a, b)} meters. It moves ${sideways(u)} and ${upright(v)} at the same time for ${T} seconds. Write its position as a vector-valued function of the time t in seconds. Check the two endpoints and the speed.`,
      [
        choice("Position function", f(a, u, b, v), f(u, a, v, b), f(a, -u, b, -v), f(b, u, a, v)),
        ["Largest value of t in the domain", T],
        ["Horizontal coordinate at the end", a + u * T],
        ["Vertical coordinate at the end", b + v * T],
        ["Speed in meters per second", h],
      ],
      "The start gives the constant terms. The velocity components give the coefficients of t. Movement to the left or down has a negative component.",
    );
  },
  (i) => {
    const [a, b] = at(CENTERS, i + 6);
    const u = at([3, -2, 4, -5, 1, -3, 2], i);
    const v = at([-1, 2, 5, -4, 3], i);
    const t1 = 1 + (i % 3);
    const t2 = t1 + 2 + (i % 4);
    return q(
      `A ${at(MOVERS, i + 2)} moves at constant velocity. At t = ${t1} s, it is at ${point(a + u * t1, b + v * t1)} meters. At t = ${t2} s, it is at ${point(a + u * t2, b + v * t2)} meters. ${FORM}`,
      [
        ["A", a],
        ["B", u],
        ["C", b],
        ["D", v],
      ],
      "Divide each change of position by the elapsed time. Then go back to t = 0 to find the constant terms.",
    );
  },
  (i) => {
    const [a, b] = at(CENTERS, i + 9);
    const T = at([4, 2, 5, 8], i);
    const u = at([1.5, -2, 3, -0.5, 2.5, -3], i);
    const v = at([-1, 2.5, -2, 0.5, 1.5, -4, 3], i);
    const s = T / 2;
    return q(
      `A ${at(MOVERS, i + 4)} moves at constant velocity on the segment from ${point(a, b)} to ${point(a + u * T, b + v * T)}. The coordinates are in meters. The motion takes ${T} seconds and starts at t = 0. ${FORM}`,
      [
        ["B", u],
        ["D", v],
        [`Horizontal coordinate at t = ${num(s)} s`, a + u * s],
        [`Vertical coordinate at t = ${num(s)} s`, b + v * s],
      ],
      "Find the displacement and divide each component by the total time. Then substitute the given time in your function.",
    );
  },
  (i) => {
    const [a, b] = at(CENTERS, 2 * i + 3);
    const u = at([-3, 2, -4, 5, -1], i);
    const v = at([2, -5, 1, -2, 4, 3, -3], i);
    const t0 = 2 + (i % 3);
    const t1 = t0 + 1 + (i % 4);
    return q(
      `A ${at(MOVERS, i + 1)} starts at t = 0 and moves at constant velocity. The velocity is ${vector(u, v)} meters per second. At t = ${t0} s, it is at ${point(a + u * t0, b + v * t0)} meters. ${FORM} Then find where it is at t = ${t1} s.`,
      [
        ["A", a],
        ["C", b],
        [`Horizontal coordinate at t = ${t1} s`, a + u * t1],
        [`Vertical coordinate at t = ${t1} s`, b + v * t1],
      ],
      "The given position is not the start. Go back in time with the velocity to find A and C.",
    );
  },
  (i) => {
    const { x, y, h } = wholeVector(i + 3, 2);
    const every = at([2, 4, 5, 10], i);
    const [a, b] = at(CENTERS, i + 11);
    const steps = 2 + (i % 3);
    const T = every * steps;
    const [ex, ey] = [a + x * steps, b + y * steps];
    return q(
      `A ${at(MOVERS, i + 3)} starts at ${point(a, b)} meters. At constant velocity, it moves ${Math.abs(x)} m ${x > 0 ? "right" : "left"} and ${Math.abs(y)} m ${y > 0 ? "up" : "down"} every ${every} seconds. It stops after ${T} seconds. ${FORM} Then find the two distances. ${FRACTION}`,
      [
        ["B", x / every],
        ["D", y / every],
        ["Distance that it travels in meters", h * steps],
        [
          `Distance from the origin at the end in meters, ${HUNDREDTH}`,
          round(Math.hypot(ex, ey), 2),
        ],
      ],
      "Find the change in one second first. The distance traveled uses the speed. The distance from the origin uses the final position.",
    );
  },
);

// ---------- 988: matrix multiplication ----------

const row = (r: number[]) => `(${r.map(num).join(", ")})`;
const list = (items: string[]) =>
  items.length === 1 ? items[0] : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
const rows = (m: Matrix) =>
  m.length === 1 ? `the row ${row(m[0])}` : `the rows ${list(m.map(row))}`;
const times = (a: Matrix, b: Matrix) =>
  a.map((r) => b[0].map((_, c) => exact(r.reduce((s, v, k) => s + v * b[k][c], 0))));
const det = ([[a, b], [c, d]]: Matrix) => exact(a * d - b * c);
const inverse = (m: Matrix) => {
  const [[a, b], [c, d]] = m;
  return [
    [d, -b],
    [-c, a],
  ].map((r) => r.map((v) => v / det(m) + 0));
};
const ENTRIES = [2, -1, 3, 0, 4, -2, 1, 5, -3, 6, -4];
/** The first matrix after the salt that has no equal rows, no equal columns and no more than one 0. */
const matrix = (height: number, width: number, i: number, salt: number): Matrix => {
  const m = Array.from({ length: height }, (_, r) =>
    Array.from({ length: width }, (_, c) =>
      at(ENTRIES, i * (2 * c + 3 * r + 1) + (i % 5) * r + 5 * r + 3 * c + salt),
    ),
  );
  const lines = [...m.map(String), ...m[0].map((_, c) => `c${m.map((r) => r[c]).join()}`)];
  const flat = m.flat();
  const good =
    new Set(lines).size === lines.length &&
    flat.filter((v) => v === 0).length < 2 &&
    (height !== 2 || width !== 2 || flat[0] * flat[3] !== flat[1] * flat[2]);
  return good ? m : matrix(height, width, i + 1, salt + 1);
};
const UNDEFINED = "The product does not exist";
const size = (r: number, c: number) => `${r} × ${c}`;
/** [rows of A, columns of A, rows of B, columns of B]. Only one of AB and BA exists. */
const SHAPES: [number, number, number, number][] = [
  [2, 3, 2, 2],
  [3, 2, 2, 2],
  [1, 2, 3, 1],
  [2, 1, 1, 3],
  [2, 2, 3, 2],
  [2, 3, 3, 1],
  [3, 1, 2, 3],
  [1, 3, 3, 2],
];
/** [table, row names, column names, what the factors are, unit of the result] */
const TABLES: [string, string[], string[], string, string][] = [
  [
    "the tickets that each class sells",
    ["Class 1", "Class 2", "Class 3"],
    ["child", "adult"],
    "price in dollars",
    "Income in dollars",
  ],
  [
    "the parts in each machine",
    ["Model P", "Model Q", "Model R"],
    ["bolt", "plate"],
    "mass in grams",
    "Mass in grams",
  ],
  [
    "the meals that each table orders",
    ["Table 1", "Table 2", "Table 3"],
    ["soup", "pasta"],
    "price in dollars",
    "Cost in dollars",
  ],
  [
    "the laps that each runner completes",
    ["Runner 1", "Runner 2", "Runner 3"],
    ["short", "long"],
    "length in kilometers",
    "Distance in kilometers",
  ],
];

const multiplyMatrices = rotate(
  (i) => {
    const [A, B] = [matrix(2, 2, i, 0), matrix(2, 2, i + 2, 6)];
    const P = times(A, B);
    return q(
      `Matrix A has ${rows(A)}. Matrix B has ${rows(B)}. Find the product AB. ${ENTRY}`,
      [0, 1, 2, 3].map((k): Field => [
        `Entry (${Math.floor(k / 2) + 1}, ${(k % 2) + 1}) of AB`,
        P[Math.floor(k / 2)][k % 2],
      ]),
      "For each entry, use one row of A and one column of B. Multiply the matching numbers. Then add the products.",
    );
  },
  (i) => {
    const wide = i % 2 === 0;
    const [A, B] = wide
      ? [matrix(2, 3, i, 1), matrix(3, 2, i, 4)]
      : [matrix(3, 2, i, 7), matrix(2, 3, i, 2)];
    const [P, Q] = [times(A, B), times(B, A)];
    const [r, c] = at(
      [
        [1, 2],
        [2, 1],
        [2, 2],
        [1, 1],
      ] as Pair[],
      Math.floor(i / 2) + i,
    );
    const sizes = [size(2, 2), size(3, 3), size(2, 3), size(3, 2)];
    return q(
      `Matrix A has ${rows(A)}. Matrix B has ${rows(B)}. Find the dimensions of AB and BA. Then find one entry of each product. ${ENTRY}`,
      [
        ["Dimensions of AB (rows × columns)", sizes[wide ? 0 : 1], sizes],
        ["Dimensions of BA (rows × columns)", sizes[wide ? 1 : 0], sizes],
        [`Entry (${r}, ${c}) of AB`, P[r - 1][c - 1]],
        [`Entry (${r}, ${c}) of BA`, Q[r - 1][c - 1]],
      ],
      "The product has the rows of the first matrix and the columns of the second matrix. The other two dimensions must be equal.",
    );
  },
  (i) => {
    const [m, n, p, w] = at(SHAPES, i);
    const [A, B] = [matrix(m, n, i + 1, 3), matrix(p, w, i + 4, 9)];
    const first = n === p;
    const P = first ? times(A, B) : times(B, A);
    const [r, c] = [P.length - (i % P.length), P[0].length - (i % P[0].length)];
    const options = (correct: string, ...others: string[]) => [
      ...new Set([UNDEFINED, correct, ...others]),
    ];
    const [ab, ba] = [first ? size(m, w) : UNDEFINED, first ? UNDEFINED : size(p, n)];
    return q(
      `Matrix A has ${rows(A)}. Matrix B has ${rows(B)}. Only one of the products AB and BA exists. Find its dimensions. Then find one of its entries. ${ENTRY}`,
      [
        ["Dimensions of AB (rows × columns)", ab, options(ab, size(m, w), size(n, p), size(w, m))],
        ["Dimensions of BA (rows × columns)", ba, options(ba, size(p, n), size(w, m), size(n, p))],
        [`Entry (${r}, ${c}) of the product that exists`, P[r - 1][c - 1]],
      ],
      "Write the dimensions of the two matrices in order. Compare the columns of the first matrix with the rows of the second matrix.",
    );
  },
  (i) => {
    const A = matrix(2, 2, i + 3, 5);
    const same = i % 2 === 0;
    const [s, t] = [at([2, -1, 3], i), at([1, -2, 3, -3, 2], i)];
    // sA + tI always gives the same product in both orders.
    const B = same
      ? [
          [s * A[0][0] + t, s * A[0][1]],
          [s * A[1][0], s * A[1][1] + t],
        ]
      : matrix(2, 2, i + 5, 2);
    const [P, Q] = [times(A, B), times(B, A)];
    return q(
      `Matrix A has ${rows(A)}. Matrix B has ${rows(B)}. Find AB and BA. Compare all entries of the two products. ${ENTRY}`,
      [
        ["Entry (1, 1) of AB", P[0][0]],
        ["Entry (1, 1) of BA", Q[0][0]],
        ["Entry (2, 1) of AB", P[1][0]],
        ["Entry (2, 1) of BA", Q[1][0]],
        yes("Is AB equal to BA?", JSON.stringify(P) === JSON.stringify(Q)),
      ],
      "In AB, use the rows of A and the columns of B. In BA, use the rows of B and the columns of A.",
    );
  },
  (i) => {
    const [name, people, kinds, factor, result] = at(TABLES, i);
    const E = [0, 1, 2].map((r) => [2 + ((3 * i + 5 * r) % 9), 1 + ((4 * i + 3 * r) % 8)]);
    const f = [2 + ((2 * i) % 7), 3 + ((3 * i) % 5)];
    const P = times(E, [[f[0]], [f[1]]]);
    return q(
      `Matrix E shows ${name}. Its rows are ${list(people)}. Its columns are ${kinds[0]} and ${kinds[1]}. E has ${rows(E)}. Column F gives the ${factor}: ${f[0]} for ${kinds[0]} and ${f[1]} for ${kinds[1]}. Find the product EF.`,
      people.map((p, r): Field => [`${result}: ${p}`, P[r][0]]),
      "Use one row of E for each result. Multiply its two numbers by the matching numbers in F. Then add.",
    );
  },
);

// ---------- 989: determinant and inverse ----------

const INVERTIBLE: Matrix[] = [
  [
    [1, 3],
    [2, 2],
  ],
  [
    [3, 1],
    [2, 4],
  ],
  [
    [1, 2],
    [3, 7],
  ],
  [
    [2, -1],
    [4, 3],
  ],
  [
    [-3, 2],
    [1, -4],
  ],
  [
    [5, 3],
    [4, 2],
  ],
  [
    [0, 2],
    [-5, 1],
  ],
  [
    [4, -3],
    [-2, 2],
  ],
  [
    [6, 1],
    [2, -1],
  ],
  [
    [-2, 5],
    [-1, 0],
  ],
  [
    [3, -4],
    [2, -2],
  ],
  [
    [1, 6],
    [-1, 2],
  ],
  [
    [2, 3],
    [1, 4],
  ],
  [
    [-1, 3],
    [2, 2],
  ],
  [
    [5, 2],
    [1, 1],
  ],
  [
    [3, -2],
    [4, -1],
  ],
  [
    [1, -5],
    [1, 3],
  ],
  [
    [6, 4],
    [-1, 1],
  ],
  [
    [2, 5],
    [-2, 3],
  ],
  [
    [-4, 1],
    [2, 1],
  ],
  [
    [7, 3],
    [2, 1],
  ],
  [
    [4, 0],
    [3, -2],
  ],
  [
    [-3, -1],
    [5, 2],
  ],
];
const DEPENDENCE = ["Linearly dependent", "Linearly independent"];
const columns = (m: Matrix) =>
  `the columns (${num(m[0][0])}, ${num(m[1][0])}) and (${num(m[0][1])}, ${num(m[1][1])})`;
const entries = (name: string, m: Matrix, only = [0, 1, 2, 3]) =>
  only.map((k): Field => [
    `Entry (${Math.floor(k / 2) + 1}, ${(k % 2) + 1}) of ${name}`,
    m[Math.floor(k / 2)][k % 2],
  ]);

const useDeterminant = rotate(
  (i) => {
    const [a, b] = at(FIRST, i);
    const dependent = i % 2 === 0;
    const s = at([2, -3, -1, 3, -2], Math.floor(i / 2));
    const [c, d] = dependent ? [s * a, s * b] : at(SECOND, i + 3);
    const D = a * d - b * c;
    return q(
      `Put the vectors u = ${vector(a, b)} and v = ${vector(c, d)} in the columns of a matrix, with u first. Find the determinant. Use it to find the area of the parallelogram with the sides u and v. Then compare the two vectors.`,
      [
        ["Determinant", exact(D)],
        ["Area in square units", Math.abs(D)],
        ["The vectors are", DEPENDENCE[dependent ? 0 : 1], DEPENDENCE],
        yes("Does the matrix have an inverse?", !dependent),
      ],
      "The determinant can be negative, but an area cannot. If the parallelogram has no area, the two vectors are on one line.",
    );
  },
  (i) => {
    const [a, b] = at(FIRST, i + 2);
    const s = at([2, -2, 3, -1], i);
    const singular = [
      [a, s * a],
      [b, s * b],
    ];
    const others = [at(INVERTIBLE, i + 1), at(INVERTIBLE, i + 6)];
    const place = i % 3;
    const all = [0, 1, 2].map((k) => (k === place ? singular : others[k > place ? k - 1 : k]));
    const names = ["P", "Q", "R"];
    return q(
      `Matrix P has ${rows(all[0])}. Matrix Q has ${rows(all[1])}. Matrix R has ${rows(all[2])}. One of these matrices has no inverse. Find the three determinants to identify it.`,
      [
        ...all.map((m, k): Field => [`Determinant of ${names[k]}`, det(m)]),
        ["Matrix that has no inverse", names[place], names],
      ],
      "For the rows (a, b) and (c, d), the determinant is ad − bc. An inverse needs division by the determinant.",
    );
  },
  (i) => {
    const A = at(INVERTIBLE, i + 4);
    const [a, b] = at(FIRST, i + 6);
    const singular = i % 2 === 1;
    const B = singular
      ? [
          [a, 2 * a],
          [b, 2 * b],
        ]
      : at(INVERTIBLE, i + 9);
    const D = exact(det(A) * det(B));
    return q(
      `Matrix A has ${rows(A)}. Matrix B has ${columns(B)}. Find the determinant of the product AB. Then decide if the columns of AB are linearly dependent.`,
      [
        ["Determinant of A", det(A)],
        ["Determinant of B", det(B)],
        ["Determinant of AB", D],
        ["The columns of AB are", DEPENDENCE[singular ? 0 : 1], DEPENDENCE],
      ],
      "For two square matrices, the determinant of the product is the product of the determinants. Write B with its columns in the correct positions first.",
    );
  },
);

const findInverse = rotate(
  (i) => {
    const A = at(INVERTIBLE, i);
    return q(
      `Matrix A has ${rows(A)}. Find its determinant and its inverse A⁻¹. ${ENTRY} ${FRACTION}`,
      [["Determinant of A", det(A)], ...entries("A⁻¹", inverse(A))],
      "Subtract the product of the other two entries from the product of the main diagonal. Use this number to find the inverse. Then check that AA⁻¹ is the identity matrix.",
    );
  },
  (i) => {
    const A = at(INVERTIBLE, i + 5);
    const N = inverse(A);
    const input = at(CENTERS, i + Math.floor(i / 12) + 2);
    const output = [
      A[0][0] * input[0] + A[0][1] * input[1],
      A[1][0] * input[0] + A[1][1] * input[1],
    ];
    return q(
      `Matrix A has ${rows(A)}. The product of A and the column (x, y) is the column ${point(output[0], output[1])}. Find A⁻¹. Then multiply by A⁻¹ to find x and y. ${ENTRY} ${FRACTION}`,
      [...entries("A⁻¹", N), ["x", input[0]], ["y", input[1]]],
      "Exchange the entries on the main diagonal. Change the signs of the other two entries. Divide each entry by the determinant.",
    );
  },
  (i) => {
    const A = at(INVERTIBLE, i + 8);
    const D = det(A);
    const real = inverse(A);
    const correct = i % 2 === 0;
    const [[a, b], [c, d]] = A;
    // A typical error: the signs of the other two entries do not change.
    const B = correct
      ? [
          [d, -b],
          [-c, a],
        ]
      : [
          [d, b],
          [c, a],
        ];
    const P = times(A, B);
    return q(
      `Matrix A has ${rows(A)}. A student says that A⁻¹ = (1/k)B. Here k is the determinant of A, and matrix B has ${rows(B.map((r) => r.map((v) => v + 0)))}. Calculate AB to check this. ${ENTRY} ${FRACTION}`,
      [
        ["k", D],
        ["Entry (1, 1) of AB", P[0][0]],
        ["Entry (1, 2) of AB", P[0][1]],
        yes("Is (1/k)B the inverse of A?", correct),
        ["Entry (1, 2) of the correct A⁻¹", real[0][1]],
      ],
      "For a correct inverse, AB has k on its main diagonal and 0 in its other positions.",
    );
  },
);

// ---------- 990: apply linear transformations ----------

const NAMED: [string, Matrix][] = [
  [
    "Reflection across the x-axis",
    [
      [1, 0],
      [0, -1],
    ],
  ],
  [
    "Rotation of 90° counterclockwise about the origin",
    [
      [0, -1],
      [1, 0],
    ],
  ],
  [
    "Reflection across the line y = x",
    [
      [0, 1],
      [1, 0],
    ],
  ],
  [
    "Rotation of 180° about the origin",
    [
      [-1, 0],
      [0, -1],
    ],
  ],
  [
    "Reflection across the y-axis",
    [
      [-1, 0],
      [0, 1],
    ],
  ],
  [
    "Rotation of 90° clockwise about the origin",
    [
      [0, 1],
      [-1, 0],
    ],
  ],
];
const apply = (m: Matrix, [x, y]: Pair): Pair => {
  const [[p], [r]] = times(m, [[x], [y]]);
  return [p, r];
};

const applyTransformations = rotate(
  (i) => {
    const A = at(INVERTIBLE, i + 3);
    const [u, w] = [at(CENTERS, i), at(CENTERS, i + 5)];
    const [U, W] = [apply(A, u), apply(A, w)];
    return q(
      `A linear transformation T multiplies each input column by the matrix with ${rows(A)}. Find the images of the vectors ${vector(...u)} and ${vector(...w)}.`,
      [
        [`First component of T${vector(...u)}`, U[0]],
        [`Second component of T${vector(...u)}`, U[1]],
        [`First component of T${vector(...w)}`, W[0]],
        [`Second component of T${vector(...w)}`, W[1]],
      ],
      "Use each row of the matrix for one output component. Multiply the entries of the row by the input components and add.",
    );
  },
  (i) => {
    const A = at(INVERTIBLE, 5 * i + 2);
    const [x, y] = at(CENTERS, i + 1);
    const [w, h] = at(
      [
        [4, 2],
        [2, 3],
        [6, 1],
        [2, 5],
        [3, 4],
      ] as Pair[],
      i,
    );
    const first = apply(A, [x, y]);
    const second = apply(A, [x + w, y]);
    const third = apply(A, [x, y + h]);
    return q(
      `A triangle has the vertices ${point(x, y)}, ${point(x + w, y)} and ${point(x, y + h)}. Multiply the matrix with ${rows(A)} by the 2 × 3 matrix that has these vertices as its columns, in the same order. Use the product to find the image of the triangle.`,
      [
        [`x-coordinate of the image of ${point(x, y)}`, first[0]],
        [`y-coordinate of the image of ${point(x, y)}`, first[1]],
        [`x-coordinate of the image of ${point(x + w, y)}`, second[0]],
        [`y-coordinate of the image of ${point(x + w, y)}`, second[1]],
        [`x-coordinate of the image of ${point(x, y + h)}`, third[0]],
        [`y-coordinate of the image of ${point(x, y + h)}`, third[1]],
      ],
      "Each column of the product is the image of the vertex in the same column.",
    );
  },
);

// ---------- new: write the matrix of a linear transformation ----------

const rulePair = (m: Matrix, x = "x", y = "y") =>
  `(${sum([m[0][0], x], [m[0][1], y])}, ${sum([m[1][0], x], [m[1][1], y])})`;

const transformationMatrices = rotate(
  (i) => {
    const [name, A] = at(NAMED, i);
    const p = at(CENTERS, i + 7);
    const [x, y] = apply(A, p);
    const [other, B] = at(NAMED, i + 1 + (Math.floor(i / 6) % 5));
    const names = NAMED.map(([n]) => n);
    return q(
      `Matrix A has ${rows(A)}. Use the images of (1, 0) and (0, 1) to name the transformation with matrix A. Then find the image of ${point(...p)}. A second transformation is the ${other.toLowerCase()}. Write its matrix. ${ENTRY}`,
      [
        ["Name of the transformation with matrix A", name, names],
        ["x-coordinate of the image", x],
        ["y-coordinate of the image", y],
        ["Second matrix: entry (1, 1)", B[0][0]],
        ["Second matrix: entry (1, 2)", B[0][1]],
        ["Second matrix: entry (2, 1)", B[1][0]],
      ],
      "The columns of a matrix are the images of (1, 0) and (0, 1). Sketch these points and their images.",
    );
  },
  (i) => {
    const { x, y, h } = wholeVector(i + 6, 1);
    const s = y / h;
    const p: Pair = [
      at([2, -1, 3, 4, -2], i) * (h % 5 === 0 ? 5 : 1),
      at([1, 3, -2], i) * (h % 5 === 0 ? 5 : 1),
    ];
    const scale = (n: number) => `${num(n)}/${h}`;
    return q(
      `A rotation about the origin moves each point counterclockwise by the angle θ. Here cos θ = ${scale(x)} and sin θ = ${scale(y)}. Write the matrix of this rotation. Then find the image of ${point(...p)}. ${ENTRY} ${FRACTION}`,
      [
        ["Entry (1, 1) of the matrix", x / h],
        ["Entry (1, 2) of the matrix", -s],
        ["Entry (2, 1) of the matrix", s],
        ["x-coordinate of the image", (x * p[0] - y * p[1]) / h],
        ["y-coordinate of the image", (y * p[0] + x * p[1]) / h],
      ],
      "The first column is the image of (1, 0). The second column is the image of (0, 1). Find where the rotation moves these two points.",
    );
  },
  (i) => {
    const A = at(INVERTIBLE, i + 5);
    const [p, r] = at(
      [
        [2, 3],
        [3, 2],
        [2, -1],
        [-2, 4],
        [5, 2],
      ] as Pair[],
      i,
    );
    return q(
      `A linear transformation T sends (${num(p)}, 0) to ${point(p * A[0][0], p * A[1][0])} and (0, ${num(r)}) to ${point(r * A[0][1], r * A[1][1])}. Find the matrix of T. ${ENTRY}`,
      entries("the matrix of T", A),
      "Divide to find the images of (1, 0) and (0, 1). These images are the columns of the matrix.",
    );
  },
  (i) => {
    const A = at(INVERTIBLE, i + 3 + Math.floor(i / 12));
    const area = at([4, 7, 2.5, 6, 10], i);
    return q(
      `The transformation T has the rule T(x, y) = ${rulePair(A)}. Write its matrix. T changes a figure with an area of ${area} square units. Use the absolute value of the determinant to find the area of the image. ${ENTRY}`,
      [
        ...entries("the matrix of T", A),
        ["Area of the image in square units", Math.abs(det(A)) * area],
      ],
      "The coefficients of each output are one row of the matrix. The absolute value of the determinant multiplies each area.",
    );
  },
);

// ---------- 991: interpret and compose transformations ----------

const scaled = (kx: number, ky: number): Matrix => [
  [kx, 0],
  [0, ky],
];
const STEPS: [string, Matrix][] = [
  ["multiplies the x-coordinate by 2", scaled(2, 1)],
  ["rotates the plane by 90° counterclockwise about the origin", NAMED[1][1]],
  ["reflects the plane across the line y = x", NAMED[2][1]],
  ["multiplies the y-coordinate by 3", scaled(1, 3)],
  ["rotates the plane by 90° clockwise about the origin", NAMED[5][1]],
  ["multiplies the x-coordinate by 4 and the y-coordinate by 5", scaled(4, 5)],
];
/** Each pair of steps that gives a different result when you change the order. */
const compositions = later(() =>
  STEPS.flatMap(([, f], a) =>
    STEPS.map(([, g], b) => ({
      pair: [a, b] as Pair,
      differs: String(times(f, g)) !== String(times(g, f)),
    })),
  )
    .filter(({ differs }) => differs)
    .map(({ pair }) => pair),
);

const composeTransformations = rotate(
  (i) => {
    const [f, g] = at(compositions(), 5 * i);
    const M = times(STEPS[g][1], STEPS[f][1]);
    return q(
      `First, the transformation S ${STEPS[f][0]}. Then the transformation R ${STEPS[g][0]}. Find the one matrix that does S first and R second. ${ENTRY}`,
      entries("the matrix", M),
      "Write one matrix for each transformation. The matrix of the first transformation is on the right side of the product.",
    );
  },
  (i) => {
    const [S, R] = [at(INVERTIBLE, i + 2), at(INVERTIBLE, i + 7)];
    const p = at(CENTERS, i + 4);
    const [one, two] = [apply(times(R, S), p), apply(times(S, R), p)];
    return q(
      `Let S(x, y) = ${rulePair(S)} and R(x, y) = ${rulePair(R)}. Compare the two orders of composition for the point ${point(...p)}.`,
      [
        ["S first, then R: x-coordinate", one[0]],
        ["S first, then R: y-coordinate", one[1]],
        ["R first, then S: x-coordinate", two[0]],
        ["R first, then S: y-coordinate", two[1]],
      ],
      "Use the output of the first transformation as the input of the second transformation. You can also multiply the two matrices in the correct order.",
    );
  },
  (i) => {
    const [first, second] = [at(INVERTIBLE, i + 10), at(INVERTIBLE, 5 * i + 3)];
    return q(
      `The matrix of S has ${rows(first)}. The matrix of R has ${rows(second)}. A point goes through S first and then through R. Find the matrix of this composition. ${ENTRY}`,
      entries("the matrix of the composition", times(second, first)),
      "The matrix of the first transformation is on the right side of the product.",
    );
  },
  (i) => {
    const [S, R] = [at(INVERTIBLE, i + 1), at(INVERTIBLE, i + 6)];
    const M = times(S, R);
    return q(
      `Let S(x, y) = ${rulePair(S)} and R(x, y) = ${rulePair(R)}. Do R first and then S. Write the composition as S(R(x, y)) = (Ax + By, Cx + Dy).`,
      [
        ["A", M[0][0]],
        ["B", M[0][1]],
        ["C", M[1][0]],
        ["D", M[1][1]],
      ],
      "Use the two outputs of R as the inputs of S. You can also multiply the two matrices in the correct order.",
    );
  },
);

// ---------- new: inverse of a linear transformation ----------

const invertTransformations = rotate(
  (i) => {
    const A = at(INVERTIBLE, 7 * i + 5);
    const N = inverse(A);
    return q(
      `The transformation S has the rule S(x, y) = ${rulePair(A)}. Write its matrix. Then find the inverse transformation. Write it as S⁻¹(u, v) = (Au + Bv, Cu + Dv). ${FRACTION}`,
      [
        ["A", N[0][0]],
        ["B", N[0][1]],
        ["C", N[1][0]],
        ["D", N[1][1]],
      ],
      "The coefficients of each output are one row of the matrix. The inverse transformation uses the inverse matrix.",
    );
  },
  (i) => {
    const A = at(INVERTIBLE, i + 5);
    const N = inverse(A);
    const input = at(CENTERS, i + 8);
    return q(
      `The matrix of the linear transformation T has ${rows(A)}. T sends a point P to ${point(...apply(A, input))}. Find the matrix of the inverse transformation T⁻¹. Then use it to find P. ${ENTRY} ${FRACTION}`,
      [
        ...entries("the matrix of T⁻¹", N),
        ["x-coordinate of P", input[0]],
        ["y-coordinate of P", input[1]],
      ],
      "The inverse transformation has the inverse matrix. It sends the image back to the first point.",
    );
  },
  (i) => {
    const S = at(INVERTIBLE, i + 8);
    const D = det(S);
    const [[a, b], [c, d]] = S;
    const correct = i % 2 === 0;
    // A typical error: the signs of the other two entries do not change.
    const s = correct ? -1 : 1;
    const R = [
      [d, s * b + 0],
      [s * c + 0, a],
    ];
    const P = times(R, S);
    return q(
      `The matrix of S has ${rows(S)}. The matrix of R is 1/k times the matrix with ${rows(R)}, where k = ${num(D)}. Do S first and then R. Find the matrix of this composition. Then decide if R is the inverse of S. ${ENTRY} ${FRACTION}`,
      [
        ...entries(
          "the matrix of the composition",
          P.map((line) => line.map((n) => n / D + 0)),
        ),
        yes("Is R the inverse of S?", correct),
      ],
      "R is the inverse of S only if the composition returns each input. Then its matrix has the rows (1, 0) and (0, 1).",
    );
  },
  (i) => {
    const { x, y, h } = wholeVector(i + 3, 2);
    const p = at(CENTERS, i + 6);
    const scale = (n: number) => `${num(n)}/${h}`;
    return q(
      `The linear transformation T rotates the plane counterclockwise by the angle θ about the origin. Here cos θ = ${scale(x)} and sin θ = ${scale(y)}. Find the matrix of the inverse transformation T⁻¹. T sends a point P to ${point(...p)}. Find P. ${ENTRY} ${FRACTION}`,
      [
        ...entries("the matrix of T⁻¹", [
          [x / h, y / h],
          [-y / h, x / h],
        ]),
        ["x-coordinate of P", (x * p[0] + y * p[1]) / h],
        ["y-coordinate of P", (x * p[1] - y * p[0]) / h],
      ],
      "The inverse rotation turns the plane by the same angle in the opposite direction. You can also find the inverse of the rotation matrix.",
    );
  },
);

// ---------- 992: transition models ----------

/** [quantity, state A, state B, one step] */
const FLOWS: [string, string, string, string][] = [
  ["liters of water", "Tank A", "Tank B", "hour"],
  ["cubic meters of water", "North Lake", "South Lake", "day"],
  ["kilograms of salt", "Pool P", "Pool Q", "hour"],
  ["liters of oil", "Drum 1", "Drum 2", "minute"],
];
const GROUPS: [string, string, string, string][] = [
  ["bikes", "East Station", "West Station", "day"],
  ["cars", "Lot A", "Lot B", "week"],
  ["fish", "Pond 1", "Pond 2", "month"],
  ["customers", "Shop P", "Shop Q", "month"],
];
/** Percent from the first state to the second state, and percent back. */
const RATES: Pair[] = [
  [20, 30],
  [25, 50],
  [10, 40],
  [30, 10],
  [15, 25],
  [40, 20],
  [5, 20],
  [35, 15],
  [20, 5],
  [50, 30],
  [10, 15],
  [45, 15],
];
const transition = (p: number, r: number): Matrix => [
  [(100 - p) / 100, r / 100],
  [p / 100, (100 - r) / 100],
];
const moves = (names: string[], [p, r]: Pair, step: string) =>
  `Each ${step}, ${p}% of the amount in ${names[0]} moves to ${names[1]}. At the same time, ${r}% of the amount in ${names[1]} moves to ${names[0]}.`;
const orderText = (a: string, b: string) =>
  `Use a column with ${a} first and ${b} second. Put the transition matrix on the left of this column.`;
const matrixRows = (m: Matrix) => `Rows ${row(m[0])} and ${row(m[1])}`;

const transitionModels = rotate(
  (i) => {
    const [unit, a, b, step] = at(GROUPS, i);
    const rates = at(RATES, i);
    const T = transition(...rates);
    const start = [[20 * (2 + (i % 7))], [20 * (3 + ((3 * i) % 8))]];
    return q(
      `${a} and ${b} share ${start[0][0] + start[1][0]} ${unit}. ${moves([a, b], rates, step)} Now there are ${start[0][0]} in ${a} and ${start[1][0]} in ${b}. Write the state column and a transition matrix. ${orderText(a, b)} ${ENTRY}`,
      [
        ...entries("the matrix", T),
        ["Entry (1, 1) of the state column now", start[0][0]],
        ["Entry (2, 1) of the state column now", start[1][0]],
      ],
      "Each column shows where one starting state goes. The first row collects everything that ends in the first state. Use decimals for the percents.",
    );
  },
  (i) => {
    const [unit, a, b, step] = at(FLOWS, i);
    const [p, r] = at(RATES, i + 5);
    // The second state comes first in the column.
    const T = transition(r, p);
    return q(
      `${a} and ${b} share a fixed number of ${unit}. Each ${step}, ${100 - p}% of the amount in ${a} stays there, and the rest moves to ${b}. At the same time, ${r}% of the amount in ${b} moves to ${a}, and the rest stays. Write a transition matrix. ${orderText(b, a)} ${ENTRY} Use decimals.`,
      entries("the matrix", T),
      "Read the order of the states again. The first column shows where the amount in the first state goes. The numbers in each column have the sum 1.",
    );
  },
  (i) => {
    const [unit, a, b, step] = at(FLOWS, i + 1);
    const [p, r] = at(RATES, i + 2);
    const start = [[20 * (4 + (i % 5))], [20 * (2 + ((2 * i) % 7))]];
    const [out, back] = [(start[0][0] * p) / 100, (start[1][0] * r) / 100];
    const T = transition(p, r);
    return q(
      `A record starts with ${start[0][0]} ${unit} in ${a} and ${start[1][0]} in ${b}. In the first ${step}, ${out} ${unit} move from ${a} to ${b}, and ${back} ${unit} move from ${b} to ${a}. The same fractions move each ${step}. Write a transition matrix. ${orderText(a, b)} ${ENTRY}`,
      entries("the matrix", T),
      "Divide each amount that moves by the starting amount of the same state. The numbers in each column have the sum 1.",
    );
  },
  (i) => {
    const [unit, a, b, step] = i % 2 ? at(GROUPS, i) : at(FLOWS, i + 2);
    const [p, r] = at(RATES, i + 8);
    const T = transition(p, r);
    return q(
      `${a} and ${b} share a fixed number of ${unit}. ${moves([a, b], [p, r], step)} Let a be the amount in ${a} now. Let b be the amount in ${b} now. After one ${step}, the amount in ${a} is Ka + Lb, and the amount in ${b} is Ma + Nb. Find the model. Use decimals.`,
      [
        ["K", T[0][0]],
        ["L", T[0][1]],
        ["M", T[1][0]],
        ["N", T[1][1]],
      ],
      "The first expression collects everything that is in the first place after the step. It has the part that stays and the part that arrives. K, L, M and N are the entries of the transition matrix.",
    );
  },
  (i) => {
    const [unit, a, b, step] = i % 2 ? at(FLOWS, i + 3) : at(GROUPS, i + 1);
    const [p, r] = at(RATES, i + 3);
    const T = transition(p, r);
    const cell = i % 4;
    const meanings = [
      `Fraction of ${a} that stays in ${a}`,
      `Fraction of ${b} that moves to ${a}`,
      `Fraction of ${a} that moves to ${b}`,
      `Fraction of ${b} that stays in ${b}`,
    ];
    const swap = [
      [T[1][0], T[1][1]],
      [T[0][0], T[0][1]],
    ];
    const turned = [
      [T[0][0], T[1][0]],
      [T[0][1], T[1][1]],
    ];
    return q(
      `${moves([a, b], [p, r], step)} The two places share a fixed number of ${unit}. Choose the matrix that models one ${step}. ${orderText(a, b)} ${ENTRY}`,
      [
        choice(
          "Transition matrix",
          matrixRows(T),
          matrixRows(swap),
          matrixRows(turned),
          matrixRows(transition(r, p)),
        ),
        [
          `Meaning of entry (${Math.floor(cell / 2) + 1}, ${(cell % 2) + 1})`,
          meanings[cell],
          meanings,
        ],
        ["Entry (2, 1) of the correct matrix", T[1][0]],
      ],
      "The column of an entry is the place at the start of the step. The row of an entry is the place at the end of the step.",
    );
  },
);

// ---------- 993: predict and recover states ----------

/** The rates in percent. Each matrix has an inverse. */
const STEP_RATES: Pair[] = [
  [20, 30],
  [10, 40],
  [30, 20],
  [40, 10],
  [30, 50],
  [10, 10],
  [20, 40],
  [60, 20],
  [10, 30],
  [20, 60],
  [50, 10],
];
const stateText = (names: string[], state: Matrix, unit: string) =>
  `${num(state[0][0])} ${unit} in ${names[0]} and ${num(state[1][0])} in ${names[1]}`;
const model = (T: Matrix, a: string, b: string, step: string) =>
  `The transition matrix T for one ${step} has ${rows(T)}. The state column has ${a} first and ${b} second.`;

const transitionStates = rotate(
  (i) => {
    const [unit, a, b, step] = at(GROUPS, i);
    const T = transition(...at(STEP_RATES, i));
    const v0 = [[1000 * (1 + (i % 4))], [1000 * (2 + ((3 * i) % 5))]];
    const v1 = times(T, v0);
    const v2 = times(T, v1);
    const v3 = times(T, v2);
    return q(
      `${model(T, a, b, step)} Now there are ${stateText([a, b], v0, unit)}. Predict the next three states.`,
      [
        [`Number in ${a} after 1 ${step}`, v1[0][0]],
        [`Number in ${a} after 2 ${step}s`, v2[0][0]],
        [`Number in ${a} after 3 ${step}s`, v3[0][0]],
        [`Number in ${b} after 3 ${step}s`, v3[1][0]],
      ],
      "Multiply T by the state column. Use each new state as the input for the next step. The total must stay the same.",
    );
  },
  (i) => {
    const [unit, a, b, step] = at(GROUPS, i + 2);
    const T = transition(...at(STEP_RATES, i + 3));
    const past = [[10 * (2 + ((5 * i) % 9))], [10 * (3 + ((2 * i) % 7))]];
    const now = times(T, past);
    const N = inverse(T);
    return q(
      `${model(T, a, b, step)} Now there are ${stateText([a, b], now, unit)}. Find the inverse of T. Then recover the state one ${step} earlier. ${ENTRY} ${FRACTION}`,
      [
        ["Determinant of T", det(T)],
        ["Entry (1, 1) of T⁻¹", N[0][0]],
        ["Entry (1, 2) of T⁻¹", N[0][1]],
        [`Number in ${a} one ${step} earlier`, past[0][0]],
        [`Number in ${b} one ${step} earlier`, past[1][0]],
      ],
      "Find the determinant and the inverse of T. Multiply T⁻¹ by the present state. Then multiply forward to check.",
    );
  },
  (i) => {
    const [unit, a, b, step] = at(GROUPS, i + 1);
    const T = transition(...at(STEP_RATES, i + 6));
    const past = [[100 * (1 + ((3 * i) % 5))], [100 * (2 + (i % 4))]];
    const middle = times(T, past);
    const now = times(T, middle);
    return q(
      `${model(T, a, b, step)} A count now gives ${stateText([a, b], now, unit)}. Find the states one ${step} earlier and two ${step}s earlier.`,
      [
        [`Number in ${a} one ${step} earlier`, middle[0][0]],
        [`Number in ${a} two ${step}s earlier`, past[0][0]],
        [`Number in ${b} two ${step}s earlier`, past[1][0]],
      ],
      "Use the inverse of T one time for each step back. Check that the total stays the same. Then multiply forward to check.",
    );
  },
  (i) => {
    const [unit, a, b, step] = at(FLOWS, i);
    const T = transition(...at(STEP_RATES, i + 4));
    const possible = i % 2 === 0;
    const total = 100 * (2 + (i % 5));
    const first = possible
      ? 20 * (1 + ((3 * i) % 8))
      : at([-10, total + 10, -20, total + 20, -10, total + 10], (i - 1) / 2);
    const past = [[first], [total - first]];
    const now = times(T, past);
    return q(
      `${model(T, a, b, step)} Now there are ${stateText([a, b], now, unit)}. Use the inverse of T to calculate the state one ${step} earlier. Then decide if the system can have this earlier state.`,
      [
        ["Determinant of T", det(T)],
        [`Calculated amount in ${a} one ${step} earlier`, past[0][0]],
        [`Calculated amount in ${b} one ${step} earlier`, past[1][0]],
        yes("Is this earlier state possible?", possible),
      ],
      "Multiply T⁻¹ by the present state. Then think about the meaning of each result.",
    );
  },
  (i) => {
    const [unit, a, b, step] = at(FLOWS, i + 2);
    const T = transition(...at(STEP_RATES, i + 8));
    const T2 = times(T, T);
    const v0 = [[50 * (2 + (i % 6))], [50 * (1 + ((5 * i) % 9))]];
    const v2 = times(T2, v0);
    return q(
      `${model(T, a, b, step)} Now there are ${stateText([a, b], v0, unit)}. Find T² = T · T. Then use T² one time to predict the state after two ${step}s. ${ENTRY}`,
      [
        ["Entry (1, 1) of T²", T2[0][0]],
        ["Entry (1, 2) of T²", T2[0][1]],
        [`Amount in ${a} after two ${step}s`, v2[0][0]],
        [`Amount in ${b} after two ${step}s`, v2[1][0]],
      ],
      "Multiply the rows of T by the columns of T. The columns of T² also have the sum 1. Then multiply T² by the state column.",
    );
  },
  (i) => {
    const [unit, a, b, step] = i % 2 ? at(GROUPS, i) : at(FLOWS, i + 1);
    const [p, r] = at(STEP_RATES, i + 2);
    const T = transition(p, r);
    // The amounts 10r and 10p give equal transfers in the two directions.
    const steady: Matrix = [[10 * r], [10 * p]];
    const other: Matrix = p === r ? [[5 * r], [15 * p]] : [[10 * p], [10 * r]];
    const [one, two] = i % 3 === 1 ? [steady, other] : [other, steady];
    const names = ["State 1", "State 2"];
    return q(
      `${model(T, a, b, step)} State 1 has ${stateText([a, b], one, unit)}. State 2 has ${stateText([a, b], two, unit)}. A steady state does not change after a step. Predict each state after one ${step}. Then find the steady state.`,
      [
        [`State 1: amount in ${a} after one ${step}`, times(T, one)[0][0]],
        [`State 2: amount in ${a} after one ${step}`, times(T, two)[0][0]],
        ["Steady state", names[one === steady ? 0 : 1], names],
      ],
      "Multiply T by each state column. Compare each result with the state before the step.",
    );
  },
);

const PREFIX = "math.us-hs.skill.";
const skill = (name: string, make: SkillQuestions["make"]): SkillQuestions => ({
  id: PREFIX + name,
  make,
});

export const b21: SkillQuestions[] = [
  skill("classify-and-analyze-conic-sections", classifyConics),
  skill("construct-a-conic-equation-from-geometric-data", constructConics),
  skill("parametrize-implicitly-defined-conics", parametrizeConics),
  skill("parametrize-the-graph-of-a-function-and-its-inverse", parametrizeFunctions),
  skill("determine-vector-angle-and-resultant-length", vectorAngles),
  skill("find-the-angle-between-vectors-using-the-law-of-cosines", lawOfCosinesAngle),
  skill("normalize-a-nonzero-vector", unitVectors),
  skill("find-the-components-length-and-direction-of-a-vector", vectorCharacteristics),
  skill("perform-vector-operations", vectorOperations),
  skill("analyze-vector-valued-functions", positionFunctions),
  skill("construct-a-vector-position-function", buildPosition),
  skill("perform-matrix-operations", multiplyMatrices),
  skill("use-the-determinant-of-a-2-by-2-matrix", useDeterminant),
  skill("compute-determinant-and-inverse-of-matrices", findInverse),
  skill("apply-linear-transformations-using-matrices", applyTransformations),
  skill("write-the-matrix-of-a-linear-transformation", transformationMatrices),
  skill("interpret-matrices-as-functions", composeTransformations),
  skill("find-the-inverse-of-a-linear-transformation", invertTransformations),
  skill("model-contexts-with-matrices", transitionModels),
  skill("predict-and-recover-transition-states", transitionStates),
];
