import { q, round, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Point = [x: number, y: number];
/** A fraction in lowest terms with a positive denominator. */
type Slope = [top: number, bottom: number];

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
/** Moves a list so that the correct option does not stay in one place. */
const turn = <T>(list: readonly T[], k: number) => list.map((_, i) => list[(i + k) % list.length]);
const pick = (label: string, correct: string, others: string[], k: number): Field => [
  label,
  correct,
  turn([correct, ...others], k),
];

const comma = (x: number) =>
  Number.isInteger(x) && x >= 1000 ? `${Math.floor(x / 1000)},${String(x).slice(-3)}` : String(x);
const num = (x: number) => (x < 0 ? "−" : "") + comma(Math.abs(x));
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const reduce = (top: number, bottom: number): Slope => {
  const g = gcd(top, bottom) * Math.sign(bottom);
  return [top / g, bottom / g];
};
const ratio = (top: number, bottom = 1) => {
  const [t, b] = reduce(top, bottom);
  return b === 1 ? num(t) : `${num(t)}/${b}`;
};
const pt = ([x, y]: Point) => `(${num(x)}, ${num(y)})`;
const list = (points: Point[]) => points.map(pt).join(", ");
/** A product such as −(2/3)x or 4x. */
const term = ([top, bottom]: Slope, name = "x") =>
  bottom === 1
    ? `${top === 1 ? "" : top === -1 ? "−" : num(top)}${name}`
    : `${top < 0 ? "−" : ""}(${Math.abs(top)}/${bottom})${name}`;
/** A term after another term. It is empty for 0. */
const then = (text: string) =>
  text === "0" ? "" : text.startsWith("−") ? ` − ${text.slice(1)}` : ` + ${text}`;
const plus = (x: number) => then(num(x));
/** mx + b, with b as a fraction when it needs one. */
const linear = (m: Slope, b: number, bottom = 1) => term(m) + then(ratio(b, bottom));
const pointSlope = (m: Slope, [x, y]: Point) => `y${plus(-y)} = ${term(m, "")}(x${plus(-x)})`;
const standard = ([a, b, c]: number[]) =>
  `${term([a, 1])} ${b < 0 ? "−" : "+"} ${term([Math.abs(b), 1], "y")} = ${num(c)}`;
/** The coefficients of Ax + By = C with integers, A > 0 and no common factor. */
const coefficients = ([top, bottom]: Slope, [x, y]: Point) => {
  const [a, b] = [Math.abs(top), top > 0 ? -bottom : bottom];
  return [a, b, a * x + b * y];
};
const standardFields = (m: Slope, p: Point): Field[] =>
  coefficients(m, p).map((value, k) => [["A", "B", "C"][k], value]);
const value = ([top, bottom]: Slope) => top / bottom;
/** b of the line with slope m through a point. */
const start = ([top, bottom]: Slope, [x, y]: Point) => (y * bottom - top * x) / bottom;

const FRACTION = "You can enter a fraction such as −3/4.";
const EXACT = `Give exact values. ${FRACTION}`;
const STANDARD = "Use integers with A > 0 and no common factor.";

const WHOLE: Slope[] = [2, -3, 4, -1, 5, -2, 3, -4, 1, -5, 6].map((n) => [n, 1]);
const PARTS: Slope[] = [
  [1, 2],
  [-2, 3],
  [3, 4],
  [-1, 3],
  [5, 2],
  [-3, 2],
  [2, 5],
  [-3, 4],
  [4, 3],
  [-5, 3],
  [1, 4],
  [-7, 2],
  [2, 3],
  [-2, 5],
  [3, 2],
  [-5, 4],
];
const spots: Point[] = [
  [-6, -3],
  [4, -1],
  [-2, 7],
  [5, 8],
  [3, -8],
  [-7, 2],
  [-4, -5],
  [9, 6],
  [8, -7],
  [-1, 10],
  [-8, -6],
  [2, 11],
  [7, 3],
];
const move = ([x, y]: Point, [top, bottom]: Slope, steps: number): Point => [
  x + bottom * steps,
  y + top * steps,
];
/** A point on the line y = mx + b with whole coordinates. */
const onLine = ([top, bottom]: Slope, b: number, k: number): Point => [bottom * k, top * k + b];

// ---------- 103: slope-intercept form ----------

const bothLines = (
  m1: Slope,
  p: Point,
  m2: Slope,
  r: Point,
  steps: number,
  asValues = false,
): Question => {
  const s = move(r, m2, steps);
  const pairText = asValues
    ? `In a linear function, y = ${num(r[1])} when x = ${num(r[0])}, and y = ${num(s[1])} when x = ${num(s[0])}.`
    : `A line passes through ${pt(r)} and ${pt(s)}.`;
  return q(
    `(a) A line has slope ${ratio(...m1)} and passes through ${pt(p)}. (b) ${pairText} Write each equation in the form y = mx + b. ${EXACT}`,
    [
      ["(a) b", start(m1, p)],
      ["(b) m", value(m2)],
      ["(b) b", start(m2, r)],
    ],
    "In part (a), substitute the slope and the point into y = mx + b. Solve for b. In part (b), find the slope from the two points first.",
  );
};
const slopeIntercept = rotate(
  (i) =>
    bothLines(at(WHOLE, i), at(spots, i), at(WHOLE, 3 * i + 5), at(spots, 5 * i + 3), 2 + (i % 4)),
  (i) => {
    const m1 = at(PARTS, i);
    return bothLines(
      m1,
      onLine(m1, at([5, -4, 2, -7, 8], i), at([2, -1, 3, -2], i)),
      at(WHOLE, i + 1),
      at(spots, 7 * i + 1),
      at([-3, 2, -4], i),
    );
  },
  (i) => {
    const m2 = at(PARTS, 3 * i + 4);
    return bothLines(
      at(PARTS, 5 * i + 2),
      at(spots, i + 4),
      m2,
      onLine(m2, at([-3, 6, 1, -8, 4], i), at([-2, 1, -1, 2], i)),
      at([2, 3, 4], i),
    );
  },
  (i) =>
    bothLines(
      at(PARTS, 7 * i + 3),
      at(spots, 3 * i + 2),
      i % 5 === 2 ? [0, 1] : at(PARTS, 5 * i + 6),
      at(spots, 2 * i + 5),
      at([2, -2, 3, 1], i),
      true,
    ),
);

// ---------- 106: parallel, perpendicular, or neither ----------

const RELATIONS = ["Parallel", "Perpendicular", "Neither", "The same line"];
const steep: Slope[] = [...PARTS, [3, 1], [-4, 1], [2, 1], [-5, 1], [-3, 1]];
/** The order of the relations. Each relation has a similar frequency. */
const RELATION_ORDER = [1, 0, 2, 1, 2, 0, 3, 2, 1, 0, 2, 3, 0, 1, 2];
const related = (m: Slope, relation: number, i: number): Slope =>
  relation === 1
    ? reduce(-m[1], m[0])
    : relation === 2
      ? at([[-m[0], m[1]], reduce(m[1], m[0]), [m[0] + m[1], m[1]]] as Slope[], i)
      : m;
/** Ax + By = C for a line, multiplied by a factor. */
const standardText = (m: Slope, b: number, factor: number) =>
  standard(coefficients(m, [0, b]).map((x) => x * factor));
const RELATION_HINT =
  "Solve each equation for y to find its slope. Compare the slopes. If the slopes are equal, compare the y-intercepts too.";
const relationFields = (m1: Slope, m2: Slope, relation: number): Field[] => [
  ["Slope of line p", value(m1)],
  ["Slope of line q", value(m2)],
  ["Relation of the two lines", RELATIONS[relation], RELATIONS],
];
const classify = rotate(
  (i) => {
    const relation = at(RELATION_ORDER, i);
    const m1 = at(steep, 4 * i);
    const m2 = related(m1, relation, i);
    const b1 = at([2, -3, 5, 1, -4, 6, -2], i);
    const b2 = relation === 3 ? b1 : b1 + at([3, -5, 4, -2], i);
    return q(
      `Line p is ${standardText(m1, b1, 1)}. Line q is ${standardText(m2, b2, relation === 3 ? 3 : 1 + (i % 2))}. Find the two slopes. Then compare the lines. ${FRACTION}`,
      relationFields(m1, m2, relation),
      RELATION_HINT,
    );
  },
  (i) => {
    const relation = at(RELATION_ORDER, i + 7);
    const m1 = at(steep, 5 * i + 3);
    const m2 = related(m1, relation, i + 1);
    const b1 = at([-5, 4, 1, -2, 7, 3], i);
    const b2 = relation === 3 ? b1 : b1 + at([-4, 2, 6, -7, 5], i);
    return q(
      `Line p is y = ${linear(m1, b1)}. Line q is ${standardText(m2, b2, 1 + (i % 3))}. Find the two slopes. Then compare the lines. ${FRACTION}`,
      relationFields(m1, m2, relation),
      RELATION_HINT,
    );
  },
  (i) => {
    const relation = at([2, 1, 0, 1, 2, 0], i);
    const m1 = at(steep, 2 * i + 1);
    const m2 = related(m1, relation, i + 2);
    const a = at(spots, i);
    // For parallel lines, the second line starts above or below the first line.
    const c: Point = relation === 0 ? [a[0], a[1] + at([5, -4, 7], i)] : at(spots, 4 * i + 7);
    return q(
      `Line p passes through ${pt(a)} and ${pt(move(a, m1, 1 + (i % 3)))}. Line q passes through ${pt(move(c, m2, -1))} and ${pt(move(c, m2, 1 + (i % 2)))}. The two lines are different. Find the two slopes. Then compare the lines. ${FRACTION}`,
      relationFields(m1, m2, relation),
      "Find each slope from its two points. Then decide if the slopes are equal or if their product is −1.",
    );
  },
  (i) => {
    // [kind of line p, kind of line q, relation]
    const kinds = ["Vertical", "Horizontal", "It rises", "It falls"];
    const [k1, k2, relation] = at(
      [
        [0, 1, 1],
        [2, 1, 2],
        [0, 0, 0],
        [1, 3, 2],
        [1, 0, 1],
        [0, 0, 3],
        [1, 1, 0],
        [0, 3, 2],
      ],
      i,
    );
    const step = (
      [
        [0, 1],
        [1, 0],
        [2, 1],
        [3, -2],
      ] as Point[]
    ).map(([x, y]): Point => [x, y]);
    const a = at(spots, 3 * i + 1);
    const go = ([x, y]: Point, kind: number, k: number): Point => [
      x + step[kind][0] * k,
      y + step[kind][1] * k,
    ];
    const c: Point =
      relation === 3
        ? go(a, k1, 8)
        : relation === 0
          ? [a[0] + (k1 === 0 ? 3 + (i % 4) : 1), a[1] + (k1 === 0 ? 2 : -5 - (i % 3))]
          : at(spots, 3 * i + 6);
    const [s1, s2] = [2 + (i % 5), at([3, -4, 5, -2], i)];
    const [b, d] = [go(a, k1, s1), go(c, k2, s2)];
    return q(
      `Line p passes through A${pt(a)} and B${pt(b)}. Line q passes through C${pt(c)} and D${pt(d)}. Find the change in x on each line. Then describe the lines and compare them.`,
      [
        ["Change in x from A to B", b[0] - a[0]],
        ["Change in x from C to D", d[0] - c[0]],
        ["Direction of line p", kinds[k1], kinds],
        ["Direction of line q", kinds[k2], kinds],
        ["Relation of the two lines", RELATIONS[relation], RELATIONS],
      ],
      "Subtract the coordinates in the same order on each line. A slope is not defined if the change in x is 0. For two lines with the same direction, compare their positions.",
    );
  },
);

// ---------- 107: point-slope form to slope-intercept form ----------

const EXPAND =
  "Multiply each term in the parentheses by the number in front. Then get y alone on one side.";
const convert = (m: Slope, p: Point, note: string, swap = false) => {
  const [left, right] = pointSlope(m, p).split(" = ");
  return q(
    `Write ${swap ? `${right} = ${left}` : `${left} = ${right}`} in the form y = mx + b. ${note}`,
    [
      ["m", value(m)],
      ["b", start(m, p)],
    ],
    EXPAND,
  );
};
const toSlopeIntercept = rotate(
  (i) => convert(at(WHOLE, i), at(spots, 3 * i + 4), "Give m and b.", i % 4 === 3),
  (i) => {
    const m = at(PARTS, i + 1);
    const p = onLine(m, at([3, -5, 8, 1, -2, 6, -7], i), at([-2, 2, 1, -3, 4], i));
    return convert(m, p[1] === 0 ? [p[0] + m[1], m[0]] : p, FRACTION);
  },
  (i) => convert(at(PARTS, 3 * i + 5), at(spots, 5 * i + 1), EXACT, i % 5 === 4),
  (i) => {
    const m = at([...WHOLE, ...PARTS], 4 * i + 2);
    const p = at(spots, 2 * i + 3);
    const same = i % 2 === 0;
    const far = move(p, m, at([2, -2, 3], i));
    const r: Point = [far[0], far[1] + (same ? 0 : at([2, -3, 4, 1], i))];
    if (r[0] === 0 || r[1] === 0) r.splice(0, 2, r[0] + 3 * m[1], r[1] + 3 * m[0]);
    return q(
      `Write both equations in the form y = mx + b. Equation 1: ${pointSlope(m, p)}. Equation 2: ${pointSlope(m, r)}. Then decide if they describe the same line. ${EXACT}`,
      [
        ["Equation 1: b", start(m, p)],
        ["Equation 2: b", start(m, r)],
        ["Do the two equations describe the same line?", same ? "Yes" : "No", ["Yes", "No"]],
      ],
      `${EXPAND} Do this for each equation before you compare.`,
    );
  },
);

// ---------- 108: collinear points ----------

const LINE_UP =
  "Find the slope from the two complete points. The slope from one of these points to the point with p must be the same.";
const collinear = rotate(
  (i) => {
    const m = i % 3 === 1 ? at(WHOLE, i + 1) : at(PARTS, i + 3);
    const a = at(spots, 2 * i);
    const [b, c] = [move(a, m, at([2, -3, 3], i)), move(a, m, at([-2, 4, -1, 5], i))];
    return q(
      `The points ${pt(a)}, ${pt(b)} and (${num(c[0])}, p) are on the same line. Find the slope of the line and the value of p. ${FRACTION}`,
      [
        ["Slope of the line", value(m)],
        ["p", c[1]],
      ],
      LINE_UP,
    );
  },
  (i) => {
    const m = i % 3 === 0 ? at(WHOLE, i + 5) : at(PARTS, 3 * i + 1);
    const a = at(spots, 4 * i + 5);
    const [b, c] = [move(a, m, at([-2, 3, 1], i)), move(a, m, at([4, -4, 2, 5], i))];
    return q(
      `The points ${pt(a)}, (p, ${num(c[1])}) and ${pt(b)} are on the same line. Find the slope of the line and the value of p. ${FRACTION}`,
      [
        ["Slope of the line", value(m)],
        ["p", c[0]],
      ],
      LINE_UP,
    );
  },
  (i) => {
    const m = at(PARTS, 5 * i + 2);
    const a = at(spots, 3 * i + 8);
    const b = move(a, m, at([2, -2, 3, -1], i));
    const x = a[0] + m[1] * at([4, -3], i) + 1;
    return q(
      `One straight line contains the points (${num(x)}, p), ${pt(a)} and ${pt(b)}. Find the slope of the line and the exact value of p. ${FRACTION}`,
      [
        ["Slope of the line", value(m)],
        ["p", (a[1] * m[1] + m[0] * (x - a[0])) / m[1]],
      ],
      LINE_UP,
    );
  },
  (i) => {
    const m = i % 2 ? at(WHOLE, 3 * i + 2) : at(PARTS, 7 * i + 4);
    const a = at(spots, 5 * i + 2);
    const [b, c, d] = [at([1, 2, -1], i), at([3, -2, 4, -3], i), at([-4, 5, -5], i)].map((k) =>
      move(a, m, k),
    );
    return q(
      `The points ${pt(a)}, ${pt(b)}, (${num(c[0])}, p) and (r, ${num(d[1])}) are on the same line. Find the values of p and r.`,
      [
        ["p", c[1]],
        ["r", d[0]],
      ],
      "Find the slope from the two complete points. Then use this slope for each point with a missing coordinate.",
    );
  },
);

// ---------- 110: contexts in point-slope form ----------

/** Text, x₁, y₁ and m for each value of k from 0 to 4. */
const situations: ((k: number) => [string, number, number, number])[] = [
  (k) => {
    const [speed, hours] = [2.5 + 0.5 * k, 3 + k];
    const miles = speed * hours + at([0.5, 1.5, 2, 1, 2.5], k);
    return [
      `Geoff paddles a canoe at a constant speed of ${speed} miles per hour. After ${hours} hours, his total distance is ${miles} miles. Let y be the total distance in miles after x hours.`,
      hours,
      miles,
      speed,
    ];
  },
  (k) => {
    const [drop, hours, h] = [at([5, 3, 7, 9, 2.5], k), 3 + k, 24 - 3 * k];
    return [
      `A candle loses ${drop} centimeters of height every 2 hours. It is ${h} centimeters high after ${hours} hours. Let y be the height in centimeters after x hours.`,
      hours,
      h,
      -drop / 2,
    ];
  },
  (k) => {
    const [cost, gb, bill] = [4 + k, 6 + 2 * k, (4 + k) * (6 + 2 * k) + 20 + 3 * k];
    return [
      `A phone bill increases by $${cost} for each gigabyte of data. The bill for ${gb} gigabytes is $${bill}. Let y be the bill in dollars for x gigabytes.`,
      gb,
      bill,
      cost,
    ];
  },
  (k) => {
    const [loss, minutes, left] = [45 + 12 * k, 8 + k, 260 + 35 * k];
    return [
      `Water flows out of a tank at a constant rate. The tank loses ${loss} liters every 3 minutes. After ${minutes} minutes, ${left} liters are left. Let y be the volume in liters after x minutes.`,
      minutes,
      left,
      -loss / 3,
    ];
  },
  (k) => {
    const [sides, name] = at(
      [
        [4, "square"],
        [5, "regular pentagon"],
        [6, "regular hexagon"],
        [3, "equilateral triangle"],
        [8, "regular octagon"],
      ] as [number, string][],
      k,
    );
    const side = at([7, 9, 4, 12, 5], k);
    return [
      `All the sides of ${name === "equilateral triangle" ? "an" : "a"} ${name} have the same length. ${name === "equilateral triangle" ? "An" : "A"} ${name} with a side of ${side} centimeters has a perimeter of ${side * sides} centimeters. Let y be the perimeter in centimeters for a side of x centimeters.`,
      side,
      side * sides,
      sides,
    ];
  },
  (k) => {
    const [fall, height, t] = [5 + 0.5 * k, 2 + k, 9 - 5 * k];
    return [
      `The air temperature falls by ${fall} °C for each kilometer of altitude. At an altitude of ${height} kilometers, the temperature is ${num(t)} °C. Let y be the temperature in °C at an altitude of x kilometers.`,
      height,
      t,
      -fall,
    ];
  },
  (k) => {
    const [more, f, chirps] = [at([5, 4, 5, 8, 10], k), at([3, 3, 4, 5, 7], k), 30 + 10 * k];
    const degrees = 58 + 5 * k;
    return [
      `Crickets make more sounds in warm air. For every ${more} more chirps per minute, the temperature is ${f} °F higher. At ${chirps} chirps per minute, the temperature is ${degrees} °F. Let y be the temperature in °F at x chirps per minute.`,
      chirps,
      degrees,
      f / more,
    ];
  },
  (k) => {
    const [down, hours, height] = [180 + 60 * k, 3 + k, 2150 - 130 * k];
    return [
      `A climber goes down a mountain at a constant rate of ${down} meters every 2 hours. After ${hours} hours, the climber is at an altitude of ${num(height)} meters. Let y be the altitude in meters after x hours.`,
      hours,
      height,
      -down / 2,
    ];
  },
  (k) => {
    const [saved, weeks, total] = [45 + 15 * k, 5 + k, 210 + 35 * k];
    return [
      `Mia saves the same amount each week. Her account increases by $${saved} every 3 weeks. It contains $${total} after ${weeks} weeks. Let y be the amount in dollars after x weeks.`,
      weeks,
      total,
      saved / 3,
    ];
  },
  (k) => {
    const [loss, years, price] = [1400 + 150 * k, 2 + k, 17600 - 900 * k];
    return [
      `The value of a car decreases by $${num(loss)} each year. The car has a value of $${num(price)} after ${years} years. Let y be the value in dollars after x years.`,
      years,
      price,
      -loss,
    ];
  },
  (k) => {
    const [words, minutes] = [34 + 3 * k, 6 + k];
    const total = words * minutes + 40 + 15 * k;
    return [
      `Leo continues to type a report. He types ${words} words per minute. The report has ${total} words after ${minutes} minutes. Let y be the number of words after x minutes.`,
      minutes,
      total,
      words,
    ];
  },
  (k) => {
    const [used, part, km, charge] = [
      at([15, 12, 18, 9, 21], k),
      at([20, 25, 24, 12, 35], k),
      40 + 10 * k,
      58 - 4 * k,
    ];
    return [
      `The battery of an electric car loses ${used} percent of a full charge every ${part} kilometers. After ${km} kilometers, the charge is ${charge} percent. Let y be the charge in percent after x kilometers.`,
      km,
      charge,
      -used / part,
    ];
  },
];
const contextForm = (seed: number) => {
  const [text, x, y, m] = at(situations, seed)(Math.floor(seed / situations.length) % 5);
  return q(
    `${text} Write an equation in the form y − y₁ = m(x − x₁). Use the pair of x and y values in the text. ${FRACTION}`,
    [
      ["y₁", y],
      ["m", m],
      ["x₁", x],
    ],
    "Decide which numbers are the values of x and y at one moment. Then find the change in y for an increase of 1 in x. Think about its sign.",
  );
};

// ---------- 111: all forms of a line ----------

const equationThrough = (label: string, m: Slope, [x, y]: Point, k: number) =>
  pick(
    label,
    pointSlope(m, [x, y]),
    [
      // On a line through the origin, the point (−x, −y) is also on the line.
      pointSlope(m, Math.abs(start(m, [x, y])) < 1e-9 ? [-x, y] : [-x, -y]),
      pointSlope([-m[0], m[1]], [x, y]),
      m[0] === -m[1] ? pointSlope(m, [-x, y]) : pointSlope(m, [y, x]),
    ],
    k,
  );
const allFormsFields = (m: Slope, p: Point, k: number): Field[] => [
  equationThrough(`Point-slope form with the point ${pt(p)}`, m, p, k),
  ["b in the form y = mx + b", start(m, p)],
  ...standardFields(m, p),
];
const FORMS_NOTE = `Write its equation in point-slope form, in the form y = mx + b and in the form Ax + By = C. ${STANDARD}`;
/** Points with different coordinate sizes, so that the wrong equations are different. */
const formSpots = spots.filter(([x, y]) => Math.abs(x) !== Math.abs(y));
const allForms = rotate(
  (i) => {
    const m = i % 2 ? at(PARTS, i + 2) : at(WHOLE, i + 1);
    const p = at(formSpots, 3 * i + 1);
    const r = move(p, m, at([2, -2, 3, -3, 1], i));
    return q(
      `A line passes through ${pt(p)} and ${pt(r)}. ${FORMS_NOTE} ${FRACTION}`,
      allFormsFields(m, p, i % 4),
      "Find the slope from the two points. Write the point-slope form. Then multiply out the parentheses and rearrange the terms.",
    );
  },
  (i) => {
    const m = i % 3 === 0 ? at(WHOLE, i + 4) : at(PARTS, 3 * i + 7);
    const p = at(formSpots, 5 * i + 3);
    return q(
      `A line has slope ${ratio(...m)} and passes through ${pt(p)}. ${FORMS_NOTE} ${FRACTION}`,
      allFormsFields(m, p, (3 * i + 2) % 4),
      "Substitute the slope and the point into y − y₁ = m(x − x₁). Then multiply out the parentheses and rearrange the terms.",
    );
  },
  (i) => {
    const m = i % 4 === 1 ? at(WHOLE, i) : at(PARTS, 5 * i + 1);
    const p = at(spots, 4 * i + 2);
    return q(
      `Write ${pointSlope(m, p)} in the form y = mx + b. Then write it in the form Ax + By = C. For the second form, use integers with A > 0 and no common factor. ${FRACTION}`,
      [["m", value(m)], ["b", start(m, p)], ...standardFields(m, p)],
      "Multiply out the parentheses. Get y alone for the first form. For the second form, remove fractions and put both variable terms on one side.",
    );
  },
  (i) => {
    const m = i % 3 === 2 ? at(WHOLE, i + 2) : at(PARTS, 7 * i + 5);
    const b = at([4, -7, 9, 3, -5, 1, -2], i);
    const p = onLine(m, b, at([2, -1, 3, -2, 1], i));
    return q(
      `A line has the equation y = ${linear(m, b)}. Write it in the form y − y₁ = m(x ${p[0] < 0 ? "+" : "−"} ${Math.abs(p[0])}). Then write it in the form Ax + By = C. ${STANDARD} ${FRACTION}`,
      [["y₁", p[1]], ["m", value(m)], ...standardFields(m, p)],
      `The point-slope form contains the point of the line with x = ${num(p[0])}. Find its y-coordinate. For the last form, remove fractions first.`,
    );
  },
  (i) => {
    // [A, B, C, the common denominator]
    const [a, b, c, d] = at(
      [
        [9, -8, 2, 12],
        [4, 3, 10, 6],
        [5, -2, 15, 10],
        [3, 10, -8, 12],
        [8, -9, 6, 12],
        [6, 5, 20, 15],
        [2, -15, 6, 10],
        [3, 8, 18, 24],
        [10, -3, 9, 15],
        [5, 6, -14, 8],
        [4, -21, 14, 28],
        [15, 4, 6, 20],
      ],
      i,
    );
    const part = (n: number, name = "") => term(reduce(n, d), name);
    const constant = ratio(-c, d);
    const text =
      i % 2
        ? `${part(a, "x")} = ${part(-b, "y")}${then(ratio(c, d))}`
        : `${part(-b, "y")}${then(part(-a, "x"))}${then(constant.startsWith("−") ? constant.slice(1) : `−${constant}`)} = 0`;
    return q(
      `Write ${text} in the form y = mx + b. Then write it in the form Ax + By = C. ${STANDARD} ${FRACTION}`,
      [
        ["m", -a / b],
        ["b", c / b],
        ["A", a],
        ["B", b],
        ["C", c],
      ],
      "Multiply each term by the least common denominator. Then put the two variable terms on one side and the constant on the other side.",
    );
  },
);

// ---------- 112 and 113: parallel and perpendicular lines through a point ----------

const newLine = (
  given: string,
  p: Point,
  m: Slope,
  parallel: boolean,
  extra: Field[] = [],
  ask = "",
) =>
  q(
    `Write the equation of the line through ${pt(p)} that is ${parallel ? "parallel" : "perpendicular"} to the graph of ${given}. Use the form y = mx + b. ${ask}${EXACT}`,
    [["m of the new line", value(m)], ["b of the new line", start(m, p)], ...extra],
    parallel
      ? "Find the slope of the given line. Decide which slope a parallel line has. Then use the point to find b."
      : "Find the slope of the given line. Decide which slope gives a right angle. Then use the point to find b.",
  );
/** A point that is not on the line y = mx + b. */
const offLine = (m: Slope, b: number, p: Point): Point =>
  Math.abs(start(m, p) - b) < 1e-9 ? [p[0], p[1] + 2] : p;
const reversed = (m: Slope, b: number) => `${num(b)}${then(term(m))}`;
const parallelLines = rotate(
  (i) => {
    const m = at([...WHOLE, [13, 1] as Slope, [-8, 1] as Slope], i + 6);
    const b = at([-5, 8, 2, -1, 6], i);
    return newLine(`y = ${linear(m, b)}`, offLine(m, b, at(spots, 2 * i + 1)), m, true);
  },
  (i) => {
    const m = at(PARTS, i + 5);
    const b = at([4, -6, 1, 7, -3, 9], i);
    const p = onLine(m, b + at([-5, 3, -8, 6], i), at([2, -1, 1, -3, 3], i));
    return newLine(`y = ${linear(m, b)}`, p, m, true);
  },
  (i) => {
    const m = i % 3 === 0 ? at(WHOLE, i + 1) : at(PARTS, 3 * i);
    const b = at([7, 3, -2, 10, -9], i);
    return newLine(`y = ${reversed(m, b)}`, offLine(m, b, at(spots, 6 * i + 4)), m, true);
  },
  (i) => {
    const m = i % 2 ? at(WHOLE, 4 * i) : at(PARTS, 5 * i + 8);
    const b = at([1, -4, 5, -8, 3, 6, -2], i);
    const p = onLine(m, b + at([4, -7, 9, -3, 6], i), at([-2, 3, 1, -1], i));
    return newLine(
      `y = ${linear(m, b)}`,
      p,
      m,
      true,
      [["Vertical distance between the two lines", Math.abs(start(m, p) - b)]],
      "Then find the vertical distance between the two lines at x = 0. ",
    );
  },
);
const turned = ([top, bottom]: Slope) => reduce(-bottom, top);
const perpendicularLines = rotate(
  (i) => {
    const given = at([...WHOLE, [7, 1] as Slope, [-6, 1] as Slope], i);
    const m = turned(given);
    const p = onLine(m, at([1, -3, 5, 4, -6, 2, 8], i), at([1, -2, 2, -1], i));
    return newLine(`y = ${linear(given, at([-4, 6, 1, -9, 3], i))}`, p, m, false);
  },
  (i) => {
    // The given slope is a unit fraction. The new slope is a whole number.
    const given: Slope = [i % 2 ? 1 : -1, 2 + ((i * 3) % 7)];
    return newLine(
      `y = ${linear(given, at([5, -2, 6, 0, -7, 3], i))}`,
      at(spots, 4 * i + 1),
      turned(given),
      false,
    );
  },
  (i) => {
    const given = at(
      PARTS.filter(([top]) => Math.abs(top) > 1),
      i,
    );
    const m = turned(given);
    const p = onLine(m, at([-1, 7, 2, -5, 3, 10], i), at([2, -1, 1, -2, 3], i));
    return newLine(`y = ${linear(given, at([4, -8, 1, 5, -3], i))}`, p, m, false);
  },
  (i) => {
    const given = i % 3 === 0 ? at(WHOLE, i + 2) : at(PARTS, 3 * i + 2);
    return newLine(
      `y = ${reversed(given, at([9, -1, 2, -6, 12], i))}`,
      at(spots, 5 * i + 6),
      turned(given),
      false,
    );
  },
);

// ---------- 115: point-slope form from two points ----------

const TWO_POINTS =
  "Find the slope from the two points. Then substitute the slope and one point into y − y₁ = m(x − x₁). Think about the signs.";
const pointSlopeTwo = rotate(
  (i) => {
    const m = i % 5 === 4 ? at(PARTS, i) : at([...WHOLE, [8, 1] as Slope], i + 2);
    const p = at(spots, i);
    const r = move(p, m, at([2, 3, -2, 4, -3], i));
    const [left, right] = at(["++", "−+", "+−", "++", "−−"], i);
    return q(
      `Write the point-slope equation of the line through ${pt(p)} and ${pt(r)}. Use the point ${pt(p)}. Write the equation in the form y ${left} A = M(x ${right} B). A and B can be negative. ${FRACTION}`,
      [
        ["A", left === "+" ? -p[1] : p[1]],
        ["M", value(m)],
        ["B", right === "+" ? -p[0] : p[0]],
      ],
      TWO_POINTS,
    );
  },
  (i) => {
    const m = at(PARTS, 3 * i + 1);
    const p = at(spots, 2 * i + 6);
    const r = move(p, m, at([2, -1, 3, -2], i));
    return q(
      `A line passes through ${pt(p)} and ${pt(r)}. Write its equation in the form y − y₁ = m(x − x₁). Use the second point for x₁ and y₁. ${FRACTION}`,
      [
        ["y₁", r[1]],
        ["m", value(m)],
        ["x₁", r[0]],
      ],
      TWO_POINTS,
    );
  },
  (i) => {
    const m = i % 2 ? at(WHOLE, i + 1) : at(PARTS, 5 * i + 3);
    const p = at(formSpots, 4 * i + 1);
    const steps = at([2, -2, 3, 1, -3], i);
    // The second point must also have coordinates with different sizes.
    const r = [steps, steps + 1, steps + 2, steps + 3]
      .map((k) => move(p, m, k))
      .find((s) => Math.abs(s[0]) !== Math.abs(s[1]) && s[0] !== p[0] && s[0] * s[1] !== 0);
    const second = r ?? move(p, m, 7);
    return q(
      `A line passes through P${pt(p)} and Q${pt(second)}. Find its slope. Then select one equation that uses P and one equation that uses Q. ${FRACTION}`,
      [
        ["Slope", value(m)],
        equationThrough("Equation that uses P", m, p, i % 4),
        equationThrough("Equation that uses Q", m, second, (3 * i + 1) % 4),
      ],
      TWO_POINTS,
    );
  },
  (i) => {
    const m: Slope = i % 5 === 3 ? [0, 1] : i % 2 ? at(PARTS, i + 6) : at(WHOLE, 3 * i + 1);
    const p = at(spots, 5 * i + 4);
    const r = move(p, m, at([3, -2, 4, 2], i));
    return q(
      `In a linear function, y = ${num(p[1])} when x = ${num(p[0])}, and y = ${num(r[1])} when x = ${num(r[0])}. Write the function in the form y ${p[1] < 0 ? "+" : "−"} ${Math.abs(p[1])} = M(x + B). B can be negative. Then find y at x = ${num(r[0] + m[1])}. ${FRACTION}`,
      [
        ["M", value(m)],
        ["B", -p[0]],
        [`y at x = ${num(r[0] + m[1])}`, r[1] + m[0]],
      ],
      "Write each pair of values as a point (x, y). Find the slope. Then see which point the requested form uses.",
    );
  },
);

// ---------- 116: standard form from intercepts ----------

const interceptPairs: Point[] = [
  [4, 5],
  [-3, 7],
  [6, -4],
  [8, 12],
  [-2, -9],
  [5, -10],
  [9, 6],
  [-7, 3],
  [10, 4],
  [-6, -8],
  [3, -11],
  [15, 10],
  [-12, 9],
  [2, 13],
  [14, -6],
  [-5, -4],
  [12, 18],
];
const interceptFields = ([a, b]: Point) => standardFields(reduce(-b, a), [a, 0]);
const INTERCEPT_HINT =
  "Write the two intercepts as points. One coordinate of each point is 0. Then write the line through these two points.";
const FORM = `Write the equation of the line in the form Ax + By = C. ${STANDARD}`;
/** [text for only the first item, text for only the second item, variables] */
const mixes: [string, string][] = [
  [
    "A club spends all its money on tickets. It can buy exactly {a} adult tickets and no child tickets, or exactly {b} child tickets and no adult tickets.",
    "x adult tickets and y child tickets",
  ],
  [
    "A truck carries its full load. It can carry exactly {a} large boxes and no small boxes, or exactly {b} small boxes and no large boxes.",
    "x large boxes and y small boxes",
  ],
  [
    "A student uses all of a gift card. It pays for exactly {a} films and no games, or exactly {b} games and no films.",
    "x films and y games",
  ],
];
const fromIntercepts = rotate(
  (i) => {
    const [a, b] = at(interceptPairs, i);
    return q(
      i % 2
        ? `A line has a y-intercept of ${num(b)} and an x-intercept of ${num(a)}. ${FORM}`
        : `A line has an x-intercept of ${num(a)} and a y-intercept of ${num(b)}. ${FORM}`,
      interceptFields([a, b]),
      INTERCEPT_HINT,
    );
  },
  (i) => {
    const [b, a] = at(interceptPairs, 3 * i + 1);
    return q(
      i % 2
        ? `The graph of a line crosses the y-axis at ${pt([0, b])} and the x-axis at ${pt([a, 0])}. ${FORM}`
        : `The value of a linear function is ${num(b)} when x = 0. The zero of the function is x = ${num(a)}. ${FORM}`,
      interceptFields([a, b]),
      INTERCEPT_HINT,
    );
  },
  (i) => {
    const [text, meaning] = at(mixes, i);
    const a = at([6, 10, 8, 12, 9, 20, 15, 14, 24, 18, 16, 25, 21, 30, 28], i);
    const b = at([9, 25, 20, 18, 15, 50, 40, 35, 40, 27, 24, 60, 28, 42, 49], i);
    return q(
      `${text.replace("{a}", String(a)).replace("{b}", String(b))} A line shows all the pairs of values for ${meaning}. ${FORM}`,
      interceptFields([a, b]),
      "At each intercept, one of the two amounts is 0. Write the two intercepts as points first.",
    );
  },
  (i) => {
    const a = at([4, -6, 5, -3, 8, 2, -7], i);
    const b = at([-6, 4, 7, -5, 3], i);
    const chart: Chart = {
      kind: "curve",
      points: [
        [a, 0],
        [0, b],
      ].sort((p, r) => p[0] - r[0]) as Point[],
      description: `Part of a straight line. It crosses the horizontal axis at ${num(a)} and the vertical axis at ${num(b)}.`,
    };
    return q(
      `The graph shows the part of a line between its two intercepts. Read the intercepts from the graph. ${FORM}`,
      interceptFields([a, b]),
      INTERCEPT_HINT,
      chart,
    );
  },
);

// ---------- 117: standard form from two points ----------

const twoPointStandard = (m: Slope, p: Point, steps: number, asValues = false) => {
  const r = move(p, m, steps);
  return q(
    asValues
      ? `A linear function has the value ${num(p[1])} at x = ${num(p[0])} and the value ${num(r[1])} at x = ${num(r[0])}. Write its equation in the form Ax + By = C. ${STANDARD}`
      : `A line passes through ${pt(p)} and ${pt(r)}. ${FORM}`,
    standardFields(m, p),
    "Find the slope from the two points. Write an equation of the line with this slope and one point. Then remove fractions and rearrange the terms.",
  );
};
const falling = PARTS.filter(([top]) => top < 0);
const rising = PARTS.filter(([top]) => top > 0);
const fromTwoPoints = rotate(
  (i) => twoPointStandard(at(falling, i + 1), at(spots, i), at([2, -3, 1, 3], i)),
  (i) => twoPointStandard(at(rising, 3 * i), at(spots, 4 * i + 3), at([-2, 3, 2], i)),
  (i) => twoPointStandard(at(WHOLE, i + 1), at(spots, 3 * i + 5), at([3, -2, 4, -5], i)),
  (i) =>
    twoPointStandard(
      reduce(at([-7, 5, -8, 9, -4, 11, 6], i), at([5, 6, 3, 4, 7], i)),
      at(spots, 6 * i + 2),
      at([1, 2, -1, -2], i),
      true,
    ),
);

// ---------- 118, 119, 122: correlation ----------

const POSITIVE = "Positive correlation";
const NEGATIVE = "Negative correlation";
const NONE = "No correlation";
const TYPES = [POSITIVE, NEGATIVE, NONE];
type Data = {
  text: string;
  x: string;
  y: string;
  /** 0 is positive, 1 is negative and 2 is none. */
  type: number;
  from: number;
  step: number;
  low: number;
  size: number;
};
const row = (
  type: number,
  text: string,
  x: string,
  y: string,
  from: number,
  step: number,
  low: number,
  size: number,
): Data => ({ type, text, x, y, from, step, low, size });
/** For a negative correlation, low is the smallest output of the trend. */
const DATA: Data[] = [
  row(0, "hours of study and test score in percent", "study time", "test score", 1, 1, 56, 4),
  row(1, "weight in pounds and number of lifts", "weight", "number of lifts", 20, 15, 1, 2),
  row(2, "shoe size and test score of adults", "shoe size", "test score", 5, 1, 62, 4),
  row(
    0,
    "distance to school in kilometers and travel time in minutes",
    "distance",
    "travel time",
    2,
    1,
    6,
    3,
  ),
  row(2, "house number and age of the owner in years", "house number", "age", 10, 6, 27, 5),
  row(
    1,
    "altitude in kilometers and air temperature in °C",
    "altitude",
    "temperature",
    1,
    1,
    -12,
    3,
  ),
  row(
    0,
    "temperature in °C and number of cold drinks sold",
    "temperature",
    "number of drinks",
    18,
    2,
    40,
    9,
  ),
  row(1, "age of a car in years and price in thousands of dollars", "age", "price", 1, 1, 5, 2),
  row(
    2,
    "height in centimeters and number of brothers and sisters of adults",
    "height",
    "number of brothers and sisters",
    155,
    5,
    0,
    1,
  ),
  row(1, "hours without a charge and battery charge in percent", "time", "charge", 1, 2, 12, 9),
  row(
    0,
    "height of a tree in meters and width of the trunk in centimeters",
    "height",
    "width",
    3,
    2,
    8,
    4,
  ),
  row(2, "day of the month and number of emails received", "day", "number of emails", 2, 3, 11, 3),
  row(
    0,
    "rain in centimeters and height of the grass in centimeters",
    "rain",
    "grass height",
    4,
    2,
    5,
    2,
  ),
  row(
    2,
    "number of letters in a name and running time in seconds",
    "number of letters",
    "running time",
    3,
    1,
    14,
    1,
  ),
  row(
    1,
    "number of absences and final score in percent",
    "number of absences",
    "final score",
    0,
    2,
    58,
    4,
  ),
  row(
    0,
    "size of an apartment in square meters and monthly rent in hundreds of dollars",
    "size",
    "rent",
    40,
    10,
    7,
    2,
  ),
  row(
    1,
    "speed in kilometers per hour and time of the same trip in minutes",
    "speed",
    "time",
    40,
    10,
    24,
    6,
  ),
  row(2, "last digit of a phone number and age in years", "last digit", "age", 0, 1, 16, 7),
  row(
    1,
    "hours of practice and number of mistakes",
    "practice time",
    "number of mistakes",
    1,
    1,
    2,
    2,
  ),
  row(
    0,
    "number of visitors and number of parked cars",
    "number of visitors",
    "number of cars",
    50,
    25,
    18,
    7,
  ),
];
/** Seven outputs that rise overall. Each list has one, two or three exceptions. */
const UPWARD = [
  [0, 2, 1, 4, 5, 7, 8],
  [1, 0, 3, 4, 6, 5, 8],
  [2, 1, 4, 3, 6, 5, 8],
  [0, 1, 3, 2, 5, 6, 8],
  [0, 2, 3, 5, 4, 7, 6],
  [1, 3, 2, 5, 4, 7, 6],
  [0, 1, 4, 3, 6, 8, 7],
  [0, 3, 4, 6, 5, 7, 8],
];
/** Seven outputs without a trend. */
const MIXED = [
  [4, 7, 1, 8, 2, 6, 4],
  [5, 1, 8, 3, 7, 2, 6],
  [2, 8, 4, 1, 7, 5, 3],
  [6, 2, 5, 8, 0, 7, 4],
  [3, 6, 8, 0, 5, 1, 6],
  [7, 1, 4, 6, 2, 8, 5],
  [4, 8, 0, 6, 3, 1, 7],
];
const GAPS = [
  [0, 1, 2, 3, 4, 5, 6],
  [0, 1, 2, 4, 5, 6, 7],
  [0, 1, 3, 4, 5, 7, 8],
];
const outputs = (type: number, i: number) =>
  type === 2 ? at(MIXED, i) : at(UPWARD, i).map((u) => (type === 0 ? u : 8 - u));
const dataPoints = (d: Data, i: number): Point[] =>
  outputs(d.type, i).map((u, k) => [d.from + d.step * at(GAPS, i)[k], d.low + d.size * u]);
const scatter = (points: Point[], comparison?: Point[]): Chart => ({
  kind: "scatter",
  points,
  ...(comparison && { comparison }),
  description: `A scatter plot with the points ${list(points)}.${comparison ? ` A dashed line goes through ${pt(comparison[0])} and ${pt(comparison[1])}.` : ""}`,
});
const changes = (points: Point[], sign: number) =>
  points.filter((p, k) => k > 0 && (p[1] - points[k - 1][1]) * sign > 0).length;
const meanings = ({ x, y }: { x: string; y: string }) => [
  `When the ${x} increases, the ${y} tends to increase`,
  `When the ${x} increases, the ${y} tends to decrease`,
  `There is no clear relationship between the ${x} and the ${y}`,
];
const meaningField = (d: Data, k: number): Field => {
  const all = meanings(d);
  const always = `Every increase in the ${d.x} gives a ${d.type === 1 ? "smaller" : "greater"} ${d.y}`;
  return pick(
    "Meaning of the plot",
    all[d.type],
    [...all.filter((_, j) => j !== d.type), always],
    k,
  );
};
const analyzePlots = rotate(
  (i) => {
    const d = at(DATA, i);
    const points = dataPoints(d, i);
    const up = i % 2 === 0;
    return q(
      `The scatter plot shows ${d.text}. The points are ${list(points)}. Compare each point with the next point to the right. Then find the overall pattern and its meaning.`,
      [
        [
          `Number of changes to the next point with ${up ? "an increase" : "a decrease"} in the vertical value`,
          changes(points, up ? 1 : -1),
        ],
        ["Type of correlation", TYPES[d.type], TYPES],
        meaningField(d, (i * 3) % 4),
      ],
      "Go from left to right on the plot. A few exceptions do not change an overall trend. Then say the pattern with the names of the two quantities.",
      scatter(points),
    );
  },
  (i) => {
    const d = at(DATA, 7 * i + 3);
    const points = dataPoints(d, 3 * i + 1);
    const order = [3, 0, 5, 2, 6, 1, 4].map((k) => points[k]);
    const k = points.findIndex((p, j) => j > 0 && p[1] < points[j - 1][1]);
    const [a, b] = [points[k - 1], points[k]];
    return q(
      `A table gives ${d.text} as pairs: ${list(order)}. Make a scatter plot on paper. Find the change in the vertical value from the point at ${num(a[0])} to the point at ${num(b[0])}. Then describe the pattern of all the points.`,
      [
        [
          `Change in the vertical value from ${num(a[0])} to ${num(b[0])} on the horizontal axis`,
          round(b[1] - a[1]),
        ],
        ["Type of correlation", TYPES[d.type], TYPES],
        meaningField(d, (i + 1) % 4),
      ],
      "The table is not in order. Put the points in order from left to right first. A decrease is a negative change. Look at all the points for the pattern.",
    );
  },
  (i) => {
    const d = at(DATA, 3 * i + 1);
    const other = at([2, 0, 1, 1, 2, 0, 0], i);
    const first = dataPoints(d, 5 * i + 2);
    const second = outputs(other, i + 3).map((u, k): Point => [
      first[k][0],
      10 + (i % 5) + (2 + (i % 3)) * u,
    ]);
    const [low, high] = [first[1][0], first[5][0]];
    const answers = [
      `The one with ${num(high)}`,
      `The one with ${num(low)}`,
      "The data show no clear difference",
    ];
    return q(
      `Plot 1 shows ${d.text}: ${list(first)}. Plot 2 has the same horizontal values and a different output: ${list(second)}. Classify each plot. Then use the overall pattern of plot 1 for two new cases. One case has the horizontal value ${num(low)}. The other case has ${num(high)}.`,
      [
        ["Plot 1", TYPES[d.type], TYPES],
        ["Plot 2", TYPES[other], TYPES],
        [
          "Greatest vertical value in plot 2 minus the smallest vertical value",
          Math.max(...second.map((p) => p[1])) - Math.min(...second.map((p) => p[1])),
        ],
        [`New case that tends to have the greater ${d.y}`, answers[d.type], answers],
      ],
      "Draw a quick plot of each list. Decide if the points rise, fall or have no direction from left to right. Then use the direction of plot 1.",
    );
  },
);

const plain = (type: number, i: number, scale: number, low: number): Point[] =>
  outputs(type, i).map((u, k) => [1 + at(GAPS, i)[k], low + scale * u]);
const TYPE_ORDER = [1, 0, 2, 0, 1, 2, 2, 1, 0, 2, 0, 1, 1];
const classifyPlots = rotate(
  (i) => {
    const d = at(DATA, 3 * i + 5);
    const points = dataPoints(d, i + 2);
    return q(
      `The graph shows ${d.text}: ${list(points)}. Compare each point with the next point to the right. Count the increases and decreases in the vertical value. Then look at all the points and classify the correlation.`,
      [
        ["Number of increases", changes(points, 1)],
        ["Number of decreases", changes(points, -1)],
        ["Type of correlation", TYPES[d.type], TYPES],
      ],
      "Follow the points from left to right. Compare the points on the left side with the points on the right side. Some small exceptions are possible.",
      scatter(points),
    );
  },
  (i) => {
    const types = [at(TYPE_ORDER, i), at(TYPE_ORDER, 3 * i + 4), at(TYPE_ORDER, 5 * i + 2)];
    const sets = types.map((type, k) =>
      plain(type, i + 3 * k + 1, 1 + ((i + k) % 4), 2 + ((3 * i + 5 * k) % 9)),
    );
    // Some lists are in a different order. The student must plot the points.
    const shown = sets.map((points, k) =>
      k === i % 3 ? [4, 1, 6, 3, 0, 5, 2].map((j) => points[j]) : points,
    );
    return q(
      `Make a quick scatter plot of each data set. Set 1: ${list(shown[0])}. Set 2: ${list(shown[1])}. Set 3: ${list(shown[2])}. Which type of correlation does each set show?`,
      types.map((type, k): Field => [`Set ${k + 1}`, TYPES[type], TYPES]),
      "Put the points of each set in order from left to right. Then see if the points rise overall, fall overall or have no direction.",
    );
  },
  (i) => {
    const type = at(TYPE_ORDER, i + 6);
    const points = plain(type, 3 * i + 2, 1, i % 3);
    const [first, last] = [points[0], points[6]];
    const top = points.reduce((a, b) => (b[1] > a[1] ? b : a));
    const single = points.filter((p) => p[1] === top[1]).length === 1;
    return q(
      "Read the scatter plot. Give the heights of the first and last points. Then classify the correlation of all the points.",
      [
        ["Height of the point farthest to the left", first[1]],
        ["Height of the point farthest to the right", last[1]],
        single
          ? ["Horizontal value of the highest point", top[0]]
          : ["Height of the highest point", top[1]],
        ["Type of correlation", TYPES[type], TYPES],
      ],
      "Read the horizontal axis first and then the vertical axis. For the correlation, use all the points and not only the first and last points.",
      scatter(points),
    );
  },
);

// ---------- 120: compare lines of fit ----------

const LINES = ["Line f", "Line g", "The two lines fit equally well"];
const total = (points: Point[], m: number, b: number) =>
  points.reduce((sum, [x, y]) => sum + Math.abs(y - m * x - b), 0);
/** Vertical positions of five data points above a good line. */
const SPREAD = [
  [1, -1, 0, 1, -1],
  [0, 1, -2, 1, 0],
  [-1, 1, 1, -2, 1],
  [1, 0, -1, -1, 1],
  [2, -1, 0, -1, 0],
  [0, -1, 1, 0, -1],
  [-1, 2, -1, 1, -1],
];
/** Positions for which a second line, with a slope that is 1 greater, has the same total distance. */
const EQUAL_SPREAD = [
  [-1, 0, 1, 1, 1],
  [-2, 0, 1, 0, 1],
  [-1, -1, -1, 1, 0],
];
const compareFits = rotate(
  (i) => {
    const m = at([2, -1, 3, -2, 1], i);
    const b = (m < 0 ? 16 : 3) + (i % 4) - m;
    // In a few questions, line g is as good as line f.
    const tie = i % 4 === 1;
    const side = Math.sign(m);
    const errors = tie ? at(EQUAL_SPREAD, i).map((e) => e * side) : at(SPREAD, i);
    const points = errors.map((e, k): Point => [k + 1, m * (k + 1) + b + e]);
    const change = tie ? side : at([1, -1, 2], i);
    // A slope of 0 is too easy to reject.
    const m2 = m + change === 0 ? m - change : m + change;
    const b2 = b - 3 * (m2 - m) + (tie ? 0 : at([0, 1, 0, -2, 1], i));
    const goodFirst = [0, 3, 6].includes(i % 8);
    const good: [number, number] = [m, b];
    const second: [number, number] = [m2, b2];
    const [f, g] = goodFirst ? [good, second] : [second, good];
    const [tf, tg] = [total(points, ...f), total(points, ...g)];
    const rule = ([s, c]: [number, number]) => linear([s, 1], c);
    return q(
      `The scatter plot shows ${list(points)}. Two lines of fit are f: y = ${rule(f)} and g: y = ${rule(g)}. For each line, find the vertical distance from each data point to the line. Add the five distances. The better line has the smaller total.`,
      [
        ["Total distance for line f", tf],
        ["Total distance for line g", tg],
        ["Better line by this total", LINES[tf < tg ? 0 : tf > tg ? 1 : 2], LINES],
      ],
      "Substitute each x-value into the equation to find the height of the line. Compare it with the height of the data point. A distance is never negative.",
      scatter(points),
    );
  },
  (i) => {
    const m = at([-2, 1, 2, -1, 3], i + 1);
    const b = (m < 0 ? 17 : 5) + (i % 3) - m;
    const spread = at(SPREAD, 3 * i + 2);
    const points = spread.map((e, k): Point => [k + 1, m * (k + 1) + b + e]);
    const shift = at([3, -3, -4, 4], i);
    const goodFirst = i % 3 === 1 || i % 7 === 2;
    const [bf, bg] = goodFirst ? [b, b + shift] : [b + shift, b];
    const above = (c: number) => points.filter(([x, y]) => y > m * x + c).length;
    const below = (c: number) => points.filter(([x, y]) => y < m * x + c).length;
    return q(
      `The scatter plot shows ${list(points)}. Two lines of fit are f: y = ${linear([m, 1], bf)} and g: y = ${linear([m, 1], bg)}. They have the same slope. Count the data points above and below each line. Do not count a point on the line. Then select the better line of fit.`,
      [
        ["Data points above line f", above(bf)],
        ["Data points below line f", below(bf)],
        ["Data points above line g", above(bg)],
        ["Data points below line g", below(bg)],
        ["Better line of fit", LINES[goodFirst ? 0 : 1], LINES],
      ],
      "Find the height of each line at each x-value. A good line of fit goes through the middle of the data. It does not have all the points on one side.",
      scatter(points),
    );
  },
  (i) => {
    const m = at([2, -2, 1, 3, -1], i);
    const last = 5 + (i % 3);
    const low = (m < 0 ? 1 - m * last : 2) + (i % 4);
    const e = at(SPREAD, 2 * i + 3);
    const xs = [1, 2, 3, last - 1, last].map((x, k) =>
      k < 3 && last > 5 ? x : k + 1 + (k > 2 ? last - 5 : 0),
    );
    const points = xs.map((x, k): Point => [x, low + m * (x - 1) + e[k]]);
    const line = (left: number, right: number): Point[] => [
      [1, low + left],
      [last, low + m * (last - 1) + right],
    ];
    const good = line(at([0, 1, 0], i), at([0, 0, -1, 1], i));
    // The other line has too little slope, too much slope or a wrong height.
    const s = Math.sign(m);
    const bad = at([line(3 * s, -4 * s), line(-4 * s, 3 * s), line(4, 4), line(5 * s, -3 * s)], i);
    const goodFirst = i % 5 === 0 || i % 5 === 3 || i % 5 === 4;
    const [f, g] = goodFirst ? [good, bad] : [bad, good];
    const [p, r] = [points[0], points[4]];
    const gap = (a: Point, b: Point) => Math.abs(a[1] - b[1]);
    return q(
      `A scatter plot shows ${list(points)}. Line f goes through ${pt(f[0])} and ${pt(f[1])}. Line g goes through ${pt(g[0])} and ${pt(g[1])}. Draw both lines on a plot. Find how far each line is from the first and last data points in the vertical direction. Then select the better fit for all the points.`,
      [
        [`Distance from line f to the data point at x = 1`, gap(f[0], p)],
        [`Distance from line f to the data point at x = ${last}`, gap(f[1], r)],
        [`Distance from line g to the data point at x = 1`, gap(g[0], p)],
        [`Distance from line g to the data point at x = ${last}`, gap(g[1], r)],
        ["Better line of fit", LINES[goodFirst ? 0 : 1], LINES],
      ],
      "Subtract the two heights at the same x-value. Then compare the direction of each line with the direction of all the data points.",
      scatter(points),
    );
  },
);

// ---------- 122: contexts for a correlation ----------

/** [input, output for a positive, a negative and no correlation] */
const QUANTITIES: [string, string, string, string][] = [
  ["age of a used car", "distance driven", "resale price", "number of letters in the owner's name"],
  [
    "outdoor temperature",
    "number of cold drinks sold",
    "cost of heat for a house",
    "price of a notebook",
  ],
  [
    "altitude on a mountain",
    "number of days with snow in a year",
    "air temperature",
    "number of letters in the name of the place",
  ],
  [
    "weekly study time",
    "test score",
    "number of mistakes on a test",
    "last digit of the student's phone number",
  ],
  [
    "time that a phone is in use",
    "amount of data used",
    "battery charge",
    "last digit of the phone number",
  ],
  [
    "distance driven after a car gets fuel",
    "amount of fuel used",
    "amount of fuel left",
    "day of the month",
  ],
  [
    "number of workers on a job",
    "total pay for one hour",
    "time to complete the job",
    "house number of the building",
  ],
  [
    "age of a child from 2 to 12 years",
    "height",
    "hours of sleep in a day",
    "day of the month of the birthday",
  ],
  [
    "practice time for a song",
    "number of correct notes",
    "number of wrong notes",
    "day of the month of the concert",
  ],
  [
    "average speed on a fixed route",
    "distance needed to stop",
    "travel time",
    "number of the seat",
  ],
  [
    "ticket price",
    "cost for a family of four",
    "number of tickets sold",
    "number of letters in the name of the band",
  ],
  [
    "amount of rain in a month",
    "water level of a river",
    "number of hours of sunshine",
    "number of chairs in a classroom",
  ],
  [
    "number of people who share a pizza",
    "number of plates used",
    "size of each share",
    "last digit of the order number",
  ],
  [
    "weekly exercise time of an adult",
    "energy used in calories",
    "heart rate at rest",
    "house number of the adult",
  ],
  [
    "time that a tank drains into a tub",
    "volume of water in the tub",
    "volume of water in the tank",
    "last digit of the serial number",
  ],
  ["years of experience in a job", "salary", "number of errors", "shoe size"],
  [
    "number of pages read in a book",
    "number of chapters completed",
    "number of pages left",
    "last digit of the reader's phone number",
  ],
  ["depth in a lake", "water pressure", "amount of light", "day of the month"],
  ["number of absences", "number of missing assignments", "class score", "number of the locker"],
  [
    "distance from a small lamp",
    "width of the lit area",
    "brightness of the light",
    "last digit of the price of the lamp",
  ],
];
const createContexts = rotate(
  (i) => {
    const [x, ...ys] = at(QUANTITIES, i);
    const options = turn(ys, i);
    return q(
      `You plan a scatter plot. The horizontal axis shows this quantity: ${x}. Select a quantity for the vertical axis for each pattern. Use each quantity one time.`,
      TYPES.map((type, k): Field => [type, ys[k], options]),
      "Imagine that the horizontal quantity becomes greater. Decide if the other quantity usually becomes greater, becomes smaller or does not depend on it.",
    );
  },
  (i) => {
    const d = at(DATA, 3 * i + 2);
    const size = d.size;
    const sets = [0, 1, 2].map((type) =>
      list(dataPoints({ ...d, type, size }, i + type).filter((_, k) => k % 3 !== 2 || k === 5)),
    );
    const all = meanings(d);
    return q(
      `A student creates a situation for a scatter plot. The two quantities are ${d.text}. The horizontal axis shows the first quantity. Decide which correlation is reasonable. Then select example data and a description that agree with it.`,
      [
        ["Reasonable correlation", TYPES[d.type], TYPES],
        ["Example data that agree", sets[d.type], turn(sets, i)],
        ["Description that agrees", all[d.type], turn(all, i + 1)],
      ],
      "First think about real life. What usually happens to the second quantity when the first quantity increases? Then find the data with the same direction.",
    );
  },
  (i) => {
    const wanted = at(TYPE_ORDER, i);
    const chosen = [0, 1, 2, 3, 4].map((k) => {
      const [x, ...ys] = at(QUANTITIES, i + 4 * k + (k > 2 ? 1 : 0));
      const type = k === 0 ? wanted : at([0, 2, 1, 1, 0, 2, 1, 0, 0, 2], 3 * i + 7 * k + (i % 4));
      return { type, text: `${x} and ${ys[type]}` };
    });
    return q(
      `Five students suggest situations for scatter plots. ${chosen.map((c, k) => `(${k + 1}) ${c.text[0].toUpperCase()}${c.text.slice(1)}.`).join(" ")} Decide which correlation each situation usually has. Select the type for each situation.`,
      chosen.map((c, k): Field => [`Situation ${k + 1}`, TYPES[c.type], TYPES]),
      "For each situation, imagine that the first quantity becomes greater. Decide if the second quantity usually becomes greater, becomes smaller or does not depend on it.",
    );
  },
);

// ---------- 123: draw lines of fit ----------

const ACTIONS = [
  "Keep the line",
  "Move the line up",
  "Move the line down",
  "Turn the line to a different direction",
];
/** Positions of six data points above a line with the correct direction. No point is on the line. */
const BALANCED = [
  [1, -1, -1, 1, 1, -1],
  [-1, 1, 1, -1, -1, 1],
  [1, -1, 1, -1, 1, -1],
  [-1, -1, 1, 1, -1, 1],
  [1, 1, -1, -1, 1, -1],
];
const drawLines = rotate(
  (i) => {
    const action = at([0, 3, 1, 2, 0, 1, 3, 2, 1], i);
    const m = at([1, -1, 2, -2, 1, 2, -1], i);
    const e = at(BALANCED, i);
    const b = (m < 0 ? 5 - 7 * m : 5) + (i % 4);
    // The line that the student sees is the good line, a moved line or a line with a wrong slope.
    const shift = action === 1 ? -3 : action === 2 ? 3 : 0;
    const wrong = action === 3 ? -m : m;
    const c = action === 3 ? b + 4 * (m - wrong) : b + shift;
    const xs = action === 3 ? [1, 2, 3, 5, 6, 7] : [1, 2, 3, 4, 5, 6];
    const points = xs.map((x, k): Point => [
      x,
      m * x + b + e[k] * (action === 3 && i % 2 ? -1 : 1),
    ]);
    const extra = action === 1 || action === 2 ? (i % 2) * Math.sign(-shift) * -5 : 0;
    // One exception is on the other side of a line that is too low or too high.
    if (extra) points[2 + (i % 3)][1] += extra;
    const ends: Point[] = [0, 8].map((x) => [x, wrong * x + c]);
    const above = points.filter(([x, y]) => y > wrong * x + c).length;
    return q(
      `A student draws the dashed line through ${pt(ends[0])} and ${pt(ends[1])} as a line of fit for these data: ${list(points)}. Count the data points above and below the line. Then select the best change.`,
      [
        ["Data points above the line", above],
        ["Data points below the line", points.length - above],
        ["Best change", ACTIONS[action], ACTIONS],
      ],
      "First check that the line and the data have the same direction. Then check that the line goes through the middle of the points.",
      scatter(points, ends),
    );
  },
  (i) => {
    const m = at([2, -1, 1, -2, 3], i);
    const e = at(SPREAD, 3 * i + 1);
    const b = (m < 0 ? 4 - 6 * m : 4) + (i % 4);
    const xs = at(
      [
        [1, 2, 3, 4, 5],
        [0, 2, 3, 4, 6],
        [1, 2, 4, 5, 6],
      ],
      i,
    );
    const points = xs.map((x, k): Point => [x, m * x + b + e[k]]);
    const [l, r] = at(
      [
        [0, 5],
        [1, 6],
        [0, 6],
        [2, 5],
      ],
      i,
    );
    const pairOf = (left: number, right: number) =>
      `${pt([l, m * l + b + left])} and ${pt([r, m * r + b + right])}`;
    const flip = m * (r - l);
    const k = 7 + (i % 3);
    return q(
      `Plot these data on paper: ${list(points)}. Four students each draw a line through two points. Select the best line of fit. Then use this line for the other answers.`,
      [
        pick(
          "The best line goes through",
          pairOf(0, 0),
          [
            pairOf(at([4, 5], i), at([4, 5], i)),
            pairOf(at([-4, -5, -4], i), at([-4, -5, -4], i)),
            pairOf(flip, -flip),
          ],
          (3 * i + 1) % 4,
        ),
        ["Data points above the best line", e.filter((v) => v > 0).length],
        ["Data points below the best line", e.filter((v) => v < 0).length],
        [`Prediction of the best line at x = ${k}`, m * k + b],
      ],
      "Draw each line on your plot. The best line follows the direction of the data and goes through the middle. Continue it with the same steps for the prediction.",
    );
  },
  (i) => {
    const m = at([1, 2, -1, 3, -2], i);
    const b = (m < 0 ? 2 - 6 * m : 1) + (i % 3);
    // Vertical positions of the data points above the first line. All are different.
    const up = at(
      [
        [3, 1, 4, 2, 6],
        [5, 2, 3, 1, 4],
        [2, 5, 4, 7, 3],
        [4, 6, 1, 5, 3],
        [1, 3, 2, 6, 5],
        [6, 4, 7, 2, 5],
        [2, 4, 0, 3, 5],
      ],
      i,
    ).map((u) => (i % 4 === 2 ? -u : u));
    const base = i % 4 === 2 ? b + 7 : b;
    const points = up.map((u, k): Point => [k + 1, m * (k + 1) + base + u]);
    const middle = [...up].sort((p, r) => p - r)[2];
    const ends: Point[] = [0, 6].map((x) => [x, m * x + base]);
    const to = 6 + (i % 2);
    return q(
      `The data are ${list(points)}. The dashed line goes through ${pt(ends[0])} and ${pt(ends[1])}. Its direction is correct, but its position is wrong. Move the line straight up or down. Stop when one data point is on the line, two points are above it and two points are below it.`,
      [
        ["Units to move the line (negative for down)", middle],
        ["x-coordinate of the data point on the moved line", up.indexOf(middle) + 1],
        [`Prediction of the moved line at x = ${to}`, m * to + base + middle],
      ],
      "Find the vertical distance from the dashed line to each data point. Put the five distances in order. Think about the point that must be in the middle.",
      scatter(points, ends),
    );
  },
);

// ---------- 124: estimate the input ----------

type Model = { text: string; ask: string; unit: string; m: number; b: number; x: number };
const models: Model[] = [
  {
    text: "the cleanup time y in minutes for x workers",
    ask: "a cleanup time of {y} minutes",
    unit: "workers",
    m: -5.5,
    b: 134,
    x: 12,
  },
  {
    text: "the test score y in percent for x hours of study",
    ask: "a score of {y} percent",
    unit: "hours",
    m: 5,
    b: 50,
    x: 5,
  },
  {
    text: "the price y in dollars of a bike that is x years old",
    ask: "a price of {y} dollars",
    unit: "years",
    m: -35,
    b: 320,
    x: 4,
  },
  {
    text: "the number of cold drinks y sold at a temperature of x °C",
    ask: "{y} drinks",
    unit: "°C",
    m: 7,
    b: -58,
    x: 22,
  },
  {
    text: "the battery charge y in percent after x hours",
    ask: "a charge of {y} percent",
    unit: "hours",
    m: -8.5,
    b: 97,
    x: 6,
  },
  {
    text: "the height y in centimeters of a plant after x weeks",
    ask: "a height of {y} centimeters",
    unit: "weeks",
    m: 3.5,
    b: 4,
    x: 7,
  },
  {
    text: "the air temperature y in °C at an altitude of x kilometers",
    ask: "a temperature of {y} °C",
    unit: "kilometers",
    m: -6.2,
    b: 19,
    x: 5,
  },
  {
    text: "the travel time y in minutes for a distance of x miles",
    ask: "a travel time of {y} minutes",
    unit: "miles",
    m: 1.8,
    b: 6.5,
    x: 15,
  },
];
const model = (i: number) => {
  const c = at(models, i);
  const k = Math.floor(i / models.length);
  return { ...c, b: round(c.b + 2 * k * Math.sign(c.m), 4), x: c.x + k };
};
const FIND_INPUT =
  "The question gives the output y. Put this number in place of y in the equation. Then solve for x.";
const years: [string, number, number, number, string][] = [
  ["the population y of a town in thousands", 2000, 1.4, 86.2, "{y} thousand people"],
  ["the number y of CDs sold in millions", 2010, -28.5, 642.5, "{y} million CDs"],
  [
    "the price y of a house in thousands of dollars",
    2010,
    16.1,
    210.8,
    "a price of {y} thousand dollars",
  ],
  ["the number y of printed newspapers in thousands", 2004, -4.5, 118, "{y} thousand newspapers"],
  ["the number y of park visitors in thousands", 2005, 3.2, 41.5, "{y} thousand visitors"],
];
/** [text, name of the workers, m, b, the longest permitted time] */
const crews: [string, string, number, number, number][] = [
  ["the time y in minutes to clean a park with x workers", "workers", -5.5, 134, 45],
  ["the time y in hours to paint a school with x painters", "painters", -3, 62, 25],
  ["the time y in minutes to pick a field of fruit with x helpers", "helpers", -7.5, 210, 80],
  ["the wait y in minutes in a store with x open registers", "registers", -2.4, 26, 10],
  ["the time y in minutes to unload a truck with x people", "people", -8, 99, 40],
];
const estimateInput = rotate(
  (i) => {
    const c = model(i);
    const x2 = c.x + at([2, -2, 3], i);
    const [y1, y2] = [c.x, x2].map((x) => round(c.m * x + c.b, 4));
    return q(
      `A line of fit gives ${c.text}. The equation is y = ${num(c.m)}x${plus(c.b)}. Estimate x for ${c.ask.replace("{y}", num(y1))}. Then estimate x for ${c.ask.replace("{y}", num(y2))}.`,
      [
        [`Estimate of x for y = ${num(y1)} (${c.unit})`, c.x],
        [`Estimate of x for y = ${num(y2)} (${c.unit})`, x2],
      ],
      FIND_INPUT,
    );
  },
  (i) => {
    const c = model((3 * i + 1) % 16);
    const y = Math.round(c.m * (c.x + at([1.3, -1.9, 0.7, 2.2], i)) + c.b);
    const x = (y - c.b) / c.m;
    return q(
      `A line of fit gives ${c.text}. The equation is y = ${num(c.b)}${then(num(c.m))}x. Estimate x for ${c.ask.replace("{y}", num(y))}. Round to the nearest tenth.`,
      [[`Estimate of x, to the nearest tenth (${c.unit})`, round(x, 1)]],
      FIND_INPUT,
    );
  },
  (i) => {
    const [text, year, m, b0, ask] = at(years, i);
    const b = round(b0 + 0.8 * Math.floor(i / 5), 4);
    const x = 6 + ((i * 4) % 11);
    const y = round(m * x + b, 4);
    return q(
      `A line of fit for ${text} is y = ${num(m)}x${plus(b)}. Here x is the number of years since ${year}. In which year does the model give ${ask.replace("{y}", num(y))}?`,
      [
        ["Value of x", x],
        ["Year", year + x],
      ],
      `${FIND_INPUT} The value of x counts the years since ${year}.`,
    );
  },
  (i) => {
    const [text, name, m, b, limit] = at(crews, i);
    const k = Math.floor(i / 5);
    const y = limit + at([0, 7, 12], k) * (b < 70 ? 0.5 : 1);
    const x = (y - b) / m;
    return q(
      `A line of fit gives ${text}. The equation is y = ${num(m)}x + ${b}. A group needs a time of at most ${y} ${text.includes("hours") ? "hours" : "minutes"}. Estimate x for this time. Then find the smallest whole number of ${name} for which the model gives a time that is short enough.`,
      [
        ["Estimate of x, to the nearest tenth", round(x, 1)],
        [`Smallest whole number of ${name}`, Math.ceil(x - 1e-9)],
      ],
      `${FIND_INPUT} The slope is negative, so more ${name} give a shorter time.`,
    );
  },
);

// ---------- 126: intercepts of lines of fit ----------

const SENSE = [
  "Yes: x = 0 can occur, and this value of y is possible",
  "No: the situation cannot occur with x = 0",
  "No: x = 0 can occur, but y cannot have this value",
];
type Intercept = {
  text: string;
  /** Words after a number for the output and the input. */
  y: string;
  x: string;
  m: number;
  b: number;
  sense: number;
  /** The smallest input in the data. */
  low: number;
};
const line = (
  sense: number,
  text: string,
  y: string,
  x: string,
  m: number,
  b: number,
  low: number,
): Intercept => ({ sense, text, y, x, m, b, low });
const intercepts: Intercept[] = [
  line(1, "x workers clean a hall in y minutes", "minutes", "workers", -5.5, 134, 4),
  line(0, "a student does y push-ups after x weeks of training", "push-ups", "weeks", 3, 12, 2),
  line(2, "a stand sells y cold drinks at a temperature of x °C", "drinks", "°C", 5, -40, 15),
  line(
    1,
    "a house with an area of x square meters has a price of y thousand dollars",
    "thousand dollars",
    "square meters",
    2.4,
    45,
    60,
  ),
  line(
    2,
    "a farm gets y bushels per acre with x centimeters of rain",
    "bushels per acre",
    "centimeters of rain",
    7,
    -35,
    10,
  ),
  line(
    0,
    "a battery has a charge of y percent after x hours of use",
    "percent",
    "hours",
    -9,
    98,
    1,
  ),
  line(1, "a truck with a mass of x tons needs y meters to stop", "meters", "tons", 9, 14, 3),
  line(
    0,
    "the air temperature is y °C at x kilometers above sea level",
    "°C",
    "kilometers",
    -6.2,
    18,
    1,
  ),
  line(
    2,
    "a student with x absences has a final score of y percent (maximum 100)",
    "percent",
    "absences",
    -4,
    107,
    3,
  ),
  line(
    0,
    "a candle has a height of y centimeters after it burns for x hours",
    "centimeters",
    "hours",
    -1.5,
    24,
    2,
  ),
  line(
    1,
    "a pizza with a diameter of x centimeters costs y dollars",
    "dollars",
    "centimeters",
    0.4,
    2.5,
    20,
  ),
  line(
    2,
    "a shop rents y pairs of skis on a day with x centimeters of snow",
    "pairs of skis",
    "centimeters of snow",
    4,
    -28,
    12,
  ),
  line(
    0,
    "a website has y visitors on a day with x advertisements",
    "visitors",
    "advertisements",
    14,
    85,
    2,
  ),
  line(
    1,
    "a printed book with x pages has a price of y dollars",
    "dollars",
    "pages",
    0.03,
    6.5,
    80,
  ),
  line(
    2,
    "a beach has y swimmers when the water temperature is x °C",
    "swimmers",
    "°C",
    12,
    -190,
    18,
  ),
  line(
    0,
    "a runner has a heart rate of y beats per minute after a rest of x minutes",
    "beats per minute",
    "minutes",
    -8,
    152,
    1,
  ),
  line(
    1,
    "a living tree with a height of x meters has a trunk with a width of y centimeters",
    "centimeters",
    "meters",
    2.5,
    4,
    3,
  ),
  line(
    2,
    "a shop sells y toys in a week in which it spends x dollars on advertisements",
    "toys",
    "dollars",
    0.6,
    -15,
    50,
  ),
  line(
    0,
    "a tank contains y liters of water after a pump runs for x minutes",
    "liters",
    "minutes",
    -12.5,
    640,
    5,
  ),
  line(1, "x painters paint a school in y hours", "hours", "painters", -3, 62, 5),
];
const interceptQuestion = (
  c: Intercept,
  i: number,
  equation: string,
  lead: string,
  extra: Field[],
  hint: string,
) => {
  const at0 = (y: number, x: number) => `The model gives ${num(y)} ${c.y} at ${num(x)} ${c.x}`;
  return q(
    `A scatter plot shows data in which ${c.text}. A line of fit is ${equation}. ${lead}`,
    [
      ["y-intercept", c.b],
      ...extra,
      pick(
        "Meaning of the y-intercept",
        at0(c.b, 0),
        [
          at0(0, c.b),
          at0(c.m, 0),
          `The output changes by ${num(c.b)} ${c.y} for each increase of 1 in x`,
        ],
        (3 * i + 1) % 4,
      ),
      ["Does the y-intercept make sense in this situation?", SENSE[c.sense], SENSE],
    ],
    hint,
  );
};
const FIT_INTERCEPT =
  "The y-intercept is the output at x = 0. Say what x = 0 means in the situation. Then decide if the situation can occur at x = 0 and if y can have this value.";
/** The same situation with other numbers. Impossible values stay impossible. */
const changed = (c: Intercept, k: number): Intercept => ({
  ...c,
  b: round(
    c.b + (c.b < 0 ? -1 : 1) * k * (c.b > 95 && c.sense === 0 && c.y === "percent" ? 0.5 : 1),
    4,
  ),
});
const interpretIntercept = rotate(
  (i) => {
    const c = at(intercepts, i);
    return interceptQuestion(
      c,
      i,
      `y = ${num(c.m)}x${plus(c.b)}`,
      "Find the y-intercept. Say what it means and if it makes sense.",
      [],
      FIT_INTERCEPT,
    );
  },
  (i) => {
    const c = changed(at(intercepts, 3 * i + 1), 1);
    const low = c.low + 1;
    return interceptQuestion(
      c,
      i + 1,
      `y = ${num(c.b)}${then(num(c.m))}x`,
      `The smallest input in the data is x = ${low}. Find the y-intercept and the prediction at the smallest input. Then interpret the y-intercept.`,
      [[`Prediction at x = ${low} (${c.y})`, round(c.m * low + c.b, 4)]],
      FIT_INTERCEPT,
    );
  },
  (i) => {
    const c = changed(at(intercepts, 7 * i + 2), 2);
    const x = c.low + 2;
    const y = round(c.m * x + c.b, 4);
    return interceptQuestion(
      c,
      i + 2,
      `y = ${num(c.m)}(x − ${x})${plus(y)}`,
      "Find the y-intercept. Say what it means and if it makes sense.",
      [],
      `Replace x with 0 in the equation. ${FIT_INTERCEPT}`,
    );
  },
);

const skill = (name: string, make: SkillQuestions["make"]): SkillQuestions => ({
  id: `math.us-hs.skill.${name}`,
  make,
});

export const b25: SkillQuestions[] = [
  skill("write-linear-equations-in-slope-intercept-form-given-a-point", slopeIntercept),
  skill("classify-lines-as-parallel-perpendicular-or-neither", classify),
  skill("convert-point-slope-form-to-slope-intercept-form", toSlopeIntercept),
  skill("find-a-missing-coordinate-for-collinear-points", collinear),
  skill("model-contexts-in-point-slope-form", contextForm),
  skill("write-linear-equations-in-point-slope-form-given-a-point-and", allForms),
  skill("write-parallel-line-equations-through-a-point", parallelLines),
  skill("write-perpendicular-line-equations-through-a-point", perpendicularLines),
  skill("write-point-slope-equations-from-two-points", pointSlopeTwo),
  skill("write-standard-form-equations-from-intercepts", fromIntercepts),
  skill("write-standard-form-equations-from-two-points", fromTwoPoints),
  skill("analyze-scatter-plots-to-determine-whether-they-show-positiv", analyzePlots),
  skill("classify-scatter-plot-correlation", classifyPlots),
  skill("compare-lines-of-fit-and-justify-model-choice", compareFits),
  skill("create-contexts-with-specified-correlation-patterns", createContexts),
  skill("draw-reasonable-lines-of-fit", drawLines),
  skill("estimate-explanatory-values-with-lines-of-fit", estimateInput),
  skill("interpret-line-of-fit-intercepts-in-context", interpretIntercept),
];
