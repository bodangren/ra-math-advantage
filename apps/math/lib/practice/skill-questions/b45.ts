import { q, round, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Point = [x: number, y: number];

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
/** Some cases of a question set that has n cases. They keep the order 0, 1, 2 for i. */
const only = (make: (seed: number) => Question, n: number, ...cases: number[]) =>
  cases.map((c) => (i: number) => make(n * i + c));
const num = (x: number) => String(x).replace("-", "−");
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const ratio = (top: number, bottom: number) => {
  const g = gcd(top, bottom);
  return bottom === g ? num(top / g) : `${num(top / g)}/${bottom / g}`;
};
const point = ([x, y]: Point) => `(${num(x)}, ${num(y)})`;
/** An expression such as 3x − 2. */
const linear = (a: number, b: number) =>
  `${a === 1 ? "" : a}x${b === 0 ? "" : ` ${b < 0 ? "−" : "+"} ${Math.abs(b)}`}`;
/** A choice from a fixed list. The list does not depend on the answer. */
const pick = (label: string, options: string[], correct: string): Field => [
  label,
  correct,
  options,
];
/** Puts the correct option at a place that depends on i. */
const spread = (label: string, i: number, correct: string, ...others: string[]): Field => {
  const options = [...others];
  options.splice(i % (others.length + 1), 0, correct);
  return [label, correct, options];
};
const FRACTION_NOTE = "You can enter a fraction such as 3/4.";
const HUNDREDTH = "to the nearest hundredth";

const QUADS = ["ABCD", "JKLM", "PQRS", "WXYZ", "EFGH", "RSTU"];
const TRIANGLES = [
  ["ABC", "DEF"],
  ["PQR", "XYZ"],
  ["JKL", "RST"],
  ["LMN", "UVW"],
  ["FGH", "STU"],
];
const UNITS = ["cm", "in", "m", "ft"];
/** Lengths of figure 1 to lengths of figure 2, in lowest terms. */
const SCALES: [number, number][] = [
  [2, 3],
  [3, 2],
  [4, 5],
  [5, 3],
  [3, 4],
  [2, 5],
  [5, 4],
  [3, 7],
  [4, 3],
  [5, 2],
  [6, 5],
  [3, 5],
  [7, 4],
];
/** Three different side lengths of a triangle, in increasing order. */
const SHAPES: [number, number, number][] = [
  [2, 3, 4],
  [4, 5, 6],
  [3, 5, 7],
  [5, 6, 9],
  [4, 6, 7],
  [3, 7, 8],
  [5, 7, 8],
];
/** Legs and hypotenuse of right triangles. */
const RIGHT: [number, number, number][] = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [6, 8, 10],
  [20, 21, 29],
  [9, 12, 15],
  [9, 40, 41],
  [12, 16, 20],
  [10, 24, 26],
  [12, 35, 37],
  [15, 20, 25],
];

// ---------- Proofs with missing parts ----------

/** One step: statement, reason and wrong statements for a blank. */
type Step = [statement: string, reason: string, ...wrong: string[]];
/** A blank such as "r3" is the reason of step 3. A blank such as "s4" is the statement of step 4. */
type Blank = `${"r" | "s"}${number}`;
const proof = (
  given: string,
  prove: string,
  steps: Step[],
  blanks: Blank[],
  i: number,
  extra: string[] = [],
) => {
  const text = steps.map(([statement, reason], k) => {
    const has = (kind: string) => blanks.includes(`${kind}${k + 1}` as Blank);
    return `${k + 1}. ${has("s") ? "[missing statement]" : statement}. Reason: ${has("r") ? "[missing reason]" : reason}.`;
  });
  const reasons = [...new Set([...steps.slice(1).map((s) => s[1]), ...extra])];
  // The set of blanks can repeat after three or four values of i. The place of the answer must not repeat with it.
  const turn = i + Math.floor(i / 4);
  const fields = blanks.map((blank, j): Field => {
    const n = Number(blank.slice(1));
    const [statement, reason, ...wrong] = steps[n - 1];
    if (blank[0] === "s") return spread(`Statement of step ${n}`, turn + j, statement, ...wrong);
    const others = reasons.filter((r) => r !== reason);
    const start = (i + 2 * j) % others.length;
    const wrongReasons = [0, 1, 2].map((k) => others[(start + k) % others.length]);
    return spread(`Reason for step ${n}`, turn + 2 * j + 1, reason, ...wrongReasons);
  });
  return {
    text: `Given: ${given}.\nProve: ${prove}.\n${text.join("\n")}`,
    fields,
  };
};
const SIDES_RATIO = "Corresponding sides of similar triangles are proportional";
const SAME_ANGLES = "Corresponding angles of similar triangles are congruent";
const PARTS = "Corresponding parts of congruent triangles are congruent";
const REFLEXIVE = "Reflexive Property of Congruence";
const ALTERNATE = "Alternate interior angles are congruent when lines are parallel";
const BISECTOR = "Definition of angle bisector";
const AA = "AA similarity";
const SAS = "SAS similarity";
const SSS = "SSS similarity";

// ---------- 543: rhombi and squares ----------

const halfAngles = [29, 34, 57, 23, 61, 38, 52, 19, 66, 41, 27, 72];
const squareSides = [7, 5, 12, 9, 11, 6, 15, 8, 14, 13, 18, 20];

const rhombiAndSquares = rotate(
  (i) => {
    const [A, B, C, D] = at(QUADS, i);
    const t = at(halfAngles, i) + Math.floor(i / 12);
    const angles: Field[] = [
      [`Measure of ∠${B}${A}${C} (degrees)`, t],
      [`Measure of ∠${B}${A}${D} (degrees)`, 2 * t],
      [`Measure of ∠${A}${B}${C} (degrees)`, 180 - 2 * t],
      [`Measure of ∠${A}${B}${D} (degrees)`, 90 - t],
    ];
    const known = [0, 2, 3, 1][i % 4];
    return q(
      `${A}${B}${C}${D} is a rhombus. Diagonals ${A}${C} and ${B}${D} are drawn. ${angles[known][0].replace("Measure of ", "").replace(" (degrees)", "")} measures ${angles[known][1]}°. Find the other three angle measures.`,
      angles.filter((_, k) => k !== known),
      "Each diagonal of a rhombus bisects two opposite angles. Consecutive angles of a parallelogram add to 180°.",
    );
  },
  (i) => {
    const [A, B, C, D] = at(QUADS, i + 1);
    const s = at(squareSides, i) + 15 * Math.floor(i / 12);
    const unit = at(UNITS, i);
    return q(
      `The perimeter of square ${A}${B}${C}${D} is ${4 * s} ${unit}. Diagonal ${A}${C} divides the square into two right triangles. Find these measures.`,
      [
        [`Side length ${A}${B} (${unit})`, s],
        [`Measure of ∠${B}${A}${C} (degrees)`, 45],
        [`Diagonal length ${A}${C} (${unit}, ${HUNDREDTH})`, round(s * Math.SQRT2)],
      ],
      "All four sides of a square are congruent. The diagonal is the hypotenuse of a right triangle with two sides of the square.",
    );
  },
  (i) => {
    const [A, B, C, D] = at(QUADS, i + 2);
    const [a, b, c] = at(RIGHT, i).map((n) => n * (1 + Math.floor(i / 12)));
    const unit = at(UNITS, i + 1);
    return q(
      `The diagonals of rhombus ${A}${B}${C}${D} are ${A}${C} = ${2 * b} ${unit} and ${B}${D} = ${2 * a} ${unit}. They meet at V. Find these measures.`,
      [
        [`Measure of ∠${A}V${B} (degrees)`, 90],
        [`Side length ${A}${B} (${unit})`, c],
        [`Perimeter of the rhombus (${unit})`, 4 * c],
      ],
      "The diagonals of a rhombus bisect each other at right angles. Draw one of the four right triangles.",
    );
  },
  (i) => {
    const [A, B, C, D] = at(QUADS, i + 3);
    const h = at(squareSides, i + 5) + 2 + 15 * Math.floor(i / 12);
    const unit = at(UNITS, i + 2);
    return q(
      `The diagonals of square ${A}${B}${C}${D} meet at V. ${A}V = ${h} ${unit}. Find these measures.`,
      [
        [`Length of ${B}${D} (${unit})`, 2 * h],
        [`Measure of ∠V${A}${B} (degrees)`, 45],
        [`Side length ${A}${B} (${unit}, ${HUNDREDTH})`, round(h * Math.SQRT2)],
      ],
      "The diagonals of a square are congruent and perpendicular. They bisect each other. Use right triangle A-V-B with the letters of your square.".replace(
        "A-V-B",
        `${A}V${B}`,
      ),
    );
  },
  (i) => {
    const [A, B, C, D] = at(QUADS, i + 4);
    const [a, b, c] = at(RIGHT, i + 3).map((n) => n * (1 + Math.floor(i / 12)));
    const [known, other] = i % 2 ? [b, a] : [a, b];
    const unit = at(UNITS, i + 3);
    return q(
      `The perimeter of rhombus ${A}${B}${C}${D} is ${4 * c} ${unit}. Diagonal ${A}${C} is ${2 * known} ${unit} long. Find these lengths.`,
      [
        [`Side length ${A}${B} (${unit})`, c],
        [`Length of the other diagonal ${B}${D} (${unit})`, 2 * other],
      ],
      "Find the side first. Then use a right triangle. Its hypotenuse is a side and its legs are half of each diagonal.",
    );
  },
);

// ---------- 544: classify and prove ----------

const PARALLELOGRAMS = [
  "Square",
  "Rhombus, but not a square",
  "Rectangle, but not a square",
  "Not a rhombus and not a rectangle",
];
const sideVectors: Point[] = [
  [3, 1],
  [4, 2],
  [1, 5],
  [5, 2],
  [2, 3],
  [6, 2],
  [1, 4],
  [5, 3],
  [2, 6],
  [4, 3],
  [2, 1],
  [3, 5],
  [6, 1],
  [2, 5],
  [4, 1],
];
/** [a, c, x, value]: the expressions ax + b and cx + d are both equal to the value. */
const equalPairs: [number, number, number, number][] = [
  [5, 2, 6, 24],
  [4, 0, 17, 90],
  [6, 4, 7, 38],
  [3, 7, 5, 32],
  [2, 5, 9, 41],
  [7, 0, 12, 90],
  [3, 5, 8, 34],
  [8, 3, 4, 27],
  [4, 9, 3, 19],
  [5, 0, 14, 90],
  [2, 7, 6, 53],
  [4, 6, 11, 58],
  [7, 3, 5, 31],
  [3, 0, 26, 90],
  [9, 5, 4, 29],
];
const RHOMBUS_FACTS = [
  "Congruent adjacent sides",
  "Perpendicular diagonals",
  "A diagonal that bisects opposite angles",
  "Congruent diagonals",
];
const PROVES = ["Rectangle", "Rhombus", "No more than a parallelogram"];
/** Pairs of facts. Facts 0 and 1 prove a rectangle, 2 to 4 a rhombus and 5 to 7 nothing more. */
const factPairs = [
  [0, 2],
  [5, 1],
  [3, 6],
  [4, 1],
  [7, 0],
  [2, 5],
  [1, 3],
  [6, 7],
  [1, 0],
  [2, 4],
  [0, 4],
  [6, 0],
  [7, 4],
  [2, 1],
  [5, 6],
];
const quadProof = (i: number) => {
  const [A, B, C, D] = at(QUADS, i + 2);
  const whole = `${A}${B}${C}${D}`;
  const set = Math.floor(i / 5) % 3;
  const adjacent = "A parallelogram with congruent adjacent sides is a rhombus";
  const extra = ["Definition of midpoint", "Opposite angles of a parallelogram are congruent"];
  const cases: (() => ReturnType<typeof proof>)[] = [
    () =>
      proof(
        `${whole} is a parallelogram, ${A}${C} ⊥ ${B}${D}, and the diagonals meet at V`,
        `${whole} is a rhombus`,
        [
          [`${whole} is a parallelogram and ${A}${C} ⊥ ${B}${D}`, "Given"],
          [
            `${A}V ≅ ${C}V`,
            "The diagonals of a parallelogram bisect each other",
            `${A}V ≅ ${B}V`,
            `${A}${C} ≅ ${B}${D}`,
            `${A}${B} ≅ ${A}${D}`,
          ],
          [`∠${A}V${B} ≅ ∠${C}V${B}`, "Perpendicular lines form congruent right angles"],
          [`${B}V ≅ ${B}V`, REFLEXIVE, `${B}V ≅ ${D}V`, `${A}V ≅ ${B}V`, `${A}${B} ≅ ${C}${D}`],
          [
            `△${A}V${B} ≅ △${C}V${B}`,
            "SAS congruence",
            `△${A}V${B} ≅ △${C}V${D}`,
            `△${A}V${B} ≅ △${B}V${C}`,
            `△${A}${B}${C} ≅ △${C}${D}${A}`,
          ],
          [`${A}${B} ≅ ${C}${B}`, PARTS],
          [`${whole} is a rhombus`, adjacent],
        ],
        (
          [
            ["r2", "s4", "r5"],
            ["s2", "r3", "r7"],
            ["r4", "s5", "r6"],
          ] as Blank[][]
        )[set],
        i,
        ["SSS congruence"],
      ),
    () =>
      proof(
        `${whole} is a rhombus with diagonal ${A}${C}`,
        `${A}${C} bisects ∠${B}${A}${D}`,
        [
          [`${whole} is a rhombus`, "Given"],
          [
            `${A}${B} ≅ ${A}${D} and ${C}${B} ≅ ${C}${D}`,
            "All sides of a rhombus are congruent",
            `${A}${B} ≅ ${A}${C} and ${C}${B} ≅ ${C}${A}`,
            `${A}${C} ≅ ${B}${D} and ${A}${B} ≅ ${A}${D}`,
          ],
          [`${A}${C} ≅ ${A}${C}`, REFLEXIVE, `${A}${C} ≅ ${B}${D}`, `${A}${B} ≅ ${A}${C}`],
          [
            `△${A}${B}${C} ≅ △${A}${D}${C}`,
            "SSS congruence",
            `△${A}${B}${C} ≅ △${D}${A}${C}`,
            `△${A}${B}${C} ≅ △${D}${C}${A}`,
          ],
          [`∠${B}${A}${C} ≅ ∠${D}${A}${C}`, PARTS],
          [`${A}${C} bisects ∠${B}${A}${D}`, BISECTOR],
        ],
        (
          [
            ["r2", "s3", "r4"],
            ["s4", "r5", "r6"],
            ["s2", "r3", "r5"],
          ] as Blank[][]
        )[set],
        i,
        ["SAS congruence", ALTERNATE],
      ),
    () =>
      proof(
        `${whole} is a parallelogram, ${A}${C} ≅ ${B}${D} and ${A}${C} ⊥ ${B}${D}`,
        `${whole} is a square`,
        [
          [`${A}${C} ≅ ${B}${D} and ${A}${C} ⊥ ${B}${D}`, "Given"],
          [
            `${whole} is a rectangle`,
            "A parallelogram with congruent diagonals is a rectangle",
            `${whole} is a rhombus`,
            `${whole} is a square`,
          ],
          [
            `${whole} is a rhombus`,
            "A parallelogram with perpendicular diagonals is a rhombus",
            `${whole} is a rectangle`,
            `${whole} is a square`,
          ],
          [`∠${A}${B}${C} is a right angle`, "All angles of a rectangle are right angles"],
          [
            `${A}${B} ≅ ${B}${C}`,
            "All sides of a rhombus are congruent",
            `${A}${B} ≅ ${A}${C}`,
            `${B}${C} ≅ ${B}${D}`,
          ],
          [`${whole} is a square`, "Definition of a square"],
        ],
        (
          [
            ["r2", "s3", "r5"],
            ["s2", "r3", "r4"],
            ["r2", "s5", "r6"],
          ] as Blank[][]
        )[set],
        i,
        extra,
      ),
    () =>
      proof(
        `${whole} is a parallelogram and ${A}${C} bisects ∠${B}${A}${D}`,
        `${whole} is a rhombus`,
        [
          [`${whole} is a parallelogram and ${A}${C} bisects ∠${B}${A}${D}`, "Given"],
          [
            `∠${B}${A}${C} ≅ ∠${D}${A}${C}`,
            BISECTOR,
            `∠${A}${B}${C} ≅ ∠${B}${A}${D}`,
            `∠${B}${A}${C} ≅ ∠${A}${B}${C}`,
          ],
          [
            `∠${D}${A}${C} ≅ ∠${B}${C}${A}`,
            ALTERNATE,
            `∠${D}${A}${C} ≅ ∠${A}${B}${C}`,
            `∠${D}${A}${C} ≅ ∠${B}${A}${D}`,
          ],
          [
            `∠${B}${A}${C} ≅ ∠${B}${C}${A}`,
            "Transitive Property of Congruence",
            `∠${B}${A}${C} ≅ ∠${A}${B}${C}`,
            `∠${A}${B}${C} ≅ ∠${B}${C}${A}`,
          ],
          [`${A}${B} ≅ ${C}${B}`, "Converse of the Isosceles Triangle Theorem"],
          [`${whole} is a rhombus`, adjacent],
        ],
        (
          [
            ["r2", "r3", "s4"],
            ["s3", "r4", "r5"],
            ["s2", "r5", "r6"],
          ] as Blank[][]
        )[set],
        i,
        ["SAS congruence"],
      ),
    () =>
      proof(
        `${whole} is a parallelogram with ${A}${B} ≅ ${B}${C} and ∠${A}${B}${C} is a right angle`,
        `${whole} is a square`,
        [
          [`${A}${B} ≅ ${B}${C} and ∠${A}${B}${C} is a right angle`, "Given"],
          [
            `${A}${B} ≅ ${C}${D} and ${B}${C} ≅ ${D}${A}`,
            "Opposite sides of a parallelogram are congruent",
            `${A}${B} ≅ ${A}${C} and ${B}${C} ≅ ${B}${D}`,
            `${A}${B} ≅ ${B}${D} and ${C}${D} ≅ ${A}${C}`,
          ],
          [`${A}${B} ≅ ${B}${C} ≅ ${C}${D} ≅ ${D}${A}`, "Transitive Property of Congruence"],
          [
            `${whole} is a rectangle`,
            "A parallelogram with one right angle is a rectangle",
            `${whole} is a rhombus`,
            `${whole} is a square`,
          ],
          [
            `All four angles of ${whole} are right angles`,
            "All angles of a rectangle are right angles",
          ],
          [`${whole} is a square`, "Definition of a square"],
        ],
        (
          [
            ["r2", "s4", "r6"],
            ["s2", "r3", "r5"],
            ["r2", "r3", "r4"],
          ] as Blank[][]
        )[set],
        i,
        extra,
      ),
  ];
  return cases[i % 5]();
};

const classifyAndProve = rotate(
  (i) => {
    const [A, B, C, D] = at(QUADS, i);
    const [a, b] = at(sideVectors, i);
    const kind = i % 4;
    const [c, d]: Point = (
      [
        [-b, a],
        [b, a],
        [-2 * b, 2 * a],
        [b, a + 2],
      ] as Point[]
    )[kind];
    const start: Point = [(i % 5) - 3, ((i * 2) % 7) - 4];
    const next: Point = [start[0] + a, start[1] + b];
    const far: Point = [next[0] + c, next[1] + d];
    const last: Point = [start[0] + c, start[1] + d];
    return q(
      `Parallelogram ${A}${B}${C}${D} has the vertices ${A}${point(start)}, ${B}${point(next)}, ${C}${point(far)} and ${D}${point(last)}. Use lengths and slopes to classify it. ${FRACTION_NOTE}`,
      [
        [`(${A}${B})², the square of the length`, a * a + b * b],
        [`(${B}${C})², the square of the length`, c * c + d * d],
        [`Slope of ${A}${B}`, b / a],
        [`Slope of ${B}${C}`, d / c],
        pick(`Most exact description of ${A}${B}${C}${D}`, PARALLELOGRAMS, PARALLELOGRAMS[kind]),
      ],
      "Compare two adjacent sides. Equal lengths show a rhombus. Slopes with a product of −1 show a right angle.",
    );
  },
  (i) => {
    const [A, B, C, D] = at(QUADS, i + 1);
    const [a, c, x, value] = at(equalPairs, i);
    const kind = i % 4;
    const [first, second] = [linear(a, value - a * x), linear(c, value - c * x)];
    const whole = `${A}${B}${C}${D}`;
    const [text, label] = [
      [
        `${whole} is a parallelogram. ${A}${B} = (${first}) cm and ${B}${C} = (${second}) cm. Find x so that ${whole} is a rhombus.`,
        `Length of ${A}${B} (cm)`,
      ],
      [
        `${whole} is a parallelogram. Its diagonals meet at V, and ∠${A}V${B} measures (${first})°. Find x so that ${whole} is a rhombus.`,
        `Measure of ∠${B}V${C} (degrees)`,
      ],
      [
        `${whole} is a parallelogram. ∠${B}${A}${C} measures (${first})° and ∠${D}${A}${C} measures (${second})°. Find x so that ${whole} is a rhombus.`,
        `Measure of ∠${B}${A}${D} (degrees)`,
      ],
      [
        `${whole} is a rhombus. ${A}${C} = (${first}) cm and ${B}${D} = (${second}) cm. Find x so that ${whole} is a square.`,
        `Length of ${A}${C} (cm)`,
      ],
    ][kind];
    return q(
      text,
      [
        pick("Fact that proves the new name", RHOMBUS_FACTS, RHOMBUS_FACTS[kind]),
        ["Value of x", x],
        [label, kind === 2 ? 2 * value : value],
      ],
      "Decide what the shape must have in addition to its present name. Write this fact as an equation.",
    );
  },
  (i) => {
    const [A, B, C, D] = at(QUADS, i + 3);
    const whole = `${A}${B}${C}${D}`;
    const facts = [
      `${A}${C} ≅ ${B}${D}`,
      `∠${A}${B}${C} is a right angle`,
      `${A}${C} ⊥ ${B}${D}`,
      `${A}${B} ≅ ${B}${C}`,
      `${A}${C} bisects ∠${B}${A}${D}`,
      `${A}${B} ≅ ${C}${D}`,
      `${A}${C} and ${B}${D} bisect each other`,
      `∠${A}${B}${C} ≅ ∠${C}${D}${A}`,
    ];
    const pair = at(factPairs, i);
    const [r, s] = pair.map((f) => (f < 2 ? 0 : f < 5 ? 1 : 2));
    const both = [r, s];
    const name = both.includes(0) ? (both.includes(1) ? 0 : 2) : both.includes(1) ? 1 : 3;
    return q(
      `${whole} is a parallelogram with diagonals ${A}${C} and ${B}${D}. Fact 1: ${facts[pair[0]]}. Fact 2: ${facts[pair[1]]}. Decide what each fact proves alone. Then use both facts together.`,
      [
        pick(`Fact 1 alone proves that ${whole} is a`, PROVES, PROVES[r]),
        pick(`Fact 2 alone proves that ${whole} is a`, PROVES, PROVES[s]),
        pick(
          "Most exact name that the two facts prove",
          ["Square", "Rhombus", "Rectangle", "Parallelogram"],
          ["Square", "Rhombus", "Rectangle", "Parallelogram"][name],
        ),
      ],
      "Some facts are true for each parallelogram. These facts prove nothing new. A square is a rectangle and a rhombus.",
    );
  },
  (i) => {
    const { text, fields } = quadProof(i);
    return q(
      `Complete the two-column proof.\n${text}`,
      fields,
      "Read the steps before and after each blank. Use only facts that the earlier steps give.",
    );
  },
);

// ---------- 545: kites ----------

/** Half of the bisected diagonal with the two right triangles on it. */
const kiteData: [half: number, near: number, side: number, far: number, longSide: number][] = [
  [12, 5, 13, 9, 15],
  [8, 6, 10, 15, 17],
  [24, 7, 25, 18, 30],
  [15, 8, 17, 20, 25],
  [20, 15, 25, 21, 29],
  [12, 9, 15, 16, 20],
  [24, 10, 26, 32, 40],
  [40, 9, 41, 30, 50],
  [12, 5, 13, 16, 20],
  [15, 8, 17, 36, 39],
  [24, 7, 25, 10, 26],
  [12, 5, 13, 35, 37],
  [20, 21, 29, 48, 52],
  [24, 18, 30, 32, 40],
  [15, 20, 25, 36, 39],
  [12, 9, 15, 35, 37],
  [24, 10, 26, 18, 30],
];
const kiteAngles: [number, number][] = [
  [50, 86],
  [70, 114],
  [104, 62],
  [38, 92],
  [126, 48],
  [84, 40],
  [58, 130],
  [96, 72],
  [44, 118],
  [110, 66],
  [76, 52],
  [32, 88],
  [120, 54],
  [64, 98],
  [46, 74],
];
const kites = rotate(
  (i) => {
    const [A, B, C, D] = at(QUADS, i);
    const [a, c] = at(kiteAngles, i);
    const b = (360 - a - c) / 2;
    const turned = i % 2 === 1;
    // The equal angles are at B and D, or at A and C.
    const [P, Q, R, S] = turned ? [B, C, D, A] : [A, B, C, D];
    const facts = `${P}${Q} = ${P}${S} and ${R}${Q} = ${R}${S}`;
    const known = i % 3 === 2 ? [P, a, Q, b] : [P, a, R, c];
    const other: Field =
      i % 3 === 2 ? [`Measure of ∠${R} (degrees)`, c] : [`Measure of ∠${Q} (degrees)`, b];
    return q(
      `${A}${B}${C}${D} is a kite with ${facts}. ${P}${Q} and ${R}${Q} have different lengths. ∠${known[0]} measures ${known[1]}° and ∠${known[2]} measures ${known[3]}°. Find the other two angles.`,
      [other, [`Measure of ∠${S} (degrees)`, b]],
      "Two opposite angles of a kite are congruent. They are the angles between two sides of different length. All four angles add to 360°.",
    );
  },
  (i) => {
    const [A, B, C, D] = at(QUADS, i + 1);
    const [h, near, side, far, long] = at(kiteData, i);
    const unit = at(UNITS, i);
    return q(
      `${A}${B}${C}${D} is a kite with ${A}${B} = ${A}${D} and ${C}${B} = ${C}${D}. Its diagonals meet at V. ${B}${D} = ${2 * h} ${unit}, ${A}V = ${near} ${unit} and ${C}V = ${far} ${unit}. Find these lengths.`,
      [
        [`Length of ${A}${B} (${unit})`, side],
        [`Length of ${C}${B} (${unit})`, long],
        [`Perimeter of the kite (${unit})`, 2 * (side + long)],
      ],
      `The diagonals of a kite are perpendicular, and ${A}${C} bisects ${B}${D}. Find the legs of each right triangle.`,
    );
  },
  (i) => {
    const [A, B, C, D] = at(QUADS, i + 2);
    const x = 4 + (i % 7);
    const [a, c] = at(
      [
        [3, 1],
        [2, 5],
        [4, 2],
        [5, 3],
      ],
      i,
    );
    const short = 13 + ((i * 3) % 8) + Math.max(a, c) * 3;
    const e = 1 + (i % 3);
    const extra = 2 + (i % 5);
    const long = e * x + short + extra;
    return q(
      `${A}${B}${C}${D} is a kite with ${A}${B} = ${A}${D} and ${C}${B} = ${C}${D}. ${A}${B} = (${linear(a, short - a * x)}) cm, ${A}${D} = (${linear(c, short - c * x)}) cm and ${C}${B} = (${linear(e, short + extra)}) cm. Find x and the lengths.`,
      [
        ["Value of x", x],
        [`Length of ${A}${B} (cm)`, short],
        [`Length of ${C}${D} (cm)`, long],
        ["Perimeter of the kite (cm)", 2 * (short + long)],
      ],
      "Two adjacent sides with a common end are congruent. Make their expressions equal and solve for x.",
    );
  },
  (i) => {
    const [A, B, C, D] = at(QUADS, i + 3);
    const [h, near, side, far, long] = at(kiteData, i + 6);
    const unit = at(UNITS, i + 2);
    return q(
      `The perimeter of kite ${A}${B}${C}${D} is ${2 * (side + long)} ${unit}. ${A}${B} = ${A}${D} = ${side} ${unit} and ${C}${B} = ${C}${D}. Diagonal ${B}${D} is ${2 * h} ${unit} long. The diagonals meet at V. Find these lengths.`,
      [
        [`Length of ${C}${B} (${unit})`, long],
        [`Length of ${A}V (${unit})`, near],
        [`Length of diagonal ${A}${C} (${unit})`, near + far],
      ],
      `Use the perimeter to find ${C}${B}. The diagonals are perpendicular, and ${A}${C} bisects ${B}${D}. Use two right triangles.`,
    );
  },
);

// ---------- 546: trapezoids ----------

const TRAPEZOID_PLACES = [
  ["A trapezoid has bases", "midsegment"],
  ["The front of a set of steps is a trapezoid with parallel edges", "width halfway up"],
  ["A garden bed is a trapezoid with parallel sides", "width halfway between them"],
  ["A table top is a trapezoid with parallel edges", "width halfway between them"],
];
const trapezoids = rotate(
  (i) => {
    const [A, B, C, D] = at(QUADS, i);
    const t = 52 + ((i * 17) % 71);
    const angle = t === 90 ? 88 : t;
    const known = i % 4;
    const names = [A, B, C, D];
    const values = [angle, angle, 180 - angle, 180 - angle];
    return q(
      `${A}${B}${C}${D} is an isosceles trapezoid. Its bases ${A}${B} and ${C}${D} are parallel. ∠${names[known]} measures ${values[known]}°. Find the other three angles.`,
      names
        .map((n, k): Field => [`Measure of ∠${n} (degrees)`, values[k]])
        .filter((_, k) => k !== known),
      "Two angles on the same base are congruent. Two angles on the same leg add to 180°.",
    );
  },
  (i) => {
    const a = 12 + ((i * 7) % 19);
    const b = a + 4 + 2 * (i % 6);
    const c = 9 + ((i * 5) % 14);
    const m = c + 3 + (i % 5);
    const [start, name] = at(TRAPEZOID_PLACES, i);
    const unit = at(UNITS, i);
    return q(
      `Part 1: ${start} of ${b} ${unit} and ${a} ${unit}. Find the ${name}. Part 2: A second trapezoid has one base of ${c} ${unit} and a midsegment of ${m} ${unit}. Find its other base.`,
      [
        [`Part 1: ${name} (${unit})`, (a + b) / 2],
        [`Part 2: other base (${unit})`, 2 * m - c],
      ],
      "The midsegment joins the midpoints of the legs. Its length is the average of the two bases.",
    );
  },
  (i) => {
    const [A, B, C, D] = at(QUADS, i + 1);
    const a = 58 + ((i * 7) % 29);
    const b = 43 + ((i * 11) % 31);
    return q(
      `In trapezoid ${A}${B}${C}${D}, ${A}${B} is parallel to ${C}${D}. ∠${A} measures ${a}° and ∠${B} measures ${b}°. V is the midpoint of leg ${A}${D}, and N is the midpoint of leg ${B}${C}. Find these angles.`,
      [
        [`Measure of ∠${D} (degrees)`, 180 - a],
        [`Measure of ∠${C} (degrees)`, 180 - b],
        [`Measure of ∠${D}VN (degrees)`, a],
      ],
      "The bases and the midsegment are parallel. A leg is a transversal of these parallel lines.",
    );
  },
  (i) => {
    const [A, B, C, D] = at(QUADS, i + 2);
    const x = 7 + ((i * 5) % 11);
    const [a, c] = at(
      [
        [1, 2],
        [2, 3],
        [3, 1],
        [2, 1],
        [1, 4],
      ],
      i,
    );
    const top = 2 + (i % 7);
    const bottom = (a + c) * x + top;
    const extra = bottom % 2 ? 1 : 2;
    const m = (bottom + extra) / 2;
    // The angles on the shorter base are obtuse.
    const steep = 101 + ((i * 7) % 24);
    const angle = a * x + top < c * x + extra ? steep : 180 - steep;
    return q(
      `In isosceles trapezoid ${A}${B}${C}${D}, ${A}${B} is parallel to ${C}${D}. ${A}${B} = (${linear(a, top)}) cm, ${C}${D} = (${linear(c, extra)}) cm and the midsegment is ${m} cm long. ∠${A} measures ${angle}°. Find these measures.`,
      [
        ["Value of x", x],
        [`Length of ${A}${B} (cm)`, a * x + top],
        [`Length of ${C}${D} (cm)`, c * x + extra],
        [`Measure of ∠${C} (degrees)`, 180 - angle],
      ],
      "The sum of the two bases is two times the midsegment. Write this as an equation in x.",
    );
  },
  (i) => {
    const [A, B, C, D] = at(QUADS, i + 3);
    const [x, y] = [((i * 3) % 7) - 4, ((i * 5) % 9) - 5];
    const w = 10 + 2 * (i % 4);
    const [p, r] = [2 + 2 * (i % 2), 2 * ((i + 1) % 3) || 6];
    const h = 4 + 2 * (i % 3);
    const [a, b, c, d]: Point[] = [
      [x, y],
      [x + w, y],
      [x + w - r, y + h],
      [x + p, y + h],
    ];
    return q(
      `Trapezoid ${A}${B}${C}${D} has the vertices ${A}${point(a)}, ${B}${point(b)}, ${C}${point(c)} and ${D}${point(d)}. Its bases are ${A}${B} and ${C}${D}. The midsegment joins V on ${A}${D} to N on ${B}${C}. Find its ends and its length.`,
      [
        ["x-coordinate of V", x + p / 2],
        ["x-coordinate of N", x + w - r / 2],
        ["y-coordinate of V and N", y + h / 2],
        ["Length of VN (units)", w - (p + r) / 2],
      ],
      "V and N are the midpoints of the two legs. Check your length with the average of the two bases.",
    );
  },
  (i) => {
    const [A, B, C, D] = at(QUADS, i + 4);
    const x = 3 + (i % 8);
    const [a, c] = at(
      [
        [2, 1],
        [3, 2],
        [1, 4],
        [2, 3],
        [4, 1],
      ],
      i,
    );
    const [b, d] = [1 + (i % 6), 2 + ((i * 3) % 5)];
    return q(
      `${A}${B}${C}${D} is an isosceles trapezoid with parallel bases ${A}${B} and ${C}${D}. Its diagonals ${A}${C} and ${B}${D} meet at V. ${A}V = (${linear(a, b)}) cm, V${C} = (${linear(c, d)}) cm and ${B}${D} = ${(a + c) * x + b + d} cm. Find these measures.`,
      [
        [`Length of ${A}${C} (cm)`, (a + c) * x + b + d],
        ["Value of x", x],
        [`Length of ${A}V (cm)`, a * x + b],
      ],
      "The diagonals of an isosceles trapezoid are congruent. The two parts of a diagonal add to the full length.",
    );
  },
);

// ---------- 547: compare quadrilaterals ----------

const SHAPE_NAMES = [
  "parallelogram",
  "rectangle",
  "rhombus",
  "square",
  "trapezoid",
  "isosceles trapezoid",
  "kite",
];
const TRUTH = ["Always", "Sometimes", "Never"];
/** One letter for each shape name: always, sometimes or never. */
const PROPERTIES: [string, string][] = [
  ["four right angles", "SASANNN"],
  ["four congruent sides", "SSAANNN"],
  ["two pairs of parallel sides", "AAAANNN"],
  ["exactly one pair of parallel sides", "NNNNAAN"],
  ["congruent diagonals", "SASASAS"],
  ["perpendicular diagonals", "SSAASSA"],
  ["diagonals that bisect each other", "AAAANNN"],
  ["opposite angles that add to 180°", "SASASAS"],
  ["at least one pair of congruent opposite sides", "AAAASAN"],
  ["at least one right angle", "SASASNS"],
  ["two pairs of congruent opposite angles", "AAAANNN"],
];
/** A property and three shape names. */
const comparisons: [number, number, number, number][] = [
  [4, 6, 5, 4],
  [0, 5, 6, 0],
  [5, 6, 1, 0],
  [3, 1, 4, 3],
  [8, 4, 1, 5],
  [1, 5, 1, 6],
  [7, 4, 2, 5],
  [2, 1, 5, 3],
  [9, 3, 1, 4],
  [5, 1, 5, 6],
  [6, 0, 2, 4],
  [1, 6, 0, 4],
  [4, 3, 2, 5],
  [9, 6, 1, 5],
  [10, 4, 2, 0],
];
/** "A first is a second." The numbers are positions in the list of names. */
const hierarchy: [number, number][][] = [
  [
    [2, 0],
    [0, 1],
    [5, 0],
  ],
  [
    [1, 2],
    [4, 0],
    [3, 1],
  ],
  [
    [6, 4],
    [5, 4],
    [0, 3],
  ],
  [
    [4, 5],
    [3, 2],
    [2, 6],
  ],
  [
    [3, 0],
    [5, 1],
    [2, 3],
  ],
  [
    [6, 5],
    [1, 3],
    [1, 0],
  ],
  [
    [2, 1],
    [0, 4],
    [3, 2],
  ],
  [
    [0, 2],
    [2, 0],
    [5, 6],
  ],
  [
    [1, 4],
    [4, 5],
    [3, 1],
  ],
  [
    [5, 4],
    [6, 2],
    [1, 2],
  ],
  [
    [0, 1],
    [3, 0],
    [4, 6],
  ],
  [
    [2, 5],
    [1, 0],
    [2, 1],
  ],
  [
    [2, 0],
    [2, 3],
    [4, 3],
  ],
  [
    [3, 5],
    [0, 3],
    [5, 4],
  ],
  [
    [0, 2],
    [1, 4],
    [3, 2],
  ],
];
const INCLUDES: Record<number, number[]> = { 0: [1, 2, 3], 1: [3], 2: [3], 4: [5] };
/** A square is in both families, so two shapes that include it can have one common example. */
const overlap = (s: number, t: number) =>
  INCLUDES[s]?.includes(t) || (INCLUDES[s]?.includes(3) && INCLUDES[t]?.includes(3));
const article = (name: string) => `${/^[aeiou]/.test(name) ? "an" : "a"} ${name}`;
const KITE_RULE =
  "In this course, a trapezoid has exactly one pair of parallel sides. A kite has two pairs of congruent adjacent sides, and the two pairs have different lengths.";
const NAMED = [
  "Parallelogram",
  "Rectangle",
  "Rhombus",
  "Trapezoid, but not isosceles",
  "Isosceles trapezoid",
  "Kite",
];
/** [name, ∠A, ∠B, ∠C]. The fourth angle follows from the sum. */
const angleSets: [number, number, number, number][] = [
  [4, 70, 70, 110],
  [3, 60, 75, 105],
  [0, 64, 116, 64],
  [5, 118, 85, 72],
  [2, 48, 132, 48],
  [3, 82, 55, 125],
  [1, 90, 90, 90],
  [4, 112, 112, 68],
  [5, 96, 102, 60],
  [0, 125, 55, 125],
  [3, 90, 68, 112],
  [4, 57, 57, 123],
  [2, 74, 106, 74],
  [5, 132, 76, 76],
  [0, 81, 99, 81],
];
/** [name, A, B, C, D]. The slopes and the lengths decide the name. */
const cornerSets: [number, Point, Point, Point, Point][] = [
  [4, [0, 0], [8, 0], [6, 4], [2, 4]],
  [5, [0, 6], [4, 0], [0, -3], [-4, 0]],
  [3, [0, 0], [9, 0], [6, 3], [1, 3]],
  [0, [-3, -1], [2, 0], [4, 4], [-1, 3]],
  [4, [-1, -2], [-1, 8], [2, 6], [2, 0]],
  [2, [-1, 0], [2, 4], [7, 4], [4, 0]],
  [1, [0, 0], [4, 2], [1, 8], [-3, 6]],
  [3, [-4, 1], [4, 5], [3, 7], [-1, 5]],
  [5, [-5, 1], [0, 4], [2, 1], [0, -2]],
  [4, [0, 0], [6, 6], [6, 3], [3, 0]],
  [0, [1, 1], [5, 3], [7, 8], [3, 6]],
  [3, [2, -3], [2, 5], [6, 3], [6, -2]],
  [2, [-2, 1], [3, 1], [6, 5], [1, 5]],
  [5, [1, 1], [5, 1], [8, 8], [1, 5]],
  [1, [-2, -1], [1, 5], [5, 3], [2, -3]],
];
const compareQuadrilaterals = rotate(
  (i) => {
    const [p, ...shapes] = at(comparisons, i);
    const [property, truth] = PROPERTIES[p];
    return q(
      `${KITE_RULE} Compare ${article(SHAPE_NAMES[shapes[0]])}, ${article(SHAPE_NAMES[shapes[1]])} and ${article(SHAPE_NAMES[shapes[2]])}. Decide how often each shape has ${property}.`,
      shapes.map((s) =>
        pick(
          `How often does ${article(SHAPE_NAMES[s])} have this property?`,
          TRUTH,
          TRUTH["ASN".indexOf(truth[s])],
        ),
      ),
      "Try to draw an example of the shape with the property. Then try to draw one without the property.",
    );
  },
  (i) => {
    const [A, B, C, D] = at(QUADS, i);
    const [name, a, b, c] = at(angleSets, i);
    const sides =
      name === 5
        ? `${A}${B} = ${A}${D} and ${C}${B} = ${C}${D}, but ${A}${B} is not equal to ${C}${B}.`
        : name === 2
          ? `Sides ${A}${B} and ${B}${C} have the same length.`
          : `Sides ${A}${B} and ${B}${C} have different lengths.`;
    return q(
      `In quadrilateral ${A}${B}${C}${D}, ∠${A} measures ${a}°, ∠${B} measures ${b}° and ∠${C} measures ${c}°. ${sides} Find ∠${D}. Then find the parallel sides and classify the shape.`,
      [
        [`Measure of ∠${D} (degrees)`, 360 - a - b - c],
        ["Number of pairs of parallel sides", name === 5 ? 0 : name === 3 || name === 4 ? 1 : 2],
        pick("Most exact name", NAMED, NAMED[name]),
      ],
      "Two sides are parallel when the two angles on a side between them add to 180°. Test two consecutive angles, then the next two.",
    );
  },
  (i) => {
    const [A, B, C, D] = at(QUADS, i + 2);
    const [name, a, b, c, d] = at(cornerSets, i);
    const square = (p: Point, r: Point) => (p[0] - r[0]) ** 2 + (p[1] - r[1]) ** 2;
    return q(
      `Quadrilateral ${A}${B}${C}${D} has the vertices ${A}${point(a)}, ${B}${point(b)}, ${C}${point(c)} and ${D}${point(d)}. Use slopes and lengths to classify it.`,
      [
        ["Number of pairs of parallel sides", name === 5 ? 0 : name === 3 || name === 4 ? 1 : 2],
        [`(${A}${B})², the square of the length`, square(a, b)],
        [`(${B}${C})², the square of the length`, square(b, c)],
        [`(${D}${A})², the square of the length`, square(d, a)],
        pick("Most exact name", NAMED, NAMED[name]),
      ],
      "Find the four slopes first. Equal slopes show parallel sides. Then compare the lengths of the legs or of adjacent sides.",
    );
  },
  (i) => {
    const statements = at(hierarchy, i);
    const texts = statements.map(([s, t]) => {
      const text = `${article(SHAPE_NAMES[s])} is ${article(SHAPE_NAMES[t])}.`;
      return text[0].toUpperCase() + text.slice(1);
    });
    return q(
      `${KITE_RULE} Decide if each statement is always, sometimes or never true.\n${texts.map((text, k) => `Statement ${k + 1}: ${text}`).join("\n")}`,
      statements.map(([s, t], k) =>
        pick(
          `Statement ${k + 1} is true`,
          TRUTH,
          TRUTH[INCLUDES[t]?.includes(s) ? 0 : overlap(s, t) ? 1 : 2],
        ),
      ),
      "List the properties of the second shape. Decide if the first shape must have them, can have them or cannot have them.",
    );
  },
);

// ---------- 548: scale factors ----------

const TYPES = ["Enlargement", "Reduction", "Congruent copy"];
const typeOf = (k: number) => TYPES[k > 1 ? 0 : k < 1 ? 1 : 2];
const typeField = (k: number) => pick("Type of dilation", TYPES, typeOf(k));
const DRAWINGS = ["photo", "logo", "map", "floor plan", "sketch"];
const dilationScale = rotate(
  (i) => {
    const [p, r] = i % 6 === 5 ? [1, 1] : at(SCALES, i);
    const m = 4 + ((i * 3) % 7);
    const unit = at(UNITS, i);
    return q(
      `A dilation changes a segment of ${p * m} ${unit} to an image segment of ${r * m} ${unit}. Find the scale factor from the original to the image. Then classify the dilation. ${FRACTION_NOTE}`,
      [["Scale factor", r / p], typeField(r / p)],
      "Divide the image length by the original length. Compare the result with 1.",
    );
  },
  (i) => {
    const [p, r] = i % 6 === 2 ? [1, 1] : at(SCALES, i + 4);
    const [a, b] = at(
      [
        [2, -3],
        [-1, 4],
        [-2, -1],
        [3, 1],
        [-3, 2],
      ],
      i,
    );
    return q(
      `A dilation with its center at the origin moves P${point([p * a, p * b])} to P′${point([r * a, r * b])}. It moves Q${point([p * b, p * 2])} to Q′. Find the scale factor, the image Q′ and the type of dilation. ${FRACTION_NOTE}`,
      [
        ["Scale factor", r / p],
        ["x-coordinate of Q′", r * b],
        ["y-coordinate of Q′", r * 2],
        typeField(r / p),
      ],
      "Divide a coordinate of P′ by the same coordinate of P. The dilation multiplies each coordinate by the same number.",
    );
  },
  (i) => {
    const [p, r] = at(SCALES, i + 7);
    const m = 3 + ((i * 5) % 8);
    const unit = i % 2 ? "in" : "cm";
    return q(
      `A copy machine changes a ${at(DRAWINGS, i)} with a side of ${p * m} ${unit} to a copy with a matching side of ${r * m} ${unit}. A second dilation changes the copy back to the original size. Analyze the two dilations. ${FRACTION_NOTE}`,
      [
        ["Scale factor of the first dilation", r / p],
        ["Scale factor of the second dilation", p / r],
        pick("Type of the second dilation", TYPES, typeOf(p / r)),
      ],
      "For each dilation, divide the length after the dilation by the length before it.",
    );
  },
  (i) => {
    const [p, r] = at(SCALES, i + 2);
    const m = 5 + ((i * 4) % 9);
    const unit = at(UNITS, i + 2);
    return q(
      `A dilation has the scale factor ${ratio(r, p)}. One side of the image is ${r * m} ${unit} long. A different side of the original figure is ${p * (m + 2)} ${unit} long. Find the two matching lengths and the type of dilation.`,
      [
        [`Original side that matches the ${r * m} ${unit} side (${unit})`, p * m],
        [`Image side that matches the ${p * (m + 2)} ${unit} side (${unit})`, r * (m + 2)],
        typeField(r / p),
      ],
      "An image length is the scale factor times the original length. Decide which length is missing.",
    );
  },
  (i) => {
    const [p, r] = at(SCALES, i);
    const [s, t]: [number, number] = i % 5 === 3 ? [r, p] : at(SCALES, i * 3 + 4);
    const k = (r * t) / (p * s);
    const m = 1 + (i % 3);
    return q(
      `A segment is ${p * s * m} cm long. A first dilation has the scale factor ${ratio(r, p)}. A second dilation of the image has the scale factor ${ratio(t, s)}. Replace the two dilations with a single dilation. ${FRACTION_NOTE}`,
      [
        ["Length after the first dilation (cm)", r * s * m],
        ["Length after the second dilation (cm)", r * t * m],
        ["Scale factor of the single dilation", k],
        pick("Type of the single dilation", TYPES, typeOf(k)),
      ],
      "Multiply the length by the first scale factor. Then multiply the result by the second one. Compare the last length with the first length.",
    );
  },
);

// ---------- 549: dilated images and perimeters ----------

/** Figures with side lengths that are whole numbers. */
const FIGURES: [name: string, vertices: Point[], perimeter: number][] = [
  [
    "Triangle",
    [
      [-2, 2],
      [4, 2],
      [-2, -6],
    ],
    24,
  ],
  [
    "Triangle",
    [
      [-6, -4],
      [6, -4],
      [0, 4],
    ],
    32,
  ],
  [
    "Rectangle",
    [
      [-3, -2],
      [5, -2],
      [5, 4],
      [-3, 4],
    ],
    28,
  ],
  [
    "Triangle",
    [
      [-4, 0],
      [4, 0],
      [0, 3],
    ],
    18,
  ],
  [
    "Parallelogram",
    [
      [-5, -1],
      [3, -1],
      [6, 3],
      [-2, 3],
    ],
    26,
  ],
  [
    "Triangle",
    [
      [0, 6],
      [5, -6],
      [-5, -6],
    ],
    36,
  ],
  [
    "Rhombus",
    [
      [-4, 0],
      [0, 3],
      [4, 0],
      [0, -3],
    ],
    20,
  ],
  [
    "Triangle",
    [
      [-9, 0],
      [5, 0],
      [0, 12],
    ],
    42,
  ],
  [
    "Triangle",
    [
      [2, -4],
      [2, 12],
      [-4, 4],
    ],
    36,
  ],
  [
    "Trapezoid",
    [
      [-6, 1],
      [6, 1],
      [3, 5],
      [-3, 5],
    ],
    28,
  ],
  [
    "Triangle",
    [
      [-8, 2],
      [8, 2],
      [0, -4],
    ],
    36,
  ],
  [
    "Triangle",
    [
      [3, 1],
      [3, 6],
      [-9, 1],
    ],
    30,
  ],
];
const DILATIONS: [number, number][] = [
  [3, 2],
  [1, 2],
  [2, 1],
  [3, 4],
  [5, 2],
  [2, 3],
  [3, 1],
  [1, 3],
  [5, 4],
  [1, 4],
  [2, 5],
];
const LETTERS = ["ABCD", "PQRS", "JKLM", "EFGH", "WXYZ"];
const listOf = (names: string, points: Point[], mark = "") => {
  const all = points.map((p, k) => `${names[k]}${mark}${point(p)}`);
  return `${all.slice(0, -1).join(", ")} and ${all[all.length - 1]}`;
};
const fractionPoint = ([x, y]: Point, [top, bottom]: [number, number]) =>
  `(${ratio(x * top, bottom)}, ${ratio(y * top, bottom)})`;
const dilatedFigures = rotate(
  (i) => {
    const [name, points, perimeter] = at(FIGURES, i);
    const letters = at(LETTERS, i);
    const [top, bottom] = at(DILATIONS, i);
    const v = (i + 2) % points.length;
    return q(
      `${name} ${letters.slice(0, points.length)} has the vertices ${listOf(letters, points)}. Draw its image after a dilation about the origin with scale factor ${ratio(top, bottom)}. Use the two perimeters to check the type of dilation. ${FRACTION_NOTE}`,
      [
        [`x-coordinate of ${letters[v]}′`, (points[v][0] * top) / bottom],
        [`y-coordinate of ${letters[v]}′`, (points[v][1] * top) / bottom],
        ["Perimeter of the original figure (units)", perimeter],
        ["Perimeter of the image (units)", (perimeter * top) / bottom],
        pick("Type of dilation", TYPES, typeOf(top / bottom)),
      ],
      "Multiply each coordinate by the scale factor. Use the Distance Formula for a slanted side.",
    );
  },
  (i) => {
    const [name, points, perimeter] = at(FIGURES, i + 5);
    const letters = at(LETTERS, i + 1);
    const d = at(DILATIONS, i + 3);
    const [top, bottom] = d;
    const known = points.findIndex(([x, y]) => x !== 0 && y !== 0);
    const [shown, asked] = known >= 0 ? [known, (known + 1 + (i % 2)) % points.length] : [0, 1];
    return q(
      `${name} ${letters.slice(0, points.length)} has the vertices ${listOf(letters, points)}. A dilation about the origin moves ${letters[shown]} to ${letters[shown]}′${fractionPoint(points[shown], d)}. Find the scale factor and draw the image. ${FRACTION_NOTE}`,
      [
        ["Scale factor", top / bottom],
        [`x-coordinate of ${letters[asked]}′`, (points[asked][0] * top) / bottom],
        [`y-coordinate of ${letters[asked]}′`, (points[asked][1] * top) / bottom],
        ["Perimeter of the image (units)", (perimeter * top) / bottom],
      ],
      "Compare one coordinate of the vertex with the same coordinate of its image. Use this scale factor for all lengths and coordinates.",
    );
  },
  (i) => {
    const [a, b, c] = at(RIGHT, i);
    const [t1, b1] = at(DILATIONS, i + 6);
    const [t2, b2] = at(DILATIONS, i * 3 + 1);
    const [x, y] = [((i * 5) % 9) - 10, 3 + ((i * 4) % 11)];
    const k = (t1 * t2) / (b1 * b2);
    return q(
      `A triangle has sides of ${a} cm, ${b} cm and ${c} cm. One vertex is J${point([x, y])}. The triangle is dilated about the origin with scale factor ${ratio(t1, b1)}. Then the image is dilated about the origin with scale factor ${ratio(t2, b2)}. Find these values for the final triangle. ${FRACTION_NOTE}`,
      [
        ["Final x-coordinate of J", (x * t1 * t2) / (b1 * b2)],
        ["Final y-coordinate of J", (y * t1 * t2) / (b1 * b2)],
        ["Perimeter of the final triangle (cm)", (a + b + c) * k],
        ["Final perimeter divided by original perimeter", k],
      ],
      "Do the first dilation on the coordinates and the perimeter. Use these results for the second dilation.",
    );
  },
  (i) => {
    const [, points] = at(
      FIGURES.filter(([name]) => name === "Triangle"),
      i,
    );
    const letters = at(LETTERS, i + 2);
    const d = at(DILATIONS, i + 1);
    const [top, bottom] = d;
    const wrong = (i * 2 + 1) % 3;
    const drawn = points.map((p, k) => {
      if (k !== wrong) return fractionPoint(p, d);
      // The student changes only one coordinate, or changes a sign.
      const [x, y] = p;
      const change = x !== 0 && y !== 0 ? i % 2 : 1;
      return change
        ? fractionPoint([x === 0 ? x : -x, x === 0 ? -y : y], d)
        : `(${ratio(x * top, bottom)}, ${num(y)})`;
    });
    return q(
      `Triangle ${letters.slice(0, 3)} has the vertices ${listOf(letters, points)}. A student draws its image after a dilation about the origin with scale factor ${ratio(top, bottom)}. The student plots ${letters[0]}′${drawn[0]}, ${letters[1]}′${drawn[1]} and ${letters[2]}′${drawn[2]}. One point is wrong. Find it and correct it. ${FRACTION_NOTE}`,
      [
        pick(
          "Point that is wrong",
          [0, 1, 2].map((k) => `${letters[k]}′`),
          `${letters[wrong]}′`,
        ),
        ["Correct x-coordinate", (points[wrong][0] * top) / bottom],
        ["Correct y-coordinate", (points[wrong][1] * top) / bottom],
      ],
      "Multiply both coordinates of each vertex by the scale factor. Keep the signs. Compare your points with the points of the student.",
    );
  },
  (i) => {
    const [name, points, perimeter] = at(FIGURES, i + 2);
    const letters = at(LETTERS, i + 3);
    const [top, bottom] = at(DILATIONS, i + 8);
    const v = (i + 1) % points.length;
    return q(
      `${name} ${letters.slice(0, points.length)} has the vertices ${listOf(letters, points)}. A dilation about the origin gives an image with a perimeter of ${ratio(perimeter * top, bottom)} units. Find the perimeter of the original figure. Then find the scale factor and the image of ${letters[v]}. ${FRACTION_NOTE}`,
      [
        ["Perimeter of the original figure (units)", perimeter],
        ["Scale factor", top / bottom],
        [`x-coordinate of ${letters[v]}′`, (points[v][0] * top) / bottom],
        [`y-coordinate of ${letters[v]}′`, (points[v][1] * top) / bottom],
      ],
      "Find each side length of the original figure. The perimeter changes by the same factor as each side.",
    );
  },
);

// ---------- 550: lengths in similar polygons ----------

const SIMILAR = [
  "Similar: equal angles and equal side ratios",
  "Not similar: the side ratios are different",
  "Not similar: the angles are different",
];
const PLANS = [
  ["park", "m", 25],
  ["parking lot", "ft", 12],
  ["school yard", "m", 15],
  ["garden", "ft", 6],
  ["playing field", "m", 20],
];
const TRIPS = [
  ["home", "the store", "the station"],
  ["the camp", "the lake", "the tower"],
  ["the school", "the library", "the park"],
  ["the harbor", "the island", "the lighthouse"],
  ["the farm", "the mill", "the bridge"],
];
const similarLengths = rotate(
  (i) => {
    const [one, two] = at(TRIANGLES, i);
    const [p, r] = at(SCALES, i);
    const [a, b, c] = at(SHAPES, i + 2);
    const unit = at(UNITS, i);
    return q(
      `Triangle ${one} is similar to triangle ${two}, in this order. ${one[0]}${one[1]} = ${p * b} ${unit}, ${one[1]}${one[2]} = ${p * c} ${unit}, ${one[2]}${one[0]} = ${p * a} ${unit} and ${two[0]}${two[1]} = ${r * b} ${unit}. Find these values. ${FRACTION_NOTE}`,
      [
        [`Scale factor from ${one} to ${two}`, r / p],
        [`Length of ${two[1]}${two[2]} (${unit})`, r * c],
        [`Length of ${two[2]}${two[0]} (${unit})`, r * a],
      ],
      "Use the order of the letters to match the sides. Find the scale factor from the two matching sides that you know.",
    );
  },
  (i) => {
    const [p, r] = at(SCALES, i + 3);
    const [long, short] = at(
      [
        [5, 3],
        [3, 2],
        [7, 4],
        [4, 3],
        [5, 2],
      ],
      i,
    );
    const kind = i % 3;
    const angle = at([90, 60, 75, 50, 90, 65, 80], i);
    const other = kind === 2 ? (angle === 90 ? 60 : angle + 10) : angle;
    const longer = r * long * 2;
    const shorter = r * short * 2 + (kind === 1 ? 2 : 0);
    const figure = (t: number) =>
      t === 90 ? "a rectangle" : `a parallelogram with an angle of ${t}°`;
    return q(
      `Figure 1 is ${figure(angle)}. Its sides are ${2 * p * long} cm and ${2 * p * short} cm. Figure 2 is ${figure(other)}. Its sides are ${longer} cm and ${shorter} cm. Compare the figures. ${FRACTION_NOTE}`,
      [
        ["Longer side of figure 2 divided by longer side of figure 1", longer / (2 * p * long)],
        ["Shorter side of figure 2 divided by shorter side of figure 1", shorter / (2 * p * short)],
        pick("Conclusion", SIMILAR, SIMILAR[kind]),
      ],
      "Similar polygons must pass two tests. Compare the angles and compare the ratios of matching sides.",
    );
  },
  (i) => {
    if (i % 2) {
      const [home, second, third] = at(TRIPS, (i - 1) / 2);
      const [a, b, c] = at(SHAPES, i);
      const [p, r] = at(
        [
          [2, 1],
          [1, 3],
          [4, 3],
          [2, 5],
          [4, 1],
        ] as [number, number][],
        (i - 1) / 2,
      );
      return q(
        `A map is similar to the real area. On the map, ${home} is ${p * a} cm from ${second}. The distance from ${second} to ${third} is ${p * c} cm, and the distance from ${third} to ${home} is ${p * b} cm. The real distance from ${second} to ${third} is ${r * c} km. Find the other two real distances.`,
        [
          [`Real distance from ${home} to ${second} (km)`, r * a],
          [`Real distance from ${third} to ${home} (km)`, r * b],
        ],
        "Use the pair of distances that you know. Find how many kilometers one centimeter represents.",
      );
    }
    const [place, unit, scale] = at(PLANS, i / 2) as [string, string, number];
    const [long, wide] = [12 + ((i * 5) % 9), 5 + (i % 7)];
    return q(
      `On a plan, a rectangular ${place} is ${long} cm long and ${wide} cm wide. The real ${place} is similar to the plan. It is ${long * scale} ${unit} long. Find the real width and the real perimeter.`,
      [
        [`Real width (${unit})`, wide * scale],
        [`Real perimeter (${unit})`, 2 * (long + wide) * scale],
      ],
      "Compare the real length with the length on the plan. The width changes by the same factor.",
    );
  },
  (i) => {
    const [p, r] = at(SCALES, i + 6);
    const [long, short] = at(
      [
        [7, 3],
        [5, 4],
        [4, 3],
        [8, 5],
        [6, 5],
      ],
      i,
    );
    const angle = 48 + ((i * 7) % 37);
    return q(
      `Parallelogram 1 has sides of ${2 * p * long} cm and ${2 * p * short} cm. Its acute angles measure ${angle}°. The longer side of parallelogram 2 is ${2 * r * long} cm. Find the measures that make parallelogram 2 similar to parallelogram 1. ${FRACTION_NOTE}`,
      [
        ["Scale factor from parallelogram 1 to parallelogram 2", r / p],
        ["Shorter side of parallelogram 2 (cm)", 2 * r * short],
        ["Acute angle of parallelogram 2 (degrees)", angle],
      ],
      "All matching sides must have the same ratio. Decide if this ratio also changes the angles.",
    );
  },
  (i) => {
    const [one, two] = at(TRIANGLES, i + 2);
    const [p, r] = at(SCALES, i + 1);
    const [a, b] = at(SHAPES, i + 4);
    const x = 2 + (i % 6);
    const c = i % 2 ? 2 : 1;
    const side = r * b * 2;
    return q(
      `Triangle ${one} is similar to triangle ${two}, in this order. ${one[0]}${one[1]} = ${2 * p * a} cm, ${two[0]}${two[1]} = ${2 * r * a} cm, ${one[1]}${one[2]} = ${2 * p * b} cm and ${two[1]}${two[2]} = (${linear(c, side - c * x)}) cm. Write a proportion and solve it.`,
      [
        ["Value of x", x],
        [`Length of ${two[1]}${two[2]} (cm)`, side],
      ],
      "Match the sides by the order of the letters. Write two equal ratios. Use the full expression in one of them.",
    );
  },
  (i) => {
    const [one, two] = at(
      [
        ["ABCD", "EFGH"],
        ["JKLM", "PQRS"],
        ["RSTU", "WXYZ"],
      ],
      i,
    );
    const [p, r] = at(SCALES, i + 9);
    const [a, b, c, d] = at(
      [
        [4, 6, 7, 8],
        [3, 5, 6, 4],
        [5, 7, 9, 6],
        [6, 5, 8, 9],
      ],
      i,
    );
    return q(
      `Quadrilaterals ${one} and ${two} are similar, in this order. The perimeter of ${one} is ${p * (a + b + c + d)} in. The perimeter of ${two} is ${r * (a + b + c + d)} in. ${one[1]}${one[2]} = ${p * b} in and ${two[2]}${two[3]} = ${r * c} in. Find these values. ${FRACTION_NOTE}`,
      [
        [`Scale factor from ${one} to ${two}`, r / p],
        [`Length of ${two[1]}${two[2]} (in)`, r * b],
        [`Length of ${one[2]}${one[3]} (in)`, p * c],
      ],
      "The ratio of the perimeters equals the scale factor. Decide the direction before you multiply or divide.",
    );
  },
);

// ---------- 551: corresponding parts ----------

const QUAD_PAIRS = [
  ["ABCD", "WXYZ"],
  ["KLMN", "TURS"],
  ["PQRS", "FGHE"],
  ["EFGH", "MJKL"],
  ["JKLM", "CDAB"],
  ["RSTU", "ZWXY"],
  ["DEFG", "QPSR"],
  ["WXYZ", "HGFE"],
];
const quadAngles = [
  [85, 100, 70, 105],
  [76, 112, 95, 77],
  [120, 64, 98, 78],
  [92, 83, 117, 68],
  [59, 131, 88, 82],
  [108, 74, 96, 82],
  [67, 125, 79, 89],
];
const ORDERS = [
  [0, 1, 2],
  [1, 2, 0],
  [2, 0, 1],
  [0, 2, 1],
  [1, 0, 2],
  [2, 1, 0],
];
const triangleAngles: [number, number, number][] = [
  [35, 75, 70],
  [40, 62, 78],
  [52, 67, 61],
  [28, 97, 55],
  [45, 83, 52],
  [90, 34, 56],
  [31, 108, 41],
  [64, 73, 43],
  [22, 90, 68],
  [57, 49, 74],
  [115, 26, 39],
];
const correspondingParts = rotate(
  (i) => {
    const [one, two] = at(QUAD_PAIRS, i);
    const k = (i + Math.floor(i / 4)) % 4;
    const side = (names: string, s: number) => `${names[s % 4]}${names[(s + 1) % 4]}`;
    const m = k + 1 + (i % 3);
    const [top, bottom] = [side(one, m), side(two, m)];
    return q(
      `Quadrilateral ${one} is similar to quadrilateral ${two}, in this order. Find the parts that match ∠${one[k]} and side ${side(one, k + 1)}. Then write a correct ratio.`,
      [
        pick(
          `Angle congruent to ∠${one[k]}`,
          [...two].sort().map((n) => `∠${n}`),
          `∠${two[k]}`,
        ),
        pick(
          `Side of ${two} that matches ${side(one, k + 1)}`,
          [0, 1, 2, 3].map((s) => side(two, s)),
          side(two, k + 1),
        ),
        spread(
          `Ratio equal to ${side(one, k)}/${side(two, k)}`,
          i * 3 + 1,
          `${top}/${bottom}`,
          `${bottom}/${top}`,
          `${top}/${side(two, m + 1)}`,
          `${side(one, m + 1)}/${bottom}`,
        ),
      ],
      "Write the two names one above the other. Letters in the same position match. A correct ratio keeps the same quadrilateral on top.",
    );
  },
  (i) => {
    const [one, two] = at(QUAD_PAIRS, i + 3);
    const angles = at(quadAngles, i);
    const s = i % 4;
    const [a, b, c, d] = [s, s + 1, s + 2, s + 3].map((k) => k % 4);
    return q(
      `Quadrilateral ${one} is similar to quadrilateral ${two}, in this order. ∠${one[a]} measures ${angles[a]}°, ∠${one[b]} measures ${angles[b]}° and ∠${two[c]} measures ${angles[c]}°. Find these angles.`,
      [
        [`Measure of ∠${two[b]} (degrees)`, angles[b]],
        [`Measure of ∠${one[c]} (degrees)`, angles[c]],
        [`Measure of ∠${one[d]} (degrees)`, angles[d]],
      ],
      "Matching angles are congruent. Use the order of the letters. The angles of a quadrilateral add to 360°.",
    );
  },
  (i) => {
    const [one, two] = at(TRIANGLES, i);
    const order = at(ORDERS, i);
    const second = order.map((k) => two[k]).join("");
    const [p, r] = at(SCALES, i + 2);
    const m = 2 + (i % 5);
    const s = i % 3;
    const side = (names: string, k: number) => `${names[k % 3]}${names[(k + 1) % 3]}`;
    const [first, next, last] = [s, s + 1, s + 2];
    return q(
      `Triangle ${one} is similar to triangle ${second}, in this order. Complete the proportion ${side(one, first)}/${side(second, first)} = [1]/${side(second, next)} = ${side(one, last)}/[2]. Also, ${side(one, next)} = ${p * m} cm and ${side(second, next)} = ${r * m} cm. ${FRACTION_NOTE}`,
      [
        pick(
          "Side for [1]",
          [0, 1, 2].map((k) => side(one, k)),
          side(one, next),
        ),
        pick(
          "Side for [2]",
          [0, 1, 2].map((k) => side(second, k)),
          side(second, last),
        ),
        ["Value of each ratio in the proportion", p / r],
      ],
      `Keep the sides of ${one} on top and the sides of ${second} below. Match the letters by position.`,
    );
  },
  (i) => {
    const [one, two] = at(TRIANGLES, i + 1);
    const angles = at(triangleAngles, i);
    const order = at(ORDERS, i + 1 + Math.floor(i / 6));
    // The vertex of the second triangle that matches vertex k of the first is order[k].
    const place = [0, 1, 2].map((v) => order.indexOf(v));
    const statement = (o: number[]) => `△${one} ~ △${o.map((k) => two[k]).join("")}`;
    const s = i % 3;
    const matched = [order[s], order[(s + 1) % 3]].sort((a, b) => a - b);
    return q(
      `In triangle ${one}, ∠${one[0]} = ${angles[0]}°, ∠${one[1]} = ${angles[1]}° and ∠${one[2]} = ${angles[2]}°. In triangle ${two}, ∠${two[0]} = ${angles[place[0]]}°, ∠${two[1]} = ${angles[place[1]]}° and ∠${two[2]} = ${angles[place[2]]}°. The triangles are similar. Use the angles to match the vertices.`,
      [
        pick("Correct similarity statement", ORDERS.map(statement), statement(order)),
        pick(
          `Side that matches ${one[s]}${one[(s + 1) % 3]}`,
          [`${two[0]}${two[1]}`, `${two[1]}${two[2]}`, `${two[0]}${two[2]}`],
          `${two[matched[0]]}${two[matched[1]]}`,
        ),
      ],
      "Find the equal angles. Write the matching vertices in the same position of the two names.",
    );
  },
);

// ---------- 552: AA similarity ----------

const NOT_SIMILAR = "The triangles are not similar";
const aaSimilarity = rotate(
  (i) => {
    const [one, two] = at(TRIANGLES, i);
    const angles = at(triangleAngles, i);
    const order = at(ORDERS, i + 1);
    const similar = i % 4 !== 3;
    // Vertex k of the second triangle has the angle of vertex place[k].
    const place = [0, 1, 2].map((v) => order.indexOf(v));
    const other = place.map((k) => angles[k]);
    if (!similar) {
      other[i % 3] += 6;
      other[(i + 1) % 3] -= 6;
    }
    const hidden = (i + 1) % 3;
    const [u, v] = [0, 1, 2].filter((k) => k !== hidden);
    const statement = (o: number[]) => `△${one} ~ △${o.map((k) => two[k]).join("")}`;
    const wrong = ORDERS.filter((o) => o !== order).map(statement);
    const options = similar
      ? [statement(order), wrong[i % 5], wrong[(i + 2) % 5], NOT_SIMILAR]
      : [wrong[i % 5], wrong[(i + 1) % 5], wrong[(i + 3) % 5], NOT_SIMILAR];
    return q(
      `In triangle ${one}, ∠${one[0]} = ${angles[0]}° and ∠${one[1]} = ${angles[1]}°. In triangle ${two}, ∠${two[u]} = ${other[u]}° and ∠${two[v]} = ${other[v]}°. Decide if the triangles are similar by AA.`,
      [
        [`Measure of ∠${one[2]} (degrees)`, angles[2]],
        [`Measure of ∠${two[hidden]} (degrees)`, other[hidden]],
        pick("Conclusion", options.sort(), similar ? statement(order) : NOT_SIMILAR),
      ],
      "Find the third angle of each triangle. Then match equal angles in the order of the letters.",
    );
  },
  (i) => {
    const [one, two] = at(TRIANGLES, i + 1);
    const [a, b, c] = at(triangleAngles, i + 2);
    const k = 2 + (i % 4);
    const x = Math.floor(c / k) - 2 - (i % 3);
    return q(
      `In triangle ${one}, ∠${one[0]} = ${a}° and ∠${one[1]} = ${b}°. In triangle ${two}, ∠${two[0]} = ${a}° and ∠${two[2]} = (${linear(k, c - k * x)})°. Find x so that triangle ${one} is similar to triangle ${two}, in this order.`,
      [
        [`Measure of ∠${one[2]} (degrees)`, c],
        [`Measure of ∠${two[1]} (degrees)`, b],
        ["Value of x", x],
      ],
      `Find the angle of ${one} that matches ∠${two[2]}. The two angles must have the same measure.`,
    );
  },
  (i) => {
    const letters = at(["ABCDE", "PQRST", "JKLMN", "WXYZV"], i);
    const [A, B, C, D, E] = letters;
    const [a] = at(triangleAngles, i + 4);
    const [p, r] = at(SCALES, i);
    const [s1, s2] = at(SHAPES, i);
    return q(
      `Segments ${A}${D} and ${B}${C} cross at ${E}. ${A}${B} is parallel to ${C}${D}. ∠${E}${A}${B} = ${a}°. ${A}${B} = ${p * s2} cm, ${C}${D} = ${r * s2} cm and ${A}${E} = ${p * s1} cm. Match the two triangles. Then find ${D}${E}.`,
      [
        [`Measure of ∠${E}${D}${C} (degrees)`, a],
        spread(
          "Correct similarity statement",
          i,
          `△${A}${B}${E} ~ △${D}${C}${E}`,
          `△${A}${B}${E} ~ △${C}${D}${E}`,
          `△${A}${B}${E} ~ △${D}${E}${C}`,
          `△${A}${B}${E} ~ △${E}${C}${D}`,
        ),
        [`Length of ${D}${E} (cm)`, r * s1],
      ],
      "Parallel lines make congruent alternate interior angles. Match the vertices with congruent angles before you match the sides.",
    );
  },
  (i) => {
    const [person, thing] = at(
      [
        ["A boy", "tree"],
        ["A post", "tower"],
        ["A sign", "building"],
        ["A teacher", "flagpole"],
      ],
      i,
    );
    const h = at([1.5, 1.2, 1.8, 1.6, 1.4], i);
    const s = at([2, 3, 2.4, 1.5], i);
    const k = 5 + ((i * 3) % 8);
    return q(
      `${person} is ${h} m tall and has a shadow of ${s} m on level ground. At the same time, a ${thing} has a shadow of ${round(s * k, 1)} m. Both are vertical, and the rays of the sun are parallel. Use similar triangles.`,
      [
        [`Length of the longer shadow divided by the shorter shadow`, k],
        [`Height of the ${thing} (m)`, round(h * k, 1)],
      ],
      "Each triangle has a right angle at the ground. The sun makes the same angle with the ground in both triangles.",
    );
  },
  (i) => {
    const [A, B, C, D, E] = at(["ABCDE", "RSTUV", "KLMNP"], i);
    const [a, b, c] = at(triangleAngles, i * 2 + 1);
    const parallel = i % 2 === 0;
    const fact = parallel ? `${D}${E} is parallel to ${B}${C}.` : `∠${A}${E}${D} = ${b}°.`;
    const right = parallel ? `${A}${D}${E}` : `${A}${E}${D}`;
    return q(
      `In triangle ${A}${B}${C}, ${D} is on ${A}${B} and ${E} is on ${A}${C}. ${fact} ∠${A} = ${a}° and ∠${B} = ${b}°. Find the angles and match the two triangles.`,
      [
        [`Measure of ∠${C} (degrees)`, c],
        [`Measure of ∠${parallel ? `${A}${E}${D}` : `${A}${D}${E}`} (degrees)`, c],
        pick(
          "Correct similarity statement",
          [`${A}${D}${E}`, `${A}${E}${D}`, `${D}${A}${E}`, `${E}${D}${A}`].map(
            (t) => `△${A}${B}${C} ~ △${t}`,
          ),
          `△${A}${B}${C} ~ △${right}`,
        ),
      ],
      `Both triangles contain ∠${A}. Find a second pair of congruent angles. Match equal angles, not the order of the alphabet.`,
    );
  },
);

// ---------- 553: apply SSS and SAS similarity ----------

const WHY_EQUAL = [
  "They are vertical angles",
  "The two triangles share this angle",
  "They are corresponding angles of parallel lines",
];
const RULES = [SAS, SSS, AA];
/** The angle between the first two sides, to the nearest degree. */
const angleBetween = ([a, b, c]: [number, number, number]) =>
  Math.round((Math.acos((a * a + b * b - c * c) / (2 * a * b)) * 180) / Math.PI);
const FRAMES = ["sail", "roof frame", "bridge frame", "shelf support", "tent wall"];
const similarityProblems = rotate(
  (i) => {
    const [P, Q, R, S, C] = at(["PQRSC", "ABDEC", "JKMNL", "WXYZV"], i);
    const [p, r] = at(
      SCALES.filter(([a, b]) => a > b),
      i,
    );
    const [a, b, c] = at(SHAPES, i);
    const m = i % 2 ? 5 : 4;
    const place = at(["a lake", "a canyon", "a marsh"], i);
    return q(
      `You want the distance ${P}${Q} across ${place}. Straight lines ${P}${R} and ${Q}${S} cross at ${C}. ${C}${P} = ${p * a * m} m, ${C}${R} = ${r * a * m} m, ${C}${Q} = ${p * c * m} m, ${C}${S} = ${r * c * m} m and ${R}${S} = ${r * b * m} m. Show that the triangles are similar. Then find ${P}${Q}.`,
      [
        pick(`Reason why the two angles at ${C} are congruent`, WHY_EQUAL, WHY_EQUAL[0]),
        pick("Rule that proves the triangles similar", RULES, SAS),
        [`Distance ${P}${Q} (m)`, p * b * m],
      ],
      `Compare ${C}${P} with ${C}${R}. Compare ${C}${Q} with ${C}${S}. Then look at the angle between these sides.`,
    );
  },
  (i) => {
    const [p, r] = at(SCALES, i);
    const [a, b, c] = at(SHAPES, i + 1);
    const frame = at(FRAMES, i);
    return q(
      `Two triangular pieces of a ${frame} have equal angles at the top. In piece 1, the sides next to this angle are ${2 * p * a} ft and ${2 * p * b} ft. The third side is ${2 * p * c} ft. In piece 2, the side that matches ${2 * p * a} ft is ${2 * r * a} ft. Find the lengths that make the pieces similar by SAS. ${FRACTION_NOTE}`,
      [
        ["Scale factor from piece 1 to piece 2", r / p],
        [`Side of piece 2 that matches ${2 * p * b} ft (ft)`, 2 * r * b],
        [`Third side of piece 2 (ft)`, 2 * r * c],
      ],
      "The two sides next to the equal angles must have the same ratio. Then all matching sides have this ratio.",
    );
  },
  (i) => {
    const [p, r] = at(SCALES, i + 5);
    const shape = at(SHAPES, i + 3);
    const [a, b, c] = shape;
    const t = angleBetween(shape);
    return q(
      `A model of a triangular ${at(FRAMES, i + 2)} has sides of ${p * a} in, ${p * b} in and ${p * c} in. Its largest angle is about ${t}°. The shortest side of the real frame is ${r * a} ft. Each real side must have the same ratio to its matching model side. Find the measures of the real frame.`,
      [
        ["Middle side of the real frame (ft)", r * b],
        ["Longest side of the real frame (ft)", r * c],
        pick("Rule that proves the triangles similar", RULES, SSS),
        ["Largest angle of the real frame (nearest degree)", t],
      ],
      "Find how many feet of the frame match one inch of the model. Similar triangles have congruent matching angles.",
    );
  },
  (i) => {
    const [C, A, B, D, E] = at(["CABDE", "PQRST", "KLMNO", "VWXYZ"], i);
    const [p, r] = at(
      SCALES.filter(([a, b]) => a < b),
      i,
    );
    const [a, b, c] = at(SHAPES, i + 2);
    const m = 3 + (i % 3);
    return q(
      `A pond is between ${A} and ${B}. You stand at ${C}. Stake ${D} is on ${C}${A}, and stake ${E} is on ${C}${B}. ${C}${D} = ${p * b * m} m, ${C}${A} = ${r * b * m} m, ${C}${E} = ${p * c * m} m, ${C}${B} = ${r * c * m} m and ${D}${E} = ${p * a * m} m. Use similar triangles to find ${A}${B}. ${FRACTION_NOTE}`,
      [
        [`Ratio ${C}${A}/${C}${D}`, r / p],
        pick(`Reason why the two angles at ${C} are congruent`, WHY_EQUAL, WHY_EQUAL[1]),
        [`Distance ${A}${B} (m)`, r * a * m],
      ],
      `Compare triangle ${C}${D}${E} with triangle ${C}${A}${B}. Check two side ratios and the angle between the sides.`,
    );
  },
);

// ---------- 554: SSS and SAS similarity ----------

const SAS_RESULTS = [
  "Yes, by SAS similarity",
  "No, the side ratios are different",
  "These facts do not decide",
];
const triangleTests = rotate(
  (i) => {
    const [one, two] = at(TRIANGLES, i);
    const [p, r] = at(SCALES, i);
    const [a, b, c] = at(SHAPES, i + 1);
    const similar = i % 4 !== 1;
    const order = at(ORDERS, i + 1);
    // Sides opposite to vertices 0, 1 and 2 of the first triangle.
    const mine = at(ORDERS, i * 2 + 1).map((k) => [a, b, c][k]);
    const yours = [0, 0, 0];
    order.forEach((v, k) => {
      yours[v] = 2 * r * mine[k] + (!similar && mine[k] === b ? 1 : 0);
    });
    const list = (names: string, opposite: number[], scale: number) =>
      `${names[0]}${names[1]} = ${opposite[2] * scale} cm, ${names[1]}${names[2]} = ${opposite[0] * scale} cm and ${names[2]}${names[0]} = ${opposite[1] * scale} cm`;
    const statement = (o: number[]) => `△${one} ~ △${o.map((k) => two[k]).join("")}`;
    const wrong = ORDERS.filter((o) => o !== order).map(statement);
    const options = similar
      ? [statement(order), wrong[i % 5], wrong[(i + 1) % 5], NOT_SIMILAR]
      : [wrong[i % 5], wrong[(i + 1) % 5], wrong[(i + 2) % 5], NOT_SIMILAR];
    return q(
      `Triangle ${one} has ${list(one, mine, 2 * p)}. Triangle ${two} has ${list(two, yours, 1)}. Divide each side of ${two} by the matching side of ${one}. ${FRACTION_NOTE}`,
      [
        ["Ratio of the shortest sides", r / p],
        ["Ratio of the middle sides", (2 * r * b + (similar ? 0 : 1)) / (2 * p * b)],
        ["Ratio of the longest sides", r / p],
        pick("Conclusion", options.sort(), similar ? statement(order) : NOT_SIMILAR),
      ],
      "Put the sides of each triangle in order of size. For SSS similarity, all three ratios must be equal.",
    );
  },
  (i) => {
    const [one, two] = at(TRIANGLES, i + 2);
    const [p, r] = at(SCALES, i + 4);
    const [short, , long] = at(SHAPES, i);
    const kind = i % 3;
    const [A, B, C] = one;
    const [D, E, F] = two;
    // With the angle at the second vertex, two different triangles have these measures.
    const t = kind === 2 ? 14 + (i % 6) : 38 + ((i * 11) % 60);
    const [ab, ac] = [2 * p * long, 2 * p * short];
    const [de, df] = [2 * r * long, 2 * r * short + (kind === 1 ? 1 : 0)];
    const [m, n] = kind === 2 ? [B, E] : [A, D];
    return q(
      `Triangle ${one} has ${A}${B} = ${ab} cm, ${A}${C} = ${ac} cm and ∠${m} = ${t}°. Triangle ${two} has ${D}${E} = ${de} cm, ${D}${F} = ${df} cm and ∠${n} = ${t}°. Is △${one} similar to △${two}, in this order? ${FRACTION_NOTE}`,
      [
        [`Ratio ${D}${E}/${A}${B}`, de / ab],
        [`Ratio ${D}${F}/${A}${C}`, df / ac],
        pick("Conclusion", SAS_RESULTS, SAS_RESULTS[kind]),
      ],
      "Compare the two ratios. Then check that the equal angles are between the two sides.",
    );
  },
  (i) => {
    const [one, two] = at(TRIANGLES, i + 3);
    const [p, r] = at(SCALES, i + 8);
    const shape = at(SHAPES, i + 4);
    const [a, b, c] = shape;
    const t = angleBetween(shape);
    // The included angle is at vertex s of triangle 1.
    const s = i % 3;
    const [A, B, C] = [0, 1, 2].map((k) => one[(s + k) % 3]);
    const [D, E, F] = [0, 1, 2].map((k) => two[(s + k) % 3]);
    return q(
      `You want to prove that △${one} ~ △${two}, in this order. ${A}${B} = ${3 * p * a} cm, ${A}${C} = ${3 * p * b} cm and ∠${A} is about ${t}°. ${D}${E} = ${3 * r * a} cm and ${D}${F} = ${3 * r * b} cm. ${FRACTION_NOTE}`,
      [
        [`Scale factor from △${one} to △${two}`, r / p],
        pick(
          "Angle fact that completes a proof by SAS similarity",
          [...two].map((n) => `∠${n} ≅ ∠${A}`),
          `∠${D} ≅ ∠${A}`,
        ),
        [`If ${B}${C} = ${3 * p * c} cm, length of ${E}${F} for a proof by SSS (cm)`, 3 * r * c],
      ],
      "SAS similarity uses the angle between the two sides. SSS similarity needs three equal ratios.",
    );
  },
  (i) => {
    const [a, b, c] = at(SHAPES, i + 5);
    const [p, r] = at(SCALES, i + 2);
    const right = i % 3;
    const good = [r * c, r * a, r * b].map((n) => 2 * n);
    const near = [2 * r * b, 2 * r * c + 1, 2 * r * a];
    const added = [2 * p * a + 3, 2 * p * c + 3, 2 * p * b + 3];
    const candidates =
      right === 0 ? [good, near, added] : right === 1 ? [added, good, near] : [near, added, good];
    const names = ["Triangle 1", "Triangle 2", "Triangle 3"];
    return q(
      `Triangle T has sides of ${2 * p * a} in, ${2 * p * b} in and ${2 * p * c} in. ${candidates.map((s, k) => `${names[k]}: ${s[0]} in, ${s[1]} in, ${s[2]} in.`).join(" ")} One of these three triangles is similar to triangle T. ${FRACTION_NOTE}`,
      [
        pick("Triangle that is similar to T", names, names[right]),
        ["Scale factor from T to the similar triangle", r / p],
        ["Perimeter of the similar triangle (in)", 2 * r * (a + b + c)],
      ],
      "Put the sides of each triangle in order of size. Compare shortest with shortest, middle with middle and longest with longest.",
    );
  },
);

// ---------- 555: triangle proportionality ----------

/** [first part, second part, multiplier for side 1, multiplier for side 2]. */
const parts: [number, number, number, number][] = [
  [3, 2, 3, 5],
  [4, 3, 2, 3],
  [2, 5, 3, 2],
  [5, 3, 2, 4],
  [3, 4, 4, 3],
  [5, 2, 3, 4],
  [2, 3, 5, 3],
  [7, 3, 2, 3],
  [3, 5, 4, 2],
  [4, 5, 3, 2],
  [5, 4, 2, 5],
  [2, 7, 2, 3],
];
const CROSSED = ["ABCDE", "PQRST", "KLMNO", "RSTUV", "FGHJK"];
const proportionality = rotate(
  (i) => {
    const [A, B, C, D, E] = at(CROSSED, i);
    const [s, t, m, n] = at(parts, i);
    return q(
      `In triangle ${A}${B}${C}, ${D} is on ${A}${B} and ${E} is on ${A}${C}. ${D}${E} is parallel to ${B}${C}. ${A}${D} = ${s * m} cm, ${D}${B} = ${t * m} cm and ${A}${E} = ${s * n} cm. Find these lengths.`,
      [
        [`Length of ${E}${C} (cm)`, t * n],
        [`Length of ${A}${C} (cm)`, (s + t) * n],
      ],
      `The parallel line divides the two sides proportionally. Write ${A}${D}/${D}${B} equal to the matching ratio on ${A}${C}.`,
    );
  },
  (i) => {
    const [A, B, C, D, E] = at(CROSSED, i + 1);
    const [s, t, m, n] = at(parts, i + 3);
    const yes = i % 2 === 0;
    const whole = (s + t) * n * 2;
    const near = s * n * 2 + (yes ? 0 : 1);
    return q(
      `In triangle ${A}${B}${C}, ${D} is on ${A}${B} and ${E} is on ${A}${C}. ${A}${B} = ${2 * (s + t) * m} cm, ${D}${B} = ${2 * t * m} cm, ${A}${C} = ${whole} cm and ${A}${E} = ${near} cm. Decide if ${D}${E} is parallel to ${B}${C}. ${FRACTION_NOTE}`,
      [
        [`Length of ${A}${D} (cm)`, 2 * s * m],
        [`Ratio ${A}${D}/${A}${B}`, s / (s + t)],
        [`Ratio ${A}${E}/${A}${C}`, near / whole],
        pick(
          "Conclusion",
          [`${D}${E} is parallel to ${B}${C}`, `${D}${E} is not parallel to ${B}${C}`],
          `${D}${E} is ${yes ? "" : "not "}parallel to ${B}${C}`,
        ),
      ],
      `Measure both distances from the same vertex ${A}. Compare the two ratios.`,
    );
  },
  (i) => {
    const [A, B, C, D, E] = at(CROSSED, i + 2);
    const [s, t, m, n] = at(parts, i + 6);
    return q(
      `In triangle ${A}${B}${C}, ${D} is on ${A}${B} and ${E} is on ${A}${C}. ${D}${E} is parallel to ${B}${C}. The whole side ${A}${B} is ${(s + t) * m} m, ${A}${D} = ${s * m} m and ${E}${C} = ${t * n} m. Find these lengths.`,
      [
        [`Length of ${D}${B} (m)`, t * m],
        [`Length of ${A}${E} (m)`, s * n],
      ],
      `${A}${B} is a whole side, and ${E}${C} is only a part of a side. Find both parts of ${A}${B} first.`,
    );
  },
  (i) => {
    const [A, B, C, D, E] = at(CROSSED, i + 3);
    const [s, t, m, n] = at(parts, i + 9);
    return q(
      `In triangle ${A}${B}${C}, ${D} is on ${A}${B} and ${E} is on ${A}${C}. ${A}${D} = ${s * m} cm, ${D}${B} = ${t * m} cm and ${A}${C} = ${(s + t) * n} cm. Find the lengths that make ${D}${E} parallel to ${B}${C}.`,
      [
        [`Length of ${A}${E} (cm)`, s * n],
        [`Length of ${E}${C} (cm)`, t * n],
      ],
      `${A}${C} is the whole side. Compare each part with the whole side, or divide ${A}${C} in the same ratio as ${A}${B}.`,
    );
  },
  (i) => {
    const [A, B, C, D, E] = at(CROSSED, i + 4);
    const [s, t, m, n] = at(parts, i + 1);
    const x = Math.min(s * m, s * n) - 1 - (i % 2);
    return q(
      `In triangle ${A}${B}${C}, ${D} is on ${A}${B} and ${E} is on ${A}${C}. ${A}${D} = (${linear(1, s * m - x)}) cm, ${D}${B} = ${t * m} cm, ${A}${E} = (${linear(1, s * n - x)}) cm and ${E}${C} = ${t * n} cm. Find x so that ${D}${E} must be parallel to ${B}${C}.`,
      [
        ["Value of x", x],
        [`Length of ${A}${D} (cm)`, s * m],
        [`Length of ${A}${E} (cm)`, s * n],
      ],
      `${D}${E} is parallel to ${B}${C} when the sides are divided in the same ratio. Write a proportion with the two expressions.`,
    );
  },
);

// ---------- 556: midsegments and parallel lines ----------

const midsegmentProof = (i: number) => {
  const [A, B, C, D, E] = at(CROSSED, i);
  const F = "Z";
  const set = Math.floor(i / 3) % 4;
  const start = `In △${A}${B}${C}`;
  const [a, b, c] = at(SHAPES, i + 2).map((n) => 2 * n + 2 * (i % 3));
  const kinds: (() => { made: ReturnType<typeof proof>; last: Field; use: string })[] = [
    () => ({
      made: proof(
        `${start}, ${D} is the midpoint of ${A}${B} and ${E} is the midpoint of ${A}${C}`,
        `${D}${E} ∥ ${B}${C} and ${D}${E} = ½ ${B}${C}`,
        [
          [`${D} and ${E} are midpoints`, "Given"],
          [
            `${A}${D}/${A}${B} = 1/2 and ${A}${E}/${A}${C} = 1/2`,
            "Definition of midpoint",
            `${A}${D}/${D}${B} = 1/2 and ${A}${E}/${E}${C} = 1/2`,
            `${A}${D}/${A}${E} = 1/2 and ${A}${B}/${A}${C} = 1/2`,
          ],
          [`∠${A} ≅ ∠${A}`, REFLEXIVE],
          [
            `△${A}${D}${E} ~ △${A}${B}${C}`,
            SAS,
            `△${A}${D}${E} ≅ △${A}${B}${C}`,
            `△${A}${D}${E} ~ △${B}${C}${A}`,
          ],
          [
            `${D}${E}/${B}${C} = 1/2`,
            SIDES_RATIO,
            `${D}${E}/${A}${B} = 1/2`,
            `${B}${C}/${D}${E} = 1/2`,
          ],
          [
            `∠${A}${D}${E} ≅ ∠${A}${B}${C}`,
            SAME_ANGLES,
            `∠${A}${D}${E} ≅ ∠${A}${C}${B}`,
            `∠${A}${D}${E} ≅ ∠${B}${A}${C}`,
          ],
          [`${D}${E} ∥ ${B}${C}`, "Congruent corresponding angles show that lines are parallel"],
        ],
        (
          [
            ["r2", "s4", "r7"],
            ["s2", "r4", "r5"],
            ["r3", "s5", "r6"],
            ["r4", "s6", "r7"],
          ] as Blank[][]
        )[set],
        i,
        ["SSS congruence"],
      ),
      last: [`Length of ${D}${E} (cm)`, c / 2],
      use: `${B}${C} = ${c} cm`,
    }),
    () => ({
      made: proof(
        `${start}, ${D} is the midpoint of ${A}${B}. The line through ${D} parallel to ${B}${C} meets ${A}${C} at ${E}`,
        `${E} is the midpoint of ${A}${C}`,
        [
          [`${D} is the midpoint of ${A}${B} and ${D}${E} ∥ ${B}${C}`, "Given"],
          [
            `${A}${D}/${D}${B} = ${A}${E}/${E}${C}`,
            "Triangle Proportionality Theorem",
            `${A}${D}/${D}${B} = ${E}${C}/${A}${E}`,
            `${A}${D}/${D}${B} = ${D}${E}/${B}${C}`,
          ],
          [
            `${A}${D} = ${D}${B}`,
            "Definition of midpoint",
            `${A}${D} = ${A}${E}`,
            `${A}${B} = ${D}${B}`,
          ],
          [
            `${A}${E}/${E}${C} = 1`,
            "Substitution Property of Equality",
            `${A}${E}/${E}${C} = 1/2`,
            `${A}${E}/${A}${C} = 1`,
          ],
          [`${A}${E} = ${E}${C}`, "Multiplication Property of Equality"],
          [`${E} is the midpoint of ${A}${C}`, "Definition of midpoint"],
        ],
        (
          [
            ["r2", "s3", "r4"],
            ["s2", "r3", "r5"],
            ["r2", "s4", "r6"],
            ["s3", "r4", "r5"],
          ] as Blank[][]
        )[set],
        i,
        [SAME_ANGLES, "Triangle Angle-Sum Theorem"],
      ),
      last: [`Length of ${A}${E} (cm)`, b / 2],
      use: `${A}${C} = ${b} cm`,
    }),
    () => ({
      made: proof(
        `${start}, ${D}, ${E} and ${F} are the midpoints of ${A}${B}, ${A}${C} and ${B}${C}`,
        `The perimeter of △${D}${E}${F} is half of the perimeter of △${A}${B}${C}`,
        [
          [`${D}, ${E} and ${F} are midpoints`, "Given"],
          [
            `${D}${E}, ${E}${F} and ${D}${F} are midsegments of △${A}${B}${C}`,
            "Definition of midsegment",
            `${D}${E}, ${E}${F} and ${D}${F} are medians of △${A}${B}${C}`,
            `${D}${E}, ${E}${F} and ${D}${F} are altitudes of △${A}${B}${C}`,
          ],
          [
            `${D}${E} = ½ ${B}${C}, ${E}${F} = ½ ${A}${B} and ${D}${F} = ½ ${A}${C}`,
            "Triangle Midsegment Theorem",
            `${D}${E} = ½ ${A}${B}, ${E}${F} = ½ ${A}${C} and ${D}${F} = ½ ${B}${C}`,
            `${D}${E} = 2 ${B}${C}, ${E}${F} = 2 ${A}${B} and ${D}${F} = 2 ${A}${C}`,
          ],
          [
            `${D}${E} + ${E}${F} + ${D}${F} = ½ ${B}${C} + ½ ${A}${B} + ½ ${A}${C}`,
            "Addition Property of Equality",
          ],
          [
            `${D}${E} + ${E}${F} + ${D}${F} = ½(${B}${C} + ${A}${B} + ${A}${C})`,
            "Distributive Property",
            `${D}${E} + ${E}${F} + ${D}${F} = 2(${B}${C} + ${A}${B} + ${A}${C})`,
            `${D}${E} + ${E}${F} + ${D}${F} = ${B}${C} + ${A}${B} + ${A}${C}`,
          ],
        ],
        (
          [
            ["r3", "r4", "s5"],
            ["r2", "s3", "r5"],
            ["s2", "r3", "r4"],
            ["s3", "r4", "r5"],
          ] as Blank[][]
        )[set],
        i,
        ["Triangle Angle-Sum Theorem", "Definition of midpoint"],
      ),
      last: [`Perimeter of △${D}${E}${F} (cm)`, (a + b + c) / 2],
      use: `${A}${B} = ${a} cm, ${A}${C} = ${b} cm and ${B}${C} = ${c} cm`,
    }),
  ];
  return kinds[i % 3]();
};
const midsegments = rotate(
  (i) => {
    const [P, Q, R, M, N] = at(["PQRMN", "ABCDE", "UWYVR", "GHKST"], i);
    const x = 3 + ((i * 5) % 9);
    const [a, c] = at(
      [
        [3, 4],
        [2, 3],
        [4, 5],
        [1, 5],
        [5, 7],
      ],
      i,
    );
    const mid = a * x + at([-2, 3, 5, 4, -3], i) + (i % 2);
    return q(
      `In triangle ${P}${Q}${R}, ${M} is the midpoint of ${P}${Q} and ${N} is the midpoint of ${P}${R}. ${M}${N} = (${linear(a, mid - a * x)}) cm and ${Q}${R} = (${linear(c, 2 * mid - c * x)}) cm. Find these values.`,
      [
        ["Value of x", x],
        [`Length of ${M}${N} (cm)`, mid],
        [`Length of ${Q}${R} (cm)`, 2 * mid],
      ],
      `${M}${N} is a midsegment. Compare its length with the length of ${Q}${R}. Write an equation.`,
    );
  },
  (i) => {
    const [s, t] = at(SCALES, i);
    const [m, n] = [20 + 5 * (i % 4), 30 - 2 * (i % 6)];
    const what = at(
      ["parallel streets cross two straight roads", "parallel fences cross two straight paths"],
      i,
    );
    return q(
      `Three ${what}. They cut the first one into parts of ${s * m} m and ${t * m} m. On the second one, the part that matches ${s * m} m is ${s * n} m long. Find these lengths.`,
      [
        ["Other part of the second one (m)", t * n],
        ["Total length of the two parts of the second one (m)", (s + t) * n],
      ],
      "Three parallel lines divide two transversals proportionally. Match the parts in the same order.",
    );
  },
  (i) => {
    const [a, b, c] = at(SHAPES, i).map((n) => 2 * n + 1 + (i % 4));
    const [A, B, C] = at(["ABC", "JKL", "RST", "UVW"], i);
    return i % 2
      ? q(
          `X, Y and Z are the midpoints of the sides of triangle ${A}${B}${C}. XY = ${a} cm, YZ = ${b} cm and ZX = ${c} cm. YZ is parallel to ${B}${C}. Find these lengths.`,
          [
            [`Length of ${B}${C} (cm)`, 2 * b],
            [`Perimeter of triangle ${A}${B}${C} (cm)`, 2 * (a + b + c)],
          ],
          "Each side of triangle XYZ is a midsegment. A midsegment is half as long as the side that is parallel to it.",
        )
      : q(
          `X, Y and Z are the midpoints of ${A}${B}, ${B}${C} and ${C}${A}. ${A}${B} = ${2 * a} cm, ${B}${C} = ${2 * b} cm and ${C}${A} = ${2 * c} cm. Draw triangle XYZ. Find these lengths.`,
          [
            ["Length of XY (cm)", c],
            ["Length of ZX (cm)", b],
            ["Perimeter of triangle XYZ (cm)", a + b + c],
          ],
          "Find the side of the large triangle that does not touch the midsegment. The midsegment is parallel to this side.",
        );
  },
  (i) => {
    const [A, B, C, D, E] = at(CROSSED, i + 2);

    // Half of sides AB, AC and BC. The sides decide the angle at B.
    const [a, b, c] = at(SHAPES, i + 3).map((n) => n * 2 + (i % 4));
    const angle = angleBetween([a, c, b]);
    return q(
      `A wall frame is triangle ${A}${B}${C}. A beam joins the midpoint ${D} of ${A}${B} to the midpoint ${E} of ${A}${C}. ${A}${D} = ${a} ft, ${A}${C} = ${2 * b} ft and ${B}${C} = ${2 * c} ft. ∠${A}${B}${C} measures about ${angle}°. Find these measures.`,
      [
        [`Length of beam ${D}${E} (ft)`, c],
        [`Perimeter of triangle ${A}${D}${E} (ft)`, a + b + c],
        [`Measure of ∠${B}${D}${E} (nearest degree)`, 180 - angle],
      ],
      "The beam is a midsegment. It is parallel to the third side and half as long. Side ".concat(
        `${A}${B} is a transversal of the two parallel segments.`,
      ),
    );
  },
  (i) => {
    const { made, last, use } = midsegmentProof(i);
    return q(
      `Complete the proof. Then use the result.\n${made.text}\nUse the result: ${use}.`,
      [...made.fields, last],
      "Read the steps before and after each blank. A midpoint divides a segment into two congruent parts.",
    );
  },
);

// ---------- 557: angle bisector theorem ----------

const BISECTED = ["ABCD", "PQRS", "KLMN", "RSTU", "XYZW"];
/** Adjacent sides s·m and t·m. The third side is (s + t)·n, and the three sides make a triangle. */
const bisected = (i: number) => {
  const [s, t] = at(
    [
      [2, 3],
      [5, 4],
      [3, 5],
      [4, 3],
      [5, 7],
      [3, 2],
      [4, 7],
      [6, 5],
      [3, 4],
      [7, 5],
      [5, 3],
      [5, 6],
    ],
    i,
  );
  const m = 3 + ((i * 3) % 5);
  return { s, t, m, n: m - 1 };
};
const SEGMENTS = ["median", "angle bisector", "altitude"];
const angleBisectors = rotate(
  (i) => {
    const [A, B, C, D] = at(BISECTED, i);
    const { s, t, m, n } = bisected(i);
    return q(
      `In triangle ${A}${B}${C}, ${A}${B} = ${s * m} cm, ${A}${C} = ${t * m} cm and ${B}${C} = ${(s + t) * n} cm. The bisector of ∠${A} meets ${B}${C} at ${D}. Find the two parts of ${B}${C}.`,
      [
        [`Length of ${B}${D} (cm)`, s * n],
        [`Length of ${D}${C} (cm)`, t * n],
      ],
      `${B}${D} is next to ${A}${B}, and ${D}${C} is next to ${A}${C}. The parts have the same ratio as these sides.`,
    );
  },
  (i) => {
    const [one, two] = at(TRIANGLES, i);
    const segment = at(SEGMENTS, i);
    const [p, r] = at(SCALES, i);
    const m = 4 + (i % 5);
    const x = 3 + ((i * 2) % 7);
    const [a, c] = i % 2 ? [1, 2] : [2, 1];
    const [first, second] = [2 * p * m, 2 * r * m];
    // A ratio of coefficients equal to the scale would give no single solution.
    const [u, v] = [a, r * a === p * c ? c + 1 : c];
    const k = m + 1 + (i % 4);
    return q(
      `Triangle ${one} is similar to triangle ${two}, in this order. ${one[0]}${one[1]} = ${2 * p * k} cm and ${two[0]}${two[1]} = ${2 * r * k} cm. The ${segment} from ${one[0]} is (${linear(u, first - u * x)}) cm long. The ${segment} from ${two[0]} is (${linear(v, second - v * x)}) cm long. Find these values.`,
      [
        ["Value of x", x],
        [`Length of the ${segment} from ${two[0]} (cm)`, second],
      ],
      `Two matching ${segment}s have the same ratio as two matching sides. Write a proportion with the two expressions.`,
    );
  },
  (i) => {
    const [A, B, C, D] = at(BISECTED, i + 1);
    const { s, t, m, n } = bisected(i + 4);
    return q(
      `In triangle ${A}${B}${C}, ${A}${D} bisects ∠${A}, and ${D} is on ${B}${C}. ${A}${B} = ${s * m} m, ${A}${C} = ${t * m} m and ${B}${D} = ${s * n} m. Find these lengths.`,
      [
        [`Length of ${D}${C} (m)`, t * n],
        [`Length of ${B}${C} (m)`, (s + t) * n],
      ],
      `Write ${B}${D}/${D}${C} equal to the ratio of the two sides that meet at ${A}. Keep the same order.`,
    );
  },
  (i) => {
    const [A, B, C, D] = at(BISECTED, i + 2);
    const { s, t, m, n } = bisected(i + 7);
    return q(
      `In triangle ${A}${B}${C}, the bisector of ∠${A} meets ${B}${C} at ${D}. ${B}${D} = ${s * n} in, ${D}${C} = ${t * n} in and ${A}${C} = ${t * m} in. Find these lengths.`,
      [
        [`Length of ${A}${B} (in)`, s * m],
        [`Perimeter of triangle ${A}${B}${C} (in)`, (s + t) * (m + n)],
      ],
      `The side ${A}${B} is unknown. Its matching part is ${B}${D}. Write a proportion with ${A}${C} and ${D}${C}.`,
    );
  },
  (i) => {
    const [A, B, C, D] = at(BISECTED, i + 3);
    const { s, t, m, n } = bisected(i + 2);
    const gap = (t - s) * n;
    return q(
      `In triangle ${A}${B}${C}, ${A}${D} bisects ∠${A}, and ${D} is on ${B}${C}. ${A}${B} = ${s * m} cm, ${A}${C} = ${t * m} cm, ${B}${D} = x cm and ${D}${C} = (${linear(1, gap)}) cm. Find these values.`,
      [
        ["Value of x", s * n],
        [`Length of ${B}${C} (cm)`, (s + t) * n],
      ],
      `Use ${A}${B}/${A}${C} = ${B}${D}/${D}${C}. Put the expressions into the proportion and solve it.`,
    );
  },
);

// ---------- 558: parts of similar triangles ----------

const similarParts = rotate(
  (i) => {
    const [one, two] = at(TRIANGLES, i);
    const [p, r] = at(SCALES, i);
    const [a, b] = at(SHAPES, i);
    return q(
      `Triangles ${one} and ${two} are similar, in this order. The altitude from ${one[1]} is ${p * a} cm long. The altitude from ${two[1]} is ${r * a} cm long. ${one[1]}${one[2]} = ${p * (b + 2)} cm. Find these values. ${FRACTION_NOTE}`,
      [
        [`Scale factor from ${one} to ${two}`, r / p],
        [`Length of ${two[1]}${two[2]} (cm)`, r * (b + 2)],
      ],
      "The two altitudes come from matching vertices. Their ratio equals the ratio of matching sides.",
    );
  },
  (i) => {
    const [one, two] = at(TRIANGLES, i + 1);
    const [p, r] = at(SCALES, i + 4);
    const [, b, c] = at(SHAPES, i + 2);
    const h = b - 1 - (i % 2);
    return q(
      `Triangle ${one} is similar to triangle ${two}, in this order. ${one[0]}${one[1]} = ${p * c} in, ${one[1]}${one[2]} = ${p * b} in and ${two[0]}${two[1]} = ${r * c} in. The altitude from ${two[2]} is ${r * h} in long. Find these lengths.`,
      [
        [`Length of ${two[1]}${two[2]} (in)`, r * b],
        [`Altitude from ${one[2]} (in)`, p * h],
      ],
      `Use ${one[0]}${one[1]} and ${two[0]}${two[1]} to find the scale factor. Check the direction for each length.`,
    );
  },
  (i) => {
    const [p, r] = at(SCALES, i + 8);
    const h = 2 + (i % 4);
    // The perimeter is long enough for a triangle with this side and this segment.
    const sum = h + 4 + Math.ceil(2 * Math.hypot(h, (h + 3) / 2)) + (i % 3);
    const what = at(["signs", "flags", "tiles"], i);
    const segment = at(["altitudes", "medians", "angle bisectors"], i + Math.floor(i / 3));
    return q(
      `Two triangular ${what} are similar. Two matching ${segment} are ${p * h} cm and ${r * h} cm long. The perimeter of the first triangle is ${p * sum} cm. One side of the second triangle is ${r * (h + 3)} cm. Find these lengths.`,
      [
        ["Perimeter of the second triangle (cm)", r * sum],
        ["Matching side of the first triangle (cm)", p * (h + 3)],
      ],
      `The ratio of matching ${segment} equals the ratio of matching sides and the ratio of the perimeters.`,
    );
  },
  (i) => {
    const base = at([50, 60, 45, 80, 72, 54, 64, 90, 70, 48, 66, 75], i);
    const small = at([35, 36, 27, 55, 48, 42, 40, 65, 45, 27, 42, 52], i);
    const h = at([5, 7, 4, 9, 11, 8, 13, 10, 6, 5, 9, 7], i);
    const place = at(["garden", "patio", "stage", "park"], i);
    return q(
      `Two triangular ${place} plans are similar. Their matching bases are ${base} yd and ${small} yd. The altitude to the base of the smaller plan is ${h} yd. Find these values. Use the exact scale factor for the altitude. ${FRACTION_NOTE}`,
      [
        ["Scale factor from the smaller plan to the larger plan", base / small],
        ["Altitude of the larger plan (yd, to the nearest hundredth)", round((h * base) / small)],
      ],
      "Find the scale factor from the smaller plan to the larger plan. Do not round before the last step.",
    );
  },
  (i) => {
    const [one, two] = at(TRIANGLES, i + 3);
    const [p, r] = at(SCALES, i + 6);
    const h = 4 + (i % 5);
    const side = 6 + ((i * 5) % 7);
    const foot = 1 + (i % 3);
    const [X, Y] = ["B", "C", "Q", "K", "M"].includes(one[0]) ? ["G", "O"] : ["O", "I"];
    return q(
      `Triangle ${one} is similar to triangle ${two}, in this order. ${one[0]}${X} is the altitude to ${one[1]}${one[2]}, and ${two[0]}${Y} is the altitude to ${two[1]}${two[2]}. ${one[0]}${X} = ${p * h} cm, ${two[0]}${Y} = ${r * h} cm, ${one[1]}${X} = ${p * foot} cm and ${two[1]}${two[2]} = ${r * side} cm. Find these lengths.`,
      [
        [`Length of ${two[1]}${Y} (cm)`, r * foot],
        [`Length of ${one[1]}${one[2]} (cm)`, p * side],
        [`Length of ${X}${one[2]} (cm)`, p * (side - foot)],
      ],
      "The altitudes divide the triangles into matching parts. All matching lengths have the same ratio as the altitudes.",
    );
  },
);

// ---------- 559: proofs with similar triangles ----------

const PROOF_SETS = (sets: Blank[][], i: number) => at(sets, i);
const NUMBERS = (i: number, shift: number) => {
  const [p, r] = at(SCALES, i + shift);
  return { p: 2 * p, r: 2 * r, m: 3 + ((i + shift) % 4), n: 2 + ((i * 3 + shift) % 5) };
};
const proofQuestion = (
  made: ReturnType<typeof proof>,
  use: string,
  last: Field,
  hint: string,
): Question =>
  q(
    `Complete the proof. Then use the result.\n${made.text}\nUse the result: ${use}`,
    [...made.fields, last],
    hint,
  );
const RIGHT_ANGLES = "Altitudes form right angles, and all right angles are congruent";
const similarityProofs = rotate(
  (i) => {
    const { p, r, m, n } = NUMBERS(i, 0);
    return proofQuestion(
      proof(
        "Acute △ABC ~ △DEF. BH is the altitude to AC, and ET is the altitude to DF",
        "BH/ET = AB/DE",
        [
          ["△ABC ~ △DEF, BH ⊥ AC and ET ⊥ DF", "Given"],
          ["∠A ≅ ∠D", SAME_ANGLES, "∠A ≅ ∠E", "∠A ≅ ∠ABH"],
          ["∠AHB ≅ ∠DTE", RIGHT_ANGLES, "∠ABH ≅ ∠DTE", "∠AHB ≅ ∠EDT"],
          ["△AHB ~ △DTE", AA, "△AHB ~ △TDE", "△AHB ≅ △DTE"],
          ["BH/ET = AB/DE", SIDES_RATIO],
        ],
        PROOF_SETS(
          [
            ["r2", "r3", "s4"],
            ["s2", "r4", "r5"],
            ["r2", "s3", "r4"],
            ["r3", "s4", "r5"],
          ],
          i,
        ),
        i,
        [SSS, REFLEXIVE],
      ),
      `AB = ${p * (m + n)} cm, DE = ${r * (m + n)} cm and BH = ${p * m} cm.`,
      ["Length of ET (cm)", r * m],
      "Each altitude makes a right triangle. Find two pairs of congruent angles in triangles AHB and DTE.",
    );
  },
  (i) => {
    const { p, r, m, n } = NUMBERS(i, 3);
    return proofQuestion(
      proof(
        "△ABC ~ △PQR. AM is the median to BC, and PN is the median to QR",
        "AM/PN = AB/PQ",
        [
          ["△ABC ~ △PQR, AM and PN are medians", "Given"],
          ["AB/PQ = BC/QR", SIDES_RATIO, "AB/PQ = QR/BC", "AB/QR = BC/PQ"],
          [
            "BC = 2 BM and QR = 2 QN",
            "Definition of median",
            "BC = 2 AM and QR = 2 PN",
            "BC = ½ BM and QR = ½ QN",
          ],
          ["AB/PQ = BM/QN", "Substitution Property of Equality"],
          ["∠B ≅ ∠Q", SAME_ANGLES, "∠B ≅ ∠R", "∠BAM ≅ ∠B"],
          ["△ABM ~ △PQN", SAS, "△ABM ~ △PNQ", "△ABM ≅ △PQN"],
          ["AM/PN = AB/PQ", SIDES_RATIO],
        ],
        PROOF_SETS(
          [
            ["r3", "s5", "r6"],
            ["r2", "s3", "r5"],
            ["r5", "s6", "r7"],
            ["s2", "r4", "r6"],
          ],
          i,
        ),
        i,
        [REFLEXIVE],
      ),
      `AB = ${p * (m + n)} cm, PQ = ${r * (m + n)} cm and PN = ${r * m} cm.`,
      ["Length of AM (cm)", p * m],
      "A median ends at the midpoint of a side. Compare half of BC with half of QR.",
    );
  },
  (i) => {
    const { p, r, m, n } = NUMBERS(i, 6);
    return proofQuestion(
      proof(
        "△ABC ~ △DEF. AX bisects ∠BAC, and DY bisects ∠EDF. X is on BC and Y is on EF",
        "AX/DY = AB/DE",
        [
          ["△ABC ~ △DEF, AX and DY are angle bisectors", "Given"],
          [
            "∠B ≅ ∠E and ∠BAC ≅ ∠EDF",
            SAME_ANGLES,
            "∠B ≅ ∠F and ∠BAC ≅ ∠E",
            "∠B ≅ ∠BAC and ∠E ≅ ∠EDF",
          ],
          [
            "m∠BAX = ½ m∠BAC and m∠EDY = ½ m∠EDF",
            BISECTOR,
            "m∠BAX = ½ m∠B and m∠EDY = ½ m∠E",
            "m∠BAX = 2 m∠BAC and m∠EDY = 2 m∠EDF",
          ],
          ["∠BAX ≅ ∠EDY", "Halves of congruent angles are congruent"],
          ["△ABX ~ △DEY", AA, "△ABX ~ △DYE", "△ABX ≅ △DEY"],
          ["AX/DY = AB/DE", SIDES_RATIO],
        ],
        PROOF_SETS(
          [
            ["r2", "s3", "r5"],
            ["r3", "r4", "s5"],
            ["s2", "r4", "r6"],
            ["r2", "r3", "s5"],
          ],
          i,
        ),
        i,
        [SAS, REFLEXIVE],
      ),
      `AX = ${p * m} cm, DY = ${r * m} cm and AB = ${p * (m + n)} cm.`,
      ["Length of DE (cm)", r * (m + n)],
      "The bisectors make two equal halves in each matching angle. Use one of these halves and one full angle.",
    );
  },
  (i) => {
    const { s, t, m, n } = bisected(i + 1);
    return proofQuestion(
      proof(
        "In △ABC, AD bisects ∠BAC and D is on BC. The line through C parallel to AD meets line BA at F",
        "BD/DC = AB/AC",
        [
          ["AD bisects ∠BAC and AD ∥ CF", "Given"],
          ["BD/DC = AB/AF", "Triangle Proportionality Theorem", "BD/DC = AF/AB", "BD/DC = AD/CF"],
          ["∠BAD ≅ ∠DAC", BISECTOR, "∠BAD ≅ ∠B", "∠DAC ≅ ∠ACB"],
          ["∠BAD ≅ ∠AFC", "Corresponding angles are congruent when lines are parallel"],
          ["∠DAC ≅ ∠ACF", ALTERNATE, "∠DAC ≅ ∠ACD", "∠DAC ≅ ∠B"],
          ["∠AFC ≅ ∠ACF", "Transitive Property of Congruence"],
          ["AF = AC", "Converse of the Isosceles Triangle Theorem", "AF = AB", "AF = CF"],
          ["BD/DC = AB/AC", "Substitution Property of Equality"],
        ],
        PROOF_SETS(
          [
            ["r2", "s5", "r7"],
            ["r4", "s7", "r8"],
            ["s2", "r5", "r6"],
            ["s3", "r4", "r7"],
          ],
          i,
        ),
        i,
      ),
      `AB = ${s * m} cm, AC = ${t * m} cm and BD = ${s * n} cm.`,
      ["Length of DC (cm)", t * n],
      "The parallel lines give two pairs of congruent angles. They show that triangle ACF is isosceles.",
    );
  },
  (i) => {
    const { p, r, m, n } = NUMBERS(i, 9);
    return proofQuestion(
      proof(
        "Segments AD and BC cross at E, and AB ∥ CD",
        "AE · CE = BE · DE",
        [
          ["AB ∥ CD", "Given"],
          ["∠A ≅ ∠D", ALTERNATE, "∠A ≅ ∠B", "∠A ≅ ∠C"],
          ["∠AEB ≅ ∠DEC", "Vertical angles are congruent", "∠AEB ≅ ∠AEC", "∠AEB ≅ ∠EDC"],
          ["△AEB ~ △DEC", AA, "△AEB ~ △CED", "△AEB ≅ △DEC"],
          ["AE/DE = BE/CE", SIDES_RATIO, "AE/CE = BE/DE", "AE/BE = CE/DE"],
          ["AE · CE = BE · DE", "Cross products of a proportion are equal"],
        ],
        PROOF_SETS(
          [
            ["r2", "s4", "r5"],
            ["s2", "r3", "r6"],
            ["r3", "r4", "s5"],
            ["r2", "s3", "r4"],
          ],
          i,
        ),
        i,
        [SSS],
      ),
      `AE = ${p * m} cm, BE = ${p * (m + n)} cm and DE = ${r * m} cm.`,
      ["Length of CE (cm)", r * (m + n)],
      "Find the congruent angles that the parallel lines make. Match A with D and B with C.",
    );
  },
  (i) => {
    const { p, r, m, n } = NUMBERS(i, 2);
    const [low, high] = p < r ? [p, r] : [r, p];
    return proofQuestion(
      proof(
        "In △ABC, D is on AB and E is on AC. AD/AB = AE/AC",
        "DE ∥ BC",
        [
          ["AD/AB = AE/AC", "Given"],
          ["∠A ≅ ∠A", REFLEXIVE, "∠A ≅ ∠B", "∠A ≅ ∠ADE"],
          ["△ADE ~ △ABC", SAS, "△ADE ~ △ACB", "△ADE ≅ △ABC"],
          ["∠ADE ≅ ∠ABC", SAME_ANGLES, "∠ADE ≅ ∠ACB", "∠ADE ≅ ∠AED"],
          ["DE ∥ BC", "Congruent corresponding angles show that lines are parallel"],
        ],
        PROOF_SETS(
          [
            ["r2", "r3", "s4"],
            ["s3", "r4", "r5"],
            ["s2", "r3", "r5"],
            ["r2", "s3", "r4"],
          ],
          i,
        ),
        i,
        [SSS, "Definition of midpoint"],
      ),
      `AD = ${low * m} cm, AB = ${high * m} cm and DE = ${low * n} cm.`,
      ["Length of BC (cm)", high * n],
      "The two triangles share an angle. The given ratios use the two sides next to this angle.",
    );
  },
  (i) => {
    const { p, r } = NUMBERS(i, 5);
    const [a, b, c] = at(SHAPES, i);
    return proofQuestion(
      proof(
        "△ABC ~ △DEF, and AB/DE = k",
        "The perimeter of △ABC divided by the perimeter of △DEF equals k",
        [
          ["△ABC ~ △DEF and AB/DE = k", "Given"],
          [
            "AB/DE = BC/EF = CA/FD = k",
            SIDES_RATIO,
            "AB/DE = EF/BC = FD/CA = k",
            "AB/BC = DE/EF = k",
          ],
          [
            "AB = k · DE, BC = k · EF and CA = k · FD",
            "Multiplication Property of Equality",
            "AB = DE/k, BC = EF/k and CA = FD/k",
            "AB = k + DE, BC = k + EF and CA = k + FD",
          ],
          ["AB + BC + CA = k · DE + k · EF + k · FD", "Addition Property of Equality"],
          [
            "AB + BC + CA = k(DE + EF + FD)",
            "Distributive Property",
            "AB + BC + CA = 3k(DE + EF + FD)",
            "AB + BC + CA = k + DE + EF + FD",
          ],
          ["(AB + BC + CA)/(DE + EF + FD) = k", "Division Property of Equality"],
        ],
        PROOF_SETS(
          [
            ["r2", "s3", "r5"],
            ["s2", "r3", "r6"],
            ["r2", "r4", "s5"],
            ["r3", "s5", "r6"],
          ],
          i,
        ),
        i,
        [SAME_ANGLES],
      ),
      `AB = ${p * a} cm, DE = ${r * a} cm and the perimeter of △DEF is ${r * (a + b + c)} cm.`,
      ["Perimeter of △ABC (cm)", p * (a + b + c)],
      "All three side ratios are equal to k. Write each side of ABC with k and a side of DEF.",
    );
  },
  (i) => {
    // These numbers keep both altitudes inside the triangle.
    const [p, r] = at(
      [
        [8, 10],
        [15, 12],
        [9, 12],
        [16, 12],
        [18, 15],
      ],
      i,
    );
    const [m, n] = [3 + (i % 4), 1];
    return proofQuestion(
      proof(
        "In acute △ABC, AD is the altitude to BC and BE is the altitude to AC",
        "AD/BE = AC/BC",
        [
          ["AD ⊥ BC and BE ⊥ AC", "Given"],
          ["∠ADC ≅ ∠BEC", RIGHT_ANGLES, "∠DAC ≅ ∠BEC", "∠ADC ≅ ∠ABC"],
          ["∠C ≅ ∠C", REFLEXIVE, "∠C ≅ ∠A", "∠C ≅ ∠B"],
          ["△ADC ~ △BEC", AA, "△ADC ~ △EBC", "△ADC ≅ △BEC"],
          ["AD/BE = AC/BC", SIDES_RATIO],
        ],
        PROOF_SETS(
          [
            ["r2", "s3", "r4"],
            ["s2", "r3", "r5"],
            ["r3", "s4", "r5"],
            ["r2", "r3", "s4"],
          ],
          i,
        ),
        i,
        [SAS, SAME_ANGLES],
      ),
      `AC = ${p * (m + n)} cm, BC = ${r * (m + n)} cm and AD = ${p * m} cm.`,
      ["Length of BE (cm)", r * m],
      "Look at the two right triangles that contain ∠C. Match the right angles first.",
    );
  },
);

// ---------- 560: geometric mean and similar right triangles ----------

const meanData: [k: number, m: number, n: number][] = [
  [5, 1, 3],
  [2, 2, 3],
  [3, 1, 4],
  [1, 4, 5],
  [6, 1, 2],
  [2, 3, 5],
  [7, 1, 3],
  [3, 2, 5],
  [1, 3, 8],
  [4, 2, 3],
  [5, 2, 3],
  [2, 1, 6],
];
const altitudeNames = ["ABCD", "PQRS", "JKLM", "XYZW", "EFGH"];
const geometricMean = rotate(
  (i) => {
    const [k0, m, n] = at(meanData, i);
    const k = k0 + 7 * Math.floor(i / 12);
    const [a, b] = [k * m * m, k * n * n];
    return q(
      `Find the positive geometric mean g of ${a} and ${b}. Check it with the proportion ${a}/g = g/${b}. ${FRACTION_NOTE}`,
      [
        ["Geometric mean g", k * m * n],
        [`Value of the ratio ${a}/g`, m / n],
      ],
      "Write the cross products of the proportion. Then find a positive number with this square.",
    );
  },
  (i) => {
    const [P, Q, R, S] = at(altitudeNames, i);
    const t = at([34, 28, 61, 52, 37, 23, 66, 41, 57, 32, 71, 48], i) + Math.floor(i / 12);
    const first = [`${P}${R}${S}`, `${P}${S}${R}`, `${S}${P}${R}`, `${R}${P}${S}`];
    const second = [`${R}${Q}${S}`, `${Q}${R}${S}`, `${S}${Q}${R}`, `${R}${S}${Q}`];
    const say = (u: string) => `△${P}${Q}${R} ~ △${u}`;
    return q(
      `Triangle ${P}${Q}${R} has a right angle at ${R}. ${S} is the foot of the altitude from ${R} to hypotenuse ${P}${Q}. ∠${P} measures ${t}°. Compare the three right triangles.`,
      [
        [`Measure of ∠${P}${R}${S} (degrees)`, 90 - t],
        [`Measure of ∠${Q}${R}${S} (degrees)`, t],
        spread(
          `Statement for the small triangle with vertex ${P}`,
          i,
          say(first[0]),
          ...first.slice(1).map(say),
        ),
        spread(
          `Statement for the small triangle with vertex ${Q}`,
          i + 2,
          say(second[0]),
          ...second.slice(1).map(say),
        ),
      ],
      "Each small triangle has a right angle and shares one angle with the large triangle. Match congruent angles in the same position.",
    );
  },
  (i) => {
    const [a0, b] = at(
      [
        [4, 6],
        [3, 10],
        [5, 8],
        [2, 13],
        [7, 9],
        [6, 11],
        [12, 5],
        [8, 9],
        [15, 4],
        [3, 14],
        [10, 7],
        [6, 13],
      ],
      i,
    );
    const a = a0 + 12 * Math.floor(i / 12);
    return q(
      `The positive geometric mean of ${a} and ${b} is √N. Find N. Then give the geometric mean as a decimal.`,
      [
        ["N", a * b],
        [`Geometric mean (${HUNDREDTH})`, round(Math.sqrt(a * b))],
      ],
      "The square of the geometric mean equals the product of the two numbers.",
    );
  },
  (i) => {
    const [A, B, C, D] = at(altitudeNames, i + 2);
    const [k0, m, n] = at(meanData, i + 5);
    const k = k0 + 3 * Math.floor(i / 12);
    const [near, far] = i % 2 ? [n, m] : [m, n];
    const [ad, db] = [k * near * near, k * far * far];
    return q(
      `Triangle ${A}${B}${C} has a right angle at ${C}. ${C}${D} is the altitude to hypotenuse ${A}${B}. ${A}${D} = ${ad} cm and ${D}${B} = ${db} cm. Triangle ${A}${C}${D} is similar to triangle ${C}${B}${D}, in this order.`,
      [
        spread(
          `Angle congruent to ∠${A}`,
          i,
          `∠${B}${C}${D}`,
          `∠${A}${C}${D}`,
          `∠${C}${B}${D}`,
          `∠${A}${D}${C}`,
        ),
        spread(
          `Missing length in ${A}${D}/${C}${D} = ${C}${D}/[?]`,
          i + 1,
          `${D}${B}`,
          `${A}${B}`,
          `${A}${C}`,
          `${B}${C}`,
        ),
        [`Length of altitude ${C}${D} (cm)`, k * m * n],
      ],
      "Use the order of the letters to match the sides of the two small triangles. The altitude is a side of both triangles.",
    );
  },
  (i) => {
    const times = [4, 9, 16, 25][i % 4];
    const x = 5 + ((i * 4) % 9);
    const [k, m, n] = at(meanData, i + 3);
    const [a, b] = [k * n * n, k * m * m];
    return q(
      `Part 1: The positive geometric mean of a number and ${times} times this number is ${x * Math.sqrt(times)}. Find the number. Part 2: The geometric mean of ${a} and a positive number b is ${k * m * n}. Find b.`,
      [
        ["Part 1: the number", x],
        ["Part 2: b", b],
      ],
      "The product of the two numbers equals the square of the geometric mean. Write an equation for each part.",
    );
  },
);

export const b45: SkillQuestions[] = [
  {
    id: "math.us-hs.skill.apply-properties-of-rhombi-and-squares-to-find-angle-measure",
    make: rotate(...only(rhombiAndSquares, 5, 0, 2, 4)),
  },
  {
    id: "math.us-hs.skill.use-square-properties-to-find-side-lengths-diagonals-and-angles",
    make: rotate(...only(rhombiAndSquares, 5, 1, 3)),
  },
  {
    id: "math.us-hs.skill.classify-quadrilaterals-and-prove-that-a-quadrilateral-is-a",
    make: rotate(...only(classifyAndProve, 4, 1, 2, 3)),
  },
  {
    id: "math.us-hs.skill.classify-a-parallelogram-from-coordinates-as-a-rectangle-rhombus-or-square",
    make: rotate(...only(classifyAndProve, 4, 0)),
  },
  { id: "math.us-hs.skill.apply-kite-properties-and-solve-perimeterarea-problems", make: kites },
  {
    id: "math.us-hs.skill.apply-properties-of-trapezoids-and-isosceles-trapezoids-find",
    make: trapezoids,
  },
  {
    id: "math.us-hs.skill.compare-and-classify-quadrilaterals-based-on-their-propertie",
    make: compareQuadrilaterals,
  },
  {
    id: "math.us-hs.skill.determine-whether-a-dilation-is-an-enlargement-or-reduction",
    make: dilationScale,
  },
  {
    id: "math.us-hs.skill.graph-dilated-images-and-find-perimeter-relationships",
    make: dilatedFigures,
  },
  {
    id: "math.us-hs.skill.find-unknown-side-lengths-in-similar-polygons-using-proporti",
    make: rotate(...only(similarLengths, 6, 0, 2, 4, 5)),
  },
  {
    id: "math.us-hs.skill.decide-whether-two-polygons-are-similar",
    make: rotate(...only(similarLengths, 6, 1, 3)),
  },
  {
    id: "math.us-hs.skill.identify-pairs-of-congruent-angles-and-write-proportions-for",
    make: correspondingParts,
  },
  {
    id: "math.us-hs.skill.determine-whether-two-triangles-are-similar-using-the-aa-sim",
    make: aaSimilarity,
  },
  {
    id: "math.us-hs.skill.apply-sss-and-sas-similarity-to-real-world-proportional-reas",
    make: similarityProblems,
  },
  {
    id: "math.us-hs.skill.determine-whether-triangles-are-similar-using-sss-and-sas-si",
    make: triangleTests,
  },
  {
    id: "math.us-hs.skill.apply-the-triangle-proportionality-theorem-to-find-unknown-l",
    make: rotate(...only(proportionality, 5, 0, 2), ...only(midsegments, 5, 1)),
  },
  {
    id: "math.us-hs.skill.use-the-converse-of-the-triangle-proportionality-theorem",
    make: rotate(...only(proportionality, 5, 1, 3, 4)),
  },
  {
    id: "math.us-hs.skill.find-lengths-using-midsegments-and-apply-triangle-proportion",
    make: rotate(...only(midsegments, 5, 0, 2, 3)),
  },
  {
    id: "math.us-hs.skill.prove-the-triangle-midsegment-theorem-and-its-results",
    make: rotate(...only(midsegments, 5, 4)),
  },
  {
    id: "math.us-hs.skill.apply-the-triangle-angle-bisector-theorem-and-relate-special",
    make: rotate(...only(angleBisectors, 5, 0, 2, 3, 4)),
  },
  {
    id: "math.us-hs.skill.find-unknown-side-lengths-and-altitudes-in-similar-triangles",
    make: rotate(...only(similarParts, 5, 0, 1, 2, 3, 4), ...only(angleBisectors, 5, 1)),
  },
  {
    id: "math.us-hs.skill.write-proofs-involving-similar-triangle-theorems-and-special",
    make: similarityProofs,
  },
  {
    id: "math.us-hs.skill.find-the-geometric-mean-between-two-numbers-and-write-simila",
    make: rotate(...only(geometricMean, 5, 0, 2, 4)),
  },
  {
    id: "math.us-hs.skill.write-similarity-statements-for-the-altitude-to-the-hypotenuse",
    make: rotate(...only(geometricMean, 5, 1, 3)),
  },
];
