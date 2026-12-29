import { q, round, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Sym = "<" | "≤" | ">" | "≥";
type Join = "and" | "or";
/** One ray, such as x > 3. */
type Ray = [sym: Sym, end: number];
/** One connected part of a solution set. */
type Part = { lo: number; hi: number; lc: boolean; hc: boolean };

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
const pick = (label: string, correct: string, ...others: string[]): Field => [
  label,
  correct,
  [...new Set([correct, ...others])].sort(),
];
const num = (x: number) => String(round(x, 6)).replace("-", "−");
const money = (x: number) => `$${Number.isInteger(x) ? x : x.toFixed(2)}`;
/** A whole number or a fraction in lowest terms. */
const frac = (x: number) => {
  for (let d = 1; d <= 60; d++) {
    const top = Math.round(x * d);
    if (Math.abs(x * d - top) < 1e-9) return d === 1 ? num(top) : `${num(top)}/${d}`;
  }
  return num(x);
};
const FRACTION_NOTE = "You can enter a fraction such as −3/4.";
const fractionNote = (...xs: number[]) =>
  xs.every((x) => Number.isInteger(x)) ? "" : ` ${FRACTION_NOTE}`;

const FLIP: Record<Sym, Sym> = { "<": ">", "≤": "≥", ">": "<", "≥": "≤" };
/** Changes only whether the endpoint is included. */
const TOGGLE: Record<Sym, Sym> = { "<": "≤", "≤": "<", ">": "≥", "≥": ">" };
const SYMS: Sym[] = ["<", "≤", ">", "≥"];
const closed = (s: Sym) => s === "≤" || s === "≥";
const less = (strict: boolean): Sym => (strict ? "<" : "≤");
const more = (strict: boolean): Sym => (strict ? ">" : "≥");
const swap = (s: Sym, change: boolean) => (change ? FLIP[s] : s);

/** kx + b as text. A negative k comes after a positive b, as in 5 − 3x. */
const lin = (k: number, b: number, v = "x") => {
  const size = `${Math.abs(k) === 1 ? "" : num(Math.abs(k))}${v}`;
  if (k < 0 && b > 0) return `${num(b)} − ${size}`;
  const first = `${k < 0 ? "−" : ""}${size}`;
  return b === 0 ? first : `${first} ${b < 0 ? "−" : "+"} ${num(Math.abs(b))}`;
};
/** x/d + b as text. */
const over = (d: number, b: number, v = "x") =>
  `${v}/${d}${b === 0 ? "" : ` ${b < 0 ? "−" : "+"} ${Math.abs(b)}`}`;
/** A linear inequality in kx + b with the given ray as its solution. */
const half = ([s, end]: Ray, k: number, b: number, v = "x", reversed = false) => {
  const sign = swap(s, k < 0);
  const right = num(round(k * end + b, 6));
  return reversed ? `${right} ${FLIP[sign]} ${lin(k, b, v)}` : `${lin(k, b, v)} ${sign} ${right}`;
};

// ---------- solution sets ----------

const ray = ([s, end]: Ray): Part =>
  s === "<" || s === "≤"
    ? { lo: -Infinity, hi: end, lc: false, hc: closed(s) }
    : { lo: end, hi: Infinity, lc: closed(s), hc: false };
const meet = (a: Part, b: Part): Part[] => {
  const lo = Math.max(a.lo, b.lo);
  const hi = Math.min(a.hi, b.hi);
  const lc = (a.lo < lo || a.lc) && (b.lo < lo || b.lc);
  const hc = (a.hi > hi || a.hc) && (b.hi > hi || b.hc);
  return lo < hi || (lo === hi && lc && hc) ? [{ lo, hi, lc, hc }] : [];
};
const union = (a: Part, b: Part): Part[] => {
  const [l, r] = a.lo < b.lo || (a.lo === b.lo && a.lc) ? [a, b] : [b, a];
  if (l.hi < r.lo || (l.hi === r.lo && !l.hc && !r.lc)) return [l, r];
  const last = l.hi > r.hi || (l.hi === r.hi && l.hc) ? l : r;
  return [{ lo: l.lo, hi: last.hi, lc: l.lc, hc: last.hc }];
};
const ALL = "All real numbers";
const NONE = "No solution";
const show = (parts: Part[], v = "x") =>
  parts.length === 0
    ? NONE
    : parts
        .map(({ lo, hi, lc, hc }) => {
          if (lo === hi) return `${v} = ${frac(lo)}`;
          if (lo === -Infinity) return hi === Infinity ? ALL : `${v} ${less(!hc)} ${frac(hi)}`;
          if (hi === Infinity) return `${v} ${more(!lc)} ${frac(lo)}`;
          return `${frac(lo)} ${less(!lc)} ${v} ${less(!hc)} ${frac(hi)}`;
        })
        .join(" or ");
const combine = (join: Join, a: Ray, b: Ray) => (join === "and" ? meet : union)(ray(a), ray(b));
const has = (parts: Part[], x: number) =>
  parts.some((p) => (x > p.lo || (p.lc && x === p.lo)) && (x < p.hi || (p.hc && x === p.hi)));
const integers = (from: number, to: number, test: (n: number) => boolean) => {
  let count = 0;
  for (let n = Math.ceil(from); n <= to; n++) if (test(n)) count++;
  return count;
};
/** The set between p and q, or the set outside p and q. */
const between = (p: number, q: number, pc: boolean, qc: boolean): Part[] => [
  { lo: p, hi: q, lc: pc, hc: qc },
];
const outside = (p: number, q: number, pc: boolean, qc: boolean): Part[] => [
  { lo: -Infinity, hi: p, lc: false, hc: pc },
  { lo: q, hi: Infinity, lc: qc, hc: false },
];

const inside4 = (v: string) => [`p < ${v} < q`, `p ≤ ${v} < q`, `p < ${v} ≤ q`, `p ≤ ${v} ≤ q`];
const outside4 = (v: string) => [
  `${v} < p or ${v} > q`,
  `${v} ≤ p or ${v} > q`,
  `${v} < p or ${v} ≥ q`,
  `${v} ≤ p or ${v} ≥ q`,
];
const FORM = "Solution set (p is the smaller endpoint, q is the larger endpoint)";
const form = (out: boolean, pc: boolean, qc: boolean, v = "x", options?: string[]): Field => {
  const k = (pc ? 1 : 0) + (qc ? 2 : 0);
  return [
    FORM,
    (out ? outside4(v) : inside4(v))[k],
    options ?? [...inside4(v), ...outside4(v)].sort(),
  ];
};
/** The four forms with equal symbols at the two endpoints. */
const evenForms = (v: string) =>
  [inside4(v)[0], inside4(v)[3], outside4(v)[0], outside4(v)[3]].sort();
const ends = (p: number, q: number, v = "x"): Field[] => [
  [`Smaller endpoint for ${v} (p)`, p + 0],
  [`Larger endpoint for ${v} (q)`, q + 0],
];

// ---------- 185: parameterized unit intervals ----------

type Plan = {
  text: string;
  inverse: boolean;
  offset: number;
  limit: (L: string) => string;
  least: boolean;
  unit: string;
};
const COSTS = [
  [1.5, 0.25],
  [4, 0.5],
  [2.75, 0.75],
  [5, 1.25],
  [3, 0.4],
  [6, 1.5],
  [2.5, 0.35],
];
/** Structure s: 0 first 1/a, 1 fee and each 1/a, 2 first a, 3 fee and each a. */
const plan = (s: number, earn: boolean, F: number, r: number): Plan => {
  const [f, g] = [money(F), money(r)];
  const costs = [
    [
      `A taxi ride costs ${f} for the first 1/a mile and ${g} for each additional 1/a mile. The ride is x miles long.`,
      "miles",
    ],
    [
      `A bike shop charges a fixed fee of ${f} plus ${g} for each 1/a hour. You rent a bike for x hours.`,
      "hours",
    ],
    [
      `A call costs ${f} for the first a minutes and ${g} for each additional a minutes. The call is x minutes long.`,
      "minutes",
    ],
    [
      `A shop charges a fixed fee of ${f} plus ${g} for each a grams of spice. You buy x grams.`,
      "grams",
    ],
  ];
  const pays = [
    [
      `A courier earns ${f} for the first 1/a mile and ${g} for each additional 1/a mile. The trip is x miles long.`,
      "miles",
    ],
    [
      `A helper earns a fixed payment of ${f} plus ${g} for each 1/a hour. The helper works x hours.`,
      "hours",
    ],
    [
      `A singer earns ${f} for the first a minutes and ${g} for each additional a minutes. The show is x minutes long.`,
      "minutes",
    ],
    [
      `A picker earns a fixed payment of ${f} plus ${g} for each a grams of berries. The picker collects x grams.`,
      "grams",
    ],
  ];
  const [text, unit] = (earn ? pays : costs)[s];
  const inverse = s < 2;
  const offset = s % 2 === 0 ? 1 : 0;
  return {
    text: `${text} The value of a is positive, and x contains a whole number of these intervals.`,
    unit,
    inverse,
    offset,
    least: earn,
    limit: (L) =>
      earn ? `The payment must be at least ${L}.` : `The total cost can be at most ${L}.`,
  };
};
const intervalModel = (s: number, F: number, r: number, sym: Sym, L: number | "L") => {
  const n = F.toFixed(2);
  const rate = r.toFixed(2);
  return `${n} + ${rate}${["(ax − 1)", "ax", "(x/a − 1)", "(x/a)"][s]} ${sym} ${L === "L" ? L : L.toFixed(2)}`;
};
const modelField = (s: number, F: number, r: number, sym: Sym, L: number | "L"): Field => [
  L === "L" ? "Inequality for x with the first limit L" : "Inequality for x",
  intervalModel(s, F, r, sym, L),
  [0, 1, 2, 3].map((k) => intervalModel(k, F, r, sym, L)).sort(),
];
const bound = (inverse: boolean, sym: Sym, N: number) => `x ${sym} ${inverse ? `${N}/a` : `${N}a`}`;
/** The options have an even number and the next odd number, so the options do not show N. */
const boundField = (inverse: boolean, sym: Sym, N: number): Field => {
  const near = N % 2 === 0 ? N + 1 : N - 1;
  return pick(
    "Solution for x in terms of a",
    bound(inverse, sym, N),
    bound(!inverse, sym, N),
    bound(inverse, sym, near),
    bound(!inverse, sym, near),
    bound(inverse, FLIP[sym], N),
    bound(inverse, FLIP[sym], near),
  );
};
const intervalSetup = (i: number, shift: number) => {
  const s = (i + shift) % 4;
  const earn = Math.floor(i / 2 + shift / 2) % 2 === 1;
  const [F, r] = at(COSTS, i * 3 + shift);
  const N = 6 + ((i * 5 + shift * 3) % 13);
  const p = plan(s, earn, F, r);
  const sym: Sym = earn ? "≥" : "≤";
  return { s, F, r, N, p, sym, L: round(F + r * (N - p.offset)) };
};
const extreme = (p: Plan) => (p.least ? "Least" : "Greatest");
const unitIntervals = rotate(
  (i) => {
    const { s, F, r, N, p, sym, L } = intervalSetup(i, 0);
    const a = at([4, 5, 3, 8, 6, 10], i);
    return q(
      `${p.text} ${p.limit(money(L))} Write an inequality for x. Solve it in terms of a. Then use a = ${a}. ${FRACTION_NOTE}`,
      [
        modelField(s, F, r, sym, L),
        boundField(p.inverse, sym, N),
        [`${extreme(p)} value of x when a = ${a}, in ${p.unit}`, p.inverse ? N / a : N * a],
      ],
      "First write the number of intervals in x. Then decide how many of these intervals have the second price or payment.",
    );
  },
  (i) => {
    const { s, F, r, N, p, sym, L } = intervalSetup(i, 1);
    const [a, b] = at(
      [
        [2, 5],
        [3, 4],
        [5, 8],
        [4, 10],
        [2, 6],
      ],
      i,
    );
    const x = (n: number) => (p.inverse ? N / n : N * n);
    return q(
      `${p.text} ${p.limit(money(L))} Solve the problem first for a = ${a} and then for a = ${b}. After that, write the result for each positive value of a. ${FRACTION_NOTE}`,
      [
        [`${extreme(p)} value of x when a = ${a}, in ${p.unit}`, x(a)],
        [`${extreme(p)} value of x when a = ${b}, in ${p.unit}`, x(b)],
        modelField(s, F, r, sym, L),
        boundField(p.inverse, sym, N),
      ],
      "Find the possible number of intervals first. This number does not depend on a. Then change the number of intervals into x.",
    );
  },
  (i) => {
    const { s, F, r, N, p, sym, L } = intervalSetup(i, 2);
    const a = at([2, 4, 5, 3, 8], i);
    const x = p.inverse ? N / a : N * a;
    const word = p.least ? "least" : "greatest";
    return q(
      `${p.text} ${p.limit(money(L))} The ${word} possible value of x is ${frac(x)} ${p.unit}. Find the ${word} possible number of intervals. Then find a.`,
      [
        [`${extreme(p)} number of intervals in x`, N],
        ["Value of a", a],
        modelField(s, F, r, sym, L),
      ],
      "Use the money limit to find the number of intervals. Then compare this number with the given value of x.",
    );
  },
  (i) => {
    const { s, F, r, N, p, sym, L } = intervalSetup(i, 3);
    const extra = at([2, 4, 3, 5], i);
    const later = round(L + extra * r);
    return q(
      `${p.text} There is a money limit L. The solution of the inequality is ${bound(p.inverse, sym, N)}. Find L. Then the limit changes to ${money(later)}. Find the new solution.`,
      [
        [p.least ? "First least payment, in dollars" : "First greatest cost, in dollars", L],
        modelField(s, F, r, sym, "L"),
        [`New solution, x ${sym} ${p.inverse ? "N/a" : "N × a"}. Value of N`, N + extra],
      ],
      "The number in the solution is the number of intervals. Find the money for this number of intervals.",
    );
  },
);

// ---------- 188: structural claims ----------

const ASN = ["Always true", "Sometimes true", "Never true"];
type Claim = [text: string, truth: 0 | 1 | 2];
const claimFields = (claims: Claim[]): Field[] =>
  claims.map(([, truth], i): Field => [`Claim ${i + 1}`, ASN[truth], ASN]);
const claimText = (claims: Claim[]) =>
  claims.map(([text], i) => `Claim ${i + 1}: ${text}`).join(" ");
const twoClaims = (pool: Claim[], i: number, step: number): Claim[] => {
  const a = i % pool.length;
  return [pool[a], pool[(a + 1 + (step % (pool.length - 1))) % pool.length]];
};
const EMPTY = "The compound inequality has no solution.";
const EVERY = "The solution set is all real numbers.";
const contains = (x: number) => `The number ${num(x)} is a solution.`;

type Family = {
  first: Sym;
  join: Join;
  second: Sym;
  claims: (p: number) => Claim[];
  numbers: (p: number, m: number) => Field[];
};
const families: Family[] = [
  {
    first: ">",
    join: "and",
    second: "<",
    claims: (p) => [
      [EMPTY, 1],
      [contains(p), 2],
      ["The solution set contains no number less than " + num(p) + ".", 0],
      [contains(p + 2), 1],
      [EVERY, 2],
    ],
    numbers: (p, m) => [
      ["Greatest value of k that gives no solution", p],
      [`Number of integer solutions when k = ${num(p + m)}`, m - 1],
    ],
  },
  {
    first: "<",
    join: "or",
    second: ">",
    claims: (p) => [
      [contains(p - 3), 0],
      [EVERY, 1],
      [EMPTY, 2],
      [contains(p), 1],
      ["The solution set contains a number greater than k.", 0],
    ],
    numbers: (p, m) => [
      ["Value of k for which all real numbers except one are solutions", p],
      [`Number of integers that are not solutions when k = ${num(p + m)}`, m + 1],
    ],
  },
  {
    first: "≥",
    join: "and",
    second: "≤",
    claims: (p) => [
      ["The solution set contains a number less than " + num(p) + ".", 2],
      [contains(p), 1],
      [EVERY, 2],
      ["The solution set contains no number greater than k.", 0],
      [EMPTY, 1],
    ],
    numbers: (p, m) => [
      ["Value of k for which exactly one number is a solution", p],
      [`Number of integer solutions when k = ${num(p + m)}`, m + 1],
    ],
  },
  {
    first: "≤",
    join: "or",
    second: "≥",
    claims: (p) => [
      [EVERY, 1],
      ["The number k is a solution.", 0],
      ["The solutions are only the numbers between " + num(p) + " and k.", 2],
      [contains(p), 0],
      [contains(p + 1), 1],
    ],
    numbers: (p, m) => [
      ["Greatest value of k for which all real numbers are solutions", p],
      [`Number of integers that are not solutions when k = ${num(p + m)}`, m - 1],
    ],
  },
  {
    first: ">",
    join: "and",
    second: "≥",
    claims: (p) => [
      ["The graph is one ray to the right.", 0],
      ["The number k is a solution.", 1],
      [contains(p), 2],
      [EMPTY, 2],
      [contains(p + 2), 1],
    ],
    numbers: (p, m) => [
      [`Endpoint of the graph when k = ${num(p - m)}`, p],
      [`Endpoint of the graph when k = ${num(p + m + 1)}`, p + m + 1],
    ],
  },
  {
    first: "<",
    join: "or",
    second: "≤",
    claims: (p) => [
      [contains(p), 1],
      [EVERY, 2],
      ["The number k is a solution.", 0],
      ["The solution set has a greatest number.", 1],
      ["The graph is one ray to the left.", 0],
    ],
    numbers: (p, m) => [
      [`Endpoint of the graph when k = ${num(p + m)}`, p + m],
      [`Endpoint of the graph when k = ${num(p - m - 1)}`, p],
    ],
  },
];
const firstRays = [
  [2, -3, 5],
  [3, 4, -2],
  [1, 6, 4],
  [4, -1, 1],
  [2, 7, -5],
  [5, -8, 3],
  [3, 2, 0],
  [1, -4, 9],
  [6, 5, -1],
];
const familyQuestion = (f: number) => (i: number) => {
  const { first, join, second, claims, numbers } = families[f];
  const [k, b, p] = at(firstRays, i * 2 + f);
  const m = 3 + ((i * 3 + f) % 6);
  const two = twoClaims(claims(p), i + f, i);
  return q(
    `Let k be any real number. Look at the compound inequality ${half([first, p], k, b)} ${join} x ${second} k. ${claimText(two)} For the different values of k, is each claim always, sometimes or never true? Then find the numbers.`,
    [...claimFields(two), ...numbers(p, m)],
    "Solve the first inequality. Then put k to the left of the endpoint, at the endpoint, and to the right of the endpoint.",
  );
};
const generalClaims: Claim[] = [
  ["The graph of an “or” inequality has exactly two endpoints.", 1],
  ["Each solution of the first inequality is also a solution of the “or” inequality.", 0],
  ["An “or” inequality has no solution.", 2],
  ["The graph of an “and” inequality has exactly two endpoints.", 1],
  ["The solution set of an “and” inequality is all real numbers.", 2],
  ["Each solution of the “and” inequality is a solution of the “or” inequality.", 0],
  ["Each solution of the first inequality is also a solution of the “and” inequality.", 1],
  ["The “and” inequality has more solutions than the first inequality alone.", 2],
  ["Each solution of the “and” inequality is a solution of the second inequality.", 0],
];
const endpointTests: [Join, Ray, Ray][] = [
  ["or", ["<", 2], [">", 7]],
  ["or", ["≤", 7], [">", 2]],
  ["or", [">", -1], ["≥", 4]],
  ["and", [">", -3], ["≤", 3]],
  ["and", ["<", -4], [">", 1]],
  ["and", ["≥", 0], [">", 6]],
  ["or", ["≤", -5], ["≥", -1]],
];
const countEnds = (parts: Part[]) =>
  parts.reduce((n, p) => n + (p.lo > -Infinity ? 1 : 0) + (p.hi < Infinity ? 1 : 0), 0);
const generalStructure = (i: number) => {
  const two = [at(generalClaims, i), at(generalClaims, i + 1 + (i % 7))];
  const tests = [at(endpointTests, i), at(endpointTests, i + 2)];
  return q(
    `The endpoints c and d can be any real numbers. We join an inequality that compares x with c and an inequality that compares x with d. Each one uses <, ≤, > or ≥. The word “and” or the word “or” joins them. ${claimText(two)} Is each claim always, sometimes or never true? Then count the endpoints in the simplified graph of each example.`,
    [
      ...claimFields(two),
      ...tests.map(([join, a, b]): Field => [
        `Number of endpoints for ${show([ray(a)])} ${join} ${show([ray(b)])}`,
        countEnds(combine(join, a, b)),
      ]),
    ],
    "Draw two rays for each claim. Use the same direction, then opposite directions. Try rays that overlap and rays that do not overlap.",
  );
};
const structuralClaims = rotate(
  familyQuestion(0),
  familyQuestion(1),
  generalStructure,
  familyQuestion(2),
  familyQuestion(3),
  familyQuestion(4),
  familyQuestion(5),
);

// ---------- 189: unions and intersections of graphs ----------

const graphText = ([s, end]: Ray) =>
  `${closed(s) ? "a closed" : "an open"} circle at ${num(end)} and shading to the ${s === "<" || s === "≤" ? "left" : "right"}`;
const setField = (label: string, correct: Part[], a: Ray, b: Ray): Field => {
  const wrong = [
    combine("and", a, b),
    combine("or", a, b),
    [ray(a)],
    [ray(b)],
    [ray([FLIP[a[0]], a[1]])],
  ].map((s) => show(s));
  return pick(label, show(correct), ALL, NONE, ...wrong);
};
/** The five positions of two rays. */
const rays = (position: number, i: number): [Ray, Ray] => {
  const lo = -7 + ((i * 5 + position) % 9);
  const hi = lo + 2 + ((i * 3 + position) % 6);
  const [sa, sb] = [(i + position) % 2 === 0, Math.floor(i / 2) % 2 === 0];
  const [a, b]: [Ray, Ray] = (
    [
      [
        [more(sa), lo],
        [more(sb), hi],
      ],
      [
        [less(sa), hi],
        [more(sb), lo],
      ],
      [
        [less(sa), lo],
        [more(sb), hi],
      ],
      [
        [less(sa), lo],
        [less(sb), hi],
      ],
      [
        [less(sa), lo],
        [more(sa === i % 4 < 2), lo],
      ],
    ] as [Ray, Ray][]
  )[position];
  return i % 3 === 1 ? [b, a] : [a, b];
};
const compareGraphs = (position: number) => (i: number) => {
  const [a, b] = rays(position, i);
  const both = combine("and", a, b);
  const any = combine("or", a, b);
  const low = Math.min(a[1], b[1]) - 2 - (i % 3);
  const high = Math.max(a[1], b[1]) + 2 + (i % 4);
  return q(
    `Graph A has ${graphText(a)}. Graph B has ${graphText(b)}. Find the union and the intersection of the two solution sets. Then count the integers from ${num(low)} to ${num(high)} in each set. Include ${num(low)} and ${num(high)} in the count if they are solutions.`,
    [
      setField("Union of A and B", any, a, b),
      setField("Intersection of A and B", both, a, b),
      ["Number of these integers in the union", integers(low, high, (n) => has(any, n))],
      ["Number of these integers in the intersection", integers(low, high, (n) => has(both, n))],
    ],
    "The union contains each number that is shaded on at least one graph. The intersection contains each number that is shaded on both graphs.",
  );
};
const findGraph = (i: number) => {
  const [a, b] = rays([0, 1, 2, 3][i % 4], i * 3 + 1 + (Math.floor(i / 2) % 3));
  return q(
    `Graph A has ${graphText(a)}. Graph B is one ray. The union of A and B is: ${show(combine("or", a, b)).toLowerCase()}. The intersection is: ${show(combine("and", a, b)).toLowerCase()}. Find graph B.`,
    [
      ["Endpoint of graph B", b[1]],
      ["Inequality symbol for graph B, with x on the left", b[0], SYMS],
      [
        "Number of integers from −15 to 15 that are in B but not in A",
        integers(-15, 15, (n) => has([ray(b)], n) && !has([ray(a)], n)),
      ],
    ],
    "Compare the union with graph A. The numbers that are in the union but not in A must be in B. Then use the intersection.",
  );
};
const compareSets = rotate(
  compareGraphs(0),
  compareGraphs(1),
  findGraph,
  compareGraphs(2),
  compareGraphs(3),
  compareGraphs(4),
);

// ---------- 191 and 192: compound models ----------

const lowPhrase = (strict: boolean) => (strict ? "more than" : "at least");
const highPhrase = (strict: boolean) => (strict ? "less than" : "at most");
const three = (l: string, s1: boolean, middle: string, s2: boolean, u: string) =>
  `${l} ${less(s1)} ${middle} ${less(s2)} ${u}`;
/** Options for a model with the middle expression, the wrong expression and the wrong symbols. */
const boundedModel = (
  [L, U]: number[],
  [s1, s2]: boolean[],
  middle: string,
  wrong: string,
): Field => {
  const [l, u] = [num(L), num(U)];
  return pick(
    "Compound inequality for the situation",
    three(l, s1, middle, s2, u),
    three(l, !s1, middle, !s2, u),
    three(l, s1, wrong, s2, u),
    `${middle} ${less(s1)} ${l} or ${middle} ${more(s2)} ${u}`,
    three(l, !s1, wrong, !s2, u),
  );
};
const packs: [string, string, string, string, number, number][] = [
  ["An empty box has a mass of", "Each book has a mass of", "kg", "books", 2, 3],
  ["An empty crate has a mass of", "Each melon has a mass of", "kg", "melons", 5, 4],
  ["A cart has a mass of", "Each bag of sand has a mass of", "kg", "bags of sand", 18, 7],
  ["An empty tray has a mass of", "Each cup has a mass of", "g", "cups", 250, 90],
  ["A base has a height of", "Each block has a height of", "cm", "blocks", 14, 6],
];
const flows: [string, string, string, number, number][] = [
  [
    "A tank contains C liters of water. Water enters at R liters per minute. Let x be the time in minutes.",
    "The volume",
    "liters",
    40,
    12,
  ],
  [
    "A plant is C centimeters high. It grows R centimeters each week. Let x be the time in weeks.",
    "The height",
    "centimeters",
    15,
    4,
  ],
  [
    "The temperature in an oven is C degrees. It increases R degrees each minute. Let x be the time in minutes.",
    "The temperature",
    "degrees",
    22,
    8,
  ],
  [
    "A runner is C meters from the start. The runner moves away from the start at R meters per second. Let x be the time in seconds.",
    "The distance",
    "meters",
    30,
    5,
  ],
];
const drains: [string, string, string, number, number][] = [
  [
    "A tank contains C liters of water. Water leaves at R liters per minute. Let x be the time in minutes.",
    "The volume",
    "liters",
    500,
    12,
  ],
  [
    "A candle is C millimeters high. It becomes R millimeters shorter each hour. Let x be the time in hours.",
    "The height",
    "millimeters",
    240,
    16,
  ],
  [
    "A battery has C units of charge. It loses R units each hour. Let x be the time in hours.",
    "The charge",
    "units",
    100,
    6,
  ],
];
const fill = (text: string, c: number, r: number) =>
  text.replace(" C ", ` ${c} `).replace(" R ", ` ${r} `);

const boundedModels = rotate(
  (i) => {
    const [first, each, unit, items, c0, r] = at(packs, i);
    const c = c0 + Math.floor(i / 5) * (c0 > 100 ? 20 : 1);
    const lo = 3 + (i % 4);
    const hi = lo + 3 + ((i * 2) % 5);
    const strict = [i % 3 === 0, i % 4 === 1];
    const L = c + r * lo - ((i * 2) % r);
    const U = c + r * hi + ((i * 3) % r);
    const ok = (n: number) => {
      const t = c + r * n;
      return (strict[0] ? t > L : t >= L) && (strict[1] ? t < U : t <= U);
    };
    const good = Array.from({ length: 40 }, (_, n) => n).filter(ok);
    const total = unit === "cm" ? "height" : "mass";
    return q(
      `${first} ${c} ${unit}. ${each} ${r} ${unit}. The total ${total} must be ${lowPhrase(strict[0])} ${L} ${unit} and ${highPhrase(strict[1])} ${U} ${unit}. Let x be the number of ${items}. Write a compound inequality and solve it. Use only whole numbers of ${items}.`,
      [
        boundedModel([L, U], strict, lin(r, c), lin(c, r)),
        [`Least possible number of ${items}`, good[0]],
        [`Greatest possible number of ${items}`, good[good.length - 1]],
        [`Number of different possible values of x`, good.length],
      ],
      "Write an expression for the total. Put it between the two limits. After you solve, keep only the whole numbers in the solution set.",
    );
  },
  (i) => {
    const [text, what, unit, c0, r0] = at(flows, i);
    const c = c0 + 2 * Math.floor(i / 4);
    const r = r0 + (i % 3);
    const lo = at([3, 2.5, 5, 4.5, 6], i);
    const hi = lo + at([4, 3.5, 6, 2.5], i);
    const strict = [i % 2 === 0, i % 3 === 1];
    const [L, U] = [c + r * lo, c + r * hi];
    return q(
      `${fill(text, c, r)} ${what} must be ${lowPhrase(strict[0])} ${num(L)} ${unit} and ${highPhrase(strict[1])} ${num(U)} ${unit}. Write a compound inequality and solve it for x.`,
      [
        boundedModel([L, U], strict, lin(r, c), lin(c, r)),
        ...ends(lo, hi),
        form(false, !strict[0], !strict[1], "x", inside4("x")),
      ],
      "Write an expression for the quantity after x units of time. Then do the same operation on all three parts.",
    );
  },
  (i) => {
    const U = at([85, 88, 90, 84, 86, 89], i);
    const L = U - at([4, 3, 5], i);
    const top = at([98, 95, 100, 97, 96], i);
    const S = 4 * U - top;
    const s1 = U - 3 - (i % 4);
    const s2 = U + 1 + (i % 3);
    const strict = [i % 3 === 2, i % 2 === 1];
    const scores = [s1, s2, S - s1 - s2];
    const sum = scores.join(" + ");
    return q(
      `A student has test scores of ${scores.join(", ")}. Let x be the score on the fourth test. The mean of the four scores must be ${lowPhrase(strict[0])} ${L} and ${highPhrase(strict[1])} ${U}. Write a compound inequality and solve it for x.`,
      [
        boundedModel([L, U], strict, `(${sum} + x)/4`, `(${sum} + x)/3`),
        ...ends(4 * L - S, top),
        form(false, !strict[0], !strict[1], "x", inside4("x")),
      ],
      "The mean is the sum of the scores divided by the number of scores. First multiply all three parts to remove the fraction.",
    );
  },
  (i) => {
    const [text, what, unit, c0, r0] = at(drains, i);
    const c = c0 + 10 * Math.floor(i / 3);
    const r = r0 + (i % 2);
    const lo = at([2, 3.5, 4, 1.5, 5], i);
    const hi = lo + at([4, 5, 3.5, 6], i);
    const strict = [i % 2 === 1, i % 4 < 2];
    const [L, U] = [c - r * hi, c - r * lo];
    return q(
      `${fill(text, c, r)} ${what} must be ${lowPhrase(strict[0])} ${num(L)} ${unit} and ${highPhrase(strict[1])} ${num(U)} ${unit}. Write a compound inequality and solve it for x.`,
      [
        boundedModel([L, U], strict, lin(-r, c), lin(r, c)),
        ...ends(lo, hi),
        form(false, !strict[1], !strict[0], "x", inside4("x")),
      ],
      "The quantity decreases, so the rate is negative. Remember what division by a negative number does to an inequality symbol.",
    );
  },
);

const outerModel = (
  [A, B]: number[],
  [s1, s2]: boolean[],
  middle: string,
  wrong: string,
): Field => {
  const [a, b] = [num(A), num(B)];
  const pair = (m: string, t1: boolean, t2: boolean) =>
    `${m} ${less(t1)} ${a} or ${m} ${more(t2)} ${b}`;
  return pick(
    "Compound inequality for the situation",
    pair(middle, s1, s2),
    pair(middle, !s1, !s2),
    pair(wrong, s1, s2),
    `${a} ${less(s1)} ${middle} ${less(s2)} ${b}`,
    pair(wrong, !s1, !s2),
  );
};
const poles: [string, string, string, number, number, number][] = [
  ["A sign is C feet high. It is on top of a pole.", "sign and the pole", "feet", 8, 20, 35],
  ["A lamp is C inches high. It is on top of a table.", "lamp and the table", "inches", 14, 40, 52],
  ["A statue is C meters high. It is on top of a base.", "statue and the base", "meters", 3, 5, 9],
  ["A flag is C feet high. It is on top of a mast.", "flag and the mast", "feet", 5, 18, 42],
];
const games: [string, string, string, string, number, number][] = [
  [
    "An empty box has a mass of C kg. Each part has a mass of R kg.",
    "total mass",
    "kg",
    "parts",
    3,
    2,
  ],
  ["A team starts with C points. Each goal gives R points.", "score", "points", "goals", 10, 3],
  ["A ticket costs C dollars. Each ride costs R dollars.", "total cost", "dollars", "rides", 12, 4],
  ["A stack has a base of C cm. Each tile adds R cm.", "total height", "cm", "tiles", 6, 5],
];
const exteriorModels = rotate(
  (i) => {
    const [text, what, unit, c0, a0, b0] = at(poles, i);
    const t = Math.floor(i / 4);
    const [c, A, B] = [c0 + (t % 2), a0 + t * 2, b0 + t * 3];
    const strict = [i % 3 !== 0, i % 4 !== 1];
    const [p, r] = [A - c, B - c];
    const partText = (s1: boolean, s2: boolean) => `x ${less(s1)} ${p} or x ${more(s2)} ${r}`;
    return q(
      `${fill(text, c, 0)} The full height of the ${what} must be ${strict[0] ? "less than" : "at most"} ${A} ${unit} or ${strict[1] ? "greater than" : "at least"} ${B} ${unit}. Let x be the height of the lower part. Write and solve a compound inequality. Use the fact that a height is positive.`,
      [
        outerModel([A, B], strict, lin(1, c), lin(c, 0)),
        [`Endpoint of the solution that comes from ${A} ${unit}`, p],
        [`Endpoint of the solution that comes from ${B} ${unit}`, r],
        pick(
          "Possible heights x",
          `0 < ${partText(strict[0], strict[1])}`,
          partText(strict[0], strict[1]),
          `0 < ${partText(!strict[0], !strict[1])}`,
          `${p} ${less(strict[0])} x ${less(strict[1])} ${r}`,
          partText(!strict[0], !strict[1]),
        ),
      ],
      "Add the two heights. Write one inequality for each condition. Then ask which values of x are possible for a real object.",
    );
  },
  (i) => {
    const [text, what, unit, items, c0, r] = at(games, i);
    const c = c0 + Math.floor(i / 4);
    const lo = 4 + (i % 5);
    const hi = lo + 4 + ((i * 2) % 5);
    const strict = [i % 2 === 0, i % 3 === 0];
    const A = c + r * lo + ((i * 2) % r);
    const B = c + r * hi + ((i * 3 + 1) % r);
    const ok = (n: number) => {
      const t = c + r * n;
      return (strict[0] ? t < A : t <= A) || (strict[1] ? t > B : t >= B);
    };
    let low = 0;
    while (ok(low + 1)) low++;
    let high = low + 1;
    while (!ok(high)) high++;
    return q(
      `${fill(text, c, r)} You get a bonus if the ${what} is ${strict[0] ? "less than" : "at most"} ${A} ${unit} or ${strict[1] ? "more than" : "at least"} ${B} ${unit}. Let x be the number of ${items}. Find the whole numbers x that give a bonus.`,
      [
        outerModel([A, B], strict, lin(r, c), lin(c, r)),
        [`Greatest x that gives a bonus in the first part`, low],
        [`Least x that gives a bonus in the second part`, high],
        [`Number of whole numbers x that give no bonus`, high - low - 1],
      ],
      "Write an expression for the total. Solve the two inequalities separately. Then keep only the whole numbers.",
    );
  },
  (i) => {
    const down = i % 2 === 1;
    const [text, what, unit, c0, r0] = down
      ? at(drains, Math.floor(i / 2))
      : at(flows, Math.floor(i / 2));
    const c = c0 + (i % 3) * 2;
    const r = r0 + Math.floor(i / 6);
    const lo = at([3, 2.5, 4, 5.5, 2], i);
    const hi = lo + at([4, 3, 5.5, 2.5], i);
    const [A, B] = down ? [c - r * hi, c - r * lo] : [c + r * lo, c + r * hi];
    const inclusive = i % 4 < 2;
    const rule = lin(down ? -r : r, c);
    return q(
      `${fill(text, c, r)} Here x is 0 or more. ${what} is safe from ${num(A)} to ${num(B)} ${unit}, ${inclusive ? "and the two limits are safe" : "but the two limits are not safe"}. An alarm sounds when ${what.toLowerCase()} is not safe. Write and solve a compound inequality for the times when the alarm sounds. You do not need to write x ≥ 0 in the solution set.`,
      [
        outerModel([A, B], [inclusive, inclusive], rule, lin(down ? r : -r, c)),
        ...ends(lo, hi),
        form(true, !inclusive, !inclusive, "x", evenForms("x")),
      ],
      "The alarm sounds outside the safe range. Decide if a limit starts the alarm. Then solve the two inequalities.",
    );
  },
);

// ---------- 193: overlap, absorption and special sets ----------

const COEFFICIENTS = [
  [3, -2],
  [-2, 5],
  [4, 7],
  [-3, 8],
  [5, -4],
  [-4, 1],
  [2, 9],
];
const VARIABLES = ["x", "m", "n", "t", "y"];
const specialSets = (position: number) => (i: number) => {
  const joinFor: Join[][] = [
    ["and", "or"],
    ["or", "or", "and"],
    ["and", "and", "or"],
    ["or", "and"],
    ["or", "and"],
  ];
  const join = at(joinFor[position], i);
  let [a, b] = rays(position, i * 2 + 1);
  if (position === 4) {
    const e = a[1];
    [a, b] =
      join === "or"
        ? [
            ["<", e],
            [">", e],
          ]
        : [
            ["≤", e],
            [i % 4 === 1 ? "≥" : ">", e],
          ];
  }
  const v = at(VARIABLES, i);
  const [k1, b1] = at(COEFFICIENTS, i * 2 + position);
  const [k2, b2] = at(COEFFICIENTS, i * 3 + position + 3);
  const correct = combine(join, a, b);
  const others = [combine(join === "and" ? "or" : "and", a, b), [ray(a)], [ray(b)]].map((s) =>
    show(s, v),
  );
  return q(
    `Solve ${half(a, k1, b1, v, i % 3 === 0)} ${join} ${half(b, k2, b2, v, i % 4 === 3)}. Write the solution set in the simplest form.`,
    [
      ["Endpoint of the solution of the first inequality", a[1]],
      ["Endpoint of the solution of the second inequality", b[1]],
      pick("Simplest solution set", show(correct, v), ALL, NONE, ...others),
    ],
    `Solve each inequality separately. Draw the two rays on one number line. The word “${join}” tells you which numbers to keep.`,
  );
};
const simplifySets = rotate(
  specialSets(1),
  specialSets(0),
  specialSets(2),
  specialSets(4),
  specialSets(3),
);

// ---------- 195 and 197: compound and three-part inequalities ----------

const threePart = (kind: number, i: number, v: string) => {
  const s1 = (i + kind) % 2 === 0;
  const s2 = Math.floor((i + kind) / 2) % 2 === 0;
  const k = at([4, 3, 5, 2, 7, 6], i);
  const b = at([7, -4, 3, -9, 10, -1, 5], i + kind);
  const start = -6 + ((i * 5) % 9);
  const size = 3 + ((i * 2) % 5);
  if (kind === 1) {
    // x/k + b
    const [L, U] = [start + b, start + size + b];
    return {
      text: `${num(L)} ${less(s1)} ${over(k, b, v)} ${less(s2)} ${num(U)}`,
      middle: [`${v}/${k}`, start, start + size] as const,
      p: start * k,
      q: (start + size) * k,
      closed: [!s1, !s2],
    };
  }
  if (kind === 3) {
    // (kx + b)/d
    const d = k === 2 || k === 4 ? 3 : 2;
    const [low, high] = [start * d, (start + size) * d];
    return {
      text: `${num(start)} ${less(s1)} (${lin(k, b, v)})/${d} ${less(s2)} ${num(start + size)}`,
      middle: [lin(k, b, v), low, high] as const,
      p: (low - b) / k,
      q: (high - b) / k,
      closed: [!s1, !s2],
    };
  }
  const sign = kind === 2 ? -1 : 1;
  const shift = i % 3 === 0 ? 1 : 0;
  const low = start * k + shift;
  const high = (start + size) * k + (i % 4 === 1 ? 2 : 0);
  return {
    text: `${num(low + b)} ${less(s1)} ${lin(sign * k, b, v)} ${less(s2)} ${num(high + b)}`,
    middle: [lin(sign * k, 0, v), low, high] as const,
    p: sign > 0 ? low / k : -high / k,
    q: sign > 0 ? high / k : -low / k,
    closed: sign > 0 ? [!s1, !s2] : [!s2, !s1],
  };
};
const solveThree = (kind: number) => (i: number) => {
  const v = at(VARIABLES, i + kind);
  const t = threePart(kind, i, v);
  return q(
    `Solve ${t.text}. First get ${t.middle[0]} alone in the middle. Then get ${v} alone in the middle.${fractionNote(t.p, t.q)}`,
    [
      [`Smaller number when only ${t.middle[0]} is in the middle`, t.middle[1]],
      [`Larger number when only ${t.middle[0]} is in the middle`, t.middle[2]],
      ...ends(t.p, t.q, v),
      form(false, t.closed[0], t.closed[1], v, inside4(v)),
    ],
    "Do the same operation on the left part, the middle part and the right part. Check if an operation changes the direction of the symbols.",
  );
};
const threeParts = rotate(solveThree(0), solveThree(1), solveThree(2), solveThree(3));

/** Two inequalities with the interval p to q, or the two outer rays, as their solution. */
const joined = (join: Join, negative: boolean) => (i: number) => {
  const v = at(VARIABLES, i * 2 + (negative ? 1 : 0));
  const [k1, b1] = at(
    [
      [5, -4],
      [2, 3],
      [3, -6],
      [4, 5],
    ],
    i,
  );
  const [k2, b2] = at(
    [
      [3, 11],
      [6, -5],
      [2, 1],
    ],
    i + (join === "or" ? 1 : 0),
  );
  const offset = join === "or" ? 3 : 0;
  const p = -7 + ((i * 4 + offset) % 9) + (negative && i % 2 === 0 ? 1 / k1 : 0);
  const end = Math.floor(p) + 3 + ((i * 3 + offset) % 6) + (!negative && i % 3 === 1 ? 1 / k2 : 0);
  const [c1, c2] = [i % 2 === 0, Math.floor(i / 2) % 2 === 1];
  const first: Ray = [join === "and" ? more(!c1) : less(!c1), p];
  const second: Ray = [join === "and" ? less(!c2) : more(!c2), end];
  const one = half(first, negative ? -k1 : k1, b1, v, i % 5 === 2);
  const two = half(second, negative && i % 3 === 0 ? -k2 : k2, b2, v, i % 4 === 3);
  return q(
    `Solve ${i % 3 === 2 ? `${two} ${join} ${one}` : `${one} ${join} ${two}`}.${fractionNote(p, end)}`,
    [...ends(p, end, v), form(join === "or", c1, c2, v)],
    `Solve each inequality separately. Then use the word “${join}” to combine the two solution sets.`,
  );
};
const solveCompound = rotate(
  joined("and", false),
  joined("or", false),
  (i) => {
    const v = at(VARIABLES, i + 2);
    const t = threePart(i % 2 === 0 ? 0 : 3, i + 5, v);
    return q(
      `Solve ${t.text}.${fractionNote(t.p, t.q)}`,
      [...ends(t.p, t.q, v), form(false, t.closed[0], t.closed[1], v)],
      "Do the same operation on all three parts until the variable is alone in the middle.",
    );
  },
  joined("or", true),
  joined("and", true),
  (i) => joined("or", false)(i + 13),
);

// ---------- 198: inequalities from number-line graphs ----------

const circle = (c: boolean) => (c ? "a closed" : "an open");
const shading = (out: boolean) =>
  out
    ? "The line is shaded to the left of the left circle and to the right of the right circle."
    : "The line is shaded between the two circles.";
const graphOf = (out: boolean) => (out ? outside : between);
const plainGraph = (out: boolean) => (i: number) => {
  const p = -8 + ((i * 5 + (out ? 2 : 0)) % 11);
  const r = p + 3 + ((i * 3) % 7);
  const [pc, qc] = [i % 2 === 1, Math.floor(i / 2) % 2 === (out ? 0 : 1)];
  const set = graphOf(out)(p, r, pc, qc);
  return q(
    `A number line has ${circle(pc)} circle at ${num(p)} and ${circle(qc)} circle at ${num(r)}. ${shading(out)} Write a compound inequality for the graph. Then count integers.`,
    [
      ...ends(p, r),
      form(out, pc, qc),
      [
        out ? "Number of integers that are not solutions" : "Number of integers that are solutions",
        integers(p, r, (n) => has(set, n) !== out),
      ],
    ],
    "An open circle does not include its endpoint. A closed circle includes it. Look at the position of the shading.",
  );
};
const tickGraph = (i: number) => {
  const step = at([0.5, 0.25, 2, 1.5, 5], i);
  const out = i % 2 === 1;
  const left = -1 - ((i * 3) % 6);
  const right = 2 + ((i * 2) % 7);
  const [pc, qc] = [Math.floor(i / 2) % 2 === 0, i % 3 === 0];
  const ticks = (n: number) =>
    `${Math.abs(n)} tick mark${Math.abs(n) === 1 ? "" : "s"} to the ${n < 0 ? "left" : "right"} of 0`;
  return q(
    `The tick marks on a number line are ${step} units apart. One tick mark is at 0. There is ${circle(pc)} circle ${ticks(left)}. There is ${circle(qc)} circle ${ticks(right)}. ${shading(out)} Write a compound inequality for the graph.`,
    [...ends(left * step, right * step), form(out, pc, qc)],
    "Use the distance between tick marks to find the number at each circle. Then use the circles and the shading.",
  );
};
const testedGraph = (i: number) => {
  const out = i % 2 === 0;
  const p = -9 + ((i * 4) % 9);
  const r = p + 4 + ((i * 5) % 7);
  const [pc, qc] = [i % 4 < 2, i % 3 === 1];
  const set = graphOf(out)(p, r, pc, qc);
  const says = (x: number) => `${num(x)} is ${has(set, x) ? "" : "not "}a solution`;
  const all = [
    [false, true],
    [true, false],
    [true, true],
    [false, false],
  ].flatMap(([a, b]) => [show(between(p, r, a, b)), show(outside(p, r, a, b))]);
  return q(
    `The graph of a compound inequality has two circles. They are at ${num(p)} and ${num(r)}. You test some numbers. ${says(p + 1 + (i % 3))}, ${says(p)}, ${says(r)}, and ${says(r + 2)}. Decide which numbers are shaded. Then write the compound inequality.`,
    [
      pick("Compound inequality for the graph", show(set), ...all),
      [
        `Number of integers from ${num(p - 2)} to ${num(r + 3)} that are solutions`,
        integers(p - 2, r + 3, (n) => has(set, n)),
      ],
    ],
    "A test number between the circles tells you which part is shaded. The tests at the circles tell you if each circle is open or closed.",
  );
};
const fromGraphs = rotate(plainGraph(false), plainGraph(true), tickGraph, testedGraph);

// ---------- absolute value inequalities ----------

type Abs = { k: number; b: number; d: number; s: Sym; c: number; v: string };
const inner = ({ k, b, d, v }: Abs) => (d === 1 ? lin(k, b, v) : `(${lin(k, b, v)})/${d}`);
const absText = (a: Abs, reversed = false) =>
  reversed ? `${num(a.c)} ${FLIP[a.s]} |${inner(a)}|` : `|${inner(a)}| ${a.s} ${num(a.c)}`;
const absEnds = ({ k, b, d, c }: Abs) => {
  const pair = [(-c * d - b) / k, (c * d - b) / k].map((x) => x + 0);
  return k < 0 ? [pair[1], pair[0]] : pair;
};
const isMore = (s: Sym) => s === ">" || s === "≥";
const absSet = (a: Abs): Part[] => {
  const [p, r] = absEnds(a);
  return graphOf(isMore(a.s))(p, r, closed(a.s), closed(a.s));
};
const absForm = (a: Abs, options?: string[]) =>
  form(isMore(a.s), closed(a.s), closed(a.s), a.v, options);

/** kind 0: x + b, 1: kx + b, 2: b − kx, 3: (kx + b)/d. */
const absOf = (kind: number, i: number, s: Sym): Abs => {
  const v = at(["x", "c", "h", "t", "n", "r"], i + kind);
  const c = 3 + ((i * 5 + kind * 2) % 11);
  const b = at([1, -4, 8, -3, 5, -7, 2, -9], i * 3 + kind);
  if (kind === 0) return { k: 1, b, d: 1, s, c, v };
  const k = at([2, 3, 4, 5, 6], i + kind);
  if (kind === 1) return { k, b, d: 1, s, c, v };
  if (kind === 2) return { k: -k, b: at([3, 4, 7, -4, 5, 9], i), d: 1, s, c, v };
  return { k: k === 2 || k === 4 ? 3 : k, b, d: at([2, 4], i), s, c, v };
};
/** Turn i changes the order in the correct option and the position of the options. */
const rewriteField = (a: Abs, i: number): Field => {
  const X = inner(a);
  const [n, c] = [num(-a.c), num(a.c)];
  const lt = less(!closed(a.s));
  const gt = more(!closed(a.s));
  const [below, above] = [`${X} ${lt} ${n}`, `${X} ${gt} ${c}`];
  const [overLow, underHigh] = [`${X} ${gt} ${n}`, `${X} ${lt} ${c}`];
  const turn = i % 2 === 0;
  const out = turn ? `${below} or ${above}` : `${above} or ${below}`;
  const mid = turn ? `${n} ${lt} ${X} ${lt} ${c}` : `${overLow} and ${underHigh}`;
  const [correct, other] = isMore(a.s) ? [out, mid] : [mid, out];
  const options = [
    correct,
    other,
    turn ? `${overLow} or ${above}` : `${above} or ${overLow}`,
    turn ? `${below} or ${underHigh}` : `${underHigh} or ${below}`,
    isMore(a.s) ? `${below} and ${above}` : `${overLow} or ${underHigh}`,
  ];
  const start = (i * 2) % options.length;
  return [
    "Compound inequality without absolute value bars",
    correct,
    [...options.slice(start), ...options.slice(0, start)],
  ];
};
const rewriteAbs = (out: boolean) => {
  const one = (kind: number, reversed: boolean) => (i: number) => {
    const strict = (i + kind) % 2 === 0;
    const a = absOf(
      kind,
      i + (reversed ? 11 : 0) + (out ? 0 : 5),
      out ? more(strict) : less(strict),
    );
    const [p, r] = absEnds(a);
    const set = absSet(a);
    const last: Field =
      (i + kind) % 3 === 0
        ? [
            out
              ? "Number of integers that are not solutions"
              : "Number of integers that are solutions",
            integers(p, r, (n) => has(set, n) !== out),
          ]
        : absForm(a, evenForms(a.v));
    return q(
      `Write ${absText(a, reversed)} as a compound inequality. Then solve it for ${a.v}.${fractionNote(p, r)}`,
      [rewriteField(a, i + kind), ...ends(p, r, a.v), last],
      out
        ? "The expression inside the bars is far from 0. It can be on either side of 0. Write one inequality for each side."
        : "The expression inside the bars is near 0. Find the two numbers that limit it. Then do each operation on all parts.",
    );
  };
  return rotate(one(0, false), one(1, false), one(2, false), one(3, false), one(1, true));
};

// ---------- 199: equivalence of absolute value and compound inequalities ----------

const RELATIONS = [
  "The two solution sets are equal",
  "B contains all solutions of A and also other numbers",
  "A contains all solutions of B and also other numbers",
  "Each set contains a number that is not in the other set",
];
const equivalence = (out: boolean) => (i: number) => {
  const s = out ? more(i % 2 === 0) : less(i % 2 === 0);
  const k = at([1, 2, 1, 3], i);
  const p = -6 + ((i * 5) % 7);
  const r = p + 2 * (2 + ((i * 3) % 4));
  const a: Abs = { k, b: (-k * (p + r)) / 2, d: 1, s, c: (k * (r - p)) / 2, v: "x" };
  const c = closed(s);
  // The two rays of an equivalent compound inequality.
  const [left, right]: [Ray, Ray] = out
    ? [
        [less(!c), p],
        [more(!c), r],
      ]
    : [
        [more(!c), p],
        [less(!c), r],
      ];
  const variant = (i + (out ? 0 : 2)) % 5;
  const wider = out === (variant === 3);
  const [one, join]: [Ray, Join] = (
    [
      [left, out ? "or" : "and"],
      [[FLIP[left[0]], p], out ? "or" : "and"],
      [[left[0], p], out ? "or" : "and"],
      [[left[0], p + (wider ? 1 : -1)], out ? "or" : "and"],
      [[left[0], p + (wider ? 1 : -1)], out ? "or" : "and"],
    ] as [Ray, Join][]
  )[variant];
  // Variant 2 changes only whether the right endpoint is included.
  const two: Ray = variant === 2 ? [TOGGLE[right[0]], r] : right;
  const m = at([2, 3, 4, 5], i);
  const [A, B] = [absSet(a), combine(join, one, two)];
  const tests: number[] = [];
  for (let x = -40; x <= 40; x += 0.5) tests.push(x);
  const onlyA = tests.some((x) => has(A, x) && !has(B, x));
  const onlyB = tests.some((x) => has(B, x) && !has(A, x));
  return q(
    `Inequality A is ${absText(a)}. Inequality B is ${half(one, -m, 0)} ${join} ${half(two, 1, 0)}. Solve both inequalities. Then compare the two solution sets.`,
    [
      ["Smaller endpoint in the solution set of A", p],
      ["Larger endpoint in the solution set of A", r],
      pick(
        "Solution set of B",
        show(B),
        show(A),
        show(combine(join, [FLIP[one[0]], one[1]], two)),
        show([ray([one[0], -one[1]])]),
        show([ray(two)]),
      ),
      [
        "Relation of the two solution sets",
        RELATIONS[onlyA ? (onlyB ? 3 : 2) : onlyB ? 1 : 0],
        RELATIONS,
      ],
    ],
    "Write inequality A without absolute value bars. In inequality B, look at the division by a negative number. Draw the two graphs one below the other.",
  );
};
const USE = [
  "True for each solution",
  "True for some solutions, but not for all",
  "True for no solution",
];
const consequences = (i: number) => {
  const center = -5 + ((i * 4) % 11);
  const radius = 2 + ((i * 3) % 6);
  const strict = i % 2 === 0;
  const a: Abs = { k: 1, b: -center, d: 1, s: less(strict), c: radius, v: "x" };
  const [p, r] = [center - radius, center + radius];
  const pool: [string, number][] = [
    [`x + ${Math.abs(p) + 2} > ${p + Math.abs(p) + 2}`, strict ? 0 : 1],
    [`x > ${num(center)}`, 1],
    [`x > ${num(r + 1)}`, 2],
    [`x ≤ ${num(r)}`, 0],
    [`x < ${num(p)}`, 2],
    [`x ≠ ${num(center + 1)}`, 1],
  ];
  const [one, two] = [at(pool, i), at(pool, i * 2 + 3 + (i % 2))];
  const other = one[0] === two[0] ? at(pool, i + 1) : two;
  return q(
    `Solve ${absText(a)}. Then look at two statements about the solutions. Statement 1: ${one[0]}. Statement 2: ${other[0]}. Decide if each statement is true for each solution, for some solutions, or for no solution.`,
    [...ends(p, r), ["Statement 1", USE[one[1]], USE], ["Statement 2", USE[other[1]], USE]],
    "Solve the absolute value inequality first. Then compare the graph of each statement with the graph of the solution set.",
  );
};
const parameterBound = (i: number) => {
  const s = SYMS[i % 4];
  const h = -4 + ((i * 3) % 10);
  const d = at([3, -2, 5, 1, -6, 4, 7], i);
  const m = 2 + ((i * 5) % 7);
  const pools: Record<Sym, Claim[]> = {
    "<": [
      ["The inequality has no solution.", 1],
      [EVERY, 2],
      [`If n is greater than ${num(d)}, then ${num(h)} is a solution.`, 0],
    ],
    "≤": [
      [contains(h), 1],
      [EVERY, 2],
      ["The inequality has no solution.", 1],
      [`If n is greater than ${num(d)}, then the graph has two endpoints.`, 0],
    ],
    ">": [
      ["The inequality has no solution.", 2],
      [EVERY, 1],
      ["The solution set contains a number greater than 1000.", 0],
    ],
    "≥": [
      ["The solution set contains a number less than −1000.", 0],
      [contains(h), 1],
      ["The inequality has no solution.", 2],
      [EVERY, 1],
    ],
  };
  const two = twoClaims(pools[s], Math.floor(i / 4) + i, i);
  const set = (n: number) =>
    integers(h - 60, h + 60, (x) => {
      const y = Math.abs(x - h) + d;
      return s === "<" ? y < n : s === "≤" ? y <= n : s === ">" ? !(y > n) : !(y >= n);
    });
  const label = {
    "<": "Greatest value of n that gives no solution",
    "≤": "Value of n that gives exactly one solution",
    ">": "Value of n for which all real numbers except one are solutions",
    "≥": "Greatest value of n for which all real numbers are solutions",
  }[s];
  const left = `|${lin(1, -h)}| ${d < 0 ? "−" : "+"} ${Math.abs(d)}`;
  return q(
    `Let n be any real number. Look at the inequality ${left} ${s} n. ${claimText(two)} For the different values of n, is each claim always, sometimes or never true? Then find the numbers.`,
    [
      ...claimFields(two),
      [label, d],
      [
        `Number of integers that are ${isMore(s) ? "not " : ""}solutions when n = ${num(d + m)}`,
        set(d + m),
      ],
    ],
    "First isolate the absolute value. An absolute value is 0 or positive. Compare it with a negative bound, with 0 and with a positive bound.",
  );
};
const absClaims = rotate(equivalence(true), equivalence(false), parameterBound, consequences);

// ---------- 200: negative bounds ----------

const SOME = "Some real numbers, but not all";
const CLASSES = [NONE, ALL, SOME];
const absClass = (a: Abs) => (a.c > 0 ? SOME : isMore(a.s) ? ALL : NONE);
const classLines: [number, number, number][] = [
  [3, 5, 1],
  [1, 4, 1],
  [5, 3, 1],
  [-2, -3, 1],
  [7, 3, 2],
  [1, 5, 1],
  [2, 3, 2],
  [-4, 9, 1],
  [6, -1, 1],
  [2, -7, 3],
  [1, -8, 1],
];
const bounded = (i: number, s: Sym, c: number, v = "x"): Abs => {
  const [k, b, d] = at(classLines, i);
  return { k, b, d, s, c, v };
};
const valueAt = ({ k, b, d }: Abs, x: number) => Math.abs((k * x + b) / d);
const negativeBounds = rotate(
  (i) => {
    const orders = [
      [0, 1, 2],
      [1, 2, 0],
      [2, 0, 1],
      [1, 0, 1],
      [0, 2, 0],
      [2, 1, 0],
    ];
    const list = at(orders, i).map((kind, j) => {
      const c = 1 + ((i * 3 + j * 4) % 9);
      const strict = (i + j) % 2 === 0;
      const s = kind === 0 ? less(strict) : kind === 1 ? more(strict) : at([less, more], i)(strict);
      return bounded(i * 2 + j * 3, s, kind === 2 ? c : -c);
    });
    const x = at([-3, 2, -5, 4, -1], i);
    const plain = { ...list[0], d: 1 };
    return q(
      `Find the value of |${lin(plain.k, plain.b)}| when x = ${num(x)}. Then use the possible values of an absolute value to classify each inequality. A: ${absText(list[0])}. B: ${absText(list[1])}. C: ${absText(list[2])}.`,
      [
        [`Value of |${lin(plain.k, plain.b)}| when x = ${num(x)}`, valueAt(plain, x)],
        ...list.map((a, j): Field => [`Solution of ${"ABC"[j]}`, absClass(a), CLASSES]),
      ],
      "Ask if an absolute value can be negative. Then compare each absolute value with its bound. You do not need to solve for x.",
    );
  },
  (i) => {
    const list = Array.from({ length: 6 }, (_, j) => {
      const negative = (i * 7 + j * 5 + Math.floor((i * j) / 2)) % 4 !== 0;
      const s = SYMS[(i * 3 + j * j + j * (i % 3)) % 4];
      const c = 1 + ((i * 2 + j * 3) % 8);
      return bounded(i + j * 2, s, negative ? -c : c);
    });
    const count = (name: string) => list.filter((a) => absClass(a) === name).length;
    return q(
      `Look at these six inequalities. (1) ${list.map((a) => absText(a)).reduce((t, a, j) => `${t}; (${j + 1}) ${a}`)}. Count the inequalities of each type.`,
      [
        ["Number of inequalities with no solution", count(NONE)],
        ["Number of inequalities with all real numbers as solutions", count(ALL)],
        ["Number of inequalities with some real numbers, but not all, as solutions", count(SOME)],
      ],
      "Look at the sign of each bound first. For a negative bound, decide if the inequality is false for each x or true for each x.",
    );
  },
  (i) => {
    const s = SYMS[(i + 1) % 4];
    const [low, high] = [-5 - ((i * 3) % 7), 3 + ((i * 2) % 5)];
    const a = bounded(i * 3 + 1, s, 0);
    const name = isMore(s) ? "all real numbers as solutions" : "no solution";
    const works = (b: number) => (s === "<" || s === "≥" ? b <= 0 : b < 0);
    const test = i % 2 === 0 ? low + 1 : 2;
    return q(
      `In the inequality |${inner(a)}| ${s} b, the number b is an integer from ${num(low)} to ${high}. Find each value of b that gives ${name}. Check b = 0 separately.`,
      [
        [`Number of these integers b that give ${name}`, integers(low, high, works)],
        ["Greatest of these integers b", s === "<" || s === "≥" ? 0 : -1],
        [`Solution when b = ${num(test)}`, absClass({ ...a, c: test }), CLASSES],
      ],
      "An absolute value can be 0 or a positive number. Ask what happens for a negative b. Then ask what happens for b = 0.",
    );
  },
  (i) => {
    const no = i % 2 === 0;
    const strict = Math.floor(i / 2) % 2 === 0;
    const c = 2 + ((i * 5) % 9);
    const line = bounded(i * 4 + 2, no ? less(strict) : more(strict), -c, at(["x", "m", "g"], i));
    const a = { ...line, d: 1 };
    const x = at([2, -3, 4, -1, 6, -5, 3], i);
    const under = `less than ${strict ? "" : "or equal to "}${num(-c)}`;
    return q(
      `A student removes the bars from ${absText(a)} and solves for ${a.v}. The student says: “Some numbers are solutions and some numbers are not solutions.” Test ${a.v} = ${num(x)} and ${a.v} = 0. Then correct the student.`,
      [
        [`Value of the left side when ${a.v} = ${num(x)}`, valueAt(a, x)],
        [`Value of the left side when ${a.v} = 0`, valueAt(a, 0)],
        ["Correct solution", no ? NONE : ALL, CLASSES],
        pick(
          "Reason",
          no
            ? `Each value of the left side is 0 or more, so it is never ${under}`
            : `Each value of the left side is 0 or more, so it is always greater than ${num(-c)}`,
          no
            ? `Each value of the left side is 0 or more, so it is always ${under}`
            : `Each value of the left side is 0 or more, so it is never greater than ${num(-c)}`,
          `The left side can be less than ${num(-c)} when ${a.v} is negative`,
          `The left side can be negative, so the bars have no effect`,
        ),
      ],
      "Find the two values of the left side. Compare each value with the bound. Then think about all the values that an absolute value can have.",
    );
  },
);

// ---------- 201: construct inequalities ----------

const builds: [number, number, number][] = [
  [3, 2, 7],
  [2, -5, 9],
  [4, 6, 10],
  [5, -3, 12],
  [2, 8, 3],
  [3, -9, 6],
  [6, 1, 11],
  [4, -7, 5],
  [2, 1, 13],
  [5, 10, 15],
  [3, -4, 8],
  [7, 3, 4],
  [2, -11, 5],
  [6, -8, 10],
  [4, 9, 7],
];
const constructAbs = rotate(
  (i) => {
    const [k, b, c] = at(builds, i);
    const s = at(["≤", ">", "<", "≥"] as Sym[], i);
    const a: Abs = { k, b, d: 1, s, c, v: "x" };
    const sorted = [k, b, c].sort((m, n) => m - n).map(num);
    return q(
      `Use each of the numbers ${sorted.join(", ")} one time. Put them in |ax + b| ▢ c, and put an inequality symbol in the box. The solution set must be ${show(absSet(a))}. Find the inequality.`,
      [
        ["Value of a", k],
        ["Value of b", b],
        ["Value of c", c],
        ["Inequality symbol", s, SYMS],
      ],
      "The bound c must be positive here. Then try the possible orders. Solve each inequality and compare its endpoints with the given endpoints.",
    );
  },
  (i) => {
    const [k, m, c] = at(builds, i * 2 + 1);
    const n = -Math.abs(m === 0 ? 1 : m);
    const wantAll = i % 2 === 0;
    const big = Math.max(k, c);
    const small = Math.min(k, c);
    const s = i % 4 < 2 ? "≤" : "≥";
    const second: Abs = { k: small, b: n, d: 1, s, c: big, v: "x" };
    const [p, r] = absEnds(second);
    return q(
      `Use the numbers ${num(n)}, ${small} and ${big} one time in each inequality. Part 1: Complete |${small}x + b| ▢ c with < or >. The inequality must have ${wantAll ? "all real numbers as solutions" : "no solution"}. Part 2: Complete |${small}x + b| ${s} c so that some real numbers are solutions and some are not. Then solve the inequality of part 2. ${FRACTION_NOTE}`,
      [
        ["Part 1: value of c", n],
        ["Part 1: symbol", wantAll ? ">" : "<", ["<", ">"]],
        ["Part 2: value of c", big],
        ["Part 2: smaller endpoint for x", p],
        ["Part 2: larger endpoint for x", r],
      ],
      "Think about the sign of the bound c. One sign gives a special solution set. The other sign gives two endpoints.",
    );
  },
  (i) => {
    const s = at(["<", "≥", "≤", ">"] as Sym[], i);
    const k = at([2, 3, 4, 5, 2, 6], i);
    const target = at([7, -5, 3, -8, 1, 10, -3], i);
    const c = at([3, 11, 6, 9, 5], i);
    const phrase = { "<": "less than", "≤": "at most", ">": "more than", "≥": "at least" }[s];
    const a: Abs = { k, b: -target, d: 1, s, c, v: "x" };
    const [p, r] = absEnds(a);
    return q(
      `Think of a number x. Multiply it by ${k}. The distance between this product and ${num(target)} on the number line is ${phrase} ${c} units. Write an inequality of the form |ax + b| ▢ c with a > 0. Then solve it. ${FRACTION_NOTE}`,
      [
        ["Value of b", -target],
        ["Inequality symbol", s, SYMS],
        ["Smaller endpoint for x", p],
        ["Larger endpoint for x", r],
      ],
      "The distance between two numbers is the absolute value of their difference. Write the difference first.",
    );
  },
  (i) => {
    const h = -6 + ((i * 5) % 13);
    const c = 3 + ((i * 3) % 8);
    const strict = i % 2 === 0;
    const count = strict ? 2 * c - 1 : 2 * c + 1;
    const far = i % 4 > 1;
    const s = far ? more(!strict) : less(strict);
    // The complement of a strict set is not strict.
    const text = far
      ? `Exactly ${strict ? 2 * c - 1 : 2 * c + 1} integers are not solutions.`
      : `Exactly ${count} integers are solutions.`;
    return q(
      `Find a whole number c for the inequality |${lin(1, -h)}| ${s} c. ${text} Then find the endpoints of the solution set.`,
      [
        ["Value of c", c],
        ["Smaller endpoint for x", h - c],
        ["Larger endpoint for x", h + c],
      ],
      "The integers in the middle part are in pairs around one number. Decide if the endpoints are in the middle part.",
    );
  },
);

// ---------- 202: isolate the absolute value ----------

const isolateFields = (a: Abs, special: boolean): Field[] => {
  const plain = { ...a, d: 1, c: a.c * a.d };
  const name = `|${lin(a.k, a.b, a.v)}|`;
  const [p, r] = absEnds(a);
  return [
    [`Number on the right side when only ${name} is on the left side`, plain.c],
    [`Symbol after ${name}`, a.s, SYMS],
    ...(special
      ? [["Solution", absClass(a), CLASSES] as Field]
      : [...ends(p, r, a.v), absForm(a, evenForms(a.v))]),
  ];
};
/** m·|X| + n ⋄ right side, with the isolated inequality a. */
const scaled = (a: Abs, m: number, n: number) => {
  const bars = `|${inner(a)}|`;
  const size = Math.abs(m) === 1 ? bars : `${Math.abs(m)}${bars}`;
  const left =
    m < 0 && n > 0
      ? `${n} − ${size}`
      : `${m < 0 ? "−" : ""}${size}${n === 0 ? "" : ` ${n < 0 ? "−" : "+"} ${Math.abs(n)}`}`;
  return `${left} ${swap(a.s, m < 0)} ${num(m * a.c + n)}`;
};
const isolateHint =
  "Undo the operations outside the bars first. Keep the bars in each step. Check if you divide by a negative number.";
const isolated = (text: string, a: Abs, special = false) =>
  q(
    `Solve ${text}. First isolate the absolute value. Then find the solution set.${special ? "" : fractionNote(...absEnds(a))}`,
    isolateFields(a, special),
    isolateHint,
  );
const isolateAbs = rotate(
  (i) => {
    const a = absOf(i % 2, i, SYMS[(i * 3 + 1) % 4]);
    return isolated(scaled(a, 1, at([-7, 5, -3, 8, -10], i)), a);
  },
  (i) => {
    const a = absOf((i + 1) % 2, i + 4, SYMS[(i * 3 + 2) % 4]);
    return isolated(scaled(a, at([2, 3, 5, 4], i), at([5, -6, 1, -9, 0], i)), a);
  },
  (i) => {
    const a = { ...absOf(3, i, SYMS[i % 4]), c: 3 + ((i * 2) % 7) };
    const text = absText(a);
    const plain = { ...a };
    return isolated(text, plain);
  },
  (i) => {
    const a = absOf(i % 2, i + 7, SYMS[(i + 2) % 4]);
    return isolated(scaled(a, at([-2, -3, -1, -4], i), at([10, 0, 7, 15, 3], i)), a);
  },
  (i) => {
    const s = SYMS[(i * 3) % 4];
    const negative = i % 3 !== 2;
    const base = absOf(1, i * 2 + 3, s);
    const a = { ...base, c: negative ? -(1 + ((i * 2) % 5)) : base.c };
    return isolated(scaled(a, at([-2, 3, -5, 2, 4], i), at([0, 9, 4, 11, -3], i)), a, true);
  },
);

// ---------- 203 and 204: tolerance models ----------

const parts: [string, string, string, number, number][] = [
  ["paint in a can", "volume", "fl oz", 130, 3.05],
  ["cereal in a box", "mass", "g", 516, 4],
  ["steel rod", "length", "mm", 40, 1.5],
  ["bag of rice", "mass", "g", 250, 6],
  ["glass plate", "width", "cm", 48, 0.5],
  ["oven", "temperature", "°F", 375, 25],
  ["freezer", "temperature", "°C", -18, 2.5],
  ["cold store", "temperature", "°C", -12, 1.5],
];
const NAMES: Record<string, string> = {
  volume: "V",
  mass: "m",
  length: "L",
  width: "w",
  temperature: "T",
};
const tolerance = (out: boolean) => {
  const sign = (strict: boolean) => (out ? more(strict) : less(strict));
  const strictWords = out ? "more than" : "less than";
  const looseWords = out ? "at least" : "at most";
  const action = out ? "fails" : "passes";
  const symbolField = (strict: boolean): Field => [
    "Inequality symbol in the box",
    sign(strict),
    SYMS,
  ];
  return rotate(
    (i) => {
      const [thing, what, unit, c0, t0] = at(parts, i);
      const turn = Math.floor(i / parts.length);
      const [c, t] = [c0 + turn * 6, round(t0 + turn * 0.5)];
      const strict = i % 2 === 0;
      const v = NAMES[what];
      return q(
        `The target ${what} for the ${thing} is ${num(c)} ${unit}. The ${thing} ${action} the test if its ${what} ${v} differs from the target by ${strict ? strictWords : looseWords} ${t} ${unit}. Write the rule in the form |${v} − A| ▢ B. Then solve it.`,
        [
          ["Value of A", c],
          ["Value of B", t],
          symbolField(strict),
          ...ends(round(c - t), round(c + t), v),
        ],
        "The difference from the target is an absolute value. Compare this difference with the tolerance.",
      );
    },
    (i) => {
      const [thing, what, unit, c0, t0] = at(parts, i * 3 + 1);
      const [c, t] = [c0 + (i % 5) * 2, round(t0 + (i % 3))];
      const strict = Math.floor(i / 2) % 2 === 0;
      const v = NAMES[what];
      const included = out ? strict : !strict;
      const far = at([2.5, -3, 1.5, -0.5, 4], i) * t;
      return q(
        `The ${thing} is good if its ${what} ${v} is from ${num(round(c - t))} ${unit} to ${num(round(c + t))} ${unit}. The two limits are ${included ? "good" : "not good"}. ${out ? `Write a rule for the values of ${v} that are not good` : `Write a rule for the values of ${v} that are good`}. Use the form |${v} − A| ▢ B.`,
        [
          ["Value of A", c],
          ["Value of B", t],
          symbolField(strict),
          [
            `Distance of ${num(round(c + far, 3))} ${unit} from A, in ${unit}`,
            round(Math.abs(far), 3),
          ],
        ],
        "The number A is in the middle of the range. The number B is the distance from the middle to each limit.",
      );
    },
    (i) => {
      const [n, one, c, t] = at(
        [
          [20, 12.5, 0, 5],
          [4, 60, 10, 6],
          [12, 45, 30, 9],
          [5, 80, 25, 10],
          [8, 25, 0, 4],
          [10, 32, 15, 5],
          [25, 6, 20, 10],
        ],
        i,
      );
      const T = n * (one + Math.floor(i / 7)) + c;
      const strict = i % 2 === 1;
      const middle = lin(n, c, "m");
      const rule = (inside: string, s: Sym) => `|${inside}| ${s} ${t}`;
      const s = sign(strict);
      return q(
        `A pack has ${n} equal parts. Each part has a mass of m grams.${c ? ` The empty box has a mass of ${c} grams.` : ""} The target for the total mass is ${T} grams. The pack ${action} the test if the total mass differs from the target by ${strict ? strictWords : looseWords} ${t} grams. Write an absolute value inequality for m. Then solve it.`,
        [
          pick(
            "Inequality for m",
            rule(`${middle} − ${T}`, s),
            rule(`${middle} − ${T}`, TOGGLE[s]),
            rule(`${middle} − ${T}`, FLIP[s]),
            rule(`${middle} + ${T}`, s),
            rule(`m − ${T}`, s),
          ),
          ["Smaller endpoint for m, in grams", (T - t - c) / n],
          ["Larger endpoint for m, in grams", (T + t - c) / n],
        ],
        "First write the total mass with m. Then write its difference from the target.",
      );
    },
    (i) => {
      const [start, rate, thing, unit, L0, t] = at(
        [
          [
            46.2,
            2.4,
            "The height of a person in centimeters is about R × f + C, where f is the length of a leg bone in centimeters.",
            "cm",
            47,
            3,
          ],
          [
            32,
            1.8,
            "A formula gives the Fahrenheit temperature R × f + C, where f is the Celsius temperature.",
            "°F",
            20,
            4,
          ],
          [
            15,
            0.5,
            "The length of a spring in centimeters is about R × f + C, where f is the load in kilograms.",
            "cm",
            12,
            0.8,
          ],
          [
            120,
            6.5,
            "The mass of a baby animal in grams is about R × f + C, where f is its age in days.",
            "g",
            14,
            9,
          ],
        ] as const,
        i,
      );
      const L = L0 + 5 * Math.floor(i / 4);
      const c = round(rate * L + start);
      const strict = i % 3 === 0;
      return q(
        `${thing.replace("R", String(rate)).replace("C,", `${start},`)} Here f = ${L}. The true value y ${out ? "is unusual if it" : "is normal if it"} differs from the result of the formula by ${strict ? strictWords : looseWords} ${t} ${unit}. Write a rule for the ${out ? "unusual" : "normal"} values in the form |y − A| ▢ B. Then solve it.`,
        [["Value of A", c], symbolField(strict), ...ends(round(c - t), round(c + t), "y")],
        "Use the formula to find the center of the range. Then use the greatest or least difference from the center.",
      );
    },
  );
};

// ---------- 207: absolute value inequalities, all types ----------

const TYPES = [NONE, ALL, "The numbers between two endpoints", "The numbers outside two endpoints"];
const absType = (a: Abs) => (a.c < 0 ? (isMore(a.s) ? ALL : NONE) : TYPES[isMore(a.s) ? 3 : 2]);
const JOINS = [
  "A uses “and”; B uses “or”",
  "A uses “or”; B uses “and”",
  "Both use “and”",
  "Both use “or”",
];
const solveAbs = rotate(
  (i) => {
    const a = absOf([1, 0, 3, 2][i % 4], i + 2, SYMS[(i * 3 + Math.floor(i / 4)) % 4]);
    const [p, r] = absEnds(a);
    return q(
      `Solve ${absText(a, i % 5 === 4)}. Write the solution as a compound inequality.${fractionNote(p, r)}`,
      [...ends(p, r, a.v), form(isMore(a.s), closed(a.s), closed(a.s), a.v)],
      "Look at the inequality symbol. Decide if the expression inside the bars is between two numbers or outside two numbers.",
    );
  },
  (i) => {
    const a = absOf([0, 1, 2][i % 3], i + 9, SYMS[(i + 1) % 4]);
    const [p, r] = absEnds(a);
    const m = at([2, -3, 1, -1, 4], i);
    return q(
      `Solve ${scaled(a, m, at([-7, 5, 2, 12, -1, 9, -4], i))}. Write the solution as a compound inequality.${fractionNote(p, r)}`,
      [...ends(p, r, a.v), form(isMore(a.s), closed(a.s), closed(a.s), a.v)],
      "Isolate the absolute value first. Then write a compound inequality without the bars.",
    );
  },
  (i) => {
    const [s1, s2] = at(
      [
        ["<", "≥"],
        [">", "≤"],
        ["≤", "<"],
        ["≥", ">"],
        [">", "<"],
        ["≤", ">"],
      ] as Sym[][],
      i,
    );
    const a = { ...absOf(0, i + 1, s1), v: "x" };
    const b = { ...absOf(1, i * 2 + 6, s2), v: "x" };
    const [p1, r1] = absEnds(a);
    const [p2, r2] = absEnds(b);
    return q(
      `Solve each inequality separately. A: ${absText(a)}. B: ${absText(b)}. Write each solution as a compound inequality. Decide if you need the word “and” or the word “or”.${fractionNote(p1, r1, p2, r2)}`,
      [
        ["Smaller endpoint for A", p1],
        ["Larger endpoint for A", r1],
        ["Smaller endpoint for B", p2],
        ["Larger endpoint for B", r2],
        [
          "Words in the compound inequalities",
          JOINS[isMore(s1) ? (isMore(s2) ? 3 : 1) : isMore(s2) ? 0 : 2],
          JOINS,
        ],
      ],
      "Read each inequality as a distance from 0. A small distance and a large distance give different types of solution sets.",
    );
  },
  (i) => {
    const s1 = SYMS[i % 4];
    const s2 = SYMS[(i * 3 + 2) % 4];
    const a = { ...absOf(1, i + 5, s1), c: -(1 + ((i * 4) % 7)), v: "x" };
    const base = absOf(i % 2, i + 8, s2);
    const b = { ...base, c: i % 3 === 2 ? -base.c : base.c, v: "x" };
    const [first, second] = i % 2 === 0 ? [a, b] : [b, a];
    const [m1, m2] = [at([3, 2, -2, 5], i), at([-1, 4, 2], i)];
    const [n1, n2] = [at([8, 10, 1, 6, 13], i), at([9, -5, 3, 7], i)];
    return q(
      `Isolate the absolute value in each inequality. Then describe the solution set. A: ${scaled(first, m1, n1)}. B: ${scaled(second, m2, n2)}.`,
      [
        ["A: number on the right side after you isolate the absolute value", first.c],
        ["A: solution set", absType(first), TYPES],
        ["B: number on the right side after you isolate the absolute value", second.c],
        ["B: solution set", absType(second), TYPES],
      ],
      "After you isolate the absolute value, look at the sign of the bound. An absolute value is never negative.",
    );
  },
);

export const b28: SkillQuestions[] = [
  {
    id: "math.us-hs.skill.generalize-contextual-inequality-models-with-parameterized-unit-intervals",
    make: unitIntervals,
  },
  {
    id: "math.us-hs.skill.classify-structural-claims-about-compound-inequalities",
    make: structuralClaims,
  },
  {
    id: "math.us-hs.skill.compare-unions-and-intersections-of-graphed-solution-sets",
    make: compareSets,
  },
  {
    id: "math.us-hs.skill.model-bounded-contextual-ranges-with-compound-inequalities",
    make: boundedModels,
  },
  {
    id: "math.us-hs.skill.model-exterior-contextual-conditions-with-compound-inequalities",
    make: exteriorModels,
  },
  {
    id: "math.us-hs.skill.simplify-overlapping-and-special-compound-solution-sets",
    make: simplifySets,
  },
  {
    id: "math.us-hs.skill.solve-compound-inequalities-involving-and-and-or-and-express",
    make: solveCompound,
  },
  { id: "math.us-hs.skill.solve-three-part-linear-inequalities", make: threeParts },
  {
    id: "math.us-hs.skill.write-compound-inequalities-from-number-line-graphs",
    make: fromGraphs,
  },
  {
    id: "math.us-hs.skill.analyze-equivalence-and-structural-claims-about-absolute-value-inequalities",
    make: absClaims,
  },
  {
    id: "math.us-hs.skill.classify-negative-bound-absolute-value-inequalities",
    make: negativeBounds,
  },
  {
    id: "math.us-hs.skill.construct-absolute-value-inequalities-from-numerical-constraints",
    make: constructAbs,
  },
  {
    id: "math.us-hs.skill.isolate-scaled-absolute-value-expressions-before-solving",
    make: isolateAbs,
  },
  {
    id: "math.us-hs.skill.model-centered-within-tolerance-ranges-with-absolute-value-inequalities",
    make: tolerance(false),
  },
  {
    id: "math.us-hs.skill.model-values-outside-centered-ranges-with-absolute-value-inequalities",
    make: tolerance(true),
  },
  {
    id: "math.us-hs.skill.rewrite-and-solve-greater-than-absolute-value-inequalities",
    make: rewriteAbs(true),
  },
  {
    id: "math.us-hs.skill.rewrite-and-solve-less-than-absolute-value-inequalities",
    make: rewriteAbs(false),
  },
  {
    id: "math.us-hs.skill.solve-absolute-value-inequalities-and-rewrite-them-as-compou",
    make: solveAbs,
  },
];
