import { q, round, type Field } from "../im3-questions";
import { later, type SkillQuestions, unrepeated } from "./types";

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
const REFLEXIVE = "Reflexive Property of Congruence";
const AA = "AA similarity";
const SAS = "SAS similarity";
const SSS = "SSS similarity";

// ---------- 543: rhombi and squares ----------

const squareSides = [7, 5, 12, 9, 11, 6, 15, 8, 14, 13, 18, 20];

const rhombiAndSquares = rotate((i) => {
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
});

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
const RHOMBUS_FACTS = [
  "Congruent adjacent sides",
  "Perpendicular diagonals",
  "A diagonal that bisects opposite angles",
  "Congruent diagonals",
];
const PROVES = ["Rectangle", "Rhombus", "No more than a parallelogram"];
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
    const [A, B, C, D] = at(QUADS, i + 3 + Math.floor(i / 36));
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
    const pair = at(factPairs(), i * 5);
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
  [12, 16, 20, 35, 37],
  [15, 20, 25, 36, 39],
  [12, 9, 15, 35, 37],
  [24, 10, 26, 18, 30],
];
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
const article = (name: string) => `${/^[aeiou]/.test(name) ? "an" : "a"} ${name}`;
const KITE_RULE =
  "In this course, a trapezoid has exactly one pair of parallel sides. A kite has two pairs of congruent adjacent sides, and the two pairs have different lengths.";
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
    "Triangle",
    [
      [-3, -2],
      [5, -2],
      [5, 4],
    ],
    24,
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
function plotImage(points: Point[], letters: string, top: number, bottom: number, shown?: number) {
  // Start with the given vertex so the remaining entries follow the polygon in order.
  const vertices = points.map((_, i) => {
    const j = (i + (shown ?? 0)) % points.length;
    const [x, y] = points[j];
    return {
      name: letters[j] + "′",
      original: points[j],
      image: [(x * top) / bottom, (y * top) / bottom] as Point,
    };
  });
  const unknown = vertices.slice(shown === undefined ? 0 : 1);
  return {
    instruction: `Plot ${unknown.map((v) => v.name).join(", ")} in this order.`,
    fields: unknown.flatMap(({ name, image }): Field[] => [
      [`x-coordinate of ${name}`, image[0]],
      [`y-coordinate of ${name}`, image[1]],
    ]),
    chart: {
      kind: "polygon" as const,
      points: [],
      inputStart: 0,
      comparison: [...vertices.map((v) => v.original), vertices[0].original],
      ...(shown !== undefined && { given: vertices[0].image }),
      description: "The dashed outline shows the original figure. Your coordinates draw its image.",
    },
  };
}
const dilatedFigures = rotate(
  (i) => {
    const [name, points, perimeter] = at(FIGURES, i);
    const letters = at(LETTERS, i);
    const [top, bottom] = at(DILATIONS, i);
    const plot = plotImage(points, letters, top, bottom);
    return q(
      `${name} ${letters.slice(0, points.length)} has the vertices ${listOf(letters, points)}. Draw its image after a dilation about the origin with scale factor ${ratio(top, bottom)}. ${plot.instruction} Use the two perimeters to check the type of dilation. ${FRACTION_NOTE}`,
      [
        ...plot.fields,
        ["Perimeter of the original figure (units)", perimeter],
        ["Perimeter of the image (units)", (perimeter * top) / bottom],
        pick("Type of dilation", TYPES, typeOf(top / bottom)),
      ],
      "Multiply each coordinate by the scale factor. Use the Distance Formula for a slanted side.",
      plot.chart,
    );
  },
  (i) => {
    const [name, points, perimeter] = at(FIGURES, i + 5);
    const letters = at(LETTERS, i + 1);
    const d = at(DILATIONS, i + 2);
    const [top, bottom] = d;
    const known = points.findIndex(([x, y]) => x !== 0 && y !== 0);
    const shown = Math.max(0, known);
    const plot = plotImage(points, letters, top, bottom, shown);
    return q(
      `${name} ${letters.slice(0, points.length)} has the vertices ${listOf(letters, points)}. A dilation about the origin moves ${letters[shown]} to ${letters[shown]}′${fractionPoint(points[shown], d)}. Find the scale factor and draw the image. ${plot.instruction} ${FRACTION_NOTE}`,
      [
        ...plot.fields,
        ["Scale factor", top / bottom],
        ["Perimeter of the image (units)", (perimeter * top) / bottom],
      ],
      "Divide a nonzero coordinate of the image by the matching coordinate of the original vertex. Use this scale factor for all lengths and coordinates.",
      plot.chart,
    );
  },
  (i) => {
    const [name, points, perimeter] = at(FIGURES, i + 2);
    const letters = at(LETTERS, i + 3);
    const [top, bottom] = at(DILATIONS, i + 8);
    const plot = plotImage(points, letters, top, bottom);
    return q(
      `${name} ${letters.slice(0, points.length)} has the vertices ${listOf(letters, points)}. A dilation about the origin gives an image with a perimeter of ${ratio(perimeter * top, bottom)} units. Find the perimeter of the original figure. Find the positive scale factor and draw the image. ${plot.instruction} ${FRACTION_NOTE}`,
      [
        ...plot.fields,
        ["Perimeter of the original figure (units)", perimeter],
        ["Scale factor", top / bottom],
      ],
      "Find each side length of the original figure. The perimeter changes by the same factor as each side.",
      plot.chart,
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
    const swap = i % 2 === 1;
    return q(
      `In triangle ${one}, ∠${one[0]} = ${a}° and ∠${one[swap ? 2 : 1]} = ${swap ? c : b}°. In triangle ${two}, ∠${two[0]} = ${a}°. Find the other angles of triangle ${two} so that triangle ${one} is similar to triangle ${two}, in this order.`,
      [
        [`Measure of ∠${one[swap ? 1 : 2]} (degrees)`, swap ? b : c],
        [`Measure of ∠${two[1]} (degrees)`, b],
        [`Measure of ∠${two[2]} (degrees)`, c],
      ],
      `Find the third angle of triangle ${one}. Then match the angles in the order of the letters.`,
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
);

// ---------- 553: apply SSS and SAS similarity ----------

const WHY_EQUAL = [
  "They are vertical angles",
  "The two triangles share this angle",
  "They are corresponding angles of parallel lines",
];
/** The angle between the first two sides, to the nearest degree. */
const angleBetween = ([a, b, c]: [number, number, number]) =>
  Math.round((Math.acos((a * a + b * b - c * c) / (2 * a * b)) * 180) / Math.PI);
const FRAMES = ["sail", "roof frame", "bridge frame", "shelf support", "tent wall"];
const similarityProblems = rotate(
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
        [`If ${B}${C} = ${3 * p * c} cm, length of ${E}${F} after the proof (cm)`, 3 * r * c],
      ],
      "SAS similarity uses the angle between the two sides. After the proof, all three sides have the same scale factor.",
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
    return q(
      `In triangle ${A}${B}${C}, ${D} is on ${A}${B} and ${E} is on ${A}${C}. ${A}${B} = ${(s + t) * m} cm, ${D}${B} = ${t * m} cm and ${E}${C} = ${t * n} cm. Find the lengths that make ${D}${E} parallel to ${B}${C}.`,
      [
        [`Length of ${A}${D} (cm)`, s * m],
        [`Length of ${A}${E} (cm)`, s * n],
        [`Length of ${A}${C} (cm)`, (s + t) * n],
      ],
      `${D}${E} is parallel to ${B}${C} when the two sides are divided in the same ratio. Find ${A}${D} first. Then write a proportion.`,
    );
  },
);

// ---------- 556: midsegments and parallel lines ----------

/** The proof that a midsegment is parallel to the third side and half as long. */
const midsegmentProof = (i: number) => {
  const [A, B, C, D, E] = at(CROSSED, i);
  const start = `In △${A}${B}${C}`;
  const c = 14 + 2 * ((i * 7) % 29);
  return {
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
      )[i % 4],
      i,
      ["SSS congruence"],
    ),
    last: [`Length of ${D}${E} (cm)`, c / 2] as Field,
    use: `${B}${C} = ${c} cm`,
  };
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
    const [A, B, C, D] = at(BISECTED, i + 1);
    const { s, t, m, n } = bisected(i + 4);
    const x = Math.min(s, t) * n - 1 - (i % 2);
    return q(
      `In triangle ${A}${B}${C}, ${A}${D} bisects ∠${A}, and ${D} is on ${B}${C}. ${A}${B} = ${s * m} m, ${A}${C} = ${t * m} m, ${B}${D} = (${linear(1, s * n - x)}) m and ${D}${C} = (${linear(1, t * n - x)}) m. Find these values.`,
      [
        ["Value of x", x],
        [`Length of ${B}${C} (m)`, (s + t) * n],
      ],
      `Write ${B}${D}/${D}${C} equal to the ratio of the two sides that meet at ${A}. Keep the same order.`,
    );
  },
  (i) => {
    const [A, B, C, D] = at(BISECTED, i + 2);
    const { s, t, m, n } = bisected(i + 7);
    return q(
      `In triangle ${A}${B}${C}, the bisector of ∠${A} meets ${B}${C} at ${D}. ${B}${D} = ${s * n} in, ${D}${C} = ${t * n} in, ${A}${B} = x in and ${A}${C} = (${linear(1, (t - s) * m)}) in. Find these values.`,
      [
        ["Value of x", s * m],
        [`Perimeter of triangle ${A}${B}${C} (in)`, (s + t) * (m + n)],
      ],
      `Use ${A}${B}/${A}${C} = ${B}${D}/${D}${C}. Put the expressions into the proportion and solve it. Then add the three sides.`,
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
    const t = at([34, 28, 61, 52, 37, 23, 66, 41, 57, 32, 71, 48], i) + 2 * Math.floor(i / 12);
    const first = [`${P}${R}${S}`, `${P}${S}${R}`, `${S}${P}${R}`, `${R}${P}${S}`];
    const second = [`${R}${Q}${S}`, `${Q}${R}${S}`, `${S}${Q}${R}`, `${R}${S}${Q}`];
    const say = (u: string) => `△${P}${Q}${R} ~ △${u}`;
    return q(
      `Triangle ${P}${Q}${R} has a right angle at ${R}. ${S} is the foot of the altitude from ${R} to hypotenuse ${P}${Q}. ∠${P} measures ${t}°. Compare the three right triangles.${t === 45 ? " In each statement, match the shared acute angle to itself." : ""}`,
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

// ---------- 543: sides and angles of a rhombus from its diagonals ----------

/** The forms after RIGHT. No multiple of a row by 1, 2 or 3 is in RIGHT or in a different row. */
const MORE_RIGHT: [number, number, number][] = [
  [18, 24, 30],
  [15, 36, 39],
  [16, 30, 34],
  [28, 45, 53],
  [14, 48, 50],
  [40, 42, 58],
  [33, 56, 65],
  [11, 60, 61],
  [21, 28, 35],
  [20, 48, 52],
  [24, 70, 74],
  [48, 55, 73],
  [16, 63, 65],
  [36, 77, 85],
  [13, 84, 85],
  [39, 80, 89],
];
const rhombusMeasures = (i: number): Question => {
  const [A, B, C, D] = at(QUADS, i);
  const extra = i - RIGHT.length;
  const [short, long, side] =
    extra < 0
      ? RIGHT[i]
      : at(MORE_RIGHT, extra).map((n) => n * (1 + Math.floor(extra / MORE_RIGHT.length)));
  // The angle at A between diagonal AC and side AB.
  const [halfAC, halfBD] = i % 2 ? [long, short] : [short, long];
  const t = Math.round((Math.atan(halfBD / halfAC) * 180) / Math.PI);
  const unit = at(UNITS, i);
  return q(
    `${A}${B}${C}${D} is a rhombus. Its diagonals are ${A}${C} = ${2 * halfAC} ${unit} and ${B}${D} = ${2 * halfBD} ${unit}. They meet at V. The measure of ∠${B}${A}${C} is approximately ${t}°. Find the lengths. Use ${t}° to estimate the angles.`,
    [
      [`Side length ${A}${B} (${unit})`, side],
      [`Perimeter of the rhombus (${unit})`, 4 * side],
      [`Estimate of ∠${B}${A}${D} (degrees)`, 2 * t],
      [`Estimate of ∠${A}${B}${C} (degrees)`, 180 - 2 * t],
    ],
    `The diagonals of a rhombus bisect each other at right angles, and they bisect the angles. Draw right triangle ${A}V${B}.`,
  );
};

// ---------- 544: make a parallelogram a rhombus ----------

const rhombusEquations = (i: number): Question => {
  const [A, B, C, D] = at(QUADS, i + 1);
  const whole = `${A}${B}${C}${D}`;
  const [a, c] = at(
    [
      [5, 2],
      [3, 7],
      [6, 4],
      [2, 5],
      [8, 3],
      [4, 9],
      [7, 3],
    ],
    i,
  );
  const x = 3 + ((i * 4) % 9);
  const value = 13 + ((i * 7) % 29);
  const [first, second] = [linear(a, value - a * x), linear(c, value - c * x)];
  const sides = i % 2 === 0;
  return q(
    sides
      ? `${whole} is a parallelogram. ${A}${B} = (${first}) cm and ${B}${C} = (${second}) cm. Find x so that ${whole} is a rhombus.`
      : `${whole} is a parallelogram. ∠${B}${A}${C} measures (${first})° and ∠${D}${A}${C} measures (${second})°. Find x so that ${whole} is a rhombus.`,
    [
      pick("Fact that makes it a rhombus", RHOMBUS_FACTS, RHOMBUS_FACTS[sides ? 0 : 2]),
      ["Value of x", x],
      sides
        ? [`Length of ${A}${B} (cm)`, value]
        : [`Measure of ∠${B}${A}${D} (degrees)`, 2 * value],
    ],
    "Decide what a rhombus has that another parallelogram does not have. Write this fact as an equation.",
  );
};

/** The 28 pairs of different facts. The order of the two facts changes. */
const factPairs = later(() =>
  [0, 1, 2, 3, 4, 5, 6, 7].flatMap((r) =>
    [0, 1, 2, 3, 4, 5, 6, 7].flatMap((s) => (r < s ? [(r + s) % 2 ? [r, s] : [s, r]] : [])),
  ),
);

// ---------- 545: sides and angles of a kite ----------

/** Kites from the list above. The rounded angles at the two ends have an even sum. */
const kiteRows = later(() =>
  kiteData
    .map(([h, near, side, far, long]) => {
      const [a, c] = [near, far].map((n) => Math.round((2 * Math.atan(h / n) * 180) / Math.PI));
      return { h, near, side, far, long, a, c, b: (360 - a - c) / 2 };
    })
    .filter(({ b }) => Number.isInteger(b)),
);
const kiteMeasures = (i: number): Question => {
  const [A, B, C, D] = at(QUADS, i);
  const rows = kiteRows();
  const { h, near, side, far, long, a, c, b } = at(rows, i);
  const k = 1 + Math.floor(i / rows.length);
  const unit = at(UNITS, i);
  return q(
    `${A}${B}${C}${D} is a kite with ${A}${B} = ${A}${D} and ${C}${B} = ${C}${D}. Its diagonals meet at V. ${B}${D} = ${2 * h * k} ${unit}, ${A}V = ${near * k} ${unit} and ${C}V = ${far * k} ${unit}. Use ${a}° for ∠${A} and ${c}° for ∠${C}. Find these measures.`,
    [
      [`Length of ${A}${B} (${unit})`, side * k],
      [`Length of ${C}${B} (${unit})`, long * k],
      [`Perimeter of the kite (${unit})`, 2 * k * (side + long)],
      [`Measure of ∠${B} (degrees)`, b],
    ],
    `The diagonals of a kite are perpendicular, and ${A}${C} bisects ${B}${D}. The angles at ${B} and ${D} are congruent. All four angles add to 360°.`,
  );
};

// ---------- 547: one property in three families of quadrilaterals ----------

const familyProperties = (i: number): Question => {
  const [property, truth] = at(PROPERTIES, i);
  const shapes = [[1, 2, 3][i % 3], 4 + (i % 2), 6];
  const order = [0, 1, 2].map((k) => shapes[(k + Math.floor(i / 2)) % 3]);
  return q(
    `${KITE_RULE} Compare ${article(SHAPE_NAMES[order[0]])}, ${article(SHAPE_NAMES[order[1]])} and ${article(SHAPE_NAMES[order[2]])}. Decide how often each shape has ${property}.`,
    order.map((s) =>
      pick(
        `How often does ${article(SHAPE_NAMES[s])} have this property?`,
        TRUTH,
        TRUTH["ASN".indexOf(truth[s])],
      ),
    ),
    "Draw two different examples of each shape. A special case can have a property that other examples do not have.",
  );
};

export const b45: SkillQuestions[] = [
  {
    id: "math.us-hs.skill.apply-properties-of-rhombi-and-squares-to-find-angle-measure",
    make: rhombusMeasures,
  },
  {
    id: "math.us-hs.skill.use-square-properties-to-find-side-lengths-diagonals-and-angles",
    make: rhombiAndSquares,
  },
  {
    id: "math.us-hs.skill.classify-quadrilaterals-and-prove-that-a-quadrilateral-is-a",
    make: rhombusEquations,
  },
  {
    id: "math.us-hs.skill.classify-a-parallelogram-from-coordinates-as-a-rectangle-rhombus-or-square",
    make: rotate(...only(classifyAndProve, 2, 0)),
  },
  {
    id: "math.us-hs.skill.apply-kite-properties-and-solve-perimeterarea-problems",
    make: kiteMeasures,
  },
  {
    id: "math.us-hs.skill.apply-properties-of-trapezoids-and-isosceles-trapezoids-find",
    make: rotate(...only(trapezoids, 6, 3)),
  },
  {
    id: "math.us-hs.skill.compare-and-classify-quadrilaterals-based-on-their-propertie",
    make: familyProperties,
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
    make: rotate(...only(similarLengths, 5, 0, 2, 4)),
  },
  {
    id: "math.us-hs.skill.decide-whether-two-polygons-are-similar",
    make: rotate(...only(similarLengths, 5, 1, 3)),
  },
  {
    id: "math.us-hs.skill.identify-pairs-of-congruent-angles-and-write-proportions-for",
    make: unrepeated(correspondingParts),
  },
  {
    id: "math.us-hs.skill.determine-whether-two-triangles-are-similar-using-the-aa-sim",
    make: rotate(...only(aaSimilarity, 3, 0, 1)),
  },
  {
    id: "math.us-hs.skill.apply-sss-and-sas-similarity-to-real-world-proportional-reas",
    make: similarityProblems,
  },
  {
    id: "math.us-hs.skill.determine-whether-triangles-are-similar-using-sss-and-sas-si",
    make: rotate(...only(triangleTests, 4, 1, 2)),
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
    make: rotate(...only(midsegments, 5, 0)),
  },
  {
    id: "math.us-hs.skill.prove-the-triangle-midsegment-theorem-and-its-results",
    make: rotate(...only(midsegments, 5, 4)),
  },
  {
    id: "math.us-hs.skill.apply-the-triangle-angle-bisector-theorem-and-relate-special",
    make: angleBisectors,
  },
  {
    id: "math.us-hs.skill.find-unknown-side-lengths-and-altitudes-in-similar-triangles",
    make: similarParts,
  },
  {
    id: "math.us-hs.skill.write-proofs-involving-similar-triangle-theorems-and-special",
    make: unrepeated(similarityProofs),
  },
  {
    id: "math.us-hs.skill.find-the-geometric-mean-between-two-numbers-and-write-simila",
    make: rotate(...only(geometricMean, 4, 0, 2, 3)),
  },
  {
    id: "math.us-hs.skill.write-similarity-statements-for-the-altitude-to-the-hypotenuse",
    make: unrepeated(rotate(...only(geometricMean, 4, 1))),
  },
  {
    id: "math.us-hs.skill.name-a-parallelogram-from-facts-about-its-sides-angles-and-diagonals",
    make: rotate(...only(classifyAndProve, 2, 1)),
  },
  {
    id: "math.us-hs.skill.use-aa-similarity-and-parallel-lines-to-find-lengths",
    make: rotate(...only(aaSimilarity, 3, 2)),
  },
  {
    id: "math.us-hs.skill.decide-whether-triangles-are-similar-with-sss-similarity",
    make: rotate(...only(triangleTests, 4, 0, 3)),
  },
];
