import { choice, q, round, yes, type Field } from "../im3-questions";
import { later, type SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Point = [x: number, y: number];

const at = <T>(list: readonly T[] | (() => readonly T[]), i: number): T => {
  const rows = typeof list === "function" ? list() : list;
  return rows[i % rows.length];
};
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
/** Puts a list in a mixed order, so that neighbors have different values. */
const spread = <T>(list: T[]) => {
  let step = Math.max(1, Math.round(list.length * 0.382));
  while (gcd(step, list.length) !== 1) step++;
  return list.map((_, i) => list[(i * step) % list.length]);
};
const range = (from: number, to: number, step = 1) =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
/** All combinations of the values. */
const grid = (...lists: number[][]) =>
  lists.reduce<number[][]>((rows, list) => rows.flatMap((r) => list.map((x) => [...r, x])), [[]]);
const num = (x: number) => String(x).replace("-", "−");
const point = ([x, y]: Point) => `(${num(x)}, ${num(y)})`;
const plus = (x: number) => (x === 0 ? "" : ` ${x < 0 ? "−" : "+"} ${Math.abs(x)}`);
/** The expression ax + c that has the given value at x. */
const linear = (a: number, x: number, value: number, name = "x") =>
  `${a === 1 ? "" : num(a)}${name}${plus(value - a * x)}`;
const exact = (x: number) => round(x, 6);
const tenth = (x: number) => round(x, 1);
const both = (name: string, [x, y]: Point): Field[] => [
  [`${name}: x-coordinate`, exact(x)],
  [`${name}: y-coordinate`, exact(y)],
];
const list = (items: (string | number)[]) =>
  `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
const FRACTION = "You can enter a fraction such as −3/8 or a decimal.";

// ---------- 428: segment congruence in a rectangle ----------

const RECTANGLES = [
  ["Q", "R", "S", "T", "U", "V", "X"],
  ["A", "B", "C", "D", "M", "N", "P"],
  ["J", "K", "L", "M", "P", "R", "T"],
  ["E", "F", "G", "H", "X", "Y", "Z"],
  ["W", "X", "Y", "Z", "A", "B", "C"],
];
const HALVES = [
  "The two sides are equal, so their halves are equal",
  "The two sides are not equal, so their halves are not equal",
  "Each point is a midpoint, so all the halves are equal",
  "All four sides of a rectangle are always congruent",
];
const rectangleSides = spread(grid(range(4, 26, 2), range(3, 15)).filter(([a, b]) => a !== b));
const sideWithPart = spread(grid(range(8, 30, 2), range(2, 13)).filter(([a, k]) => k < a - 1));
/** Twelve different values in a mixed order. */
const twelve = (from: number, step: number, i: number) => from + step * ((i * 5) % 12);
const isSame = (i: number) => at([true, false, false, true, false, true, true, false], i);

const rectangleCongruence = rotate(
  (i) => {
    const [a, c] = at(rectangleSides, i);
    const [q0, r, s, t, u, v] = at(RECTANGLES, i);
    const opposite = i % 3 === 1;
    const b = i % 6 === 3 ? a : c;
    const [other, start, length] = opposite ? [`${s}${t}`, s, a] : [`${r}${s}`, r, b];
    return q(
      `Rectangle ${q0}${r}${s}${t} has ${q0}${r} = ${a} cm and ${r}${s} = ${b} cm. ${u} is the midpoint of side ${q0}${r}. ${v} is the midpoint of side ${other}. Is segment ${q0}${u} congruent to segment ${start}${v}? Justify your answer.`,
      [
        [`Length of ${q0}${u} in cm`, a / 2],
        [`Length of ${start}${v} in cm`, length / 2],
        yes("Are the two segments congruent?", a === length),
        ["Justification", a === length ? HALVES[0] : HALVES[1], HALVES],
      ],
      "First find the length of each side. Opposite sides of a rectangle are congruent. Then use the meaning of a midpoint.",
    );
  },
  (i) => {
    const [a, part] = at(sideWithPart, i);
    const [q0, r, s, t, u, v] = at(RECTANGLES, i + 1);
    const k = isSame(i) ? a / 2 : part === a / 2 ? part + 1 : part;
    return q(
      `Rectangle ${q0}${r}${s}${t} has ${q0}${r} = ${a} in. ${u} is on side ${q0}${r}, and ${q0}${u} = ${u}${r}. ${v} is on side ${s}${t}, and ${t}${v} = ${k} in. Decide if segment ${q0}${u} is congruent to segment ${v}${s}.`,
      [
        [`Length of ${s}${t} in inches`, a],
        [`Length of ${q0}${u} in inches`, a / 2],
        [`Length of ${v}${s} in inches`, a - k],
        yes("Are the two segments congruent?", 2 * k === a),
      ],
      `Which side is opposite ${q0}${r}? Use its length and the part ${t}${v} to find the other part.`,
    );
  },
  (i) => {
    const a = twelve(8, 2, i);
    const c = 4 + ((i * 7) % 11);
    const b = isSame(i + 1) ? a / 2 : 2 * c === a ? c + 1 : c;
    const [q0, r, s, t, u] = at(RECTANGLES, i + 2);
    return q(
      `Rectangle ${q0}${r}${s}${t} has ${r}${s} = ${b} m and ${s}${t} = ${a} m. ${u} is the midpoint of side ${q0}${r}. Decide if segment ${u}${r} is congruent to side ${q0}${t}.`,
      [
        [`Length of ${u}${r} in meters`, a / 2],
        [`Length of ${q0}${t} in meters`, b],
        yes("Are the two segments congruent?", a === 2 * b),
      ],
      "Match each side with its opposite side. Then use the midpoint.",
    );
  },
  (i) => {
    const half = twelve(6, 2, i + 3);
    const c = 5 + ((i * 7) % 13);
    const a = 2 * half;
    const b = isSame(i + 2) ? half : c === half ? c + 1 : c;
    const [q0, r, s, t, u, v, x] = at(RECTANGLES, i + 3);
    return q(
      `Rectangle ${q0}${r}${s}${t} has ${q0}${r} = ${a} cm and ${r}${s} = ${b} cm. ${u} is the midpoint of side ${q0}${r}. ${x} is the midpoint of segment ${q0}${u}. ${v} is the midpoint of side ${r}${s}. Decide if segment ${q0}${x} is congruent to segment ${r}${v}.`,
      [
        [`Length of ${q0}${x} in cm`, a / 4],
        [`Length of ${r}${v} in cm`, b / 2],
        yes("Are the two segments congruent?", a === 2 * b),
      ],
      `Find ${q0}${u} first. Then divide ${q0}${u} into two equal parts.`,
    );
  },
  (i) => {
    const m = twelve(2, 1.5, i + 7);
    const n = 3 + ((i * 7) % 12);
    const other = isSame(i + 3) ? m : n === m ? n + 2 : n;
    const [q0, r, s, t, u, v] = at(RECTANGLES, i + 4);
    return q(
      `In rectangle ${q0}${r}${s}${t}, ${u} is the midpoint of side ${q0}${r} and ${v} is the midpoint of side ${r}${s}. You measure ${q0}${u} = ${m} ft and ${v}${s} = ${other} ft. Find the side lengths. Then decide if sides ${s}${t} and ${q0}${t} are congruent.`,
      [
        [`Length of ${s}${t} in feet`, 2 * m],
        [`Length of ${q0}${t} in feet`, 2 * other],
        yes("Are the two sides congruent?", m === other),
      ],
      "Each measured part is one of two equal parts of a side. Then use the opposite sides of the rectangle.",
    );
  },
);

// ---------- 429: congruent segments from coordinates ----------

const SHIFTS = spread(grid(range(-7, 6), range(-6, 7))) as Point[];
/** Changes in x and y of two segments. The first six pairs have equal lengths. */
const equalChanges: [Point, Point][] = [
  [
    [3, 4],
    [4, -3],
  ],
  [
    [1, 8],
    [-7, 4],
  ],
  [
    [1, 7],
    [5, -5],
  ],
  [
    [2, 9],
    [7, 6],
  ],
  [
    [2, 11],
    [10, -5],
  ],
  [
    [5, 0],
    [-3, 4],
  ],
  [
    [3, 11],
    [-7, 9],
  ],
  [
    [-2, 5],
    [5, 2],
  ],
];
const unequalChanges: [Point, Point][] = [
  [
    [3, 4],
    [5, -1],
  ],
  [
    [1, 8],
    [-6, 5],
  ],
  [
    [2, 7],
    [6, -4],
  ],
  [
    [2, 9],
    [8, 5],
  ],
  [
    [1, 11],
    [10, -4],
  ],
  [
    [6, 0],
    [-4, 4],
  ],
  [
    [3, 10],
    [-7, 8],
  ],
  [
    [-2, 6],
    [5, 3],
  ],
];
const move = ([x, y]: Point, [dx, dy]: Point): Point => [x + dx, y + dy];
const square = ([x, y]: Point) => x * x + y * y;
const size = (v: Point) => Math.sqrt(square(v));
const segmentText = (name: string, start: Point, change: Point) =>
  `${name[0]}${point(start)} and ${name[1]}${point(move(start, change))}`;
const axisLengths = later(() =>
  spread(
    grid(range(1, 5), range(1, 6), range(1, 7), [0, 1, 2, 3]).filter(
      ([a, b, c, off]) => a !== b && a + b - c + off > 0 && a !== c && a + b - c + off !== c,
    ),
  ).slice(0, 240),
);

const congruentFromCoordinates = rotate(
  (i) => {
    const same = isSame(i);
    const [u, v] = at(same ? equalChanges : unequalChanges, i + 7);
    const a = at(SHIFTS, i + 30);
    const c = at(SHIFTS, i + 65);
    const thing = at(["trail", "pipe", "cable", "road", "fence"], i);
    return q(
      `On a map, a straight ${thing} goes from ${point(a)} to ${point(move(a, u))}. A second straight ${thing} goes from ${point(c)} to ${point(move(c, v))}. Compare the two segments on the map. Give the square of each length, so that you do not round.`,
      [
        [`Square of the length of the first ${thing}`, square(u)],
        [`Square of the length of the second ${thing}`, square(v)],
        yes("Are the two segments congruent?", same),
      ],
      "Use the Distance Formula for each segment. Stop before the square root. Equal squares give equal lengths.",
    );
  },
  (i) => {
    const same = isSame(i + 1);
    const [u, v] = at(same ? equalChanges : unequalChanges, i);
    const a = at(SHIFTS, i);
    const c = at(SHIFTS, i + 50);
    return q(
      `Segment AB has endpoints ${segmentText("AB", a, u)}. Segment CD has endpoints ${segmentText("CD", c, v)}. Use the Distance Formula. Find the number below the square root for each length. Then compare the segments.`,
      [
        ["Number below the square root for AB", square(u)],
        ["Number below the square root for CD", square(v)],
        yes("Are the two segments congruent?", same),
      ],
      "Find the change in x and the change in y for each segment. Square the changes before you add them.",
    );
  },
  (i) => {
    const same = isSame(i + 2);
    const [u, v] = at(same ? equalChanges : unequalChanges, i + 3);
    const a = at(SHIFTS, i + 80);
    const c = at(SHIFTS, i + 110);
    return q(
      `Find the length of the segment with endpoints ${segmentText("KL", a, v)}. Find the length of the segment with endpoints ${segmentText("MN", c, u)}. Decide if the segments are congruent.`,
      [
        ["Length of KL, to the nearest tenth", tenth(size(v))],
        ["Length of MN, to the nearest tenth", tenth(size(u))],
        yes("Are the two segments congruent?", same),
      ],
      "Use the Distance Formula for each pair of endpoints. The direction of a segment does not matter.",
    );
  },
  (i) => {
    const [a, b, c, off] = at(axisLengths, i);
    const d = a + b - c + (isSame(i + 3) ? 0 : off + 1);
    const down = d > 0 ? d : 1;
    const good = a + b === c + down;
    const term = (k: number) => `${k === 1 ? "" : k === -1 ? "−" : num(k)}a`;
    return q(
      `The number a is positive. Segment VT has endpoints V(${term(-a)}, 0) and T(${term(b)}, 0). Segment SU has endpoints S(0, ${term(c)}) and U(0, ${term(-down)}). Write each length as a multiple of a. Then compare the segments.`,
      [
        ["Length of VT = ka. Enter k", a + b],
        ["Length of SU = ka. Enter k", c + down],
        yes("Are the two segments congruent?", good),
      ],
      "Each segment goes through the origin. Add the distances from the origin to its two endpoints.",
    );
  },
  (i) => {
    const [u, v] = at(equalChanges, i + 5);
    const [w1, w2] = at(unequalChanges, i + 1);
    const w = square(w2) === square(u) ? w1 : w2;
    const kind = i % 4;
    const [w0, w3] = at(unequalChanges, i + 5);
    const changes: Point[] = [
      [u, v, w],
      [u, w, v],
      [w, u, v],
      [w0, w3, u],
    ][kind];
    const names = ["AB", "CD", "EF"];
    const equal = (x: number, y: number) => square(changes[x]) === square(changes[y]);
    const options = ["AB and CD only", "AB and EF only", "CD and EF only", "No two segments"];
    const correct = equal(0, 1) ? 0 : equal(0, 2) ? 1 : equal(1, 2) ? 2 : 3;
    return q(
      `There are three segments: ${changes.map((c, k) => `${names[k]} from ${segmentText(names[k], at(SHIFTS, i + 17 * k), c).replace(" and ", " to ")}`).join("; ")}. Find the square of each length. Which segments are congruent?`,
      [
        ...changes.map((c, k): Field => [`${names[k]}²`, square(c)]),
        ["Congruent segments", options[correct], options],
      ],
      "Two segments are congruent if the squares of their lengths are equal. Find the two coordinate changes for each segment.",
    );
  },
);

// ---------- 430: Pythagorean Theorem and Distance Formula ----------

const LEGS: Point[] = [
  [3, 4],
  [12, 5],
  [8, 6],
  [15, 8],
  [5, 12],
  [9, 12],
  [24, 7],
  [6, 8],
  [12, 9],
  [16, 12],
  [8, 15],
  [4, 3],
  [12, 16],
  [7, 24],
  [15, 20],
];
const FOUR_SIGNS: Point[] = [
  [1, 1],
  [-1, 1],
  [1, -1],
  [-1, -1],
];
const signed = (i: number): Point => {
  const [x, y] = at(LEGS, i);
  const [sx, sy] = at(FOUR_SIGNS, i);
  return [sx * x, sy * y];
};
const LETTERS = [
  ["a", "b", "c", "d"],
  ["p", "q", "r", "s"],
  ["h", "k", "m", "n"],
  ["r", "s", "t", "u"],
  ["c", "d", "e", "f"],
  ["m", "n", "p", "q"],
  ["j", "k", "u", "v"],
  ["s", "t", "v", "w"],
];
const NAMES = ["AB", "PQ", "EF", "GH", "KL", "MN", "RS"];

const pythagoreanDistance = rotate(
  (i) => {
    const [dx, dy] = signed(i);
    const a = at(SHIFTS, i + 9);
    const b = move(a, [dx, dy]);
    const flat = i % 2 === 0;
    const corner: Point = flat ? [b[0], a[1]] : [a[0], b[1]];
    return q(
      `Points A${point(a)} and B${point(b)} are the ends of a slanted segment. Point C${point(corner)} makes a right triangle ACB with the right angle at C. Use the Pythagorean Theorem to find AB.`,
      [
        ["Length of leg AC", Math.abs(flat ? dx : dy)],
        ["Length of leg CB", Math.abs(flat ? dy : dx)],
        ["AC² + CB²", dx * dx + dy * dy],
        ["Length of AB", size([dx, dy])],
      ],
      "One leg is horizontal and one leg is vertical. Subtract the coordinates that change.",
    );
  },
  (i) => {
    const [dx, dy] = signed(i + 4);
    const a = at(SHIFTS, i + 31);
    const b = move(a, [dx, dy]);
    const flat = i % 4 < 2;
    const corner: Point = flat ? [b[0], a[1]] : [a[0], b[1]];
    const askX = i % 3 !== 1;
    const minus = (x: number, y: number) => `(${num(x)} − ${y < 0 ? `(${num(y)})` : y})²`;
    const leg = askX === flat ? "AC" : "CB";
    return q(
      `For A${point(a)} and B${point(b)}, the Distance Formula gives AB = √(${minus(b[0], a[0])} + ${minus(b[1], a[1])}). Right triangle ACB has its right angle at C${point(corner)}. Match the formula with the triangle.`,
      [
        choice(
          `Side with the length |${minus(...((askX ? [b[0], a[0]] : [b[1], a[1]]) as Point)).slice(1, -2)}|`,
          leg,
          ...["AC", "CB", "AB"].filter((s) => s !== leg),
        ),
        ["Square of the horizontal leg", dx * dx],
        ["Square of the vertical leg", dy * dy],
        ["Square of the hypotenuse", dx * dx + dy * dy],
      ],
      "A horizontal side has a change in x only. A vertical side has a change in y only.",
    );
  },
  (i) => {
    const [dx, dy] = signed(i + 8);
    const a = at(SHIFTS, i + 61);
    const [x, y] = [Math.abs(dx), Math.abs(dy)];
    const errors = [
      "The student added the legs and did not square them",
      "The student did not take the square root",
      "The student subtracted the squares of the legs",
      "The student multiplied each change by 2 and did not square it",
    ];
    const kind = i % 4;
    const work = [
      `${x} + ${y} = ${x + y}`,
      `${x}² + ${y}² = ${x * x + y * y}`,
      `√(${Math.max(x, y)}² − ${Math.min(x, y)}²) ≈ ${tenth(Math.sqrt(Math.abs(x * x - y * y)))}`,
      `√(2·${x} + 2·${y}) ≈ ${tenth(Math.sqrt(2 * (x + y)))}`,
    ][kind];
    return q(
      `A student finds the distance from A${point(a)} to B${point(move(a, [dx, dy]))}. The student writes ${work}. Compare this work with the Pythagorean Theorem. Find the error and the correct distance.`,
      [
        ["Error", errors[kind], errors],
        ["Square of the correct distance", x * x + y * y],
        ["Correct distance", size([x, y])],
      ],
      "Draw a right triangle with a horizontal leg and a vertical leg. The distance AB is its hypotenuse.",
    );
  },
  (i) => {
    const [a, b, c, d] = at(LETTERS, i);
    const [p, r] = at(NAMES, i);
    const flat = i % 2 === 0;
    const askFirst = i % 4 < 2;
    const leg = askFirst ? `${p}T` : `T${r}`;
    const isX = askFirst === flat;
    const xLeg = `|${c} − ${a}|`;
    const yLeg = `|${d} − ${b}|`;
    const total = `(${c} − ${a})² + (${d} − ${b})²`;
    return q(
      `You derive the Distance Formula for ${p}(${a}, ${b}) and ${r}(${c}, ${d}). You add a point T. Segment ${p}T is ${flat ? "horizontal" : "vertical"} and segment T${r} is ${flat ? "vertical" : "horizontal"}, so triangle ${p}T${r} has a right angle at T. Complete the three steps.`,
      [
        choice(
          "Coordinates of T",
          flat ? `(${c}, ${b})` : `(${a}, ${d})`,
          flat ? `(${a}, ${d})` : `(${c}, ${b})`,
          `(${b}, ${c})`,
          `(${d}, ${a})`,
        ),
        choice(
          `Length of leg ${leg}`,
          isX ? xLeg : yLeg,
          isX ? yLeg : xLeg,
          `|${c} − ${b}|`,
          `|${d} − ${a}|`,
        ),
        choice(
          `${p}${r}² from the Pythagorean Theorem`,
          total,
          `(${c} − ${a} + ${d} − ${b})²`,
          `(${c} − ${a})² − (${d} − ${b})²`,
          `(${c} − ${b})² + (${d} − ${a})²`,
        ),
      ],
      "Two points on a horizontal segment have the same y-coordinate. Two points on a vertical segment have the same x-coordinate.",
    );
  },
);

// ---------- 431: unknown coordinate from a distance ----------

const lower = (label: string, a: number, b: number): Field[] => [
  [`Smaller ${label}`, Math.min(a, b)],
  [`Larger ${label}`, Math.max(a, b)],
];
const rootLegs = later(() =>
  spread(
    grid(range(1, 7), range(2, 9)).filter(
      ([a, b]) => a !== b && !Number.isInteger(Math.sqrt(a * a + b * b)),
    ),
  ).slice(0, 240),
);
const oneSide = later(() =>
  spread(
    grid(range(0, 11), range(-6, 6)).filter(([k, y]) => {
      const up = LEGS[k][1];
      return y !== 0 && y - up < 0 && y + up > 0;
    }),
  ).slice(0, 240),
);

const coordinateFromDistance = rotate(
  (i) => {
    const [dx, dy] = signed(i);
    const a = at(SHIFTS, i + 21);
    return q(
      `Point A is at ${point(a)}. The distance AB is ${size([dx, dy])}. The x-coordinate of B is ${num(a[0] + dx)}. Use the Distance Formula to find the two possible y-coordinates of B.`,
      lower("y-coordinate", a[1] - dy, a[1] + dy),
      "Put the known values into the Distance Formula. Square both sides. Remember that two numbers have the same square.",
    );
  },
  (i) => {
    const [dy, dx] = signed(i + 5);
    const p = at(SHIFTS, i + 71);
    const onX = i % 2 === 0;
    const at0: Point = onX ? [p[0], dy] : [dx, p[1]];
    return q(
      `Find the two points on the ${onX ? "x" : "y"}-axis that are ${size([dx, dy])} units from the point ${point(at0)}.`,
      onX
        ? lower("x-coordinate", p[0] - dx, p[0] + dx)
        : lower("y-coordinate", p[1] - dy, p[1] + dy),
      `Each point on the ${onX ? "x" : "y"}-axis has ${onX ? "y" : "x"}-coordinate 0. Use this value in the Distance Formula.`,
    );
  },
  (i) => {
    const [u, v] = at(rootLegs, i);
    const a = at(SHIFTS, i + 101);
    const y = a[1] + (i % 2 ? u : -u);
    return q(
      `Point C is at ${point(a)}. Point D has y-coordinate ${num(y)}. The distance CD is √${u * u + v * v}. Find the two possible x-coordinates of D.`,
      lower("x-coordinate", a[0] - v, a[0] + v),
      "The square of the distance is the sum of the squares of the two changes. Find the square of the change in x first.",
    );
  },
  (i) => {
    const [k, y] = at(oneSide, i);
    const [dx, dy] = LEGS[k];
    const x = at(SHIFTS, i + 41)[0];
    const positive = i % 2 === 0;
    return q(
      `Point P is at ${point([x, y])}. Point Q has x-coordinate ${num(x + (i % 3 ? dx : -dx))} and an unknown ${positive ? "positive" : "negative"} y-coordinate. The distance PQ is ${size([dx, dy])}. Let y be the y-coordinate of Q.`,
      [
        [`Value of (y${plus(-y)})²`, dy * dy],
        ["y-coordinate of Q", positive ? y + dy : y - dy],
      ],
      "Subtract the square of the change in x from the square of the distance. Then find the two numbers that have this square. Keep the possible one.",
    );
  },
);

// ---------- 432, 434, 435: partition of a segment ----------

const between = (a: number, b: number, m: number, n: number) => a + ((b - a) * m) / (m + n);
const RATIOS: Point[] = [
  [3, 2],
  [1, 3],
  [2, 1],
  [1, 4],
  [5, 3],
  [2, 3],
  [3, 1],
  [1, 2],
  [4, 3],
  [3, 5],
  [1, 5],
  [4, 1],
  [2, 5],
  [3, 4],
];
/** A start, a ratio m:n and an end that is a whole number of parts away. */
const planePart = (i: number) => {
  const [m, n] = at(RATIOS, i);
  const parts = m + n;
  const [sx, sy] = at(FOUR_SIGNS, i + (i >> 2));
  const a: Point = [((i * 5) % 17) - 8, ((i * 7) % 15) - 6];
  const steps: Point = [sx * (1 + ((i * 3) % (parts > 5 ? 2 : 4))), sy * (1 + ((i * 2 + 1) % 3))];
  return { m, n, a, b: move(a, [steps[0] * parts, steps[1] * parts]) };
};
const inside = (a: Point, b: Point, m: number, n: number): Point => [
  between(a[0], b[0], m, n),
  between(a[1], b[1], m, n),
];
const quarterChanges = later(() =>
  spread(
    grid([-14, -10, -6, 6, 10, 14, 18], [-15, -9, -5, 5, 7, 11, 13]).filter(
      ([x, y]) => x + y !== 0,
    ),
  ).slice(0, 240),
);
const TRIPS = [
  ["A family drives", "home", "the beach", "the rest stop"],
  ["A cyclist rides", "the park", "the lake", "the water stop"],
  ["A hiker walks", "the camp", "the lookout", "the bench"],
  ["A boat sails", "the harbor", "the island", "the fuel dock"],
];

const planePartition = rotate(
  (i) => {
    const { m, n, a, b } = planePart(i);
    return q(
      `Point C is ${point(a)} and point D is ${point(b)}. Point Q is on segment CD, and CQ:QD = ${m}:${n}. Find Q.`,
      both("Q", inside(a, b, m, n)),
      "Add the two numbers of the ratio to get the number of equal parts. Then move from C toward D.",
    );
  },
  (i) => {
    const [dx, dy] = at(quarterChanges, i);
    const k = at([3, 3, 3, 2, 4, 3, 4], i);
    const b0 = at(SHIFTS, i + 13);
    const more = i % 2 === 0;
    const change: Point = k === 3 ? [dx, dy] : [(dx / 2) * (k + 1), dy * (k + 1)];
    const b = move(b0, change);
    const [m, n] = more ? [k, 1] : [1, k];
    return q(
      `A path goes from A${point(b0)} to B${point(b)}. Point P is between A and B. The distance ${more ? "AP" : "PB"} is ${k} times the distance ${more ? "PB" : "AP"}. Find P. Use a decimal if necessary.`,
      both("P", inside(b0, b, m, n)),
      "Write the statement as a ratio AP:PB. Then find the fraction of the path from A to P.",
    );
  },
  (i) => {
    const { m, n, a, b } = planePart(i + 5);
    const [who, from, to, stop] = at(TRIPS, i);
    return q(
      `${who} in a straight line from ${from} at ${point(a)} to ${to} at ${point(b)} on a map. The ratio of the distance traveled to the distance that remains is ${m}:${n} at ${stop}. Find the position of ${stop}.`,
      both("Position", inside(a, b, m, n)),
      "The distance traveled is the first part of the ratio. Find the total number of equal parts.",
    );
  },
  (i) => {
    const { m, n, a, b } = planePart(i + 9);
    return q(
      `Segment JK has endpoints J${point(a)} and K${point(b)}. Point R is on segment JK, and KR:RJ = ${n}:${m}. Find the fraction of the distance from J to K at which R lies. Then find R. ${FRACTION}`,
      [["Fraction of the distance from J to K", m / (m + n)], ...both("R", inside(a, b, m, n))],
      "Look at the order of the letters in the ratio. Which part of the ratio starts at J?",
    );
  },
  (i) => {
    const { m, n, a, b } = planePart(i + 2);
    const p = inside(a, b, m, n);
    return q(
      `Triangle ABC has vertices A${point(a)}, B${point(b)} and C${point([a[0] + 1, b[1] + 2])}. Point X divides side AB so that AX:XB = ${m}:${n}. Point Y divides side AB so that AY:YB = ${n}:${m}. Find X and Y.`,
      [...both("X", p), ...both("Y", inside(a, b, n, m))],
      "Both points are on the same side. Start at A for each point and use its own first part.",
    );
  },
);

const FRACTIONS: Point[] = [
  [3, 8],
  [2, 3],
  [1, 4],
  [3, 5],
  [5, 6],
  [2, 5],
  [3, 4],
  [1, 3],
  [5, 8],
  [4, 5],
  [1, 6],
  [2, 7],
  [7, 8],
];
const roads = [
  [36, 353, 3, 4],
  [18, 265, 2, 3],
  [52, 409, 3, 5],
  [7, 180, 1, 4],
  [120, 473, 2, 5],
  [291, 44, 1, 3],
  [388, 75, 3, 4],
  [215, 12, 2, 5],
  [64, 311, 5, 8],
  [502, 139, 1, 4],
  [93, 239, 5, 6],
  [430, 101, 3, 5],
];
const smallLines = spread(grid(range(-9, 6), [-13, -11, -9, -7, 7, 9, 11, 13], [0, 1, 2, 3, 4]));

const fractionalDistance = rotate(
  (i) => {
    const [m, n] = at(FRACTIONS, i);
    const a = ((i * 7) % 23) - 11;
    const change = n * (2 + (i % 3)) * (i % 3 === 1 ? -1 : 1);
    return q(
      `On a number line, A is at ${num(a)} and B is at ${num(a + change)}. Point P is ${m}/${n} of the way from A to B. Find the coordinate of P.`,
      [["Coordinate of P", a + (change * m) / n]],
      "Find the change from A to B, with its sign. Find the fraction of this change. Then start at A.",
    );
  },
  (i) => {
    const [a, b, m, n] = at(roads, i);
    return q(
      `A highway has a numbered marker at each mile. A driver goes from marker ${a} to marker ${b}. The driver stops ${m}/${n} of the way. Find the marker nearest to the stop.`,
      [["Marker at the stop, to the nearest whole number", Math.round(a + ((b - a) * m) / n)]],
      "Decide if the marker numbers increase or decrease on this trip. Start at the first marker.",
    );
  },
  (i) => {
    const [a, change, k] = at(smallLines, i);
    const b = a + change;
    return q(
      `On a number line, F is at ${num(a)} and G is at ${num(b)}. Point M is halfway from F to G. Point N is ${["1/4", "3/4", "1/4", "3/4", "1/4"][k]} of the way from F to G. Find the coordinates of M and N. ${FRACTION}`,
      [
        ["Coordinate of M", a + change / 2],
        ["Coordinate of N", a + change * (k % 2 ? 0.75 : 0.25)],
      ],
      "Find the change from F to G. M uses one half of the change.",
    );
  },
  (i) => {
    const [m, n] = at(FRACTIONS, i + 4);
    const a = ((i * 5) % 19) - 7;
    const change = n * (1 + (i % 4)) * (i % 2 ? 1 : -1);
    const b = a + change;
    return q(
      `On a number line, S is at ${num(a)} and T is at ${num(b)}. Point K is ${m}/${n} of the way from T to S. Find the distance from T to K and the coordinate of K.`,
      [
        ["Distance from T to K", (Math.abs(change) * m) / n],
        ["Coordinate of K", b - (change * m) / n],
      ],
      "The fraction starts at T. Find the direction from T to S.",
    );
  },
  (i) => {
    const n = 4 + (i % 4);
    const gap = 1.5 + 0.5 * (i % 5);
    const start = 2 + ((i * 3) % 11);
    const [thing, place] = at(
      [
        ["canvas", "hangers"],
        ["shelf", "brackets"],
        ["coat rail", "hooks"],
      ],
      i,
    );
    return q(
      `A wall has a scale in feet from left to right. A ${thing} goes from ${start} ft to ${start + n * gap} ft on the scale. ${n - 1} ${place} divide it into ${n} equal parts. The two ends have no ${place}. Find the positions of the first and the last of the ${place} from the left.`,
      [
        ["Position of the first one in feet", start + gap],
        ["Position of the last one in feet", start + (n - 1) * gap],
      ],
      `The first one is 1/${n} of the way from the left end to the right end. Which fraction gives the last one?`,
    );
  },
);

const numberLineRatio = rotate(
  (i) => {
    const [m, n] = at(RATIOS, i + 8);
    const a = ((i * 5) % 21) - 10;
    const change = (m + n) * (2 + (i % 3)) * (i % 2 ? -1 : 1);
    return q(
      `On a number line, C is at ${num(a)} and D is at ${num(a + change)}. Point P is between C and D, and CP:PD = ${m}:${n}. Find the coordinate of P.`,
      [["Coordinate of P", between(a, a + change, m, n)]],
      "Add the two numbers of the ratio. This sum is the number of equal parts from C to D.",
    );
  },
  (i) => {
    const k = 2 + (i % 4);
    const step = 1.5 + ((i * 3) % 7);
    const total = (k + 1) * step * (i % 2 ? 1 : -1);
    const a = ((i * 7) % 25) - 9;
    const near = i % 3 === 0;
    return q(
      `S is at ${num(a)} and T is at ${num(a + total)} on a number line. Point P is between S and T. The length ${near ? "PT" : "SP"} is ${k} times the length ${near ? "SP" : "PT"}. Find the length SP and the coordinate of P.`,
      [
        ["Length of SP", near ? step : k * step],
        ["Coordinate of P", near ? between(a, a + total, 1, k) : between(a, a + total, k, 1)],
      ],
      `The two parts together have ${k} + 1 equal pieces. Decide which part has only one piece.`,
    );
  },
  (i) => {
    const [m, n] = at(RATIOS, i + 3);
    const start = 4 + ((i * 11) % 37);
    const end = start + (m + n) * (3 + (i % 5)) * 1.5;
    const [road, stop] = at(
      [
        ["trail", "shelter"],
        ["canal", "bridge"],
        ["railway", "station"],
        ["bicycle path", "fountain"],
      ],
      i,
    );
    return q(
      `Signs on a ${road} show the distance in kilometers. You go from the ${start} km sign to the ${end} km sign. At the ${stop}, the ratio of the distance traveled to the distance that remains is ${m}:${n}. Find the distance that you traveled and the sign at the ${stop}.`,
      [
        ["Distance traveled in kilometers", between(start, end, m, n) - start],
        [`Sign at the ${stop} in kilometers`, between(start, end, m, n)],
      ],
      "Change the ratio into a fraction of the whole trip. The trip does not start at 0.",
    );
  },
  (i) => {
    const [m, n] = at(RATIOS, i + 6);
    const a = ((i * 9) % 20) - 12;
    const b = a + (m + n) * (1 + (i % 3)) * (i % 2 ? 1 : -1);
    return q(
      `On a number line, M is at ${num(a)} and J is at ${num(b)}. Point X is between M and J, and JX:XM = ${m}:${n}. Find the fraction of the way from M to J at which X lies. Then find the coordinate of X. ${FRACTION}`,
      [
        ["Fraction of the way from M to J", n / (m + n)],
        ["Coordinate of X", between(a, b, n, m)],
      ],
      "Read the order of the letters in the ratio. Find the part that starts at M.",
    );
  },
  (i) => {
    const [m, n] = at(
      [
        [1, 3],
        [3, 1],
        [2, 3],
        [3, 2],
        [1, 4],
        [4, 1],
        [3, 5],
      ],
      i,
    );
    const a = ((i * 3) % 13) - 6;
    const change = at([-15, 13, 17, -11, 9, -19, 21, 14, -13, 7, 18, -9], i);
    return q(
      `Point R divides segment VW in the ratio VR:RW = ${m}:${n}. On a number line, V is at ${num(a)} and W is at ${num(a + change)}. Find the exact coordinate of R. ${FRACTION}`,
      [["Coordinate of R", exact(between(a, a + change, m, n))]],
      "The coordinate is not a whole number. Find the length of one equal part first.",
    );
  },
);

// ---------- 436: missing endpoint ----------

const endpointMoves = later(
  () =>
    spread(
      grid(range(-9, 9), range(-8, 8)).filter(
        ([x, y]) => Math.abs(x) > 1 && Math.abs(y) > 1 && Math.abs(x) !== Math.abs(y),
      ),
    ).slice(0, 240) as Point[],
);

const missingEndpoint = rotate(
  (i) => {
    const a = at(SHIFTS, i + 3);
    const d = at(endpointMoves, i);
    return q(
      `Point M is the midpoint of segment AB. A is ${point(a)} and M is ${point(move(a, d))}. Find B.`,
      both("B", move(move(a, d), d)),
      "M is the average of the two endpoints. The move from M to B is the same as the move from A to M.",
    );
  },
  (i) => {
    const a = at(SHIFTS, i + 33);
    const [x, y] = at(endpointMoves, i + 40);
    const odd: Point = [x + 0.5, y - (i % 2 ? 0.5 : 0)];
    return q(
      `Segment PQ has midpoint M${point(move(a, odd))} and endpoint Q${point(a)}. Find the coordinates of P.`,
      both("P", move(move(a, odd), odd)),
      "Write one equation for the x-coordinates and one equation for the y-coordinates.",
    );
  },
  (i) => {
    const center = at(SHIFTS, i + 63);
    const d = at(endpointMoves, i + 80);
    return q(
      `Segment ST is a diameter of a circle. The center of the circle is ${point(center)}. S is ${point(move(center, d))}. Find T.`,
      both("T", [center[0] - d[0], center[1] - d[1]]),
      "The center of a circle is the midpoint of each diameter.",
    );
  },
  (i) => {
    const a = at(SHIFTS, i + 93);
    const d = at(endpointMoves, i + 120);
    const [half, one, two] = at(
      [
        ["A gas station", "Ana's house", "Ben's house"],
        ["A bridge", "the school", "the library"],
        ["A tower", "the port", "the airport"],
        ["A well", "the barn", "the gate"],
      ],
      i,
    );
    const end = move(move(a, d), d);
    return q(
      `${half} is exactly halfway between ${one} and ${two}, on a straight line. On a map, ${one} is at ${point(a)}. ${half.replace("A ", "The ")} is at ${point(move(a, d))}. One unit is 1 km. Find the position of ${two}.`,
      [
        ...both(`Position of ${two}`, end),
        [`Change in x from ${one} to ${two}, with its sign`, 2 * d[0]],
      ],
      `Is the given middle point an endpoint? Decide which place you must find.`,
    );
  },
  (i) => {
    const a = at(SHIFTS, i + 123);
    const d: Point = [((i * 3) % 7) - 3 || 4, ((i * 4) % 9) - 4 || -5];
    const b = move(move(a, d), d);
    const c = move(b, [2 * d[0], 2 * d[1]]);
    return q(
      `M is the midpoint of segment AB, and B is the midpoint of segment AC. A is ${point(a)} and M is ${point(move(a, d))}. Find B. Then find C.`,
      [...both("B", b), ...both("C", c)],
      "Use A and M to find B first. Then B is the known midpoint.",
    );
  },
);

// ---------- 438: angle addition and bisectors ----------

const ANGLES = ["ABCD", "EBCH", "PQRT", "KLMN", "FGHJ", "RSTV", "XYZW", "DEFK"];
/** x, half measure and two coefficients. */
const bisected = later(() =>
  spread(
    grid(range(3, 14), range(21, 84), range(2, 9), range(2, 9)).filter(
      ([x, h, a, c]) =>
        a !== c &&
        h - a * x !== 0 &&
        h - c * x !== 0 &&
        Math.abs(h - a * x) < 40 &&
        Math.abs(h - c * x) < 40,
    ),
  ).slice(0, 240),
);
const wholeAndHalf = later(() =>
  spread(
    grid(range(2, 12), range(22, 80), range(5, 31), range(2, 6)).filter(
      ([x, h, a, c]) =>
        a !== 2 * c &&
        2 * h - a * x !== 0 &&
        h - c * x !== 0 &&
        Math.abs(2 * h - a * x) < 30 &&
        Math.abs(h - c * x) < 50,
    ),
  ).slice(0, 240),
);
const twoParts = later(() =>
  spread(
    grid(range(4, 15), range(20, 80), range(20, 85), [2, 3, 4, 5], [3, 5, 6, 7]).filter(
      ([x, p, r, a, c]) =>
        p !== r &&
        p - a * x !== 0 &&
        r - c * x !== 0 &&
        Math.abs(p - a * x) < 35 &&
        Math.abs(r - c * x) < 35 &&
        (p + r) % 5 === 0,
    ),
  ).slice(0, 240),
);
const straightParts = later(() =>
  spread(
    grid(range(6, 31), range(35, 145), [2, 3, 4, 5], [2, 3, 4, 6]).filter(
      ([x, p, a, c]) =>
        p !== 90 &&
        p - a * x !== 0 &&
        180 - p - c * x !== 0 &&
        Math.abs(p - a * x) < 40 &&
        Math.abs(180 - p - c * x) < 40,
    ),
  ).slice(0, 240),
);

const angleAddition = rotate(
  (i) => {
    const [x, h, a, c] = at(bisected, i);
    const [p, v, r, d] = at(ANGLES, i);
    return q(
      `Ray ${v}${d} bisects ∠${p}${v}${r}. m∠${p}${v}${d} = (${linear(a, x, h)})° and m∠${d}${v}${r} = (${linear(c, x, h)})°. Find x and m∠${p}${v}${r}.`,
      [
        ["x", x],
        [`m∠${p}${v}${r} in degrees`, 2 * h],
      ],
      "A bisector makes two angles with equal measures. Write an equation with the two expressions.",
    );
  },
  (i) => {
    const [x, h, a, c] = at(wholeAndHalf, i);
    const [p, v, r, d] = at(ANGLES, i + 1);
    return q(
      `Ray ${v}${d} bisects ∠${p}${v}${r}. m∠${p}${v}${r} = (${linear(a, x, 2 * h, "a")})° and m∠${p}${v}${d} = (${linear(c, x, h, "a")})°. Find a and m∠${d}${v}${r}.`,
      [
        ["a", x],
        [`m∠${d}${v}${r} in degrees`, h],
      ],
      "Compare the whole angle with one of its two equal parts. How many parts make the whole angle?",
    );
  },
  (i) => {
    const [x, m1, m2, a, c] = at(twoParts, i);
    const [p, v, r, d] = at(ANGLES, i + 2);
    return q(
      `Point ${d} is in the interior of ∠${p}${v}${r}. m∠${p}${v}${r} = ${m1 + m2}°, m∠${p}${v}${d} = (${linear(a, x, m1, "n")})° and m∠${d}${v}${r} = (${linear(c, x, m2, "n")})°. Find n and the measure of each part.`,
      [
        ["n", x],
        [`m∠${p}${v}${d} in degrees`, m1],
        [`m∠${d}${v}${r} in degrees`, m2],
      ],
      "The two parts together make the whole angle. Write one equation with a sum.",
    );
  },
  (i) => {
    const [x, m1, a, c] = at(straightParts, i);
    const [p, v, r, d] = at(ANGLES, i + 3);
    return q(
      `Rays ${v}${p} and ${v}${r} are opposite rays. Ray ${v}${d} is between them. m∠${p}${v}${d} = (${linear(a, x, m1, "n")})° and m∠${d}${v}${r} = (${linear(c, x, 180 - m1, "n")})°. Find n and the two measures.`,
      [
        ["n", x],
        [`m∠${p}${v}${d} in degrees`, m1],
        [`m∠${d}${v}${r} in degrees`, 180 - m1],
      ],
      "Two opposite rays form a straight angle. What is its measure?",
    );
  },
  (i) => {
    const whole = 68 + 6 * ((i * 5) % 14);
    const [p, v, r, d] = at(ANGLES, i + 4);
    const known = 11 + ((i * 7) % 16);
    return q(
      `Ray ${v}${d} bisects ∠${p}${v}${r}, and m∠${p}${v}${r} = ${whole}°. Ray ${v}O is in the interior of ∠${p}${v}${d}, and m∠${p}${v}O = ${known}°. Find m∠O${v}${d} and m∠O${v}${r}.`,
      [
        [`m∠O${v}${d} in degrees`, whole / 2 - known],
        [`m∠O${v}${r} in degrees`, whole - known],
      ],
      "Make a sketch with the four rays in order. First find the measure of each half of the whole angle.",
    );
  },
);

// ---------- 439: parts of an angle ----------

const TRIOS = ["RST", "ABC", "KLM", "PQV", "DEF", "XYZ", "GHJ", "MNP", "CAT", "BOX"];
const unused = (letters: string, taken: string) =>
  letters.split("").filter((x) => !taken.includes(x));
const FANS = ["ABCDEF", "PQRSTU", "JKLMNP", "CDEFGH", "UVWXYZ"];
const raysInOrder = [
  [3, 1],
  [4, 2],
  [5, 1],
  [6, 3],
  [4, 1],
  [5, 3],
  [6, 2],
  [5, 2],
  [6, 4],
  [6, 1],
];
const insideSpots = [
  [4, 2],
  [3, 1],
  [5, 2],
  [6, 3],
  [4, 1],
  [5, 4],
  [6, 2],
  [3, 2],
  [6, 5],
  [5, 3],
];

const angleParts = rotate(
  (i) => {
    const [a, v, c] = at(TRIOS, i);
    const name = `∠${a}${v}${c}`;
    if (i % 3 === 1) {
      const good = [`∠${c}${v}${a}`, name];
      const bad = [`∠${v}${a}${c}`, `∠${a}${c}${v}`, `∠${c}${a}${v}`];
      const shown = [
        [good[0], bad[0], bad[1], bad[2]],
        [bad[0], good[0], bad[2], good[1]],
        [bad[1], bad[0], good[1], bad[2], good[0]],
      ][Math.floor(i / 3) % 3];
      return q(
        `An angle has the sides ray ${v}${a} and ray ${v}${c}. A student writes these names: ${list(shown)}. Find the names that are correct for this angle.`,
        [
          ...shown.map((s) => yes(`Is ${s} a correct name?`, good.includes(s))),
          ["Vertex", v, [a, v, c].sort()],
        ],
        "The vertex is the endpoint that the two rays have in common. Where must it be in a name with three letters?",
      );
    }
    if (i % 3 === 2) {
      const wrong = Math.floor(i / 3) % 3;
      const options = ["Statement 1", "Statement 2", "Statement 3", "No statement"];
      return q(
        `A student describes ${name}. Statement 1: The vertex is ${wrong === 0 ? a : v}. Statement 2: The sides are ${wrong === 1 ? `ray ${a}${v} and ray ${c}${v}` : `ray ${v}${a} and ray ${v}${c}`}. Statement 3: Another name for the angle is ${wrong === 2 ? `∠${v}${c}${a}` : `∠${c}${v}${a}`}. Find the wrong statement and give the correct parts.`,
        [
          ["Wrong statement", options[wrong], options],
          ["Correct vertex", v, [a, v, c].sort()],
          choice(
            "Correct sides",
            `Ray ${v}${a} and ray ${v}${c}`,
            `Ray ${a}${v} and ray ${c}${v}`,
            `Ray ${a}${v} and ray ${a}${c}`,
            `Ray ${c}${a} and ray ${c}${v}`,
          ),
        ],
        "Look at the middle letter of the angle name first. Each side is a ray that starts at the vertex.",
      );
    }
    return q(
      `Look at the name ${name}. Find the vertex and the sides of this angle. Then choose another correct name for the same angle.`,
      [
        ["Vertex", v, [a, v, c].sort()],
        choice(
          "Sides",
          `Ray ${v}${a} and ray ${v}${c}`,
          `Ray ${a}${v} and ray ${c}${v}`,
          `Ray ${a}${v} and ray ${a}${c}`,
          `Ray ${c}${a} and ray ${c}${v}`,
        ),
        choice("Another name", `∠${c}${v}${a}`, `∠${v}${a}${c}`, `∠${a}${c}${v}`, `∠${v}${c}${a}`),
      ],
      "The middle letter has a special meaning. Each side starts at the vertex.",
    );
  },
  (i) => {
    const [m, v, p] = at(TRIOS, i + 3);
    const [n] = unused("WS", m + v + p);
    const reversed = i % 2 === 1;
    const [on, off] = reversed ? [p, m] : [m, p];
    return q(
      `Rays ${v}${m} and ${v}${p} form an angle. Point ${n} is also on ray ${v}${on}, and ${n} is not the point ${v}. Which answers describe the same figure?`,
      [
        choice("Vertex of the angle", v, m, p, n),
        choice(
          `Another name for ray ${v}${on}`,
          `Ray ${v}${n}`,
          `Ray ${n}${v}`,
          `Ray ${on}${v}`,
          `Ray ${v}${off}`,
        ),
        choice(
          `Another name for ∠${m}${v}${p}`,
          `∠${off}${v}${n}`,
          `∠${v}${n}${off}`,
          `∠${off}${n}${v}`,
          `∠${on}${v}${n}`,
        ),
      ],
      `A ray starts at its first letter. Points ${on} and ${n} are on the same side of the angle.`,
    );
  },
  (i) => {
    const [n, k] = at(raysInOrder, i);
    const pts = at(FANS, i).slice(0, n).split("");
    const other = pts[k + 1] ?? pts[k - 2];
    const label = (j: number) => `∠${pts[j - 1]}O${pts[j]}`;
    const wrongRay = pts.filter((x) => x !== pts[k]);
    const last = k + 1 < n;
    return q(
      `${["", "", "", "Three", "Four", "Five", "Six"][n]} rays start at point O. In order, they go through ${list(pts)}. All the rays are in the interior or on the sides of the acute angle ∠${pts[0]}O${pts[n - 1]}. ∠1 is between the first two rays, ∠2 is between the next two rays, and so on.`,
      [
        [
          `Number of different angles with vertex O and two of these rays as sides`,
          (n * (n - 1)) / 2,
        ],
        choice(
          `Name of ∠${k} with three letters`,
          label(k),
          `∠O${pts[k - 1]}${pts[k]}`,
          `∠${pts[k - 1]}${pts[k]}O`,
          `∠${pts[k]}O${other}`,
        ),
        last
          ? choice(
              `Side that ∠${k} and ∠${k + 1} have in common`,
              `Ray O${pts[k]}`,
              `Ray ${pts[k]}O`,
              `Ray O${wrongRay[0]}`,
              `Ray O${wrongRay[1]}`,
            )
          : choice(
              `Sides of ∠${k}`,
              `Ray O${pts[k - 1]} and ray O${pts[k]}`,
              `Ray ${pts[k - 1]}O and ray ${pts[k]}O`,
              `Ray O${pts[0]} and ray O${pts[k]}`,
            ),
      ],
      "Each pair of rays makes one angle. Count the pairs in an organized way. The vertex is the middle letter of a name.",
    );
  },
  (i) => {
    const [a, b, c] = at(TRIOS, i + 6);
    const first = i % 2 === 0;
    const [s, u] = unused("SULK", a + b + c);
    const [near, far] = first ? [a, c] : [c, a];
    return q(
      `Point ${b} is between points ${a} and ${c} on a line. Ray ${b}${s} does not lie on this line. Point ${u} is on ray ${b}${s}, on the other side of ${s} from ${b}. Describe the parts of ∠${near}${b}${s}.`,
      [
        choice(
          `Side that ∠${near}${b}${s} and ∠${s}${b}${far} have in common`,
          `Ray ${b}${s}`,
          `Ray ${s}${b}`,
          `Ray ${b}${near}`,
          `Ray ${b}${far}`,
        ),
        choice(
          `Ray opposite to ray ${b}${near}`,
          `Ray ${b}${far}`,
          `Ray ${near}${b}`,
          `Ray ${b}${u}`,
        ),
        choice(
          `Another name for ∠${near}${b}${s}`,
          `∠${u}${b}${near}`,
          `∠${b}${u}${near}`,
          `∠${u}${b}${far}`,
          `∠${b}${near}${u}`,
        ),
      ],
      "Make a sketch. Opposite rays have the same endpoint and make a line.",
    );
  },
  (i) => {
    const [n, k] = at(insideSpots, i);
    const pts = at(FANS, i + 2)
      .slice(0, n)
      .split("");
    const small = `∠${pts[k - 1]}O${pts[k]}`;
    const next = pts[k + 1] ? [pts[k], pts[k + 1]] : [pts[k - 2], pts[k - 1]];
    return q(
      `Rays from point O go through ${list(pts)}, in this order. All the rays are in the acute angle ∠${pts[0]}O${pts[n - 1]} or on its sides. Point I is between rays O${pts[k - 1]} and O${pts[k]}. The name of each angle has three letters.`,
      [
        ["Number of angles from these rays that have I in the interior", k * (n - k)],
        choice(
          "Smallest angle that has I in its interior",
          small,
          `∠O${pts[k - 1]}${pts[k]}`,
          `∠${pts[k - 1]}${pts[k]}O`,
          `∠${next[0]}O${next[1]}`,
        ),
      ],
      "An angle contains I if one side is before I and the other side is after I. Count these pairs of rays.",
    );
  },
  (i) => {
    const [a, v, c] = at(TRIOS, i + 1);
    const pv = at(SHIFTS, i + 5);
    const pa = move(pv, at(endpointMoves, i + 7));
    const pc = move(pv, at(endpointMoves, i + 19));
    const order = [
      [`${a}${point(pa)}`, `${v}${point(pv)}`, `${c}${point(pc)}`],
      [`${v}${point(pv)}`, `${c}${point(pc)}`, `${a}${point(pa)}`],
      [`${c}${point(pc)}`, `${a}${point(pa)}`, `${v}${point(pv)}`],
    ][i % 3];
    const swap = i % 2 === 1;
    return q(
      `Plot the points ${list(order)}. Draw ∠${swap ? `${c}${v}${a}` : `${a}${v}${c}`}.`,
      [
        ...both("Vertex", pv),
        choice(
          "Points on the two sides, but not at the vertex",
          `${point(pa)} and ${point(pc)}`,
          `${point(pa)} and ${point(pv)}`,
          `${point(pc)} and ${point(pv)}`,
        ),
      ],
      "The order of the letters in the angle name shows the vertex. The order in the list of points does not.",
    );
  },
);

// ---------- 440: complementary, supplementary and vertical angles ----------

const verticalPairs = later(() =>
  spread(
    grid(range(4, 24), range(25, 155), [2, 3, 4], [3, 5, 6, 7]).filter(
      ([x, m, a, c]) =>
        a !== c &&
        m !== 90 &&
        m - a * x !== 0 &&
        m - c * x !== 0 &&
        Math.abs(m - a * x) < 50 &&
        Math.abs(m - c * x) < 50,
    ),
  ).slice(0, 240),
);
const pairSums = later(() =>
  spread(
    grid(range(5, 28), range(12, 160), [2, 3, 4, 5], [1, 2, 3, 6], [90, 180]).filter(
      ([x, m, a, c, total]) =>
        total - m >= 12 &&
        total !== 2 * m &&
        m - a * x !== 0 &&
        total - m - c * x !== 0 &&
        Math.abs(m - a * x) < 35 &&
        Math.abs(total - m - c * x) < 35,
    ),
  ).slice(0, 240),
);
const supplementOfComplement = later(() =>
  spread(
    grid(range(15, 80), [2, 3, 4, 5, 6]).filter(([a, k]) => {
      const r = 180 - a - k * (90 - a);
      return r % 2 === 0 && Math.abs(r) <= 40;
    }),
  ).slice(0, 240),
);
const multiplePairs = later(() =>
  spread(
    grid(range(8, 60), [2, 3, 4, 5], [-24, -18, -15, -12, -9, -6, 6, 9, 10, 12, 15, 18, 20]).filter(
      ([b, k, r]) => (b * (k + 1) + r === 90 || b * (k + 1) + r === 180) && k * b + r > 0,
    ),
  ).slice(0, 240),
);
const WORDS = ["", "", "2", "3", "4", "5", "6"];
const moreOrLess = (r: number) => `${Math.abs(r)}° ${r < 0 ? "less" : "more"} than`;

const angleRelationships = rotate(
  (i) => {
    const total = i % 2 ? 180 : 90;
    const d = total === 90 ? 10 + ((i * 11) % 67) : 21 + ((i * 17) % 121);
    const less = i % 4 > 1;
    return q(
      `∠E and ∠F are ${total === 90 ? "complementary" : "supplementary"}. The measure of ∠E is ${d}° ${less ? "less" : "more"} than the measure of ∠F. Find the measure of each angle. Use a decimal if necessary.`,
      [
        ["m∠E in degrees", (total + (less ? -d : d)) / 2],
        ["m∠F in degrees", (total + (less ? d : -d)) / 2],
      ],
      "Let x be the measure of one angle. Write the other measure with x. Then use the sum of the two measures.",
    );
  },
  (i) => {
    const [x, m, a, c] = at(verticalPairs, i);
    return q(
      `Lines AB and CD cross at E. m∠AEC = (${linear(a, x, m)})° and m∠BED = (${linear(c, x, m)})°. Find x, m∠AEC and m∠CEB.`,
      [
        ["x", x],
        ["m∠AEC in degrees", m],
        ["m∠CEB in degrees", 180 - m],
      ],
      "Make a sketch. Find the pair of angles that are opposite each other. ∠AEC and ∠CEB are on one straight line.",
    );
  },
  (i) => {
    const [x, m, a, c, total] = at(pairSums, i);
    const [text, one, two] =
      total === 90
        ? ["∠P and ∠Q are complementary.", "P", "Q"]
        : i % 2
          ? ["∠P and ∠Q are supplementary.", "P", "Q"]
          : ["Lines KM and LN cross at R. ∠KRL and ∠LRM form a linear pair.", "KRL", "LRM"];
    return q(
      `${text} m∠${one} = (${linear(a, x, m)})° and m∠${two} = (${linear(c, x, total - m)})°. Find x and the two measures.`,
      [
        ["x", x],
        [`m∠${one} in degrees`, m],
        [`m∠${two} in degrees`, total - m],
      ],
      "First decide which sum the angle pair must have. Then add the two expressions.",
    );
  },
  (i) => {
    const [a, k] = at(supplementOfComplement, i);
    const r = 180 - a - k * (90 - a);
    return q(
      `The measure of the supplement of ∠A is ${r === 0 ? "" : `${moreOrLess(r)} `}${WORDS[k]} times the measure of the complement of ∠A. Find the measures.`,
      [
        ["m∠A in degrees", a],
        ["Measure of the complement in degrees", 90 - a],
        ["Measure of the supplement in degrees", 180 - a],
      ],
      "Let x be the measure of ∠A. Write the complement and the supplement with x.",
    );
  },
  (i) => {
    const [b, k, r] = at(multiplePairs, i);
    const total = b * (k + 1) + r;
    return q(
      `${total === 90 ? "Two angles are complementary" : i % 2 ? "Two angles form a linear pair" : "Two angles are supplementary"}. The measure of the first angle is ${moreOrLess(r)} ${WORDS[k]} times the measure of the second angle. Find the two measures.`,
      [
        ["First angle in degrees", k * b + r],
        ["Second angle in degrees", b],
      ],
      "Let x be the measure of the second angle. Write the first measure with x. Use the correct sum.",
    );
  },
);

// ---------- 441: perpendicular lines ----------

const rightParts = later(() =>
  spread(
    grid(range(4, 22), range(12, 78), [2, 3, 4, 5], [1, 3, 5, 6]).filter(
      ([x, m, a, c]) =>
        m !== 45 &&
        m - a * x !== 0 &&
        90 - m - c * x !== 0 &&
        Math.abs(m - a * x) < 32 &&
        Math.abs(90 - m - c * x) < 32,
    ),
  ).slice(0, 240),
);
const rightAngles = later(() =>
  spread(
    grid(range(6, 30), [2, 3, 4, 5, 6, 7], range(5, 40), [2, 3, 5, 8, 9]).filter(
      ([a, k, b, l]) =>
        k !== l &&
        a !== b &&
        90 - a * k !== 0 &&
        90 - l * b !== 0 &&
        Math.abs(90 - a * k) < 60 &&
        Math.abs(90 - l * b) < 60,
    ),
  ).slice(0, 240),
);
const groupedParts = later(() =>
  spread(
    grid(range(12, 60), [2, 3, 4, 5], range(-9, 20)).filter(
      ([x, k, s]) => s !== 0 && x + k * (x - s) === 90 && x !== s,
    ),
  ).slice(0, 240),
);
const threeParts = later(() =>
  spread(
    grid(range(4, 16), [1, 2, 3], [2, 3, 4], range(10, 40), range(10, 40)).filter(
      ([x, a, c, m1, m2]) =>
        m1 !== m2 &&
        m1 - a * x !== 0 &&
        m2 - c * x !== 0 &&
        Math.abs(m1 - a * x) < 15 &&
        Math.abs(m2 - c * x) < 15 &&
        90 - m1 - m2 >= 10 &&
        (90 - m1 - m2) % x === 0,
    ),
  ).slice(0, 240),
);

const perpendicularLines = rotate(
  (i) => {
    const [x, m, a, c] = at(rightParts, i);
    const [p, v, r, d] = at(ANGLES, i);
    return q(
      `Rays ${v}${p} and ${v}${r} are perpendicular. ${d} is in the interior of ∠${p}${v}${r}. m∠${p}${v}${d} = (${linear(a, x, m, "r")})° and m∠${d}${v}${r} = (${linear(c, x, 90 - m, "r")})°. Find r and both measures.`,
      [
        ["r", x],
        [`m∠${p}${v}${d} in degrees`, m],
        [`m∠${d}${v}${r} in degrees`, 90 - m],
      ],
      "Perpendicular rays form a right angle. The two parts together fill this angle.",
    );
  },
  (i) => {
    const [a, k, b, l] = at(rightAngles, i);
    return q(
      `Lines WX and YZ intersect at V. m∠WVY = (${linear(k, a, 90, "a")})° and m∠XVY = (${linear(l, b, 90, "b")})°. Find the values of a and b that make the lines perpendicular.`,
      [
        ["a", a],
        ["b", b],
      ],
      "If two lines are perpendicular, what is the measure of each of the four angles? Write one equation for each angle.",
    );
  },
  (i) => {
    const [x, k, s] = at(groupedParts, i);
    return q(
      `Line m is perpendicular to line n at point P. Ray PT divides one of the right angles into two angles. Their measures are x° and ${k}(x${plus(-s)})°. Find the two measures.`,
      [
        ["Measure of the first angle in degrees", x],
        ["Measure of the second angle in degrees", 90 - x],
      ],
      "The sum of the two measures equals the measure of a right angle. Remove the parentheses first.",
    );
  },
  (i) => {
    const [x, a, c, m1, m2] = at(threeParts, i);
    const m3 = 90 - m1 - m2;
    return q(
      `Segment AB is perpendicular to segment BC. Rays BD and BE divide ∠ABC into three angles. m∠ABD = (${linear(a, x, m1)})°, m∠DBE = (${linear(c, x, m2)})° and m∠EBC = (${linear(m3 / x, x, m3)})°. Find x and the measure of the largest of the three angles.`,
      [
        ["x", x],
        ["Largest measure in degrees", Math.max(m1, m2, m3)],
      ],
      "All three parts together fill one right angle. Add the three expressions.",
    );
  },
  (i) => {
    const [x, m, a, c] = at(rightParts, i + 200);
    return q(
      `Line AB is perpendicular to line CD at E. Ray EF is in the interior of ∠CEB. m∠CEF = (${linear(a, x, m, "y")})° and m∠FEB = (${linear(c, x, 90 - m, "y")})°. Find y, m∠FEB and m∠AEF.`,
      [
        ["y", x],
        ["m∠FEB in degrees", 90 - m],
        ["m∠AEF in degrees", 90 + m],
      ],
      "Make a sketch. All four angles at E are right angles. ∠AEF contains the right angle AEC and one more part.",
    );
  },
);

// ---------- 442: figures from vertices ----------

const TRIANGLES = [
  "Right scalene triangle",
  "Right isosceles triangle",
  "Isosceles triangle, not right",
  "Scalene triangle, not right",
];
const QUADS = [
  "Square",
  "Rectangle, not a square",
  "Rhombus, not a square",
  "Parallelogram, not a rectangle or a rhombus",
  "Trapezoid with only one pair of parallel sides",
];
const rightLegs = [
  [4, 3],
  [5, 5],
  [6, 8],
  [12, 5],
  [7, 7],
  [4, 9],
  [3, 3],
  [8, 6],
  [2, 7],
  [6, 6],
  [5, 3],
  [9, 12],
];
/** Distances from the foot of the height to the two ends of the base, then the height. */
const slantTriangles = [
  [4, 4, 3],
  [2, 6, 5],
  [5, 5, 12],
  [3, 7, 4],
  [3, 3, 4],
  [6, 6, 5],
  [5, 9, 12],
  [2, 2, 7],
  [6, 9, 8],
  [8, 8, 6],
  [4, 7, 3],
  [5, 5, 2],
];
const tilted = [
  [3, 4, 1],
  [2, 1, 3],
  [4, 2, 1],
  [3, 1, 2],
  [5, 2, 1],
  [1, 2, 2],
  [1, 3, 1],
  [4, 3, 2],
  [3, 2, 2],
  [2, 3, 1],
  [4, 1, 2],
  [6, 2, 1],
];
/** Base, horizontal shift of the top side, height. The shift and the height give the slanted side. */
const leaning = [
  [5, 3, 4],
  [8, 3, 4],
  [6, 2, 5],
  [10, 6, 8],
  [13, 5, 12],
  [9, 4, 3],
  [5, 4, 3],
  [7, 1, 4],
  [10, 8, 6],
  [12, 5, 12],
  [4, 2, 3],
  [15, 9, 12],
];
/** Long base, left shift, short base, height. */
const trapezoids = [
  [10, 3, 4, 4],
  [9, 1, 5, 4],
  [12, 5, 3, 12],
  [8, 0, 5, 4],
  [11, 2, 6, 3],
  [14, 6, 2, 8],
  [9, 0, 4, 12],
  [10, 2, 5, 5],
  [13, 4, 6, 3],
  [7, 0, 3, 3],
  [16, 8, 2, 6],
  [8, 1, 3, 2],
];
/** Turns a figure into another position on the grid. */
const place = (points: Point[], i: number, start: Point): Point[] =>
  points.map(([x, y]) => {
    const [u, v] = i % 4 === 1 ? [y, x] : i % 4 === 2 ? [-x, y] : i % 4 === 3 ? [y, -x] : [x, y];
    return [u + start[0], v + start[1]];
  });
const perimeter = (points: Point[]) =>
  points.reduce((sum, [x, y], k) => {
    const [u, v] = points[(k + 1) % points.length];
    return sum + Math.hypot(u - x, v - y);
  }, 0);
const figure = (kind: string, points: Point[], name: string, options: string[], area: number) =>
  q(
    `Identify the ${kind} with vertices ${list(points.map((p, k) => `${"ABCD"[k]}${point(p)}`))}. Find its perimeter and area. Each unit is 1 cm.`,
    [
      ["Best name for the figure", name, options],
      ["Perimeter in cm, to the nearest tenth", tenth(perimeter(points))],
      ["Area in cm²", area],
    ],
    kind === "triangle"
      ? "Find the three side lengths. Use slopes to look for a right angle. A horizontal or vertical side is a good base."
      : "Use slopes to find parallel and perpendicular sides. Then compare the side lengths.",
  );

const figuresFromVertices = rotate(
  (i) => {
    const [a, b] = at(rightLegs, i);
    const points = place(
      [
        [0, b],
        [0, 0],
        [a, 0],
      ],
      i,
      at(SHIFTS, i + 2),
    );
    return figure("triangle", points, TRIANGLES[a === b ? 1 : 0], TRIANGLES, (a * b) / 2);
  },
  (i) => {
    const [a, b, k] = at(tilted, i);
    const points = place(
      [
        [0, 0],
        [a, b],
        [a - k * b, b + k * a],
        [-k * b, k * a],
      ],
      i,
      at(SHIFTS, i + 22),
    );
    return figure("quadrilateral", points, QUADS[k === 1 ? 0 : 1], QUADS, k * (a * a + b * b));
  },
  (i) => {
    const [l, r, h] = at(slantTriangles, i);
    const points = place(
      [
        [-l, 0],
        [r, 0],
        [0, h],
      ],
      i + 1,
      at(SHIFTS, i + 42),
    );
    return figure("triangle", points, TRIANGLES[l === r ? 2 : 3], TRIANGLES, ((l + r) * h) / 2);
  },
  (i) => {
    const [b, s, h] = at(leaning, i);
    const points = place(
      [
        [0, 0],
        [b, 0],
        [b + s, h],
        [s, h],
      ],
      i,
      at(SHIFTS, i + 62),
    );
    return figure("quadrilateral", points, QUADS[Math.hypot(s, h) === b ? 2 : 3], QUADS, b * h);
  },
  (i) => {
    const [long, s, short, h] = at(trapezoids, i);
    const points = place(
      [
        [0, 0],
        [long, 0],
        [s + short, h],
        [s, h],
      ],
      i + 2,
      at(SHIFTS, i + 82),
    );
    return figure("quadrilateral", points, QUADS[4], QUADS, ((long + short) * h) / 2);
  },
  (i) => {
    const center = at(SHIFTS, i + 27);
    const change: Point = i % 3 === 0 ? signed(i + 1) : i % 3 === 1 ? [2 + i, 0] : [0, 3 + i];
    const r = size(change);
    const diameter = i % 2 === 1;
    const start = diameter ? move(center, [-change[0], -change[1]]) : center;
    return q(
      diameter
        ? `A circle on a grid has a diameter with endpoints ${point(start)} and ${point(move(center, change))}. Each unit is 1 m. Find the circumference and the area of the circle. Give each answer to the nearest tenth. Use the π key, not 3.14.`
        : `A circle on a grid has center ${point(center)} and goes through the point ${point(move(center, change))}. Each unit is 1 m. Find the circumference and the area of the circle. Give each answer to the nearest tenth. Use the π key, not 3.14.`,
      [
        ["Radius in m", r],
        ["Circumference in m, to the nearest tenth", tenth(2 * Math.PI * r)],
        ["Area in m², to the nearest tenth", tenth(Math.PI * r * r)],
      ],
      "Find the radius from the two points first. Do not mix the radius and the diameter.",
    );
  },
);

// ---------- 443: perimeter, circumference and area ----------

const parts = (n: number, ...lists: number[][]) =>
  Array.from({ length: n }, (_, i) => lists.map((l, k) => l[(i * (k + 1) + k) % l.length]));
/** Outside length, outside width and radius of a circle that fits inside. */
const cutOuts = parts(12, [12, 15, 20, 9, 18, 14, 25], [8, 10, 11, 7, 9], [2, 3, 1, 2.5]);
const tracks = parts(12, [58, 85, 60, 100, 72, 55, 95], [20, 36, 50, 28, 44]);
/** Two parallel sides, height, and the two slanted sides of a trapezoid. */
const labeled = [
  [10, 4, 4, 5, 5],
  [18, 6, 8, 10, 10],
  [15, 10, 12, 13, 12],
  [24, 8, 15, 17, 17],
  [12, 9, 4, 5, 4],
  [21, 15, 8, 10, 8],
  [20, 10, 12, 13, 13],
  [16, 8, 15, 17, 15],
  [30, 12, 12, 15, 15],
  [14, 6, 6, 10, 6],
  [28, 14, 24, 25, 25],
  [13, 7, 4, 5, 5],
];

/** Three sides of a triangle and the height to the first side. */
const heightTriangles = [
  [14, 13, 15, 12],
  [21, 10, 17, 8],
  [10, 13, 13, 12],
  [25, 15, 20, 12],
  [16, 10, 10, 6],
  [28, 17, 25, 15],
  [6, 5, 5, 4],
  [21, 13, 20, 12],
  [24, 13, 13, 5],
  [9, 10, 17, 8],
  [16, 17, 17, 15],
  [11, 13, 20, 12],
];
const discs: [thing: string, size: number, unit: string][] = [
  ["round table", 6, "ft"],
  ["pond", 9, "m"],
  ["coin", 13, "mm"],
  ["pizza", 30, "cm"],
  ["round window", 2.5, "ft"],
  ["running wheel", 14, "cm"],
  ["clock face", 11, "cm"],
  ["flower bed", 3.2, "m"],
  ["plate", 26, "cm"],
  ["round pool", 7.5, "m"],
  ["round carpet", 4, "m"],
  ["button", 18, "mm"],
];

const twoDimensional = rotate(
  (i) => {
    const [base, s, t, h] = at(heightTriangles, i);
    return q(
      `A diagram shows a triangle. Its sides are ${base} cm, ${s} cm and ${t} cm long. The height from the ${base} cm side to the opposite vertex is ${h} cm. Find the perimeter and the area.`,
      [
        ["Perimeter in cm", base + s + t],
        ["Area in cm²", (base * h) / 2],
      ],
      "The perimeter uses the three sides. The area uses one side and the height to this side.",
    );
  },
  (i) => {
    const [thing, size, unit] = at(discs, i);
    const diameter = i % 2 === 1;
    const r = diameter ? size / 2 : size;
    return q(
      `A diagram of a ${thing} shows a circle with a ${diameter ? "diameter" : "radius"} of ${size} ${unit}. Find the circumference and the area. Give each answer to the nearest tenth. Use the π key, not 3.14.`,
      [
        [`Circumference in ${unit}, to the nearest tenth`, tenth(2 * Math.PI * r)],
        [`Area in ${unit}², to the nearest tenth`, tenth(Math.PI * r * r)],
      ],
      "Decide first if the number is the radius or the diameter. The area uses the square of the radius.",
    );
  },
  (i) => {
    const [a, b, h, s, t] = at(labeled, i);
    if (i % 2)
      return q(
        `A diagram shows a parallelogram. Two opposite sides are ${a} ft long. The other two sides are ${s} ft long. The height from one ${a} ft side to the opposite side is ${h} ft. Find the perimeter and the area.`,
        [
          ["Perimeter in ft", 2 * (a + s)],
          ["Area in ft²", a * h],
        ],
        "The height is perpendicular to the base. Decide which lengths are on the boundary.",
      );
    return q(
      `A trapezoid garden has parallel sides of ${a} m and ${b} m. The other two sides are ${s} m and ${t} m. The perpendicular distance between the parallel sides is ${h} m. Find the length of a fence around the garden and the area of the garden.`,
      [
        ["Length of the fence in m", a + b + s + t],
        ["Area in m²", ((a + b) * h) / 2],
      ],
      "The fence follows the boundary. The area uses the two parallel sides and the distance between them.",
    );
  },
  (i) => {
    const [l, w, r] = at(cutOuts, i);
    return q(
      `A rectangular metal plate is ${l} cm long and ${w} cm wide. A machine cuts a circular hole with radius ${r} cm out of the plate. Find the circumference of the hole. Then find the area of the metal that remains. Use the π key, not 3.14.`,
      [
        ["Circumference of the hole in cm, to the nearest tenth", tenth(2 * Math.PI * r)],
        ["Area that remains in cm², to the nearest tenth", tenth(l * w - Math.PI * r * r)],
      ],
      "Find the area of the whole rectangle and the area of the circle. Do not round before the last step.",
    );
  },
  (i) => {
    const [l, d] = at(tracks, i);
    return q(
      `A playing field has the shape of a rectangle with a semicircle at each of the two short ends. The rectangle is ${l} m long and ${d} m wide. The diameter of each semicircle is ${d} m. Find the distance around the field and the area of the field. Use the π key, not 3.14.`,
      [
        ["Distance around the field in m, to the nearest tenth", tenth(2 * l + Math.PI * d)],
        ["Area in m², to the nearest tenth", tenth(l * d + (Math.PI * d * d) / 4)],
      ],
      "The two semicircles make one full circle. The short sides of the rectangle are not on the boundary of the field.",
    );
  },
);

// ---------- 446: surface area and volume ----------

/** Half of the base side (or the radius), height and slant height. */
const SLANTS = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [8, 6, 10],
  [6, 8, 10],
  [12, 5, 13],
  [9, 12, 15],
  [7, 24, 25],
  [24, 7, 25],
  [15, 8, 17],
];
const boxes = parts(
  10,
  [8, 12, 7, 10, 9, 15, 11],
  [5, 3, 6, 4, 8, 2.5],
  [6, 4, 9, 7, 10, 3, 5, 12],
);
const cans = parts(10, [3, 7, 4, 5, 6, 2.5, 8], [10, 30, 12, 9, 7, 15, 20, 11, 8]);
const TENTH = "to the nearest tenth";

const surfaceAndVolume = rotate(
  (i) => {
    const [l, w, h] = at(boxes, i);
    return q(
      `A closed rectangular prism is ${l} cm long, ${w} cm wide and ${h} cm high. Find its surface area and its volume.`,
      [
        ["Surface area in cm²", 2 * (l * w + l * h + w * h)],
        ["Volume in cm³", l * w * h],
      ],
      "The prism has three pairs of equal faces. Find the area of one face of each pair.",
    );
  },
  (i) => {
    const [r, h] = at(cans, i);
    const wide = i % 2 === 1;
    return q(
      `A closed cylinder has a base ${wide ? `diameter of ${2 * r}` : `radius of ${r}`} in. and a height of ${h} in. Find its surface area and its volume. Use the π key, not 3.14.`,
      [
        [`Surface area in square inches, ${TENTH}`, tenth(2 * Math.PI * r * (r + h))],
        [`Volume in cubic inches, ${TENTH}`, tenth(Math.PI * r * r * h)],
      ],
      "The surface has two circles and one curved part. The curved part unrolls to a rectangle.",
    );
  },
  (i) => {
    const [half, h, l] = at(SLANTS, i);
    const s = 2 * half;
    return q(
      `A square pyramid has a base side of ${s} m, a height of ${h} m and a slant height of ${l} m. Find its surface area and its volume.`,
      [
        ["Surface area in m²", s * s + 2 * s * l],
        ["Volume in m³", (s * s * h) / 3],
      ],
      "The slant height is the height of a triangular face. The volume uses the perpendicular height.",
    );
  },
  (i) => {
    const [r, h, l] = at(SLANTS, i + 3);
    return q(
      `A cone has a base ${i % 2 ? `radius of ${r}` : `diameter of ${2 * r}`} yd, a height of ${h} yd and a slant height of ${l} yd. Find the surface area with the base, and the volume. Use the π key, not 3.14.`,
      [
        [`Surface area in yd², ${TENTH}`, tenth(Math.PI * r * (r + l))],
        [`Volume in yd³, ${TENTH}`, tenth((Math.PI * r * r * h) / 3)],
      ],
      "The surface has one circle and one curved part. Decide which of the two heights each formula uses.",
    );
  },
  (i) => {
    const [a, b, c] = at(
      [
        [3, 4, 5],
        [5, 12, 13],
        [6, 8, 10],
        [8, 15, 17],
        [9, 12, 15],
      ],
      i,
    );
    const long = 7 + ((i * 3) % 11);
    return q(
      `A closed triangular prism has right triangles as bases. The sides of each triangle are ${a} cm, ${b} cm and ${c} cm. The distance between the two bases is ${long} cm. Find the surface area and the volume of the prism.`,
      [
        ["Surface area in cm²", a * b + (a + b + c) * long],
        ["Volume in cm³", (a * b * long) / 2],
      ],
      "The prism has two triangular faces and three rectangular faces. The two short sides of a right triangle are a base and a height.",
    );
  },
  (i) => {
    const [r, h] = at(cans, i + 4);
    const [l, w, d] = at(boxes, i + 5);
    if (i % 2)
      return q(
        `An aquarium is a rectangular prism without a top. It is ${2 * l} in. long, ${2 * w} in. wide and ${d} in. high. Find the area of the glass and the volume of the aquarium.`,
        [
          ["Area of the glass in square inches", 4 * l * w + 2 * d * (2 * l + 2 * w)],
          ["Volume in cubic inches", 4 * l * w * d],
        ],
        "Count the glass faces. Which face is not there?",
      );
    return q(
      `A round pool is a cylinder without a top. Its radius is ${r} m and its depth is ${h / 5} m. Workers paint the bottom and the side. Find the painted area and the volume of the pool. Use the π key, not 3.14.`,
      [
        [`Painted area in m², ${TENTH}`, tenth(Math.PI * r * r + (2 * Math.PI * r * h) / 5)],
        [`Volume in m³, ${TENTH}`, tenth((Math.PI * r * r * h) / 5)],
      ],
      "The painted surface has one circle and one curved part. Count the circles carefully.",
    );
  },
);

// ---------- 447: missing measure ----------

const slantSearch = parts(10, [5, 6, 8, 10, 4, 12, 9], [3.9, 7, 6.5, 8, 11, 9.5, 5.5, 10]);
const baseSearch = parts(10, [6, 9, 5, 12, 7, 10, 8.4], [27, 33, 18, 45, 15, 60, 24, 39]);
const radiusSearch = parts(10, [4, 6.5, 3.2, 8, 5.4, 2.7, 7.1], [9, 12, 7, 15, 10, 8, 14, 20]);
const heightSearch = parts(10, [3, 5, 4, 7, 6, 2, 9], [8, 11, 5, 14, 9, 12, 6, 10]);
const boxSearch = parts(10, [6, 9, 4, 10, 7, 12], [5, 3, 8, 2, 11], [7, 4.5, 6, 12, 8.5, 10, 3]);
const cubeSides = [4, 7, 2.5, 10, 6, 3.5, 9, 12, 5, 8];

const missingMeasure = rotate(
  (i) => {
    const [s, l] = at(slantSearch, i);
    return q(
      `The model of a roof is a square pyramid. Its base side is ${s} cm. The surface area with the base is ${exact(s * s + 2 * s * l)} cm². Find the slant height.`,
      [["Slant height in cm", l]],
      "Subtract the area of the base from the surface area. The rest is the area of four equal triangles.",
    );
  },
  (i) => {
    const [h, b] = at(baseSearch, i);
    const cone = i % 2 === 1;
    return q(
      `A candle has the shape of a ${cone ? "cone" : "pyramid"}. Its volume is ${exact((b * h) / 3)} cm³ and its height is ${h} cm. Find the area of the base.`,
      [["Area of the base in cm²", b]],
      "The volume is one third of the product of the base area and the height.",
    );
  },
  (i) => {
    const [r, h] = at(radiusSearch, i);
    const cone = i % 3 !== 2;
    const v = tenth((Math.PI * r * r * h) / (cone ? 3 : 1));
    return q(
      `A ${cone ? "cone" : "cylinder"} has a volume of ${v} cubic inches and a height of ${h} in. Find the radius of the base. Use the π key, not 3.14.`,
      [["Radius in inches, to the nearest tenth", r]],
      "Put the known values into the volume formula. Find the value of r² first. The radius is positive.",
    );
  },
  (i) => {
    const [r, h] = at(heightSearch, i);
    const surface = i % 2 === 0;
    return q(
      surface
        ? `A closed cylinder has a radius of ${r} m. Its surface area is ${2 * r * (r + h)}π m². Find the height.`
        : `A cylinder has a base diameter of ${2 * r} m. Its volume is ${r * r * h}π m³. Find the height.`,
      [["Height in meters", h]],
      surface
        ? "Subtract the areas of the two circles from the surface area. The rest is the curved part."
        : "Find the radius and the base area first. Keep π as a factor.",
    );
  },
  (i) => {
    const [l, w, h] = at(boxSearch, i);
    const surface = i % 2 === 1;
    return q(
      surface
        ? `A closed rectangular prism has a base of ${l} ft by ${w} ft. Its surface area is ${2 * (l * w + l * h + w * h)} ft². Find its height and its volume.`
        : `A closed rectangular prism has a base of ${l} ft by ${w} ft. Its volume is ${l * w * h} ft³. Find its height and its surface area.`,
      [
        ["Height in feet", h],
        surface
          ? ["Volume in ft³", l * w * h]
          : ["Surface area in ft²", 2 * (l * w + l * h + w * h)],
      ],
      surface
        ? "The top and the bottom use a part of the surface area. The four other faces have the unknown height."
        : "Divide the volume by the area of the base to get the unknown dimension.",
    );
  },
  (i) => {
    const s = at(cubeSides, i);
    return q(
      `The surface area of a cube is ${6 * s * s} cm². Find the length of one edge and the volume of the cube.`,
      [
        ["Length of one edge in cm", s],
        ["Volume in cm³", s ** 3],
      ],
      "All six faces of a cube are equal squares. Find the area of one face first.",
    );
  },
);

// ---------- 448: polyhedra ----------

const POLYGONS: Record<number, string> = {
  3: "Triangular",
  4: "Rectangular",
  5: "Pentagonal",
  6: "Hexagonal",
  7: "Heptagonal",
  8: "Octagonal",
  9: "Nonagonal",
  10: "Decagonal",
};
const baseSides = spread(grid([3, 5, 6, 7, 8, 9, 10], [0, 1]));
const newSolids = spread(grid([3, 4, 5, 6, 7, 8], [0, 1, 2, 3]));
const SOLIDS = [
  "Cylinder",
  "Cone",
  "Sphere",
  "Rectangular prism",
  "Triangular prism",
  "Square pyramid",
];
const objects: [string, number, number][] = [
  ["A solid metal can has two parallel circular ends and one curved side", 0, 2],
  ["A box of cereal has three pairs of parallel rectangular sides", 3, 6],
  ["A wax candle has one circular end. Its curved side becomes narrow and ends at one point", 1, 1],
  ["A steel ball has all its surface points at the same distance from its center", 2, 0],
  ["A closed tent has two parallel triangular ends and three rectangular sides", 4, 5],
  ["A paperweight has a square bottom and four triangular sides that meet at one point", 5, 5],
  ["A hockey puck has two circular faces and a curved edge surface that joins them", 0, 2],
  ["A door wedge has two parallel triangular faces. Rectangular faces join them", 4, 5],
  ["A brick has six rectangular faces", 3, 6],
  [
    "A solid plastic traffic marker has a round bottom. One curved surface goes up to a point",
    1,
    1,
  ],
  ["A stone monument has four triangular faces. They go up from a square base to one point", 5, 5],
  ["A glass marble is round in all directions. It has no edges and no vertices", 2, 0],
];
/** [name, faces, polyhedron] */
const collection: [string, number, boolean][] = [
  ["a cylinder", 0, false],
  ["a cube", 6, true],
  ["a cone", 0, false],
  ["a triangular prism", 5, true],
  ["a sphere", 0, false],
  ["a pentagonal pyramid", 6, true],
  ["a hexagonal prism", 8, true],
  ["a triangular pyramid", 4, true],
  ["a half of a ball", 0, false],
  ["an octagonal prism", 10, true],
];
const REASONS = [
  "Every surface is a flat polygon",
  "At least one surface is curved",
  "Its faces are not all congruent",
  "It has more than one base",
];

const polyhedra = rotate(
  (i) => {
    const [n, type] = at(baseSides, i);
    const prism = type === 1;
    const base = POLYGONS[n];
    const wrong = POLYGONS[n === 5 ? 6 : 5];
    return q(
      prism
        ? `A solid has two parallel congruent bases. Each base has ${n} straight sides. The other faces are ${n} rectangles. Name the solid and count its parts.`
        : `A lamp has one flat base with ${n} straight sides. It also has ${n} flat triangular faces that meet at one point. Name the solid and count its parts.`,
      [
        choice(
          "Name of the solid",
          `${base} ${prism ? "prism" : "pyramid"}`,
          `${base} ${prism ? "pyramid" : "prism"}`,
          `${wrong} ${prism ? "prism" : "pyramid"}`,
          prism ? "Cylinder" : "Cone",
        ),
        ["Number of faces, with each base", prism ? n + 2 : n + 1],
        ["Number of edges", prism ? 3 * n : 2 * n],
        ["Number of vertices", prism ? 2 * n : n + 1],
      ],
      "The shape of the base gives the first part of the name. Count the edges of the bases and the edges between the other faces.",
    );
  },
  (i) => {
    const [text, k, flat] = at(objects, i);
    const [text2, k2, flat2] = at(objects, i * 5 + 3 + Math.floor(i / 6));
    const [one, two] = [k > 2, k2 > 2];
    const options = ["Only object 1", "Only object 2", "Both objects", "Neither object"];
    return q(
      `Object 1: ${text}. Object 2: ${text2}. Choose the solid that models each object. Then classify the objects.`,
      [
        ["Solid for object 1", SOLIDS[k], SOLIDS],
        ["Solid for object 2", SOLIDS[k2], SOLIDS],
        ["Total number of flat surfaces of the two objects", flat + flat2],
        ["Polyhedra", options[one ? (two ? 2 : 0) : two ? 1 : 3], options],
      ],
      "Look at each surface. Is it flat or curved? A polyhedron has only flat faces with straight edges.",
    );
  },
  (i) => {
    const n = at([5, 4, 9, 6, 3, 8, 7, 12, 11, 10, 6, 15], i);
    const prism = i % 2 === 0;
    const clue = Math.floor(i / 2) % 3;
    const [faces, edges, vertices] = prism ? [n + 2, 3 * n, 2 * n] : [n + 1, 2 * n, n + 1];
    const given = [`${faces} faces`, `${edges} edges`, `${vertices} vertices`][clue];
    const fields: Field[] = [
      ["Number of faces, with each base", faces],
      ["Number of edges", edges],
      ["Number of vertices", vertices],
    ];
    return q(
      `A solid is a polyhedron. ${prism ? "It has two parallel congruent bases, and all its other faces are rectangles" : "It has one base, and all its other faces are triangles that meet at one point"}. It has ${given} in total. Classify the solid and find its parts.`,
      [
        choice(
          "Type of solid",
          prism ? "Prism" : "Pyramid",
          prism ? "Pyramid" : "Prism",
          "Cone",
          "Cylinder",
        ),
        ["Number of sides of one base", n],
        ...fields.filter((_, k) => k !== clue),
      ],
      "Let n be the number of sides of the base. Write the given number with n.",
    );
  },
  (i) => {
    const step = at([1, 3, 7, 9], i);
    const items = [0, 1, 2, 3, 4].map((k) => at(collection, i * 7 + k * step));
    const good = items.filter(([, , poly]) => poly);
    return q(
      `A box contains ${list(items.map(([name]) => name))}. Decide for each solid if it is a polyhedron. Then count the faces of all the polyhedra together.`,
      [
        ...items.map(([name, , poly]) => yes(`Is ${name} a polyhedron?`, poly)),
        [
          "Total number of faces of all the polyhedra",
          good.reduce((sum, [, faces]) => sum + faces, 0),
        ],
      ],
      "First put the solids with a curved surface on one side. Then count the faces of each other solid, with its bases.",
    );
  },
  (i) => {
    const [n, type] = at(newSolids, i);
    const base = POLYGONS[n].toLowerCase();
    const article = base === "octagonal" ? "An" : "A";
    const [text, flat, poly] = [
      [
        `${article} ${base} pyramid stands on the top base of a prism. The base of the pyramid and the top of the prism have the same size and shape. The two solids are glued together`,
        2 * n + 1,
        true,
      ],
      [
        `A machine drills a round hole through ${article.toLowerCase()} ${base} prism, from the center of one base to the center of the other base`,
        n + 2,
        false,
      ],
      [
        `A saw cuts the top off ${article.toLowerCase()} ${base} pyramid. The cut is parallel to the base. You keep the bottom part`,
        n + 2,
        true,
      ],
      [
        `${article} ${base} prism has a cone on one base. The circular base of the cone lies inside this base of the prism. The two solids are glued together`,
        n + 2,
        false,
      ],
    ][type] as [string, number, boolean];
    return q(
      `${text}. Count the flat outside surfaces of the new solid. Then classify it.`,
      [
        ["Number of flat outside surfaces", flat],
        yes("Is the new solid a polyhedron?", poly),
        ["Reason", REASONS[poly ? 0 : 1], REASONS],
      ],
      "List the surfaces that you can touch from outside. Decide for each one if it is flat or curved.",
    );
  },
);

// ---------- 449: orthographic views ----------

const VIEWS = [
  "Rectangle, with or without a line inside",
  "Circle",
  "Triangle",
  "Square with its two diagonals",
];
/** Solid and position, front, right and top views. The numbers are the two dimensions. */
const roundSolids: [(a: number, h: number) => string, number, number, number][] = [
  [
    (a, h) => `A cylinder stands on its base. Its diameter is ${a} cm and its height is ${h} cm`,
    0,
    0,
    1,
  ],
  [
    (a, h) => `A cone stands on its base. Its diameter is ${a} cm and its height is ${h} cm`,
    2,
    2,
    1,
  ],
  [
    (a, h) =>
      `A square pyramid stands on its base. One side of the base faces the front. The base side is ${a} cm and the height is ${h} cm`,
    2,
    2,
    3,
  ],
  [
    (a, h) =>
      `A cylinder lies on its side. One circular base faces the front. The diameter is ${a} cm. The length from front to back is ${h} cm`,
    1,
    0,
    0,
  ],
  [
    (a, h) =>
      `A cylinder lies on its side. One circular base faces the right. The diameter is ${a} cm. The length from left to right is ${h} cm`,
    0,
    1,
    0,
  ],
  [
    (a, h) =>
      `A tent is a triangular prism that lies on a rectangular face. A triangle faces the front. The triangle has a base of ${a} cm and a height of ${h} cm. The distance from front to back is ${a + h} cm`,
    2,
    0,
    0,
  ],
];
const FRONT = "The top plan shows the number of cubes in each stack.";
/** Stack heights from the front row to the back row. The first and last rows and columns differ. */
const heights = (i: number, rows: number, columns: number, empty: boolean) => {
  let x = 7919 * (i + 1);
  const next = (n: number) => {
    x = (x * 1103 + 12345) % 65537;
    return Math.floor((x / 65537) * n);
  };
  for (;;) {
    const h = Array.from({ length: rows * columns }, () => 1 + next(4));
    if (empty) h[next(h.length)] = 0;
    const row = (k: number) => Math.max(...h.slice(k * columns, (k + 1) * columns));
    const column = (k: number) => Math.max(...h.filter((_, j) => j % columns === k));
    if (row(0) !== row(rows - 1) && column(0) !== column(columns - 1)) return h;
  }
};

const orthographicViews = rotate(
  (i) => {
    const [w, d, h] = at(
      parts(12, [5, 8, 12, 7, 10], [3, 6, 2.5, 4, 9, 11, 3.5], [2, 4.5, 6, 13, 1.5]),
      i,
    );
    const text = [
      `${w} cm wide, ${d} cm deep and ${h} cm high`,
      `${h} cm high, ${w} cm wide and ${d} cm deep`,
      `${d} cm deep, ${h} cm high and ${w} cm wide`,
    ][i % 3];
    return q(
      `A solid rectangular box is ${text}. Draw its front, right and top views. The width goes from left to right. The depth goes from front to back.`,
      [
        ["Front view: horizontal side in cm", w],
        ["Front view: vertical side in cm", h],
        ["Right view: horizontal side in cm", d],
        ["Top view: area in cm²", w * d],
      ],
      "In each view, you cannot see one of the three dimensions. Decide which one it is.",
    );
  },
  (i) => {
    const h = heights(i, 2, 3, i % 3 > 0);
    return q(
      `You build a solid from unit cubes. ${FRONT} Back row, from left to right: ${h.slice(3).join(", ")}. Front row, from left to right: ${h.slice(0, 3).join(", ")}. Draw the front view and the top view.`,
      [
        ...[0, 1, 2].map((k): Field => [
          `Front view: height of the ${["left", "middle", "right"][k]} column`,
          Math.max(h[k], h[k + 3]),
        ]),
        ["Top view: number of squares", h.filter((x) => x > 0).length],
      ],
      "From the front, a tall stack hides a shorter stack in the same column. A 0 means that there is no cube.",
    );
  },
  (i) => {
    const h = heights(i + 20, 3, 2, false);
    return q(
      `You build a solid from unit cubes. ${FRONT} Back row, from left to right: ${h[4]}, ${h[5]}. Middle row: ${h[2]}, ${h[3]}. Front row: ${h[0]}, ${h[1]}. Draw the right view. When you look from the right, the front row is on your left.`,
      [
        ["Right view: height of the left column", Math.max(h[0], h[1])],
        ["Right view: height of the middle column", Math.max(h[2], h[3])],
        ["Right view: height of the right column", Math.max(h[4], h[5])],
        [
          "Right view: total number of squares",
          Math.max(h[0], h[1]) + Math.max(h[2], h[3]) + Math.max(h[4], h[5]),
        ],
      ],
      "Each row of the plan makes one column of the right view. Find the tallest stack in the row.",
    );
  },
  (i) => {
    const [text, front, right, top] = at(roundSolids, i);
    const a = 4 + 2 * ((i * 3) % 7);
    const h = 5 + 2 * ((i * 2) % 9);
    const kind = i % 6;
    const width = kind === 4 ? h : a;
    const high = kind === 3 || kind === 4 ? a : h;
    return q(
      `${text(a, h)}. Draw the front, right and top views.`,
      [
        ["Shape of the front view", VIEWS[front], VIEWS],
        ["Shape of the right view", VIEWS[right], VIEWS],
        ["Shape of the top view", VIEWS[top], VIEWS],
        ["Width of the front view in cm", width],
        ["Height of the front view in cm", high],
      ],
      "Imagine a photo from far away. You see only the outline of the solid and its visible edges.",
    );
  },
  (i) => {
    const h = heights(i + 40, 3, 3, i % 3 > 0);
    const row = (k: number) => h.slice(3 * k, 3 * k + 3);
    return q(
      `A storage tower is made of cubes with 1 m edges. ${FRONT} Back row, from left to right: ${row(2).join(", ")}. Middle row: ${row(1).join(", ")}. Front row: ${row(0).join(", ")}. Draw the left view. When you look from the left, the back row is on your left.`,
      [
        ["Left view: height of the left column in m", Math.max(...row(2))],
        ["Left view: height of the middle column in m", Math.max(...row(1))],
        ["Left view: height of the right column in m", Math.max(...row(0))],
        [
          "Front view: area in m²",
          [0, 1, 2].reduce((sum, k) => sum + Math.max(h[k], h[k + 3], h[k + 6]), 0),
        ],
        ["Top view: area in m²", h.filter((x) => x > 0).length],
      ],
      "Each view shows only the tallest stack on each line of sight. For the top view, count the stacks and not the cubes.",
    );
  },
);

const skill = (name: string, make: (seed: number) => Question): SkillQuestions => ({
  id: `math.us-hs.skill.${name}`,
  make,
});

export const b39: SkillQuestions[] = [
  skill(
    "determine-and-justify-segment-congruence-from-rectangle-side-lengths-and-midpoints",
    rectangleCongruence,
  ),
  skill(
    "determine-whether-two-coordinate-defined-segments-are-congruent-by-comparing-their-lengths",
    congruentFromCoordinates,
  ),
  skill("explain-how-the-pythagorean-theorem-produces-the-distance-formula", pythagoreanDistance),
  skill(
    "find-possible-values-of-one-coordinate-from-a-fixed-coordinate-and-distance",
    coordinateFromDistance,
  ),
  skill("find-the-coordinates-of-a-point-that-divides-a-segment-in-a", planePartition),
  skill("find-the-coordinate-of-a-point-located-at-a-fractional-dista", fractionalDistance),
  skill("locate-a-point-that-divides-a-segment-on-a-number-line-in-a", numberLineRatio),
  skill("find-the-coordinates-of-a-missing-endpoint-when-the-midpoint", missingEndpoint),
  skill("apply-the-angle-addition-postulate-and-the-definition-of-an", angleAddition),
  skill("identify-and-name-the-parts-of-an-angle-including-the-vertex", angleParts),
  skill("solve-problems-involving-complementary-supplementary-and-ver", angleRelationships),
  skill("use-the-fact-that-perpendicular-lines-form-right-angles-to-w", perpendicularLines),
  skill("apply-coordinate-geometry-to-identify-figures-from-vertices", figuresFromVertices),
  skill("calculate-the-perimeter-circumference-and-area-of-two-dimens", twoDimensional),
  skill("calculate-the-surface-area-and-volume-of-prisms-cylinders-py", surfaceAndVolume),
  skill("find-an-unknown-solid-measure-from-surface-area-or-volume", missingMeasure),
  skill("identify-and-classify-three-dimensional-figures-as-polyhedra", polyhedra),
  skill("draw-orthographic-views-of-a-solid", orthographicViews),
];
