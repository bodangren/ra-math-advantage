import { choice, q, round, samples, type Chart, type Field } from "../im3-questions";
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
  let state = 11;
  for (let i = result.length - 1; i > 0; i--) {
    state = (state * 48271) % 2147483647;
    const j = state % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};
/** Rows with one value from each list. Only the rows that pass the test stay. */
const chosen = (lists: (readonly number[])[], pass: (...values: number[]) => boolean) =>
  later(() =>
    mixed(
      lists
        .reduce<number[][]>((rows, list) => rows.flatMap((r) => list.map((v) => [...r, v])), [[]])
        .filter((row) => pass(...row)),
    ),
  );
const tidy = (x: number) => round(x, 9) + 0;
const num = (x: number) => String(tidy(x)).replace("-", "−");
const big = (x: number) => tidy(x).toLocaleString("en-US").replace("-", "−");
const sup = (e: number) =>
  e === 1 ? "" : [...String(e)].map((d) => (d === "-" ? "⁻" : "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d])).join("");
/** A sum such as 3x² − x + 4. Zero terms and a coefficient of 1 are not shown. */
const sum = (...terms: [coefficient: number, name: string][]) =>
  terms
    .filter(([c]) => c !== 0)
    .map(([c, name], i) => {
      const size = Math.abs(c) === 1 && name ? name : `${num(Math.abs(c))}${name}`;
      return (i ? (c < 0 ? " − " : " + ") : c < 0 ? "−" : "") + size;
    })
    .join("");
/** Coefficients in descending powers. */
const poly = (cs: number[], v = "x") =>
  sum(
    ...cs.map((c, i): [number, string] => {
      const e = cs.length - 1 - i;
      return [c, e ? v + sup(e) : ""];
    }),
  );
const multiply = (a: number[], b: number[]) => {
  const out: number[] = Array(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j] += x * y)));
  return out;
};
const pick = (label: string, options: readonly string[], correct: string) =>
  choice(label, correct, ...options.filter((o) => o !== correct));
/** The end of a sum: " + 5", " − 5", or nothing for 0. */
const tail = (c: number, name = "") =>
  c ? ` ${c < 0 ? "−" : "+"} ${sum([Math.abs(c), name])}` : "";
const FRACTION = "You can enter a fraction such as 3/4.";

// ---------- 661, 662: absolute value inequalities ----------

const OPS = ["<", "≥", "≤", ">"];
const less = (op: string) => op === "<" || op === "≤";
const strict = (op: string) => op === "<" || op === ">";
const REGIONS = ["p < x < r", "p ≤ x ≤ r", "x < p or x > r", "x ≤ p or x ≥ r"];
const regionField = (op: string, inside: boolean): Field =>
  pick("Solution of the inequality", REGIONS, REGIONS[(inside ? 0 : 2) + (strict(op) ? 0 : 1)]);
const PR = "Let p be the smaller of these two x-values. Let r be the larger one.";
const GRAPH_HINT =
  "Draw the V-shaped graph of the left side and the horizontal line of the right side. Find where they meet. Then decide which part of the V is on the correct side of the line.";

const plainV = chosen(
  [
    [2, 3, 4],
    [-4, -3, -2.5, -1.5, -1, 0.5, 1, 2, 3.5, 4],
    [1, 2, 3, 4, 5],
  ],
  (a, m) => Number.isInteger(a * m),
);
const seenV = chosen(
  [
    [1, 2],
    [-3, -2, -1, 1, 2, 3],
    [1, 2, 3],
    [-3, -1, 1, 2],
  ],
  (a, _m, w) => a * w <= 5,
);
const zeroV = chosen(
  [
    [2, 4, 5, 10],
    [-3, -2, -1, 1, 2, 4],
    [1, 2, 3],
  ],
  (d, e, g) => d * (Math.abs(e) + g) <= 30,
);
const downV = chosen(
  [
    [1, 2, 3],
    [-5, -3, -1, 2, 4, 6],
    [2, 3, 4],
    [3, 5, 9],
  ],
  (a, _h, w, v) => v !== a * w,
);
const countV = chosen(
  [
    [2, 3, 4, 5],
    [1, 3, 5, -7, -1],
    [6, 7, 9, 11, 13],
    [-2, 3, 4],
  ],
  (a, b, k) => k % a !== 0 && [2, 4, 5].includes(a) && a * 5 > k,
);

const absoluteInequalityGraphs = rotate(
  (i) => {
    const [a, m, w] = at(plainV, i);
    const op = at(OPS, i);
    const left = `|${sum([a, "x"], [-a * m, ""])}|`;
    return q(
      `Graph y = ${left} and y = ${a * w}. Find the x-values where the two graphs meet. ${PR} Then use the graphs to solve ${left} ${op} ${a * w}.`,
      [["x-value of the vertex", m], ["p", m - w], ["r", m + w], regionField(op, less(op))],
      GRAPH_HINT,
    );
  },
  (i) => {
    const [a, h, w, v] = at(seenV, i);
    const op = at(OPS, i + 1);
    const k = v + a * w;
    const f = (x: number) => a * Math.abs(x - h) + v;
    return q(
      `The solid graph is y = f(x), where f(x) = ${a === 1 ? "" : a}|${sum([1, "x"], [-h, ""])}|${v < 0 ? " − " : " + "}${Math.abs(v)}. The dashed line is y = ${num(k)}. Use the graph to solve f(x) ${op} ${num(k)}. Find the x-values where the two graphs meet. ${PR}`,
      [["p", h - w], ["r", h + w], regionField(op, less(op))],
      "Find each point where the solid graph meets the dashed line and read its x-value. Then find the part of the solid graph that is above or below the line.",
      {
        kind: "curve",
        points: [h - 5, h, h + 5].map((x): [number, number] => [x, f(x)]),
        comparison: [
          [h - 5, k],
          [h + 5, k],
        ],
        description: `A V-shaped graph that opens up. Its vertex is (${h}, ${v}). The slope of its right side is ${a}. A dashed horizontal line is at y = ${k}.`,
      },
    );
  },
  (i) => {
    const [d, e, g] = at(zeroV, i);
    const op = at(OPS, i + 2);
    const left = `|x/${d}${e < 0 ? " − " : " + "}${Math.abs(e)}| − ${g}`;
    return q(
      `Use a graphing calculator to solve ${left} ${op} 0. Enter y = ${left}. Find the two zeros of this graph. ${PR}`,
      [["p", d * (-e - g)], ["r", d * (-e + g)], regionField(op, less(op))],
      "Use a window that shows the vertex and both zeros. Then decide where the graph is above the x-axis and where it is below.",
    );
  },
  (i) => {
    const [a, h, w, v] = at(downV, i);
    const op = at(OPS, i + 3);
    const left = `−${a === 1 ? "" : a}|${sum([1, "x"], [-h, ""])}| + ${v}`;
    const k = num(v - a * w);
    return q(
      `Graph y = ${left} and y = ${k}. Find the x-values where the two graphs meet. ${PR} Then use the graphs to solve ${left} ${op} ${k}.`,
      [["p", h - w], ["r", h + w], regionField(op, !less(op))],
      "The number in front of the absolute value is negative. Decide in which direction the V opens before you compare it with the line.",
    );
  },
  (i) => {
    const [a, b, k, c] = at(countV, i);
    const op = i % 2 ? "≤" : "<";
    const left = `|${sum([a, "x"], [b, ""])}|${c < 0 ? " − " : " + "}${Math.abs(c)}`;
    const [p, r] = [(-b - k) / a, (-b + k) / a];
    const whole = Array.from({ length: 41 }, (_, j) => j - 20).filter((x) => x > p && x < r);
    const ends = [p, r].filter((x) => op === "≤" && Number.isInteger(x)).length;
    return q(
      `Use the graphs of y = ${left} and y = ${num(k + c)} to solve ${left} ${op} ${num(k + c)}. Find the x-values where the graphs meet. ${PR} Then count the integers in the solution. Give exact values.`,
      [
        ["p", tidy(p)],
        ["r", tidy(r)],
        regionField(op, true),
        ["Number of integers in the solution", whole.length + ends],
      ],
      "Find the two intersection points. Then list the integers for which the V is on the correct side of the line. Check the end values.",
    );
  },
);

const SETS = ["No solution", "All real numbers", "Some real numbers, but not all"];
/** The solution set of |ax + b| op n when n is not 0. */
const setOf = (op: string, n: number) =>
  n > 0 ? SETS[2] : op === "=" || less(op) ? SETS[0] : SETS[1];
/** The same relation after a division by a negative number. */
const FLIP: Record<string, string> = { "=": "=", ">": "<", "<": ">", "≥": "≤", "≤": "≥" };
const ZERO_SETS = [
  "No solution",
  "All real numbers",
  "Exactly one real number",
  "All real numbers except one number",
];
const isolateRows = chosen(
  [
    [2, 3, 4, 5],
    [-7, -5, -2, 1, 3, 6, 8],
    [1, 2, 3, 4, 6],
    [5, 7, -4, 9, -1],
  ],
  () => true,
);
const isolated = (a: number, b: number, c: number, v = "x") =>
  `${sum([a, `|${sum([1, v], [b, ""])}|`])}${c < 0 ? " − " : " + "}${Math.abs(c)}`;
const SET_HINT =
  "Isolate the absolute value first. An absolute value is a distance, so it cannot be negative. Compare this fact with the number on the other side.";
const specialAbsoluteSets = rotate(
  (i) => {
    const [a, b, n, c] = at(isolateRows, i);
    const N = i % 3 === 2 ? n : -n;
    const op = at(
      i % 3 === 0 ? ["=", "≤", "<"] : i % 3 === 1 ? [">", "≥"] : ["<", ">", "="],
      Math.floor(i / 3),
    );
    return q(
      `Isolate the absolute value in ${isolated(a, b, c)} ${op} ${num(a * N + c)}. The result has the form |${sum([1, "x"], [b, ""])}| ${op} N. Then describe the solution set.`,
      [["N", N], pick("Solution set", SETS, setOf(op, N))],
      SET_HINT,
    );
  },
  (i) => {
    const [a, b, n, c] = at(isolateRows, i + 40);
    const N = i % 3 === 2 ? n : -n;
    const low = at(["=", "≤", "<"], Math.floor(i / 3));
    const high = i % 4 < 2 ? ">" : "≥";
    const [one, two] = i % 3 === 1 ? [high, low] : [low, high];
    const right = num(a * N + c);
    const left = isolated(a, b, c);
    return q(
      `Compare two statements. Statement 1: ${left} ${one} ${right}. Statement 2: ${left} ${two} ${right}. Isolate the absolute value to get |${sum([1, "x"], [b, ""])}| and a number N on the right side. Then describe each solution set.`,
      [
        ["N", N],
        pick("Solution set of statement 1", SETS, setOf(one, N)),
        pick("Solution set of statement 2", SETS, setOf(two, N)),
      ],
      SET_HINT,
    );
  },
  (i) => {
    const [a, b, n, c] = at(isolateRows, i + 80);
    const down = i % 2 === 1;
    // The line is above, below, above ... the extreme value in a mixed order.
    const above = [true, false, false, true, true, false][i % 6];
    const k = c + (above ? n : -n);
    const op = at(["=", ">", "<", "≥", "≤", ">"], i);
    const inside = `|${sum([1, "x"], [b, ""])}|`;
    const f = down ? `${num(c)} − ${a}${inside}` : isolated(a, b, c);
    const verdict = setOf(down ? FLIP[op] : op, (k - c) / (down ? -a : a));
    return q(
      `Think about the graph of y = ${f}. Find the vertex. Then compare the graph with the line y = ${num(k)} and describe the solution set of ${f} ${op} ${num(k)}.`,
      [
        ["x-value of the vertex", -b],
        [`${down ? "Greatest" : "Least"} value of y on the graph`, c],
        pick("Solution set", SETS, verdict),
      ],
      "Find the x-value that makes the absolute value 0. Decide if the V opens up or down. Then compare each y-value of the graph with the line.",
    );
  },
  (i) => {
    const [a, b, , c] = at(isolateRows, i + 120);
    const m = at([1, 2, 3], i);
    const down = i % 2 === 1;
    const op = at(["<", "≤", ">", "=", "≥"], i);
    const left = `${sum([down ? -a : a, `|${sum([m, "x"], [m * b, ""])}|`])}${c < 0 ? " − " : " + "}${Math.abs(c)}`;
    const real = down ? FLIP[op] : op;
    const verdict = ZERO_SETS[{ "<": 0, "≥": 1, "≤": 2, "=": 2, ">": 3 }[real]!];
    return q(
      `Isolate the absolute value in ${left} ${op} ${num(c)}. Find the x-value that makes the absolute value 0. Then describe the solution set.`,
      [
        ["x-value that makes the absolute value 0", -b],
        pick("Solution set of the statement", ZERO_SETS, verdict),
      ],
      "After you isolate the absolute value, the other side is 0. Decide if the absolute value can be less than 0, equal to 0 or greater than 0.",
    );
  },
  (i) => {
    const [a, b, n, c] = at(isolateRows, i + 160);
    const N = i % 3 === 0 ? n : -n;
    const op = at(OPS, i);
    const real = FLIP[op];
    return q(
      `Isolate the absolute value in ${isolated(-a, b, c)} ${op} ${num(c - a * N)}. The result is |${sum([1, "x"], [b, ""])}|, then an inequality symbol, then a number N. Then describe the solution set.`,
      [
        ["N", N],
        pick("Symbol after you isolate the absolute value", OPS, real),
        pick("Solution set", SETS, setOf(real, N)),
      ],
      "Think about the inequality symbol when you divide both sides by a negative number. Then compare N with the smallest possible absolute value.",
    );
  },
);

// ---------- 664, 665: laws of exponents and scientific notation ----------

const LAWS_HINT =
  "Start with each power of a product. Raise the number and each other factor to that power. Then multiply the results.";
const E_NOTE = "The letter e is a number, approximately 2.718. Use it like each other base.";
const oneBase = chosen(
  [
    [2, 3, -2, 5, -3],
    [2, 3, 4, 5],
    [2, 3, 4],
    [2, 3, 5],
    [2, 3, 4],
  ],
  (c, m, p, n, r) => Math.abs(c ** p) <= 125 && m !== n && p !== r,
);
const twoBases = chosen(
  [
    [-2, 2, 3, -3],
    [2, 3],
    [2, 3],
    [2, 3, 5, -1],
    [1, 2, 4],
    [3, 4],
    [2, 3],
  ],
  (c, p, m, d, n, k, r) => p !== r && Math.abs(c ** p * d ** r) <= 600 && m !== n && k > 0,
);
const basePower = chosen(
  [
    [-3, 2, -2, 3, 5],
    [2, 3, 4, 5],
    [2, 3, 4],
    [3, -2, 4, 7],
    [2, 3, 5, 6],
  ],
  (c, m, p, d, n) => Math.abs(c ** p * d) <= 700 && m * p - n > 1,
);

const combineExponentLaws = rotate(
  (i) => {
    const [c, m, p, n, r] = at(oneBase, i);
    const v = at(["a", "x", "m"], i);
    return q(
      `Simplify (${num(c)}${v}${sup(m)})${sup(p)}(${v}${sup(n)})${sup(r)}. Write the answer as one number times one power of ${v}.`,
      [
        ["Number in front", c ** p],
        [`Exponent of ${v}`, m * p + n * r],
      ],
      LAWS_HINT,
    );
  },
  (i) => {
    const [c, m, p, d, n] = at(basePower, i);
    const second = `${num(d)}e${sup(-n)}`;
    return q(
      `Simplify (${num(c)}e${sup(m)})${sup(p)} · ${d < 0 ? `(${second})` : second}. Write the answer as Aeᵏ. ${E_NOTE}`,
      [
        ["A", c ** p * d],
        ["k", m * p - n],
      ],
      LAWS_HINT,
    );
  },
  (i) => {
    const [c, p, m, d, n, k, r] = at(twoBases, i);
    const second = `${d === -1 ? "−" : num(d)}ab${sup(k)}`;
    return q(
      `Simplify (${num(c)}a${sup(m)}b)${sup(p)}(${second})${sup(r)} · b${sup(n)}. Write each variable one time.`,
      [
        ["Number in front", c ** p * d ** r],
        ["Exponent of a", m * p + r],
        ["Exponent of b", p + k * r + n],
      ],
      LAWS_HINT,
    );
  },
  (i) => {
    const [c, m, p, , n] = at(basePower, i + 47);
    const back = i % 2 === 1;
    return q(
      `Simplify (${num(c)}e^(${m}x))${sup(p)} · e^(${back ? "−" : ""}${n}x). Write the answer as A · e^(kx). ${E_NOTE}`,
      [
        ["A", c ** p],
        ["k", m * p + (back ? -n : n)],
      ],
      LAWS_HINT,
    );
  },
  (i) => {
    const [c, m] = at(oneBase, i + 25);
    const outer = at([2, 3], i);
    const n = at([5, 2, 4, 3, 1], i);
    const r = at([3, 4, 2], i);
    const size = Math.abs(c) > 3 ? 2 : Math.abs(c);
    return q(
      `Simplify [(${size}r${sup(m)}t)²]${sup(outer)} · (r${sup(n)}t²)${sup(r)}. Work from the inside. Write each variable one time.`,
      [
        ["Number in front", size ** (2 * outer)],
        ["Exponent of r", 2 * m * outer + n * r],
        ["Exponent of t", 2 * outer + 2 * r],
      ],
      LAWS_HINT,
    );
  },
  (i) => {
    const [, p, m, d, n, k] = at(twoBases, i + 50);
    const c = at([2, 3, 4, 5], i);
    const height = `${Math.abs(d) + 1}a${sup(n)}b${sup(k)}`;
    return q(
      p === 2
        ? `A box has a square base. Each side of the base is ${c}a${sup(m)}b cm long. The box is ${height} cm high. The volume is (${c}a${sup(m)}b)² · ${height} cubic centimeters. Simplify this expression.`
        : `A cube has edges of ${c}a${sup(m)}b cm. A company puts ${height} of these cubes in a store. The total volume is (${c}a${sup(m)}b)³ · ${height} cubic centimeters. Simplify this expression.`,
      [
        ["Number in front", c ** p * (Math.abs(d) + 1)],
        ["Exponent of a", m * p + n],
        ["Exponent of b", p + k],
      ],
      LAWS_HINT,
    );
  },
);

const sci = (tenths: number, e: number) => `${num(tenths / 10)} × 10${e === 1 ? "¹" : sup(e)}`;
/** The product of a/10 × 10ᵐ and b/10 × 10ⁿ as [number in front, exponent]. */
const product = (a: number, b: number, e: number): [number, number] =>
  a * b >= 1000 ? [tidy((a * b) / 1000), e + 1] : [tidy((a * b) / 100), e];
const FRONT = "Number in front of the power of 10 (at least 1, less than 10)";
const sciFields = ([front, e]: [number, number]): Field[] => [
  [FRONT, front],
  ["Exponent of 10", e],
];
const SCI_HINT =
  "Multiply the two numbers in front. Then multiply the powers of 10. Check that the number in front is at least 1 and less than 10.";
const smallFronts = chosen(
  [
    [12, 15, 21, 23, 14, 31],
    [12, 20, 31, 25, 42],
    [3, 4, 5, 6],
    [2, 3],
  ],
  (a, b, m, n) => a * b < 1000 && m !== n,
);
const largeFronts = chosen(
  [
    [25, 45, 64, 72, 86, 95],
    [40, 60, 35, 52, 81],
    [3, 4, 5, 6],
    [2, 3],
  ],
  (a, b, m, n) => a * b >= 1000 && m !== n,
);
const thinRows = chosen(
  [
    [12, 47, 25, 86, 62, 35],
    [15, 20, 32, 64, 45],
    [3, 4, 5],
    [4, 5, 6, 7],
  ],
  (_a, _b, m, n) => m !== n,
);
const COUNTS = [
  ["students", "plants", "flowers", "flowers"],
  ["boxes", "contains", "screws", "screws"],
  ["pages", "contains", "letters", "letters"],
  ["trees", "produces", "leaves", "leaves"],
];
const RATES = [
  ["A space probe travels", "km each day. It travels for", "days", "distance in kilometers"],
  ["A pump moves", "liters each day. It works for", "days", "volume in liters"],
  ["A company prints", "pages each day. It works for", "days", "number of pages"],
  ["A server gets", "messages each hour. It works for", "hours", "number of messages"],
];
const scientificNotation = rotate(
  (i) => {
    const [a, b, m, n] = at(smallFronts, i);
    const [who, verb, what, total] = at(COUNTS, i);
    return q(
      `There are ${sci(a, m)} ${who}. Each of them ${verb} ${sci(b, n)} ${what}. Find the total number of ${total}. Write it in scientific notation.`,
      sciFields(product(a, b, m + n)),
      SCI_HINT,
    );
  },
  (i) => {
    const [a, b, m, n] = at(largeFronts, i);
    const [start, middle, unit, total] = at(RATES, i);
    return q(
      `${start} ${sci(a, m)} ${middle} ${sci(b, n)} ${unit}. Find the ${total}. Write it in scientific notation.`,
      sciFields(product(a, b, m + n)),
      SCI_HINT,
    );
  },
  (i) => {
    const [a, b, m, n] = at(thinRows, i);
    const small = (a / 10 / 10 ** m).toFixed(m + 1);
    const [thing, unit] = at(
      [
        ["One sheet of plastic film is", "cm thick. A stack has"],
        ["One grain of sand has a mass of", "g. A bag has"],
        ["One drop of water has a volume of", "liters. A tank has"],
      ],
      i,
    );
    const names = at(["sheets", "grains", "drops"], i);
    const total = at(
      [
        "height of the stack in centimeters",
        "mass of the sand in grams",
        "volume of the water in liters",
      ],
      i,
    );
    return q(
      `${thing} ${small} ${unit} ${sci(b, n)} ${names}. Write ${small} in scientific notation. Then find the ${total}. Write it in scientific notation.`,
      [[`Exponent of 10 for ${small}`, -m], ...sciFields(product(a, b, n - m))],
      "Count the places from the decimal point to the place after the first digit that is not 0. A number less than 1 has a negative exponent. Then multiply.",
    );
  },
  (i) => {
    const [a, b, m, n] = at(i % 2 ? largeFronts : smallFronts, i + 20);
    return q(
      `A very small rectangular ${at(["layer of silicon", "crystal", "strip of metal"], i)} has sides of ${sci(a, -m)} m and ${sci(b, -n)} m. Find its area in square meters. Write it in scientific notation.`,
      sciFields(product(a, b, -m - n)),
      "The area is the product of the two sides. Add the negative exponents. Check the number in front.",
    );
  },
  (i) => {
    const [a, b, m, n] = at(i % 2 ? smallFronts : largeFronts, i + 40);
    const [front, e] = product(a, b, m + n);
    const [place, unit] = at(
      [
        ["A theater sells", "tickets for each show. It has"],
        ["A farm harvests", "apples from each field. It has"],
        ["A factory fills", "bottles in each shift. It works"],
      ],
      i,
    );
    return q(
      `${place} ${big((a / 10) * 10 ** m)} ${unit} ${big((b / 10) * 10 ** n)} ${at(["shows", "fields", "shifts"], i)}. Write the two numbers in scientific notation and multiply. Give the total in scientific notation and in standard form.`,
      [...sciFields([front, e]), ["Total in standard form", Math.round(a * b * 10 ** (m + n - 2))]],
      "Move the decimal point to the place after the first digit. The number of places is the exponent. Then multiply the numbers in front and add the exponents.",
    );
  },
);

// ---------- 674: rational exponents ----------

const twoOf = (as: readonly number[], bs: readonly number[]) => chosen([as, bs], (a, b) => a !== b);
const rootPairs = twoOf([2, 3, 4, 5], [1, 2, 3, 4, 5]);
const orbits = chosen(
  [
    [4, 9, 16, 25, 36],
    [8, 27, 64, 125, 216, 343, 1000],
  ],
  (a, t) => a ** 3 !== t * t,
);
const rationalExponentProblems = rotate(
  (i) => {
    const s = at([16, 7, 5, 12, 9, 20, 11, 8, 15, 6], i);
    const edges = i % 3 === 1;
    return q(
      edges
        ? `A closed cube has a volume of V = ${big(s ** 3)} cubic centimeters. It has 12 equal edges. The total length of the edges is T = 12Vʳ. Find the exponent r. Then find T. ${FRACTION}`
        : `A closed cube has a volume of V = ${big(s ** 3)} cubic inches. The surface area is S = 6Vʳ. Find the exponent r. Then find S. ${FRACTION}`,
      edges
        ? [
            ["r", 1 / 3],
            ["Total length of the edges T (centimeters)", 12 * s],
          ]
        : [
            ["r", 2 / 3],
            ["Surface area S (square inches)", 6 * s * s],
          ],
      "Write the side of the cube as a power of V. Then use the side to find the other measure.",
    );
  },
  (i) => {
    const s = at([5, 8, 3, 10, 6, 4, 9, 7, 12, 20], i);
    const area = big(s * s);
    return q(
      i % 3 === 0
        ? `One square face of a cube has an area of A = ${area} cm². The volume of the cube is V = Aʳ. Find the exponent r. Then find V. ${FRACTION}`
        : i % 3 === 1
          ? `A closed cube has a total surface area of S = ${big(6 * s * s)} cm². The area of one face is S/6. The volume is V = (S/6)ʳ. Find the exponent r. Then find V. ${FRACTION}`
          : `A square field has an area of A = ${area} square meters. The length of a fence around the field is F = 4Aʳ. Find the exponent r. Then find F. ${FRACTION}`,
      i % 3 === 2
        ? [
            ["r", 1 / 2],
            ["Length of the fence F (meters)", 4 * s],
          ]
        : [
            ["r", 3 / 2],
            ["Volume V (cubic centimeters)", s ** 3],
          ],
      "Write the side of the square as a power of its area. Then use the side to find the other measure.",
    );
  },
  (i) => {
    const [u, v] = at(rootPairs, i);
    const [n, m] = at(
      [
        [4, 3],
        [4, 1],
        [3, 2],
        [3, 1],
      ],
      i,
    );
    const c = at([5, 10, 2, 20, 4], i);
    const out = c * u ** m * v ** (n - m);
    const next = c * u ** m * (v + 1) ** (n - m);
    return q(
      `A factory makes P = ${c} · L^(${m}/${n}) · K^(${n - m}/${n}) units each day. L is the number of workers and K is the number of machines. The factory has ${u ** n} workers. Find P for ${v ** n} ${v === 1 ? "machine" : "machines"} and for ${(v + 1) ** n} machines.`,
      [
        [`P for ${v ** n} ${v === 1 ? "machine" : "machines"}`, out],
        [`P for ${(v + 1) ** n} machines`, next],
      ],
      "The denominator of each exponent shows the root. Find the root first. Then use the numerator as the power.",
    );
  },
  (i) => {
    const [a, t] = at(orbits, i);
    return q(
      `The letter a is the distance between a planet and the Sun in astronomical units. The letter T is the time of one full orbit in years. The models are T = a^(3/2) and a = T^(2/3). Planet A has a = ${a}. Planet B has T = ${big(t)}. Find the missing number for each planet.`,
      [
        ["T for planet A (years)", Math.round(a ** 1.5)],
        ["a for planet B (astronomical units)", Math.round(Math.cbrt(t)) ** 2],
      ],
      "Put each number in the model that gives the unknown letter. Take the root first and then the power.",
    );
  },
  (i) => {
    const length = at([22, 30, 47, 55, 68, 75, 90, 110, 130, 150], i);
    const mass = at([20, 35, 50, 12, 60, 45, 28, 75, 90, 15], i);
    return q(
      `Use a calculator. A pendulum with a length of p centimeters has a period of t = 0.2 · p^(1/2) seconds. An animal with a mass of w kilograms needs E = 70 · w^(3/4) Calories each day. Find t for p = ${length} and E for w = ${mass}.`,
      [
        ["t (seconds, to the nearest hundredth)", round(0.2 * Math.sqrt(length), 2)],
        ["E (Calories, to the nearest whole number)", Math.round(70 * mass ** 0.75)],
      ],
      "Put parentheses around the fraction in the exponent. Do not round before the last step.",
    );
  },
  (i) => {
    const w = at([1, 16, 81], i);
    const times = at([16, 81, 256, 625], i);
    const k = at([70, 60], Math.floor(i / 3));
    return q(
      `An animal with a mass of w kilograms needs E = ${k} · w^(3/4) Calories each day. A small animal has a mass of ${w} ${w === 1 ? "kilogram" : "kilograms"}. A large animal has ${times} times this mass. Find E for the small animal. Then find how many times as many Calories the large animal needs.`,
      [
        ["E for the small animal (Calories)", k * Math.round(w ** 0.75)],
        ["Calories of the large animal ÷ Calories of the small animal", Math.round(times ** 0.75)],
      ],
      "For the second part, raise the number of times to the power 3/4. The result is not the number of times itself.",
    );
  },
);

// ---------- 676: square-root equations ----------

const rootRows = chosen(
  [
    [2, 3, 5, 4],
    [-3, -2, 1, 2, 3, 5, 6, 7, 9],
    [2, 3, 4, 5, 6, 7, 8],
    [-6, -3, 2, 5, 9],
  ],
  (a, x, s) => s * s !== a * x && Math.abs(s * s - a * x) < 30,
);
const ISOLATE_HINT =
  "Use inverse operations to get the radical alone on one side. Then square both sides. Test your result in the original equation.";
const CHECKS = ["It checks. It is the solution", "It does not check. There is no solution"];
const rootRight = "Number on the other side after you isolate the radical";
const FORMULAS: { text: string; ask: string; unit: string; k: number; value: string }[] = [
  {
    text: "A square playground with an area of A square feet needs f = 4√A feet of fence.",
    ask: "area A",
    unit: "square feet",
    k: 4,
    value: "f",
  },
  {
    text: "An object that falls d feet reaches a speed of v = 8√d feet per second.",
    ask: "distance d",
    unit: "feet",
    k: 8,
    value: "v",
  },
  {
    text: "A person with an eye level of h meters above the sea can see d = 3.6√h kilometers.",
    ask: "eye level h",
    unit: "meters",
    k: 3.6,
    value: "d",
  },
];
const squareRootEquations = rotate(
  (i) => {
    const [a, x, s, c] = at(rootRows, i);
    const v = at(["x", "p", "n"], i);
    const inside = `√(${sum([a, v], [s * s - a * x, ""])})`;
    const left =
      i % 2 && c > 0 ? `${c} + ${inside}` : `${inside}${c < 0 ? " − " : " + "}${Math.abs(c)}`;
    return q(
      `Solve ${left} = ${num(s + c)}. Check your result in the original equation.`,
      [
        [rootRight, s],
        [v, x],
      ],
      ISOLATE_HINT,
    );
  },
  (i) => {
    const [a, x, s, c] = at(rootRows, i + 50);
    const k = at([2, -1, 3, -2, 5, -3], i);
    const inside = `√(${sum([a, "x"], [s * s - a * x, ""])})`;
    const left =
      k < 0 && c > 0
        ? `${c} − ${k === -1 ? "" : -k}${inside}`
        : sum([k, inside]) + (c < 0 ? " − " : " + ") + Math.abs(c);
    return q(
      `Solve ${left} = ${num(k * s + c)}. First isolate the radical. Then square both sides and check.`,
      [
        [rootRight, s],
        ["x", x],
      ],
      ISOLATE_HINT,
    );
  },
  (i) => {
    const [a, x, s, c] = at(rootRows, i + 100);
    const passes = [true, false, false, true, false, true][i % 6];
    const k = at([1, 2, 3], i);
    const inside = `√(${sum([a, "x"], [s * s - a * x, ""])})`;
    return q(
      `A student isolates the radical in ${sum([k, inside])}${c < 0 ? " − " : " + "}${Math.abs(c)} = ${num(k * (passes ? s : -s) + c)}. Then the student squares both sides and solves for x. Find the result. Then check the result in the original equation.`,
      [
        [rootRight, passes ? s : -s],
        ["x-value after you square and solve", x],
        pick("Check of this x-value", CHECKS, CHECKS[passes ? 0 : 1]),
      ],
      "Isolate the radical and look at the sign of the other side. A square root cannot be negative. Substitute your x-value to be sure.",
    );
  },
  (i) => {
    const d = at([2, 3, 4, 5, 6], i);
    const s = at([3, 5, 2, 6, 4, 7, 8], i);
    const b = at([1, -2, 7, -5, 3, -1], i);
    const c = at([4, -3, -7, 6], i);
    return q(
      `Solve √(x/${d}${b < 0 ? " − " : " + "}${Math.abs(b)})${c < 0 ? " − " : " + "}${Math.abs(c)} = ${num(s + c)}. Check your result in the original equation.`,
      [
        ["Value of the expression inside the radical", s * s],
        ["x", d * (s * s - b)],
      ],
      ISOLATE_HINT,
    );
  },
  (i) => {
    const f = at(FORMULAS, i);
    const s = at([5, 6, 7, 9, 10, 4, 8, 11, 3, 12, 2.5, 20], i);
    return q(
      `${f.text} Find the ${f.ask} when ${f.value} = ${num(f.k * s)}.`,
      [
        ["Value of the radical", s],
        [`${f.ask[0].toUpperCase()}${f.ask.slice(1)} (${f.unit})`, s * s],
      ],
      "Substitute the known number. Divide both sides by the number in front of the radical. Then square both sides.",
    );
  },
);

// ---------- 677, 681: operations with radicals ----------

/** The simplest form c√r of √n. */
const simplest = (n: number): [number, number] => {
  for (let k = Math.floor(Math.sqrt(n)); k > 1; k--) if (n % (k * k) === 0) return [k, n / (k * k)];
  return [1, n];
};
const rad = (n: number) => `√${n}`;
const RADICAL_HINT =
  "Take the greatest perfect-square factor out of each radical. Combine only like radicals. Use the distributive property for each product.";
const FREE = [2, 3, 5, 6, 7, 10];
const mixOne = chosen(
  [
    [1, 2, 3, -2],
    [2, 3, 4],
    [1, 2, -1, -3],
    [2, 3, 5],
    [2, 3, 5, 7],
    [2, 3, 5, 7],
    [2, 3, -4],
  ],
  (a, m, b, n, r, s) => m !== n && r !== s && a * m + b * n !== 0 && a > 0,
);
const mixTwo = chosen(
  [
    [2, 3, 5, 6],
    [6, 10, 15, 14],
    [2, 3, -2, 4],
    [1, 2, -1, -3],
    [2, 3],
  ],
  (p, w) => p !== w && simplest(p * w)[0] > 1 && simplest(p * w)[1] > 1,
);
const mixThree = chosen(
  [
    [2, 3, 4],
    [2, 3, 5],
    [2, 3, -2],
    [6, 10, 15, 14, 21],
    [1, -1, 2, -3],
    [2, 3, 4],
  ],
  (_a, r, _b, w) => simplest(r * w)[0] > 1 && simplest(r * w)[1] > 1,
);
const mixFour = chosen(
  [
    [2, 3, 6],
    [2, 3, 6, 10],
    [1, 2, 3],
    [2, 4, 5],
    [-1, 1, -2],
    [2, 3],
  ],
  (r, s, a, m, b, n) => r !== s && m !== n && a * m + b * n > 0,
);
const radicalOperations = rotate(
  (i) => {
    const [a, m, b, n, r, s, c] = at(mixOne, i);
    const k = a * m + b * n;
    return q(
      `Part 1: Simplify ${sum([a, rad(m * m * r)], [b, rad(n * n * r)], [c, rad(s)])}. Part 2: Multiply your result by ${rad(r)} and simplify. The answer to part 2 has one integer and one radical term.`,
      [
        [`Part 1: coefficient of ${rad(r)}`, k],
        ["Part 2: integer (with its sign)", k * r],
        [`Part 2: coefficient of ${rad(r * s)}`, c],
      ],
      RADICAL_HINT,
    );
  },
  (i) => {
    const [p, w, c, d, k] = at(mixTwo, i);
    const [g, t] = simplest(p * w);
    return q(
      `Simplify ${rad(p)}(${rad(w)}${c < 0 ? " − " : " + "}${Math.abs(c)}${rad(p)})${d < 0 ? " − " : " + "}${Math.abs(d) === 1 ? "" : Math.abs(d)}${rad(k * k * t)}. The answer has one integer and a multiple of ${rad(t)}. Enter 0 if a term is not in the answer.`,
      [
        ["Integer (with its sign)", c * p],
        [`Coefficient of ${rad(t)}`, g + d * k],
      ],
      RADICAL_HINT,
    );
  },
  (i) => {
    const [a, r, b, w, d, k] = at(mixThree, i);
    const [g, t] = simplest(r * w);
    const total = a * b * g + d * k;
    return q(
      `Simplify (${a}${rad(r)})(${num(b)}${rad(w)})${d < 0 ? " − " : " + "}${Math.abs(d) === 1 ? "" : Math.abs(d)}${rad(k * k * t)}. Write the answer as one radical term in simplest form.`,
      [
        ["Coefficient of the radical", total],
        ["Number inside the radical", t],
      ],
      RADICAL_HINT,
    );
  },
  (i) => {
    const [r, s, a, m, b, n] = at(mixFour, i);
    const k = a * m + b * n;
    const [g, t] = simplest(r * s);
    return q(
      `Simplify ${rad(r)}(${sum([a, rad(m * m * s)], [b, rad(n * n * s)])}). First combine the terms in the parentheses. Then multiply.`,
      [
        [`In the parentheses: coefficient of ${rad(s)}`, k],
        ["Final answer: coefficient of the radical", k * g],
        ["Final answer: number inside the radical", t],
      ],
      RADICAL_HINT,
    );
  },
);

const sameRadicand = chosen(
  [
    [2, 3, 4, 5, 6, 7],
    [2, 3, 4, 5],
    [2, 3, 5, 6, 7],
  ],
  (m, n) => m > n,
);
const otherRadicand = chosen(
  [[2, 3, 4, 5], [2, 3, 4], FREE, [2, 3, 5]],
  (m, n, r, s) => m * m * r > n * n * s && r !== s && m !== n && simplest(r * s)[0] === 1,
);
const UNITS = ["cm", "m", "ft"];
const radicalMeasures = rotate(
  (i) => {
    const [m, n, r] = at(sameRadicand, i);
    const u = at(UNITS, i);
    return q(
      `A rectangular ${at(["photo", "garden", "table"], i)} is ${rad(m * m * r)} ${u} long and ${i % 2 ? rad(n * n * r) : n + rad(r)} ${u} wide. Find the exact perimeter as a multiple of ${rad(r)}. Then find the exact area.`,
      [
        [`Perimeter: coefficient of ${rad(r)} (${u})`, 2 * (m + n)],
        [`Area (square ${u})`, m * n * r],
      ],
      "Simplify each side length. The perimeter needs two lengths and two widths. The area is the length times the width.",
    );
  },
  (i) => {
    const [m, n, r, s] = at(otherRadicand, i);
    const u = at(UNITS, i + 1);
    return q(
      `A rectangle is ${rad(m * m * r)} ${u} long and ${rad(n * n * s)} ${u} wide. Find the exact perimeter and the exact area in simplest form.`,
      [
        [`Perimeter: coefficient of ${rad(r)} (${u})`, 2 * m],
        [`Perimeter: coefficient of ${rad(s)} (${u})`, 2 * n],
        [`Area: coefficient of ${rad(r * s)} (square ${u})`, m * n],
      ],
      "Simplify each side length. Unlike radicals stay as separate terms in the perimeter. Multiply the simplified sides to find the area.",
    );
  },
  (i) => {
    // Each row is a real isosceles triangle: base, height and equal side.
    const [base, height, side] = at(
      [
        [6, 4, 5],
        [8, 3, 5],
        [10, 12, 13],
        [12, 8, 10],
        [16, 6, 10],
      ],
      i,
    );
    const r = at([2, 3, 5, 7, 6, 11], i);
    const u = at(UNITS, i + 2);
    return q(
      `A triangle has a base of ${rad(base * base * r)} ${u} and a height of ${rad(height * height * r)} ${u}. The other two sides are each ${side}${rad(r)} ${u} long. Find the exact perimeter as a multiple of ${rad(r)}. Then find the exact area.`,
      [
        [`Perimeter: coefficient of ${rad(r)} (${u})`, base + 2 * side],
        [`Area (square ${u})`, (base * height * r) / 2],
      ],
      "Simplify the base and the height. The perimeter is the sum of the three sides. The area of a triangle is half of the base times the height.",
    );
  },
  (i) => {
    const [m, n, r] = at(sameRadicand, i + 35);
    const third = at([1, 2, 3, 4], i);
    const total = m + n + third;
    return q(
      `A ${at(["hiking trail", "bicycle route", "boat race"], i)} has three straight sections. The full length is ${rad(total * total * r)} km. The first section is ${rad(m * m * r)} km long. The second section is ${rad(n * n * r)} km long. Find the exact length of the first two sections together and of the third section. Write each length as a multiple of ${rad(r)}.`,
      [
        [`First two sections: coefficient of ${rad(r)} (km)`, m + n],
        [`Third section: coefficient of ${rad(r)} (km)`, third],
      ],
      "Write each length as a multiple of the same radical. Then add the known sections. Subtract their sum from the full length.",
    );
  },
  (i) => {
    const [m, n, r] = at(sameRadicand, i + 50);
    return q(
      `Two square floors touch along one side. They start at the same straight wall, one after the other. The areas are ${m * m * r} m² and ${n * n * r} m². The side of a square floor is the square root of its area. Find the total length of wall behind the two floors. Then find the perimeter of the larger floor. Write each answer as a multiple of ${rad(r)}.`,
      [
        [`Length of wall: coefficient of ${rad(r)} (m)`, m + n],
        [`Perimeter of the larger floor: coefficient of ${rad(r)} (m)`, 4 * m],
      ],
      "Write the side of each square as a radical and simplify it. Then add the two sides.",
    );
  },
);

// ---------- 684, 685: exponential models and equations ----------

const DIRECTION = ["Growth", "Decay"];
const direction = (grows: boolean) => pick("Type of change", DIRECTION, DIRECTION[grows ? 0 : 1]);
const interpretExponentialModels = rotate(
  (i) => {
    const p = at([5, 3, 8, 12, 4, 6], i);
    const steps = at([2, 3, 4], i);
    const start = at([640, 480, 320, 960, 1600], i);
    const third = i % 4 === 3;
    const a = third ? (start / 160) * 162 : start;
    const down = third ? 3 : 2;
    return q(
      `A sample of a chemical has a mass of M = ${big(a)}(1/${down})^(t/${p}) grams after t ${at(["years", "hours", "days"], i)}. Explain the parts of the model.`,
      [
        ["Mass at the start (grams)", a],
        [
          `Time in which the mass changes to 1/${down} of its value (${at(["years", "hours", "days"], i)})`,
          p,
        ],
        [
          `Mass after ${p * steps} ${at(["years", "hours", "days"], i)} (grams)`,
          tidy(a / down ** steps),
        ],
        direction(false),
      ],
      "At the start, t = 0. The power changes by one factor each time the exponent t/n increases by 1.",
    );
  },
  (i) => {
    const grows = i % 4 !== 3;
    const rate = at([4, 15, 7, 8, 25, 12, 3, 35, 20, 6, 45], i);
    const a = at([12000, 850, 2400, 36000, 500], i);
    const factor = num(1 + (grows ? rate : -rate) / 100);
    const [thing, unit] = at(
      [
        ["The population of a town is", "people"],
        ["The value of an investment is", "dollars"],
        ["The number of birds on an island is", "birds"],
      ],
      i,
    );
    return q(
      `${thing} N = ${big(a)}(${factor})ᵗ ${unit} after t years. Use the numbers in the model to describe the situation.`,
      [
        [`Value of N at the start (${unit})`, a],
        ["Percent of change each year (enter a positive number)", rate],
        direction(grows),
      ],
      "Find N when t = 0. Then compare the number in the parentheses with 1. The difference shows the change in each year.",
    );
  },
  (i) => {
    const a = at([6250, 4000, 35000, 1200, 80000, 270, 5400], i);
    const tenth = at([1, 2, 5], i);
    const period = 10 / tenth;
    const grows = i % 2 === 1;
    const [thing, unit] = grows
      ? ["The number of bacteria in a dish is", "bacteria"]
      : ["The area of undeveloped land in a region is", "hectares"];
    const time = grows ? "hours" : "months";
    const n = grows ? 2 : 1;
    return q(
      `${thing} A = ${big(a)} · 10^(${grows ? "" : "−"}0.${tenth}t)${grows ? "" : " hectares"} after t ${time}. Explain the model.`,
      [
        [`Amount at the start (${unit})`, a],
        [`A(${n * period}), the amount after ${n * period} ${time}`, grows ? a * 100 : a / 10],
        [`Number of ${time} in which the amount changes by a factor of 10`, period],
        direction(grows),
      ],
      "Put t = 0 in the model. Then find the value of t that makes the exponent equal to 1 or −1.",
    );
  },
  (i) => {
    const b = at([2, 3, 4, 5], i);
    const p = at([6, 8, 7, 10, 12], i);
    const a = at([40, 120, 25, 60, 15, 8], i);
    const steps = at([3, 2, 2], i);
    const meanings = [
      `The amount is ${b} times as large after each ${p} hours`,
      `The amount is ${p} times as large after each ${b} hours`,
      `The amount increases by ${b} after each ${p} hours`,
      `The amount is ${b} times as large after each hour`,
    ];
    const plain = i % 3 === 1;
    return q(
      plain
        ? `A cell culture has N = ${a} · ${b}ᵗ cells after t hours. A student says: “The number is ${b} times as large after each ${p} hours.” Find the correct meaning of ${b} and t. Then find N after 2 hours.`
        : `A cell culture has N = ${a} · ${b}^(t/${p}) cells after t hours. Find the meaning of ${b} and t/${p}. Then find N after ${p * steps} hours.`,
      [
        ["Number of cells at the start", a],
        [`Number of cells after ${plain ? 2 : p * steps} hours`, a * b ** (plain ? 2 : steps)],
        pick("Meaning of the power", meanings, meanings[plain ? 3 : 0]),
      ],
      "Find how many times the factor is used after a given number of hours. It is used one time when the exponent is 1.",
    );
  },
  (i) => {
    const a = at([500, 800, 300, 650], i);
    const other = a + at([200, -100, 400, -250, 150], i);
    const up = at([1.2, 1.05, 1.5, 1.1, 1.3], i);
    const down = at([0.9, 0.75, 0.6, 0.85, 0.95, 0.5], i);
    const swap = i % 2 === 1;
    const [one, two] = swap ? [down, up] : [up, down];
    const best = a > other;
    return q(
      `Two lakes have fish. Lake A has A = ${a}(${num(one)})ᵗ fish and lake B has B = ${other}(${num(two)})ᵗ fish after t years. Compare the models.`,
      [
        ["Difference between the numbers of fish at the start", Math.abs(a - other)],
        pick("Lake with more fish at the start", ["Lake A", "Lake B"], best ? "Lake A" : "Lake B"),
        pick(
          "Lake in which the number of fish grows",
          ["Lake A", "Lake B"],
          swap ? "Lake B" : "Lake A",
        ),
        [
          "Percent of change each year in lake A (enter a positive number)",
          tidy(Math.abs(one - 1) * 100),
        ],
      ],
      "The number in front is the amount at t = 0. Compare each factor in parentheses with 1.",
    );
  },
);

const GROWERS = [
  ["An online game starts with", "players", "The number of players"],
  ["A video starts with", "views", "The number of views"],
  ["A culture starts with", "bacteria", "The number of bacteria"],
];
const MULTIPLY: Record<number, string> = {
  2: "doubles",
  3: "triples",
  4: "becomes 4 times as large",
  5: "becomes 5 times as large",
};
const COMMON_HINT =
  "Divide both sides by the amount at the start. Write both sides as powers of the same base. Then make the exponents equal.";
const appliedExponentialEquations = rotate(
  (i) => {
    const b = at([2, 3, 2, 5], i);
    const p = at([3, 5, 4, 7, 6], i);
    const k =
      b === 2
        ? at([4, 5, 6, 7], Math.floor(i / 2))
        : b === 3
          ? at([4, 3, 5], i)
          : at([3, 4], Math.floor(i / 4));
    const a = at([120, 40, 96, 15, 200], i);
    const [start, unit, subject] = at(GROWERS, i);
    return q(
      `${start} ${a} ${unit}. ${subject} ${MULTIPLY[b]} every ${p} hours. The model is N = a · b^(t/p), where t is the time in hours. Write the model. Then find when there are ${big(a * b ** k)} ${unit}.`,
      [
        ["a", a],
        ["b", b],
        ["p", p],
        ["Time t (hours)", k * p],
      ],
      COMMON_HINT,
    );
  },
  (i) => {
    const p = at([5, 8, 12, 3, 20, 6], i);
    const k = at([3, 4, 5, 6], i);
    const last = at([10, 25, 7, 40, 15], i);
    return q(
      `A sample of a radioactive material has a mass of ${big(last * 2 ** k)} grams. Half of the mass decays every ${p} days. Write an equation with the base 1/2. Then find when ${last} grams are left.`,
      [
        ["Mass that is left ÷ mass at the start (enter a fraction)", 1 / 2 ** k],
        ["Number of half-lives", k],
        ["Time (days)", k * p],
      ],
      COMMON_HINT,
    );
  },
  (i) => {
    const tenth = at([1, 2, 4, 5], i);
    const k = at([2, 3, 1], i);
    const a = at([6250, 4000, 37000, 52000, 1800], i);
    const grows = i % 2 === 1;
    const target = grows ? a * 10 ** k : a / 10 ** k;
    return q(
      `${grows ? "The number of insects in a field is" : "The mass of a pollutant in a lake is"} A = ${big(a)} · 10^(${grows ? "" : "−"}0.${tenth}t)${grows ? "" : " grams"} after t weeks. Find when A = ${big(target)}. First write ${big(target)} ÷ ${big(a)} as a power of 10.`,
      [
        ["Exponent of the power of 10", grows ? k : -k],
        ["Time t (weeks)", (10 * k) / tenth],
      ],
      COMMON_HINT,
    );
  },
  (i) => {
    const [base, slow, fast] = at(
      [
        [2, 2, 3],
        [3, 1, 2],
        [2, 1, 3],
        [2, 3, 4],
        [3, 2, 3],
      ],
      i,
    );
    const late = at([2, 3, 4, 1], i) * (fast - slow);
    const a = at([50, 30, 80, 12, 25, 70, 9], i);
    return q(
      `Culture A starts with ${a} cells at t = 0. Its number of cells is multiplied by ${base ** slow} each hour. Culture B starts with ${a} cells at t = ${late}. Its number of cells is multiplied by ${base ** fast} each hour. The two numbers are equal when ${base ** slow}^t = ${base ** fast}^(t − ${late}). Write both sides as powers of ${base}. Then find t.`,
      [
        [`${base ** fast} = ${base}ⁿ. Find n`, fast],
        [
          "Time t when the cultures have the same number of cells (hours)",
          (fast * late) / (fast - slow),
        ],
      ],
      COMMON_HINT,
    );
  },
  (i) => {
    const [base, m, k] = at(
      [
        [3, 2, 3],
        [2, 2, 5],
        [2, 3, 4],
        [2, 3, 5],
        [5, 2, 3],
        [2, 2, 7],
        [3, 2, 5],
        [2, 4, 5],
      ],
      i,
    );
    const p = m * at([2, 3, 1, 4, 5], i);
    const a = at([20, 35, 50, 14, 8, 60, 12], i);
    const [start, unit, subject] = at(GROWERS, i + 1);
    return q(
      `${start} ${a} ${unit}. ${subject} becomes ${base ** m} times as large every ${p} hours. After t hours there are ${big(a * base ** k)} ${unit}. This gives ${base ** m}^(t/${p}) = R. Find R. Then use a common base to find t.`,
      [
        ["R", base ** k],
        ["Time t (hours)", (k * p) / m],
      ],
      COMMON_HINT,
    );
  },
);

// ---------- 687, 689, 692, 693: polynomials ----------

const totals = chosen(
  [
    [1, 2, 3, 4],
    [-5, -2, 3, 6],
    [2, 5, -3, 8],
    [1, 2, 5],
    [4, -1, 7],
    [-6, 1, 9, 4],
  ],
  (a, b, c, d, e, f) =>
    a * 9 + b * 3 + c > 0 && d * 9 + e * 3 + f > 0 && b + e !== 0 && c + f !== 0,
);
const ADD_HINT = "Write a sum of the areas. Combine the terms that have the same variable part.";
const addAreas = rotate(
  (i) => {
    const n = at([2, 3, 4, 5, 6], i);
    const [h, r] = at(
      [
        [2, 0.5],
        [3, 1],
        [1.6, 0.5],
        [4, 2],
        [2.5, 1.5],
        [1.4, 0.3],
      ],
      i,
    );
    return q(
      `A company paints ${n} identical closed cylindrical drums. Each drum has a surface area of S = 2πrh + 2πr². Write the total surface area as Aπrh + Bπr². Then find the total for h = ${h} m and r = ${r} m.`,
      [
        ["A", 2 * n],
        ["B", 2 * n],
        [
          "Total surface area (square meters, to the nearest tenth)",
          round(2 * n * Math.PI * r * (h + r), 1),
        ],
      ],
      "Add the surface area of each drum. Then substitute h and r in the total. Use the π key and round only the last result.",
    );
  },
  (i) => {
    const [a, b, c, d, e, f] = at(totals, i);
    const x = at([3, 4, 5, 10], i);
    const [one, two] = at(
      [
        ["living room", "kitchen"],
        ["flower bed", "vegetable bed"],
        ["stage", "hall"],
      ],
      i,
    );
    return q(
      `The area of a ${one} is ${poly([a, b, c])} square feet. The area of a ${two} is ${poly([d, e, f])} square feet. Write the total area in standard form. Then find the total area when x = ${x}.`,
      [
        ["Coefficient of x²", a + d],
        ["Coefficient of x", b + e],
        ["Constant term", c + f],
        [`Total area when x = ${x} (square feet)`, (a + d) * x * x + (b + e) * x + c + f],
      ],
      ADD_HINT,
    );
  },
  (i) => {
    const k = at([2, 3, 4], i);
    const n = at([1, 2, 3, 5], i);
    const c = at([1, 2, 4, 3, 6], i);
    return q(
      `A small drum has a surface area of 2πrh + 2πr². A tall drum has the same radius, but it is ${k} times as high. Its surface area is ${2 * k}πrh + 2πr². A worker paints ${n} small ${n === 1 ? "drum" : "drums"} and ${c} tall ${c === 1 ? "drum" : "drums"}. Write the total painted area as Aπrh + Bπr².`,
      [
        ["A", 2 * n + 2 * k * c],
        ["B", 2 * n + 2 * c],
      ],
      ADD_HINT,
    );
  },
  (i) => {
    const [a, b, c, d, e] = at(totals, i + 60);
    const v = at(["n", "w", "y"], i);
    const g = at([3, 7, 2, 5], i);
    return q(
      `A box has three pairs of equal faces. The areas of the three different faces are ${poly([a, Math.abs(b), 0], v)}, ${poly([d, 0, Math.abs(c)], v)} and ${poly([Math.abs(e), g], v)} square inches. Write the total surface area of the box in standard form.`,
      [
        [`Coefficient of ${v}²`, 2 * (a + d)],
        [`Coefficient of ${v}`, 2 * (Math.abs(b) + Math.abs(e))],
        ["Constant term", 2 * (Math.abs(c) + g)],
      ],
      "Add the areas of the three different faces. Then think about how many faces of each size the box has.",
    );
  },
  (i) => {
    const [a, b, c, d, e, f] = at(totals, i + 120);
    const [g, h, k] = [at([1, 2, 3], i), at([-4, 5, -5, 2], i), at([12, 20, 15], i + 1)];
    const x = at([4, 6, 5, 8], i);
    return q(
      `A floor plan has three rooms. Their areas in square meters are ${poly([a, b, c])}, ${poly([d, e, f])} and ${poly([g, h, k])}. Write the total area in standard form. Then find the total area when x = ${x}. Enter 0 for a term that is not in the answer.`,
      [
        ["Coefficient of x²", a + d + g],
        ["Coefficient of x", b + e + h],
        ["Constant term", c + f + k],
        [
          `Total area when x = ${x} (square meters)`,
          (a + d + g) * x * x + (b + e + h) * x + c + f + k,
        ],
      ],
      ADD_HINT,
    );
  },
);

const KINDS = [
  "Polynomial",
  "Not a polynomial: negative exponent or variable in a denominator",
  "Not a polynomial: variable in a radical or with a fractional exponent",
  "Not a polynomial: variable in an exponent",
];
/** An expression of one kind. A polynomial also gives its degree. */
const sample = (kind: number, i: number): [text: string, degree: number] => {
  const c = at([5, 3, 7, 4, 9, 6, 8], i);
  const d = at([2, 11, 6, 3, 12], i);
  const e = at([3, 5, 4, 6], i);
  return at<[string, number]>(
    [
      [
        [`${c}a${sup(e)}b + ${d}a²b${sup(e + 1)} − ${c + 4}`, e + 3],
        [`${c}x² − ${d}x + ${e}`, 2],
        [`√${d === 6 ? 7 : 5} · x${sup(e)} − x/${c} + π`, e],
        [`m${sup(e)}/${c} − ${d}m`, e],
        [`(2/${c === 6 ? 5 : c})n − ${d}n${sup(e + 1)}`, e + 1],
        [`${d} − ${c}y${sup(e + 2)} + √3`, e + 2],
        [`${c}xy${sup(e)} − x²`, e + 1],
      ],
      [
        [`${c}np/n² − ${d}g`, 0],
        [`${d}/x² + ${c}x`, 0],
        [`(2/3)x${sup(-e)} − ${d}x`, 0],
        [`${c}m² + m${sup(-e)} − ${d}`, 0],
        [`a${sup(e)} − ${c}a/b`, 0],
        [`(x² + ${d})/x${sup(e)}`, 0],
      ],
      [
        [`√(m + ${c})`, 0],
        [`x${sup(e)} + ∛x − ${d}`, 0],
        [`${c}x^(1/2) + ${d}x`, 0],
        [`${d}y² − ${c}√y`, 0],
        [`n^(${e % 2 ? 4 : 5}/3) + ${c}n`, 0],
      ],
      [
        [`${c}^x + x²`, 0],
        [`${d}n − 2^n`, 0],
        [`${c}t² + ${d}^t`, 0],
      ],
    ][kind] as [string, number][],
    i,
  );
};
const expressionField = (letter: string, kind: number) =>
  pick(`Expression ${letter}`, KINDS, KINDS[kind]);
const POLY_HINT =
  "Look at the exponent of each variable. In a polynomial, each exponent is 0 or a positive integer. Roots and fractions are permitted in the coefficients.";
const identifyPolynomials = rotate(
  (i) => {
    const kinds = [1 + (i % 3), 1 + ((i + 1 + (Math.floor(i / 3) % 2)) % 3)];
    kinds.splice((i + Math.floor(i / 3)) % 3, 0, 0);
    const three = kinds.map((k, j) => sample(k, 2 * i + j));
    return q(
      `Decide if each expression is a polynomial. A: ${three[0][0]}. B: ${three[1][0]}. C: ${three[2][0]}. For the polynomial, find its degree. For more than one variable, use the total degree.`,
      [
        ...kinds.map((k, j) => expressionField("ABC"[j], k)),
        ["Degree of the polynomial", three[kinds.indexOf(0)][1]],
      ],
      POLY_HINT,
    );
  },
  (i) => {
    const h = at([5, -3, 2, 7, -4, -8, 9], i);
    const k = at([7, 4, -2, 11, -6], i);
    const c = at([4, 6, 3, 9], i);
    const rational = `${c}/(x${h < 0 ? " + " : " − "}${Math.abs(h)})`;
    const root = `√(m${k < 0 ? " + " : " − "}${Math.abs(k)})`;
    const swap = i % 2 === 1;
    const fields: Field[][] = [
      [expressionField(swap ? "B" : "A", 1), ["Value of x that is not permitted", h]],
      [expressionField(swap ? "A" : "B", 2), ["Least value of m that is permitted", k]],
    ];
    return q(
      `Decide if each expression is a polynomial. A: ${swap ? root : rational}. B: ${swap ? rational : root}. A polynomial permits all real numbers. These expressions have restrictions. Find the restriction on x and the restriction on m for real numbers.`,
      (swap ? fields.toReversed() : fields).flat(),
      "A denominator cannot be 0. The number in a square root cannot be negative. Use these two facts to find the restrictions.",
    );
  },
  (i) => {
    const kinds = [0, 0];
    kinds.splice(i % 3, 0, 1 + (Math.floor(i / 3) % 3));
    const three = kinds.map((k, j) => sample(k, 3 * i + 2 * j + 1));
    return q(
      `Decide if each expression is a polynomial. A: ${three[0][0]}. B: ${three[1][0]}. C: ${three[2][0]}. Then find the greatest degree of the polynomials in this list. For more than one variable, use the total degree.`,
      [
        ...kinds.map((k, j) => expressionField("ABC"[j], k)),
        ["Greatest degree", Math.max(...three.map(([, d]) => d))],
      ],
      POLY_HINT,
    );
  },
  (i) => {
    const s = at([4, 3, 6, 5, 2, 7], i);
    const c = at([5, 2, 7, 3, 8], i);
    const n = at([s + 3, s - 1, s, s - 2], i);
    return q(
      `The number n is an integer. The expression is E = ${c}xⁿ · x${sup(-s)} + ${c + 1}x. This is E = ${c}x^(n − ${s}) + ${c + 1}x. Find the least integer n that makes E a polynomial. Then test n = ${n}.`,
      [
        ["Least integer n", s],
        [`Exponent of the first term when n = ${n}`, n - s],
        pick("E for the tested number", KINDS.slice(0, 3), KINDS[n >= s ? 0 : 1]),
      ],
      "The exponent of x in each term of a polynomial is 0 or a positive integer. Use this fact for the exponent of the first term.",
    );
  },
);

const cancelRows = chosen(
  [
    [2, 3, 4, 5, 7],
    [-6, -4, -2, 2, 3, 5],
    [-9, -4, 2, 6],
    [-7, -3, 1, 4],
    [-5, -3, -2, 2, 3, 4, 6, 7],
  ],
  (k, b, _c, e, x) => k * b !== e && k * b + 1 !== e && Math.abs((k * b - e) * x) < 90,
);
/** ky(y + b) + my(y + c) = (k + m)y(y + e) + right, with a simple fraction or integer as y. */
const fractionRows = chosen(
  [
    [2, 3, 5],
    [-4, 2, 7, 3],
    [1, 2, 3],
    [-5, 4, 6, 1],
    [-3, 1, 5],
    [9, -7, 5, -11, 3, -8],
  ],
  (k, b, m, c, e, right) => {
    const y = right / (k * b + m * c - (k + m) * e);
    return k !== m && [2, 3, 4, 5].some((d) => Number.isInteger(y * d)) && Math.abs(y) < 6;
  },
);
const EXPAND_HINT =
  "Use the distributive property on each side. The squared terms are equal, so they cancel. Then solve the linear equation and check.";
const cancelEquations = rotate(
  (i) => {
    const [k, b, c, e, t] = at(cancelRows, i);
    const right = k * (t * t + b * t + c) + t - (k * t * t + e * t);
    return q(
      `Solve ${k}(${poly([1, b, c], "t")}) + t = t(${poly([k, e], "t")})${tail(right)}. Expand both sides first.`,
      [
        ["Left side: coefficient of t after you combine like terms", k * b + 1],
        ["Left side: constant term", k * c],
        ["t", t],
      ],
      EXPAND_HINT,
    );
  },
  (i) => {
    const [k, b, c, e, u] = at(cancelRows, i + 60);
    const right = (k * b - e) * u + c;
    return q(
      `Solve ${k}u(${poly([1, b], "u")})${c < 0 ? " − " : " + "}${Math.abs(c)} = u(${poly([k, e], "u")})${tail(right)}. Expand both sides. Check your answer.`,
      [
        ["Left side: coefficient of u after you expand", k * b],
        ["u", u],
      ],
      EXPAND_HINT,
    );
  },
  (i) => {
    // Rectangle A is kx by (x + b). Rectangle B is (kx + e) by x.
    const k = at([3, 2, 4, 5], i);
    const b = at([2, 5, 3, 6, 4], i);
    const e = at([1, 3, 2], i);
    const x = at([7, 4, 3, 6, 5, 8, 10], i);
    const extra = (k * b - e) * x;
    return q(
      `Rectangle A is ${k}x meters long and (x + ${b}) meters wide. Rectangle B is (${k}x + ${e}) meters long and x meters wide. The area of A is ${extra} square meters more than the area of B. Write an equation and find x.`,
      [
        ["Coefficient of x in the expanded area of A", k * b],
        ["x (meters)", x],
        ["Area of rectangle A (square meters)", k * x * (x + b)],
      ],
      "Write each area as a product. The area of A equals the area of B plus the extra square meters. Then expand.",
    );
  },
  (i) => {
    const [k, b, c, e, x] = at(cancelRows, i + 120);
    const m = at([2, 1, 3], i);
    const lead = m - k;
    const right = -k * (x * x + b * x + c) + m * x * x - (lead * x * x + e * x);
    return q(
      `Solve −${k}(${poly([1, b, c])}) + ${m === 1 ? "" : m}x² = ${poly([lead, e, right])}. Expand the left side first.`,
      [
        ["Left side: coefficient of x² after you combine like terms", lead],
        ["Left side: coefficient of x", -k * b],
        ["x", x],
      ],
      EXPAND_HINT,
    );
  },
  (i) => {
    const [k, b, m, c, e, right] = at(fractionRows, i);
    const s = k + m;
    return q(
      `Solve ${k}y(${poly([1, b], "y")}) + ${m === 1 ? "" : m}y(${poly([1, c], "y")}) = ${s}y(${poly([1, e], "y")})${tail(right)}. The answer can be a fraction. ${FRACTION}`,
      [
        ["Left side: coefficient of y² after you combine like terms", s],
        ["Left side: coefficient of y", k * b + m * c],
        ["y (exact value)", right / (k * b + m * c - s * e)],
      ],
      EXPAND_HINT,
    );
  },
);

const binomials = chosen(
  [
    [2, 3, 4, 5, 9],
    [1, 4, 7, 5],
    [1, 2, 3],
    [-5, -2, 3, 4, 6],
  ],
  (a, _b, c) => a !== c,
);
const areaFields = (cs: number[], v = "x"): Field[] =>
  cs.map((c, i): Field => {
    const e = cs.length - 1 - i;
    return [e ? `Coefficient of ${v}${sup(e)}` : "Constant term", c];
  });
const multiplyAreas = rotate(
  (i) => {
    const [a, b, c, d] = at(binomials, i);
    return q(
      `A rectangular ${at(["garden", "playground", "parking area"], i)} is (${poly([a, b])}) feet long and (${poly([c, d])}) feet wide. Write its area in square feet as an expanded polynomial.`,
      areaFields(multiply([a, b], [c, d])),
      "The area is the length times the width. Multiply each term of one binomial by each term of the other.",
    );
  },
  (i) => {
    const w = at([2, 1, 3, 4], i);
    const k = at([6, 5, 3, 8, 2, 10, 7], i);
    return q(
      `A photo is x inches wide. Its length is ${k} inches more than its width. A border ${w} ${w === 1 ? "inch" : "inches"} wide goes around all four sides. Write the total area of the photo and the border in square inches as an expanded polynomial. Then write the area of the border only as mx + n.`,
      [
        ["Total area: coefficient of x", 4 * w + k],
        ["Total area: constant term", 2 * w * (k + 2 * w)],
        ["Border only: m", 4 * w],
        ["Border only: n", 2 * w * (k + 2 * w)],
      ],
      "The border adds its width at both ends of each side. Write the full width and the full length as binomials. Then multiply them.",
    );
  },
  (i) => {
    const [a, b, c, d] = at(binomials, i + 30);
    const k = at([2, 1, 3], i);
    return q(
      `A box is ${k === 1 ? "" : k}x cm high, (${poly([a, b])}) cm long and (${poly([c, d])}) cm wide. The volume is the height times the length times the width. Write the volume in cubic centimeters as an expanded polynomial.`,
      areaFields(multiply([k, 0], multiply([a, b], [c, d]))).slice(0, 3),
      "Multiply the two binomials first. Then multiply each term of the result by the height.",
    );
  },
  (i) => {
    const [a, b, c, d] = at(binomials, i + 60);
    return q(
      `A triangular ${at(["sail", "flag", "roof panel"], i)} has a base of (${poly([2 * a, 2 * b])}) meters and a height of (${poly([c, d])}) meters. Write its area in square meters as an expanded polynomial.`,
      areaFields(multiply([a, b], [c, d])),
      "The area of a triangle is half of the base times the height. Take half of the base first. Then multiply.",
    );
  },
  (i) => {
    const [a, b] = [at([3, 2, 4, 5], i), at([5, 7, 4, 8, 6], i)];
    const [c, d] = [at([2, 3, 1], i), at([6, 3, 5, 4], i + 1)];
    const [e, f] = [1 + (i % 3), 2 - (i % 2)];
    const v = at(["x", "n", "w"], i);
    const wall = multiply([a, b], [c, d]);
    const hole = multiply([1, e], [1, f]);
    return q(
      `A wall is (${poly([a, b], v)}) meters long and (${poly([c, d], v)}) meters high. A window in the wall is (${poly([1, e], v)}) meters long and (${poly([1, f], v)}) meters high. Write the area of the wall without the window in square meters as an expanded polynomial.`,
      areaFields(
        wall.map((n, k) => n - hole[k]),
        v,
      ),
      "Multiply two binomials to find each area. Then subtract each term of the area of the window.",
    );
  },
);

// ---------- 701, 702: prime polynomials and special patterns ----------

/** Two integers with the given product and sum, smaller first. */
const split = (product: number, total: number): [number, number] | undefined => {
  const root = Math.sqrt(total * total - 4 * product);
  return Number.isInteger(root) ? [(total - root) / 2, (total + root) / 2] : undefined;
};
const divisors = (n: number) =>
  Array.from({ length: Math.abs(n) }, (_, i) => i + 1).filter((d) => n % d === 0);
/** The positive sums of two integers with product n. */
const sums = (n: number) =>
  [...new Set(divisors(n).map((d) => Math.abs(d + n / d)))].filter(Boolean).sort((a, b) => a - b);
const STATUS = ["Prime", "It factors over the integers"];
const PRIME_HINT =
  "List all pairs of integers with the necessary product. Include the signs. Then compare the sum of each pair with the middle coefficient.";
const primeRows = later(() =>
  mixed(
    [21, 12, 18, 20, -24, 30, -18, 28, -30, 16, -20, 36, -15].flatMap((c) => {
      const all = sums(c);
      const primes = Array.from({ length: 14 }, (_, b) => b + 1).filter((b) => !all.includes(b));
      return [0, 1, 2].flatMap((k) => [
        [c, at(primes, 3 * k + 1), 1],
        [c, at(all, k), 0],
      ]);
    }),
  ),
);
const pairedRows = (prime: number) => primeRows().filter((r) => r[2] === prime);
const leadRows = later(() =>
  mixed(
    [2, 3, 5, 4, 6].flatMap((a) =>
      [-3, 2, 5, -4, 7].flatMap((c) =>
        [1, 3, 5, 7, 9, 11, 13]
          .filter((b) => ![2, 3, 5].some((d) => a % d === 0 && b % d === 0 && c % d === 0))
          .map((b) => [a, b, c, split(a * c, b) ? 0 : 1]),
      ),
    ),
  ),
);
const BINOMIALS = [
  "Prime",
  "It factors: the terms have a common factor",
  "It factors: it is a difference of squares",
];
const primePolynomials = rotate(
  (i) => {
    const [c, b, prime] = at(() => pairedRows(i % 2), Math.floor(i / 2));
    const s = i % 4 < 2 ? 1 : -1;
    const v = at(["c", "x", "n"], i);
    return q(
      `Decide if ${poly([1, s * b, c], v)} is prime over the integers. First list the pairs of integers with a product of ${num(c)}. Find the least positive sum of such a pair.`,
      [
        ["Least positive sum of two integers with this product", sums(c)[0]],
        ["Number of positive integers that are the sum of such a pair", sums(c).length],
        pick("Type of the trinomial", STATUS, STATUS[prime ? 0 : 1]),
      ],
      PRIME_HINT,
    );
  },
  (i) => {
    const c = at([12, 18, 24, 20, 30, 40, -12, -24, 36, 28, 42, 48], i);
    const all = sums(c).slice(0, 3);
    // The prime trinomial is first, second, third or last in the list.
    const places = [0, 1, 2, 3].map((place) =>
      Array.from({ length: all[2] + 6 }, (_, b) => b + 1).filter(
        (b) => !sums(c).includes(b) && all.filter((x) => x < b).length === place,
      ),
    );
    const place = [0, 1, 2, 3].map((j) => (i + j) % 4).find((j) => places[j].length > 0)!;
    const bad = places[place][places[place].length >> 1];
    const names = [...all, bad].sort((x, y) => x - y).map((b) => poly([1, b, c]));
    const [p, r] = split(c, all[1])!;
    return q(
      `Only one of these trinomials is prime over the integers: ${names.join("; ")}. Find it. Then factor ${poly([1, all[1], c])} as (x + p)(x + r) with p < r. Give each number with its sign.`,
      [pick("Prime trinomial", names, poly([1, bad, c])), ["p", p], ["r", r]],
      PRIME_HINT,
    );
  },
  (i) => {
    const prime = [1, 0, 0, 1][i % 4];
    const rows = leadRows().filter((r) => r[3] === prime);
    const other = leadRows().filter((r) => r[3] !== prime);
    const [a, b, c] = at(rows, i);
    const [d, e, f] = at(other, i + 3);
    const [good, first] = prime ? [[d, e, f], true] : [[a, b, c], false];
    const [m, n] = split(good[0] * good[2], good[1])!;
    return q(
      `One of these trinomials is prime over the integers. Trinomial 1: ${poly([a, b, c])}. Trinomial 2: ${poly([d, e, f])}. For each one, look for two integers m and n. Their product is the first coefficient times the constant term. Their sum is the middle coefficient. Give m and n for the trinomial that factors, with m < n.`,
      [
        pick(
          "Prime trinomial",
          ["Trinomial 1", "Trinomial 2"],
          first ? "Trinomial 1" : "Trinomial 2",
        ),
        ["m", m],
        ["n", n],
      ],
      PRIME_HINT,
    );
  },
  (i) => {
    const [k, s, n] = [at([3, 5, 2, 7], i), at([5, 7, 4, 9, 6], i), at([7, 3, 10, 13, 11, 6], i)];
    const v = at(["x", "y", "m"], i);
    const lists: string[][] = [
      [`${v}² + ${s * s}`, `${v}² − ${n}`, `4${v}² + ${n % 2 ? n * n : 49}`],
      [`${k}${v}² + ${k * n}`, `${k}${v}² − ${k * (n + 1)}${v}`, `${k}${v}² + ${k * s * s}`],
      [`${v}² − ${s * s}`, `9${v}² − ${n % 3 === 0 ? 25 : n * n}`, `${v}⁴ − ${s * s}`],
    ];
    const order = [
      [0, 1, 2],
      [2, 0, 1],
      [1, 2, 0],
      [0, 2, 0],
      [2, 0, 0],
      [0, 0, 1],
    ][i % 6];
    const three = order.map((t, j) => lists[t][(i + j) % 3]);
    return q(
      `Classify each binomial over the integers. A: ${three[0]}. B: ${three[1]}. C: ${three[2]}.`,
      order.map((t, j) => pick(`Binomial ${"ABC"[j]}`, BINOMIALS, BINOMIALS[t])),
      "Look for a common factor first. Then check if the binomial has the form a² − b². Remember that both terms must be perfect squares.",
    );
  },
  (i) => {
    const c = at([12, 24, 30, 16, 18, 45, 20, 64, 36, 28, 50, 60], i);
    const all = sums(c);
    const limit = Math.max(...all);
    const b =
      i % 2
        ? at(all, i)
        : Array.from({ length: limit }, (_, x) => x + 1).filter(
            (x) => !all.includes(x) && x > all[0] - 3,
          )[1];
    return q(
      `The number b is a positive integer in x² + bx + ${c}. For some values of b, the trinomial factors over the integers. For all other values, it is prime. Count the values of b for which it factors. Find the largest one. Then test b = ${b}.`,
      [
        ["Number of positive values of b for which it factors", all.length],
        ["Largest value of b for which it factors", limit],
        pick("Trinomial for the tested value", STATUS, STATUS[i % 2 ? 1 : 0]),
      ],
      PRIME_HINT,
    );
  },
);

const squares = chosen(
  [
    [1, 2, 3, 4, 5, 6],
    [1, 2, 3, 5, 7, 4, 8, 9],
  ],
  (a, b) =>
    a === 1
      ? b > 2
      : a === 2 || a === 4 || a === 6
        ? b % 2 === 1 && !(a === 6 && b % 3 === 0)
        : b % a !== 0,
);
const specialAreas = rotate(
  (i) => {
    const [a, b] = at(squares, i);
    const x = at([10, 12, 15, 20], i);
    return q(
      `A rectangular region has an area of ${poly([a * a, 0, -b * b])} square units, where x > ${b}. Factor the expression as (ax + b)(ax − b) with positive numbers a and b. These factors are possible dimensions. Then find both dimensions when x = ${x}.`,
      [
        ["a", a],
        ["b", b],
        [`Longer side when x = ${x} (units)`, a * x + b],
        [`Shorter side when x = ${x} (units)`, a * x - b],
      ],
      "Write each term as a square. Then use the pattern for a difference of squares.",
    );
  },
  (i) => {
    const [a, b] = at(squares, i + 5);
    const s = i % 2 ? 1 : -1;
    return q(
      `A square ${at(["tile", "window", "mirror"], i)} has an area of ${poly([a * a, 2 * a * b * s, b * b])} cm², where x > ${b}. The side is (ax + b) cm long with a > 0. Find a and b with their signs. Then write the perimeter as mx + n.`,
      [
        ["a", a],
        ["b", b * s],
        ["Perimeter: m", 4 * a],
        ["Perimeter: n", 4 * b * s],
      ],
      "Take the square roots of the first term and the last term. The sign of the middle term shows the sign between them.",
    );
  },
  (i) => {
    const [a, b] = at(squares, i + 10);
    const k = at([2, 3, 5, 4], i);
    return q(
      `A box has a volume of ${poly([k * a * a, 0, -k * b * b, 0])} cubic inches, where x > ${b}. The height is the greatest common factor of the two terms, and it is kx. The length and the width are (ax + b) and (ax − b) with positive numbers a and b. Factor the volume completely.`,
      [
        ["k", k],
        ["a", a],
        ["b", b],
      ],
      "Take out the greatest common factor first. Then look at the form of the binomial that stays in the parentheses.",
    );
  },
  (i) => {
    const [a, b] = at(squares, i + 15);
    const k = at([3, 2, 5], i);
    const s = i % 2 ? -1 : 1;
    return q(
      `A box with a square base has a volume of ${poly([k * a * a, 2 * k * a * b * s, k * b * b, 0])} cubic centimeters, where x > ${b}. The height is kx, the greatest common factor of the terms. Each side of the base is (ax + b) cm long with a > 0. Find k, a and b. Give b with its sign.`,
      [
        ["k", k],
        ["a", a],
        ["b", b * s],
      ],
      "Take out the greatest common factor first. Then check if the trinomial in the parentheses is a perfect square.",
    );
  },
  (i) => {
    const [a, b] = at(squares, i + 20);
    if (i % 2)
      return q(
        `A designer wants a square sign. Its area must be ${a === 1 ? "" : a * a}x² + kx + ${b * b} square feet, where k is positive. Find k so that the area is a perfect square trinomial. Then write the side as (ax + b) feet with positive a and b.`,
        [
          ["k", 2 * a * b],
          ["a", a],
          ["b", b],
        ],
        "Take the square roots of the first term and the last term. Then use the pattern for the middle term of the square of a sum.",
      );
    const side = b + at([11, 14, 8, 20, 13], i / 2);
    return q(
      `A square metal sheet has sides of y inches. A worker cuts a square with sides of ${b} inches out of one corner. The area that remains is y² − ${b * b} square inches. The worker cuts and moves one part to make a rectangle with the same area. Factor the area to find the rectangle. Then find its sides when y = ${side}.`,
      [
        ["Number that you add to y for the longer side", b],
        [`Longer side when y = ${side} (inches)`, side + b],
        [`Shorter side when y = ${side} (inches)`, side - b],
        [`Area when y = ${side} (square inches)`, side * side - b * b],
      ],
      "The remaining area is a difference of squares. Its two factors are the sides of the rectangle.",
    );
  },
);

// ---------- 707, 711: roots in context and functions from zeros ----------

const quadratic = (a: number, p: number, r: number) => [a, -a * (p + r), a * p * r];
const zerosChart = (cs: number[], start: number, stop: number, description: string): Chart => ({
  kind: "curve",
  points: samples(start, stop, 60, (x) => cs.reduce((y, c) => y * x + c, 0)),
  description,
});
const roofRows = chosen(
  [
    [-5, -16],
    [-3, -2, -1],
    [2, 3, 4, 5, 6],
  ],
  () => true,
);
const profitRows = chosen(
  [
    [1, 2, 3, 5],
    [5, 8, 10, 12, 15],
    [20, 25, 30, 40, 45],
  ],
  () => true,
);
const archRows = chosen(
  [
    [1, 0.5, 2],
    [-4, -3, -2, -1, 1, 2],
    [3, 4, 5, 6, 7],
  ],
  (_a, p, r) => r - p <= 8 && r - p > 2 && p !== -r,
);
const pitRows = chosen(
  [
    [-5, -16],
    [1, 2, 3],
    [3, 4, 5, 6, 7],
  ],
  (_a, p, r) => r > p + 1,
);
const POINTS = [
  [
    "the point where the graph crosses the horizontal axis on the right",
    "The ball hits the ground",
  ],
  ["the point where the graph crosses the vertical axis", "The ball leaves the roof"],
  [
    "the point where the graph crosses the horizontal axis on the left",
    "No real event, because the time is negative",
  ],
  ["the highest point of the graph", "The ball is at its greatest height"],
];
const quadraticRootsInContext = rotate(
  (i) => {
    const [a, p, r] = at(roofRows, i);
    const cs = quadratic(a, p, r);
    const unit = a === -5 ? "meters" : "feet";
    const [point, meaning] = at(POINTS, i);
    return q(
      `A person throws a ball from a roof at t = 0. Its height after t seconds is h = ${poly(cs, "t")} ${unit}. The graph shows h for all values of t in the window. Use the graph and the rule. Point P is ${point}.`,
      [
        ["Time when the ball hits the ground (seconds)", r],
        [`Height of the roof (${unit})`, cs[2]],
        pick(
          "What point P shows",
          POINTS.map((x) => x[1]),
          meaning,
        ),
      ],
      "The height is 0 at the ground. Find the zeros of the graph. Then decide which zero is possible for a time after the throw.",
      zerosChart(
        cs,
        p - 0.5,
        r + 0.5,
        "The parabola of the height rule in the question. It opens down and crosses the horizontal axis at two whole numbers.",
      ),
    );
  },
  (i) => {
    const [a, p, r] = at(profitRows, i);
    const cs = quadratic(-a, p, r);
    const inside = i % 2 === 0;
    const price = inside ? p + at([3, 4, 6], i) : i % 4 === 1 ? p - 2 : r + 3;
    return q(
      `A shop sells a ${at(["toy", "book", "lamp"], i)} for x dollars. The daily profit is P = ${poly(cs)} dollars. Graph the function. Find the two prices with a profit of $0. Then decide what happens at a price of $${price}.`,
      [
        ["Lower price with a profit of $0 (dollars)", p],
        ["Higher price with a profit of $0 (dollars)", r],
        ["Number of whole-dollar prices with a profit greater than $0", r - p - 1],
        pick(
          "Result at the given price",
          ["The shop makes money", "The shop loses money", "The profit is $0"],
          inside ? "The shop makes money" : "The shop loses money",
        ),
      ],
      "The x-intercepts show where the profit is 0. Look at the part of the graph that is above the horizontal axis.",
    );
  },
  (i) => {
    const [a, p, r] = at(archRows, i);
    const cs = quadratic(-a, p, r);
    return q(
      `The graph shows an arch of a bridge. The height is y = ${poly(cs)} meters. The horizontal position x is in meters from a sign on the ground. A negative position is to the left of the sign. Find where the arch meets the ground. Then find the width of the arch on the ground and the position of its highest point.`,
      [
        ["Position of the left end (m)", p],
        ["Position of the right end (m)", r],
        ["Width on the ground (m)", r - p],
        ["Position of the highest point (m)", (p + r) / 2],
      ],
      "The arch meets the ground where y = 0. A position can be negative here. The highest point is halfway between the ends.",
      zerosChart(
        cs,
        p - 0.5,
        r + 0.5,
        "The parabola of the height rule in the question. It opens down and crosses the horizontal axis at two whole numbers.",
      ),
    );
  },
  (i) => {
    const v = at([24, 40, 30, 50, 20, 64, 44], i);
    const h = at([6, 10, 5, 20, 30], i);
    const zero = (s: number) => (v + s * Math.sqrt(v * v + 64 * h)) / 32;
    return q(
      `A student throws a ball up at t = 0 from a height of ${h} feet. Its height after t seconds is h = −16t² + ${v}t + ${h} feet. Use a graphing calculator to estimate the zeros. Then explain which zero answers the question: When does the ball hit the ground?`,
      [
        ["Smaller zero, to the nearest tenth", round(zero(-1), 1)],
        ["Time when the ball hits the ground (seconds, to the nearest tenth)", round(zero(1), 1)],
      ],
      "Graph the function in a window that shows both zeros. Time starts at 0 in this situation.",
    );
  },
  (i) => {
    const [a, p, r] = at(pitRows, i);
    const cs = quadratic(a, p, r);
    const unit = a === -5 ? "meters" : "feet";
    return q(
      `A machine shoots a ball up from the bottom of a deep hole at t = 0. The height of the ball compared with the ground is h = ${poly(cs, "t")} ${unit} after t seconds. A negative height is below the ground. Graph the function and use its zeros. Find how long the ball is above the ground.`,
      [
        ["Time when the ball first reaches ground level (seconds)", p],
        ["Time when the ball comes back to ground level (seconds)", r],
        ["Time above the ground (seconds)", r - p],
        [`Depth of the hole (${unit}, a positive number)`, -cs[2]],
      ],
      "The ball is at ground level when h = 0. Find both zeros. Decide what happens between them.",
    );
  },
);

const twoZeros = chosen(
  [
    [-3, -2, 2, 3, -1, 4],
    [-5, -4, -3, -1, 1, 2],
    [2, 3, 4, 5, 6],
  ],
  (_a, p, r) => p < r && p !== -r,
);
const seenZeros = chosen(
  [
    [-2, -1, 1, 2, 3],
    [-4, -3, -2, -1, 1],
    [2, 3, 4, 5],
  ],
  (_a, p, r) => p !== -r && r - p <= 8 && r - p > 1,
);
const threeZeros = chosen(
  [
    [-4, -3, -2],
    [-1, 1, 2],
    [3, 4, 5],
  ],
  (a, b, c) => a + b + c !== 0,
);
const touchRows = chosen(
  [
    [-2, -1, 1, 2, 3],
    [-4, -3, 2, 3, 5],
    [-2, -1, 1, 2, 3],
  ],
  () => true,
);
const FORM = "Write the equation in the form y = ax² + bx + c.";
const abc = (cs: number[]): Field[] => cs.map((c, i): Field => ["abcd"[i], c]);
const WRITE_HINT =
  "Write one factor for each zero. Use the letter a for the unknown leading coefficient. Substitute the other known point to find a. Then expand.";
const functionsFromZeros = rotate(
  (i) => {
    const [a, p, r] = at(twoZeros, i);
    const cs = quadratic(a, p, r);
    return q(
      `A parabola crosses the x-axis at ${num(p)} and ${num(r)}. It crosses the y-axis at (0, ${num(cs[2])}). ${FORM}`,
      abc(cs),
      WRITE_HINT,
    );
  },
  (i) => {
    const [a, p, r] = at(seenZeros, i);
    const cs = quadratic(a, p, r);
    // A lattice point between or outside the zeros that is not a zero.
    const x = at([1, 2, -1], i) + p;
    const px = x === p || x === r ? p + 1 : x;
    const y = a * (px - p) * (px - r);
    return q(
      `The graph shows a parabola. Its x-intercepts are whole numbers. The graph also contains the point (${num(px)}, ${num(y)}). ${FORM}`,
      abc(cs),
      `Read the two x-intercepts. ${WRITE_HINT}`,
      zerosChart(
        cs,
        Math.min(0, p) - 1,
        r + 1,
        `A parabola that opens ${a > 0 ? "up" : "down"}. It crosses the x-axis at ${p} and ${r}.`,
      ),
    );
  },
  (i) => {
    const [p, r, s] = at(threeZeros, i);
    const cs = multiply(quadratic(1, p, r), [1, -s]);
    return q(
      `The graph of a cubic polynomial function crosses the x-axis at ${num(p)}, ${num(r)} and ${num(s)}. The leading coefficient is 1. Write the function in the form y = x³ + bx² + cx + d.`,
      cs.slice(1).map((c, j): Field => ["bcd"[j], c]),
      "Write one factor for each zero. Multiply two factors first. Then multiply the result by the third factor.",
    );
  },
  (i) => {
    const [a, h, d] = at(touchRows, i);
    return q(
      `A parabola touches the x-axis only at x = ${num(h)}. This is a double zero. The graph also contains the point (${num(h + d)}, ${num(a * d * d)}). ${FORM}`,
      abc([a, -2 * a * h, a * h * h]),
      "A double zero gives the same factor two times. Substitute the other point to find a. Then expand.",
    );
  },
  (i) => {
    const p = at([5, 10, 4, 8, 6], i);
    const r = at([40, 30, 25, 20], i);
    const a = at([-1, -2, -3], i);
    const x = p + at([2, 5, 10], i);
    return q(
      `A publisher has a profit of 0 thousand dollars at a book price of $${p} and at a price of $${r}. The profit is ${big(a * (x - p) * (x - r))} thousand dollars at a price of $${x}. The profit y is a quadratic function of the price x. ${FORM}`,
      abc(quadratic(a, p, r)),
      WRITE_HINT,
    );
  },
  (i) => {
    const [p, r, s] = at(threeZeros, i + 13);
    const a = at([2, -1, 3, -2], i);
    const cs = multiply(quadratic(a, p, r), [1, -s]);
    return q(
      `A cubic polynomial function has the zeros ${num(p)}, ${num(r)} and ${num(s)}. Its graph crosses the y-axis at (0, ${num(cs[3])}). Write the function in the form y = ax³ + bx² + cx + d.`,
      abc(cs).slice(0, 3),
      WRITE_HINT,
    );
  },
);

const ID = "math.us-hs.skill.";
export const b50: SkillQuestions[] = [
  { id: `${ID}source-objective-3-14`, make: absoluteInequalityGraphs },
  { id: `${ID}source-objective-5`, make: specialAbsoluteSets },
  {
    id: `${ID}combine-multiple-laws-of-exponents-in-complex-expressions`,
    make: combineExponentLaws,
  },
  {
    id: `${ID}convert-between-standard-form-and-scientific-notation`,
    make: scientificNotation,
  },
  { id: `${ID}solve-problems-with-rational-exponents`, make: rationalExponentProblems },
  {
    id: `${ID}solve-radical-equations-by-isolating-the-radical-and-squarin`,
    make: squareRootEquations,
  },
  { id: `${ID}simplify-and-perform-operations-with-radical-expressions`, make: radicalOperations },
  { id: `${ID}source-objective-4`, make: radicalMeasures },
  { id: `${ID}source-objective-3-2`, make: interpretExponentialModels },
  { id: `${ID}source-objective-4-2`, make: appliedExponentialEquations },
  { id: `${ID}apply-addition-of-polynomials-to-find-total-area-in-geometri`, make: addAreas },
  {
    id: `${ID}determine-whether-an-expression-is-a-polynomial-and-identify`,
    make: identifyPolynomials,
  },
  { id: `${ID}solve-polynomial-equations-by-expansion-and-cancellation`, make: cancelEquations },
  {
    id: `${ID}multiply-polynomials-in-real-world-area-and-geometric-contex`,
    make: multiplyAreas,
  },
  { id: `${ID}source-objective-3-3`, make: primePolynomials },
  { id: `${ID}source-objective-4-3`, make: specialAreas },
  {
    id: `${ID}interpret-zeros-of-a-quadratic-function-in-real-world-contex`,
    make: quadraticRootsInContext,
  },
  {
    id: `${ID}write-polynomial-equations-given-zeros-or-a-graph-use-zeros`,
    make: functionsFromZeros,
  },
];
