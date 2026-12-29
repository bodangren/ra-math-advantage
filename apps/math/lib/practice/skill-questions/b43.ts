import { choice, q, round, type Field } from "../im3-questions";
import { later, type SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Triple<T> = readonly [T, T, T];

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
const num = (x: number) => String(x).replace("-", "−");
const tail = (b: number) => (b === 0 ? "" : ` ${b < 0 ? "−" : "+"} ${Math.abs(b)}`);
const term = (a: number, name: string) =>
  a === 0 ? "0" : `${a < 0 ? "−" : ""}${Math.abs(a) === 1 ? "" : Math.abs(a)}${name}`;
const linear = (a: number, b: number, name = "x") => `${term(a, name)}${tail(b)}`;
const point = (x: number | string, y: number | string) =>
  `(${typeof x === "number" ? num(x) : x}, ${typeof y === "number" ? num(y) : y})`;
const angleOf = (a: number, b: number, name = "x") => `(${linear(a, b, name)})°`;

// ---------- Equal pairs: ax + b = cx + d = value ----------

type Equal = { a: number; b: number; c: number; d: number; x: number; value: number };
/** All pairs of expressions with one common value from low to high, in a mixed order. */
const equalPairs = (low: number, high: number, even = false) => {
  const rows = later(() => {
    const list: Equal[] = [];
    for (let value = low; value <= high; value++)
      for (let x = 3; x <= 11; x++)
        for (let a = 1; a <= 7; a++)
          for (let c = 1; c <= 7; c++) {
            const [b, d] = [value - a * x, value - c * x];
            const small = [b, d].every((n) => n !== 0 && Math.abs(n) <= 24);
            if (a !== c && a + c > 3 && small && x !== value && !(even && value % 2))
              list.push({ a, b, c, d, x, value });
          }
    return list;
  });
  return (i: number) => rows()[(i * 1009 + 17) % rows().length];
};
const lengths = equalPairs(9, 34);
const distances = equalPairs(4, 19);
const halfAngles = equalPairs(18, 74);
const baseAngles = equalPairs(32, 78);

// ---------- Triangles in proofs ----------

/** A congruent part. A number is a vertex index. A pair is a side between two vertex indexes. */
type Part = number | readonly [number, number];
type Reason = keyof typeof REASONS;
type Step = { part: Part; reason: Reason; because?: string };
type Pair = { t1: Triple<string>; t2: Triple<string> };

const REASONS = {
  given: "Given",
  vertical: "Vertical angles are congruent",
  alternate: "Alternate interior angles are congruent when lines are parallel",
  corresponding: "Corresponding angles are congruent when lines are parallel",
  midpoint: "Definition of midpoint",
  bisector: "Definition of angle bisector",
  reflexive: "Reflexive Property",
  perpendicular: "Perpendicular lines form right angles, and all right angles are congruent",
};
const DERIVED = Object.keys(REASONS).slice(1) as Reason[];

const angleName = (t: Triple<string>, i: number) => `∠${t[(i + 2) % 3]}${t[i]}${t[(i + 1) % 3]}`;
const sideName = (t: Triple<string>, [i, j]: readonly [number, number]) => `${t[i]}${t[j]}`;
const congruent = ({ t1, t2 }: Pair, part: Part, other: Part = part) =>
  typeof part === "number" && typeof other === "number"
    ? `${angleName(t1, part)} ≅ ${angleName(t2, other)}`
    : typeof part !== "number" && typeof other !== "number"
      ? `${sideName(t1, part)} ≅ ${sideName(t2, other)}`
      : "";
const sameSide = (p: readonly number[], r: readonly number[]) => p.every((k) => r.includes(k));
const SIDES = [
  [0, 1],
  [1, 2],
  [0, 2],
] as const;
/** Other parts of the same kind, and one pair that does not correspond. */
const wrongStatements = (pair: Pair, { part, reason }: Step) => {
  const all: Part[] = typeof part === "number" ? [0, 1, 2] : [...SIDES];
  const others = all.filter((p) =>
    typeof p === "number" || typeof part === "number" ? p !== part : !sameSide(p, part),
  );
  // Lines that cross between two parallel lines give two pairs of alternate interior angles.
  const twoPairs = reason === "alternate" && pair.t1[2] === pair.t2[2];
  return [
    twoPairs ? congruent(pair, others[0], part) : congruent(pair, others[0]),
    congruent(pair, others[1]),
    congruent(pair, part, others[0]),
  ];
};
const wrongReasons = (reason: Reason, i: number) => {
  const others = DERIVED.filter((r) => r !== reason);
  return [0, 1, 2].map((k) => REASONS[at(others, i + 2 * k)]);
};
const reasonText = (s: Step) => REASONS[s.reason] + (s.because ? ` (${s.because})` : "");
const FORMATS = ["two-column proof", "paragraph proof", "flow proof"];
/** One line of a proof. The format changes the way the lines are joined. */
const proofText = (format: string, lines: [statement: string, reason: string][], end: string) => {
  if (format === "two-column proof")
    return `${lines.map(([s, r], k) => `Line ${k + 1}: ${s}. Reason: ${r}.`).join(" ")} Line ${lines.length + 1}: ${end}. Reason: [theorem].`;
  if (format === "flow proof")
    return `${lines.map(([s, r], k) => `Box for line ${k + 1}: ${s} (reason: ${r}).`).join(" ")} Arrows go from all these boxes to the last box: ${end} (reason: [theorem]).`;
  return `${lines.map(([s, r], k) => `(Line ${k + 1}) We know this fact: ${s}. The reason is: ${r}.`).join(" ")} Thus ${end}, by the [theorem].`;
};
const triangleName = (t: Triple<string>) => `△${t.join("")}`;
/** Side lengths of the first triangle, in the order of SIDES. */
const sideList = (t: Triple<string>, sizes: Triple<number>, unit: string) => {
  const [a, b, c] = SIDES.map((s, k) => `${sideName(t, s)} = ${sizes[k]} ${unit}`);
  return `${a}, ${b} and ${c}`;
};
/** A side of the second triangle that the proof has not used and that is not a shared side. */
const askedSide = ({ t1, t2 }: Pair, used: Part[], i: number) => {
  const free = [0, 1, 2].filter((k) => {
    const shared = sameSide(
      [...sideName(t1, SIDES[k])].map(code),
      [...sideName(t2, SIDES[k])].map(code),
    );
    return !shared && !used.some((p) => typeof p !== "number" && sameSide(p, SIDES[k]));
  });
  return at(free, i);
};
const code = (s: string) => s.charCodeAt(0);

/** The blanks of a proof: one reason and, when possible, one statement of a different step. */
const blanks = (pair: Pair, steps: Step[], i: number, offset = 0) => {
  const derived = steps.map((s, k) => ({ s, k })).filter(({ s }) => s.reason !== "given");
  const hidden = at(derived, i);
  const unnamed = derived.length > 1 ? at(derived, i + 1) : undefined;
  const lines = steps.map((s, k): [string, string] => [
    k === unnamed?.k ? "[missing statement]" : congruent(pair, s.part),
    k === hidden?.k ? "[missing reason]" : reasonText(s),
  ]);
  const fields: Field[] = [];
  if (hidden)
    fields.push(
      choice(
        `Missing reason in line ${hidden.k + 1 + offset}`,
        REASONS[hidden.s.reason],
        ...wrongReasons(hidden.s.reason, i + hidden.k),
      ),
    );
  if (unnamed)
    fields.push(
      choice(
        `Missing statement in line ${unnamed.k + 1 + offset}`,
        congruent(pair, unnamed.s.part),
        ...wrongStatements(pair, unnamed.s),
      ),
    );
  return { lines, fields };
};

// ---------- 507: ASA and AAS proofs ----------

type Proof = Pair & { figure: string; steps: Step[]; right?: number };

const LETTERS = [
  ["A", "B", "C", "D", "E"],
  ["R", "S", "T", "U", "V"],
  ["J", "K", "L", "M", "N"],
  ["P", "Q", "R", "S", "T"],
  ["W", "X", "Y", "Z", "V"],
];
const includedSideProofs: ((l: string[]) => Proof)[] = [
  ([a, b, c, d]) => ({
    figure: `Quadrilateral ${a}${b}${c}${d} has the diagonal ${b}${d}. ${a}${b} ∥ ${c}${d} and ${a}${d} ∥ ${b}${c}.`,
    t1: [a, b, d],
    t2: [c, d, b],
    steps: [
      { part: 1, reason: "alternate", because: `${a}${b} ∥ ${c}${d}` },
      { part: [1, 2], reason: "reflexive" },
      { part: 2, reason: "alternate", because: `${a}${d} ∥ ${b}${c}` },
    ],
  }),
  ([u, y, v, x, w]) => ({
    figure: `Segments ${y}${w} and ${u}${x} meet at ${v}. ${v} is the midpoint of ${y}${w}, and ${u}${y} ∥ ${x}${w}.`,
    t1: [u, y, v],
    t2: [x, w, v],
    steps: [
      { part: [1, 2], reason: "midpoint" },
      { part: 1, reason: "alternate", because: `${u}${y} ∥ ${x}${w}` },
      { part: 2, reason: "vertical" },
    ],
  }),
  ([a, b, m, c, k]) => ({
    figure: `Points ${a}, ${b} and ${m} are on one line, in this order. ${b} is the midpoint of ${a}${m}. Points ${c} and ${k} are above the line. ${a}${c} ∥ ${b}${k} and ${c}${b} ∥ ${k}${m}.`,
    t1: [a, b, c],
    t2: [b, m, k],
    steps: [
      { part: 0, reason: "corresponding", because: `${a}${c} ∥ ${b}${k}` },
      { part: [0, 1], reason: "midpoint" },
      { part: 1, reason: "corresponding", because: `${c}${b} ∥ ${k}${m}` },
    ],
  }),
  ([a, b, c, d]) => ({
    figure: `Quadrilateral ${a}${b}${c}${d} has the diagonal ${b}${d}. ${a}${b} ∥ ${c}${d}, ${a}${b} ≅ ${c}${d} and ∠${a} ≅ ∠${c}.`,
    t1: [a, b, d],
    t2: [c, d, b],
    steps: [
      { part: 0, reason: "given" },
      { part: [0, 1], reason: "given" },
      { part: 1, reason: "alternate", because: `${a}${b} ∥ ${c}${d}` },
    ],
  }),
];
const otherSideProofs: ((l: string[]) => Proof)[] = [
  ([a, b, c, d]) => ({
    figure: `Quadrilateral ${a}${b}${c}${d} has the diagonal ${b}${d}. ${a}${b} ∥ ${c}${d} and ∠${a} ≅ ∠${c}.`,
    t1: [a, b, d],
    t2: [c, d, b],
    steps: [
      { part: 1, reason: "alternate", because: `${a}${b} ∥ ${c}${d}` },
      { part: 0, reason: "given" },
      { part: [1, 2], reason: "reflexive" },
    ],
  }),
  ([m, s, p, r, n]) => ({
    figure: `Segments ${m}${r} and ${s}${n} meet at ${p}. ${m}${s} ≅ ${r}${n} and ${m}${s} ∥ ${r}${n}.`,
    t1: [m, s, p],
    t2: [r, n, p],
    steps: [
      { part: 1, reason: "alternate", because: `${m}${s} ∥ ${r}${n}` },
      { part: 2, reason: "vertical" },
      { part: [0, 1], reason: "given" },
    ],
  }),
  ([m, s, p, r, n]) => ({
    figure: `Segments ${m}${r} and ${s}${n} meet at ${p}. ${p} is the midpoint of ${m}${r}, and ${m}${s} ∥ ${r}${n}.`,
    t1: [m, s, p],
    t2: [r, n, p],
    steps: [
      { part: 1, reason: "alternate", because: `${m}${s} ∥ ${r}${n}` },
      { part: 2, reason: "vertical" },
      { part: [0, 2], reason: "midpoint" },
    ],
  }),
  ([a, b, m, c, k]) => ({
    figure: `Points ${a}, ${b} and ${m} are on one line, in this order. ${b} is the midpoint of ${a}${m}. Points ${c} and ${k} are above the line. ${a}${c} ∥ ${b}${k} and ∠${c} ≅ ∠${k}.`,
    t1: [a, b, c],
    t2: [b, m, k],
    steps: [
      { part: 2, reason: "given" },
      { part: 0, reason: "corresponding", because: `${a}${c} ∥ ${b}${k}` },
      { part: [0, 1], reason: "midpoint" },
    ],
  }),
];
const SCALENE: Triple<number>[] = [
  [12, 7, 9],
  [14, 11, 8],
  [10, 13, 6],
  [15, 9, 11],
  [17, 12, 10],
  [13, 16, 7],
  [18, 14, 9],
  [11, 8, 5],
  [20, 13, 15],
  [16, 19, 10],
  [21, 12, 17],
];
/** Legs, then hypotenuse. */
const RIGHT: Triple<number>[] = [
  [6, 8, 10],
  [5, 12, 13],
  [15, 8, 17],
  [7, 24, 25],
  [12, 9, 15],
  [20, 21, 29],
  [16, 12, 20],
  [10, 24, 26],
  [24, 18, 30],
  [30, 16, 34],
  [15, 20, 25],
];
const rightSizes = (right: number, i: number): Triple<number> => {
  const [m, n, h] = at(RIGHT, i);
  const legs = [m, n];
  return SIDES.map((s) => ((s as readonly number[]).includes(right) ? (legs.shift() ?? 0) : h)) as [
    number,
    number,
    number,
  ];
};
const UNITS = ["cm", "m", "in", "ft"];

const angleSide =
  (proofs: ((l: string[]) => Proof)[], theorem: "ASA" | "AAS") => (seed: number) => {
    const i = Math.floor(seed / proofs.length);
    const p = at(proofs, seed)(at(LETTERS, i));
    const format = at(FORMATS, seed + i);
    const { lines, fields } = blanks(p, p.steps, i + 1);
    const angles = p.steps.flatMap((s) => (typeof s.part === "number" ? [s.part] : []));
    const between = SIDES.find((s) => sameSide(s, angles)) ?? SIDES[0];
    const sizes = at(SCALENE, seed + 3 * i);
    const unit = at(UNITS, seed + i);
    const asked = askedSide(
      p,
      p.steps.map((s) => s.part),
      i,
    );
    const end = `${triangleName(p.t1)} ≅ ${triangleName(p.t2)}`;
    return q(
      `Complete this ${format}. ${p.figure} Prove: ${end}. ${proofText(format, lines, end)} After the proof, you measure ${sideList(p.t1, sizes, unit)}.`,
      [
        ...fields,
        choice(
          `Side of ${triangleName(p.t1)} that is between the two angles of the proof`,
          sideName(p.t1, between),
          ...SIDES.filter((s) => s !== between).map((s) => sideName(p.t1, s)),
        ),
        choice("[theorem]", theorem, ...["ASA", "AAS", "SAS", "SSS"].filter((t) => t !== theorem)),
        [`Length of ${sideName(p.t2, SIDES[asked])} (${unit})`, sizes[asked]],
      ],
      "Mark the two angle pairs and the side pair on a sketch. Look at the position of the side. Is it between the two angles? Use the order of the letters to find the parts that correspond.",
    );
  };
const includedSide = angleSide(includedSideProofs, "ASA");
const otherSide = angleSide(otherSideProofs, "AAS");

// ---------- 508: right triangle theorems ----------

const THEOREMS = {
  LL: "LL (Leg-Leg)",
  HA: "HA (Hypotenuse-Angle)",
  LA: "LA (Leg-Angle)",
  HL: "HL (Hypotenuse-Leg)",
};

type Theorem = keyof typeof THEOREMS;
const theoremField = (label: string, answer: string) =>
  choice(label, answer, ...Object.values(THEOREMS).filter((t) => t !== answer));

const RIGHT_NAMES: [Triple<string>, Triple<string>][] = [
  // The right angle is at the second letter.
  [
    ["D", "E", "F"],
    ["U", "V", "W"],
  ],
  [
    ["A", "C", "B"],
    ["X", "Z", "Y"],
  ],
  [
    ["P", "Q", "R"],
    ["K", "L", "M"],
  ],
  [
    ["G", "H", "J"],
    ["S", "T", "N"],
  ],
];
const LEG1 = [0, 1] as const;
const LEG2 = [1, 2] as const;
const HYP = [0, 2] as const;
const theoremFacts: { theorem: Theorem; parts: [Part, Part]; ask: Part[] }[] = [
  { theorem: "LA", parts: [LEG1, 0], ask: [HYP, LEG2] },
  { theorem: "HL", parts: [HYP, LEG2], ask: [LEG1, 0] },
  { theorem: "HA", parts: [HYP, 2], ask: [LEG1, LEG2] },
  { theorem: "LL", parts: [LEG2, LEG1], ask: [HYP, 0] },
  { theorem: "LA", parts: [2, LEG1], ask: [HYP, LEG2] },
];
const theoremOf = (parts: readonly Part[]): Theorem => {
  const hyp = parts.some((p) => typeof p !== "number" && sameSide(p, HYP));
  const angle = parts.some((p) => typeof p === "number");
  return hyp ? (angle ? "HA" : "HL") : angle ? "LA" : "LL";
};
const steps17 = [
  [4, -3, 8],
  [3, 5, 7],
  [5, -6, 9],
  [2, 9, 11],
  [6, -7, 6],
  [3, -4, 12],
  [7, 2, 5],
  [4, 9, 6],
  [2, -5, 16],
  [5, 3, 7],
  [3, 8, 13],
  [6, 5, 4],
  [8, -9, 5],
  [4, 7, 10],
  [5, -8, 11],
];

const rightTriangles = rotate(
  (i) => {
    const { parts, ask } = at(theoremFacts, i);
    const [t1, t2] = at(RIGHT_NAMES, i);
    const pair = { t1, t2 };
    const wanted = at(ask, i + Math.floor(i / 5));
    const [a, b, x] = at(steps17, i);
    const unit = typeof wanted === "number" ? "°" : ` ${at(UNITS, i)}`;
    const name = (t: Triple<string>) =>
      typeof wanted === "number" ? `the measure of ${angleName(t, wanted)}` : sideName(t, wanted);
    return q(
      `${triangleName(t1)} has a right angle at ${t1[1]}, and ${triangleName(t2)} has a right angle at ${t2[1]}. ${congruent(pair, parts[0])} and ${congruent(pair, parts[1])}. Prove that the triangles are congruent. Then use the result: ${name(t1)} is (${linear(a, b)})${unit} and ${name(t2)} is ${a * x + b}${unit}.`,
      [
        theoremField("Theorem that proves the triangles congruent", THEOREMS[theoremOf(parts)]),
        ["x", x],
      ],
      "The hypotenuse is opposite the right angle. The other two sides are legs. Decide which parts you know. Then compare the parts that correspond.",
    );
  },
  (i) => {
    // One fact is known. Find the second fact for the named theorem.
    const plans: { theorem: Theorem; known: Part; needed: Part; wrong: [Part, Part?][] }[] = [
      { theorem: "HL", known: HYP, needed: LEG1, wrong: [[0], [LEG1, LEG2], [2]] },
      { theorem: "HA", known: HYP, needed: 2, wrong: [[LEG2], [2, 0], [LEG1]] },
      { theorem: "LL", known: LEG1, needed: LEG2, wrong: [[HYP], [LEG2, HYP], [0]] },
      { theorem: "LA", known: LEG2, needed: 0, wrong: [[LEG1], [0, 2], [HYP]] },
      { theorem: "HL", known: LEG2, needed: HYP, wrong: [[LEG1], [0], [HYP, LEG1]] },
      { theorem: "HA", known: 0, needed: HYP, wrong: [[LEG1], [LEG2], [HYP, LEG2]] },
      { theorem: "LA", known: 2, needed: LEG2, wrong: [[HYP], [LEG2, LEG1], [0]] },
    ];
    const p = at(plans, i);
    const [t1, t2] = at(RIGHT_NAMES, i + 1);
    const pair = { t1, t2 };
    const sizes = rightSizes(1, i + 2);
    const asked = i % 3;
    return q(
      `${triangleName(t1)} has a right angle at ${t1[1]}, and ${triangleName(t2)} has a right angle at ${t2[1]}. You know that ${congruent(pair, p.known)}. You want to prove ${triangleName(t1)} ≅ ${triangleName(t2)} by ${THEOREMS[p.theorem]}. Find the second fact that you need. After the proof, you measure ${sideList(t1, sizes, "cm")}.`,
      [
        choice(
          "Second fact that you need",
          congruent(pair, p.needed),
          ...p.wrong.map(([one, two]) => congruent(pair, one, two)),
        ),
        [`Length of ${sideName(t2, SIDES[asked])} (cm)`, sizes[asked]],
      ],
      "Find the hypotenuse of each triangle first. Then find the parts that the theorem names. The parts must be in the same position in the two triangles.",
    );
  },
  (i) => {
    // Two right triangles share a side.
    const plans: [string, string, string, Theorem][] = [
      ["△ABC and △ADC have right angles at B and D", "AB ≅ AD", "AC", "HL"],
      ["△ABC and △ADC have right angles at B and D", "∠BAC ≅ ∠DAC", "AC", "HA"],
      [
        "△ABC and △ABD have right angles at B. Points C and D are on opposite sides of AB",
        "BC ≅ BD",
        "AB",
        "LL",
      ],
      [
        "△ABC and △ABD have right angles at B. Points C and D are on opposite sides of AB",
        "∠C ≅ ∠D",
        "AB",
        "LA",
      ],
      [
        "△ABC and △ABD have right angles at B. Points C and D are on opposite sides of AB",
        "AC ≅ AD",
        "AB",
        "HL",
      ],
      ["△ABC and △ADC have right angles at B and D", "∠BCA ≅ ∠DCA", "AC", "HA"],
      [
        "△ABC and △ABD have right angles at B. Points C and D are on opposite sides of AB",
        "∠BAC ≅ ∠BAD",
        "AB",
        "LA",
      ],
    ];
    const [figure, fact, shared, theorem] = at(plans, i);
    const { a, b, x, value } = lengths(i + 40);
    // The side pair that the proof gives as a result.
    const [one, two] =
      shared === "AC"
        ? theorem === "HL" || i % 2
          ? ["BC", "DC"]
          : ["BA", "DA"]
        : theorem === "HL" || (theorem === "LA" && i % 2)
          ? ["BC", "BD"]
          : ["AC", "AD"];
    return q(
      `${figure}. ${fact}. The two triangles share side ${shared}. Prove that the triangles are congruent. After the proof, use ${one} = ${linear(a, b)} m and ${two} = ${value} m.`,
      [
        choice(
          "The shared side in each triangle is",
          shared === "AC" ? "The hypotenuse" : "A leg",
          shared === "AC" ? "A leg" : "The hypotenuse",
          "Neither a leg nor the hypotenuse",
        ),
        theoremField("Theorem that proves the triangles congruent", THEOREMS[theorem]),
        ["x", x],
      ],
      "A shared side is congruent to itself. Look at its position relative to the right angles. Then combine it with the given fact.",
    );
  },
  (i) => {
    // One set of facts proves the triangles congruent. The other set does not.
    const [m, n, h] = at(RIGHT, i);
    const [t1, t2] = at(RIGHT_NAMES, i);
    const s1 = (p: readonly [number, number]) => sideName(t1, p);
    const s2 = (p: readonly [number, number]) => sideName(t2, p);
    const acute = 23 + 4 * i;
    // [facts, theorem, part that the proof gives, its measure, unit]
    const good: [string, Theorem, Part, number, string][] = [
      [
        `${s1(LEG1)} = ${s2(LEG1)} = ${m} cm and ${s1(HYP)} = ${s2(HYP)} = ${h} cm`,
        "HL",
        LEG2,
        n,
        " cm",
      ],
      [
        `${s1(LEG1)} = ${s2(LEG1)} = ${m} cm and ${s1(LEG2)} = ${s2(LEG2)} = ${n} cm`,
        "LL",
        HYP,
        h,
        " cm",
      ],
      [
        `${angleName(t1, 0)} = ${angleName(t2, 0)} = ${acute}° and ${s1(HYP)} = ${s2(HYP)}`,
        "HA",
        2,
        90 - acute,
        "°",
      ],
      [
        `${angleName(t1, 2)} = ${angleName(t2, 2)} = ${acute}° and ${s1(LEG2)} = ${s2(LEG2)}`,
        "LA",
        0,
        90 - acute,
        "°",
      ],
    ];
    const bad = [
      `${angleName(t1, 0)} = ${angleName(t2, 0)} = ${acute + 5}°. No side lengths are known`,
      `${s1(LEG1)} = ${m} cm, and ${s2(HYP)} = ${m} cm. No other measures are known`,
    ];
    const [fact, theorem, part, value, unit] = at(good, i);
    const first = i % 3 !== 1;
    const [a, x] = [2 + (i % 4), 3 + ((i * 2) % 7)];
    const name = (t: Triple<string>) =>
      typeof part === "number" ? angleName(t, part) : sideName(t, part);
    const wrong = at(bad, Math.floor(i / 4));
    return q(
      `${triangleName(t1)} has a right angle at ${t1[1]}, and ${triangleName(t2)} has a right angle at ${t2[1]}. Facts 1: ${first ? fact : wrong}. Facts 2: ${first ? wrong : fact}. Only one set of facts proves ${triangleName(t1)} ≅ ${triangleName(t2)}. Find this set and the theorem that uses it. Then use the congruent triangles: ${name(t1)} = (${linear(a, value - a * x)})${unit} and ${name(t2)} = ${value}${unit}. Find x.`,
      [
        choice(
          "Set that proves the triangles congruent",
          first ? "Facts 1" : "Facts 2",
          first ? "Facts 2" : "Facts 1",
        ),
        theoremField("Theorem that proves the triangles congruent", THEOREMS[theorem]),
        ["x", x],
      ],
      "Find the hypotenuse of each triangle. A theorem needs two pairs of equal parts, and one pair must be sides. Then compare the parts that correspond.",
    );
  },
);

// ---------- 509: right triangle proofs in contexts ----------

type RightProof = Proof & { right: number; rightReason: string };
const PERPENDICULAR = "Definition of perpendicular lines";
const rightProofs: ((l: string[]) => RightProof)[] = [
  ([w, x, y, z]) => ({
    figure: `The front of a pup tent is △${w}${x}${y}. Pole ${x}${z} goes from the top ${x} to the point ${z} on the ground ${w}${y}. ${x}${z} ⊥ ${w}${y}, and ${z} is the midpoint of ${w}${y}.`,
    t1: [w, x, z],
    t2: [y, x, z],
    right: 2,
    rightReason: PERPENDICULAR,
    steps: [
      { part: [0, 2], reason: "midpoint" },
      { part: [1, 2], reason: "reflexive" },
    ],
  }),
  ([a, x, c, b]) => ({
    figure: `In a bridge, support ${b}${x} meets the deck ${a}${c} at ${x}. ${b}${x} ⊥ ${a}${c}. Cables ${a}${b} and ${c}${b} have the same length.`,
    t1: [a, x, b],
    t2: [c, x, b],
    right: 1,
    rightReason: PERPENDICULAR,
    steps: [
      { part: [0, 2], reason: "given" },
      { part: [1, 2], reason: "reflexive" },
    ],
  }),
  ([g, h, j, k]) => ({
    figure: `A gate ${g}${h}${j}${k} has a brace ${g}${j}. ∠${h} and ∠${k} are right angles, and ∠${h}${g}${j} ≅ ∠${k}${j}${g}.`,
    t1: [g, h, j],
    t2: [j, k, g],
    right: 1,
    rightReason: "Given",
    steps: [
      { part: 0, reason: "given" },
      { part: [0, 2], reason: "reflexive" },
    ],
  }),
  ([a, b, c, x, y]) => ({
    figure: `A drying rack has the shape of △${a}${b}${c}. Bar ${b}${y} meets ${a}${c} at ${y}, and bar ${c}${x} meets ${a}${b} at ${x}. ${b}${y} ⊥ ${a}${c}, ${c}${x} ⊥ ${a}${b} and ${a}${y} ≅ ${a}${x}.`,
    t1: [a, b, y],
    t2: [a, c, x],
    right: 2,
    rightReason: PERPENDICULAR,
    steps: [
      { part: 0, reason: "reflexive" },
      { part: [0, 2], reason: "given" },
    ],
  }),
  ([b, x, a, y]) => ({
    figure: `A kite has the spine ${b}${a}. The edges make right angles: ${b}${x} ⊥ ${x}${a} and ${b}${y} ⊥ ${y}${a}. Edges ${x}${a} and ${y}${a} have the same length.`,
    t1: [b, x, a],
    t2: [b, y, a],
    right: 1,
    rightReason: PERPENDICULAR,
    steps: [
      { part: [1, 2], reason: "given" },
      { part: [0, 2], reason: "reflexive" },
    ],
  }),
  ([a, b, c, d, e]) => ({
    figure: `A roof has two frames, △${a}${b}${c} and △${d}${e}F. Post ${b}${c} meets the floor beam ${a}${c}, and post ${e}F meets the floor beam ${d}F. ${b}${c} ⊥ ${a}${c} and ${e}F ⊥ ${d}F. The slanted beams ${a}${b} and ${d}${e} have the same length. ∠${a} ≅ ∠${d}.`,
    t1: [a, b, c],
    t2: [d, e, "F"],
    right: 2,
    rightReason: PERPENDICULAR,
    steps: [
      { part: [0, 1], reason: "given" },
      { part: 0, reason: "given" },
    ],
  }),
  ([a, t, p, b]) => ({
    figure: `A radio pole ${t}${p} stands on flat ground at ${p}. Wires go from ${t} to points ${a} and ${b} on the ground. ${p} is on ${a}${b}, ${t}${p} ⊥ ${a}${b}, and ∠${a} ≅ ∠${b}.`,
    t1: [a, t, p],
    t2: [b, t, p],
    right: 2,
    rightReason: PERPENDICULAR,
    steps: [
      { part: 0, reason: "given" },
      { part: [1, 2], reason: "reflexive" },
    ],
  }),
  ([a, b, c, d, e]) => ({
    figure: `Two ramps go to the tops of two vertical walls. Ramp ${a}${b} goes to wall ${b}${c}, and ramp ${d}${e} goes to wall ${e}F. The ground lines satisfy ${a}${c} ⊥ ${b}${c} and ${d}F ⊥ ${e}F. The two ramps have the same length. The two walls have the same height.`,
    t1: [a, b, c],
    t2: [d, e, "F"],
    right: 2,
    rightReason: PERPENDICULAR,
    steps: [
      { part: [0, 1], reason: "given" },
      { part: [1, 2], reason: "given" },
    ],
  }),
  ([d, a, b, c]) => ({
    figure: `A metal sign ${a}${b}${c}${d} has a fold line ${b}${d}. ∠${a} and ∠${c} are right angles, and ${b}${d} bisects ∠${a}${b}${c}.`,
    t1: [d, a, b],
    t2: [d, c, b],
    right: 1,
    rightReason: "Given",
    steps: [
      { part: [0, 2], reason: "reflexive" },
      { part: 2, reason: "bisector" },
    ],
  }),
  ([a, b, c, d]) => ({
    figure: `To measure a river, Ana makes two triangles with the common side ${b}${c}. ${c} is on the straight path ${a}${d}, and ${b}${c} ⊥ ${a}${d}. Ray ${b}${c} bisects ∠${a}${b}${d}.`,
    t1: [a, b, c],
    t2: [d, b, c],
    right: 2,
    rightReason: PERPENDICULAR,
    steps: [
      { part: 1, reason: "bisector" },
      { part: [1, 2], reason: "reflexive" },
    ],
  }),
  ([a, b, c, d]) => ({
    figure: `A window frame ${a}${b}${c}${d} has a diagonal bar ${b}${d}. ∠${a} and ∠${c} are right angles. Edges ${a}${b} and ${c}${d} have the same length.`,
    t1: [a, b, d],
    t2: [c, d, b],
    right: 0,
    rightReason: "Given",
    steps: [
      { part: [0, 1], reason: "given" },
      { part: [1, 2], reason: "reflexive" },
    ],
  }),
  ([a, b, c, d, e]) => ({
    figure: `Two flagpoles ${a}${b} and ${d}${e} have the same height. Their shadows on flat ground are ${b}${c} and ${e}F, and the shadows have the same length. ${a}${b} ⊥ ${b}${c} and ${d}${e} ⊥ ${e}F.`,
    t1: [a, b, c],
    t2: [d, e, "F"],
    right: 1,
    rightReason: PERPENDICULAR,
    steps: [
      { part: [0, 1], reason: "given" },
      { part: [1, 2], reason: "given" },
    ],
  }),
];
const RIGHT_REASONS = [
  PERPENDICULAR,
  "Definition of midpoint",
  "Reflexive Property",
  "Vertical angles are congruent",
];

const rightProof = (seed: number) => {
  const i = Math.floor(seed / rightProofs.length);
  const p = at(rightProofs, seed)(at(LETTERS, i));
  const format = FORMATS[(seed + i) % 2];
  const derived = p.steps.filter((s) => s.reason !== "given").length;
  // Proofs with one derived line alternate between that reason and the right angle reason.
  const hideRight =
    derived === 0 || (derived === 1 && p.rightReason === PERPENDICULAR && i % 2 === 1);
  const { lines, fields } = hideRight
    ? {
        lines: p.steps.map((s): [string, string] => [congruent(p, s.part), reasonText(s)]),
        fields: [choice("Missing reason in line 1", PERPENDICULAR, ...RIGHT_REASONS.slice(1))],
      }
    : blanks(p, p.steps, i + (seed % 4 === 1 ? 1 : 0), 1);
  const hyp = [0, 1, 2].filter((k) => k !== p.right) as [number, number];
  const parts = p.steps.map((s) => s.part);
  const usesHyp = parts.some((x) => typeof x !== "number" && sameSide(x, hyp));
  const usesAngle = parts.some((x) => typeof x === "number");
  const theorem: Theorem = usesHyp ? (usesAngle ? "HA" : "HL") : usesAngle ? "LA" : "LL";
  const names = `${angleName(p.t1, p.right)} and ${angleName(p.t2, p.right)} are right angles`;
  const all: [string, string][] = [
    [names, hideRight ? "[missing reason]" : p.rightReason],
    ...lines,
  ];
  const sizes = rightSizes(p.right, seed + 2 * i);
  const asked = askedSide(p, parts, i);
  const unit = at(["ft", "m"], seed + i);
  const [other, third] = SIDES.filter((s) => !sameSide(s, hyp));
  const end = `${triangleName(p.t1)} ≅ ${triangleName(p.t2)}`;
  return q(
    `Complete this ${format}. ${p.figure} Prove: ${end}. ${proofText(format, all, end)} The [theorem] is a right triangle congruence theorem. After the proof, you measure ${sideList(p.t1, sizes, unit)}.`,
    [
      ...fields,
      choice(
        "Pair of hypotenuses",
        `${sideName(p.t1, hyp)} and ${sideName(p.t2, hyp)}`,
        `${sideName(p.t1, other)} and ${sideName(p.t2, other)}`,
        `${sideName(p.t1, third)} and ${sideName(p.t2, third)}`,
      ),
      theoremField("[theorem] in the proof", THEOREMS[theorem]),
      [`Length of ${sideName(p.t2, SIDES[asked])} (${unit})`, sizes[asked]],
    ],
    "Make a sketch and mark the right angles. The hypotenuse is opposite the right angle. Then name each congruent pair as hypotenuses, legs or acute angles.",
  );
};

// ---------- 510: isosceles and equilateral triangles ----------

const TRIANGLES = ["ABC", "DEF", "PQR", "JKL", "XYZ", "RST"];

const isosceles = rotate(
  (i) => {
    const { a, b, c, d, x, value } = baseAngles(i);
    const [A, B, C] = at(TRIANGLES, i);
    return q(
      `In △${A}${B}${C}, ${A}${B} = ${A}${C}. ∠${B} measures ${angleOf(a, b)} and ∠${C} measures ${angleOf(c, d)}. Find x and the angles.`,
      [
        ["x", x],
        [`Measure of ∠${B} (degrees)`, value],
        [`Measure of ∠${A} (degrees)`, 180 - 2 * value],
      ],
      "Find the angles that are opposite the two equal sides. Compare them.",
    );
  },
  (i) => {
    const { a, b, c, d, x, value } = lengths(i);
    const [A, B, C] = at(TRIANGLES, i + 2);
    const unit = at(UNITS, i);
    const base = 38 + ((i * 7) % 41);
    return q(
      `In △${A}${B}${C}, ∠${A} ≅ ∠${C}. The sides are ${A}${B} = ${linear(a, b)} ${unit} and ${B}${C} = ${linear(c, d)} ${unit}. ∠${A} measures ${base}°. Find x, the length of ${B}${C} and the measure of ∠${B}.`,
      [
        ["x", x],
        [`Length of ${B}${C} (${unit})`, value],
        [`Measure of ∠${B} (degrees)`, 180 - 2 * base],
      ],
      "Two angles are equal. Find the sides that are opposite these angles. Write an equation for these two sides. For the last angle, use the sum of the three angles.",
    );
  },
  (i) => {
    const { a, b, c, d, x, value } = lengths(i + 20);
    const thing = at(["road sign", "roof panel", "garden", "warning light", "picture frame"], i);
    return q(
      `A triangular ${thing} has three equal angles. One side is (${linear(a, b)}) cm long. A second side is (${linear(c, d)}) cm long. Find x, the length of the third side and the measure of each angle.`,
      [
        ["x", x],
        ["Length of the third side (cm)", value],
        ["Measure of each angle (degrees)", 60],
      ],
      "A triangle with three equal angles also has a special property of its sides. Use it to write an equation.",
    );
  },
);

// ---------- 511: proofs with the Isosceles Triangle Theorem ----------

const ITT = "Isosceles Triangle Theorem";
const CONVERSE = "Converse of the Isosceles Triangle Theorem";
const CPCTC = "Corresponding parts of congruent triangles are congruent";
const SAS = "SAS Congruence Postulate";
const AAS = "AAS Congruence Theorem";
const TRANSITIVE = "Transitive Property";
const ADDITION = "Segment Addition Postulate";
const ISOSCELES_REASONS = [
  ITT,
  CONVERSE,
  CPCTC,
  SAS,
  AAS,
  TRANSITIVE,
  ADDITION,
  "Definition of midpoint",
];

type IsoscelesProof = {
  given: string;
  prove: string;
  lines: [string, string][];
  /** The line that uses the theorem or its converse. */
  key: number;
  /** Another line with a missing reason. */
  other: number;
  /** A line with a missing statement, and wrong statements. */
  statement: [number, string, string, string];
  measure: [text: string, label: string, answer: number];
};
const isoscelesProofs: ((l: string[], i: number) => IsoscelesProof)[] = [
  ([a, b, c, d, e], i) => {
    const vertex = 34 + 8 * i;
    return {
      given: `In △${a}${b}${c}, ${a}${b} ≅ ${a}${c}. Point ${d} is on ${a}${b} and point ${e} is on ${a}${c}. ∠${a}${d}${e} ≅ ∠${b} and ∠${a}${e}${d} ≅ ∠${c}.`,
      prove: `${a}${d} ≅ ${a}${e}`,
      lines: [
        [`∠${b} ≅ ∠${c}`, `${ITT}, because ${a}${b} ≅ ${a}${c}`],
        [`∠${a}${d}${e} ≅ ∠${b} and ∠${a}${e}${d} ≅ ∠${c}`, "Given"],
        [`∠${a}${d}${e} ≅ ∠${a}${e}${d}`, TRANSITIVE],
        [`${a}${d} ≅ ${a}${e}`, CONVERSE],
      ],
      key: 3,
      other: 2,
      statement: [2, `∠${a}${d}${e} ≅ ∠${a}`, `∠${d}${e}${c} ≅ ∠${c}`, `∠${a} ≅ ∠${a}${e}${d}`],
      measure: [`∠${a} = ${vertex}°.`, `Measure of ∠${a}${e}${d} (degrees)`, (180 - vertex) / 2],
    };
  },
  ([c, d, e, g, f], i) => {
    const [half, extra] = [44 + 3 * i, 5 + 2 * i];
    return {
      given: `In △${c}${d}${e}, point ${g} is on ${c}${d} and point ${f} is on ${c}${e}. ∠${c}${g}${f} ≅ ∠${c}${f}${g} and ${g}${d} ≅ ${f}${e}.`,
      prove: `${c}${d} ≅ ${c}${e}`,
      lines: [
        [`∠${c}${g}${f} ≅ ∠${c}${f}${g}`, "Given"],
        [`${c}${g} ≅ ${c}${f}`, CONVERSE],
        [`${g}${d} ≅ ${f}${e}`, "Given"],
        [`${c}${d} ≅ ${c}${e}`, ADDITION],
      ],
      key: 1,
      other: 3,
      statement: [1, `${g}${f} ≅ ${d}${e}`, `${c}${g} ≅ ${g}${f}`, `${c}${g} ≅ ${g}${d}`],
      measure: [
        `${c}${g} = ${half} cm and ${f}${e} = ${extra} cm.`,
        `Length of ${c}${e} (cm)`,
        half + extra,
      ],
    };
  },
  ([o, b, c, a], i) => {
    const half = 18 + 4 * i;
    return {
      given: `In △${a}${b}${c}, ∠${a}${b}${c} ≅ ∠${a}${c}${b}. Point ${o} is inside the triangle. ${b}${o} bisects ∠${a}${b}${c}, and ${c}${o} bisects ∠${a}${c}${b}.`,
      prove: `${o}${b} ≅ ${o}${c}`,
      lines: [
        [`∠${a}${b}${c} ≅ ∠${a}${c}${b}`, "Given"],
        [`∠${o}${b}${c} ≅ ∠${o}${c}${b}`, "Halves of congruent angles are congruent"],
        [`${o}${b} ≅ ${o}${c}`, CONVERSE],
      ],
      key: 2,
      other: 2,
      statement: [
        1,
        `∠${o}${b}${c} ≅ ∠${b}${o}${c}`,
        `∠${a}${b}${o} ≅ ∠${a}${b}${c}`,
        `∠${b}${o}${c} ≅ ∠${b}${a}${c}`,
      ],
      measure: [`∠${o}${b}${c} = ${half}°.`, `Measure of ∠${b}${o}${c} (degrees)`, 180 - 2 * half],
    };
  },
  ([a, b, c], i) => {
    const side = 14 + 9 * i;
    return {
      given: `In △${a}${b}${c}, ∠${a} ≅ ∠${b} and ∠${b} ≅ ∠${c}.`,
      prove: `△${a}${b}${c} is equilateral`,
      lines: [
        [`∠${a} ≅ ∠${b}`, "Given"],
        [`${b}${c} ≅ ${a}${c}`, CONVERSE],
        [`∠${b} ≅ ∠${c}, so ${a}${c} ≅ ${a}${b}`, "The same theorem as in line 2"],
        [`${b}${c} ≅ ${a}${b}`, TRANSITIVE],
      ],
      key: 1,
      other: 3,
      statement: [1, `${a}${b} ≅ ${a}${c}`, `${a}${b} ≅ ${b}${c}`, `${a}${b} ≅ ${b}${a}`],
      measure: [
        `${b}${c} = ${side} cm.`,
        `Sum of the lengths ${a}${b} and ${a}${c} (cm)`,
        2 * side,
      ],
    };
  },
  ([a, b, c, d, e], i) => {
    const half = 24 + 5 * i;
    return {
      given: `In △${a}${b}${c}, ${b}${d} bisects ∠${a}${b}${c}, and ${d} is on ${a}${c}. Point ${e} is on ${a}${b}, and ∠${e}${d}${b} ≅ ∠${d}${b}${c}.`,
      prove: `${e}${b} ≅ ${e}${d}`,
      lines: [
        [`∠${e}${b}${d} ≅ ∠${d}${b}${c}`, "Definition of angle bisector"],
        [`∠${e}${d}${b} ≅ ∠${d}${b}${c}`, "Given"],
        [`∠${e}${b}${d} ≅ ∠${e}${d}${b}`, TRANSITIVE],
        [`${e}${b} ≅ ${e}${d}`, CONVERSE],
      ],
      key: 3,
      other: 2,
      statement: [
        2,
        `∠${e}${b}${d} ≅ ∠${b}${e}${d}`,
        `∠${e}${d}${b} ≅ ∠${a}${d}${e}`,
        `∠${d}${b}${c} ≅ ∠${b}${c}${d}`,
      ],
      measure: [`∠${e}${b}${d} = ${half}°.`, `Measure of ∠${b}${e}${d} (degrees)`, 180 - 2 * half],
    };
  },
  ([a, b, c, d], i) => {
    const angle = 34 + 4 * i;
    return {
      given: `△${a}${b}${c} and △${d}${b}${c} are on opposite sides of ${b}${c}. ∠${a}${b}${c} ≅ ∠${a}${c}${b}, ∠${d}${b}${c} ≅ ∠${d}${c}${b} and ${a}${b} ≅ ${d}${b}.`,
      prove: `${a}${c} ≅ ${d}${c}`,
      lines: [
        [`∠${a}${b}${c} ≅ ∠${a}${c}${b} and ∠${d}${b}${c} ≅ ∠${d}${c}${b}`, "Given"],
        [`${a}${b} ≅ ${a}${c} and ${d}${b} ≅ ${d}${c}`, CONVERSE],
        [`${a}${b} ≅ ${d}${b}`, "Given"],
        [`${a}${c} ≅ ${d}${c}`, TRANSITIVE],
      ],
      key: 1,
      other: 3,
      statement: [
        1,
        `${a}${b} ≅ ${b}${c} and ${d}${b} ≅ ${b}${c}`,
        `${a}${c} ≅ ${b}${c} and ${d}${c} ≅ ${b}${c}`,
        `${a}${b} ≅ ${a}${d} and ${d}${c} ≅ ${a}${d}`,
      ],
      measure: [
        `∠${a}${b}${c} = ${angle}°.`,
        `Measure of ∠${b}${a}${c} (degrees)`,
        180 - 2 * angle,
      ],
    };
  },
];
const base = (reason: string) => reason.replace(/, because.*/, "");
const isoscelesProof = (seed: number) => {
  const i = Math.floor(seed / isoscelesProofs.length);
  const p = at(isoscelesProofs, seed)(at(LETTERS, i), i);
  const wrong = (reason: string, k: number) => {
    const swap = reason === ITT ? [CONVERSE] : reason === CONVERSE ? [ITT] : [];
    const rest = ISOSCELES_REASONS.filter((r) => r !== reason && !swap.includes(r));
    return [...swap, ...[0, 1, 2].map((n) => at(rest, k + 2 * n))].slice(0, 3);
  };
  // Even turns hide two reasons. Odd turns hide the reason of the theorem and one statement.
  const two = i % 2 === 0 && p.other !== p.key;
  const [row, ...wrongLines] = p.statement;
  // A missing statement needs a line that shows its reason.
  const hidden = two ? -1 : row;
  const reasons = two ? [p.key, p.other].sort((a, b) => a - b) : [row === p.key ? p.other : p.key];
  const lines = p.lines.map(([s, r], k): [string, string] => [
    k === hidden ? "[missing statement]" : s,
    reasons.includes(k) ? "[missing reason]" : r,
  ]);
  const text = lines.map(([s, r], k) => `Line ${k + 1}: ${s}. Reason: ${r}.`).join(" ");
  const reasonField = (k: number) =>
    choice(
      `Missing reason in line ${k + 1}`,
      base(p.lines[k][1]),
      ...wrong(base(p.lines[k][1]), seed + k),
    );
  return q(
    `Complete this two-column proof. Given: ${p.given} Prove: ${p.prove}. ${text} After the proof, use these measures: ${p.measure[0]}`,
    [
      ...reasons.map(reasonField),
      ...(hidden >= 0
        ? [choice(`Missing statement in line ${hidden + 1}`, p.lines[hidden][0], ...wrongLines)]
        : []),
      [p.measure[1], p.measure[2]],
    ],
    "Make a sketch. Look at what the line before gives you: equal sides or equal angles. Then look at what the new line says.",
  );
};

// ---------- 512: position of triangles ----------

const COEFFICIENT = "The letters a and b are positive numbers.";
const positions = rotate(
  (i) => {
    const [p, h] = [at([6, 10, 14, 4, 18, 8, 22, 12, 26, 16], i), at([2, 5, 3, 7, 4, 9], i)];
    const plain = i % 3 === 2;
    return q(
      `An isosceles triangle has its base on the x-axis from A(0, 0) to B${point(plain ? p : term(p, "a"), 0)}. The height is ${plain ? h : term(h, "b")} units. The third vertex C is above the base. ${plain ? "" : `${COEFFICIENT} `}Find the coordinates of C.`,
      plain
        ? [
            ["x-coordinate of C", p / 2],
            ["y-coordinate of C", h],
          ]
        : [
            ["x-coordinate of C: the number in front of a", p / 2],
            ["y-coordinate of C: the number in front of b", h],
          ],
      "The two equal sides go from C to A and from C to B. Find the point of the base that is directly below C.",
    );
  },
  (i) => {
    const [p, h] = [at([8, 4, 12, 6, 16, 10, 20, 14, 24, 18], i), at([3, 7, 5, 2, 9, 4], i)];
    const left = i % 2 === 1;
    return q(
      `You place an isosceles triangle on the coordinate plane. Its base is on the y-axis from P(0, 0) to Q(0, ${term(p, "b")}). The distance from the third vertex R to the base is ${term(h, "a")} units. R is to the ${left ? "left" : "right"} of the y-axis. ${COEFFICIENT} Find the coordinates of R.`,
      [
        ["x-coordinate of R: the number in front of a", left ? -h : h],
        ["y-coordinate of R: the number in front of b", p / 2],
      ],
      "R is the same distance from P and from Q. Find its height first. Then use its distance from the y-axis.",
    );
  },
  (i) => {
    const [p, n] = [at([2, 3, 5, 4, 6], i), at([3, 2, 4, 5], i)];
    const down = i % 2 ? -1 : 1;
    return q(
      `Right triangle ABC has its right angle at B. A is at (0, 0), and leg AB is on the positive x-axis. AB is ${term(p, "a")} units long. Leg BC goes ${i % 2 ? "down" : "up"} and is ${n} times as long as AB. M is the midpoint of the hypotenuse. The letter a is a positive number. Find the y-coordinate of C and the coordinates of M.`,
      [
        ["y-coordinate of C: the number in front of a", down * p * n],
        ["x-coordinate of M: the number in front of a (a fraction is allowed)", p / 2],
        ["y-coordinate of M: the number in front of a (a fraction is allowed)", (down * p * n) / 2],
      ],
      "Put B on the x-axis first. A right angle at B makes leg BC vertical. The hypotenuse goes from A to C.",
    );
  },
  (i) => {
    const k = i + 2;
    const [sx, sy, name] = at(
      [
        [-1, 1, "II"],
        [1, -1, "IV"],
        [-1, -1, "III"],
        [1, 1, "I"],
      ] as const,
      i,
    );
    return q(
      `An isosceles right triangle has its right angle at the origin. Its legs are on the axes, and each leg is ${term(k, "a")} units long. S is on the x-axis and T is on the y-axis. The triangle is in Quadrant ${name}. The letter a is a positive number. Find the coordinates of S and T, and of the midpoint M of the hypotenuse.`,
      [
        ["x-coordinate of S: the number in front of a", sx * k],
        ["y-coordinate of T: the number in front of a", sy * k],
        ["x-coordinate of M: the number in front of a (a fraction is allowed)", (sx * k) / 2],
        ["y-coordinate of M: the number in front of a (a fraction is allowed)", (sy * k) / 2],
      ],
      "Draw the quadrant first. Decide the sign of the x-coordinates and of the y-coordinates there.",
    );
  },
  (i) => {
    const [s, h] = [2 + (i % 5), at([4, 3, 9, 5, 7, 2, 6], i)];
    const t = s + at([4, 2, 8, 6, 10, 12, 14], i);
    return q(
      `An isosceles triangle has its base on the x-axis from P(${term(-s, "a")}, 0) to Q(${term(t, "a")}, 0). The third vertex R is ${term(h, "b")} units ${i % 2 ? "above" : "below"} the base. ${COEFFICIENT} Find the coordinates of R and the length of PQ.`,
      [
        ["x-coordinate of R: the number in front of a", (t - s) / 2],
        ["y-coordinate of R: the number in front of b", i % 2 ? h : -h],
        ["Length of PQ: the number in front of a", s + t],
      ],
      "R is on the vertical line through the midpoint of the base. P has a negative x-coordinate.",
    );
  },
  (i) => {
    const s = 1 + (i % 4);
    const w = at([6, 4, 10, 8, 12, 14], i);
    const [t, h] = [s + w, at([5, 2, 8, 3, 6], i)];
    return q(
      `In isosceles triangle DEF, DF = EF. Two vertices are D(${term(s, "a")}, 0) and E(${term(t, "a")}, 0). Vertex F is ${term(h, "b")} units ${i % 2 ? "below" : "above"} the x-axis. ${COEFFICIENT} Find the coordinates of F and the length of DE.`,
      [
        ["x-coordinate of F: the number in front of a", (s + t) / 2],
        ["y-coordinate of F: the number in front of b", i % 2 ? -h : h],
        ["Length of DE: the number in front of a", w],
      ],
      "F is on the vertical line through the midpoint of DE. The base does not start at the origin.",
    );
  },
);

// ---------- 513: coordinate proofs ----------

const FORMULAS = ["Midpoint Formula", "Distance Formula", "Slope formula"];
const formula = (label: string, k: number) =>
  choice(label, FORMULAS[k], ...FORMULAS.filter((f) => f !== FORMULAS[k]), "Reflexive Property");
const REASON = "Missing reason in the marked line [reason]";
const COPRIME = [
  [3, 2],
  [4, 1],
  [2, 5],
  [5, 3],
  [1, 4],
  [6, 5],
  [3, 7],
  [2, 3],
  [7, 4],
  [5, 6],
];
/** The pairs of COPRIME, and then the same pairs times 2. */
const vertexSteps = (i: number) => at(COPRIME, i).map((n) => n * (1 + (Math.floor(i / 10) % 2)));

const coordinateProofs = rotate(
  (i) => {
    const [p, r] = vertexSteps(i);
    const midpoint = i % 2 === 0;
    return q(
      `Write a coordinate proof. Right △ABC has its right angle at A(0, 0). B is (0, ${term(2 * p, "b")}) and C is (${term(2 * r, "c")}, 0). P is the midpoint of BC. Prove: AP = (1/2)BC. Line 1: Find the coordinates of P. Reason: ${midpoint ? "[reason]" : "Midpoint Formula"}. Line 2: Find AP² and BC² in the form □b² + □c². Reason: ${midpoint ? "Distance Formula" : "[reason]"}. Line 3: Compare AP² and BC².`,
      [
        ["x-coordinate of P: the number in front of c", r],
        ["y-coordinate of P: the number in front of b", p],
        ["AP²: the number in front of b²", p * p],
        ["BC²: the number in front of c²", 4 * r * r],
        formula(REASON, midpoint ? 0 : 1),
      ],
      "Find the mean of the x-coordinates and the mean of the y-coordinates of B and C. Then find the horizontal and vertical change for each segment.",
    );
  },
  (i) => {
    const [p, h] = vertexSteps(i + 3);
    const upright = i % 2 === 0;
    const [R, T, S] = upright
      ? ["(0, 0)", `(${term(2 * p, "a")}, 0)`, `(${term(p, "a")}, ${term(h, "b")})`]
      : ["(0, 0)", `(0, ${term(2 * p, "a")})`, `(${term(h, "b")}, ${term(p, "a")})`];
    return q(
      `Write a coordinate proof. △RST is isosceles, with RS = ST. The vertices are R${R}, T${T} and S${S}. U is the midpoint of RT. Prove: SU ⊥ RT. Line 1: RS² = ST², so the triangle is isosceles. Reason: Distance Formula. Line 2: Find U. Reason: Midpoint Formula. Line 3: Compare the coordinates of S and U. Line 4: State the directions of SU and RT.`,
      [
        ["RS²: the number in front of a²", p * p],
        [`${upright ? "x" : "y"}-coordinate of U: the number in front of a`, p],
        choice(
          "Direction of SU",
          upright ? "Vertical" : "Horizontal",
          upright ? "Horizontal" : "Vertical",
          "Neither vertical nor horizontal",
        ),
        choice(
          "Reason that proves SU ⊥ RT",
          upright ? "SU is vertical and RT is horizontal" : "SU is horizontal and RT is vertical",
          upright ? "SU is horizontal and RT is vertical" : "SU is vertical and RT is horizontal",
          "SU and RT have equal slopes",
          "SU and RT have equal lengths",
        ),
      ],
      "Find U first. Then look for a coordinate that is the same for S and U.",
    );
  },
  (i) => {
    const [p, r] = at(COPRIME, i + 5);
    const h = 1 + (i % 4);
    const reason = i % 2;
    const shown = (k: number) => (k === reason ? "[reason]" : FORMULAS[k]);
    return q(
      `Write a coordinate proof. △ABC has vertices A(0, 0), B(${term(2 * p, "a")}, 0) and C(${term(2 * r, "a")}, ${term(2 * h, "b")}). The letters a and b are positive numbers. S is the midpoint of AC, and T is the midpoint of BC. Prove: ST = (1/2)AB and ST ∥ AB. Line 1: Find S and T. Reason: ${shown(0)}. Line 2: Find ST. Reason: ${shown(1)}. Line 3: ST ∥ AB. Reason: S and T have the same y-coordinate, and AB is on the x-axis.`,
      [
        ["x-coordinate of S: the number in front of a", r],
        ["x-coordinate of T: the number in front of a", p + r],
        ["Length of ST: the number in front of a", p],
        ["Length of AB: the number in front of a", 2 * p],
        formula(REASON, reason),
      ],
      "Find the mean of the coordinates of the ends of each side. S and T have the same y-coordinate.",
    );
  },
);

// ---------- 514 and 515: circumcenter ----------

const HALF_LEGS = [
  [5, 3],
  [4, 7],
  [2, 6],
  [8, 5],
  [3, 9],
  [6, 1],
  [7, 2],
  [9, 4],
  [1, 8],
  [10, 7],
  [4, 9],
  [6, 11],
  [3, 5],
  [11, 2],
  [5, 8],
];
const HALF_TRIPLES = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [8, 15, 17],
  [12, 9, 15],
  [4, 3, 5],
  [15, 8, 17],
  [12, 5, 13],
  [8, 6, 10],
  [7, 24, 25],
  [9, 12, 15],
  [20, 15, 25],
  [16, 12, 20],
  [24, 7, 25],
  [15, 20, 25],
];
const OFFSETS = [
  [0, 0],
  [2, 1],
  [-3, 2],
  [1, -4],
  [-2, -5],
  [4, 3],
  [-6, 1],
];
/** Three corners with the right angle at A. The signs give the directions of AB and AC. */
const corner = (i: number, [m, n]: number[]) => {
  const [x, y] = at(OFFSETS, i);
  const [sx, sy] = [i % 4 === 1 || i % 4 === 2 ? -1 : 1, i % 4 > 1 ? -1 : 1];
  return { A: [x, y], B: [x + 2 * m * sx, y], C: [x, y + 2 * n * sy], O: [x + m * sx, y + n * sy] };
};
const spot = ([x, y]: number[]) => point(x, y);

const circumcenterUse = rotate(
  (i) => {
    const [m, n] = at(HALF_LEGS, i);
    const { A, B, C, O } = corner(i, [m, n]);
    const [things, device, radius] = at(
      [
        ["Three trees", "sprinkler", "spray radius"],
        ["Three houses", "cell tower", "range"],
        ["Three tents", "lamp", "light radius"],
      ],
      i,
    );
    return q(
      `${things} are at A${spot(A)}, B${spot(B)} and C${spot(C)}. The coordinates are in meters. A ${device} must be the same distance from all three. Find its location. Then find the smallest ${radius} that reaches all three. Round the distance to the nearest hundredth.`,
      [
        ["x-coordinate of the location", O[0]],
        ["y-coordinate of the location", O[1]],
        [`Smallest ${radius} (m, nearest hundredth)`, round(Math.hypot(m, n))],
      ],
      "The location is on the perpendicular bisector of each side. Start with the horizontal side and the vertical side.",
    );
  },
  (i) => {
    const [m, n, r] = at(HALF_TRIPLES, i);
    const { A, B, C, O } = corner(i + 1, [m, n]);
    const cost = 4 + (i % 5);
    return q(
      `A farm has water tanks at P${spot(B)}, Q${spot(A)} and R${spot(C)}. The coordinates are in meters. A pump must be the same distance from the three tanks. A straight pipe goes from the pump to each tank. Pipe costs $${cost} for each meter. Find the location of the pump and the total cost of the three pipes.`,
      [
        ["x-coordinate of the pump", O[0]],
        ["y-coordinate of the pump", O[1]],
        ["Length of one pipe (m)", r],
        ["Total cost of the three pipes (dollars)", 3 * r * cost],
      ],
      "Find the point where the perpendicular bisectors of two sides meet. Then find its distance from one tank.",
    );
  },
  (i) => {
    const [m, n, r] = at(HALF_TRIPLES, i + 5);
    const { A, B, C, O } = corner(i + 2, [m, n]);
    const past = 2 + ((i * 3) % 8);
    return q(
      `Three landmarks are at A${spot(C)}, B${spot(A)} and C${spot(B)}. The coordinates are in meters. A speaker is at the point with equal distances to the three landmarks. Its sound reaches ${r + past} m. Find the location of the speaker and its distance from each landmark. Then find how far the sound goes past each landmark.`,
      [
        ["x-coordinate of the speaker", O[0]],
        ["y-coordinate of the speaker", O[1]],
        ["Distance from each landmark (m)", r],
        ["Distance that the sound goes past each landmark (m)", past],
      ],
      "Find the circumcenter of the triangle first. Then use the Distance Formula.",
    );
  },
);

/** [half of AB, slope of the bisector, its distance above A at the middle of AB] */
const bisectorLines = [
  [4, 2, 3],
  [3, -1, 2],
  [5, 1, -2],
  [6, -2, 5],
  [2, 3, 4],
  [7, -1, 6],
  [4, -3, 1],
  [5, 2, -4],
  [8, 1, 3],
  [3, -2, -1],
  [6, 1, 7],
  [9, -1, 4],
  [2, -3, 5],
  [7, 2, 1],
  [8, -2, 2],
];
const circumcenter = rotate(
  (i) => {
    const { A, B, C, O } = corner(i, at(HALF_LEGS, 2 * i + 1));
    const order = at(
      [
        [A, B, C],
        [B, A, C],
        [C, B, A],
      ],
      i,
    );
    return q(
      `A triangle has vertices A${spot(order[0])}, B${spot(order[1])} and C${spot(order[2])}. Find its circumcenter.`,
      [
        ["x-coordinate of the circumcenter", O[0]],
        ["y-coordinate of the circumcenter", O[1]],
      ],
      "Find the horizontal side and the vertical side. Write the equation of the perpendicular bisector of each one.",
    );
  },
  (i) => {
    // The bisector of AC is supplied. AB is horizontal.
    const [half, slope, up] = at(bisectorLines, i);
    const [x, y] = at(OFFSETS, i + 1);
    const O = [x + half, y + up];
    const free = O[1] - slope * O[0];
    // C is the reflection of A across the supplied line.
    const k = (2 * (slope * x - y + free)) / (slope * slope + 1);
    const C = [x - slope * k, y + k].map((v) => round(v, 6) + 0);
    const whole = C.every(Number.isInteger);
    return q(
      `Triangle ABC has vertices A${spot([x, y])}${whole ? `, B${spot([x + 2 * half, y])} and C${spot(C)}` : ` and B${spot([x + 2 * half, y])}. Vertex C is above or below line AB`}. The perpendicular bisector of side AC is the line y = ${linear(slope, free)}. Find the perpendicular bisector of AB. Then find the circumcenter of the triangle.`,
      [
        ["Perpendicular bisector of AB: x =", O[0]],
        ["y-coordinate of the circumcenter", O[1]],
      ],
      "AB is horizontal, so its perpendicular bisector is vertical. The circumcenter is on the two bisectors.",
    );
  },
  (i) => {
    const { A, B, C, O } = corner(i + 3, at(HALF_LEGS, 2 * i));
    return q(
      `In triangle PQR, side PQ is horizontal and side PR is vertical. The vertices are P${spot(A)}, Q${spot(B)} and R${spot(C)}. Point O is the circumcenter. Find the two perpendicular bisectors that meet at O.`,
      [
        ["Perpendicular bisector of PQ: x =", O[0]],
        ["Perpendicular bisector of PR: y =", O[1]],
      ],
      "Find the midpoint of each side. A horizontal side has a vertical bisector. A vertical side has a horizontal bisector.",
    );
  },
  (i) => {
    const { A, B, C, O } = corner(i + 2, at(HALF_LEGS, i + 7));
    return q(
      `Three points are on one circle: J${spot(B)}, K${spot(C)} and L${spot(A)}. The center of the circle is the circumcenter of triangle JKL. Use perpendicular bisectors to find the center.`,
      [
        ["x-coordinate of the center", O[0]],
        ["y-coordinate of the center", O[1]],
      ],
      "Two sides of the triangle are parallel to the axes. Find these sides, and find their midpoints.",
    );
  },
);

// ---------- 516 and 517: bisector theorems ----------

const bisectorMeasures = rotate(
  (i) => {
    const p = lengths(i + 60);
    let turn = i + 60;
    while (distances(turn).value >= p.value) turn += 20;
    const r = distances(turn);
    return q(
      `D is on the perpendicular bisector of AB. DA = ${linear(p.a, p.b)} cm and DB = ${linear(p.c, p.d)} cm. D is also on the bisector of ∠ABC. The perpendicular distances from D to lines BA and BC are ${linear(r.a, r.b, "y")} cm and ${linear(r.c, r.d, "y")} cm. Find x, DA, y and the distance from D to BC.`,
      [
        ["x", p.x],
        ["Length of DA (cm)", p.value],
        ["y", r.x],
        ["Perpendicular distance from D to BC (cm)", r.value],
      ],
      "Each theorem gives one pair of equal distances. Write one equation in x and one equation in y.",
    );
  },
  (i) => {
    const p = lengths(i + 90);
    const h = halfAngles(i + 90);
    return q(
      `Line ℓ is the perpendicular bisector of PQ and meets PQ at M. PM = ${linear(p.a, p.b)} m and MQ = ${linear(p.c, p.d)} m. Ray QV bisects ∠PQR. ∠PQV = ${angleOf(h.a, h.b, "y")} and ∠VQR = ${angleOf(h.c, h.d, "y")}. Find the measures.`,
      [
        ["x", p.x],
        ["Length of PQ (m)", 2 * p.value],
        ["Measure of ∠VQR (degrees)", h.value],
      ],
      "A perpendicular bisector goes through the midpoint. An angle bisector makes two equal angles.",
    );
  },
  (i) => {
    const h = halfAngles(i + 120);
    const [m, d, w] = [6 + i, 15 + 2 * i, 5 + (i % 9)];
    return q(
      `Figure 1: KE = KF = ${d} cm, and KN ⊥ EF at N. EN = ${m} cm. Figure 2: Point W is inside ∠STU. The perpendicular distances from W to lines TS and TU are both ${w} cm. ∠STW = ${angleOf(h.a, h.b)} and ∠WTU = ${angleOf(h.c, h.d)}. Use the converses of the bisector theorems. Find the measures.`,
      [
        ["Length of EF (cm)", 2 * m],
        ["x", h.x],
        ["Measure of ∠WTU (degrees)", h.value],
      ],
      "Equal distances from E and F tell you which line KN is. Equal perpendicular distances to the sides tell you which ray TW is.",
    );
  },
);

const linearInk = (k: number, a: number, b: number) => `${k}(${linear(a, b)})`;
/** k(ax + b) = cx + d */
const grouped = (() => {
  const list: {
    k: number;
    a: number;
    b: number;
    c: number;
    d: number;
    x: number;
    value: number;
  }[] = [];
  for (const k of [2, 3, 4])
    for (const a of [1, 2])
      for (let b = -5; b <= 7; b++)
        for (let c = 1; c <= 9; c++)
          for (let x = 3; x <= 9; x++) {
            const value = k * (a * x + b);
            const d = value - c * x;
            if (b && d && c !== k * a && value > 5 && value < 49 && Math.abs(d) < 25 && value !== x)
              list.push({ k, a, b, c, d, x, value });
          }
  return (i: number) => list[(i * 499 + 31) % list.length];
})();

const equidistance = rotate(
  (i) => {
    const { a, b, c, d, x, value } = lengths(i + 150);
    const [P, A, B] = at(["DEF", "PAB", "KMN", "TRS", "GHJ"], i);
    const unit = at(UNITS, i);
    return q(
      `Point ${P} is on the perpendicular bisector of segment ${A}${B}. ${P}${A} = ${linear(a, b, "y")} ${unit} and ${P}${B} = ${linear(c, d, "y")} ${unit}. Find y and the length ${P}${A}.`,
      [
        ["y", x],
        [`Length of ${P}${A} (${unit})`, value],
      ],
      "Each point on the perpendicular bisector is at equal distances from the ends of the segment.",
    );
  },
  (i) => {
    const { k, a, b, c, d, x, value } = grouped(i);
    return q(
      `Line m is the perpendicular bisector of segment ST. Point W is on line m. WS = ${linearInk(k, a, b)} cm and WT = ${linear(c, d)} cm. Find x and the length WT.`,
      [
        ["x", x],
        ["Length of WT (cm)", value],
      ],
      "Set the two distances equal. Use the Distributive Property first.",
    );
  },
  (i) => {
    const { a, b, c, d, x, value } = lengths(i + 190);
    return q(
      `O is the circumcenter of triangle ABC. OA = ${linear(a, b)} cm and OC = ${linear(c, d)} cm. Find x and the length OB.`,
      [
        ["x", x],
        ["Length of OB (cm)", value],
      ],
      "O is on the perpendicular bisector of each side. Compare its distances from the three vertices.",
    );
  },
  (i) => {
    const p = lengths(i + 230);
    const r = lengths(i + 270);
    return q(
      `Points C and D are on the perpendicular bisector of segment AB. CA = ${linear(p.a, p.b)} m and CB = ${linear(p.c, p.d)} m. DA = ${linear(r.a, r.b, "n")} m and DB = ${linear(r.c, r.d, "n")} m. Find the lengths CA and DB.`,
      [
        ["Length of CA (m)", p.value],
        ["Length of DB (m)", r.value],
      ],
      "Write one equation for point C and one equation for point D. Do not mix the two points.",
    );
  },
);

// ---------- 518: inradius ----------

const inradius = rotate(
  (i) => {
    const { a, b, c, d, x, value } = distances(i);
    const [N, J, K, L] = at(["NJKL", "IABC", "TPQR", "MDEF"], i);
    return q(
      `${N} is the incenter of triangle ${J}${K}${L}. The perpendicular distances from ${N} to ${J}${K} and ${K}${L} are ${linear(a, b, "n")} cm and ${linear(c, d, "n")} cm. Find n and the perpendicular distance from ${N} to ${J}${L}.`,
      [
        ["n", x],
        [`Perpendicular distance from ${N} to ${J}${L} (cm)`, value],
      ],
      "The incenter has equal perpendicular distances to the three sides.",
    );
  },
  (i) => {
    const { a, b, c, d, x, value } = distances(i + 30);
    const far = value + 4 + (i % 6);
    return q(
      `I is the incenter of triangle ABC. D, E and F are the feet of the perpendiculars from I to the sides. ID = ${linear(a, b)} m and IF = ${linear(c, d)} m. The distance from I to vertex A is ${far} m. Find x and the inradius.`,
      [
        ["x", x],
        ["Inradius (m)", value],
      ],
      "Decide which of the given lengths are perpendicular distances to sides. The inradius is one of these distances.",
    );
  },
  (i) => {
    const { k, a, b, c, d, x, value } = grouped(i + 40);
    return q(
      `A circle with center I touches the three sides of triangle PQR. I is the incenter. The perpendicular distance from I to PQ is ${linearInk(k, a, b)} cm. The perpendicular distance from I to QR is ${linear(c, d)} cm. Find x and the radius of the circle.`,
      [
        ["x", x],
        ["Radius of the circle (cm)", value],
      ],
      "The radius goes from I to a side and makes a right angle with the side. Write an equation with the two distances.",
    );
  },
  (i) => {
    const { a, b, c, d, value } = distances(i + 70);
    const m = 2 + (i % 3);
    const y = 2 + ((i * 3) % 7);
    const n = value - m * y;
    return q(
      `S is the incenter of triangle GHK. The perpendicular distances from S to the sides are ${linear(a, b)} ft, ${linear(c, d)} ft and ${linear(m, n, "y")} ft. Find the inradius. Then find y.`,
      [
        ["Inradius (ft)", value],
        ["y", y],
      ],
      "Start with the two expressions that have the same variable. Then use the inradius for the third distance.",
    );
  },
);

// ---------- 519: equal angles ----------

/** The half is ax + b and the whole is cx + d. */
const halfWhole = (() => {
  const list: { a: number; b: number; c: number; d: number; x: number; half: number }[] = [];
  for (let x = 5; x <= 14; x++)
    for (let a = 1; a <= 5; a++)
      for (let b = -9; b <= 15; b++)
        for (let c = 2; c <= 9; c++) {
          const half = a * x + b;
          const d = 2 * half - c * x;
          if (b && d && c !== 2 * a && Math.abs(d) < 25 && half > 17 && half < 80)
            list.push({ a, b, c, d, x, half });
        }
  return (i: number) => list[(i * 1511 + 5) % list.length];
})();
const wholeAngle = rotate(
  (i) => {
    const { a, b, c, d, x, value } = halfAngles(i);
    const [A, B, C, D] = at(["ABCD", "XYZW", "PQRS", "JKLM"], i);
    return q(
      `Ray ${B}${D} bisects ∠${A}${B}${C}. ∠${A}${B}${D} measures ${angleOf(a, b)} and ∠${D}${B}${C} measures ${angleOf(c, d)}. Find x and the measure of ∠${A}${B}${C}.`,
      [
        ["x", x],
        [`Measure of ∠${A}${B}${C} (degrees)`, 2 * value],
      ],
      "The bisector makes two equal angles. The whole angle is the sum of the two parts.",
    );
  },
  (i) => {
    const { a, b, c, d, x, half } = halfWhole(i);
    return q(
      `Ray EG bisects ∠DEF. ∠DEG measures ${angleOf(a, b, "n")}. The whole angle ∠DEF measures ${angleOf(c, d, "n")}. Find n and the measure of ∠DEF.`,
      [
        ["n", x],
        ["Measure of ∠DEF (degrees)", 2 * half],
      ],
      "Compare one part with the whole angle. How many equal parts make the whole angle?",
    );
  },
  (i) => {
    const { a, b, c, d, x, value } = halfAngles(i + 80);
    const thing = at(
      ["A crease in paper", "A brace in a frame", "A laser line", "A path in a park"],
      i,
    );
    return q(
      `${thing} bisects an angle. The two parts measure ${angleOf(a, b, "t")} and ${angleOf(c, d, "t")}. Find t, the measure of one part and the measure of the whole angle.`,
      [
        ["t", x],
        ["Measure of one part (degrees)", value],
        ["Measure of the whole angle (degrees)", 2 * value],
      ],
      "Set the two parts equal and solve the equation. Then put the value into one of the expressions.",
    );
  },
);

// ---------- 520 and 521: incenter ----------

/** The half angle at A, and an even angle at B, so that each angle of the figure is a whole number. */
const incenterParts = (i: number) => {
  const half = halfAngles(i);
  const B = 2 * (12 + ((i * 7) % Math.min(37, 72 - half.value)));
  return { ...half, B, C: 180 - 2 * half.value - B };
};
const incenterAngles = rotate(
  (i) => {
    const { a, b, c, d, x, value, B, C } = incenterParts(i + 240);
    const [P, Q, R] = at(TRIANGLES, i).split("");
    return q(
      `I is the incenter of triangle ${P}${Q}${R}. ∠${Q}${P}I = ${angleOf(a, b)}, ∠I${P}${R} = ${angleOf(c, d)} and ∠${P}${Q}${R} = ${B}°. Find x, ∠${P}${R}${Q} and ∠${P}I${Q}.`,
      [
        ["x", x],
        [`Measure of ∠${P}${R}${Q} (degrees)`, C],
        [`Measure of ∠${P}I${Q} (degrees)`, 180 - value - B / 2],
      ],
      `The lines from I to the vertices bisect the angles of the triangle. Find x first. Then use the angle sum of △${P}${Q}${R} and of △${P}I${Q}.`,
    );
  },
  (i) => {
    const { a, b, c, d, x, B, C } = incenterParts(i + 290);
    const [camera, view] = at(
      [
        ["A camera", "turns from corner B to corner C"],
        ["A lifeguard", "turns from corner B to corner C"],
        ["A spotlight", "covers the region between corners B and C"],
      ],
      i,
    );
    return q(
      `Three streets make triangle ABC. ${camera} is at the incenter I. It ${view}. The line AI makes the angles ${angleOf(a, b, "n")} and ${angleOf(c, d, "n")} with the streets at corner A. The angle at corner B is ${B}°. Find n, the angle ICB and the angle BIC.`,
      [
        ["n", x],
        ["Angle ICB (degrees)", C / 2],
        ["Angle BIC (degrees)", 180 - (B + C) / 2],
      ],
      "Lines from the incenter to the corners bisect the angles of the triangle. Find the angle at corner C first. Then use triangle BIC.",
    );
  },
);
const incenterUse = rotate((i) => {
  const { a, b, c, d, x, value } = distances(i + 100);
  const [place, edge, object] = at(
    [
      ["park", "path", "lamp"],
      ["field", "fence", "water tap"],
      ["courtyard", "wall", "fountain"],
      ["garden", "hedge", "statue"],
    ],
    i,
  );
  return q(
    `A ${place} is a triangle. A ${object} is at the incenter. Its shortest distances to the first ${edge} and the second ${edge} are (${linear(a, b)}) m and (${linear(c, d)}) m. A straight cable goes from the ${object} to each of the three sides, along the shortest line. Find x, the distance to the third ${edge} and the total length of the three cables.`,
    [
      ["x", x],
      [`Distance to the third ${edge} (m)`, value],
      ["Total length of the three cables (m)", 3 * value],
    ],
    "The shortest line to a side is perpendicular to it. Use the property of the incenter.",
  );
});

const angleBisectorUse = rotate(
  (i) => {
    const { a, b, c, d, x, value } = halfAngles(i + 160);
    const r = distances(i + 170);
    return q(
      `I is the incenter of triangle ABC. ∠BAI measures ${angleOf(a, b)} and ∠IAC measures ${angleOf(c, d)}. The perpendicular distances from I to AB and AC are ${linear(r.a, r.b, "y")} cm and ${linear(r.c, r.d, "y")} cm. Find x, ∠BAC, y and the perpendicular distance from I to AC.`,
      [
        ["x", x],
        ["Measure of ∠BAC (degrees)", 2 * value],
        ["y", r.x],
        ["Perpendicular distance from I to AC (cm)", r.value],
      ],
      "AI bisects ∠BAC. A point on an angle bisector has equal perpendicular distances to the two sides.",
    );
  },
  (i) => {
    const { a, b, c, d, x, value } = distances(i + 140);
    const h = halfAngles(i + 190);
    return q(
      `Point D is on the bisector of ∠KLM. DE ⊥ LK at E, and DF ⊥ LM at F. DE = ${linear(a, b)} m and DF = ${linear(c, d)} m. ∠KLD = ${angleOf(h.a, h.b, "y")} and ∠DLM = ${angleOf(h.c, h.d, "y")}. Find x, DF and ∠KLM.`,
      [
        ["x", x],
        ["Length of DF (m)", value],
        ["Measure of ∠KLM (degrees)", 2 * h.value],
      ],
      "The Angle Bisector Theorem compares DE and DF. The bisector also makes two equal angles.",
    );
  },
  (i) => {
    const { a, b, c, d, x, value } = halfAngles(i + 200);
    const r = 6 + (i % 7);
    return q(
      `Point W is inside ∠STU. The perpendicular distance from W to line TS is ${r} in. The perpendicular distance from W to line TU is also ${r} in. ∠STW = ${angleOf(a, b, "n")} and ∠WTU = ${angleOf(c, d, "n")}. Find n, ∠WTU and ∠STU.`,
      [
        ["n", x],
        ["Measure of ∠WTU (degrees)", value],
        ["Measure of ∠STU (degrees)", 2 * value],
      ],
      "Use the converse of the Angle Bisector Theorem. Equal perpendicular distances tell you which ray TW is.",
    );
  },
);

// ---------- 522: centroid ----------

/** Vertices around a centroid. The three changes have a sum of 0 (or of extra). */
const centroidPoints = (i: number, extra: [number, number]) => {
  const g = [((i * 5) % 11) - 4, ((i * 3) % 9) - 3];
  const u = [-(2 + (i % 5)), 1 + ((i * 2) % 7)];
  const v = [4 + ((i * 3) % 8), 2 - (i % 6)];
  return [u, v, [extra[0] - u[0] - v[0], extra[1] - u[1] - v[1]]].map((w) => [
    g[0] + w[0],
    g[1] + w[1],
  ]);
};
const mean = (list: number[][], k: number) => (list[0][k] + list[1][k] + list[2][k]) / 3;
const centroid = rotate(
  (i) => {
    const p = centroidPoints(i, [0, 0]);
    const [A, B, C] = at(TRIANGLES, i);
    return q(
      `Find the centroid of the triangle with vertices ${A}${spot(p[0])}, ${B}${spot(p[1])} and ${C}${spot(p[2])}.`,
      [
        ["x-coordinate of the centroid", mean(p, 0)],
        ["y-coordinate of the centroid", mean(p, 1)],
      ],
      "Use the coordinates of all three vertices. Work with the x-coordinates first, and then with the y-coordinates.",
    );
  },
  (i) => {
    const p = centroidPoints(
      i + 4,
      at(
        [
          [1, 0],
          [0, 2],
          [2, 1],
          [1, 1],
          [-1, 2],
        ] as [number, number][],
        i,
      ),
    );
    return q(
      `△${at(TRIANGLES, i + 2)} has vertices ${p
        .map(spot)
        .join(", ")
        .replace(
          /, (\([^(]*)$/,
          " and $1",
        )}. Find its centroid. Give exact coordinates. You can enter a fraction such as −2/3.`,
      [
        ["x-coordinate of the centroid", mean(p, 0)],
        ["y-coordinate of the centroid", mean(p, 1)],
      ],
      "Find the mean of the three x-coordinates and the mean of the three y-coordinates. Keep a fraction if the division is not exact.",
    );
  },
  (i) => {
    const [w, h, t] = [9 + 3 * i, 6 + 3 * ((i * 4) % 9), 3 * (i % 4)];
    const thing = at(["metal sign", "wooden board", "glass plate", "plastic tile"], i);
    const p = [
      [0, 0],
      [w, 0],
      [t, h],
    ];
    return q(
      `A uniform triangular ${thing} has corners at ${spot(p[0])}, ${spot(p[1])} and ${spot(p[2])}. The coordinates are in centimeters. It must balance on one small support. Find the location of the support.`,
      [
        ["x-coordinate of the support (cm)", mean(p, 0)],
        ["y-coordinate of the support (cm)", mean(p, 1)],
      ],
      "A uniform triangle balances at its centroid. Use the coordinates of the three corners.",
    );
  },
  (i) => {
    let p = centroidPoints(i + 9, [0, 0]);
    const sums = (k: number) => [p[0][k] + p[1][k] + p[2][k], p[0][k] + p[1][k]];
    // Move the triangle until no sum is 0. A sum of 0 hides the error of the student.
    while ([...sums(0), ...sums(1)].includes(0)) p = p.map(([x, y]) => [x + 1, y + 1]);
    const [[sx], [sy]] = [sums(0), sums(1)];
    const wrong = i % 3;
    const work = [
      `(${num(sx)}/2, ${num(sy)}/2)`,
      `(${num(sx)}, ${num(sy)})`,
      `(${num(p[0][0] + p[1][0])}/2, ${num(p[0][1] + p[1][1])}/2)`,
    ][wrong];
    const errors = [
      "Divided by 2 and not by 3",
      "Added the coordinates but did not divide",
      "Used only two of the three vertices",
    ];
    return q(
      `A triangle has vertices A${spot(p[0])}, B${spot(p[1])} and C${spot(p[2])}. A student writes that the centroid is ${work}. Find the error of the student. Then find the correct centroid.`,
      [
        choice("Error of the student", errors[wrong], ...errors.filter((_, k) => k !== wrong)),
        ["Correct x-coordinate", mean(p, 0)],
        ["Correct y-coordinate", mean(p, 1)],
      ],
      "Find the sum of the three x-coordinates and compare it with the work of the student.",
    );
  },
);

// ---------- 523: Centroid Theorem ----------

const medianNames = ["GAMBC", "PRTSU", "QDNEF", "ZJXKL"];
const medians = rotate(
  (i) => {
    const part = 5 + i + (i % 3 === 2 ? 0.5 : 0);
    const [G, A, M, B, C] = at(medianNames, i);
    return q(
      `${G} is the centroid of triangle ${A}${B}${C}, and ${M} is the midpoint of ${B}${C}. The median ${A}${M} is ${3 * part} cm long. Find ${A}${G} and ${G}${M}.`,
      [
        [`Length of ${A}${G} (cm)`, 2 * part],
        [`Length of ${G}${M} (cm)`, part],
      ],
      "The centroid divides the median into two parts. The part next to the vertex is the longer part. Remember the ratio of the parts.",
    );
  },
  (i) => {
    const part = 4 + i + (i % 4 === 1 ? 0.5 : 0);
    const [G, A, M, B, C] = at(medianNames, i + 1);
    return q(
      `${G} is the centroid of triangle ${A}${B}${C}. ${M} is the midpoint of ${B}${C}, and ${G}${M} = ${part} m. Find ${A}${G} and the length of the median ${A}${M}.`,
      [
        [`Length of ${A}${G} (m)`, 2 * part],
        [`Length of ${A}${M} (m)`, 3 * part],
      ],
      "GM is the shorter part of a median. Compare it with the other part and with the whole median.".replace(
        "GM",
        `${G}${M}`,
      ),
    );
  },
  (i) => {
    const part = 6 + i;
    const [G, A, M, B, C] = at(medianNames, i + 2);
    return q(
      `In triangle ${A}${B}${C}, ${A}${M} is a median and ${G} is the centroid. The distance from vertex ${A} to the centroid is ${2 * part} in. Find ${G}${M} and ${A}${M}.`,
      [
        [`Length of ${G}${M} (in)`, part],
        [`Length of ${A}${M} (in)`, 3 * part],
      ],
      "Decide if the given length is the longer part, the shorter part or the whole median.",
    );
  },
  (i) => {
    const [p, r, s] = [3 + i, 4 + ((i * 4) % 13), 5 + ((i * 7) % 11)];
    return q(
      `Medians AD, BE and CF of triangle ABC meet at the centroid G. AD = ${3 * p} cm, GE = ${r} cm and CG = ${2 * s} cm. D, E and F are midpoints of the sides. Find GD, BE and GF.`,
      [
        ["Length of GD (cm)", p],
        ["Length of BE (cm)", 3 * r],
        ["Length of GF (cm)", s],
      ],
      "D, E and F are on the sides. For each median, decide if you know the whole, the long part or the short part.",
    );
  },
);

// ---------- 524: orthocenter ----------

const LINES = ["Altitude", "Median", "Perpendicular bisector"];
const LINE_LABEL = (t: string) => `Name of ${t}`;
const lineField = (t: string, k: number) =>
  choice(LINE_LABEL(t), LINES[k], ...LINES.filter((_, n) => n !== k));
/**
 * [b, c, h, m]: A(0, 0), B(b, 0), C(c, h), and the altitude from A is y = mx, with m = (b − c)/h.
 */
const slantedTriangles = [
  [10, 4, 6, 1],
  [6, -2, 4, 2],
  [9, 3, 3, 2],
  [12, 4, 8, 1],
  [5, 8, 3, -1],
  [11, 3, 8, 1],
  [7, -1, 4, 2],
  [10, 6, 2, 2],
  [6, 0, 3, 2],
  [8, 12, 4, -1],
  [14, 6, 8, 1],
  [9, 0, 9, 1],
  [15, 5, 10, 1],
  [6, 10, 2, -2],
  [16, 6, 10, 1],
  [8, -4, 6, 2],
  [8, 0, 4, 2],
  [12, 5, 7, 1],
  [9, -3, 4, 3],
  [12, 0, 4, 3],
];
const PLACES = ["Inside the triangle", "Outside the triangle", "At a vertex of the triangle"];
const orthocenter = rotate(
  (i) => {
    const { A, B, C, O } = corner(i, at(HALF_LEGS, i + 2));
    const order = [
      [A, B, C],
      [B, A, C],
      [C, B, A],
    ][i % 3];
    const right = "ABC"[order.indexOf(A)];
    const [endB, endC] = ["ABC"[order.indexOf(B)], "ABC"[order.indexOf(C)]];
    const kind = (i + Math.floor(i / 3)) % 3;
    const side = [right, endB].sort().join("");
    const item = [
      `the line through ${endC} on x = ${num(A[0])}`,
      `the segment from ${endC} to ${spot([O[0], A[1]])}`,
      `the line x = ${num(O[0])}`,
    ][kind];
    return q(
      `A triangle has vertices A${spot(order[0])}, B${spot(order[1])} and C${spot(order[2])}. Find its orthocenter. Then compare the special lines of this triangle. For side ${side}, decide the name of ${item}.`,
      [
        ["x-coordinate of the orthocenter", A[0]],
        ["y-coordinate of the orthocenter", A[1]],
        choice(
          `For side ${side}, this line or segment is`,
          ["An altitude", "A median", "A perpendicular bisector"][kind],
          ...["An altitude", "A median", "A perpendicular bisector"].filter((_, n) => n !== kind),
        ),
      ],
      "Look for a horizontal side and a vertical side. Find the altitude to each of these sides. For the name, ask: does the line go through a vertex, through a midpoint, and at a right angle?",
    );
  },
  (i) => {
    const [b, c, h, m] = at(slantedTriangles, i);
    const [x, y] = at(OFFSETS, i + 3);
    const H = [x + c, y + m * c];
    const place = c === 0 ? 2 : c > 0 && c < b && m * c < h ? 0 : 1;
    return q(
      `Triangle ABC has vertices A${spot([x, y])}, B${spot([x + b, y])} and C${spot([x + c, y + h])}. The altitude from A is on the line y = ${linear(m, y - m * x)}. Find the perpendicular bisector of AB and the altitude from C. Then find the orthocenter and decide its position.`,
      [
        ["Perpendicular bisector of AB: x =", x + b / 2],
        ["Altitude from C: x =", H[0]],
        ["y-coordinate of the orthocenter", H[1]],
        choice(
          "Position of the orthocenter",
          PLACES[place],
          ...PLACES.filter((_, k) => k !== place),
        ),
      ],
      "AB is horizontal, so the perpendicular bisector and the altitude from C are vertical. The orthocenter is on the two altitudes. Make a sketch to see its position.",
    );
  },
  (i) => {
    const [b0, c0, h] = at(slantedTriangles, i + 7);
    const b = b0 % 2 ? b0 + 1 : b0;
    const c = c0 === b / 2 ? c0 + 1 : c0;
    const [x, y] = at(OFFSETS, i + 5);
    const mid = x + b / 2;
    const flip = i % 2 === 1;
    const place = (s: number, t: number) => spot(flip ? [t, s] : [s, t]);
    const [axis] = flip ? ["y"] : ["x"];
    const first = i % 3;
    const second = (first + 1 + (Math.floor(i / 3) % 2)) % 3;
    const item = (k: number) =>
      [
        `the line ${axis} = ${num(x + c)}`,
        `the segment from R to ${place(mid, y)}`,
        `the line ${axis} = ${num(mid)}`,
      ][k];
    return q(
      `Triangle PQR has vertices P${place(x, y)}, Q${place(x + b, y)} and R${place(x + c, y + h)}. Compare three special lines for side PQ: the altitude from R, the median from R and the perpendicular bisector of PQ. First find two of these lines. Then name line 1, which is ${item(first)}, and line 2, which is ${item(second)}.`,
      [
        [`Altitude from R: ${axis} =`, x + c],
        [`Perpendicular bisector of PQ: ${axis} =`, mid],
        lineField("line 1", first),
        lineField("line 2", second),
      ],
      "An altitude starts at a vertex and is perpendicular to the opposite side. A median goes to a midpoint. A perpendicular bisector goes through a midpoint at a right angle.",
    );
  },
);

const ID = "math.us-hs.skill.";
export const b43: SkillQuestions[] = [
  { id: `${ID}write-two-column-paragraph-and-flow-proofs-to-prove-triangle-2`, make: includedSide },
  {
    id: `${ID}prove-triangle-congruence-with-the-aas-theorem`,
    make: otherSide,
  },
  { id: `${ID}apply-the-leg-leg-ll-hypotenuse-angle-ha-leg-angle-la-and-hy`, make: rightTriangles },
  { id: `${ID}write-two-column-proofs-and-paragraph-proofs-for-right-trian`, make: rightProof },
  { id: `${ID}solve-for-unknown-variables-using-properties-of-isosceles-an`, make: isosceles },
  { id: `${ID}write-two-column-proofs-using-the-isosceles-triangle-theorem`, make: isoscelesProof },
  { id: `${ID}position-and-label-triangles-on-the-coordinate-plane-using-g`, make: positions },
  {
    id: `${ID}write-coordinate-proofs-for-geometric-statements-about-trian`,
    make: coordinateProofs,
  },
  {
    id: `${ID}apply-properties-of-circumcenters-and-perpendicular-bisector`,
    make: circumcenterUse,
  },
  { id: `${ID}find-coordinates-of-the-circumcenter`, make: circumcenter },
  {
    id: `${ID}find-measures-of-segments-and-angles-using-perpendicular-bis`,
    make: bisectorMeasures,
  },
  { id: `${ID}perpendicular-bisector-equidistance`, make: equidistance },
  { id: `${ID}find-the-inradius-from-equal-perpendicular-distances`, make: inradius },
  { id: `${ID}solve-an-equal-angle-equation-and-find-the-whole-angle`, make: wholeAngle },
  { id: `${ID}solve-real-world-problems-involving-angle-bisectors-and-the`, make: incenterUse },
  {
    id: `${ID}use-the-angle-bisector-theorem-to-find-angle-and-segment-mea`,
    make: angleBisectorUse,
  },
  { id: `${ID}find-angles-at-the-incenter-of-a-triangle`, make: incenterAngles },
  { id: `${ID}find-coordinates-of-the-centroid`, make: centroid },
  { id: `${ID}find-lengths-of-medians-using-the-centroid-theorem`, make: medians },
  { id: `${ID}find-the-coordinates-of-the-orthocenter-and-compare-medians`, make: orthocenter },
];
