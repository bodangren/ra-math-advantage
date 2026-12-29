import { q, round, samples, yes, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
/** A term c·xᵉ of a polynomial. */
type Term = [c: number, e: number];
/** A zero r with its multiplicity m. */
type Zero = [r: number, m: number];

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Values that look random but are always the same for one seed of one skill. */
const dice = (seed: number, skill: number) => {
  let state = ((seed + 1) * 7919 + skill * 104729) % 2147483647;
  const next = () => (state = (state * 48271) % 2147483647);
  next();
  next();
  const int = (lo: number, hi: number) => lo + (next() % (hi - lo + 1));
  const shuffle = <T>(list: readonly T[]) => {
    const result = [...list];
    for (let i = result.length - 1; i > 0; i--) {
      const j = int(0, i);
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  };
  return {
    int,
    shuffle,
    pick: <T>(list: readonly T[]): T => list[int(0, list.length - 1)],
    /** An integer between lo and hi that is not 0. */
    nonzero: (lo: number, hi: number) => {
      const n = int(lo, hi - 1);
      return n >= 0 ? n + 1 : n;
    },
    /** Different integers from lo to hi. */
    different: (count: number, lo: number, hi: number) =>
      shuffle(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).slice(0, count),
  };
};
type Dice = ReturnType<typeof dice>;
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (skill: number, ...cases: ((i: number, d: Dice) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length), dice(seed, skill));
/** Tries values until they are suitable. */
const seek = <T>(make: () => T, ok: (value: T) => boolean) => {
  let value = make();
  while (!ok(value)) value = make();
  return value;
};

const up = (a: number, b: number) => a - b;
const num = (x: number) => String(x).replace("-", "−");
const commas = (x: number) => x.toLocaleString("en-US").replace("-", "−");
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const ratio = (top: number, bottom: number) => {
  const g = gcd(top, bottom) * Math.sign(bottom);
  return bottom === g ? num(top / g) : `${num(top / g)}/${bottom / g}`;
};
const sup = (n: number) =>
  n === 1
    ? ""
    : String(n)
        .split("")
        .map((c) => (c === "-" ? "⁻" : "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(c)]))
        .join("");
const sub = (n: number) =>
  String(n)
    .split("")
    .map((c) => "₀₁₂₃₄₅₆₇₈₉"[Number(c)])
    .join("");
const term = ([c, e]: Term, name = "x") => {
  const size = Math.abs(c);
  return `${c < 0 ? "−" : ""}${size === 1 && e > 0 ? "" : size}${e > 0 ? name + sup(e) : ""}`;
};
/** A sum in the given order. A term with coefficient 0 is not shown. */
const poly = (terms: Term[], name = "x") =>
  terms
    .filter(([c]) => c !== 0)
    .map(([c, e], i) =>
      i === 0 ? term([c, e], name) : (c < 0 ? " − " : " + ") + term([Math.abs(c), e], name),
    )
    .join("");
/** The coefficients from the constant term up, as a polynomial in standard form. */
const standard = (cs: number[], name = "x") => poly(cs.map((c, e): Term => [c, e]).reverse(), name);
const times = (a: number[], b: number[]) => {
  const result: number[] = Array(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (result[i + j] += x * y)));
  return result;
};
const value = (cs: number[], x: number) => cs.reduceRight((sum, c) => sum * x + c, 0);
const factor = ([r, m]: Zero) =>
  r === 0 ? `x${sup(m)}` : `(x ${r > 0 ? "−" : "+"} ${Math.abs(r)})${sup(m)}`;
/** A product such as −2x(x − 5)³. A factor x comes first. */
const product = (a: number, zeros: Zero[]) => {
  const lead = a === 1 ? "" : a === -1 ? "−" : num(a);
  const text = [...zeros].sort(([r], [s]) => Number(s === 0) - Number(r === 0)).map(factor);
  return lead + text.join("") || "1";
};
const productValue = (a: number, zeros: Zero[], x: number) =>
  zeros.reduce((v, [r, m]) => v * (x - r) ** m, a);
/** One factor without parentheses. More factors with brackets around the product. */
const over = (top: string, bottom: string, single: boolean) =>
  single ? `${top}/${bottom}` : `${top}/[${bottom}]`;

const FRACTION_NOTE = "You can enter a fraction such as −3/4.";
const PLUS = "∞";
const MINUS = "−∞";
const side = (s: number) => (s > 0 ? PLUS : MINUS);
/** The limit options. A finite number is a usual wrong answer. */
const limit = (label: string, correct: string, ...finite: string[]): Field => [
  label,
  correct,
  [...new Set([MINUS, PLUS, "0", ...finite])],
];
const LEFT = "Limit as x → −∞";
const RIGHT = "Limit as x → ∞";
/** The four patterns of polynomial ends: sign of the left end and sign of the right end. */
const ENDS = [
  [-1, 1],
  [1, -1],
  [1, 1],
  [-1, -1],
];
const ends = (lead: number, degree: number) => [
  Math.sign(lead) * (degree % 2 ? -1 : 1),
  Math.sign(lead),
];
const sameEnds = (a: number[], b: number[]) => a[0] === b[0] && a[1] === b[1];
/** An unordered polynomial with a leading term that has the given ends. The leading term is not first. */
const hiddenLead = (d: Dice, pattern: number[], constant = true) => {
  const [c, n] = seek(
    (): Term => [d.nonzero(-9, 9), d.int(2, 9)],
    ([a, e]) => sameEnds(ends(a, e), pattern),
  );
  const lower = d.different(2, 1, n - 1 > 1 ? n - 1 : 2).filter((e) => e < n);
  const others: Term[] = lower.map((e) => [d.nonzero(-12, 12), e]);
  if (constant) others.push([d.nonzero(-12, 12), 0]);
  const order = seek(
    () => d.shuffle<Term>([[c, n], ...others]),
    ([[, e]]) => e !== n,
  );
  return { c, n, order };
};

// ---------- 931: zeros with multiplicity and graph behavior ----------

const STRAIGHT = "Crosses the axis without a flat part";
const TOUCH = "Touches the axis and turns back";
const FLAT = "Crosses the axis with a flat S-shape";
const BEHAVIORS = [STRAIGHT, TOUCH, FLAT];
const behavior = (m: number) => (m === 1 ? STRAIGHT : m % 2 ? FLAT : TOUCH);
const graphAt = (label: string, m: number): Field => [label, behavior(m), BEHAVIORS];
const SHAPE_HINT =
  "Set each factor equal to 0. The exponent of the factor is the multiplicity. Then compare odd exponents, even exponents and the exponent 1.";
const MULTIPLICITIES = [
  [1, 2, 3],
  [2, 3, 1],
  [3, 1, 2],
  [2, 1, 1],
  [1, 3, 3],
  [3, 2, 2],
  [4, 1, 3],
  [1, 2, 5],
  [5, 1, 2],
  [2, 3, 4],
];

const zerosAndBehavior = rotate(
  931,
  (i, d) => {
    const m = at(MULTIPLICITIES, i);
    const r = d.different(3, -7, 7).sort(up);
    const zeros = r.map((v, k): Zero => [v, m[k]]);
    return q(
      `Find all zeros of f(x) = ${product(d.nonzero(-6, 6), d.shuffle(zeros))}. Use the multiplicity of each zero to describe the graph there.`,
      ["smallest", "middle", "largest"].flatMap((name, k): Field[] => [
        [`${name[0].toUpperCase()}${name.slice(1)} zero`, r[k]],
        graphAt(`Graph at the ${name} zero`, m[k]),
      ]),
      SHAPE_HINT,
    );
  },
  (i, d) => {
    const k = at([2, 1, 3], i);
    const [r, s] = i % 2 ? Array(2).fill(d.nonzero(-7, 7)) : d.different(2, -7, 7);
    const a = d.pick([1, -1, 2, -2, 3, -3]);
    const cs = times([...Array(k).fill(0), a], times([-r, 1], [-s, 1]));
    const all = [...Array(k).fill(0), r, s];
    const different = [...new Set(all)].sort(up);
    const names =
      different.length === 3 ? ["Smallest", "Middle", "Largest"] : ["Smaller", "Larger"];
    const count = (z: number) => all.filter((v) => v === z).length;
    return q(
      `Factor f(x) = ${standard(cs)} completely. Find the ${different.length === 3 ? "three" : "two"} different zeros. Then give the multiplicity of ${different.length === 3 ? "the zero x = 0" : "each zero"} and describe the graph at x = 0.`,
      [
        ...different.map((z, n): Field => [`${names[n]} zero`, z]),
        ...different
          .filter((z) => z === 0 || different.length === 2)
          .map((z): Field => [`Multiplicity of the zero x = ${num(z)}`, count(z)]),
        graphAt("Graph at x = 0", count(0)),
      ],
      "Take out the greatest common factor first. Then factor the trinomial or the binomial that stays. Count equal factors together.",
    );
  },
  (i, d) => {
    const p = d.int(1, 9);
    const m = at([1, 2, 3, 4], i);
    const s = d.pick([1, -1]);
    const [low, high] = s > 0 ? [1, m + 1] : [m + 1, 1];
    const parts = [`(x² − ${p * p})`, factor([s * p, m])];
    const a = d.pick([2, -2, 3, -3, 4, -4, 5, -5]);
    return q(
      `Let f(x) = ${num(a)}${(d.int(0, 1) ? parts : parts.reverse()).join("")}. Find the multiplicity of each real zero. Then describe the graph at each zero.`,
      [
        ["Smallest zero", -p],
        ["Multiplicity of the smallest zero", low],
        graphAt("Graph at the smallest zero", low),
        ["Multiplicity of the largest zero", high],
        graphAt("Graph at the largest zero", high),
      ],
      "Factor the difference of squares. Then put equal factors together and add their exponents.",
    );
  },
  (i, d) => {
    const m = [at([3, 1, 2], i), d.int(1, 3), d.int(1, 3)];
    const r = d.shuffle(d.different(3, -8, 8));
    const story = [
      "crosses the x-axis without a flat part",
      "touches the x-axis and turns back",
      "crosses the x-axis with a flat S-shape",
    ];
    return q(
      `The graph of a polynomial ${story[m[0] - 1]} at x = ${num(r[0])}. It ${story[m[1] - 1]} at x = ${num(r[1])}. It ${story[m[2] - 1]} at x = ${num(r[2])}. The polynomial has no other real or nonreal zeros. Give the least possible multiplicity of each zero and the least possible degree.`,
      [
        ...r.map((v, k): Field => [`Least multiplicity of x = ${num(v)}`, m[k]]),
        ["Least possible degree", m[0] + m[1] + m[2]],
      ],
      "Decide if each multiplicity is odd or even. A flat S-shape needs a multiplicity greater than 1. Then add the multiplicities.",
    );
  },
);

// ---------- 932: end behavior from graphs ----------

/** A smooth polynomial curve with the given ends. The window shows all its turning points. */
const wavyCurve = (d: Dice, pattern: number[]) => {
  const n = pattern[0] === pattern[1] ? d.pick([2, 4]) : d.pick([3, 5]);
  const roots = [0];
  while (roots.length < n) roots.push(roots[roots.length - 1] + d.pick([1.5, 2, 2.5]));
  const move = roots[n - 1] / 2 + d.int(-1, 1);
  const raw = (x: number) => roots.reduce((v, r) => v * (x - r + move), 1);
  const inside = samples(-move, roots[n - 1] - move, 200, raw).map(([, y]) => Math.abs(y));
  const size = (pattern[1] * d.pick([4, 5, 6])) / Math.max(...inside);
  const lift = d.int(-2, 2);
  const f = (x: number) => size * raw(x) + lift;
  let [a, b] = [-move, roots[n - 1] - move];
  while (Math.abs(f(a)) < 9) a -= 0.02;
  while (Math.abs(f(b)) < 9) b += 0.02;
  const points = samples(a, b, 120, f);
  const turns = points.filter(
    ([, y], k) =>
      k > 0 && k < 120 && Math.sign(y - points[k - 1][1]) !== Math.sign(points[k + 1][1] - y),
  );
  const show = ([x, y]: [number, number]) => `(${num(round(x, 1))}, ${num(round(y, 1))})`;
  return {
    points,
    turns,
    text: `goes from ${show(points[0])} through its turning point${turns.length > 1 ? "s" : ""} ${turns.map(show).join(", ")} to ${show(points[120])}`,
  };
};
const LEFT_END = [
  "It rises without bound",
  "It falls without bound",
  "It gets close to one height",
];
const lastWay = (s: number) => LEFT_END[s > 0 ? 0 : 1];

const endsFromGraphs = rotate(
  932,
  (i, d) => {
    const [l, r] = at(ENDS, i);
    const { points, turns, text } = wavyCurve(d, [l, r]);
    const height = num(round(turns[0][1], 1));
    const chart: Chart = {
      kind: "curve",
      points,
      description: `A smooth curve. It ${text}. It continues past the two ends of the window.`,
    };
    return q(
      "The graph shows a polynomial P. The window shows all its turning points. The curve continues past each end. Move along the curve to the left and describe that end. Then give the two limits of P(x).",
      [
        ["Left end, when you move to the left", lastWay(l), LEFT_END],
        limit(LEFT, side(l), height),
        limit(RIGHT, side(r), height),
      ],
      "Do not use the peaks and the low points. Put your finger on the last part of the curve and move away from the center.",
      chart,
    );
  },
  (i, d) => {
    const [p, r] = [at(ENDS, i + 1), at(ENDS, i + 2 + Math.floor(i / 4))];
    const [first, second] = [wavyCurve(d, p), wavyCurve(d, r)];
    return q(
      "The solid curve is the graph of a polynomial P. The dashed curve is the graph of a polynomial Q. The window shows all turning points. Each curve continues past its two ends. Give the four limits.",
      [
        limit("Limit of P(x) as x → −∞", side(p[0])),
        limit("Limit of P(x) as x → ∞", side(p[1])),
        limit("Limit of Q(x) as x → −∞", side(r[0])),
        limit("Limit of Q(x) as x → ∞", side(r[1])),
      ],
      "Work with one curve at a time. Move away from the center in each direction. Decide if the height rises or falls.",
      {
        kind: "curve",
        points: first.points,
        comparison: second.points,
        description: `Two smooth curves. The solid curve ${first.text}. The dashed curve ${second.text}. Each curve continues past its two ends.`,
      },
    );
  },
  (i, d) => {
    const [l, r] = at(ENDS, i + 3);
    const count = l === r ? d.pick([1, 3]) : d.pick([2, 4]);
    const xs = d.different(count, -8, 8).sort(up);
    // The first turning point is a high point if the curve comes from below.
    const heights = xs.map((_, k) => (k % 2 ? l : -l) * d.int(1, 7));
    const place = (s: number, word: string) => `${s > 0 ? "upper" : "lower"} ${word}`;
    const names = xs.map(
      (x, k) =>
        `the ${(k % 2 ? l : -l) > 0 ? "high" : "low"} point (${num(x)}, ${num(heights[k])})`,
    );
    const path =
      count === 1
        ? names[0]
        : `${names.slice(0, -1).join(", ")}${count > 2 ? "," : ""} and ${names[count - 1]}`;
    return q(
      `The graph of a polynomial P has an arrow at the ${place(l, "left")}. The curve goes through ${path}. It has no other turning points. The other arrow is at the ${place(r, "right")}. Sketch the graph. Then give the two limits of P(x).`,
      [
        ["Right end, when you move to the right", lastWay(r), LEFT_END],
        limit(LEFT, side(l), num(heights[0])),
        limit(RIGHT, side(r), num(heights[count - 1])),
      ],
      "Each arrow shows how the curve continues. The heights of the turning points do not decide the limits.",
    );
  },
);

// ---------- 933: end behavior from equations ----------

const END_WAYS = ["Rises without bound", "Falls without bound", "Approaches a horizontal line"];
const endWay = (s: number) => END_WAYS[s > 0 ? 0 : 1];
const leadFields = (lead: number, degree: number): Field[] => [
  ["Coefficient of the leading term", lead],
  ["Exponent of x in the leading term", degree],
  ["Left end of the graph (x → −∞)", endWay(ends(lead, degree)[0]), END_WAYS],
  ["Right end of the graph (x → ∞)", endWay(ends(lead, degree)[1]), END_WAYS],
];
/** A linear factor mx + b in one of its two orders. */
const linear = (m: number, b: number) =>
  m < 0
    ? poly([
        [b, 0],
        [m, 1],
      ])
    : poly([
        [m, 1],
        [b, 0],
      ]);

const endsFromEquations = rotate(
  933,
  (i, d) => {
    const { c, n, order } = hiddenLead(d, at(ENDS, i));
    return q(
      `Let k(x) = ${poly(order)}. Find the leading term. Then determine the end behavior of the graph.`,
      leadFields(c, n),
      "Find the term with the greatest exponent. It is not always the first term. Use the sign of its coefficient and its exponent.",
    );
  },
  (i, d) => {
    const [a, m, b, n] = seek(
      () => [
        d.nonzero(-5, 5),
        d.pick([1, -1, 2, -2, 3, -1]),
        d.int(1, 9) * d.pick([1, -1]),
        d.int(2, 5),
      ],
      ([a, m, b, n]) =>
        Math.abs(a * m ** n) < 500 &&
        Math.abs(a) > 1 &&
        (m > 0 || b > 0) &&
        gcd(m, b) === 1 &&
        sameEnds(ends(a * m ** n, n), at(ENDS, i + 1)),
    );
    return q(
      `Let g(x) = ${num(a)}(${linear(m, b)})${sup(n)}. Find the leading term without the full expansion. Then determine the end behavior of the graph.`,
      leadFields(a * m ** n, n),
      "Raise the x-term in the parentheses to the outside power. Include its coefficient and its sign. Then multiply by the number in front.",
    );
  },
  (i, d) => {
    const [a, j, s, t] = seek(
      () => [d.nonzero(-6, 6), d.int(1, 3), d.int(1, 3), d.int(1, 3)],
      ([a, j, s, t]) =>
        Math.abs(a) > 1 && sameEnds(ends(a * (-1) ** t, j + s + t), at(ENDS, i + 2)),
    );
    const [p, r] = [d.nonzero(-9, 9), d.int(1, 9)];
    return q(
      `Let m(x) = ${num(a)}x${sup(j)}${factor([p, s])}(${r} − x)${sup(t)}. Find the leading term. Then determine the end behavior of the graph.`,
      leadFields(a * (-1) ** t, j + s + t),
      "Take the x-term of each factor, with its sign and its power. Multiply these terms.",
    );
  },
  (i, d) => {
    const [a, u, s, v, t] = seek(
      () => [
        d.nonzero(-3, 3),
        d.pick([2, 3, -2]),
        d.int(1, 3),
        d.pick([1, 2, 3, -1, -2]),
        d.int(1, 2),
      ],
      ([a, u, s, v, t]) =>
        Math.abs(a) > 1 && sameEnds(ends(a * u ** s * v ** t, s + t + 2), at(ENDS, i + 3)),
    );
    const [b, c, e] = [d.pick([1, 5, 7]), d.pick([1, 5, 7]), d.int(1, 9)];
    return q(
      `Let h(x) = ${num(a)}(${linear(u, b)})${sup(s)}(${linear(v, c)})${sup(t)}(x² + ${e}). Find the leading term. Then determine the end behavior of the graph.`,
      leadFields(a * u ** s * v ** t, s + t + 2),
      "Take the term with the greatest power from each factor. Raise it to the outside power. Then multiply all these terms.",
    );
  },
);

// ---------- 934: end behavior with a graphing calculator ----------

const VIEW_RULE =
  "A view suggests the end behavior if f has the correct sign at both ends of the view: positive where the limit is ∞ and negative where the limit is −∞.";

const calculatorViews = rotate(
  934,
  (i, d) => {
    const goal = at(["large", "neither", "both", "large", "small"], i);
    const [cs, s, b] = seek(
      (): [number[], number, number] => {
        const n = d.pick([3, 3, 4]);
        const cs: number[] = Array(n + 1).fill(0);
        cs[n] = d.pick([1, 1, -1, 2, -2]);
        cs[n - 1] = d.pick([0, 0, d.nonzero(-15, 15)]);
        cs[n - 2] = d.nonzero(-30, 30);
        cs[0] = d.pick([0, d.nonzero(-9, 9)]);
        return [cs, d.int(1, 5), d.pick([6, 8, 10, 12, 15, 20])];
      },
      ([cs, s, b]) => {
        const target = ends(cs[cs.length - 1], cs.length - 1);
        const shows = (w: number) =>
          Math.sign(value(cs, -w)) === target[0] && Math.sign(value(cs, w)) === target[1];
        return goal === (shows(s) ? (shows(b) ? "both" : "small") : shows(b) ? "large" : "neither");
      },
    );
    const view = (w: number) => `from x = −${w} to x = ${w}`;
    const only = (w: number) => `Only the view ${view(w)}`;
    const windows = i % 2 ? [b, s] : [s, b];
    return q(
      `Use a graphing calculator. Plot f(x) = ${standard(cs)} ${view(windows[0])}. Then plot it ${view(windows[1])}. Read the values of f at the ends of each view. ${VIEW_RULE} Use the leading term to find the true limits.`,
      [
        ...windows.flatMap((w): Field[] => [
          [`f(−${w})`, value(cs, -w)],
          [`f(${w})`, value(cs, w)],
        ]),
        [
          "View that suggests the end behavior",
          { large: only(b), small: only(s), both: "Both views", neither: "Neither view" }[
            goal as "both"
          ],
          [only(s), only(b), "Both views", "Neither view"],
        ],
      ],
      "Use the trace or the table of the calculator for the four values. Then find the leading term. Compare the sign at each end with the true limit.",
    );
  },
  (i, d) => {
    const pattern = at(ENDS, i);
    const [a, n] = seek(
      () => [d.nonzero(-3, 3), d.pick([2, 3, 4])],
      ([a, n]) => sameEnds(ends(a, n), pattern),
    );
    // The second term is larger at x = 10 and smaller at x = 100.
    const b = -Math.sign(a) * (Math.abs(a) * 10 + d.int(1, 6) * 5);
    const cs: number[] = Array(n + 1).fill(0);
    cs[n] = a;
    cs[n - 1] = b;
    cs[0] += n > 1 ? d.nonzero(-9, 9) : 0;
    return q(
      `Use a graphing calculator to make a table for f(x) = ${standard(cs)} at x = 10 and x = 100. Compare f(100) with the value of the leading term. Then give the true end behavior.`,
      [
        ["f(10)", value(cs, 10)],
        ["f(100)", value(cs, 100)],
        ["Value of the leading term at x = 100", a * 100 ** n],
        limit(LEFT, side(pattern[0])),
        limit(RIGHT, side(pattern[1])),
      ],
      "Enter the rule in the calculator and read the table. Small inputs can show the wrong direction. The leading term decides the two limits.",
    );
  },
);

// ---------- 935: sketch from end behavior ----------

const limitsText = ([l, r]: number[]) =>
  `The limit of f(x) as x → −∞ is ${side(l)}. The limit as x → ∞ is ${side(r)}.`;
const PLACES = ["Above the x-axis", "Below the x-axis", "On the x-axis"];
const above = (s: number) => PLACES[s > 0 ? 0 : 1];

const sketches = rotate(
  935,
  (i, d) => {
    const pattern = at(ENDS, i);
    // The side of the axis between the zeros decides the first two multiplicities.
    const first = at([1, -1, -1, 1, 1], i);
    const second = at([-1, 1, -1, 1, -1], i);
    const m = [first === pattern[0] ? 2 : 1, second === first ? 2 : 1];
    m.push(second === pattern[1] ? 2 : 1);
    const r = d.different(3, -8, 8).sort(up);
    const act = (k: number) => (m[k] === 1 ? "crosses" : "touches but does not cross");
    return q(
      `Sketch a polynomial f. ${limitsText(pattern)} The graph ${act(0)} the x-axis at x = ${num(r[0])}. It ${act(1)} the axis at x = ${num(r[1])}. It ${act(2)} the axis at x = ${num(r[2])}. It has no other x-intercepts. Use your sketch to answer.`,
      [
        [`Graph between x = ${num(r[0])} and x = ${num(r[1])}`, above(first), PLACES],
        [`Graph between x = ${num(r[1])} and x = ${num(r[2])}`, above(second), PLACES],
        ["Least possible degree of f", m[0] + m[1] + m[2]],
      ],
      "Start at the left end that the first limit gives. Follow the graph through each intercept. Change the side only when the graph crosses.",
    );
  },
  (i, d) => {
    const pattern = at(ENDS, i + 1);
    const r = d.different(pattern[0] === pattern[1] ? 2 : 3, -5, 5).sort(up);
    const a = pattern[1] * d.int(2, 5);
    const zeros = r.map((v): Zero => [v, 1]);
    const [x1, x2] = seek(
      () => d.different(2, -6, 6),
      (xs) => xs.every((x) => !r.includes(x)),
    ).sort(up);
    return q(
      `You want to sketch a polynomial f of least degree. ${limitsText(pattern)} The graph crosses the x-axis only at x = ${r
        .map(num)
        .join(", ")
        .replace(
          /, ([^,]*)$/,
          " and $1",
        )}. Each zero has multiplicity 1. The leading coefficient is ${Math.abs(a)} or −${Math.abs(a)}. Find the leading coefficient and two points for your sketch.`,
      [
        ["Leading coefficient", a],
        [`f(${num(x1)})`, productValue(a, zeros, x1)],
        [`f(${num(x2)})`, productValue(a, zeros, x2)],
      ],
      "Use the limit as x → ∞ to choose the sign. Write one factor for each zero. Then put each input in the rule.",
    );
  },
  (i, d) => {
    const pattern = at(ENDS, i + 2);
    const opposite = pattern[0] !== pattern[1];
    const leads = ENDS.map((e) =>
      term(
        seek(
          (): Term => [d.nonzero(-9, 9), d.int(6, 9)],
          ([a, n]) => sameEnds(ends(a, n), e),
        ),
      ),
    );
    const mixed = d.shuffle(leads);
    const counts = d.different(2, 1, 5).sort(up);
    return q(
      `Sketch a polynomial f with these ends. ${limitsText(pattern)} One of these terms can be the leading term: ${mixed.join(", ")}. Try sketches with different numbers of turning points. Then answer.`,
      [
        ["Leading term that f can have", leads[ENDS.indexOf(pattern)], mixed],
        ...counts.map((n) =>
          yes(
            `Can f have exactly ${n} turning point${n > 1 ? "s" : ""}?`,
            opposite === (n % 2 === 0),
          ),
        ),
        ["Least possible number of x-intercepts", opposite ? 1 : 0],
      ],
      "Draw the two ends first. Then connect them with a smooth curve. Each turning point changes the direction of the curve.",
    );
  },
  (i, d) => {
    const pattern = at(ENDS, i + 3);
    const l = pattern[0];
    const count = l === pattern[1] ? d.pick([1, 3]) : d.pick([2, 4]);
    const xs = d.different(count, -9, 9).sort(up);
    // Heights go down after a high point and up after a low point.
    const heights = seek(
      () => xs.map(() => d.nonzero(-8, 8)),
      (h) =>
        h.every((y, k) => k === 0 || Math.sign(y - h[k - 1]) === (k % 2 ? l : -l)) &&
        (count > 1 || i % 3 === 0 || h[0] * l < 0),
    );
    const signs = [l, ...heights.map(Math.sign), pattern[1]];
    const crossings = signs.slice(1).map((s, k) => Number(s !== signs[k]));
    const total = crossings.reduce((a, b) => a + b, 0);
    const list = xs.map((x, k) => `(${num(x)}, ${num(heights[k])})`);
    return q(
      `Sketch a polynomial f. ${limitsText(pattern)} Its only turning point${count > 1 ? "s are" : " is"} ${list.join(", ").replace(/, (\([^(]*)$/, " and $1")}. Use your sketch to count the x-intercepts.`,
      [
        ["Total number of x-intercepts", total],
        [`Number of x-intercepts to the left of x = ${num(xs[0])}`, crossings[0]],
        [`Number of x-intercepts to the right of x = ${num(xs[count - 1])}`, crossings[count]],
        [
          `Type of the turning point at x = ${num(xs[0])}`,
          l < 0 ? "Relative maximum" : "Relative minimum",
          ["Relative maximum", "Relative minimum", "Neither"],
        ],
      ],
      "Plot the turning points. Draw each end in the direction of its limit. The curve crosses the axis when it goes from one side to the other.",
    );
  },
);

// ---------- 936: limit notation ----------

const NAMES = ["f", "g", "h", "k"];
const STATEMENTS = [
  "lim x→−∞ p(x) = −∞",
  "lim x→−∞ p(x) = ∞",
  "lim x→∞ p(x) = −∞",
  "lim x→∞ p(x) = ∞",
];

const limitNotation = rotate(
  936,
  (i, d) => {
    const { c, n, order } = hiddenLead(d, at(ENDS, i));
    const [l, r] = ends(c, n);
    const constant = num(order.find(([, e]) => e === 0)?.[0] ?? 0);
    return q(
      `Let p(x) = ${poly(order)}. Find the term that determines the end behavior. Then write the two limits of p(x).`,
      [
        ["Term that determines both limits", term([c, n]), order.map((t) => term(t))],
        limit(LEFT, side(l), constant),
        limit(RIGHT, side(r), constant),
      ],
      "Find the term with the greatest exponent. Use its coefficient for the right end. Use its exponent to compare the left end.",
    );
  },
  (i, d) => {
    const order = d.shuffle(ENDS);
    const rules = order.map((e) => hiddenLead(d, e, i % 2 === 0).order);
    const asked = [0, 1, 2].map((k) => at(ENDS, i + k));
    return q(
      `Four functions are ${rules.map((t, k) => `${k === 3 ? "and " : ""}${NAMES[k]}(x) = ${poly(t)}`).join(", ")}. Match each pair of limits with one function.`,
      asked.map(([l, r]): Field => [
        `Limit ${side(l)} as x → −∞ and limit ${side(r)} as x → ∞`,
        NAMES[order.findIndex((e) => sameEnds(e, [l, r]))],
        NAMES,
      ]),
      "Find the leading term of each function. Write its two limits. Then compare the pairs.",
    );
  },
  (i, d) => {
    const [a, s, t, u] = seek(
      () => [d.nonzero(-7, 7), d.int(1, 4), d.int(1, 3), d.pick([1, 1, -1])],
      ([a, s, t, u]) => Math.abs(a) > 1 && sameEnds(ends(a * u ** t, s + t), at(ENDS, i + 2)),
    );
    const [p, r] = [d.nonzero(-9, 9), d.int(1, 9)];
    const lead = a * u ** t;
    const [l, e] = ends(lead, s + t);
    return q(
      `Let p(x) = ${num(a)}${factor([p, s])}(${linear(u, r)})${sup(t)}. Give the degree and the leading coefficient of p. Then write the two limits of p(x).`,
      [
        ["Degree", s + t],
        ["Leading coefficient", lead],
        limit(LEFT, side(l), num(p)),
        limit(RIGHT, side(e), num(p)),
      ],
      "Multiply the x-terms of the factors. Include each power and each sign. Then use the leading term for the limits.",
    );
  },
  (i, d) => {
    const pattern = at(ENDS, i + 3);
    const [a, n] = seek(
      () => [d.nonzero(-6, 6), d.int(2, 4)],
      ([a, n]) => sameEnds(ends(a, n), pattern),
    );
    const cs: number[] = Array(n + 1).fill(0);
    cs[n] = a;
    cs[n - 1] = d.nonzero(-12, 12);
    cs[0] += d.nonzero(-30, 30);
    const row = (x: number) => `p(${commas(x)}) = ${commas(value(cs, x))}`;
    return q(
      `A calculator table for a polynomial p gives ${[-1000, -100, -10].map(row).join(", ")}. It also gives ${[10, 100, 1000].map(row).join(", ")}. The signs do not change for inputs that are farther from 0 than 1,000. Choose the correct limit statement for each end. Also decide if the degree of p is odd or even.`,
      [
        ["Statement for the left end", STATEMENTS[pattern[0] < 0 ? 0 : 1], STATEMENTS],
        ["Statement for the right end", STATEMENTS[pattern[1] < 0 ? 2 : 3], STATEMENTS],
        ["Degree of p", pattern[0] === pattern[1] ? "Even" : "Odd", ["Odd", "Even"]],
      ],
      "The arrow under the limit shows the input direction. The symbol after the equals sign shows what the outputs do.",
    );
  },
);

// ---------- 937: rational end behavior ----------

const HORIZONTAL = "Horizontal asymptote";
const SLANT = "Slant asymptote";
const NO_LINE = "No horizontal and no slant asymptote";
const LINES = [HORIZONTAL, SLANT, NO_LINE];
type Case = "equal" | "less" | "slant" | "more";
/** A rational rule for one case, with its terms in a mixed order. */
const rational = (d: Dice, kind: Case) => {
  const bottom = kind === "less" ? d.int(2, 4) : d.int(1, 3);
  const top = { equal: bottom, less: d.int(1, bottom - 1), slant: bottom + 1, more: bottom + 2 }[
    kind
  ];
  const [a, b] = seek(
    () => [d.nonzero(-9, 9), d.int(1, 7)],
    ([a, b]) => Math.abs(a) !== b,
  );
  const write = (c: number, n: number, size: number) => {
    const terms: Term[] = [[c, n]];
    if (n > 1 && d.int(0, 1)) terms.push([d.nonzero(-9, 9), d.int(1, n - 1)]);
    terms.push([size, 0]);
    return d.int(0, 1) ? terms : d.shuffle(terms);
  };
  const sum = (terms: Term[], x: number) => terms.reduce((v, [c, e]) => v + c * x ** e, 0);
  // The numerator and the denominator have no common zero.
  const parts = seek(
    () => [write(a, top, d.nonzero(-9, 9)), write(b, bottom, d.int(1, 9))],
    ([t, u]) =>
      Array.from({ length: 121 }, (_, k) => k / 6 - 10).every(
        (x) => Math.abs(sum(t, x)) > 1e-6 || Math.abs(sum(u, x)) > 1e-6,
      ),
  );
  const rule = `(${poly(parts[0])})/(${poly(parts[1])})`;
  const right = Math.sign(a);
  const left = right * (-1) ** (top - bottom);
  const limits =
    kind === "equal"
      ? [ratio(a, b), ratio(a, b)]
      : kind === "less"
        ? ["0", "0"]
        : [side(left), side(right)];
  return { rule, a, b, limits, extra: [ratio(a, b), ratio(-a, b)] };
};
const lineOf = (kind: Case) => (kind === "slant" ? SLANT : kind === "more" ? NO_LINE : HORIZONTAL);
const KINDS: Case[] = ["equal", "slant", "more", "less", "slant", "equal", "more", "slant"];
const OTHER_KINDS: Case[][] = [
  ["slant", "more"],
  ["less", "slant"],
  ["more", "slant"],
  ["more", "more"],
  ["slant", "slant"],
];

const rationalEnds = rotate(
  937,
  (i, d) => {
    const kind = at(KINDS, i);
    const { rule, limits, extra } = rational(d, kind);
    return q(
      `Compare the degrees in q(x) = ${rule}. Decide which line the graph approaches at its ends. Then give the two limits of q(x).`,
      [
        ["Line at the ends of the graph", lineOf(kind), LINES],
        limit(LEFT, limits[0], ...extra),
        limit(RIGHT, limits[1], ...extra),
      ],
      "Find the term with the greatest power in the numerator and in the denominator. Compare the two exponents. Then compare the two coefficients.",
    );
  },
  (i, d) => {
    const kinds: Case[] = [...at(OTHER_KINDS, i)];
    kinds.splice(i % 3, 0, "equal");
    const rules = kinds.map((kind) => rational(d, kind));
    const same = rules[kinds.indexOf("equal")];
    return q(
      `Compare A(x) = ${rules[0].rule}, B(x) = ${rules[1].rule} and C(x) = ${rules[2].rule}. Classify the end behavior of each function. One of the functions approaches a number that is not 0 at both ends. Give this number. ${FRACTION_NOTE}`,
      [
        ...kinds.map((kind, k): Field => [`Function ${"ABC"[k]}`, lineOf(kind), LINES]),
        ["Limit that is not 0", same.a / same.b],
      ],
      "Write the degree of the numerator and the degree of the denominator for each function. Equal degrees give the quotient of the leading coefficients.",
    );
  },
  (i, d) => {
    const m = (i % 2 ? -1 : 1) * d.int(1, 5);
    const b = d.nonzero(-7, 7);
    const linearBottom = i % 3 !== 0;
    const bottom = linearBottom ? [d.nonzero(-6, 6), 1] : [d.int(1, 6), 0, 1];
    const top = times([b, m], bottom);
    top[0] += d.nonzero(-9, 9);
    if (!linearBottom) top[1] += d.nonzero(-5, 5);
    return q(
      `The function r(x) = (${standard(top)})/(${standard(bottom)}) has a slant asymptote y = mx + b. Divide to find the asymptote. Then give the two limits of r(x).`,
      [
        ["Slope m", m],
        ["y-intercept b", b],
        limit(LEFT, side(-m), num(m)),
        limit(RIGHT, side(m), num(m)),
      ],
      "Use polynomial long division. The quotient without the remainder is the slant asymptote. Use its slope for the limits.",
    );
  },
  (i, d) => {
    const n = d.int(1, 4);
    const b = d.int(2, 6);
    const [y, s] = seek(
      () => d.different(2, -6, 6),
      (v) => v.every((k) => k !== 0),
    );
    const bottom = poly([
      [b, n],
      [d.int(1, 9), 0],
    ]);
    const plus = d.int(1, 9);
    return q(
      `Let f(x) = (axⁿ + ${plus})/(${bottom}). First, choose a and n so that the graph has the horizontal asymptote y = ${num(y)}. Second, choose new values of a and n so that the graph has a slant asymptote with slope ${num(s)}.`,
      [
        [`n for the asymptote y = ${num(y)}`, n],
        [`a for the asymptote y = ${num(y)}`, y * b],
        [`n for the slant asymptote with slope ${num(s)}`, n + 1],
        [`a for the slant asymptote with slope ${num(s)}`, s * b],
      ],
      "Decide which degree the numerator needs in each case. Then the quotient of the leading coefficients gives the height or the slope.",
    );
  },
);

// ---------- 938: one-sided limits ----------

/** The signs of a rational function to the left and to the right of its vertical asymptote c. */
const sidesAt = (c: number, a: number, top: Zero[], bottom: Zero[]) => {
  const order = (list: Zero[]) => list.reduce((n, [r, m]) => n + (r === c ? m : 0), 0);
  const rest = (list: Zero[]) => list.filter(([r]) => r !== c);
  const right = Math.sign(productValue(a, rest(top), c) * productValue(1, rest(bottom), c));
  return [right * (-1) ** (order(top) + order(bottom)), right];
};
const fromLeft = (c: number) => `Limit as x → ${num(c)}⁻ (from the left)`;
const fromRight = (c: number) => `Limit as x → ${num(c)}⁺ (from the right)`;
const LEFT_SIDE = "Limit from the left of the asymptote";
const RIGHT_SIDE = "Limit from the right of the asymptote";
const SIDE_HINT =
  "Factor and cancel first. The denominator factor that stays gives the asymptote. Find the sign of each factor for an input a little smaller, and then a little larger.";

const oneSidedLimits = rotate(
  938,
  (i, d) => {
    const goal = i % 2 ? 1 : -1;
    const [z, h, c, a] = seek(
      () => [...d.different(3, -8, 8), d.pick([1, 1, 2, -1, -2, 3])],
      ([z, h, c, a]) => a * (c - z) * goal > 0 && h !== 0,
    );
    const top = d.shuffle<Zero>([
      [z, 1],
      [h, 1],
    ]);
    const bottom = d.shuffle<Zero>([
      [h, 1],
      [c, 1],
    ]);
    const near = ratio(a * (h - z), h - c);
    return q(
      `Find the vertical asymptote of f(x) = ${over(product(a, top), product(1, bottom), false)}. Then find the two one-sided limits at the asymptote.`,
      [
        ["Vertical asymptote x =", c],
        limit(LEFT_SIDE, side(-goal), near),
        limit(RIGHT_SIDE, side(goal), near),
      ],
      SIDE_HINT,
    );
  },
  (i, d) => {
    const goal = i % 2 ? -1 : 1;
    const [z, h, c, a] = seek(
      () => [...d.different(3, -7, 7), d.pick([1, 1, 2, -1])],
      ([z, , c, a]) => a * (c - z) * goal > 0,
    );
    const top = times([a], times([-z, 1], [-h, 1]));
    const bottom = times([-h, 1], [-c, 1]);
    const near = ratio(a * (h - z), h - c);
    return q(
      `Find the vertical asymptote of g(x) = (${standard(top)})/(${standard(bottom)}). Then find the two one-sided limits at the asymptote.`,
      [
        ["Vertical asymptote x =", c],
        limit(LEFT_SIDE, side(-goal), near),
        limit(RIGHT_SIDE, side(goal), near),
      ],
      SIDE_HINT,
    );
  },
  (i, d) => {
    const goal = i % 2 ? 1 : -1;
    const [z, c, a] = seek(
      () => [...d.different(2, -8, 8), d.pick([1, 2, 3, -1, -2, -3])],
      ([z, c, a]) => a * (c - z) * goal > 0,
    );
    const extra = i % 3; // the number of factors x − c that cancel
    const top: Zero[] = [[z, 1]];
    if (extra) top.push([c, extra]);
    return q(
      `Find the vertical asymptote of f(x) = ${over(product(a, d.shuffle(top)), factor([c, 2 + extra]), true)}. Then find the two one-sided limits at the asymptote.`,
      [
        ["Vertical asymptote x =", c],
        limit(LEFT_SIDE, side(goal), num(a)),
        limit(RIGHT_SIDE, side(goal), num(a)),
      ],
      "Cancel the common factors. Look at the power of the factor that stays in the denominator. Then find the sign of the function on each side.",
    );
  },
  (i, d) => {
    const goal = i % 2 ? 1 : -1;
    const goals = [goal, i % 4 < 2 ? 1 : -1];
    const [z, c, e, a] = seek(
      () => [...d.different(3, -7, 7), d.pick([1, 2, 3, -1, -2, -3])],
      ([z, c, e, a]) =>
        c < e && a * (c - z) * (c - e) * goals[0] > 0 && a * (e - z) * (e - c) * goals[1] > 0,
    );
    const top: Zero[] = [[z, 1]];
    const bottom: Zero[] = [
      [c, 1],
      [e, 1],
    ];
    const [first, second] = [sidesAt(c, a, top, bottom), sidesAt(e, a, top, bottom)];
    const upper = Math.abs(a) === 1 ? standard([-a * z, a]) : product(a, top);
    return q(
      `Find the vertical asymptotes of f(x) = ${i % 3 ? over(product(a, top), product(1, d.shuffle(bottom)), false) : `${upper.startsWith("(") || !upper.includes(" ") || Math.abs(a) > 1 ? upper : `(${upper})`}/(${standard(times([-c, 1], [-e, 1]))})`}. Then find the four one-sided limits.`,
      [
        ["Smaller vertical asymptote x =", c],
        limit("From the left of the smaller asymptote", side(first[0])),
        limit("From the right of the smaller asymptote", side(first[1])),
        limit("From the left of the larger asymptote", side(second[0])),
        limit("From the right of the larger asymptote", side(second[1])),
      ],
      "Write each denominator factor. Work at one asymptote at a time. Use one test input on each side, and stay between the asymptotes and the zero.",
    );
  },
  (i, d) => {
    const goal = i % 2 ? -1 : 1;
    const [m, p, c] = seek(
      () => [d.nonzero(-4, 4), ...d.different(2, -9, 9)],
      ([m, p, c]) => m * (c - p) * goal > 0,
    );
    const f = (x: number) => round((m * (x - p)) / (x - c), 6);
    const [x1, x2] = [round(c - 0.1, 1), round(c + 0.1, 1)];
    return q(
      `Let f(x) = ${Math.abs(m) === 1 || p === 0 ? `(${standard([-m * p, m])})` : product(m, [[p, 1]])}/${c === 0 ? "x" : factor([c, 1])}. Test one input on each side of the vertical asymptote x = ${num(c)}. Then find the two one-sided limits.`,
      [
        [`f(${num(x1)})`, f(x1)],
        [`f(${num(x2)})`, f(x2)],
        limit(fromLeft(c), side(-goal), num(m)),
        limit(fromRight(c), side(goal), num(m)),
      ],
      "Calculate the numerator and the denominator for each test input. A denominator close to 0 gives a large quotient. Use the sign of the quotient.",
    );
  },
);

// ---------- 939: construct rational functions ----------

const constructions = rotate(
  939,
  (i, d) => {
    const [h1, h2, z, v] = d.different(4, -6, 6);
    const [low, high] = [h1, h2].sort(up);
    const show = (...r: number[]) =>
      product(
        1,
        r.map((x): Zero => [x, 1]),
      );
    return q(
      `Construct a rational function in factored form. The graph has holes at x = ${num(low)} and x = ${num(high)}. It has one vertical asymptote x = ${num(v)} and one zero x = ${num(z)}. All leading coefficients are 1. Choose the numerator and the denominator. Then find the height of the hole at x = ${num(h1)}. ${FRACTION_NOTE}`,
      [
        [
          "Numerator",
          show(low, high, z),
          d.shuffle([show(low, high, z), show(low, high, v), show(low, high), show(z)]),
        ],
        [
          "Denominator",
          show(low, high, v),
          d.shuffle([show(low, high, v), show(low, high, z), show(low, high), show(v)]),
        ],
        [`Height of the hole at x = ${num(h1)}`, (h1 - z) / (h1 - v)],
      ],
      "A hole needs the same factor in the numerator and in the denominator. Then place the factor of the zero and the factor of the asymptote. Use the simplified rule for the height.",
    );
  },
  (i, d) => {
    const [p, z, v, t] = d.different(4, -6, 6);
    const a = d.pick([2, 3, 4, 5, -1, -2, -3, -4]);
    return q(
      `Construct f(x) = a(x − h)(x − q)/[(x − h)(x − r)]. The graph has a hole at x = ${num(p)}, a zero at x = ${num(z)}, the vertical asymptote x = ${num(v)} and the horizontal asymptote y = ${num(a)}. Find the numbers in the rule. Then check your function. ${FRACTION_NOTE}`,
      [
        ["a", a],
        ["q", z],
        ["r", v],
        ["Height of the hole", (a * (p - z)) / (p - v)],
        [`f(${num(t)})`, (a * (t - z)) / (t - v)],
      ],
      "The numerator and the denominator have equal degrees. The quotient of their leading coefficients gives the horizontal asymptote. Use the simplified rule for the hole.",
    );
  },
  (i, d) => {
    const [p, z, v] = seek(
      () => d.different(3, -6, 6),
      (r) => !r.includes(0),
    );
    const a = d.pick([2, 3, 4, -1, -2, -3, 5, 6]);
    const point = ratio(a * z, v);
    return q(
      `Construct f(x) = a(x − h)(x − q)/[(x − h)(x − r)]. The graph has a hole at x = ${num(p)}, a zero at x = ${num(z)} and the vertical asymptote x = ${num(v)}. It goes through (0, ${point}). Find a. Then find the height of the hole and the horizontal asymptote. ${FRACTION_NOTE}`,
      [
        ["q", z],
        ["r", v],
        ["a", a],
        ["Height of the hole", (a * (p - z)) / (p - v)],
        ["Horizontal asymptote y =", a],
      ],
      "Write the factors first. Cancel the factor of the hole. Then substitute the coordinates of the given point and solve for a.",
    );
  },
  (i, d) => {
    const [n, a] = at(
      [
        [1, 1],
        [2, -1],
        [1, -1],
        [2, 1],
      ],
      i,
    );
    const [h, c] = d.different(2, -7, 7);
    return q(
      `Construct f(x) = a(x − h)/[(x − h)(x − c)ⁿ]. Use a = 1 or a = −1. Use n = 1 or n = 2. The graph has a hole at x = ${num(h)}. The limit of f(x) as x → ${num(c)}⁻ is ${side(a * (-1) ** n)}. The limit as x → ${num(c)}⁺ is ${side(a)}. Find the numbers in the rule. ${FRACTION_NOTE}`,
      [
        ["a", a],
        ["n", n],
        ["c", c],
        ["Height of the hole", a / (h - c) ** n],
      ],
      "Compare the two limits. Equal signs need an even power. Opposite signs need an odd power. Then use the sign on the right side to choose a.",
    );
  },
  (i, d) => {
    const goal = i % 2 ? 1 : -1;
    const [h, c, k] = seek(
      () => [...d.different(2, -6, 6), d.nonzero(-6, 6)],
      ([h, c, k]) => h * c !== 0 && k * (h - c) * goal > 0,
    );
    const a = k * (h - c);
    return q(
      `Construct f(x) = a(x − h)/[(x − h)(x − c)]. The graph has a hole at the point (${num(h)}, ${num(k)}). It has the vertical asymptote x = ${num(c)}. Find the numbers in the rule. Then find the y-intercept and a one-sided limit. ${FRACTION_NOTE}`,
      [["a", a], ["c", c], ["y-intercept", a / -c], limit(fromRight(c), side(goal), num(k))],
      "Cancel the common factor. The simplified rule gives the height of the hole at the canceled input. Use this height to find a.",
    );
  },
);

// ---------- 940: equivalent representations ----------

const representations = rotate(
  940,
  (i, d) => {
    const a = d.pick([1, 1, 2, 3, -1, -2]);
    if (i % 2) {
      const r = d.different(4, -7, 7);
      const [z, v] = [r.slice(0, 2).sort(up), r.slice(2).sort(up)];
      const top = times([a], times([-z[0], 1], [-z[1], 1]));
      return q(
        `Rewrite f(x) = (${standard(top)})/(${standard(times([-v[0], 1], [-v[1], 1]))}) in factored form. Use this form to find the features of the graph.`,
        [
          ["Smaller zero", z[0]],
          ["Larger zero", z[1]],
          ["Smaller vertical asymptote x =", v[0]],
          ["Larger vertical asymptote x =", v[1]],
          ["Horizontal asymptote y =", a],
        ],
        "Factor the numerator and the denominator. Look for a common factor. Use the expanded form for the horizontal asymptote.",
      );
    }
    const [h, z, v] = d.different(3, -7, 7);
    const top = times([a], times([-z, 1], [-h, 1]));
    return q(
      `Rewrite f(x) = (${standard(top)})/(${standard(times([-h, 1], [-v, 1]))}) in factored form. Use this form to find the features of the graph. ${FRACTION_NOTE}`,
      [
        ["Zero", z],
        ["Hole at x =", h],
        ["Height of the hole", (a * (h - z)) / (h - v)],
        ["Vertical asymptote x =", v],
        ["Horizontal asymptote y =", a],
      ],
      "Factor the numerator and the denominator. A common factor gives a hole. Use the simplified form for the height of the hole.",
    );
  },
  (i, d) => {
    const [m, k, r] = [d.nonzero(-5, 5), d.nonzero(-9, 9), d.nonzero(-12, 12)];
    const [c, e] = [d.nonzero(-7, 7), i % 3 === 2 ? 2 : 1];
    const bottom = [e === 2 ? 2 * c + 1 : c, e];
    const top = times([k, m], bottom);
    top[0] += r;
    return q(
      `Use long division to rewrite r(x) = (${standard(top)})/(${standard(bottom)}) as mx + k + R/(${standard(bottom)}). Then find the vertical asymptote. ${FRACTION_NOTE}`,
      [
        ["m", m],
        ["k", k],
        ["R", r],
        ["Vertical asymptote x =", -bottom[0] / e],
      ],
      "Divide the first terms. Multiply, subtract and repeat. The last remainder is R. The new form shows the slant asymptote.",
    );
  },
  (i, d) => {
    const [p, r, s, t] = seek(
      () => d.different(4, -8, 8),
      ([p, r, s, t]) => p + r !== 0 && s + t !== 0 && s * t !== 0,
    );
    const a = d.pick([2, 3, 4, -2, -3, 5]);
    const zeros = (...list: number[]) => list.map((x): Zero => [x, 1]);
    const top = times([a], times([-p, 1], [-r, 1]));
    const bottom = times([-s, 1], [-t, 1]);
    return q(
      `Expand g(x) = ${over(product(a, zeros(p, r)), product(1, zeros(s, t)), false)} to the form (Ax² + Bx + C)/(x² + Dx + E). Find the coefficients.`,
      [
        ["A", top[2]],
        ["B", top[1]],
        ["C", top[0]],
        ["D", bottom[1]],
        ["E", bottom[0]],
      ],
      "Multiply the two factors of the numerator. Then multiply each term by the number in front. Expand the denominator in the same way.",
    );
  },
  (i, d) => {
    const [a, z, v] = seek(
      () => [d.nonzero(-3, 3), d.int(-7, 7), d.nonzero(-3, 3)],
      ([a, z, v]) => {
        const size = Math.abs(a * (v - z));
        return z !== 0 && Math.abs(z - v) <= 4 && size >= 2 && size <= 4;
      },
    );
    const f = (x: number) => a + (a * (v - z)) / (x - v);
    // Each branch starts and stops where it leaves the window.
    const gap = Math.abs(a * (v - z)) / 4.4;
    const left = samples(v - 4 - gap, v - gap, 40, f);
    const right = samples(v + gap, v + 4 + gap, 40, f);
    const near = (list: number[]) =>
      list
        .map((k) => [v + k, round(f(v + k), 2)])
        .filter(([, y]) => y !== 0)
        .map(([x, y]) => `(${num(x)}, ${num(y)})`)
        .join(", ");
    return q(
      "The solid graph is a rational function f. It has two branches and no holes. The dashed line is its horizontal asymptote. Read the horizontal asymptote, the vertical asymptote between the branches and the zero. All three are whole numbers. Then write f(x) = (Ax + B)/(x + C).",
      [
        ["Zero", z],
        ["Vertical asymptote x =", v],
        ["A", a],
        ["B", -a * z],
        ["C", -v],
      ],
      "The zero gives a factor in the numerator. The vertical asymptote gives the denominator. The horizontal asymptote gives the leading coefficient of the numerator. Then expand.",
      {
        kind: "curve",
        points: [...left, ...right],
        split: 41,
        comparison: [
          [left[0][0], a],
          [right[40][0], a],
        ],
        description: `Two branches of a rational function and a dashed horizontal line. The left branch goes through ${near([-4, -2, -1])}. The right branch goes through ${near([1, 2, 4])}. Each branch gets close to the dashed line far from the center.`,
      },
    );
  },
  (i, d) => {
    if (i % 2) {
      const [m, r, c] = [d.nonzero(-6, 6), d.nonzero(-12, 12), d.nonzero(-8, 8)];
      return q(
        `Rewrite h(x) = ${num(m)} ${r > 0 ? "+" : "−"} ${Math.abs(r)}/${factor([c, 1])} as one fraction (Ax + B)/${factor([c, 1])}. Then find the horizontal asymptote and the zero. ${FRACTION_NOTE}`,
        [
          ["A", m],
          ["B", r - m * c],
          ["Horizontal asymptote y =", m],
          ["Zero", c - r / m],
        ],
        "Write the number in front as a fraction with the same denominator. Then add the numerators. The zero makes the new numerator 0.",
      );
    }
    const [p, r] = d.different(2, -7, 7);
    const [a, b] = seek(
      () => [d.nonzero(-6, 6), d.nonzero(-6, 6)],
      ([a, b]) => a + b !== 0 && b !== -1 && b !== 1,
    );
    return q(
      `Rewrite h(x) = ${num(a)}/${factor([p, 1])} ${b > 0 ? "+" : "−"} ${Math.abs(b)}/${factor([r, 1])} as one fraction (Ax + B)/(x² + Cx + D). Then find the zero. ${FRACTION_NOTE}`,
      [
        ["A", a + b],
        ["B", -a * r - b * p],
        ["C", -p - r],
        ["D", p * r],
        ["Zero", (a * r + b * p) / (a + b)],
      ],
      "Multiply each numerator by the other denominator. Add the numerators. Then expand the common denominator.",
    );
  },
);

// ---------- 943: successive differences ----------

const differences = (list: number[]) => list.slice(1).map((y, k) => round(y - list[k], 6));
const rows = (xs: number[], ys: number[]) =>
  xs.map((x, k) => `(${num(x)}, ${num(ys[k])})`).join(", ");
const spread = (list: number[]) => Math.max(...list) - Math.min(...list);
const MODELS = ["Linear", "Quadratic", "Cubic"];
const SCENES = [
  "The pairs give the time in seconds and the position of a cart in meters.",
  "The pairs give the week and the number of liters in a tank.",
  "The pairs give the minute and the temperature of an oven in degrees Celsius.",
  "The pairs give the hour and the height of a balloon in meters.",
  "The pairs give the distance along a road in kilometers and the height of the road in meters.",
];

const modelChoice = rotate(
  943,
  (i, d) => {
    const n = at([2, 1, 3], i);
    const start = d.int(0, 3);
    const cs = seek(
      () => [
        d.int(1, 30),
        d.nonzero(-6, 9),
        n > 1 ? d.nonzero(-3, 5) : 0,
        n > 2 ? d.pick([1, 2, -1]) : 0,
      ],
      (cs) => [0, 1, 2, 3, 4, 5, 6].every((k) => value(cs, start + k) > 0),
    );
    const xs = [0, 1, 2, 3, 4, 5].map((k) => start + k);
    const ys = xs.map((x) => value(cs, x));
    let list = ys;
    for (let k = 0; k < n; k++) list = differences(list);
    return q(
      `${at(SCENES, i + 1)} The data are ${rows(xs, ys)}. Calculate successive differences until they are constant. Choose the polynomial model of least degree that fits all the data. Then continue the pattern.`,
      [
        ["Degree of the model", n],
        ["Constant difference", list[0]],
        [`Output at the input ${start + 6}`, value(cs, start + 6)],
      ],
      "Subtract each output from the next output. If the differences are not equal, subtract again. Count the steps.",
    );
  },
  (i, d) => {
    const h = at([2, 3, 2, 5, 4], i);
    const line = i % 4 === 3;
    const cs = seek(
      () => [d.int(1, 20), d.nonzero(-4, 6), line ? 0 : d.nonzero(-2, 4)],
      (cs) => [0, 1, 2, 3, 4].every((k) => value(cs, k * h) > 0),
    );
    const xs = [0, 1, 2, 3, 4].map((k) => k * h);
    const ys = xs.map((x) => value(cs, x));
    return q(
      `The pairs give the time t in seconds and the position of a cart in meters: ${rows(xs, ys)}. Use successive differences to choose the polynomial of least degree that fits. Write it as p(t) = at² + bt + c. Enter 0 for a if the model is linear.`,
      [
        ["a", cs[2]],
        ["b", cs[1]],
        ["c", cs[0]],
      ],
      `The time step is ${h} s, not 1 s. Compare the first differences and then the second differences.`,
    );
  },
  (i, d) => {
    const n = at([1, 3, 2], i);
    const [ys, first, second] = seek(
      () => {
        const cs = [
          d.int(10, 40),
          d.nonzero(-5, 8),
          n > 1 ? d.nonzero(-3, 3) : 0,
          n > 2 ? d.pick([1, -1, 0.5]) : 0,
        ];
        const ys = [0, 1, 2, 3, 4, 5].map((x) => round(value(cs, x) + d.int(-1, 1) / 20, 2));
        return [ys, differences(ys), differences(differences(ys))];
      },
      ([ys, first, second]) => {
        const flat = [first, second, differences(second)].map((list) => spread(list) <= 0.5);
        return (
          ys.every((y) => y > 0) &&
          flat.indexOf(true) === n - 1 &&
          spread(ys) > 3 &&
          Math.min(...first.map(Math.abs)) > 0.3 &&
          Math.min(...ys.map((y) => (y * 20) % 20)) < 20 &&
          (n === 1 || Math.max(...second.map(Math.abs)) > 0.9)
        );
      },
    );
    return q(
      `${at(SCENES, i)} The measured data are ${rows([0, 1, 2, 3, 4, 5], ys)}. Measurements are not exact. Call a list of differences nearly constant if its largest and smallest values differ by 0.5 or less. Choose the polynomial model of least degree whose differences are nearly constant.`,
      [
        ["Smallest first difference", Math.min(...first)],
        ["Largest first difference", Math.max(...first)],
        ["Smallest second difference", Math.min(...second)],
        ["Largest second difference", Math.max(...second)],
        ["Model to use", MODELS[n - 1], MODELS],
      ],
      "Subtract each output from the next output to get the first differences. Then subtract again. If the second differences vary too much, test the third differences.",
    );
  },
  (i, d) => {
    const goal = i % 3;
    const gaps = seek(
      () => [d.int(1, 5), d.int(1, 5), d.int(1, 5)],
      (g) => new Set(g).size > 1,
    );
    const rate = d.pick([1.5, 2, 2.5, 3, 3.5, 4]);
    const step = d.pick([0.5, 1, 1.5]);
    const change = goal === 0 ? 0 : goal === 1 ? step : -step;
    const rates = [0, 1, 2].map((k) => (goal === 2 ? rate + 3 : rate) + k * change);
    const xs = [d.int(0, 4)];
    const ys = [d.int(3, 40)];
    gaps.forEach((g, k) => {
      xs.push(xs[k] + g);
      ys.push(round(ys[k] + g * rates[k], 2));
    });
    const options = [
      "Linear: the average rates are equal",
      "Not linear: the average rates increase",
      "Not linear: the average rates decrease",
    ];
    return q(
      `The pairs give the age of a puppy in weeks and its mass in hundreds of grams: ${rows(xs, ys)}. The time gaps are not equal. Find the average rate of change for each gap. Then choose the correct decision about a linear model.`,
      [
        ...rates.map((r, k): Field => [`Average rate from week ${xs[k]} to week ${xs[k + 1]}`, r]),
        ["Decision", options[goal], options],
      ],
      "Do not compare only the changes in mass. Divide each change by its number of weeks. Then compare the rates.",
    );
  },
);

// ---------- 944: rational models from contexts ----------

const rationalModels = rotate(
  944,
  (i, d) => {
    const [v, c, salt] = [d.int(2, 12) * 5, d.int(2, 9), d.int(2, 20) * 10];
    const room = d.pick([20, 25, 30, 40, 50, 60]);
    const [thing, unit] = at(
      [
        ["salt", "g"],
        ["sugar", "g"],
        ["fertilizer", "g"],
      ],
      i,
    );
    return q(
      `A tank holds ${v} L of water with ${salt} ${unit} of dissolved ${thing}. The tank can hold ${v + room} L. A solution with ${c} ${unit} of ${thing} per liter flows in. No liquid leaves. The volumes add. Write the concentration after x liters enter as C(x) = (A + Bx)/(D + x), in grams per liter. ${FRACTION_NOTE}`,
      [
        ["A", salt],
        ["B", c],
        ["D", v],
        ["Largest x in the domain (L)", room],
        ["Concentration when the tank is full (g/L)", (salt + c * room) / (v + room)],
      ],
      "Write the total mass after x liters enter. Write the total volume after x liters enter. Then divide.",
    );
  },
  (i, d) => {
    const [fixed, each, most] = [d.int(6, 40) * 12, d.int(3, 15), d.pick([24, 30, 36, 40, 48, 60])];
    const n = d.pick([8, 12, 16, 20, 24]);
    const [group, cost, item] = at(
      [
        ["A group rents a bus", "The bus costs", "rider"],
        ["A club rents a hall", "The hall costs", "guest"],
        ["A class rents a boat", "The boat costs", "passenger"],
        ["A team rents a gym", "The gym costs", "player"],
      ],
      i,
    );
    return q(
      `${group}. ${cost} $${fixed}. Each ${item} also pays $${each} for a ticket. There is space for ${most} people. Write the average cost per ${item}, in dollars, for n people as A(n) = (P + Rn)/n. ${FRACTION_NOTE}`,
      [
        ["P", fixed],
        ["R", each],
        ["Smallest n in the domain", 1],
        ["Largest n in the domain", most],
        [`Average cost for ${n} people (dollars)`, (fixed + each * n) / n],
      ],
      "Write the total cost for n people first. Then divide the total cost by the number of people. The domain contains whole numbers of people.",
    );
  },
  (i, d) => {
    const [fixed, each, free, most] = [
      d.int(5, 30) * 10,
      d.int(2, 12),
      d.int(2, 9),
      d.pick([60, 80, 100, 120, 150]),
    ];
    const n = d.pick([25, 35, 40, 50]);
    const [maker, item] = at(
      [
        ["A baker", "cakes"],
        ["An artist", "posters"],
        ["A school", "programs"],
        ["A farmer", "baskets"],
      ],
      i,
    );
    const the = maker.replace(/^An?/, "The");
    return q(
      `${maker} makes n ${item}. The fixed cost is $${fixed}. Each of the ${item} costs $${each} to make. ${the} gives away ${free} of the ${item} and sells all the others. ${the} can make at most ${most}. At least one is sold. Write the total cost for each one that is sold as S(n) = (P + Rn)/(n − K). ${FRACTION_NOTE}`,
      [
        ["P", fixed],
        ["R", each],
        ["K", free],
        ["Smallest n in the domain", free + 1],
        [`S(${n}) in dollars`, (fixed + each * n) / (n - free)],
      ],
      "The fixed cost and the cost of all n items count. Only some of the items are sold. Divide the total cost by the number that is sold.",
    );
  },
  (i, d) => {
    const [played, left] = [d.int(8, 30), d.int(5, 20)];
    const won = d.int(3, played - 3);
    const next = d.int(2, left);
    const [who, act, result] = at(
      [
        ["The team", "plays", "wins"],
        ["The goalkeeper", "faces", "saves"],
        ["The archer", "shoots", "hits"],
      ],
      i,
    );
    const thing = at(["games", "shots", "arrows"], i);
    return q(
      `${who} ${act} ${played} ${thing} and ${result} ${won} of them. There are ${left} more ${thing}. Assume that ${who.toLowerCase()} ${result} each of the next x ${thing}. Write the success rate after these x ${thing} as W(x) = (A + x)/(B + x). ${FRACTION_NOTE}`,
      [
        ["A", won],
        ["B", played],
        ["Largest x in the domain", left],
        ["W(0)", won / played],
        [`W(${next})`, (won + next) / (played + next)],
      ],
      `Write the number of successes after x more ${thing}. Write the total number of ${thing}. Then divide.`,
    );
  },
);

// ---------- 945: regression models ----------

/** The least-squares polynomial of the given degree, from the constant term up. */
const fit = (xs: number[], ys: number[], degree: number) => {
  const size = degree + 1;
  const m = Array.from({ length: size }, (_, r) => [
    ...Array.from({ length: size }, (_, c) => xs.reduce((s, x) => s + x ** (r + c), 0)),
    xs.reduce((s, x, k) => s + ys[k] * x ** r, 0),
  ]);
  for (let c = 0; c < size; c++) {
    const pivot = m
      .slice(c)
      .reduce((b, row, k) => (Math.abs(row[c]) > Math.abs(m[b][c]) ? c + k : b), c);
    [m[c], m[pivot]] = [m[pivot], m[c]];
    for (let r = 0; r < size; r++) {
      if (r === c) continue;
      const f = m[r][c] / m[c][c];
      m[r] = m[r].map((v, k) => v - f * m[c][k]);
    }
  }
  return m.map((row, r) => row[size] / row[r]);
};
/** False if the last digit of the rounded number is not sure. */
const clear = (x: number, places: number) => {
  const part = Math.abs(x * 10 ** places) % 1;
  return Math.abs(part - 0.5) > 0.05;
};
const INSIDE = "Interpolation: the input is inside the data range";
const POSSIBLE = "Extrapolation: the output is possible in this context";
const IMPOSSIBLE = "Extrapolation: the output is not possible in this context";
const JUDGMENTS = [INSIDE, POSSIBLE, IMPOSSIBLE];
const judge = (x: number, y: number, xs: number[]) =>
  x <= Math.max(...xs) ? INSIDE : y >= 0 && y <= 100 ? POSSIBLE : IMPOSSIBLE;
const PERCENTS = [
  "the percentage of theater seats that are filled",
  "the percentage of homes with solar panels",
  "the percentage of members who use an app",
  "the percentage of a battery charge that remains",
  "the percentage of trees with new leaves",
];
const PLACES3 = "Round each coefficient to 3 decimal places.";
/** All coefficients of a model, from the highest power down. */
const coefficients = (cs: number[], names: string): Field[] =>
  [...names].map((name, k) => [name, round(cs[cs.length - 1 - k], 3) + 0]);
type Data = { xs: number[]; ys: number[]; cs: number[]; x: number; y: number };
/** Percentages near a polynomial, with a prediction that has the wanted judgment. */
const percentData = (d: Dice, degree: number, goal: string, xs: () => number[]) =>
  seek(
    (): Data => {
      const inputs = xs();
      const mean = inputs.reduce((a, b) => a + b, 0) / inputs.length;
      const [a, b, c, e] = [
        d.int(25, 75),
        d.nonzero(-40, 40) / 10,
        degree > 1 ? d.nonzero(-12, 12) / 20 : 0,
        degree > 2 ? d.nonzero(-9, 9) / 100 : 0,
      ];
      const ys = inputs.map((x) => Math.round(value([a, b, c, e], x - mean) + d.int(-12, 12) / 10));
      const cs = fit(inputs, ys, degree);
      const last = Math.max(...inputs);
      const x = goal === INSIDE ? d.int(inputs[0] + 1, last - 1) : last + d.int(1, 14);
      return { xs: inputs, ys, cs, x, y: value(cs, x) };
    },
    ({ xs, ys, cs, x, y }) =>
      ys.every((v) => v >= 3 && v <= 97) &&
      !xs.includes(x) &&
      judge(x, y, xs) === goal &&
      Math.abs(y) < 900 &&
      Math.abs(y) > 2 &&
      Math.abs(y - 100) > 2 &&
      spread(ys) > 8 &&
      new Set(ys).size === ys.length &&
      Math.abs(cs[degree]) > 0.01 &&
      cs.every((c) => clear(c, 3)) &&
      clear(y, 2) &&
      xs.every((v, k) => clear(ys[k] - value(cs, v), 2)),
  );
const unequal = (d: Dice, count: number, first: number) => () => {
  const xs = [first];
  while (xs.length < count) xs.push(xs[xs.length - 1] + d.int(1, 4));
  return xs;
};

const regressions = rotate(
  945,
  (i, d) => {
    const goal = at([POSSIBLE, IMPOSSIBLE, INSIDE], i);
    const step = d.pick([2, 3, 4]);
    const { xs, ys, cs } = percentData(d, 1, goal, () => [0, 1, 2, 3, 4].map((k) => k * step));
    return q(
      `The pairs give the week and ${at(PERCENTS, i)}: ${rows(xs, ys)}. Use a calculator to fit a least-squares line y = mx + b. ${PLACES3}`,
      coefficients(cs, "mb"),
      "Enter the inputs and the outputs in two lists. Run linear regression. The number in front of x is m.",
    );
  },
  (i, d) => {
    const goal = at([IMPOSSIBLE, INSIDE, POSSIBLE], i);
    const { xs, ys, cs } = percentData(d, 2, goal, unequal(d, 6, 0));
    return q(
      `The pairs give the month and ${at(PERCENTS, i + 2)}: ${rows(xs, ys)}. Use a calculator to fit a quadratic regression y = ax² + bx + c. ${PLACES3}`,
      coefficients(cs, "abc"),
      "Enter the data in two lists. Run quadratic regression. Keep the sign of each coefficient.",
    );
  },
  (i, d) => {
    const goal = at([INSIDE, POSSIBLE, IMPOSSIBLE], i);
    const { xs, ys, cs } = percentData(d, 3, goal, unequal(d, 6, 0));
    return q(
      `The pairs give the year after 2015 and ${at(PERCENTS, i + 1)}: ${rows(xs, ys)}. Use a calculator to fit a cubic regression y = ax³ + bx² + cx + d. ${PLACES3}`,
      coefficients(cs, "abcd"),
      "Enter the data in two lists. Run cubic regression. Keep the sign of each coefficient.",
    );
  },
  (i, d) => {
    const n = i % 2 ? 2 : 1;
    const goal = at([IMPOSSIBLE, POSSIBLE, INSIDE, INSIDE, IMPOSSIBLE, POSSIBLE], i);
    const step = d.pick([2, 4]);
    const { xs, ys, cs } = seek(
      () => percentData(d, n, goal, () => [0, 1, 2, 3, 4, 5].map((k) => k * step)),
      ({ ys }) => {
        const first = differences(ys);
        const flat = [first, differences(first)].map((list) => spread(list) <= 3);
        return n === 1 ? flat[0] : !flat[0] && flat[1] && spread(first) > 6;
      },
    );
    return q(
      `The pairs give the day and ${at(PERCENTS, i + 3)}: ${rows(xs, ys)}. Call a list of differences nearly constant if its values differ by 3 or less. Choose a linear model if the first differences are nearly constant. Choose a quadratic model if only the second differences are nearly constant. Fit your model with a calculator. ${PLACES3}`,
      [
        ["Model to fit", MODELS[n - 1], [...MODELS.slice(0, 2), "Neither"]],
        [`Coefficient of the highest power of x, to 3 decimal places`, round(cs[n], 3)],
        ["Constant term, to 3 decimal places", round(cs[0], 3)],
      ],
      "Subtract each percentage from the next percentage. Compare these differences first. Then run the correct regression.",
    );
  },
);

// ---------- a given model answers questions about its data ----------

/** The model in the question has rounded coefficients. All answers use these coefficients. */
const givenModel = (d: Dice, degree: number, goal: string, xs: () => number[]) =>
  seek(
    () => {
      const data = percentData(d, degree, goal, xs);
      const cs = data.cs.map((c) => round(c, 3) + 0);
      return { ...data, cs, y: value(cs, data.x), k: d.int(1, data.xs.length - 1) };
    },
    ({ xs, ys, cs, x, y, k }) =>
      judge(x, y, xs) === goal &&
      Math.abs(y) > 1 &&
      Math.abs(y - 100) > 1 &&
      clear(y, 2) &&
      clear(ys[k] - value(cs, xs[k]), 2),
  );
const KEEP = "Use the coefficients of this model as they are.";
const GOALS = [POSSIBLE, IMPOSSIBLE, INSIDE];
const modelAnswers = rotate(
  1945,
  (i, d) => {
    const step = d.pick([2, 3, 4]);
    const { xs, ys, cs, x, y, k } = givenModel(d, 1, at(GOALS, i), () =>
      [0, 1, 2, 3, 4].map((n) => n * step),
    );
    return q(
      `The pairs give the week x and ${at(PERCENTS, i + 1)}: ${rows(xs, ys)}. The line y = ${standard(cs)} is a model of the data. ${KEEP} Find the residual at week ${xs[k]}. Predict the percentage at week ${x} and judge the prediction.`,
      [
        [`Residual at week ${xs[k]}, to 2 decimal places`, round(ys[k] - value(cs, xs[k])) + 0],
        [`Prediction for week ${x}, to 2 decimal places`, round(y)],
        ["Judgment of the prediction", judge(x, y, xs), JUDGMENTS],
      ],
      "Residual = actual value − predicted value. Compare the new input with the data range. Then compare the output with 0% and 100%.",
    );
  },
  (i, d) => {
    const { xs, ys, cs, x, y, k } = givenModel(d, 2, at(GOALS, i + 1), unequal(d, 6, 0));
    return q(
      `The pairs give the month x and ${at(PERCENTS, i + 3)}: ${rows(xs, ys)}. The quadratic function y = ${standard(cs)} is a model of the data. ${KEEP} Find the predicted percentage at month ${xs[k]} and the residual there. Then predict the percentage at month ${x} and judge the prediction.`,
      [
        [`Predicted percentage at month ${xs[k]}, to 2 decimal places`, round(value(cs, xs[k]))],
        [`Residual at month ${xs[k]}, to 2 decimal places`, round(ys[k] - value(cs, xs[k])) + 0],
        [`Prediction for month ${x}, to 2 decimal places`, round(y)],
        ["Judgment of the prediction", judge(x, y, xs), JUDGMENTS],
      ],
      "Put the input in parentheses and square it first. Residual = actual value − predicted value. Compare the new input with the data range.",
    );
  },
  (i, d) => {
    const { xs, ys, cs, x, y, k } = givenModel(d, 3, at(GOALS, i + 2), unequal(d, 6, 0));
    return q(
      `The pairs give the year after 2015 and ${at(PERCENTS, i + 2)}: ${rows(xs, ys)}. The cubic function y = ${standard(cs)} is a model of the data, with x in years after 2015. ${KEEP} Find the residual for ${2015 + xs[k]}. Predict the percentage for ${2015 + x} and judge the prediction.`,
      [
        [`Value of x for ${2015 + x}`, x],
        [`Residual for ${2015 + xs[k]}, to 2 decimal places`, round(ys[k] - value(cs, xs[k])) + 0],
        [`Prediction for ${2015 + x}, to 2 decimal places`, round(y)],
        ["Judgment of the prediction", judge(x, y, xs), JUDGMENTS],
      ],
      "Change each calendar year to years after 2015. Then put the input in the model. Compare the new input with the data range.",
    );
  },
  (i, d) => {
    const step = d.pick([2, 3, 5]);
    const { xs, cs, x, y, goal, when } = seek(
      () => {
        const data = givenModel(d, 1, at(GOALS, i + 1), () => [0, 1, 2, 3, 4].map((n) => n * step));
        const goal = d.int(2, 19) * 5;
        return { ...data, goal, when: (goal - data.cs[0]) / data.cs[1] };
      },
      ({ xs, when }) => when > 0.5 && when < xs[4] * 2 && clear(when, 1),
    );
    return q(
      `The line y = ${standard(cs)} is a model of ${at(PERCENTS, i)} at day x. The data were measured from day 0 to day ${xs[4]}. ${KEEP} Find when the model gives ${goal}%. Then predict the percentage at day ${x} and judge the prediction.`,
      [
        [`Value of x that gives ${goal}%, to 1 decimal place`, round(when, 1)],
        [`Prediction for day ${x}, to 2 decimal places`, round(y)],
        ["Judgment of the prediction", judge(x, y, xs), JUDGMENTS],
      ],
      "For the first answer, put the percentage in the place of y and solve for x. For the second answer, put the day in the place of x.",
    );
  },
);

// ---------- 946: sequences from given terms ----------

/** The first three options are correct for a sequence that starts at index 0, 1 or 2. */
const INPUTS = (last: number) => [
  ...[0, 1, 2].map((first) => `Whole numbers from ${first} to ${last}`),
  `All real numbers from 0 to ${last}`,
];

const ROWS: [story: string, unit: string][] = [
  ["The height of a drone, in meters, changes by one constant amount each hour", "hour"],
  ["The balance of an account, in dollars, changes by one constant amount each week", "week"],
  ["The number of chairs in a row changes by one constant amount from each row to the next", "row"],
  ["The volume of water in a tank, in liters, changes by one constant amount each day", "day"],
  ["The number of members changes by one constant amount each month", "month"],
];
const arithmeticRules = rotate(
  946,
  (i, d) => {
    const [k, gap] = [d.int(2, 5), d.pick([2, 4, 5, 6])];
    const [step, start] = seek(
      () => [d.nonzero(-9, 9) / d.pick([1, 1, 2]), d.int(-20, 40)],
      ([step]) => gap % 2 === 0 || step % 1 === 0,
    );
    const a = (n: number) => start + step * n;
    const far = d.pick([15, 20, 24, 30]);
    return q(
      `An arithmetic sequence has a${sub(k)} = ${num(a(k))} and a${sub(k + gap)} = ${num(a(k + gap))}. Write the rule as aₙ = c + dn. Then find a${sub(far)}.`,
      [
        ["d", step],
        ["c", start],
        [`a${sub(far)}`, a(far)],
      ],
      "Divide the change in the terms by the change in the index. Then go back to index 0 to find c.",
    );
  },
  (i, d) => {
    const [story, unit] = at(ROWS, i);
    const first = at([0, 1, 2, 1, 2, 0, 2], i);
    const [k, gap] = [first + d.int(first ? 0 : 1, 2), d.int(2, 5)];
    const far = k + gap + d.int(1, 3);
    const [step, start] = seek(
      () => [d.nonzero(-12, 15), d.int(20, 260)],
      ([step, start]) => start + step * (far + 1) > 0 && start + step * first > 0,
    );
    const a = (n: number) => start + step * n;
    const domain = INPUTS(far + 1);
    return q(
      `${story}. The value for ${unit} ${k} is ${a(k)}. The value for ${unit} ${k + gap} is ${a(k + gap)}. The first value is for ${unit} ${first}. The last value is for ${unit} ${far + 1}. Write aₙ = c + dn for the value for ${unit} n. Then find the value for ${unit} ${far}.`,
      [
        ["d", step],
        ["c", start],
        [`Value for ${unit} ${far}`, a(far)],
        ["Inputs of this sequence", domain[first], d.shuffle(domain)],
      ],
      "Divide the change in the values by the change in n. Then find c, the value of the rule at n = 0. The inputs are the numbers that have a value.",
    );
  },
);
const geometricRules = rotate(
  1946,
  (i, d) => {
    const [top, bottom, gap, k] = seek(
      () => [
        ...d.pick([
          [2, 1],
          [-2, 1],
          [3, 1],
          [-3, 1],
          [4, 1],
          [-4, 1],
          [1, 2],
          [-1, 2],
          [1, 3],
          [3, 2],
          [5, 1],
        ]),
        d.pick([3, 3, 5]),
        d.int(1, 3),
      ],
      ([top, , gap]) => gap === 3 || Math.abs(top) < 3,
    );
    const start = d.nonzero(-4, 6) * bottom ** (k + gap);
    const g = (n: number) => (start * top ** n) / bottom ** n;
    const far = k + gap + d.int(1, 2);
    return q(
      `A geometric sequence has g${sub(k)} = ${num(g(k))} and g${sub(k + gap)} = ${num(g(k + gap))}. All terms are real numbers. Write the rule as gₙ = a·rⁿ. Then find g${sub(far)}. ${FRACTION_NOTE}`,
      [
        ["r", top / bottom],
        ["a", start],
        [`g${sub(far)}`, g(far)],
      ],
      `Divide the later term by the earlier term. The quotient is r to the power ${gap}. Then go back to index 0 to find a.`,
    );
  },
  (i, d) => {
    const [top, bottom] = at(
      [
        [2, 1],
        [1, 2],
        [3, 1],
        [3, 2],
      ],
      i,
    );
    const first = at([0, 1, 2, 1, 2, 0, 2, 0, 1], i);
    const [k, gap] = [first + d.int(first ? 0 : 1, 1), d.pick([2, 4])];
    const start = d.int(1, 5) * bottom ** (k + gap);
    const g = (n: number) => (start * top ** n) / bottom ** n;
    const far = k + gap + 1;
    const [story, unit] = at(
      [
        ["A colony of cells changes by one constant positive factor each hour", "hour"],
        ["The mass of a sample, in grams, changes by one constant positive factor each day", "day"],
        ["The number of visitors changes by one constant positive factor each week", "week"],
      ],
      i,
    );
    const domain = INPUTS(far + 1);
    return q(
      `${story}. The value at the end of ${unit} ${k} is ${commas(g(k))}. The value at the end of ${unit} ${k + gap} is ${commas(g(k + gap))}. The first value is for ${unit} ${first}. The last value is for ${unit} ${far + 1}. Write gₙ = a·rⁿ for the values that are recorded one time each ${unit}. Find the value for ${unit} ${far}. ${FRACTION_NOTE}`,
      [
        ["r", top / bottom],
        ["a", start],
        [`Value for ${unit} ${far}`, g(far)],
        ["Inputs of this sequence", domain[first], d.shuffle(domain)],
      ],
      "Divide the later value by the earlier value. Count how many times the factor acts between them. The factor is positive. Then find a, the value of the rule at n = 0.",
    );
  },
);

// ---------- 947: arithmetic, geometric or neither ----------

const TYPES = ["Arithmetic", "Geometric", "Neither"];
type Kind = 0 | 1 | 2;
/** Four or five terms of the wanted type, with its constant difference or ratio. */
const sample = (d: Dice, kind: Kind) => {
  const count = d.int(4, 5);
  const list = (f: (n: number) => number) => Array.from({ length: count }, (_, n) => f(n));
  if (kind === 0) {
    const [a, step] = [d.int(-12, 20), d.nonzero(-9, 9)];
    return { terms: list((n) => a + n * step), constant: step };
  }
  if (kind === 1) {
    const [top, bottom] = d.pick([
      [2, 1],
      [3, 1],
      [-2, 1],
      [-3, 1],
      [1, 2],
      [-1, 2],
      [1, 3],
      [4, 1],
      [3, 2],
    ]);
    const a = d.nonzero(-4, 5) * bottom ** (count - 1);
    return { terms: list((n) => (a * top ** n) / bottom ** n), constant: top / bottom };
  }
  const [a, s, u] = [d.int(1, 9), d.int(1, 6), d.int(1, 4)];
  return {
    terms: d.pick([
      list((n) => a + s * n + u * n * n),
      list((n) => a + s * (2 ** n - 1) + (a === s ? 1 : 0)),
      list((n) => (n + a) ** 2),
      list((n) => (n % 2 ? a + s : a) + n * u),
    ]),
    constant: 0,
  };
};
const typeOf = (terms: number[]): Kind =>
  spread(differences(terms)) === 0
    ? 0
    : terms.slice(2).every((t, k) => t * terms[k] === terms[k + 1] ** 2)
      ? 1
      : 2;
const typed = (d: Dice, kind: Kind) =>
  seek(
    () => sample(d, kind),
    ({ terms }) => typeOf(terms) === kind,
  );
const KIND_SETS: Kind[][] = [
  [0, 1, 2],
  [1, 2, 0],
  [2, 0, 1],
  [1, 0, 1],
  [2, 1, 2],
  [0, 2, 0],
  [2, 2, 1],
  [0, 0, 2],
  [1, 1, 0],
  [0, 1, 1],
];

const classified = rotate(
  947,
  (i, d) => {
    const kinds = at(KIND_SETS, i);
    const lists = kinds.map((kind) => typed(d, kind));
    const asked = d.pick([0, 1, 2].filter((k) => kinds[k] !== 2));
    return q(
      `Classify each finite sequence. Sequence A is ${lists[0].terms.map(num).join(", ")}. Sequence B is ${lists[1].terms.map(num).join(", ")}. Sequence C is ${lists[2].terms.map(num).join(", ")}. Sequence ${"ABC"[asked]} has a common difference or a common ratio. Give this number. ${FRACTION_NOTE}`,
      [
        ...kinds.map((kind, k): Field => [`Sequence ${"ABC"[k]}`, TYPES[kind], TYPES]),
        [`Common difference or ratio of sequence ${"ABC"[asked]}`, lists[asked].constant],
      ],
      "Subtract consecutive terms and compare all the differences. If they are not equal, divide consecutive terms and compare all the ratios.",
    );
  },
  (i, d) => {
    const kind = at<Kind>([1, 2, 0], i);
    const [a, b, k] = [d.nonzero(-9, 9), d.nonzero(-9, 9), d.pick([2, 3, 4, -2])];
    const base = k < 0 ? `(${num(k)})` : String(k);
    const [rule, f]: [string, (n: number) => number] =
      kind === 0
        ? [
            poly(
              [
                [b, 0],
                [a, 1],
              ],
              "n",
            ),
            (n) => a * n + b,
          ]
        : kind === 1
          ? [`${num(a)} · ${base}ⁿ`, (n) => a * k ** n]
          : d.pick<[string, (n: number) => number]>([
              [
                poly(
                  [
                    [a, 2],
                    [b, 0],
                  ],
                  "n",
                ),
                (n) => a * n * n + b,
              ],
              [`${base}ⁿ ${b < 0 ? "−" : "+"} ${Math.abs(b)}`, (n) => k ** n + b],
              [`${num(a)}n(n + ${Math.abs(b)})`, (n) => a * n * (n + Math.abs(b))],
            ]);
    const show =
      Math.abs(a) === 1
        ? rule.replace(/^(−?)1( · |n)/, (_, s, x) => s + (x === "n" ? "n" : ""))
        : rule;
    return q(
      `A sequence has the rule sₙ = ${show} for n = 1, 2, 3, 4. Calculate the first three terms. Then classify the sequence.`,
      [
        ["s₁", f(1)],
        ["s₂", f(2)],
        ["s₃", f(3)],
        ["Type of sequence", TYPES[kind], TYPES],
      ],
      "Put n = 1, n = 2 and n = 3 in the rule. Then compare the two differences and the two ratios.",
    );
  },
  (i, d) => {
    const kind = at<Kind>([2, 0, 1], i);
    const [a, r] = [d.int(1, 9) * d.pick([1, 1, -1]), d.pick([2, 3, 4, 5, -2, -3])];
    const b = a * r;
    const [plus, by] = [2 * b - a, b * r];
    const third =
      kind === 0
        ? plus
        : kind === 1
          ? by
          : seek(
              () => b + d.nonzero(-12, 12),
              (v) => v !== plus && v !== by,
            );
    return q(
      `The first two terms of a sequence are ${num(a)} and ${num(b)}. Find the third term if the sequence is arithmetic. Find the third term if it is geometric. The actual third term is ${num(third)}. Classify the sequence of these three terms.`,
      [
        ["Third term if arithmetic", plus],
        ["Third term if geometric", by],
        ["Type of the sequence with the actual third term", TYPES[kind], TYPES],
      ],
      "Find the difference of the two terms and add it one more time. Find the ratio of the two terms and multiply by it one more time.",
    );
  },
);

// ---------- 948: linear and exponential change ----------

const PATTERNS = ["Linear", "Exponential", "Neither"];
/** Five outputs at equal steps. The constant is the change or the factor for one step. */
const outputs = (d: Dice, kind: Kind) => {
  if (kind === 0) {
    const [a, m] = [d.int(-6, 30), d.nonzero(-7, 9)];
    return { ys: [0, 1, 2, 3, 4].map((k) => a + m * k), constant: m };
  }
  if (kind === 1) {
    const [a, top, bottom] = d.pick([
      [d.int(1, 6), 2, 1],
      [d.int(1, 4), 3, 1],
      [0.5, 4, 1],
      [d.int(1, 9) * 16, 1, 2],
      [d.int(1, 3) * 81, 1, 3],
      [d.int(1, 4) * 16, 3, 2],
      [d.int(1, 5) * 100, 1, 2],
    ]);
    return {
      ys: [0, 1, 2, 3, 4].map((k) => (a * top ** k) / bottom ** k),
      constant: top / bottom,
    };
  }
  const [a, s, u] = [d.int(-3, 6), d.int(-3, 6), d.int(1, 3)];
  return {
    ys: d.pick([
      [0, 1, 2, 3, 4].map((k) => a + s * k + u * k * k),
      [0, 1, 2, 3, 4].map((k) => a + s + u * 2 ** (k + 1)),
      [0, 1, 2, 3, 4].map((k) => (k + u) ** 2 - a * a),
    ]),
    constant: 0,
  };
};
const patternOf = (ys: number[]): Kind =>
  spread(differences(ys)) === 0
    ? 0
    : ys.every((y) => y !== 0) &&
        ys.slice(2).every((y, k) => Math.abs((y * ys[k]) / ys[k + 1] ** 2 - 1) < 1e-9)
      ? 1
      : 2;
const patterned = (d: Dice, kind: Kind) =>
  seek(
    () => outputs(d, kind),
    ({ ys }) => patternOf(ys) === kind,
  );
const inputs = (d: Dice) => {
  const [start, step] = [d.int(0, 5), d.pick([1, 2, 3, 5, 10])];
  return [0, 1, 2, 3, 4].map((k) => start + k * step);
};
const table = (name: string, xs: number[], ys: number[]) =>
  `Table ${name} has x = ${xs.join(", ")} and outputs ${ys.map(num).join(", ")}.`;

const equalIntervals = rotate(
  948,
  (i, d) => {
    const kinds = at(KIND_SETS, i + 3);
    const tables = kinds.map((kind) => patterned(d, kind));
    const asked = d.pick([0, 1, 2].filter((k) => kinds[k] !== 2));
    return q(
      `${tables.map(({ ys }, k) => table("ABC"[k], inputs(d), ys)).join(" ")} Classify each pattern. Table ${"ABC"[asked]} has a constant change or a constant factor from each row to the next row. Give this number. ${FRACTION_NOTE}`,
      [
        ...kinds.map((kind, k): Field => [`Table ${"ABC"[k]}`, PATTERNS[kind], PATTERNS]),
        [`Constant change or factor in table ${"ABC"[asked]}`, tables[asked].constant],
      ],
      "Check that the input steps in a table are equal. Compare the differences of the outputs. Then compare the ratios of the outputs.",
    );
  },
  (i, d) => {
    const step = d.pick([2, 2, 3]);
    const unit = step === 2 ? d.pick([2, 3, 4, 5]) : d.pick([2, 3]);
    const [m, b, a, x0] = [d.nonzero(-7, 9), d.int(-9, 30), d.int(1, 6), d.int(0, 3)];
    const f = (k: number) => b + m * step * k;
    const g = (k: number) => a * unit ** (step * k);
    const xs = [0, 1, 2].map((k) => x0 + step * k);
    const list = (h: (k: number) => number) => [0, 1, 2].map((k) => num(h(k))).join(", ");
    return q(
      `At x = ${xs.join(", ")}, a linear function f has the outputs ${list(f)}. At the same inputs, an exponential function g has the outputs ${list(g)}. Compare the change on each interval of length ${step}. Then find the change of f and the factor of g for each interval of length 1.`,
      [
        [`Change of f on each interval of length ${step}`, m * step],
        [`Factor of g on each interval of length ${step}`, unit ** step],
        ["Change of f for one unit of x", m],
        ["Factor of g for one unit of x", unit],
      ],
      `Subtract outputs for f. Divide outputs for g. One interval contains ${step} equal unit steps. The unit factor acts ${step} times.`,
    );
  },
  (i, d) => {
    const [m, b, a, k, h] = seek(
      () => [d.nonzero(-9, 9), d.int(-9, 20), d.int(2, 9), d.pick([2, 3, 4, 5]), d.int(2, 4)],
      ([, , , k, h]) => k ** h < 100,
    );
    const x = d.int(1, 3);
    const f = poly([
      [m, 1],
      [b, 0],
    ]);
    const change = (from: number) => a * k ** (from + h) - a * k ** from;
    return q(
      `Compare f(x) = ${f} and g(x) = ${a} · ${k}ˣ on two intervals of length ${h}. The first interval goes from x = 0 to x = ${h}. The second interval goes from x = ${x} to x = ${x + h}. The change is the last output minus the first output. The factor is the last output divided by the first output.`,
      [
        ["Change of f on the second interval", m * h],
        ["Change of g on the first interval", change(0)],
        ["Change of g on the second interval", change(x)],
        ["Factor of g on the second interval", k ** h],
      ],
      "Find the output of each function at the ends of each interval. Then see which quantity is the same on both intervals.",
    );
  },
  (i, d) => {
    const step = d.pick([1, 2, 4, 5, 10]);
    const [y0, r] = [d.int(2, 9) * (i % 3 === 0 ? 4 : 1), at([1.5, 2, 3], i)];
    const y1 = y0 * r;
    const [line, power] = [y1 + (y1 - y0), y1 * r];
    const kind = at<Kind>([1, 0, 2, 0, 1], i);
    const third =
      kind === 0
        ? line
        : kind === 1
          ? power
          : seek(
              () => y1 + d.int(1, 20),
              (v) => v !== line && v !== power,
            );
    return q(
      `A quantity is ${y0} at x = 0 and ${num(y1)} at x = ${step}. Predict the quantity at x = ${2 * step} with a linear pattern. Predict it with an exponential pattern. The measured quantity at x = ${2 * step} is ${num(third)}. Choose the pattern that all three values fit exactly.`,
      [
        ["Linear prediction", line],
        ["Exponential prediction", power],
        ["Pattern of the three values", PATTERNS[kind], PATTERNS],
      ],
      "The two intervals have equal lengths. A linear pattern adds the same change again. An exponential pattern multiplies by the same factor again.",
    );
  },
);

// ---------- 949: sequences to functions on real inputs ----------

const HALF_NOTE = "All real inputs are possible in L and G.";

const realInputs = rotate(
  949,
  (i, d) => {
    const root = at([2, 3, 4, 5, 6], i);
    const [a, step, g] = [d.int(-5, 12), d.nonzero(-9, 9), d.int(1, 5)];
    const r = root * root;
    const k = d.int(0, 1);
    return q(
      `At indices 0, 1 and 2, an arithmetic sequence is ${[0, 1, 2].map((n) => num(a + step * n)).join(", ")}. A geometric sequence is ${[0, 1, 2].map((n) => g * r ** n).join(", ")}. Extend them to L(x) = b + mx and G(x) = a·cˣ. ${HALF_NOTE} Then find both outputs at x = ${k + 0.5}.`,
      [
        ["m", step],
        ["c", r],
        [`L(${k + 0.5})`, a + step * (k + 0.5)],
        [`G(${k + 0.5})`, g * r ** k * root],
      ],
      "Use the common difference as the slope. Use the common ratio as the base. An exponent of 1/2 is a square root.",
    );
  },
  (i, d) => {
    const root = at([2, 3, 5, 4], i);
    const [a1, step] = [d.int(-5, 15), d.nonzero(-9, 9)];
    const g0 = d.int(1, 4);
    const r = root * root;
    return q(
      `An arithmetic sequence has A(1) = ${num(a1)} and A(2) = ${num(a1 + step)}. A geometric sequence with positive terms has G(1) = ${g0 * r} and G(2) = ${g0 * r * r}. Write the extensions L(x) = b + mx and G(x) = a·cˣ. ${HALF_NOTE} Then find both outputs at x = 1.5.`,
      [
        ["b", a1 - step],
        ["a", g0],
        ["c", r],
        ["L(1.5)", a1 + step / 2],
        ["G(1.5)", g0 * r * root],
      ],
      "The given terms start at index 1. Go back one step to find the output at x = 0. Then use the rule with the exponent 1.5 = 1 + 1/2.",
    );
  },
  (i, d) => {
    const root = at([2, 3, 2], i);
    const parts = at([3, 2, 4], i);
    const part = d.int(1, parts - 1);
    const r = root ** parts;
    const [a, step] = [d.int(-9, 15), parts * d.nonzero(-5, 5)];
    // The first geometric term gives whole outputs at each part of the first step.
    const g = r * d.int(1, 4);
    const f = `${ratio(part, parts)}`;
    return q(
      `Two sequences start at index 0. The first sequence starts at ${num(a)} and ${step > 0 ? "adds" : "subtracts"} ${Math.abs(step)} at each step. The second sequence starts at ${g} and divides by ${r} at each step. Extend them to L(x) = b + mx and G(x) = a·cˣ. ${HALF_NOTE} Then find both outputs at x = ${f}. ${FRACTION_NOTE}`,
      [
        ["m", step],
        ["c", 1 / r],
        [`L(${f})`, a + (step * part) / parts],
        [`G(${f})`, g / root ** part],
      ],
      "Division by a number is multiplication by its reciprocal. Write the fractional exponent as a root. Then evaluate both rules.",
    );
  },
  (i, d) => {
    const root = d.pick([2, 3, 4, 5]);
    const other = d.pick([2, 3, 4]);
    const [a, b] = [d.int(1, 6), d.int(1, 6)];
    const good = (n: number) => a * root ** (2 * n);
    const bad = (n: number) => b * (-other) ** n;
    const first = i % 2 === 0;
    const text = (f: (n: number) => number) => [0, 1, 2, 3].map((n) => num(f(n))).join(", ");
    const k = d.pick([-0.5, 0.5, 1.5, 2.5, -1.5]);
    const real = (n: string) => `Only sequence ${n}`;
    return q(
      `Both geometric sequences start at index 0. Sequence P is ${text(first ? good : bad)}. Sequence Q is ${text(first ? bad : good)}. An exponential function a·cˣ needs a positive base c. Decide which sequence can extend to an exponential function on all real inputs. Find a and c for this function. Then evaluate it at x = ${num(k)}. ${FRACTION_NOTE}`,
      [
        [
          "Sequence that can extend",
          real(first ? "P" : "Q"),
          [real("P"), real("Q"), "Both sequences", "Neither sequence"],
        ],
        ["a", a],
        ["c", root * root],
        [`Output at x = ${num(k)}`, a * root ** (2 * k)],
      ],
      "Find the common ratio of each sequence. Check its sign. Then write the exponent as a power of a square root.",
    );
  },
);

// ---------- 950: exponential growth, decay and end behavior ----------

const TRENDS = [
  "Increasing and concave up",
  "Increasing and concave down",
  "Decreasing and concave up",
  "Decreasing and concave down",
];
/** The behavior of a·bˣ. */
const trend = (a: number, b: number) => TRENDS[(a > 0 === b > 1 ? 0 : 2) + (a > 0 ? 0 : 1)];
const trendEnds = (a: number, b: number) => (b > 1 ? ["0", side(a)] : [side(a), "0"]);
const BASES = [
  [1, 2],
  [3, 2],
  [2, 5],
  [4, 3],
  [3, 4],
  [5, 2],
  [1, 3],
  [7, 4],
  [2, 3],
  [3, 5],
  [5, 3],
  [5, 4],
];
/** [sign of a, base is greater than 1] in turn. */
const FOUR = [
  [-1, 0],
  [1, 1],
  [1, 0],
  [-1, 1],
];

const exponentialEnds = rotate(
  950,
  (i, d) => {
    const [s, grows] = at(FOUR, i);
    const [top, bottom] = seek(
      () => d.pick(BASES),
      ([t, b]) => Number(t > b) === grows,
    );
    const a = s * d.int(2, 12);
    const b = top / bottom;
    const base = d.int(0, 1) && Number.isInteger(b * 100) ? String(b) : `(${top}/${bottom})`;
    const [l, r] = trendEnds(a, b);
    return q(
      `Analyze g(x) = ${num(a)}${base.startsWith("(") ? base : `(${base})`}ˣ. Describe the graph. Then give the y-intercept and the two limits.`,
      [
        ["Behavior of the graph", trend(a, b), TRENDS],
        ["y-intercept", a],
        limit(LEFT, l, num(a)),
        limit(RIGHT, r, num(a)),
      ],
      "Decide first if the positive curve with this base rises or falls. Then use the sign of the number in front. Think about the outputs at the two ends.",
    );
  },
  (i, d) => {
    const [s, grows] = at(FOUR, i + 1);
    const [top, bottom, k] = seek(
      () => [...d.pick([...BASES, [2, 1], [3, 1], [3, 6], [4, 1]]), d.pick([-3, -2, -1, 2, 3])],
      ([t, b, k]) => Number(t > b === k > 0) === grows && Math.max(t, b) ** Math.abs(k) <= 64,
    );
    const a = s * d.pick([1, 1, 2, 5, 7]);
    const b = (top / bottom) ** k;
    const front = a === 1 ? "" : a === -1 ? "−" : `${num(a)} · `;
    const power = k === -1 ? "⁻ˣ" : `^(${num(k)}x)`;
    const [l, r] = trendEnds(a, b);
    return q(
      `Rewrite m(x) = ${front}${bottom === 1 ? top : `(${top}/${bottom})`}${power} as a·bˣ with one positive base b. Then describe the graph and give the two limits. ${FRACTION_NOTE}`,
      [
        ["Base b", b],
        ["Behavior of the graph", trend(a, b), TRENDS],
        limit(LEFT, l, num(a)),
        limit(RIGHT, r, num(a)),
      ],
      "Raise the base to the number that multiplies x. A negative exponent gives the reciprocal. Then compare the new base with 1.",
    );
  },
  (i, d) => {
    const [s, grows] = at(FOUR, i + 2);
    const rules = FOUR.map(([t, g]) => {
      const n = d.int(2, 9) * t;
      const [p, r] = seek(
        () => d.pick(BASES),
        ([p, r]) => Number(p > r) === g,
      );
      return d.int(0, 1)
        ? `f(x) = ${num(n)}(${p}/${r})ˣ`
        : `f(x) = ${num(n)}${p === 1 ? ` · ${r}` : `(${r}/${p})`}⁻ˣ`;
    });
    const [l, r] = trendEnds(s, grows ? 2 : 0.5);
    return q(
      `Sketch an exponential function f. The limit of f(x) as x → −∞ is ${l}. The limit of f(x) as x → ∞ is ${r}. Choose a rule for f. Then describe your sketch. The rules are ${rules.join("; ")}.`,
      [
        ["Rule that has these limits", rules[(i + 2) % 4], d.shuffle(rules)],
        ["Behavior of the graph", trend(s, grows ? 2 : 0.5), TRENDS],
        [
          "Position of the graph",
          s > 0 ? "Always above the x-axis" : "Always below the x-axis",
          ["Always above the x-axis", "Always below the x-axis", "On both sides of the x-axis"],
        ],
      ],
      "Find the end where the graph gets close to the x-axis. The other limit gives the sign of the outputs. Compare the base of each rule with 1.",
    );
  },
  (i, d) => {
    const [s, grows] = at(FOUR, i + 3);
    const [k, m] = seek(
      () => [d.pick([2, 3, 4, 5]), d.int(1, 2)],
      ([k, m]) => k ** m <= 16,
    );
    const shift = d.int(1, 3);
    const e = (grows ? 1 : -1) * m;
    const plus = d.pick([1, -1]) * shift;
    const [a, b] = [s * k ** plus, k ** e];
    const exponent = `${e === 1 ? "" : e === -1 ? "−" : num(e)}x ${plus > 0 ? "+" : "−"} ${shift}`;
    const [l, r] = trendEnds(a, b);
    return q(
      `Rewrite k(x) = ${s < 0 ? "−" : ""}${k}^(${exponent}) as a·bˣ. Then describe the graph and give the two limits. ${FRACTION_NOTE}`,
      [
        ["a", a],
        ["b", b],
        ["Behavior of the graph", trend(a, b), TRENDS],
        limit(LEFT, l, ratio(s, 1)),
        limit(RIGHT, r, ratio(s, 1)),
      ],
      "Write the power as a product of two powers. The constant exponent gives a. The exponent with x gives b.",
    );
  },
);

const ID = "math.us-hs.skill.";

export const b56: SkillQuestions[] = [
  { id: `${ID}find-zeros-with-multiplicity-and-graph-behavior`, make: zerosAndBehavior },
  { id: `${ID}describe-polynomial-end-behavior-from-graphs`, make: endsFromGraphs },
  { id: `${ID}determine-polynomial-end-behavior-from-equations`, make: endsFromEquations },
  { id: `${ID}observe-function-end-behavior-with-a-graphing-calculator`, make: calculatorViews },
  { id: `${ID}sketch-polynomial-functions-from-end-behavior`, make: sketches },
  { id: `${ID}write-polynomial-end-behavior-in-limit-notation`, make: limitNotation },
  { id: `${ID}classify-rational-end-behavior-three-cases`, make: rationalEnds },
  { id: `${ID}write-one-sided-limit-statements-at-vertical-asymptotes`, make: oneSidedLimits },
  {
    id: `${ID}construct-rational-functions-with-specified-discontinuities`,
    make: constructions,
  },
  {
    id: `${ID}convert-between-equivalent-representations-of-rational-functions`,
    make: representations,
  },
  { id: `${ID}select-function-models-using-successive-differences`, make: modelChoice },
  { id: `${ID}construct-a-rational-model-from-context`, make: rationalModels },
  { id: `${ID}construct-regression-models-and-evaluate-appropriateness`, make: regressions },
  { id: `${ID}apply-a-regression-model-to-answer-questions-about-data`, make: modelAnswers },
  { id: `${ID}construct-arithmetic-and-geometric-sequences`, make: arithmeticRules },
  {
    id: `${ID}write-a-geometric-sequence-as-a-function-of-whole-numbers`,
    make: geometricRules,
  },
  { id: `${ID}classify-sequences-as-arithmetic-or-geometric`, make: classified },
  {
    id: `${ID}compare-linear-and-exponential-functions-on-equal-intervals`,
    make: equalIntervals,
  },
  { id: `${ID}extend-a-sequence-to-a-real-domain-function`, make: realInputs },
  { id: `${ID}analyze-exponential-function-growth-and-decay`, make: exponentialEnds },
];
