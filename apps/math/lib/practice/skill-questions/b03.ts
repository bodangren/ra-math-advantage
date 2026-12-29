import { choice, q, round, type Field } from "../im3-questions";
import { later, type SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Wave = "sin" | "cos";

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
/** Puts a list in a mixed order. The step must have no common factor with the length. */
const mixed = <T>(list: T[], step: number) => list.map((_, i) => list[(i * step) % list.length]);
const pairs = <A, B>(as: readonly A[], bs: readonly B[]) =>
  as.flatMap((a) => bs.map((b): [A, B] => [a, b]));
const num = (x: number) => String(x).replace("-", "−");
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const ratio = (top: number, bottom: number) => {
  const g = gcd(top, bottom);
  return bottom === g ? num(top / g) : `${num(top / g)}/${bottom / g}`;
};
/** The angle top·π/bottom as text. */
const angle = (top: number, bottom = 1) => {
  if (top === 0) return "0";
  const g = gcd(top, bottom);
  const n = Math.abs(top / g);
  return `${top < 0 ? "−" : ""}${n === 1 ? "" : n}π${bottom === g ? "" : `/${bottom / g}`}`;
};
/** A sum such as 3 sin x − 2. A coefficient of 1 is not shown. */
const sum = (...terms: [coefficient: number, name: string][]) =>
  terms
    .filter(([c]) => c !== 0)
    .map(([c, name], i) => {
      const size = Math.abs(c) === 1 && name ? name : `${Math.abs(c)}${name && " "}${name}`;
      return i === 0 ? (c < 0 ? "−" : "") + size : (c < 0 ? " − " : " + ") + size;
    })
    .join("");
const times = (k: number, name = "x") => (k === 1 ? name : `${k}${name}`);
const wave = (f: string, k: number) => (k === 1 ? `${f} x` : `${f}(${k}x)`);
const PI_NOTE =
  "Give each angle as a multiple of π. For example, enter 3/4 for 3π/4 and −1/2 for −π/2.";
const FRACTION_NOTE = "You can enter a fraction such as −3/4.";

const quarterSin = (h: number) => [0, 1, 0, -1][((h % 4) + 4) % 4];
const quarter = (f: Wave, h: number) => quarterSin(f === "sin" ? h : h + 1);
const root = (x: number) => {
  const size = ["0", "1/2", "√2/2", "√3/2", "1"][
    [0, 1, 2, 3, 4].find((k) => Math.abs(Math.sqrt(k) / 2 - Math.abs(x)) < 1e-9) ?? 0
  ];
  return x < -1e-9 ? `−${size}` : size;
};
const HEIGHTS = ["−√3/2", "−√2/2", "−1/2", "1/2", "√2/2", "√3/2"];
/** Special angles between the axes in the first turn, in twelfths of π. */
const SPECIAL = [2, 3, 4, 8, 9, 10, 14, 15, 16, 20, 21, 22];
const TRIPLES = [
  [3, 4, 5],
  [12, 5, 13],
  [8, 15, 17],
  [24, 7, 25],
  [4, 3, 5],
  [5, 12, 13],
  [15, 8, 17],
  [7, 24, 25],
];
const SIGNS = [
  [1, 1],
  [-1, 1],
  [-1, -1],
  [1, -1],
];
const circlePoints = pairs(SIGNS, TRIPLES).map(([[sx, sy], [x, y, h]]) => ({
  x: sx * x,
  y: sy * y,
  h,
}));
const pointText = (p: { x: number; y: number; h: number }) =>
  `(${ratio(p.x, p.h)}, ${ratio(p.y, p.h)})`;

// ---------- 967: sine and cosine graphs ----------

const WAVES: Wave[] = ["sin", "cos"];
const cycleStarts = mixed(pairs([-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6], WAVES), 5);
const outsideAngles = mixed(
  pairs([-1, 1], SPECIAL).map(([turn, t]) => [t + 24 * turn, t]),
  7,
);
const quarterIntervals = mixed(pairs([-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7], WAVES), 7);
const windows = mixed(pairs([-7, -5, -3, -1, 1, 3, 5, 7, 9, 11, 13], WAVES), 5);
const mixedPoints = mixed(circlePoints, 9);

const STARTS = [
  "Rises from the midline",
  "Falls from the midline",
  "Falls from a maximum",
  "Rises from a minimum",
];

const sineCosineGraphs = rotate(
  (i) => {
    const [h, f] = at(cycleStarts, i);
    const y = quarter(f, h);
    const shape = STARTS[y === 1 ? 2 : y === -1 ? 3 : quarter(f, h + 1) > 0 ? 0 : 1];
    return q(
      `Draw one cycle of y = ${f} θ from θ = ${angle(h, 2)} to θ = ${angle(h + 4, 2)}. Use the unit circle point at each quarter turn. Give the height of the graph at each angle. Then describe the start of the cycle.`,
      [
        ...[0, 1, 2, 3].map((k): Field => [`Height at θ = ${angle(h + k, 2)}`, quarter(f, h + k)]),
        ["Shape at the start of the cycle", shape, STARTS],
      ],
      "Find the unit circle point at each angle. One coordinate is the sine. The other coordinate is the cosine.",
    );
  },
  (i) => {
    const [t, base] = at(outsideAngles, i);
    const a = (base * Math.PI) / 12;
    return q(
      `You mark the angle θ = ${angle(t, 12)} on the graphs of y = sin θ and y = cos θ. First find the angle from 0 to 2π that has the same unit circle point. Then give the exact height of each graph at θ = ${angle(t, 12)}. ${PI_NOTE}`,
      [
        ["Angle from 0 to 2π with the same circle point (multiple of π)", base / 12],
        ["Height of y = sin θ", root(Math.sin(a)), HEIGHTS],
        ["Height of y = cos θ", root(Math.cos(a)), HEIGHTS],
      ],
      "Both graphs repeat after one full turn. Add or subtract 2π first. Then use the reference angle and the quadrant.",
    );
  },
  (i) => {
    const [h, f] = at(quarterIntervals, i);
    const left = quarter(f, h);
    const right = quarter(f, h + 1);
    const correct = `${right > left ? "Increasing" : "Decreasing"} and concave ${left + right > 0 ? "down" : "up"}`;
    return q(
      `Look at the part of y = ${f} θ between θ = ${angle(h, 2)} and θ = ${angle(h + 1, 2)}. Use the unit circle to find the height at each end. Then describe the graph between the two ends.`,
      [
        [`Height at θ = ${angle(h, 2)}`, left],
        [`Height at θ = ${angle(h + 1, 2)}`, right],
        choice(
          "Behavior between the two ends",
          correct,
          ...[
            "Increasing and concave up",
            "Increasing and concave down",
            "Decreasing and concave up",
            "Decreasing and concave down",
          ].filter((s) => s !== correct),
        ),
      ],
      "Follow one coordinate of the circle point through this quarter turn. Then decide if the graph gets steeper or flatter.",
    );
  },
  (i) => {
    const [s, f] = at(windows, i);
    // Quarter angles h·π/2 inside the window from sπ/4 to sπ/4 + 2π.
    const inside = [0, 1, 2, 3].map((k) => (s + 1) / 2 + k);
    const zeros = inside.filter((h) => quarter(f, h) === 0);
    const top = inside.find((h) => quarter(f, h) === 1) ?? 0;
    const bottom = inside.find((h) => quarter(f, h) === -1) ?? 0;
    return q(
      `Draw y = ${f} θ from θ = ${angle(s, 4)} to θ = ${angle(s + 8, 4)}. Find the angles of the key points in this window. ${PI_NOTE}`,
      [
        ["Smaller zero (multiple of π)", zeros[0] / 2],
        ["Larger zero (multiple of π)", zeros[1] / 2],
        ["Angle of the maximum (multiple of π)", top / 2],
        ["Angle of the minimum (multiple of π)", bottom / 2],
      ],
      "List the quarter-turn angles inside the window. Find the unit circle point at each one.",
    );
  },
  (i) => {
    const p = at(mixedPoints, i);
    return q(
      `The unit circle point at an angle θ is ${pointText(p)}. Use this point to find heights on the graphs of sine and cosine. ${FRACTION_NOTE}`,
      [
        ["Height of the sine graph at θ", p.y / p.h],
        ["Height of the cosine graph at θ", p.x / p.h],
        ["Height of the sine graph at −θ", -p.y / p.h],
        ["Height of the cosine graph at −θ", p.x / p.h],
      ],
      "Decide which coordinate gives each height. For −θ, reflect the circle point across the horizontal axis.",
    );
  },
);

// ---------- 968: tangent graph ----------

const SLOPES = ["Undefined", "−√3", "−1", "−√3/3", "0", "√3/3", "1", "√3"];
/** The exact slope of the terminal ray at t·π/12. */
const slope = (t: number) => {
  const r = ((t % 12) + 12) % 12;
  return (
    {
      0: "0",
      2: "√3/3",
      3: "1",
      4: "√3",
      6: "Undefined",
      8: "−√3",
      9: "−1",
      10: "−√3/3",
    } as Record<number, string>
  )[r];
};
const slanted = mixed([-10, -9, -8, -4, -3, -2, 2, 3, 4, 8, 9, 10, 14, 15, 16, 20, 21, 22], 7);
const onAxis = mixed([-6, 0, 6, 12, 18, 24, -12], 3);
const UP = "It increases without bound";
const DOWN = "It decreases without bound";
const branchAngles = mixed(
  pairs([-3, -2, -1, 1, 2, 3, 4], [-4, -3, -2, 2, 3, 4]).map(([k, d]) => [k, 12 * k + d]),
  11,
);
const nearLines = mixed(
  pairs(
    [-5, -3, -1, 1, 3, 5],
    [
      [-1, 0.2, 0.02],
      [1, 0.1, 0.01],
      [-1, 0.25, 0.04],
      [1, 0.2, 0.05],
    ],
  ),
  7,
);

const tangentGraph = rotate(
  (i) => {
    const angles = [at(slanted, i), at(onAxis, i), at(slanted, i + 7)];
    const order = [0, 1, 2].map((k) => angles[(k + i) % 3]);
    return q(
      `Make a table for the graph of y = tan θ at θ = ${angle(order[0], 12)}, ${angle(order[1], 12)} and ${angle(order[2], 12)}. Find the unit circle point at each angle. Then find the slope of the ray from the origin through that point.`,
      order.map((t): Field => [`Slope at θ = ${angle(t, 12)}`, slope(t), SLOPES]),
      "Divide the vertical coordinate of the circle point by the horizontal coordinate. Check for a zero in the denominator.",
    );
  },
  (i) => {
    const [k, t] = at(branchAngles, i);
    const [place, behavior] = [
      [`As θ approaches the right asymptote from the left, what happens to tan θ?`, UP],
      [`As θ approaches the left asymptote from the right, what happens to tan θ?`, DOWN],
      [
        `As θ approaches the zero of this branch, what happens to tan θ?`,
        "It approaches one number",
      ],
    ][i % 3];
    return q(
      `Draw the branch of y = tan θ that contains the angle ${angle(t, 12)}. Find the zero of this branch and the vertical asymptotes on its two sides. ${PI_NOTE}`,
      [
        ["Left asymptote θ (multiple of π)", k - 0.5],
        ["Zero θ (multiple of π)", k],
        ["Right asymptote θ (multiple of π)", k + 0.5],
        [place, behavior, [UP, DOWN, "It approaches one number"]],
      ],
      "At an asymptote, the circle point has horizontal coordinate 0. At a zero, it has vertical coordinate 0. Find the nearest of these angles on each side.",
    );
  },
  (i) => {
    const p = at(mixed(circlePoints, 11), i);
    return q(
      `The unit circle point at an angle θ is ${pointText(p)}. Find the height of the tangent graph at θ. Then make a half turn from θ to θ + π. Find the new circle point and the height there. ${FRACTION_NOTE}`,
      [
        ["Height of the tangent graph at θ", p.y / p.x],
        ["Horizontal coordinate of the circle point at θ + π", -p.x / p.h],
        ["Vertical coordinate of the circle point at θ + π", -p.y / p.h],
        ["Height of the tangent graph at θ + π", p.y / p.x],
      ],
      "The height of the tangent graph is the slope of the ray through the circle point. A half turn moves the point to the opposite side of the circle.",
    );
  },
  (i) => {
    const [h, [side, far, near]] = at(nearLines, i);
    const line = (h * Math.PI) / 2;
    const point = (d: number) =>
      [Math.cos(line + side * d), Math.sin(line + side * d)].map((v) => round(v, 4));
    const [a, b] = [point(far), point(near)];
    const text = (v: number) => v.toFixed(4).replace("-", "−");
    const spot = (d: number) => `θ = ${angle(h, 2)} ${side < 0 ? "−" : "+"} ${d}`;
    return q(
      `At ${spot(far)}, the unit circle point is (${text(a[0])}, ${text(a[1])}). At ${spot(near)}, the point is (${text(b[0])}, ${text(b[1])}). The coordinates are rounded. Use them to find the slope of each ray. Then describe this branch of y = tan θ. ${PI_NOTE}`,
      [
        [`Slope at ${spot(far)}, to the nearest whole number`, Math.round(a[1] / a[0])],
        [`Slope at ${spot(near)}, to the nearest whole number`, Math.round(b[1] / b[0])],
        [
          `As θ approaches ${angle(h, 2)} from this side, what happens to tan θ?`,
          side < 0 ? UP : DOWN,
          [UP, DOWN, "It approaches one number"],
        ],
        ["Asymptote at the other end of this branch (multiple of π)", h / 2 + side],
      ],
      "Divide the vertical coordinate by the horizontal coordinate. Compare the two slopes. Then use the period of tangent.",
    );
  },
);

// ---------- 969: inverse rules ----------

/** [A, C in twelfths of π, D] for y = A f(x − C) + D. */
const shifts: [number, number, number][] = [
  [2, 12, 3],
  [-3, 6, 1],
  [4, -6, -2],
  [3, 3, 5],
  [-2, -12, 4],
  [5, 4, -1],
  [-4, 12, 6],
  [2, -4, -3],
  [3, -3, 2],
  [-5, 3, 2],
  [6, 6, 1],
  [-2, 4, -5],
  [4, -12, 7],
  [-3, -6, -4],
  [5, 12, -3],
  [7, 2, 4],
];
const shifted = (f: string, [A, C, D]: [number, number, number]) => {
  const branch = `${f}(x ${C > 0 ? "−" : "+"} ${angle(Math.abs(C), 12)})`;
  return A > 0
    ? `${A} ${branch}${D > 0 ? " + " : " − "}${Math.abs(D)}`
    : `${num(D)} − ${-A} ${branch}`;
};
const inverseRule = (f: string, [A, C, D]: [number, number, number]) => {
  const c = angle(Math.abs(C), 12);
  const inner = (d: number) =>
    A > 0
      ? `(x ${d > 0 ? "−" : "+"} ${Math.abs(d)})/${A}`
      : d > 0
        ? `(${d} − x)/${-A}`
        : `(−x − ${-d})/${-A}`;
  const rule = (d: number, out: number) => `y = arc${f}(${inner(d)}) ${out > 0 ? "+" : "−"} ${c}`;
  return choice("Rule of the inverse function", rule(D, C), rule(D, -C), rule(-D, C), rule(-D, -C));
};
/** [function, given input, input on the chosen branch, output], inputs in twelfths of π. */
const repeats: [Wave, number, number, string][] = [
  ["sin", 10, 2, "1/2"],
  ["cos", 14, 10, "−√3/2"],
  ["sin", 16, -4, "−√3/2"],
  ["cos", 21, 3, "√2/2"],
  ["sin", 9, 3, "√2/2"],
  ["cos", 16, 8, "−1/2"],
  ["sin", 14, -2, "−1/2"],
  ["cos", -2, 2, "√3/2"],
  ["sin", 8, 4, "√3/2"],
  ["cos", 20, 4, "1/2"],
  ["sin", 15, -3, "−√2/2"],
  ["cos", 15, 9, "−√2/2"],
  ["sin", 22, -2, "−1/2"],
  ["cos", 22, 2, "√3/2"],
  ["sin", 21, -3, "−√2/2"],
];
const bounded = (f: Wave, i: number) => {
  const s = at(shifts, i);
  const [A, C, D] = s;
  const start = f === "sin" ? C - 6 : C;
  return q(
    `Let f(x) = ${shifted(f, s)}. Use the standard one-to-one branch of ${f === "sin" ? "sine" : "cosine"} for the expression in parentheses. Find the restricted domain of f. Then find the inverse function and its domain. ${PI_NOTE}`,
    [
      ["Restricted domain of f: smallest x (multiple of π)", start / 12],
      ["Restricted domain of f: largest x (multiple of π)", (start + 12) / 12],
      ["Domain of the inverse: smallest x", D - Math.abs(A)],
      ["Domain of the inverse: largest x", D + Math.abs(A)],
      inverseRule(f, s),
    ],
    `Write the interval of the standard branch for the expression in parentheses. Solve it for x. For the rule, exchange x and y and undo each operation.`,
  );
};

/** The input on the standard branch goes to the point on the inverse graph. */
const branchPoint = (f: string, given: number, inside: number, out: string, ends: number[]) => {
  const [a, b] = [angle(given, 12), angle(inside, 12)];
  return q(
    `The graph of y = ${f} x contains the point (${a}, ${out}). The input ${a} is not on the standard branch that we use for arc${f}. Find the ends of the standard branch. Find the input on this branch that has the same output. Then choose the point on the inverse graph. ${PI_NOTE}`,
    [
      ["Left end of the standard branch (multiple of π)", ends[0]],
      ["Right end of the standard branch (multiple of π)", ends[1]],
      [`Input on the branch with output ${out} (multiple of π)`, inside / 12],
      choice(
        `Point on the graph of y = arc${f} x`,
        `(${out}, ${b})`,
        `(${b}, ${out})`,
        `(${out}, ${a})`,
        `(${a}, ${out})`,
      ),
    ],
    "The standard branch must contain each output only once. The inverse graph exchanges the two coordinates.",
  );
};

const restrictedInverse = rotate(
  (i) => bounded("sin", i),
  (i) => bounded("cos", i + 10),
  (i) => {
    const [f, given, inside, out] = at(repeats, i);
    return branchPoint(f, given, inside, out, f === "cos" ? [0, 1] : [-0.5, 0.5]);
  },
  (i) => {
    const s = at(shifts, i + 5);
    const [A, C, D] = s;
    const f = at(WAVES, i);
    // The standard inputs for the values 0, 1 and 1/2, in twelfths of π.
    const [zero, one, half] = f === "sin" ? [0, 6, 2] : [6, 0, 4];
    return q(
      `Let f(x) = ${shifted(f, s)}. Use the standard one-to-one branch of ${f === "sin" ? "sine" : "cosine"} for the expression in parentheses. Find the inverse function. Then find three points of its graph. ${PI_NOTE}`,
      [
        inverseRule(f, s),
        [`Output of the inverse at x = ${num(D)} (multiple of π)`, (C + zero) / 12],
        [`Output of the inverse at x = ${num(D + A)} (multiple of π)`, (C + one) / 12],
        [`Output of the inverse at x = ${num(D + A / 2)} (multiple of π)`, (C + half) / 12],
      ],
      "Exchange x and y and undo each operation. Then put each input into the inverse rule. The output must be in the restricted domain of f.",
    );
  },
);

/** [input on the standard branch, full periods to the other input, output] */
const tangentRepeats = later(() =>
  mixed(
    pairs(
      [
        [-4, "−√3"],
        [-3, "−1"],
        [-2, "−√3/3"],
        [2, "√3/3"],
        [3, "1"],
        [4, "√3"],
      ] as [number, string][],
      [1, -1, 2, -2],
    ),
    7,
  ),
);
/** [A, factor of x as text, factor] for y = A tan(kx). */
const stretches: [number, string, number][] = [
  [2, "5x", 5],
  [-3, "x/2", 1 / 2],
  [5, "3x", 3],
  [-4, "2x", 2],
  [3, "x/3", 1 / 3],
  [-2, "4x", 4],
  [7, "x/2", 1 / 2],
  [-5, "3x", 3],
  [6, "2x", 2],
  [-6, "x/4", 1 / 4],
  [4, "5x", 5],
  [-7, "x/3", 1 / 3],
  [9, "3x", 3],
  [-8, "x/2", 1 / 2],
  [8, "2x", 2],
];

const tangentInverse = rotate(
  (i) => {
    const s = at(shifts, i + 5);
    const [A, C, D] = s;
    return q(
      `Let f(x) = ${shifted("tan", s)}. Use the standard one-to-one branch of tangent for the expression in parentheses. Find the inverse function and the key features of its graph. ${PI_NOTE}`,
      [
        ["Lower horizontal asymptote y of the inverse (multiple of π)", (C - 6) / 12],
        ["Upper horizontal asymptote y of the inverse (multiple of π)", (C + 6) / 12],
        [`Output of the inverse at x = ${num(D)} (multiple of π)`, C / 12],
        [`Output of the inverse at x = ${num(D + A)} (multiple of π)`, (C + 3) / 12],
        inverseRule("tan", s),
      ],
      "Find the two vertical asymptotes of the branch of f. The inverse exchanges the coordinates of each point and each asymptote.",
    );
  },
  (i) => {
    const s = at(shifts, i);
    const [A, C, D] = s;
    const [low, high] = [D - Math.abs(A), D + Math.abs(A)].map(num);
    return q(
      `Let f(x) = ${shifted("tan", s)}. Use the standard one-to-one branch of tangent for the expression in parentheses. Its ends are not in the domain. Find the restricted domain of f. Then find the inverse function and its domain. ${PI_NOTE}`,
      [
        ["Restricted domain of f: left end (multiple of π)", (C - 6) / 12],
        ["Restricted domain of f: right end (multiple of π)", (C + 6) / 12],
        choice(
          "Domain of the inverse",
          "All real numbers",
          `${low} ≤ x ≤ ${high}`,
          `${low} < x < ${high}`,
          `All real numbers except ${num(D)}`,
        ),
        inverseRule("tan", s),
      ],
      "Write the interval of the standard branch for the expression in parentheses. Solve it for x. The domain of the inverse is the range of the branch.",
    );
  },
  (i) => {
    const [[inside, out], turns] = at(tangentRepeats(), i);
    return branchPoint("tan", inside + 12 * turns, inside, out, [-0.5, 0.5]);
  },
  (i) => {
    const [A, inner, k] = at(stretches, i);
    const size = Math.abs(A);
    const x = A < 0 ? "−x" : "x";
    const [outer, wrong] =
      k > 1 ? [`(1/${k}) `, `${k} `] : [`${Math.round(1 / k)} `, `(1/${Math.round(1 / k)}) `];
    return q(
      `Let f(x) = ${num(A)} tan(${inner}). Use the standard one-to-one branch of tangent for the expression in parentheses. Find the restricted domain of f and the inverse function. ${PI_NOTE}`,
      [
        ["Restricted domain of f: left end (multiple of π)", -0.5 / k],
        ["Restricted domain of f: right end (multiple of π)", 0.5 / k],
        [`Output of the inverse at x = ${num(A)} (multiple of π)`, 0.25 / k],
        choice(
          "Rule of the inverse function",
          `y = ${outer}arctan(${x}/${size})`,
          `y = ${wrong}arctan(${x}/${size})`,
          `y = ${outer}arctan(${size === 1 ? "" : size}${x === "x" ? "x" : "(−x)"})`,
          `y = ${size === 1 ? "" : `(1/${size}) `}arctan(${x}/${k > 1 ? k : `(1/${Math.round(1 / k)})`})`,
        ),
      ],
      "The expression in parentheses must be between −π/2 and π/2. Solve this condition for x. For the rule, exchange x and y and undo each operation.",
    );
  },
);

// ---------- 970: identities ----------

const SQUARES: [number, number][] = [
  [5, 2],
  [3, 8],
  [7, 4],
  [2, 9],
  [6, -1],
  [-3, 4],
  [9, 5],
  [1, 6],
  [-2, 5],
  [8, 3],
  [4, -3],
  [10, 7],
  [-4, 1],
];
const MULTIPLES: [number, number][] = [
  [5, 2],
  [4, 1],
  [7, 3],
  [6, 5],
  [8, 3],
  [3, 1],
  [9, 4],
  [5, 3],
  [7, 2],
  [6, 1],
  [9, 2],
];
const givenPairs = mixed(circlePoints, 13);
const RESTRICTIONS = [
  "cos θ ≠ 0",
  "sin θ ≠ 0",
  "Both sin θ ≠ 0 and cos θ ≠ 0",
  "There is no restriction",
];
const FUNCTIONS = ["sin²x", "cos²x", "tan²x", "cot²x", "sec²x", "csc²x"];
const EXACT = ["(√6 + √2)/4", "(√6 − √2)/4", "(√2 − √6)/4", "−(√6 + √2)/4"];
const exactAngles = mixed(pairs([75, 15, 105, 165, 195, 255, 285, 345], WAVES), 3);
const exactValue = (f: Wave, degrees: number) => {
  const v = Math[f]((degrees * Math.PI) / 180);
  const [r6, r2] = [Math.sqrt(6), Math.sqrt(2)];
  return EXACT[[r6 + r2, r6 - r2, r2 - r6, -r6 - r2].findIndex((x) => Math.abs(x / 4 - v) < 1e-9)];
};

const pointsForDouble = mixed(circlePoints, 11);

/** Only the sum, difference and double-angle identities. */
const identities = rotate(
  (i) => {
    const [m, n] = at(MULTIPLES, i);
    const plus = i % 4 < 2;
    const isSin = i % 2 === 0;
    const [first, second] = isSin
      ? [`${wave("sin", m)} ${wave("cos", n)}`, `${wave("cos", m)} ${wave("sin", n)}`]
      : [`${wave("cos", m)} ${wave("cos", n)}`, `${wave("sin", m)} ${wave("sin", n)}`];
    const sign = plus === isSin ? "+" : "−";
    const [degrees, f] = at(exactAngles, i);
    return q(
      `Part 1: Write ${first} ${sign} ${second} as one function of kx, with k > 0. Part 2: Use a sum or difference identity to find the exact value of ${f} ${degrees}°.`,
      [
        [
          "Part 1: the function",
          isSin ? "sin(kx)" : "cos(kx)",
          ["sin(kx)", "cos(kx)", "−sin(kx)", "−cos(kx)"],
        ],
        ["Part 1: k", plus ? m + n : m - n],
        [`Part 2: ${f} ${degrees}°`, exactValue(f, degrees), EXACT],
      ],
      "In part 1, compare the products with the sum and difference identities. In part 2, write the angle as a sum or difference of special angles.",
    );
  },
  (i) => {
    const p = at(givenPairs, i);
    const s = at(circlePoints, 5 * i + 6);
    const plus = i % 2 === 0;
    const o = plus ? 1 : -1;
    const h = p.h * s.h;
    const sumText = plus ? "a + b" : "a − b";
    return q(
      `For angle a, sin a = ${ratio(p.y, p.h)} and cos a = ${ratio(p.x, p.h)}. For angle b, sin b = ${ratio(s.y, s.h)} and cos b = ${ratio(s.x, s.h)}. Find each exact value as a fraction, such as −3/4.`,
      [
        [`sin(${sumText})`, (p.y * s.x + o * p.x * s.y) / h],
        [`cos(${sumText})`, (p.x * s.x - o * p.y * s.y) / h],
      ],
      `Write the ${plus ? "sum" : "difference"} identity for sine and for cosine. Then put the four given values into each identity.`,
    );
  },
  (i) => {
    const a = 2 + ((i * 5) % 8);
    const d = [3, -1, 0, 5, -4, 2, -2][i % 7];
    const inSin = i % 2 === 0;
    const c = 1 + ((i * 2) % 5);
    const n = [14, 9, 10, 24, 18, 5, 16, 7, 22, 15, 11][i % 11];
    const isSin = i % 4 < 2;
    const text = isSin
      ? `${2 * c} sin(π/${n}) cos(π/${n})`
      : sum([c, `cos²(π/${n})`], [-c, `sin²(π/${n})`]);
    return q(
      `Part 1: Write ${sum([a, "cos(2x)"], [d, ""])} as A + B ${inSin ? "sin²x" : "cos²x"}. Part 2: Use a double-angle identity to write ${text} as N times one function of one angle.`,
      [
        ["Part 1: A", inSin ? a + d : d - a],
        ["Part 1: B", inSin ? -2 * a : 2 * a],
        ["Part 2: N", c],
        ["Part 2: the function", isSin ? "sin" : "cos", ["sin", "cos", "tan"]],
        ["Part 2: the angle (multiple of π, such as 3/8)", 2 / n],
      ],
      "In part 1, use the form of cos(2x) that contains only the square in the answer. In part 2, look for the double-angle pattern.",
    );
  },
  (i) => {
    const p = at(pointsForDouble, i);
    return q(
      `For angle a, sin a = ${ratio(p.y, p.h)} and cos a = ${ratio(p.x, p.h)}. Use the double-angle identities. Find each exact value as a fraction, such as −3/4.`,
      [
        ["sin(2a)", (2 * p.x * p.y) / p.h ** 2],
        ["cos(2a)", (p.x ** 2 - p.y ** 2) / p.h ** 2],
      ],
      "The identities are the sum identities with the same angle two times. Put the two given values into each identity. Keep the signs.",
    );
  },
);

/** Only the Pythagorean identity and its forms with tangent, cotangent, secant and cosecant. */
const pythagoreanRewrites = rotate(
  (i) => {
    const [a, b] = at(SQUARES, i);
    const toCos = i % 2 === 0;
    return q(
      `Write ${sum([a, "sin²θ"], [b, "cos²θ"])} as A + B ${toCos ? "cos²θ" : "sin²θ"}.`,
      [
        ["A", toCos ? a : b],
        ["B", toCos ? b - a : a - b],
      ],
      `Use the Pythagorean identity to replace ${toCos ? "sin²θ" : "cos²θ"}. Then multiply and combine the equal terms.`,
    );
  },
  (i) => {
    const k = 2 + ((i * 3) % 7);
    const m = 2 + (i % 3);
    const c = k * m;
    const [text, f] = [
      [`(${c} − ${c} cos²x)/(${m} cos²x)`, "tan²x"],
      [`(${c} csc²x − ${c})/(${m} cos²x)`, "csc²x"],
      [`${c} tan²x/(${m} + ${m} tan²x)`, "sin²x"],
      [`(${c} − ${c} sin²x)/(${m} sin²x)`, "cot²x"],
      [`(${c} sec²x − ${c})/(${m} sin²x)`, "sec²x"],
      [`sin²x (${c} csc²x − ${c})/${m}`, "cos²x"],
    ][i % 6];
    return q(
      `Write ${text} as N times the square of one function. Keep the original domain when you simplify.`,
      [
        ["N", k],
        ["The square", f, FUNCTIONS],
      ],
      "Take out the common factor. Use a Pythagorean identity to get one term. Then write it with sine and cosine.",
    );
  },
  (i) => {
    const k = 2 + ((i * 4) % 9);
    const m = [1, -3, 4, 2, -1, 5, -2][i % 7];
    const [terms, value, limit] = [
      [sum([k, "sec²θ"], [-k, "tan²θ"], [m, ""]), k + m, 0],
      [`${k}(sin θ − cos θ)² + ${k}(sin θ + cos θ)²`, 2 * k, 3],
      [sum([k, "cot²θ"], [-k, "csc²θ"], [m, ""]), m - k, 1],
      [`${k} tan²θ csc²θ − ${k} tan²θ`, k, 2],
    ][i % 4] as [string, number, number];
    return q(
      `The expression ${terms} is equal to one number on its domain. Find the number and the restriction on θ.`,
      [
        ["The number", value],
        ["The restriction", RESTRICTIONS[limit], RESTRICTIONS],
      ],
      "Use a Pythagorean identity. Then check each function of the original expression for a zero denominator.",
    );
  },
  (i) => {
    const k = 2 + ((i * 3) % 8);
    const m = 1 + (i % 4);
    const pair = (one: string, two: string, sign: string) =>
      `${k}/(${one} − ${two}) ${sign} ${k}/(${one} + ${two})`;
    const [text, n, f] = [
      [pair("1", "sin x", "+"), 2 * k, "sec²x"],
      [`(${k} − ${k} sin x)(${m} + ${m === 1 ? "" : `${m} `}sin x)`, k * m, "cos²x"],
      [pair("sec x", "1", "−"), 2 * k, "cot²x"],
      [pair("1", "cos x", "+"), 2 * k, "csc²x"],
      [`(${k} + ${k} cos x)(${m} − ${m === 1 ? "" : `${m} `}cos x)`, k * m, "sin²x"],
      [pair("csc x", "1", "−"), 2 * k, "tan²x"],
    ][i % 6] as [string, number, string];
    return q(
      `Write ${text} as N times the square of one function. Keep the original domain when you simplify.`,
      [
        ["N", n],
        ["The square", f, FUNCTIONS],
      ],
      "Two factors such as 1 − u and 1 + u give the product 1 − u². Use this product as the common denominator, or multiply the factors. Then use a Pythagorean identity.",
    );
  },
);

// ---------- 971: equations with identities ----------

/** All x in [0, 2π) with sin x or cos x equal to the value, in twelfths of π. */
const solutions = (f: Wave, value: number) =>
  Array.from({ length: 24 }, (_, t) => t).filter(
    (t) => Math.abs(Math[f]((t * Math.PI) / 12) - value) < 1e-9,
  );
const ORDERED = "Enter all the solutions in this interval from the least to the greatest.";
const solutionFields = (xs: number[]) =>
  xs.map((t, i): Field => [
    `Solution ${i + 1}${i === 0 ? ", the least one" : i === xs.length - 1 ? ", the greatest one" : ""} (multiple of π)`,
    t / 12,
  ]);
const rootPairs: [number, number][] = [
  [-1, 0.5],
  [0, 0.5],
  [-0.5, 2],
  [-0.5, 1],
  [-1, -0.5],
  [0.5, 2],
  [0, 1],
  [-2, 0.5],
  [0.5, 1],
  [-0.5, 0],
  [-2, -0.5],
  [-1, 0],
  [0, 2],
  [-2, 1],
];
const quadraticEquation = (f: Wave, i: number, text: (p: number, r: number) => string) => {
  const [r1, r2] = at(rootPairs, i);
  const xs = [...solutions(f, r1), ...solutions(f, r2)].sort((a, b) => a - b);
  return q(
    `Solve ${text(r1 + r2, r1 * r2)} for 0 ≤ x < 2π. First use an identity to write a quadratic equation in u = ${f} x. Find the roots u. If ${f} x cannot be equal to a root, reject that root. ${ORDERED} ${PI_NOTE}`,
    [
      ["Smaller root u of the quadratic", r1],
      ["Larger root u of the quadratic", r2],
      ...solutionFields(xs),
    ],
    `Replace the part that does not contain ${f} x. Move all terms to one side and factor. Then find every angle for each possible value of ${f} x.`,
  );
};
const productRoots: [string, number][] = [
  ["√2", Math.SQRT1_2],
  ["−", -0.5],
  ["", 0.5],
  ["−√3", -Math.sqrt(3) / 2],
  ["√3", Math.sqrt(3) / 2],
  ["−√2", -Math.SQRT1_2],
  ["2", 1],
  ["−2", -1],
];
const products = mixed(pairs(productRoots, WAVES), 7);
/** [equation, restriction, function of the simplified equation, its values] */
const S = "sin x ≠ 0";
const C = "cos x ≠ 0";
const SC = "Both sin x ≠ 0 and cos x ≠ 0";
const quotients: [string, string, Wave, number[]][] = [
  ["(cos(2x) − cos x)/sin x = 0", S, "cos", [-0.5, 1]],
  ["tan x csc x = 2", SC, "cos", [0.5]],
  ["(cos(2x) − sin x)/cos x = 0", C, "sin", [0.5, -1]],
  ["sin(2x)/sin x = −√3", S, "cos", [-Math.sqrt(3) / 2]],
  ["tan x csc x = 1", SC, "cos", [1]],
  ["sin(2x)/cos x = √2", C, "sin", [Math.SQRT1_2]],
  ["(1 − cos²x)/sin x = 1/2", S, "sin", [0.5]],
  ["cot x sec x = −2", SC, "sin", [-0.5]],
  ["(cos(2x) + sin x)/cos x = 0", C, "sin", [-0.5, 1]],
  ["(cos(2x) + cos x)/sin x = 0", S, "cos", [0.5, -1]],
  ["cot x sec x = −1", SC, "sin", [-1]],
  ["(1 − sin²x)/cos x = −1/2", C, "cos", [-0.5]],
  ["sin(2x)/sin x = 1", S, "cos", [0.5]],
  ["tan x csc x = −√2", SC, "cos", [-Math.SQRT1_2]],
  ["sin(2x)/cos x = −1", C, "sin", [-0.5]],
];

const identityEquations = rotate(
  (i) =>
    quadraticEquation(
      "sin",
      i,
      (s, p) =>
        // cos(2x) = 1 − 2u²
        `${sum([1, "cos(2x)"], [2 * s, "sin x"], [-1 - 2 * p, ""])} = 0`,
    ),
  (i) => {
    const [[factor, value], g] = at(products, i);
    const other = g === "sin" ? "cos" : "sin";
    const kept = solutions(other, value);
    const zeros = solutions(g, 0);
    const xs = [...new Set([...kept, ...zeros])].sort((a, b) => a - b);
    const right = `${factor}${factor && factor !== "−" ? " " : ""}${g} x`;
    return q(
      `Solve sin(2x) = ${right} for 0 ≤ x < 2π. ${ORDERED} A student divides both sides by ${g} x and solves the new equation. Find how many solutions the student loses. ${PI_NOTE}`,
      [
        ...solutionFields(xs),
        ["Number of solutions that the student loses", xs.length - kept.length],
      ],
      "Use the double-angle identity for sine. Move all terms to one side and take out the common factor. Set each factor equal to 0.",
    );
  },
  (i) =>
    quadraticEquation(
      "cos",
      i + 4,
      (s, p) =>
        // cos(2x) = 2u² − 1
        `cos(2x) = ${sum([2 * s, "cos x"], [-1 - 2 * p, ""]) || "0"}`,
    ),
  (i) => {
    const [equation, limit, f, values] = at(quotients, i);
    const blocked = (t: number) => (limit !== C && t % 12 === 0) || (limit !== S && t % 12 === 6);
    const found = values.flatMap((v) => solutions(f, v));
    const xs = found.filter((t) => !blocked(t)).sort((a, b) => a - b);
    const restriction: Field = [
      "Restriction from the original equation",
      limit,
      [S, C, SC, "There is no restriction"],
    ];
    return q(
      `Solve ${equation} for 0 ≤ x < 2π. First state the restriction from the original equation. Then rewrite the equation with an identity. Check each angle in the original equation. ${xs.length ? `${ORDERED} ` : ""}${PI_NOTE}`,
      xs.length
        ? [restriction, ...solutionFields(xs)]
        : [
            restriction,
            ["Angle that the simplified equation gives (multiple of π)", found[0] / 12],
            [
              "Solutions of the original equation",
              "There is no solution",
              ["Only this angle", "There is no solution", "This angle and one more angle"],
            ],
          ],
      "Write each function with sine and cosine. Each original denominator must not be 0. Keep this restriction after you simplify.",
    );
  },
  (i) => {
    const f = at(WAVES, i);
    // 2(1 − u²) + 2su + c = 0 has the roots u.
    return quadraticEquation(f, i + 9, (s, p) => {
      const other = f === "sin" ? "cos²x" : "sin²x";
      return `${sum([2, other], [2 * s, `${f} x`])} = ${num(2 + 2 * p)}`;
    });
  },
);

// ---------- 972: polar graphs ----------

const OPPOSITE = (t: number) => (((t + 1) % 2) + 2) % 2;
const polar = (a: number, f: Wave, n: number) =>
  `r = ${sum([a, `${f}${n === 1 ? " θ" : `(${n}θ)`}`])}`;
const roses: [number, Wave, number][] = [
  [4, "cos", 3],
  [6, "sin", 2],
  [-5, "cos", 5],
  [3, "cos", 4],
  [7, "sin", 3],
  [2, "cos", 2],
  [-3, "sin", 5],
  [-8, "cos", 3],
  [5, "sin", 4],
  [9, "cos", 5],
  [-4, "cos", 7],
  [6, "sin", 6],
  [-2, "cos", 6],
  [3, "sin", 7],
];
const AXIS_TIPS = [
  "Only on the positive x-axis",
  "Only on the negative x-axis",
  "On both parts of the x-axis",
  "On neither part of the x-axis",
];
const LIMACONS = [
  "Limaçon with an inner loop",
  "Cardioid",
  "Limaçon with a dimple",
  "Convex limaçon",
];
const limaconKind = (a: number, b: number) =>
  LIMACONS[Math.abs(b) > a ? 0 : Math.abs(b) === a ? 1 : a < 2 * Math.abs(b) ? 2 : 3];
const limacons: [number, number, Wave][] = [
  [2, 5, "sin"],
  [4, -4, "cos"],
  [5, 3, "sin"],
  [6, 2, "cos"],
  [1, -3, "sin"],
  [3, 3, "sin"],
  [4, -3, "cos"],
  [8, -3, "sin"],
  [3, 4, "cos"],
  [5, -5, "sin"],
  [7, 4, "cos"],
  [4, 2, "sin"],
  [2, -6, "cos"],
  [6, 6, "cos"],
];
const AXES = ["Positive x-axis", "Positive y-axis", "Negative x-axis", "Negative y-axis"];
const PARTS = [
  "One half of one petal",
  "One complete petal",
  "One half of each of two petals",
  "Two complete petals",
];
/** All parts of a rose whose ends are poles or tips and that have one tip with a negative radius. */
const traces = pairs(
  [
    [6, "cos", 2],
    [5, "sin", 2],
    [4, "cos", 3],
    [3, "sin", 3],
    [7, "sin", 4],
    [2, "cos", 4],
  ] as [number, Wave, number][],
  [1, 2, 3, 4, 5],
).flatMap(([[a, f, n], start]) =>
  [1, 2, 4].flatMap((length) => {
    const steps = Array.from({ length: length + 1 }, (_, k) => start + k);
    const negative = steps.filter((h) => quarter(f, h) < 0);
    const atPole = quarter(f, start) === 0;
    if (negative.length !== 1 || (length === 4 && !atPole) || start + length > 4 * n) return [];
    const part = length === 1 ? 0 : length === 4 ? 3 : atPole ? 1 : 2;
    return [{ a, f, n, start, length, tip: negative[0], part }];
  }),
);
const tracesByPart = [2, 1, 0, 3].map((part) => traces.filter((t) => t.part === part));
const CURVES = [
  "Circle with its center at the pole",
  "Circle that passes through the pole",
  "Spiral",
  "Rose curve",
  "Limaçon with an inner loop",
  "Limaçon without an inner loop",
];

const polarGraphs = rotate(
  (i) => {
    const [a, f, n] = at(roses, i);
    const tips = f === "sin" ? 3 : n % 2 === 0 ? 2 : a > 0 ? 0 : 1;
    return q(
      `Draw the polar graph of ${polar(a, f, n)} for 0 ≤ θ ≤ 2π. Use a table of θ and r to find the features. ${PI_NOTE}`,
      [
        ["Number of petals", n % 2 ? n : 2 * n],
        ["Length of each petal", Math.abs(a)],
        [
          "Smallest θ > 0 where the graph is at the pole (multiple of π)",
          f === "sin" ? 1 / n : 1 / (2 * n),
        ],
        ["Where on the x-axis does the graph have petal tips?", AXIS_TIPS[tips], AXIS_TIPS],
      ],
      "Check if the number that multiplies θ is odd or even. Then find r at θ = 0 and at θ = π. Remember the direction of a negative radius.",
    );
  },
  (i) => {
    const [a, b, f] = at(limacons, i);
    // The angle where the second term is most negative.
    const h = (f === "cos" ? 2 : 3) - (b < 0 ? 2 : 0);
    const r = a - Math.abs(b);
    const [axis, value] = f === "cos" ? ["x", r * quarter("cos", h)] : ["y", r * quarter("sin", h)];
    return q(
      `Draw the polar graph of r = ${sum([a, ""], [b, `${f} θ`])} for 0 ≤ θ ≤ 2π. Find r at each quarter turn. Then find the features of the graph.`,
      [
        ["Type of curve", limaconKind(a, b), LIMACONS],
        ["Greatest distance from the pole", a + Math.abs(b)],
        ["Location of the point with the greatest distance", AXES[(h + 2) % 4], AXES],
        [
          `Rectangular ${axis}-coordinate of the point at θ = ${angle(h, 2)}`,
          value === 0 ? 0 : value,
        ],
      ],
      "Compare the constant with the size of the coefficient. If r is negative, plot the point in the opposite direction.",
    );
  },
  (i) => {
    const { a, f, n, start, length, tip, part } = at(at(tracesByPart, i), i);
    return q(
      `The full graph of ${polar(a, f, n)} is a rose. Draw only the part for ${angle(start, 2 * n)} ≤ θ ≤ ${angle(start + length, 2 * n)}. One petal tip in this part has a negative radius. Find where you plot this tip. ${PI_NOTE}`,
      [
        [`r at θ = ${angle(start, 2 * n)}`, a * quarter(f, start)],
        [`r at θ = ${angle(start + length, 2 * n)}`, a * quarter(f, start + length)],
        ["Angle θ in this part where r is most negative (multiple of π)", tip / (2 * n)],
        [
          "Direction φ from the pole to the plotted tip, 0 ≤ φ < 2π (multiple of π)",
          OPPOSITE(tip / (2 * n)),
        ],
        ["Part of the rose that you draw", PARTS[part], PARTS],
      ],
      "Find the angles in this part where r is 0 and where the size of r is greatest. A negative radius points opposite to the angle θ.",
    );
  },
  (i) => {
    const kind = i % 6;
    const turn = Math.floor(i / 6);
    const k = 3 + ((i * 2) % 5);
    const f = at(WAVES, i + turn);
    // The circle and the rose get an angle where the point is not at the pole.
    const h =
      kind === 2
        ? 1 + ((turn * 2 + i) % 4)
        : kind === 1 || kind === 3
          ? 2 * ((turn + (kind === 3 ? 1 : 0)) % 2) + (f === "sin" ? 1 : 0)
          : ((i * 3 + turn) % 4) + (kind === 0 ? 1 : 0);
    const v = quarter(f, h);
    const [rule, r] = (
      [
        [`r = ${turn % 2 ? num(-k) : k}`, turn % 2 ? -k : k],
        [polar(k, f, 1), k * v],
        [`r = ${times(1 + (k % 3) + turn, "θ")}, θ ≥ 0`, ((1 + (k % 3) + turn) * h) / 2],
        [polar(k, f, 3), k * quarter(f, 3 * h)],
        [`r = ${sum([k, ""], [k + 2, `${f} θ`])}`, k + (k + 2) * v],
        [`r = ${sum([k + 4, ""], [-k, `${f} θ`])}`, k + 4 - k * v],
      ] as [string, number][]
    )[kind];
    const unit = kind === 2 ? " (multiple of π)" : "";
    const clean = (x: number) => (x === 0 ? 0 : x);
    return q(
      `A polar graph has the equation ${rule}. Name the type of curve. Then find the rectangular coordinates of its point at θ = ${angle(h, 2)}.${kind === 2 ? " Give each coordinate as a multiple of π. For example, enter 3/2 for 3π/2." : ""}`,
      [
        ["Type of curve", CURVES[kind], CURVES],
        [`x-coordinate at θ = ${angle(h, 2)}${unit}`, clean(r * quarter("cos", h))],
        [`y-coordinate at θ = ${angle(h, 2)}${unit}`, clean(r * quarter("sin", h))],
      ],
      "Find how r changes when θ increases. For the point, find r first. Then go in the direction of θ, or in the opposite direction if r is negative.",
    );
  },
  (i) => {
    const j = Math.floor(i / 2);
    if (i % 2 === 0) {
      const [a, f, n] = at(
        [
          [5, "cos", 4],
          [4, "sin", 3],
          [7, "cos", 5],
          [3, "sin", 2],
          [6, "cos", 3],
          [8, "sin", 6],
          [2, "sin", 5],
          [9, "cos", 2],
        ] as [number, Wave, number][],
        j,
      );
      return q(
        `A rose has ${n % 2 ? n : 2 * n} petals. Each petal has length ${a}. ${f === "cos" ? `One petal tip is at the rectangular point (${a}, 0).` : "The graph has no petal tip on the x-axis."} Write the equation as r = a sin(nθ) or r = a cos(nθ). Use a > 0 and a positive integer n.`,
        [
          ["a", a],
          ["n", n],
          ["Function in the equation", f, ["sin", "cos", "tan"]],
        ],
        "Use the number of petals to find n. Check if this number is odd or even. Then test θ = 0 in each equation.",
      );
    }
    const [a, b, f] = at(
      [
        [4, 3, "cos"],
        [2, -5, "sin"],
        [6, 6, "sin"],
        [7, -3, "cos"],
        [3, -4, "cos"],
        [5, 4, "sin"],
        [8, -8, "cos"],
        [9, 2, "sin"],
      ] as [number, number, Wave][],
      j,
    );
    const [point, first] =
      f === "cos"
        ? [`(${num(a + b)}, 0)`, `At θ = π/2, its point is (0, ${a}).`]
        : [`(0, ${num(a + b)})`, `At θ = 0, its point is (${a}, 0).`];
    return q(
      `The graph of r = a + b ${f} θ has a > 0. ${first} At θ = ${f === "cos" ? "0" : "π/2"}, its point is ${point}. These points are in rectangular coordinates. Find the equation and the type of curve.`,
      [
        ["a", a],
        ["b", b],
        ["Type of curve", limaconKind(a, b), LIMACONS],
      ],
      `Find the angle where ${f} θ is 0. There, r is equal to a. Use the second point to find b.`,
    );
  },
);

// ---------- 973: polar rates ----------

/** [first θ, turning θ, last θ, radii at these angles, θ of the estimate] */
const turns: [number, number, number, number, number, number, number][] = [
  [1, 4, 5, -8, -2, -5, 2],
  [0, 2, 6, 9, 3, 12, 1.5],
  [1, 3, 7, 2, 8, 5, 2.5],
  [0, 4, 5, -3, -11, -8, 3],
  [2, 4, 7, -9, -1, -4, 2.5],
  [1, 5, 6, 10, 2, 7, 4],
  [0, 5, 8, 1, 11, 5, 2],
  [2, 6, 7, -4, -10, -6, 5],
  [0, 3, 4, -12, -3, -10, 2],
  [1, 3, 6, 7, 1, 11, 1.5],
  [2, 5, 10, 3, 9, 7, 4],
  [1, 6, 9, -2, -12, -10, 3],
  [0, 4, 10, -7, -1, -12, 1],
  [2, 6, 7, 12, 4, 9, 3],
  [3, 5, 7, 4, 10, 1, 3.5],
];
const EXTREMES = [
  "Relative maximum of r and relative minimum of the distance",
  "Relative maximum of r and relative maximum of the distance",
  "Relative minimum of r and relative minimum of the distance",
  "Relative minimum of r and relative maximum of the distance",
];
/** [first top, second top, bottom, first r, second r]. The angles are top·π/bottom. */
const piRates: [number, number, number, number, number][] = [
  [1, 3, 4, -3, 5],
  [1, 2, 6, 2, 7],
  [0, 1, 2, 4, -6],
  [1, 2, 8, -4, -9],
  [2, 3, 6, -8, -2],
  [1, 5, 8, 5, -5],
  [0, 1, 4, 9, 2],
  [2, 5, 6, -7, 3],
  [3, 4, 4, 1, -6],
  [1, 4, 6, -5, 4],
  [3, 5, 8, -1, -7],
  [0, 1, 3, 6, -2],
  [1, 2, 4, 8, 3],
  [1, 4, 3, -4, 4],
  [5, 6, 6, -10, 1],
  [0, 3, 4, 7, -8],
];
const tables: [number[], number[], "greatest" | "least"][] = [
  [[0, 1, 3, 4], [6, 3, -1, -5], "least"],
  [[0, 2, 3, 5], [-8, -2, 3, 5], "greatest"],
  [[1, 2, 4, 6], [4, 9, 1, -3], "least"],
  [[0, 2, 4, 5], [-6, 4, 1, 3], "greatest"],
  [[1, 3, 4, 6], [7, -3, -6, 2], "least"],
  [[0, 1, 2, 4], [5, 2, 8, 12], "greatest"],
  [[2, 3, 5, 7], [-1, 3, 5, -8], "least"],
  [[0, 2, 5, 6], [3, -5, -2, 4], "greatest"],
  [[1, 4, 5, 7], [2, -4, -9, -11], "least"],
  [[0, 1, 4, 6], [-9, -2, 4, 6], "greatest"],
  [[1, 2, 3, 5], [8, 2, 5, 1], "least"],
  [[0, 3, 5, 6], [-7, 2, 10, 5], "greatest"],
  [[2, 4, 6, 7], [10, 6, -2, -5], "least"],
  [[0, 4, 5, 7], [-3, 5, 6, 12], "greatest"],
  [[0, 1, 3, 5], [2, 4, -3, -12], "least"],
];
/** [first θ, last θ, first r, last r]. The radius changes in one direction only. */
const oneWay: [number, number, number, number][] = [
  [1, 5, -9, -3],
  [0, 3, 2, 11],
  [2, 6, -4, 7],
  [0, 4, 12, 5],
  [1, 4, -1, -10],
  [1, 7, 6, -9],
  [0, 5, -13, -2],
  [2, 5, 1, 8],
  [0, 6, -8, 3],
  [1, 3, 10, 3],
  [2, 8, -5, -14],
  [3, 7, 4, -4],
  [0, 2, -7, -4],
  [1, 6, 3, 15],
  [0, 8, 5, -11],
  [2, 9, 14, 7],
];
const TRENDS = [
  "It increases",
  "It decreases",
  "It decreases, then increases",
  "It increases, then decreases",
];
const DISTANCE = "Average rate of change of the distance from the pole";

const polarRates = rotate(
  (i) => {
    const [a, b, c, r1, r2, r3, e] = at(turns, i);
    const up = r2 > r1;
    return q(
      `For a polar function, r ${up ? "increases" : "decreases"} from ${num(r1)} at θ = ${a} to ${num(r2)} at θ = ${b}. Then r ${up ? "decreases" : "increases"} to ${num(r3)} at θ = ${c}. The angles are in radians. ${FRACTION_NOTE}`,
      [
        [`Average rate of change of r from θ = ${a} to θ = ${c}`, (r3 - r1) / (c - a)],
        [`${DISTANCE}, θ = ${a} to θ = ${c}`, (Math.abs(r3) - Math.abs(r1)) / (c - a)],
        [
          `Estimate of r at θ = ${e}. Use the average rate from θ = ${a} to θ = ${b}`,
          r1 + ((r2 - r1) * (e - a)) / (b - a),
        ],
        ["Greatest distance from the pole", Math.max(...[r1, r2, r3].map(Math.abs))],
        [`What occurs at θ = ${b}?`, EXTREMES[(up ? 0 : 2) + (up === r2 > 0 ? 1 : 0)], EXTREMES],
      ],
      "The distance from the pole is |r|. Find the distance at each angle first. Then divide each change by the change in the angle.",
    );
  },
  (i) => {
    const [s, t, d, r1, r2] = at(piRates, i);
    const [a, b] = [angle(s, d), angle(t, d)];
    return q(
      `A polar function has f(${a}) = ${num(r1)} and f(${b}) = ${num(r2)}. Find two average rates of change from θ = ${a} to θ = ${b}. Write each rate as k/π per radian. Then use the rate of r to estimate the radius halfway between the two angles. ${FRACTION_NOTE}`,
      [
        ["Average rate of change of r is k/π. Enter k", ((r2 - r1) * d) / (t - s)],
        [`${DISTANCE} is k/π. Enter k`, ((Math.abs(r2) - Math.abs(r1)) * d) / (t - s)],
        [`Estimate of r at θ = ${angle(s + t, 2 * d)}`, (r1 + r2) / 2],
      ],
      "Subtract the angles first. For the distance, take the absolute value of each radius before you subtract.",
    );
  },
  (i) => {
    const [ts, rs, goal] = at(tables, i);
    const rates = [0, 1, 2].map((k) => (rs[k + 1] - rs[k]) / (ts[k + 1] - ts[k]));
    const best = rates.indexOf(goal === "least" ? Math.min(...rates) : Math.max(...rates));
    const names = [0, 1, 2].map((k) => `θ = ${ts[k]} to θ = ${ts[k + 1]}`);
    const other = (best + 1 + (i % 2)) % 3;
    return q(
      `A polar function r = f(θ) has these values, with θ in radians: ${ts.map((t, k) => `f(${t}) = ${num(rs[k])}`).join(", ")}. Find the average rate of change of r on each of the three intervals. ${FRACTION_NOTE}`,
      [
        [`Interval with the ${goal} average rate of change of r`, names[best], names],
        [`The ${goal} average rate of change of r`, rates[best]],
        [
          `${DISTANCE}, ${names[other]}`,
          (Math.abs(rs[other + 1]) - Math.abs(rs[other])) / (ts[other + 1] - ts[other]),
        ],
      ],
      "Divide the change in r by the change in θ for each interval. Remember the signs. The distance from the pole is |r|.",
    );
  },
  (i) => {
    const [a, b, r1, r2] = at(oneWay, i);
    const crosses = r1 * r2 < 0;
    const [d1, d2] = [Math.abs(r1), Math.abs(r2)];
    return q(
      `The radius r of a polar function is continuous. From θ = ${a} to θ = ${b}, r only ${r2 > r1 ? "increases" : "decreases"}. It goes from r = ${num(r1)} to r = ${num(r2)}. The angles are in radians. Describe the distance from the pole. ${FRACTION_NOTE}`,
      [
        ["Behavior of the distance from the pole", TRENDS[crosses ? 2 : d2 > d1 ? 0 : 1], TRENDS],
        ["Least distance from the pole", crosses ? 0 : Math.min(d1, d2)],
        ["Average rate of change of r", (r2 - r1) / (b - a)],
        [DISTANCE, (d2 - d1) / (b - a)],
      ],
      "The distance from the pole is |r|. Check if r is 0 at an angle between the two ends.",
    );
  },
);

export const b03: SkillQuestions[] = [
  { id: "math.us-hs.skill.graph-sine-and-cosine-parent-functions", make: sineCosineGraphs },
  { id: "math.us-hs.skill.construct-the-tangent-graph-from-the-unit-circle", make: tangentGraph },
  {
    id: "math.us-hs.skill.find-an-inverse-rule-on-a-restricted-trigonometric-domain",
    make: restrictedInverse,
  },
  {
    id: "math.us-hs.skill.find-an-inverse-rule-on-a-restricted-tangent-domain",
    make: tangentInverse,
  },
  {
    id: "math.us-hs.skill.apply-trigonometric-identities-and-equivalent-representations",
    make: identities,
  },
  {
    id: "math.us-hs.skill.rewrite-trigonometric-expressions-with-the-pythagorean-identity",
    make: pythagoreanRewrites,
  },
  {
    id: "math.us-hs.skill.solve-trigonometric-equations-by-rewriting-with-identities",
    make: identityEquations,
  },
  { id: "math.us-hs.skill.classify-and-graph-polar-functions", make: polarGraphs },
  { id: "math.us-hs.skill.analyze-rates-of-change-in-polar-functions", make: polarRates },
];
