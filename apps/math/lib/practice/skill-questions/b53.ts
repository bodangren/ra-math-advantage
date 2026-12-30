import { graphInputs, q, round, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;

/** A list that is built at its first use. A server function has 64 MB, so only 240 rows stay. */
type Later<T> = () => T[];
const later = <T>(make: () => T[]): Later<T> => {
  let rows: T[] | undefined;
  return () => (rows ??= make().slice(0, 240));
};
const at = <T>(list: readonly T[] | Later<T>, i: number): T => {
  const rows = typeof list === "function" ? list() : list;
  return rows[i % rows.length];
};
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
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
type Pass = (...values: number[]) => boolean;
/** Each combination of one value from each list that passes the test, in a mixed order. */
const chosen = (lists: (readonly number[])[], pass: Pass = () => true) =>
  later(() =>
    mixed(
      lists
        .reduce<number[][]>(
          (rows, list) => rows.flatMap((row) => list.map((v) => [...row, v])),
          [[]],
        )
        .filter((row) => pass(...row)),
    ),
  );
/** Removes the binary error of a short decimal, and negative zero. */
const tidy = (x: number) => round(x, 9) + 0;
const isWhole = (x: number) => Math.abs(x - Math.round(x)) < 1e-9;
const num = (x: number) => String(tidy(x)).replace("-", "−");
const pt = (x: number, y: number) => `(${num(x)}, ${num(y)})`;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const sup = (n: number) => [...String(n)].map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]).join("");
/** A power such as x³. The exponent 1 is not shown. */
const pow = (name: string, n: number) => (n === 0 ? "" : n === 1 ? name : name + sup(n));
/** A sum such as 3x² − 2y. A coefficient of 1 is not shown. Zero terms are left out. */
const sum = (...terms: [coefficient: number, name: string][]) =>
  terms
    .map(([c, name]): [number, string] => [tidy(c), name])
    .filter(([c]) => c !== 0)
    .map(([c, name], i) => {
      const size = Math.abs(c) === 1 && name ? name : `${Math.abs(c)}${name}`;
      return i === 0 ? (c < 0 ? "−" : "") + size : (c < 0 ? " − " : " + ") + size;
    })
    .join("") || "0";
/** A polynomial. The first coefficient belongs to the highest power. */
const poly = (coefficients: number[], x = "x") =>
  sum(...coefficients.map((c, i): [number, string] => [c, pow(x, coefficients.length - 1 - i)]));
const value = (coefficients: number[], x: number) =>
  tidy(coefficients.reduce((total, c) => total * x + c, 0));
const product = (a: number[], b: number[]) => {
  const result = Array.from({ length: a.length + b.length - 1 }, () => 0);
  a.forEach((x, i) => b.forEach((y, j) => (result[i + j] += x * y)));
  return result.map(tidy);
};
const fromRoots = (k: number, ...roots: number[]) =>
  roots.reduce((p, r) => product(p, [1, -r]), [k]);
/** The real zeros where the polynomial changes its sign. */
const zeros = (p: number[], from = -10, to = 10) => {
  const found: number[] = [];
  const f = (x: number) => p.reduce((total, c) => total * x + c, 0);
  const steps = Math.round((to - from) * 16);
  for (let i = 0; i < steps; i++) {
    let left = from + i / 16 + 0.0113;
    let right = left + 1 / 16;
    const s = Math.sign(f(left));
    if (s === Math.sign(f(right))) continue;
    for (let k = 0; k < 50; k++) {
      const middle = (left + right) / 2;
      if (Math.sign(f(middle)) === s) left = middle;
      else right = middle;
    }
    found.push((left + right) / 2);
  }
  return found;
};
/** The rounded value is clear: the exact value is not close to a rounding tie. */
const clear = (x: number, places: number) => {
  const part = Math.abs(x) * 10 ** places;
  return Math.abs(part - Math.floor(part) - 0.5) > 0.08;
};
const pick = (label: string, options: string[], correct: string): Field => [
  label,
  correct,
  options,
];
const FRACTION = "You can enter a fraction such as −3/4.";
const list = (values: (number | string)[]) =>
  values.map((v) => (typeof v === "number" ? num(v) : v)).join(", ");
/** The list that starts at another place. */
const turn = <T>(list: T[], n: number) => list.map((_, i) => list[(i + n) % list.length]);
const NONZERO = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5];
const span = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

// ---------- 769: systems of two quadratic equations ----------

/** The second equation is the first equation minus d(x − r)(x − s). */
const twoParabolas = chosen(
  [
    [1, 2, -1, 3],
    [-3, 0, 1, 4],
    [-7, -4, 2, 5],
    [-3, -2, -1, 1, 2, 3],
    [-4, -2, -1, 0],
    [1, 2, 3, 5],
  ],
  (a, b, c, d, r, s) => {
    const second = [a - d, b + d * (r + s), c - d * r * s];
    return (
      a !== d &&
      Math.abs(second[1]) < 13 &&
      Math.abs(second[2]) < 25 &&
      second[2] !== 0 &&
      Math.abs(value([a, b, c], r)) < 60 &&
      Math.abs(value([a, b, c], s)) < 60
    );
  },
);
const parabolaPair = ([a, b, c, d, r, s]: number[]) => ({
  first: [a, b, c],
  second: [a - d, b + d * (r + s), c - d * r * s],
});
const bothPoints = (first: number[], r: number, s: number): Field[] => [
  ["Point with the smaller x: x-coordinate", r],
  ["Point with the smaller x: y-coordinate", value(first, r)],
  ["Point with the larger x: x-coordinate", s],
  ["Point with the larger x: y-coordinate", value(first, s)],
];
const surdRoots = chosen([[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5], span(-6, 5)], (B, C) => {
  const D = B * B - 4 * C;
  const half = Math.sqrt(Math.max(D, 0)) / 2;
  return D > 0 && !isWhole(Math.sqrt(D)) && clear(-B / 2 - half, 2) && clear(-B / 2 + half, 2);
});
const firstCurves = [
  [1, 2, 3],
  [-1, 4, 2],
  [2, -3, 1],
  [3, 1, -4],
  [-2, 5, 6],
  [1, -6, 2],
  [2, 1, -7],
];
/** The second curve so that first − second = d(x² + Bx + C). */
const partner = (first: number[], d: number, B: number, C: number) => [
  first[0] - d,
  first[1] - d * B,
  first[2] - d * C,
];
const gaps = (i: number, a: number) => [1, 2, -1, -2, 3].filter((d) => d !== a)[i % 4];

const twoQuadratics = rotate(
  (i) => {
    const row = at(twoParabolas, i);
    const { first, second } = parabolaPair(row);
    return q(
      `Solve the system y = ${poly(first)} and y = ${poly(second)}. Eliminate y first. Give both intersection points.`,
      bothPoints(first, row[4], row[5]),
      "Each expression equals y. Set the two expressions equal. Move all terms to one side.",
    );
  },
  (i) => {
    const row = at(twoParabolas, i + 180);
    const { first, second } = parabolaPair(row);
    return q(
      `Solve the system x = ${poly(first, "y")} and x = ${poly(second, "y")}. The two graphs open to the side. Give both intersection points.`,
      [
        ["Point with the smaller y: x-coordinate", value(first, row[4])],
        ["Point with the smaller y: y-coordinate", row[4]],
        ["Point with the larger y: x-coordinate", value(first, row[5])],
        ["Point with the larger y: y-coordinate", row[5]],
      ],
      "Each expression equals x. Set the two expressions equal and solve the quadratic equation for y. Then find x for each value of y.",
    );
  },
  (i) => {
    const row = at(twoParabolas, i + 90);
    const { first, second } = parabolaPair(row);
    const left = sum([first[0], "x²"], [first[1], "x"], [-1, "y"]);
    return q(
      `Solve the system ${left} = ${num(-first[2])} and y = ${poly(second)} algebraically. Give both solutions as ordered pairs.`,
      bothPoints(first, row[4], row[5]),
      "Put the expression for y from the second equation in the first equation. Use parentheses. Then collect the terms.",
    );
  },
  (i) => {
    const [B, C] = at(surdRoots, i);
    const first = at(firstCurves, i + 3);
    const second = partner(first, gaps(i + 1, first[0]), B, C);
    const half = Math.sqrt(B * B - 4 * C) / 2;
    return q(
      `Find where the graphs of y = ${poly(first)} and y = ${poly(second)} intersect. Give each x-coordinate to the nearest hundredth.`,
      [
        ["Smaller x-coordinate, to the nearest hundredth", round(-B / 2 - half)],
        ["Larger x-coordinate, to the nearest hundredth", round(-B / 2 + half)],
      ],
      "Set the two expressions equal and collect the terms. If the quadratic does not factor, use the Quadratic Formula.",
    );
  },
);

// ---------- 770: end behavior ----------

const ENDS = [
  "x → −∞: f(x) → ∞. x → ∞: f(x) → ∞.",
  "x → −∞: f(x) → −∞. x → ∞: f(x) → −∞.",
  "x → −∞: f(x) → −∞. x → ∞: f(x) → ∞.",
  "x → −∞: f(x) → ∞. x → ∞: f(x) → −∞.",
];
const endIndex = (a: number, n: number) => (n % 2 === 0 ? (a > 0 ? 0 : 1) : a > 0 ? 2 : 3);
const ends = (a: number, n: number, f = "f") =>
  pick(
    "End behavior",
    ENDS.map((s) => s.replaceAll("f(x)", `${f}(x)`)),
    ENDS[endIndex(a, n)].replaceAll("f(x)", `${f}(x)`),
  );
/** The sign and the parity change so that the four end behaviors come equally often. */
const signOf = (i: number) => (i % 2 === 0 ? 1 : -1);
const parityOf = (i: number) => Math.floor(i / 2) % 2;
/** Gives the terms in an order that does not start with the highest power. */
const scrambled = (terms: [number, string][], i: number) => {
  const start = 1 + (i % (terms.length - 1));
  return sum(...terms.map((_, k) => terms[(k + start) % terms.length]));
};
const lowerTerms = chosen([
  [-9, -6, 4, 7, 12],
  [-8, -3, 5, 10],
  [-11, -2, 3, 6],
]);
const factorPairs = chosen([
  [1, 2, 3],
  [1, 2, 4, 5],
  [1, 3, 4, 5],
  [1, 2, 3, 7],
]);

const endBehavior = rotate(
  (i) => {
    const n = 4 + parityOf(i) + 2 * (Math.floor(i / 4) % 2);
    const a = signOf(i) * (2 + (Math.floor(i / 4) % 5));
    const [b, c, d] = at(lowerTerms, i);
    const text = scrambled(
      [
        [a, pow("x", n)],
        [b, pow("x", n - 1)],
        [c, pow("x", n - 3)],
        [d, ""],
      ],
      i,
    );
    return q(
      `Look at the polynomial function f(x) = ${text}. Find the degree and the leading coefficient. Then describe both ends of the graph.`,
      [["Degree", n], ["Leading coefficient", a], ends(a, n)],
      "Find the term with the highest power of x. Its exponent and its coefficient decide the direction of each end.",
    );
  },
  (i) => {
    const [k, r, s] = at(factorPairs, i);
    const j = i + 1;
    const [m, n] = [
      [1, 1],
      [2, 1],
      [3, 1],
      [2, 3],
      [2, 2],
      [1, 4],
    ].filter(([u, v]) => (u + v) % 2 === parityOf(j))[Math.floor(j / 4) % 3];
    const a = signOf(j) * (k + 1);
    const power = (inside: string, e: number) => `(${inside})${e === 1 ? "" : sup(e)}`;
    return q(
      `The function is f(x) = ${num(a)}${power(`x − ${r}`, m)}${power(`x + ${s}`, n)}. Find its leading term without a full expansion. Then describe both ends of the graph.`,
      [["Degree", m + n], ["Leading coefficient", a], ends(a, m + n)],
      "Take the term with the highest power from each factor. Multiply these terms.",
    );
  },
  (i) => {
    const [p, r, s, t] = at(factorPairs, i + 40);
    const j = i + 2;
    const degree = [2, 3, 4, 5].filter((n) => n % 2 === parityOf(j))[Math.floor(j / 4) % 2];
    const a = r + 1;
    const c = p + 1;
    // The factors are (s − ax) and (t ± cx^(degree − 1)).
    const plus = signOf(j) < 0;
    return q(
      `Find the leading term of f(x) = (${s} − ${a}x)(${t} ${plus ? "+" : "−"} ${c}${pow("x", degree - 1)}). Use it to describe both ends of the graph.`,
      [
        ["Degree", degree],
        ["Leading coefficient", plus ? -a * c : a * c],
        ends(plus ? -1 : 1, degree),
      ],
      "The highest power is not the first term in each factor. Multiply the two terms that have the highest powers.",
    );
  },
  (i) => {
    const j = i + 3;
    const low = 2 + (Math.floor(i / 4) % 4);
    const n = low + ((low + parityOf(j)) % 2);
    const size = 2 + (i % 7);
    const a = signOf(j) * size;
    const [left, right] = [
      ["∞", "∞"],
      ["−∞", "−∞"],
      ["−∞", "∞"],
      ["∞", "−∞"],
    ][endIndex(a, n)];
    return q(
      `The leading term of a polynomial function f is axⁿ. The value of a is ${size} or −${size}. The value of n is ${low} or ${low + 1}. As x → −∞, f(x) → ${left}. As x → ∞, f(x) → ${right}. Find a and n. Then find the end behavior of g(x) = −f(x).`,
      [["Value of a", a], ["Value of n", n], ends(-a, n, "g")],
      "First decide if the two ends go in the same direction. Then use the right end to find the sign of a.",
    );
  },
);

// ---------- 771: graphs of polynomial functions ----------

const SHAPES = [
  "Both ends go up",
  "Both ends go down",
  "The left end goes down and the right end goes up",
  "The left end goes up and the right end goes down",
];
const shape = (a: number, n: number, label = "Ends of the graph") =>
  pick(label, SHAPES, SHAPES[endIndex(a, n)]);
const inside = (r: number) => (r === 0 ? "x" : `(x ${r > 0 ? "−" : "+"} ${Math.abs(r)})`);
const lead = (a: number) => (a === 1 ? "" : a === -1 ? "−" : num(a));
const touching = chosen([[1, 2, 3], NONZERO, NONZERO], (_, r, s) => r !== s);
const triples = chosen(
  [
    [-5, -4, -3, -2],
    [-1, 0, 1],
    [2, 3, 4, 5],
    [1, 2, 3],
  ],
  (r, s, t, k) => Math.abs(k * r * s * t) < 90,
);
const polynomialGraphs = rotate(
  (i) => {
    const [size, r, s] = at(touching, i);
    const a = signOf(i) * size;
    const [S, R] = [num(s), num(r)];
    // The graph touches the x-axis at r, so f(r) = 0 is not above the axis.
    const right = r > s ? `${S} < x < ${R} and x > ${R}` : `x > ${S}`;
    const left = r < s ? `x < ${R} and ${R} < x < ${S}` : `x < ${S}`;
    return q(
      `Sketch P(x) = ${lead(a)}${inside(r)}²${inside(s)}. Find the key features for your graph.`,
      [
        ["y-intercept (y-coordinate)", -a * r * r * s],
        ["x-coordinate where the graph touches the x-axis and turns back", r],
        ["x-coordinate where the graph crosses the x-axis", s],
        shape(a, 3),
        pick(
          "The graph is above the x-axis for",
          turn([right, left, `x > ${R}`, `x < ${R}`], i),
          a > 0 ? right : left,
        ),
      ],
      "Find the zeros from the factors. Look at the exponent of each factor. Then use x = 0 and the leading term.",
    );
  },
  (i) => {
    const [r, s, t, k] = at(triples, i);
    const a = signOf(i + 1) * k;
    const [R, S, T] = [r, s, t].map(num);
    const above = `${R} < x < ${S} and x > ${T}`;
    const below = `x < ${R} and ${S} < x < ${T}`;
    return q(
      `Sketch f(x) = ${lead(a)}${[s, r, t].map(inside).join("")}. Use the intercepts and the ends. Then find where the graph is above the x-axis.`,
      [
        ["Smallest zero", r],
        ["Middle zero", s],
        ["Largest zero", t],
        [`f(${num(t + 1)})`, value(fromRoots(a, r, s, t), t + 1)],
        shape(a, 3),
        pick(
          "The graph is above the x-axis for",
          [above, below, `x < ${R} and x > ${T}`, `${R} < x < ${T}`],
          a > 0 ? above : below,
        ),
      ],
      "Mark the zeros on the x-axis. They divide the axis into parts. Find the sign of f(x) in each part.",
    );
  },
);

// ---------- 772: power functions ----------

/** The coefficient top/bottom as text. */
const coefficient = (top: number, bottom: number) =>
  bottom === 1 ? lead(top) : `${top < 0 ? "−" : ""}(${Math.abs(top)}/${bottom})`;
const powerCoefficients = [
  [1, 2],
  [3, 2],
  [2, 1],
  [1, 4],
  [3, 4],
  [5, 2],
  [3, 1],
];
const FALLS = [
  "Only for x < 0",
  "Only for x > 0",
  "For all real numbers",
  "The function never decreases",
];
const falls = (a: number, n: number) =>
  pick("Where f decreases", FALLS, n % 2 ? FALLS[a > 0 ? 3 : 2] : FALLS[a > 0 ? 0 : 1]);
const powerFunctions = rotate(
  (i) => {
    const [top, bottom] = at(powerCoefficients, i);
    // Even with a > 0, even with a < 0, odd: each range comes equally often.
    const kind = i % 3;
    const n = kind === 2 ? 3 + 2 * (Math.floor(i / 6) % 2) : 2 + 2 * (Math.floor(i / 3) % 2);
    const a = ((kind === 1 || (kind === 2 && i % 2 === 1) ? -1 : 1) * top) / bottom;
    const xs = [-2, -1, 1, 2];
    const ys = xs.map((x) => a * x ** n);
    return q(
      `Make a table for the graph of y = ${coefficient(Math.sign(a) * top, bottom)}${pow("x", n)}. The app plots each point that you calculate. Then describe the graph of f(x) = y. ${FRACTION}`,
      [...xs.map((x, k): Field => [`y for x = ${num(x)}`, ys[k]]), ends(a, n), falls(a, n)],
      "Calculate the power first. Then multiply by the coefficient. Look at the two ends of the graph.",
      graphInputs(xs, ys, "The plane shows the points from your table."),
    );
  },
  (i) => {
    const j = i + 1;
    const n = 4 + parityOf(j) - 2 * (Math.floor(i / 4) % 2);
    const [top, bottom] = at(powerCoefficients, i + 2);
    const a = (signOf(j) * top) / bottom;
    const c = 2 + (i % 3);
    return q(
      `Graph f(x) = ${coefficient(signOf(j) * top, bottom)}${pow("x", n)}. Use one point on each side of the y-axis and the two ends. ${FRACTION}`,
      [[`f(−${c})`, a * (-c) ** n], [`f(${c})`, a * c ** n], ends(a, n), falls(a, n)],
      "Compare the heights of the two points and the origin. Then use the exponent and the sign of the coefficient.",
    );
  },
  (i) => {
    const j = i + 2;
    const n = 2 + parityOf(j) + 2 * (Math.floor(i / 4) % 2);
    const a = signOf(j) * [3, 0.5, 1, 2, 5, 1.5, 4][i % 7];
    return q(
      `The graph of f(x) = axⁿ passes through ${pt(1, a)} and ${pt(2, a * 2 ** n)}. The exponent n is a positive integer. Find a and n. Then describe the graph.`,
      [["Value of a", a], ["Value of n", n], [`f(−2)`, a * (-2) ** n], ends(a, n), falls(a, n)],
      "Put x = 1 in the rule. This gives a. Then use the second point to find the power of 2.",
    );
  },
);

// ---------- 774: approximate zeros ----------

/** Polynomials with a zero in each unit interval that is clear to the nearest tenth. */
const nearTenth = (p: number[]) => zeros(p, -5, 5).every((z) => clear(z, 1) && !isWhole(z * 10));
const tenthCubics = chosen(
  [
    [1, 2, -1],
    [-3, -1, 0, 2],
    [-4, 0, 1, 3],
    [-9, -7, -5, 4, 6, 8],
  ],
  (...p) => zeros(p).length === 1 && Math.abs(zeros(p)[0]) < 4 && nearTenth(p),
);
const tenthQuadratics = chosen(
  [
    [1, 2, -1],
    [-3, -2, -1, 0, 1, 3],
    [-8, -7, -6, -5, -3, 5, 7],
  ],
  (...p) => zeros(p).length === 2 && Math.abs(zeros(p)[0]) < 4.5 && nearTenth(p),
);
const tenthQuartics = chosen(
  [
    [1, -1],
    [-3, -1, 1, 2],
    [-2, 0, 3],
    [-7, -5, -4, 3, 6],
  ],
  (a, b, c, d) => {
    const p = [a, 0, b, c, d];
    const z = zeros(p);
    return z.length === 2 && z[0] < 0 && z[1] > 0 && Math.abs(z[0]) < 4 && nearTenth(p);
  },
);
const approximateZeros = rotate(
  (i) => {
    const p = i % 2 ? at(tenthCubics, i) : at(tenthQuadratics, i);
    const z = Math.max(...zeros(p));
    const left = Math.floor(z * 10) / 10;
    const right = tidy(left + 0.1);
    const whole = Math.floor(z);
    return q(
      `Graph f(x) = ${poly(p)} for ${num(whole)} ≤ x ≤ ${num(whole + 1)}. Include the points at x = ${num(left)} and x = ${num(right)}. Do not round these two values. Use the graph to estimate the zero in this interval. You can use a calculator.`,
      [
        [`f(${num(left)})`, value(p, left)],
        [`f(${num(right)})`, value(p, right)],
        ["Zero, to the nearest tenth", round(z, 1) + 0],
      ],
      "Calculate the heights of the two points. The graph crosses the x-axis between them. Decide which point is nearer to the crossing.",
    );
  },
  (i) => {
    const p = at(tenthCubics, i + 40);
    const z = zeros(p)[0];
    const left = Math.floor(z * 10) / 10;
    return q(
      `The function f(x) = ${poly(p)} has one real zero. Use a table or a graphing calculator to find it. First find two consecutive integers with opposite signs of f(x). Then use steps of 0.1 between them.`,
      [
        ["Smaller of the two consecutive integers", Math.floor(z)],
        ["Smaller of the two consecutive tenths around the zero", tidy(left)],
        ["Zero, to the nearest tenth", round(z, 1) + 0],
      ],
      "Calculate f(x) at integers until the sign changes. Then calculate f(x) at the tenths between these integers.",
    );
  },
  (i) => {
    const [a, b, c, d] = i % 2 ? at(tenthQuartics, i) : [];
    const p = i % 2 ? [a, 0, b, c, d] : at(tenthQuadratics, i + 50);
    const [first, last] = zeros(p);
    return q(
      `Graph f(x) = ${poly(p)} with a table or a graphing calculator. The graph crosses the x-axis two times. Estimate both zeros to the nearest tenth.`,
      [
        ["Smaller zero, to the nearest tenth", round(first, 1) + 0],
        ["Larger zero, to the nearest tenth", round(last, 1) + 0],
      ],
      "Find the integer intervals where f(x) changes its sign. Then calculate f(x) at tenths in each interval.",
    );
  },
);

// ---------- 775: extrema ----------

const exactCubics = chosen(
  [
    [-3, -2, -1, 0, 1],
    [2, 3, 4],
    [-6, -2, 1, 4, 7],
    [1, -1],
  ],
  (p, gap) => p !== 0 || gap !== 4,
);
/** a(x − p)(x − s) times 3 or 6 is the slope, so the turning points are at the integers p and s. */
const turningCubic = ([p, gap, c, d]: number[]) => {
  const s = p + gap;
  const k = gap % 2 ? d * 2 : d;
  return [k, (-3 * k * (p + s)) / 2, 3 * k * p * s, c];
};
const peaks = (ys: number[], direction: number) =>
  ys
    .map((_, k) => k)
    .filter(
      (k) =>
        k > 0 &&
        k < ys.length - 1 &&
        direction * (ys[k] - ys[k - 1]) > 0 &&
        direction * (ys[k] - ys[k + 1]) > 0,
    );
const estimateCubics = chosen(
  [
    [1, -1, 2],
    [-4, -2, -1, 1, 3, 4],
    [-8, -7, -5, -4, -2],
    [-4, -1, 2, 5],
  ],
  (a, b, c, d) => {
    const k = Math.sign(a) * c;
    const ys = span(-3, 3).map((x) => value([a, b, k, d], x));
    const top = peaks(ys, 1);
    const low = peaks(ys, -1);
    if (top.length !== 1 || low.length !== 1) return false;
    const D = Math.sqrt(b * b - 3 * a * k);
    const [u, v] = [(-b - D) / (3 * a), (-b + D) / (3 * a)];
    const near = [top[0] - 3, low[0] - 3];
    return (
      !isWhole(u) &&
      !isWhole(v) &&
      near.includes(Math.round(u)) &&
      near.includes(Math.round(v)) &&
      clear(u, 0) &&
      clear(v, 0)
    );
  },
);
const EXTREMA = [
  "Absolute maximum",
  "Absolute minimum",
  "Relative maximum, but not absolute",
  "Relative minimum, but not absolute",
  "Not an extremum",
];
const unevenTurns = [
  [1, 2],
  [1, 3],
  [2, 1],
  [3, 1],
  [2, 3],
];
const boxes = chosen([span(8, 24), span(12, 36)], (w, l) => {
  if (l < w) return false;
  const volumes = span(0, Math.floor(w / 2)).map((x) => x * (w - 2 * x) * (l - 2 * x));
  const best = Math.max(...volumes);
  return volumes.filter((v) => v === best).length === 1 && best < 2000;
});

const extrema = rotate(
  (i) => {
    const row = at(exactCubics, i);
    const p = turningCubic(row);
    const [m, s] = [row[0], row[0] + row[1]];
    const [top, low] = row[3] > 0 ? [m, s] : [s, m];
    const points = Array.from({ length: 81 }, (_, k): [number, number] => {
      const x = round(m - 1 + ((row[1] + 2) * k) / 80, 4);
      return [x, value(p, x)];
    });
    // The description uses points between the integers, so that it does not name a turning point.
    const between = span(m - 1, s)
      .map((x) => pt(x + 0.5, round(value(p, x + 0.5), 2)))
      .join(", ");
    return q(
      `The graph shows f(x) = ${poly(p)}. Its turning points have integer x-coordinates. Read these x-coordinates from the graph. Then use the rule to find each height.`,
      [
        ["x-coordinate of the relative maximum", top],
        ["Relative maximum value", value(p, top)],
        ["x-coordinate of the relative minimum", low],
        ["Relative minimum value", value(p, low)],
      ],
      "At a relative maximum, the curve changes from up to down. At a relative minimum, it changes from down to up.",
      {
        kind: "curve",
        points,
        description: `One smooth curve. It goes through ${between}. Each end continues in the same direction outside the window.`,
      },
    );
  },
  (i) => {
    const [a, b, c, d] = at(estimateCubics, i);
    const p = [a, b, Math.sign(a) * c, d];
    const ys = span(-3, 3).map((x) => value(p, x));
    const [top, low] = [peaks(ys, 1)[0], peaks(ys, -1)[0]];
    return q(
      `Make a table for f(x) = ${poly(p)} at each integer from −3 to 3. Sketch the graph. Use the table to estimate where the relative extrema occur.`,
      [
        ["Integer nearest to the relative maximum", top - 3],
        ["f(x) at the integer nearest to the maximum", ys[top]],
        ["Integer nearest to the relative minimum", low - 3],
        ["f(x) at the integer nearest to the minimum", ys[low]],
      ],
      "Calculate all seven values. Look for a value that is larger than the values on both sides. Then look for a value that is smaller.",
    );
  },
  (i) => {
    const c = [-12, -5, -2, 3, 6, 9, 4][i % 7];
    if (i % 3 === 1) {
      // The turning points are at −l, 0 and r. The one that is farther from 0 is absolute.
      const j = Math.floor(i / 3);
      const [l, r] = at(unevenTurns, j);
      const sign = signOf(j);
      const p = [3 * sign, 4 * sign * (l - r), -6 * sign * l * r, 0, c];
      const kind = (absolute: boolean) => EXTREMA[(absolute ? 0 : 2) + (sign > 0 ? 1 : 0)];
      return q(
        `Make a table for f(x) = ${poly(p)} at x = ${list([-l - 1, -l, 0, r, r + 1])}. Sketch the graph with its ends. The graph has three turning points. Each one is in the table. Decide what occurs at x = ${num(-l)} and at x = ${r}.`,
        [
          [`f(${num(-l)})`, value(p, -l)],
          [`f(${r})`, value(p, r)],
          pick(`At x = ${num(-l)}, f has`, EXTREMA, kind(l > r)),
          pick(`At x = ${r}, f has`, EXTREMA, kind(r > l)),
        ],
        "Compare each value with its neighbors. For an absolute extremum, also look at the direction of both ends.",
      );
    }
    const m = 1 + (Math.floor(i / 3) % 3);
    const k = [1, -1, 1, 2, -2, -1][i % 6];
    const single = i % 3 === 2;
    const b = (single ? 1 : -1) * 2 * m * m * k;
    const x0 = single ? (k > 0 ? 1 : 0) : k > 0 ? 2 : 3;
    const xm = single ? 4 : k > 0 ? 1 : 0;
    return q(
      `Make a table for f(x) = ${poly([k, 0, b, 0, c])} at x = ${list([-m - 1, -m, 0, m, m + 1])}. Sketch the graph with its ends. ${single ? "The graph has one turning point." : "The graph has three turning points. Each one is in the table."} Decide what occurs at x = 0 and at x = ${m}.`,
      [
        ["f(0)", c],
        [`f(${m})`, value([k, 0, b, 0, c], m)],
        pick("At x = 0, f has", EXTREMA, EXTREMA[x0]),
        pick(`At x = ${m}, f has`, EXTREMA, EXTREMA[xm]),
      ],
      "Compare each value with its neighbors. For an absolute extremum, also look at the direction of both ends.",
    );
  },
  (i) => {
    const [w, l] = at(boxes, i);
    const volume = (x: number) => x * (w - 2 * x) * (l - 2 * x);
    const xs = span(1, Math.ceil(w / 2) - 1);
    const best = xs.reduce((a, b) => (volume(b) > volume(a) ? b : a));
    return q(
      `A sheet of card is ${l} cm long and ${w} cm wide. You cut a square with side x cm from each corner and fold the sides up. The open box has the volume V(x) = x(${l} − 2x)(${w} − 2x) cubic centimeters. Make a table for the whole numbers x from 1 to ${xs.length}. Use it to estimate the relative maximum.`,
      [
        ["Whole number x with the largest volume (cm)", best],
        ["Largest volume in the table (cm³)", volume(best)],
        [`V(${best === 1 ? 2 : best - 1}) (cm³)`, volume(best === 1 ? 2 : best - 1)],
      ],
      "Calculate the three factors for each x and multiply them. Continue until the volume becomes smaller.",
    );
  },
);

// ---------- 776: location principle ----------

const signChanges = (ys: number[]) => ys.slice(1).flatMap((y, k) => (y * ys[k] < 0 ? [k] : []));
const tableValues = (a: number, b: number, c: number, d: number) =>
  span(-3, 4).map((x) => value([0.5 * a, 0, 0.5 * b, c, d], x));
const signTables = [1, 2, 3, 4].map((count) =>
  chosen(
    [
      [1, -1, 0],
      [-9, -7, -5, -3, 3, 5],
      [-6, -2, 0, 3, 5],
      [-8, -3, 2, 4, 7, 10],
    ],
    (a, b, c, d) => {
      const cubic = a === 0;
      const ys = cubic ? span(-3, 4).map((x) => value([1, c, b, d], x)) : tableValues(a, b, c, d);
      return (
        ys.every((y) => y !== 0 && Math.abs(y) < 90 && isWhole(y)) &&
        signChanges(ys).length === count
      );
    },
  ),
);
const DECISIONS = [
  "A zero must exist: f is continuous and the signs are opposite",
  "The test does not decide: f is continuous, but the signs are the same",
  "The test does not apply: f is not continuous on the interval",
];
const testedCubics = [-1, 1].map((sign) =>
  chosen(
    [
      [1, -1, 2],
      [-5, -3, 1, 4],
      [-6, -2, 3, 7],
      [-3, -2, 0, 1, 2],
    ],
    (a, c, d, n) => {
      const y = value([a, 0, c, d], n) * value([a, 0, c, d], n + 1);
      return y * sign > 0;
    },
  ),
);
const breaks = chosen([
  [-3, -2, 1, 2, 4, 5],
  [2, 3, 4],
  [12, -12, 24, -24],
]);
const STATES = [
  "f has at least one zero there",
  "f has no zero there",
  "The two values do not decide if f has a zero there",
];
const patterns = [
  [1, -1, -1, 1, 1],
  [-1, -1, 1, 1, -1],
  [1, 1, -1, 1, -1],
  [-1, 1, 1, 1, -1],
  [-1, 1, -1, -1, 1],
  [1, -1, -1, -1, -1],
  [-1, -1, -1, 1, -1],
];
const irrational = later(() =>
  chosen(
    [
      [1, -1, 2, -2],
      [-3, -1, 0, 1, 2, 4],
      [-6, -5, -3, 1],
      [-4, -1, 1, 3],
    ],
    (...p) => {
      const ys = span(-5, 5).map((x) => value(p, x));
      const z = zeros(p);
      return (
        z.length === 3 &&
        z.every((r) => Math.abs(r) < 5) &&
        ys.every((y) => y !== 0) &&
        signChanges(ys).length === 3
      );
    },
  )(),
);

const locateZero = rotate(
  (i) => {
    const count = [2, 3, 1, 4][i % 4];
    const [a, b, c, d] = at(signTables[count - 1], Math.floor(i / 4) * 3 + i);
    const xs = span(-3, 4);
    const ys = a === 0 ? xs.map((x) => value([1, c, b, d], x)) : tableValues(a, b, c, d);
    const found = signChanges(ys);
    return q(
      `The table shows values of a polynomial function f. x: ${list(xs)}. f(x): ${list(ys)}. Use the signs to locate real zeros between consecutive integers.`,
      [
        ["Number of consecutive integer intervals that must contain a zero", found.length],
        ["Left end of the first of these intervals", xs[found[0]]],
        ["Left end of the last of these intervals", xs[found[found.length - 1]]],
      ],
      "Compare the signs of neighboring values. A polynomial function is continuous.",
    );
  },
  (i) => {
    const kind = i % 3;
    const j = Math.floor(i / 3) + 5 * kind;
    let text = "";
    let n = 0;
    let ys = [0, 0];
    if (kind < 2) {
      const [a, c, d, start] = at(testedCubics[kind], j);
      n = start;
      text = poly([a, 0, c, d]);
      ys = [n, n + 1].map((x) => value([a, 0, c, d], x));
    } else {
      // The denominator mx − (mn + 1) is zero between n and n + 1.
      const [start, m, top] = at(breaks, j);
      n = start;
      text = `${num(top)}/(${sum([m, "x"], [-(m * n + 1), ""])})`;
      ys = [-top, top / (m - 1)];
    }
    return q(
      `Look at f(x) = ${text} on the interval from x = ${num(n)} to x = ${num(n + 1)}. Find the values at the two ends. Then decide what the location principle tells you. ${FRACTION}`,
      [
        [`f(${num(n)})`, ys[0]],
        [`f(${num(n + 1)})`, ys[1]],
        pick("Conclusion", DECISIONS, DECISIONS[kind]),
      ],
      "Compare the two signs. Also check if the function has a value for each x between the two ends.",
    );
  },
  (i) => {
    const signs = at(patterns, i);
    const start = -8 + (i % 6);
    const xs = signs.reduce<number[]>(
      (all, _, k) => (k ? [...all, all[k - 1] + 2 + ((i + k) % 3)] : [start]),
      [],
    );
    const ys = signs.map((s, k) => s * (1 + ((3 * i + 5 * k + 2) % 9)));
    const opposite = signChanges(signs);
    // Two different intervals. Their signs do not follow a pattern.
    const one = (i + Math.floor(i / 4)) % 4;
    const two = (one + 1 + (Math.floor(i / 2) % 3)) % 4;
    const say = (k: number) =>
      pick(
        `For ${num(xs[k])} < x < ${num(xs[k + 1])}`,
        STATES,
        STATES[signs[k] === signs[k + 1] ? 2 : 0],
      );
    return q(
      `A continuous function f has these values: ${xs.map((x, k) => `f(${num(x)}) = ${num(ys[k])}`).join(", ")}. You do not know the rule of f. Decide what these values prove.`,
      [
        [
          `Smallest possible number of zeros from x = ${num(xs[0])} to x = ${num(xs[4])}`,
          opposite.length,
        ],
        say(one),
        say(two),
      ],
      "A continuous graph must cross the x-axis when it goes from one side to the other side.",
    );
  },
  (i) => {
    const p = at(irrational, i);
    const z = zeros(p).map(Math.floor);
    return q(
      `The function f(x) = ${poly(p)} has three real zeros between x = −5 and x = 5. Make a table with integers. Find the consecutive integers around each zero. Give the smaller integer of each pair.`,
      [
        ["Pair around the smallest zero: smaller integer", z[0]],
        ["Pair around the middle zero: smaller integer", z[1]],
        ["Pair around the largest zero: smaller integer", z[2]],
      ],
      "Calculate f(x) for the integers from −5 to 5. Mark each place where the sign changes.",
    );
  },
);

// ---------- 777: division by a monomial ----------

const LETTERS = [
  ["x", "y"],
  ["a", "b"],
  ["m", "n"],
  ["c", "d"],
  ["u", "v"],
];
const quotientTerms = chosen([
  [2, 3, 4, 5, 6],
  [-7, -5, -2, 3, 6],
  [-9, -4, -3, 1, 2, 8],
  [2, 3, 5],
]);
const divide = (top: string, bottom: string, i: number) =>
  [`(${top}) ÷ (${bottom})`, `(${top})(${bottom})⁻¹`, `(${top})/(${bottom})`][i % 3];
const byMonomial = rotate(
  (i) => {
    const [a, b, c, k] = at(quotientTerms, i);
    const [x, y] = at(LETTERS, i);
    const one = i % 3 === 2;
    const [p, r] = one ? [2, 0] : [1 + (i % 3), 1 + (Math.floor(i / 2) % 2)];
    const [e1, e2, e3] = [4 + (i % 4), 1 + (i % 2), 2 + (i % 4)];
    const m = (u: number, v: number) => pow(x, u) + pow(y, v);
    const top = sum(
      [a * k, m(e1 + p, 1 + r)],
      [b * k, m(e2 + p, e3 + r)],
      [c * k, i % 2 ? m(p, 2 + r) : m(1 + p, r)],
    );
    const limits = [`${x} ≠ 0`, `${y} ≠ 0`, `${x} ≠ 0 and ${y} ≠ 0`, "No restriction"];
    const other = !one && i % 3 === 1;
    // The divisor can have only the first letter, only the second letter, or both.
    const divisor = other ? pow(y, r) : m(p, r);
    const lift = other ? p : 0;
    return q(
      `Simplify (${top})(${k + divisor})⁻¹. Divide each term by the monomial. Keep the order of the terms. Use the original divisor for the restriction.`,
      [
        ["First term of the quotient: coefficient", a],
        [`First term of the quotient: exponent of ${x}`, e1 + lift],
        [`Second term of the quotient: exponent of ${y}`, e3],
        ["Last term of the quotient: coefficient", c],
        pick("Restriction on the variables", limits, limits[one ? 0 : other ? 1 : 2]),
      ],
      "Divide the coefficients. Subtract the exponents of the same variable. The exponent −1 shows a divisor. The divisor cannot be zero.",
    );
  },
  (i) => {
    const [a, b, c, k] = at(quotientTerms, i + 60);
    const x = ["y", "f", "t", "w"][i % 4];
    const p = 1 + (i % 3);
    const e = 3 + (Math.floor(i / 3) % 3);
    const d = i % 2 ? 0 : -k - 1;
    const divisor = (Math.floor(i / 2) % 2 ? -1 : 1) * k;
    const terms: [number, string][] = [
      [a, pow(x, e)],
      [b, pow(x, e - 1)],
      [c, x],
      [d, ""],
    ];
    const top = sum(
      [a * divisor, pow(x, e + p)],
      [b * divisor, pow(x, e - 1 + p)],
      [c * divisor, pow(x, 1 + p)],
      [d * divisor, pow(x, p)],
    );
    return q(
      `Simplify (${top})(${num(divisor) + pow(x, p)})⁻¹ for ${x} ≠ 0. Write the quotient with the powers of ${x} in decreasing order.`,
      [
        ["Exponent of the first term", e],
        ...terms
          .filter(([t]) => t !== 0)
          .map(([t], n): Field => [`Coefficient of term ${n + 1}`, t]),
      ],
      "The exponent −1 shows a divisor. Write the division as separate fractions. Give each fraction the same divisor. Watch the signs.",
    );
  },
  (i) => {
    const [a, b, , k] = at(quotientTerms, i + 120);
    const x = ["w", "a", "p", "z"][i % 4];
    const p = 2 + (i % 3);
    const below = 1 + (Math.floor(i / 3) % p);
    const last = [3, -5, 7, -1, 2, -4, 9][i % 7];
    const top = sum([a * k, pow(x, p + 2)], [b * k, pow(x, p)], [last * k, pow(x, p - below)]);
    return q(
      `Simplify ${divide(top, k + pow(x, p), i)} for ${x} ≠ 0. The last term of the quotient has ${x} in the denominator. Write this term as c/${x}ⁿ with a positive exponent n.`,
      [
        ["Coefficient of the first term", a],
        ["Second term of the quotient", b],
        ["Last term: value of c", last],
        ["Last term: value of n", below],
      ],
      "Subtract the exponents for each term. A negative exponent moves the power to the denominator.",
    );
  },
);

// ---------- 779: synthetic division ----------

const TERMS = ["x³", "x²", "x"];
const quotientRows = chosen(
  [
    [1, 2, 3, -2],
    [-5, -3, -1, 2, 4],
    [-7, -2, 3, 6],
    [-9, -4, 0, 5, 11],
    [-4, -3, -2, 2, 3, 5],
  ],
  (a, b, c, r, s) => c - s * b !== 0 && b - s * a !== 0 && Math.abs(r - s * c) < 50,
);
const names = (count: number): string[] =>
  [...TERMS.slice(4 - count), ""].map((t) =>
    t ? `Quotient: coefficient of ${t}` : "Quotient: constant term",
  );
const divided = (quotient: number[], s: number, rest: number) => {
  const p = product(quotient, [1, -s]);
  p[p.length - 1] += rest;
  return p;
};
/** The leading coefficients a and values s of a quartic with a missing cubic term. */
const gapRows = chosen(
  [
    [1, 2, 3, -1],
    [-4, -3, -2, 2, 3],
    [-6, -1, 4, 7],
    [-5, 0, 2, 8],
    [-7, 0, 1, 6],
  ],
  (a, s, c, d, r) => Math.abs(r - s * d) < 60 && c !== 0 && a * s * s < 40,
);
const wideGaps = chosen([
  [1, 2, 3, -1],
  [-4, -3, -2, 2, 3],
]);
const unusual = chosen(
  [
    [2, 3],
    [-5, -3, -1, 1, 3, 5, 7],
    [1, 2, -1],
    [-3, -2, 1, 4],
    [-5, 2, 3],
    [-6, 1, 4, 7],
  ],
  (b, c) => gcd(b, c) === 1,
);

const syntheticSteps = (box: number, constant: number): Field[] => [
  ["Number in the synthetic division box", box],
  ["Product under the constant term", box * constant],
];
const syntheticDivision = rotate(
  (i) => {
    const [a, b, c, r, s] = at(quotientRows, i);
    const p = divided([a, b, c], s, r);
    return q(
      `Use synthetic division to divide ${poly(p)} by ${sum([1, "x"], [-s, ""])}. Give the quotient and the remainder.`,
      [
        ...syntheticSteps(s, c),
        ...names(3).map((n, k): Field => [n, [a, b, c][k]]),
        ["Remainder", r],
      ],
      "Write the coefficients in a row. Find the value of x that makes the divisor zero. Bring down the first coefficient.",
    );
  },
  (i) => {
    const row = at(gapRows, i);
    const [a, s] = i % 2 ? at(wideGaps, i) : row;
    const [c, d, r] = row.slice(2);
    // The quotient ax³ + asx² + cx + d gives no cubic term in the dividend.
    const quotient = i % 2 ? [a, a * s, a * s * s] : [a, a * s, c, d];
    const p = divided(quotient, s, i % 2 ? r + 2 : r);
    return q(
      `Use synthetic division for (${poly(p, "t")}) ÷ (${sum([1, "t"], [-s, ""])}). Include each missing power in the row. Give the quotient and the remainder.`,
      [
        ...syntheticSteps(s, quotient.at(-1)!),
        ...names(quotient.length).map((n, k): Field => [n.replaceAll("x", "t"), quotient[k]]),
        ["Remainder", i % 2 ? r + 2 : r],
      ],
      "Write one coefficient for each power of t. Use 0 for a missing power.",
    );
  },
  (i) => {
    const [a, b, c, r, s] = at(quotientRows, i + 100);
    const p = divided([a, b, c], s, r);
    const top: (number | string)[] = [...p];
    const middle: (number | string)[] = [a * s, b * s, c * s];
    const bottom: (number | string)[] = [a, b, c, r];
    const hide = i % 3;
    // Three entries are missing. Each one needs a different step.
    const keys = hide === 0 ? [p[1], b * s, r] : hide === 1 ? [a * s, p[2], c] : [b, c * s, p[3]];
    if (hide === 0) [top[1], middle[1], bottom[3]] = ["A", "B", "C"];
    if (hide === 1) [middle[0], top[2], bottom[2]] = ["A", "B", "C"];
    if (hide === 2) [bottom[1], middle[2], top[3]] = ["A", "B", "C"];
    return q(
      `A student divides a cubic polynomial by ${sum([1, "x"], [-s, ""])} with synthetic division. Three numbers are missing. Coefficient row: ${list(top)}. Product row, below the last three coefficients: ${list(middle)}. Bottom row: ${list(bottom)}. Find the missing numbers. Then use the bottom row for the ${hide === 0 ? "quotient" : "remainder"}.`,
      [
        ["Value of A", keys[0]],
        ["Value of B", keys[1]],
        ["Value of C", keys[2]],
        hide === 0 ? ["Quotient: coefficient of x", b] : ["Remainder of the division", r],
      ],
      "Add each column to get the bottom row. Multiply a bottom number by the box number to get the next product.",
    );
  },
);

const leadingDivisor = (i: number) => {
  const [b, c, a, m, n, r] = at(unusual, i);
  const p = product([a, m, n], [b, -c]);
  p[3] += r;
  const divisor = sum([b, "x"], [-c, ""]);
  return q(
    `Use synthetic division for (${poly(p)}) ÷ (${divisor}). First divide both polynomials by ${b}. Give the result for the original divisor as Ax² + Bx + C + R/(${divisor}). ${FRACTION}`,
    [
      ...syntheticSteps(c / b, n),
      ["Remainder in the bottom row", r / b],
      ["Value of A", a],
      ["Value of B", m],
      ["Value of C", n],
      ["R for the original divisor", r],
    ],
    `Write the new divisor as x − a. Use a in the box. Multiply the last entry in the bottom row by ${b} to find R.`,
  );
};

// ---------- 780: probability from a binomial expansion ----------

const pascal = (n: number) =>
  Array.from({ length: n }).reduce<number[]>(
    (row) => [1, ...row.slice(1).map((v, k) => v + row[k]), 1],
    [1],
  );
const trials: [text: (n: number) => string, wins: string, letters: string][] = [
  [(n) => `A fair coin is tossed ${n} times.`, "heads", "ht"],
  [
    (n) => `A band enters ${n} competitions. It is as likely to get a superior rating as not.`,
    "superior ratings",
    "sn",
  ],
  [(n) => `Oliver shoots ${n} free throws. A hit and a miss are equally likely.`, "hits", "hm"],
  [(n) => `A student guesses all ${n} answers on a true-false test.`, "correct answers", "cw"],
  [
    (n) => `A machine makes ${n} circuit boards. Each board is good or bad with equal chance.`,
    "good boards",
    "gb",
  ],
  [(n) => `A team plays ${n} games. A win and a loss are equally likely.`, "wins", "wl"],
  [
    (n) => `A spinner has two equal parts, red and blue. You spin it ${n} times.`,
    "red results",
    "rb",
  ],
];
const INDEPENDENT = "The results are independent.";
const ways = (n: number, from: number, to: number) =>
  pascal(n)
    .slice(from, to + 1)
    .reduce((a, b) => a + b, 0);
const exact = chosen([span(3, 9), span(2, 7)], (n, k) => k < n);
const percents = (from: (n: number, k: number) => number, to: (n: number, k: number) => number) =>
  chosen([span(4, 12), span(2, 11)], (n, k) => {
    if (k >= n) return false;
    const chance = ways(n, from(n, k), to(n, k)) / 2 ** n;
    return chance > 0.015 && chance < 0.99 && clear(chance * 100, 0);
  });
const exactPercent = percents(
  (_, k) => k,
  (_, k) => k,
);
const atLeast = percents(
  (_, k) => k,
  (n) => n,
);
const atMost = percents(
  () => 0,
  (_, k) => k,
);
const either = chosen([span(4, 9), span(2, 7)], (n, k) => k + 1 < n);

const binomialProbability = rotate(
  (i) => {
    const [n, k] = at(exact, i);
    const [text, wins, [w, l]] = at(trials, i);
    return q(
      `${text(n)} ${INDEPENDENT} Expand (${w} + ${l})${sup(n)} to find the probability of exactly ${k} ${wins}. ${FRACTION}`,
      [
        [`Coefficient of ${pow(w, k)}${pow(l, n - k)}`, ways(n, k, k)],
        ["Sum of all the coefficients", 2 ** n],
        [`Probability of exactly ${k} ${wins} (exact)`, ways(n, k, k) / 2 ** n],
      ],
      "One term of the expansion counts the favorable outcomes. All the coefficients together count all the outcomes.",
    );
  },
  (i) => {
    const [n, k] = at(exactPercent, i);
    const [text, wins, [w, l]] = at(trials, i + 3);
    return q(
      `${text(n)} ${INDEPENDENT} Use the expansion of (${w} + ${l})${sup(n)} to find the probability of exactly ${k} ${wins} and ${n - k} other result${n - k === 1 ? "" : "s"}.`,
      [
        ["Number of favorable outcomes", ways(n, k, k)],
        ["Number of all outcomes", 2 ** n],
        [
          "Probability, to the nearest whole percent (without %)",
          Math.round((ways(n, k, k) / 2 ** n) * 100),
        ],
      ],
      "Find the term with the correct exponents. Use a row of Pascal’s triangle for its coefficient.",
    );
  },
  (i) => {
    const more = i % 2 === 0;
    const [n, k] = at(more ? atLeast : atMost, i);
    const [text, wins, [w, l]] = at(trials, i + 5);
    const count = more ? ways(n, k, n) : ways(n, 0, k);
    return q(
      `${text(n)} ${INDEPENDENT} Use the expansion of (${w} + ${l})${sup(n)} to find the probability of ${k} or ${more ? "more" : "fewer"} ${wins}.`,
      [
        ["Number of favorable outcomes", count],
        [
          "Probability, to the nearest whole percent (without %)",
          Math.round((count / 2 ** n) * 100),
        ],
      ],
      "More than one term is favorable. Add the coefficients of all the favorable terms.",
    );
  },
  (i) => {
    const [n, k] = at(either, i);
    const [text, wins, [w, l]] = at(trials, i + 1);
    const count = ways(n, k, k + 1);
    return q(
      `${text(n)} ${INDEPENDENT} Use the expansion of (${w} + ${l})${sup(n)}. Find the probability that the number of ${wins} is ${k} or ${k + 1}. ${FRACTION}`,
      [
        [`Coefficient of ${pow(w, k)}${pow(l, n - k)}`, ways(n, k, k)],
        [`Coefficient of ${pow(w, k + 1)}${pow(l, n - k - 1)}`, ways(n, k + 1, k + 1)],
        [`Probability of ${k} or ${k + 1} ${wins} (exact)`, count / 2 ** n],
      ],
      "Find both coefficients in the expansion. Compare their sum with the sum of all the coefficients.",
    );
  },
);

// ---------- 781: powers of binomials ----------

/** The coefficients of (ax + b)ⁿ. */
const expand = (a: number, b: number, n: number) =>
  pascal(n).map((c, k) => tidy(c * a ** (n - k) * b ** k));
const scaledPowers = chosen(
  [
    [3, 4],
    [2, 3, 4, 5],
    [-5, -4, -3, -2, -1, 1, 2, 3, 5],
  ],
  (_, a, b) => gcd(a, b) === 1,
);
const twoLetterPowers = chosen(
  [
    [5, 6, 7],
    [2, 3, 4, 5],
    [-3, -2, -1, 2, 3],
    [1, 2],
  ],
  (n, a, b, k) =>
    gcd(a, b) === 1 &&
    a !== Math.abs(b) &&
    Math.max(...expand(a, b, n).map(Math.abs)) < 30000 &&
    k < n - 2,
);
const rowTerms = chosen(
  [
    [5, 6, 7, 8],
    [2, 3, 4],
    [2, 3, 5, 7],
    [3, 4, 5],
  ],
  (n, a, b, t) => t < n && gcd(a, b) === 1 && Math.abs(expand(a, b, n)[t - 1]) < 200000,
);
const ORDINALS = ["", "first", "second", "third", "fourth", "fifth"];
const inOrder = (coefficients: number[], x: string, from = 1): Field[] =>
  coefficients.slice(from).map((c, k): Field => {
    const power = coefficients.length - 1 - from - k;
    return [power ? `Coefficient of ${pow(x, power)}` : "Constant term", c];
  });

const binomialPowers = rotate(
  (i) => {
    const [n, a, b] = at(scaledPowers, i);
    return q(
      `Use the Binomial Theorem to expand (${sum([a, "x"], [b, ""])})${sup(n)}. Simplify each term.`,
      inOrder(expand(a, b, n), "x", 0),
      `Write each term as a Pascal number times a power of ${a}x times a power of ${num(b)}. Keep the parentheses.`,
    );
  },
  (i) => {
    const [n, a, b, k] = at(twoLetterPowers, i);
    const [x, y] = at(LETTERS, i);
    const all = expand(a, b, n);
    const label = (j: number) => `Coefficient of ${pow(x, n - j)}${pow(y, j)}`;
    return q(
      `Expand (${sum([a, x], [b, y])})${sup(n)} with the Binomial Theorem. Give the number of terms and two of the coefficients.`,
      [
        ["Number of terms in the expansion", n + 1],
        [label(k), all[k]],
        [label(k + 2), all[k + 2]],
      ],
      `The two exponents in each term have the sum ${n}. Raise the coefficient and the variable to the power.`,
    );
  },
  (i) => {
    const [n, a, b, t] = at(rowTerms, i);
    const sign = signOf(i);
    const x = ["x", "c", "k"][i % 3];
    return q(
      `Find the ${ORDINALS[t]} term in the expansion of (${sum([a, x], [sign * b, ""])})${sup(n)}. Start with the row of Pascal’s triangle for this power. The powers of ${x} decrease.`,
      [
        ["Pascal’s triangle number for this term", pascal(n)[t - 1]],
        [`Exponent of ${x} in this term`, n - t + 1],
        ["Coefficient of this term, simplified", expand(a, sign * b, n)[t - 1]],
      ],
      "The first term contains no factor of the second number. Count the power of the second number from there.",
    );
  },
);

// ---------- 782: equations by graphing ----------

const clearZeros = (p: number[], count: number) => {
  const z = zeros(p);
  return (
    z.length === count &&
    z.every((r) => Math.abs(r) < 8 && clear(r, 2)) &&
    z.slice(1).every((r, k) => r - z[k] > 0.5)
  );
};
const threeSolutions = chosen(
  [
    [-6, -5, -4, -3, -2, 2, 3, 4, 5],
    [-7, -5, -3, 2, 4],
    [-6, -4, -1, 1, 3, 5],
  ],
  (b, c, d) => clearZeros([1, b, c, d], 3),
);
const twoTermCubics = chosen(
  [
    [1, 2, 3],
    [-7, -5, -4, -3, 3, 4, 5, 6],
    [-6, -3, -1, 1, 2, 4],
  ],
  (a, b, d) => clearZeros([a, b, 0, d], 3),
);
const quarticRows = [2, 4].map((count) =>
  chosen(
    [
      [-4, -2, 0, 2, 3],
      [-9, -7, -5, 1, 3],
      [-3, 0, 1, 2],
      [-6, -5, 3, 4, 7],
    ],
    (b, c, d, e) => clearZeros([1, b, c, d, e], count) && (b !== 0 || d !== 0),
  ),
);
/** The right side of an equation. Each term has a like term on the left side. */
const otherSide = (i: number) => [
  at([2, 0, -1, 3, 0, -2, 1], i),
  at([-3, 4, 2, 5, -2], i),
  at([6, -5, 8, -7, 3, 10], i),
];
const plus = (p: number[], other: number[]) =>
  p.map((c, k) => c + (other[k - (p.length - other.length)] ?? 0));

const solveByGraphing = rotate(
  (i) => {
    const [b, c, d] = at(threeSolutions, i);
    const three = i % 3 !== 2;
    const [k, e, , g] = three ? [1, b, c, d] : (([u, v, w]) => [u, v, 0, w])(at(twoTermCubics, i));
    const p = three ? [1, b, c, d] : [k, e, 0, g];
    const right = otherSide(i);
    const left = plus(p, right);
    const z = zeros(p);
    return q(
      `Solve ${poly(left)} = ${poly(right)} by graphing one polynomial function. Subtract the right side from the left side and combine like terms. Graph the resulting polynomial without scaling it. Use a graphing calculator to find each x-intercept.`,
      [
        ["Constant term of the related function", p[3]],
        ["Smallest solution, to the nearest hundredth", round(z[0]) + 0],
        ["Middle solution, to the nearest hundredth", round(z[1]) + 0],
        ["Largest solution, to the nearest hundredth", round(z[2]) + 0],
      ],
      "Move all terms to the left side. The solutions of the equation are the zeros of the related function.",
    );
  },
  (i) => {
    const four = i % 2 === 1;
    const p = [1, ...at(quarticRows[four ? 1 : 0], i)];
    const z = zeros(p);
    const right = otherSide(i + 4);
    const left = plus(p, right);
    return q(
      `Solve ${poly(left)} = ${poly(right)} by graphing. Subtract the right side from the left side and combine like terms. Graph the resulting polynomial without scaling it. Use the x-intercepts of the related function. ${four ? "Give all four real solutions in increasing order." : "Give the number of real solutions, the smallest one and the largest one."}`,
      four
        ? [
            ["Constant term of the related function", p[4]],
            ...z.map((r, k): Field => [
              `Solution ${k + 1}, to the nearest hundredth`,
              round(r) + 0,
            ]),
          ]
        : [
            ["Constant term of the related function", p[4]],
            ["Number of real solutions", z.length],
            ["Smallest solution, to the nearest hundredth", round(z[0]) + 0],
            ["Largest solution, to the nearest hundredth", round(z[1]) + 0],
          ],
      "Write the equation with 0 on one side. Use a window that shows all the turning points of the graph.",
    );
  },
);

// ---------- 783: sums and differences of cubes ----------

const cubeBases = chosen([span(1, 6), span(1, 6)], (a, b) => gcd(a, b) === 1 && a + b > 2);
/** Letter pairs that are different from the names A to E and from the exponent n. */
const CUBE_LETTERS = [
  ["x", "y"],
  ["u", "v"],
  ["p", "q"],
  ["r", "t"],
];
const cubeText = (A: number, x: string, B: number, y: string) =>
  sum([A ** 3, `${x}³`], [B ** 3, `${y}³`]);
const cubes = rotate(
  (i) => {
    const [a, size] = at(cubeBases, i);
    const b = signOf(i) * size;
    const [x, y] = at(CUBE_LETTERS, i);
    return q(
      `Factor ${cubeText(a, x, b, y)} completely. Write it as (A${x} + B${y})(C${x}² + D${x}${y} + E${y}²) with integer coefficients and A > 0. A coefficient can be negative.`,
      [
        ["Value of A", a],
        ["Value of B", b],
        ["Value of C", a * a],
        ["Value of D", -a * b],
        ["Value of E", b * b],
      ],
      "Write each term as the cube of a monomial. Then use the pattern for a sum or a difference of cubes.",
    );
  },
  (i) => {
    const [a, size] = at(cubeBases, i + 14);
    const b = signOf(Math.floor(i / 2)) * size;
    const p = 2 + (i % 3);
    const [x, y] = at(CUBE_LETTERS, i);
    return q(
      `Factor ${sum([a ** 3, `${x}³`], [b ** 3, pow(y, 3 * p)])}. Write it as (A${x} + B${y}ⁿ)(C${x}² + D${x}${y}ⁿ + E${pow(y, 2 * p)}) with integer coefficients and A > 0.`,
      [
        ["Value of n", p],
        ["Value of A", a],
        ["Value of B", b],
        ["Value of D", -a * b],
        ["Value of E", b * b],
      ],
      `Find the monomial that has ${pow(y, 3 * p)} as its cube. Divide the exponent by 3.`,
    );
  },
);

const cubesWithFactor = (i: number) => {
  const [a, size] = at(cubeBases, i + 8);
  const b = signOf(i + 1) * size;
  const k = 2 + (i % 5);
  const [x, y] = at(CUBE_LETTERS, i + 2);
  const [m, n] = [
    [1, 0],
    [2, 1],
    [0, 2],
    [1, 1],
  ][i % 4];
  const shared = pow(x, m) + pow(y, n);
  const text = sum(
    [k * a ** 3, pow(x, m + 3) + pow(y, n)],
    [k * b ** 3, pow(x, m) + pow(y, n + 3)],
  );
  return q(
    `Factor ${text} completely. Take out the greatest common factor first. Write the result as K${shared}(A${x} + B${y})(C${x}² + D${x}${y} + E${y}²) with integer coefficients and A > 0.`,
    [
      ["Value of K", k],
      ["Value of A", a],
      ["Value of B", b],
      ["Value of D", -a * b],
      ["Value of E", b * b],
    ],
    "Divide both terms by the greatest common factor. Then find the cube bases of the terms in parentheses.",
  );
};

// ---------- 784: equations by factoring ----------

const groupings = chosen(
  [
    [1, 2, 3],
    [1, 2, 3, 4, 5, 7],
    [-6, -4, -3, -2, 1, 2, 4, 5],
  ],
  (p, r, m) => gcd(p, r) === 1 && Math.abs(m) !== r / p,
);
const commonFactors = chosen(
  [
    [1, 2, 3, 5],
    [-6, -5, -4, -3, -2, -1],
    [1, 2, 3, 5, 7, 8],
    [1, 2],
  ],
  (_, r, s) => r + s !== 0,
);
const largerSets = chosen([
  [1, 2, 4],
  [1, 2, 3, 4],
  [5, 6, 7, 9, 10],
]);
const nested = chosen([
  [2, 3, 4, 5],
  [2, 3, 4, 5, 6, 7],
]);
const three = (values: number[]): Field[] => {
  const s = [...values].sort((a, b) => a - b);
  return ["Smallest", "Middle", "Largest"].map((n, k): Field => [`${n} solution`, s[k] + 0]);
};

const byGrouping = (i: number) => {
  const [p, r, m] = at(groupings, i);
  return q(
    `Solve ${poly(product([p * p, 0, -r * r], [1, m]))} = 0. Factor by grouping. Write the factors as (x + M)(Px − R)(Px + R) with P and R positive. Use the Zero Product Property. ${FRACTION}`,
    [
      ["M in the common binomial x + M", m],
      ["P in Px − R", p],
      ["R in Px − R", r],
      ...three([-r / p, r / p, -m]),
    ],
    "Put the first two terms in one group and the last two terms in the other group. Take a common factor from each group.",
  );
};

const byCommonFactor = (i: number) => {
  const [k, r, s, e] = i % 3 === 1 ? [at(largerSets, i), 1].flat() : at(commonFactors, i);
  const x = ["a", "t", "b", "n"][i % 4];
  const [a, b, c] = fromRoots(k, r, s);
  const zero = (n: number) => pow(x, n + e);
  const moved = i % 2 === 1;
  const left = moved
    ? sum([a, zero(2)], [c, zero(0)])
    : sum([a, zero(2)], [b, zero(1)], [c, zero(0)]);
  return q(
    `Solve ${left} = ${moved ? sum([-b, zero(1)]) : "0"} by factoring. ${moved ? "Move all terms to the left. " : ""}Write the factors as K·${x}^E (${x} + A)(${x} + B) with A < B. Give the three distinct real solutions.`,
    [
      ["K in the common factor", k],
      [`Exponent E of ${x} in the common factor`, e],
      [`A in ${x} + A`, -s],
      [`B in ${x} + B`, -r],
      ...three([0, r, s]),
    ],
    "Write the equation with 0 on one side. Take out the greatest common factor. Do not divide by the variable.",
  );
};

// ---------- equations with a sum or a difference of cubes ----------

const byCubes = rotate(
  (i) => {
    const [a, size] = at(cubeBases, i + 5);
    const b = signOf(i + Math.floor(i / 22)) * size;
    return q(
      `Solve ${sum([a ** 3, "x³"], [b ** 3, ""])} = 0. Factor the left side as (${sum([a, "x"], [b, ""])})(Ax² + Bx + C). Then use the discriminant of the quadratic factor to find all the real solutions. ${FRACTION}`,
      [
        ["Value of A", a * a],
        ["Value of B", -a * b],
        ["Value of C", b * b],
        ["Discriminant of the quadratic factor", -3 * a * a * b * b],
        ["Real solution of the equation", -b / a],
      ],
      "Use the pattern for a sum or a difference of cubes. A quadratic factor with a negative discriminant gives no real solution.",
    );
  },
  (i) => {
    const [m, x] = at(nested, i);
    const cube = (i + Math.floor(i / 24)) % 2 === 0;
    const s = cube ? x : -x;
    const text = cube
      ? `A solid is a large cube without a small cube. The edge of the large cube is ${m}x inches. The edge of the small cube is x inches. The volume of the solid is ${(m ** 3 - 1) * x ** 3} cubic inches. This gives (${m}x)³ − x³ = ${(m ** 3 - 1) * x ** 3}.`
      : `Look at the equation ${sum([m, "x³"], [m * x ** 3, ""])} = 0.`;
    return q(
      `${text} Write the equation as x³ ${cube ? "−" : "+"} c = 0 and factor it as (x ${cube ? "−" : "+"} a)(x² + bx + d) = 0. Find all the real solutions.`,
      [
        ["Value of b", s],
        ["Value of d", x * x],
        ["Discriminant of the quadratic factor", -3 * x * x],
        ["Real solution of the equation", s],
      ],
      "Divide by the coefficient of x³. Then use a cube pattern. The discriminant shows if the quadratic factor has real zeros.",
    );
  },
);

// ---------- 785 and 786: quadratic form ----------

const squarePairs = chosen([span(1, 6), span(2, 9)], (r, s) => r < s);
const mixedRoots = chosen([[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], span(1, 6)], (u, n) => u !== n * n);
/** Two values of x². They are not both squares, so one solution pair is a decimal or one value is negative. */
const valueRows = chosen(
  [
    [-9, -7, -6, -4, -3, -2, 1, 2, 3, 4, 5, 6],
    [2, 3, 5, 7, 8, 9, 10, 11, 12, 16],
  ],
  (u, v) => u < v && u + v !== 0 && !(u > 0 && isWhole(Math.sqrt(u)) && isWhole(Math.sqrt(v))),
);
const FORM_STEPS = "Use u = x^k to get a quadratic. Factor it as (u + A)(u + B) with A < B.";
const quadraticFactors = (low: number, high: number): Field[] => [
  ["Exponent k in the substitution", 2],
  ["A in u + A", -high],
  ["B in u + B", -low],
];
const quadraticForm = rotate(
  (i) => {
    const [r, s] = at(squarePairs, i);
    return q(
      `Solve ${poly([1, 0, -(r * r + s * s), 0, r * r * s * s])} = 0 over the real numbers. ${FORM_STEPS} Give all four solutions in increasing order.`,
      [
        ...quadraticFactors(r * r, s * s),
        ...[-s, -r, r, s].map((x, n): Field => [`Solution ${n + 1}`, x]),
      ],
      "Write the equation as a quadratic equation in u. Solve it for u. Then solve x² = u for each value.",
    );
  },
  (i) => {
    const [low, high] = at(valueRows, i);
    const roots = [low, high]
      .filter((u) => u > 0)
      .flatMap((u) => [-Math.sqrt(u), Math.sqrt(u)])
      .sort((x, y) => x - y);
    return q(
      `Solve ${poly([1, 0, -(low + high), 0, low * high])} = 0 over the real numbers. ${FORM_STEPS} Give ${roots.length === 4 ? "all four" : "the two"} real solutions in increasing order.`,
      [
        ...quadraticFactors(low, high),
        ...roots.map((x, k): Field => [`Solution ${k + 1}, to the nearest hundredth`, round(x)]),
      ],
      "Let u = x². Factor the quadratic in u. A negative value of u gives no real solution.",
    );
  },
);

const imaginaryQuadraticForm = (i: number) => {
  const [u, n] = at(mixedRoots, i);
  const surd = !isWhole(Math.sqrt(u));
  return q(
    `Solve ${poly([1, 0, n * n - u, 0, -u * n * n])} = 0 over the complex numbers. ${FORM_STEPS} Give the roots as ±r and ±di, with r and d positive.`,
    [
      ...quadraticFactors(-n * n, u),
      [
        surd ? "Real root r, to the nearest hundredth" : "Real root r",
        surd ? round(Math.sqrt(u)) : Math.sqrt(u),
      ],
      ["Value of d in ±di", n],
    ],
    "Let u = x² and factor the quadratic. One value of u is negative. Use the imaginary unit i for it.",
  );
};

const formRows = chosen([
  [2, 3, 4, 5],
  [2, 3, 5, 6, 7, 10],
  [-7, -4, -3, -1, 2, 5, 6],
  [-9, -6, -5, 4, 8, 15],
]);
const NOT_QUADRATIC = "Quadratic form is not possible";
const SUBSTITUTES = ["u = x²", "u = x³", "u = x⁴", "u = x⁵", NOT_QUADRATIC];
const formText = (type: number, i: number) => {
  const [a, , b, c] = at(formRows, i);
  const n = type < 4 ? type + 2 : 2 + (i % 4);
  // The larger exponent is not two times the smaller exponent.
  const high = type < 4 ? 2 * n : 2 * n + (i % 2 ? 1 : n === 2 ? 2 : -1);
  return scrambled(
    [
      [a, pow("x", high)],
      [b, pow("x", n)],
      [c, ""],
    ],
    i + 1,
  );
};

const writeForm = rotate(
  (i) => {
    const [a, n, b, c] = at(formRows, i + 60);
    const x = ["y", "t", "m", "z"][i % 4];
    const terms: [number, string][] = [
      [a, pow(x, 2 * n)],
      [b, pow(x, n)],
      [c, ""],
    ];
    return q(
      `Write ${scrambled(terms, i)} as Au² + Bu + C. Let u be a power of ${x} with coefficient 1.`,
      [
        [`Exponent of ${x} in the expression for u`, n],
        ["Value of A", a],
        ["Value of B", b],
        ["Value of C", c],
      ],
      "Compare the two exponents. The square of u must give the higher power.",
    );
  },
  (i) => {
    const types = [(2 * i) % 5, (i + Math.floor(i / 5) + 4) % 5, (3 * i + 2) % 5];
    return q(
      `Find the substitution that gives the form au² + bu + c. Use a positive integer power of x. Polynomial 1: ${formText(types[0], 3 * i)}. Polynomial 2: ${formText(types[1], 3 * i + 1)}. Polynomial 3: ${formText(types[2], 3 * i + 2)}.`,
      types.map((t, k) => pick(`Polynomial ${k + 1}`, SUBSTITUTES, SUBSTITUTES[t])),
      "Look at the two exponents of x. For quadratic form, one exponent must be two times the other exponent.",
    );
  },
);

// ---------- 787: polynomial identities ----------

const mental = chosen([
  [20, 30, 40, 50, 60, 70, 80, 90],
  [2, 3, 4, 6, 7],
]);
const squares = chosen([span(1, 6), span(1, 5)], (a, b) => gcd(a, b) === 1);
const legs = chosen([span(2, 9), span(1, 8)], (x, y) => x > y && x * x + y * y < 130);
const VERDICTS = [
  "It is an identity: all the coefficients agree",
  "It is not an identity: the x² coefficients differ",
  "It is not an identity: the x coefficients differ",
  "It is not an identity: the constant terms differ",
];
const squareAndProduct = chosen(
  [
    [1, 2, 3, 4],
    [-5, -3, -2, 1, 2, 4],
    [1, 3, 4, 6, 7],
  ],
  (a, p, r) => p * p !== r * r && gcd(a, p) === 1,
);

const identities = rotate(
  (i) => {
    const [n, k] = at(mental, i * 3 + 1);
    return q(
      `Prove that (n + ${k})² + (n − ${k})² = 2n² + c for every real n. Find the number c. Then use the identity to calculate ${n + k}² + ${n - k}².`,
      [
        [`Coefficient of n in the expansion of (n + ${k})²`, 2 * k],
        [`Coefficient of n in the expansion of (n − ${k})²`, -2 * k],
        ["Value of c", 2 * k * k],
        [`${n + k}² + ${n - k}²`, 2 * n * n + 2 * k * k],
      ],
      "Expand each square and collect like terms. For the numbers, first find the value of n.",
    );
  },
  (i) => {
    const [n, k] = at(mental, i);
    const difference = i % 2 === 0;
    return q(
      difference
        ? `Prove that (n + ${k})² − (n − ${k})² = mn for every real n. Find the number m. Then use the identity to calculate ${n + k}² − ${n - k}².`
        : `Prove that (n + ${k})(n − ${k}) = n² − c for every real n. Find the number c. Then use the identity to calculate ${n + k} × ${n - k}.`,
      difference
        ? [
            [`Coefficient of n in the expansion of (n + ${k})²`, 2 * k],
            [`Coefficient of n in the expansion of (n − ${k})²`, -2 * k],
            ["Value of m", 4 * k],
            [`${n + k}² − ${n - k}²`, 4 * k * n],
          ]
        : [
            [`Coefficient of n in the product n × (−${k})`, -k],
            [`Coefficient of n in the product ${k} × n`, k],
            ["Value of c", k * k],
            [`${n + k} × ${n - k}`, n * n - k * k],
          ],
      "Expand the left side and collect the terms with n. For the numbers, first find the value of n.",
    );
  },
  (i) => {
    const [a, p, r] = at(squareAndProduct, i);
    const verdict = [0, 2, 3, 1][i % 4];
    const real = [a * a + 1, 2 * a * p, p * p - r * r];
    const change = [2, -3, 4, -1][Math.floor(i / 4) % 4];
    const right = real.map((c, k) => (verdict && k === verdict - 1 ? c + change : c));
    const x = at([2, 1, -1, 3], i);
    return q(
      `Decide if (${sum([a, "x"], [p, ""])})² + (x − ${r})(x + ${r}) = ${poly(right)} is a polynomial identity. Expand the left side. Then compare the coefficients. Also calculate the value of the left side for x = ${num(x)}.`,
      [
        ["Left side: coefficient of x²", real[0]],
        ["Left side: coefficient of x", real[1]],
        ["Left side: constant term", real[2]],
        [`Left side: value for x = ${num(x)}`, value(real, x)],
        pick("Conclusion", VERDICTS, VERDICTS[verdict]),
      ],
      "Use the patterns for the square of a binomial and for the product of a sum and a difference. An identity needs the same coefficient for each power.",
    );
  },
  (i) => {
    const [a, b] = at(squares, i);
    const [x, y] = at(LETTERS, i);
    const [A, B] = [sum([a, `${x}²`]), sum([b, `${y}²`])];
    return q(
      `Find the number k that makes (${A} + ${B})² = (${A} − ${B})² + k${x}²${y}² an identity. Prove it: expand both squares and compare the terms. Then calculate the left side for ${x} = 1 and ${y} = 2.`,
      [
        [`(${A} + ${B})²: coefficient of ${x}²${y}²`, 2 * a * b],
        [`(${A} − ${B})²: coefficient of ${x}²${y}²`, -2 * a * b],
        [`Both squares: coefficient of ${x}⁴`, a * a],
        ["Value of k", 4 * a * b],
        [`Left side for ${x} = 1 and ${y} = 2`, (a + 4 * b) ** 2],
      ],
      "Square each binomial. The middle terms are different. The other terms are equal.",
    );
  },
  (i) => {
    const [x, y] = at(legs, i);
    return q(
      `The identity (x² − y²)² + (2xy)² = (x² + y²)² gives the sides of right triangles. To prove it, expand (x² − y²)² and (x² + y²)² and find the coefficient of x²y² in each result. Then use x = ${x} and y = ${y} to find the three sides. To check the identity, calculate the sum of the squares of the two shorter sides.`,
      [
        ["(x² − y²)²: coefficient of x²y²", -2],
        ["(x² + y²)²: coefficient of x²y²", 2],
        ["Side x² − y²", x * x - y * y],
        ["Side 2xy", 2 * x * y],
        ["Longest side x² + y²", x * x + y * y],
        ["Sum of the squares of the two shorter sides", (x * x + y * y) ** 2],
      ],
      "Calculate each expression with the two numbers. The right side of the identity tells you what the sum must be.",
    );
  },
);

// ---------- 788: synthetic substitution ----------

const cubicRows = chosen(
  [
    [1, -1, 2, -3, 4],
    [-5, -2, 0, 0, 3],
    [-7, 0, 4, 6],
    [-9, -4, 3, 8],
    [-4, -3, -2, 2, 3, 5],
  ],
  (a, b, c, d, x) => Math.abs(value([a, b, c, d], x)) < 300,
);
const quarticValues = chosen(
  [
    [1, -2, 3],
    [-3, 0, 2],
    [-5, 0, 4],
    [-6, 1, 7],
    [-8, 5, 9],
    [-3, -2, 2, 3, 4],
  ],
  (a, b, c, d, e, x) =>
    [b, c, d].filter((v) => v === 0).length < 2 && Math.abs(value([a, b, c, d, e], x)) < 500,
);
const forecasts: [string, string][] = [
  ["The revenue of an online store", "million dollars"],
  ["The egg production of a region", "million eggs"],
  ["The height of a tree", "centimeters"],
  ["The number of visitors to a park", "thousand visitors"],
  ["The energy use of a town", "gigawatt-hours"],
];
const running = (p: number[], x: number) => {
  const rows: number[] = [];
  p.forEach((c, k) => rows.push(tidy(k ? rows[k - 1] * x + c : c)));
  return rows;
};

const syntheticSubstitution = rotate(
  (i) => {
    const [a, b, c, d, x] = at(cubicRows, i);
    const p = [a, b, c, d];
    const row = running(p, x);
    return q(
      `Use synthetic substitution to find P(${num(x)}) for P(x) = ${poly(p)}. Give the bottom row of the synthetic division from left to right.`,
      [
        ["Second number in the bottom row", row[1]],
        ["Third number in the bottom row", row[2]],
        [`P(${num(x)})`, row[3]],
      ],
      "Write all the coefficients. Use 0 for a missing power. Bring down the first coefficient. Then multiply and add.",
    );
  },
  (i) => {
    const [a, b, c, d, e, x] = at(quarticValues, i);
    const p = [a, b, c, d, e];
    const row = running(p, x);
    return q(
      `Find f(${num(x)}) for f(x) = ${poly(p)} with synthetic substitution. Give the bottom row after the leading coefficient.`,
      [
        ["Second number in the bottom row", row[1]],
        ["Third number in the bottom row", row[2]],
        ["Fourth number in the bottom row", row[3]],
        [`f(${num(x)})`, row[4]],
      ],
      "Write one coefficient for each power from 4 to 0. Multiply each bottom number by the input. Add the product to the next coefficient.",
    );
  },
  (i) => {
    const [thing, unit] = at(forecasts, i);
    const start = 2005 + (i % 7);
    const x = [10, 20, 12, 15, 25][(i + Math.floor(i / 5)) % 5];
    const p = [
      [0.01, 0.02, 0.05, 0.03][i % 4],
      [-0.2, 0.1, -0.1, 0.3, -0.3][(2 * i) % 5],
      [1.5, 2, -1, 0.5, 3][(3 * i) % 5],
      20 + 7 * (i % 9),
    ];
    const row = running(p, x);
    return q(
      `${thing} is modeled by f(x) = ${poly(p)}. The variable x is the number of years since ${start}. The result is in ${unit}. Use synthetic substitution to predict the value for ${start + x}.`,
      [
        ["Input for the synthetic substitution", x],
        ["Second number in the bottom row", row[1]],
        ["Third number in the bottom row", row[2]],
        [`Prediction for ${start + x} (${unit})`, row[3]],
      ],
      "Subtract the years to find the input. Then use this input in the box and work with the decimal coefficients.",
    );
  },
  (i) => {
    const [a, b, c, d, x] = at(cubicRows, i + 80);
    const p = [a, b, c, d];
    const y = [2, -1, 3, -2, 1, -3].filter((v) => v !== x)[i % 5];
    const asked = i % 2 ? y : x;
    const row = running(p, x);
    return q(
      `Use synthetic substitution to find f(${num(x)}) and f(${num(y)}) for f(x) = ${poly(p)}. Then use the Remainder Theorem to find the remainder of a division.`,
      [
        [`Second number in the bottom row for x = ${num(x)}`, row[1]],
        [`Third number in the bottom row for x = ${num(x)}`, row[2]],
        [`f(${num(x)})`, row[3]],
        [`f(${num(y)})`, value(p, y)],
        [`Remainder of f(x) ÷ (${sum([1, "x"], [-asked, ""])})`, value(p, asked)],
      ],
      "The Remainder Theorem connects the divisor x − a with the value f(a). Look at the sign in the divisor.",
    );
  },
);

const skill = (name: string, make: (form: number) => Question) => ({
  id: `math.us-hs.skill.${name}`,
  make,
});

export const b53: SkillQuestions[] = [
  skill("solve-systems-of-two-quadratic-equations", twoQuadratics),
  skill("determine-end-behavior-from-leading-term", endBehavior),
  skill("graph-and-analyze-polynomial-functions", polynomialGraphs),
  skill("graph-and-analyze-power-functions", powerFunctions),
  skill("approximate-zeros-by-graphing-polynomial-functions", approximateZeros),
  skill("find-extrema-of-polynomial-functions", extrema),
  skill("locate-a-zero-by-continuity-and-opposite-signs", locateZero),
  skill("divide-a-polynomial-by-a-monomial", byMonomial),
  skill("divide-polynomials-by-using-synthetic-division", syntheticDivision),
  skill("compute-a-probability-from-a-binomial-expansion", binomialProbability),
  skill("expand-powers-of-binomials-by-using-pascals-triangle-and-the", binomialPowers),
  skill("solve-polynomial-equations-by-graphing", solveByGraphing),
  skill("factor-sums-and-differences-of-cubes", cubes),
  skill("solve-polynomial-equations-by-factoring-using-the-zero-produ", byGrouping),
  skill("solve-equations-with-a-sum-or-difference-of-cubes", byCubes),
  skill("solve-polynomial-equations-by-writing-them-in-quadratic-form", quadraticForm),
  skill("write-a-polynomial-in-quadratic-form", writeForm),
  skill("prove-polynomial-identities-and-use-them-to-describe-numeric", identities),
  skill("evaluate-functions-by-using-synthetic-substitution", syntheticSubstitution),
  skill("divide-polynomials-when-the-divisor-has-a-leading-coefficient", leadingDivisor),
  skill("factor-cubes-after-a-common-factor", cubesWithFactor),
  skill("solve-a-polynomial-equation-with-a-common-factor-and-a-trinomial", byCommonFactor),
  skill("solve-equations-in-quadratic-form-with-imaginary-solutions", imaginaryQuadraticForm),
];
