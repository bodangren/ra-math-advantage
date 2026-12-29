import { choice, q, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Point = readonly [x: number, y: number];

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
/** A list in a mixed order. The step must have no common factor with the length. */
const mixed = <T>(list: readonly T[], step: number) =>
  list.map((_, i) => list[(i * step) % list.length]);

const num = (n: number) => String(n + 0).replace("-", "−");
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const pt = ([x, y]: Point) => `(${num(x)}, ${num(y)})`;
const vec = ([a, b]: Point) => `⟨${num(a)}, ${num(b)}⟩`;
const add = (p: Point, v: Point): Point => [p[0] + v[0], p[1] + v[1]];
const less = (p: Point, v: Point): Point => [p[0] - v[0], p[1] - v[1]];
const equal = (p: Point, r: Point) => p[0] === r[0] && p[1] === r[1];
/** a times a letter. The numbers 1 and −1 are not shown. */
const times = (a: number, letter: string) =>
  a === 1 ? letter : a === -1 ? `−${letter}` : `${num(a)}${letter}`;
const plus = (b: number) => (b === 0 ? "" : b > 0 ? ` + ${num(b)}` : ` − ${num(-b)}`);
const lin = (a: number, b: number, letter = "x") => `${times(a, letter)}${plus(b)}`;
/** An expression a·x + b that has the given value at x. */
const worth = (value: number, a: number, x: number, letter = "x") => lin(a, value - a * x, letter);
const deg = (expression: string | number) =>
  typeof expression === "number" ? `${expression}°` : `(${expression})°`;
const named = (letters: string, points: readonly Point[], mark = "") =>
  points.map((p, i) => `${letters[i]}${mark}${pt(p)}`).join(", ");
const xy = (name: string, p: Point): Field[] => [
  [`${name}: x-coordinate`, p[0] + 0],
  [`${name}: y-coordinate`, p[1] + 0],
];
const FRACTION_NOTE = "You can enter a fraction such as −3/4.";

// ---------- Two-column proofs ----------

type Row = {
  statement: string;
  reason: string;
  /** Other statements for a question that hides this statement. */
  wrong?: string[];
  /** Reasons that a teacher can also accept. They are never options. */
  also?: string[];
};
type Proof = { setup: string; rows: Row[]; extra: string; result: Field };

const GIVEN = "Given";
const SUB = "Substitution Property";
const SUBTRACT = "Subtraction Property of Equality";
const ADD = "Addition Property of Equality";
const DIVIDE = "Division Property of Equality";
const TRANSITIVE = "Transitive Property of Equality";

/** Hides one statement and the reason of a different row. */
const fillProof = (proof: Proof, pool: string[], variant: number, hint: string) => {
  const statements = proof.rows.flatMap((r, k) => (r.wrong ? [k] : []));
  const reasons = proof.rows.flatMap((r, k) => (r.reason === GIVEN ? [] : [k]));
  const pairs = statements.flatMap((s) => reasons.filter((r) => r !== s).map((r) => [s, r]));
  const step = [5, 7, 3, 2, 1].find((k) => gcd(k, pairs.length) === 1) ?? 1;
  const [s, r] = pairs[(variant * step + 1) % pairs.length];
  const hidden = proof.rows[r];
  const others = pool.filter((x) => x !== hidden.reason && !hidden.also?.includes(x));
  const table = proof.rows
    .map(
      (row, k) =>
        `Row ${k + 1}: ${k === s ? "[missing statement]" : row.statement} (${k === r ? "missing reason" : row.reason}).`,
    )
    .join(" ");
  return q(
    `${proof.setup} The proof has these rows. ${table} Complete rows ${Math.min(s, r) + 1} and ${Math.max(s, r) + 1}. Then use the proof for one figure. ${proof.extra}`,
    [
      choice(
        `Statement of row ${s + 1}`,
        proof.rows[s].statement,
        ...(proof.rows[s].wrong as string[]),
      ),
      choice(
        `Reason for row ${r + 1}`,
        hidden.reason,
        ...[0, 1, 2].map((k) => others[(variant + r + k * 2) % others.length]),
      ),
      proof.result,
    ],
    hint,
  );
};

const DCS = "Definition of congruent segments";
const SAP = "Segment Addition Postulate";
const MID = "Definition of midpoint";
const TRANSITIVE_C = "Transitive Property of Congruence";
const SEGMENT_REASONS = [DCS, SUB, SAP, SUBTRACT, MID, ADD, TRANSITIVE_C];
const LETTERS = ["ABCDEF", "KLMNPQ", "RSTUVW", "GHJKLM", "PQRSTU", "UVWXYZ"];
const segment = (name: string) => `segment ${name}`;
const congruent = (a: string, b: string) => `segment ${a} ≅ segment ${b}`;

type SegmentProof = (letters: string[], i: number) => Proof;
const SEGMENT_PROOFS: SegmentProof[] = [
  ([a, b, c, d], i) => {
    const part = 6 + i;
    const middle = 3 + ((i * 5) % 11);
    return {
      setup: `Points ${a}, ${b}, ${c} and ${d} are on a line in that order. Given: ${a}${c} = ${b}${d}. Prove: ${congruent(a + b, c + d)}.`,
      rows: [
        { statement: `${a}${c} = ${b}${d}`, reason: GIVEN },
        {
          statement: `${a}${b} + ${b}${c} = ${a}${c} and ${b}${c} + ${c}${d} = ${b}${d}`,
          reason: SAP,
          wrong: [
            `${a}${b} + ${a}${c} = ${b}${c} and ${b}${c} + ${b}${d} = ${c}${d}`,
            `${a}${b} + ${c}${d} = ${a}${c} and ${a}${b} + ${c}${d} = ${b}${d}`,
            `${a}${c} + ${b}${c} = ${a}${b} and ${b}${d} + ${b}${c} = ${c}${d}`,
          ],
        },
        {
          statement: `${a}${b} + ${b}${c} = ${b}${c} + ${c}${d}`,
          reason: SUB,
          also: [TRANSITIVE_C],
          wrong: [
            `${a}${b} + ${c}${d} = ${b}${c} + ${b}${c}`,
            `${a}${b} + ${a}${c} = ${b}${c} + ${b}${d}`,
            `${a}${c} + ${b}${c} = ${c}${d} + ${b}${d}`,
          ],
        },
        {
          statement: `${a}${b} = ${c}${d}`,
          reason: SUBTRACT,
          wrong: [`${a}${b} = ${b}${c}`, `${b}${c} = ${c}${d}`, `${a}${c} = ${c}${d}`],
        },
        { statement: congruent(a + b, c + d), reason: DCS },
      ],
      extra: `In this figure, ${a}${c} = ${part + middle} cm and ${b}${c} = ${middle} cm. Find ${c}${d}.`,
      result: [`Length ${c}${d} (centimeters)`, part],
    };
  },
  ([a, b, c, d], i) => {
    const outer = 5 + i;
    const middle = 4 + ((i * 7) % 13);
    return {
      setup: `Points ${a}, ${b}, ${c} and ${d} are on a line in that order. Given: ${congruent(a + b, c + d)}. Prove: ${congruent(a + c, b + d)}.`,
      rows: [
        { statement: congruent(a + b, c + d), reason: GIVEN },
        {
          statement: `${a}${b} = ${c}${d}`,
          reason: DCS,
          wrong: [`${a}${b} = ${b}${c}`, `${b}${c} = ${c}${d}`, `${a}${c} = ${c}${d}`],
        },
        {
          statement: `${a}${b} + ${b}${c} = ${c}${d} + ${b}${c}`,
          reason: ADD,
          also: [SUB],
          wrong: [
            `${a}${b} + ${b}${c} = ${c}${d} + ${a}${b}`,
            `${a}${b} + ${c}${d} = ${b}${c} + ${b}${c}`,
            `${a}${b} − ${b}${c} = ${c}${d} + ${b}${c}`,
          ],
        },
        {
          statement: `${a}${b} + ${b}${c} = ${a}${c} and ${c}${d} + ${b}${c} = ${b}${d}`,
          reason: SAP,
          wrong: [
            `${a}${b} + ${a}${c} = ${b}${c} and ${c}${d} + ${b}${d} = ${b}${c}`,
            `${a}${b} + ${c}${d} = ${a}${c} and ${c}${d} + ${a}${b} = ${b}${d}`,
            `${a}${c} + ${b}${c} = ${a}${b} and ${b}${d} + ${b}${c} = ${c}${d}`,
          ],
        },
        {
          statement: `${a}${c} = ${b}${d}`,
          reason: SUB,
          also: [TRANSITIVE_C],
          wrong: [`${a}${c} = ${b}${c}`, `${a}${b} = ${b}${d}`, `${b}${c} = ${b}${d}`],
        },
        { statement: congruent(a + c, b + d), reason: DCS },
      ],
      extra: `In this figure, ${a}${b} = ${outer} cm and ${b}${c} = ${middle} cm. Find ${b}${d}.`,
      result: [`Length ${b}${d} (centimeters)`, outer + middle],
    };
  },
  ([a, b, c], i) => {
    const x = 3 + i;
    const [m, k] = at(
      [
        [3, 1],
        [2, 5],
        [4, 3],
      ] as const,
      i,
    );
    const half = 4 * x + 2 + (i % 5);
    return {
      setup: `Given: ${b} is the midpoint of ${segment(a + c)}. Prove: ${a}${b} + ${a}${b} = ${a}${c}.`,
      rows: [
        { statement: `${b} is the midpoint of ${segment(a + c)}`, reason: GIVEN },
        {
          statement: congruent(a + b, b + c),
          reason: MID,
          also: [DCS],
          wrong: [
            congruent(a + b, a + c),
            congruent(b + c, a + c),
            `${a}${b} + ${a}${c} = ${b}${c}`,
          ],
        },
        {
          statement: `${a}${b} = ${b}${c}`,
          reason: DCS,
          also: [MID],
          wrong: [`${a}${b} = ${a}${c}`, `${b}${c} = ${a}${c}`, `${a}${c} = ${b}${c} + ${a}${c}`],
        },
        {
          statement: `${a}${b} + ${b}${c} = ${a}${c}`,
          reason: SAP,
          wrong: [
            `${a}${b} + ${a}${c} = ${b}${c}`,
            `${a}${c} + ${b}${c} = ${a}${b}`,
            `${a}${b} − ${b}${c} = ${a}${c}`,
          ],
        },
        { statement: `${a}${b} + ${a}${b} = ${a}${c}`, reason: SUB },
      ],
      extra: `In this figure, ${a}${b} = ${worth(half, m, x)} and ${b}${c} = ${worth(half, k, x)}, in centimeters. Find ${a}${c}.`,
      result: [`Length ${a}${c} (centimeters)`, 2 * half],
    };
  },
  ([a, b, c, d, m, n], i) => {
    const x = 2 + (i % 9);
    const [p, r] = at(
      [
        [5, 2],
        [3, 1],
        [4, 2],
      ] as const,
      i,
    );
    const half = 5 * x + 1 + (i % 4);
    return {
      setup: `Given: ${a}${b} = ${c}${d}. Point ${m} is the midpoint of ${segment(a + b)}, and point ${n} is the midpoint of ${segment(c + d)}. Prove: ${a}${m} = ${c}${n}.`,
      rows: [
        {
          statement: `${a}${b} = ${c}${d}, ${m} is the midpoint of ${segment(a + b)}, ${n} is the midpoint of ${segment(c + d)}`,
          reason: GIVEN,
        },
        {
          statement: `${a}${m} = ${m}${b} and ${c}${n} = ${n}${d}`,
          reason: MID,
          wrong: [
            `${a}${m} = ${a}${b} and ${c}${n} = ${c}${d}`,
            `${m}${b} = ${a}${b} and ${n}${d} = ${c}${d}`,
            `${a}${m} = ${c}${d} and ${c}${n} = ${a}${b}`,
          ],
        },
        {
          statement: `${a}${m} + ${m}${b} = ${a}${b} and ${c}${n} + ${n}${d} = ${c}${d}`,
          reason: SAP,
          wrong: [
            `${a}${m} + ${a}${b} = ${m}${b} and ${c}${n} + ${c}${d} = ${n}${d}`,
            `${a}${m} + ${c}${d} = ${a}${b} and ${c}${n} + ${a}${b} = ${c}${d}`,
            `${a}${b} + ${m}${b} = ${a}${m} and ${c}${d} + ${n}${d} = ${c}${n}`,
          ],
        },
        {
          statement: `2${a}${m} = 2${c}${n}`,
          reason: SUB,
          also: [TRANSITIVE_C],
          wrong: [
            `2${a}${m} = ${c}${n}`,
            `${a}${m} + ${a}${b} = ${c}${n}`,
            `2${a}${b} = 2${c}${n}`,
          ],
        },
        { statement: `${a}${m} = ${c}${n}`, reason: DIVIDE },
      ],
      extra: `In this figure, ${a}${m} = ${worth(half, p, x)} and ${c}${n} = ${worth(half, r, x)}, in centimeters. Find ${a}${b}.`,
      result: [`Length ${a}${b} (centimeters)`, 2 * half],
    };
  },
  ([a, b, c, d], i) => {
    const x = 4 + (i % 7);
    const [p, s] = at(
      [
        [5, 2],
        [4, 1],
        [7, 3],
        [6, 2],
      ] as const,
      i,
    );
    const first = 1 + (i % 6);
    const last = (p - s) * x + first;
    const middle = 5 + ((i * 3) % 8);
    const k = p - s;
    return {
      setup: `Points ${a}, ${b}, ${c} and ${d} are on a line in that order. In centimeters, ${a}${b} = ${lin(p, first)}, ${b}${c} = ${middle} and ${c}${d} = ${lin(s, last)}. Given: ${a}${b} = ${c}${d}. Prove: x = ${x}.`,
      rows: [
        { statement: `${a}${b} = ${c}${d}`, reason: GIVEN },
        {
          statement: `${lin(p, first)} = ${lin(s, last)}`,
          reason: SUB,
          also: [TRANSITIVE_C],
          wrong: [
            `${lin(p, last)} = ${lin(s, first)}`,
            `${lin(p, first + middle)} = ${lin(s, last)}`,
            `${lin(p, first)} = ${middle}`,
          ],
        },
        {
          statement: `${lin(k, first)} = ${last}`,
          reason: SUBTRACT,
          also: [ADD],
          wrong: [
            `${lin(p + s, first)} = ${last}`,
            `${lin(k, last)} = ${first}`,
            `${lin(k, -first)} = ${last}`,
          ],
        },
        {
          statement: `${times(k, "x")} = ${last - first}`,
          reason: SUBTRACT,
          also: [ADD],
          wrong: [
            `${times(k, "x")} = ${last + first}`,
            `${times(k, "x")} = ${last}`,
            `${times(k, "x")} = ${num(first - last)}`,
          ],
        },
        { statement: `x = ${x}`, reason: DIVIDE },
      ],
      extra: `Use the value of x to find ${a}${c}.`,
      result: [`Length ${a}${c} (centimeters)`, p * x + first + middle],
    };
  },
  ([a, b, c, d], i) => {
    const part = 4 + i;
    return {
      setup: `Points ${a}, ${b}, ${c} and ${d} are on a line in that order. Given: ${b} is the midpoint of ${segment(a + c)}, and ${c} is the midpoint of ${segment(b + d)}. Prove: ${a}${b} = ${c}${d}.`,
      rows: [
        { statement: `${b} is the midpoint of ${segment(a + c)}`, reason: GIVEN },
        {
          statement: congruent(a + b, b + c),
          reason: MID,
          also: [DCS],
          wrong: [congruent(a + b, a + c), congruent(b + c, a + c), congruent(a + b, b + d)],
        },
        { statement: `${c} is the midpoint of ${segment(b + d)}`, reason: GIVEN },
        {
          statement: congruent(b + c, c + d),
          reason: MID,
          also: [DCS],
          wrong: [congruent(b + c, b + d), congruent(c + d, b + d), congruent(c + d, a + d)],
        },
        {
          statement: congruent(a + b, c + d),
          reason: TRANSITIVE_C,
          also: [SUB],
          wrong: [congruent(a + b, b + d), congruent(a + c, c + d), congruent(a + c, b + c)],
        },
        { statement: `${a}${b} = ${c}${d}`, reason: DCS },
      ],
      extra: `In this figure, ${a}${d} = ${3 * part} cm. Find ${b}${c}.`,
      result: [`Length ${b}${c} (centimeters)`, part],
    };
  },
  ([a, b, c, d, e, f], i) => {
    const x = 5 + i;
    const [p, s] = at(
      [
        [3, 2],
        [5, 3],
        [4, 1],
      ] as const,
      i,
    );
    const length = 5 * x + 3 + (i % 7);
    return {
      setup: `Three planks have the lengths ${a}${b}, ${c}${d} and ${e}${f}. Given: ${congruent(a + b, c + d)} and ${congruent(e + f, c + d)}. Prove: ${congruent(a + b, e + f)}.`,
      rows: [
        { statement: `${congruent(a + b, c + d)} and ${congruent(e + f, c + d)}`, reason: GIVEN },
        {
          statement: `${a}${b} = ${c}${d} and ${e}${f} = ${c}${d}`,
          reason: DCS,
          wrong: [
            `${a}${b} + ${c}${d} = ${e}${f}`,
            `${a}${b} + ${e}${f} = ${c}${d}`,
            `${a}${b} = 2${c}${d} and ${e}${f} = 2${c}${d}`,
          ],
        },
        {
          statement: `${c}${d} = ${e}${f}`,
          reason: "Symmetric Property of Equality",
          wrong: [`${c}${d} = ${c}${d}`, `${e}${f} = ${e}${f}`, `${a}${b} = ${e}${f}`],
        },
        {
          statement: `${a}${b} = ${e}${f}`,
          reason: TRANSITIVE,
          also: [SUB, TRANSITIVE_C],
          wrong: [
            `${a}${b} + ${c}${d} = ${e}${f}`,
            `${a}${b} = 2${e}${f}`,
            `${a}${b} = ${c}${d} + ${e}${f}`,
          ],
        },
        { statement: congruent(a + b, e + f), reason: DCS },
      ],
      extra: `For these planks, ${a}${b} = ${worth(length, p, x)} and ${e}${f} = ${worth(length, s, x)}, in centimeters. Find ${c}${d}.`,
      result: [`Length ${c}${d} (centimeters)`, length],
    };
  },
  ([a, b, c], i) => {
    const x = 3 + i;
    const half = 2 * x + 5 + (i % 6);
    const m = at([5, 7, 6], i);
    return {
      setup: `Point ${b} is on ${segment(a + c)}, between ${a} and ${c}. Given: ${a}${c} = 2${a}${b}. Prove: ${b} is the midpoint of ${segment(a + c)}.`,
      rows: [
        { statement: `${a}${c} = 2${a}${b}`, reason: GIVEN },
        {
          statement: `${a}${b} + ${b}${c} = ${a}${c}`,
          reason: SAP,
          wrong: [
            `${a}${b} + ${a}${c} = ${b}${c}`,
            `${a}${c} + ${b}${c} = ${a}${b}`,
            `${a}${b} − ${b}${c} = ${a}${c}`,
          ],
        },
        {
          statement: `${a}${b} + ${b}${c} = 2${a}${b}`,
          reason: SUB,
          also: [TRANSITIVE_C],
          wrong: [
            `${a}${b} + ${a}${c} = 2${a}${b}`,
            `${a}${b} + ${b}${c} = 2${a}${c}`,
            `${a}${c} + ${b}${c} = 2${a}${b}`,
          ],
        },
        {
          statement: `${b}${c} = ${a}${b}`,
          reason: SUBTRACT,
          wrong: [`${b}${c} = 2${a}${b}`, `${b}${c} = ${a}${c}`, `${a}${c} = ${a}${b}`],
        },
        { statement: congruent(a + b, b + c), reason: DCS, also: [MID] },
        { statement: `${b} is the midpoint of ${segment(a + c)}`, reason: MID, also: [DCS] },
      ],
      extra: `In this figure, ${a}${c} = ${worth(2 * half, m, x)} and ${a}${b} = ${worth(half, 2, x)}, in centimeters. Find ${b}${c}.`,
      result: [`Length ${b}${c} (centimeters)`, half],
    };
  },
  ([a, b, c, d, e], i) => {
    const outer = 6 + i;
    const inner = 3 + ((i * 4) % 9);
    return {
      setup: `Points ${a}, ${b}, ${c}, ${d} and ${e} are on a line in that order. Given: ${c} is the midpoint of ${segment(b + d)}, and ${a}${b} = ${d}${e}. Prove: ${c} is the midpoint of ${segment(a + e)}.`,
      rows: [
        {
          statement: `${c} is the midpoint of ${segment(b + d)} and ${a}${b} = ${d}${e}`,
          reason: GIVEN,
        },
        {
          statement: `${b}${c} = ${c}${d}`,
          reason: MID,
          wrong: [`${b}${c} = ${b}${d}`, `${c}${d} = ${b}${d}`, `${b}${c} = ${d}${e}`],
        },
        {
          statement: `${a}${b} + ${b}${c} = ${d}${e} + ${c}${d}`,
          reason: ADD,
          also: [SUB],
          wrong: [
            `${a}${b} + ${c}${d} = ${b}${c} + ${b}${c}`,
            `${a}${b} + ${b}${c} = ${d}${e} + ${b}${d}`,
            `${a}${b} + ${b}${d} = ${d}${e} + ${c}${d}`,
          ],
        },
        {
          statement: `${a}${b} + ${b}${c} = ${a}${c} and ${d}${e} + ${c}${d} = ${c}${e}`,
          reason: SAP,
          wrong: [
            `${a}${b} + ${a}${c} = ${b}${c} and ${d}${e} + ${c}${e} = ${c}${d}`,
            `${a}${b} + ${b}${c} = ${b}${d} and ${d}${e} + ${c}${d} = ${b}${d}`,
            `${a}${c} + ${b}${c} = ${a}${b} and ${c}${e} + ${c}${d} = ${d}${e}`,
          ],
        },
        {
          statement: `${a}${c} = ${c}${e}`,
          reason: SUB,
          also: [TRANSITIVE_C],
          wrong: [`${a}${c} = ${b}${d}`, `${a}${c} = ${a}${e}`, `${c}${e} = ${d}${e}`],
        },
        { statement: `${c} is the midpoint of ${segment(a + e)}`, reason: MID },
      ],
      extra: `In this figure, ${a}${b} = ${outer} cm and ${b}${d} = ${2 * inner} cm. Find ${c}${e}.`,
      result: [`Length ${c}${e} (centimeters)`, outer + inner],
    };
  },
  ([a, b, c, d], i) => {
    const part = 9 + i;
    const middle = 3 + (i % 5);
    const sum = part + middle;
    return {
      setup: `Points ${a}, ${b}, ${c} and ${d} are on a line in that order. Given: ${a}${b} = ${c}${d}, ${a}${c} = ${sum} cm and ${b}${c} = ${middle} cm. Prove: ${c}${d} = ${part} cm.`,
      rows: [
        {
          statement: `${a}${b} + ${b}${c} = ${a}${c}`,
          reason: SAP,
          wrong: [
            `${a}${b} + ${a}${c} = ${b}${c}`,
            `${a}${c} + ${b}${c} = ${a}${b}`,
            `${a}${b} + ${c}${d} = ${a}${c}`,
          ],
        },
        {
          statement: `${a}${b} + ${middle} = ${sum}`,
          reason: SUB,
          also: [TRANSITIVE_C],
          wrong: [
            `${a}${b} + ${sum} = ${middle}`,
            `${c}${d} + ${sum} = ${middle}`,
            `${a}${b} − ${middle} = ${sum}`,
          ],
        },
        {
          statement: `${a}${b} = ${part}`,
          reason: SUBTRACT,
          wrong: [`${a}${b} = ${sum + middle}`, `${a}${b} = ${sum}`, `${a}${b} = ${middle}`],
        },
        { statement: `${a}${b} = ${c}${d}`, reason: GIVEN },
        { statement: `${c}${d} = ${part}`, reason: SUB, also: [TRANSITIVE_C] },
      ],
      extra: `Use the result to find ${a}${d}.`,
      result: [`Length ${a}${d} (centimeters)`, 2 * part + middle],
    };
  },
];

const segmentProof = (seed: number) => {
  const variant = Math.floor(seed / SEGMENT_PROOFS.length);
  const template = seed % SEGMENT_PROOFS.length;
  const letters = at(LETTERS, seed + variant);
  return fillProof(
    at(SEGMENT_PROOFS, seed)([...letters], variant * 2 + (seed % 3)),
    SEGMENT_REASONS,
    variant + template * 3,
    "Look at the row before each gap and the row after it. Ask what changed, and which rule permits this change. Mark the lengths on a sketch.",
  );
};

const DSA = "Definition of supplementary angles";
const DCOM = "Definition of complementary angles";
const DCA = "Definition of congruent angles";
const AAP = "Angle Addition Postulate";
const DRA = "Definition of right angle";
const DPL = "Definition of perpendicular lines";
const LINEAR = "Angles in a linear pair are supplementary";
const VERTICAL = "Vertical angles are congruent";
const ANGLE_REASONS = [DSA, SUB, DCA, SUBTRACT, DCOM, AAP, DRA, LINEAR];

type AngleProof = (n: number[], i: number) => Proof;
/** Two angles that make the total with the same angle. */
const sameAngle =
  (total: 90 | 180): AngleProof =>
  ([a, b, c], i) => {
    const [word, reason] = total === 180 ? ["supplementary", DSA] : ["complementary", DCOM];
    const x = 5 + i;
    const measure = (total === 180 ? 61 : 23) + ((i * 7) % 40);
    const [p, r] = at(
      [
        [4, 1],
        [5, 2],
        [3, 2],
      ] as const,
      i,
    );
    const [A, B, C] = [a, b, c].map((n) => `m∠${n}`);
    return {
      setup: `Given: ∠${a} and ∠${b} are ${word}. ∠${c} and ∠${b} are ${word}. Prove: ∠${a} ≅ ∠${c}.`,
      rows: [
        {
          statement: `∠${a} and ∠${b} are ${word}, and ∠${c} and ∠${b} are ${word}`,
          reason: GIVEN,
        },
        {
          statement: `${A} + ${B} = ${total}° and ${C} + ${B} = ${total}°`,
          reason,
          wrong: [
            `${A} + ${B} = ${270 - total}° and ${C} + ${B} = ${270 - total}°`,
            `${A} + ${C} = ${total}° and ${B} + ${C} = ${total}°`,
            `${A} = ${total}° and ${B} = ${total}°`,
          ],
        },
        {
          statement: `${A} + ${B} = ${C} + ${B}`,
          reason: SUB,
          wrong: [
            `${A} + ${C} = ${B} + ${B}`,
            `${A} + ${B} = ${C} + ${total}°`,
            `${A} = ${B} + ${C}`,
          ],
        },
        {
          statement: `${A} = ${C}`,
          reason: SUBTRACT,
          wrong: [`${A} = ${B}`, `${B} = ${C}`, `${A} + ${C} = ${total}°`],
        },
        { statement: `∠${a} ≅ ∠${c}`, reason: DCA },
      ],
      extra: `In this figure, ${A} = ${deg(worth(measure, p, x))} and ${C} = ${deg(worth(measure, r, x))}. Find ${B}.`,
      result: [`${B} (degrees)`, total - measure],
    };
  };
/** Angles that make the total with two equal angles. */
const equalAngles =
  (total: 90 | 180): AngleProof =>
  ([a, b, c, d], i) => {
    const [word, reason] = total === 180 ? ["supplementary", DSA] : ["complementary", DCOM];
    const x = 6 + i;
    const p = at([3, 2, 4], i);
    const third = p * x + 4 + (i % 9);
    const [A, B, C, D] = [a, b, c, d].map((n) => `m∠${n}`);
    return {
      setup: `Given: ${A} = ${B}. ∠${a} and ∠${c} are ${word}. ∠${b} and ∠${d} are ${word}. Prove: ∠${c} ≅ ∠${d}.`,
      rows: [
        {
          statement: `${A} = ${B}, ∠${a} and ∠${c} are ${word}, and ∠${b} and ∠${d} are ${word}`,
          reason: GIVEN,
        },
        {
          statement: `${A} + ${C} = ${total}° and ${B} + ${D} = ${total}°`,
          reason,
          wrong: [
            `${A} + ${B} = ${total}° and ${C} + ${D} = ${total}°`,
            `${A} + ${C} = ${270 - total}° and ${B} + ${D} = ${270 - total}°`,
            `${C} = ${total}° and ${D} = ${total}°`,
          ],
        },
        {
          statement: `${A} + ${C} = ${A} + ${D}`,
          reason: SUB,
          wrong: [
            `${A} + ${B} = ${C} + ${D}`,
            `${A} + ${C} = ${B} + ${B}`,
            `${A} + ${A} = ${C} + ${D}`,
          ],
        },
        {
          statement: `${C} = ${D}`,
          reason: SUBTRACT,
          wrong: [`${A} = ${C}`, `${B} = ${D}`, `${A} = ${D}`],
        },
        { statement: `∠${c} ≅ ∠${d}`, reason: DCA },
      ],
      extra: `In this figure, ${A} = ${total - third}° and ${D} = ${deg(worth(third, p, x))}. Find x.`,
      result: ["x", x],
    };
  };
const rightAngles: AngleProof = ([a, b], i) => {
  const [A, B] = [`m∠${a}`, `m∠${b}`];
  const x = 7 + i;
  const p = at([5, 3, 4], i);
  return {
    setup: `Given: ∠${a} and ∠${b} form a linear pair, and ${A} = ${B}. Prove: ∠${a} is a right angle.`,
    rows: [
      { statement: `∠${a} and ∠${b} form a linear pair, and ${A} = ${B}`, reason: GIVEN },
      {
        statement: `∠${a} and ∠${b} are supplementary`,
        reason: LINEAR,
        also: [DSA],
        wrong: [
          `∠${a} and ∠${b} are complementary`,
          `∠${a} and ∠${b} are vertical angles`,
          `∠${a} and ∠${b} are acute angles`,
        ],
      },
      {
        statement: `${A} + ${B} = 180°`,
        reason: DSA,
        also: [LINEAR],
        wrong: [`${A} + ${B} = 90°`, `${A} = 180° and ${B} = 180°`, `${A} = ${B} + 180°`],
      },
      {
        statement: `2${A} = 180°`,
        reason: SUB,
        wrong: [`2${A} = 90°`, `${A} = 180°`, `2${A} = 2${B} + 180°`],
      },
      {
        statement: `${A} = 90°`,
        reason: DIVIDE,
        wrong: [`${A} = 45°`, `${A} = 60°`, `${A} = 360°`],
      },
      { statement: `∠${a} is a right angle`, reason: DRA },
    ],
    extra: `In this figure, ${A} = ${deg(worth(90, p, x))}. Find x.`,
    result: ["x", x],
  };
};
const crossingLines: AngleProof = ([a, b, c], i) => {
  const [A, B, C] = [a, b, c].map((n) => `m∠${n}`);
  const x = 8 + i;
  const first = 48 + ((i * 11) % 73);
  const [p, r] = at(
    [
      [3, 2],
      [2, 5],
      [4, 1],
    ] as const,
    i,
  );
  return {
    setup: `Two lines intersect. Given: ∠${a} and ∠${b} form a linear pair, and ∠${b} and ∠${c} form a linear pair. Prove: ∠${a} ≅ ∠${c}. The proof does not use the theorem for vertical angles.`,
    rows: [
      {
        statement: `∠${a} and ∠${b} form a linear pair, and ∠${b} and ∠${c} form a linear pair`,
        reason: GIVEN,
      },
      {
        statement: `∠${a} and ∠${b} are supplementary, and ∠${b} and ∠${c} are supplementary`,
        reason: LINEAR,
        also: [DSA],
        wrong: [
          `∠${a} and ∠${b} are complementary, and ∠${b} and ∠${c} are complementary`,
          `∠${a} and ∠${b} are congruent, and ∠${b} and ∠${c} are congruent`,
          `∠${a} and ∠${b} are right angles, and ∠${b} and ∠${c} are right angles`,
        ],
      },
      {
        statement: `${A} + ${B} = 180° and ${B} + ${C} = 180°`,
        reason: DSA,
        also: [LINEAR],
        wrong: [
          `${A} + ${B} = 90° and ${B} + ${C} = 90°`,
          `${A} + ${C} = 180° and ${B} + ${C} = 180°`,
          `${A} = 180° and ${C} = 180°`,
        ],
      },
      {
        statement: `${A} + ${B} = ${B} + ${C}`,
        reason: SUB,
        wrong: [`${A} + ${C} = ${B} + ${B}`, `${A} + ${B} = ${C} + 180°`, `${A} = ${B} + ${C}`],
      },
      {
        statement: `${A} = ${C}`,
        reason: SUBTRACT,
        wrong: [`${A} = ${B}`, `${B} = ${C}`, `${A} + ${C} = 180°`],
      },
      { statement: `∠${a} ≅ ∠${c}`, reason: DCA },
    ],
    extra: `In this figure, ${A} = ${deg(worth(first, p, x))} and ${B} = ${deg(worth(180 - first, r, x))}. Find ${C}.`,
    result: [`${C} (degrees)`, first],
  };
};
const perpendicularLines: AngleProof = ([a, b], i) => {
  const [A, B] = [`m∠${a}`, `m∠${b}`];
  const x = 9 + i;
  const p = at([4, 3, 5], i);
  const [m, n] = at(["mn", "jk", "pq", "st"], i);
  return {
    setup: `Lines ${m} and ${n} intersect and form the adjacent angles ∠${a} and ∠${b}. Given: ${m} ⊥ ${n}. Prove: ∠${a} ≅ ∠${b}.`,
    rows: [
      { statement: `${m} ⊥ ${n}`, reason: GIVEN },
      {
        statement: `∠${a} and ∠${b} are right angles`,
        reason: DPL,
        also: [DRA],
        wrong: [
          `∠${a} and ∠${b} are complementary`,
          `∠${a} and ∠${b} are vertical angles`,
          `∠${a} and ∠${b} are acute angles`,
        ],
      },
      {
        statement: `${A} = 90° and ${B} = 90°`,
        reason: DRA,
        wrong: [`${A} + ${B} = 90°`, `${A} = 45° and ${B} = 45°`, `${A} = 180° and ${B} = 180°`],
      },
      {
        statement: `${A} = ${B}`,
        reason: SUB,
        wrong: [`${A} = 2${B}`, `${A} + ${B} = 90°`, `${A} = ${B} + 90°`],
      },
      { statement: `∠${a} ≅ ∠${b}`, reason: DCA },
    ],
    extra: `In this figure, ${B} = ${deg(worth(90, p, x))}. Find x.`,
    result: ["x", x],
  };
};
const insideRight: AngleProof = (_, i) => {
  const [a, b, c, d] = at(["ABCD", "KLMN", "RSTU", "PQRS"], i);
  const [w, p, r] = [`m∠${a}${b}${c}`, `m∠${a}${b}${d}`, `m∠${d}${b}${c}`];
  const x = 5 + i;
  const last = 24 + ((i * 13) % 45);
  const [s, t] = at(
    [
      [2, 3],
      [1, 4],
      [3, 2],
    ] as const,
    i,
  );
  return {
    setup: `Point ${d} is in the interior of ∠${a}${b}${c}. Given: ∠${a}${b}${c} is a right angle. Prove: ∠${a}${b}${d} and ∠${d}${b}${c} are complementary.`,
    rows: [
      { statement: `∠${a}${b}${c} is a right angle`, reason: GIVEN },
      {
        statement: `${w} = 90°`,
        reason: DRA,
        wrong: [`${w} = 180°`, `${w} = 45°`, `${p} = 90°`],
      },
      {
        statement: `${p} + ${r} = ${w}`,
        reason: AAP,
        wrong: [`${p} + ${w} = ${r}`, `${w} + ${r} = ${p}`, `${p} = ${r}`],
      },
      {
        statement: `${p} + ${r} = 90°`,
        reason: SUB,
        wrong: [`${p} + ${r} = 180°`, `${p} − ${r} = 90°`, `${p} + ${w} = 90°`],
      },
      { statement: `∠${a}${b}${d} and ∠${d}${b}${c} are complementary`, reason: DCOM },
    ],
    extra: `In this figure, ${p} = ${deg(worth(90 - last, s, x))} and ${r} = ${deg(worth(last, t, x))}. Find ${r}.`,
    result: [`${r} (degrees)`, last],
  };
};
const overlapping: AngleProof = (_, i) => {
  const [a, b, c, d] = at(["ABCD", "KLMN", "RSTU", "WXYZ"], i);
  const o = at([..."OPQV"], i);
  const [ab, bc, cd, ac, bd] = [a + o + b, b + o + c, c + o + d, a + o + c, b + o + d].map(
    (n) => `m∠${n}`,
  );
  const outer = 21 + ((i * 5) % 26);
  const middle = 15 + ((i * 7) % 31);
  return {
    setup: `The rays ${o}${a}, ${o}${b}, ${o}${c} and ${o}${d} start at ${o}, in that order, inside one half-plane. Given: ${ab} = ${cd}. Prove: ∠${a}${o}${c} ≅ ∠${b}${o}${d}.`,
    rows: [
      { statement: `${ab} = ${cd}`, reason: GIVEN },
      {
        statement: `${ab} + ${bc} = ${cd} + ${bc}`,
        reason: ADD,
        also: [SUB],
        wrong: [
          `${ab} + ${bc} = ${cd} + ${ab}`,
          `${ab} + ${cd} = ${bc} + ${bc}`,
          `${ab} − ${bc} = ${cd} + ${bc}`,
        ],
      },
      {
        statement: `${ab} + ${bc} = ${ac} and ${cd} + ${bc} = ${bd}`,
        reason: AAP,
        wrong: [
          `${ab} + ${ac} = ${bc} and ${cd} + ${bd} = ${bc}`,
          `${ab} + ${cd} = ${ac} and ${cd} + ${ab} = ${bd}`,
          `${ac} + ${bc} = ${ab} and ${bd} + ${bc} = ${cd}`,
        ],
      },
      {
        statement: `${ac} = ${bd}`,
        reason: SUB,
        wrong: [`${ac} = ${bc}`, `${ab} = ${bd}`, `${bc} = ${bd}`],
      },
      { statement: `∠${a}${o}${c} ≅ ∠${b}${o}${d}`, reason: DCA },
    ],
    extra: `In this figure, ${ac} = ${outer + middle}° and ${bc} = ${middle}°. Find m∠${a}${o}${d}.`,
    result: [`m∠${a}${o}${d} (degrees)`, 2 * outer + middle],
  };
};
const verticalComplement: AngleProof = ([a, b, c], i) => {
  const [A, B, C] = [a, b, c].map((n) => `m∠${n}`);
  const x = 6 + i;
  const p = at([2, 3, 4], i);
  const third = p * x + 3 + (i % 5);
  return {
    setup: `Given: ∠${a} and ∠${b} are complementary. ∠${b} and ∠${c} are vertical angles. Prove: ∠${a} and ∠${c} are complementary.`,
    rows: [
      {
        statement: `∠${a} and ∠${b} are complementary, and ∠${b} and ∠${c} are vertical angles`,
        reason: GIVEN,
      },
      {
        statement: `∠${b} ≅ ∠${c}`,
        reason: VERTICAL,
        wrong: [`∠${a} ≅ ∠${b}`, `∠${a} ≅ ∠${c}`, `∠${b} and ∠${c} are supplementary`],
      },
      {
        statement: `${B} = ${C}`,
        reason: DCA,
        wrong: [`${A} = ${B}`, `${A} = ${C}`, `${B} + ${C} = 180°`],
      },
      {
        statement: `${A} + ${B} = 90°`,
        reason: DCOM,
        wrong: [`${A} + ${B} = 180°`, `${B} + ${C} = 90°`, `${A} = 90° and ${B} = 90°`],
      },
      {
        statement: `${A} + ${C} = 90°`,
        reason: SUB,
        wrong: [`${A} + ${C} = 180°`, `${B} + ${C} = 90°`, `${A} − ${C} = 90°`],
      },
      { statement: `∠${a} and ∠${c} are complementary`, reason: DCOM },
    ],
    extra: `In this figure, ${A} = ${90 - third}° and ${C} = ${deg(worth(third, p, x))}. Find x.`,
    result: ["x", x],
  };
};

const ANGLE_PROOFS: AngleProof[] = [
  sameAngle(180),
  rightAngles,
  insideRight,
  equalAngles(90),
  crossingLines,
  overlapping,
  sameAngle(90),
  perpendicularLines,
  verticalComplement,
  equalAngles(180),
];
/** Proofs in which each row needs the row before it. There is only one correct order. */
const CHAINS: AngleProof[] = [
  sameAngle(180),
  crossingLines,
  equalAngles(90),
  rightAngles,
  sameAngle(90),
  perpendicularLines,
  equalAngles(180),
];
const ANGLE_NAMES = [
  [1, 2, 3, 4],
  [5, 6, 7, 8],
  [4, 1, 2, 3],
  [7, 3, 9, 5],
  [2, 6, 4, 8],
  [3, 8, 1, 6],
];
const ORDERS = [
  [2, 0, 3, 1],
  [1, 3, 0, 2],
  [3, 2, 0, 1],
  [2, 3, 1, 0],
  [1, 0, 3, 2],
  [3, 0, 1, 2],
  [0, 3, 2, 1],
  [3, 1, 2, 0],
];

const fillAngles = (k: number) => {
  const variant = Math.floor(k / ANGLE_PROOFS.length);
  return fillProof(
    at(ANGLE_PROOFS, k)(at(ANGLE_NAMES, k + variant), variant * 5 + (k % 5)),
    [...ANGLE_REASONS, ...(k % 2 ? [DPL] : [DIVIDE])],
    variant + (k % ANGLE_PROOFS.length) * 3,
    "Write what each given word means as an equation. Then look at the rows next to each gap and ask what changed.",
  );
};
const orderProof = (i: number) => {
  const proof = at(CHAINS, i)(at(ANGLE_NAMES, i + 2), i + 9);
  // The first row is the given information. A long proof also shows its last row.
  const steps = proof.rows.slice(1, 5);
  const shown = proof.rows.slice(5).map((r) => ` Row 6 is: ${r.statement}.`);
  const order = at(ORDERS, i);
  const names = "WXYZ";
  return q(
    `${proof.setup} Row 1 is the given information. Rows 2 to 5 are here in a mixed order. ${order.map((k, j) => `${names[j]}: ${steps[k].statement}.`).join(" ")}${shown.join("")} Each row must follow from the rows before it. Put W, X, Y and Z in the correct rows. Then use the proof for one figure. ${proof.extra}`,
    [
      ...steps.map((_, k): Field => [`Row ${k + 2}`, names[order.indexOf(k)], [...names]]),
      proof.result,
    ],
    "First write what the given words mean. Then find the row that joins two facts in one equation. The statement to prove comes last.",
  );
};
const angleProof = rotate(
  (i) => fillAngles(2 * i),
  (i) => fillAngles(2 * i + 1),
  orderProof,
);

// ---------- Two lines and a transversal ----------

/** A place at a crossing. Line 0 is the first line. The first line is above, or left, of the second line. */
type Place = { line: 0 | 1; first: boolean; side: 0 | 1 };
const TYPES = [
  "Corresponding angles",
  "Alternate interior angles",
  "Alternate exterior angles",
  "Consecutive interior angles",
];
const NO_TYPE = "None of these four types";
/** first: the angle is on the outer side of line 0, or on the inner side of line 1. */
const inside = (p: Place) => (p.line === 0) !== p.first;
const pairType = (p: Place, r: Place) => {
  if (p.first === r.first && p.side === r.side) return TYPES[0];
  if (inside(p) !== inside(r)) return NO_TYPE;
  if (inside(p)) return p.side === r.side ? TYPES[3] : TYPES[1];
  return p.side === r.side ? NO_TYPE : TYPES[2];
};
const typeField = (label: string, correct: string, all = [...TYPES, NO_TYPE]) =>
  choice(label, correct, ...all.filter((t) => t !== correct));

const CORNERS = [
  ["upper left", true, 0],
  ["upper right", true, 1],
  ["lower left", false, 0],
  ["lower right", false, 1],
] as const;
/** The corners in the order of their numbers. */
const NUMBERINGS = [
  [0, 1, 2, 3],
  [0, 1, 3, 2],
  [1, 0, 2, 3],
  [2, 0, 1, 3],
  [3, 2, 0, 1],
];
const corners = (order: number[], from: number) =>
  order.map((c, k) => `∠${from + k} is ${CORNERS[c][0]}`).join(", ");
const place = (order: number[], line: 0 | 1, k: number): Place => ({
  line,
  first: CORNERS[order[k]][1],
  side: CORNERS[order[k]][2],
});
const layout = (order: number[], second: number[], a: string, b: string, t: string) =>
  `Lines ${a} and ${b} are horizontal, and line ${a} is above line ${b}. The slanted line ${t} crosses both lines. At line ${a}, ${corners(order, 1)}. At line ${b}, ${corners(second, 5)}.`;
/** Two different numberings, one for each crossing. */
const numberings = (i: number) => [at(NUMBERINGS, i), at(NUMBERINGS, i + (i % 3))];
/** The number of the angle at the other line that makes the wanted pair with a place. */
const partner = (p: Place, type: string, order: number[]) => {
  const line = p.line === 0 ? 1 : 0;
  const k = [0, 1, 2, 3].findIndex((n) => pairType(p, place(order, line, n)) === type);
  return k + 1 + 4 * line;
};
const WAYS = ["abt", "pqs", "mnk", "jkr", "cdw"];

const classify = rotate(
  (i) => {
    const [one, two] = numberings(i);
    const [a, b, t] = at(WAYS, i);
    const pairs = [0, 1, 2].map((k) => [
      (i + k) % 4,
      (i * 3 + k * k + (k ? 1 : 0) + Math.floor(i / 4)) % 4,
    ]);
    return q(
      `${layout(one, two, a, b, t)} Name the type of each angle pair.`,
      pairs.map(([m, n]) =>
        typeField(`∠${m + 1} and ∠${n + 5}`, pairType(place(one, 0, m), place(two, 1, n))),
      ),
      "Make a sketch and write the numbers in it. For each pair, ask two questions. Are the angles between the lines? Are they on the same side of the transversal?",
    );
  },
  (i) => {
    const [one, two] = numberings(i + 2);
    const [a, b, t] = at(WAYS, i + 1);
    const line = (i % 2) as 0 | 1;
    const [mine, other] = line ? [two, one] : [one, two];
    const spots = [0, 1, 2, 3].map((k) => place(mine, line, k));
    const ins = [0, 1, 2, 3].filter((k) => inside(spots[k]))[Math.floor(i / 2) % 2];
    const outs = [0, 1, 2, 3].filter((k) => !inside(spots[k]))[Math.floor(i / 4) % 2];
    const name = (k: number) => `∠${k + 1 + 4 * line}`;
    const field = (k: number, type: string): Field => [
      `${type.replace("angles", "angle")} for ${name(k)}: number`,
      partner(spots[k], type, other),
    ];
    return q(
      `${layout(one, two, a, b, t)} Look at ${name(ins)} and ${name(outs)}. Find the angle at the other crossing that makes each pair. Enter only the number of the angle.`,
      [
        field(ins, TYPES[1]),
        field(ins, TYPES[3]),
        field(ins, TYPES[0]),
        field(outs, TYPES[2]),
        field(outs, TYPES[0]),
      ],
      "Make a sketch and write the numbers in it. First decide if the angle is between the two lines. Then look at the side of the transversal.",
    );
  },
  (i) => {
    const [a, b, t] = at(["cdt", "efr", "ghs"], i);
    const say = (n: number, p: Place) =>
      `∠${n} is at line ${p.line ? b : a}, ${p.first ? "left" : "right"} of that line and ${p.side ? "below" : "above"} line ${t}.`;
    const base: Place = { line: 0, first: i % 2 === 0, side: (Math.floor(i / 2) % 2) as 0 | 1 };
    const others = [0, 1, 2].map((k): Place => {
      const n = (i + k + Math.floor(i / 4)) % 4;
      return { line: 1, first: n < 2, side: (n % 2) as 0 | 1 };
    });
    return q(
      `Lines ${a} and ${b} are vertical, and line ${a} is left of line ${b}. Line ${t} crosses both lines from left to right. ${say(1, base)} ${others.map((p, k) => say(k + 2, p)).join(" ")} Name the type of each angle pair.`,
      others.map((p, k) => typeField(`∠1 and ∠${k + 2}`, pairType(base, p))),
      `The region between the lines is right of line ${a} and left of line ${b}. Make a sketch. The transversal is line ${t}.`,
    );
  },
  (i) => {
    const order = at(NUMBERINGS, i + 1);
    const [a, b, r, s] = at(["abrs", "mnpq", "jkvw"], i);
    // Crossings: 0 is a and r, 1 is a and s, 2 is b and r, 3 is b and s.
    const routes = [
      [0, 1],
      [0, 2],
      [2, 3],
      [1, 3],
    ];
    const pair = (k: number, turn: number) => {
      const [from, to] = at(routes, turn);
      const across = to - from === 1; // The shared line is horizontal.
      const m = (i + k * 2) % 4;
      const n = (i * 3 + k + Math.floor(i / 4)) % 4;
      const spot = (crossing: 0 | 1, corner: number): Place => {
        const [, up, right] = CORNERS[order[corner]];
        return across
          ? { line: crossing, first: right === 0, side: up ? 0 : 1 }
          : { line: crossing, first: up, side: right };
      };
      const label = `∠${from * 4 + m + 1} and ∠${to * 4 + n + 1}`;
      const line = across ? (from === 0 ? a : b) : from === 0 ? r : s;
      return [
        choice(
          `Transversal for ${label}`,
          `Line ${line}`,
          ...[a, b, r, s].filter((x) => x !== line).map((x) => `Line ${x}`),
        ),
        typeField(`Type of ${label}`, pairType(spot(0, m), spot(1, n))),
      ];
    };
    const crossing = (n: number, x: string, y: string) =>
      `Lines ${x} and ${y}: ${corners(order, 4 * n + 1)}.`;
    return q(
      `Lines ${a} and ${b} are horizontal, with line ${a} above line ${b}. Lines ${r} and ${s} are steep, with line ${r} left of line ${s}. The four crossings have these angles. ${crossing(0, a, r)} ${crossing(1, a, s)} ${crossing(2, b, r)} ${crossing(3, b, s)} For each pair, name the transversal and the type.`,
      [...pair(0, i), ...pair(1, i + 1 + (i % 3))],
      "The transversal is the line that both crossings have in common. The other two lines make the region for the word interior.",
    );
  },
);

const LEADS: [number, number][] = [
  [4, 2],
  [3, 5],
  [2, 3],
  [5, 1],
  [3, 2],
  [6, 4],
  [1, 4],
];
const congruentTypes = TYPES.slice(0, 3);
const lower = (text: string) => text[0].toLowerCase() + text.slice(1);

const parallelAngles = rotate(
  (i) => {
    const x = 9 + i;
    const [a, c] = at(LEADS, i);
    const first = 52 + ((i * 17) % 77);
    return q(
      `A transversal crosses two parallel lines. Two consecutive interior angles measure ${deg(worth(first, a, x))} and ${deg(worth(180 - first, c, x))}. Find x and the measure of the first angle.`,
      [
        ["x", x],
        ["First angle (degrees)", first],
      ],
      "Consecutive interior angles are on the same side of the transversal. Decide if their measures are equal or have a fixed sum. Then write an equation.",
    );
  },
  (i) => {
    const x = 7 + i;
    const [a, c] = at(LEADS, i + 2);
    const measure = 47 + ((i * 19) % 81);
    const y = 6 + ((i * 5) % 17);
    const k = at([4, 3, 5, 2], i);
    const [p, r] = at(["ab", "mn", "jk"], i);
    return q(
      `Lines ${p} and ${r} are parallel. ${deg(worth(measure, a, x))} and ${deg(worth(measure, c, x))} are ${lower(at(congruentTypes, i))}. An angle of ${deg(worth(180 - measure, k, y, "y"))} forms a linear pair with the first angle. Find x and y.`,
      [
        ["x", x],
        ["y", y],
      ],
      "Use the parallel lines to write an equation with only x. Find the measure of the first angle before you look for y.",
    );
  },
  (i) => {
    const [one, two] = numberings(i + 1);
    const [a, b, t] = at(WAYS, i + 3);
    const measure = at([118, 64, 73, 105, 131, 57, 99, 82], i) + (i > 7 ? 3 : 0);
    const known = i % 4;
    const from = (i % 2) as 0 | 1;
    const [mine, other] = from ? [two, one] : [one, two];
    const p = place(mine, from, known);
    const size = (r: Place) =>
      (r.first === p.first) === (r.side === p.side) ? measure : 180 - measure;
    const asks = [0, 1, 2].map((k) => (i + k + Math.floor(i / 4)) % 4);
    const line = from ? 0 : 1;
    return q(
      `${layout(one, two, a, b, t)} Lines ${a} and ${b} are parallel, and m∠${known + 1 + 4 * from} = ${measure}°. Find the measures of three angles at line ${line ? b : a}.`,
      asks.map((k): Field => [`m∠${k + 1 + 4 * line} (degrees)`, size(place(other, line, k))]),
      "Find the corresponding angle at the other line first. Then use a linear pair and vertical angles there, or use the other angle pairs of parallel lines.",
    );
  },
  (i) => {
    const [A, B, C, D] = at(["ABCD", "KLMN", "PQRS", "WXYZ"], i);
    const x = 8 + i;
    const [a, c] = at(LEADS, i + 4);
    const second = 58 + ((i * 13) % 57);
    const first = 61 + ((i * 23) % 53);
    return q(
      `In the quadrilateral ${A}${B}${C}${D}, side ${A}${B} is parallel to side ${D}${C}. m∠${A} = ${first}°, m∠${B} = ${deg(worth(second, a, x))} and m∠${C} = ${deg(worth(180 - second, c, x))}. Side ${A}${D} is a transversal, and side ${B}${C} is another transversal. Find m∠${D}, x and m∠${C}.`,
      [
        [`m∠${D} (degrees)`, 180 - first],
        ["x", x],
        [`m∠${C} (degrees)`, 180 - second],
      ],
      `Angles ${A} and ${D} are between the parallel sides, on the same side of ${A}${D}. Name this angle pair. Angles ${B} and ${C} make the same type of pair.`,
    );
  },
);

// ---------- Slope and equations of lines ----------

const SLOPES: [number, number][] = [
  [-2, 1],
  [3, 4],
  [5, 1],
  [-2, 3],
  [1, 2],
  [-5, 4],
  [4, 1],
  [-1, 5],
  [7, 3],
  [-3, 2],
  [2, 5],
  [-4, 1],
  [-7, 2],
  [3, 1],
  [5, 6],
];
type Rate = {
  text: string;
  size: (r: number) => number;
  say: (r: number, up: boolean) => string;
  start: (r: number) => string;
};
const RATES: Rate[] = [
  {
    text: "shows the liters of water y in a tank after x minutes",
    size: (i) => 40 + 3 * i,
    say: (r, up) => `The tank ${up ? "gains" : "loses"} ${r} liters each minute`,
    start: (r) => `The tank has ${r} liters at the start`,
  },
  {
    text: "shows the height y of a balloon, in meters, after x seconds",
    size: (i) => 60 + 5 * i,
    say: (r, up) => `The balloon goes ${up ? "up" : "down"} ${r} meters each second`,
    start: (r) => `The balloon starts at a height of ${r} meters`,
  },
  {
    text: "shows the money y on a bus card, in dollars, after x weeks",
    size: (i) => 50 + 4 * i,
    say: (r, up) => `The card ${up ? "gains" : "loses"} ${r} dollars each week`,
    start: (r) => `The card has ${r} dollars at the start`,
  },
  {
    text: "shows the temperature y of an oven, in degrees Celsius, after x minutes",
    size: (i) => 90 + 7 * i,
    say: (r, up) => `The oven gets ${r} degrees ${up ? "warmer" : "cooler"} each minute`,
    start: (r) => `The oven is at ${r} degrees at the start`,
  },
  {
    text: "shows the distance y of a train from a city, in kilometers, after x hours",
    size: (i) => 300 + 10 * i,
    say: (r, up) =>
      `The train goes ${r} kilometers ${up ? "away from" : "toward"} the city each hour`,
    start: (r) => `The train starts ${r} kilometers from the city`,
  },
];
const DIRECTIONS = ["Rises", "Falls", "Is horizontal", "Is vertical"];
const direction = (label: string, k: number) =>
  choice(label, DIRECTIONS[k], ...DIRECTIONS.filter((_, n) => n !== k));

const slopeMeaning = rotate(
  (i) => {
    const [p, r] = at(SLOPES, i);
    const k = r === 1 ? 2 + (i % 4) : 1 + (i % 2);
    const from: Point = [((i * 5) % 9) - 5, ((i * 7) % 11) - 4];
    const to: Point = [from[0] + r * k, from[1] + p * k];
    const [one, two] = i % 3 ? [from, to] : [to, from];
    const run = r * (3 + (i % 5));
    return q(
      `A line goes through ${pt(one)} and ${pt(two)}. Find its slope. Then say what the slope means for the line. ${FRACTION_NOTE}`,
      [
        ["Slope", p / r],
        direction("From left to right, the line", p > 0 ? 0 : 1),
        [`Change in y when x increases by ${run}`, (p / r) * run],
      ],
      "Subtract the y-coordinates and the x-coordinates in the same order. Then divide the change in y by the change in x.",
    );
  },
  (i) => {
    const context = at(RATES, i);
    const up = i % 2 === 0;
    const rate = 3 + ((i * 4) % 9) + (i > 8 ? 9 : 0);
    const x1 = 2 + (i % 4);
    const x2 = x1 + 3 + (i % 5);
    const start = context.size(i) + (up ? 0 : rate * 10);
    const y = (x: number) => start + (up ? rate : -rate) * x;
    const more = 4 + (i % 6);
    return q(
      `The line through (${x1}, ${y(x1)}) and (${x2}, ${y(x2)}) ${context.text}. Find the slope and its meaning. Then use the slope to find the change in y during ${more} units of x. A decrease is negative.`,
      [
        ["Slope", up ? rate : -rate],
        choice(
          "Meaning of the slope",
          context.say(rate, up),
          context.say(rate, !up),
          context.start(rate),
          context.start(y(x1)),
        ),
        ["Change in y", (up ? rate : -rate) * more],
      ],
      "The slope is the change in y for one unit of x. Keep its sign. The sign tells you if y increases or decreases.",
    );
  },
  (i) => {
    const a: Point = [((i * 3) % 11) - 5, ((i * 5) % 9) - 4];
    const w = 2 + (i % 5);
    const h = (3 + ((i * 2) % 7)) * (i % 2 ? -1 : 1);
    const b: Point = [a[0], a[1] + h];
    const c: Point = [a[0] + w, a[1] + h];
    const kinds = ["Zero", "Undefined", "Positive", "Negative"];
    const kind = (label: string, k: number) =>
      choice(label, kinds[k], ...kinds.filter((_, n) => n !== k));
    // The names A, B and C move, so that the vertical line has a different name.
    const names = at(["ABC", "BAC", "CBA", "ACB"], i);
    const point = (name: string) => [a, b, c][names.indexOf(name)];
    const slope = (m: string, n: string) => {
      const [dx, dy] = less(point(n), point(m));
      return dx === 0 ? 1 : dy === 0 ? 0 : dx * dy > 0 ? 2 : 3;
    };
    const slanted = names[0] + names[2];
    const value: Field = [`Slope of line ${[...slanted].sort().join("")}`, h / w];
    const straight = [names[0] + names[1], names[1] + names[2]]
      .map((s) => [...s].sort().join(""))
      .sort();
    return q(
      `The points are A${pt(point("A"))}, B${pt(point("B"))} and C${pt(point("C"))}. Find the slope of line ${[...slanted].sort().join("")}. Then describe the slopes of the other two lines. ${FRACTION_NOTE}`,
      [value, ...straight.map((s) => kind(`Slope of line ${s}`, slope(s[0], s[1])))],
      "Write the change in y and the change in x for each line. You cannot divide by zero.",
    );
  },
  (i) => {
    const [p, r] = at(
      [
        [3, 20],
        [-1, 8],
        [2, 25],
        [-3, 40],
        [1, 5],
        [-7, 50],
        [9, 100],
      ],
      i,
    );
    const k = at([5, 10, 4, 15, 20], i);
    const start = 240 + 15 * i;
    const run = r * k;
    const next = r * (2 + (i % 4));
    const thing = at(["trail", "road", "ski run", "railway line"], i);
    return q(
      `A ${thing} goes from a height of ${start} m to a height of ${start + p * k} m over a horizontal distance of ${run} m. The slope is constant. Find the slope. Then find the change in height over the next ${next} horizontal meters. A decrease is negative. ${FRACTION_NOTE}`,
      [
        ["Slope", p / r],
        [`Change in height over ${next} m (meters)`, (p / r) * next],
        direction(`In this direction, the ${thing}`, p > 0 ? 0 : 1),
      ],
      "The change in height is the change in y. Take the final height minus the first height. The horizontal distance is the change in x.",
    );
  },
);

/** y = (top/bottom)x + b */
const line = (top: number, bottom: number, b: number) => {
  const g = gcd(top, bottom);
  const [t, d] = [Math.abs(top / g), Math.abs(bottom / g)];
  const sign = top * bottom < 0 ? "−" : "";
  const front = d === 1 ? (t === 1 ? "" : String(t)) : `(${t}/${d})`;
  return `y = ${sign}${front}x${plus(b)}`;
};
const equationFields = (word: string, m: number, b: number): Field[] => [
  [`m of the ${word} line`, m + 0],
  [`b of the ${word} line`, b + 0],
];
const STEEP: [number, number][] = [
  [2, 1],
  [-3, 1],
  [1, 4],
  [-2, 3],
  [5, 1],
  [-1, 2],
  [3, 4],
  [-4, 1],
  [5, 2],
  [-1, 3],
  [4, 3],
  [-3, 2],
  [6, 1],
  [-2, 5],
  [1, 5],
];
const throughPoint = (i: number): Point => [
  at([3, -4, 5, -1, 6, -2, 1], i),
  at([-2, 7, 4, -5, 1, 8, -3, 2], i),
];
const MAPS = [
  ["road", "path"],
  ["canal", "bridge"],
  ["street", "driveway"],
  ["river", "trail"],
];
const LINE_HINT_PARALLEL =
  "Find the slope of the given line. Decide what a parallel line keeps. Then put the coordinates of the point into y = mx + b and solve for b.";
const LINE_HINT_PERPENDICULAR =
  "Find the slope of the given line. The product of the slopes of two perpendicular lines is −1. Then put the point into y = mx + b.";

const lineThrough = rotate(
  (i) => {
    const [p, r] = at(STEEP, i);
    const [x, y] = throughPoint(i);
    const old = ((i * 4) % 13) - 6;
    const b = y - (p / r) * x;
    const given = Math.abs(old - b) < 1e-9 ? old + 1 : old;
    return q(
      `A line goes through ${pt([x, y])} and is parallel to the line ${line(p, r, given)}. Write its equation in the form y = mx + b. Give exact values. ${FRACTION_NOTE}`,
      equationFields("parallel", p / r, b),
      LINE_HINT_PARALLEL,
    );
  },
  (i) => {
    const [p, r] = at(STEEP, i + 4);
    const [x, y] = throughPoint(i + 3);
    return q(
      `A line goes through ${pt([x, y])} and is perpendicular to the line ${line(p, r, ((i * 5) % 11) - 4)}. Write its equation in the form y = mx + b. Give exact values. ${FRACTION_NOTE}`,
      equationFields("perpendicular", -r / p, y + (r / p) * x),
      LINE_HINT_PERPENDICULAR,
    );
  },
  (i) => {
    const [p, r] = at(STEEP, i + 8);
    const [x, y] = throughPoint(i + 5);
    const old = ((i * 3) % 10) + 2;
    const b = y - (p / r) * x;
    const given = Math.abs(old - b) < 1e-9 ? old + 1 : old;
    return q(
      `Two new lines go through ${pt([x, y])}. One is parallel to ${line(p, r, given)}. The other is perpendicular to ${line(p, r, given)}. Write both equations in the form y = mx + b. Give exact values. ${FRACTION_NOTE}`,
      [
        ...equationFields("parallel", p / r, b),
        ...equationFields("perpendicular", -r / p, y + (r / p) * x),
      ],
      "Both new lines use the slope of the given line, but in different ways. Find the two new slopes first. Then use the point for each line.",
    );
  },
  (i) => {
    const [p, r] = at(STEEP, i + 11);
    const [x, y] = throughPoint(i + 1);
    const [way, side] = at(MAPS, i);
    const parallel = i % 3 === 0;
    const old = ((i * 7) % 12) - 5;
    const m = parallel ? p / r : -r / p;
    const b = y - m * x;
    const given = parallel && Math.abs(old - b) < 1e-9 ? old + 1 : old;
    const far = 4 * (parallel ? r : Math.abs(p));
    return q(
      `On a map, a ${way} is on the line ${line(p, r, given)}. A straight ${side} is ${parallel ? "parallel" : "perpendicular"} to the ${way} and goes through ${pt([x, y])}. Write the line of the ${side} in the form y = mx + b. Then find its y-coordinate at x = ${far}. Give exact values. ${FRACTION_NOTE}`,
      [
        ["m", m],
        ["b", b + 0],
        [`y-coordinate at x = ${far}`, m * far + b + 0],
      ],
      parallel ? LINE_HINT_PARALLEL : LINE_HINT_PERPENDICULAR,
    );
  },
);

// ---------- Proofs and problems with parallel lines ----------

const CONVERSES = TYPES.map((t) =>
  t
    .replace("angles", "Angles Converse")
    .replace(" interior", " Interior")
    .replace(" exterior", " Exterior"),
);
const converse = (label: string, k: number) =>
  choice(label, CONVERSES[k], ...CONVERSES.filter((_, n) => n !== k));
/** Expressions for two angles that make two lines parallel at x. Type 3 has a sum of 180°. */
const anglesFor = (type: number, measure: number, x: number, i: number) => {
  const [a, c] = at(LEADS, i);
  return [worth(measure, a, x), worth(type === 3 ? 180 - measure : measure, c, x)];
};
const SCENES = [
  "Two parallel shelves are crossed by a straight metal bar",
  "Two parallel streets are crossed by a straight railway line",
  "Two parallel floor lines are crossed by the rail of an escalator",
  "Two parallel wires are crossed by a straight pole",
  "Two parallel lines of a parking lot are crossed by a painted arrow line",
];

const applyParallel = rotate(
  (i) => {
    const [a, b, c, d, e] = at(["ABCDE", "PQRST", "KLMNO", "FGHJK"], i);
    const base = 42 + ((i * 11) % 37);
    const right = 48 + ((i * 7) % 29);
    const x = 6 + i;
    const [p, r] = at(LEADS, i);
    const setup = `A sign has the shape of triangle ${a}${b}${c}. A straight bar ${d}${e} joins point ${d} on side ${a}${b} to point ${e} on side ${a}${c}.`;
    if (i % 2)
      return q(
        `${setup} m∠${a}${d}${e} = ${base}° and m∠${a}${b}${c} = ${base}°. m∠${a}${c}${b} = ${right}°. First prove that ${d}${e} is parallel to ${b}${c}. Then find the two angles at ${e}.`,
        [
          converse(`Reason why ${d}${e} ∥ ${b}${c}`, 0),
          [`m∠${a}${e}${d} (degrees)`, right],
          [`m∠${d}${e}${c} (degrees)`, 180 - right],
        ],
        `Side ${a}${b} is a transversal of ${d}${e} and ${b}${c}. Name the first angle pair. Then use side ${a}${c} as the transversal.`,
      );
    return q(
      `${setup} The bar ${d}${e} is parallel to side ${b}${c}. m∠${a}${d}${e} = ${deg(worth(base, p, x))} and m∠${a}${b}${c} = ${deg(worth(base, r, x))}. m∠${a}${e}${d} = ${right}°. Find m∠${a}${b}${c}, m∠${b}${c}${e} and m∠${d}${e}${c}.`,
      [
        [`m∠${a}${b}${c} (degrees)`, base],
        [`m∠${b}${c}${e} (degrees)`, right],
        [`m∠${d}${e}${c} (degrees)`, 180 - right],
      ],
      `Side ${a}${b} is a transversal of the parallel lines ${d}${e} and ${b}${c}. Side ${a}${c} is another one. Look for angles in the same position.`,
    );
  },
  (i) => {
    const type = (i + 1) % 4;
    const x = 11 + i;
    const measure = 53 + ((i * 17) % 72);
    const [one, two] = anglesFor(type, measure, x, i + 3);
    return q(
      `${at(SCENES, i)}. Two ${lower(TYPES[type])} measure ${deg(one)} and ${deg(two)}. Find the measure of each of the two angles. Then find the angle that forms a linear pair with the first angle.`,
      [
        ["First angle (degrees)", measure],
        ["Second angle (degrees)", type === 3 ? 180 - measure : measure],
        ["Angle that forms a linear pair with the first angle (degrees)", 180 - measure],
      ],
      "The lines are parallel. Decide if this type of angle pair is congruent or supplementary. Solve for x, and then put x into both expressions.",
    );
  },
  (i) => {
    const target = 51 + ((i * 13) % 34);
    const x = 9 + i;
    const p = at([3, 2, 4, 5], i);
    const brace = 67 + ((i * 19) % 48);
    const [thing, base] = at(
      [
        ["beams", "floor"],
        ["launch tubes", "platform"],
        ["books", "shelf"],
        ["ladders", "ground"],
      ],
      i,
    );
    const one = thing.replace(/s$/, "");
    // Two right sides make corresponding angles. A right side and a left side are both between the lines.
    const corresponding = i % 5 === 0;
    const value = corresponding ? target : 180 - target;
    return q(
      `Two ${thing} stand on a horizontal ${base}. The left ${one} makes an angle of ${target}° with the ${base}, measured on its right side. The right ${one} makes an angle of ${deg(worth(value, p, x))}, measured on its ${corresponding ? "right" : "left"} side. Find the value of x that makes the ${thing} parallel. With this value, a straight rod crosses both ${thing}. An interior angle at the left ${one} is ${brace}°. Find the consecutive interior angle at the right ${one}. Then find the reason why the ${thing} are parallel.`,
      [
        ["x", x],
        ["Consecutive interior angle (degrees)", 180 - brace],
        converse(`Reason why the ${thing} are parallel`, corresponding ? 0 : 3),
      ],
      `The ${base} is a transversal of the two ${thing}. Compare the positions of the two angles. When the lines are parallel, you can use the rule for consecutive interior angles.`,
    );
  },
  (i) => {
    const [a, b, c, d] = at(["ABCD", "EFGH", "PQRS", "JKLM"], i);
    const x = 7 + i;
    const first = 49 + ((i * 23) % 79);
    const [p, r] = at(LEADS, i + 5);
    const shape = at(["A frame", "A garden", "A window", "A floor tile"], i);
    return q(
      `${shape} is the quadrilateral ${a}${b}${c}${d}. Side ${a}${b} is parallel to side ${d}${c}, and side ${a}${d} is parallel to side ${b}${c}. m∠${a} = ${deg(worth(first, p, x))} and m∠${b} = ${deg(worth(180 - first, r, x))}. Find x, m∠${c} and m∠${d}.`,
      [
        ["x", x],
        [`m∠${c} (degrees)`, first],
        [`m∠${d} (degrees)`, 180 - first],
      ],
      `Side ${a}${b} is a transversal of the parallel sides ${a}${d} and ${b}${c}. Angles ${a} and ${b} are between them, on the same side of ${a}${b}. Use this angle pair first.`,
    );
  },
);

const proveParallel = rotate(
  (i) => {
    const [one, two] = numberings(i + 1);
    const [a, b, t] = at(WAYS, i + 2);
    const type = i % 4;
    const x = 8 + i;
    const measure = 56 + ((i * 29) % 67);
    const [first, second] = anglesFor(type, measure, x, i + 1);
    const wanted = [0, 1, 2, 3].filter((k) =>
      type === 0 ? true : inside(place(one, 0, k)) === (type !== 2),
    );
    const m = at(wanted, Math.floor(i / 4));
    const n = partner(place(one, 0, m), TYPES[type], two);
    return q(
      `${layout(one, two, a, b, t)} m∠${m + 1} = ${deg(first)} and m∠${n} = ${deg(second)}. Find the value of x that proves that ${a} ∥ ${b}. Then name the converse that you use.`,
      [["x", x], converse("Reason why the lines are parallel", type)],
      "Make a sketch and find the type of the angle pair. Decide if the pair must be congruent or supplementary. Then write an equation.",
    );
  },
  (i) => {
    const type = (i * 3 + 1) % 4;
    const good = i % 5 < 3;
    const [a, c] = at(LEADS, i + 3);
    const x = 10 + i;
    const measure = 58 + ((i * 31) % 61);
    const [b, d] = [measure - a * x, (type === 3 ? 180 - measure : measure) - c * x];
    // For a false claim, the lines are not parallel at the given value of x.
    const given = good ? x : x + 3 + (i % 2);
    const say = (k: number) => `Parallel, by the ${CONVERSES[k]}`;
    const no = "Not parallel";
    const correct = good ? say(type) : no;
    return q(
      `A line crosses lines p and q in one plane. Two ${lower(TYPES[type])} measure ${deg(lin(a, b))} and ${deg(lin(c, d))}. Let x = ${given}. Find both measures. Then decide if lines p and q are parallel.`,
      [
        ["First angle (degrees)", a * given + b],
        ["Second angle (degrees)", c * given + d],
        choice(
          "Lines p and q",
          correct,
          ...[...[0, 1, 2, 3].map(say), no].filter((s) => s !== correct),
        ),
      ],
      "Put x into both expressions. Some angle pairs must be equal. One type must have a sum of 180°. Check the rule for this type.",
    );
  },
  (i) => {
    const alpha = 101 + ((i * 7) % 38);
    const kind = i % 4;
    const off = 4 + (i % 5);
    // The angles that make p ∥ q, q ∥ r, p ∥ r, or no pair of lines parallel.
    const [beta, gamma] = [
      [180 - alpha, 180 - alpha + off],
      [180 - alpha + off, 180 - alpha + off],
      [180 - alpha - off, 180 - alpha],
      [180 - alpha + off, 180 - alpha - off],
    ][kind];
    const [p, r, s, t] = at(["pqrt", "abcm", "jkln"], i);
    const names = [
      `${p} ∥ ${r} only`,
      `${r} ∥ ${s} only`,
      `${p} ∥ ${s} only`,
      "No two of the lines are parallel",
    ];
    return q(
      `Line ${t} crosses lines ${p}, ${r} and ${s}, from top to bottom in that order. All angles here are right of line ${t}. The angle below line ${p} is ${alpha}°. The angle above line ${r} is ${beta}°. The angle above line ${s} is ${gamma}°. Which lines are parallel? Then find the angle above line ${s} that proves that ${p} ∥ ${s}.`,
      [
        choice("Parallel lines", names[kind], ...names.filter((_, k) => k !== kind)),
        [`Angle above line ${s} for ${p} ∥ ${s} (degrees)`, 180 - alpha],
      ],
      `Look at two lines at a time. For lines ${p} and ${r}, both angles are between the lines and on the same side of ${t}. For lines ${r} and ${s}, the angles are in the same position.`,
    );
  },
  (i) => {
    const [w, x, z, y] = at(["WXZY", "ABCD", "KLMN", "PQRS"], i);
    const n = 6 + i;
    const k = at([4, 3, 5, 2], i);
    const kind = i % 4;
    const alpha = 34 + ((i * 11) % 31);
    const beta = 68 - ((i * 7) % 29) + (i % 2);
    const off = 5 + (i % 3);
    const one = kind === 0 || kind === 2 ? alpha : alpha + off;
    const two = kind === 1 || kind === 2 ? beta : beta - off;
    const names = [
      `${w}${x} ∥ ${y}${z} only`,
      `${w}${y} ∥ ${x}${z} only`,
      "Both pairs of opposite sides",
      "No pair of opposite sides",
    ];
    return q(
      `Quadrilateral ${w}${x}${z}${y} has the diagonal ${w}${z}. The angles at the diagonal are m∠${x}${w}${z} = ${alpha}°, m∠${y}${z}${w} = ${deg(worth(one, k, n))}, m∠${y}${w}${z} = ${beta}° and m∠${x}${z}${w} = ${deg(worth(two, k + 1, n))}. Let x = ${n}. Find the two unknown measures. Then decide which opposite sides are parallel.`,
      [
        [`m∠${y}${z}${w} (degrees)`, one],
        [`m∠${x}${z}${w} (degrees)`, two],
        choice("Parallel sides", names[kind], ...names.filter((_, m) => m !== kind)),
      ],
      `The diagonal is the transversal. The other sides of ∠${x}${w}${z} and ∠${y}${z}${w} are ${w}${x} and ${y}${z}. These two sides are the lines for that angle pair.`,
    );
  },
);

// ---------- Constructions ----------

const MIXES = [
  [3, 0, 4, 1, 2],
  [1, 4, 2, 0, 3],
  [4, 2, 0, 3, 1],
  [2, 3, 1, 4, 0],
  [0, 4, 3, 2, 1],
  [1, 0, 4, 3, 2],
  [3, 2, 4, 0, 1],
  [2, 0, 1, 4, 3],
  [4, 3, 1, 0, 2],
  [2, 4, 0, 1, 3],
  [1, 3, 0, 4, 2],
  [3, 4, 2, 1, 0],
  [4, 0, 3, 2, 1],
  [0, 2, 4, 1, 3],
  [2, 1, 3, 0, 4],
];
/** Steps in a mixed order. The fields ask for the first four of the five positions. */
const orderSteps = (steps: string[], i: number, from: number): [text: string, fields: Field[]] => {
  const order = at(MIXES, i);
  const names = "VWXYZ";
  return [
    order.map((s, j) => `${names[j]}: ${steps[s]}`).join(" "),
    [0, 1, 2, 3].map((k): Field => [`Step ${k + from}`, names[order.indexOf(k)], [...names]]),
  ];
};
const PLACES = ["PqQ", "TmS", "KnL", "GwH"];

const constructParallel = rotate(
  (i) => {
    const [p, m, o] = at(PLACES, i);
    const alternate = i % 2 === 1;
    const [text, fields] = orderSteps(
      [
        `Put the compass at ${o}. Draw an arc that meets line ${m} at A and line ${p}${o} at B, between ${o} and ${p}.`,
        `Keep the width of the first arc. Put the compass at ${p}. Draw an arc that meets line ${p}${o} at C, ${alternate ? `between ${o} and ${p}` : `beyond ${p}`}.`,
        "Set the compass to the distance from A to B.",
        `Keep the width AB. Put the compass at C. Draw an arc that meets the arc through C at D. D is on ${alternate ? "the other side of" : "the same side of"} line ${p}${o} ${alternate ? "from" : "as"} A.`,
        `Draw line ${p}D.`,
      ],
      i,
      2,
    );
    return q(
      `You construct the line through point ${p} that is parallel to line ${m}. Step 1: Draw a line through ${p} that meets line ${m} at ${o}. The other five steps are in a mixed order. ${text} Find steps 2 to 5. Then name the type of the angle pair ∠B${o}A and ∠C${p}D.`,
      [...fields, typeField(`Type of ∠B${o}A and ∠C${p}D`, TYPES[alternate ? 1 : 0], TYPES)],
      `The construction copies the angle at ${o} to the point ${p}. The two large arcs have the same width. The two small arcs also have the same width.`,
    );
  },
  (i) => {
    const [p, m, o] = at(PLACES, i + 1);
    const angle = 47 + ((i * 9) % 38) + (i % 2 ? 50 : 0);
    const alternate = i % 4 === 1 || i % 4 === 2;
    const wrong = i % 3 !== 0;
    const got = angle + 3 + (i % 4);
    return q(
      `Point ${p} is above the horizontal line ${m}. A slanted line through ${p} meets ${m} at ${o}. The angle above ${m} and right of line ${o}${p} is ${angle}°. A student draws a line r through ${p}. The angle ${alternate ? `below r and left of line ${o}${p}` : `above r and right of line ${o}${p}`} is ${wrong ? got : angle}°. Name the type of this angle pair. Find the measure that this angle at ${p} must have to make line r parallel to ${m}. Find how many degrees line r must turn about ${p}. Enter 0 if it is already parallel. For the correct line r, find the angle below r and right of line ${o}${p}.`,
      [
        typeField("Type of the angle pair", TYPES[alternate ? 1 : 0], TYPES),
        [`Angle at ${p} that makes the lines parallel (degrees)`, angle],
        ["Turn of line r (degrees)", wrong ? got - angle : 0],
        ["Angle below the correct line r and right of the slanted line (degrees)", 180 - angle],
      ],
      `The construction copies the angle at ${o}. Make a sketch, and mark the two angles. The region between the lines is above ${m} and below r.`,
    );
  },
  (i) => {
    const [p, m, o] = at(PLACES, i + 2);
    const radius = 3 + (i % 6) * 0.5 + 0.2 * (i % 3);
    const width = Number((radius * at([0.6, 0.8, 1.1, 0.5, 0.9], i)).toFixed(1));
    const far = 11 + (i % 7);
    const alternate = i % 2 === 0;
    const size = Number(radius.toFixed(1));
    const gap = Number((alternate ? far - size : far + size).toFixed(1));
    return q(
      `You construct a line through ${p} that is parallel to line ${m}. A line through ${p} meets ${m} at ${o}, and ${o}${p} = ${far} cm. An arc with center ${o} and radius ${size} cm meets line ${m} at A and segment ${o}${p} at B. The distance AB is ${width} cm. Now you copy the angle at ${p}. The arc with center ${p} meets line ${o}${p} at C, ${alternate ? `between ${o} and ${p}` : `beyond ${p}`}. The next arc, with center C, gives point D. Find each length for a correct copy.`,
      [
        [`${p}D (centimeters)`, size],
        ["CD (centimeters)", width],
        [`${o}C (centimeters)`, gap],
        typeField(
          `Type of ∠B${o}A and ∠C${p}D when D is on ${alternate ? "the other side of" : "the same side of"} line ${o}${p} ${alternate ? "from" : "as"} A`,
          TYPES[alternate ? 1 : 0],
          TYPES,
        ),
      ],
      `A copy of an angle uses two compass widths. One width is the radius at ${o}. The other width is the opening AB. Mark C on a sketch.`,
    );
  },
  (i) => {
    const [a, b, c] = at(["ABC", "PQR", "KLM", "DEF", "XYZ"], i);
    const beta = 41 + ((i * 7) % 33);
    const gamma = 49 + ((i * 13) % 37);
    // The question uses the angle at b or the angle at c.
    const [side, other, copied, rest] = i % 2 ? [c, b, gamma, beta] : [b, c, beta, gamma];
    return q(
      `In triangle ${a}${b}${c}, m∠${b} = ${beta}° and m∠${c} = ${gamma}°. You construct the line through ${a} that is parallel to side ${b}${c}. You copy ∠${side} at ${a}, on the side of ${a}${side} that does not contain ${other}. Find the copied angle. The new line also makes an angle with side ${a}${other}, outside the triangle. Find it. Then find the complete angle between the new line and side ${a}${other}, on the side that contains the triangle. Last, name the type of one angle pair.`,
      [
        ["Copied angle (degrees)", copied],
        [`Angle outside the triangle, between the new line and ${a}${other} (degrees)`, rest],
        [
          `Angle between the new line and ${a}${other} that contains the triangle (degrees)`,
          180 - rest,
        ],
        i % 3
          ? typeField(
              `Type of ∠${other} and the angle at ${a} that contains the triangle`,
              TYPES[3],
              TYPES,
            )
          : typeField(`Type of ∠${side} and its copy at ${a}`, TYPES[1], TYPES),
      ],
      `Side ${a}${side} is a transversal of the new line and ${b}${c}. Side ${a}${other} is a second transversal. The two angles at ${a} on one side of the new line have a sum of 180°.`,
    );
  },
);

const TRIPLES: [half: number, height: number, slant: number][] = [
  [5, 12, 13],
  [4, 3, 5],
  [6, 8, 10],
  [8, 15, 17],
  [9, 12, 15],
  [12, 5, 13],
  [7, 24, 25],
  [12, 9, 15],
  [15, 8, 17],
  [8, 6, 10],
  [3, 4, 5],
  [12, 16, 20],
  [20, 21, 29],
  [16, 12, 20],
  [15, 20, 25],
];
const RESULTS = [
  "The line is perpendicular to m",
  "The arcs from A and B do not meet",
  "Not perpendicular: P is not the same distance from A and B",
  "Not perpendicular: Q is not the same distance from A and B",
];

const constructPerpendicular = rotate(
  (i) => {
    const [p, m] = at(["Pm", "Gk", "Tn", "Kr"], i);
    const on = i % 2 === 1;
    const half = 3 + i;
    const [text, fields] = orderSteps(
      [
        on
          ? `Put the compass at ${p}. Use one width to mark A and B on line ${m}, on the two sides of ${p}.`
          : `Put the compass at ${p}. Draw an arc that meets line ${m} at A and B.`,
        `Set the compass to a width of more than half of AB.`,
        `Put the compass at A. Draw an arc ${on ? `on one side of line ${m}` : `on the side of ${m} that does not contain ${p}`}.`,
        "Keep the width. Put the compass at B. Draw an arc that meets the arc from A at Q.",
        `Draw line ${p}Q.`,
      ],
      i + 4,
      1,
    );
    return q(
      `You construct the line through ${p} that is perpendicular to line ${m}. Point ${p} is ${on ? "on" : "not on"} line ${m}. The five steps are in a mixed order. ${text} Find steps 1 to 4. In your drawing, AB = ${2 * half} cm. How far from A does line ${p}Q cross line ${m}?`,
      [...fields, ["Distance from A to the crossing point (centimeters)", half]],
      `First you need two points on line ${m} at the same distance from ${p}. Then you need one more point that is at the same distance from these two points.`,
    );
  },
  (i) => {
    const [half, height, slant] = at(TRIPLES, i);
    const [p, m] = at(["Pm", "Gk", "Tn", "Kr"], i + 1);
    return q(
      `Point ${p} is not on line ${m}. An arc with center ${p} and radius ${slant} cm meets line ${m} at A and B, and AB = ${2 * half} cm. You construct the perpendicular line through ${p}. It crosses line ${m} at F, and ${p}F = ${height} cm. The arcs from A and B use the same width. Find each length.`,
      [
        [`${p}B (centimeters)`, slant],
        ["AF (centimeters)", half],
        [`Distance from ${p} to line ${m} (centimeters)`, height],
        [
          "Smallest whole-number width for the arcs from A and B that meet at two points (centimeters)",
          half + 1,
        ],
      ],
      `All points of an arc are at the same distance from its center. The two arcs from A and B can meet only if their widths together are more than AB. The distance to a line uses the perpendicular segment.`,
    );
  },
  (i) => {
    const flat = i % 2 === 0;
    const k = ((i * 5) % 11) - 5;
    const across = ((i * 3) % 9) - 3;
    const away = (4 + (i % 7)) * (i % 3 ? 1 : -1);
    const d = 2 + ((i * 2) % 7);
    // For a vertical line, the coordinates change places.
    const make = (along: number, off: number): Point => (flat ? [along, off] : [off, along]);
    const [one, two] = flat ? ["y", "x"] : ["x", "y"];
    return q(
      `Line m has the equation ${one} = ${num(k)}. Point P is at ${pt(make(across, k + away))}. To construct the line through P that is perpendicular to m, you draw an arc with center P. The arc meets m at A${pt(make(across - d, k))} and at a second point B. Equal arcs from A and B meet at a point Q on the other side of m. Find the coordinates of B, the equation of line PQ in the form ${two} = c, and the distance from P to line m.`,
      [
        ...xy("B", make(across + d, k)),
        [`Number c in the equation ${two} = c of line PQ`, across],
        ["Distance from P to line m (units)", Math.abs(away)],
      ],
      `Line m is ${flat ? "horizontal" : "vertical"}. A and B are at the same distance from P. Make a sketch, and find the point of m that is exactly between A and B.`,
    );
  },
  (i) => {
    const kind = i % 4;
    const half = 4 + (i % 8) + (i > 7 ? 5 : 0);
    const near = half + 3 + (i % 3);
    const wide = half + 1 + (i % 4);
    const pb = kind === 2 ? near + 2 : near;
    const [wa, wb] =
      kind === 1 ? [half - 1, half - 1] : kind === 3 ? [wide, wide + 2] : [wide, wide];
    return q(
      `Point P is not on line m. A student wants the line through P that is perpendicular to m. Points A and B are on m, with AB = ${2 * half} cm, PA = ${near} cm and PB = ${pb} cm. The student draws an arc with radius ${wa} cm from A and an arc with radius ${wb} cm from B, on the side of m that does not contain P. If the arcs meet at Q, the student draws line PQ. What is the result? Next, the student draws new equal arcs from A and from B. These arcs meet at two points, one on each side of m. The line through these two points crosses m at F. Find AF and the smallest whole-number radius for these arcs.`,
      [
        choice(
          "Result of the construction",
          RESULTS[kind],
          ...RESULTS.filter((_, k) => k !== kind),
        ),
        ["AF (centimeters)", half],
        ["Smallest whole-number radius for the new arcs (centimeters)", half + 1],
      ],
      "Compare PA with PB. Then compare the two radii. Last, compare the sum of the two radii with AB. For the new arcs, both meeting points are at the same distance from A and B.",
    );
  },
);

// ---------- Distances ----------

const ROOT_NOTE = "The distance is √n units. Give the number n under the root, not simplified.";
/** Slope p/r with p² + r² = h². */
const NICE: [p: number, r: number, h: number][] = [
  [4, 3, 5],
  [-3, 4, 5],
  [5, 12, 13],
  [3, 4, 5],
  [-4, 3, 5],
  [-12, 5, 13],
  [12, 5, 13],
  [-5, 12, 13],
];

const pointToLine = rotate(
  (i) => {
    const flat = i % 2 === 0;
    const k = ((i * 5) % 13) - 6;
    const along = ((i * 7) % 15) - 7;
    const away = (3 + (i % 8)) * (i % 4 < 2 ? -1 : 1);
    const make = (u: number, v: number): Point => (flat ? [u, v] : [v, u]);
    const start = -3 - (i % 4);
    const given =
      i % 3 === 0
        ? `the line ${flat ? "y" : "x"} = ${num(k)}`
        : `the line through ${pt(make(start, k))} and ${pt(make(start + 8, k))}`;
    return q(
      `Find the distance from the point ${pt(make(along, k + away))} to ${given}. Also find the point of the line that is closest to the given point.`,
      [...xy("Closest point", make(along, k)), ["Distance (units)", Math.abs(away)]],
      "Decide if the line is horizontal or vertical. The shortest path is perpendicular to the line. Which coordinate stays the same on this path?",
    );
  },
  (i) => {
    const [p, r, h] = at(NICE, i);
    const t = at([1, -1, 0, 2, -2], i);
    const b = ((i * 3) % 8) - 3;
    const foot: Point = [r * t, b + p * t];
    const k = (i % 3 === 2 && h === 5 ? 2 : 1) * (i % 2 ? 1 : -1);
    const from = add(foot, [-p * k, r * k]);
    const [place, way] = at(
      [
        ["house", "power line"],
        ["park gate", "road"],
        ["camp", "river"],
        ["school", "gas pipe"],
      ],
      i,
    );
    return q(
      `On a map, a ${way} follows the line ${line(p, r, b)}. A ${place} is at ${pt(from)}. Each unit is 1 kilometer. Find the point of the ${way} that is closest to the ${place}. Then find the shortest distance from the ${place} to the ${way}.`,
      [...xy("Closest point", foot), ["Shortest distance (kilometers)", h * Math.abs(k)]],
      "Write the equation of the perpendicular line through the given point. Find where the two lines meet. Then use the distance formula.",
    );
  },
  (i) => {
    const [u, v] = at(
      [
        [1, 1],
        [2, 1],
        [1, -3],
        [3, 2],
        [1, -1],
        [1, 2],
        [4, -1],
        [3, -2],
      ],
      i,
    );
    const foot: Point = [((i * 5) % 9) - 4, ((i * 4) % 7) - 3];
    const k = (1 + (i % 3)) * (i % 2 ? -1 : 1);
    const from = add(foot, [-v * k, u * k]);
    const one = add(foot, [-u * (2 + (i % 2)), -v * (2 + (i % 2))]);
    const two = add(foot, [u * (1 + (i % 3)), v * (1 + (i % 3))]);
    return q(
      `A line contains ${pt(one)} and ${pt(two)}. Point P is at ${pt(from)}. Find the point F of the line that is closest to P. Then find the distance from P to the line. ${ROOT_NOTE}`,
      [...xy("F", foot), ["n", k * k * (u * u + v * v)]],
      "Find the equation of the given line. Write the perpendicular line through P. Point F is on both lines.",
    );
  },
  (i) => {
    const [p, r] = at(
      [
        [2, 1],
        [-1, 1],
        [1, 3],
        [-3, 1],
        [1, 1],
        [-1, 2],
        [4, 1],
        [3, 2],
        [-2, 1],
      ],
      i,
    );
    const t = at([1, 0, -1, 2, -2], i);
    const b = ((i * 5) % 11) - 5;
    const foot: Point = [r * t, b + p * t];
    const k = (1 + (i % 4)) * (i % 2 ? 1 : -1);
    const from = add(foot, [-p * k, r * k]);
    return q(
      `Find the distance from the point ${pt(from)} to the line ${line(p, r, b)}. First find the point F where the perpendicular line meets the given line. ${ROOT_NOTE}`,
      [...xy("F", foot), ["n", k * k * (p * p + r * r)]],
      "The slopes of perpendicular lines have the product −1. Use this slope and the given point to write the second equation. Then solve the system.",
    );
  },
);

/** Slope p/r and a factor k. The perpendicular step is k(−p, r). */
const STRIPS: [p: number, r: number, h: number, k: number][] = [
  [3, 4, 5, 2],
  [-4, 3, 5, 3],
  [-3, 4, 5, 1],
  [12, 5, 13, 1],
  [4, 3, 5, -3],
  [3, 4, 5, -4],
  [-12, 5, 13, -1],
  [-3, 4, 5, 4],
  [4, 3, 5, 6],
  [3, 4, 5, 3],
  [-4, 3, 5, -6],
  [-3, 4, 5, -2],
  [12, 5, 13, -2],
  [3, 4, 5, -1],
  [-12, 5, 13, 2],
];
/** px − ry = −rb, with a positive first coefficient. */
const standard = (p: number, r: number, b: number) => {
  const s = p < 0 ? -1 : 1;
  const y = -r * s;
  return `${times(p * s, "x")} ${y < 0 ? "−" : "+"} ${times(Math.abs(y), "y")} = ${num(-r * b * s)}`;
};
const PERPENDICULAR_START =
  "Start at one point of the first line. Write the perpendicular line through this point. Find where it meets the second line. Then find the length of the segment.";

const betweenLines = rotate(
  (i) => {
    const a = ((i * 7) % 15) - 9;
    const b = a + 4 + ((i * 3) % 11);
    const c = ((i * 4) % 13) - 8;
    const d = c + 3 + ((i * 5) % 12);
    const [one, two] = i % 2 ? [a, b] : [b, a];
    const [three, four] = i % 3 ? [c, d] : [d, c];
    return q(
      `Two parallel paths follow y = ${num(one)} and y = ${num(two)}. Two other parallel paths follow x = ${num(three)} and x = ${num(four)}. Each unit is 1 meter. Find the distance between the lines of each pair. Then find the area of the rectangle between the four paths.`,
      [
        [`Distance between y = ${num(one)} and y = ${num(two)} (meters)`, b - a],
        [`Distance between x = ${num(three)} and x = ${num(four)} (meters)`, d - c],
        ["Area of the rectangle (square meters)", (b - a) * (d - c)],
      ],
      "A perpendicular segment between two horizontal lines is vertical. Its length is the difference of the y-values. Do the same for the vertical lines with the x-values.",
    );
  },
  (i) => {
    const [p, r, h, k] = at(STRIPS, i);
    const b = ((i * 4) % 9) - 3;
    const other = Number((b + (k * h * h) / r).toFixed(6));
    return q(
      `The edges of a straight road follow the parallel lines ${line(p, r, b)} and ${line(p, r, other)}. Each unit is 1 meter. The perpendicular line through ${pt([0, b])} meets the second edge at F. Find F. Then find the distance between the edges.`,
      [...xy("F", [-p * k, b + r * k]), ["Distance between the edges (meters)", h * Math.abs(k)]],
      PERPENDICULAR_START,
    );
  },
  (i) => {
    const m = at([3, -2, 1, -5, 2, 4, -1, -3], i);
    const k = at([1, 2, -3, 1, -1, 1, -2], i);
    const b = ((i * 5) % 12) - 6;
    return q(
      `Find the distance between the parallel lines ${line(m, 1, b)} and ${line(m, 1, b + k * (m * m + 1))}. Start at the point ${pt([0, b])}. First find the point F where the perpendicular line through this point meets the second line. ${ROOT_NOTE}`,
      [...xy("F", [-m * k, b + k]), ["n", k * k * (m * m + 1)]],
      PERPENDICULAR_START,
    );
  },
  (i) => {
    const [p, r] = at(
      [
        [1, 2],
        [-2, 1],
        [2, 3],
        [-1, 4],
        [3, 1],
        [-3, 2],
        [1, 3],
      ],
      i,
    );
    const k = r * (i % 2 ? -1 : 1);
    const b = ((i * 3) % 8) - 2;
    const other = b + (k * (p * p + r * r)) / r;
    return q(
      `Find the distance between the parallel lines ${standard(p, r, b)} and ${standard(p, r, other)}. First write each line in the form y = mx + b. Give b for each line. ${ROOT_NOTE}`,
      [
        ["b of the first line", b],
        ["b of the second line", other],
        ["n", k * k * (p * p + r * r)],
      ],
      `Solve each equation for y. Then start at the y-intercept of the first line. Write the perpendicular line through this point and find where it meets the second line.`,
    );
  },
);

// ---------- Transformations ----------

const TRIANGLES: Point[][] = [
  [
    [-4, 1],
    [-1, 3],
    [0, -2],
  ],
  [
    [2, 7],
    [-3, 4],
    [5, -1],
  ],
  [
    [3, 1],
    [6, 4],
    [5, -2],
  ],
  [
    [-6, 2],
    [-2, 5],
    [-3, -1],
  ],
  [
    [1, -5],
    [4, -1],
    [7, -3],
  ],
  [
    [-5, -4],
    [-1, -6],
    [-2, 3],
  ],
  [
    [0, 4],
    [2, 8],
    [-3, 6],
  ],
  [
    [6, -2],
    [8, 3],
    [3, 5],
  ],
  [
    [-7, 6],
    [-4, 2],
    [1, 5],
  ],
  [
    [4, 6],
    [7, 1],
    [-1, 2],
  ],
  [
    [-3, -7],
    [2, -4],
    [5, -6],
  ],
];
const QUADRILATERALS: Point[][] = [
  [
    [-5, 2],
    [1, 2],
    [1, -1],
    [-5, -1],
  ],
  [
    [2, 1],
    [6, 3],
    [5, 7],
    [1, 5],
  ],
  [
    [-6, 4],
    [-2, 5],
    [-1, 1],
    [-4, -2],
  ],
  [
    [3, -1],
    [7, 0],
    [8, -5],
    [4, -6],
  ],
  [
    [-3, 2],
    [2, 6],
    [4, 1],
    [-1, -4],
  ],
];
const SETS = ["ABCD", "JKLM", "PQRS", "DEFG", "WXYZ"];

type Move = (p: Point) => Point;
/** A figure and its image. The fields together give each vertex of the image. */
const imageQuestion = (i: number, words: string, move: Move, mistakes: Move[], hint: string) => {
  const four = i % 3 === 2;
  const figure = four ? at(QUADRILATERALS, (i - 2) / 3) : at(TRIANGLES, i);
  const letters = at(SETS, i + Math.floor(i / 5));
  const rest = figure.slice(2);
  const show = (m: Move) => rest.map((p, k) => `${letters[k + 2]}′${pt(m(p))}`).join(", ");
  const options = [...new Set([show(move), ...mistakes.map(show)])].slice(0, 4);
  return q(
    `Draw ${four ? "quadrilateral" : "triangle"} ${letters.slice(0, figure.length)} with the vertices ${named(letters, figure)}. ${words} Give the vertices of the image.`,
    [
      ...xy(`${letters[0]}′`, move(figure[0])),
      ...xy(`${letters[1]}′`, move(figure[1])),
      choice(
        four ? `${letters[2]}′ and ${letters[3]}′` : `${letters[2]}′`,
        options[0],
        ...options.slice(1),
      ),
    ],
    hint,
  );
};

const mirrorX =
  (h: number): Move =>
  ([x, y]) => [2 * h - x, y];
const mirrorY =
  (k: number): Move =>
  ([x, y]) => [x, 2 * k - y];
const swap: Move = ([x, y]) => [y, x];
const swapNegative: Move = ([x, y]) => [-y, -x];
const reflections = (seed: number) => {
  const i = Math.floor(seed / 6);
  const h = at([2, -1, 1, -3, 3, -2, 4], i + seed);
  const cases: [string, Move, Move[], string][] = [
    [
      "the x-axis",
      mirrorY(0),
      [mirrorX(0), swap, swapNegative, mirrorY(1)],
      "The x-axis is horizontal. Each vertex moves straight up or straight down.",
    ],
    [
      `the line x = ${num(h)}`,
      mirrorX(h),
      [mirrorX(0), mirrorY(h), ([x, y]) => [h - x, y], mirrorX(h + 1)],
      "Count the units from each vertex to the line. The image is at the same distance on the other side.",
    ],
    [
      "the line y = x",
      swap,
      [swapNegative, mirrorX(0), mirrorY(0), ([x, y]) => [-x, -y]],
      "Compare a point and its mirror image for a simple point such as (1, 0). See what happens to the two coordinates.",
    ],
    [
      `the line y = ${num(h)}`,
      mirrorY(h),
      [mirrorY(0), mirrorX(h), ([x, y]) => [x, h - y], mirrorY(h + 1)],
      "Count the units from each vertex to the line. The image is at the same distance on the other side.",
    ],
    [
      "the y-axis",
      mirrorX(0),
      [mirrorY(0), swap, swapNegative, mirrorX(1)],
      "The y-axis is vertical. Each vertex moves straight left or straight right.",
    ],
    [
      "the line y = −x",
      swapNegative,
      [swap, mirrorX(0), mirrorY(0), ([x, y]) => [-x, -y]],
      "Draw the line y = −x. Find the mirror image of a simple point such as (1, 0). Look at the order and the signs of the coordinates.",
    ],
  ];
  const [name, move, mistakes, hint] = at(cases, seed);
  return imageQuestion(seed + i, `Reflect it across ${name}.`, move, mistakes, hint);
};

const turn =
  (quarter: number, center: Point): Move =>
  (p) => {
    let [x, y] = less(p, center);
    for (let k = 0; k < quarter; k++) [x, y] = [-y, x];
    return add([x, y], center);
  };
const CENTERS: Point[] = [
  [1, 1],
  [2, -3],
  [-1, 2],
  [0, 0],
  [-4, 2],
  [3, 0],
  [1, -2],
  [-3, -1],
  [0, 4],
];
const TURNS: [string, number][] = [
  ["90° counterclockwise", 1],
  ["180°", 2],
  ["270° counterclockwise", 3],
  ["90° clockwise", 3],
  ["270° clockwise", 1],
];
const rotations = (seed: number) => {
  const [name, quarter] = at(TURNS, seed);
  const center = at(CENTERS, seed + Math.floor(seed / 5));
  const origin: Point = [0, 0];
  return imageQuestion(
    seed + Math.floor(seed / 15),
    `Rotate it ${name} about the point ${pt(center)}.`,
    turn(quarter, center),
    [
      turn(quarter === 2 ? 1 : 4 - quarter, center),
      turn(quarter === 2 ? 3 : 2, center),
      (p) => add(turn(quarter, origin)(p), quarter === 2 ? [1, -1] : [0, 0]),
      (p) => turn(quarter, center)(swap(p)),
      (p) => add(turn(quarter, center)(p), [1, 2]),
    ],
    `Find how far each vertex is from the center, to the right and up. Turn these two steps by the given angle. Then start at the center again and use the turned steps.`,
  );
};

const VECTORS: Point[] = mixed(
  [-7, -5, -3, 2, 4, 6].flatMap((a) => [-6, -4, -1, 3, 5].map((b): Point => [a, b])),
  7,
);
const steps = ([a, b]: Point) =>
  `${Math.abs(a)} units ${a < 0 ? "left" : "right"} and ${Math.abs(b)} ${Math.abs(b) === 1 ? "unit" : "units"} ${b < 0 ? "down" : "up"}`;
const spot = (i: number): Point => [((i * 5) % 17) - 8, ((i * 7) % 15) - 7];
const TRANSLATE_HINT =
  "The first number of the vector changes the x-coordinate. The second number changes the y-coordinate. A negative number moves the point left or down.";

const translate = rotate(
  (i) => {
    const v = at(VECTORS, i);
    const [a, b] = [spot(i), spot(i + 6)];
    const names = at(["QR", "FG", "KL", "ST"], i);
    return q(
      `A translation has the vector ${vec(v)}. Find the images of ${names[0]}${pt(a)} and ${names[1]}${pt(b)}.`,
      [...xy(`${names[0]}′`, add(a, v)), ...xy(`${names[1]}′`, add(b, v))],
      TRANSLATE_HINT,
    );
  },
  (i) => {
    const v = at(VECTORS, i + 9);
    const move: Move = (p) => add(p, v);
    const swapped = v[0] === v[1] ? 1 : 0;
    return imageQuestion(
      i * 3 + (i % 2),
      `Translate it by the vector ${vec(v)}.`,
      move,
      [
        (p) => less(p, v),
        ([x, y]) => [x + v[1] + swapped, y + v[0]],
        ([x, y]) => [x + v[0], y - v[1]],
        ([x, y]) => [x - v[0], y + v[1]],
      ],
      TRANSLATE_HINT,
    );
  },
  (i) => {
    const v = at(VECTORS, i + 17);
    const thing = at(["table", "stage light", "picnic bench", "game piece"], i);
    const [a, b] = [spot(i + 3), spot(i + 11)];
    return q(
      `A plan shows two corners of a ${thing} at A${pt(a)} and B${pt(b)}. The ${thing} moves ${steps(v)} without a turn. Write the translation vector as ⟨a, b⟩. Then find the new position of corner B.`,
      [["a", v[0]], ["b", v[1]], ...xy("B′", add(b, v))],
      "Right and up are positive. Left and down are negative. Write the horizontal step first.",
    );
  },
  (i) => {
    const v = at(VECTORS, i + 24);
    return imageQuestion(
      i * 3 + 2,
      `Translate it ${steps(v)}.`,
      (p) => add(p, v),
      [
        (p) => less(p, v),
        ([x, y]) => [x + v[0], y - v[1]],
        ([x, y]) => [x - v[0], y + v[1]],
        ([x, y]) => [x + v[0], y],
      ],
      TRANSLATE_HINT,
    );
  },
);

const findVector = rotate(
  (i) => {
    const v = at(VECTORS, i + 4);
    const [a, b] = [spot(i + 2), spot(i + 9)];
    const names = at(["AB", "CD", "RS", "MN"], i);
    return q(
      `The image of ${names[0]}${pt(a)} under a translation is ${names[0]}′${pt(add(a, v))}. The translation vector is ⟨a, b⟩. Find the vector. Then find the image of ${names[1]}${pt(b)} under the same translation.`,
      [["a", v[0]], ["b", v[1]], ...xy(`${names[1]}′`, add(b, v))],
      "Subtract the coordinates of the first point from the coordinates of its image. Then use the same changes for the other point.",
    );
  },
  (i) => {
    const v = at(VECTORS, i + 12);
    const [a, c] = [spot(i + 5), spot(i + 13)];
    const thing = at(["light", "drone", "tile corner", "boat"], i);
    return q(
      `In a design, each ${thing} moves by the same translation. The ${thing} at ${pt(a)} moves to ${pt(add(a, v))}. Another ${thing} moves to ${pt(add(c, v))}. Find the translation vector ⟨a, b⟩. Then find the start position of the other ${thing}.`,
      [["a", v[0]], ["b", v[1]], ...xy("Start position", c)],
      "Find the vector from the point that has a known start and a known image. For the other point you know only the image, so you must go back.",
    );
  },
  (i) => {
    const v = at(VECTORS, i + 20);
    const figure = at(TRIANGLES, i);
    const count = 3 + (i % 3);
    const jump: Point = [v[0] * (count - 1), v[1] * (count - 1)];
    return q(
      `A wallpaper pattern repeats one triangle. Each triangle is a translation of the triangle before it, always by the same vector ⟨a, b⟩. Triangle 1 has the vertices ${named("ABC", figure)}. In triangle 2, the image of A is ${pt(add(figure[0], v))}. Find the vector. Then find the image of C in triangle ${count}.`,
      [["a", v[0]], ["b", v[1]], ...xy(`Image of C in triangle ${count}`, add(figure[2], jump))],
      `Find the vector from triangle 1 to triangle 2. Count how many times you use this vector to go from triangle 1 to triangle ${count}.`,
    );
  },
  (i) => {
    const figure = at(QUADRILATERALS, i).map((p) => add(p, [i % 4, -(i % 3)]));
    const corner = i % 4;
    const other = (corner + 1 + (i % 3)) % 4;
    const target: Point = i % 2 ? [0, 0] : spot(i + 4);
    const v = less(target, figure[corner]);
    return q(
      `Quadrilateral ABCD has the vertices ${named("ABCD", figure)}. A translation moves ${"ABCD"[corner]} to ${i % 2 ? "the origin" : pt(target)}. Find the translation vector ⟨a, b⟩. Then find the image of ${"ABCD"[other]}.`,
      [["a", v[0] + 0], ["b", v[1] + 0], ...xy(`${"ABCD"[other]}′`, add(figure[other], v))],
      `Use image minus preimage for the point ${"ABCD"[corner]}. Do this for x and then for y. All vertices move by the same vector.`,
    );
  },
);

const isTranslation = rotate(
  (i) => {
    const kind = (i * 3 + 1) % 4;
    const v = at(VECTORS, i + 6);
    const figure = at(TRIANGLES, i + 3);
    const off = at(
      [
        [1, 0],
        [0, -2],
        [-1, 1],
        [2, 0],
        [0, 1],
      ] as Point[],
      i,
    );
    const image = figure.map((p, k) =>
      add(
        add(p, v),
        k > 0 && (kind === k || kind === 3) ? (k === 2 ? [off[1] + 1, off[0]] : off) : [0, 0],
      ),
    );
    // Kind 0 is the translation. In kinds 1 and 2, only B or only C has a different vector.
    const options = [
      "Translation: all three vectors are equal",
      "Not a translation: only the vector of B is different",
      "Not a translation: only the vector of C is different",
      "Not a translation: the vectors of B and C are both different from the vector of A",
    ];
    const moved = image.map((p, k) => less(p, figure[k]));
    const same = [equal(moved[1], moved[0]), equal(moved[2], moved[0])];
    const correct = same[0] ? (same[1] ? 0 : 2) : same[1] ? 1 : 3;
    return q(
      `Triangle ABC has the vertices ${named("ABC", figure)}. Triangle A′B′C′ has the vertices ${named("ABC", image, "′")}. Find the vector ⟨a, b⟩ from A to A′. Then compare it with the vectors for B and C. Decide if the transformation is a translation.`,
      [
        ["a", moved[0][0]],
        ["b", moved[0][1]],
        choice("Decision and reason", options[correct], ...options.filter((_, k) => k !== correct)),
      ],
      "For each vertex, subtract its coordinates from the coordinates of its image. Write all three vectors before you decide.",
    );
  },
  (i) => {
    const v = at(VECTORS, i + 14);
    const figure = at(TRIANGLES, i + 6);
    const [d, e, f] = figure.map((p) => add(p, v));
    return q(
      `Triangle DEF has the vertices ${named("DEF", figure)}. Its image has the vertices D′${pt(d)}, E′(k, ${num(e[1])}) and F′(${num(f[0])}, n). Find the values of k and n that make this transformation a translation. Then give the vector ⟨a, b⟩ that all three vertices must have.`,
      [
        ["k", e[0]],
        ["n", f[1]],
        ["a", v[0]],
        ["b", v[1]],
      ],
      "Find the vector from D to D′. In a translation, E and F must have the same vector.",
    );
  },
  (i) => {
    const v = at(VECTORS, i + 22);
    const figure = at(QUADRILATERALS, i + 2).map((p) => add(p, [-(i % 3), i % 5]));
    const bad = (i * 3 + 1 + Math.floor(i / 4)) % 4;
    const off = at(
      [
        [2, 0],
        [0, -1],
        [-1, 2],
        [0, 3],
      ] as Point[],
      i,
    );
    const image = figure.map((p, k) => add(add(p, v), k === bad ? off : [0, 0]));
    const names = [..."ABCD"].map((c) => `${c}′`);
    return q(
      `Quadrilateral ABCD has the vertices ${named("ABCD", figure)}. A student says that ${named("ABCD", image, "′")} is a translation image. This is false, because one image vertex is in the wrong place. The other three vertices move by the same vector. Which vertex is wrong? Give the coordinates that make the image a translation.`,
      [
        [`Wrong vertex`, names[bad], names],
        ["Correct x-coordinate", figure[bad][0] + v[0]],
        ["Correct y-coordinate", figure[bad][1] + v[1]],
      ],
      "Find the vector from each vertex to its image. Three vectors are equal. Use this vector for the other vertex.",
    );
  },
);

const RIGID = [
  "It is a translation, so the figures are congruent",
  "It is a different rigid motion, so the figures are congruent",
  "It is not a rigid motion, so the figures are not congruent",
];
/** A right triangle or a rectangle and its image. */
const compareFigures = (i: number, corners: 3 | 4) => {
  const kind = (i + corners) % 3;
  const [w, h] = at(
    [
      [4, 2],
      [3, 5],
      [6, 4],
      [2, 6],
      [5, 3],
    ] as Point[],
    i + corners,
  );
  const a: Point = [at([1, 2, -7, -3, 0], i), at([2, -6, 1, -4], i + corners)];
  const square: Point[] = [a, add(a, [w, 0]), add(a, [w, h]), add(a, [0, h])];
  const figure = corners === 4 ? square : [square[0], square[1], square[3]];
  const v = at(VECTORS, i + 3 * corners);
  const rigid = at(
    [mirrorX(-1), turn(2, [0, 0]), turn(1, [1, 0]), mirrorY(2), turn(3, [0, -1])],
    i,
  );
  const stretch: Move = at(
    [
      ([x, y]) => [2 * x, 2 * y],
      ([x, y]) => [x + v[0], 2 * y],
      ([x, y]) => [3 * x, y + v[1]],
    ] as Move[],
    Math.floor(i / 3),
  );
  const image = figure.map(kind === 0 ? (p) => add(p, v) : kind === 1 ? rigid : stretch);
  const length = (p: Point, r: Point) => Math.abs(p[0] - r[0]) + Math.abs(p[1] - r[1]);
  const names = corners === 4 ? "ABCD" : "ABC";
  const last = names[corners - 1];
  const start =
    corners === 4
      ? `Rectangle ABCD has the vertices ${named(names, figure)}. Rectangle A′B′C′D′ has the vertices ${named(names, image, "′")}.`
      : `Triangle ABC has a right angle at A and the vertices ${named(names, figure)}. Triangle A′B′C′ has a right angle at A′ and the vertices ${named(names, image, "′")}.`;
  return q(
    `${start} Find the lengths of A′B′ and A′${last}′. Compare them with AB and A${last}. Then compare the vectors from each vertex to its image, and choose the correct conclusion.`,
    [
      ["Length of A′B′ (units)", length(image[0], image[1])],
      [`Length of A′${last}′ (units)`, length(image[0], image[corners - 1])],
      choice("Conclusion", RIGID[kind], ...RIGID.filter((_, k) => k !== kind)),
    ],
    "The sides are horizontal or vertical, so you can count units. A rigid motion keeps all lengths. A translation also moves all vertices by the same vector.",
  );
};
const translationCongruence = rotate(
  (i) => compareFigures(i, 3),
  (i) => {
    const v = at(VECTORS, i + 11);
    const a = spot(i + 1);
    const [ab, bc] = [5 + ((i * 3) % 8), 7 + ((i * 5) % 9)];
    const angle = 41 + ((i * 17) % 73);
    return q(
      `In triangle ABC, AB = ${ab} cm, BC = ${bc} cm and m∠B = ${angle}°. A translation maps triangle ABC to triangle DEF. A goes to D, B goes to E and C goes to F. The translation moves A${pt(a)} to D${pt(add(a, v))}. Find the translation vector ⟨a, b⟩. Then use the congruent triangles to find the measures in triangle DEF.`,
      [
        ["a", v[0]],
        ["b", v[1]],
        ["DE in cm", ab],
        ["EF in cm", bc],
        ["m∠E in degrees", angle],
      ],
      "A translation is a rigid motion. It keeps each length and each angle measure. Match the vertices in order.",
    );
  },
  (i) => compareFigures(i, 4),
);

const ERRORS = [
  "The student added the angle of rotation to an angle of the triangle",
  "The student exchanged two angles of the triangle",
  "The student multiplied a side length",
  "There is no error",
];
/** Offsets from the center, with a whole-number distance. */
const OFFSETS: [Point, number][] = [
  [[8, 6], 10],
  [[-3, 4], 5],
  [[5, -12], 13],
  [[-9, -12], 15],
  [[4, 3], 5],
  [[-12, 5], 13],
  [[15, 8], 17],
  [[6, -8], 10],
  [[-8, 15], 17],
  [[12, 9], 15],
  [[-6, -8], 10],
  [[12, 16], 20],
  [[-5, 12], 13],
];
const rotationFacts = rotate(
  (i) => {
    const [x, y, z] = at(["XYZ", "ABC", "KLM", "PQR"], i);
    const kind = (i * 3) % 4;
    const [side, other] = [7 + i, 5 + ((i * 5) % 13)];
    const angleY = 38 + ((i * 9) % 41);
    const angleX = angleY + 7 + (i % 6);
    const angle = at([90, 60, 40, 72, 30], i);
    const claims = [
      [side, angleY + angle],
      [side, angleX],
      [2 * side, angleY],
      [side, angleY],
    ];
    const [claimSide, claimAngle] = claims[kind];
    return q(
      `In triangle ${x}${y}${z}, ${x}${y} = ${side} cm, ${y}${z} = ${other} cm, m∠${x} = ${angleX}° and m∠${y} = ${angleY}°. The triangle rotates ${angle}° counterclockwise about the point ${pt(spot(i + 1))}. A student writes ${x}′${y}′ = ${claimSide} cm and m∠${y}′ = ${claimAngle}°. Find the correct measures. Then find the error, if there is one.`,
      [
        [`${x}′${y}′ (centimeters)`, side],
        [`m∠${y}′ (degrees)`, angleY],
        choice("Error of the student", ERRORS[kind], ...ERRORS.filter((_, k) => k !== kind)),
      ],
      "Ask what a rotation changes and what it keeps. The angle of rotation tells you how far the figure turns. Compare the numbers of the student with the numbers of the triangle.",
    );
  },
  (i) => {
    const center = at(CENTERS, i + 1);
    const [one, d1] = at(OFFSETS, i);
    const [two, d2] = at(OFFSETS, i + 5);
    const angle = at([90, 120, 45, 180, 150, 75], i);
    const thing = at(["wheel", "fan", "turntable", "gear"], i);
    return q(
      `A ${thing} turns about its center C${pt(center)}. Two lights are at P${pt(add(center, one))} and R${pt(add(center, two))}. Each unit is 1 centimeter. The ${thing} rotates ${angle}° counterclockwise. P moves to P′ and R moves to R′. Find the distances CP′ and CR′. Then find the angle between segments CP and CP′.`,
      [
        ["CP′ (centimeters)", d1],
        ["CR′ (centimeters)", d2],
        ["m∠PCP′ (degrees)", angle],
      ],
      "You do not need the coordinates of P′. Ask which distance a rotation keeps. Then use the distance formula for the points that you know.",
    );
  },
  (i) => {
    const center = at(CENTERS, i + 4);
    const [from, d] = at(OFFSETS, i + 2);
    const good = i % 2 === 0;
    const wrong = OFFSETS.filter(([, n]) => n !== d)[(i * 3) % 7];
    // A quarter turn gives the same distance. The other offset gives a different distance.
    const claim: Point = good ? [-from[1], from[0]] : wrong[0];
    const options = [
      "The distances are equal, so this test shows no error",
      "The point is wrong, because its distance from C is different",
      "The point is wrong, because a rotation must change the distance from C",
    ];
    return q(
      `Point P${pt(add(center, from))} rotates 90° counterclockwise about C${pt(center)}. A student says that the image is the point T${pt(add(center, claim))}. Test the answer with distances. Find CP and CT. Then choose the correct conclusion.`,
      [
        ["CP (units)", d],
        ["CT (units)", good ? d : wrong[1]],
        choice("Conclusion", options[good ? 0 : 1], options[good ? 1 : 0], options[2]),
      ],
      "Use the distance formula from C to each point. Think about how the distance to the center behaves during a rotation.",
    );
  },
  (i) => {
    const [first, second] = at(
      [
        [90, 40],
        [200, 110],
        [150, 60],
        [250, 80],
        [70, 35],
        [300, 120],
        [130, 170],
      ] as Point[],
      i,
    );
    const extra = 5 * Math.floor(i / 7);
    const back = i % 3 === 1;
    const a = first + extra;
    const total = (((a + (back ? -second : second)) % 360) + 360) % 360;
    const side = 8 + ((i * 5) % 14);
    return q(
      `A triangle has a side of ${side} cm. It rotates ${a}° counterclockwise about a point C. Then the image rotates ${second}° ${back ? "clockwise" : "counterclockwise"} about the same point C. Find one counterclockwise rotation and one clockwise rotation that each give the same final image. Use angles between 0° and 360°. Then find the length of the side in the final image.`,
      [
        ["Counterclockwise rotation (degrees)", total],
        ["Clockwise rotation (degrees)", 360 - total],
        ["Length of the side (centimeters)", side],
      ],
      "Opposite directions have opposite signs. A full turn of 360° brings the figure back to its position. Then ask if a rotation changes lengths.",
    );
  },
);

const ID = "math.us-hs.skill.";
export const b41: SkillQuestions[] = [
  { id: `${ID}complete-two-column-proofs-by-supplying-missing-statements-a`, make: segmentProof },
  { id: `${ID}write-two-column-proofs-to-justify-angle-relationships-inclu`, make: angleProof },
  { id: `${ID}classify-angle-pairs-formed-by-two-lines-cut-by-a-transversa`, make: classify },
  { id: `${ID}use-properties-of-parallel-lines-and-transversals-to-find-un`, make: parallelAngles },
  { id: `${ID}calculate-the-slope-of-a-line-through-two-given-points-and-i`, make: slopeMeaning },
  { id: `${ID}write-equations-of-lines-in-slope-intercept-form-that-are-pa`, make: lineThrough },
  { id: `${ID}apply-parallel-line-theorems-to-solve-real-world-and-geometr`, make: applyParallel },
  { id: `${ID}construct-a-parallel-line-through-a-given-point`, make: constructParallel },
  { id: `${ID}use-angle-relationships-formed-by-a-transversal-to-prove-tha`, make: proveParallel },
  { id: `${ID}construct-a-perpendicular-line-through-a-given-point`, make: constructPerpendicular },
  { id: `${ID}find-perpendicular-distance-between-parallel-lines`, make: betweenLines },
  { id: `${ID}find-the-distance-from-a-point-to-a-line-in-the-coordinate-p`, make: pointToLine },
  { id: `${ID}graph-the-image-of-a-figure-after-a-reflection-over-a-given`, make: reflections },
  { id: `${ID}determine-whether-a-given-transformation-between-two-figures`, make: isTranslation },
  {
    id: `${ID}use-a-translation-to-decide-that-two-figures-are-congruent`,
    make: translationCongruence,
  },
  { id: `${ID}find-the-translation-vector-that-maps-a-preimage-to-its-imag`, make: findVector },
  { id: `${ID}translate-a-point-or-figure-by-a-given-vector`, make: translate },
  { id: `${ID}analyze-properties-preserved-under-rotations-and-identify-co`, make: rotationFacts },
  { id: `${ID}graph-the-image-of-a-polygon-after-a-rotation-of-90-180-or-2`, make: rotations },
];
