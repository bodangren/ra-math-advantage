import { q, round, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
const total = (list: number[]) => list.reduce((a, b) => a + b, 0);
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const listed = (names: string[]) => `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
/** The options keep their order. */
const fixed = (label: string, correct: string, options: string[]): Field => [
  label,
  correct,
  options,
];
/** A whole number from lo to hi. The same inputs always give the same number. */
const draw = (lo: number, hi: number, ...keys: number[]) => {
  let h = 2166136261;
  for (const k of keys) {
    h = Math.imul(h ^ (k + 17), 16777619);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
  }
  return lo + ((h >>> 0) % (hi - lo + 1));
};
/** Puts the correct option in a different place from seed to seed. */
const pick = (label: string, i: number, correct: string, ...others: string[]): Field => {
  const options = [...others].sort();
  options.splice(draw(0, others.length, i, label.length, others.length), 0, correct);
  return [label, correct, options];
};
/** The first result that satisfies the condition. */
const first = <T>(make: (k: number) => T, ok: (t: T) => boolean): T => {
  for (let k = 0; k < 5000; k++) {
    const t = make(k);
    if (ok(t)) return t;
  }
  throw new Error("No numbers satisfy the condition.");
};
/** False if x is near a rounding tie at this number of decimal places. */
const clear = (x: number, places = 1) => {
  const y = x * 10 ** places;
  return Math.abs(y - Math.floor(y) - 0.5) > 0.02;
};
const percent = (n: number, d: number, places = 1) => round((100 * n) / d, places);
const different = (list: number[]) => new Set(list).size === list.length;

// ---------- survey situations ----------

/** pl completes "students who ...". sg completes "The student ...". */
type Cat = { name: string; pl: string; sg: string };
type Context = {
  intro: string;
  unit: string;
  one: string;
  rel: string;
  a: { name: string; cats: Cat[] };
  b: { name: string; cats: Cat[] };
  /** Two properties and a question that are not in a table of these two variables. */
  extra: string[];
};
const cat = (name: string, pl: string, sg: string): Cat => ({ name, pl, sg });

const CONTEXTS: Context[] = [
  {
    intro: "A school records the language and the grade of each student in a group.",
    unit: "students",
    one: "student",
    rel: "who",
    a: {
      name: "language",
      cats: ["Spanish", "French", "German"].map((n) => cat(n, `study ${n}`, `studies ${n}`)),
    },
    b: {
      name: "grade",
      cats: ["grade 9", "grade 10", "grade 11"].map((n) => cat(n, `are in ${n}`, `is in ${n}`)),
    },
    extra: ["play a sport", "ride a bus", "What is the mean test score of the students?"],
  },
  {
    intro: "A veterinarian records the animal and the purpose of each visit.",
    unit: "pets",
    one: "pet",
    rel: "that",
    a: {
      name: "purpose",
      cats: [
        cat("exam", "come for an exam", "comes for an exam"),
        cat("shots", "come for shots", "comes for shots"),
        cat("grooming", "come for grooming", "comes for grooming"),
      ],
    },
    b: {
      name: "animal",
      cats: ["dog", "cat", "rabbit"].map((n) => cat(n, `are ${n}s`, `is a ${n}`)),
    },
    extra: ["wear a collar", "live in a city", "What is the mean age of the pets?"],
  },
  {
    intro: "Each voter selects one school mascot. The school also records the class of each voter.",
    unit: "voters",
    one: "voter",
    rel: "who",
    a: {
      name: "mascot",
      cats: ["Panthers", "Hornets", "Lions"].map((n) =>
        cat(n, `select the ${n}`, `selects the ${n}`),
      ),
    },
    b: {
      name: "class",
      cats: [
        cat("freshman", "are freshmen", "is a freshman"),
        cat("sophomore", "are sophomores", "is a sophomore"),
        cat("junior", "are juniors", "is a junior"),
      ],
    },
    extra: ["go to each game", "play in the band", "Why do the voters like their mascot?"],
  },
  {
    intro: "A student records the type and the drive system of each vehicle in a parking lot.",
    unit: "vehicles",
    one: "vehicle",
    rel: "that",
    a: {
      name: "vehicle type",
      cats: ["hatchback", "sedan", "van"].map((n) => cat(n, `are ${n}s`, `is a ${n}`)),
    },
    b: {
      name: "drive system",
      cats: ["front-wheel drive", "rear-wheel drive", "all-wheel drive"].map((n) =>
        cat(n, `have ${n}`, `has ${n}`),
      ),
    },
    extra: ["are red", "are new", "What is the mean age of the vehicles?"],
  },
  {
    intro: "An online poll asks each family for its favorite pie and its region.",
    unit: "families",
    one: "family",
    rel: "that",
    a: {
      name: "pie",
      cats: ["apple", "pumpkin", "pecan"].map((n) => cat(n, `prefer ${n} pie`, `prefers ${n} pie`)),
    },
    b: {
      name: "region",
      cats: ["West", "South", "Midwest"].map((n) =>
        cat(n, `live in the ${n}`, `lives in the ${n}`),
      ),
    },
    extra: ["own a car", "have a dog", "How many pies does each family eat in one year?"],
  },
  {
    intro: "A shop records the type and the size of each drink that it sells.",
    unit: "drinks",
    one: "drink",
    rel: "that",
    a: {
      name: "drink type",
      cats: [
        cat("tea", "contain tea", "contains tea"),
        cat("coffee", "contain coffee", "contains coffee"),
        cat("juice", "contain juice", "contains juice"),
      ],
    },
    b: {
      name: "size",
      cats: ["small", "medium", "large"].map((n) => cat(n, `are ${n}`, `is ${n}`)),
    },
    extra: ["are cold", "contain sugar", "What is the mean price of the drinks?"],
  },
  {
    intro: "Bird watchers record the species and the location of each bird.",
    unit: "birds",
    one: "bird",
    rel: "that",
    a: {
      name: "species",
      cats: ["swallow", "cardinal", "goldfinch"].map((n) =>
        cat(n, n === "goldfinch" ? "are goldfinches" : `are ${n}s`, `is a ${n}`),
      ),
    },
    b: {
      name: "location",
      cats: [
        cat("feeder", "are at the feeder", "is at the feeder"),
        cat("pond", "are at the pond", "is at the pond"),
        cat("field", "are in the field", "is in the field"),
      ],
    },
    extra: ["are female", "are young", "What is the mean mass of the birds?"],
  },
  {
    intro:
      "A store records the device and the age group of each shopper. Each shopper buys one device.",
    unit: "shoppers",
    one: "shopper",
    rel: "who",
    a: {
      name: "device",
      cats: ["phone", "tablet", "laptop"].map((n) => cat(n, `buy a ${n}`, `buys a ${n}`)),
    },
    b: {
      name: "age group",
      cats: [
        cat("teenager", "are teenagers", "is a teenager"),
        cat("adult", "are adults", "is an adult"),
        cat("senior", "are seniors", "is a senior"),
      ],
    },
    extra: ["pay with cash", "use a coupon", "How many shoppers will return their device?"],
  },
  {
    intro: "A theater records the type of film and the day for each ticket that it sells.",
    unit: "tickets",
    one: "ticket",
    rel: "that",
    a: {
      name: "film type",
      cats: [
        cat("comedy", "are for a comedy", "is for a comedy"),
        cat("drama", "are for a drama", "is for a drama"),
        cat("documentary", "are for a documentary", "is for a documentary"),
      ],
    },
    b: {
      name: "day",
      cats: ["Friday", "Saturday", "Sunday"].map((n) => cat(n, `are for ${n}`, `is for ${n}`)),
    },
    extra: ["are for a child", "are free", "What is the mean price of the tickets?"],
  },
  {
    intro: "A gym asks each member for a favorite activity and the usual time of a visit.",
    unit: "members",
    one: "member",
    rel: "who",
    a: {
      name: "activity",
      cats: ["swimming", "tennis", "yoga"].map((n) => cat(n, `prefer ${n}`, `prefers ${n}`)),
    },
    b: {
      name: "time",
      cats: ["morning", "afternoon", "evening"].map((n) =>
        cat(n, `come in the ${n}`, `comes in the ${n}`),
      ),
    },
    extra: ["come by bus", "have a trainer", "What is the mean age of the members?"],
  },
];

// ---------- two-way tables ----------

type Table = {
  c: Context;
  rowName: string;
  colName: string;
  rows: Cat[];
  cols: Cat[];
  m: number[][];
  /** Row totals, column totals and the grand total. */
  R: number[];
  C: number[];
  N: number;
};
type Scene = Omit<Table, "m" | "R" | "C" | "N">;

/** The situation, its orientation and its categories change with i. The salt separates the skills. */
const scene = (i: number, salt: number, nr: number, nc: number): Scene => {
  const c = at(CONTEXTS, i * 3 + salt);
  const [x, y] = Math.floor((i + salt) / 2) % 2 ? [c.b, c.a] : [c.a, c.b];
  const some = (cats: Cat[], n: number, from: number) =>
    [0, 1, 2]
      .map((k) => at(cats, from + k))
      .slice(0, n)
      .sort((p, r) => cats.indexOf(p) - cats.indexOf(r));
  return {
    c,
    rowName: x.name,
    colName: y.name,
    rows: some(x.cats, nr, i),
    cols: some(y.cats, nc, i + salt),
  };
};
const withCounts = (s: Scene, m: number[][]): Table => {
  const R = m.map(total);
  return { ...s, m, R, C: s.cols.map((_, c) => total(m.map((row) => row[c]))), N: total(R) };
};
/** Each count is different, and no percentage of the table is near a rounding tie. */
const good = (t: Table) =>
  different([...t.m.flat(), ...t.R, ...t.C, t.N]) &&
  t.m.every((row, r) =>
    row.every((x, c) => [t.N, t.R[r], t.C[c]].every((d) => clear((100 * x) / d))),
  ) &&
  [...t.R, ...t.C].every((x) => clear((100 * x) / t.N));
const data = (
  i: number,
  salt: number,
  nr: number,
  nc: number,
  lo = 8,
  hi = 69,
  ok: (t: Table) => boolean = () => true,
): Table => {
  const s = scene(i, salt, nr, nc);
  return first(
    (k) =>
      withCounts(
        s,
        s.rows.map((_, r) => s.cols.map((__, c) => draw(lo, hi, i, salt, r, c, k))),
      ),
    (t) => good(t) && ok(t),
  );
};
/** A table with a grand total that makes each relative frequency exact to one decimal place. */
const roundTable = (
  i: number,
  salt: number,
  nr: number,
  nc: number,
  N: number,
  ok: (t: Table) => boolean = () => true,
): Table => {
  const s = scene(i, salt, nr, nc);
  const mean = N / (nr * nc);
  return first(
    (k) => {
      const m = s.rows.map((_, r) =>
        s.cols.map((__, c) =>
          draw(Math.ceil(mean * 0.35), Math.floor(mean * 1.5), i, salt, r, c, k),
        ),
      );
      m[nr - 1][nc - 1] += N - total(m.flat());
      return withCounts(s, m);
    },
    (t) => t.m[nr - 1][nc - 1] >= mean * 0.3 && good(t) && ok(t),
  );
};

type Cell = number | string;
/** The rows of a table in text. The order of the columns is in the first line. */
const grid = (s: Scene, cells: Cell[][], R?: Cell[], C?: Cell[], N?: Cell) =>
  [
    `Columns (${s.colName}), in this order: ${s.cols.map((x) => x.name).join(", ")}${R ? ", total" : ""}.`,
    ...cells.map(
      (row, r) => `${cap(s.rows[r].name)}: ${[...row, ...(R ? [R[r]] : [])].join(", ")}`,
    ),
    ...(C ? [`Total: ${[...C, ...(N === undefined ? [] : [N])].join(", ")}`] : []),
  ].join("\n");
const full = (t: Table) => grid(t, t.m, t.R, t.C, t.N);
const body = (t: Table) => grid(t, t.m);

type Base = "row" | "col" | "all";
/** A cell of the relative frequency table as text, for example 15.0%. */
const pctText = (n: number, d: number) => `${percent(n, d).toFixed(1)}%`;
const pctCells = (t: Table, base: Base) =>
  t.m.map((row, r) =>
    row.map((x, c) => pctText(x, base === "all" ? t.N : base === "row" ? t.R[r] : t.C[c])),
  );

const who = (s: Scene, ...cats: Cat[]) =>
  `the ${s.c.unit} ${s.c.rel} ${cats.map((x) => x.pl).join(" and ")}`;
const everyone = (s: Scene) => `all the ${s.c.unit}`;
const numberOf = (s: Scene, ...cats: Cat[]) => `Number of ${who(s, ...cats).slice(4)}`;
const TENTH = "to the nearest tenth";
const share = (group: string, s: Scene, what: Cat[], note = TENTH) =>
  `Among ${group}, percent ${s.c.rel} ${what.map((x) => x.pl).join(" and ")} (${note})`;
/** A complete sentence for a relative frequency. */
const says = (group: string, p: string, what: Cat[]) =>
  `Among ${group}, ${p} ${what.map((x) => x.pl).join(" and ")}.`;
const asks = (group: string, what: Cat[]) =>
  `Among ${group}, what percent ${what.map((x) => x.pl).join(" and ")}?`;
/** Four statements with the same percentage. The place gives the correct one. */
const meanings = (
  s: Scene,
  p: string,
  r: Cat,
  c: Cat,
): Record<"joint" | "byRow" | "byCol" | "rowTotal" | "colTotal", string> => ({
  joint: says(everyone(s), p, [r, c]),
  byRow: says(who(s, r), p, [c]),
  byCol: says(who(s, c), p, [r]),
  rowTotal: says(everyone(s), p, [r]),
  colTotal: says(everyone(s), p, [c]),
});
const names = (cats: Cat[]) => cats.map((x) => x.name);
const NUMBER_ONLY = "Enter each percentage without the percent sign.";
const FRACTION_NOTE = "You can enter a fraction such as 3/4.";

// ---------- 392: overall joint relative frequency ----------

const jointRelative = rotate(
  (i) => {
    const t = data(i, 1, 3, 2);
    const [r, c] = [i % 3, Math.floor(i / 3) % 2];
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\nFind one joint relative frequency for the whole table. ${NUMBER_ONLY}`,
      [
        [numberOf(t, t.rows[r], t.cols[c]), t.m[r][c]],
        [`Number of ${t.c.unit} in the whole table`, t.N],
        [share(everyone(t), t, [t.rows[r], t.cols[c]]), percent(t.m[r][c], t.N)],
      ],
      "Find the cell where the row and the column meet. Divide its count by the grand total. Then change the result to a percentage.",
    );
  },
  (i) => {
    const t = data(i, 2, 2, 3);
    const [r, c] = [i % 2, i % 3];
    const [r2, c2] = [1 - r, (c + 1) % 3];
    return q(
      `${t.c.intro} The table shows the counts. It has no totals.\n${body(t)}\nFind the grand total. Then find two joint relative frequencies for the whole table. ${NUMBER_ONLY}`,
      [
        ["Grand total", t.N],
        [share(everyone(t), t, [t.rows[r], t.cols[c]]), percent(t.m[r][c], t.N)],
        [share(everyone(t), t, [t.rows[r2], t.cols[c2]]), percent(t.m[r2][c2], t.N)],
      ],
      "Add all the counts first. A joint relative frequency compares one cell with the grand total.",
    );
  },
  (i) => {
    const t = data(i, 3, 2, 2, 12, 95);
    const [r, c] = [i % 2, Math.floor(i / 2) % 2];
    const [x, y] = [t.rows[r], t.cols[c]];
    return q(
      `${t.c.intro} There are ${t.N} ${t.c.unit} in all. Of these, ${t.R[r]} ${x.pl} and ${t.C[c]} ${y.pl}. Exactly ${t.m[r][c]} ${t.c.unit} are in both of these groups. Find the joint relative frequency of ${who(t, x, y)}. ${FRACTION_NOTE}`,
      [
        ["Joint relative frequency as a fraction", t.m[r][c] / t.N],
        ["Joint relative frequency as a percent (to the nearest tenth)", percent(t.m[r][c], t.N)],
      ],
      "Decide which count belongs to both groups. Then decide which count includes everyone.",
    );
  },
  (i) => {
    const t = data(i, 4, 3, 3, 8, 69, (d) => different(d.m.flat().map((x) => percent(x, d.N))));
    const [r, c] = [i % 3, (i + Math.floor(i / 3)) % 3];
    const [r2, c2] = [(r + 1) % 3, (c + 2) % 3];
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\nOne cell of the table has a joint relative frequency of ${pctText(t.m[r][c], t.N)} for the whole table. Find this cell. Then find the joint relative frequency of a different cell. ${NUMBER_ONLY}`,
      [
        [
          `Which ${t.rowName} has the cell with ${pctText(t.m[r][c], t.N)}?`,
          t.rows[r].name,
          names(t.rows),
        ],
        [
          `Which ${t.colName} has the cell with ${pctText(t.m[r][c], t.N)}?`,
          t.cols[c].name,
          names(t.cols),
        ],
        [share(everyone(t), t, [t.rows[r2], t.cols[c2]]), percent(t.m[r2][c2], t.N)],
      ],
      "Multiply the grand total by the given percentage. Look for a cell with approximately this count.",
    );
  },
);

// ---------- 393: overall marginal relative frequency ----------

const wholeClear = (t: Table) => [...t.R, ...t.C].every((x) => clear((100 * x) / t.N, 0));
const marginalRelative = rotate(
  (i) => {
    const t = data(i, 5, 3, 2, 8, 69, wholeClear);
    const [r, c] = [i % 3, Math.floor(i / 2) % 2];
    const note = "to the nearest whole percent";
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\nFind two marginal relative frequencies for the whole table. ${NUMBER_ONLY}`,
      [
        [share(everyone(t), t, [t.rows[r]], note), percent(t.R[r], t.N, 0)],
        [share(everyone(t), t, [t.cols[c]], note), percent(t.C[c], t.N, 0)],
      ],
      "A marginal frequency is a total at the end of a row or a column. Divide it by the grand total.",
    );
  },
  (i) => {
    const t = data(i, 6, 2, 3);
    const [r, c] = [Math.floor(i / 2) % 2, i % 3];
    return q(
      `${t.c.intro} The table shows the counts. It has no totals.\n${body(t)}\nFind the totals that you need. Then find two marginal relative frequencies for the whole table. ${NUMBER_ONLY}`,
      [
        ["Grand total", t.N],
        [numberOf(t, t.cols[c]), t.C[c]],
        [share(everyone(t), t, [t.cols[c]]), percent(t.C[c], t.N)],
        [share(everyone(t), t, [t.rows[r]]), percent(t.R[r], t.N)],
      ],
      "Add the counts in the row or the column for each group. Then compare each total with the total of all the counts.",
    );
  },
  (i) => {
    const t = data(i, 7, 2, 2, 12, 95);
    const r = i % 2;
    const x = t.rows[r];
    const parts = t.cols.map((y, c) => `${t.m[r][c]} ${t.c.unit} ${x.pl} and ${y.pl}`);
    return q(
      `${t.c.intro} There are only two groups for the ${t.colName}: ${listed(names(t.cols))}. The records show that ${parts.join(". Also, ")}. There are ${t.N} ${t.c.unit} in all. Find the marginal relative frequency of ${who(t, x)}. ${FRACTION_NOTE}`,
      [
        [numberOf(t, x), t.R[r]],
        ["Marginal relative frequency as a fraction", t.R[r] / t.N],
        ["Marginal relative frequency as a percent (to the nearest tenth)", percent(t.R[r], t.N)],
      ],
      "Add the two joint frequencies first. The sum is the marginal frequency.",
    );
  },
  (i) => {
    const t = data(i, 8, 3, 3, 8, 69, (d) =>
      different([...d.R, ...d.C].map((x) => percent(x, d.N))),
    );
    const k = (i * 5 + 1) % 6;
    const groups = [...t.rows, ...t.cols];
    const sums = [...t.R, ...t.C];
    const j = (k + 3) % 6;
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\nOne group has a marginal relative frequency of ${pctText(sums[k], t.N)} for the whole table. Find this group. Then find the marginal relative frequency of a different group. ${NUMBER_ONLY}`,
      [
        [`Group with ${pctText(sums[k], t.N)}`, groups[k].name, names(groups)],
        [share(everyone(t), t, [groups[j]]), percent(sums[j], t.N)],
      ],
      "Multiply the grand total by the given percentage. Look for approximately this number in the totals.",
    );
  },
);

// ---------- 394: scaling from overall to conditional ----------

const scalingReason = (i: number, whole: string, group: string, forward: boolean): Field =>
  pick(
    forward
      ? "You change an overall relative frequency to the conditional one. What occurs?"
      : "You change a conditional relative frequency to the overall one. What occurs?",
    i,
    ...((forward ? [0, 1, 2, 3] : [1, 0, 2, 3]).map(
      (k) =>
        [
          `Same count. The denominator changes from ${whole} to ${group}.`,
          `Same count. The denominator changes from ${group} to ${whole}.`,
          `Same denominator. The count changes from ${whole} to ${group}.`,
          `Same denominator. The count changes from ${group} to ${whole}.`,
        ][k],
    ) as [string, string, string, string]),
  );
const scaling = rotate(
  (i) => {
    const s = scene(i, 9, 3, 2);
    const g = s.cols[i % 2];
    const p = first(
      (k) => [0, 1, 2].map((r) => draw(2, 24, i, 9, r, k)),
      (v) =>
        different(v) &&
        total(v) >= 12 &&
        total(v) <= 60 &&
        total(v) !== 50 &&
        clear(100 / total(v)) &&
        v.every((x) => clear((100 * x) / total(v))),
    );
    const sum = total(p);
    const N = 180 + 5 * draw(0, 60, i, 9);
    const r = i % 3;
    return q(
      `${s.c.intro} There are ${N} ${s.c.unit}. The overall relative frequencies for the ${s.colName} "${g.name}" are:\n${s.rows.map((x, k) => `${cap(x.name)}: ${p[k]}%`).join("\n")}\nThese are all the values for the ${s.rowName}. You change them to conditional relative frequencies based on ${s.colName}. Use the given percentages as exact values.`,
      [
        [share(everyone(s), s, [g], "percent of the whole table"), sum],
        [`The overall value is multiplied by which number (${TENTH})?`, round(100 / sum, 1)],
        [share(who(s, g), s, [s.rows[r]]), percent(p[r], sum)],
        scalingReason(i, String(N), `the "${g.name}" total`, i % 2 === 0),
      ],
      "Add the given percentages to find the part of the whole table that this group has. In a conditional table, this part becomes 100%.",
    );
  },
  (i) => {
    const s = scene(i, 10, 2, 2);
    const [g, x] = [s.rows[i % 2], s.cols[Math.floor(i / 2) % 2]];
    const f = at([4, 2.5, 5, 8, 2, 10, 1.6, 12.5], i);
    const T = at([40, 80, 120, 200, 160], i);
    const n = first(
      (k) => draw(Math.ceil(T * 0.15), Math.floor(T * 0.85), i, 10, k),
      (v) => clear((100 * v) / T) && clear((100 * v) / (T * f)) && v * 2 !== T,
    );
    return q(
      `${s.c.intro} There are ${T * f} ${s.c.unit} in all. Of these, ${T} ${g.pl}. Of these ${T} ${s.c.unit}, ${n} ${x.pl}. Compare the overall and the conditional relative frequency of the same count. ${NUMBER_ONLY}`,
      [
        [share(everyone(s), s, [g, x]), percent(n, T * f)],
        [share(who(s, g), s, [x]), percent(n, T)],
        ["The exact conditional value is how many times the exact overall value?", f],
        scalingReason(i, String(T * f), String(T), i % 2 === 1),
      ],
      "Divide the same count by the grand total and then by the group total. Compare the two denominators.",
    );
  },
  (i) => {
    const t = data(i, 11, 3, 2, 8, 69, (d) => d.R.every((x) => clear(d.N / x, 2)));
    const big = t.R.indexOf(Math.min(...t.R));
    const others = [0, 1, 2].filter((r) => r !== big);
    const r = others[i % 2];
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\nYou change the overall relative frequencies to conditional relative frequencies based on ${t.rowName}. In each row, all the values are multiplied by one number.`,
      [
        [
          `Row "${t.rows[r].name}": multiplied by which number (to the nearest hundredth)?`,
          round(t.N / t.R[r], 2),
        ],
        [`Which row is multiplied by the greatest number?`, t.rows[big].name, names(t.rows)],
        [`What is the greatest number (to the nearest hundredth)?`, round(t.N / t.R[big], 2)],
      ],
      "Write the overall and the conditional fraction for one cell. The numerators are equal. Compare the denominators.",
    );
  },
  (i) => {
    const s = scene(i, 12, 2, 2);
    const [g, x] = [s.cols[i % 2], s.rows[Math.floor(i / 2) % 2]];
    const f = at([5, 4, 2, 2.5, 8, 10, 20], i);
    const overall = at([3, 6, 4, 7, 2, 4.5, 8, 5, 3.5, 9, 2.5], i) / (f >= 10 ? 2 : 1);
    const N = at([400, 800, 1200, 2000], i);
    return q(
      `${s.c.intro} There are ${N} ${s.c.unit}. For the group "${x.name}, ${g.name}", the overall relative frequency is ${overall}%. The conditional relative frequency based on ${s.colName} is ${round(overall * f, 4)}%. The two percentages are exact.`,
      [
        ["The conditional value is how many times the overall value?", f],
        [share(everyone(s), s, [g], "exact percent"), 100 / f],
        [numberOf(s, g), N / f],
      ],
      `The multiplier is the grand total divided by the number of ${who(s, g).slice(4)}. Use this relation to find the group.`,
    );
  },
);

// ---------- 395: overall and conditional tables ----------

const KINDS: Base[] = ["all", "row", "col"];
const kindText = (s: Scene, base: Base) =>
  base === "all"
    ? "Overall relative frequencies"
    : `Conditional, based on ${base === "row" ? s.rowName : s.colName}`;
const kindField = (label: string, s: Scene, base: Base) =>
  fixed(
    label,
    kindText(s, base),
    KINDS.map((k) => kindText(s, k)),
  );
const under = (t: Table, base: Base, r: number, c: number) =>
  base === "all" ? t.N : base === "row" ? t.R[r] : t.C[c];
const shareIn = (t: Table, base: Base, r: number, c: number) =>
  base === "all"
    ? share(everyone(t), t, [t.rows[r], t.cols[c]])
    : base === "row"
      ? share(who(t, t.rows[r]), t, [t.cols[c]])
      : share(who(t, t.cols[c]), t, [t.rows[r]]);
const compareTables = rotate(
  (i) => {
    const t = data(i, 13, 2, 3);
    const base = KINDS[i % 3];
    const other = KINDS[(i + 1 + (Math.floor(i / 3) % 2)) % 3];
    const [r, c] = [i % 2, (i + 1) % 3];
    return q(
      `${t.c.intro} The first table shows the counts.\n${full(t)}\nTable P shows percentages from the same data.\n${grid(t, pctCells(t, base))}\nDecide which type of table P is. Then find a value for a different type of table. ${NUMBER_ONLY}`,
      [
        kindField("Type of Table P", t, base),
        [
          `Denominator that Table P uses for "${t.rows[r].name}, ${t.cols[c].name}"`,
          under(t, base, r, c),
        ],
        [shareIn(t, other, r, c), percent(t.m[r][c], under(t, other, r, c))],
      ],
      "Add the percentages in one row, in one column and in the whole table. Look for a sum of approximately 100%.",
    );
  },
  (i) => {
    const t = data(i, 14, 2, 2, 12, 90);
    const [p, s] = at(
      [
        ["all", "row"],
        ["col", "all"],
        ["row", "col"],
        ["all", "col"],
        ["row", "all"],
        ["col", "row"],
      ] as [Base, Base][],
      i,
    );
    const [r, c] = [Math.floor(i / 2) % 2, i % 2];
    return q(
      `${t.c.intro} The first table shows the counts.\n${full(t)}\nTables P and Q show percentages from the same data.\nTable P. ${grid(t, pctCells(t, p))}\nTable Q. ${grid(t, pctCells(t, s))}\nCompare the two tables. Look at the cell for "${t.rows[r].name}, ${t.cols[c].name}".`,
      [
        kindField("Type of Table P", t, p),
        kindField("Type of Table Q", t, s),
        ["Denominator of this cell in Table P", under(t, p, r, c)],
        ["Denominator of this cell in Table Q", under(t, s, r, c)],
      ],
      "In each table, find the numbers that add to approximately 100%. They show which total is the whole.",
    );
  },
  (i) => {
    const t = data(i, 15, 3, 2);
    const base = KINDS[(i + 1) % 3];
    const [r, c] = [Math.floor(i / 3) % 3, i % 2];
    const [x, y] = [t.rows[r], t.cols[c]];
    const question =
      base === "all"
        ? asks(everyone(t), [x, y])
        : base === "row"
          ? asks(who(t, x), [y])
          : asks(who(t, y), [x]);
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\nYou can make three relative frequency tables from these counts. Which one answers this question directly? "${question}" Then answer the question. ${NUMBER_ONLY}`,
      [
        kindField("Table that answers the question directly", t, base),
        ["Denominator for the answer", under(t, base, r, c)],
        [`Answer to the question (percent, ${TENTH})`, percent(t.m[r][c], under(t, base, r, c))],
      ],
      'Read the words after "Among". They name the group that is the whole.',
    );
  },
  (i) => {
    const [nr, nc] = i % 2 ? [2, 3] : [3, 2];
    const t = data(i, 16, nr, nc);
    const [r, c] = [i % nr, Math.floor(i / 2) % nc];
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\nYou change the counts to exact percentages in three tables. Table A is overall. Table B is conditional, based on ${t.rowName}. Table C is conditional, based on ${t.colName}. Compare the sums of the percentages in the cells. Do not include a total row or a total column.`,
      [
        [`Table A: sum in the row "${t.rows[r].name}" (${TENTH})`, percent(t.R[r], t.N)],
        [`Table B: sum in the row "${t.rows[r].name}"`, 100],
        [`Table B: sum of all the cells`, 100 * nr],
        [`Table C: sum of all the cells`, 100 * nc],
        [`Table A: sum in the column "${t.cols[c].name}" (${TENTH})`, percent(t.C[c], t.N)],
      ],
      "In each table, decide which cells together make one whole. Each whole is 100%.",
    );
  },
);

// ---------- 396: conditional relative frequency table ----------

const based = (s: Scene, base: Base) =>
  `Construct a conditional relative frequency table based on ${base === "row" ? s.rowName : s.colName}.`;
const conditionalTable = rotate(
  (i) => {
    const t = data(i, 17, 2, 2, 12, 95);
    const base = KINDS[1 + (i % 2)];
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\n${based(t, base)} Give the four percentages. ${NUMBER_ONLY}`,
      [0, 1, 2, 3].map((k): Field => {
        const [r, c] = [Math.floor(k / 2), k % 2];
        return [
          `${cap(t.rows[r].name)}, ${t.cols[c].name} (percent, ${TENTH})`,
          percent(t.m[r][c], under(t, base, r, c)),
        ];
      }),
      `The words "based on" name the variable that gives the denominators. Use the total of each of its groups.`,
    );
  },
  (i) => {
    // The facts are about the row groups. The table is based on the column variable.
    const t = data(i, 18, 2, 2, 25, 99);
    const flip = i % 2;
    const [y0, y1] = flip ? [t.cols[1], t.cols[0]] : t.cols;
    const [c0, c1] = flip ? [1, 0] : [0, 1];
    return q(
      `${t.c.intro} Each ${t.c.one} is in one of two groups for the ${t.colName}: ${listed(names(t.cols))}.\n${cap(t.rows[0].name)}: ${t.R[0]} ${t.c.unit}. Of these, ${t.m[0][c0]} ${y0.pl}.\n${cap(t.rows[1].name)}: ${t.R[1]} ${t.c.unit}. Of these, ${t.m[1][c1]} ${y1.pl}.\n${based(t, "col")} ${NUMBER_ONLY}`,
      [
        [numberOf(t, y0), t.C[c0]],
        ...[c0, c1].flatMap((c) =>
          t.rows.map((x, r): Field => [
            `${cap(x.name)}, ${t.cols[c].name} (percent, ${TENTH})`,
            percent(t.m[r][c], t.C[c]),
          ]),
        ),
      ],
      `First make the table of counts. Find the missing counts by subtraction. Then use the totals for the ${t.colName} as denominators.`,
    );
  },
  (i) => {
    const t = data(i, 19, 3, 2);
    const c = i % 2;
    const r = Math.floor(i / 2) % 3;
    return q(
      `${t.c.intro} The table shows the counts. It has no totals.\n${body(t)}\n${based(t, "col")} Give one complete group of the new table and one cell of the other group. ${NUMBER_ONLY}`,
      [
        [`Denominator for the group "${t.cols[c].name}"`, t.C[c]],
        ...[...t.rows.map((_, k) => [k, c]), [r, 1 - c]].map(([k, d]): Field => [
          `${cap(t.rows[k].name)}, ${t.cols[d].name} (percent, ${TENTH})`,
          percent(t.m[k][d], t.C[d]),
        ]),
      ],
      `Add the counts for each ${t.colName}. Each group must have a sum of approximately 100%.`,
    );
  },
  (i) => {
    const t = data(i, 20, 3, 2);
    const c = i % 2;
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\n${based(t, "row")} Give the cells below. ${NUMBER_ONLY}`,
      [...t.rows.map((_, r) => [r, c]), [i % 3, 1 - c]].map(([r, d]): Field => [
        `${cap(t.rows[r].name)}, ${t.cols[d].name} (percent, ${TENTH})`,
        percent(t.m[r][d], t.R[r]),
      ]),
      `Each ${t.rowName} is one group. The denominator changes from row to row.`,
    );
  },
);

// ---------- 397: overall relative frequency table ----------

const overallCell = (t: Table, r: number, c: number): Field => [
  `${cap(t.rows[r].name)}, ${t.cols[c].name} (percent, ${TENTH})`,
  percent(t.m[r][c], t.N),
];
const overallTable = rotate(
  (i) => {
    const t = data(i, 21, 2, 2, 12, 95);
    const c = i % 2;
    return q(
      `${t.c.intro} The table shows the counts. It has no totals.\n${body(t)}\nConstruct the overall relative frequency table in percents. Give the four cells and one total. ${NUMBER_ONLY}`,
      [
        ...[0, 1, 2, 3].map((k) => overallCell(t, Math.floor(k / 2), k % 2)),
        [
          `Total for "${t.cols[c].name}" (percent, ${TENTH}, from the counts)`,
          percent(t.C[c], t.N),
        ],
      ],
      "Add all the counts. Use this grand total as the denominator for each cell.",
    );
  },
  (i) => {
    const t = data(i, 22, 3, 2);
    const c = i % 2;
    const r = Math.floor(i / 2) % 3;
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\nConstruct the overall relative frequency table in percents. Give the cells and the totals below. ${NUMBER_ONLY}`,
      [
        ...[0, 1, 2].map((k) => overallCell(t, k, c)),
        [
          `Total for "${t.cols[c].name}" (percent, ${TENTH}, from the counts)`,
          percent(t.C[c], t.N),
        ],
        [
          `Total for "${t.rows[r].name}" (percent, ${TENTH}, from the counts)`,
          percent(t.R[r], t.N),
        ],
      ],
      "The grand total is the denominator for each cell and for each total.",
    );
  },
  (i) => {
    const t = data(i, 23, 2, 3);
    const facts = t.rows
      .flatMap((x, r) => t.cols.map((y, c) => `${t.m[r][c]} ${x.pl} and ${y.pl}`))
      .map((f, k, all) => all[(k * 5 + i) % 6]);
    const cells = [0, 1, 2].map((c) => [(c + i) % 2, c]);
    return q(
      `${t.c.intro} Of the ${t.c.unit}:\n${facts.join("\n")}\nMake a table. Then construct the overall relative frequency table in percents. ${NUMBER_ONLY}`,
      [
        ["Grand total of the counts", t.N],
        ...cells.map(([r, c]) => overallCell(t, r, c)),
        [
          `Total for "${t.rows[i % 2].name}" (percent, ${TENTH}, from the counts)`,
          percent(t.R[i % 2], t.N),
        ],
      ],
      `Use one row for each ${t.rowName} and one column for each ${t.colName}. Then divide by the sum of all the counts.`,
    );
  },
  (i) => {
    const N = at([200, 500, 250, 125], i);
    const t = roundTable(i, 24, 2, 2, N);
    const p = (x: number) => round((100 * x) / N, 1);
    const [r, c] = [i % 2, Math.floor(i / 2) % 2];
    return q(
      `${t.c.intro} There are ${N} ${t.c.unit} in the overall relative frequency table. Some values are known, and they are exact.\n${cap(t.rows[r].name)}, ${t.cols[c].name}: ${t.m[r][c]} ${t.c.unit}\nTotal for "${t.rows[r].name}": ${p(t.R[r])}%\nTotal for "${t.cols[c].name}": ${p(t.C[c])}%\nThe table has two groups for the ${t.rowName} (${listed(names(t.rows))}) and two for the ${t.colName} (${listed(names(t.cols))}). Complete the table in exact percents.`,
      [
        [r, c],
        [r, 1 - c],
        [1 - r, c],
        [1 - r, 1 - c],
      ].map(([a, b]): Field => [
        `${cap(t.rows[a].name)}, ${t.cols[b].name} (percent)`,
        p(t.m[a][b]),
      ]),
      "Change the given count to a percent of the grand total. Then use the totals. All the cells together make 100%.",
    );
  },
);

// ---------- 398: two-way frequency tables ----------

const frequencyTable = rotate(
  (i) => {
    const N = at([200, 100, 250, 300, 150], i);
    const t = roundTable(i, 25, 2, 2, N, (d) => (100 * d.R[0]) % d.N === 0);
    const [r, c] = [i % 2, Math.floor(i / 2) % 2];
    return q(
      `${t.c.intro} There are ${N} ${t.c.unit}. The ${t.rowName} is "${t.rows[0].name}" for ${(100 * t.R[0]) / N}% of them. It is "${t.rows[1].name}" for all the others. Exactly ${t.m[r][c]} ${t.c.unit} ${t.rows[r].pl} and ${t.cols[c].pl}. In total, ${t.C[c]} ${t.c.unit} ${t.cols[c].pl}. All the others ${t.cols[1 - c].pl}. Make a two-way frequency table. Give these numbers from your table.`,
      [
        [numberOf(t, t.rows[0]), t.R[0]],
        [numberOf(t, t.rows[r], t.cols[1 - c]), t.m[r][1 - c]],
        [numberOf(t, t.rows[1 - r], t.cols[c]), t.m[1 - r][c]],
        [numberOf(t, t.rows[1 - r], t.cols[1 - c]), t.m[1 - r][1 - c]],
        [numberOf(t, t.cols[1 - c]), t.C[1 - c]],
      ],
      "Write the grand total in the corner of the table. Change the percentage to a count. Then complete each row and column by subtraction.",
    );
  },
  (i) => {
    const N = at([200, 250, 125, 100, 500], i);
    const t = roundTable(i, 26, 3, 2, N, (d) => d.R[2] > d.R[0]);
    const p = (x: number) => `${round((100 * x) / N, 1)}%`;
    const [x, y, z] = t.rows;
    return q(
      `${t.c.intro} There are ${N} ${t.c.unit}. Of these, ${p(t.C[0])} ${t.cols[0].pl}, ${p(t.R[0])} ${x.pl}, and ${p(t.m[1][1])} ${y.pl} and ${t.cols[1].pl}. The number of ${t.c.unit} ${t.c.rel} ${z.pl} is ${t.R[2] - t.R[0]} more than the number ${t.c.rel} ${x.pl}. Exactly ${t.m[2][1]} ${t.c.unit} ${z.pl} and ${t.cols[1].pl}. The table has three groups for the ${t.rowName} and two groups for the ${t.colName}: ${listed(names(t.cols))}. Make a two-way frequency table.`,
      [
        [numberOf(t, z), t.R[2]],
        [numberOf(t, y), t.R[1]],
        [numberOf(t, y, t.cols[0]), t.m[1][0]],
        [numberOf(t, x, t.cols[1]), t.m[0][1]],
        [numberOf(t, x, t.cols[0]), t.m[0][0]],
      ],
      "Change each percentage to a count of the grand total. Write the known counts in the table. Then find a row or a column with only one empty cell.",
    );
  },
  (i) => {
    const t = data(i, 27, 3, 2);
    // Three patterns of empty cells. Each one has a unique solution.
    const cells: Cell[][] = t.m.map((row) => [...row]);
    const R: Cell[] = [...t.R];
    const fields: Field[] = [];
    const hide = (r: number, c: number) => {
      cells[r][c] = "?";
      fields.push([numberOf(t, t.rows[r], t.cols[c]), t.m[r][c]]);
    };
    const [a, b, d] = [i % 3, (i + 1) % 3, (i + 2) % 3];
    const c = Math.floor(i / 3) % 2;
    hide(a, c);
    hide(b, 1 - c);
    R[d] = "?";
    fields.push([numberOf(t, t.rows[d]), t.R[d]]);
    fields.push([numberOf(t, t.cols[c]), t.C[c]]);
    fields.push([`Number of ${t.c.unit} in the whole table`, t.N]);
    return q(
      `${t.c.intro} Some numbers of the two-way frequency table are missing. Each question mark is a missing number.\n${grid(t, cells, R, ["?", "?"], "?")}\nComplete the table.`,
      fields,
      "Start with a row that has only one missing number. The two counts in a row must add to the row total.",
    );
  },
  (i) => {
    const s = scene(i, 28, 2, 2);
    const k = at([2, 3, 4], i);
    const t = first(
      (j) => {
        const x = draw(6, 25, i, 28, j);
        return withCounts(s, [
          [x, k * x],
          [draw(10, 60, i, 29, j), draw(10, 60, i, 30, j)],
        ]);
      },
      (d) => different([...d.m.flat(), ...d.R, ...d.C, d.N]),
    );
    const [x, y] = s.rows;
    const words = ["Two", "Three", "Four"][k - 2];
    return q(
      `${s.c.intro} There are ${t.N} ${s.c.unit}. The ${s.rowName} is "${x.name}" for ${t.R[0]} of them and "${y.name}" for the others. The ${s.colName} is "${s.cols[0].name}" for ${t.C[0]} of all the ${s.c.unit} and "${s.cols[1].name}" for the others. ${words} times as many ${s.c.unit} are in the cell "${x.name}, ${s.cols[1].name}" as in the cell "${x.name}, ${s.cols[0].name}". Make a two-way frequency table.`,
      [
        [numberOf(t, x, s.cols[0]), t.m[0][0]],
        [numberOf(t, x, s.cols[1]), t.m[0][1]],
        [numberOf(t, y, s.cols[0]), t.m[1][0]],
        [numberOf(t, y, s.cols[1]), t.m[1][1]],
        [numberOf(t, s.cols[1]), t.C[1]],
      ],
      `Look at the row for "${x.name}". Divide its total into equal parts. Decide how many parts are in each cell.`,
    );
  },
);

// ---------- 399: a related question and its solution ----------

const relatedQuestions = (s: Scene, x: Cat, y: Cat): Record<Base | "rowTotal", string> => ({
  all: asks(everyone(s), [x, y]),
  row: asks(who(s, x), [y]),
  col: asks(who(s, y), [x]),
  rowTotal: asks(everyone(s), [x]),
});
const relatedQuestion = rotate(
  (i) => {
    const t = data(i, 31, 2, 3);
    const base = KINDS[i % 3];
    const [r, c] = [Math.floor(i / 3) % 2, (i * 2) % 3];
    const { [base]: correct, ...others } = relatedQuestions(t, t.rows[r], t.cols[c]);
    return q(
      `${t.c.intro} You make this two-way table.\n${full(t)}\nYou want to write a question about the table. Your solution starts with ${t.m[r][c]} ÷ ${under(t, base, r, c)}. Select the question that agrees with this solution. Then complete the solution. ${NUMBER_ONLY}`,
      [
        pick("Question that agrees with the solution", i, correct, ...Object.values(others)),
        [`Answer to the question (percent, ${TENTH})`, percent(t.m[r][c], under(t, base, r, c))],
      ],
      "Find the denominator of the solution in the table. It gives the group that the question must name first.",
    );
  },
  (i) => {
    const t = data(i, 32, 3, 2);
    const base = KINDS[(i + 1) % 3];
    const [r, c] = [i % 3, Math.floor(i / 3) % 2];
    const correct = relatedQuestions(t, t.rows[r], t.cols[c])[base];
    return q(
      `${t.c.intro} You make this two-way table.\n${full(t)}\nA classmate gives you four ideas for a question. The solution must use only the data in this table. Select the correct idea. Then write its solution. ${NUMBER_ONLY}`,
      [
        pick(
          "Question that the table can answer",
          i,
          correct,
          asks(who(t, i % 2 ? t.rows[r] : t.cols[c]), [cat("", t.c.extra[0], "")]),
          asks(everyone(t), [i % 2 ? t.cols[c] : t.rows[r], cat("", t.c.extra[1], "")]),
          t.c.extra[2],
        ),
        ["Numerator of the solution (a count from the table)", t.m[r][c]],
        ["Denominator of the solution (a count from the table)", under(t, base, r, c)],
        [`Answer (percent, ${TENTH})`, percent(t.m[r][c], under(t, base, r, c))],
      ],
      `The table has only two variables: ${t.rowName} and ${t.colName}. Look for the question that uses only these variables.`,
    );
  },
  (i) => {
    const s = scene(i, 33, 2, 2);
    const p = at([40, 25, 60, 75, 20, 35, 80, 45, 55, 65, 30], i);
    const byRow = i % 2 === 0;
    const T = at([80, 60, 40, 120, 100], i);
    const x = (T * p) / 100;
    const [a, b] = first(
      (k) => [draw(12, 70, i, 33, k), draw(12, 70, i, 34, k)],
      (v) => different([...v, x, T - x, T, v[0] + v[1]]),
    );
    const [g, y] = byRow ? [s.rows[0], s.cols[0]] : [s.cols[0], s.rows[0]];
    const m = byRow
      ? [
          [x, "?"],
          [a, b],
        ]
      : [
          [x, a],
          ["?", b],
        ];
    return q(
      `${s.c.intro} You make your own data for a two-way table. One count is not selected yet.\n${grid(s, m)}\nYour question is: "${asks(who(s, g), [y])}" You want the answer to be exactly ${p}%. Find the numbers that make the table and the solution agree.`,
      [
        [numberOf(s, g), T],
        ["Missing count", T - x],
        ["Grand total of the completed table", T + a + b],
      ],
      `The known count is ${p}% of one total. Find this total first.`,
    );
  },
  (i) => {
    const t = data(i, 35, 2, 2, 12, 95);
    const [asked, used] = at(
      [
        ["row", "all"],
        ["col", "row"],
        ["all", "col"],
        ["row", "col"],
        ["col", "all"],
        ["all", "row"],
      ] as [Base, Base][],
      i,
    );
    const [r, c] = [Math.floor(i / 2) % 2, (i + Math.floor(i / 6)) % 2];
    const n = t.m[r][c];
    const set = relatedQuestions(t, t.rows[r], t.cols[c]);
    const { [used]: matches, ...others } = set;
    return q(
      `${t.c.intro} A classmate makes this two-way table.\n${full(t)}\nThe classmate writes a question and a solution.\nQuestion: "${set[asked]}"\nSolution: ${n} ÷ ${under(t, used, r, c)} = ${pctText(n, under(t, used, r, c))}\nThe solution does not agree with the question. Correct the solution. Then find the question that the first solution answers. ${NUMBER_ONLY}`,
      [
        ["Correct denominator for the question", under(t, asked, r, c)],
        [`Correct answer to the question (percent, ${TENTH})`, percent(n, under(t, asked, r, c))],
        pick("Question that the first solution answers", i, matches, ...Object.values(others)),
      ],
      "Compare the denominator in the solution with the group that the question names first.",
    );
  },
);

// ---------- 400: reversed conditional questions ----------

const reversed = rotate(
  (i) => {
    const t = data(i, 36, 3, 2);
    const [r, c] = [i % 3, Math.floor(i / 2) % 2];
    const [x, y] = [t.rows[r], t.cols[c]];
    const pair: Field[] = [
      ["Denominator for question 1", t.R[r]],
      [`Answer to question 1 (percent, ${TENTH})`, percent(t.m[r][c], t.R[r])],
      ["Denominator for question 2", t.C[c]],
      [`Answer to question 2 (percent, ${TENTH})`, percent(t.m[r][c], t.C[c])],
    ];
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\nQuestion 1: ${asks(who(t, x), [y])}\nQuestion 2: ${asks(who(t, y), [x])}\nThe two questions use the same cell. Find the denominator and the answer for each one. ${NUMBER_ONLY}`,
      pair,
      "Each question gives a different group first. That group is the whole.",
    );
  },
  (i) => {
    const t = data(i, 37, 2, 3);
    const [r, c] = [Math.floor(i / 2) % 2, i % 3];
    const [x, y] = [t.rows[r], t.cols[c]];
    const given = i % 2 === 0;
    const [a, b] = given ? [y, x] : [x, y];
    const set = relatedQuestions(t, x, y);
    const P = (p: Cat, g: Cat) => `P(${p.name} | ${g.name})`;
    const d = given ? t.R[r] : t.C[c];
    const e = given ? t.C[c] : t.R[r];
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\nOne ${t.c.one} is selected at random. Compare the probabilities ${P(a, b)} and ${P(b, a)}. Give each one as a percent. ${NUMBER_ONLY}`,
      [
        pick(
          `Question that ${P(a, b)} answers`,
          i,
          given ? set.row : set.col,
          given ? set.col : set.row,
          set.all,
          set.rowTotal,
        ),
        [`${P(a, b)} (percent, ${TENTH})`, percent(t.m[r][c], d)],
        [`${P(b, a)} (percent, ${TENTH})`, percent(t.m[r][c], e)],
      ],
      "The group after the vertical bar is known. Use the total of this group as the denominator.",
    );
  },
  (i) => {
    const t = data(i, 38, 2, 2, 20, 99);
    const [r, c] = [i % 2, Math.floor(i / 2) % 2];
    const [x, y] = [t.rows[r], t.cols[c]];
    const both = i % 3;
    const set = relatedQuestions(t, x, y);
    const base = KINDS[both];
    const { [base]: correct, ...others } = set;
    return q(
      `${t.c.intro} There are ${t.N} ${t.c.unit}. Of these, ${t.C[c]} ${y.pl}. There are ${t.m[r][c]} ${t.c.unit} ${t.c.rel} ${x.pl} and ${y.pl}. There are ${t.m[r][1 - c]} other ${t.c.unit} ${t.c.rel} ${x.pl}. ${NUMBER_ONLY}`,
      [
        [share(who(t, x), t, [y]), percent(t.m[r][c], t.R[r])],
        [share(who(t, y), t, [x]), percent(t.m[r][c], t.C[c])],
        pick(
          `Question with the answer ${t.m[r][c]} ÷ ${under(t, base, r, c)}`,
          i,
          correct,
          ...Object.values(others),
        ),
      ],
      "Find the total of each group. One total is given. The other total is a sum.",
    );
  },
  (i) => {
    const t = data(i, 39, 3, 2);
    const [r, c] = [i % 3, i % 2];
    const [x, y] = [t.rows[r], t.cols[c]];
    const byRow = Math.floor(i / 2) % 2 === 0;
    const [g, h] = byRow ? [x, y] : [y, x];
    const [dg, dh] = byRow ? [t.R[r], t.C[c]] : [t.C[c], t.R[r]];
    const p = pctText(t.m[r][c], dh);
    const all = meanings(t, p, x, y);
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\nA report says: "${says(who(t, g), p, [h])}" The writer used the correct cell, but the report reverses the two groups. Correct the report. ${NUMBER_ONLY}`,
      [
        ["Denominator that the writer used", dh],
        pick(
          `Correct sentence for ${p}`,
          i,
          byRow ? all.byCol : all.byRow,
          byRow ? all.byRow : all.byCol,
          all.joint,
          byRow ? all.rowTotal : all.colTotal,
        ),
        [share(who(t, g), t, [h]), percent(t.m[r][c], dg)],
      ],
      "Calculate the percentage with each of the two group totals. Find the total that gives the number in the report.",
    );
  },
);

// ---------- 401: counts from rounded relative frequencies ----------

/** A table of rounded percentages. Each way to calculate gives the same rounded counts. */
const rounded = (i: number, salt: number, nr: number, nc: number, step: number) => {
  const s = scene(i, salt, nr, nc);
  const mean = 100 / (nr * nc);
  return first(
    (k) => {
      const N = draw(140, 480, i, salt, k, 99);
      const u = s.rows.map((_, r) =>
        s.cols.map((__, c) =>
          draw(Math.ceil((mean * 0.3) / step), Math.floor((mean * 1.5) / step), i, salt, r, c, k),
        ),
      );
      u[nr - 1][nc - 1] += Math.round(100 / step) - total(u.flat());
      const p = u.map((row) => row.map((x) => round(x * step, 1)));
      const t = withCounts(
        s,
        p.map((row) => row.map((x) => Math.round((x * N) / 100))),
      );
      const pR = p.map((row) => round(total(row), 1));
      const pC = s.cols.map((_, c) =>
        round(
          p.reduce((a, row) => a + row[c], 0),
          1,
        ),
      );
      return { t, N, p, pR, pC };
    },
    ({ t, N, p, pR, pC }) =>
      p[nr - 1][nc - 1] >= mean * 0.3 &&
      t.N === N &&
      different(t.m.flat()) &&
      p.flat().every((x) => clear((x * N) / 100, 0) && Math.abs(((x * N) / 100) % 1) > 0.02) &&
      pR.every((x, r) => clear((x * N) / 100, 0) && Math.round((x * N) / 100) === t.R[r]) &&
      pC.every((x, c) => clear((x * N) / 100, 0) && Math.round((x * N) / 100) === t.C[c]),
  );
};
const COUNT_NOTE = "The percentages are rounded. Estimate each count to the nearest whole number.";
const pTable = (s: Scene, p: number[][], places: number) =>
  grid(
    s,
    p.map((row) => row.map((x) => `${x.toFixed(places)}%`)),
  );
const estimateCounts = rotate(
  (i) => {
    const { t, N, p } = rounded(i, 40, 3, 2, 1);
    const [r, c] = [i % 3, Math.floor(i / 3) % 2];
    return q(
      `${t.c.intro} There are ${N} ${t.c.unit} in all. The table shows the overall relative frequencies.\n${pTable(t, p, 0)}\nMake a table of the joint and marginal frequencies. ${COUNT_NOTE}`,
      [
        [numberOf(t, t.rows[r], t.cols[c]), t.m[r][c]],
        [numberOf(t, t.rows[(r + 1) % 3], t.cols[1 - c]), t.m[(r + 1) % 3][1 - c]],
        [numberOf(t, t.rows[r]), t.R[r]],
        [numberOf(t, t.cols[c]), t.C[c]],
      ],
      "Each percentage is a part of the grand total. Multiply to find the counts in the cells. Then add to find the totals.",
    );
  },
  (i) => {
    const { t, N, p } = rounded(i, 41, 2, 3, 0.1);
    const [r, c] = [i % 2, (i + 1) % 3];
    return q(
      `${t.c.intro} There are ${N} ${t.c.unit} in all. The table shows the overall relative frequencies.\n${pTable(t, p, 1)}\nMake a table of the joint and marginal frequencies. ${COUNT_NOTE}`,
      [
        ...t.cols.map((y, k): Field => [numberOf(t, t.rows[r], y), t.m[r][k]]),
        [numberOf(t, t.rows[r]), t.R[r]],
        [numberOf(t, t.cols[c]), t.C[c]],
      ],
      "Write each percentage as a decimal. Multiply it by the grand total.",
    );
  },
  (i) => {
    const { t, N, p } = rounded(i, 42, 2, 2, 1);
    const [r, c] = [i % 2, Math.floor(i / 2) % 2];
    const shown = p.map((row, a) => row.map((x, b) => (a === r && b === c ? "?" : `${x}%`)));
    return q(
      `${t.c.intro} There are ${N} ${t.c.unit} in all. The table shows the overall relative frequencies. One value is missing.\n${grid(t, shown)}\nThe four percentages have a sum of exactly 100%. Find the missing percentage. Then make a table of the counts. ${COUNT_NOTE}`,
      [
        ["Missing percentage", p[r][c]],
        [numberOf(t, t.rows[r], t.cols[c]), t.m[r][c]],
        [numberOf(t, t.rows[1 - r], t.cols[c]), t.m[1 - r][c]],
        [numberOf(t, t.cols[c]), t.C[c]],
        [numberOf(t, t.rows[r]), t.R[r]],
      ],
      "All the cells of an overall table add to 100%. Then multiply each percentage by the grand total.",
    );
  },
  (i) => {
    const { t, N, p, pR, pC } = rounded(i, 43, 2, 2, 1);
    const [r, c] = [i % 2, Math.floor(i / 2) % 2];
    return q(
      `${t.c.intro} There are ${N} ${t.c.unit} in all. A report gives these overall relative frequencies.\n${cap(t.rows[r].name)}: ${pR[r]}%\n${cap(t.cols[c].name)}: ${pC[c]}%\n${cap(t.rows[r].name)} and ${t.cols[c].name}: ${p[r][c]}%\nThe table has two groups for the ${t.rowName} (${listed(names(t.rows))}) and two for the ${t.colName} (${listed(names(t.cols))}). Make a table of the counts. ${COUNT_NOTE}`,
      [
        [numberOf(t, t.rows[r], t.cols[c]), t.m[r][c]],
        [numberOf(t, t.rows[r]), t.R[r]],
        [numberOf(t, t.cols[c]), t.C[c]],
        [numberOf(t, t.rows[r], t.cols[1 - c]), t.m[r][1 - c]],
        [numberOf(t, t.rows[1 - r], t.cols[1 - c]), t.m[1 - r][1 - c]],
      ],
      "Change the three given percentages to counts. Write them in a table. Then subtract to find the other counts.",
    );
  },
);

// ---------- 402: claims about categorical data ----------

const VERDICTS = ["Both claims", "Only claim A", "Only claim B", "Neither claim"];
const verdict = (a: boolean, b: boolean) => VERDICTS[a ? (b ? 0 : 1) : b ? 2 : 3];
const verdictField = (a: boolean, b: boolean) =>
  fixed("Which claims are correct?", verdict(a, b), VERDICTS);
const gap = (a: number, b: number) => Math.abs(a - b) > 0.02;
const claims = rotate(
  (i) => {
    const r = i % 3;
    const parts = (t: Table) => {
      const p = [0, 1].map((c) => t.m[r][c] / t.C[c]);
      return {
        p,
        a: [0, 1].every((c) => t.m[r][c] === Math.max(...t.m.map((row) => row[c]))),
        b: p[1] > p[0],
      };
    };
    const t = data(i, 44, 3, 2, 12, 75, (d) => {
      const { p, a, b } = parts(d);
      return gap(p[0], p[1]) && verdict(a, b) === VERDICTS[i % 4];
    });
    const { a, b } = parts(t);
    const x = t.rows[r];
    const [y0, y1] = t.cols;
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\nClaim A: "${cap(x.name)}" is the most frequent ${t.rowName} for "${y0.name}" and also for "${y1.name}".\nClaim B: A higher percent of ${who(t, y1)} than of ${who(t, y0)} ${x.pl}.\nUse conditional relative frequencies to evaluate the claims. ${NUMBER_ONLY}`,
      [
        [share(who(t, y0), t, [x]), percent(t.m[r][0], t.C[0])],
        [share(who(t, y1), t, [x]), percent(t.m[r][1], t.C[1])],
        verdictField(a, b),
      ],
      `The claims compare groups by ${t.colName}. Use the total of each of these groups. For claim A, compare all the values in each group.`,
    );
  },
  (i) => {
    const r = i % 2;
    const parts = (t: Table) => ({
      p: [0, 1].map((c) => t.m[r][c] / t.C[c]),
      a: t.m[r][0] > t.m[r][1],
      b: t.m[r][0] / t.C[0] > t.m[r][1] / t.C[1],
    });
    const t = data(i, 45, 2, 2, 12, 95, (d) => {
      const { p, a, b } = parts(d);
      return gap(p[0], p[1]) && verdict(a, b) === VERDICTS[(i + 1) % 4];
    });
    const { a, b } = parts(t);
    const x = t.rows[r];
    const [y0, y1] = t.cols;
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\nLook at ${who(t, x)}.\nClaim A: In this group, there are more ${t.c.unit} ${t.c.rel} ${y0.pl} than ${t.c.unit} ${t.c.rel} ${y1.pl}.\nClaim B: "${cap(x.name)}" has a higher relative frequency for "${y0.name}" than for "${y1.name}". Each relative frequency is based on ${t.colName}.\nEvaluate the claims. ${NUMBER_ONLY}`,
      [
        [share(who(t, y0), t, [x]), percent(t.m[r][0], t.C[0])],
        [share(who(t, y1), t, [x]), percent(t.m[r][1], t.C[1])],
        verdictField(a, b),
      ],
      "One claim compares counts. The other claim compares parts of two groups. Use the table for the first and percentages for the second.",
    );
  },
  (i) => {
    const [r, c] = [i % 3, Math.floor(i / 2) % 2];
    const parts = (t: Table) => {
      const p = [t.m[r][c] / t.R[r], t.m[r][c] / t.C[c]];
      return { p, a: p[0] > 0.5, b: p[1] > 0.5 };
    };
    const t = data(i, 46, 3, 2, 8, 90, (d) => {
      const { p, a, b } = parts(d);
      return p.every((x) => gap(x, 0.5) && x < 0.85) && verdict(a, b) === VERDICTS[(i + 2) % 4];
    });
    const { a, b } = parts(t);
    const [x, y] = [t.rows[r], t.cols[c]];
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\nClaim A: Among ${who(t, x)}, more than half ${y.pl}.\nClaim B: Among ${who(t, y)}, more than half ${x.pl}.\nUse conditional relative frequencies to evaluate the claims. ${NUMBER_ONLY}`,
      [
        [share(who(t, x), t, [y]), percent(t.m[r][c], t.R[r])],
        [share(who(t, y), t, [x]), percent(t.m[r][c], t.C[c])],
        verdictField(a, b),
      ],
      "The two claims use the same count but different groups. Compare each percentage with 50%.",
    );
  },
);

// ---------- 403: meaning of a conditional relative frequency ----------

const conditionalMeaning = rotate(
  (i) => {
    const base = KINDS[1 + (i % 2)];
    const t = data(i, 47, 2, 3);
    const [r, c] = [Math.floor(i / 2) % 2, i % 3];
    const d = under(t, base, r, c);
    const p = pctText(t.m[r][c], d);
    const all = meanings(t, p, t.rows[r], t.cols[c]);
    const [g, x] = base === "row" ? [t.rows[r], t.cols[c]] : [t.cols[c], t.rows[r]];
    return q(
      `${t.c.intro} This is a conditional relative frequency table. It is based on ${base === "row" ? t.rowName : t.colName}.\n${grid(t, pctCells(t, base))}\nThe value for "${t.rows[r].name}, ${t.cols[c].name}" is ${p}. Interpret this value. Then use it to complete the last statement.`,
      [
        pick(
          `Meaning of ${p}`,
          i,
          base === "row" ? all.byRow : all.byCol,
          base === "row" ? all.byCol : all.byRow,
          all.joint,
          base === "row" ? all.colTotal : all.rowTotal,
        ),
        [
          `Among ${who(t, g)}, percent that is not in the group "${x.name}" (use ${p})`,
          round(100 - percent(t.m[r][c], d), 1),
        ],
      ],
      `The table is based on one variable. In each group of this variable, the percentages have a sum of approximately 100%.`,
    );
  },
  (i) => {
    const base = KINDS[1 + (Math.floor(i / 2) % 2)];
    const t = data(i, 48, 2, 2, 12, 95);
    const [r, c] = [i % 2, Math.floor(i / 3) % 2];
    const d = under(t, base, r, c);
    const all = meanings(t, "this percent", t.rows[r], t.cols[c]);
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\nYou calculate ${t.m[r][c]} ÷ ${d}. Write the result as a percent. Then interpret it. ${NUMBER_ONLY}`,
      [
        [`${t.m[r][c]} ÷ ${d} (percent, ${TENTH})`, percent(t.m[r][c], d)],
        pick(
          "Meaning of the result",
          i,
          base === "row" ? all.byRow : all.byCol,
          base === "row" ? all.byCol : all.byRow,
          all.joint,
          base === "row" ? all.rowTotal : all.colTotal,
        ),
      ],
      "Find the denominator in the table. It is the total of one group. The sentence must name this group first.",
    );
  },
  (i) => {
    const s = scene(i, 49, 2, 2);
    const byRow = i % 2 === 0;
    const [x, y] = [s.rows[Math.floor(i / 2) % 2], s.cols[i % 3 ? 0 : 1]];
    const [g, w] = byRow ? [x, y] : [y, x];
    const p = at([24, 35, 62, 45, 18, 74, 56, 38, 66, 15, 82], i);
    const T = at(
      [150, 200, 250, 300, 350, 400].filter((v) => (v * p) % 100 === 0),
      i,
    );
    const N = T + 50 * draw(2, 7, i, 49);
    const all = meanings(s, `${p}%`, x, y);
    return q(
      `${s.c.intro} There are ${N} ${s.c.unit}. Of these, ${T} ${g.pl}. A conditional relative frequency table is based on ${byRow ? s.rowName : s.colName}. The value for "${x.name}, ${y.name}" is exactly ${p}%. Interpret this value. Then find the number of ${s.c.unit} that it represents.`,
      [
        pick(
          `Meaning of ${p}%`,
          i,
          byRow ? all.byRow : all.byCol,
          byRow ? all.byCol : all.byRow,
          all.joint,
          byRow ? all.colTotal : all.rowTotal,
        ),
        [numberOf(s, g, w), (T * p) / 100],
        [
          `Number of ${who(s, g).slice(4)}, but are not in the group "${w.name}"`,
          T - (T * p) / 100,
        ],
      ],
      "Decide which group is the whole for this percentage. Multiply the size of this group by the percentage.",
    );
  },
);

// ---------- 404: meaning of a joint or marginal relative frequency ----------

const PLACES = ["joint", "rowTotal", "colTotal"] as const;
const overallMeaning = rotate(
  (i) => {
    const N = at([200, 500, 250, 125, 1000], i);
    const t = roundTable(i, 50, 2, 3, N);
    const p = (x: number) => `${round((100 * x) / N, 1).toFixed(1)}%`;
    const [r, c] = [Math.floor(i / 3) % 2, (i + Math.floor(i / 3)) % 3];
    const place = PLACES[i % 3];
    const n = place === "joint" ? t.m[r][c] : place === "rowTotal" ? t.R[r] : t.C[c];
    const { [place]: correct, ...others } = meanings(t, p(n), t.rows[r], t.cols[c]);
    const where =
      place === "joint"
        ? `row "${t.rows[r].name}" and the column "${t.cols[c].name}"`
        : place === "rowTotal"
          ? `row "${t.rows[r].name}" and the column "total"`
          : `row "total" and the column "${t.cols[c].name}"`;
    return q(
      `${t.c.intro} There are ${N} ${t.c.unit}. The table shows overall relative frequencies. The values are exact.\n${grid(
        t,
        t.m.map((row) => row.map(p)),
        t.R.map(p),
        t.C.map(p),
        "100.0%",
      )}\nLook at ${p(n)} in the ${where}. Interpret this value.`,
      [
        pick(`Meaning of ${p(n)}`, i, correct, ...Object.values(others)),
        [`Number of ${t.c.unit} that ${p(n)} represents`, n],
      ],
      "All the percentages in this table are parts of the same whole. Read the names of the row and the column.",
    );
  },
  (i) => {
    const t = data(i, 51, 2, 2, 12, 95);
    const [r, c] = [i % 2, Math.floor(i / 2) % 2];
    const [x, y] = [t.rows[r], t.cols[c]];
    const place = PLACES[i % 2 ? 0 : 1 + (Math.floor(i / 2) % 2)];
    const n = place === "joint" ? t.m[r][c] : place === "rowTotal" ? t.R[r] : t.C[c];
    const { [place]: correct, ...others } = meanings(t, "this percent", x, y);
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\nYou calculate ${n} ÷ ${t.N}. Write the result as a percent. Then interpret it. ${NUMBER_ONLY}`,
      [
        [`${n} ÷ ${t.N} (percent, ${TENTH})`, percent(n, t.N)],
        fixed("Type of this relative frequency", place === "joint" ? "Joint" : "Marginal", [
          "Joint",
          "Marginal",
          "Conditional",
        ]),
        pick("Meaning of the result", i, correct, ...Object.values(others)),
      ],
      "Find the numerator in the table. Decide if it is in one cell or in a total. The denominator is the grand total.",
    );
  },
  (i) => {
    const t = data(i, 52, 3, 2);
    const [r, c] = [Math.floor(i / 2) % 3, i % 2];
    const [x, y] = [t.rows[r], t.cols[c]];
    const place = PLACES[(i + 2) % 3];
    const what = place === "joint" ? [x, y] : place === "rowTotal" ? [x] : [y];
    const n = place === "joint" ? t.m[r][c] : place === "rowTotal" ? t.R[r] : t.C[c];
    const cells = [
      `The cell in the row "${x.name}" and the column "${y.name}"`,
      `The total of the row "${x.name}"`,
      `The total of the column "${y.name}"`,
    ];
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\nThe data represent a larger population. One ${t.c.one} of this population is selected at random. Estimate the probability that this ${t.c.one} ${what.map((v) => v.sg).join(" and ")}. ${NUMBER_ONLY}`,
      [
        fixed("Count that you divide by the grand total", cells[PLACES.indexOf(place)], cells),
        [`Estimated probability (percent, ${TENTH})`, percent(n, t.N)],
        [
          `Of 1000 other ${t.c.unit} from this population, about how many are in this group? Use your rounded percent.`,
          round(percent(n, t.N) * 10, 0),
        ],
      ],
      "Decide if the statement names one group or two groups. The relative frequency in the data is an estimate of the probability.",
    );
  },
);

// ---------- 405: read a joint frequency ----------

const readJoint = rotate(
  (i) => {
    const t = data(i, 53, 3, 2);
    const c = i % 2;
    const [a, b, d] = [i % 3, (i + 1) % 3, (i + 2) % 3];
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\nRead these joint frequencies from the table.`,
      [
        [numberOf(t, t.rows[a], t.cols[c]), t.m[a][c]],
        [numberOf(t, t.cols[1 - c], t.rows[b]), t.m[b][1 - c]],
        [`Of ${who(t, t.rows[d])}, how many ${t.cols[c].pl}?`, t.m[d][c]],
      ],
      "Find the row for one group and the column for the other group. Read the number where they meet.",
    );
  },
  (i) => {
    const t = data(i, 54, 3, 3);
    const [r, c] = [(i + Math.floor(i / 3)) % 3, i % 3];
    const [r2, c2] = [(r + 1) % 3, (c + 1) % 3];
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\nThe joint frequency ${t.m[r][c]} belongs to one pair of groups. Find this pair. Then read a different joint frequency.`,
      [
        [`Group for the ${t.rowName} (frequency ${t.m[r][c]})`, t.rows[r].name, names(t.rows)],
        [`Group for the ${t.colName} (frequency ${t.m[r][c]})`, t.cols[c].name, names(t.cols)],
        [numberOf(t, t.cols[c2], t.rows[r2]), t.m[r2][c2]],
      ],
      "Find the number in the table. The name of its row is at the left. Count its position to find the column.",
    );
  },
  (i) => {
    const t = data(i, 55, 3, 3);
    const flat = t.m.flat();
    const most = i % 2 === 0;
    const k = flat.indexOf(most ? Math.max(...flat) : Math.min(...flat));
    const word = most ? "greatest" : "least";
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\nFind the ${word} joint frequency in the table.`,
      [
        [`The ${word} joint frequency`, flat[k]],
        [
          `Group for the ${t.rowName} (${word} joint frequency)`,
          t.rows[Math.floor(k / 3)].name,
          names(t.rows),
        ],
        [`Group for the ${t.colName} (${word} joint frequency)`, t.cols[k % 3].name, names(t.cols)],
      ],
      "A joint frequency belongs to one row group and one column group. Do not use the totals.",
    );
  },
  (i) => {
    const t = data(i, 56, 2, 3);
    const [r, c] = [i % 2, i % 3];
    const c2 = (c + 1) % 3;
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\nComplete each sentence with a number from the table.`,
      [
        [
          `There are ${t.R[r]} ${t.c.unit} ${t.c.rel} ${t.rows[r].pl}. How many of them ${t.cols[c].pl}?`,
          t.m[r][c],
        ],
        [
          `There are ${t.C[c2]} ${t.c.unit} ${t.c.rel} ${t.cols[c2].pl}. How many of them ${t.rows[1 - r].pl}?`,
          t.m[1 - r][c2],
        ],
      ],
      "The number in each sentence is a total. Find the row or the column of this total. Then find the other group in it.",
    );
  },
);

// ---------- 406: read a marginal frequency ----------

const readMarginal = rotate(
  (i) => {
    const t = data(i, 57, 3, 2);
    const [r, c] = [i % 3, Math.floor(i / 2) % 2];
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\nRead these numbers from the table.`,
      [
        [numberOf(t, t.rows[r]), t.R[r]],
        [numberOf(t, t.cols[c]), t.C[c]],
        [`Number of ${t.c.unit} in the whole table`, t.N],
      ],
      "Each question names only one group. Look for the total of its row or its column.",
    );
  },
  (i) => {
    const t = data(i, 58, 2, 3, 8, 59);
    const [r, c] = [i % 2, i % 3];
    return q(
      `${t.c.intro} The table shows the counts. It has no totals.\n${body(t)}\nFind these marginal frequencies and the grand total.`,
      [
        [numberOf(t, t.rows[r]), t.R[r]],
        [numberOf(t, t.cols[c]), t.C[c]],
        ["Grand total", t.N],
      ],
      "Add the counts in one row or in one column. Then add all the counts.",
    );
  },
  (i) => {
    const t = data(i, 59, 3, 3);
    const groups = [...t.rows, ...t.cols];
    const sums = [...t.R, ...t.C];
    const k = (i * 5 + 2) % 6;
    const j = (k + 2 + (i % 2)) % 6;
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\nThe marginal frequency ${sums[k]} belongs to one group. Find this group. Then read a different marginal frequency.`,
      [
        [`Group with the marginal frequency ${sums[k]}`, groups[k].name, names(groups)],
        [numberOf(t, groups[j]), sums[j]],
      ],
      "Find the number in the last row or in the last column. Read the name of its row or column.",
    );
  },
  (i) => {
    const t = data(i, 60, 3, 2);
    const kind = i % 4;
    const [r, c] = [Math.floor(i / 4) % 3, Math.floor(i / 2) % 2];
    const [x, y] = [t.rows[r], t.cols[c]];
    const n = [t.R[r], t.C[c], t.N, t.m[r][c]][kind];
    const options = [who(t, x), who(t, y), everyone(t), who(t, x, y)].map(cap);
    const other = (r + 1) % 3;
    return q(
      `${t.c.intro} The table shows the counts. One row total is missing.\n${grid(
        t,
        t.m,
        t.R.map((v, k) => (k === other ? "?" : v)),
        t.C,
        t.N,
      )}\nDecide which ${t.c.unit} the number ${n} counts. Then find two marginal frequencies.`,
      [
        [`Group that the number ${n} counts`, options[kind], options],
        [`Missing marginal frequency for "${t.rows[other].name}"`, t.R[other]],
        [numberOf(t, t.cols[1 - c]), t.C[1 - c]],
      ],
      "A number in the total column counts one row. A number in the total row counts one column. Add the counts in a row to find its total.",
    );
  },
);

// ---------- 407: relative frequency tables by row, by column and overall ----------

const allRelative = rotate(
  (i) => {
    const t = data(i, 61, 2, 3);
    const [r, c] = [i % 2, (i + 1) % 3];
    const base = KINDS[i % 3];
    const hidden = t.m.map((row, a) => row.map((x, b) => (a === r && b === c ? "?" : x)));
    const { joint, byRow, byCol, rowTotal } = meanings(t, "this percent", t.rows[r], t.cols[c]);
    const text = { all: joint, row: byRow, col: byCol }[base];
    return q(
      `${t.c.intro} One count and some totals are missing.\n${grid(t, hidden, t.R)}\nComplete the table. Then use the cell "${t.rows[r].name}, ${t.cols[c].name}" in three relative frequency tables. ${NUMBER_ONLY}`,
      [
        [numberOf(t, t.rows[r], t.cols[c]), t.m[r][c]],
        [`Overall relative frequency (percent, ${TENTH})`, percent(t.m[r][c], t.N)],
        [
          `Conditional relative frequency based on ${t.rowName} (percent, ${TENTH})`,
          percent(t.m[r][c], t.R[r]),
        ],
        [
          `Conditional relative frequency based on ${t.colName} (percent, ${TENTH})`,
          percent(t.m[r][c], t.C[c]),
        ],
        pick(
          `Meaning of the ${base === "all" ? "overall value" : `value based on ${base === "row" ? t.rowName : t.colName}`}`,
          i,
          text,
          ...[joint, byRow, byCol, rowTotal].filter((v) => v !== text),
        ),
      ],
      "Use the row total to find the missing count. Then find the column total and the grand total. Each table uses a different one of these totals.",
    );
  },
  (i) => {
    const base = KINDS[(i + 1) % 3];
    const t = data(i, 62, 3, 2);
    const c = i % 2;
    const r = Math.floor(i / 3) % 3;
    const task =
      base === "all"
        ? "the overall relative frequency table"
        : `the conditional relative frequency table based on ${base === "row" ? t.rowName : t.colName}`;
    const { joint, byRow, byCol, colTotal } = meanings(t, "this percent", t.rows[r], t.cols[c]);
    const text = { all: joint, row: byRow, col: byCol }[base];
    return q(
      `${t.c.intro} The table shows the counts. It has no totals.\n${body(t)}\nConstruct ${task}. Give the three values for "${t.cols[c].name}". Then interpret one value. ${NUMBER_ONLY}`,
      [
        ...t.rows.map((x, k): Field => [
          `${cap(x.name)}, ${t.cols[c].name} (percent, ${TENTH})`,
          percent(t.m[k][c], under(t, base, k, c)),
        ]),
        pick(
          `Meaning of the value for "${t.rows[r].name}, ${t.cols[c].name}"`,
          i,
          text,
          ...[joint, byRow, byCol, colTotal].filter((v) => v !== text),
        ),
      ],
      "First find the totals that this table uses. The name of the table tells you which total is the whole.",
    );
  },
  (i) => {
    const N = at([200, 500, 250, 125, 1000], i);
    const t = roundTable(i, 63, 2, 2, N);
    const p = (x: number) => `${round((100 * x) / N, 1).toFixed(1)}%`;
    const [r, c] = [i % 2, Math.floor(i / 2) % 2];
    const [x, y] = [t.rows[r], t.cols[c]];
    const kind = i % 3;
    const { joint, byRow, byCol } = meanings(t, "this percent", x, y);
    const values = [
      `${p(t.m[r][c])} ÷ ${p(t.R[r])}`,
      `${p(t.m[r][c])} ÷ ${p(t.C[c])}`,
      `${p(t.m[r][c])} ÷ 100%`,
    ];
    const texts = [byRow, byCol, joint];
    return q(
      `${t.c.intro} The table shows overall relative frequencies. The values are exact.\n${grid(
        t,
        t.m.map((row) => row.map(p)),
      )}\nUse these percentages to find the values for the other tables. ${NUMBER_ONLY}`,
      [
        [share(everyone(t), t, [x], "exact"), round((100 * t.R[r]) / N, 1)],
        [share(who(t, x), t, [y]), percent(t.m[r][c], t.R[r])],
        [share(who(t, y), t, [x]), percent(t.m[r][c], t.C[c])],
        pick(
          `Meaning of the result of ${values[kind]}`,
          i,
          texts[kind],
          ...texts.filter((_, k) => k !== kind),
        ),
      ],
      "Add the percentages in a row or a column to find its total. Then divide the cell by this total.",
    );
  },
);

// ---------- 408: conditional probability from a two-way table ----------

const conditionalProbability = rotate(
  (i) => {
    const t = data(i, 64, 3, 2);
    const [r, c] = [i % 3, i % 2];
    const [x, y] = [t.rows[r], t.cols[c]];
    const [x2, y2] = [t.rows[(r + 1) % 3], t.cols[1 - c]];
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\nOne ${t.c.one} is selected at random. Find each conditional probability. ${FRACTION_NOTE}`,
      [
        [`The ${t.c.one} ${x.sg}. Probability that this ${t.c.one} ${y.sg}`, t.m[r][c] / t.R[r]],
        [
          `The ${t.c.one} ${y2.sg}. Probability that this ${t.c.one} ${x2.sg}`,
          t.m[(r + 1) % 3][1 - c] / t.C[1 - c],
        ],
      ],
      "The first sentence tells you which row or column to use. Its total is the denominator.",
    );
  },
  (i) => {
    const t = data(i, 65, 2, 3);
    const [r, c] = [Math.floor(i / 2) % 2, i % 3];
    const [x, y] = [t.rows[r], t.cols[c]];
    const byRow = i % 2 === 0;
    const [g, w, d] = byRow ? [x, y, t.R[r]] : [y, x, t.C[c]];
    return q(
      `${t.c.intro} The table shows the counts. It has no totals.\n${body(t)}\nOne ${t.c.one} is selected at random. This ${t.c.one} ${g.sg}. Find the probability that this ${t.c.one} ${w.sg}. ${NUMBER_ONLY}`,
      [
        [`Number of possible ${t.c.unit} with the given information`, d],
        [`Conditional probability (percent, ${TENTH})`, percent(t.m[r][c], d)],
      ],
      "The given information removes some of the rows or columns. Add only the counts that remain.",
    );
  },
  (i) => {
    const t = data(i, 66, 2, 2, 12, 95, (d) =>
      d.m.every((row, r) => row.every((x, c) => clear(x / d.R[r], 2) && clear(x / d.C[c], 2))),
    );
    const [r, c] = [i % 2, Math.floor(i / 2) % 2];
    const [x, y] = [t.rows[r], t.cols[c]];
    const note = "decimal, to the nearest hundredth";
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\nOne ${t.c.one} is selected at random. Find each conditional probability from the table.`,
      [
        [`P(${y.name} | ${x.name}) (${note})`, round(t.m[r][c] / t.R[r], 2)],
        [`P(${t.rows[1 - r].name} | ${y.name}) (${note})`, round(t.m[1 - r][c] / t.C[c], 2)],
      ],
      "The group after the vertical bar is known. Use only the row or the column of this group.",
    );
  },
  (i) => {
    const t = data(i, 67, 3, 3);
    const [r, c] = [(i + Math.floor(i / 3)) % 3, i % 3];
    const [x, y] = [t.rows[r], t.cols[c]];
    const byRow = i % 2 === 1;
    const [g, w, d] = byRow ? [x, y, t.R[r]] : [y, x, t.C[c]];
    const n = t.m[r][c];
    return q(
      `${t.c.intro} The table shows the counts.\n${full(t)}\nOne ${t.c.one} is selected at random. This ${t.c.one} ${g.sg}. ${FRACTION_NOTE}`,
      [
        [`Probability that this ${t.c.one} ${w.sg}`, n / d],
        [
          `Probability that the ${byRow ? t.colName : t.rowName} of this ${t.c.one} is not "${w.name}"`,
          (d - n) / d,
        ],
      ],
      "Use only the row or the column of the known group. For the second probability, count all the other cells in it.",
    );
  },
);

// ---------- 409: axioms from categorical data ----------

type Survey = { thing: string; verb: string; items: string[] };
const SURVEYS: Survey[] = [
  { thing: "color", verb: "select", items: ["blue", "red", "green", "purple"] },
  { thing: "season", verb: "select", items: ["spring", "summer", "fall", "winter"] },
  { thing: "sport", verb: "select", items: ["soccer", "tennis", "hockey", "golf"] },
  { thing: "fruit", verb: "select", items: ["apple", "banana", "grape", "peach"] },
  { thing: "pet", verb: "select", items: ["dog", "cat", "bird", "fish"] },
  { thing: "subject", verb: "select", items: ["math", "art", "history", "music"] },
  { thing: "snack", verb: "select", items: ["yogurt", "granola", "nuts", "cheese"] },
];
const survey = (i: number, salt: number) => {
  const s = at(SURVEYS, i * 2 + salt);
  const n = first(
    (k) => [0, 1, 2, 3].map((j) => draw(3, 17, i, salt, j, k)),
    (v) =>
      v.every((x, a) => v.every((y, b) => a === b || Math.abs(x - y) > 1)) &&
      different(
        [0, 1, 2, 3].flatMap((a) => [0, 1, 2, 3].filter((b) => b > a).map((b) => v[a] + v[b])),
      ) &&
      v.every((x) => !v.includes(total(v) - x)),
  );
  // The items in a different order for each seed.
  const order = [0, 1, 2, 3].map((k) => (k * (i % 2 ? 3 : 1) + Math.floor(i / 2)) % 4);
  const items = order.map((k) => s.items[k]);
  return {
    s,
    items,
    n,
    N: total(n),
    intro: `You ask a group of students for a favorite ${s.thing}. Each student selects exactly one ${s.thing}. The results are:\n${s.items
      .map((name) => `${cap(name)}: ${n[items.indexOf(name)]}`)
      .join("\n")}`,
  };
};
const exactly = (n: number, what: string) => `Exactly ${n} students select ${what}.`;
const moreThan = (n: number, a: string, b: string) =>
  `Exactly ${n} more students select ${a} than ${b}.`;
const writeAxioms = rotate(
  (i) => {
    const { items, n, intro } = survey(i, 0);
    // The first two groups are in the axioms. n[0] is the greater one.
    const [a, b] = n[0] > n[1] ? [0, 1] : [1, 0];
    const follows = [exactly(n[b], items[b]), exactly(n[a] + n[b], `${items[0]} or ${items[1]}`)];
    const k = i % 2;
    return q(
      `${intro}\nComplete these axioms with the data.\nAxiom 1: ___ students select ${items[a]}.\nAxiom 2: ___ more students select ${items[a]} than ${items[b]}.\nThen find a conclusion. You must use only the two axioms, not the other data.`,
      [
        ["Number for axiom 1", n[a]],
        ["Number for axiom 2", n[a] - n[b]],
        pick(
          "Conclusion that follows from the two axioms",
          i,
          follows[k],
          exactly(n[2], items[2]),
          moreThan(
            Math.abs(n[2] - n[3]),
            ...((n[2] > n[3] ? [items[2], items[3]] : [items[3], items[2]]) as [string, string]),
          ),
          "Each student selects a favorite for the same reason.",
        ),
      ],
      "An axiom about data must agree with the table. A conclusion can use only the groups that the axioms name.",
    );
  },
  (i) => {
    const { items, n, N, intro } = survey(i, 1);
    const top = n.indexOf(Math.max(...n));
    const low = n.indexOf(Math.min(...n));
    const mid = [0, 1, 2, 3].filter((k) => k !== top && k !== low);
    const [x, y] = i % 2 ? mid : [mid[1], mid[0]];
    const facts: [string, string, string][] = [
      [
        `${cap(items[top])} has the greatest number of students.`,
        `${cap(items[x])} has the greatest number of students.`,
        `${cap(items[top])} is the best choice for all students.`,
      ],
      [
        exactly(N - n[x], `an answer other than ${items[x]}`),
        exactly(N - n[x] + 2, `an answer other than ${items[x]}`),
        `Students who do not select ${items[x]} dislike it.`,
      ],
      [
        moreThan(n[top] - n[low], items[top], items[low]),
        moreThan(n[top] - n[low], items[low], items[top]),
        `More students will select ${items[top]} than ${items[low]} next year.`,
      ],
    ];
    const fact = facts[i % 3];
    return q(
      `${intro}\nYou write three axioms. They must agree with the data and say only what the data show.\nAxiom 1: The survey has ___ students.\nAxiom 2: Exactly ${n[y]} students select ${items[y]}.\nAxiom 3: (select one below)\nUse axioms 1 and 2 to write this conclusion: ___ students do not select ${items[y]}.`,
      [
        ["Number for axiom 1", N],
        pick("Statement for axiom 3", i, ...fact),
        ["Number for the conclusion", N - n[y]],
      ],
      "Add the results to find the size of the survey. Compare each statement with the table. A reason or a prediction is not in the data.",
    );
  },
  (i) => {
    const { items, n, N, intro } = survey(i, 2);
    const needSecond = i % 2 === 0;
    const k = N - n[0] - n[1];
    const correct = needSecond ? exactly(n[1], items[1]) : `The survey has ${N} students.`;
    const given = needSecond ? `The survey has ${N} students.` : exactly(n[1], items[1]);
    return q(
      `${intro}\nYou want this conclusion: ___ students select neither ${items[0]} nor ${items[1]}.\nYou have these axioms.\nAxiom 1: Each student selects exactly one answer.\nAxiom 2: ${exactly(n[0], items[0])}\nAxiom 3: ${given}\nSelect one more axiom. The four axioms must be sufficient for the conclusion.`,
      [
        pick(
          "Axiom 4",
          i,
          correct,
          exactly(n[2], items[2]),
          moreThan(
            Math.abs(n[2] - n[3]),
            ...((n[2] > n[3] ? [items[2], items[3]] : [items[3], items[2]]) as [string, string]),
          ),
          needSecond
            ? `The survey has more than ${N - 3} students.`
            : `The survey has more than ${n[0] + n[1]} students.`,
        ),
        ["Number for the conclusion", k],
      ],
      "Write the subtraction for the conclusion. Find the number that the first three axioms do not give.",
    );
  },
  (i) => {
    const { items, n, N, intro } = survey(i, 3);
    const bad = i % 3;
    const wrong = at([2, -1, 3, 1, -2], i);
    const v = [N, n[0], n[1] + n[2]].map((x, k) => (k === bad ? x + wrong : x));
    const axioms = [
      `The survey has ${v[0]} students.`,
      exactly(v[1], items[0]),
      exactly(v[2], `${items[1]} or ${items[2]}`),
    ];
    return q(
      `${intro}\nA classmate writes these axioms from the data.\n${axioms.map((t, k) => `Axiom ${k + 1}: ${t}`).join("\n")}\nOne axiom does not agree with the data. Find it and correct it. Then use the three corrected axioms to complete this conclusion: ___ students select ${items[3]}.`,
      [
        fixed("Axiom that does not agree with the data", `Axiom ${bad + 1}`, [
          "Axiom 1",
          "Axiom 2",
          "Axiom 3",
        ]),
        ["Correct number for this axiom", [N, n[0], n[1] + n[2]][bad]],
        ["Number for the conclusion", n[3]],
      ],
      "Calculate the number in each axiom from the table. Then subtract the known groups from the total.",
    );
  },
);

const skill = (id: string, make: (seed: number) => Question): SkillQuestions => ({
  id: `math.us-hs.skill.${id}`,
  make,
});

export const b37: SkillQuestions[] = [
  skill("calculate-an-overall-joint-relative-frequency", jointRelative),
  skill("calculate-an-overall-marginal-relative-frequency", marginalRelative),
  skill("compare-overall-and-conditional-relative-frequency-scaling", scaling),
  skill("compare-overall-and-conditional-two-way-relative-frequency-tables", compareTables),
  skill(
    "construct-a-conditional-relative-frequency-table-for-a-stated-conditioning-variable",
    conditionalTable,
  ),
  skill("construct-an-overall-two-way-relative-frequency-table", overallTable),
  skill("construct-and-complete-two-way-frequency-tables-from-verbal", frequencyTable),
  skill(
    "create-a-related-question-and-consistent-solution-from-an-accepted-two-way-table",
    relatedQuestion,
  ),
  skill("distinguish-reversed-conditional-questions", reversed),
  skill(
    "estimate-joint-and-marginal-counts-from-rounded-relative-frequencies-and-a-grand-total",
    estimateCounts,
  ),
  skill("evaluate-categorical-data-claims-with-conditional-evidence", claims),
  skill("interpret-a-conditional-relative-frequency-in-context", conditionalMeaning),
  skill("interpret-a-joint-or-marginal-relative-frequency-in-context", overallMeaning),
  skill("read-a-joint-frequency-from-a-two-way-frequency-table", readJoint),
  skill("read-a-marginal-frequency-from-a-two-way-frequency-table", readMarginal),
  skill("source-objective-2-9", allRelative),
  skill("source-objective-3-9", conditionalProbability),
  skill("author-axioms-from-observed-categorical-data", writeAxioms),
];
