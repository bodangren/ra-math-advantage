import { choice, q, round, yes, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Range = (low: number, high: number) => number;

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
/** Some cases of a question set that has n cases. They keep the order 0, 1, 2 for i. */
const only = (make: (seed: number) => Question, n: number, ...cases: number[]) =>
  cases.map((c) => (i: number) => make(n * i + c));
/** Repeatable whole numbers for form i. The salt separates the cases. Draws again until ok. */
const draw = <T>(i: number, salt: number, make: (r: Range) => T, ok: (v: T) => boolean): T => {
  let state = (Math.imul(i + 1, 2654435761) ^ Math.imul(salt, 1597334677)) >>> 0;
  const r: Range = (low, high) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return low + Math.floor((state / 2 ** 32) * (high - low + 1));
  };
  for (;;) {
    const v = make(r);
    if (ok(v)) return v;
  }
};
/** True if no value is close to a rounding tie. */
const clear = (places: number, ...values: number[]) =>
  values.every(
    (x) => Number.isFinite(x) && Math.abs(((Math.abs(x) * 10 ** places) % 1) - 0.5) > 0.06,
  );
const num = (x: number) => String(x).replace("-", "−");
const signed = (x: number) => (x < 0 ? `− ${-x}` : `+ ${x}`);
/** ax + b as text. */
const lin = (a: number, b: number) => `${a === 1 ? "" : num(a)}x${b === 0 ? "" : ` ${signed(b)}`}`;
/** An angle or arc such as (3x + 10)° or 4x°. */
const deg = (a: number, b: number) => (b === 0 ? `${lin(a, 0)}°` : `(${lin(a, b)})°`);
const point = (p: readonly number[]) => `(${p.map(num).join(", ")})`;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const RAD = Math.PI / 180;
const sin = (d: number) => Math.sin(d * RAD);
const cos = (d: number) => Math.cos(d * RAD);
const tan = (d: number) => Math.tan(d * RAD);
const asin = (x: number) => Math.asin(x) / RAD;
const acos = (x: number) => Math.acos(x) / RAD;
const atan = (x: number) => Math.atan(x) / RAD;
/** Side opposite the angle between sides p and q. */
const third = (p: number, s: number, angle: number) =>
  Math.sqrt(p * p + s * s - 2 * p * s * cos(angle));

const UNITS = ["cm", "m", "inches", "ft"];
const TENTH = "to the nearest tenth";
const DEGREE_MODE = "Use a calculator in degree mode. Round only at the end.";
const KEEP = "Round only at the end.";
const FRACTION = "You can enter a fraction such as 1/20.";
const TRIPLES = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [20, 21, 29],
  [9, 40, 41],
  [12, 35, 37],
  [6, 8, 10],
  [9, 12, 15],
  [10, 24, 26],
  [12, 16, 20],
  [15, 20, 25],
  [16, 30, 34],
  [18, 24, 30],
  [14, 48, 50],
];

// ---------- 561: geometric mean relationships ----------

/** Segments ms² and mt². The altitude is mst. */
const segments = (i: number, salt: number) => {
  const [m, s, t] = draw(
    i,
    salt,
    (r) => [r(1, 6), r(1, 6), r(1, 6)],
    ([m, s, t]) => s !== t && gcd(s, t) === 1 && m * (s * s + t * t) < 120 && m * s * t > 3,
  );
  return { p: m * s * s, q: m * t * t, h: m * s * t, ps: m * s, qs: m * t, s, t };
};
const ALTITUDE =
  "In right triangle ABC, the right angle is at C. CD is the altitude to the hypotenuse AB, and D is on AB.";

const geometricMean = rotate(
  (i) => {
    const g = segments(i, 1);
    const u = at(UNITS, i);
    return q(
      `${ALTITUDE} CD = ${g.h} ${u} and AD = ${g.p} ${u}. Find the other segment of the hypotenuse and the full hypotenuse.`,
      [
        [`DB, in ${u}`, g.q],
        [`AB, in ${u}`, g.p + g.q],
      ],
      "The altitude is the geometric mean of the two segments of the hypotenuse. Write a proportion with AD, CD and DB.",
    );
  },
  (i) => {
    const u = at(UNITS, i + 1);
    const [p, s] = draw(
      i,
      2,
      (r) => [r(2, 40), r(2, 40)],
      ([p, s]) =>
        p !== s && clear(1, Math.sqrt(p * s), Math.sqrt(p * (p + s)), Math.sqrt(s * (p + s))),
    );
    return q(
      `${ALTITUDE} AD = ${p} ${u} and DB = ${s} ${u}. Find the altitude and the two legs. ${KEEP}`,
      [
        [`CD, in ${u}, ${TENTH}`, round(Math.sqrt(p * s), 1)],
        [`AC, in ${u}, ${TENTH}`, round(Math.sqrt(p * (p + s)), 1)],
        [`BC, in ${u}, ${TENTH}`, round(Math.sqrt(s * (p + s)), 1)],
      ],
      "The altitude uses the two segments. Each leg is the geometric mean of the full hypotenuse and the segment that touches this leg.",
    );
  },
  (i) => {
    const [m, s, t] = draw(
      i,
      3,
      (r) => [r(1, 6), r(2, 7), r(1, 6)],
      ([m, s, t]) => s > t && gcd(s, t) === 1 && m * s * s < 150 && m * s * t > 4,
    );
    const u = at(UNITS, i + 2);
    const whole = m * s * s;
    const near = m * t * t;
    const [leg, seg, other] = i % 2 ? ["BC", "DB", "AD"] : ["AC", "AD", "DB"];
    return q(
      `${ALTITUDE} AB = ${whole} ${u} and ${seg} = ${near} ${u}. Find the leg ${leg} and the other segment of the hypotenuse.`,
      [
        [`${leg}, in ${u}`, m * s * t],
        [`${other}, in ${u}`, whole - near],
      ],
      `Leg ${leg} touches segment ${seg}. The leg is the geometric mean of this segment and the full hypotenuse.`,
    );
  },
  (i) => {
    const [m, s, t] = draw(
      i,
      4,
      (r) => [r(1, 7), r(2, 7), r(1, 6)],
      ([m, s, t]) => s > t && gcd(s, t) === 1 && m * s * s < 180 && m * t > 1 && m * s * t > 5,
    );
    const u = at(UNITS, i + 3);
    const [leg, seg, other] = i % 2 ? ["AC", "AD", "DB"] : ["BC", "DB", "AD"];
    return q(
      `${ALTITUDE} ${leg} = ${m * s * t} ${u} and ${seg} = ${m * t * t} ${u}. Find the full hypotenuse. Then find the other segment.`,
      [
        [`AB, in ${u}`, m * s * s],
        [`${other}, in ${u}`, m * s * s - m * t * t],
      ],
      `Write a proportion that has ${leg} two times. The other two lengths are ${seg} and AB.`,
    );
  },
  (i) => {
    const g = segments(i, 5);
    const [place, path, side] = at(
      [
        ["garden", "path", "long side"],
        ["piece of cloth", "seam", "longest edge"],
        ["plaza", "walkway", "longest side"],
        ["metal plate", "cut", "longest edge"],
      ],
      i,
    );
    const u = place === "piece of cloth" || place === "metal plate" ? "cm" : "m";
    return q(
      `A ${place} is a right triangle. A straight ${path} starts at the right-angle corner. It meets the ${side} at a right angle. The ${side} is ${g.p + g.q} ${u} long. The ${path} meets it ${g.p} ${u} from one end. Find the length of the ${path}.`,
      [
        [`Distance from the meeting point to the other end, in ${u}`, g.q],
        [`Length of the ${path}, in ${u}`, g.h],
      ],
      `The ${path} is the altitude to the hypotenuse. First find the two segments of the hypotenuse.`,
    );
  },
);

// ---------- 562: converse of the Pythagorean Theorem ----------

const KINDS = ["Acute", "Right", "Obtuse"];
/** 0 acute, 1 right, 2 obtuse, 3 no triangle, for a ≤ b ≤ c. */
const kind = (a: number, b: number, c: number) =>
  a + b <= c ? 3 : a * a + b * b > c * c ? 0 : a * a + b * b === c * c ? 1 : 2;
const sidesOf = (type: number, i: number, salt: number): number[] =>
  type === 1
    ? draw(
        i,
        salt,
        (r) => at(TRIPLES, r(0, TRIPLES.length - 1)),
        () => true,
      )
    : draw(
        i,
        salt,
        (r) => [r(4, 20), r(5, 30), r(6, 40)],
        ([a, b, c]) =>
          a <= b &&
          b < c &&
          kind(a, b, c) === type &&
          (type === 3 ? c - a - b < 4 : Math.abs(a * a + b * b - c * c) < 0.2 * c * c),
      );
const shuffle = (list: number[], i: number) => {
  const [a, b, c] = list;
  return at(
    [
      [b, c, a],
      [c, a, b],
      [a, c, b],
      [b, a, c],
      [c, b, a],
    ],
    i,
  );
};

const classifyTriangles = rotate(
  (i) => {
    const [a, b, c] = sidesOf((i * 2) % 3, i, 11);
    const u = at(UNITS, i);
    const order = shuffle([a, b, c], i);
    const object = at(
      ["A triangle", "A triangular frame", "A triangular sign", "A triangular plot of land"],
      i,
    );
    return q(
      `${object} has sides of ${order[0]} ${u}, ${order[1]} ${u} and ${order[2]} ${u}. Compare the squares of the sides. Then classify the triangle by its angles.`,
      [
        ["Square of the longest side", c * c],
        ["Sum of the squares of the other two sides", a * a + b * b],
        ["Type of triangle", KINDS[kind(a, b, c)], KINDS],
      ],
      "Find the longest side first. Compare its square with the sum of the other two squares.",
    );
  },
  (i) => {
    const type = (i + 1) % 3;
    const [x, y, ux, uy, vx, vy] = draw(
      i,
      12,
      (r) => [r(-5, 4), r(-5, 4), r(1, 7), r(-4, 6), r(-4, 6), r(1, 7)],
      ([, , ux, uy, vx, vy]) => {
        const s = [ux * ux + uy * uy, vx * vx + vy * vy, (ux - vx) ** 2 + (uy - vy) ** 2].sort(
          (a, b) => a - b,
        );
        const gap = s[0] + s[1] - s[2];
        return (
          ux * vy !== uy * vx &&
          s[1] < s[2] &&
          (uy !== 0 || vx !== 0) &&
          Math.abs(gap) < 0.45 * s[2] &&
          (type === 1 ? gap === 0 : type === 0 ? gap > 0 : gap < 0)
        );
      },
    );
    const s = [ux * ux + uy * uy, vx * vx + vy * vy, (ux - vx) ** 2 + (uy - vy) ** 2].sort(
      (a, b) => a - b,
    );
    const corners = [
      [x, y],
      [x + ux, y + uy],
      [x + vx, y + vy],
    ];
    const [X, Y, Z] = [0, 1, 2].map((k) => corners[(k + i) % 3]);
    return q(
      `A triangle has vertices X${point(X)}, Y${point(Y)} and Z${point(Z)}. Find the square of the length of each side. Then classify the triangle by its angles.`,
      [
        ["Largest squared side length", s[2]],
        ["Sum of the other two squared side lengths", s[0] + s[1]],
        ["Type of triangle", KINDS[type], KINDS],
      ],
      "For each side, square the change in x and the change in y. Add the two squares. You do not need the square roots.",
    );
  },
  (i) => {
    const [a, b] = draw(
      i,
      13,
      (r) => [r(4, 24), r(5, 30)],
      ([a, b]) => {
        const edge = Math.sqrt(a * a + b * b);
        return a < b && edge % 1 > 0.01 && Math.floor(edge) > b && Math.floor(edge) + 2 < a + b;
      },
    );
    const edge = Math.floor(Math.sqrt(a * a + b * b));
    const u = at(UNITS, i + 1);
    return q(
      `A triangle has sides of ${a} ${u}, ${b} ${u} and x ${u}. The side x is the longest side, and x is a whole number. Find the values of x that give each type of triangle.`,
      [
        ["Largest x that gives an acute triangle", edge],
        ["Smallest x that gives an obtuse triangle", edge + 1],
        ["Largest x that gives an obtuse triangle", a + b - 1],
      ],
      "Compare x² with the sum of the squares of the two given sides. For the last answer, the three lengths must still form a triangle.",
    );
  },
  (i) => {
    const code = (i * 23 + 27) % 64;
    const types = [code % 4, Math.floor(code / 4) % 4, Math.floor(code / 16)];
    const sets = types.map((t, k) => shuffle(sidesOf(t, i, 14 + k), i + k));
    const names = [...KINDS, "No triangle"];
    const u = at(UNITS, i + 2);
    return q(
      `Here are three sets of lengths. Set P: ${sets[0].join(", ")}. Set Q: ${sets[1].join(", ")}. Set R: ${sets[2].join(", ")}. All lengths are in ${u}. For each set, decide if the lengths can form a triangle. Then classify the triangle by its angles.`,
      types.map((t, k): Field => [`Set ${"PQR"[k]}`, names[t], names]),
      "First add the two shorter lengths and compare the sum with the longest length. Then compare the squares.",
    );
  },
);

// ---------- 564 and 565: coordinates in space ----------

/** Three changes and the whole distance that they give. */
const SPACE = [
  [2, 3, 6, 7],
  [1, 4, 8, 9],
  [4, 4, 7, 9],
  [2, 6, 9, 11],
  [6, 6, 7, 11],
  [3, 4, 12, 13],
  [2, 5, 14, 15],
  [2, 10, 11, 15],
  [8, 9, 12, 17],
  [1, 12, 12, 17],
  [6, 10, 15, 19],
  [1, 6, 18, 19],
  [4, 5, 20, 21],
  [4, 8, 19, 21],
  [4, 13, 16, 21],
  [8, 11, 16, 21],
  [3, 6, 22, 23],
  [6, 13, 18, 23],
  [9, 12, 20, 25],
  [12, 15, 16, 25],
  [12, 16, 21, 29],
];
/** A start point, three signed changes and the whole distance. */
const spaceMove = (i: number, salt: number, low: number, high: number) => {
  const [row, k, sx, sy, sz, x, y, z] = draw(
    i,
    salt,
    (r) => [
      r(0, SPACE.length - 1),
      r(0, 4),
      r(0, 1),
      r(0, 1),
      r(0, 1),
      r(low, high),
      r(low, high),
      r(low, high),
    ],
    () => true,
  );
  const [a, b, c, d] = SPACE[row];
  const size = shuffle([a, b, c], k);
  const change = [sx, sy, sz].map((s, j) => (s ? size[j] : -size[j]));
  const start = [x, y, z];
  return { start, size, change, end: start.map((v, j) => v + change[j]), d };
};
const AXES = ["x", "y", "z"];

const spaceMidpoint = rotate(
  (i) => {
    const [A, B] = draw(
      i,
      21,
      (r) => [
        [r(-9, 9), r(-9, 9), r(-9, 9)],
        [r(-9, 9), r(-9, 9), r(-9, 9)],
      ],
      ([A, B]) =>
        A.every((v, j) => v !== B[j] && v !== -B[j]) &&
        A.some((v, j) => (v + B[j]) % 2 !== 0) &&
        clear(1, Math.hypot(...A.map((v, j) => v - B[j]))),
    );
    return q(
      `A segment goes from A${point(A)} to B${point(B)}. Find its midpoint M and its length.`,
      [
        ...AXES.map((n, j): Field => [`${n}-coordinate of M`, (A[j] + B[j]) / 2]),
        [`Length of AB, ${TENTH}`, round(Math.hypot(...A.map((v, j) => v - B[j])), 1)],
      ],
      "Find the average of the two x-coordinates. Do the same for y and for z. For the length, use the Distance Formula in space.",
    );
  },
  (i) => {
    const { start, end, d } = spaceMove(i, 22, 22, 60);
    const [one, two, mid] = at(
      [
        ["Drones", "drone", "A third drone"],
        ["Balloons", "balloon", "A camera"],
        ["Divers' lamps", "lamp", "A sensor"],
      ],
      i,
    );
    return q(
      `${one} are at A${point(start)} and B${point(end)}. The coordinates are in meters. ${mid} is at the midpoint of AB. Find its position. Then find its distance from the ${two} at A.`,
      [
        ...AXES.map((n, j): Field => [`${n}-coordinate of the midpoint`, (start[j] + end[j]) / 2]),
        ["Distance from A to the midpoint, in meters", d / 2],
      ],
      "Average each pair of coordinates. Then use the Distance Formula in space.",
    );
  },
  (i) => {
    // The midpoint M is a whole point, and C is a whole distance from M.
    const { start: M, end: C, d } = spaceMove(i, 23, 5, 20);
    const half = draw(
      i,
      24,
      (r) => [r(-5, 5), r(-5, 5), r(-4, 4)],
      (h) => h.every((v) => v !== 0),
    );
    const A = M.map((v, j) => v - half[j]);
    const B = M.map((v, j) => v + half[j]);
    const [cable, hook, thing] = at(
      [
        ["A cable", "A hook", "A lamp"],
        ["A steel beam", "A bolt", "A switch"],
        ["A rope", "A flag", "A camera"],
      ],
      i,
    );
    return q(
      `${cable} goes in a straight line from A${point(A)} to B${point(B)}. ${hook} is at the midpoint of AB. ${thing} is at C${point(C)}. All coordinates are in feet. Find the distance from the midpoint to C.`,
      [
        ...AXES.map((n, j): Field => [`${n}-coordinate of the midpoint`, M[j]]),
        ["Distance from the midpoint to C, in feet", d],
      ],
      "Find the midpoint of AB first. Then use the changes from the midpoint to C.",
    );
  },
  (i) => {
    const { start, end, d } = spaceMove(i, 25, 1, 12);
    const room = at(["A storage box", "A fish tank", "A cold room", "A shipping crate"], i);
    const u = room === "A cold room" || room === "A shipping crate" ? "feet" : "inches";
    const swap = i % 3;
    // The other two corners of one box diagonal.
    const P = start.map((v, j) => (j === swap ? end[j] : v));
    const Q = end.map((v, j) => (j === swap ? start[j] : v));
    return q(
      `${room} is a rectangular solid. Its edges are parallel to the axes. P${point(P)} and Q${point(Q)} are opposite corners. The coordinates are in ${u}. A sensor is at the center of the solid. The center is the midpoint of PQ. Find the center and its distance from corner P.`,
      [
        ...AXES.map((n, j): Field => [`${n}-coordinate of the center`, (P[j] + Q[j]) / 2]),
        [`Distance from the center to P, in ${u}`, d / 2],
      ],
      "Average the coordinates of P and Q. The distance from the center to P is one half of the diagonal.",
    );
  },
);

const spaceDistance = rotate(
  (i) => {
    const { start, end, size, d } = spaceMove(i, 31, -8, 8);
    return q(
      `A box is a rectangular solid. Its edges are parallel to the axes. Two opposite vertices are A${point(start)} and B${point(end)}. Find the length of each edge and the length of the diagonal AB, in units.`,
      [
        ...AXES.map((n, j): Field => [`Length of an edge parallel to the ${n}-axis`, size[j]]),
        ["Length of the diagonal AB", d],
      ],
      "Each edge length is the distance between two coordinates on one axis. Then square the three lengths and add.",
    );
  },
  (i) => {
    const [A, B] = draw(
      i,
      32,
      (r) => [
        [r(-9, 9), r(-9, 9), r(-9, 9)],
        [r(-9, 9), r(-9, 9), r(-9, 9)],
      ],
      ([A, B]) => {
        const s = A.reduce((t, v, j) => t + (v - B[j]) ** 2, 0);
        return A.every((v, j) => v !== B[j]) && Math.sqrt(s) % 1 > 0.01 && clear(1, Math.sqrt(s));
      },
    );
    const s = A.reduce((t, v, j) => t + (v - B[j]) ** 2, 0);
    return q(
      `Find the distance between F${point(A)} and G${point(B)}. First find the square of the distance.`,
      [
        ["FG²", s],
        [`FG, in units, ${TENTH}`, round(Math.sqrt(s), 1)],
      ],
      "Subtract the coordinates on each axis. Square each change and add the three squares.",
    );
  },
  (i) => {
    const { start, end } = spaceMove(i, 33, -7, 7);
    const axis = i % 3;
    const C = start.map((v, j) => (j === axis ? end[j] : v));
    const corner = (mask: number) => start.map((v, j) => ((mask >> j) & 1 ? end[j] : v));
    const first = at([1, 2, 5, 3, 6, 4], i);
    const mask = first === 1 << axis ? 7 - first : first;
    // Each wrong point has one coordinate that is not on a face of the solid.
    const wrong = [1, 3, 6].map((step, j) =>
      corner(mask ^ step).map((v, k) =>
        k === j ? ([v + 1, v - 1, v + 2].find((w) => w !== start[k] && w !== end[k]) ?? v) : v,
      ),
    );
    return q(
      `You graph a rectangular solid with edges parallel to the axes. A${point(start)} and B${point(end)} are opposite vertices. One edge starts at A and is parallel to the ${AXES[axis]}-axis. It ends at vertex C. Find C. Then choose the point that is also a vertex of the solid.`,
      [
        ...AXES.map((n, j): Field => [`${n}-coordinate of C`, C[j]]),
        choice("Also a vertex", point(corner(mask)), ...wrong.map(point)),
      ],
      "Each vertex uses the x-coordinate of A or B, the y-coordinate of A or B, and the z-coordinate of A or B.",
    );
  },
  (i) => {
    const { change, d } = spaceMove(i, 34, 0, 0);
    const words = change.map(
      (c, j) =>
        `${Math.abs(c)} units in the ${c > 0 ? "positive" : "negative"} ${AXES[j]}-direction`,
    );
    return q(
      `Start at the origin O. Move ${words[0]}. Then move ${words[1]}. Then move ${words[2]}. You are at point P. Find the coordinates of P and the straight distance OP.`,
      [
        ...AXES.map((n, j): Field => [`${n}-coordinate of P`, change[j]]),
        ["Distance OP, in units", d],
      ],
      "Each move changes only one coordinate. Then use the three changes in the Distance Formula in space.",
    );
  },
  (i) => {
    const [x, y, z] = draw(
      i,
      35,
      (r) => [r(2, 15), r(2, 15), r(2, 15)],
      ([x, y, z]) =>
        x !== y && y !== z && x !== z && clear(1, Math.hypot(x, y), Math.hypot(x, y, z)),
    );
    const u = at(UNITS, i);
    const [thing, room] = at(
      [
        ["stick", "box"],
        ["pipe", "crate"],
        ["pole", "container"],
      ],
      i,
    );
    return q(
      `A ${room} has vertices O(0, 0, 0) and T${point([x, y, z])}. Its edges are on or parallel to the axes, and O and T are opposite vertices. The base is in the xy-plane. The coordinates are in ${u}. Find the longest straight ${thing} that fits flat on the base. Then find the longest straight ${thing} that fits in the ${room}. Do not include the thickness of the ${thing}. ${KEEP}`,
      [
        [`Longest ${thing} on the base, in ${u}, ${TENTH}`, round(Math.hypot(x, y), 1)],
        [`Longest ${thing} in the ${room}, in ${u}, ${TENTH}`, round(Math.hypot(x, y, z), 1)],
      ],
      "The first length is a diagonal of the base. It changes only x and y. The second length is the diagonal OT.",
    );
  },
);

// ---------- 566: special right triangles in context ----------

const ROOT =
  "Write the exact length as a√b. Use the smallest possible whole number for b. The number a can be a decimal.";
const exact = (what: string, a: number, b: number): Field[] => [
  [`${what}: a in a√b`, a],
  [`${what}: b in a√b`, b],
];

const specialContext = rotate(
  (i) => {
    const object = at(["road sign", "window", "table top", "flower bed"], i);
    const u = at(["inches", "cm"], i);
    if (i % 3 === 2) {
      const k = 5 + ((i * 7) % 31);
      return q(
        `A ${object} is an equilateral triangle. Its height is ${k}√3 ${u}. Find the length of one side and the perimeter.`,
        [
          [`Length of one side, in ${u}`, 2 * k],
          [`Perimeter, in ${u}`, 6 * k],
        ],
        "The height divides the triangle into two equal right triangles. Find the angles of one of them.",
      );
    }
    const s = draw(
      i,
      41,
      (r) => r(9, 95),
      (s) => clear(1, (s / 2) * Math.sqrt(3)),
    );
    return q(
      `A ${object} is an equilateral triangle. Each side is ${s} ${u} long. Find the height of the ${object}. ${ROOT}`,
      [
        ...exact("Height", s / 2, 3),
        [`Height in ${u}, ${TENTH}`, round((s / 2) * Math.sqrt(3), 1)],
      ],
      "Draw the height. It divides the base into two equal parts. Find the angles of each small triangle.",
    );
  },
  (i) => {
    const place = at(["garden", "parking lot", "playground"], i);
    if (i % 2) {
      const d = draw(
        i,
        42,
        (r) => r(11, 90),
        (d) => clear(1, d / Math.SQRT2),
      );
      return q(
        `A ${place} is a square. A straight path goes from one corner to the opposite corner. The path is ${d} m long. Find the length of one side. ${ROOT}`,
        [...exact("One side", d / 2, 2), [`One side in m, ${TENTH}`, round(d / Math.SQRT2, 1)]],
        "The path divides the square into two right triangles with equal legs. The path is the hypotenuse.",
      );
    }
    const s = draw(
      i,
      43,
      (r) => r(6, 80),
      (s) => clear(1, s * (2 - Math.SQRT2)),
    );
    return q(
      `A ${place} is a square with sides of ${s} m. A person can walk along two sides to the opposite corner. A straight path goes directly to this corner. Find the length of the path. Then find how much shorter the path is. ${ROOT}`,
      [...exact("Path", s, 2), [`Distance saved, in m, ${TENTH}`, round(s * (2 - Math.SQRT2), 1)]],
      "The path and two sides make a right triangle with equal legs. Find its angles first.",
    );
  },
  (i) => {
    const object = at(["ramp", "conveyor belt", "escalator", "ski lift cable"], i);
    const u = at(["m", "ft"], i);
    if (i % 2) {
      const h = draw(
        i,
        44,
        (r) => r(3, 50) / 2,
        (h) => clear(1, h * Math.sqrt(3)),
      );
      return q(
        `A straight ${object} makes a 30° angle with the horizontal. Its top is ${h} ${u} higher than its bottom. Find the length of the ${object} and the horizontal distance that it covers. ${ROOT}`,
        [
          [`Length of the ${object}, in ${u}`, 2 * h],
          ...exact("Horizontal distance", h, 3),
          [`Horizontal distance in ${u}, ${TENTH}`, round(h * Math.sqrt(3), 1)],
        ],
        "Find the third angle of the right triangle. Decide which side is opposite the 30° angle.",
      );
    }
    const L = draw(
      i,
      45,
      (r) => r(9, 90),
      (L) => clear(1, (L / 2) * Math.sqrt(3)),
    );
    return q(
      `A straight ${object} is ${L} ${u} long. It makes a 30° angle with the horizontal. Find how much higher its top is than its bottom. Then find the horizontal distance that it covers. ${ROOT}`,
      [
        [`Difference in height, in ${u}`, L / 2],
        ...exact("Horizontal distance", L / 2, 3),
        [`Horizontal distance in ${u}, ${TENTH}`, round((L / 2) * Math.sqrt(3), 1)],
      ],
      `The ${object} is the hypotenuse of a right triangle. Decide which leg is opposite the 30° angle.`,
    );
  },
  (i) => {
    const pole = at(["pole", "antenna", "young tree"], i);
    if (i % 2) {
      const L = draw(
        i,
        46,
        (r) => r(5, 70),
        (L) => clear(1, L / Math.SQRT2),
      );
      return q(
        `A wire goes from the top of a vertical ${pole} to level ground. The wire is straight and ${L} ft long. It makes a 45° angle with the ground. Find the height of the ${pole}. ${ROOT}`,
        [...exact("Height", L / 2, 2), [`Height in ft, ${TENTH}`, round(L / Math.SQRT2, 1)]],
        "The wire is the hypotenuse. Find the third angle of the triangle. Compare the two legs.",
      );
    }
    const h = draw(
      i,
      47,
      (r) => r(4, 60),
      (h) => clear(1, 2 * h * Math.SQRT2),
    );
    return q(
      `Two equal straight wires go from the top of a vertical ${pole} to level ground. The ${pole} is ${h} ft high. Each wire makes a 45° angle with the ground. Find the length of one wire. Then find the total length of wire. ${ROOT}`,
      [
        ...exact("One wire", h, 2),
        [`Total for two wires in ft, ${TENTH}`, round(2 * h * Math.SQRT2, 1)],
      ],
      `The ${pole} is one leg of a right triangle. The wire is the hypotenuse. Find the third angle.`,
    );
  },
  (i) => {
    const tool = at(["ladder", "support beam", "slide"], i);
    if (i % 2) {
      const x = draw(
        i,
        48,
        (r) => r(3, 40) / 2,
        (x) => clear(1, x * Math.sqrt(3)),
      );
      return q(
        `A straight ${tool} goes from level ground to the top of a vertical wall. It makes a 60° angle with the ground. Its lower end is ${x} m from the wall. Find the length of the ${tool} and the height of the wall. ${ROOT}`,
        [
          [`Length of the ${tool}, in m`, 2 * x],
          ...exact("Height", x, 3),
          [`Height in m, ${TENTH}`, round(x * Math.sqrt(3), 1)],
        ],
        "Find the angle at the top of the triangle. Decide if the given length is the shorter leg or the longer leg.",
      );
    }
    const L = draw(
      i,
      49,
      (r) => r(5, 60),
      (L) => clear(1, (L / 2) * Math.sqrt(3)),
    );
    return q(
      `A straight ${tool} is ${L} ft long. It goes from level ground to a vertical wall and makes a 60° angle with the ground. Find the distance from its lower end to the wall. Then find the height that it reaches. ${ROOT}`,
      [
        ["Distance from the lower end to the wall, in ft", L / 2],
        ...exact("Height", L / 2, 3),
        [`Height in ft, ${TENTH}`, round((L / 2) * Math.sqrt(3), 1)],
      ],
      `The ${tool} is the hypotenuse. Find the angle at the top. The shorter leg is opposite the smaller acute angle.`,
    );
  },
);

// ---------- 570: elevation and depression ----------

const elevation = rotate(
  (i) => {
    const [thing, viewer] = at(
      [
        ["The light of a lighthouse", "A sailor at sea level"],
        ["The top of a cliff", "A swimmer at sea level"],
        ["A kite", "A camera on level ground"],
        ["The roof edge of a building", "A sensor on level ground"],
      ],
      i,
    );
    const [h, a] = draw(
      i,
      51,
      (r) => [r(18, 95), r(12, 62)],
      ([h, a]) => clear(1, h / tan(a), h / sin(a)),
    );
    const level = viewer.includes("sea") ? "above sea level" : "above the ground";
    return q(
      `${thing} is ${h} m ${level}. ${viewer} sees it at an angle of elevation of ${a}°. Find the horizontal distance and the straight distance between them. ${DEGREE_MODE}`,
      [
        [`Horizontal distance in m, ${TENTH}`, round(h / tan(a), 1)],
        [`Straight distance in m, ${TENTH}`, round(h / sin(a), 1)],
      ],
      "Draw a right triangle. The height is opposite the angle of elevation. Choose a ratio that uses the height.",
    );
  },
  (i) => {
    const [place, target] = at(
      [
        ["at the top of a cliff", "boat"],
        ["on a bridge", "raft"],
        ["at a window of a tower", "car"],
        ["in a fire lookout tower", "campfire"],
      ],
      i,
    );
    const straight = i % 3 === 1;
    const [h, a] = draw(
      i,
      52,
      (r) => [r(20, 120), r(11, 58)],
      ([h, a]) => clear(1, straight ? h / sin(a) : h / tan(a)),
    );
    return q(
      `A person is ${place}. The person's eyes are ${h} m above the level of a ${target}. The angle of depression to the ${target} is ${a}°. Find the angle of elevation from the ${target} to the person's eyes. Then find the ${straight ? "straight" : "horizontal"} distance between them. ${DEGREE_MODE}`,
      [
        ["Angle of elevation, in degrees", a],
        [
          `${straight ? "Straight" : "Horizontal"} distance in m, ${TENTH}`,
          round(straight ? h / sin(a) : h / tan(a), 1),
        ],
      ],
      "The angle of depression is between the horizontal line at the eyes and the line of sight. The two horizontal lines are parallel.",
    );
  },
  (i) => {
    const straight = i % 2 === 1;
    const [h, d] = draw(
      i,
      53,
      (r) => [r(30, 240) * 5, r(100, 600) * 5],
      ([h, d]) => {
        const a = straight ? asin(h / d) : atan(h / d);
        return h < 0.85 * d && a > 6 && clear(1, a);
      },
    );
    const a = straight ? asin(h / d) : atan(h / d);
    const craft = at(["An aircraft", "A helicopter", "A drone"], i);
    return q(
      `${craft} is ${h} ft above level ground. The ${straight ? "straight" : "horizontal"} distance from it to a landing point is ${d} ft. Find the angle of depression to the landing point. Then find the angle between the line of sight and the vertical. ${DEGREE_MODE}`,
      [
        [`Angle of depression in degrees, ${TENTH}`, round(a, 1)],
        [`Angle with the vertical in degrees, ${TENTH}`, round(90 - a, 1)],
      ],
      "Draw the right triangle. Decide which sides you know. Then use an inverse trigonometric ratio.",
    );
  },
  (i) => {
    const thing = at(["tree", "statue", "flagpole", "water tower"], i);
    const [d, a, e] = draw(
      i,
      54,
      (r) => [r(12, 80), r(18, 66), r(13, 19) / 10],
      ([d, a]) => clear(1, d * tan(a)) && d * tan(a) < 90,
    );
    return q(
      `A person stands ${d} m from a vertical ${thing} on level ground. The person's eyes are ${e} m above the ground. The angle of elevation from the eyes to the top of the ${thing} is ${a}°. Find the height of the ${thing}. ${DEGREE_MODE}`,
      [
        [`Height of the top above the eyes in m, ${TENTH}`, round(d * tan(a), 1)],
        [`Height of the ${thing} in m, ${TENTH}`, round(round(d * tan(a), 1) + e, 1)],
      ],
      "The angle starts at the eyes, not at the ground. Find the vertical leg of the triangle first.",
    );
  },
  (i) => {
    const [h, v] = draw(
      i,
      55,
      (r) => [r(15, 90), r(28, 78)],
      ([h, v]) => v !== 45 && clear(1, h * tan(v)),
    );
    const [person, target] = at(
      [
        ["A guard at the top of a tower", "truck"],
        ["A camera at the top of a mast", "gate"],
        ["A worker on a crane", "crate"],
      ],
      i,
    );
    return q(
      `${person} sees a ${target} on level ground. The line of sight starts ${h} m above the ground. It makes an angle of ${v}° with the vertical. Find the angle of depression and the horizontal distance to the ${target}. ${DEGREE_MODE}`,
      [
        ["Angle of depression, in degrees", 90 - v],
        [`Horizontal distance in m, ${TENTH}`, round(h * tan(v), 1)],
      ],
      "The angle of depression starts at a horizontal line. Compare this line with the vertical line.",
    );
  },
);

// ---------- 571: area and two angles ----------

const NAMES = ["ABC", "PQR", "DEF", "JKL", "RST", "UVW"];

const trigArea = rotate(
  (i) => {
    const [X, Y, Z] = at(NAMES, i);
    const obtuse = i % 2 === 1;
    const [a, b, C] = draw(
      i,
      61,
      (r) => [r(6, 24), r(6, 24), obtuse ? r(98, 155) : r(22, 78)],
      ([a, b, C]) => a !== b && clear(1, b * sin(C), (a * b * sin(C)) / 2),
    );
    const u = at(["cm", "m", "ft"], i);
    return q(
      `In triangle ${X}${Y}${Z}, ${Y}${Z} = ${a} ${u}, ${X}${Z} = ${b} ${u} and angle ${Z} = ${C}°. Use ${Y}${Z} as the base. Find the height from ${X} to the line ${Y}${Z}. Then find the area. ${DEGREE_MODE}`,
      [
        [`Height in ${u}, ${TENTH}`, round(b * sin(C), 1)],
        [`Area in square ${u}, ${TENTH}`, round((a * b * sin(C)) / 2, 1)],
      ],
      `The height is a leg of a right triangle with hypotenuse ${X}${Z}.${obtuse ? ` Angle ${Z} is obtuse, so the height is outside the triangle. Use the angle next to angle ${Z}.` : ` This triangle contains angle ${Z}.`}`,
    );
  },
  (i) => {
    // [included angle, base side, other side, vertex that the height starts from]
    const [angle, base, slant, top] = at(
      [
        ["C", "a", "b", "A"],
        ["A", "c", "b", "C"],
        ["B", "a", "c", "A"],
        ["C", "b", "a", "B"],
        ["A", "b", "c", "B"],
        ["B", "c", "a", "C"],
      ],
      i * 5,
    );
    const [m, n, d] = draw(
      i,
      62,
      (r) => [r(5, 20), r(5, 20), r(20, 80)],
      ([m, n, d]) => {
        const c = third(m, n, d);
        const sharp = Math.max(m, n, c) ** 2 < (m * m + n * n + c * c) / 2 - 2;
        return m !== n && d !== 45 && sharp && clear(1, (m * n * sin(d)) / 2);
      },
    );
    const pair = [base, slant].sort().join("");
    // The base with the side opposite the angle.
    const wrongPair = [base, angle.toLowerCase()].sort().join("");
    return q(
      `In acute triangle ABC, the sides a, b and c are opposite angles A, B and C. Derive an area formula. Use side ${base} as the base. Draw the height h from vertex ${top} to this base. Use angle ${angle} to write h. Then find the area for ${base} = ${m} cm, ${slant} = ${n} cm and angle ${angle} = ${d}°. ${DEGREE_MODE}`,
      [
        choice(
          `Step 1: sin ${angle} is equal to`,
          `h/${slant}`,
          `h/${base}`,
          `${slant}/h`,
          `${base}/${slant}`,
        ),
        choice(
          "Step 2: h is equal to",
          `${slant} sin ${angle}`,
          `${base} sin ${angle}`,
          `${slant} cos ${angle}`,
          `${slant}/sin ${angle}`,
        ),
        choice(
          "Step 3: the area is equal to",
          `½${pair} sin ${angle}`,
          `${pair} sin ${angle}`,
          `½${pair} cos ${angle}`,
          `½${wrongPair} sin ${angle}`,
        ),
        [`Area in cm², ${TENTH}`, round((m * n * sin(d)) / 2, 1)],
      ],
      `The height makes a right triangle that contains angle ${angle}. Find the hypotenuse of this right triangle. Then use one half of base times height.`,
    );
  },
  (i) => {
    const thing = at(["cliff", "tower", "building", "monument"], i);
    const eye = i % 2 === 0;
    const [near, far, gap, e] = draw(
      i,
      69,
      (r) => {
        const angles = i % 4 === 0 ? [60, 30] : i % 4 === 1 ? [45, 30] : [r(38, 66), r(16, 40)];
        // The two special pairs of angles need different distances.
        const low = i % 4 < 2 ? 12 + i : 12;
        const gap = r(low, i % 4 < 2 ? low + 3 : 85);
        return [...angles, gap, eye ? r(14, 18) / 10 : 0];
      },
      ([near, far, gap]) => {
        const d = (gap * tan(far)) / (tan(near) - tan(far));
        return (
          near - far >= 9 && near - far <= 32 && clear(1, d, d * tan(near)) && d * tan(near) < 160
        );
      },
    );
    const d = (gap * tan(far)) / (tan(near) - tan(far));
    const h = d * tan(near);
    return q(
      `${eye ? `A person's eyes are ${e} m above level ground. The person sees` : "A sensor on level ground measures"} the top of a vertical ${thing} at an angle of elevation of ${near}°. ${eye ? "The person" : "Then the sensor"} moves ${gap} m directly away from the ${thing}. Now the angle of elevation is ${far}°. Find the height of the ${thing}. ${DEGREE_MODE}`,
      [
        [`First horizontal distance to the ${thing} in m, ${TENTH}`, round(d, 1)],
        [`Height of the ${thing} in m, ${TENTH}`, round(round(h, 1) + e, 1)],
      ],
      `Let d be the first horizontal distance. Write the same height in two ways, with d and with d + ${gap}. Set the two expressions equal.${eye ? " Then include the height of the eyes." : ""}`,
    );
  },
  (i) => {
    const [X, Y, Z] = at(NAMES, i + 2);
    const [A, c] = draw(
      i,
      64,
      (r) => [i % 3 === 0 ? at([30, 60], r(0, 1)) : r(18, 72), r(6, 40)],
      ([A, c]) => A !== 45 && clear(1, c * sin(A), (c * c * sin(A) * cos(A)) / 2),
    );
    const u = at(["cm", "m", "inches"], i);
    return q(
      `In triangle ${X}${Y}${Z}, angle ${X} = ${A}°, angle ${Y} = ${90 - A}° and ${X}${Y} = ${c} ${u}. Find angle ${Z}. Then find side ${Y}${Z} and the area. ${DEGREE_MODE}`,
      [
        [`Angle ${Z}, in degrees`, 90],
        [`${Y}${Z} in ${u}, ${TENTH}`, round(c * sin(A), 1)],
        [`Area in square ${u}, ${TENTH}`, round((c * c * sin(A) * cos(A)) / 2, 1)],
      ],
      "Find the third angle first. It shows the type of triangle. Then find the two sides next to the third angle.",
    );
  },
  (i) => {
    const [object, u] = at(
      [
        ["sail", "meters"],
        ["garden", "feet"],
        ["wall panel", "inches"],
        ["stage curtain", "feet"],
      ],
      i,
    );
    const [K, b, C] = draw(
      i,
      65,
      (r) => [r(12, 160), r(6, 28), r(28, 82)],
      ([K, b, C]) => {
        const h = (2 * K) / b;
        const a = h / sin(C);
        return a > 4 && a < 40 && a / b < 2.5 && b / a < 2.5 && clear(1, h, a);
      },
    );
    return q(
      `A ${object} is a triangle with an area of ${K} square ${u}. One side is ${b} ${u} long. It makes an angle of ${C}° with a second side. Find the height from the end of the second side to the first side. Then find the length of the second side. ${DEGREE_MODE}`,
      [
        [`Height in ${u}, ${TENTH}`, round((2 * K) / b, 1)],
        [`Second side in ${u}, ${TENTH}`, round((2 * K) / (b * sin(C)), 1)],
      ],
      "Write the area formula with one half, the two sides and the sine of the angle between them. Put in the values that you know.",
    );
  },
);

// ---------- 572: Law of Sines ----------

const lawOfSines = rotate(
  (i) => {
    const [one, two, target] = at(
      [
        ["Towers", "tower", "tree"],
        ["Survey stations", "station", "marker"],
        ["Radio stations", "station", "ship"],
        ["Lookout posts", "post", "fire"],
      ],
      i,
    );
    const [c, A, B] = draw(
      i,
      71,
      (r) => [r(8, 90) * 5, r(32, 100), r(32, 100)],
      ([c, A, B]) =>
        A !== B &&
        A + B < 150 &&
        A !== 90 &&
        B !== 90 &&
        A + B !== 90 &&
        clear(1, (c * sin(A)) / sin(A + B), (c * sin(B)) / sin(A + B)),
    );
    const C = 180 - A - B;
    const [side, v] = i % 2 ? ["AC", B] : ["BC", A];
    return q(
      `${one} A and B are ${c} m apart. A ${target} is at C. In triangle ABC, angle A = ${A}° and angle B = ${B}°. Find the distance from the ${two} at ${i % 2 ? "A" : "B"} to the ${target}. ${DEGREE_MODE}`,
      [
        ["Angle C, in degrees", C],
        [`${side} in m, ${TENTH}`, round((c * sin(v)) / sin(C), 1)],
      ],
      "The known side is opposite angle C. Find angle C first. Then match each side with the angle opposite it.",
    );
  },
  (i) => {
    const [a, A, B] = draw(
      i,
      72,
      (r) => [r(6, 40), r(25, 110), r(20, 85)],
      ([a, A, B]) => {
        const C = 180 - A - B;
        return (
          C > 18 &&
          A !== B &&
          B !== C &&
          A !== C &&
          A !== 90 &&
          C !== 90 &&
          clear(1, (a * sin(B)) / sin(A), (a * sin(C)) / sin(A))
        );
      },
    );
    const u = at(UNITS, i);
    const C = 180 - A - B;
    return q(
      `In triangle ABC, the sides a, b and c are opposite angles A, B and C. A = ${A}°, B = ${B}° and a = ${a} ${u}. Solve the triangle. ${DEGREE_MODE}`,
      [
        ["Angle C, in degrees", C],
        [`b in ${u}, ${TENTH}`, round((a * sin(B)) / sin(A), 1)],
        [`c in ${u}, ${TENTH}`, round((a * sin(C)) / sin(A), 1)],
      ],
      "Side a and angle A are a known pair. Use this pair in each proportion.",
    );
  },
  (i) => {
    const [a, b, A] = draw(
      i,
      73,
      (r) => [r(7, 30), r(5, 28), r(28, 125)],
      ([a, b, A]) => {
        const B = asin((b * sin(A)) / a);
        const C = 180 - A - B;
        return a > b + 1 && A !== 90 && B > 12 && C > 12 && clear(1, B, C, (a * sin(C)) / sin(A));
      },
    );
    const B = asin((b * sin(A)) / a);
    const C = 180 - A - B;
    const u = at(UNITS, i + 1);
    return q(
      `In triangle ABC, the sides a, b and c are opposite angles A, B and C. A = ${A}°, a = ${a} ${u} and b = ${b} ${u}. Side a is longer than side b, so angle B is acute. Solve the triangle. ${DEGREE_MODE}`,
      [
        [`Angle B in degrees, ${TENTH}`, round(B, 1)],
        [`Angle C in degrees, ${TENTH}`, round(C, 1)],
        [`c in ${u}, ${TENTH}`, round((a * sin(C)) / sin(A), 1)],
      ],
      "Write a proportion with a, sin A, b and sin B. Solve it for sin B. Then use the inverse sine.",
    );
  },
  (i) => {
    const [p, P, Q] = draw(
      i,
      74,
      (r) => [r(20, 160), r(95, 130), r(18, 55)],
      ([p, P, Q]) => {
        const R = 180 - P - Q;
        const [s, t] = [(p * sin(Q)) / sin(P), (p * sin(R)) / sin(P)];
        return R > 15 && R !== Q && clear(1, s, t, p + s + t);
      },
    );
    const R = 180 - P - Q;
    const [s, t] = [(p * sin(Q)) / sin(P), (p * sin(R)) / sin(P)];
    const place = at(["park", "field", "parking area", "nature trail"], i);
    return q(
      `A ${place} has the shape of triangle PQR. Angle P = ${P}°, angle Q = ${Q}° and QR = ${p} m. Find the two other sides and the distance around the ${place}. ${DEGREE_MODE}`,
      [
        [`PR in m, ${TENTH}`, round(s, 1)],
        [`PQ in m, ${TENTH}`, round(t, 1)],
        [`Distance around the ${place} in m, ${TENTH}`, round(p + s + t, 1)],
      ],
      "Find angle R first. QR is opposite angle P. PR is opposite angle Q. Keep the unrounded sides for the sum.",
    );
  },
);

// ---------- 573: ambiguous case ----------

/** Angle A, side a and side b with 0, 1 or 2 triangles. Variant selects the reason for 0 or 1. */
const sideSideAngle = (i: number, salt: number, count: number, variant: number) =>
  draw(
    i,
    salt,
    (r) => {
      if (count === 1 && variant === 1) {
        const a = r(4, 15);
        return [30, a, 2 * a];
      }
      return [variant === 2 && count < 2 ? r(95, 140) : r(24, 70), r(4, 24), r(5, 26)];
    },
    ([A, a, b]) => {
      const h = b * sin(A);
      if (!clear(1, h)) return false;
      if (count === 2) return a > h + 0.4 && a < b;
      if (count === 0) return variant === 2 ? a <= b && a > 0.5 * b : a < h - 0.4 && a > 0.6 * h;
      return variant === 1 || (a > b && a < 1.6 * b);
    },
  );
const SSA = "In triangle ABC, the sides a, b and c are opposite angles A, B and C.";

const ambiguous = rotate(
  (i) => {
    const count = (i * 2 + 1) % 3;
    const [A, a, b] = sideSideAngle(i, 81, count, i % 2);
    const u = at(UNITS, i);
    return q(
      `${SSA} A = ${A}°, a = ${a} ${u} and b = ${b} ${u}. Let h be the shortest distance from C to line AB. Find h. Then find how many different triangles are possible. ${DEGREE_MODE}`,
      [
        [`h in ${u}, ${TENTH}`, round(b * sin(A), 1)],
        ["Number of different triangles (0, 1 or 2)", count],
      ],
      "The distance h is a leg of a right triangle with hypotenuse b and angle A. Then compare side a with h and with side b.",
    );
  },
  (i) => {
    const [A, a, b] = draw(
      i,
      82,
      (r) => [r(24, 60), r(5, 24), r(7, 30)],
      ([A, a, b]) => {
        if (!(a > b * sin(A) + 0.4 && a < b - 0.5)) return false;
        const B = asin((b * sin(A)) / a);
        const [c1, c2] = [180 - A - B, B - A].map((C) => (a * sin(C)) / sin(A));
        return c2 > 1.5 && clear(1, B, c1, c2);
      },
    );
    const B = asin((b * sin(A)) / a);
    const u = at(UNITS, i + 1);
    const side = (C: number) => round((a * sin(C)) / sin(A), 1);
    return q(
      `${SSA} A = ${A}°, a = ${a} ${u} and b = ${b} ${u}. Two triangles are possible. Solve the two triangles. ${DEGREE_MODE}`,
      [
        [`Acute angle B in degrees, ${TENTH}`, round(B, 1)],
        [`Obtuse angle B in degrees, ${TENTH}`, round(180 - B, 1)],
        [`c in ${u} for the acute angle B, ${TENTH}`, side(180 - A - B)],
        [`c in ${u} for the obtuse angle B, ${TENTH}`, side(B - A)],
      ],
      "Use the Law of Sines to find sin B. Two angles between 0° and 180° have this sine. Find angle C for each one.",
    );
  },
  (i) => {
    const [A, b] = draw(
      i,
      83,
      (r) => [r(22, 65), r(9, 30)],
      ([A, b]) => {
        const h = b * sin(A);
        return h % 1 > 0.12 && h % 1 < 0.88 && clear(1, h) && Math.ceil(h) < b - 1;
      },
    );
    const h = b * sin(A);
    const last = [Math.floor(h), b + 2 + (i % 4), Math.ceil(h) + 1][i % 3];
    const count = last < h ? 0 : last < b ? 2 : 1;
    const u = at(UNITS, i + 2);
    return q(
      `${SSA} A = ${A}° and b = ${b} ${u}. Side a can be different whole numbers of ${u}. Find the values of a that give two different triangles. Then find the number of triangles for a = ${last} ${u}. ${DEGREE_MODE}`,
      [
        [`Shortest distance from C to line AB in ${u}, ${TENTH}`, round(h, 1)],
        ["Smallest whole number a that gives two triangles", Math.ceil(h)],
        ["Largest whole number a that gives two triangles", b - 1],
        [`Number of triangles for a = ${last} (0, 1 or 2)`, count],
      ],
      "Use side b and angle A to find the shortest distance. Side a must be longer than this distance to reach line AB at two points.",
    );
  },
  (i) => {
    const code = (i * 10 + 5) % 27;
    const counts = [code % 3, Math.floor(code / 3) % 3, Math.floor(code / 9)];
    // The second row has an obtuse angle A if the count permits it.
    const rows = counts.map((n, k) => sideSideAngle(i, 84 + k, n, k === i % 3 ? 2 : (i + k) % 2));
    return q(
      `${SSA} Here are three sets of measures. The lengths are in cm. ${rows
        .map(([A, a, b], k) => `Set ${k + 1}: A = ${A}°, a = ${a}, b = ${b}.`)
        .join(" ")} Find how many different triangles each set gives. ${DEGREE_MODE}`,
      counts.map((n, k): Field => [`Number of triangles for set ${k + 1} (0, 1 or 2)`, n]),
      "If A is acute, compare a with b sin A and with b. If A is obtuse, compare a only with b.",
    );
  },
);

// ---------- 575: select the law ----------

const LAWS = ["Law of Sines", "Law of Cosines"];
const GIVEN = [
  "Three sides",
  "Two angles and one side",
  "Two sides and an angle opposite one of them",
  "Two sides and the angle between them",
];
const lawFields = (given: number, law: number): Field[] => [
  ["Given parts of the triangle", GIVEN[given], GIVEN],
  ["Law for the first step", LAWS[law], LAWS],
];

const selectLaw = rotate(
  (i) => {
    // One of the four triangles needs a different law for the first step.
    const oddIsCosine = i % 2 === 0;
    const [B1, C1, a1, A2, B2, a2, A3, a3, b3] = draw(
      i,
      91,
      (r) => [
        r(35, 70),
        r(35, 70),
        r(5, 20),
        r(35, 70),
        r(35, 70),
        r(5, 20),
        r(30, 70),
        r(12, 24),
        r(5, 11),
      ],
      ([B1, C1, a1, A2, B2, a2]) =>
        B1 + C1 !== 90 &&
        A2 + B2 !== 90 &&
        A2 !== B2 &&
        clear(1, (a1 * sin(B1)) / sin(B1 + C1), (a2 * sin(B2)) / sin(A2)),
    );
    const [a4, b4, C4, a5, b5, c5, b6, c6, A6] = draw(
      i,
      92,
      (r) => [
        r(5, 20),
        r(5, 20),
        r(35, 125),
        r(5, 14),
        r(6, 15),
        r(8, 20),
        r(5, 20),
        r(5, 20),
        r(35, 125),
      ],
      ([a4, b4, C4, a5, b5, c5, , , A6]) =>
        a4 !== b4 &&
        C4 !== 90 &&
        A6 !== 90 &&
        a5 < b5 &&
        b5 < c5 &&
        a5 + b5 > c5 + 1 &&
        a5 * a5 + b5 * b5 !== c5 * c5 &&
        clear(1, third(a4, b4, C4), acos((a5 * a5 + b5 * b5 - c5 * c5) / (2 * a5 * b5))),
    );
    const sines: [string, Field][] = [
      [
        `B = ${B1}°, C = ${C1}°, a = ${a1}`,
        [`b in cm, ${TENTH}`, round((a1 * sin(B1)) / sin(B1 + C1), 1)],
      ],
      [
        `A = ${A2}°, B = ${B2}°, a = ${a2}`,
        [`b in cm, ${TENTH}`, round((a2 * sin(B2)) / sin(A2), 1)],
      ],
      [`A = ${A3}°, a = ${a3}, b = ${b3}`, ["", 0]],
    ];
    const cosines: [string, Field][] = [
      [`a = ${a4}, b = ${b4}, C = ${C4}°`, [`c in cm, ${TENTH}`, round(third(a4, b4, C4), 1)]],
      [
        `a = ${a5}, b = ${b5}, c = ${c5}`,
        [
          `Angle C in degrees, ${TENTH}`,
          round(acos((a5 * a5 + b5 * b5 - c5 * c5) / (2 * a5 * b5)), 1),
        ],
      ],
      [`b = ${b6}, c = ${c6}, A = ${A6}°`, ["", 0]],
    ];
    const pick = Math.floor(i / 2) % 2;
    const odd = (oddIsCosine ? cosines : sines)[pick];
    const place = (i * 3 + Math.floor(i / 4)) % 4;
    const list = (oddIsCosine ? sines : cosines).map(([t]) => t);
    list.splice(place, 0, odd[0]);
    return q(
      `Four triangles have these measures. The lengths are in cm. ${list.map((t, k) => `Triangle ${k + 1}: ${t}.`).join(" ")} The sides a, b and c are opposite angles A, B and C. For three triangles, the first step uses the same law. For one triangle, the first step uses a different law. Find this triangle and use its law. ${DEGREE_MODE}`,
      [
        [
          "Triangle with a different law",
          `Triangle ${place + 1}`,
          [1, 2, 3, 4].map((k) => `Triangle ${k}`),
        ],
        ["Law for the first step of this triangle", LAWS[oddIsCosine ? 1 : 0], LAWS],
        [`For this triangle: ${odd[1][0]}`, odd[1][1]],
      ],
      "For each triangle, look for a side and its opposite angle that you know or can find with the angle sum.",
    );
  },
  (i) => {
    const [who, from, u] = at(
      [
        ["boats", "a harbor", "km"],
        ["planes", "an airport", "miles"],
        ["hikers", "a camp", "km"],
      ],
      i,
    );
    const [p, s, C] = draw(
      i,
      93,
      (r) => [r(5, 24), r(5, 24), r(38, 130)],
      ([p, s, C]) => {
        const c = third(p, s, C);
        return p > s && C !== 90 && clear(1, c, asin((s * sin(C)) / c));
      },
    );
    const c = third(p, s, C);
    return q(
      `Two ${who} leave ${from} H on straight routes. The angle between the routes is ${C}°. One goes ${p} ${u} to point P. The other goes ${s} ${u} to point Q. Select a law and find the distance PQ. Then find angle P of triangle HPQ. ${DEGREE_MODE}`,
      [
        ...lawFields(3, 1),
        [`PQ in ${u}, ${TENTH}`, round(c, 1)],
        [`Angle P in degrees, ${TENTH}`, round(asin((s * sin(C)) / c), 1)],
      ],
      "Draw the triangle and mark the known parts. Check if you know a side and the angle opposite it.",
    );
  },
  (i) => {
    const [thing, posts] = at(
      [
        ["fire", "Two lookout towers"],
        ["ship", "Two coast stations"],
        ["balloon", "Two cameras"],
      ],
      i,
    );
    const [c, A, B] = draw(
      i,
      94,
      (r) => [r(20, 90) / 10, r(35, 112), r(35, 112)],
      ([c, A, B]) =>
        A + B < 145 &&
        A !== B &&
        A + B !== 90 &&
        A !== 90 &&
        B !== 90 &&
        clear(1, (c * sin(A)) / sin(A + B)),
    );
    return q(
      `${posts} A and B are ${c} miles apart. They see the same ${thing} at C. In triangle ABC, angle A = ${A}° and angle B = ${B}°. Select a law and find the distance from B to the ${thing}. ${DEGREE_MODE}`,
      [
        ...lawFields(1, 0),
        ["Angle C, in degrees", 180 - A - B],
        [`BC in miles, ${TENTH}`, round((c * sin(A)) / sin(A + B), 1)],
      ],
      "Draw the triangle and mark the known parts. The angle sum can give a third angle.",
    );
  },
  (i) => {
    const [place, u] = at(
      [
        ["triangular park", "km"],
        ["bicycle route", "km"],
        ["piece of land", "m"],
        ["triangular frame", "ft"],
      ],
      i,
    );
    const [a, b, c] = draw(
      i,
      95,
      (r) => [r(5, 24), r(6, 26), r(8, 40)],
      ([a, b, c]) =>
        a < b &&
        b < c &&
        a + b > c + 2 &&
        a * a + b * b !== c * c &&
        clear(1, acos((a * a + b * b - c * c) / (2 * a * b))),
    );
    const order = shuffle([a, b, c], i + 2);
    return q(
      `A ${place} has three straight sides of ${order.map((v) => `${v} ${u}`).join(", ")}. Select a law for the first step. Find the largest angle between two sides. ${DEGREE_MODE}`,
      [
        ...lawFields(0, 1),
        [`Length of the side opposite the largest angle, in ${u}`, c],
        [
          `Largest angle in degrees, ${TENTH}`,
          round(acos((a * a + b * b - c * c) / (2 * a * b)), 1),
        ],
      ],
      "Mark the known parts. Then find which side is opposite the largest angle.",
    );
  },
  (i) => {
    const [A, a, b] = draw(
      i,
      96,
      (r) => [r(35, 118), r(60, 240), r(40, 200)],
      ([A, a, b]) => {
        const B = asin((b * sin(A)) / a);
        return a > b + 5 && A !== 90 && B > 15 && 180 - A - B > 12 && clear(1, B, 180 - A - B);
      },
    );
    const B = asin((b * sin(A)) / a);
    const move = at(["A trail", "A road", "A boat route"], i);
    return q(
      `${move} goes straight from A to C, then straight from C to B, then straight back to A. AC = ${b} m and CB = ${a} m. The angle at A between the routes AC and AB is ${A}°. Select a law for the first step. Find the angles at B and C. ${DEGREE_MODE}`,
      [
        ...lawFields(2, 0),
        [`Angle B in degrees, ${TENTH}`, round(B, 1)],
        [`Angle C in degrees, ${TENTH}`, round(180 - A - B, 1)],
      ],
      "Draw triangle ABC and mark the known parts. Check which side is opposite the known angle.",
    );
  },
);

// ---------- 576: radius, diameter, circumference ----------

const PI_COUNT = "Enter only the number before π.";

const circumference = rotate(
  (i) => {
    const [thing, path, u] = at(
      [
        ["running track", "path from the center to the track", "meters"],
        ["fountain", "pipe from the center to the edge", "feet"],
        ["clock face", "hand from the center to the edge", "cm"],
        ["trampoline", "line from the center to the edge", "feet"],
      ],
      i,
    );
    const k = 11 + ((i * 17) % 60);
    return q(
      `A circular ${thing} has a circumference of ${k}π ${u}. Find its diameter. Then find the length of a straight ${path}.`,
      [
        [`Diameter, in ${u}`, k],
        [`Length of the ${path.split(" ")[0]}, in ${u}`, k / 2],
      ],
      "Write the circumference formula with the diameter. Divide the two sides by π.",
    );
  },
  (i) => {
    const r = draw(
      i,
      106,
      (r) => r(11, 195) / (i % 2 ? 10 : 2),
      (r) => r % 1 !== 0 && clear(2, 2 * Math.PI * r),
    );
    const u = at(UNITS, i);
    return q(
      `A circle has a radius of ${r} ${u}. Find its diameter and its circumference. ${KEEP}`,
      [
        [`Diameter, in ${u}`, round(2 * r, 4)],
        [`Exact circumference in ${u}, as a multiple of π. ${PI_COUNT}`, round(2 * r, 4)],
        [`Circumference in ${u}, to the nearest hundredth`, round(2 * Math.PI * r, 2)],
      ],
      "The diameter is two radii. Use the π key of your calculator for the last answer.",
    );
  },
  (i) => {
    const [a, b] = draw(
      i,
      102,
      (r) => [r(1, 15), at([3, 4, 5, 6, 8, 9], r(0, 5))],
      ([a, b]) => gcd(a, b) === 1,
    );
    const fromRadius = i % 2 === 0;
    const u = at(["inches", "ft"], i);
    return q(
      `A circle has a ${fromRadius ? "radius" : "diameter"} of ${a}/${b} ${u}. Find its ${fromRadius ? "diameter" : "radius"} and its exact circumference. ${FRACTION}`,
      [
        fromRadius
          ? [`Diameter in ${u}, as a fraction`, (2 * a) / b]
          : [`Radius in ${u}, as a fraction`, a / b / 2],
        [
          `Circumference in ${u}, as a multiple of π. ${PI_COUNT}`,
          fromRadius ? (2 * a) / b : a / b,
        ],
      ],
      "Write the relationship between the radius and the diameter. Then use the diameter in the circumference formula.",
    );
  },
  (i) => {
    const C = draw(
      i,
      103,
      (r) => r(95, 990) / 10,
      (C) => clear(2, C / Math.PI, C / Math.PI / 2),
    );
    const [thing, u] = at(
      [
        ["tree trunk", "inches"],
        ["water pipe", "cm"],
        ["drum", "inches"],
        ["pillar", "ft"],
      ],
      i,
    );
    return q(
      `You put a measuring tape around a circular ${thing}. The circumference is ${C} ${u}. Find the diameter and the radius. ${KEEP}`,
      [
        [`Diameter in ${u}, to the nearest hundredth`, round(C / Math.PI, 2)],
        [`Radius in ${u}, to the nearest hundredth`, round(C / Math.PI / 2, 2)],
      ],
      "Write C = πd with the measured value. Solve for d. Keep the unrounded diameter for the radius.",
    );
  },
  (i) => {
    const wheel = at(["bicycle", "wheelchair", "scooter", "cart"], i);
    const [d, n] = draw(
      i,
      104,
      (r) => [r(16, 80), r(3, 30) * 10],
      ([d, n]) => clear(1, Math.PI * d, (Math.PI * d * n) / 100),
    );
    return q(
      `A spoke of a ${wheel} wheel goes from the center to the outer edge. The spoke is ${d / 2} cm long. In one turn, the wheel moves a distance equal to its circumference. Find the circumference. Then find the distance for ${n} turns. ${KEEP}`,
      [
        ["Diameter, in cm", d],
        [`Circumference in cm, ${TENTH}`, round(Math.PI * d, 1)],
        [`Distance for ${n} turns in meters, ${TENTH}`, round((Math.PI * d * n) / 100, 1)],
      ],
      "The spoke is a radius. Find the circumference first. One meter is 100 cm.",
    );
  },
);

// ---------- 578: all circles are similar ----------

const CENTERS = ["PQ", "AB", "MN", "KL", "CD", "FG"];
const LETTERS = ["rs", "ab", "mn", "tu", "cd"];
const ratioText = (top: number, bottom: number) => {
  const g = gcd(top, bottom);
  return bottom === g ? `${top / g}` : `${top / g}/${bottom / g}`;
};

const similarCircles = rotate(
  (i) => {
    const [P, Q] = at(CENTERS, i);
    const [x, y, a, b, r, s] = draw(
      i,
      111,
      (r) => [r(-6, 6), r(-6, 6), r(-9, 9), r(-9, 9), r(2, 10), r(2, 12)],
      ([, , a, b, r, s]) => a !== 0 && b !== 0 && r !== s,
    );
    return q(
      `Circle ${P} has center ${P}${point([x, y])} and radius ${r}. Circle ${Q} has center ${Q}${point([x + a, y + b])} and radius ${s}. Map circle ${P} onto circle ${Q}. First translate ${P} to ${Q}. Then dilate with center ${Q}. X${point([x + r, y])} is a point on circle ${P}. ${FRACTION}`,
      [
        ["Change in x of the translation", a],
        ["Change in y of the translation", b],
        ["Scale factor of the dilation", s / r],
        ["Final x-coordinate of the image of X", x + a + s],
        ["Final y-coordinate of the image of X", y + b],
      ],
      "The translation moves one center to the other center. The scale factor compares the new radius with the old radius.",
    );
  },
  (i) => {
    const [P, Q] = at(CENTERS, i + 1);
    const [u, v] = at(LETTERS, i);
    const [m, n] = draw(
      i,
      112,
      (r) => [r(1, 9), r(1, 9)],
      ([m, n]) => m !== n && gcd(m, n) === 1,
    );
    const R = `${m === 1 ? "" : m}${u}`;
    const S = `${n === 1 ? "" : n}${v}`;
    const over = (a: string, b: string) => `${a}/${b.length > 1 ? `(${b})` : b}`;
    const reverse = i % 2 === 1;
    const [from, to, one, two] = reverse ? [Q, P, S, R] : [P, Q, R, S];
    return q(
      `Circle ${P} has radius ${R}. Circle ${Q} has radius ${S}. The letters ${u} and ${v} are any positive numbers. Complete the proof that the circles are similar. Translate ${from} to ${to}. Let X be the image of a point on circle ${from}. Then dilate with center ${to} so that circle ${from} maps onto circle ${to}.`,
      [
        choice(
          `Step 1: after the translation, the distance from ${to} to X is`,
          one,
          two,
          `${R} + ${S}`,
          over(two, one),
        ),
        choice(
          "Step 2: the scale factor of the dilation is",
          over(two, one),
          over(one, two),
          `${two} − ${one}`,
          `(${two})(${one})`,
        ),
        choice(
          `Step 3: after the dilation, the distance from ${to} to the image of X is`,
          two,
          one,
          over(two, one),
          `${R} + ${S}`,
        ),
      ],
      "A translation keeps every distance. A dilation multiplies every distance from its center by the scale factor.",
    );
  },
  (i) => {
    const [P, Q] = at(CENTERS, i + 2);
    const [r, s] = draw(
      i,
      113,
      (r) => [r(2, 15), r(2, 15)],
      ([r, s]) => Math.abs(r - s) > 1 && Math.abs(s - r) * r !== s,
    );
    const u = at(UNITS, i);
    const sizes = ["Too large", "Too small", "The correct size with the wrong center"];
    if (i % 3 === 2) {
      const gap = r * (1 + (i % 4));
      return q(
        `Circle ${P} has a radius of ${r} ${u}. Circle ${Q} has a radius of ${s} ${u}. The centers are ${gap} ${u} apart. A student wants to prove that the circles are similar. The student translates ${P} to ${Q}. Then the student dilates with center ${P} and scale factor ${ratioText(s, r)}. The final image is not circle ${Q}. Find the mistake. ${FRACTION}`,
        [
          [`Radius of the student's final image, in ${u}`, s],
          [`Distance from ${P} to the center of the final image, in ${u}`, (gap * s) / r],
          [`Compared with circle ${Q}, the student's final image is`, sizes[2], sizes],
        ],
        `The dilation multiplies each distance from ${P} by the scale factor. This includes the distance from ${P} to ${Q}.`,
      );
    }
    // Two common mistakes: the reverse factor, and the difference as a factor.
    const factor = i % 3 === 0 ? ratioText(r, s) : `${Math.abs(s - r)}`;
    const image = i % 3 === 0 ? (r * r) / s : Math.abs(s - r) * r;
    return q(
      `Circle ${P} has a radius of ${r} ${u}. Circle ${Q} has a radius of ${s} ${u}. A student wants to prove that they are similar. The student translates ${P} to ${Q}. Then the student dilates with center ${Q} and scale factor ${factor}. The image is not circle ${Q}. Find and correct the mistake. ${FRACTION}`,
      [
        [`Radius of the student's image, in ${u}`, image],
        ["Correct scale factor", s / r],
        [
          `Compared with circle ${Q}, the student's image is`,
          image > s ? "Too large" : "Too small",
          sizes,
        ],
      ],
      "Multiply the first radius by the student's scale factor. Compare the result with the second radius.",
    );
  },
  (i) => {
    const [P, Q] = at(CENTERS, i + 3);
    const [a, b, r, s] = draw(
      i,
      114,
      (r) => [r(-8, 8), r(-8, 8), r(2, 12), r(2, 12)],
      ([a, b, r, s]) => a !== 0 && b !== 0 && r !== s,
    );
    const reasons = [
      "A translation keeps every distance",
      "A dilation multiplies distances from its center by the scale factor",
      "The reverse maps take each point of the second circle back to the first circle",
      "Similar figures always have the same size",
    ];
    const asks = [
      `Each point of the first image is ${r} units from ${Q}. Which fact gives this?`,
      `Each point of the second image is ${s} units from ${Q}. Which fact gives this?`,
      `The second image has no gaps. It is all of circle ${Q}. Which fact shows this?`,
    ];
    return q(
      `Circle ${P} has radius ${r}. Circle ${Q} has radius ${s}. A proof translates circle ${P} by the vector ⟨${num(a)}, ${num(b)}⟩ to center ${Q}. Then it dilates with center ${Q} and scale factor ${ratioText(s, r)}. Find the two reverse maps. First reverse the dilation. Then reverse the translation. ${FRACTION}`,
      [
        ["Scale factor of the reverse dilation", r / s],
        ["Change in x of the reverse translation", -a],
        ["Change in y of the reverse translation", -b],
        [asks[i % 3], reasons[i % 3], reasons],
      ],
      "A reverse map undoes the first map. Find the factor that changes the second radius back to the first radius.",
    );
  },
);

// ---------- 580: central angles and arcs ----------

const ARCS = ["Minor arc", "Semicircle", "Major arc"];
const arcType = (d: number) => ARCS[d < 180 ? 0 : d === 180 ? 1 : 2];

const arcMeasures = rotate(
  (i) => {
    const x = draw(
      i,
      121,
      (r) => r(21, 159),
      (x) => x !== 90,
    );
    const [name, size] = [
      ["BC", 180 - x],
      ["ABC", 180],
      ["ACB", 360 - x],
    ][i % 3] as [string, number];
    const known =
      i % 2
        ? `Arc ACB, which goes from A through C to B, measures ${360 - x}°`
        : `Minor arc AB measures ${x}°`;
    return q(
      `In circle O, AC is a diameter. B is on one of the two semicircles from A to C. ${known}. Find the other arc measures. Then classify ${name === "BC" ? "the shorter arc BC" : `arc ${name}`}.`,
      [
        i % 2
          ? ["Shorter arc AB, in degrees", x]
          : ["Arc ACB (from A through C to B), in degrees", 360 - x],
        ["Shorter arc BC, in degrees", 180 - x],
        [`Type of arc ${name}`, arcType(size), ARCS],
      ],
      "The full circle measures 360°. The diameter divides it into two equal arcs.",
    );
  },
  (i) => {
    const type = i % 3;
    const [x, a, b, c, p, s, t] = draw(
      i,
      122,
      (r) => {
        const [x, a, b, c, p, s] = [
          r(9, 45),
          r(1, 7),
          r(1, 7),
          r(1, 7),
          r(-6, 6) * 5,
          r(-6, 6) * 5,
        ];
        return [x, a, b, c, p, s, 360 - (a + b + c) * x - p - s];
      },
      ([x, a, b, c, p, s, t]) => {
        const parts = [a * x + p, b * x + s, c * x + t];
        const top = Math.max(...parts);
        return (
          Math.abs(t) <= 40 &&
          parts.every((v) => v >= 25) &&
          new Set(parts).size === 3 &&
          (type === 0 ? top < 180 : type === 1 ? top === 180 : top > 180)
        );
      },
    );
    const parts = [a * x + p, b * x + s, c * x + t];
    const top = Math.max(...parts);
    return q(
      `Three radii OA, OB and OC divide a circle into three arcs that do not overlap. Arc AB measures ${deg(a, p)}. Arc BC measures ${deg(b, s)}. Arc CA measures ${deg(c, t)}. Find x and the measure of the largest arc. Then classify the largest arc.`,
      [
        ["x", x],
        ["Largest arc, in degrees", top],
        ["Type of the largest arc", arcType(top), ARCS],
      ],
      "The three arcs together make the full circle. Write one equation for x.",
    );
  },
  (i) => {
    const [a, b, x, c, d] = draw(
      i,
      123,
      (r) => {
        const [a, b, x, c] = [r(2, 7), r(-15, 20), r(6, 24), r(1, 8)];
        return [a, b, x, c, 180 - a * x - b - c * x];
      },
      ([a, b, x, c, d]) =>
        a !== c && Math.abs(d) <= 30 && a * x + b > 20 && c * x + d > 20 && a * x + b !== c * x + d,
    );
    const t = a * x + b;
    return q(
      `AC and BE are two diameters of circle R. The points are in the order A, B, C, E on the circle. Central angle ARB measures ${deg(a, b)}. Central angle BRC measures ${deg(c, d)}. Find x and these arc measures.`,
      [
        ["x", x],
        ["Shorter arc AB, in degrees", t],
        ["Arc from A through B and C to E, in degrees", 180 + t],
      ],
      "Angles ARB and BRC together make a straight angle, because AC is a diameter. An arc has the same measure as its central angle.",
    );
  },
  (i) => {
    const type = (i + 1) % 3;
    const [n, k] = draw(
      i,
      124,
      (r) => [at([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36], r(0, 11)), r(2, 30)],
      ([n, k]) => k < n - 1 && (type === 0 ? 2 * k < n : type === 1 ? 2 * k === n : 2 * k > n),
    );
    const [round_, part] = at(
      [
        ["pizza", "slices"],
        ["game wheel", "sections"],
        ["flower bed", "sections"],
        ["round quilt", "pieces"],
      ],
      i,
    );
    const each = 360 / n;
    return q(
      `A ${round_} is a circle. Radii divide it into ${n} equal ${part}. Look at the arc that goes around ${k} ${part} next to each other. Find the central angle of one of the ${part}. Then find the measure and the type of the arc.`,
      [
        [`Central angle of one of the ${part}, in degrees`, each],
        [`Arc for ${k} ${part}, in degrees`, each * k],
        [`Type of the arc for ${k} ${part}`, arcType(each * k), ARCS],
      ],
      "All the central angles together measure 360°. The arc has the same measure as its central angle.",
    );
  },
  (i) => {
    const [a, b, c, x, d] = draw(
      i,
      125,
      (r) => {
        const [a, b, c, x] = [r(1, 6), r(-15, 25), r(3, 12), r(8, 32)];
        return [a, b, c, x, 360 - a * x - b - c * x];
      },
      ([a, b, c, x, d]) => a < c && Math.abs(d) <= 40 && a * x + b >= 25 && a * x + b < 175,
    );
    return q(
      `Points A, B and D are on circle O. Minor arc AB measures ${deg(a, b)}. Major arc ADB measures ${deg(c, d)}. Find x, the measure of the major arc and the measure of central angle AOB.`,
      [
        ["x", x],
        ["Major arc ADB, in degrees", c * x + d],
        ["Central angle AOB, in degrees", a * x + b],
      ],
      "The minor arc and the major arc have the same endpoints. Together they make the full circle.",
    );
  },
);

// ---------- 581: arcs, chords and the center ----------

/** Half of the chord, distance from the center and radius. */
const chordParts = (i: number, salt: number) =>
  draw(
    i,
    salt,
    (r) => {
      const [a, b, c] = at(TRIPLES, r(0, TRIPLES.length - 1));
      const k = at([1, 1, 2, 0.5, 0.1], r(0, 4));
      return (r(0, 1) ? [a, b, c] : [b, a, c]).map((v) => round(v * k, 1));
    },
    ([, , c]) => c > 1.5 && c < 75,
  );
const linearPair = (
  i: number,
  salt: number,
  ok: (value: number, a: number, c: number) => boolean,
  times = 1,
) =>
  draw(
    i,
    salt,
    (r) => {
      const [a, b, c, x] = [r(1, 9), r(-15, 25), r(1, 12), r(3, 20)];
      return [a, b, c, times * (a * x + b) - c * x, x];
    },
    ([a, b, c, d, x]) =>
      times * a !== c && b !== 0 && Math.abs(d) <= 40 && d !== 0 && ok(a * x + b, a, c),
  );

const chordsAndArcs = rotate(
  (i) => {
    const [half, d, r] = chordParts(i, 131);
    const u = at(UNITS, i);
    return q(
      `A circle has a radius of ${r} ${u}. The perpendicular distance from the center to a chord is ${d} ${u}. Find half of the chord. Then find the length of the chord.`,
      [
        [`Half of the chord, in ${u}`, half],
        [`Length of the chord, in ${u}`, round(2 * half, 1)],
      ],
      "Draw the radius to one end of the chord. The perpendicular from the center divides the chord into two equal parts.",
    );
  },
  (i) => {
    const [half, d, r] = chordParts(i, 132);
    const arc = Math.round(2 * asin(half / r));
    const u = at(UNITS, i + 1);
    return q(
      `In circle P, radius PQ is perpendicular to chord RS at T. T is between P and Q. PQ = ${r} ${u} and RS = ${round(2 * half, 1)} ${u}. Minor arc RS measures about ${arc}°. Find RT, PT and TQ. Then use ${arc}° to find the measure of minor arc RQ.`,
      [
        [`RT, in ${u}`, half],
        [`PT, in ${u}`, d],
        [`TQ, in ${u}`, round(r - d, 1)],
        ["Minor arc RQ, in degrees", arc / 2],
      ],
      "A radius that is perpendicular to a chord divides the chord and its arc into two equal parts. PR is also a radius.",
    );
  },
  (i) => {
    const [a, b, c, d, x] = linearPair(i, 133, (v) => v > 24 && v < 172);
    const arc = a * x + b;
    const angle = i % 2 === 1;
    return q(
      `In one circle with center O, chords AB and CD have the same length. ${angle ? "Central angle AOB" : "Minor arc AB"} measures ${deg(a, b)}. Minor arc CD measures ${deg(c, d)}. Find x, the measure of minor arc AB and the measure of the major arc from C to D.`,
      [
        ["x", x],
        ["Minor arc AB, in degrees", arc],
        ["Major arc from C to D, in degrees", 360 - arc],
      ],
      "Equal chords in one circle have equal minor arcs. An arc has the same measure as its central angle.",
    );
  },
  (i) => {
    const u = at(UNITS, i + 2);
    if (i % 2) {
      const [a, b, c, d, x] = linearPair(i, 134, (v) => v > 4 && v < 60);
      const half = 5 + ((i * 7) % 23);
      return q(
        `In circle K, chords AB and CD are each ${2 * half} ${u} long. M is the point of AB nearest to K. N is the point of CD nearest to K. KM = (${lin(a, b)}) ${u} and KN = (${lin(c, d)}) ${u}. Find x, KM and AM.`,
        [
          ["x", x],
          [`KM, in ${u}`, a * x + b],
          [`AM, in ${u}`, half],
        ],
        "Equal chords in one circle are the same distance from the center. KM is perpendicular to AB.",
      );
    }
    const [a, b, c, d, x] = linearPair(i, 135, (v) => v > 4 && v < 60, 2);
    return q(
      `In circle K, two chords AB and CD are the same distance from the center. KM is perpendicular to AB at M. AM = (${lin(a, b)}) ${u} and CD = (${lin(c, d)}) ${u}. Find x, AM and CD.`,
      [
        ["x", x],
        [`AM, in ${u}`, a * x + b],
        [`CD, in ${u}`, 2 * (a * x + b)],
      ],
      "Chords at the same distance from the center are equal. M divides AB into two equal parts.",
    );
  },
  (i) => {
    const [p, s, r] = chordParts(i, 136);
    const above = i % 3 !== 1;
    // A floor above the center must be wide, or the space has almost no height.
    const [half, d] = above || p > s ? [p, s] : [s, p];
    const thing = at(["tunnel", "greenhouse", "pipe with a flat floor"], i);
    return q(
      `The end of a ${thing} has the shape of part of a circle. The radius of the circle is ${r} ft. The flat floor is a chord, and it is ${round(2 * half, 1)} ft wide. The center of the circle is ${above ? "above" : "below"} the floor. Find the distance from the center to the floor. Then find the height from the middle of the floor to the highest point.`,
      [
        ["Distance from the center to the floor, in ft", d],
        ["Greatest height above the floor, in ft", round(above ? r + d : r - d, 1)],
      ],
      "Draw a radius to one end of the floor. Use half of the floor. Then draw a vertical radius to the highest point.",
    );
  },
);

// ---------- 582: inscribed angles ----------

const inscribedAngles = rotate(
  (i) => {
    const arc = draw(
      i,
      141,
      (r) => r(31, 290),
      (v) => v !== 180,
    );
    const direct = i % 2 === 0;
    const fromAngle = i % 4 === 3;
    if (fromAngle)
      return q(
        `A, B and C are on a circle. Inscribed angle ABC measures ${arc / 2}°. Find its intercepted arc AC. Then find the arc from A through B to C.`,
        [
          ["Intercepted arc AC, in degrees", arc],
          ["Arc from A through B to C, in degrees", 360 - arc],
        ],
        "Find the arc inside the angle first. The vertex B is not on this arc.",
      );
    return q(
      `A, B and C are on a circle. The arc AC that ${direct ? "does not contain" : "contains"} B measures ${direct ? arc : 360 - arc}°. Find the arc that inscribed angle ABC intercepts. Then find angle ABC.`,
      [
        ["Intercepted arc, in degrees", arc],
        ["Angle ABC, in degrees", arc / 2],
      ],
      "Angle ABC has its vertex at B. The intercepted arc is inside the angle, so it does not contain B.",
    );
  },
  (i) => {
    const [a, b, c, d, x] = linearPair(i, 142, (v) => v > 15 && v < 120);
    return q(
      `A, B, C and D are on one circle. C and D are on the same side of line AB. Angles ACB and ADB intercept the same arc AB. Angle ACB measures ${deg(a, b)}. Angle ADB measures ${deg(c, d)}. Find x, angle ACB and the intercepted arc AB.`,
      [
        ["x", x],
        ["Angle ACB, in degrees", a * x + b],
        ["Intercepted arc AB, in degrees", 2 * (a * x + b)],
      ],
      "Compare two inscribed angles that intercept the same arc. Find the angle before the arc.",
    );
  },
  (i) => {
    const t = draw(
      i,
      143,
      (r) => r(35, 170),
      () => true,
    );
    return q(
      `O is the center of a circle. Points A and C are on the circle, and central angle AOC measures ${t}°. B is on the major arc AC. D is on the minor arc AC. Find inscribed angles ABC and ADC.`,
      [
        ["Angle ABC, in degrees", t / 2],
        ["Angle ADC, in degrees", 180 - t / 2],
      ],
      "Find the intercepted arc of each angle. The vertex is not on the intercepted arc. The two arcs together measure 360°.",
    );
  },
  (i) => {
    const [ab, bc] = draw(
      i,
      144,
      (r) => [r(40, 170), r(40, 170)],
      ([p, s]) => p !== s && p + s > 190 && p + s < 320,
    );
    const ca = 360 - ab - bc;
    return q(
      `Triangle ABC is inscribed in a circle. The arc AB that does not contain C measures ${ab}°. The arc BC that does not contain A measures ${bc}°. Find the three angles of the triangle.`,
      [
        ["Angle A, in degrees", bc / 2],
        ["Angle B, in degrees", ca / 2],
        ["Angle C, in degrees", ab / 2],
      ],
      "The three arcs make the full circle. Each angle intercepts the arc opposite it.",
    );
  },
  (i) => {
    const [a, b, c, d, x] = linearPair(i, 145, (v) => v > 15 && v < 140, 2);
    return q(
      `Inscribed angle PQR measures ${deg(a, b)}. Its intercepted arc PR measures ${deg(c, d)}. Find x, the angle and the arc.`,
      [
        ["x", x],
        ["Angle PQR, in degrees", a * x + b],
        ["Arc PR, in degrees", 2 * (a * x + b)],
      ],
      "Write an equation that shows how the arc compares with the inscribed angle.",
    );
  },
);

// ---------- 583: inscribed angle theorems ----------

const SEMI_REASONS = [
  "Two sides are radii, so the triangle is isosceles",
  "The angles of a triangle add to 180°",
  "The angle intercepts a semicircle of 180°",
  "The two triangles have the same area",
];
const QUAD_REASONS = [
  "The two arcs together make the full circle",
  "An inscribed angle is half of its intercepted arc",
  "Half of 360° is 180°",
  "Opposite sides of the quadrilateral are parallel",
];

const inscribedTheorems = rotate(
  (i) => {
    const a = draw(
      i,
      151,
      (r) => r(14, 76),
      (v) => v !== 45,
    );
    const asks = [
      "Why is angle OCA equal to angle OAC?",
      "Why is angle OAC + angle ACB + angle OBC = 180°?",
      "Use the inscribed angle theorem. Why is angle ACB equal to 90°?",
    ];
    return q(
      `AB is a diameter of a circle with center O. C is a different point on the circle. Radius OC is drawn. Angle OAC measures ${a}°. Complete the proof that angle ACB is a right angle.`,
      [
        ["Angle OCA, in degrees", a],
        ["Angle OCB, in degrees", 90 - a],
        ["Angle OBC, in degrees", 90 - a],
        [asks[i % 3], SEMI_REASONS[i % 3], SEMI_REASONS],
      ],
      "Compare the lengths OA, OB and OC. Look at triangles AOC and BOC first. Then look at triangle ABC.",
    );
  },
  (i) => {
    const [a, b, c, d, x] = draw(
      i,
      152,
      (r) => {
        const [a, b, c, x] = [r(1, 8), r(-15, 25), r(1, 8), r(4, 22)];
        return [a, b, c, 90 - a * x - b - c * x, x];
      },
      ([a, b, c, d, x]) => Math.abs(d) <= 30 && a * x + b > 9 && c * x + d > 9 && a * x + b !== 45,
    );
    return q(
      `AB is a diameter of a circle. C is another point on the circle. In triangle ABC, angle A measures ${deg(a, b)} and angle B measures ${deg(c, d)}. Find angle C, x and angle B.`,
      [
        ["Angle C, in degrees", 90],
        ["x", x],
        ["Angle B, in degrees", c * x + d],
      ],
      "Find the arc that angle C intercepts. Then use the sum of the angles of the triangle.",
    );
  },
  (i) => {
    const [a, b, c, d, x, B] = draw(
      i,
      153,
      (r) => {
        const [a, b, c, x] = [r(1, 9), r(-15, 30), r(1, 9), r(6, 25)];
        return [a, b, c, 180 - a * x - b - c * x, x, r(52, 128)];
      },
      ([a, b, c, d, x, B]) =>
        Math.abs(d) <= 40 && a * x + b > 40 && c * x + d > 40 && a * x + b !== 90 && B !== 90,
    );
    return q(
      `A, B, C and D are in this order on a circle. They are the vertices of quadrilateral ABCD. Angle A measures ${deg(a, b)}. Angle C measures ${deg(c, d)}. Angle B measures ${B}°. Find x, angle A and angle D.`,
      [
        ["x", x],
        ["Angle A, in degrees", a * x + b],
        ["Angle D, in degrees", 180 - B],
      ],
      "Find the pairs of opposite angles. The arcs of two opposite angles together make the full circle.",
    );
  },
  (i) => {
    const arc = draw(
      i,
      154,
      (r) => r(110, 250),
      (v) => v !== 180,
    );
    const asks = [
      "Why is arc BCD + arc BAD = 360°?",
      "Why is angle A equal to one half of arc BCD?",
      "Why do the two half arcs add to 180°?",
    ];
    const k = (i + 1) % 3;
    return q(
      `Quadrilateral ABCD is inscribed in a circle. Arc BCD goes from B through C to D and measures ${arc}°. Complete the proof that angles A and C are supplementary.`,
      [
        ["Angle A, in degrees", arc / 2],
        ["Arc BAD (from B through A to D), in degrees", 360 - arc],
        ["Angle C, in degrees", 180 - arc / 2],
        [asks[k], QUAD_REASONS[k], QUAD_REASONS],
      ],
      "Vertex A is not on arc BCD, so angle A intercepts this arc. Find the arc that angle C intercepts.",
    );
  },
  (i) => {
    const pass = i % 2 === 0;
    const [J, L] = draw(
      i,
      155,
      (r) => {
        const J = r(18, 72);
        return [J, pass ? 90 - J : 90 - J + at([-4, -2, -1, 1, 2, 3], r(0, 5))];
      },
      ([J, L]) => J !== L,
    );
    const K = 180 - J - L;
    return q(
      `Points J, K and L are on a circle. In triangle JKL, angle J measures ${J}° and angle L measures ${L}°. Find angle K and the arc that it intercepts. Then decide if segment JL is a diameter.`,
      [
        ["Angle K, in degrees", K],
        ["Arc JL that does not contain K, in degrees", 2 * K],
        yes("Is JL a diameter?", pass),
      ],
      "Use the angle sum of the triangle. A diameter divides the circle into two equal arcs.",
    );
  },
);

// ---------- 584: tangent angles and perimeters ----------

const tangentProblems = rotate(
  (i) => {
    const t = 62 + ((i * 37 + 5) % 107);
    const direct = i % 2 === 0;
    return q(
      `O is the center of a circle. PA and PB are tangent to the circle at A and B. ${direct ? `Angle AOB measures ${t}°` : `Angle APB measures ${180 - t}°`}. Find these angles.`,
      [
        ["Angle OAP, in degrees", 90],
        direct ? ["Angle APB, in degrees", 180 - t] : ["Angle AOB, in degrees", t],
        ["Angle APO, in degrees", (180 - t) / 2],
      ],
      "A radius to a point of tangency is perpendicular to the tangent. Use the angle sum of quadrilateral PAOB.",
    );
  },
  (i) => {
    const [a, b, c, d, x] = linearPair(i, 162, (v) => v > 7 && v < 60);
    const r = 3 + ((i * 5) % 17);
    const u = at(UNITS, i);
    return q(
      `PA and PB are tangent segments from point P to a circle with center O. A and B are on the circle. PA = (${lin(a, b)}) ${u}, PB = (${lin(c, d)}) ${u} and OA = ${r} ${u}. Find x, PA and the perimeter of quadrilateral PAOB.`,
      [
        ["x", x],
        [`PA, in ${u}`, a * x + b],
        [`Perimeter of PAOB, in ${u}`, 2 * (a * x + b + r)],
      ],
      "Tangent segments from the same point outside the circle are equal. OA and OB are both radii.",
    );
  },
  (i) => {
    const [p, s, t] = draw(
      i,
      163,
      (r) => [r(3, 25), r(3, 25), r(3, 25)],
      ([p, s, t]) => p !== s && s !== t && p !== t,
    );
    const thing = at(["A round gem", "A clock face", "A circular pool", "A round window"], i);
    const u = at(["mm", "cm", "ft", "inches"], i);
    return q(
      `${thing} fits in triangle ABC. The circle touches AB at D, BC at E and CA at F. AD = ${p} ${u}, BE = ${s} ${u} and AC = ${p + t} ${u}. Find CF, BC and the perimeter of the triangle.`,
      [
        [`CF, in ${u}`, t],
        [`BC, in ${u}`, s + t],
        [`Perimeter, in ${u}`, 2 * (p + s + t)],
      ],
      "Each vertex has two equal tangent segments. Mark AF, BD and CE on your figure.",
    );
  },
  (i) => {
    const [w, x, y, z] = draw(
      i,
      164,
      (r) => [r(2, 18), r(2, 18), r(2, 18), r(2, 18)],
      ([w, x, y, z]) => new Set([w, x, y, z]).size === 4 && x + z !== w + y,
    );
    const u = at(UNITS, i + 2);
    return q(
      `Each side of quadrilateral ABCD is tangent to the same circle, and the circle is inside the quadrilateral. The tangent segment from A to the circle is ${w} ${u} long. AB = ${w + x} ${u}, BC = ${x + y} ${u} and CD = ${y + z} ${u}. Find the tangent segment from D, side DA and the perimeter.`,
      [
        [`Tangent segment from D, in ${u}`, z],
        [`DA, in ${u}`, z + w],
        [`Perimeter, in ${u}`, 2 * (w + x + y + z)],
      ],
      "Go around the quadrilateral. Each side is the sum of two tangent segments. The two segments at one vertex are equal.",
    );
  },
  (i) => {
    if (i % 2) {
      const f = 12 + ((i * 23) % 67);
      return q(
        `PT is tangent to circle O at T. Line PO crosses the circle first at Q. Angle TPO measures ${f}°. Find angle OTP, angle TOP and the measure of minor arc TQ.`,
        [
          ["Angle OTP, in degrees", 90],
          ["Angle TOP, in degrees", 90 - f],
          ["Minor arc TQ, in degrees", 90 - f],
        ],
        "Find the angle between the tangent and radius OT. Then use the angle sum of triangle OTP.",
      );
    }
    const [r, t, h] = draw(
      i,
      166,
      (r) => {
        const [a, b, c] = at(TRIPLES, i / 2);
        return r(0, 1) ? [a, b, c] : [b, a, c];
      },
      () => true,
    );
    const u = at(UNITS, i / 2);
    return q(
      `PT is tangent to circle O at T. The radius is ${r} ${u}. Segment PO crosses the circle at Q, and PQ = ${h - r} ${u}. Find PO. Then find the length of the tangent segment PT.`,
      [
        [`PO, in ${u}`, h],
        [`PT, in ${u}`, t],
      ],
      "OQ and OT are radii. Triangle OTP has a right angle at the point of tangency.",
    );
  },
);

// ---------- 585: common tangents and the tangent test ----------

const PLACES = [
  "One circle is inside the other, with no common points",
  "They touch at one point, with one circle inside the other",
  "They cross at two points",
  "They touch at one point, with neither circle inside the other",
  "They are separate, with neither circle inside the other",
];
const twoRadii = (i: number, salt: number) =>
  draw(
    i,
    salt,
    (r) => [r(5, 18), r(2, 12)],
    ([R, r]) => R - r >= 3,
  );
/** A center distance that gives n common tangents. */
const distanceFor = (n: number, R: number, r: number, k: number) =>
  [R - r - 1 - (k % 2), R - r, R - r + 1 + (k % (2 * r - 1)), R + r, R + r + 1 + (k % 6)][n];
const nearTriple = (i: number, salt: number, pass: boolean) =>
  draw(
    i,
    salt,
    (r) => {
      const [a, b, c] = at(TRIPLES, i + salt);
      const [p, s] = r(0, 1) ? [a, b] : [b, a];
      return [p, s, pass ? c : c + at([-1, 1], r(0, 1))];
    },
    ([p, s, h]) => h > p && h > s && h < p + s,
  );

const commonTangents = rotate(
  (i) => {
    const n = (i * 3) % 5;
    const [R, r] = twoRadii(i, 171);
    const d = distanceFor(n, R, r, i * 3 + 1);
    const u = at(UNITS, i);
    return q(
      `Two circles have radii of ${i % 2 ? r : R} ${u} and ${i % 2 ? R : r} ${u}. Their centers are ${d} ${u} apart. Describe the position of the circles. Then find the number of common tangent lines.`,
      [
        [`Sum of the radii, in ${u}`, R + r],
        ["Position of the circles", PLACES[n], PLACES],
        ["Number of common tangents", n],
      ],
      "Compare the distance between the centers with the sum and with the difference of the radii.",
    );
  },
  (i) => {
    const pass = i % 2 === 0;
    const [r, t, h] = nearTriple(i, 178, pass);
    const u = at(UNITS, i + 1);
    return q(
      `O is the center of a circle. T is on the circle and P is outside it. OT = ${r} ${u}, TP = ${t} ${u} and OP = ${h} ${u}. Decide if segment PT is tangent to the circle at T.`,
      [["OT² + TP²", r * r + t * t], ["OP²", h * h], yes("Is PT tangent at T?", pass)],
      "PT is tangent only if it is perpendicular to OT. Test the angle at T with the three lengths.",
    );
  },
  (i) => {
    const [R, r] = twoRadii(i, 176);
    const u = at(UNITS, i + 2);
    return q(
      `Two circles have radii of ${R} ${u} and ${r} ${u}. The distance d between their centers can change. Find the values of d for each number of common tangents.`,
      [
        [`d for exactly three common tangents, in ${u}`, R + r],
        [`d for exactly one common tangent, in ${u}`, R - r],
        ["Number of whole-number values of d that give exactly two common tangents", 2 * r - 1],
      ],
      "Draw the circles when they touch from outside. Then draw them when they touch from inside. The circles cross for the distances between these two values.",
    );
  },
  (i) => {
    const pass = i % 2 === 1;
    const [r, t, h] = nearTriple(i, 174, pass);
    const [thing, line] = at(
      [
        ["round pond", "path"],
        ["circular plate", "metal bar"],
        ["round table", "string"],
      ],
      i,
    );
    const u = at(["m", "cm", "inches"], i);
    return q(
      `A ${thing} has center O and a radius of ${r} ${u}. A straight ${line} goes from P to the point T on the edge. TP = ${t} ${u}. Segment PO crosses the edge at Q, and PQ = ${h - r} ${u}. Decide if the ${line} is tangent to the circle at T.`,
      [
        [`OP, in ${u}`, h],
        ["Sum of the squares of OT and TP", r * r + t * t],
        yes(`Is the ${line} tangent at T?`, pass),
      ],
      "OQ is a radius, so you can find OP. Then test triangle OTP for a right angle at T.",
    );
  },
  (i) => {
    const [R, r] = twoRadii(i, 175);
    const code = (i * 47 + 38) % 125;
    const counts = [code % 5, Math.floor(code / 5) % 5, Math.floor(code / 25)];
    const ds = counts.map((n, k) => distanceFor(n, R, r, i + 2 * k));
    const u = at(UNITS, i + 3);
    return q(
      `A drawing program shows two circles with radii of ${R} ${u} and ${r} ${u}. You move one circle. The distance between the centers is ${ds[0]} ${u} in picture 1, ${ds[1]} ${u} in picture 2 and ${ds[2]} ${u} in picture 3. Find the number of common tangent lines in each picture.`,
      counts.map((n, k): Field => [`Number of common tangents in picture ${k + 1}`, n]),
      "Find the sum and the difference of the radii first. Compare each distance with these two numbers.",
    );
  },
);

const skill = (id: string, make: SkillQuestions["make"]): SkillQuestions => ({
  id: `math.us-hs.skill.${id}`,
  make,
});

export const b46: SkillQuestions[] = [
  skill("find-unknown-side-lengths-in-right-triangles-using-geometric", geometricMean),
  skill("classify-triangles-as-acute-right-or-obtuse-using-the-conver", classifyTriangles),
  skill("find-the-midpoint-of-a-segment-in-three-dimensional-space-an", spaceMidpoint),
  skill("graph-a-rectangular-solid-and-find-the-distance-between-two", spaceDistance),
  skill("apply-special-right-triangle-ratios-to-solve-real-world-prob", specialContext),
  skill("solve-problems-involving-angles-of-elevation-and-depression", elevation),
  skill(
    "use-trigonometry-to-find-areas-of-triangles-and-solve-indire",
    rotate(...only(trigArea, 5, 0, 1, 3, 4)),
  ),
  skill("find-a-height-from-two-angles-of-elevation", rotate(...only(trigArea, 5, 2))),
  skill("apply-the-law-of-sines-to-find-missing-sides-and-angles-in-o", lawOfSines),
  skill("determine-whether-a-triangle-has-no-solution-one-solution-or", ambiguous),
  skill("determine-whether-to-use-law-of-sines-or-law-of-cosines-and", selectLaw),
  skill("find-radius-diameter-and-circumference-given-any-one-of-thes", circumference),
  skill("prove-that-all-circles-are-similar", similarCircles),
  skill("find-central-angle-measures-and-arc-measures-in-degrees-clas", arcMeasures),
  skill("use-relationships-among-arcs-chords-and-central-angles-apply", chordsAndArcs),
  skill("find-the-measure-of-inscribed-angles-and-their-intercepted-a", inscribedAngles),
  skill("prove-theorems-about-inscribed-angles-and-apply-properties-o", inscribedTheorems),
  skill(
    "find-angle-measures-involving-tangents-find-perimeters-of-po",
    rotate(...only(tangentProblems, 5, 1, 2, 3)),
  ),
  skill(
    "use-the-right-angle-between-a-tangent-and-a-radius",
    rotate(...only(tangentProblems, 5, 0, 4)),
  ),
  skill(
    "identify-the-number-of-common-tangents-to-pairs-of-circles-d",
    rotate(...only(commonTangents, 5, 0, 2, 4)),
  ),
  skill("test-if-a-segment-is-tangent-to-a-circle", rotate(...only(commonTangents, 5, 1, 3))),
];
