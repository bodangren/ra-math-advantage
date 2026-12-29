import { q, round, type Field } from "../im3-questions";
import { unrepeated, type SkillQuestions } from "./types";

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
const num = (x: number) => String(round(x, 9) + 0).replace("-", "−");
/** A later term of a sum, with its sign. */
const plus = (c: number, name = "") =>
  `${c < 0 ? " − " : " + "}${Math.abs(c) === 1 && name ? "" : num(Math.abs(c))}${name}`;
const first = (c: number, name: string) =>
  `${c < 0 ? "−" : ""}${Math.abs(c) === 1 ? "" : num(Math.abs(c))}${name}`;
const FRACTION = "You can enter a fraction such as −3/4.";
const ORDINALS = ["First", "Second", "Third", "Fourth"];
/** All angles of one interval in order, each in its own field. */
const angles = (values: number[]): Field[] =>
  values.map((value, i) => [`${ORDINALS[i]} angle (degrees)`, value]);
const inInterval = (from: number, base: number[], period: number) =>
  base
    .flatMap((angle) => [-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map((k) => angle + k * period))
    .filter((angle, i, all) => angle >= from && angle < from + 360 && all.indexOf(angle) === i)
    .sort((a, b) => a - b);
const interval = (from: number) => `${num(from)}° ≤ θ < ${num(from + 360)}°`;

// ---------- all angles with a given exact value ----------

const VALUES = [
  ["sin", 30, "1/2"],
  ["cos", 45, "√2/2"],
  ["tan", 60, "√3"],
  ["cos", 30, "√3/2"],
  ["sin", 60, "√3/2"],
  ["tan", 45, "1"],
  ["sin", 45, "√2/2"],
  ["cos", 60, "1/2"],
  ["tan", 30, "√3/3"],
] as const;
const QUADRANTS = { sin: [1, 2], cos: [1, 4], tan: [1, 3] };
const quadrantPair = (list: number[]) =>
  `Quadrants ${["", "I", "II", "III", "IV"][list[0]]} and ${["", "I", "II", "III", "IV"][list[1]]}`;

const exactValue = (form: number) => {
  const [name, reference, size] = at(VALUES, form);
  const negative = Math.floor(form / 9) % 2 === 0;
  const from = at([0, -180, -360, 360], Math.floor(form / 18) + (form % 2));
  const quadrants = negative
    ? [1, 2, 3, 4].filter((n) => !QUADRANTS[name].includes(n))
    : QUADRANTS[name];
  const inQuadrant = (n: number) =>
    [reference, 180 - reference, 180 + reference, 360 - reference][n - 1];
  return q(
    `The angle θ has ${name} θ = ${negative ? "−" : ""}${size}. Find the reference angle. Use the sign to find the quadrants of θ. Then find all the angles θ with ${interval(from)}, from the smallest to the largest.`,
    [
      ["Reference angle (degrees)", reference],
      [
        "Position of the terminal side",
        quadrantPair(quadrants),
        [
          [1, 2],
          [3, 4],
          [1, 4],
          [2, 3],
          [1, 3],
          [2, 4],
        ].map(quadrantPair),
      ],
      ...angles(inInterval(from, quadrants.map(inQuadrant), 360)),
    ],
    "First ignore the sign and find the acute angle in a special right triangle. Then draw this angle in each quadrant that has the correct sign. Add or subtract 360° for the interval.",
  );
};

// ---------- quadrantal angles ----------

const AXES = [
  ["sin", "−1", [270], 360],
  ["cos", "0", [90], 180],
  ["tan", "0", [0], 180],
  ["cos", "1", [0], 360],
  ["sin", "0", [0], 180],
  ["cos", "−1", [180], 360],
  ["sin", "1", [90], 360],
] as const;
const STARTS = [0, -180, 180, -360, 360, -90, 90, 720, -270];

const quadrantal = (form: number) => {
  const [name, value, base, period] = at(AXES, form);
  const from = STARTS[(Math.floor(form / 7) + form) % 9];
  const found = inInterval(from, [...base], period);
  const role = {
    sin: "The sine is the y-coordinate",
    cos: "The cosine is the x-coordinate",
    tan: "The tangent is the y-coordinate divided by the x-coordinate",
  }[name];
  return q(
    `The terminal side of the angle θ is on an axis, and ${name} θ = ${value}. ${role} of the point on the unit circle. Find all the angles θ with ${interval(from)}, from the smallest to the largest.`,
    angles(found),
    "Mark the four points (1, 0), (0, 1), (−1, 0) and (0, −1) on the unit circle. Select each point that has this value. Then add or subtract full turns until the angle is in the interval.",
  );
};

// ---------- logarithms with a base between 0 and 1 ----------

const smallBase = (form: number) => {
  const [top, bottom] = at(
    [
      [1, 2],
      [1, 3],
      [2, 3],
      [1, 4],
      [1, 5],
      [3, 4],
    ],
    form,
  );
  const [m, n, c] = at(
    [
      [2, -1, 3],
      [-2, 1, -1],
      [3, -2, 2],
      [1, -3, -2],
      [-1, 2, -3],
      [-3, 0, 1],
      [0, -2, 3],
      [2, -3, -1],
      [3, -1, -2],
      [-2, 3, 0],
    ],
    Math.floor(form / 6),
  );
  const power = (k: number) => {
    const [a, b] = k < 0 ? [bottom ** -k, top ** -k] : [top ** k, bottom ** k];
    return b === 1 ? String(a) : `${a}/${b}`;
  };
  const base = `(${top}/${bottom})`;
  const [low, high] = m > n ? [m, n] : [n, m];
  return q(
    `Let f(x) = log_${base}(x). The base is between 0 and 1. Find f(${power(m)}) and f(${power(n)}). Then describe f and solve f(x) = ${num(c)}. ${FRACTION}`,
    [
      [`f(${power(m)})`, m],
      [`f(${power(n)})`, n],
      [
        "From left to right, the graph of f",
        "Decreases",
        ["Increases", "Decreases", "First increases and then decreases"],
      ],
      [
        `Greater output: f(${power(low)}) or f(${power(high)})`,
        `f(${power(low)})`,
        [`f(${power(high)})`, `f(${power(low)})`, "The outputs are equal"],
      ],
      [
        "When x goes to 0 from the right, f(x)",
        "Increases without bound",
        ["Increases without bound", "Decreases without bound", "Goes to 0"],
      ],
      [`Solution of f(x) = ${num(c)}`, (top / bottom) ** c],
    ],
    "Write each input as a power of the base. The exponent is the logarithm. A larger exponent on a base between 0 and 1 gives a smaller number, so a larger input has a smaller output.",
  );
};

// ---------- a common ratio from an odd power ----------

const oddRatio = (form: number) => {
  const [top, bottom] = at(
    [
      [-2, 1],
      [3, 1],
      [-1, 2],
      [-3, 1],
      [2, 1],
      [1, 3],
      [-3, 2],
      [4, 1],
      [-1, 3],
      [-4, 1],
    ],
    form,
  );
  const turn = Math.floor(form / 10);
  const gap = Math.abs(top) + bottom <= 3 && turn % 2 ? 5 : 3;
  const start = at([1, 2, 3, 1, 4, 2], turn);
  const scale = at([1, 5, -1, 2, 3, -2], turn);
  const early = scale * bottom ** gap;
  const late = scale * top ** gap;
  const ratio = top / bottom;
  const next = round(late * ratio, 9);
  return q(
    `A geometric sequence has real terms. Its term ${start} is ${num(early)} and its term ${start + gap} is ${num(late)}. Find the common ratio r. Then find term ${start + gap + 1}. ${FRACTION}`,
    [
      [`Number of steps from term ${start} to term ${start + gap}`, gap],
      [`r${gap === 3 ? "³" : "⁵"}`, ratio ** gap],
      ["r", ratio],
      [`Term ${start + gap + 1}`, next],
    ],
    "Divide the later term by the earlier term. This quotient is a power of r. An odd root has one real value, and it keeps the sign of the number.",
  );
};

// ---------- a literal equation with the variable in two terms ----------

const twoTerms = (form: number) => {
  const turn = Math.floor(form / 3);
  const a = at([1, 2, 1, 3, 1, 5, 4], turn);
  const b = at([3, -5, 7, 4, -2, 6, -1, 9, -8, 5], turn);
  const c = at([4, 2, -3, 5, 6, -1, 7], turn + (form % 3));
  const other = at([-4, 9, 1, -7, 8, 3, -10, 5, 2, -6, 11], turn + 2 * (form % 3));
  // The fraction must not reduce to a constant.
  const d = a * other === b * c ? other + 1 : other;
  const name = at(["y", "t", "w", "y", "p"], turn);
  const term = first(a, `x${name}`);
  const equation = [
    `${term}${plus(b, name)} = ${first(c, "x")}${plus(d)}`,
    `${term}${plus(-c, "x")} = ${num(d)}${plus(-b, name)}`,
    `${term} = ${first(c, "x")}${plus(-b, name)}${plus(d)}`,
  ][form % 3];
  return q(
    `Solve ${equation} for ${name}. Collect the terms with ${name} on one side, and take out the common factor ${name}. Write the answer as ${name} = (Ax + B)/(${first(a, "x")} + C). Give each constant with its sign. ${FRACTION}`,
    [
      ["A", c],
      ["B", d],
      ["C", b],
      ["The value of x that makes the denominator 0", -b / a],
    ],
    `Move each term with ${name} to one side and all the other terms to the other side. Write ${name} one time in front of the parentheses. Then divide by the expression in the parentheses.`,
  );
};

// ---------- a rational equation for travel or work ----------

const WORK = [
  [3, 6, 2],
  [4, 12, 3],
  [6, 12, 4],
  [6, 30, 5],
  [5, 20, 4],
  [10, 15, 6],
  [8, 24, 6],
  [12, 24, 8],
  [9, 18, 6],
  [15, 30, 10],
  [20, 30, 12],
  [12, 36, 9],
  [10, 40, 8],
  [14, 35, 10],
  [21, 28, 12],
  [18, 36, 12],
  [24, 40, 15],
  [16, 48, 12],
  [30, 60, 20],
  [20, 60, 15],
];
const TIME = "distance ÷ speed";
const timeRule = (label: string): Field => [
  label,
  TIME,
  ["distance × speed", TIME, "speed ÷ distance"],
];

const rationalModel = (form: number) => {
  const i = Math.floor(form / 3);
  if (form % 3 === 0) {
    const flow = (i % 4) + 1;
    const slow = 3 + (i % 5) + Math.floor(i / 5);
    const [up, down] = [2 + (i % 3), 1 + (i % 2)];
    const [first, second] = [slow * up, (slow + 2 * flow) * down];
    const [vehicle, medium] = at(
      [
        ["boat", "river"],
        ["canoe", "stream"],
        ["ferry", "channel"],
      ],
      i,
    );
    return q(
      `The water of a ${medium} moves at ${flow} km/h. A ${vehicle} goes ${first} km against the current and ${second} km with the current. The full trip takes ${up + down} hours. Let x be the speed of the ${vehicle} in still water, in km/h. Write the equation A/(x + B) + C/(x + D) = T. The first fraction is the time against the current. Do not solve the equation.`,
      [
        timeRule("The time of one part is"),
        ["A", first],
        ["B", -flow],
        ["C", second],
        ["D", flow],
        ["T", up + down],
      ],
      "The current decreases the speed in one direction and increases it in the other direction. Write the time for each part. Then add the two times.",
    );
  }
  if (form % 3 === 1) {
    const [fast, slow, both] = at(WORK, i);
    const [one, other, job] = at(
      [
        ["Pump A", "Pump B", "fill a tank"],
        ["Printer A", "Printer B", "print the orders of a day"],
        ["Team A", "Team B", "paint a fence"],
        ["Machine A", "Machine B", "pack one shipment"],
      ],
      i,
    );
    return q(
      `${one} needs t minutes to ${job}. ${other} needs ${slow - fast} minutes more for the same work. Together they need ${both} minutes. Write the equation 1/t + 1/(t + A) = 1/B. Do not solve the equation.`,
      [
        [
          `The part of the work that ${one} does in one minute is`,
          "1/t",
          ["t", "1/t", `t/${both}`],
        ],
        ["A", slow - fast],
        ["B", both],
      ],
      "Write the part of the work that each one does in one minute. The sum of the two parts is the part that they do together in one minute.",
    );
  }
  const more = at([10, 15, 5, 20], i);
  const speed = 30 + 5 * (i % 7);
  const hours = 2 + (i % 3);
  const [slowOne, fastOne] = at(
    [
      ["A bus", "a train"],
      ["A truck", "a car"],
      ["A motorbike", "a van"],
    ],
    i,
  );
  return q(
    `${slowOne} goes ${speed * hours} km in the same time as ${fastOne} goes ${(speed + more) * hours} km. The speed of the second vehicle is ${more} km/h more than the speed x of the first vehicle. Write the equation A/x = B/(x + C). Do not solve the equation.`,
    [
      timeRule("Each side of the equation is a time. It is"),
      ["A", speed * hours],
      ["B", (speed + more) * hours],
      ["C", more],
    ],
    "Write the time of each vehicle as its distance divided by its speed. The two times are equal.",
  );
};

const SKILL = "math.us-hs.skill.";
export const b60: SkillQuestions[] = [
  { id: `${SKILL}find-all-angles-with-a-given-exact-trigonometric-value`, make: exactValue },
  { id: `${SKILL}find-quadrantal-angles-with-a-given-trigonometric-value`, make: quadrantal },
  { id: `${SKILL}describe-logarithmic-functions-with-a-base-between-0-and-1`, make: smallBase },
  { id: `${SKILL}find-a-common-ratio-from-an-odd-power`, make: oddRatio },
  { id: `${SKILL}solve-a-literal-equation-with-the-variable-in-two-terms`, make: twoTerms },
  {
    id: `${SKILL}write-a-rational-equation-for-a-travel-or-work-problem`,
    make: unrepeated(rationalModel),
  },
];
