import { graphInputs, q, round, samples, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Point = [x: number, y: number];
/** The boundary px + qy = c. */
type Line = [p: number, q: number, c: number];

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
/** Some cases of a question set that has n cases. They keep the order 0, 1, 2 for i. */
const only = (make: (seed: number) => Question, n: number, ...cases: number[]) =>
  cases.map((c) => (i: number) => make(n * i + c));

type Roll = {
  int: (low: number, high: number) => number;
  of: <T>(list: readonly T[]) => T;
};
/** Repeatable numbers for one seed. No list stays in memory. */
const roll = (seed: number): Roll => {
  let state = (Math.imul(seed + 1, 2654435761) ^ 0x5bd1e995) >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (low: number, high: number) => low + Math.floor(next() * (high - low + 1));
  return { int, of: (list) => list[int(0, list.length - 1)] };
};
/** Tries values for the case and the number i until the rule accepts them. */
const search = <T>(salt: number, i: number, attempt: (r: Roll) => T | false): T => {
  const r = roll(salt * 100003 + i);
  for (;;) {
    const found = attempt(r);
    if (found !== false) return found;
  }
};
/** Mixed orders of the correct choices. Each choice occurs equally often. */
const TWO = [0, 1, 1, 0, 1, 0, 0, 1];
const THREE = [0, 2, 1, 1, 0, 2, 2, 1, 0];
const FOUR = [0, 2, 3, 1, 3, 0, 1, 2, 2, 1, 0, 3];

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
/** Removes the binary error of a short decimal, and negative zero. */
const tidy = (x: number) => round(x, 12) + 0;
const isWhole = (x: number) => Math.abs(x - Math.round(x)) < 1e-9;
const num = (x: number) => String(tidy(x)).replace("-", "−");
const usd = (x: number) => `$${isWhole(x) ? num(x) : x.toFixed(2)}`;
const pt = (x: number, y: number) => `(${num(x)}, ${num(y)})`;
/** False when the value is almost in the middle between two rounded values. */
const clear = (x: number, places: number) => {
  const scaled = Math.abs(x) * 10 ** places;
  return Math.abs(scaled - Math.floor(scaled) - 0.5) > 0.02;
};
/** A sum such as 3x − 2y. A coefficient of 1 is not shown. Zero terms are left out. */
const sum = (...terms: [coefficient: number, name: string][]) =>
  terms
    .map(([c, name]): [number, string] => [tidy(c), name])
    .filter(([c]) => c !== 0)
    .map(([c, name], i) => {
      const size = Math.abs(c) === 1 && name ? name : `${Math.abs(c)}${name}`;
      return i === 0 ? (c < 0 ? "−" : "") + size : (c < 0 ? " − " : " + ") + size;
    })
    .join("") || "0";
const standard = ([p, r, c]: Line, x = "x", y = "y") => `${sum([p, x], [r, y])} = ${num(c)}`;
/** (top/bottom)x + b */
const slopeForm = (top: number, bottom: number, b: number) =>
  bottom === 1
    ? sum([top, "x"], [b, ""])
    : `${top < 0 ? "−" : ""}(${Math.abs(top)}/${bottom})x${b ? (b < 0 ? " − " : " + ") + Math.abs(b) : ""}`;
/** a|x − h| + k or a(x − h)² + k */
const moved = (a: number, h: number, k: number, square = false, x = "x") => {
  const inside = sum([1, x], [-h, ""]);
  const parent = square ? (h ? `(${inside})²` : `${x}²`) : `|${inside}|`;
  return sum([a, parent], [k, ""]);
};
const meet = ([p, r, c]: Line, [s, t, d]: Line): Point | undefined => {
  const det = p * t - r * s;
  return det ? [tidy((c * t - r * d) / det), tidy((p * d - c * s) / det)] : undefined;
};
/** The options stay in one order, so the position gives no information. */
const pick = (label: string, options: string[], correct: string): Field => [
  label,
  correct,
  options,
];
/** A mixed order that the texts of the options select, so the position gives no information. */
const sorted = (label: string, options: string[], correct: string): Field => {
  const list = [...options].sort();
  const start = [...options.join("")].reduce((a, c) => a + c.charCodeAt(0), 0);
  return [label, correct, list.map((_, i) => at(list, i + start))];
};
const several = (n: number, one: string, more = `${one}s`) => `${num(n)} ${n === 1 ? one : more}`;

const FRACTION = "You can enter a fraction such as −3/4.";
const PART = "You can enter a fraction such as 3/8.";

// ---------- 631: conditional probability with Venn diagrams and tables ----------

/** [group, first action, second action, letters of the two events] */
const HABITS = [
  ["students", "study at the library", "study at home", "L", "H"],
  ["guests", "order a hamburger", "order chips", "H", "C"],
  ["club members", "swim", "lift weights", "S", "W"],
  ["families", "own a house", "own a car", "H", "C"],
  ["workers", "use a bus", "use a train", "B", "T"],
  ["students", "take algebra", "take health", "A", "H"],
  ["teachers", "speak Spanish", "speak French", "S", "F"],
  ["neighbors", "have a dog", "have a cat", "D", "C"],
];
const events = (h: string[]) =>
  `Let ${h[3]} be the event “${h[1]}”. Let ${h[4]} be the event “${h[2]}”.`;
const CLAIMS = [
  "Both claims are true",
  "Only claim 1 is true",
  "Only claim 2 is true",
  "The two claims are false",
];
const conditional = rotate(
  (i) => {
    const h = at(HABITS, i);
    const [a, b, both, none] = search(6311, i, (r) => {
      const v = [r.int(4, 30), r.int(4, 36), r.int(3, 20), r.int(2, 18)];
      const total = v[0] + v[1] + v[2] + v[3];
      return total % 10 === 0 && total <= 90 && v[0] !== v[1] && v;
    });
    return q(
      `Of ${a + b + both + none} ${h[0]}, ${a} ${h[1]} but do not ${h[2]}. ${b} ${h[2]} but do not ${h[1]}. ${both} do both. The others do neither. ${events(h)} Draw a Venn diagram. Then make a two-way table with totals. Select one of these ${h[0]} at random. ${PART}`,
      [
        [`Number of ${h[0]} who do neither`, none],
        [`P(${h[4]} | ${h[3]})`, both / (a + both)],
        [`P(${h[3]} | ${h[4]})`, both / (b + both)],
        [`P(${h[4]} | not ${h[3]})`, b / (b + none)],
      ],
      "Write the numbers in the four regions of the diagram. The event after the bar gives the denominator.",
    );
  },
  (i) => {
    const h = at(HABITS, i + 3);
    const [A, B, none, total] = search(6312, i, (r) => {
      const [x, y, both, z] = [r.int(5, 40), r.int(5, 40), r.int(4, 25), r.int(3, 25)];
      const n = x + y + both + z;
      return n % 10 === 0 && n >= 40 && n <= 110 && [x + both, y + both, z, n];
    });
    const both = A + B + none - total;
    return q(
      `A survey asks ${total} ${h[0]}. ${A} ${h[1]}. ${B} ${h[2]}. ${none} do neither. Some do both. ${events(h)} Make a Venn diagram or a two-way table to find the missing numbers. Select one of these ${h[0]} at random. ${PART}`,
      [
        ["Number who do both", both],
        [`P(${h[4]} | ${h[3]})`, both / A],
        [`P(not ${h[3]} | ${h[4]})`, (B - both) / B],
        [`P(not ${h[4]} | not ${h[3]})`, none / (total - A)],
      ],
      "The two groups overlap. First find how many are in one group or the other group. Then find the overlap.",
    );
  },
  (i) => {
    const [row, columns, thing] = at(
      [
        [["Adult", "Student"], ["animated film", "documentary", "comedy"], "ticket"],
        [["Morning", "Evening"], ["tea", "coffee", "juice"], "order"],
        [["New", "Used"], ["car", "truck", "van"], "sale"],
        [["Large", "Small"], ["red", "blue", "green"], "shirt"],
      ] as [string[], string[], string][],
      i,
    );
    const v = search(6313, i, (r) => {
      const n = Array.from({ length: 6 }, () => r.int(12, 190));
      const share = (100 * n[2]) / (n[0] + n[1] + n[2]);
      return clear(share, 1) && !isWhole(share) && n;
    });
    const line = (k: number) =>
      `${row[k]}: ${columns.map((c, j) => `${v[3 * k + j]} (${c})`).join(", ")}.`;
    return q(
      `A two-way table shows each ${thing} of one week in two rows and three columns. ${line(0)} ${line(1)} Select one ${thing} at random. ${PART}`,
      [
        [`P(${row[0].toLowerCase()} | ${columns[1]})`, v[1] / (v[1] + v[4])],
        [`P(${columns[1]} | ${row[0].toLowerCase()})`, v[1] / (v[0] + v[1] + v[2])],
        [`P(not ${columns[0]} | ${row[1].toLowerCase()})`, (v[4] + v[5]) / (v[3] + v[4] + v[5])],
        [
          `Percent of the “${row[0].toLowerCase()}” row that is “${columns[2]}”, to the nearest tenth of a percent`,
          round((100 * v[2]) / (v[0] + v[1] + v[2]), 1),
        ],
      ],
      "Find the total of each row and of each column. Use only the row or the column that agrees with the given information.",
    );
  },
  (i) => {
    const h = at(HABITS, i + 6);
    const [A, B, both] = search(6314, i, (r) => {
      const [x, y, z] = [5 * r.int(4, 15), 5 * r.int(4, 15), r.int(5, 60)];
      return x !== y && z < Math.min(x, y) - 1 && x + y - z < 97 && [x, y, z];
    });
    return q(
      `In a large group of ${h[0]}, ${A}% ${h[1]}, ${B}% ${h[2]} and ${both}% do both. ${events(h)} Select one of them at random. Show the percents in a Venn diagram. ${PART}`,
      [
        [`P(${h[4]} | ${h[3]})`, both / A],
        [`P(${h[3]} | ${h[4]})`, both / B],
        [`P(${h[4]} | not ${h[3]})`, (B - both) / (100 - A)],
      ],
      "Think of 100 members of the group. Write the overlap in the diagram first. Then find the part that belongs to only one event.",
    );
  },
  (i) => {
    const h = at(HABITS, i + 1);
    const kind = at(FOUR, i);
    const [a, b, both] = search(6315, i, (r) => {
      const n = [r.int(5, 40), r.int(5, 40), r.int(5, 40)];
      const first = n[2] > n[0];
      const second = n[2] > n[1];
      const found = first ? (second ? 0 : 1) : second ? 2 : 3;
      return found === kind && n[2] !== n[0] && n[2] !== n[1] && n[0] !== n[1] && n;
    });
    const none = 5 + ((7 * i) % 23);
    return q(
      `A Venn diagram for ${a + b + both + none} ${h[0]} has the circles ${h[3]} and ${h[4]}. ${h[3]} means “${h[1]}”. ${h[4]} means “${h[2]}”. The region for ${h[3]} only contains ${a}. The region for ${h[4]} only contains ${b}. The overlap contains ${both}. A reporter makes two claims. Claim 1: More than half of the ${h[0]} in ${h[3]} are also in ${h[4]}. Claim 2: More than half of the ${h[0]} in ${h[4]} are also in ${h[3]}. ${PART}`,
      [
        [`P(${h[4]} | ${h[3]})`, both / (a + both)],
        [`P(${h[3]} | ${h[4]})`, both / (b + both)],
        pick("Which claims are true?", CLAIMS, CLAIMS[kind]),
      ],
      "Each claim is about a different circle. Find the total of that circle. Then compare the overlap with this total.",
    );
  },
);

// ---------- 632: independence from two-way tables ----------

/** [all, group 1, group 2, action, event A, event B] */
const GROUPS = [
  [
    "students",
    "in-state students",
    "out-of-state students",
    "visit home more than 4 times",
    "the student is an in-state student",
    "the student visits home more than 4 times",
  ],
  [
    "students",
    "students in Class 1",
    "students in Class 2",
    "walk to school",
    "the student is in Class 1",
    "the student walks to school",
  ],
  [
    "visitors",
    "adults",
    "children",
    "prefer 3-D films",
    "the visitor is an adult",
    "the visitor prefers 3-D films",
  ],
  [
    "shoppers",
    "shoppers with a phone",
    "shoppers without a phone",
    "own a tablet",
    "the shopper has a phone",
    "the shopper owns a tablet",
  ],
  [
    "drivers",
    "drivers with a job",
    "drivers without a job",
    "own a car",
    "the driver has a job",
    "the driver owns a car",
  ],
  [
    "students",
    "students with complete homework",
    "students with incomplete homework",
    "pass the test",
    "the student has complete homework",
    "the student passes the test",
  ],
  [
    "voters",
    "voters younger than 40",
    "voters aged 40 or older",
    "vote for the plan",
    "the voter is younger than 40",
    "the voter votes for the plan",
  ],
];
const VERDICTS = [
  "Independent",
  "Dependent: B is more likely when A occurs",
  "Dependent: B is less likely when A occurs",
];
const eventText = (g: string[]) => `Event A is “${g[4]}”. Event B is “${g[5]}”.`;
/** Two groups and their counts. The shares are equal, or the first is larger or smaller. */
const twoGroups = (salt: number, i: number, kind: number, low: number, high: number, size = 1) =>
  search(salt, i, (r) => {
    const parts = r.int(3, 12);
    const top = r.int(1, parts - 1);
    const [m, n] = [r.int(low, high), r.int(low, high)];
    if (gcd(top, parts) > 1 || m === n) return false;
    const [a1, a2, c1] = [parts * m * size, parts * n * size, top * m * size];
    const shift = kind === 0 ? 0 : (kind === 1 ? -1 : 1) * r.int(1, Math.floor(a2 / 3));
    const c2 = top * n * size + shift;
    const gap = Math.abs(c1 / a1 - (c1 + c2) / (a1 + a2));
    if (c1 < 2 || c1 > a1 - 2 || c2 < 2 || c2 > a2 - 2 || (kind && gap < 0.03)) return false;
    return { a1, a2, c1, c2, total: a1 + a2, share: (c1 + c2) / (a1 + a2) };
  });
const independence = rotate(
  (i) => {
    const kind = at(THREE, i);
    const g = at(GROUPS, i);
    const t = search(6321, i, (r) => {
      const v = twoGroups(6322, i * 1000 + r.int(0, 999), kind, 8, 40, 2);
      return clear(v.share, 3) && clear(v.c1 / v.a1, 3) && v;
    });
    return q(
      `Of ${t.total} ${g[0]}, ${t.a1} are ${g[1]}. Of these, ${t.c1} ${g[3]}. The other ${t.a2} are ${g[2]}. Of these, ${t.c2} ${g[3]}. ${eventText(g)} Make a two-way table with totals. Use the exact values to decide if A and B are independent in this data.`,
      [
        [`Number of all ${g[0]} who ${g[3]}`, t.c1 + t.c2],
        ["P(B), to the nearest thousandth", round(t.share, 3)],
        ["P(B | A), to the nearest thousandth", round(t.c1 / t.a1, 3)],
        pick("Conclusion", VERDICTS, VERDICTS[kind]),
      ],
      "Find the total of the column for event B. Compare the share of B in the full table with the share of B in the row for A.",
    );
  },
  (i) => {
    const kind = at(THREE, i + 1);
    const g = at(GROUPS, i + 2);
    const t = twoGroups(6323, i, kind, 1, 6);
    return q(
      `A two-way table shows ${t.total} ${g[0]}. There are ${t.a1} ${g[1]}. The others are ${g[2]}. In total, ${t.c1 + t.c2} of the ${g[0]} ${g[3]}. The table shows that ${t.a1 - t.c1} of the ${g[1]} do not ${g[3]}. ${eventText(g)} Complete the table. Then test A and B for independence. ${PART}`,
      [
        ["Number in the cell for A and B", t.c1],
        ["P(B | A)", t.c1 / t.a1],
        ["P(B)", t.share],
        pick("Conclusion", VERDICTS, VERDICTS[kind]),
      ],
      "Subtract in the row for A to find the missing cell. Then use the row total and the grand total as two different denominators.",
    );
  },
  (i) => {
    const kind = at(THREE, i + 5);
    const g = at(GROUPS, i + 4);
    const [ab, a, b] = search(6324, i, (r) => {
      const [A, B, both] = [5 * r.int(4, 16), 5 * r.int(3, 16), r.int(4, 70)];
      const gap = both / A - B / 100;
      const found = Math.abs(gap) < 1e-9 ? 0 : gap > 0 ? 1 : 2;
      if (found !== kind || (kind && Math.abs(gap) < 0.04)) return false;
      if (both > Math.min(A, B) - 3 || A + B - both > 97) return false;
      return clear((100 * both) / A, 1) && [both, A - both, B - both];
    });
    return q(
      `A relative frequency table shows percents of all ${g[0]} in a survey. ${ab}% are ${g[1]} who ${g[3]}. ${a}% are ${g[1]} who do not ${g[3]}. ${b}% are ${g[2]} who ${g[3]}. ${100 - ab - a - b}% are ${g[2]} who do not ${g[3]}. ${eventText(g)}`,
      [
        ["P(A), in percent", ab + a],
        ["P(B), in percent", ab + b],
        ["P(B | A), in percent, to the nearest tenth", round((100 * ab) / (ab + a), 1)],
        pick("Conclusion", VERDICTS, VERDICTS[kind]),
      ],
      "Add the two cells of a row or of a column to find its total. The condition changes the denominator from 100% to the total for A.",
    );
  },
  (i) => {
    const kind = at(THREE, i + 3);
    const g = at(GROUPS, i + 6);
    const t = twoGroups(6325, i, kind, 1, 7);
    return q(
      `A survey includes ${t.a1} ${g[1]} and ${t.a2} ${g[2]}. Of the ${g[1]}, ${t.c1} ${g[3]}. ${eventText(g)} First find the number of ${g[2]} who must ${g[3]} if A and B are independent. The real number is ${t.c2}. Use it to complete the two-way table and to test the real data. ${PART}`,
      [
        [`Number of ${g[2]} for independent events`, (t.c1 * t.a2) / t.a1],
        ["P(B) for the real data", t.share],
        pick("Conclusion for the real data", VERDICTS, VERDICTS[kind]),
      ],
      "For independent events, the two groups have the same share for event B. Write this as two equal ratios.",
    );
  },
);

// ---------- 639: compare functions in different representations ----------

const WHICH = ["Function f", "Function g", "They are equal"];
const which = (label: string, f: number, g: number): Field => [
  label,
  WHICH[Math.abs(f - g) < 1e-9 ? 2 : f > g ? 0 : 1],
  WHICH,
];
/** 0 when f is greater, 1 when g is greater, 2 when they are equal. */
const order = (f: number, g: number) => (Math.abs(f - g) < 1e-9 ? 2 : f > g ? 0 : 1);
const STORIES = [
  ["Tank", "liters of water", "minute", "L"],
  ["Account", "dollars", "week", "dollars"],
  ["Candle", "millimeters of height", "hour", "mm"],
  ["Shelf", "books", "day", "books"],
  ["Truck", "kilograms of sand", "trip", "kg"],
];
const compareFunctions = rotate(
  (i) => {
    const up = i % 2 === 0 ? 1 : -1;
    const [speed, start] = [at(THREE, i), at(THREE, i + 4)];
    const [m, n, b, c, k, x] = search(6391, i, (r) => {
      const v = [r.int(1, 6), r.int(1, 6), r.int(-8, 9), r.int(-8, 9), r.int(2, 4), r.int(2, 5)];
      if (r.int(0, 1)) [v[0], v[1]] = [v[0] / 2, v[1] / 2];
      if (!isWhole(v[0] * v[4]) || !isWhole(v[1] * v[5]) || !v[2] || !v[3]) return false;
      return order(v[0], v[1]) === speed && order(v[2], v[3]) === start && v;
    });
    // −kmx + ky = kb, with a positive first coefficient.
    const s = -up;
    const line: Line = s > 0 ? [k * m, k, k * b] : [k * m, -k, -k * b];
    return q(
      `The equation ${standard(line)} gives the linear function y = f(x). The graph of the linear function g goes through ${pt(0, c)} and ${pt(x, c + up * n * x)}. Compare the two functions. ${FRACTION}`,
      [
        ["Slope of f", up * m],
        ["y-intercept of f", b],
        ["Slope of g", up * n],
        which(`Which function ${up > 0 ? "increases" : "decreases"} faster?`, m, n),
        which("Which function has the greater y-intercept?", b, c),
      ],
      "Solve the equation of f for y. Use the two points of g to find its slope. Then compare the two rates.",
    );
  },
  (i) => {
    const [name, unit, time, short] = at(STORIES, i);
    const falls = name === "Candle" || i % 4 === 1;
    const later = at(THREE, i + 2);
    const [f0, m, g0, n, step, t] = search(6392, i, (r) => {
      const v = [r.int(4, 60), r.int(2, 9), r.int(4, 60), r.int(2, 9), r.int(2, 4), r.int(5, 11)];
      if (falls) [v[0], v[1], v[2], v[3]] = [v[0] + 90, -v[1], v[2] + 90, -v[3]];
      const last = v[5];
      if (v[1] === v[3] || v[0] === v[2] || last % v[4] === 0) return false;
      const ends = [v[0] + v[1] * last, v[2] + v[3] * last];
      return Math.min(...ends) > 0 && order(ends[0], ends[1]) === later && v;
    });
    const f = f0 + m * t;
    const g = g0 + n * t;
    const names = [`${name} A`, `${name} B`, "They are equal"];
    const rows = [0, 1, 2, 3].map((k) => `${k * step} → ${g0 + n * k * step}`).join(", ");
    return q(
      `${name} A starts with ${f0} ${unit}. It ${m < 0 ? "loses" : "gets"} ${Math.abs(m)} ${short} each ${time}. For ${name} B, a table shows the number of ${time}s → the number of ${unit}: ${rows}. The function for B is linear. Compare the two functions.`,
      [
        [`Rate of change for B, in ${short} per ${time}`, n],
        [`Value for A after ${t} ${time}s, in ${short}`, f],
        [`Value for B after ${t} ${time}s, in ${short}`, g],
        pick(`Which has the greater value after ${t} ${time}s?`, names, names[later]),
        pick("Which has the greater value at the start?", names, names[order(f0, g0)]),
      ],
      `Divide the change in the output by the change in the input of the table. Then use the start value and the rate for each ${name.toLowerCase()}.`,
    );
  },
  (i) => {
    const kind = at(THREE, i + 7);
    const slopes = at(THREE, i);
    const [top, bottom, b, m, c, k] = search(6393, i, (r) => {
      const v = [r.int(-4, 4), r.int(1, 3), r.int(-4, 5), r.int(-8, 8) / 2, r.int(-9, 9), 0];
      v[5] = v[1] * r.int(3, 6);
      const n = v[0] / v[1];
      if (!v[0] || !v[3] || gcd(v[0], v[1]) > 1 || !isWhole(v[3] * v[5]) || !v[4]) return false;
      if (v[2] === v[4]) return false;
      const ends = [-1, 1].map((e) => n * e * v[1] + v[2]);
      if (Math.max(...ends.map(Math.abs)) > 6 || order(v[3], n) !== slopes) return false;
      return order(v[3] * v[5] + v[4], n * v[5] + v[2]) === kind && v;
    });
    const n = top / bottom;
    const g = (x: number) => tidy(n * x + b);
    const reach = bottom === 1 ? 2 : bottom;
    const ends = [-reach, reach];
    const table = i % 2 === 0;
    const f = (x: number) => tidy(m * x + c);
    const given = table
      ? `The linear function f has the values f(0) = ${num(f(0))}, f(2) = ${num(f(2))} and f(4) = ${num(f(4))}.`
      : `The function f is f(x) = ${sum([m, "x"], [c, ""])}.`;
    return q(
      `${given} The graph shows the linear function g. Compare the two functions. ${FRACTION}`,
      [
        ["Slope of g", n],
        [`f(${k})`, f(k)],
        [`g(${k})`, g(k)],
        which(`Which function has the greater value at x = ${k}?`, f(k), g(k)),
        which("Which function has the greater slope?", m, n),
      ],
      "Find two grid points on the graph of g. Count the rise and the run between them. Then continue the line with the same rate.",
      {
        kind: "curve",
        points: ends.map((x): Point => [x, g(x)]),
        description: `The graph of g is a straight line through ${pt(ends[0], g(ends[0]))}, ${pt(0, b)} and ${pt(ends[1], g(ends[1]))}. The line continues beyond the window.`,
      },
    );
  },
  (i) => {
    const s = i % 2 === 0 ? 1 : -1;
    const [extreme, start] = [at(THREE, i + 1), at(THREE, i + 6)];
    const [h, w, top, M, Y] = search(6394, i, (r) => {
      const v = [r.int(-2, 2), r.int(1, 4), r.int(2, 8), r.int(1, 12), r.int(-9, 9)];
      const y0 = (v[2] * (v[1] ** 2 - v[0] ** 2)) / v[1] ** 2;
      if (!isWhole(y0) || v[0] === 0 || y0 === 0 || Math.abs(y0) > 6 || v[4] >= v[3]) return false;
      // Without this rule, the greater x-intercept is 3 in most of the questions.
      if ((v[0] + v[1] === 3) !== (i % 3 === 0)) return false;
      const found = [order(s * v[2], s * v[3]), order(s * y0, s * v[4])];
      return found[0] === extreme && found[1] === start && v;
    });
    const f = (x: number) => tidy(s * top * (1 - ((x - h) / w) ** 2));
    const word = s > 0 ? "maximum" : "minimum";
    const marks = [...new Set([h - w, 0, h, h + w])].sort((a, b) => a - b);
    const edge = Math.min(w * 1.25, w + 0.6);
    return q(
      `The graph shows the function f. The function g is given in words: The graph of g ${s > 0 ? "rises" : "falls"} until x = ${num(h === -1 ? 1 : h + 1)}. There it has its ${word}, ${num(s * M)}. Then it ${s > 0 ? "falls" : "rises"}. It crosses the y-axis at y = ${num(s * Y)}. Compare the key features of the two functions.`,
      [
        [`${s > 0 ? "Maximum" : "Minimum"} value of f`, s * top],
        ["y-intercept of f", f(0)],
        ["Greater x-intercept of f", h + w],
        which(`Which function has the greater ${word}?`, s * top, s * M),
        which("Which function has the greater y-intercept?", f(0), s * Y),
      ],
      "Find where the graph of f turns and where it crosses each axis. Compare each height with the height in the words for g.",
      {
        kind: "curve",
        points: samples(h - edge, h + edge, 60, f),
        description: `The graph of f is a curve that opens ${s > 0 ? "down" : "up"}. It goes through ${marks.map((x) => pt(x, f(x))).join(", ")}. The two arms continue beyond the window.`,
      },
    );
  },
);

// ---------- 640: graph a line in three ways ----------

const LINE_CHECK = [
  "The drawn line is correct",
  "Only the slope of the drawn line is wrong",
  "Only the y-intercept of the drawn line is wrong",
  "The slope and the y-intercept of the drawn line are wrong",
];
const oneSlope = (r: Roll): [number, number] | false => {
  const v: [number, number] = [r.int(-5, 5), r.int(1, 4)];
  return v[0] !== 0 && gcd(v[0], v[1]) === 1 && v;
};
/** The line y = (top/bottom)x + b in standard form with a positive first coefficient. */
const toStandard = (top: number, bottom: number, b: number, k = 1): Line =>
  top > 0 ? [k * top, -k * bottom, -k * bottom * b] : [-k * top, k * bottom, k * bottom * b];
const lineGraphs = rotate(
  (i) => {
    const [top, bottom, b] = search(6401, i, (r) => {
      const s = oneSlope(r);
      const v = r.int(-7, 7);
      return s && v !== 0 && Math.abs(s[0]) + Math.abs(v) < 11 && [...s, v];
    });
    const xs = [-1, 0, 1, 2].map((k) => k * bottom);
    const f = (x: number) => tidy((top / bottom) * x + b);
    return q(
      `Graph y = ${slopeForm(top, bottom, b)} with a table. Find y for each x-value. The diagram shows the points that you enter. Check that they are on one straight line. Then find where the line crosses the x-axis. ${FRACTION}`,
      [
        ...xs.map((x): Field => [`y for x = ${num(x)}`, f(x)]),
        ["x-intercept of the line", tidy((-b * bottom) / top)],
      ],
      "Put each x-value in the equation. The y-value is 0 at the point on the x-axis.",
      graphInputs(xs, xs.map(f), "The points of your table."),
    );
  },
  (i) => {
    const [p, r2, c, x] = search(6402, i, (r) => {
      const v = [r.int(1, 9), r.int(-9, 9), r.int(-45, 45), 0];
      if (!v[1] || !v[2] || Math.abs(v[1]) === v[0] || gcd(v[0], v[1]) > 1) return false;
      if (!isWhole((2 * v[2]) / v[0]) || !isWhole((2 * v[2]) / v[1])) return false;
      v[3] = r.of([-6, -4, -3, -2, 2, 3, 4, 6]);
      const y = (v[2] - v[0] * v[3]) / v[1];
      return isWhole(y) && y !== 0 && Math.abs(y) < 15 && Math.abs(v[2] / v[0]) < 16 && v;
    });
    return q(
      `Graph ${standard([p, r2, c])} with the intercepts. Mark the two intercepts and draw the line. Then use a third point to check your graph. ${FRACTION}`,
      [
        ["x-intercept", c / p],
        ["y-intercept", c / r2],
        [`y-value of the point on the line with x = ${num(x)}`, tidy((c - p * x) / r2)],
      ],
      "On each axis, one of the two coordinates is 0. Put 0 in the equation for that variable.",
    );
  },
  (i) => {
    const [top, bottom, b, k] = search(6403, i, (r) => {
      const s = oneSlope(r);
      return s && [...s, r.int(-8, 8), r.int(2, 3)];
    });
    return q(
      `Graph y = ${slopeForm(top, bottom, b)} with its slope and its y-intercept. Start at the point on the y-axis. Use the slope to find points to the right and to the left.`,
      [
        ["y-value of the start point on the y-axis", b],
        [`y-value of the point at x = ${bottom}`, b + top],
        [`y-value of the point at x = ${num(-bottom)}`, b - top],
        [`y-value of the point at x = ${k * bottom}`, b + k * top],
      ],
      "Read the y-intercept from the equation. The sign of the slope tells you if the line rises or falls when you move to the right.",
    );
  },
  (i) => {
    const [top, bottom, b, k] = search(6404, i, (r) => {
      const s = oneSlope(r);
      return s && [...s, r.of([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]), r.int(1, 3)];
    });
    const x = bottom * (i % 2 ? 2 : -1);
    return q(
      `You want to graph ${standard(toStandard(top, bottom, b, k))} with the slope and the y-intercept. First write the equation in the form y = mx + b. Then find one more point of the line. ${FRACTION}`,
      [
        ["Slope m", top / bottom],
        ["y-intercept b", b],
        [`y-value of the point at x = ${num(x)}`, tidy((top / bottom) * x + b)],
      ],
      "Move the x-term to the other side. Then divide each term by the coefficient of y.",
    );
  },
  (i) => {
    const kind = at(FOUR, i);
    const [top, bottom, b, wrong, c] = search(6405, i, (r) => {
      const s = oneSlope(r);
      const v = [r.int(-4, 4), r.of([-1, 1, 2, -2]), r.int(-4, 4)];
      if (!s || Math.abs(s[0]) > 3 || !v[0]) return false;
      const drawn = kind === 1 || kind === 3 ? (v[1] === -1 ? -s[0] : s[0] + v[1]) : s[0];
      const start = kind > 1 ? v[2] : v[0];
      if (!drawn || (kind % 2 && drawn === s[0]) || (kind > 1 && start === v[0])) return false;
      const reach = s[1] === 1 ? 2 : s[1];
      if (Math.abs((drawn / s[1]) * reach) + Math.abs(start) > 8) return false;
      return [...s, v[0], drawn, start];
    });
    const reach = bottom === 1 ? 2 : bottom;
    const g = (x: number) => tidy((wrong / bottom) * x + c);
    return q(
      `A student graphs ${i % 2 ? `y = ${slopeForm(top, bottom, b)}` : standard(toStandard(top, bottom, b, 1 + (i % 3)))}. The diagram shows the line of the student. Find the correct intercepts. Then check the drawn line. ${FRACTION}`,
      [
        ["Correct y-intercept", b],
        ["Correct x-intercept", tidy((-b * bottom) / top)],
        pick("Result of the check", LINE_CHECK, LINE_CHECK[kind]),
      ],
      "Find the slope and the y-intercept from the equation. Then read the slope and the y-intercept of the drawn line.",
      {
        kind: "curve",
        points: [-reach, reach].map((x): Point => [x, g(x)]),
        description: `A straight line through ${pt(-reach, g(-reach))}, ${pt(0, c)} and ${pt(reach, g(reach))}. The line continues beyond the window.`,
      },
    );
  },
);

// ---------- 646: transformations in real situations ----------

/** Four descriptions. Two parts of the correct one are changed in each way. */
const describe = (a: number, h: number, k: number, first: number, second: number): Field => {
  const text = (mask: number) => {
    const [flipA, flipH, flipK, flipS] = [1, 2, 4, 8].map((bit) => (mask & bit) > 0);
    const size = Math.abs(a);
    const parts = [
      ...(a < 0 !== flipS ? ["reflection in the x-axis"] : []),
      ...(size === 1
        ? []
        : [`vertical ${size > 1 !== flipA ? "stretch" : "compression"} with factor ${num(size)}`]),
      ...(h ? [`${h > 0 !== flipH ? "right" : "left"} ${num(Math.abs(h))}`] : []),
      ...(k ? [`${k > 0 !== flipK ? "up" : "down"} ${num(Math.abs(k))}`] : []),
    ].join(", ");
    return parts[0].toUpperCase() + parts.slice(1);
  };
  const options = [0, first, second, first | second].map(text);
  return sorted("Change from the parent graph to this graph", options, options[0]);
};
const PLACES = [
  ["A delivery costs", "a depot"],
  ["A drone flight costs", "a base"],
  ["A repair visit costs", "a workshop"],
  ["A taxi trip costs", "a station"],
  ["A tow truck costs", "a garage"],
];
/** [text, unit, unit of time] */
const DIPS = [
  ["The temperature outside is", "°C", "hours"],
  ["The water level in a lock, compared with the sea, is", "meters", "hours"],
  ["The height of a drone, compared with the roof of a house, is", "meters", "minutes"],
  ["The temperature in a cold room is", "°C", "hours"],
];
/** [text, unit, place of x = 0], first with a highest point, then with a lowest point */
const ARCHES = [
  ["The height of a ball is", "meters", "meters from the thrower"],
  ["The height of a bridge cable is", "feet", "feet to the right of a post"],
  ["The height of a water jet is", "feet", "feet from the nozzle"],
  ["The height of a skate ramp is", "feet", "feet to the right of a wall"],
  ["The height of an arch is", "meters", "meters from the left wall"],
  ["The height of a hanging chain is", "meters", "meters to the right of a post"],
];
const WIDTHS = ["Narrower", "Wider", "Equally wide"];
const RATES = [0.25, 0.4, 0.5, 0.6, 0.75, 0.8, 1, 1.2, 1.25, 1.5, 2, 2.5, 3];
const transformations = rotate(
  (i) => {
    const [who, where] = at(PLACES, i);
    const kind = at(THREE, i);
    const [a, k, x] = search(6461, i, (r) => {
      const v = [r.of(RATES), r.int(4, 40), -r.int(3, 24)];
      const found = v[0] === 1 ? 2 : v[0] < 1 ? 1 : 0;
      return found === kind && isWhole(v[0] * v[2] * 2) && v;
    });
    return q(
      `${who} C(x) = ${moved(a, 0, k)} dollars. The customer is x miles from ${where}. A positive x is east and a negative x is west. The parent function is y = |x|. Compare the graph of C with the parent graph. Then use the model.`,
      [
        pick("V-shape of C, compared with the parent graph", WIDTHS, WIDTHS[kind]),
        ["Charge that does not depend on the distance, in dollars", k],
        ["Charge for each mile, in dollars", a],
        [`Cost for x = ${num(x)}, in dollars`, tidy(a * Math.abs(x) + k)],
      ],
      "Compare C(x) with a|x| + k. The factor changes each distance from the x-axis. The added number moves the graph.",
    );
  },
  (i) => {
    const [who, unit, time] = at(DIPS, i);
    const [a, h, k, t] = search(6462, i, (r) => {
      const v = [r.of([0.5, 1.5, 2, 2.5, 3, 4]), r.int(-7, 7), r.int(-9, 9), r.int(-9, 10)];
      if (!v[1] || !v[2] || !v[3]) return false;
      return v[3] !== v[1] && isWhole(2 * v[0] * (v[3] - v[1])) && v;
    });
    const pair = at(
      [
        [1, 2],
        [2, 4],
        [1, 4],
      ],
      i,
    );
    return q(
      `${who} f(x) = ${moved(a, h, k)} ${unit} when the time is x ${time} after noon. A negative x is a time before noon. The parent function is y = |x|. Use the transformations to find the lowest point of the graph. Then use the model.`,
      [
        [`x-value of the lowest point, in ${time}`, h],
        [`Lowest value, in ${unit}`, k],
        [`Value at x = ${num(t)}, in ${unit}`, tidy(a * Math.abs(t - h) + k)],
        describe(a, h, k, pair[0], pair[1]),
      ],
      "The vertex of the parent graph is (0, 0). Find where the horizontal and the vertical shift move this vertex.",
    );
  },
  (i) => {
    const [who, unit, place] = at(ARCHES, i);
    const up = i % 2 === 1;
    const [a, h, k, x] = search(6463, i, (r) => {
      const v = up
        ? [r.of([0.25, 0.5, 1.5, 2, 3]), r.int(-8, 8), r.int(2, 20), r.int(-9, 12)]
        : [-r.of([0.25, 0.5, 1.25, 1.5, 2, 3]), r.int(1, 8), r.int(3, 60), r.int(1, 14)];
      const y = v[0] * (v[3] - v[1]) ** 2 + v[2];
      const start = v[0] * v[1] ** 2 + v[2];
      return v[1] !== 0 && v[3] !== v[1] && y >= 0 && y < 80 && start >= 0 && v;
    });
    const end = up ? "lowest" : "highest";
    const pair = at(
      [
        [8, 1],
        [1, 2],
        [2, 8],
        [8, 4],
      ],
      i,
    );
    return q(
      `${who} f(x) = ${moved(a, h, k, true)} ${unit} at a horizontal distance of x ${place}. The parent function is y = x². Use the transformations to find the ${end} point. Then use the model.`,
      [
        [`Height of the ${end} point, in ${unit}`, k],
        [`Value of x at the ${end} point`, h],
        [`Height at x = ${num(x)}, in ${unit}`, tidy(a * (x - h) ** 2 + k)],
        describe(a, h, k, pair[0], pair[1]),
      ],
      "The vertex of the parent graph is (0, 0). The numbers inside and outside the square move it. The sign of the factor tells you which way the graph opens.",
    );
  },
  (i) => {
    const square = i % 2 === 1;
    const [a, h, k, x] = search(6464, i, (r) => {
      const v = square
        ? [-r.of([0.5, 1, 1.5, 2, 2.5, 3, 4, 5]), r.int(2, 9), 0, r.int(1, 14)]
        : [-r.of([0.25, 0.4, 0.5, 0.75, 1.5]), r.int(4, 12), r.int(5, 16), r.int(1, 20)];
      if (square) v[2] = -v[0] * v[1] ** 2;
      const y = v[0] * (square ? (v[3] - v[1]) ** 2 : Math.abs(v[3] - v[1])) + v[2];
      return v[3] !== v[1] && y > 0 && v[0] * v[1] + v[2] > 0 && isWhole(20 * y) && v;
    });
    const y = tidy(a * (square ? (x - h) ** 2 : Math.abs(x - h)) + k);
    return q(
      square
        ? `A model rocket starts on the ground at x = 0 seconds. It is highest after ${several(h, "second")}. Its greatest height is ${num(k)} meters. Its graph is a transformation of y = x². Write the model y = a(x − h)² + k. ${FRACTION}`
        : `The top of a roof is ${k} feet high. It is ${h} feet to the right of the left wall. The left wall is at x = 0. On each side of the top, the roof goes down ${num(-a)} feet for each horizontal foot. The graph of the roof is a transformation of y = |x|. Write the model y = a|x − h| + k. ${FRACTION}`,
      [
        ["Value of a", a],
        ["Value of h", h],
        ["Value of k", k],
        [
          square
            ? `Height after ${several(x, "second")}, in meters`
            : `Height at x = ${x}, in feet`,
          y,
        ],
      ],
      "The highest point is the vertex of the graph. Use its two coordinates first. Then find the factor and its sign.",
    );
  },
  (i) => {
    const [who, where] = at(PLACES, i + 2);
    const [a, h, k, move, more, times, x] = search(6465, i, (r) => {
      const v = [r.of([0.5, 1, 1.5, 2, 2.5]), r.int(-4, 6), r.int(8, 30)];
      const w = [r.of([-6, -5, -4, -3, 2, 3, 4, 5, 7]), r.of([-4, -3, -2, 3, 5, 6]), r.int(2, 3)];
      const all = [...v, ...w, r.int(-9, 12)];
      return all[6] !== all[1] + all[3] && all[1] !== 0 && all;
    });
    const [A, H, K] = [a * times, h + move, k + more];
    return q(
      `${who} C(x) = ${moved(a, h, k)} dollars. Here x is the position of the customer on a straight road, in miles. East is the positive direction. The vertex of the graph is at the position of ${where}. The company makes three changes. It moves ${where.replace(/^an? /, "the ")} ${Math.abs(move)} miles ${move > 0 ? "east" : "west"}. The charge for each mile becomes ${times} times as large. The fixed charge goes ${more > 0 ? "up" : "down"} by ${usd(Math.abs(more))}. Write the new model N(x) = a|x − h| + k.`,
      [
        ["New value of a", A],
        ["New value of h", H],
        ["New value of k", K],
        [`N(${num(x)}), in dollars`, tidy(A * Math.abs(x - H) + K)],
      ],
      "Decide which number of the model gives the position, which gives the charge for each mile and which gives the fixed charge.",
    );
  },
);

// ---------- 647: equations with no solution or infinitely many solutions ----------

const SETS = ["No solution", "Exactly one solution", "All real numbers"];
const EQUATION_FORMS = 4;
/** An equation whose sides are Ax + B and Cx + D. The left side has parentheses. */
const special = (salt: number, i: number, kind: number, form: number) =>
  search(salt, i, (r) => {
    const [p, m, n, s] = [r.int(2, 7), r.int(1, 5), r.int(-8, 8), r.int(-9, 9)];
    if (!n || !s) return false;
    let left: string, A: number, B: number;
    if (form === 0) {
      [A, B] = [p * m, p * n + s];
      left = `${p}(${sum([m, "x"], [n, ""])})${s < 0 ? " − " : " + "}${Math.abs(s)}`;
    } else if (form === 1) {
      [A, B] = [p * m + s, p * n];
      left = `${p}(${sum([m, "x"], [n, ""])})${s < 0 ? " − " : " + "}${Math.abs(s) === 1 ? "" : Math.abs(s)}x`;
    } else if (form === 2) {
      const t = r.int(2, 5);
      [A, B] = [p * m - t, p * n - t * s];
      left = `${p}(${sum([m, "x"], [n, ""])}) − ${t}(${sum([1, "x"], [s, ""])})`;
    } else {
      const t = r.int(1, p - 1);
      if (gcd(t, p) > 1) return false;
      [A, B] = [t * m, t * n + s];
      left = `(${t}/${p})(${sum([p * m, "x"], [p * n, ""])})${s < 0 ? " − " : " + "}${Math.abs(s)}`;
    }
    const C = kind === 1 ? A + r.of([-3, -2, -1, 1, 2, 3]) : A;
    const D = kind === 2 ? B : B + r.of([-5, -4, -3, -2, 2, 3, 4, 5]);
    if (!A || !C || !B || !D) return false;
    // The right side also needs work in half of the equations.
    const g = gcd(C, D);
    const split = r.int(0, 1) === 1;
    const e = r.int(1, 6);
    const right =
      g > 1 && split
        ? `${g}(${sum([C / g, "x"], [D / g, ""])})`
        : split && C - e
          ? `${sum([C - e, "x"], [D, ""])} + ${e === 1 ? "" : e}x`
          : sum([C, "x"], [D, ""]);
    if (left === right) return false;
    return { text: `${left} = ${right}`, A, B, C, D };
  });
const specialEquations = rotate(
  (i) => {
    const kind = at(THREE, i);
    const e = special(6471, i, kind, i % EQUATION_FORMS);
    return q(
      `Classify the solution set of ${e.text}. First write the left side as Ax + B and the right side as Cx + D.`,
      [["A", e.A], ["B", e.B], ["C", e.C], ["D", e.D], pick("Solution set", SETS, SETS[kind])],
      "Remove the parentheses and combine like terms on each side. Then move the variable terms to one side and look at the result.",
    );
  },
  (i) => {
    const kinds = [at(THREE, i), at(THREE, i + 3 + Math.floor(i / 9))];
    const [a, b] = kinds.map((k, j) => special(6472 + j, i, k, (i + 1 + 2 * j) % EQUATION_FORMS));
    return q(
      `Classify the solution sets of two equations. Equation 1: ${a.text}. Equation 2: ${b.text}. Simplify each side before you decide.`,
      [
        pick("Solution set of equation 1", SETS, SETS[kinds[0]]),
        pick("Solution set of equation 2", SETS, SETS[kinds[1]]),
      ],
      "Subtract the variable terms from the two sides. If no variable is left, decide if the remaining statement is true or false.",
    );
  },
  (i) => {
    const kind = at(THREE, i + 4);
    const [p, m, n, s, c, d, e, f] = search(6474, i, (r) => {
      const v = [r.int(2, 8), r.int(1, 6), r.int(-7, 7), r.int(-9, 9)];
      if (!v[2] || !v[3]) return false;
      const [C, D] = [v[0] * v[1], v[0] * v[2] + v[3]];
      const w = [
        kind === 1 ? C + r.of([-2, -1, 1, 2]) : C,
        kind === 2 ? D : D + r.of([-4, -3, -1, 1, 3, 4]),
      ];
      const [x, y] = [r.int(2, 7), r.int(2, 9)];
      if (w[0] === x || w[1] === y || !w[0] || !w[1] || !D) return false;
      return [...v, ...w, x, y];
    });
    const left = `${p}(${sum([m, "x"], [n, ""])})${s < 0 ? " − " : " + "}${Math.abs(s)}`;
    return q(
      `Look at the equation ${left} = cx + d. Find the values of c and d that make each real number a solution. Then use the expression ${sum([c - e, "x"], [d - f, ""])} + ${e}x + ${f} as the right side. Classify the solution set of this equation.`,
      [
        ["Value of c for all real numbers", p * m],
        ["Value of d for all real numbers", p * n + s],
        pick("Solution set with the given right side", SETS, SETS[kind]),
      ],
      "Simplify the left side. For all real numbers, the two sides must be the same expression.",
    );
  },
);

// ---------- 648: linear inequalities in context ----------

const BUDGETS = [
  ["A printer charges", "sign"],
  ["A furniture store charges", "chair"],
  ["A bakery charges", "cake"],
  ["A gift shop charges", "basket"],
  ["A studio charges", "photo"],
  ["A flower shop charges", "vase"],
];
const EARNERS = [
  ["Manuel", "page", "month"],
  ["Aisha", "lesson", "week"],
  ["Tomas", "repair", "month"],
  ["Priya", "drawing", "month"],
  ["Ben", "delivery", "week"],
];
const PLANS = [
  ["gym", "visit"],
  ["phone service", "gigabyte"],
  ["bicycle rental", "hour"],
  ["music service", "download"],
  ["tool rental", "day"],
];
const DRAINS = [
  ["A tank contains", "liters of water", "It loses", "liters each minute", "minutes"],
  ["A phone battery has", "percent of its charge", "It loses", "percent each hour", "hours"],
  ["A candle is", "millimeters high", "It loses", "millimeters each hour", "hours"],
  ["A store has", "kilograms of rice", "It sells", "kilograms each day", "days"],
];
/** The four combinations of the fixed number, the rate and the symbol. */
const inequalityChoice = (fixed: number, rate: number, limit: number, n: string, sign: string) => {
  const text = (a: number, b: number, s: string) => `${num(a)} + ${num(b)}${n} ${s} ${num(limit)}`;
  const options = [
    text(fixed, rate, "≤"),
    text(rate, fixed, "≥"),
    text(rate, fixed, "≤"),
    text(fixed, rate, "≥"),
  ];
  const start = (fixed + rate) % 4;
  return pick(
    "Inequality for the situation",
    options.map((_, i) => at(options, i + start)),
    text(fixed, rate, sign),
  );
};
const RANGES = [
  "The end value and all smaller times",
  "Only times smaller than the end value",
  "The end value and all greater times",
  "Only times greater than the end value",
];
const ineqContext = rotate(
  (i) => {
    const [who, item] = at(BUDGETS, i);
    const [fixed, rate, budget] = search(6481, i, (r) => {
      const v = [r.int(6, 45), r.int(2, 14), r.int(50, 240)];
      const n = (v[2] - v[0]) / v[1];
      return n > 4 && v[0] !== v[1] && (i % 3 === 0 ? isWhole(n) : !isWhole(n)) && v;
    });
    const buys = at(TWO, i) === 0;
    const exact = (budget - fixed) / rate;
    const n = buys ? Math.floor(exact + 1e-9) : Math.ceil(exact - 1e-9);
    const cost = fixed + rate * n;
    return q(
      `${who} $${fixed} plus $${rate} for each ${item}. ${buys ? `Your budget is $${budget}.` : `Delivery is free for a total cost of at least $${budget}.`} Let n be the number of ${item}s. Write and solve an inequality for ${buys ? "the budget" : "free delivery"}. Then interpret the solution.`,
      [
        inequalityChoice(fixed, rate, budget, "n", buys ? "≤" : "≥"),
        [`${buys ? "Greatest" : "Least"} possible number of ${item}s`, n],
        buys
          ? ["Money that is left with this number, in dollars", budget - cost]
          : ["Total cost for this number, in dollars", cost],
      ],
      "Write the total cost with n. Decide if the total must be small enough or large enough. Solve the inequality. Then use only whole numbers.",
    );
  },
  (i) => {
    const [who, item, period] = at(EARNERS, i);
    const [rate, base, periods, goal] = search(6482, i, (r) => {
      const v = [r.int(6, 28), 5 * r.int(6, 40), r.int(2, 6), 10 * r.int(40, 220)];
      const n = (v[3] - v[1] * v[2]) / v[0];
      return n > 5 && n < 90 && (i % 4 === 0 ? isWhole(n) : !isWhole(n)) && v;
    });
    const fixed = base * periods;
    const more = at(TWO, i + 3) === 1;
    const exact = (goal - fixed) / rate;
    const n = more ? Math.ceil(exact - 1e-9) : Math.floor(exact + 1e-9);
    return q(
      `${who} earns $${rate} for each ${item}. ${who} also gets $${base} each ${period} for ${periods} ${period}s. ${more ? `The goal is a total of at least $${goal}.` : `The person who pays can spend at most $${goal} in total.`} Let p be the number of ${item === "delivery" ? "deliveries" : `${item}s`}. Write and solve an inequality. Then interpret the solution.`,
      [
        inequalityChoice(fixed, rate, goal, "p", more ? "≥" : "≤"),
        [`${more ? "Least" : "Greatest"} whole number p that is possible`, n],
        ["Total earnings for this number, in dollars", fixed + rate * n],
      ],
      `First find the money from all the ${period}s. Then write the total earnings and compare them with the limit.`,
    );
  },
  (i) => {
    const [place, item] = at(PLANS, i);
    const less = at(TWO, i) === 0;
    const [f1, r1, f2, r2] = search(6483, i, (r) => {
      const v = [r.int(5, 60), r.int(2, 14), r.int(5, 60), r.int(2, 14)];
      const n = (v[2] - v[0]) / (v[1] - v[3]);
      if (!Number.isFinite(n) || n < 3 || n > 30 || !isWhole(4 * n)) return false;
      return v[1] < v[3] === less && (i % 2 === 0 ? isWhole(n) : !isWhole(n)) && v;
    });
    const end = tidy((f2 - f1) / (r1 - r2));
    const first = less ? Math.floor(end) + 1 : Math.ceil(end) - 1;
    return q(
      `A ${place} has two plans. Plan A costs $${f1} plus $${r1} for each ${item}. Plan B costs $${f2} plus $${r2} for each ${item}. Write and solve an inequality to find when plan A costs less than plan B. Only whole numbers of ${item}s are possible.`,
      [
        [`Number of ${item}s at which the two costs are equal (fraction or decimal)`, end],
        pick(
          "Plan A costs less when the number is",
          ["greater than this value", "less than this value", "equal to this value"],
          less ? "greater than this value" : "less than this value",
        ),
        [
          `${less ? "Least" : "Greatest"} whole number of ${item}s for which plan A costs less`,
          first,
        ],
        [
          "Money that plan A saves at this whole number, in dollars",
          f2 + r2 * first - f1 - r1 * first,
        ],
      ],
      "Write the cost of plan A < the cost of plan B. Collect the variable terms on one side. Think about the sign when you divide.",
    );
  },
  (i) => {
    const [start, unit, change, rate, time] = at(DRAINS, i);
    const kind = at(FOUR, i);
    const [full, loss, limit] = search(6484, i, (r) => {
      const v = [r.int(60, 100), r.int(2, 9), r.int(12, 45)];
      return isWhole((2 * (v[0] - v[2])) / v[1]) && v;
    });
    const words = ["at least", "more than", "at most", "less than"][kind];
    const symbols = ["≥", ">", "≤", "<"];
    return q(
      `${start} ${full} ${unit}. ${change} ${loss} ${rate}. For which times t is the quantity ${words} ${limit}? Write and solve an inequality. Then interpret the solution.`,
      [
        pick(
          `Inequality: ${full} − ${loss}t ▢ ${limit}. Symbol in the box`,
          symbols,
          symbols[kind],
        ),
        [`End value of t, in ${time} (fraction or decimal)`, (full - limit) / loss],
        pick("Times t that are correct", RANGES, RANGES[kind]),
      ],
      "Change the words into a symbol. When you divide by a negative number, check the direction of the symbol.",
    );
  },
);

// ---------- 650: absolute value equations with algebra ----------

const VALID = [
  "The two candidates",
  "Only the candidate from case 1",
  "Only the candidate from case 2",
  "No candidate",
];
/** a|bx + c| + d, or d + a|bx + c| with the negative factor written as a difference. */
const barSide = (a: number, inside: string, d: number, first: boolean) =>
  first && d ? sum([d, ""], [a, `|${inside}|`]) : sum([a, `|${inside}|`], [d, ""]);
const barEquations = rotate(
  (i) => {
    const [a, b, c, k, flip] = search(6501, i, (r) => {
      const v = [r.of([-8, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6]), r.int(1, 5), r.int(-9, 9)];
      const m = r.int(1, 15) / 2;
      return v[2] !== 0 && isWhole(v[0] * m) && [...v, m, r.int(0, 1)];
    });
    const inside = flip ? `${sum([c, ""], [-b, "x"])}` : sum([b, "x"], [c, ""]);
    const roots = (flip ? [(c - k) / b, (c + k) / b] : [(-c - k) / b, (-c + k) / b]).map(tidy);
    return q(
      `Solve ${barSide(a, inside, 0, false)} = ${num(a * k)} with algebra. First get the absolute value alone. Then check the two results in the original equation. ${FRACTION}`,
      [
        [`Value of |${inside}|`, k],
        ["Smaller solution x", roots[0]],
        ["Larger solution x", roots[1]],
      ],
      "Divide the two sides by the number in front of the bars. Then write one equation for each sign.",
    );
  },
  (i) => {
    const [a, b, c, d, k] = search(6502, i, (r) => {
      const v = [r.of([-5, -4, -3, -2, 2, 3, 4, 5, 0.5]), r.int(1, 4), r.int(-9, 9), r.int(-9, 12)];
      const m = r.int(1, 14);
      return v[2] !== 0 && v[3] !== 0 && isWhole(v[0] * m) && [...v, m];
    });
    const inside = sum([b, "x"], [c, ""]);
    return q(
      `Solve ${barSide(a, inside, d, i % 2 === 1).replace("0.5|", "(1/2)|")} = ${num(a * k + d)} with algebra. First get the absolute value alone. ${FRACTION}`,
      [
        [`Value of |${inside}|`, k],
        ["Smaller solution x", tidy((-c - k) / b)],
        ["Larger solution x", tidy((-c + k) / b)],
      ],
      "Remove the term that is not in the product with the absolute value. Then remove the factor. Then write the two cases.",
    );
  },
  (i) => {
    const kind = at(FOUR, i);
    const [a, b, c, d, x1, x2] = search(6503, i, (r) => {
      const v = [r.int(1, 6), r.int(-12, 12), r.int(-5, 5), r.int(-12, 12)];
      if (!v[1] || !v[2] || !v[3] || v[0] === Math.abs(v[2])) return false;
      const one = tidy((v[3] - v[1]) / (v[0] - v[2]));
      const two = tidy((-v[3] - v[1]) / (v[0] + v[2]));
      const [ok1, ok2] = [one, two].map((x) => tidy(v[2] * x + v[3]) > 0);
      if ([one, two].some((x) => !isWhole(6 * x) || v[2] * x + v[3] === 0)) return false;
      const found = ok1 ? (ok2 ? 0 : 1) : ok2 ? 2 : 3;
      return found === kind && one !== two && [...v, one, two];
    });
    const [inside, right] = [sum([a, "x"], [b, ""]), sum([c, "x"], [d, ""])];
    return q(
      `Solve |${inside}| = ${right} with algebra. Case 1 is ${inside} = ${right}. Case 2 is ${inside} = −(${right}). Find the candidate from each case. Then check each candidate in the original equation. ${FRACTION}`,
      [
        ["Candidate x from case 1", x1],
        ["Candidate x from case 2", x2],
        pick("Candidates that are solutions", VALID, VALID[kind]),
      ],
      "Solve the two linear equations. An absolute value cannot be negative, so look at the right side for each candidate.",
    );
  },
  (i) => {
    const kind = at(THREE, i);
    const [a, b, c, d, k] = search(6504, i, (r) => {
      const v = [r.of([-4, -3, -2, 2, 3, 4, 5]), r.int(1, 5), r.int(-12, 12), r.int(-12, 14)];
      const m = [-r.int(1, 8), 0, r.int(1, 9)][kind];
      if (!v[2] || !v[3] || !isWhole((2 * v[2]) / v[1]) || !isWhole((2 * m) / v[1])) return false;
      return [...v, m];
    });
    const inside = sum([b, "x"], [c, ""]);
    const x0 = tidy(-c / b);
    const other = tidy(Math.abs(k || 3) / b);
    const options = [
      "No solution",
      `Only x = ${num(x0)}`,
      `x = ${num(x0 - other)} or x = ${num(x0 + other)}`,
    ];
    return q(
      `Solve ${barSide(a, inside, d, i % 2 === 0)} = ${num(a * k + d)} with algebra. First get the absolute value alone. Then decide how many cases there are. Choose the solution set. ${FRACTION}`,
      [
        [`Value on the other side when |${inside}| is alone`, k],
        ["Number of solutions", kind],
        pick("Solution set", options, options[kind]),
      ],
      "Compare the number on the other side with 0. An absolute value is a distance.",
    );
  },
  (i) => {
    const [a, b, c, d, x1, x2] = search(6505, i, (r) => {
      const v = [r.int(1, 6), r.int(-12, 12), r.int(-5, 6), r.int(-12, 12)];
      if (!v[1] || !v[2] || !v[3] || v[0] === Math.abs(v[2])) return false;
      const one = tidy((v[3] - v[1]) / (v[0] - v[2]));
      const two = tidy((-v[3] - v[1]) / (v[0] + v[2]));
      if (one === two || ![one, two].every((x) => isWhole(6 * x))) return false;
      // The value of the two sides at the smaller solution must be a whole number.
      return isWhole(v[0] * Math.min(one, two) + v[1]) && [...v, one, two];
    });
    const small = Math.min(x1, x2);
    return q(
      `Solve |${sum([a, "x"], [b, ""])}| = |${sum([c, "x"], [d, ""])}| with algebra. Write one equation for each case and solve it. Then check the results in the original equation. ${FRACTION}`,
      [
        ["Smaller solution x", small],
        ["Larger solution x", Math.max(x1, x2)],
        ["Value of the two sides at the smaller solution", tidy(Math.abs(a * small + b))],
      ],
      "Two numbers have the same absolute value when they are equal or when they are opposites. Use this for the expressions between the bars.",
    );
  },
);

// ---------- 651: tolerance models ----------

const PARTS: [string, string, string, number[], number[]][] = [
  ["the volume of a drink", "V", "fl oz", [11.5, 12, 14.5, 16, 20, 33.8], [0.08, 0.1, 0.12, 0.25]],
  ["the length of a rod", "x", "cm", [24, 36, 48, 60, 75, 90], [0.5, 0.75, 1.5, 0.2, 2.5]],
  ["the temperature of an oven", "T", "°F", [325, 350, 375, 400, 425], [5, 8, 12, 15]],
  ["the mass of a bag of sand", "m", "kg", [16, 20, 25, 35, 40], [0.3, 0.5, 0.75, 1.2]],
  ["the pressure of a tire", "p", "psi", [30, 32, 35, 44, 50], [1.5, 2, 2.4, 3.4]],
  ["the width of a door", "w", "mm", [760, 810, 860, 910], [2, 3, 4.5, 6]],
];
const SYMBOLS = ["=", "≤", "<", "≥", ">"];
const PHRASES = [
  (v: string, t: string) => `Find the values of ${v} that differ from the target by exactly ${t}`,
  (v: string, t: string) => `Find the values of ${v} that differ from the target by at most ${t}`,
  (v: string, t: string) => `Find the values of ${v} that differ from the target by less than ${t}`,
  (v: string, t: string) => `Find the values of ${v} that differ from the target by at least ${t}`,
  (v: string, t: string) => `Find the values of ${v} that differ from the target by more than ${t}`,
];
const PLACE = [
  "Only the two end values",
  "The end values and all values between them",
  "Only the values between the end values",
  "The end values and all values outside them",
  "Only the values outside the end values",
];
const FIVE = [1, 4, 0, 2, 3, 0, 3, 1, 4, 2];
const part = (salt: number, i: number) => {
  const p = at(PARTS, i);
  const [n, t] = search(salt, i, (r) => [r.of(p[3]), r.of(p[4])]);
  return { what: p[0], v: p[1], unit: p[2], n, t };
};
const tolerance = rotate(
  (i) => {
    const kind = at(FIVE, i);
    const { what, v, unit, n, t } = part(6511, i);
    return q(
      `Let ${v} be ${what}. The target is ${num(n)} ${unit}. ${PHRASES[kind](v, `${num(t)} ${unit}`)}. Write a model of the form |${v} − A| ▢ B. Then solve it.`,
      [
        ["Value of A", n],
        ["Symbol in the box", SYMBOLS[kind], SYMBOLS],
        [`Smaller end value, in ${unit}`, tidy(n - t)],
        [`Larger end value, in ${unit}`, tidy(n + t)],
        pick(`Values of ${v} in the solution set`, PLACE, PLACE[kind]),
      ],
      "The absolute value of a difference is a distance. Decide if the distance is equal to, less than or greater than the given number.",
    );
  },
  (i) => {
    const kind = at([1, 2, 4, 3, 2, 1, 3, 4], i);
    const { what, v, unit, n, t } = part(6512, i + 1);
    const good = kind < 3;
    const closed = kind === 1 || kind === 4;
    const x = tidy(n + (i % 2 ? 3 : -3) * t);
    return q(
      `A quality rule accepts ${what} from ${num(n - t)} ${unit} to ${num(n + t)} ${unit}. The two limits ${closed ? "are also accepted" : "are rejected"}. Write a model for the ${good ? "accepted" : "rejected"} values. Use the form |${v} − A| ▢ B.`,
      [
        ["Value of A", n],
        ["Value of B", t],
        ["Symbol in the box", SYMBOLS[kind], SYMBOLS],
        [`Distance of the value ${num(x)} ${unit} from A, in ${unit}`, tidy(Math.abs(x - n))],
      ],
      "Find the middle of the range. Then find the distance from the middle to one limit. Decide what the model must do at a limit.",
    );
  },
  (i) => {
    const { what, v, unit, t } = part(6513, i + 2);
    const upper = i % 2 === 0;
    const limit = search(6514, i, (r) => r.of(at(PARTS, i + 2)[3]) + r.int(0, 6));
    const n = tidy(upper ? limit - t : limit + t);
    const form = (a: number, b: number) => `|${v} − ${num(a)}| = ${num(b)}`;
    return q(
      `Let ${v} be ${what}. This quantity can change by up to ${num(t)} ${unit} from its target in the two directions. It must never be ${upper ? "greater" : "less"} than ${num(limit)} ${unit}. Find the ${upper ? "greatest" : "least"} safe target. Then write an equation for the two end values and solve it.`,
      [
        [`${upper ? "Greatest" : "Least"} safe target, in ${unit}`, n],
        sorted(
          "Equation for the two end values",
          [form(n, t), form(limit, t), form(n, 2 * t), form(limit, 2 * t)],
          form(n, t),
        ),
        [`End value that is not ${num(limit)}, in ${unit}`, tidy(upper ? n - t : n + t)],
      ],
      "At the safe target, one end value is exactly the limit. The other end value has the same distance from the target.",
    );
  },
  (i) => {
    const kind = at([4, 1, 3, 2, 1, 4, 2, 3], i);
    const { what, v, unit, n, t } = part(6515, i + 4);
    const steps = search(6516, i, (r) => {
      const s = Array.from({ length: 6 }, () =>
        r.of([-2.5, -1.6, -1, -0.6, -0.2, 0.4, 0.8, 1, 1.4, 2]),
      );
      const ends = s.filter((x) => Math.abs(x) === 1).length;
      return new Set(s).size === 6 && ends > 0 && s;
    });
    const test = (x: number) =>
      [false, Math.abs(x) <= 1, Math.abs(x) < 1, Math.abs(x) >= 1, Math.abs(x) > 1][kind];
    const verb = kind < 3 ? "accepts" : "rejects";
    return q(
      `The target for ${what} is ${num(n)} ${unit}. A machine ${verb} each item that differs from the target by ${["", "at most", "less than", "at least", "more than"][kind]} ${num(t)} ${unit}. The measured values in ${unit} are ${steps.map((s) => num(n + s * t)).join(", ")}. Write the model |${v} − A| ▢ B for the items that the machine ${verb}. Then count them.`,
      [
        ["Symbol in the box", SYMBOLS[kind], SYMBOLS],
        ["Smaller end value", tidy(n - t)],
        ["Larger end value", tidy(n + t)],
        [`Number of measured items that the machine ${verb}`, steps.filter(test).length],
      ],
      "Subtract the target from each measured value. Compare the size of this difference with the allowed difference. Look carefully at the end values.",
    );
  },
);

// ---------- 652: systems with three methods ----------

const NONE = "No solution";
const MANY = "Infinitely many solutions";
const NAMES = [
  ["x", "y"],
  ["r", "t"],
  ["a", "c"],
  ["m", "p"],
  ["g", "k"],
];
/** Two lines with whole coefficients that cross at a whole point. */
const crossing = (salt: number, i: number, pass: (a: Line, b: Line, p: Point) => boolean) =>
  search(salt, i, (r) => {
    const p: Point = [r.int(-7, 8), r.int(-7, 8)];
    const [a, b] = [0, 1].map((): Line => {
      const [u, v] = [r.int(-6, 6), r.int(-6, 6)];
      return [u, v, u * p[0] + v * p[1]];
    });
    if (a[0] <= 0 || b[0] <= 0 || !a[1] || !b[1] || !a[2] || !b[2]) return false;
    if (a[0] * b[1] === a[1] * b[0]) return false;
    return pass(a, b, p) && { a, b, p };
  });
const systems = rotate(
  (i) => {
    const kind = at(THREE, i);
    const [top, bottom, b, n, c, x, k] = search(6521, i, (r) => {
      const s = oneSlope(r);
      if (!s || s[1] > 2) return false;
      const v = [r.int(-6, 6), r.int(-4, 4), r.int(-6, 6), r.int(-5, 5), r.int(1, 3)];
      if (kind) v[2] = kind === 1 ? v[0] : v[2];
      else v[2] = v[0] + (s[0] / s[1] - v[1]) * v[3];
      const y = (s[0] / s[1]) * v[3] + v[0];
      if (!isWhole(y) || Math.abs(y) > 7 || !isWhole(v[2]) || Math.abs(v[2]) > 7) return false;
      if (kind === 0 && s[0] / s[1] === v[1]) return false;
      return !(kind === 2 && v[2] === v[0]) && v[3] !== 0 && [...s, ...v];
    });
    const y = (top / bottom) * x + b;
    const only = (u: number, v: number) => `Only ${pt(u, v)}`;
    const points = [only(x, y), kind ? only(0, c) : only(-x, y)];
    const options = [...(i % 2 ? points : points.reverse()), NONE, MANY];
    const second = kind
      ? standard(toStandard(top, bottom, c, k + 1))
      : `y = ${sum([n, "x"], [c, ""])}`;
    return q(
      `Solve the system by graphing on paper: ${standard(toStandard(top, bottom, b))} and ${second}. Find the slope and the y-intercept of each line for your graph. ${FRACTION}`,
      [
        ["Slope of the first line", top / bottom],
        ["y-intercept of the first line", b],
        ["Slope of the second line", kind ? top / bottom : n],
        ["y-intercept of the second line", c],
        pick("Solution set", options, [only(x, y), MANY, NONE][kind]),
      ],
      "Write each equation in the form y = mx + b. Draw the two lines. Look for the points that are on the two lines.",
    );
  },
  (i) => {
    const [x, y] = at(NAMES, i);
    const s = crossing(
      6522,
      i,
      (a, b) => (a[0] === 1 || Math.abs(a[1]) === 1) && b[0] > 1 && Math.abs(b[1]) > 1,
    );
    const isFirst = s.a[0] === 1;
    // The first equation gives one variable. The second equation then has only one variable.
    const [u, v, c] = isFirst ? [s.b[0], s.b[1], s.a] : [s.b[1], s.b[0], [s.a[1], s.a[0], s.a[2]]];
    const [solvedFor, stays] = isFirst ? [x, y] : [y, x];
    return q(
      `Solve the system by substitution: ${standard(s.a, x, y)} and ${standard(s.b, x, y)}. Solve the first equation for ${solvedFor}. The result is ${solvedFor} = A${stays} + B. Put this expression in the second equation.`,
      [
        ["A", tidy(-c[1] / c[0])],
        ["B", tidy(c[2] / c[0])],
        [
          `Coefficient of ${stays} in the second equation after you combine like terms`,
          tidy(v + (u * -c[1]) / c[0]),
        ],
        [x, s.p[0]],
        [y, s.p[1]],
      ],
      `Get ${solvedFor} alone in the first equation. Use parentheses when you put the expression in the second equation.`,
    );
  },
  (i) => {
    const [x, y] = at(NAMES, i + 1);
    const s = crossing(
      6523,
      i,
      (a, b) =>
        [0, 1].every((k) => a[k] % b[k] !== 0 && b[k] % a[k] !== 0) && gcd(a[1], b[1]) === 1,
    );
    const [m, n] = [Math.abs(s.b[1]), Math.abs(s.a[1])];
    const opposite = s.a[1] * s.b[1] < 0 ? 1 : -1;
    return q(
      `Solve the system by elimination: ${standard(s.a, x, y)} and ${standard(s.b, x, y)}. To eliminate ${y}, multiply the first equation by ${m}. Multiply the second equation by a number so that the coefficients of ${y} are opposites. Then add the equations.`,
      [
        ["Number for the second equation", opposite * n],
        [`Coefficient of ${x} after you add the equations`, m * s.a[0] + opposite * n * s.b[0]],
        [x, s.p[0]],
        [y, s.p[1]],
      ],
      `Opposite coefficients have the sum 0. Multiply all the terms of each equation, also the number on the right side.`,
    );
  },
  (i) => {
    const kind = at(THREE, i + 2);
    const [first, shown, point] = search(6524, i, (r): [Line, Line, Point | undefined] | false => {
      const [p, u, c] = [r.int(1, 7), r.int(-7, 7), r.int(-12, 14)];
      const k = r.of([-4, -3, -2, 2, 3, 4]);
      if (!u || !c || gcd(p, u) > 1) return false;
      const a: Line = [p, u, c];
      const right = c * k + (kind === 1 ? 0 : r.of([-6, -5, -3, 2, 4, 5]));
      const b: Line = [p * k, u * k + (kind ? 0 : r.of([-2, -1, 1, 2])), right];
      const cross = meet(a, b);
      if (!right || !b[1]) return false;
      if (cross && cross.some((z) => !z || !isWhole(6 * z) || Math.abs(z) > 20)) return false;
      return [a, b[0] < 0 ? [-b[0], -b[1], -b[2]] : b, cross];
    });
    const [p, r2, c] = first;
    const factor = -shown[0] / p;
    const sets = ["One solution (x, y)", "Each point of the line is a solution", "No solution"];
    return q(
      `Use elimination for the system ${standard(first)} and ${standard(shown)}. Multiply the first equation by a number so that the coefficients of x are opposites. Then add the equations. The result has the form 0x + My = N. ${FRACTION}`,
      [
        ["Number for the first equation", factor],
        ["M", tidy(factor * r2 + shown[1])],
        ["N", tidy(factor * c + shown[2])],
        pick("Solution set of the system", sets, sets[kind]),
        point
          ? ["y-value of the solution", point[1]]
          : ["y-intercept of the graph of the first equation", c / r2],
      ],
      "Look at the values of M and N. If M is 0, decide if the statement 0 = N is true.",
    );
  },
  (i) => {
    const [x, y] = at(NAMES, i + 3);
    const s = search(6525, i, (r) => {
      const den = r.of([2, 3, 4]);
      const p: Point = [r.int(-9, 14) / den, r.int(-9, 14) / den];
      const a: Line = [r.int(1, 6), r.int(-6, 6), 0];
      const b: Line = [r.int(1, 6), r.int(-6, 6), 0];
      a[2] = tidy(a[0] * p[0] + a[1] * p[1]);
      b[2] = tidy(b[0] * p[0] + b[1] * p[1]);
      if (![a[2], b[2]].every((v) => isWhole(v) && v !== 0) || !a[1] || !b[1]) return false;
      if (a[0] * b[1] === a[1] * b[0] || p.every(isWhole)) return false;
      return { a, b, p };
    });
    return q(
      `Solve the system with substitution or elimination: ${standard(s.a, x, y)} and ${standard(s.b, x, y)}. Give exact values. Check the pair in the two equations. ${FRACTION}`,
      [
        [x, s.p[0]],
        [y, s.p[1]],
      ],
      "Look at the coefficients. Decide which variable is easier to remove. Keep fractions, and do not round.",
    );
  },
);

// ---------- 653: systems of inequalities with capacity, revenue and time ----------

const VENUES = [
  ["theater", "seats", "adult", "student"],
  ["stadium", "seats", "reserved", "general"],
  ["boat", "places", "full-price", "child"],
  ["fair", "places", "front-row", "standard"],
];
const JOBS = [
  ["Ana", "mowing lawns", "teaching swimming"],
  ["Luis", "washing cars", "painting fences"],
  ["Mei", "tutoring", "working in a store"],
  ["Omar", "delivering food", "repairing bicycles"],
];
const MEETS = [
  "The two limits are satisfied",
  "Only the capacity limit is satisfied",
  "Only the revenue limit is satisfied",
  "The two limits are not satisfied",
];
const limits = rotate(
  (i) => {
    const [place, seats, first, second] = at(VENUES, i);
    const [cap, high, low, goal, n] = search(6531, i, (r) => {
      const v = [10 * r.int(12, 60), r.int(8, 18), r.int(3, 7), 50 * r.int(16, 90), r.int(20, 260)];
      const need = (v[3] - v[1] * v[4]) / v[2];
      return need > 8 && need < v[0] - v[4] - 5 && !isWhole(need) && v;
    });
    return q(
      `A ${place} has ${cap} ${seats}. ${first === "adult" ? "An" : "A"} ${first} ticket costs $${high}. A ${second} ticket costs $${low}. The revenue must be at least $${goal}. The ${place} sells ${n} ${first} tickets. Write a system of inequalities for the capacity and the revenue. Find the possible numbers of ${second} tickets.`,
      [
        [`Revenue from the ${first} tickets, in dollars`, high * n],
        [`Least number of ${second} tickets`, Math.ceil((goal - high * n) / low)],
        [`Greatest number of ${second} tickets`, cap - n],
      ],
      "Write one inequality for the number of tickets and one inequality for the money. Put the known number in each inequality.",
    );
  },
  (i) => {
    const kind = at(FOUR, i);
    const [place, seats, first, second] = at(VENUES, i + 1);
    const [cap, high, low, goal, m, n] = search(6532, i, (r) => {
      const v = [50 * r.int(4, 18), r.int(7, 16), r.int(3, 6), 100 * r.int(10, 80)];
      const w = [5 * r.int(8, 110), 5 * r.int(8, 110)];
      const [people, money] = [w[0] + w[1], v[1] * w[0] + v[2] * w[1]];
      const found = people <= v[0] ? (money >= v[3] ? 0 : 1) : money >= v[3] ? 2 : 3;
      if (Math.abs(people - v[0]) > 80 || Math.abs(money - v[3]) > 700) return false;
      return found === kind && [...v, ...w];
    });
    return q(
      `A ${place} has ${cap} ${seats}. ${first === "adult" ? "An" : "A"} ${first} ticket costs $${high} and a ${second} ticket costs $${low}. The goal is a revenue of at least $${goal}. The plan is to sell ${m} ${first} tickets and ${n} ${second} tickets. Write a system of inequalities. Test the plan in each inequality.`,
      [
        ["Total number of tickets in the plan", m + n],
        ["Revenue of the plan, in dollars", high * m + low * n],
        pick("Result of the test", MEETS, MEETS[kind]),
      ],
      "One inequality compares the total number of tickets with the capacity. The other inequality compares the revenue with the goal.",
    );
  },
  (i) => {
    const [who, one, two] = at(JOBS, i);
    const [hours, a, b, goal, fixed] = search(6533, i, (r) => {
      const v = [r.int(12, 40), r.int(9, 18), r.int(12, 28), 10 * r.int(14, 60), r.int(3, 16)];
      const need = (v[3] - v[1] * v[4]) / v[2];
      if (v[1] === v[2] || !isWhole(4 * need)) return false;
      return need > 2 && need <= v[0] - v[4] - 1 && v;
    });
    const money = goal - a * fixed;
    return q(
      `${who} earns $${a} per hour for ${one} and $${b} per hour for ${two}. ${who} can work at most ${hours} hours in a week. The goal is to earn at least $${goal} in the week. This week, ${who} spends ${fixed} hours on ${one}. Write a system of inequalities for the time and the money. Parts of an hour are possible.`,
      [
        [`Money that must come from ${two}, in dollars`, money],
        [`Least number of hours for ${two}`, money / b],
        [`Greatest number of hours for ${two}`, hours - fixed],
      ],
      "Write one inequality for the hours and one inequality for the money. Then put the known number of hours in the two inequalities.",
    );
  },
  (i) => {
    const [place, seats, first, second] = at(VENUES, i + 2);
    const [cap, high, low, goal] = search(6534, i, (r) => {
      const v = [10 * r.int(15, 90), r.int(7, 18), r.int(3, 6), 100 * r.int(9, 90)];
      const need = (v[3] - v[2] * v[0]) / (v[1] - v[2]);
      return need > 10 && need < v[0] - 10 && !isWhole(need) && v;
    });
    const least = Math.ceil((goal - low * cap) / (high - low));
    return q(
      `A ${place} has ${cap} ${seats}. ${first === "adult" ? "An" : "A"} ${first} ticket costs $${high} and a ${second} ticket costs $${low}. The revenue must be at least $${goal}. The manager expects to sell all the ${seats}. Write a system of inequalities. Find the least number of ${first} tickets that reaches the goal.`,
      [
        [`Revenue if all the tickets are ${second} tickets, in dollars`, low * cap],
        [`Least number of ${first} tickets`, least],
        [`Number of ${second} tickets in this case`, cap - least],
      ],
      `When all the ${seats} are sold, the number of ${second} tickets is the capacity minus the number of ${first} tickets. Use this in the inequality for the revenue.`,
    );
  },
);

// ---------- 654, 655 and 656: linear programming ----------

const show = (line: Line, sign: string, x = "x", y = "y") =>
  `${sum([line[0], x], [line[1], y])} ${sign} ${num(line[2])}`;
/** Two limits that cross at a whole point of the first quadrant. All the vertices are whole. */
const twoLimits = (r: Roll, low = false) => {
  const [X, Y] = [r.int(1, 12), r.int(1, 12)];
  const [a, b] = [0, 1].map((): Line => {
    const [u, v] = [r.int(1, 6), r.int(1, 6)];
    return [u, v, u * X + v * Y];
  });
  if (a[0] * b[1] <= a[1] * b[0] || gcd(gcd(a[0], a[1]), a[2]) > 1) return false;
  if (gcd(gcd(b[0], b[1]), b[2]) > 1) return false;
  // The first line is steeper. For upper limits it gives the vertex on the x-axis.
  const [xs, ys] = low ? [b[2] / b[0], a[2] / a[1]] : [a[2] / a[0], b[2] / b[1]];
  return isWhole(xs) && isWhole(ys) && xs < 60 && ys < 60 && { a, b, X, Y, xs, ys };
};
const PRODUCTS = [
  ["mug", "bowl", "hours of work", "kilograms of clay"],
  ["chair", "table", "hours of work", "meters of wood"],
  ["small bag", "large bag", "hours of work", "square meters of cloth"],
  ["batch of bread", "batch of rolls", "hours of oven time", "kilograms of flour"],
  ["ring", "bracelet", "hours of work", "grams of silver"],
];
const plural = (s: string) => (s.startsWith("batch") ? s.replace("batch", "batches") : `${s}s`);
const FOODS = [
  ["food X", "food Y", "grams of protein", "grams of fat", "kilogram"],
  ["mix P", "mix Q", "units of iron", "units of calcium", "liter"],
  ["fertilizer A", "fertilizer B", "units of nitrogen", "units of phosphate", "bag"],
];
/** The best vertex and its value. False when two vertices have almost the same value. */
const best = (points: Point[], f: (p: Point) => number, sign = 1) => {
  const rows = points
    .map((p): [Point, number] => [p, tidy(f(p))])
    .sort((u, v) => sign * (v[1] - u[1]));
  return rows[0][1] !== rows[1][1] && rows[0];
};
const programs = rotate(
  (i) => {
    const [one, two, time] = at(PRODUCTS, i);
    const corner = at(THREE, i);
    const s = search(6541, i, (r) => {
      const [n, t1, t2] = [r.int(8, 24), r.int(1, 4), r.int(2, 6)];
      const hours = r.int(12, 90);
      const [g, h] = [r.int(5, 30), r.int(6, 45)];
      const Y = (hours - t1 * n) / (t2 - t1);
      if (t2 <= t1 || !isWhole(Y) || Y < 1 || Y >= n || !isWhole(hours / t2)) return false;
      const points: Point[] = [
        [n - Y, Y],
        [n, 0],
        [0, hours / t2],
      ];
      const top = best(points, ([x, y]) => g * x + h * y);
      return top && top[0] === points[corner] && { n, t1, t2, hours, g, h, top };
    });
    return q(
      `An artist makes at most ${s.n} items in a week. A ${one} takes ${s.t1} ${s.t1 === 1 ? time.replace("hours", "hour") : time}. A ${two} takes ${s.t2} ${time}. There are at most ${s.hours} ${time}. The profit is $${s.g} for each ${one} and $${s.h} for each ${two}. Write the limits, graph the feasible region and find the greatest profit.`,
      [
        [`Number of ${plural(one)} for the greatest profit`, s.top[0][0]],
        [`Number of ${plural(two)} for the greatest profit`, s.top[0][1]],
        ["Greatest profit, in dollars", s.top[1]],
      ],
      "Write one inequality for the number of items and one for the hours. The numbers of items cannot be negative. Test each vertex.",
    );
  },
  (i) => {
    const [one, two, r1, r2] = at(PRODUCTS, i + 2);
    const corner = at([0, 1, 0, 2, 0, 2, 1, 0], i);
    const s = search(6542, i, (r) => {
      const v = twoLimits(r);
      const [g, h] = [r.int(4, 40), r.int(4, 40)];
      if (!v || v.xs + v.ys < 8) return false;
      const points: Point[] = [
        [v.X, v.Y],
        [v.xs, 0],
        [0, v.ys],
      ];
      const top = best(points, ([x, y]) => g * x + h * y);
      return top && top[0] === points[corner] && { ...v, g, h, top };
    });
    const amount = (n: number, what: string) =>
      `${n} ${n === 1 ? what.replace(/^(square meter|\w+?)s /, "$1 ") : what}`;
    return q(
      `A workshop makes two products. One ${one} uses ${amount(s.a[0], r1)} and ${amount(s.b[0], r2)}. One ${two} uses ${amount(s.a[1], r1)} and ${amount(s.b[1], r2)}. The workshop has ${s.a[2]} ${r1} and ${s.b[2]} ${r2}. The profit is $${s.g} for each ${one} and $${s.h} for each ${two}. Use linear programming to find the greatest profit.`,
      [
        [`Number of ${plural(one)} for the greatest profit`, s.top[0][0]],
        [`Number of ${plural(two)} for the greatest profit`, s.top[0][1]],
        ["Greatest profit, in dollars", s.top[1]],
      ],
      "Write one inequality for each resource. Graph the region in the first quadrant and find its vertices. Then compare the profit at the vertices.",
    );
  },
  (i) => {
    const [one, two, r1, r2, unit] = at(FOODS, i);
    const corner = at([0, 2, 0, 1, 1, 0, 2, 0], i);
    const s = search(6543, i, (r) => {
      const v = twoLimits(r, true);
      const [g, h] = [r.int(2, 24), r.int(2, 24)];
      if (!v) return false;
      const points: Point[] = [
        [v.X, v.Y],
        [v.xs, 0],
        [0, v.ys],
      ];
      const low = best(points, ([x, y]) => g * x + h * y, -1);
      return low && low[0] === points[corner] && { ...v, g, h, low };
    });
    const k = 5;
    const name = (food: string) => `${food[0].toUpperCase()}${food.slice(1)}`;
    return q(
      `A mixture must contain at least ${k * s.a[2]} ${r1} and at least ${k * s.b[2]} ${r2}. ${name(one)} has ${k * s.a[0]} ${r1} and ${k * s.b[0]} ${r2} in each ${unit}. ${name(two)} has ${k * s.a[1]} ${r1} and ${k * s.b[1]} ${r2} in each ${unit}. ${name(one)} costs $${s.g} for each ${unit} and ${two} costs $${s.h} for each ${unit}. Use linear programming to find the least cost.`,
      [
        [`Number of ${unit}s of ${one} for the least cost`, s.low[0][0]],
        [`Number of ${unit}s of ${two} for the least cost`, s.low[0][1]],
        ["Least cost, in dollars", s.low[1]],
      ],
      "Each requirement gives an inequality with ≥. The feasible region continues away from the origin. Test the cost at each vertex.",
    );
  },
  (i) => {
    const [one, two, r1] = at(PRODUCTS, i + 4);
    const corner = at(TWO, i);
    const s = search(6544, i, (r) => {
      const [m, n, t1, t2] = [r.int(2, 8), r.int(2, 8), r.int(1, 5), r.int(1, 5)];
      const [g, h, hours] = [r.int(5, 40), r.int(5, 40), r.int(20, 110)];
      const [X, Y] = [(hours - t2 * n) / t1, (hours - t1 * m) / t2];
      if (!isWhole(X) || !isWhole(Y) || X <= m + 1 || Y <= n + 1 || t1 === t2) return false;
      const points: Point[] = [
        [X, n],
        [m, Y],
        [m, n],
      ];
      const top = best(points, ([x, y]) => g * x + h * y);
      return top && top[0] === points[corner] && { m, n, t1, t2, g, h, hours, X, Y, top };
    });
    const hour = (t: number) => `${t} ${t === 1 ? r1.replace("hours", "hour") : r1}`;
    return q(
      `A shop has orders for at least ${s.m} ${plural(one)} and at least ${s.n} ${plural(two)}. Each ${one} needs ${hour(s.t1)}. Each ${two} needs ${hour(s.t2)}. The shop has at most ${hour(s.hours)}. The profit is $${s.g} for each ${one} and $${s.h} for each ${two}. Use linear programming.`,
      [
        [`Greatest possible number of ${plural(one)} in the feasible region`, s.X],
        [`Greatest possible number of ${plural(two)} in the feasible region`, s.Y],
        ["Greatest profit, in dollars", s.top[1]],
      ],
      "The two orders give a vertical and a horizontal boundary line. Find where each of them meets the boundary line for the hours.",
    );
  },
);

/** The side of the line that contains the point. */
const side = ([p, r, c]: Line, [x, y]: Point) => (p * x + r * y < c ? "≤" : "≥");
/** The line through two points with small whole coefficients. */
const join = ([x1, y1]: Point, [x2, y2]: Point): Line => {
  const g = gcd(y2 - y1, x2 - x1) * (y2 - y1 < 0 || (y2 === y1 && x1 < x2) ? -1 : 1);
  const [p, r] = [(y2 - y1) / g + 0, (x1 - x2) / g + 0];
  return [p, r, p * x1 + r * y1];
};
/** A region between two vertical lines, above a horizontal line and below y = mx + b. */
const strip = (salt: number, i: number) =>
  search(salt, i, (r) => {
    const [left, width, low] = [r.int(-5, 4), r.int(2, 7), r.int(-6, 4)];
    const [m, b] = [r.of([-3, -2, -1, 1, 2, 3]), r.int(-12, 18)];
    const right = left + width;
    const [y1, y2] = [m * left + b, m * right + b];
    if (Math.max(y1, y2) > 16 || !b || !left || !right || !low) return false;
    return { left, right, low, m, b, y1, y2 };
  });
const stripText = (s: ReturnType<typeof strip>) =>
  `${num(s.left)} ≤ x ≤ ${num(s.right)}, y ≥ ${num(s.low)} and y ≤ ${sum([s.m, "x"], [s.b, ""])}`;
const vertices = rotate(
  (i) => {
    const s = search(6551, i, twoLimits);
    const [x, y] = at(NAMES, i);
    const lines = i % 2 ? [s.a, s.b] : [s.b, s.a];
    return q(
      `Graph the system ${show(lines[0], "≤", x, y)}, ${show(lines[1], "≤", x, y)}, ${x} ≥ 0 and ${y} ≥ 0. The feasible region has four vertices. One vertex is (0, 0). Find the other three vertices. Write each vertex as (${x}, ${y}).`,
      [
        [`Vertex on the ${x}-axis: value of ${x}`, s.xs],
        [`Vertex on the ${y}-axis: value of ${y}`, s.ys],
        [`Vertex that is not on an axis: value of ${x}`, s.X],
        [`Vertex that is not on an axis: value of ${y}`, s.Y],
      ],
      "Find the intercepts of the two boundary lines. A vertex must satisfy all the inequalities. Then find where the two boundary lines cross.",
    );
  },
  (i) => {
    const cut = at(TWO, i) === 1;
    const s = search(6552, i, (r) => {
      const v = strip(6553, 1000 * i + r.int(0, 999));
      const [low, high] = [Math.min(v.y1, v.y2), Math.max(v.y1, v.y2)];
      if (high <= v.low + 1 || !isWhole((v.low - v.b) / v.m)) return false;
      return (cut ? low < v.low : low > v.low) && v;
    });
    const zero = (s.low - s.b) / s.m;
    const xs = cut && s.m > 0 ? zero : s.left;
    const xe = cut && s.m < 0 ? zero : s.right;
    return q(
      `Graph the system ${stripText(s)}. The feasible region has ${cut ? "three" : "four"} vertices. Two of them are on the line y = ${num(s.low)}. Find all the vertices.`,
      [
        [`Vertices on y = ${num(s.low)}: smaller value of x`, xs],
        [`Vertices on y = ${num(s.low)}: larger value of x`, xe],
        ...(cut
          ? ([
              ["Third vertex: value of x", s.m > 0 ? s.right : s.left],
              ["Third vertex: value of y", Math.max(s.y1, s.y2)],
            ] as Field[])
          : ([
              [`Other vertex on x = ${num(s.left)}: value of y`, s.y1],
              [`Other vertex on x = ${num(s.right)}: value of y`, s.y2],
            ] as Field[])),
      ],
      "Draw the two vertical lines, the horizontal line and the slanted line. Shade the region. Find each corner from the two lines that meet there.",
    );
  },
  (i) => {
    const [A, B, C] = search(6554, i, (r): [Point, Point, Point] | false => {
      const [a, b, c] = [0, 1, 2].map((): Point => [r.int(-6, 7), r.int(-6, 7)]);
      const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
      if (Math.abs(area) < 12) return false;
      const lines = [join(a, b), join(b, c), join(c, a)];
      const small = lines.every(([p, u]) => Math.abs(p) < 5 && Math.abs(u) < 5);
      return small && lines.filter(([p, u]) => p && u).length > 1 && [a, b, c];
    });
    const [L1, L2, L3] = [join(A, B), join(B, C), join(C, A)];
    const text = [show(L1, side(L1, C)), show(L2, side(L2, A)), show(L3, side(L3, B))];
    return q(
      `Graph the system. Inequality 1: ${text[0]}. Inequality 2: ${text[1]}. Inequality 3: ${text[2]}. The feasible region is a triangle. Find its three vertices.`,
      [
        ["Vertex on boundary lines 1 and 2: x", B[0]],
        ["Vertex on boundary lines 1 and 2: y", B[1]],
        ["Vertex on boundary lines 2 and 3: x", C[0]],
        ["Vertex on boundary lines 2 and 3: y", C[1]],
        ["Vertex on boundary lines 3 and 1: x", A[0]],
        ["Vertex on boundary lines 3 and 1: y", A[1]],
      ],
      "Replace each inequality symbol with an equals sign. Solve the system of the two boundary lines that meet at the vertex.",
    );
  },
  (i) => {
    const onX = at(TWO, i + 2) === 0;
    const s = search(6555, i, twoLimits);
    const outside: Point = onX ? [tidy(s.b[2] / s.b[0]), 0] : [0, tidy(s.a[2] / s.a[1])];
    const text = ([x, y]: Point) =>
      `(${[x, y].map((v) => (isWhole(3 * v) && !isWhole(v) ? `${Math.round(3 * v)}/3` : num(round(v, 2)))).join(", ")})`;
    const wrong = text(outside);
    const points = [text([s.xs, 0]), text([0, s.ys]), "(0, 0)", wrong];
    const lines = i % 2 ? [s.a, s.b] : [s.b, s.a];
    return q(
      `Graph the system ${show(lines[0], "≤")}, ${show(lines[1], "≤")}, x ≥ 0 and y ≥ 0. The boundary lines cross at six points. Only four of them are vertices of the feasible region. Find the vertex that is not on an axis. Then find a crossing point that is not a vertex. Some coordinates are rounded to two decimal places.`,
      [
        ["Vertex that is not on an axis: x", s.X],
        ["Vertex that is not on an axis: y", s.Y],
        sorted("Crossing point that is not a vertex", points, wrong),
      ],
      "Test each crossing point in all the inequalities. A point that fails one inequality is not in the region.",
    );
  },
);

const EXTREMES = [
  "It is the maximum. There is no minimum",
  "It is the minimum. There is no maximum",
  "It is not a maximum and not a minimum",
];
const WHERE = [
  "At exactly one vertex",
  "At two vertices and all points between them",
  "Not at a vertex",
];
const objectives = rotate(
  (i) => {
    const s = search(6561, i, (r) => {
      const [x1, x2, y1, y2] = [r.int(4, 12), r.int(1, 9), r.int(2, 9), r.int(4, 13)];
      const [a, b] = [r.of([-5, -4, -3, -2, 2, 3, 4, 5, 6]), r.of([-5, -4, -3, -1, 1, 2, 3, 5])];
      const [left, low] = [r.int(-4, 0), r.int(-4, 0)];
      // The polygon is convex when each corner turns to the left.
      const points: Point[] = [
        [left, low],
        [x1, low],
        [x2, y1],
        [left, y2],
      ];
      const turns = points.every((p, k) => {
        const [u, v] = [at(points, k + 1), at(points, k + 2)];
        return (u[0] - p[0]) * (v[1] - u[1]) - (u[1] - p[1]) * (v[0] - u[0]) > 3;
      });
      const f = ([x, y]: Point) => a * x + b * y;
      const [top, bottom] = [best(points, f), best(points, f, -1)];
      return turns && top && bottom && { points, a, b, top, bottom };
    });
    const points = s.points.map((_, k) => at(s.points, k + i));
    return q(
      `A closed feasible region has the vertices ${points.map((p) => pt(...p)).join(", ")}. The objective function is f(x, y) = ${sum([s.a, "x"], [s.b, "y"])}. Find the maximum and the minimum of f in this region.`,
      [
        ["Maximum value of f", s.top[1]],
        ["x-coordinate where f has its maximum", s.top[0][0]],
        ["y-coordinate where f has its maximum", s.top[0][1]],
        ["Minimum value of f", s.bottom[1]],
      ],
      "Put the coordinates of each vertex in the function. Make a table of the values. Then compare them.",
    );
  },
  (i) => {
    const s = search(6562, i, (r) => {
      const v = strip(6563, 1000 * i + r.int(0, 999));
      const [g, h] = [r.of([-4, -3, -2, 1, 2, 3, 4, 5]), r.of([-5, -4, -3, -2, -1, 2, 3, 4])];
      const points: Point[] = [
        [v.left, v.low],
        [v.right, v.low],
        [v.right, v.y2],
        [v.left, v.y1],
      ];
      const f = ([x, y]: Point) => g * x + h * y;
      if (Math.min(v.y1, v.y2) <= v.low) return false;
      const values = points.map(f);
      return { ...v, g, h, max: Math.max(...values), min: Math.min(...values) };
    });
    return q(
      `Find the maximum and the minimum of f(x, y) = ${sum([s.g, "x"], [s.h, "y"])}. The limits are ${stripText(s)}. First find the vertices of the feasible region.`,
      [
        ["Maximum value of f", s.max],
        ["Minimum value of f", s.min],
        [`Value of f at the vertex ${pt(s.right, s.low)}`, s.g * s.right + s.h * s.low],
      ],
      "Graph the limits. Find the four corners. Then calculate f at each corner and compare the values.",
    );
  },
  (i) => {
    const kind = at(THREE, i);
    const s = search(6564, i, (r) => {
      const [p, m, c] = [r.int(-6, 6), r.int(-3, 3), r.int(-8, 10)];
      const [a, b] = [
        r.of([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]),
        r.of([-4, -3, -2, -1, 1, 2, 3, 4]),
      ];
      if (!m || !p || !c) return false;
      const up = r.int(0, 1) === 1;
      // The region starts at one vertex and continues along two rays.
      const ends = [a + b * m, up ? b : -b];
      const found = ends.every((e) => e < 0) ? 0 : ends.every((e) => e > 0) ? 1 : 2;
      if (ends.some((e) => e === 0) || found !== kind) return false;
      return { p, m, c, a, b, up, y: m * p + c };
    });
    return q(
      `An unbounded region has the limits x ≥ ${num(s.p)} and y ${s.up ? "≥" : "≤"} ${sum([s.m, "x"], [s.c, ""])}. The objective function is f(x, y) = ${sum([s.a, "x"], [s.b, "y"])}. Find the vertex and the value of f there. Then examine f along the two boundary lines when a point moves away from the vertex.`,
      [
        ["y-coordinate of the vertex", s.y],
        ["Value of f at the vertex", s.a * s.p + s.b * s.y],
        [`Value of f at the point ${pt(s.p + 1, s.y + s.m)}`, s.a * (s.p + 1) + s.b * (s.y + s.m)],
        pick("What is the value of f at the vertex?", EXTREMES, EXTREMES[kind]),
      ],
      "Test one more point on each boundary line of the region. Decide if f increases or decreases when the point moves away from the vertex.",
    );
  },
  (i) => {
    const kind = at(TWO, i + 1);
    const s = search(6565, i, (r) => {
      const v = twoLimits(r);
      if (!v) return false;
      const k = r.int(1, 3);
      const line = r.int(0, 1) ? v.a : v.b;
      const [a, b] = kind ? [k * line[0], k * line[1]] : [r.int(1, 9), r.int(1, 9)];
      const c = r.int(5, 40);
      const points: Point[] = [
        [0, 0],
        [v.xs, 0],
        [v.X, v.Y],
        [0, v.ys],
      ];
      const values = points.map(([x, y]) => a * x + b * y + c);
      const max = Math.max(...values);
      if (values.filter((z) => z === max).length !== kind + 1) return false;
      return { points, a, b, c, max };
    });
    const points = s.points.map((_, k) => at(s.points, k + i));
    const [, , [X, Y]] = s.points;
    return q(
      `A map shows a park as a closed polygon with the vertices ${points.map((p) => pt(...p)).join(", ")}. The elevation at the point (x, y) is f(x, y) = ${sum([s.a, "x"], [s.b, "y"], [s.c, ""])} meters. Find the greatest elevation in the park. Then tell where it occurs.`,
      [
        ["Greatest elevation, in meters", s.max],
        [`Elevation at ${pt(X, Y)}, in meters`, s.a * X + s.b * Y + s.c],
        ["Least elevation, in meters", s.c],
        pick("Where does the greatest elevation occur?", WHERE, WHERE[kind]),
      ],
      "Calculate the elevation at each vertex. If two vertices of one side have the same value, think about the points between them.",
    );
  },
);

// ---------- 657, 658 and 659: three equations with three variables ----------

type Triple = [number, number, number];
type Plane = [number, number, number, number];
const det3 = (a: number[], b: number[], c: number[]) =>
  a[0] * (b[1] * c[2] - b[2] * c[1]) -
  a[1] * (b[0] * c[2] - b[2] * c[0]) +
  a[2] * (b[0] * c[1] - b[1] * c[0]);
const plane = (row: number[], s: Triple): Plane => [
  row[0],
  row[1],
  row[2],
  tidy(row[0] * s[0] + row[1] * s[1] + row[2] * s[2]),
];
const LETTERS = [
  ["x", "y", "z"],
  ["a", "b", "c"],
  ["x", "y", "z"],
  ["r", "s", "t"],
];
const planeText = (p: Plane, n: string[]) =>
  `${sum([p[0], n[0]], [p[1], n[1]], [p[2], n[2]])} = ${num(p[3])}`;
const solveThree = (
  salt: number,
  first: (s: Triple, n: string[]) => string,
  hint: string,
  rows: (r: Roll) => number[][],
) => {
  return (i: number) => {
    const n = at(LETTERS, i);
    const s = search(salt, i, (r) => {
      const t: Triple = [r.int(-6, 7), r.int(-6, 7), r.int(-6, 7)];
      const [a, b, c] = rows(r);
      if (new Set(t).size < 3 || Math.abs(det3(a, b, c)) < 1) return false;
      if ([a, b, c].some((row) => row.filter((v) => v !== 0).length < 2)) return false;
      return { t, planes: [plane(a, t), plane(b, t), plane(c, t)] };
    });
    return q(
      `${first(s.t, n)} ${s.planes.map((p, k) => `Equation ${k + 1}: ${planeText(p, n)}.`).join(" ")} Check the ordered triple in all three equations.`,
      n.map((name, k): Field => [name, s.t[k]]),
      hint,
    );
  };
};
const nonzero = (r: Roll, low: number, high: number) =>
  r.of(Array.from({ length: high - low + 1 }, (_, k) => low + k).filter((v) => v !== 0));
const threeVariables = rotate(
  solveThree(
    6571,
    () => "Solve the system.",
    "Choose a variable that has only the coefficients 1 or −1. Add or subtract two pairs of equations to eliminate this variable. Then solve the system with two variables.",
    (r) => [
      [1, 1, 1],
      [r.of([1, 2, 3]), r.of([-1, 1]), r.of([-1, 1])],
      [r.of([1, 2]), r.of([-2, 2, 3]), r.of([-1, 1])],
    ],
  ),
  solveThree(
    6572,
    () => "Solve the system. Some equations do not contain all the variables.",
    "Compare the first two equations. They contain one common variable. Use it to eliminate a variable from the third equation.",
    (r) => [
      [nonzero(r, -4, 5), 0, nonzero(r, -3, 4)],
      [0, nonzero(r, -3, 4), nonzero(r, -4, 4)],
      [nonzero(r, -2, 3), nonzero(r, -3, 3), nonzero(r, -2, 3)],
    ],
  ),
  solveThree(
    6573,
    () => "Solve the system.",
    "Eliminate the same variable from two different pairs of equations. Multiply an equation by a number when it is necessary.",
    (r) =>
      Array.from({ length: 3 }, () => [nonzero(r, 1, 5), nonzero(r, -5, 5), nonzero(r, -5, 5)]),
  ),
  (i) => {
    const n = at(LETTERS, i + 1);
    const s = search(6574, i, (r) => {
      const t: Triple = [r.int(-7, 8), r.int(-7, 8), r.int(-9, 12)];
      const [u, v] = [r.int(-3, 4), r.int(-3, 3)];
      const w = t[2] - u * t[0] - v * t[1];
      const rows = [0, 1].map(() => [nonzero(r, 1, 5), nonzero(r, -4, 4), nonzero(r, -3, 3)]);
      if (!u || !w || Math.abs(w) > 12 || !t[2]) return false;
      if (det3([-u, -v, 1], rows[0], rows[1]) === 0) return false;
      return { t, u, v, w, planes: rows.map((row) => plane(row, t)) };
    });
    const rows = s.planes.map((p): Plane => [
      p[0] + p[2] * s.u,
      p[1] + p[2] * s.v,
      0,
      p[3] - p[2] * s.w,
    ]);
    return q(
      `Solve the system by substitution. Equation 1: ${n[2]} = ${sum([s.u, n[0]], [s.v, n[1]], [s.w, ""])}. Equation 2: ${planeText(s.planes[0], n)}. Equation 3: ${planeText(s.planes[1], n)}. Put the expression for ${n[2]} in equation 2. Write the result in the form P${n[0]} + Q${n[1]} = R, and do not divide it. Then solve the system.`,
      [
        ["P in the new equation 2", rows[0][0]],
        ["Q in the new equation 2", rows[0][1]],
        [n[0], s.t[0]],
        [n[1], s.t[1]],
        [n[2], s.t[2]],
      ],
      `Put the expression for ${n[2]} in parentheses in equations 2 and 3. Then you have two equations with two variables.`,
    );
  },
);

const SHOWS = [
  ["A show sells", "tickets", "adult", "student", "child"],
  ["A pool sells", "passes", "family", "day", "evening"],
  ["A store sells", "candles", "large", "medium", "small"],
  ["A farm sells", "boxes", "gift", "standard", "mini"],
];
const one = (what: string) => what.replace(/(ss|x)es$|s$/, "$1");
/** Relation between the second and the third number: 0 and 1 are factors, 2 and 3 are sums. */
const relation = (r: Roll, kind: number): [second: number, third: number, k: number] => {
  const [base, k] = [r.int(8, 40), kind < 2 ? r.int(2, 4) : r.int(3, 18)];
  const more = kind < 2 ? k * base : base + k;
  return kind % 2 === 0 ? [more, base, k] : [base, more, k];
};
const relationText = (kind: number, k: number, second: string, third: string) => {
  const [big, small] = kind % 2 === 0 ? [second, third] : [third, second];
  return kind < 2
    ? `The number of ${big} is ${k} times the number of ${small}.`
    : `The number of ${big} is ${k} more than the number of ${small}.`;
};
const relationField = (kind: number, k: number, s: string, c: string): Field => {
  const options = [
    `${s} = ${k}${c}`,
    `${c} = ${k}${s}`,
    `${s} = ${c} + ${k}`,
    `${c} = ${s} + ${k}`,
  ];
  return pick("Equation for the last sentence about the numbers", options, options[kind]);
};
const GAMES = [
  ["racing game", "pinball game", "air hockey game"],
  ["notebook", "pen", "eraser"],
  ["taco", "juice", "cookie"],
  ["rose", "tulip", "violet"],
];
/** Three purchases with small counts. */
const purchases = (r: Roll) =>
  Array.from({ length: 3 }, () => [r.int(1, 7), r.int(1, 7), r.int(1, 7)]);
const list = (n: number[], names: string[]) =>
  n
    .map((v, k) => several(v, names[k]))
    .join(", ")
    .replace(/, ([^,]*)$/, " and $1");
const setUp = rotate(
  (i) => {
    const kind = at(FOUR, i);
    const [who, what, A, S, C] = at(SHOWS, i);
    const s = search(6581, i, (r) => {
      const [second, third, k] = relation(r, kind);
      const first = r.int(10, 90);
      const prices = [r.int(8, 20), r.int(4, 9), r.int(2, 6)];
      if (prices[0] <= prices[1] || prices[1] <= prices[2]) return false;
      const total = first + second + third;
      const money = prices[0] * first + prices[1] * second + prices[2] * third;
      return { n: [first, second, third], k, prices, total, money };
    });
    return q(
      `${who} ${s.total} ${what} for a total of $${s.money}. The price is $${s.prices[0]} for each ${A} ${one(what)}, $${s.prices[1]} for each ${S} ${one(what)} and $${s.prices[2]} for each ${C} ${one(what)}. ${relationText(kind, s.k, `${S} ${what}`, `${C} ${what}`)} Let a, s and c be the numbers of ${A}, ${S} and ${C} ${what}. Write a system of three equations and solve it.`,
      [
        relationField(kind, s.k, "s", "c"),
        ["Value of a", s.n[0]],
        ["Value of s", s.n[1]],
        ["Value of c", s.n[2]],
      ],
      "Write one equation for the total number, one for the money and one for the relation between two numbers. Use the relation to substitute.",
    );
  },
  (i) => {
    const names = at(GAMES, i);
    const s = search(6582, i, (r) => {
      const t: Triple = [r.int(1, 16) / 4, r.int(1, 14) / 4, r.int(1, 12) / 4];
      const rows = purchases(r);
      if (Math.abs(det3(rows[0], rows[1], rows[2])) < 2 || new Set(t).size < 3) return false;
      return { t, rows: rows.map((row) => plane(row, t)) };
    });
    return q(
      `${s.rows.map((row) => `${list(row.slice(0, 3), names)} cost ${usd(row[3])}.`).join(" ")} Write a system of three equations. Find the price of each item in dollars.`,
      names.map((n, k): Field => [`Price of one ${n}, in dollars`, s.t[k]]),
      "Choose one variable for each price. Each sentence gives one equation. Then eliminate the same variable from two pairs of equations.",
    );
  },
  (i) => {
    const kind = at(FOUR, i + 5);
    const s = search(6583, i, (r) => {
      const [d, n, k] = relation(r, kind);
      const quarters = r.int(3, 40);
      return { n: [quarters, d, n], k, money: 25 * quarters + 10 * d + 5 * n };
    });
    return q(
      `A box contains ${s.n[0] + s.n[1] + s.n[2]} coins. They are quarters ($0.25), dimes ($0.10) and nickels ($0.05). The total value is $${(s.money / 100).toFixed(2)}. ${relationText(kind, s.k, "dimes", "nickels")} Let q, d and n be the numbers of quarters, dimes and nickels. Write a system of three equations and solve it.`,
      [
        relationField(kind, s.k, "d", "n"),
        ["Value of q", s.n[0]],
        ["Value of d", s.n[1]],
        ["Value of n", s.n[2]],
      ],
      "Write one equation for the number of coins and one equation for their value. You can write all the values in cents.",
    );
  },
  (i) => {
    const s = search(6584, i, (r) => {
      const t: Triple = [r.of([-4, -3, -2, -1, 1, 2, 3]), r.int(-9, 16), r.int(-9, 20)];
      const xs = [r.int(-3, 0), r.int(1, 2), r.int(3, 5)];
      const ys = xs.map((x) => t[0] * x * x + t[1] * x + t[2]);
      return (
        t[1] !== 0 &&
        t[2] !== 0 &&
        xs[0] !== 0 &&
        Math.max(...ys.map(Math.abs)) < 60 && { t, xs, ys }
      );
    });
    return q(
      `A designer wants a curve with the equation y = ax² + bx + c. The curve must go through ${s.xs
        .map((x, k) => pt(x, s.ys[k]))
        .join(", ")
        .replace(
          /, (\([^(]*)$/,
          " and $1",
        )}. Each point gives one equation with a, b and c. Write the system and solve it.`,
      [
        ["a", s.t[0]],
        ["b", s.t[1]],
        ["c", s.t[2]],
      ],
      "Put the x-value and the y-value of each point in y = ax² + bx + c. The variable c has the coefficient 1 in each equation, so eliminate it first.",
    );
  },
);

const REAL = [
  "Yes. All three values are possible",
  "No. At least one value is negative",
  "No. At least one value is not a whole number",
];
const MIXES = [
  ["apples", "raisins", "peanuts"],
  ["almonds", "oats", "cranberries"],
  ["cashews", "pretzels", "walnuts"],
];
const interpretTriple = rotate(
  (i) => {
    const names = at(GAMES, i + 1);
    const s = search(6591, i, (r) => {
      const t: Triple = [r.int(2, 18) / 4, r.int(1, 16) / 4, r.int(1, 12) / 4];
      const rows = purchases(r);
      if (Math.abs(det3(rows[0], rows[1], rows[2])) < 2 || new Set(t).size < 3) return false;
      return { t, rows: rows.map((row) => plane(row, t)), extra: [r.int(2, 6), 0, r.int(2, 6)] };
    });
    const k = i % 3;
    const other = (k + 1) % 3;
    const say = (name: number, value: number) => `One ${names[name]} costs ${usd(s.t[value])}`;
    const place = ["first", "second", "third"][k];
    return q(
      `${s.rows.map((row) => `${list(row.slice(0, 3), names)} cost ${usd(row[3])}.`).join(" ")} Write a system for the prices. Give the solution as the ordered triple (x, y, z). Here x is the price of one ${names[0]}, y is the price of one ${names[1]} and z is the price of one ${names[2]}.`,
      [
        ["x, in dollars", s.t[0]],
        ["y, in dollars", s.t[1]],
        ["z, in dollars", s.t[2]],
        sorted(
          `Meaning of the ${place} number of the triple`,
          [say(k, k), say(other, other), say(k, other), say(other, k)],
          say(k, k),
        ),
        [
          `Cost of ${several(s.extra[0], names[0])} and ${several(s.extra[2], names[2])}, in dollars`,
          tidy(s.extra[0] * s.t[0] + s.extra[2] * s.t[2]),
        ],
      ],
      "Each number of the triple is the value of one variable. Keep the order x, y, z. Then use the meaning of each variable.",
    );
  },
  (i) => {
    const names = at(MIXES, i);
    const s = search(6592, i, (r) => {
      const [m, k] = [r.int(1, 7), r.int(2, 3)];
      const n: Triple = [m, r.int(1, 14), k * m];
      const cents = [16 * r.int(18, 34), 16 * r.int(10, 17), 16 * r.int(18, 30)];
      const total = n[0] + n[1] + n[2];
      const cost = n.reduce((a, v, j) => a + (v * cents[j]) / 16, 0);
      // The total mass and the relation leave one variable. Its coefficient must not be zero.
      if (cents[0] + k * cents[2] === (1 + k) * cents[1] || total > 32) return false;
      return { n, k, cents, total, cost };
    });
    const price = (c: number) => `$${(c / 100).toFixed(2)}`;
    return q(
      `A bag contains ${s.total} oz of ${names[0]}, ${names[1]} and ${names[2]}. The contents cost ${price(s.cost)}. The price for one pound is ${price(s.cents[0])} for ${names[0]}, ${price(s.cents[1])} for ${names[1]} and ${price(s.cents[2])} for ${names[2]}. The mass of the ${names[2]} is ${s.k} times the mass of the ${names[0]}. One pound is 16 oz. Write a system of three equations. Then state each mass.`,
      [
        ...names.map((n, j): Field => [`Mass of the ${n}, in oz`, s.n[j]]),
        [`Cost of the ${names[1]} in the bag, in dollars`, tidy((s.n[1] * s.cents[1]) / 1600)],
      ],
      "Write one equation for the total mass, one for the cost and one for the relation of two masses. Use the same unit of mass in each equation.",
    );
  },
  (i) => {
    const kind = at(THREE, i);
    const [who, what, A, S, C] = at(SHOWS, i + 2);
    const s = search(6593, i, (r) => {
      const [k, half] = kind === 2 ? [r.of([2, 4]), 0.5] : [r.int(2, 4), 0];
      const c = r.int(6, 40) + half;
      const n: Triple = [kind === 1 ? -r.int(2, 12) : r.int(8, 60) + half, k * c, c];
      const prices = [r.int(5, 10) * 2, r.int(2, 4) * 2, r.int(1, 3) * 2];
      const total = n[0] + n[1] + n[2];
      const money = prices[0] * n[0] + prices[1] * n[1] + prices[2] * n[2];
      if (prices[1] <= prices[2] || !isWhole(total) || !isWhole(money)) return false;
      return total > 20 && money > 0 && { n, k, prices, total, money };
    });
    return q(
      `A report says: ${who.replace("sells", "sold")} ${s.total} ${what} for $${s.money}. The price was $${s.prices[0]} for each ${A} ${one(what)}, $${s.prices[1]} for each ${S} ${one(what)} and $${s.prices[2]} for each ${C} ${one(what)}. The number of ${S} ${what} was ${s.k} times the number of ${C} ${what}. Write a system. Solve it for the triple (a, s, c). Here a, s and c are the numbers of ${A}, ${S} and ${C} ${what}. Then decide if the report can be correct.`,
      [
        ["a", s.n[0]],
        ["s", s.n[1]],
        ["c", s.n[2]],
        pick("Can the report be correct?", REAL, REAL[kind]),
      ],
      "Solve the system first, also if a value looks strange. Then think about what each number counts.",
    );
  },
  (i) => {
    const [thing, unit, job] = at(
      [
        ["Press", "pages", "print"],
        ["Pump", "liters", "move"],
        ["Machine", "bottles", "fill"],
      ],
      i,
    );
    const s = search(6594, i, (r) => {
      const t: Triple = [10 * r.int(4, 40), 10 * r.int(4, 40), 10 * r.int(4, 40)];
      const all = t[0] + t[1] + t[2];
      const minutes = r.int(3, 15);
      return new Set(t).size === 3 && { t, all, minutes };
    });
    const [x, y, z] = s.t;
    const fastest = Math.max(x, y, z);
    const names = ["A", "B", "C"].map((n) => `${thing} ${n}`);
    return q(
      `Three machines work at constant rates. ${thing} A and ${thing.toLowerCase()} B together ${job} ${x + y} ${unit} per minute. ${thing} B and ${thing.toLowerCase()} C together ${job} ${y + z} ${unit} per minute. ${thing} A for 2 minutes and ${thing.toLowerCase()} C for 1 minute ${job} ${2 * x + z} ${unit}. Let the triple (a, b, c) give the three rates. Write a system, solve it and use the triple.`,
      [
        [`a, in ${unit} per minute`, x],
        [`b, in ${unit} per minute`, y],
        [`c, in ${unit} per minute`, z],
        pick("Which is the fastest?", names, names[s.t.indexOf(fastest)]),
        [
          `Time for all three together to ${job} ${s.all * s.minutes} ${unit}, in minutes`,
          s.minutes,
        ],
      ],
      "Each sentence gives one equation for the rates a, b and c. After you solve the system, add the rates of the machines that work together.",
    );
  },
);

// ---------- 660: absolute value equations with graphs ----------

const COUNTS = ["No common point", "Exactly one common point", "Two common points"];
/** The chart of y = a|x − h| + k in a small window. */
const vee = (a: number, h: number, k: number, reach: number): Chart => {
  const f = (x: number) => a * Math.abs(x - h) + k;
  return {
    kind: "curve",
    points: [h - reach, h, h + reach].map((x): Point => [x, tidy(f(x))]),
    description: `A V-shaped graph with its corner at ${pt(h, k)}. It goes through ${pt(h - reach, f(h - reach))} and ${pt(h + reach, f(h + reach))}. The two arms continue beyond the window.`,
  };
};
const barGraphs = rotate(
  (i) => {
    const [h, k] = search(6601, i, (r) => {
      const v = [r.int(-12, 12), r.int(1, 14)];
      return v[0] !== 0 && v[0] !== v[1] && v;
    });
    return q(
      `Solve ${moved(1, h, 0)} = ${k} by graphing on paper. Graph y = ${moved(1, h, 0)} and the horizontal line y = ${k}. Read the common points.`,
      [
        ["x-coordinate of the vertex of the V-shaped graph", h],
        ["y-coordinate of each common point", k],
        ["Smaller solution x", h - k],
        ["Larger solution x", h + k],
      ],
      "Mark the vertex first. Then go up along each arm with the slope 1 or −1 until you reach the horizontal line.",
    );
  },
  (i) => {
    const [top, bottom, h, k, d] = search(6602, i, (r) => {
      const s = oneSlope(r);
      if (!s || s[1] > 3 || (s[0] === 1 && s[1] === 1)) return false;
      const v = [r.int(-8, 8), r.int(-8, 8), s[1] * r.int(1, 5)];
      return v[1] !== 0 && Math.abs(v[2]) < 13 && [...s, ...v];
    });
    const line = k + (top / bottom) * d;
    const bars = moved(1, h, 0);
    const factor =
      bottom === 1
        ? moved(top, h, k)
        : `${top < 0 ? "−" : ""}(${Math.abs(top)}/${bottom})${bars}${k < 0 ? " − " : " + "}${Math.abs(k)}`;
    return q(
      `Solve ${factor} = ${num(line)} by graphing. Graph y = ${factor} and y = ${num(line)} on paper or with a graphing calculator.`,
      [
        ["x-coordinate of the vertex", h],
        ["y-coordinate of the vertex", k],
        ["Smaller x-value of a common point", h - d],
        ["Larger x-value of a common point", h + d],
      ],
      "Find the vertex. Use the factor as the slope of the right arm. Go along the two arms to the height of the horizontal line.",
    );
  },
  (i) => {
    const [b, h, k] = search(6603, i, (r) => {
      const v = [r.int(2, 8), r.int(-18, 18) / 2, 0];
      v[2] = v[0] * (r.int(1, 12) / 2);
      return v[1] !== 0 && isWhole(v[0] * v[1]) && isWhole(v[2]) && v;
    });
    const inside = sum([b, "x"], [-b * h, ""]);
    return q(
      `Solve |${inside}| = ${num(k)} by graphing. Graph y = |${inside}| and y = ${num(k)} on paper. ${FRACTION}`,
      [
        ["x-coordinate of the vertex of the V-shaped graph", h],
        ["Slope of the right arm of the V-shaped graph", b],
        ["Smaller solution x", tidy(h - k / b)],
        ["Larger solution x", tidy(h + k / b)],
      ],
      "The vertex is at the point where the expression between the bars is 0. The coefficient of x gives the slopes of the two arms.",
    );
  },
  (i) => {
    const kind = at(THREE, i);
    const [a, h, k, line] = search(6604, i, (r) => {
      const v = [r.of([-4, -3, -2, -1, 1, 2, 3, 4]), r.int(-9, 9), r.int(-9, 9), 0];
      if (!v[1] || !v[2]) return false;
      const gap = kind === 1 ? 0 : (kind === 2 ? 1 : -1) * Math.abs(v[0]) * r.int(1, 6);
      v[3] = v[2] + Math.sign(v[0]) * gap;
      return v;
    });
    const text = moved(a, h, k);
    const step = Math.abs(line - k) / Math.abs(a) || 2;
    const sets = [`x = ${num(h - step)} or x = ${num(h + step)}`, `Only x = ${num(h)}`, NONE];
    return q(
      `Graph y = ${text} and the horizontal line y = ${num(line)}. Use the common points of the two graphs to solve ${text} = ${num(line)}.`,
      [
        ["y-coordinate of the vertex", k],
        pick("Common points of the two graphs", COUNTS, COUNTS[kind]),
        pick("Solution set of the equation", sets, sets[2 - kind]),
      ],
      "Find the vertex and the direction in which the V-shaped graph opens. Then compare the height of the vertex with the horizontal line.",
    );
  },
  (i) => {
    const [a, h, k, one, two] = search(6605, i, (r) => {
      const v = [r.of([-2, -1, 1, 2]), r.int(-4, 4), r.int(-5, 5), r.int(1, 4), r.int(1, 4)];
      const [low, high] = [v[1] - 5, v[1] + 5];
      const end = v[2] + 5 * v[0];
      return v[3] < v[4] && low * high < 0 && Math.abs(end) <= 8 && v[1] !== 0 && v;
    });
    const at1 = k + a * one;
    const at2 = k + a * two;
    return q(
      `The graph shows the absolute value function y = f(x). Imagine or draw horizontal lines to solve f(x) = ${num(at1)} and f(x) = ${num(at2)}. Read the solutions from the graph.`,
      [
        [`f(x) = ${num(at1)}: smaller solution`, h - one],
        [`f(x) = ${num(at1)}: larger solution`, h + one],
        [`f(x) = ${num(at2)}: smaller solution`, h - two],
        [`f(x) = ${num(at2)}: larger solution`, h + two],
      ],
      "Find the height of the horizontal line on the y-axis. Move left and right at this height until you meet the graph. Read the x-values there.",
      vee(a, h, k, 5),
    );
  },
);

export const b49: SkillQuestions[] = [
  { id: "math.us-hs.skill.source-objective-4-5", make: conditional },
  { id: "math.us-hs.skill.source-objective-4-6", make: independence },
  {
    id: "math.us-hs.skill.compare-two-or-more-functions-represented-as-graphs-tables-e",
    make: compareFunctions,
  },
  {
    id: "math.us-hs.skill.graph-linear-equations-using-slope-intercept-standard-and-po",
    make: lineGraphs,
  },
  { id: "math.us-hs.skill.source-objective-4-7", make: transformations },
  {
    id: "math.us-hs.skill.identify-equations-with-no-solution-or-infinitely-many-solut",
    make: specialEquations,
  },
  {
    id: "math.us-hs.skill.interpret-solutions-of-linear-inequalities-in-context",
    make: ineqContext,
  },
  { id: "math.us-hs.skill.source-objective-2-14", make: barEquations },
  { id: "math.us-hs.skill.source-objective-4-10", make: rotate(...only(tolerance, 4, 0, 2, 3)) },
  {
    id: "math.us-hs.skill.solve-systems-of-equations-by-graphing-substitution-and-elim",
    make: rotate(...only(systems, 5, 1, 2, 3, 4)),
  },
  { id: "math.us-hs.skill.source-objective-4-8", make: limits },
  {
    id: "math.us-hs.skill.apply-linear-programming-to-real-world-optimization-problems",
    make: programs,
  },
  { id: "math.us-hs.skill.source-objective-1-12", make: vertices },
  { id: "math.us-hs.skill.source-objective-2-12", make: objectives },
  { id: "math.us-hs.skill.source-objective-1-13", make: threeVariables },
  { id: "math.us-hs.skill.source-objective-2-13", make: setUp },
  { id: "math.us-hs.skill.source-objective-3-13", make: interpretTriple },
  { id: "math.us-hs.skill.source-objective-1-14", make: barGraphs },
];
