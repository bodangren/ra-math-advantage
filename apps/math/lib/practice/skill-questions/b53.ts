import { graphInputs, q, round, type Chart, type Field } from "../im3-questions";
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
/** x² + Bx + C with no, one or two real zeros. */
const crossingCounts = [0, 1, 2].map((count) =>
  chosen([[-6, -4, -3, -2, 1, 2, 4, 5, 6], span(-7, 12)], (B, C) => {
    const D = B * B - 4 * C;
    return C !== 0 && (count === 0 ? D < 0 && D > -25 : count === 1 ? D === 0 : D > 0 && D < 60);
  }),
);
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
const sideways = chosen(
  [
    [0.25, 0.5, 1, 2],
    [1, 2, 3, 4, 6, 8],
    [1, 2, 3, 4, 5, 6],
  ],
  (k, b, n) => isWhole(n * n * (1 + b * k)) && n * n * (1 + b * k) < 90 && k * n > 0.6,
);
const factorText = (k: number) =>
  k === 0.25 ? "(1/4)" : k === 0.5 ? "(1/2)" : k === 1 ? "" : num(k);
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
    const [k, b, n] = at(sideways, i);
    return q(
      `Solve the system x = ${factorText(k)}y² and y² = ${sum([-b, "x"], [n * n * (1 + b * k), ""])}. The two graphs meet at two points. The points have the same x-coordinate. ${FRACTION}`,
      [
        ["x-coordinate of the two points", k * n * n],
        ["Smaller y-coordinate", -n],
        ["Larger y-coordinate", n],
      ],
      "One equation gives an expression for y². Put this expression in the other equation in place of y².",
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
    const count = [2, 0, 1][i % 3];
    const [B, C] = at(crossingCounts[count], Math.floor(i / 3));
    const first = at(firstCurves, i);
    const second = partner(first, gaps(i, first[0]), B, C);
    return q(
      `Two parabolas have the equations y = ${poly(first)} and y = ${poly(second)}. Eliminate y. Write the new equation as x² + bx + c = 0. Then find how many points the parabolas have in common.`,
      [
        ["Value of b", B],
        ["Value of c", C],
        ["Number of common points", count],
      ],
      "Set the two expressions equal. Divide by the coefficient of x². Then use the discriminant b² − 4ac.",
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
const tableCubics = chosen(
  [
    [1, -1, 2, -2],
    [-4, -2, -1, 1, 3, 4],
    [-7, -5, -3, 2, 4],
    [-6, -1, 2, 5],
  ],
  (a, b, c, d) =>
    [-2, -1, 1, 2].every((x) => {
      const y = value([a, b, c, d], x);
      return Math.abs(y) < 41 && y !== 0;
    }),
);
/** Zeros of a curve, and a vertical shift as a part of its height. */
const curveSpecs: [roots: number[], shift: number][] = [
  [[-3, 0, 2], 0],
  [[-2, 2], 0],
  [[-3, -1, 1, 3], 0],
  [[-2, -2, 2], 0],
  [[-3, 0, 3], 1.4],
  [[-3, -1, 2, 4], 0],
  [[-2, -2, 2, 2], 0],
  [[-1, 3, 3], 0],
  [[-4, -2, 0, 1, 3], 0],
  [[-3, 0, 0, 3], 0],
  [[-1, 2, 4], 0],
  [[-4, -1, 1, 4], 1.3],
  [[-2, 1, 4], -1.4],
  [[-4, 1], 0],
  [[-3, -2, 0, 2, 3], 0],
];
const curveOf = ([roots, shift]: [number[], number], direction: number) => {
  const p = fromRoots(1, ...roots);
  const inner = Array.from({ length: 201 }, (_, k) => {
    const x = roots[0] + ((roots[roots.length - 1] - roots[0]) * k) / 200;
    return Math.abs(value(p, x));
  });
  const scale = (direction * 6) / Math.max(...inner) / (1 + Math.abs(shift) / 2);
  const f = (x: number) => scale * value(p, x) + shift * 3 * direction;
  const points = Array.from({ length: 281 }, (_, k): [number, number] => {
    const x = round(-7 + k / 20, 2);
    return [x, round(f(x), 3)];
  }).filter(([, y]) => Math.abs(y) <= 10);
  return { f, points };
};
const describeCurve = (points: [number, number][]) =>
  `One smooth curve. It goes through ${points
    .filter(([x]) => isWhole(x))
    .map(([x, y]) => pt(x, round(y, 1)))
    .join(", ")}. Each end continues in the same direction outside the window.`;
const turns = (points: [number, number][]) => {
  const steps = points.slice(1).map(([, y], k) => Math.sign(y - points[k][1]));
  const moves = steps.filter((s) => s !== 0);
  return moves.slice(1).filter((s, k) => s !== moves[k]).length;
};
const meets = (specs: [number[], number], points: [number, number][]) => {
  if (specs[1] === 0) return new Set(specs[0]).size;
  return points.slice(1).filter(([, y], k) => y * points[k][1] < 0).length;
};

const polynomialGraphs = rotate(
  (i) => {
    const [size, r, s] = at(touching, i);
    const a = signOf(i) * size;
    return q(
      `Sketch P(x) = ${lead(a)}${inside(r)}²${inside(s)}. Find the key features for your graph.`,
      [
        ["y-intercept (y-coordinate)", -a * r * r * s],
        ["x-coordinate where the graph touches the x-axis and turns back", r],
        ["x-coordinate where the graph crosses the x-axis", s],
        shape(a, 3),
      ],
      "Find the zeros from the factors. Look at the exponent of each factor. Then use x = 0 and the leading term.",
    );
  },
  (i) => {
    const row = at(tableCubics, i);
    const quartic = i % 2 === 1;
    const p = quartic ? [signOf((i - 1) / 2), 0, row[1], row[2], row[3]] : row;
    const xs = [-2, -1, 1, 2];
    const ys = xs.map((x) => value(p, x));
    return q(
      `Make a table for the graph of f(x) = ${poly(p)}. The app plots each point that you calculate. Use the points and the leading term to sketch the full graph.`,
      [...xs.map((x, k): Field => [`f(${num(x)})`, ys[k]]), shape(p[0], p.length - 1)],
      "Put each x-value in parentheses. Calculate the powers first. Then look at the leading term for the ends.",
      graphInputs(xs, ys, "The plane shows the points from your table."),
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
        pick(
          "The graph is above the x-axis for",
          [above, below, `x < ${R} and x > ${T}`, `${R} < x < ${T}`],
          a > 0 ? above : below,
        ),
      ],
      "Mark the zeros on the x-axis. They divide the axis into parts. Find the sign of f(x) in each part.",
    );
  },
  (i) => {
    const spec = at(curveSpecs, i);
    const direction = signOf(Math.floor(i / 2) + 1);
    const { points } = curveOf(spec, direction);
    const count = turns(points);
    return q(
      "The graph shows all the turning points of a polynomial function f. Each end continues in the same direction. Read the features of the graph.",
      [
        ["Number of different real zeros", meets(spec, points)],
        ["Number of turning points", count],
        pick(
          "Degree and leading coefficient of f",
          [
            "Even degree, positive leading coefficient",
            "Even degree, negative leading coefficient",
            "Odd degree, positive leading coefficient",
            "Odd degree, negative leading coefficient",
          ],
          `${spec[0].length % 2 ? "Odd" : "Even"} degree, ${direction > 0 ? "positive" : "negative"} leading coefficient`,
        ),
      ],
      "Count the points where the curve meets the x-axis. Then count the changes from up to down or from down to up. Compare the two ends.",
      { kind: "curve", points, description: describeCurve(points) },
    );
  },
);

// ---------- 772: power functions ----------

const RANGES = ["All real numbers", "y ≥ 0", "y ≤ 0"];
const range = (a: number, n: number) =>
  pick("Range", RANGES, n % 2 ? RANGES[0] : a > 0 ? RANGES[1] : RANGES[2]);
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
const SYMMETRIES = [
  "Symmetric in the vertical axis",
  "Symmetric about the origin",
  "Symmetric in the horizontal axis",
  "No symmetry",
];
const powerModels: [string, string, string, number, number[], string][] = [
  ["The volume of a cone-shaped drill bit", "V", "r", 3, [0.6, 0.2, 1.1], "cubic centimeters"],
  ["The stopping distance of a cart", "d", "v", 2, [0.4, 0.3, 0.7], "meters"],
  ["The power from a small wind turbine", "P", "w", 3, [0.5, 1.2, 0.8], "watts"],
  ["The load on a square beam", "L", "s", 4, [0.5, 0.2, 0.3], "newtons"],
  ["The area of a mirror", "A", "w", 2, [1.5, 0.8, 2.5], "square centimeters"],
];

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
      `Make a table for the graph of y = ${coefficient(Math.sign(a) * top, bottom)}${pow("x", n)}. The app plots each point that you calculate. Then give the range. ${FRACTION}`,
      [...xs.map((x, k): Field => [`y for x = ${num(x)}`, ys[k]]), range(a, n)],
      "Calculate the power first. Then multiply by the coefficient. A negative number has a positive even power.",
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
      [
        [`f(−${c})`, a * (-c) ** n],
        [`f(${c})`, a * c ** n],
        ends(a, n),
        pick("Where f decreases", FALLS, n % 2 ? FALLS[a > 0 ? 3 : 2] : FALLS[a > 0 ? 0 : 1]),
      ],
      "Compare the heights of the two points and the origin. Then use the exponent and the sign of the coefficient.",
    );
  },
  (i) => {
    const j = i + 2;
    const n = 2 + parityOf(j) + 2 * (Math.floor(i / 4) % 2);
    const a = signOf(j) * [3, 0.5, 1, 2, 5, 1.5, 4][i % 7];
    return q(
      `The graph of f(x) = axⁿ passes through ${pt(1, a)} and ${pt(2, a * 2 ** n)}. The exponent n is a positive integer. Find a and n. Then describe the graph.`,
      [["Value of a", a], ["Value of n", n], [`f(−2)`, a * (-2) ** n], ends(a, n)],
      "Put x = 1 in the rule. This gives a. Then use the second point to find the power of 2.",
    );
  },
  (i) => {
    const [thing, y, x, n, sizes, unit] = at(powerModels, i);
    const a = sizes[Math.floor(i / 5) % 3];
    const c = 3 + (i % 4);
    const times = 2 + (i % 2);
    const source = x === "r" ? "radius" : x === "v" ? "speed" : x === "w" ? "width" : "side";
    const input = y === "P" ? "wind speed" : source;
    const measure = input.endsWith("speed") ? "meters for each second" : "centimeters";
    return q(
      `${thing} is modeled by ${y} = ${num(a)}${pow(x, n)}, with ${y} in ${unit}. The variable ${x} is the ${input} in ${measure}. Find two points for the graph and compare them. Then think of the full graph of the same rule for all real numbers ${x}.`,
      [
        [`${y} for ${x} = ${c}`, tidy(a * c ** n)],
        [`${y} for ${x} = ${c * times}`, tidy(a * (c * times) ** n)],
        [`When ${x} is multiplied by ${times}, ${y} is multiplied by this number`, times ** n],
        pick("Symmetry of the full graph", SYMMETRIES, SYMMETRIES[n % 2]),
      ],
      "Calculate the power before you multiply. Divide the second result by the first result. For the full graph, compare the outputs of 1 and −1.",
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
const halfZeros = chosen(
  [
    [-7, -5, -4, -3],
    [-1, 0, 1, 2],
    [4, 5, 7, 8],
    [-1, 1],
  ],
  (r, s, t) => (r + s + t) % 2 !== 0,
);
const jitters = [0.06, -0.08, 0.1, -0.05, 0.08, -0.1, 0.04];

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
    const [r, s, t, d] = at(halfZeros, i);
    const roots = [r, s, t].map((h, k) => h / 2 + jitters[(i + 3 * k) % 7]);
    const { points } = curveOf([roots, 0], d);
    return q(
      "The graph shows a cubic function f and all its real zeros. Read the graph. Estimate each zero to the nearest half unit, for example −3.5 or 2.",
      [
        ["Smallest zero, to the nearest 0.5", r / 2],
        ["Middle zero, to the nearest 0.5", s / 2],
        ["Largest zero, to the nearest 0.5", t / 2],
      ],
      "Find each point where the curve crosses the x-axis. Compare the point with the two nearest grid lines.",
      { kind: "curve", points, description: describeCurve(points) },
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
const strips = [
  ["A garden bed", "m", "square meters"],
  ["A poster", "cm", "square centimeters"],
  ["A floor", "ft", "square feet"],
  ["A solar panel", "in.", "square inches"],
];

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
      `Simplify ${divide(top, k + divisor, i)}. Divide each term by the monomial. Keep the order of the terms. Use the original divisor for the restriction.`,
      [
        ["First term of the quotient: coefficient", a],
        [`First term of the quotient: exponent of ${x}`, e1 + lift],
        [`Second term of the quotient: exponent of ${y}`, e3],
        ["Last term of the quotient: coefficient", c],
        pick("Restriction on the variables", limits, limits[one ? 0 : other ? 1 : 2]),
      ],
      "Divide the coefficients. Subtract the exponents of the same variable. The divisor cannot be zero.",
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
      `Simplify ${divide(top, num(divisor) + pow(x, p), i + 1)} for ${x} ≠ 0. Write the quotient with the powers of ${x} in decreasing order.`,
      [
        ["Exponent of the first term", e],
        ...terms
          .filter(([t]) => t !== 0)
          .map(([t], n): Field => [`Coefficient of term ${n + 1}`, t]),
      ],
      "Write the division as separate fractions. Give each fraction the same divisor. Watch the signs.",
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
  (i) => {
    const [a, b, c, k] = at(quotientTerms, i + 180);
    const [thing, unit, area] = at(strips, i);
    const size = [Math.abs(a), Math.abs(b), Math.abs(c)];
    const p = 1 + (i % 2);
    const top = poly([...size.map((s) => s * k), ...Array.from({ length: p }, () => 0)]);
    return q(
      `${thing} is a rectangle. Its area is ${top} ${area}. Its width is ${k}${pow("x", p)} ${unit}, with x > 0. Divide to find the length as ax² + bx + c.`,
      [
        ["Value of a", size[0]],
        ["Value of b", size[1]],
        ["Value of c", size[2]],
      ],
      "Length equals area divided by width. Divide each term of the area by the width.",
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

const syntheticDivision = rotate(
  (i) => {
    const [a, b, c, r, s] = at(quotientRows, i);
    const p = divided([a, b, c], s, r);
    return q(
      `Use synthetic division to divide ${poly(p)} by ${sum([1, "x"], [-s, ""])}. Give the quotient and the remainder.`,
      [...names(3).map((n, k): Field => [n, [a, b, c][k]]), ["Remainder", r]],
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
      `Use synthetic division: (${poly(p, "t")}) ÷ (${sum([1, "t"], [-s, ""])}). Some powers can be missing. Give the quotient and the remainder.`,
      [
        ...names(quotient.length).map((n, k): Field => [n.replaceAll("x", "t"), quotient[k]]),
        ["Remainder", i % 2 ? r + 2 : r],
      ],
      "Write one coefficient for each power of t. Use 0 for a missing power.",
    );
  },
  (i) => {
    const [b, c, a, m, n, r] = at(unusual, i);
    const p = product([a, m, n], [b, -c]);
    p[3] += r;
    const divisor = sum([b, "x"], [-c, ""]);
    return q(
      `Use synthetic division for (${poly(p)}) ÷ (${divisor}). Write the answer as Ax² + Bx + C + R/(${divisor}). ${FRACTION}`,
      [
        ["Number that you write in the synthetic division box", c / b],
        ["Value of A", a],
        ["Value of B", m],
        ["Value of C", n],
        ["Value of R", r],
      ],
      `Divide the dividend and the divisor by ${b} first. Then the divisor has the form x − a.`,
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
const plainPowers = chosen([[3, 4, 5], NONZERO.concat(-6, 6)], (n, b) => n < 5 || Math.abs(b) < 4);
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
    [1, 2, 3, 4],
    [-3, -2, -1, 2, 3],
    [1, 2],
  ],
  (n, a, b, k) =>
    gcd(a, b) === 1 &&
    a !== Math.abs(b) &&
    Math.max(...expand(a, b, n).map(Math.abs)) < 30000 &&
    k < n - 2,
);
const partPowers = chosen([
  [3, 4],
  [2, 3, 4, 5],
  [1, -1],
]);
const rowTerms = chosen(
  [
    [5, 6, 7, 8],
    [1, 2, 3],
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
    const [n, b] = at(plainPowers, i);
    const x = ["x", "m", "d", "z"][i % 4];
    return q(
      `Use Pascal’s triangle to expand (${sum([1, x], [b, ""])})${sup(n)}. The first term is ${pow(x, n)}. Give all the other coefficients of the expansion.`,
      inOrder(expand(1, b, n), x),
      "Use the row of Pascal’s triangle for the exponent. The power of the second term increases by 1 in each term.",
    );
  },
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
    const [n, m, s] = at(partPowers, i);
    const x = ["x", "p", "h"][i % 3];
    return q(
      `Expand (${x} ${s > 0 ? "+" : "−"} 1/${m})${sup(n)}. The first term is ${pow(x, n)}. Give each other coefficient as a fraction or an integer. ${FRACTION}`,
      pascal(n)
        .slice(1)
        .map((c, k): Field => {
          const power = n - 1 - k;
          return [
            power ? `Coefficient of ${pow(x, power)}` : "Constant term",
            (c * s ** (k + 1)) / m ** (k + 1),
          ];
        }),
      "Raise the fraction to a power for each term. Multiply by the Pascal number. Then simplify.",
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
const crates = [1, 3].map((count) =>
  chosen(
    [
      [1, 2, 3, 4, 5],
      [4, 6, 7, 8, 9],
      [6, 9, 14, 20, 30, 45, 120, 200, 350, 500],
    ],
    (a, b, v) => a < b && clearZeros([1, a + b, a * b, -v], count),
  ),
);
const crateNames = [
  "A shipping box",
  "A water tank",
  "A planter",
  "An animal pool",
  "A storage bin",
];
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
const lineCubics = chosen(
  [
    [-4, -3, -2, -1],
    [0, 1, 2],
    [2, 3, 4],
    [-2, -1, 1, 2],
    [-3, -1, 2, 4],
  ],
  (r, s, t, m, n) =>
    s < t &&
    t - r < 7 &&
    -r * s * t + n !== 0 &&
    r * s + r * t + s * t + m !== 0 &&
    Math.max(...[r, r - 0.4, t, t + 0.4].map((x) => Math.abs(m * x + n))) < 12,
);

const solveByGraphing = rotate(
  (i) => {
    const [b, c, d] = at(threeSolutions, i);
    const three = i % 3 !== 2;
    const [k, e, , g] = three ? [1, b, c, d] : (([u, v, w]) => [u, v, 0, w])(at(twoTermCubics, i));
    const p = three ? [1, b, c, d] : [k, e, 0, g];
    const [left, right] = three
      ? i % 3 === 0
        ? [
            [1, b, 0, d],
            [-c, 0],
          ]
        : [
            [1, 0, c, 0],
            [-b, 0, -d],
          ]
      : [
          [k, 0, 0, g],
          [-e, 0, 0],
        ];
    const z = zeros(p);
    return q(
      `Solve ${poly(left)} = ${poly(right)} by graphing one polynomial function. Write the equation with 0 on the right side. Keep the x³ term positive. Then use a graphing calculator to find each x-intercept.`,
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
    const [r, s, t, m, n] = at(lineCubics, i);
    const cubic = fromRoots(1, r, s, t).map((c, k) => (k === 2 ? c + m : k === 3 ? c + n : c));
    const from = r - 0.4;
    const to = t + 0.4;
    const xs = Array.from({ length: 81 }, (_, k) => round(from + ((to - from) * k) / 80, 4));
    const points = xs.map((x): [number, number] => [x, round(value(cubic, x), 4)]);
    const chart: Chart = {
      kind: "curve",
      points,
      comparison: [from, to].map((x): [number, number] => [round(x, 4), round(m * x + n, 4)]),
      description: `The solid curve is the graph of y = ${poly(cubic)}. The dashed line is the graph of y = ${poly([m, n])}. All their common points are in the window.`,
    };
    return q(
      `The solid curve is y = ${poly(cubic)}. The dashed line is y = ${poly([m, n])}. Use the graphs to solve ${poly(cubic)} = ${poly([m, n])}. All the solutions are integers.`,
      [
        ["Smallest solution", r],
        ["Middle solution", s],
        ["Largest solution", t],
      ],
      "Find the points where the curve and the line meet. Decide which coordinate solves the equation. Check it in the equation.",
      chart,
    );
  },
  (i) => {
    const four = i % 2 === 1;
    const p = [1, ...at(quarticRows[four ? 1 : 0], i)];
    const z = zeros(p);
    const [left, right] =
      p[1] !== 0
        ? [
            [1, 0, p[2], p[3], p[4]],
            [-p[1], 0, 0, 0],
          ]
        : [
            [1, 0, p[2], 0, p[4]],
            [-p[3], 0],
          ];
    return q(
      `Solve ${poly(left)} = ${poly(right)} by graphing. Use a related function and its x-intercepts. ${four ? "Give all four real solutions in increasing order." : "Give the number of real solutions, the smallest one and the largest one."}`,
      four
        ? z.map((r, k): Field => [`Solution ${k + 1}, to the nearest hundredth`, round(r) + 0])
        : [
            ["Number of real solutions", z.length],
            ["Smallest solution, to the nearest hundredth", round(z[0]) + 0],
            ["Largest solution, to the nearest hundredth", round(z[1]) + 0],
          ],
      "Write the equation with 0 on one side. Use a window that shows all the turning points of the graph.",
    );
  },
  (i) => {
    const count = [1, 3, 3, 1][i % 4];
    const [a, b, v] = at(crates[count === 1 ? 0 : 1], i);
    const x = Math.max(...zeros([1, a + b, a * b, -v]));
    return q(
      `${at(crateNames, i)} is x feet wide, x + ${a} feet deep and x + ${b} feet long. Its volume is ${v} cubic feet. Graph both sides of x(x + ${a})(x + ${b}) = ${v} and find each intersection. Then use the value of x that is possible for a length.`,
      [
        ["Value of x, to the nearest hundredth", round(x)],
        ["Length, to the nearest hundredth of a foot", round(round(x) + b)],
        ["Number of real solutions of the equation", count],
      ],
      "Enter the left side and the right side as two functions. Use the intersect feature. Look at negative x-values too.",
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
const sixthBases = chosen([span(1, 5), span(1, 5)], (a, b) => gcd(a, b) === 1 && a + b > 2);
const cubeText = (A: number, x: string, B: number, y: string) =>
  sum([A ** 3, `${x}³`], [B ** 3, `${y}³`]);
const FACTORS = [
  "Sum or difference of two cubes. No common factor",
  "Common factor first. Then sum or difference of two cubes",
  "Prime over the integers",
];
const primeCubics = chosen(
  [span(1, 10), span(2, 12)],
  (a, b) =>
    gcd(a, b) === 1 && !(isWhole(round(Math.cbrt(a), 9)) && isWhole(round(Math.cbrt(b), 9))),
);

const cubes = rotate(
  (i) => {
    const [a, size] = at(cubeBases, i);
    const b = signOf(i) * size;
    const [x, y] = at(CUBE_LETTERS, i);
    return q(
      `Factor ${cubeText(a, x, b, y)} completely. Write it as (A${x} + B${y})(C${x}² + D${x}${y} + E${y}²) with A > 0. A coefficient can be negative.`,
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
    const [a, size] = at(cubeBases, i + 8);
    const b = signOf(i + 1) * size;
    const k = 2 + (i % 4);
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
      `Factor ${text} completely. Take out the greatest common factor first. Write the result as K${shared}(A${x} + B${y})(C${x}² + D${x}${y} + E${y}²) with A > 0.`,
      [
        ["Value of K", k],
        ["Value of A", a],
        ["Value of B", b],
        ["Value of D", -a * b],
        ["Value of E", b * b],
      ],
      "Divide both terms by the greatest common factor. Then find the cube bases of the terms in parentheses.",
    );
  },
  (i) => {
    const [a, b] = at(sixthBases, i);
    const [x, y] = at(CUBE_LETTERS, i + 1);
    return q(
      `Factor ${sum([a ** 6, `${x}⁶`], [-(b ** 6), `${y}⁶`])} completely. Use the difference of squares first. Write the result as (A${x} + B${y})(C${x}² − D${x}${y} + E${y}²)(A${x} − B${y})(C${x}² + D${x}${y} + E${y}²). All five values are positive.`,
      [
        ["Value of A", a],
        ["Value of B", b],
        ["Value of C", a * a],
        ["Value of D", a * b],
        ["Value of E", b * b],
      ],
      "Write each term as the square of a cube. This gives a sum of cubes and a difference of cubes.",
    );
  },
  (i) => {
    const [a, size] = at(cubeBases, i + 14);
    const b = signOf(Math.floor(i / 2)) * size;
    const p = 2 + (i % 3);
    const [x, y] = at(CUBE_LETTERS, i);
    return q(
      `Factor ${sum([a ** 3, `${x}³`], [b ** 3, pow(y, 3 * p)])}. Write it as (A${x} + B${y}ⁿ)(C${x}² + D${x}${y}ⁿ + E${pow(y, 2 * p)}) with A > 0.`,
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
  (i) => {
    const block = Math.floor(i / 3);
    const types = [i % 3, (i + block + 1) % 3, (i + 2 * block + 2) % 3];
    const text = types.map((type, k) => {
      const s = signOf(i + k);
      const x = ["x", "w", "c"][k];
      const [a, b] = at(cubeBases, 3 * i + k);
      if (type === 0) return sum([a ** 3, `${x}³`], [s * b ** 3, "y³"]);
      if (type === 1) {
        const m = 2 + ((i + k) % 5);
        return sum([m * a ** 3, `${x}⁴`], [m * s * b ** 3, `${x}y³`]);
      }
      const [c, d] = at(primeCubics, 3 * i + k);
      return sum([c, `${x}³`], [s * d, "y³"]);
    });
    return q(
      `Decide how to factor each polynomial over the integers. Polynomial 1: ${text[0]}. Polynomial 2: ${text[1]}. Polynomial 3: ${text[2]}.`,
      types.map((type, k) => pick(`Polynomial ${k + 1}`, FACTORS, FACTORS[type])),
      "Look for a common factor first. Then test if each coefficient is the cube of an integer.",
    );
  },
);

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
  [5, 6, 7, 9],
]);
const nested = chosen([
  [2, 3, 4, 5],
  [2, 3, 4, 5, 6, 7],
]);
const realAndNot = chosen([[1, 2, 3], [-7, -5, -3, -2, 2, 4, 6], span(1, 6)]);
const three = (values: number[]): Field[] => {
  const s = [...values].sort((a, b) => a - b);
  return ["Smallest", "Middle", "Largest"].map((n, k): Field => [`${n} solution`, s[k] + 0]);
};

const byFactoring = rotate(
  (i) => {
    const [p, r, m] = at(groupings, i);
    return q(
      `Solve ${poly(product([p * p, 0, -r * r], [1, m]))} = 0. Factor by grouping. Then factor completely and use the Zero Product Property. ${FRACTION}`,
      three([-r / p, r / p, -m]),
      "Put the first two terms in one group and the last two terms in the other group. Take a common factor from each group.",
    );
  },
  (i) => {
    const [k, r, s, e] = i % 3 === 1 ? [at(largerSets, i), 1].flat() : at(commonFactors, i);
    const x = ["a", "t", "b", "n"][i % 4];
    const [a, b, c] = fromRoots(k, r, s);
    const zero = (n: number) => pow(x, n + e);
    const moved = i % 2 === 1;
    const left = moved
      ? sum([a, zero(2)], [c, zero(0)])
      : sum([a, zero(2)], [b, zero(1)], [c, zero(0)]);
    return q(
      `Solve ${left} = ${moved ? sum([-b, zero(1)]) : "0"} by factoring. The equation has three different real solutions.`,
      three([0, r, s]),
      "Write the equation with 0 on one side. Take out the greatest common factor. Do not divide by the variable.",
    );
  },
  (i) => {
    const [k, m, n] = at(realAndNot, i);
    return q(
      `Solve ${poly(product([k, k * m], [1, 0, n * n]))} = 0 over the complex numbers. Factor by grouping. One solution is real. The other two solutions are bi and −bi with b > 0.`,
      [
        ["Real solution", -m],
        ["Value of b", n],
      ],
      "Take a common factor from each group. Then set each factor equal to 0. Use i² = −1 for the quadratic factor.",
    );
  },
);

// ---------- equations with a sum or a difference of cubes ----------

const cubeRoots = chosen([[-10, -9, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9, 10]]);
const byCubes = rotate(
  (i) => {
    const [a, size] = at(cubeBases, i + 5);
    const b = signOf(i) * size;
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
    const cube = i % 2 === 0;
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
  (i) => {
    const [c] = at(cubeRoots, i);
    const k = 1 + (i % 4);
    return q(
      `Solve ${sum([k, "x³"], [-k * c ** 3, ""])} = 0 over the complex numbers. Use a pattern for cubes to factor the left side. One solution is real. The other two solutions are p ± qi√3 with q > 0. ${FRACTION}`,
      [
        ["Real solution", c],
        ["Value of p", -c / 2],
        ["Value of q", Math.abs(c) / 2],
      ],
      "Set each factor equal to 0. Use the Quadratic Formula for the quadratic factor. Write the square root of the negative number with i.",
    );
  },
);

// ---------- 785 and 786: quadratic form ----------

const squarePairs = chosen([span(1, 6), span(2, 9)], (r, s) => r < s);
const mixedRoots = chosen([[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], span(1, 6)], (u, n) => u !== n * n);
const leadRows = chosen(
  [
    [1, 2, 3, 4],
    [-4, -3, -1, 1, 2, 3, 5, 7],
    [1, 2, 3],
    [1, 3, 5, 4, 9],
  ],
  (a, b, c, d) =>
    gcd(a, b) === 1 &&
    gcd(c, d) === 1 &&
    a * c > 1 &&
    b / a < d / c &&
    clear(Math.sqrt(d / c), 2) &&
    (b < 0 || clear(Math.sqrt(b / a), 2)),
);
const cubePairs = chosen([[-4, -3, -2, -1, 1, 2, 3], span(1, 5)], (r, s) => r < s && r + s !== 0);

const quadraticForm = rotate(
  (i) => {
    const [r, s] = at(squarePairs, i);
    const k = i % 3 === 2 ? 2 : 1;
    return q(
      `Solve ${poly([k, 0, -k * (r * r + s * s), 0, k * r * r * s * s])} = 0 over the real numbers. Use u = x² and factor. Give all four solutions in increasing order.`,
      [-s, -r, r, s].map((x, n): Field => [`Solution ${n + 1}`, x]),
      "Write the equation as a quadratic equation in u. Solve it for u. Then solve x² = u for each value.",
    );
  },
  (i) => {
    const [u, n] = at(mixedRoots, i);
    const surd = !isWhole(Math.sqrt(u));
    return q(
      `Solve ${poly([1, 0, n * n - u, 0, -u * n * n])} = 0 over the complex numbers. Two solutions are real. The other two solutions are bi and −bi with b > 0.`,
      [
        ["Positive value of x²", u],
        [
          surd ? "Positive real solution, to the nearest hundredth" : "Positive real solution",
          surd ? round(Math.sqrt(u)) : Math.sqrt(u),
        ],
        ["Value of b", n],
      ],
      "Let u = x² and factor the quadratic. One value of u is negative. Use the imaginary unit i for it.",
    );
  },
  (i) => {
    const [a, b, c, d] = at(leadRows, i);
    const [low, high] = [b / a, d / c];
    const roots = [low, high]
      .filter((u) => u > 0)
      .flatMap((u) => [-Math.sqrt(u), Math.sqrt(u)])
      .sort((x, y) => x - y);
    return q(
      `Solve ${poly([a * c, 0, -(a * d + b * c), 0, b * d])} = 0. Write the equation in quadratic form and factor it. Find the two values of x². Then give ${roots.length === 4 ? "all four" : "the two"} real solutions in increasing order. ${FRACTION}`,
      [
        ["Smaller value of x²", low],
        ["Larger value of x²", high],
        ...roots.map((x, k): Field => [`Solution ${k + 1}, to the nearest hundredth`, round(x)]),
      ],
      "Let u = x². Factor the quadratic in u with its leading coefficient. A value of u can be a fraction or a negative number.",
    );
  },
  (i) => {
    const [r, s] = at(cubePairs, i);
    const [u, v] = [r ** 3, s ** 3];
    const x = ["x", "y", "w"][i % 3];
    return q(
      `Find the real solutions of ${poly([1, 0, 0, -(u + v), 0, 0, u * v], x)} = 0. Use a substitution that gives a quadratic equation.`,
      [
        [`Smaller value of ${x}³`, u],
        [`Larger value of ${x}³`, v],
        ["Smaller real solution", r],
        ["Larger real solution", s],
      ],
      `Let u = ${x}³. Factor the quadratic in u. Then take the cube root of each value.`,
    );
  },
);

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
    const [a, n, b, c] = at(formRows, i);
    return q(
      `Write ${scrambled(
        [
          [a * a, pow("x", 2 * n)],
          [a * b, pow("x", n)],
          [c, ""],
        ],
        i,
      )} in the quadratic form u² + Bu + C. Let u be the positive square root of the term with the highest power. Write u = kxⁿ.`,
      [
        ["Value of k", a],
        ["Value of n", n],
        ["Value of B", b],
        ["Value of C", c],
      ],
      "Put the terms in decreasing order. Find the monomial that has the first term as its square. Then write the middle term with u.",
    );
  },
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
  (i) => {
    const [a, n, b, c] = at(formRows, i + 120);
    return q(
      `A polynomial in quadratic form is ${sum([1, "u²"], [b, "u"], [c, ""])} with u = ${a}${pow("x", n)}. Write the original polynomial in standard form.`,
      [
        ["Degree of the polynomial", 2 * n],
        ["Leading coefficient", a * a],
        ["Coefficient of the middle term", a * b],
        ["Constant term", c],
      ],
      "Put the expression for u in parentheses. Square the coefficient and the power.",
    );
  },
);

// ---------- 787: polynomial identities ----------

const partials = chosen([span(1, 6), span(1, 6)], (a, b) => gcd(a, b) === 1 && a + b > 2);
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
const shifted = chosen(
  [
    [-4, -3, -2, -1, 1, 2, 3, 5],
    [-5, -3, -2, 1, 2, 4],
  ],
  (p, r) => p !== r && 2 * p + r !== 0 && p * p + 2 * p * r !== 0,
);

const identities = rotate(
  (i) => {
    const [a, size] = at(partials, i);
    const b = signOf(i) * size;
    const [x, y] = [
      ["m", "n"],
      ["x", "y"],
      ["p", "q"],
    ][i % 3];
    const first = sum([a, x], [b, y]);
    const second = sum([a * a, `${x}²`], [-a * b, x + y], [b * b, `${y}²`]);
    const target = sum([a ** 3, `${x}³`], [b ** 3, `${y}³`]);
    return q(
      `Prove the identity (${first})(${second}) = ${target}. Multiply each term of the first factor by each term of the second factor. Give the coefficient of each partial product.`,
      [
        [`${sum([a, x])} times ${sum([-a * b, x + y])}: coefficient of ${x}²${y}`, -a * a * b],
        [`${sum([b, y])} times ${sum([a * a, `${x}²`])}: coefficient of ${x}²${y}`, a * a * b],
        [`${sum([a, x])} times ${sum([b * b, `${y}²`])}: coefficient of ${x}${y}²`, a * b * b],
        [`${sum([b, y])} times ${sum([-a * b, x + y])}: coefficient of ${x}${y}²`, -a * b * b],
      ],
      "Multiply the coefficients with their signs. Then compare the two products that have the same variables.",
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
    const [p, r] = at(shifted, i);
    const verdict = [0, 2, 3, 1][i % 4];
    const real = product([1, 2 * p, p * p], [1, r]);
    const change = [2, -3, 4, -1][Math.floor(i / 4) % 4];
    const right = real.map((c, k) => (verdict && k === verdict ? c + change : c));
    const factor = (n: number) => `(x ${n > 0 ? "+" : "−"} ${Math.abs(n)})`;
    return q(
      `Decide if ${factor(p)}²${factor(r)} = ${poly(right)} is a polynomial identity. Expand the left side. Then compare the coefficients.`,
      [
        ["Left side: coefficient of x²", real[1]],
        ["Left side: coefficient of x", real[2]],
        ["Left side: constant term", real[3]],
        pick("Conclusion", VERDICTS, VERDICTS[verdict]),
      ],
      "Expand the square first. Then multiply by the other factor. An identity needs the same coefficient for each power.",
    );
  },
  (i) => {
    const [a, b] = at(squares, i);
    const [x, y] = at(LETTERS, i);
    const [A, B] = [sum([a, `${x}²`]), sum([b, `${y}²`])];
    return q(
      `Find the number k that makes (${A} + ${B})² = (${A} − ${B})² + k${x}²${y}² an identity. Prove it: expand both squares and compare the terms.`,
      [
        [`(${A} + ${B})²: coefficient of ${x}²${y}²`, 2 * a * b],
        [`(${A} − ${B})²: coefficient of ${x}²${y}²`, -2 * a * b],
        [`Both squares: coefficient of ${x}⁴`, a * a],
        ["Value of k", 4 * a * b],
      ],
      "Square each binomial. The middle terms are different. The other terms are equal.",
    );
  },
  (i) => {
    const [x, y] = at(legs, i);
    return q(
      `The identity (x² − y²)² + (2xy)² = (x² + y²)² gives the sides of right triangles. Use x = ${x} and y = ${y} to find the three sides. Then check the identity: calculate the sum of the squares of the two shorter sides.`,
      [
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
    return q(
      `Use synthetic substitution to find f(${num(x)}) and f(${num(y)}) for f(x) = ${poly(p)}. Then use the Remainder Theorem to find the remainder of a division.`,
      [
        [`f(${num(x)})`, value(p, x)],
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
  skill("solve-polynomial-equations-by-factoring-using-the-zero-produ", byFactoring),
  skill("solve-equations-with-a-sum-or-difference-of-cubes", byCubes),
  skill("solve-polynomial-equations-by-writing-them-in-quadratic-form", quadraticForm),
  skill("write-a-polynomial-in-quadratic-form", writeForm),
  skill("prove-polynomial-identities-and-use-them-to-describe-numeric", identities),
  skill("evaluate-functions-by-using-synthetic-substitution", syntheticSubstitution),
];
