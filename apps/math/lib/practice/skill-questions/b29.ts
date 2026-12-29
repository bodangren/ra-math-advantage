import { choice, q, round, yes, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Point = [x: number, y: number];

// ---------- helpers ----------

/** A repeatable source of numbers. The same start always gives the same numbers. */
function numbers(start: number) {
  let state = Math.imul(start + 1, 2654435761) >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (low: number, high: number) => low + Math.floor(next() * (high - low + 1));
  const pick = <T>(list: readonly T[]): T => list[int(0, list.length - 1)];
  /** An integer from low to high that is not in the list. */
  const except = (low: number, high: number, ...not: number[]): number => {
    const n = int(low, high);
    return not.includes(n) ? except(low, high, ...not) : n;
  };
  return { int, pick, except };
}
type Numbers = ReturnType<typeof numbers>;

/** The numbers 0 to kinds − 1, equally often in each block and in a mixed order. */
const deal = (i: number, kinds: number, block: number, salt: number) => {
  const deck = Array.from({ length: block }, (_, k) => k % kinds);
  const r = numbers(salt * 7919 + Math.floor(i / block));
  for (let k = block - 1; k > 0; k--) {
    const j = r.int(0, k);
    [deck[k], deck[j]] = [deck[j], deck[k]];
  }
  return deck[i % block];
};
type Case = (r: Numbers, kind: (kinds: number, turn?: number) => number) => Question;
/** Consecutive seeds go through the cases. Each case mixes its kinds of answers. */
const rotate =
  (salt: number, ...cases: Case[]) =>
  (seed: number) => {
    const c = seed % cases.length;
    const i = Math.floor(seed / cases.length);
    const block = 60 / cases.length;
    return cases[c](numbers(salt * 100003 + seed), (kinds, turn = 0) =>
      deal(i, kinds, block, salt * 100 + c * 10 + turn),
    );
  };

const num = (x: number) => String(round(x, 6)).replace("-", "−");
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const ratio = (top: number, bottom: number) => {
  const g = gcd(top, bottom) * Math.sign(bottom);
  return bottom === g ? num(top / g) : `${num(top / g)}/${bottom / g}`;
};
const point = ([x, y]: readonly number[]) => `(${num(x)}, ${num(y)})`;
const money = (cents: number) =>
  `$${(cents / 100).toLocaleString("en-US", {
    minimumFractionDigits: cents % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
/** A multiplier of y that has no common factor with the multiplier of x. */
const partner = (r: Numbers, a: number, low: number, high: number): number => {
  const b = r.except(low, high, 0);
  return gcd(a, b) === 1 ? b : partner(r, a, low, high);
};
/** A right side that is not 0. Its line goes through the center of the graph. */
const middle = (r: Numbers, a: number, b: number): number =>
  a * r.int(-2, 2) + b * r.int(-2, 2) || middle(r, a, b);
/** A sum such as 3x − 2. A coefficient of 1 is not shown and a zero term is left out. */
const sum = (...terms: [coefficient: number, name: string][]) =>
  terms
    .filter(([c]) => c !== 0)
    .map(([c, name], i) => {
      const size = Math.abs(c) === 1 && name ? name : `${num(Math.abs(c))}${name}`;
      return i === 0 ? (c < 0 ? "−" : "") + size : (c < 0 ? " − " : " + ") + size;
    })
    .join("") || "0";
/** The rule (top/bottom)x + b as text. */
const rule = (top: number, bottom: number, b: number) => {
  if (top % bottom === 0) return sum([top / bottom, "x"], [b, ""]);
  const g = gcd(top, bottom);
  return sum([Math.sign(top), `(${Math.abs(top / g)}/${bottom / g})x`], [b, ""]);
};
const standard = (a: number, b: number) => sum([a, "x"], [b, "y"]);

type Sign = "<" | "≤" | ">" | "≥";
const SIGNS: Sign[] = ["<", "≤", ">", "≥"];
const REVERSED: Record<Sign, Sign> = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" };
/** The same direction with the other boundary type. */
const OTHER_BOUNDARY: Record<Sign, Sign> = { "<": "≤", "≤": "<", ">": "≥", "≥": ">" };
const solid = (s: Sign) => s === "≤" || s === "≥";
const greater = (s: Sign) => s === ">" || s === "≥";
const holds = (a: number, s: Sign, b: number) =>
  (solid(s) && a === b) || (greater(s) ? a > b : a < b);
const symbol = (label: string, s: Sign): Field => [label, s, SIGNS];
/** Options in a fixed order. */
const select = (label: string, correct: string, options: string[]): Field => [
  label,
  correct,
  options,
];

const GRAPHS = [
  "Dashed line, shade above",
  "Dashed line, shade below",
  "Solid line, shade above",
  "Solid line, shade below",
];
const graphOf = (s: Sign) => GRAPHS[(solid(s) ? 2 : 0) + (greater(s) ? 0 : 1)];
const graphField = (s: Sign) => select("Boundary line and shaded side", graphOf(s), GRAPHS);
/** The same choice for a shaded side that is described with a point. */
const sideField = (inclusive: boolean, inside: boolean, name: string): Field => {
  const options = [
    `Dashed line, shade the side with ${name}`,
    `Dashed line, shade the side without ${name}`,
    `Solid line, shade the side with ${name}`,
    `Solid line, shade the side without ${name}`,
  ];
  return select(
    "Boundary line and shaded side",
    options[(inclusive ? 2 : 0) + (inside ? 0 : 1)],
    options,
  );
};
const FRACTION = "You can enter a fraction such as −3/4.";
const NAMES = ["Ana", "Leo", "Mia", "Omar", "Kim", "Sam", "Ines", "Ravi", "Zoe", "Tom"];

// ---------- 208: two-sided bounds ----------

const ENDPOINTS = [
  "None of the four endpoints",
  "Only the two inner endpoints",
  "Only the two outer endpoints",
  "All four endpoints",
];
const boundSigns = (kind: number): [inner: Sign, outer: Sign] => [
  kind % 2 ? "≤" : "<",
  kind > 1 ? "≤" : "<",
];
const fourEndpoints = (k: number, a: number, inner: number, outer: number, kind: number) => {
  const [p, s, t, u] = [-outer, -inner, inner, outer].map((v) => (v - a) / k);
  return [
    ["Left interval, smaller endpoint", p],
    ["Left interval, larger endpoint", s],
    ["Right interval, smaller endpoint", t],
    ["Right interval, larger endpoint", u],
    select("Endpoints that belong to the solution set", ENDPOINTS[kind], ENDPOINTS),
  ] as Field[];
};
const twoSided = rotate(
  208,
  (r, kind) => {
    const v = r.pick(["n", "x", "m", "w", "t"]);
    const a = r.except(-9, 9, 0);
    const inner = r.int(1, 5);
    const outer = inner + r.int(2, 6);
    const ends = kind(4);
    const [si, so] = boundSigns(ends);
    return q(
      `Solve ${inner} ${si} |${sum([1, v], [a, ""])}| ${so} ${outer}. The solution set has two intervals. Give the endpoints of each interval from left to right.`,
      fourEndpoints(1, a, inner, outer, ends),
      "Write two absolute value inequalities. Solve each one. Keep only the numbers that satisfy both.",
    );
  },
  (r, kind) => {
    const v = r.pick(["n", "x", "c", "p", "h"]);
    const k = r.pick([2, 2, 3, 4, 5]);
    const a = r.except(-9, 9, 0);
    const inner = r.int(1, 7);
    const outer = inner + r.int(3, 9);
    const ends = kind(4);
    const [si, so] = boundSigns(ends);
    return q(
      `Solve ${inner} ${si} |${sum([k, v], [a, ""])}| ${so} ${outer}. The solution set has two intervals. Give the endpoints of each interval from left to right. Give exact values. ${FRACTION}`,
      fourEndpoints(k, a, inner, outer, ends),
      "Write two absolute value inequalities and solve each one. An endpoint can be a fraction.",
    );
  },
  (r, kind) => {
    const v = r.pick(["n", "k", "m", "a", "t"]);
    const k = r.pick([1, 1, 2, 3]);
    const a = r.except(-8, 8, 0);
    const inner = k * r.int(1, 4) + r.int(0, 1);
    const outer = inner + k * r.int(3, 5);
    const [si, so] = boundSigns(kind(4));
    const fits = Array.from({ length: 81 }, (_, i) => i - 40).filter((n) => {
      const size = Math.abs(k * n + a);
      return holds(inner, si, size) && holds(size, so, outer);
    });
    const left = fits.filter((n) => k * n + a < 0);
    const right = fits.filter((n) => k * n + a > 0);
    return q(
      `The variable ${v} is an integer. Find all the solutions of ${inner} ${si} |${sum([k, v], [a, ""])}| ${so} ${outer}. The solutions are in two groups with a gap between them.`,
      [
        ["Number of integer solutions", fits.length],
        ["Smallest integer solution", left[0]],
        ["Largest integer in the left group", left[left.length - 1]],
        ["Smallest integer in the right group", right[0]],
        ["Largest integer solution", right[right.length - 1]],
      ],
      "Find the two intervals first. Then examine each endpoint before you count.",
    );
  },
  (r, kind) => {
    const v = r.pick(["x", "y", "d", "s", "g"]);
    const c = r.except(-7, 7, 0);
    const inner = r.int(1, 4);
    const outer = inner + r.int(2, 6);
    const [si, so] = boundSigns(kind(4));
    const inside = c > 0 && r.int(0, 1) ? `${c} − ${v}` : sum([1, v], [-c, ""]);
    const between = (low: number, s: Sign, t: Sign, high: number) =>
      `${num(low)} ${s} ${v} ${t} ${num(high)}`;
    const options = (low: number, high: number, s: Sign, t: Sign) =>
      [
        between(low, s, t, high),
        between(low, OTHER_BOUNDARY[s], OTHER_BOUNDARY[t], high),
        between(low - 2 * c, s, t, high - 2 * c),
        between(low - 2 * c, OTHER_BOUNDARY[s], OTHER_BOUNDARY[t], high - 2 * c),
      ] as [string, ...string[]];
    return q(
      `The variable ${v} must satisfy two conditions: |${inside}| ${REVERSED[si]} ${inner} and |${inside}| ${so} ${outer}. Find the two intervals of the solution set.`,
      [
        ["Distance between the two intervals (length of the gap)", 2 * inner],
        choice("Left interval", ...options(c - outer, c - inner, so, si)),
        choice("Right interval", ...options(c + inner, c + outer, si, so)),
      ],
      `Think of the absolute value as the distance between ${v} and one number. Find that number first.`,
    );
  },
);

// ---------- 209, 210: absolute value inequalities from graphs ----------

const fromGraph = (salt: number, exterior: boolean) => {
  const sign = (kind: number): Sign => (exterior ? (kind ? "≥" : ">") : kind ? "≤" : "<");
  const describe = (low: number, high: number, s: Sign) => {
    const circles = `The circles at ${num(low)} and ${num(high)} are ${solid(s) ? "closed" : "open"}.`;
    return exterior
      ? `A graph on a number line shades all the numbers to the left of ${num(low)} and all the numbers to the right of ${num(high)}. ${circles}`
      : `A graph on a number line shades all the numbers between ${num(low)} and ${num(high)}. ${circles}`;
  };
  const absolute = (v: string, c: number, s: Sign, d: number) =>
    `|${sum([1, v], [-c, ""])}| ${s} ${num(d)}`;
  const parts = (v: string, c: number, s: Sign, d: number): Field[] => [
    [`Number h in |${v} − h| (it can be negative)`, c],
    symbol("Symbol in the inequality", s),
    ["Number r on the right side", d],
  ];
  const HINT =
    "Find the number in the middle of the two endpoints. Then find its distance from each endpoint.";
  return rotate(
    salt,
    (r, kind) => {
      const v = r.pick(["x", "n", "t", "p"]);
      const c = r.except(-12, 12, 0);
      const d = r.int(1, 9);
      const s = sign(kind(2));
      return q(
        `${describe(c - d, c + d, s)} Write an inequality of the form |${v} − h| ? r for the graph.`,
        parts(v, c, s, d),
        HINT,
      );
    },
    (r, kind) => {
      const v = r.pick(["x", "y", "m", "w"]);
      const low = r.int(-9, 6);
      const high = low + 2 * r.int(1, 6) + 1;
      const scale = r.pick([1, 1, 0.5]);
      const s = sign(kind(2));
      return q(
        `${describe(low * scale, high * scale, s)} Write an inequality of the form |${v} − h| ? r for the graph. Give exact decimals or fractions.`,
        parts(v, ((low + high) * scale) / 2, s, ((high - low) * scale) / 2),
        `${HINT} These numbers do not have to be integers.`,
      );
    },
    (r, kind) => {
      const v = r.pick(["x", "a", "k", "z"]);
      const c = r.except(-9, 9, 0);
      const d = r.except(2, 9, Math.abs(c));
      const s = sign(kind(2));
      return q(
        `${describe(c - d, c + d, s)} Find the distance from the center to each endpoint. Then select the inequality that has this graph.`,
        [
          ["Distance from the center to each endpoint", d],
          choice(
            "Inequality for the graph",
            absolute(v, c, s, d),
            absolute(v, -c, s, d),
            absolute(v, c, REVERSED[s], d),
            absolute(v, -c, REVERSED[s], d),
            absolute(v, c, OTHER_BOUNDARY[s], d),
          ),
        ],
        "The center makes the absolute value expression equal to zero. Test one shaded number and one endpoint.",
      );
    },
    (r, kind) => {
      const v = r.pick(["x", "b", "c", "q"]);
      const c = r.except(-10, 10, 0);
      const d = r.int(2, 11);
      const right = r.int(0, 1) === 1;
      const s = sign(kind(2));
      const known = right ? c + d : c - d;
      const graph = exterior
        ? `A graph on a number line shades two rays that point away from each other. The gap between them has its center at ${num(c)}.`
        : `A graph on a number line shades one segment. The center of the segment is ${num(c)}.`;
      return q(
        `${graph} The ${right ? "right" : "left"} endpoint is ${num(known)}. Both endpoints have ${solid(s) ? "closed" : "open"} circles. Find the other endpoint. Then write an inequality of the form |${v} + m| ? r for the graph.`,
        [
          ["Other endpoint", 2 * c - known],
          [`Number m in |${v} + m| (it can be negative)`, -c],
          symbol("Symbol in the inequality", s),
          ["Number r on the right side", d],
        ],
        "The two endpoints have the same distance from the center. The center makes the absolute value expression equal to zero.",
      );
    },
  );
};

// ---------- 211: continuous bound ----------

const attained = (kind: number, options: string[]) =>
  select("Can y be equal to this limit?", options[kind], options);
/** first·x + second·y + fixed is at most, or less than, the total. */
const upperBound =
  (
    text: (first: number, second: number, fixed: number, total: string) => string,
    unit: string,
    first: number[],
    second: number[],
  ): Case =>
  (r, kind) => {
    const p = r.pick(first);
    const s = r.pick(second);
    const fixed = r.int(2, 9);
    const type = kind(3);
    const x = r.int(1, 4);
    const limit = Math.ceil((p * x) / s) + r.int(3, 14) + r.pick([0, 0.5]);
    const total = s * limit + fixed;
    return q(
      `${text(p, s, fixed, `${type === 2 ? "less than" : "at most"} ${num(total)}`)} In this model, ${type === 1 ? "x must be more than 0" : "x can be 0"}. The values can be decimals. Write an inequality. Find the upper limit of y for all permitted values of x. The limit is the boundary number, even if y cannot be equal to it.`,
      [
        [`Upper limit of y (${unit})`, limit],
        attained(type, [
          "Yes, when x = 0",
          "No, because x cannot be 0",
          "No, because the total cannot be equal to its limit",
        ]),
        [`Upper limit of y when x = ${x} (${unit})`, limit - (p * x) / s],
      ],
      "Find the value of x that leaves the most for y. Then use the inequality to test the endpoint.",
    );
  };
/** first·x + second·y is at least, or more than, the goal. x has a greatest value. */
const lowerBound =
  (
    text: (first: number, second: number, most: string, goal: string) => string,
    unit: string,
  ): Case =>
  (r, kind) => {
    const p = r.int(2, 9);
    const s = r.pick([2, 4, 5, 8]);
    const type = kind(3);
    const most = r.int(4, 12);
    const limit = r.int(3, 15) + r.pick([0, 0.5]);
    const goal = p * most + s * limit;
    const x = most - r.int(1, 3);
    return q(
      `${text(p, s, `${type === 1 ? "less than" : "at most"} ${most}`, `${type === 2 ? "more than" : "at least"} ${num(goal)}`)} The values can be decimals. Write an inequality. Find the lower limit of y for all permitted values of x. The limit is the boundary number, even if y cannot be equal to it.`,
      [
        [`Lower limit of y (${unit})`, limit],
        attained(type, [
          `Yes, when x = ${most}`,
          `No, because x cannot be ${most}`,
          "No, because the total cannot be equal to its limit",
        ]),
        [`Lower limit of y when x = ${x} (${unit})`, limit + (p * (most - x)) / s],
      ],
      "Find the value of x that leaves the least for y. Then use the inequality to test the endpoint.",
    );
  };
const continuousBound = rotate(
  211,
  upperBound(
    (p, s, f, t) =>
      `Oleg runs for ${p} h at x mph. He then rides a bicycle for ${s} h at y mph. He then swims ${f} mi. The total distance must be ${t} mi.`,
    "mph",
    [1, 2, 3],
    [2, 4],
  ),
  upperBound(
    (p, s, f, t) =>
      `A buyer gets x meters of rope for $${p} per meter and y meters of chain for $${s} per meter. The delivery costs $${f}. The total cost in dollars must be ${t}.`,
    "meters",
    [1, 2, 3, 4],
    [2, 4, 5, 8],
  ),
  lowerBound(
    (p, s, m, g) =>
      `A stand sells x liters of lemonade for $${p} per liter and y liters of tea for $${s} per liter. The quantity of lemonade is ${m} liters. The income in dollars must be ${g}.`,
    "liters",
  ),
  upperBound(
    (p, s, f, t) =>
      `A tank contains ${f} liters of water. Pump A adds x liters per minute for ${p} minutes. Pump B adds y liters per minute for ${s} minutes. The final volume in liters must be ${t}.`,
    "liters per minute",
    [2, 3, 6, 7],
    [4, 5, 8],
  ),
  lowerBound(
    (p, s, m, g) =>
      `Machine A packs ${p} kg of rice each hour and runs for x hours. Machine B packs ${s} kg each hour and runs for y hours. The time for machine A is ${m} hours. The total mass in kilograms must be ${g}.`,
    "hours",
  ),
);

// ---------- 212: errors in a graph ----------

const GRAPH_ERRORS = [
  "The type of the line (solid or dashed)",
  "The shaded side",
  "The position of the line",
  "There is no error",
];
const graphErrors = rotate(
  212,
  (r, kind) => {
    const [first, second] = r.pick([
      ["Reiko", "Kristin"],
      ["Paulo", "Janette"],
      ["Ana", "Omar"],
      ["Mia", "Leo"],
    ]);
    const bottom = r.int(1, 3);
    const top = r.pick([1, 2, 3, 4, 5, -1, -2, -3]);
    const k = r.int(2, 3);
    const s = SIGNS[r.int(0, 3)];
    const x = bottom * r.except(-2, 2, 0);
    const height = (top * x) / bottom;
    const on: Point = r.int(0, 1) ? [0, 0] : [x, height];
    const off: Point = [x, height + r.except(-3, 3, 0)];
    const boundaryFirst = kind(2) === 1;
    const right = kind(4, 1);
    const truth = greater(s) ? "above" : "below";
    const wrong = greater(s) ? "below" : "above";
    const [p1, p2] = boundaryFirst ? [on, off] : [off, on];
    const g = gcd(top, bottom);
    return q(
      `${first} and ${second} graph ${k * (bottom / g)}y ${s} ${sum([(k * top) / g, "x"])}. Both draw the correct boundary line. ${first} tests ${point(p1)} and shades ${right % 2 ? truth : wrong} the line. ${second} tests ${point(p2)} and shades ${right > 1 ? truth : wrong} the line. Examine the two graphs and the two test points. ${FRACTION}`,
      [
        ["Slope of the boundary line", top / bottom],
        select(
          "Correct graph",
          ["Neither graph", `Only ${first}'s graph`, `Only ${second}'s graph`, "Both graphs"][
            right
          ],
          ["Neither graph", `Only ${first}'s graph`, `Only ${second}'s graph`, "Both graphs"],
        ),
        select("Test point that cannot select a side", boundaryFirst ? point(p1) : point(p2), [
          point(p1),
          point(p2),
          "Neither of the two points",
        ]),
      ],
      "Put each test point in the inequality and also in the equation of the line. Then get y alone.",
    );
  },
  (r, kind) => {
    const name = r.pick(NAMES);
    const k = r.int(2, 4);
    const m = r.except(-4, 4, 0);
    const b = r.except(-5, 5, 0);
    const s = SIGNS[r.int(0, 3)];
    const error = kind(4);
    const [dm, db] =
      error === 2
        ? r.pick([
            [-m, b],
            [m, -b],
            [m, k * b],
          ] as Point[])
        : [m, b];
    const drawn = error === 0 ? OTHER_BOUNDARY[s] : s;
    const above = greater(s) !== (error === 1);
    const x = r.int(1, 2);
    return q(
      `${name} graphs ${standard(-m * k, k)} ${s} ${num(k * b)}. ${name} draws a ${solid(drawn) ? "solid" : "dashed"} line through (0, ${num(db)}) and ${point([x, dm * x + db])}. ${name} shades the side ${above ? "above" : "below"} the line. Compare this graph with the correct graph. The graph has one error or no error.`,
      [
        ["Slope of the correct boundary line", m],
        ["y-intercept of the correct boundary line", b],
        select("Error in the graph", GRAPH_ERRORS[error], GRAPH_ERRORS),
      ],
      "Test the two points of the line in the related equation. Then examine the symbol and one test point.",
    );
  },
  (r, kind) => {
    const name = r.pick(NAMES);
    const k = r.int(2, 5);
    const m = r.except(-4, 4, 0);
    const b = r.except(-6, 6, 0);
    const s = SIGNS[r.int(0, 3)];
    const error = kind(4);
    const result = [
      `${s} ${sum([-m, "x"], [b, ""])}`,
      `${s} ${sum([m, "x"], [k * b, ""])}`,
      `${s} ${sum([k * m, "x"], [b, ""])}`,
      `${REVERSED[s]} ${sum([m, "x"], [b, ""])}`,
    ][error];
    const options = [
      "The sign of the x-term",
      "The constant (it was not divided)",
      "The coefficient of x (it was not divided)",
      "The direction of the inequality symbol",
    ];
    return q(
      `${name} must graph ${standard(-m * k, k)} ${s} ${num(k * b)}. ${name} first gets y alone and writes y ${result}. This step has one error, and the graph is wrong. Find the error. Then describe the correct graph.`,
      [
        select("Error", options[error], options),
        ["Correct slope", m],
        ["Correct y-intercept", b],
        graphField(s),
      ],
      "Do the two steps again: move the x-term, and then divide each term. Compare each part with the written result.",
    );
  },
  (r, kind) => {
    const name = r.pick(NAMES);
    const a = r.except(-5, 5, 0);
    const b = partner(r, a, 1, 5);
    const c = middle(r, a, b);
    const s = SIGNS[r.int(0, 3)];
    const wrong = kind(3);
    const value = ([x, y]: Point) => a * x + b * y;
    // The first two points are in the shaded region of the student. The third point is not.
    const points: Point[] = [];
    while (points.length < 3) {
      const p: Point = [r.int(-5, 6), r.int(-5, 6)];
      const n = points.length;
      const shaded = n < 2;
      const new_ = !points.some((o) => o[0] === p[0] || value(o) === value(p));
      if (
        new_ &&
        Math.abs(value(p) - c) < 12 &&
        holds(value(p), s, c) === (shaded !== (wrong === n))
      )
        points.push(p);
    }
    return q(
      `${name} graphs ${standard(a, b)} ${s} ${num(c)}. The region that ${name} shades contains ${point(points[0])} and ${point(points[1])}. It does not contain ${point(points[2])}. One of these three points shows that the graph is wrong. Find this point. Then describe the correct graph.`,
      [
        select("Point that shows the error", point(points[wrong]), points.map(point)),
        [`Value of ${standard(a, b)} at this point`, value(points[wrong])],
        graphField(s),
      ],
      "Put each point in the inequality. Each solution must be in the shaded region. The other points must be outside.",
    );
  },
);

// ---------- 213: check an ordered pair ----------

/** Kind 0: a solution. 1: not a solution. 2: on a solid boundary. 3: on a dashed boundary. */
const boundarySign = (r: Numbers, kind: number): Sign =>
  kind === 2 ? r.pick(["≤", "≥"]) : kind === 3 ? r.pick(["<", ">"]) : r.pick(SIGNS);
/** The difference between the two sides that gives this kind. */
const gap = (r: Numbers, kind: number, s: Sign, size: number) =>
  kind > 1 ? 0 : (greater(s) === (kind === 0) ? 1 : -1) * r.int(1, size);
const pairQuestion = (p: Point) => yes(`Is ${point(p)} a solution?`, true)[0];
const checkPair = rotate(
  213,
  (r, kind) => {
    const type = kind(4);
    const s = boundarySign(r, type);
    const a = r.except(-6, 7, 0);
    const b = r.except(-5, 6, 0);
    const p: Point = [r.except(-6, 6, 0), r.except(-6, 6, 0)];
    const left = a * p[0] + b * p[1];
    const c = left - gap(r, type, s, 4);
    return q(
      `Test the ordered pair ${point(p)} in the inequality ${standard(a, b)} ${s} ${num(c)}.`,
      [
        [`Value of ${standard(a, b)} at ${point(p)}`, left],
        yes(pairQuestion(p), holds(left, s, c)),
      ],
      "Replace x with the first number and y with the second number. Then compare the result with the right side.",
    );
  },
  (r, kind) => {
    const type = kind(4);
    const s = boundarySign(r, type);
    const bottom = r.pick([1, 1, 2, 3]);
    const top = r.except(-5, 5, 0);
    const b = r.except(-9, 9, 0);
    const x = bottom * r.except(-4, 4, 0);
    const right = (top * x) / bottom + b;
    const p: Point = [x, right + gap(r, type, s, 4)];
    return q(
      `Test the ordered pair ${point(p)} in the inequality y ${s} ${rule(top, bottom, b)}.`,
      [
        [`Value of the right side at x = ${num(x)}`, right],
        yes(pairQuestion(p), holds(p[1], s, right)),
      ],
      "Use the first number to find the value of the right side. Then compare the second number with this value.",
    );
  },
  (r, kind) => {
    const type = kind(4);
    const text = r.int(0, 2);
    if (text === 2) {
      const s = boundarySign(r, type);
      const start = 100 * r.int(320, 560);
      const rate = 10 * r.int(60, 190);
      const x = r.int(2, 12);
      const income = start + rate * x;
      const y = income + 100 * gap(r, type, s, 25);
      const show = (n: number) => n.toLocaleString("en-US");
      return q(
        `An income model is y ${s} ${show(start)} + ${show(rate)}x. Here x is the number of years after 2006 and y is a family income in dollars. Test the pair (${x}, ${show(y).replace(",", "")}).`,
        [
          [`Value of the right side for year ${x} (dollars)`, income],
          yes("Is the pair a solution?", holds(y, s, income)),
        ],
        "Use the number of years to find the value of the right side. Then compare the income with this value.",
      );
    }
    const s = boundarySign(r, type);
    const a = r.int(2, 9);
    const b = r.int(2, 9);
    const p: Point = [r.int(2, 9), r.int(2, 9)];
    const total = a * p[0] + b * p[1];
    const limit = total - gap(r, type, s, 5);
    return q(
      text
        ? `A shop sells x meters of cable A for $${a} per meter and y meters of cable B for $${b} per meter. The income in dollars must satisfy ${standard(a, b)} ${s} ${limit}. Test the pair ${point(p)}.`
        : `Machine A makes ${a} parts each hour for x hours. Machine B makes ${b} parts each hour for y hours. The number of parts must satisfy ${standard(a, b)} ${s} ${limit}. Test the pair ${point(p)}.`,
      [
        [text ? "Total for this pair (dollars)" : "Total for this pair (parts)", total],
        yes("Is the pair a solution?", holds(total, s, limit)),
      ],
      "Find the total for the two numbers. Then compare the total with the limit.",
    );
  },
  (r, kind) => {
    const count = kind(5);
    const a = r.except(-4, 5, 0);
    const b = partner(r, a, -4, 5);
    const c = middle(r, a, b);
    const s = r.pick(SIGNS);
    const value = ([x, y]: Point) => a * x + b * y;
    const points: Point[] = [];
    const wanted = [0, 1, 2, 3].map((n) => (n * 3 + count) % 4 < count);
    while (points.length < 4) {
      const p: Point = [r.int(-5, 6), r.int(-5, 6)];
      if (
        !points.some((o) => value(o) === value(p)) &&
        Math.abs(value(p) - c) < 10 &&
        holds(value(p), s, c) === wanted[points.length]
      )
        points.push(p);
    }
    return q(
      `Test the points A${point(points[0])}, B${point(points[1])}, C${point(points[2])} and D${point(points[3])} in the inequality ${standard(a, b)} ${s} ${num(c)}.`,
      [
        ...points.map((p, k) => yes(`Is ${"ABCD"[k]} a solution?`, holds(value(p), s, c))),
        [`Value of ${standard(a, b)} at A`, value(points[0])],
        [`Value of ${standard(a, b)} at D`, value(points[3])],
      ],
      "Find the value of the left side for each point. Then compare each value with the right side.",
    );
  },
);

// ---------- 214: construct an inequality from points ----------

const constructInequality = rotate(
  214,
  (r, kind) => {
    const s = SIGNS[kind(4)];
    const bottom = r.pick([1, 1, 1, 2, 3]);
    const top = r.pick([-5, -4, -2, -1, 1, 2, 4, 5]);
    const b = r.int(-6, 6);
    const on = (n: number): Point => [n * bottom, n * top + b];
    const n = r.int(-2, 0);
    const [p1, p2, p3] = [on(n), on(n + 1), on(n + 2 + r.int(0, 1))];
    const base = on(r.int(-1, 2));
    // On a solid boundary the extra point is not a solution. On a dashed boundary it is a solution.
    const off: Point = [base[0], base[1] + (greater(s) !== solid(s) ? 1 : -1) * r.int(1, 3)];
    return q(
      `The boundary of a linear inequality goes through ${point(p1)}, ${point(p2)} and ${point(p3)}. These three points are ${solid(s) ? "" : "not "}solutions. The point ${point(off)} is ${solid(s) ? "not " : ""}a solution. Write the inequality in the form y ? mx + b. ${FRACTION}`,
      [["Slope m", top / bottom], ["y-intercept b", b], symbol("Symbol after y", s)],
      "Write the equation of the boundary line first. Then test the last point to select the direction of the symbol.",
    );
  },
  (r, kind) => {
    const s = SIGNS[kind(4)];
    const a = r.except(-5, 6, 0);
    const b = r.except(-5, 6, 0);
    const value = ([x, y]: Point) => a * x + b * y;
    const p: Point = [r.int(-5, 5), r.except(-5, 5, 0)];
    let o: Point = p;
    // The second point is a solution in one half of the questions.
    const inside = kind(2, 1) === 1;
    while (value(o) === value(p) || holds(value(o), s, value(p)) !== inside)
      o = [r.int(-8, 8), r.int(-8, 8)];
    return q(
      `Complete the inequality ${standard(a, b)} ? c. The boundary line goes through ${point(p)}, and this point is ${solid(s) ? "" : "not "}a solution. The point ${point(o)} is ${inside ? "" : "not "}a solution.`,
      [
        ["Number c", value(p)],
        symbol("Symbol in the place of ?", s),
        [`Value of ${standard(a, b)} at ${point(o)}`, value(o)],
      ],
      "Find the value of the left side at each point. The boundary point gives the number c.",
    );
  },
  (r, kind) => {
    const s = SIGNS[kind(4)];
    const a = r.except(-5, 6, 0);
    const b = r.except(-5, 6, 0);
    const value = ([x, y]: Point) => a * x + b * y;
    let inPoint: Point = [0, 0];
    let outPoint: Point = [0, 0];
    const good = () => {
      const d = (value(outPoint) - value(inPoint)) * (greater(s) ? -1 : 1);
      return d >= 3 && d <= 12;
    };
    while (!good()) {
      inPoint = [r.int(-4, 5), r.int(-4, 5)];
      outPoint = [r.int(-4, 5), r.int(-4, 5)];
    }
    const fits = Array.from({ length: 241 }, (_, i) => i - 120).filter(
      (c) => holds(value(inPoint), s, c) && !holds(value(outPoint), s, c),
    );
    return q(
      `The inequality is ${standard(a, b)} ${s} c, and c is an integer. The point ${point(inPoint)} must be a solution. The point ${point(outPoint)} must not be a solution. Find all possible values of c.`,
      [
        ["Smallest possible value of c", fits[0]],
        ["Largest possible value of c", fits[fits.length - 1]],
      ],
      "Find the value of the left side at each point. Then examine if c can be equal to each value.",
    );
  },
);

// ---------- 215, 220: whole-number contexts ----------

type Shop = {
  x: string;
  y: string;
  /** One item, for example "game". */
  one: string;
  text: (p: string, s: string) => string;
};
const purchases: Shop[] = [
  {
    x: "games",
    y: "apps",
    one: "game",
    text: (p, s) => `Games cost ${p} each and apps cost ${s} each.`,
  },
  {
    x: "notebooks",
    y: "pens",
    one: "notebook",
    text: (p, s) => `Notebooks cost ${p} each and pens cost ${s} each.`,
  },
  {
    x: "sandwiches",
    y: "drinks",
    one: "sandwich",
    text: (p, s) => `Sandwiches cost ${p} each and drinks cost ${s} each.`,
  },
  {
    x: "plants",
    y: "seed packets",
    one: "plant",
    text: (p, s) => `Plants cost ${p} each and seed packets cost ${s} each.`,
  },
];
const sales: Shop[] = [
  {
    x: "peach smoothies",
    y: "berry smoothies",
    one: "peach smoothie",
    text: (p, s) => `A café earns ${p} for each peach smoothie and ${s} for each berry smoothie.`,
  },
  {
    x: "adult tickets",
    y: "student tickets",
    one: "adult ticket",
    text: (p, s) => `A club gets ${p} for each adult ticket and ${s} for each student ticket.`,
  },
  {
    x: "shirts",
    y: "hats",
    one: "shirt",
    text: (p, s) => `A team earns ${p} for each shirt and ${s} for each hat.`,
  },
  {
    x: "candles",
    y: "soaps",
    one: "candle",
    text: (p, s) => `A shop earns ${p} for each candle and ${s} for each soap.`,
  },
];
const dollars = (cents: number) => cents / 100;
/** The name of n items, for example "1 app" or "2.5 sandwiches". */
const items = (n: number, name: string) =>
  `${num(n)} ${n === 1 ? name.replace(/(ch)es$|s$/, "$1") : name}`;
const combination = (shop: Shop, [x, y]: Point) => `${items(x, shop.x)} and ${items(y, shop.y)}`;
/** Changes of a number of items, in a mixed order. */
const changes = (r: Numbers) => {
  const turn = r.int(0, 3);
  const list = [-2, 1, 2, -1].map((_, i, all) => all[(i + turn) % 4]);
  return r.int(0, 1) ? list.reverse() : list;
};
const integerSolutions = rotate(
  215,
  (r) => {
    const shop = r.pick(purchases);
    const name = r.pick(NAMES);
    const p = 25 * r.int(9, 26);
    const s = 25 * r.int(3, 8);
    const x = r.int(3, 8);
    const budget = Math.ceil((p * (x + 2) + s * r.int(3, 9)) / 500) * 500;
    const y = Math.floor((budget - p * x) / s);
    const most = (a: number) => Math.floor((budget - p * a) / s);
    const [d1, d2, d3] = changes(r);
    const inside: Point = [x + d1, most(x + d1) - r.int(0, 1)];
    const over1: Point = [x + d2, most(x + d2) + r.int(1, 2)];
    const over2: Point = [x + d3, most(x + d3) + r.int(1, 2)];
    const part: Point = [x + 0.5, most(x + 0.5)];
    return q(
      `${shop.text(money(p), money(s))} ${name} can spend at most ${money(budget)}. Write an inequality for x ${shop.x} and y ${shop.y}. ${name} considers different combinations.`,
      [
        [`Greatest number of ${shop.y} with ${x} ${shop.x}`, y],
        [`Money left after that purchase (dollars)`, dollars(budget - p * x - s * y)],
        choice(
          `Combination that ${name} can buy`,
          combination(shop, inside),
          combination(shop, over1),
          combination(shop, over2),
          combination(shop, part),
        ),
      ],
      "Put the known number in the inequality and solve for the other number. The shop does not sell a part of an item.",
    );
  },
  (r, kind) => {
    const shop = r.pick(sales);
    const strict = kind(2) === 1;
    const p = 25 * r.int(9, 30);
    const s = 25 * r.int(5, 12);
    const x = r.int(5, 12);
    const goal =
      strict && r.int(0, 1)
        ? p * x + s * (Math.ceil((2 * p) / s) + r.int(4, 14))
        : Math.ceil((p * (x + 2) + s * r.int(4, 14)) / 500) * 500;
    const least = (a: number) => {
      const exact = (goal - p * a) / s;
      return strict ? Math.floor(exact) + 1 : Math.ceil(exact);
    };
    const [d1, d2, d3] = changes(r);
    const inside: Point = [x + d1, least(x + d1) + r.int(0, 1)];
    const under1: Point = [x + d2, least(x + d2) - r.int(1, 2)];
    const under2: Point = [x + d3, least(x + d3) - r.int(1, 2)];
    const part: Point = [x + 0.5, least(x + 0.5) + 1];
    return q(
      `${shop.text(money(p), money(s))} The total must be ${strict ? "more than" : "at least"} ${money(goal)}. Write an inequality for x ${shop.x} and y ${shop.y}. Examine different combinations.`,
      [
        [`Least number of ${shop.y} with ${x} ${shop.x}`, least(x)],
        ["Total for that combination (dollars)", dollars(p * x + s * least(x))],
        choice(
          "Combination that is possible and satisfies the condition",
          combination(shop, inside),
          combination(shop, under1),
          combination(shop, under2),
          combination(shop, part),
        ),
      ],
      "Put the known number in the inequality and solve for the other number. Each number of items must be a whole number.",
    );
  },
  (r, kind) => {
    const [large, small, text] = r.pick([
      ["vans", "cars", "travel in x vans and y cars"],
      ["large tables", "small tables", "sit at x large tables and y small tables"],
      ["large tents", "small tents", "sleep in x large tents and y small tents"],
    ]);
    const p = r.int(6, 12);
    const s = r.int(3, 5);
    const x = r.int(2, 5);
    const strict = kind(2) === 1;
    const people = p * x + s * r.int(3, 8) + r.int(0, s - 1);
    const exact = (people - p * x) / s;
    const y = strict ? Math.floor(exact) + 1 : Math.ceil(exact);
    const alone = strict ? Math.floor(people / p) + 1 : Math.ceil(people / p);
    return q(
      `A group has ${people} people. They ${text}. There is space for ${p} people in each of the ${large} and for ${s} people in each of the ${small}. The number of places must be ${strict ? "more than" : "at least"} the number of people. Write an inequality for x and y.`,
      [
        [`Least number of ${small} with ${x} ${large}`, y],
        ["Number of empty places for that combination", p * x + s * y - people],
        [`Least number of ${large} with 0 ${small}`, alone],
      ],
      "Put the known number in the inequality and solve for the other number. The result must be a whole number.",
    );
  },
  (r, kind) => {
    const shop = r.pick(purchases);
    const p = 25 * r.int(9, 22);
    const s = 25 * r.int(3, 8);
    const budget = 500 * r.int(8, 14);
    const count = 1 + kind(4);
    const list: Point[] = [];
    while (list.length < 4) {
      const x = r.int(1, Math.floor(budget / p) - 1);
      const y = Math.floor((budget - p * x) / s) + r.int(-2, 2);
      const total = p * x + s * y;
      const wanted = (list.length * 3 + count) % 4 < count;
      if (y > 0 && total <= budget === wanted && !list.some((o) => o[0] === x)) list.push([x, y]);
    }
    const possible = list.filter(([x, y]) => p * x + s * y <= budget);
    const best = Math.max(...possible.map(([x, y]) => p * x + s * y));
    return q(
      `${shop.text(money(p), money(s))} A gift card has ${money(budget)}. Test these combinations: ${list
        .slice(0, 3)
        .map((c) => combination(shop, c))
        .join("; ")}; ${combination(shop, list[3])}.`,
      [
        ["Number of these combinations that the card can pay for", possible.length],
        ["Greatest cost of a combination that the card can pay for (dollars)", dollars(best)],
        ["Money that stays on the card after that purchase (dollars)", dollars(budget - best)],
      ],
      "Find the total cost of each combination. Then compare each total with the gift card.",
    );
  },
);

// ---------- 216: slope-intercept form ----------

const SLOPE_HINT =
  "Draw the line for the related equation first. Then examine the symbol and test one point.";
const slopeIntercept = rotate(
  1216,
  (r, kind) => {
    const s = SIGNS[kind(4)];
    const m = r.except(-5, 5, 0);
    const b = r.except(-9, 12, 0);
    const x = r.except(-3, 4, 0);
    return q(
      `Graph y ${s} ${rule(m, 1, b)} on paper. Give two points of the boundary line. Then describe the graph.`,
      [
        ["y-value of the boundary line at x = 0", b],
        [`y-value of the boundary line at x = ${num(x)}`, m * x + b],
        graphField(s),
      ],
      SLOPE_HINT,
    );
  },
  (r, kind) => {
    const s = SIGNS[kind(4)];
    const bottom = r.int(2, 5);
    let top = r.except(-7, 7, 0);
    while (gcd(top, bottom) > 1) top = r.except(-7, 7, 0);
    const b = r.int(-7, 7);
    const x = bottom * r.except(-2, 3, 0);
    return q(
      `Graph y ${s} ${rule(top, bottom, b)} on paper. Give two points of the boundary line. Then describe the graph.`,
      [
        ["y-value of the boundary line at x = 0", b],
        [`y-value of the boundary line at x = ${num(x)}`, (top * x) / bottom + b],
        graphField(s),
      ],
      SLOPE_HINT,
    );
  },
  (r, kind) => {
    const s = SIGNS[kind(4)];
    const m = r.except(-4, 5, 0);
    const b = r.except(-9, 9, 0);
    const x = r.except(-4, 6, 0);
    const edge = m * x + b;
    const y = edge + (solid(s) ? 0 : greater(s) ? 1 : -1);
    return q(
      `Graph y ${s} ${rule(m, 1, b)} on paper. Look at the points of the shaded region on the vertical line x = ${num(x)}.`,
      [
        ["Height of the boundary line at this x-value", edge],
        [`${greater(s) ? "Least" : "Greatest"} integer y in the shaded region at this x-value`, y],
        graphField(s),
      ],
      "Find the height of the boundary at the given x-value. Then examine if the boundary belongs to the region.",
    );
  },
  (r, kind) => {
    const type = kind(4);
    const s = SIGNS[type];
    const m = r.except(-5, 5, 0);
    const origin = kind(2, 1) === 1;
    const b = (origin === greater(s) ? -1 : 1) * r.int(1, 8);
    const options = ["Both points", "Only the origin", `Only (0, ${num(b)})`, "Neither point"];
    const x = r.except(-2, 3, 0);
    return q(
      `Graph y ${s} ${rule(m, 1, b)} on paper. Give one point of the boundary line. Then decide if the origin (0, 0) and the point (0, ${num(b)}) belong to the solution set.`,
      [
        [`y-value of the boundary line at x = ${num(x)}`, m * x + b],
        graphField(s),
        select(
          "Points that belong to the solution set",
          options[(origin ? 0 : 2) + (solid(s) ? 0 : 1)],
          options,
        ),
      ],
      "Find the position of each point: on the boundary line, above it or below it.",
    );
  },
);

// ---------- 217: graphs of constraints ----------

const continuousCosts: [text: (p: number, s: number) => string, total: string][] = [
  [
    (p, s) =>
      `Cable A costs $${p} per meter and cable B costs $${s} per meter. A buyer gets x meters of A and y meters of B.`,
    "The total cost in dollars",
  ],
  [
    (p, s) =>
      `Rice costs $${p} per kilogram and nuts cost $${s} per kilogram. A cook buys x kg of rice and y kg of nuts.`,
    "The total cost in dollars",
  ],
  [
    (p, s) =>
      `A runner trains for x hours at ${p} km per hour and for y hours at ${s} km per hour.`,
    "The total distance in kilometers",
  ],
  [
    (p, s) =>
      `Pump A adds ${p} liters per minute for x minutes. Pump B adds ${s} liters per minute for y minutes.`,
    "The total volume in liters",
  ],
];
const PHRASES: Record<Sign, string[]> = {
  "<": ["must be less than", "must stay below"],
  "≤": ["must be at most", "cannot be more than"],
  ">": ["must be more than", "must be greater than"],
  "≥": ["must be at least", "cannot be less than"],
};
/** A limit in words. A buyer needs a reason for a cost that must be large. */
const limitText = (total: string, phrase: string, s: Sign) =>
  greater(s) && total.startsWith("The total cost")
    ? `For a discount, the${total.slice(3)} ${phrase}`
    : `${total} ${phrase}`;
const intercepts =
  (signs: (kind: number) => Sign): Case =>
  (r, kind) => {
    const s = signs(kind(2));
    const [text, total] = r.pick(continuousCosts);
    const p = r.int(2, 9);
    const t = r.except(2, 9, p);
    const c = ((p * t) / gcd(p, t)) * r.pick(p * t > 30 ? [1, 2] : [2, 3, 4, 5]);
    const x = r.int(1, Math.max(1, c / p - 1));
    const y = Math.max(1, Math.round((c - p * x) / t) + r.int(-1, 1));
    return q(
      `${text(p, t)} ${limitText(total, r.pick(PHRASES[s]), s)} ${c}. Write an inequality and graph it for x ≥ 0 and y ≥ 0. Then test the pair ${point([x, y])}.`,
      [
        ["x-value of the boundary line on the x-axis", c / p],
        ["y-value of the boundary line on the y-axis", c / t],
        sideField(solid(s), !greater(s), "(0, 0)"),
        yes(`Is ${point([x, y])} in the solution set?`, holds(p * x + t * y, s, c)),
      ],
      "Write the total as a sum of two products. Use the intercepts to draw the boundary line, and test (0, 0).",
    );
  };
const constraints = rotate(
  217,
  intercepts((kind) => (kind ? "≤" : "<")),
  (r, kind) => {
    const s = SIGNS[kind(4)];
    const k = r.int(2, 8);
    const m = r.except(-6, 6, 0);
    const b = r.except(-6, 7, 0);
    const x = r.except(-2, 3, 0);
    return q(
      `Graph ${standard(-m * k, k)} ${s} ${num(k * b)} on paper. Give two points of the boundary line. Then describe the graph.`,
      [
        ["y-value of the boundary line at x = 0", b],
        [`y-value of the boundary line at x = ${num(x)}`, m * x + b],
        graphField(s),
      ],
      "Get y alone, or put each x-value in the related equation. Then select the shaded side with a test point.",
    );
  },
  intercepts((kind) => (kind ? "≥" : ">")),
  (r, kind) => {
    const s = SIGNS[kind(4)];
    const up = r.int(0, 1) === 1;
    const x = r.int(3, 9);
    const rate = r.int(2, 15);
    const start = up ? 5 * r.int(4, 30) : rate * x + 5 * r.int(2, 20);
    const words = greater(s)
      ? solid(s)
        ? "equal to or above"
        : "above"
      : solid(s)
        ? "equal to or below"
        : "below";
    const [thing, unit, time] = r.pick([
      ["The safe level of a tank", "cm", "minute"],
      ["The planned height of a drone", "m", "minute"],
      ["The planned value of a savings account", "dollars", "week"],
    ]);
    return q(
      `${thing} is ${start} ${unit} at x = 0 ${time}s. It ${up ? "increases" : "decreases"} by ${rate} ${unit} each ${time}. The measured value y must be ${words} this level. Write an inequality and graph it for x ≥ 0.`,
      [
        [`Boundary value at x = 0 (${unit})`, start],
        [`Boundary value at x = ${x} (${unit})`, start + (up ? rate : -rate) * x],
        graphField(s),
      ],
      "The value at x = 0 is the y-intercept of the boundary line. The change for each unit of time is the slope.",
    );
  },
);

// ---------- 218: horizontal and vertical boundaries ----------

const SIDES = [
  "Above the line",
  "Below the line",
  "To the left of the line",
  "To the right of the line",
];
const halfPlane = (vertical: boolean, s: Sign, edge: number): Field[] => [
  [`Number k in the boundary equation ${vertical ? "x" : "y"} = k`, edge],
  select("Type of the boundary line", solid(s) ? "Solid" : "Dashed", ["Solid", "Dashed"]),
  select("Shaded side", SIDES[(vertical ? 2 : 0) + (greater(s) === vertical ? 1 : 0)], SIDES),
];
const HALF_HINT =
  "Solve the inequality for the variable. All the points of the boundary line have this same coordinate.";
const oneVariable = rotate(
  218,
  (r, kind) => {
    const type = kind(4);
    const vertical = type > 1;
    const s = SIGNS[(type % 2) * 2 + kind(2, 1)];
    const k = r.int(2, 8);
    const edge = r.int(-8, 8);
    const b = r.except(-12, 12, 0);
    const left = sum([k, vertical ? "x" : "y"], [b, ""]);
    return q(
      `Graph ${left} ${s} ${num(k * edge + b)} in the coordinate plane. Describe the graph.`,
      halfPlane(vertical, s, edge),
      HALF_HINT,
    );
  },
  (r, kind) => {
    const type = kind(4);
    const vertical = type > 1;
    const s = SIGNS[(type % 2) * 2 + kind(2, 1)];
    const v = vertical ? "x" : "y";
    const bottom = r.int(2, 6);
    const edge = bottom * r.int(-4, 4);
    const b = r.except(-9, 9, 0);
    return q(
      `Graph (1/${bottom})${v} ${b < 0 ? "−" : "+"} ${Math.abs(b)} ${s} ${num(edge / bottom + b)} in the coordinate plane. Describe the graph.`,
      halfPlane(vertical, s, edge),
      HALF_HINT,
    );
  },
  (r, kind) => {
    const type = kind(4);
    const vertical = type > 1;
    const s = SIGNS[(type % 2) * 2 + kind(2, 1)];
    const v = vertical ? "x" : "y";
    const bottom = r.pick([3, 4, 5]);
    const top = r.pick(bottom === 4 ? [3, 5] : bottom === 3 ? [2, 4, 5] : [2, 3, 4]);
    const edge = r.int(-6, 7);
    // The constant makes the right side an integer.
    const right = Math.floor((top * edge) / bottom) + r.int(-3, 3);
    const constant = right * bottom - top * edge;
    const tail = constant
      ? ` ${constant < 0 ? "−" : "+"} ${ratio(Math.abs(constant), bottom)}`
      : "";
    return q(
      `Graph (${top}/${bottom})${v}${tail} ${s} ${num(right)} in the coordinate plane. Describe the graph.`,
      halfPlane(vertical, s, edge),
      `${HALF_HINT} You can multiply each term by ${bottom} first.`,
    );
  },
  (r, kind) => {
    const type = kind(4);
    const vertical = type > 1;
    const s = SIGNS[(type % 2) * 2 + kind(2, 1)];
    const k = r.int(2, 5);
    const b = r.except(-9, 9, 0);
    const edge = r.int(-15, 15) / k;
    const right = sum([k, vertical ? "x" : "y"], [b, ""]);
    return q(
      `Graph ${num(k * edge + b)} ${REVERSED[s]} ${right} in the coordinate plane. Describe the graph. ${FRACTION}`,
      halfPlane(vertical, s, edge),
      "Solve the inequality. Then write it again with the variable on the left side before you select the shaded side.",
    );
  },
);

// ---------- 219: model a constraint ----------

const DOMAINS = [
  "x and y are whole numbers",
  "x is a whole number; y is any number ≥ 0",
  "x is any number ≥ 0; y is a whole number",
  "x and y are any numbers ≥ 0",
];
type Model = { text: (p: string, s: string) => string; total: string; domain: number };
const MONEY_TOTAL = "The total cost";
const wholeModels: Model[] = [
  {
    text: (p, s) =>
      `Games cost ${p} each and apps cost ${s} each. A student buys x games and y apps.`,
    total: MONEY_TOTAL,
    domain: 0,
  },
  {
    text: (p, s) =>
      `Adult tickets cost ${p} and student tickets cost ${s}. A theater sells x adult tickets and y student tickets.`,
    total: "The total income",
    domain: 0,
  },
  {
    text: (p, s) => `A club sells x shirts for ${p} each and y hats for ${s} each.`,
    total: "The total income",
    domain: 0,
  },
];
const mixedModels: Model[] = [
  {
    text: (p, s) =>
      `A stand sells x boxes of donuts for ${p} per box and y gallons of cider for ${s} per gallon. It sells full boxes only. It sells any part of a gallon.`,
    total: "The total income",
    domain: 1,
  },
  {
    text: (p, s) =>
      `A farm sells x kilograms of apples for ${p} per kilogram and y jars of honey for ${s} per jar. The scale measures any mass. The farm sells full jars only.`,
    total: "The total income",
    domain: 2,
  },
  {
    text: (p, s) =>
      `A builder buys x hinges for ${p} each and y meters of wire for ${s} per meter. The shop cuts the wire at any length.`,
    total: MONEY_TOTAL,
    domain: 1,
  },
  {
    text: (p, s) =>
      `An artist buys x liters of paint for ${p} per liter and y brushes for ${s} each. A machine fills the container to any level.`,
    total: MONEY_TOTAL,
    domain: 2,
  },
];
const anyModels: Model[] = [
  {
    text: (p, s) =>
      `Cable A costs ${p} per meter and cable B costs ${s} per meter. A buyer gets x meters of A and y meters of B. The shop cuts cable at any length.`,
    total: MONEY_TOTAL,
    domain: 3,
  },
  {
    text: (p, s) =>
      `A market sells rice for ${p} per kilogram and nuts for ${s} per kilogram. A cook buys x kg of rice and y kg of nuts. The scale measures any mass.`,
    total: MONEY_TOTAL,
    domain: 3,
  },
  {
    text: (p, s) =>
      `A shop sells fabric for ${p} per meter and ribbon for ${s} per meter. A customer buys x meters of fabric and y meters of ribbon. The shop cuts them at any length.`,
    total: MONEY_TOTAL,
    domain: 3,
  },
];
const modelCase =
  (models: Model[]): Case =>
  (r, kind) => {
    const s = SIGNS[kind(4)];
    const model = models[kind(models.length, 1)];
    const p = 25 * r.int(5, 40);
    const t = 25 * r.int(5, 40);
    const limit = 5 * r.int(8, 60);
    return q(
      `${model.text(money(p), money(t))} ${limitText(model.total, r.pick(PHRASES[s]), s)} $${limit}. Write an inequality of the form ax + by ? c with a and b in dollars. Then state the values that x and y can have.`,
      [
        ["Coefficient a of x", dollars(p)],
        ["Coefficient b of y", dollars(t)],
        symbol("Symbol in the inequality", s),
        ["Number c on the right side (dollars)", limit],
        select("Possible values of x and y", DOMAINS[model.domain], DOMAINS),
      ],
      "Write one product for each type of item. Then ask if a part of each item is possible.",
    );
  };
const modelConstraint = rotate(
  219,
  modelCase(wholeModels),
  modelCase(mixedModels),
  modelCase(anyModels),
  (r, kind) => {
    const s = SIGNS[kind(4)];
    const up = kind(2, 1) === 1;
    const story = kind(3, 2);
    const words = {
      "<": "less than",
      "≤": "less than or equal to",
      ">": "more than",
      "≥": "more than or equal to",
    }[s];
    const count = kind(2, 3) === 1;
    const rate = [10 * r.int(40, 160), r.int(3, 25), r.int(2, 18)][story];
    const start = [100 * r.int(320, 560), 10 * r.int(40, 90), 10 * r.int(20, 60)][story];
    const show = (n: number) => n.toLocaleString("en-US");
    const change = up ? "increases" : "decreases";
    const text = [
      `The median family income in a town was $${show(start)} in 2006. It ${change} by $${show(rate)} each year. Let x be the number of years after 2006. Let y be the income of a family in dollars. This income is ${words} the median income.`,
      `The normal volume of a tank is ${start} liters at the start of a test. It ${change} by ${rate} liters each minute. Let x be the time in minutes after the start. Let y be the measured volume in liters. The measured volume is ${words} the normal volume.`,
      `A plan gives ${start} pages for a book club at the start of the year. The planned number ${change} by ${rate} pages each week. Let x be the time in weeks after the start. Let y be the number of pages that the club reads. This number is ${words} the planned number.`,
    ][story];
    const time = ["year", "minute", "week"][story];
    const domains = ["Any number ≥ 0", "Any real number", "Whole numbers only"];
    return q(
      `${text} ${count ? `The data give one value for the end of each full ${time} only.` : `The model includes each part of a ${time}.`} Write an inequality of the form y ? mx + b. Then state the values that x can have.`,
      [
        ["Coefficient m of x", up ? rate : -rate],
        ["Constant b", start],
        symbol("Symbol after y", s),
        select("Possible values of x", domains[count ? 2 : 0], domains),
      ],
      "The value at the start is the constant. The change for each unit of time is the coefficient of x.",
    );
  },
);

// ---------- 220: optimize a whole number ----------

const optimize = rotate(
  220,
  (r) => {
    const shop = r.pick(purchases);
    const name = r.pick(NAMES);
    const p = 25 * r.int(8, 26);
    const s = 25 * r.int(3, 9);
    const budget = 500 * r.int(6, 16);
    const n = Math.floor(budget / (p + s));
    return q(
      `${shop.text(money(p), money(s))} ${name} has ${money(budget)}. ${name} buys the same number of ${shop.x} and ${shop.y}. ${name} spends as much as possible.`,
      [
        [`Number of ${shop.x}`, n],
        ["Money left (dollars)", dollars(budget - n * (p + s))],
      ],
      "Use one variable for the two equal numbers. Then combine the two terms.",
    );
  },
  (r) => {
    const shop = r.pick(sales);
    const strict = r.int(0, 1) === 1;
    const p = 25 * r.int(8, 30);
    const s = 25 * r.int(5, 14);
    const x = r.int(6, 20);
    const goal = Math.ceil((p * x + s * r.int(9, 24)) / 500) * 500;
    const exact = (goal - p * x) / s;
    const y = strict ? Math.floor(exact) + 1 : Math.ceil(exact);
    return q(
      `${shop.text(money(p), money(s))} The total must be ${strict ? "more than" : "at least"} ${money(goal)}. The number of ${shop.x} is ${x}. Find the least possible number of ${shop.y}.`,
      [
        [`Least number of ${shop.y}`, y],
        ["Total for this number (dollars)", dollars(p * x + s * y)],
      ],
      "Subtract the known part from the total first. Then examine the whole numbers on each side of the endpoint.",
    );
  },
  (r) => {
    const shop = r.pick(purchases);
    const name = r.pick(NAMES);
    const k = r.int(2, 5);
    const p = 25 * r.int(8, 26);
    const s = 25 * r.int(2, 7);
    const budget = 500 * r.int(9, 20);
    const n = Math.floor(budget / (p + k * s));
    return q(
      `${shop.text(money(p), money(s))} ${name} has ${money(budget)}. ${name} buys ${k} ${shop.y} for each ${shop.one}. ${name} buys as many ${shop.x} as possible.`,
      [
        [`Greatest number of ${shop.x}`, n],
        [`Number of ${shop.y}`, k * n],
        ["Money left (dollars)", dollars(budget - n * (p + k * s))],
      ],
      "Write the two numbers of items with one variable. Then combine the two terms.",
    );
  },
  (r, kind) => {
    if (kind(2)) {
      const shop = r.pick(purchases);
      const p = 25 * r.int(9, 20);
      const s = 25 * r.int(3, 8);
      const budget = 500 * r.int(4, 10);
      const n = Math.floor(budget / s);
      return q(
        `${shop.text(money(p), money(s))} A class has ${money(budget)}. It can buy any mix of the two items, and it can buy items of one type only. Find the greatest possible total number of items.`,
        [
          ["Greatest total number of items", n],
          ["Money left (dollars)", dollars(budget - n * s)],
          ["Least cost of a mix with one more item (dollars)", dollars((n + 1) * s)],
        ],
        "Decide which item uses less money. A mix with only this item gives the greatest number.",
      );
    }
    const shop = r.pick(sales);
    const strict = r.int(0, 1) === 1;
    const s = 25 * r.int(5, 12);
    const p = s + 25 * r.int(1, 6);
    const goal = strict && r.int(0, 1) ? p * r.int(12, 40) : 500 * r.int(10, 30);
    const n = strict ? Math.floor(goal / p) + 1 : Math.ceil(goal / p);
    return q(
      `${shop.text(money(p), money(s))} The total must be ${strict ? "more than" : "at least"} ${money(goal)}. Any mix of the two items is possible. Find the least possible total number of items.`,
      [
        ["Least total number of items", n],
        [
          `Greatest possible total with ${n - 1 > 0 ? "one item fewer" : "no items"} (dollars)`,
          dollars((n - 1) * p),
        ],
      ],
      "Decide which item gives more money. Then examine the whole numbers on each side of the endpoint.",
    );
  },
);

// ---------- 221: standard form ----------

const STANDARD_HINT =
  "Get y alone. Move the x-term to the right side. Then divide each term by the coefficient of y.";
const slopeForm = (top: number, bottom: number, b: number, s: Sign): Field[] => [
  ["Slope of the boundary line", top / bottom],
  ["y-intercept of the boundary line", b],
  graphField(s),
];
const standardForm = rotate(
  221,
  (r, kind) => {
    const s = SIGNS[kind(4)];
    const k = r.int(2, 8);
    const m = r.except(-6, 6, 0);
    const b = r.except(-9, 9, 0);
    return q(
      `Graph ${standard(-m * k, k)} ${s} ${num(k * b)} on paper. Use the slope and the y-intercept of the boundary line. Describe the graph.`,
      slopeForm(m, 1, b, s),
      STANDARD_HINT,
    );
  },
  (r, kind) => {
    const s = SIGNS[kind(4)];
    const m = r.except(-9, 9, 0);
    const b = r.except(-12, 12, 0);
    const text = r.int(0, 1) ? sum([1, "y"], [-m, "x"]) : standard(-m, 1);
    return q(
      `Graph ${text} ${s} ${num(b)} on paper. Use the slope and the y-intercept of the boundary line. Describe the graph.`,
      slopeForm(m, 1, b, s),
      "Get y alone. Add or subtract the x-term on the two sides.",
    );
  },
  (r, kind) => {
    const s = SIGNS[kind(4)];
    const bottom = r.int(2, 5);
    let top = r.except(-7, 7, 0);
    while (gcd(top, bottom) > 1) top = r.except(-7, 7, 0);
    const k = r.int(1, 2);
    const b = r.except(-7, 7, 0);
    return q(
      `Graph ${standard(-top * k, bottom * k)} ${s} ${num(bottom * k * b)} on paper. Use the slope and the y-intercept of the boundary line. Describe the graph. ${FRACTION}`,
      slopeForm(top, bottom, b, s),
      STANDARD_HINT,
    );
  },
  (r, kind) => {
    const s = SIGNS[kind(4)];
    const a = r.except(-6, 8, 0);
    const b = r.int(2, 7);
    const x = r.except(-4, 5, 0);
    const edge = r.int(-6, 9);
    // In one half of the questions the boundary height is not an integer.
    const c = a * x + b * edge + (kind(2, 1) ? r.int(1, b - 1) : 0);
    const height = (c - a * x) / b;
    const y = greater(s)
      ? s === ">"
        ? Math.floor(height) + 1
        : Math.ceil(height)
      : s === "<"
        ? Math.ceil(height) - 1
        : Math.floor(height);
    return q(
      `Graph ${standard(a, b)} ${s} ${num(c)} on paper. Look at the points of the shaded region on the vertical line x = ${num(x)}. ${FRACTION}`,
      [
        ["Exact height of the boundary line at this x-value", height],
        [`${greater(s) ? "Least" : "Greatest"} integer y in the shaded region at this x-value`, y],
        graphField(s),
      ],
      "Put the x-value in the related equation to find the boundary height. Then examine the symbol.",
    );
  },
);

// ---------- 222: boundary type and test point ----------

const offLine = (r: Numbers, value: (p: Point) => number, c: number): Point => {
  const p: Point = [r.int(-5, 6), r.int(-5, 6)];
  return value(p) === c || (!p[0] && !p[1]) ? offLine(r, value, c) : p;
};
const TEST_HINT =
  "Examine the symbol to find the type of line. Then put the test point in the inequality. A true result tells you the side.";
const testPoint = rotate(
  222,
  (r, kind) => {
    const type = kind(4);
    const s = SIGNS[type];
    const a = r.except(-6, 6, 0);
    const b = r.except(-6, 6, 0);
    const value = ([x, y]: Point) => a * x + b * y;
    const c = r.except(-18, 24, 0);
    const p = r.int(0, 3) ? offLine(r, value, c) : ([0, 0] as Point);
    return q(
      `The line ${standard(a, b)} = ${num(c)} is the boundary of ${standard(a, b)} ${s} ${num(c)}. Use the test point ${point(p)} to complete the graph.`,
      [
        [`Value of ${standard(a, b)} at the test point`, value(p)],
        sideField(solid(s), holds(value(p), s, c), "the test point"),
      ],
      TEST_HINT,
    );
  },
  (r, kind) => {
    const s = SIGNS[kind(4)];
    const a = r.pick([1, 2, 3, -1, -2, -3]);
    const b = r.pick([1, 2, 3, -1, -2, -3]);
    const value = ([x, y]: Point) => a * x + b * y;
    const start: Point = [r.int(-2, 2), r.int(-2, 2)];
    const c = value(start);
    const g = gcd(a, b);
    const on = [-1, 0, 1].map((k): Point => [start[0] + (k * b) / g, start[1] - (k * a) / g]);
    const used = r.pick(on);
    let off = offLine(r, value, c);
    while (off[0] !== used[0] && off[1] !== used[1]) off = offLine(r, value, c);
    const options = [...on, off].sort((p, t) => p[0] - t[0] || p[1] - t[1]).map(point);
    return q(
      `You graph ${standard(a, b)} ${s} ${num(c)}. Three of the points ${options.slice(0, 3).join(", ")} and ${options[3]} are on the boundary line. Only one point can be the test point. Find it and use it.`,
      [
        select("Test point that you can use", point(off), options),
        [`Value of ${standard(a, b)} at this test point`, value(off)],
        sideField(solid(s), holds(value(off), s, c), "the test point"),
      ],
      "A point on the boundary line makes the two sides equal. It cannot select a side.",
    );
  },
  (r, kind) => {
    const s = SIGNS[kind(4)];
    const bottom = r.pick([1, 1, 2, 3]);
    const top = r.pick([-5, -4, -2, -1, 1, 2, 4, 5]);
    const b = r.except(-7, 7, 0);
    const x = bottom * r.int(-2, 3);
    const right = (top * x) / bottom + b;
    const y = x === 0 ? 0 : right + r.except(-5, 5, 0);
    return q(
      `The line y = ${rule(top, bottom, b)} is the boundary of y ${s} ${rule(top, bottom, b)}. Use the test point ${point([x, y])} to complete the graph.`,
      [
        ["Value of the right side at the test point", right],
        sideField(solid(s), holds(y, s, right), "the test point"),
      ],
      TEST_HINT,
    );
  },
  (r, kind) => {
    const s = SIGNS[kind(4)];
    const k = r.int(2, 5);
    const m = r.except(-3, 3, 0);
    const x = r.except(-3, 3, 0);
    const on: Point = [x, m * x];
    const off: Point = [r.except(-3, 3, 0, x), 0];
    off[1] = r.int(0, 1) ? on[1] : m * off[0] + r.except(-3, 3, 0);
    const options = r.int(0, 1) ? [[0, 0], on, off].map(point) : [off, [0, 0], on].map(point);
    return q(
      `You graph ${k}y ${s} ${sum([k * m, "x"])}. You can test ${options[0]}, ${options[1]} or ${options[2]}. Only one of these points is a valid test point. Find it and use it.`,
      [
        select("Test point that you can use", point(off), options),
        ["Value of the left side at this test point", k * off[1]],
        ["Value of the right side at this test point", k * m * off[0]],
        sideField(solid(s), holds(off[1], s, m * off[0]), "the test point"),
      ],
      "Put each point in the related equation. A point that makes the two sides equal is on the boundary line.",
    );
  },
);

// ---------- 223, 224, 227: numbers of solutions ----------

/** Kind 0: no solution. 1: one solution. 2: infinitely many solutions. */
const COUNTS = ["No solution", "One solution", "Infinitely many solutions"];
const CLASSES = ["Inconsistent", "Consistent and independent", "Consistent and dependent"];
const countField = (kind: number) => select("Number of solutions", COUNTS[kind], COUNTS);
const classField = (kind: number) => select("Classification of the system", CLASSES[kind], CLASSES);

type Slope = [top: number, bottom: number];
type Line = { top: number; bottom: number; b: number };
const SLOPES: Slope[] = [
  [1, 1],
  [2, 1],
  [3, 1],
  [4, 1],
  [5, 1],
  [-1, 1],
  [-2, 1],
  [-3, 1],
  [-4, 1],
  [1, 2],
  [3, 2],
  [-1, 2],
  [-3, 2],
  [2, 3],
  [-2, 3],
  [-1, 3],
  [4, 3],
  [3, 4],
  [-3, 4],
];
/** Two lines with this number of solutions. */
const twoLines = (r: Numbers, kind: number): [Line, Line] => {
  const [top, bottom] = r.pick(SLOPES);
  const b = r.except(-6, 7, 0);
  const first = { top, bottom, b };
  if (kind === 2) return [first, first];
  if (kind === 0) return [first, { top, bottom, b: r.pick([-b, r.except(-6, 7, 0, b)]) }];
  let other = r.pick(SLOPES);
  // The opposite slope or the reciprocal slope is a usual wrong comparison.
  if (r.int(0, 2) === 0) other = [-top, bottom];
  while (other[0] === top && other[1] === bottom) other = r.pick(SLOPES);
  return [first, { top: other[0], bottom: other[1], b: r.int(0, 2) ? r.except(-6, 7, 0) : b }];
};
const slopeText = (l: Line) => `y = ${rule(l.top, l.bottom, l.b)}`;
/** The coefficients [a, b, c] of ax + by = c after a multiplication by k. */
const coefficients = (l: Line, k: number) => [-l.top * k, l.bottom * k, l.bottom * l.b * k];
const standardText = (l: Line, k: number) => {
  const [a, b, c] = coefficients(l, k);
  return `${standard(a, b)} = ${num(c)}`;
};
const FACTORS = [1, 2, 3, -1, -2, -3];
const STRUCTURE_HINT =
  "Write the two equations in the same form. Compare the slopes first and then the y-intercepts.";

const countSolutions = rotate(
  227,
  (r, kind) => {
    const type = kind(3);
    const [first, second] = twoLines(r, type);
    return q(
      `Do not graph this system: ${slopeText(first)} and ${standardText(second, r.pick(FACTORS))}. Use the structure of the equations to find the number of solutions. ${FRACTION}`,
      [
        ["Slope of the second line", second.top / second.bottom],
        ["y-intercept of the second line", second.b],
        countField(type),
      ],
      STRUCTURE_HINT,
    );
  },
  (r, kind) => {
    const type = kind(3);
    const [first, second] = twoLines(r, type);
    const k = r.pick([1, 2, -1]);
    return q(
      `Do not graph this system: ${standardText(first, k)} and ${standardText(second, r.pick([3, 4, -2, -3]))}. Use the structure of the equations to find the number of solutions. ${FRACTION}`,
      [
        ["Slope of the first line", first.top / first.bottom],
        ["Slope of the second line", second.top / second.bottom],
        countField(type),
      ],
      "Write each equation in slope-intercept form. If the slopes are equal, compare the y-intercepts also.",
    );
  },
  (r, kind) => {
    const type = kind(3);
    const [first, second] = twoLines(r, type);
    const k = r.pick([2, 3, 4]) * second.bottom;
    const right = r.int(0, 1)
      ? sum([(k * second.top) / second.bottom, "x"], [k * second.b, ""])
      : sum([k * second.b, ""], [(k * second.top) / second.bottom, "x"]);
    return q(
      `Do not graph this system: ${slopeText(first)} and ${k}y = ${right}. Use the structure of the equations to find the number of solutions. ${FRACTION}`,
      [
        ["Slope of the second line", second.top / second.bottom],
        ["y-intercept of the second line", second.b],
        countField(type),
      ],
      "Divide each term of the second equation by the coefficient of y. Then compare the two equations.",
    );
  },
);

/** The part of the line through p that is inside the square from −5 to 5. */
const segment = ([px, py]: Point, [dx, dy]: Point): Point[] => {
  const limits = [
    dx ? [(-5 - px) / dx, (5 - px) / dx] : [],
    dy ? [(-5 - py) / dy, (5 - py) / dy] : [],
  ].filter((pair) => pair.length);
  const start = Math.max(...limits.map((pair) => Math.min(...pair)));
  const stop = Math.min(...limits.map((pair) => Math.max(...pair)));
  return [start, stop].map((t): Point => [round(px + t * dx, 5), round(py + t * dy, 5)]);
};
const DIRECTIONS: Point[] = [
  [1, 1],
  [1, -1],
  [1, 2],
  [1, -2],
  [2, 1],
  [2, -1],
  [1, 3],
  [1, 0],
];
/** Two integer points of the line that are not at the x-values of the answers. */
const namedPoints = ([px, py]: Point, [dx, dy]: Point, answers: number[]) =>
  [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5]
    .map((k): Point => [px + k * dx, py + k * dy])
    .filter(([x, y]) => Math.abs(x) <= 5 && Math.abs(y) <= 5 && !answers.includes(x))
    .slice(0, 2);
const systemGraph = (
  solidLine: [Point, Point],
  dashedLine: [Point, Point],
  answers: number[],
): Chart => {
  const through = (l: [Point, Point]) =>
    namedPoints(...l, answers)
      .map(point)
      .join(" and ");
  return {
    kind: "curve",
    points: segment(...solidLine),
    comparison: segment(...dashedLine),
    description: `A solid line through ${through(solidLine)}. A dashed line through ${through(dashedLine)}.`,
  };
};
/** Two lines with integer points inside the graph, and the step to the x-value for the student. */
const drawnLines = (r: Numbers, type: number): [Point, Point, Point, Point, number, number] => {
  const d = r.pick(DIRECTIONS);
  const e = type === 1 ? r.pick(DIRECTIONS.filter((o) => o !== d)) : d;
  const meet: Point = [r.int(-3, 3), r.int(-3, 3)];
  const shift = type === 0 ? r.except(-4, 4, 0) : 0;
  const back = type === 1 ? 0 : 1;
  const other: Point = [meet[0] - back * e[0], meet[1] + shift - back * e[1]];
  const step = r.pick([1, 2, 3, -1, -2, -3]);
  const y1 = meet[1] + (step * d[1]) / d[0];
  const y2 = meet[1] + shift + (step * e[1]) / e[0];
  const shown = [...meet, ...other, meet[0] + d[0], meet[1] + d[1], meet[0] + step, y1, y2];
  shown.push(other[0] + e[0], other[1] + e[1]);
  const clear = [d, e].every(
    (v, i) => namedPoints(i ? other : meet, v, [meet[0], meet[0] + step]).length === 2,
  );
  return clear && shown.every((v) => Number.isInteger(v) && Math.abs(v) <= 5)
    ? [meet, d, other, e, step, y2]
    : drawnLines(r, type);
};
const classify = rotate(
  223,
  (r, kind) => {
    const type = kind(3);
    const [first, second] = twoLines(r, type);
    return q(
      `Classify the system ${slopeText(first)} and ${standardText(second, r.pick(FACTORS))}. ${FRACTION}`,
      [
        ["Slope of the second line", second.top / second.bottom],
        ["y-intercept of the second line", second.b],
        countField(type),
        classField(type),
      ],
      "A consistent system has at least one solution. It is dependent if the two equations have the same graph.",
    );
  },
  (r, kind) => {
    const type = kind(3);
    const [meet, d, other, e, step, y2] = drawnLines(r, type);
    const x = num(meet[0] + step);
    return q(
      "The solid line and the dashed line are the graphs of the two equations of a system. If you see only one line, the two graphs have the same position. Read the graph and classify the system.",
      [
        [`y-value of the solid line at x = ${x}`, meet[1] + (step * d[1]) / d[0]],
        [`y-value of the dashed line at x = ${x}`, y2],
        countField(type),
        classField(type),
      ],
      "Look for the points that belong to the two lines. The lines continue outside the graph.",
      systemGraph([meet, d], [other, e], [meet[0], meet[0] + step]),
    );
  },
  (r, kind) => {
    const type = kind(3);
    const a = r.pick([1, 2, 3, 4, 5]);
    const b = r.except(-5, 5, 0, a);
    const c = r.except(-9, 12, 0);
    const k = r.pick([2, 3, 4, -2, -3]);
    const second =
      type === 2
        ? [k * a, k * b, k * c]
        : type === 0
          ? [k * a, k * b, k * c + r.except(-6, 6, 0)]
          : [k * a, r.pick([-k * b, k * b + r.except(-1, 1, 0)]), k * c];
    if (second[1] === 0) second[1] = -k * b;
    return q(
      `A system has the equations ${standard(a, b)} = ${num(c)} and ${standard(second[0], second[1])} = ${num(second[2])}. Multiply the first equation by ${num(k)}. Compare the result with the second equation. Then classify the system.`,
      [
        ["New coefficient of y in the first equation", k * b],
        ["New number on the right side of the first equation", k * c],
        countField(type),
        classField(type),
      ],
      "Equal left sides are possible with equal or different right sides. Think about the two graphs in each case.",
    );
  },
  (r, kind) => {
    const type = kind(3);
    const [first, second] = twoLines(r, type);
    const k = r.pick([1, 2, 3]) * first.bottom;
    const n = r.pick([1, 2, 3, -1, -2]);
    const [a, b, c] = coefficients(second, n);
    return q(
      `Classify the system ${sum([k, "y"])} = ${sum([(k * first.top) / first.bottom, "x"], [k * first.b, ""])} and ${sum([-a, "x"])} = ${sum([b, "y"], [-c, ""])}. ${FRACTION}`,
      [
        ["Slope of the first line", first.top / first.bottom],
        ["Slope of the second line", second.top / second.bottom],
        countField(type),
        classField(type),
      ],
      "Get y alone in each equation. If the slopes are equal, compare the y-intercepts also.",
    );
  },
);

const constructSystem = rotate(
  224,
  (r, kind) => {
    const type = kind(3);
    const { top, bottom, b } = twoLines(r, 0)[0];
    const lift = r.except(-5, 6, 0, -b);
    const extra = r.except(-3, 3, 0);
    const text = [
      `Make the system inconsistent. The second line must cross the y-axis ${Math.abs(lift)} ${Math.abs(lift) === 1 ? "unit" : "units"} ${lift > 0 ? "above" : "below"} the first line.`,
      `Make the system consistent and independent. The solution must be (0, ${num(b)}). The slope of the second line must be ${Math.abs(extra)} ${extra > 0 ? "more" : "less"} than the slope of the first line.`,
      "Make the system consistent and dependent.",
    ][type];
    const m = top / bottom + (type === 1 ? extra : 0);
    const c = b + (type === 0 ? lift : 0);
    // For a dependent system the second equation has another form.
    const k = r.int(2, 5);
    return type === 2
      ? q(
          `The first equation of a system is ${slopeText({ top, bottom, b })}. Write the second equation in the form ${k}y = ax + c. ${text} ${FRACTION}`,
          [
            ["Number a", k * m],
            ["Number c", k * b],
          ],
          "The two equations must have the same graph. Multiply each term of the first equation by the same number.",
        )
      : q(
          `The first equation of a system is ${slopeText({ top, bottom, b })}. Write the second equation in the form y = mx + c. ${text} ${FRACTION}`,
          [
            ["Slope m of the second line", m],
            ["y-intercept c of the second line", c],
          ],
          "Decide if the slopes must be equal or different. Then use the condition for the y-intercept.",
        );
  },
  (r, kind) => {
    const type = kind(3);
    const m = r.except(-6, 6, 0);
    const b = r.except(-7, 7, 0);
    const k = r.pick([2, 3, 4, 5]);
    const text = `The system has the equations ${slopeText({ top: m, bottom: 1, b })} and ax − ${k}y = c.`;
    if (type === 1) {
      const c = r.except(-12, 12, 0);
      const given = r.except(-3, 3, 0);
      return q(
        `${text} Make the system consistent and independent. The number c is ${num(c)}. One value of a is not possible. Find this value. Then find the slope of the second line for a = ${num(k * (m + given))}.`,
        [
          ["Value of a that is not possible", k * m],
          ["Slope of the second line for the given a", m + given],
        ],
        "Write the slope of the second line with a. The slopes must be different.",
      );
    }
    return q(
      type === 2
        ? `${text} Make the system consistent and dependent. Find a and c.`
        : `${text} Make the system inconsistent. Find a. Then find the one value of c that is not possible.`,
      [
        ["Value of a", k * m],
        [type === 2 ? "Value of c" : "Value of c that is not possible", -k * b],
      ],
      "Move the y-term in the first equation. Then multiply so that the coefficients of y are equal.",
    );
  },
  (r, kind) => {
    const type = kind(3);
    const a = r.except(-6, 7, 0);
    const b = r.except(-6, 7, 0);
    const c = r.except(-9, 12, 0);
    const k = r.pick([2, 3, 4, -2, -3]);
    const right = type === 2 ? k * c : k * c + r.except(-5, 5, 0);
    const middle = type === 1 ? k * b + r.except(-4, 4, 0) : k * b;
    return q(
      `The system has the equations ${standard(a, b)} = ${num(c)} and ${sum([k * a, "x"])} + ny = p. Find the values of n and p for a system with infinitely many solutions. Then examine the system with n = ${num(middle)} and p = ${num(right)}.`,
      [
        ["Value of n for infinitely many solutions", k * b],
        ["Value of p for infinitely many solutions", k * c],
        select(
          `Number of solutions with n = ${num(middle)} and p = ${num(right)}`,
          COUNTS[type],
          COUNTS,
        ),
      ],
      "Find the number that multiplies the first x-term to give the second x-term.",
    );
  },
  (r) => {
    const first = twoLines(r, 0)[0];
    const same = r.pick([2, 3, -2, -3]);
    const parallel = { ...first, b: r.pick([-first.b, r.except(-6, 7, 0, first.b)]) };
    const crossing = { ...first, top: -first.top };
    const [, third] = twoLines(r, 1);
    const last =
      third.top === first.top && third.bottom === first.bottom
        ? { ...third, top: third.top + third.bottom }
        : third;
    const equal = standardText(first, same);
    const inconsistent = standardText(parallel, r.pick([1, 2, -1]));
    const options = [
      equal,
      inconsistent,
      standardText(crossing, r.pick([1, 2, -1])),
      `y = ${rule(last.top, last.bottom, last.b)}`,
    ].sort();
    return q(
      `The first equation of a system is ${slopeText(first)}. Four equations are possible for the second equation: ${options.slice(0, 3).join("; ")}; ${options[3]}. Select an equation for an inconsistent system. Then select an equation for a consistent and dependent system.`,
      [
        select("Second equation for an inconsistent system", inconsistent, options),
        ["y-intercept of that second line", parallel.b],
        select("Second equation for a consistent and dependent system", equal, options),
      ],
      "Write each equation in slope-intercept form. Compare it with the first equation.",
    );
  },
);

/** The questions in the order of the skills. */
// ---------- IM2 8.5: standard form with each sign of the y coefficient ----------

const REVERSE_HINT =
  "Move the x-term first. Then divide by the coefficient of y. If you divide by a negative number, reverse the symbol.";
/** The question ax − cy (symbol) number, with the line y = (top/bottom)x + b. */
const negativeY =
  (fraction: boolean): Case =>
  (r, kind) => {
    const s = SIGNS[kind(4)];
    const bottom = fraction ? r.int(2, 5) : 1;
    let top = r.except(-7, 7, 0);
    while (gcd(top, bottom) > 1) top = r.except(-7, 7, 0);
    const k = fraction ? r.int(1, 2) : r.int(1, 6);
    const b = r.except(-8, 8, 0);
    return q(
      `Graph ${standard(top * k, -bottom * k)} ${s} ${num(-bottom * k * b)} on paper. First, get y alone. Then describe the graph.${fraction ? ` ${FRACTION}` : ""}`,
      [
        symbol("Symbol after you get y alone (y ? mx + b)", REVERSED[s]),
        ...slopeForm(top, bottom, b, REVERSED[s]),
      ],
      REVERSE_HINT,
    );
  };
const anyStandardForm = rotate(
  2851,
  negativeY(false),
  negativeY(true),
  (r, kind) => {
    const s = SIGNS[kind(4)];
    const a = r.except(-7, 7, 0);
    const b = -partner(r, a, 2, 6);
    const x = r.except(-4, 5, 0);
    const edge = r.int(-6, 8);
    const c = a * x + b * edge;
    return q(
      `Graph ${standard(a, b)} ${s} ${num(c)} on paper. Look at the vertical line x = ${num(x)}.`,
      [
        ["Height of the boundary line at this x-value", edge],
        symbol("Symbol after you get y alone (y ? mx + b)", REVERSED[s]),
        graphField(REVERSED[s]),
      ],
      REVERSE_HINT,
    );
  },
  (r, kind) => {
    // Two inequalities with the same line. Only the sign of the y coefficient is different.
    const s = SIGNS[kind(4)];
    const positive = kind(2, 1) === 1;
    const k = r.int(2, 6);
    const m = r.except(-5, 5, 0);
    const b = r.except(-8, 8, 0);
    const sign = positive ? 1 : -1;
    const after = positive ? s : REVERSED[s];
    return q(
      `Graph ${standard(-m * k * sign, k * sign)} ${s} ${num(k * b * sign)} on paper. Decide if you must reverse the symbol when you get y alone. Then describe the graph.`,
      [
        select("Reverse the symbol?", positive ? "No" : "Yes", ["Yes", "No"]),
        ...slopeForm(m, 1, b, after),
      ],
      REVERSE_HINT,
    );
  },
);

export const b29: SkillQuestions[] = [
  {
    id: "math.us-hs.skill.solve-two-sided-bounds-on-absolute-value-expressions",
    make: twoSided,
  },
  {
    id: "math.us-hs.skill.write-absolute-value-inequalities-from-symmetric-bounded-graphs",
    make: fromGraph(2209, false),
  },
  {
    id: "math.us-hs.skill.write-absolute-value-inequalities-from-symmetric-exterior-graphs",
    make: fromGraph(210, true),
  },
  {
    id: "math.us-hs.skill.analyze-a-continuous-bound-and-whether-an-endpoint-is-attain",
    make: continuousBound,
  },
  {
    id: "math.us-hs.skill.analyze-and-explain-errors-in-a-graph-of-a-two-variable-ineq",
    make: graphErrors,
  },
  {
    id: "math.us-hs.skill.check-whether-an-ordered-pair-satisfies-a-two-variable-inequ",
    make: checkPair,
  },
  {
    id: "math.us-hs.skill.construct-a-two-variable-linear-inequality-from-required-sol",
    make: constructInequality,
  },
  {
    id: "math.us-hs.skill.find-and-interpret-feasible-integer-solutions-to-one-context",
    make: integerSolutions,
  },
  {
    id: "math.us-hs.skill.graph-linear-inequalities-in-slope-intercept-form",
    make: slopeIntercept,
  },
  {
    id: "math.us-hs.skill.graph-linear-inequalities-in-two-variables-written-in-slope",
    make: constraints,
  },
  {
    id: "math.us-hs.skill.graph-one-variable-inequalities-as-horizontal-or-vertical-ha",
    make: oneVariable,
  },
  {
    id: "math.us-hs.skill.model-a-contextual-constraint-with-one-two-variable-linear-i",
    make: modelConstraint,
  },
  {
    id: "math.us-hs.skill.optimize-a-discrete-integer-quantity-under-one-contextual-li",
    make: optimize,
  },
  {
    id: "math.us-hs.skill.rewrite-and-graph-linear-inequalities-from-standard-form-wit",
    make: standardForm,
  },
  {
    id: "math.us-hs.skill.graph-linear-inequalities-from-standard-form",
    make: anyStandardForm,
  },
  {
    id: "math.us-hs.skill.use-boundary-inclusion-and-a-valid-test-point-to-select-a-so",
    make: testPoint,
  },
  {
    id: "math.us-hs.skill.classify-a-linear-system-by-its-solution-set",
    make: classify,
  },
  {
    id: "math.us-hs.skill.construct-systems-with-a-specified-number-of-solutions",
    make: constructSystem,
  },
  {
    id: "math.us-hs.skill.determine-the-number-of-solutions-from-equation-structure",
    make: countSolutions,
  },
];
