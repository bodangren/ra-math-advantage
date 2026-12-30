import { choice, q, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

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
// ---------- 967: sine and cosine graphs ----------

const WAVES: Wave[] = ["sin", "cos"];
const cycleStarts = mixed(pairs([-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6], WAVES), 5);
const outsideAngles = mixed(
  pairs([-1, 1], SPECIAL).map(([turn, t]) => [t + 24 * turn, t]),
  7,
);
const quarterIntervals = mixed(pairs([-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7], WAVES), 7);
const windows = mixed(pairs([-7, -5, -3, -1, 1, 3, 5, 7, 9, 11, 13], WAVES), 5);
/** The exact height of y = sin θ or y = cos θ at a special angle t·π/12. */
const specialHeight = (f: Wave, t: number): Field => [
  `Exact height at θ = ${angle(t, 12)}`,
  root(Math[f]((t * Math.PI) / 12)),
  HEIGHTS,
];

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
      `Draw one cycle of y = ${f} θ from θ = ${angle(h, 2)} to θ = ${angle(h + 4, 2)}. Use the unit circle point at each quarter turn. Then find one more point between two of these angles. Give the height of the graph at each angle. Last, describe the start of the cycle.`,
      [
        ...[0, 1, 2, 3].map((k): Field => [`Height at θ = ${angle(h + k, 2)}`, quarter(f, h + k)]),
        specialHeight(f, 6 * (h + (i % 4)) + [2, 3, 4][i % 3]),
        ["Shape at the start of the cycle", shape, STARTS],
      ],
      "Find the unit circle point at each angle. One coordinate is the sine. The other coordinate is the cosine.",
    );
  },
  (i) => {
    const [t, base] = at(outsideAngles, i);
    const a = (base * Math.PI) / 12;
    const [h, g] = at(cycleStarts, i + 3);
    return q(
      `You mark the angle θ = ${angle(t, 12)} on the graphs of y = sin θ and y = cos θ. First find the angle from 0 to 2π that has the same unit circle point. Then give the exact height of each graph at θ = ${angle(t, 12)}. Last, mark the height of y = ${g} θ at θ = ${angle(h, 2)}. ${PI_NOTE}`,
      [
        ["Angle from 0 to 2π with the same circle point (multiple of π)", base / 12],
        ["Height of y = sin θ", root(Math.sin(a)), HEIGHTS],
        ["Height of y = cos θ", root(Math.cos(a)), HEIGHTS],
        [`Height of y = ${g} θ at θ = ${angle(h, 2)}`, quarter(g, h)],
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
      `Look at the part of y = ${f} θ between θ = ${angle(h, 2)} and θ = ${angle(h + 1, 2)}. Use the unit circle to find the height at each end and at one angle between the ends. Then describe the graph between the two ends.`,
      [
        [`Height at θ = ${angle(h, 2)}`, left],
        specialHeight(f, 6 * h + [3, 2, 4][i % 3]),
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
      `Draw y = ${f} θ from θ = ${angle(s, 4)} to θ = ${angle(s + 8, 4)}. Find the angles of the key points in this window. Then find one more height. ${PI_NOTE}`,
      [
        ["Smaller zero (multiple of π)", zeros[0] / 2],
        ["Larger zero (multiple of π)", zeros[1] / 2],
        ["Angle of the maximum (multiple of π)", top / 2],
        ["Angle of the minimum (multiple of π)", bottom / 2],
        specialHeight(f, 6 * inside[i % 4] + [4, 2, 3][i % 3]),
      ],
      "List the quarter-turn angles inside the window. Find the unit circle point at each one.",
    );
  },
);

// ---------- 968: tangent graph ----------

const SLOPES = ["Undefined", "−√3", "−1", "−√3/3", "0", "√3/3", "1", "√3"];
const COORDINATES = ["−1", ...HEIGHTS.slice(0, 3), "0", ...HEIGHTS.slice(3), "1"];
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
function unitCircleRay(t: number): Field[] {
  const radians = (t * Math.PI) / 12;
  const label = " at θ = " + angle(t, 12);
  return [
    ["x-coordinate" + label, root(Math.cos(radians)), COORDINATES],
    ["y-coordinate" + label, root(Math.sin(radians)), COORDINATES],
    ["Slope" + label, slope(t), SLOPES],
  ];
}
const slanted = mixed([-10, -9, -8, -4, -3, -2, 2, 3, 4, 8, 9, 10, 14, 15, 16, 20, 21, 22], 7);
const onAxis = mixed([-6, 0, 6, 12, 18, 24, -12], 3);
const UP = "It increases without bound";
const DOWN = "It decreases without bound";
const branchAngles = mixed(
  pairs([-3, -2, -1, 1, 2, 3, 4], [-4, -3, -2, 2, 3, 4]).map(([k, d]) => [k, 12 * k + d]),
  11,
);
const tangentGraph = rotate(
  (i) => {
    const angles = [at(slanted, i), at(onAxis, i), at(slanted, i + 7)];
    const order = [0, 1, 2].map((k) => angles[(k + i) % 3]);
    return q(
      `Make a table for the graph of y = tan θ at θ = ${angle(order[0], 12)}, ${angle(order[1], 12)} and ${angle(order[2], 12)}. Find the unit circle point at each angle. Then find the slope of the ray from the origin through that point.`,
      order.flatMap(unitCircleRay),
      "For a unit circle point (x, y), the slope is y/x. If x = 0, the ray is vertical and its slope is undefined.",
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
      `Find the unit circle point at θ = ${angle(t, 12)}. Use the slope of the ray from the origin to find the height of y = tan θ. Draw this branch. Find its zero and both vertical asymptotes. ${PI_NOTE}`,
      [
        ...unitCircleRay(t),
        ["Left asymptote θ (multiple of π)", k - 0.5],
        ["Zero θ (multiple of π)", k],
        ["Right asymptote θ (multiple of π)", k + 0.5],
        [place, behavior, [UP, DOWN, "It approaches one number"]],
      ],
      "At an asymptote, the circle point has horizontal coordinate 0. At a zero, it has vertical coordinate 0. Find the nearest of these angles on each side.",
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
  [-6, 3, 5],
  [8, -4, 2],
  [-7, 6, -2],
  [9, 12, 1],
  [6, -2, -5],
  [-8, 4, 3],
  [4, 2, -6],
  [-5, -3, 8],
  [3, -12, -7],
  [-9, -6, 6],
  [2, 6, 9],
  [-4, -4, -1],
  [10, 3, -8],
  [-6, -2, 7],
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
const bounded = (f: Wave, i: number) => {
  const s = at(shifts, i);
  const [A, C, D] = s;
  const start = f === "sin" ? C - 6 : C;
  // The standard inputs for the values 0, 1 and 1/2, in twelfths of π.
  const [input, output] = [
    [D + A, f === "sin" ? 6 : 0],
    [D + A / 2, f === "sin" ? 2 : 4],
    [D, f === "sin" ? 0 : 6],
  ][i % 3];
  return q(
    `Let f(x) = ${shifted(f, s)}. Use the standard one-to-one branch of ${f === "sin" ? "sine" : "cosine"} for the expression in parentheses. Find the restricted domain of f. Then find the inverse function, its domain and one of its outputs. ${PI_NOTE}`,
    [
      ["Restricted domain of f: smallest x (multiple of π)", start / 12],
      ["Restricted domain of f: largest x (multiple of π)", (start + 12) / 12],
      ["Domain of the inverse: smallest x", D - Math.abs(A)],
      ["Domain of the inverse: largest x", D + Math.abs(A)],
      inverseRule(f, s),
      [`Output of the inverse at x = ${num(input)} (multiple of π)`, (C + output) / 12],
    ],
    `Write the interval of the standard branch for the expression in parentheses. Solve it for x. For the rule, exchange x and y and undo each operation.`,
  );
};

const restrictedInverse = rotate(
  (i) => bounded("sin", i),
  (i) => bounded("cos", i + 10),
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
  [-9, "4x", 4],
  [10, "x/3", 1 / 3],
  [-10, "5x", 5],
  [12, "x/4", 1 / 4],
  [5, "x/2", 1 / 2],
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
      `Let f(x) = ${shifted("tan", s)}. Use the standard one-to-one branch of tangent for the expression in parentheses. Its ends are not in the domain. Find the restricted domain of f. Then find the inverse function, its domain and one of its outputs. ${PI_NOTE}`,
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
        [`Output of the inverse at x = ${num(D + A)} (multiple of π)`, (C + 3) / 12],
      ],
      "Write the interval of the standard branch for the expression in parentheses. Solve it for x. The domain of the inverse is the range of the branch.",
    );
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
/** Angles in quadrants II and III. Skill 737 has the angles in quadrants I and IV. */
const pointsForDouble = mixed(
  pairs(
    [1, -1],
    [
      ...TRIPLES,
      [20, 21, 29],
      [21, 20, 29],
      [40, 9, 41],
      [9, 40, 41],
      [12, 35, 37],
      [35, 12, 37],
      [28, 45, 53],
    ],
  ).map(([sign, [x, y, h]]) => ({ x: -x, y: sign * y, h })),
  7,
);

/** Only the sum and difference identities. */
const identities = rotate(
  (i) => {
    const [m, n] = at(MULTIPLES, i);
    const plus = i % 4 < 2;
    const isSin = i % 2 === 0;
    const [first, second] = isSin
      ? [`${wave("sin", m)} ${wave("cos", n)}`, `${wave("cos", m)} ${wave("sin", n)}`]
      : [`${wave("cos", m)} ${wave("cos", n)}`, `${wave("sin", m)} ${wave("sin", n)}`];
    const sign = plus === isSin ? "+" : "−";
    // The angles of part 2, in degrees. The identity of part 2 is not the identity of part 1.
    // With 45°, the sum and the difference give the same value: cos(45° + b) = sin(45° − b).
    const [a, b] = [i % 40 === 10 ? 75 : 35 + ((i * 17) % 40), 8 + ((i * 11) % 23)];
    const both = [`cos ${a}° cos ${b}°`, `sin ${a}° sin ${b}°`, `sin ${a}° cos ${b}°`];
    const text = isSin
      ? `${both[0]} ${plus ? "+" : "−"} ${both[1]}`
      : `${both[2]} ${plus ? "+" : "−"} cos ${a}° sin ${b}°`;
    return q(
      `Part 1: Write ${first} ${sign} ${second} as one function of kx, with k > 0. Part 2: Write ${text} as sin N° or cos N°. N must be the sum or the difference of the two given angles, with N > 0.`,
      [
        [
          "Part 1: the function",
          isSin ? "sin(kx)" : "cos(kx)",
          ["sin(kx)", "cos(kx)", "−sin(kx)", "−cos(kx)"],
        ],
        ["Part 1: k", plus ? m + n : m - n],
        ["Part 2: the function", isSin ? "cos" : "sin", ["sin", "cos"]],
        ["Part 2: N", plus === isSin ? a - b : a + b],
      ],
      "Compare the products with the sum and difference identities for sine and cosine. Check the sign between the two products.",
    );
  },
  (i) => {
    const p = at(givenPairs, i);
    // Without the 7, form i + 16 has the opposite signs of form i, and the four answers are the same.
    const s = at(circlePoints, 5 * i + 6 + (i > 15 ? 7 : 0));
    const plus = i % 2 === 0;
    const o = plus ? 1 : -1;
    const h = p.h * s.h;
    const sumText = plus ? "a + b" : "a − b";
    return q(
      `For angle a, sin a = ${ratio(p.y, p.h)} and cos a = ${ratio(p.x, p.h)}. For angle b, sin b = ${ratio(s.y, s.h)} and cos b = ${ratio(s.x, s.h)}. Use the ${plus ? "sum" : "difference"} identities. Each identity has two terms. Find each exact value as a fraction, such as −3/4. Include the sign of each term.`,
      [
        [`Value of the term with cos a in the identity for sin(${sumText})`, (o * p.x * s.y) / h],
        [`sin(${sumText})`, (p.y * s.x + o * p.x * s.y) / h],
        [`Value of the term with sin a in the identity for cos(${sumText})`, (-o * p.y * s.y) / h],
        [`cos(${sumText})`, (p.x * s.x - o * p.y * s.y) / h],
      ],
      `Write the ${plus ? "sum" : "difference"} identity for sine and for cosine. Then put the four given values into each identity.`,
    );
  },
);

/** Only the double-angle identities. */
const doubleAngles = rotate(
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
      `Part 1: Write ${sum([a, "cos(2x)"], [d, ""])} as A + B ${inSin ? "sin²x" : "cos²x"}. Part 2: Use a double-angle identity to write ${text} as N times one function of one angle. N is an integer. The new angle must be two times the given angle.`,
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
    const inSin = i % 2 === 0;
    return q(
      `Part 1: Use the double-angle identities to rewrite sin(2x) and cos(2x) for all x. Write cos(2x) as A + B ${inSin ? "sin²x" : "cos²x"}. Part 2: For angle a, sin a = ${ratio(p.y, p.h)} and cos a = ${ratio(p.x, p.h)}. Use the identities. Find each exact value as a fraction, such as −3/4.`,
      [
        choice(
          "Part 1: expression that is equal to sin(2x) for all x",
          "2 sin x cos x",
          "cos²x − sin²x",
          "2 sin x",
          "sin x cos x",
        ),
        ["Part 1: A", inSin ? 1 : -1],
        ["Part 1: B", inSin ? -2 : 2],
        ["Part 2: sin(2a)", (2 * p.x * p.y) / p.h ** 2],
        ["Part 2: cos(2a)", (p.x ** 2 - p.y ** 2) / p.h ** 2],
      ],
      "The identities are the sum identities with the same angle two times. Put the two given values into each identity. Keep the signs.",
    );
  },
);

/** Denominators 1 − f and 1 + f, or f − 1 and f + 1. The common denominator is one square. */
const RESULTS = [
  "sec²x",
  "csc²x",
  "tan²x",
  "cot²x",
  "sec x tan x",
  "csc x cot x",
  "sec x",
  "csc x",
  "tan x",
  "cot x",
];
const SQUARES = ["sin²x", "cos²x", "tan²x", "cot²x"];
// The function f, the numerator without its number, the sign, the common denominator and the result.
const FRACTIONS: [string, string, "+" | "−", string, string][] = [
  ["sin x", "", "+", "cos²x", "sec²x"],
  ["cos x", "", "−", "sin²x", "csc x cot x"],
  ["sin x", "cos x", "+", "cos²x", "sec x"],
  ["cos x", "sin x", "−", "sin²x", "cot x"],
  ["sin x", "sin x", "−", "cos²x", "tan²x"],
  ["cos x", "cos x", "+", "sin²x", "csc x cot x"],
  ["sec x", "", "−", "tan²x", "cot²x"],
  ["csc x", "", "+", "cot²x", "sec x tan x"],
  ["cos x", "", "+", "sin²x", "csc²x"],
  ["sin x", "", "−", "cos²x", "sec x tan x"],
  ["cos x", "sin x", "+", "sin²x", "csc x"],
  ["sin x", "cos x", "−", "cos²x", "tan x"],
  ["cos x", "cos x", "−", "sin²x", "cot²x"],
  ["sin x", "sin x", "+", "cos²x", "sec x tan x"],
  ["csc x", "", "−", "cot²x", "tan²x"],
  ["sec x", "", "+", "tan²x", "csc x cot x"],
];
/** The sum or the difference of two trigonometric fractions. */
const fractionSums = (i: number): Question => {
  const [f, name, sign, square, result] = at(FRACTIONS, i);
  const k = [3, 5, 2, 7, 4, 6, 9][(i + Math.floor(i / 16)) % 7];
  const top = name ? `${k} ${name}` : `${k}`;
  const [first, second] =
    f === "sin x" || f === "cos x" ? [`1 − ${f}`, `1 + ${f}`] : [`${f} − 1`, `${f} + 1`];
  return q(
    `Write ${top}/(${first}) ${sign} ${top}/(${second}) as one fraction. Use a Pythagorean identity to write the common denominator as one square. Then write the result as N times one of the expressions in the list. Keep the original domain when you simplify.`,
    [
      ["Common denominator", square, SQUARES],
      ["N", 2 * k],
      ["The expression", result, RESULTS],
    ],
    "Multiply the two denominators to get the common denominator. Add or subtract the numerators. Then use the reciprocal and quotient identities.",
  );
};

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
/** The factors 2u + r and pu + s of a quadratic in u = sin x or u = cos x. */
type Factors = [f: Wave, r: number, p: number, s: number];
/** The second factor pu ± s gives no angle, because s > p. The order is mixed. */
const oneFactor = (...factors: [p: number, s: number][]) =>
  mixed(
    factors.flatMap(([p, size]) =>
      [1, -1].flatMap((r) => [size, -size].flatMap((s) => WAVES.map((f): Factors => [f, r, p, s]))),
    ),
    7,
  );
const TURNS: [from: number, text: string][] = [
  [0, "0 ≤ x < 2π"],
  [-12, "−π ≤ x < π"],
  [-24, "−2π ≤ x < 0"],
  [-6, "−π/2 ≤ x < 3π/2"],
  [12, "π ≤ x < 3π"],
  [24, "2π ≤ x < 4π"],
];
type Term = [coefficient: number, name: string];
/**
 * Both factors of every third equation give angles. The other equations have one factor that gives no angle.
 * The skills with quadratic equations in sine or cosine do not have a common final equation.
 */
const quadraticForms =
  (
    both: Factors,
    one: Factors[],
    write: (f: Wave, a: number, b: number, c: number) => [Term, Term, Term],
  ) =>
  (seed: number): Question => {
    const i = seed % 60;
    const t = Math.floor(i / 3);
    const n = i % 3 === 0 ? t : i - t - 1;
    const [f, r, p, s] = i % 3 === 0 ? both : at(one, n);
    const style = i % 3 === 0 ? Math.floor(t / 6) : n % 3;
    const [from, interval] = at(TURNS, i % 3 === 0 ? t : n + Math.floor(n / 16));
    const terms = write(f, 2 * p, 2 * s + r * p, r * s);
    // Two arrangements for each multiple k.
    const k = 1 + Math.floor(style / 2);
    const [first, second, last] = terms.map(([c, name]): Term => [k * c, name]);
    const back = ([c, name]: Term): Term => [-c, name];
    const equation =
      style % 2 === 0
        ? `${sum(first, second, last)} = 0`
        : `${sum(first)} = ${sum(back(second), back(last))}`;
    const roots = [-r / 2, -s / p].sort((a, b) => a - b);
    const xs = roots
      .flatMap((value) => solutions(f, value))
      .map((x) => from + ((x - from + 48) % 24))
      .sort((a, b) => a - b);
    return q(
      `Solve ${equation} for ${interval}. First use an identity to write a quadratic equation in u = ${f} x. Find the roots u. If ${f} x cannot be equal to a root, reject that root. ${ORDERED} ${PI_NOTE}`,
      [
        ["Smaller root u of the quadratic", roots[0]],
        ["Larger root u of the quadratic", roots[1]],
        ...solutionFields(xs),
      ],
      `Replace the part that does not contain ${f} x. Move all terms to one side and factor. Then find every angle for each possible value of ${f} x.`,
    );
  };
/** Only the double-angle identities. cos(2x) is 2u² − 1 or 1 − 2u². */
const identityEquations = quadraticForms(
  ["sin", 1, 1, -1],
  oneFactor([1, 8], [2, 5]),
  (f, a, b, c) => {
    const o = f === "sin" ? -1 : 1;
    return [
      [a / 2, "cos(2x)"],
      [o * b, `${f} x`],
      [o * (c + a / 2), ""],
    ];
  },
);
/** Only the Pythagorean identity. The square is the square of the other function. */
const pythagoreanEquations = quadraticForms(
  ["cos", -1, 1, -1],
  oneFactor([1, 9], [2, 7]),
  (f, a, b, c) => [
    [a, f === "sin" ? "cos²x" : "sin²x"],
    [-b, `${f} x`],
    [-a - c, ""],
  ],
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
  [10, "cos", 9],
  [8, "sin", 8],
  [-7, "cos", 2],
  [5, "sin", 9],
  [-9, "cos", 4],
  [-6, "sin", 3],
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
  [1, 6, "cos"],
  [9, -5, "sin"],
  [8, 8, "sin"],
  [7, -2, "cos"],
  [3, -7, "sin"],
  [9, 7, "cos"],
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
  "Limaçon with an inner loop",
  "Limaçon without an inner loop",
];

const POLAR_NOTE = "Use radians. Enter each signed radius r to draw the graph.";
/** Each index h marks θ = hπ/(2n). In a reverse problem the student must find n. */
function polarPlot(n: number | undefined, radius: (h: number) => number, indices = [0, 1, 2, 3]) {
  return {
    fields: indices.map((h): Field => {
      const t = n === undefined ? ["0", "π/(2n)", "π/n", "3π/(2n)"][h] : angle(h, 2 * n);
      return [`r at θ = ${t}`, radius(h) + 0];
    }),
    chart: {
      kind: "polar" as const,
      inputStart: 0,
      points: indices.map((h): [number, number] => [h, 0]),
      ...(n !== undefined && { turns: n }),
      ...(indices[0] > 0 && { partial: true }),
      description: "The polar graph uses the signed radii that you enter.",
    },
  };
}

const polarRoses = rotate(
  (i) => {
    const [a, f, n] = at(roses, i);
    const tips = f === "sin" ? 3 : n % 2 === 0 ? 2 : a > 0 ? 0 : 1;
    const plot = polarPlot(n, (h) => a * quarter(f, h));
    return q(
      `Draw the polar graph of ${polar(a, f, n)} for 0 ≤ θ ≤ 2π. ${POLAR_NOTE} ${PI_NOTE}`,
      [
        ...plot.fields,
        ["Number of petals", n % 2 ? n : 2 * n],
        ["Length of each petal", Math.abs(a)],
        [
          "Smallest θ > 0 where the graph is at the pole (multiple of π)",
          f === "sin" ? 1 / n : 1 / (2 * n),
        ],
        ["Where on the x-axis does the graph have petal tips?", AXIS_TIPS[tips], AXIS_TIPS],
      ],
      "Check if the number that multiplies θ is odd or even. Then find r at θ = 0 and at θ = π. Remember the direction of a negative radius.",
      plot.chart,
    );
  },
  (i) => {
    const { a, f, n, start, length, tip, part } = at(at(tracesByPart, i), i);
    const plot = polarPlot(
      n,
      (h) => a * quarter(f, h),
      Array.from({ length: length + 1 }, (_, j) => start + j),
    );
    // On a half petal, also check the radius one third of the way from the pole to the tip.
    if (length === 1) {
      const pole = start === tip ? start + 1 : start;
      plot.chart.points.push([(2 * pole + tip) / 3, 0]);
      plot.fields.push([`r at θ = ${angle(2 * pole + tip, 6 * n)}`, -a / 2]);
    }
    return q(
      `The full graph of ${polar(a, f, n)} is a rose. Draw only the part for ${angle(start, 2 * n)} ≤ θ ≤ ${angle(start + length, 2 * n)}. ${POLAR_NOTE} Find the petal tip with a negative radius. ${PI_NOTE}`,
      [
        ...plot.fields,
        ["Angle θ in this part where r is most negative (multiple of π)", tip / (2 * n)],
        [
          "Direction φ from the pole to the plotted tip, 0 ≤ φ < 2π (multiple of π)",
          OPPOSITE(tip / (2 * n)),
        ],
        ["Part of the rose that you draw", PARTS[part], PARTS],
      ],
      "Find the angles in this part where r is 0 and where the size of r is greatest. A negative radius points opposite to the angle θ.",
      plot.chart,
    );
  },
  (i) => {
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
        [10, "sin", 4],
        [3, "cos", 7],
        [5, "sin", 7],
        [4, "cos", 6],
        [6, "sin", 8],
        [2, "cos", 9],
        [7, "sin", 2],
        [8, "cos", 4],
        [8, "sin", 9],
        [11, "cos", 3],
        [12, "sin", 3],
        [3, "cos", 8],
      ] as [number, Wave, number][],
      i,
    );
    const plot = polarPlot(undefined, (h) => a * quarter(f, h));
    return q(
      `A rose has ${n % 2 ? n : 2 * n} petals. Each petal has length ${a}. ${f === "cos" ? "One petal points along the positive x-axis." : "The graph has no petal tip on the x-axis."} Write the equation as r = a sin(nθ) or r = a cos(nθ). Use a > 0 and a positive integer n. Draw the rose for 0 ≤ θ ≤ 2π. ${POLAR_NOTE}`,
      [...plot.fields, ["a", a], ["n", n], ["Function in the equation", f, ["sin", "cos", "tan"]]],
      "Use the number of petals to find n. Check if this number is odd or even. Then test θ = 0 in each equation.",
      plot.chart,
    );
  },
);
const polarLimacons = rotate(
  (i) => {
    const [a, b, f] = at(limacons, i);
    // The angle where the second term is most negative.
    const h = (f === "cos" ? 2 : 3) - (b < 0 ? 2 : 0);
    const r = a - Math.abs(b);
    const [axis, value] = f === "cos" ? ["x", r * quarter("cos", h)] : ["y", r * quarter("sin", h)];
    const plot = polarPlot(1, (j) => a + b * quarter(f, j));
    return q(
      `Draw the polar graph of r = ${sum([a, ""], [b, `${f} θ`])} for 0 ≤ θ ≤ 2π. ${POLAR_NOTE} Then find the features of the graph.`,
      [
        ...plot.fields,
        ["Type of curve", limaconKind(a, b), LIMACONS],
        ["Greatest distance from the pole", a + Math.abs(b)],
        ["Location of the point with the greatest distance", AXES[(h + 2) % 4], AXES],
        [
          `Rectangular ${axis}-coordinate of the point at θ = ${angle(h, 2)}`,
          value === 0 ? 0 : value,
        ],
      ],
      "Compare the constant with the size of the coefficient. If r is negative, plot the point in the opposite direction.",
      plot.chart,
    );
  },
  (i) => {
    const kind = i % 4;
    const turn = Math.floor(i / 4);
    const k = 3 + ((i * 2) % 5);
    const f = at(WAVES, i + turn);
    // The circle through the pole gets an angle where the point is not at the pole.
    const h =
      kind === 0
        ? 1 + (turn % 3)
        : kind === 1
          ? 2 * (turn % 2) + (f === "sin" ? 1 : 0)
          : (i * 3 + turn) % 4;
    const [a, b] = [
      [turn % 2 ? -k : k, 0],
      [0, k],
      [k, k + 2],
      [k + 4, -k],
    ][kind];
    const radius = (j: number) => a + b * quarter(f, j);
    const r = radius(h);
    const plot = polarPlot(1, radius, b ? undefined : [0]);
    const given = b
      ? `The equation is r = ${sum([a, ""], [b, `${f} θ`])}.`
      : `A polar curve has constant r. At θ = π/3, x = ${num(a / 2)}. Use x = r cos θ to find r.`;
    const clean = (x: number) => (x === 0 ? 0 : x);
    return q(
      `${given} Draw the polar graph for 0 ≤ θ ≤ 2π. ${POLAR_NOTE} Name the type of curve. Then find the rectangular coordinates of its point at θ = ${angle(h, 2)}.`,
      [
        ...plot.fields,
        ["Type of curve", CURVES[kind], CURVES],
        [`x-coordinate at θ = ${angle(h, 2)}`, clean(r * quarter("cos", h))],
        [`y-coordinate at θ = ${angle(h, 2)}`, clean(r * quarter("sin", h))],
      ],
      "Find how r changes when θ increases. For the point, find r first. Then go in the direction of θ, or in the opposite direction if r is negative.",
      plot.chart,
    );
  },
  (i) => {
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
        [1, 4, "cos"],
        [5, -2, "sin"],
        [7, 7, "cos"],
        [3, 8, "sin"],
        [11, -6, "cos"],
        [4, -4, "sin"],
        [6, -9, "cos"],
        [8, 5, "sin"],
        [10, 3, "cos"],
        [2, 7, "sin"],
        [9, -9, "cos"],
        [6, -4, "sin"],
      ] as [number, number, Wave][],
      i,
    );
    const [axis, first, second] = f === "cos" ? ["x", "π/3", "2π/3"] : ["y", "π/6", "7π/6"];
    const plot = polarPlot(1, (h) => a + b * quarter(f, h));
    return q(
      `The graph of r = a + b ${f} θ has a > 0. At θ = ${first}, ${axis} = ${num((a + b / 2) / 2)}. At θ = ${second}, ${axis} = ${num((b / 2 - a) / 2)}. Find the equation and the type of curve. Draw the graph for 0 ≤ θ ≤ 2π. ${POLAR_NOTE}`,
      [...plot.fields, ["a", a], ["b", b], ["Type of curve", limaconKind(a, b), LIMACONS]],
      `Use ${axis} = r ${f} θ to find r at each given angle. Substitute the two radii into the equation to find a and b.`,
      plot.chart,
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
          `Estimate r at the midpoint of the interval with the ${goal} average rate of change of r. Use that rate.`,
          (rs[best] + rs[best + 1]) / 2,
        ],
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
        [
          `Estimate of r at θ = ${a + 0.5}. Use this average rate`,
          r1 + (0.5 * (r2 - r1)) / (b - a),
        ],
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
    id: "math.us-hs.skill.use-double-angle-identities-to-rewrite-and-evaluate-expressions",
    make: doubleAngles,
  },
  {
    id: "math.us-hs.skill.rewrite-trigonometric-expressions-with-the-pythagorean-identity",
    make: fractionSums,
  },
  {
    id: "math.us-hs.skill.solve-trigonometric-equations-by-rewriting-with-identities",
    make: identityEquations,
  },
  {
    id: "math.us-hs.skill.solve-trigonometric-equations-with-the-pythagorean-identity",
    make: pythagoreanEquations,
  },
  { id: "math.us-hs.skill.classify-and-graph-polar-functions", make: polarRoses },
  { id: "math.us-hs.skill.graph-limacons-cardioids-and-polar-circles", make: polarLimacons },
  { id: "math.us-hs.skill.analyze-rates-of-change-in-polar-functions", make: polarRates },
];
