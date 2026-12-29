import { choice, q, round, yes } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;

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
const point = (x: number, y: number) => `(${num(x)}, ${num(y)})`;
const tenth = (x: number) => round(x, 1);
/** A variable minus a number, such as x − 3 or x + 2. */
const minus = (v: string, h: number) => (h === 0 ? v : `${v} ${h > 0 ? "−" : "+"} ${Math.abs(h)}`);
const square = (v: string, h: number) => (h === 0 ? `${v}²` : `(${minus(v, h)})²`);
const linear = (a: number, b: number) => `${a}x ${b < 0 ? "−" : "+"} ${Math.abs(b)}`;
const circle = (h: number, k: number, r: number) =>
  `${square("x", h)} + ${square("y", k)} = ${r * r}`;
/** The parabola (u − a)² = m(v − b). */
const parabolaText = (u: string, a: number, m: number, v: string, b: number) =>
  `${square(u, a)} = ${num(m)}${b === 0 ? v : `(${minus(v, b)})`}`;
const EXACT_LAST = "Do not round before the last step.";

// ---------- 586: unknown arcs and angles ----------

const tangentScenes = [
  (a: number) =>
    `Two lines from a satellite are tangent to Earth. The angle between them is ${a}°. Use a circle as a model of Earth.`,
  (a: number) =>
    `A camera is on the ground near a round fountain. Its two outer lines of sight are tangent to the fountain. The angle between them is ${a}°.`,
  (a: number) =>
    `Two straight paths meet at a gate. Each path is tangent to a round lake. The angle between the paths is ${a}°.`,
  (a: number) =>
    `A belt goes around a wheel. The two straight parts of the belt are tangent to the wheel. They meet at a point outside the wheel at an angle of ${a}°.`,
  (a: number) =>
    `A round sign hangs on two straight cables. Each cable is tangent to the sign. The cables meet above the sign at an angle of ${a}°.`,
];
const tangentAngles = [36, 50, 28, 74, 62, 15, 88, 41, 97, 54];
/** [angle at P, known arc, whether the known arc is the far arc]. */
const outsideArcs: [number, number, boolean][] = [
  [35, 140, true],
  [30, 22, false],
  [42, 131, true],
  [25, 48, false],
  [58, 170, true],
  [33, 61, false],
  [47, 152, true],
  [21, 75, false],
  [64, 175, true],
  [39, 44, false],
];
const insideArcs = [
  [80, 100],
  [65, 74],
  [112, 131],
  [48, 59],
  [95, 88],
  [73, 102],
  [126, 140],
  [54, 37],
  [87, 95],
  [101, 118],
];
/** [x, a, b, c, d] for the arcs ax + b and cx + d. */
const insideAlgebra = [
  [12, 5, 20, 3, 4],
  [9, 7, 5, 4, 10],
  [15, 6, -8, 2, 20],
  [20, 4, 15, 3, -7],
  [11, 8, -6, 5, 3],
  [14, 3, 25, 7, -9],
  [8, 9, 12, 6, 8],
  [18, 5, -10, 4, 14],
  [25, 2, 30, 3, 15],
  [16, 7, 4, 2, 18],
];
const outsideAlgebra = [
  [10, 15, 6, 4, 10],
  [12, 11, -4, 3, 8],
  [15, 9, 5, 2, 14],
  [20, 7, -10, 3, 4],
  [14, 10, 12, 5, -6],
  [9, 17, -3, 6, 4],
  [16, 8, 10, 3, 6],
  [11, 13, 7, 4, -2],
  [18, 9, -12, 2, 20],
  [13, 12, 4, 5, 5],
];
const triangleAngles = [
  [50, 60],
  [40, 75],
  [38, 92],
  [55, 64],
  [70, 47],
  [34, 110],
  [82, 56],
  [45, 66],
  [58, 73],
  [29, 87],
];
const arcEquation = (angle: number, known: number, kind: "sum" | "known − x" | "x − known") => {
  const all = {
    sum: `${angle} = (${known} + x)/2`,
    "known − x": `${angle} = (${known} − x)/2`,
    "x − known": `${angle} = (x − ${known})/2`,
  };
  return choice(
    "Equation for x",
    all[kind],
    ...Object.values(all).filter((s) => s !== all[kind]),
    `${angle} = ${known} + x`,
  );
};

const unknownArcs = rotate(
  (i) => {
    const a = at(tangentAngles, i);
    return q(
      `${at(tangentScenes, i)(a)} The points of tangency divide the circle into a near arc and a far arc. Find the measure of each arc.`,
      [
        ["Near arc, in degrees", 180 - a],
        ["Far arc, in degrees", 180 + a],
      ],
      "The two arcs make a full circle. The angle is half the difference of the two arcs. Write two equations.",
    );
  },
  (i) => {
    const [a, known, far] = at(outsideArcs, i);
    return q(
      `${i % 4 < 2 ? "Two secants" : "A tangent and a secant"} meet at a point P outside a circle. The angle at P is ${a}°. The ${far ? "far" : "near"} arc between the two lines measures ${known}°. The ${far ? "near" : "far"} arc between the two lines measures x°. Choose the equation. Then find x.`,
      [
        arcEquation(a, known, far ? "known − x" : "x − known"),
        ["x", far ? known - 2 * a : known + 2 * a],
      ],
      "Find where the vertex of the angle is. The position of the vertex tells you to add or to subtract the arcs.",
    );
  },
  (i) => {
    const [a, arc] = at(insideArcs, i);
    return q(
      `Chords AB and CD cross at E inside a circle. Angle AEC is ${a}°. Arc AC measures ${arc}°. It is the arc inside angle AEC. Arc BD measures x°. It is the arc inside the vertical angle BED. Choose the equation. Then find x and the total of the other two arcs.`,
      [
        arcEquation(a, arc, "sum"),
        ["x", 2 * a - arc],
        ["Total of arcs AD and CB, in degrees", 360 - 2 * a],
      ],
      "The vertex is inside the circle. Use the arc of the angle and the arc of its vertical angle.",
    );
  },
  (i) => {
    const [x, a, b, c, d] = at(insideAlgebra, i);
    const [p, r] = [a * x + b, c * x + d];
    return q(
      `Two chords cross inside a circle. One of the angles measures ${(p + r) / 2}°. The arc of this angle measures (${linear(a, b)})°. The arc of its vertical angle measures (${linear(c, d)})°. Find x and the two arcs.`,
      [
        ["x", x],
        ["Arc of the angle, in degrees", p],
        ["Arc of the vertical angle, in degrees", r],
      ],
      "Write the angle as half the sum of the two arcs. Combine like terms before you solve.",
    );
  },
  (i) => {
    const [x, a, b, c, d] = at(outsideAlgebra, i);
    const [far, near] = [a * x + b, c * x + d];
    return q(
      `${i % 2 ? "Two secants" : "A tangent and a secant"} meet outside a circle at an angle of ${(far - near) / 2}°. The far arc between the lines measures (${linear(a, b)})°. The near arc measures (${linear(c, d)})°. Find x and the two arcs.`,
      [
        ["x", x],
        ["Far arc, in degrees", far],
        ["Near arc, in degrees", near],
      ],
      "Write the angle as half the difference of the two arcs. Use parentheses when you subtract the near arc.",
    );
  },
  (i) => {
    const [a, b] = at(triangleAngles, i);
    return q(
      `A circle inside triangle ABC is tangent to the three sides. It touches AB at D, BC at E and CA at F. Angle A is ${a}° and angle B is ${b}°. The points D, E and F divide the circle into three arcs. Find the measure of each arc.`,
      [
        ["Arc FD, the arc nearest to A, in degrees", 180 - a],
        ["Arc DE, the arc nearest to B, in degrees", 180 - b],
        ["Arc EF, the arc nearest to C, in degrees", a + b],
      ],
      "The two sides at each vertex are tangents from one point. Compare the near arc and the far arc for that angle.",
    );
  },
);

// ---------- 587: angles from arcs ----------

const crossingArcs = [
  [100, 60],
  [72, 38],
  [125, 91],
  [54, 83],
  [140, 46],
  [67, 67],
  [98, 131],
  [35, 88],
  [116, 74],
  [81, 29],
  [150, 77],
  [43, 106],
];
const triangleArcs = [
  [100, 120],
  [84, 146],
  [130, 72],
  [66, 158],
  [95, 115],
  [142, 98],
  [58, 124],
  [110, 134],
  [76, 90],
  [128, 104],
  [48, 170],
  [92, 138],
];
/** [near arc, far arc] for two secants. */
const secantArcs = [
  [50, 150],
  [32, 118],
  [41, 97],
  [64, 170],
  [28, 86],
  [55, 141],
  [70, 132],
  [36, 160],
  [47, 115],
  [62, 144],
  [25, 109],
  [58, 176],
];
/** [arc TQ, arc QR] for a tangent at T and a secant through Q and R. */
const tangentSecant = [
  [50, 160],
  [44, 130],
  [68, 142],
  [36, 178],
  [72, 125],
  [58, 164],
  [40, 151],
  [81, 119],
  [63, 137],
  [29, 170],
  [76, 156],
  [52, 111],
];
const tangencyArcs = [110, 128, 96, 143, 75, 152, 118, 134, 87, 161, 102, 139];

const circleAngles = rotate(
  (i) => {
    const [a, b] = at(crossingArcs, i).map((arc) => arc + 3 * Math.floor(i / 12));
    return q(
      `Chords AB and CD cross at E inside a circle. Arc AC measures ${a}°. Arc BD measures ${b}°. These arcs are inside the vertical angles AEC and BED. Find angle AEC and angle AED.`,
      [
        ["Angle AEC, in degrees", (a + b) / 2],
        ["Angle AED, in degrees", 180 - (a + b) / 2],
      ],
      "The vertex E is inside the circle. Use both arcs for angle AEC. Then use a straight line.",
    );
  },
  (i) => {
    const [a, b] = at(triangleArcs, i);
    return q(
      `Points A, B and C divide a circle into three arcs that do not overlap. Arc AB measures ${a}° and arc BC measures ${b}°. Draw the chords AB, BC and CA. Find the third arc and two angles.`,
      [
        ["Arc CA, in degrees", 360 - a - b],
        ["Angle ABC, in degrees", (360 - a - b) / 2],
        ["Angle ACB, in degrees", a / 2],
      ],
      "Each vertex is on the circle. For each angle, find the arc opposite the vertex.",
    );
  },
  (i) => {
    const [near, far] = at(secantArcs, i).map((arc) => arc + 3 * Math.floor(i / 12));
    return q(
      `A secant from a point P outside a circle meets the circle at A and then at B. Another secant from P meets the circle at C and then at D. The near arc AC measures ${near}°. The far arc BD measures ${far}°. The chords AD and BC cross at E inside the circle. Find angle P and angle AEC.`,
      [
        ["Angle P, in degrees", (far - near) / 2],
        ["Angle AEC, in degrees", (far + near) / 2],
      ],
      "Both angles use the same two arcs. Decide where each vertex is before you choose a rule.",
    );
  },
  (i) => {
    const [tq, qr] = at(tangentSecant, i).map((arc) => arc + 3 * Math.floor(i / 12));
    const tr = 360 - tq - qr;
    return q(
      `Line PT is tangent to a circle at T. A secant from P meets the circle at Q and then at R. The points T, Q and R divide the circle into three arcs. Arc TQ measures ${tq}° and arc QR measures ${qr}°. Find arc RT, which is the far arc between the lines. Then find angle P.`,
      [
        ["Arc RT, in degrees", tr],
        ["Angle P, in degrees", (tr - tq) / 2],
      ],
      "Find the third arc from the full circle. P is outside the circle. Use only the two arcs between the lines.",
    );
  },
  (i) => {
    const minor = at(tangencyArcs, i) + Math.floor(i / 12);
    const given = i % 2 ? 360 - minor : minor;
    return q(
      `Two tangents to a circle meet at a point P outside the circle. They touch the circle at A and B. The ${i % 2 ? "larger" : "smaller"} arc between A and B measures ${given}°. Find the other arc and angle P.`,
      [
        ["Other arc between A and B, in degrees", 360 - given],
        ["Angle P, in degrees", 180 - minor],
      ],
      "The two arcs make a full circle. Then use half the difference of the arcs.",
    );
  },
);

// ---------- 588: circumcircle ----------

/** [x and y of A, change in x to B, change in y to C, diameter]. The angle at A is a right angle. */
const rightTriangles = [
  [1, 2, 6, 8, 10],
  [0, 0, 8, 15, 17],
  [-3, 1, 10, 24, 26],
  [4, -2, -12, 16, 20],
  [2, 5, 12, -5, 13],
  [-6, -4, 24, 7, 25],
  [5, 3, -9, 12, 15],
  [-8, 6, 16, -30, 34],
  [0, -7, 20, 21, 29],
  [7, 1, -15, -20, 25],
  [-2, 4, 8, -6, 10],
  [3, -5, 24, 10, 26],
];
/** [center h, k, half of AB, height of AB over the center, x and y of C from the center, radius]. */
const centerCases = [
  [1, 2, 3, -4, 0, 5, 5],
  [-2, 1, 4, 3, 0, 5, 5],
  [3, -1, 5, 0, 3, 4, 5],
  [2, 3, 4, -3, -3, 4, 5],
  [-1, -2, 8, 6, -6, 8, 10],
  [4, 0, 13, 0, 5, 12, 13],
  [-3, 2, 12, -5, -5, 12, 13],
  [0, -4, 12, 5, 5, 12, 13],
  [1, 5, 10, 0, -6, 8, 10],
  [5, 1, 8, -6, 0, 10, 10],
  [-4, 3, 3, 4, 0, 5, 5],
  [2, -3, 5, 0, -4, 3, 5],
];
/** [half of AB, distance from AB to each crossing point, compass opening]. */
const arcTriples = [
  [3, 4, 5],
  [4, 3, 5],
  [5, 12, 13],
  [12, 5, 13],
  [6, 8, 10],
  [8, 6, 10],
  [8, 15, 17],
  [15, 8, 17],
  [9, 12, 15],
  [12, 9, 15],
  [7, 24, 25],
  [24, 7, 25],
];
const arcStarts = [
  [-2, 1, 6],
  [1, -3, 10],
  [-4, 2, -8],
  [0, 5, 14],
  [3, -1, -4],
  [-6, 4, 12],
  [2, 0, 18],
  [-5, -2, -10],
  [1, 3, 8],
  [-3, 6, 16],
  [4, -4, 20],
  [-1, 7, -6],
];
const THROUGH = [
  "It goes through A, B and C",
  "It goes through A and B, but not C",
  "It goes through A and C, but not B",
  "It goes through A, but not B or C",
];
/** The place of A, B and C, measured from the chosen center P. */
const checkedCircles = [
  [3, 4, -4, 3, 0, -5],
  [4, 3, -3, 4, 2, -5],
  [0, 5, 4, -2, -3, -4],
  [5, 0, -2, 5, -4, -2],
  [7, 4, -8, 1, -6, -5],
  [8, 1, -5, 6, -4, -7],
  [1, 8, -7, 4, 8, -1],
  [-1, 8, 6, -5, -7, -3],
  [7, 1, 4, -6, -5, -5],
  [-7, 1, 4, 6, 5, -4],
  [5, 5, -1, 7, 7, -1],
  [1, 7, -5, 5, 6, -4],
];
const checkedCenters = [
  [2, 1],
  [-1, 3],
  [4, -2],
  [0, 2],
  [3, 3],
  [-2, -1],
  [1, -4],
  [5, 0],
  [-3, 2],
  [2, -5],
  [-4, 1],
  [0, -3],
];
const CIRCUMCIRCLE_STEPS = [
  "Draw equal arcs from the two ends of a side, for two sides",
  "Join the two crossing points of the arcs, for each of the two sides",
  "Mark the point O where the two perpendicular bisectors meet",
  "Set the compass from O to a vertex and draw the circle",
];
/** Incorrect versions of each step. The other correct steps are in the prompt, so they are not options. */
const CIRCUMCIRCLE_ERRORS = [
  [
    "Draw equal arcs from the two ends of a side, for one side only",
    "Draw an arc across the two sides of an angle, for two angles",
    "Draw a line from a vertex to the middle of the opposite side, for two vertices",
  ],
  [
    "Join a crossing point of the arcs to the opposite vertex, for each of the two sides",
    "Join a crossing point of the arcs to one end of the side, for each of the two sides",
    "Draw a parallel line through one crossing point of the arcs, for each of the two sides",
  ],
  [
    "Mark the point O where the bisectors of two angles meet",
    "Mark the point O where the two arcs of one side cross",
    "Mark the point O where two lines from the vertices to the middle of the sides meet",
  ],
  [
    "Set the compass from O to the nearest side and draw the circle",
    "Set the compass from O to the midpoint of AB and draw the circle",
    "Set the compass to half of AB and draw the circle with center O",
  ],
];
const stepList = (steps: string[], missing: number) =>
  steps.map((s, k) => `Step ${k + 1}: ${k === missing ? "?" : s}.`).join(" ");
const MISSING_ORDER = [2, 0, 3, 1, 0, 2, 1, 3, 3, 1, 2, 0];

const circumcircle = rotate(
  (i) => {
    const [x, y, dx, dy, d] = at(rightTriangles, i);
    return q(
      `Plot A${point(x, y)}, B${point(x + dx, y)} and C${point(x, y + dy)}. Construct the circle through the three vertices. Draw the perpendicular bisectors of AB and AC first. Give the lines and the radius of the circle.`,
      [
        ["Perpendicular bisector of AB: x =", x + dx / 2],
        ["Perpendicular bisector of AC: y =", y + dy / 2],
        ["Radius of the circle", d / 2],
      ],
      "Each perpendicular bisector goes through the midpoint of its side. The center is on both lines. The radius goes from the center to a vertex.",
    );
  },
  (i) => {
    const [h, k, a, b, u, v, r] = at(centerCases, i);
    const place = b === 0 ? "On a side" : b < 0 ? "Inside the triangle" : "Outside the triangle";
    // Odd cases have a vertical side AB. Exchange the two coordinates.
    const p = (x: number, y: number) => (i % 2 ? point(k + y, h + x) : point(h + x, k + y));
    return q(
      `Plot A${p(-a, b)}, B${p(a, b)} and C${p(u, v)}. Construct the circle that goes through the three vertices. Find its center O and its radius. Then describe the position of O.`,
      [
        ["Center O: x-coordinate", i % 2 ? k : h],
        ["Center O: y-coordinate", i % 2 ? h : k],
        ["Radius", r],
        ["Position of O", place, ["Inside the triangle", "On a side", "Outside the triangle"]],
      ],
      "Start with the perpendicular bisector of AB. Then use a second side. O has the same distance from the three vertices.",
    );
  },
  (i) => {
    const [a, b, r] = at(arcTriples, i);
    const [x, y, up] = at(arcStarts, i);
    return q(
      `Triangle ABC has vertices A${point(x, y)}, B${point(x + 2 * a, y)} and C${point(x, y + up)}. You construct its circumcircle. You draw an arc with center A and an arc with center B. The compass opening is ${r} units for both arcs. Find the two points where the arcs cross. The line through these points is the perpendicular bisector of AB. Then find the y-coordinate of the center of the circumcircle.`,
      [
        ["x-coordinate of the two crossing points", x + a],
        ["Lower crossing point: y-coordinate", y - b],
        ["Upper crossing point: y-coordinate", y + b],
        ["Center of the circumcircle: y-coordinate", y + up / 2],
      ],
      "Each crossing point has the same distance from A and B. Use half of AB and the compass opening in a right triangle. For the center, use side AC.",
    );
  },
  (i) => {
    const [h, k] = at(checkedCenters, i);
    const v = at(checkedCircles, i);
    const [a, b, c] = [0, 2, 4].map((j) => v[j] ** 2 + v[j + 1] ** 2);
    const result = THROUGH[b === a ? (c === a ? 0 : 1) : c === a ? 2 : 3];
    const p = (j: number) => point(h + v[j], k + v[j + 1]);
    return q(
      `A student constructs the circumcircle of the triangle A${p(0)}, B${p(2)}, C${p(4)}. The student puts the center at P${point(h, k)} and draws a circle with radius PA. Find the square of each distance. Then check the circle.`,
      [
        ["PA²", a],
        ["PB²", b],
        ["PC²", c],
        ["Result", result, THROUGH],
      ],
      "Square the change in x and the change in y. Add them. A vertex is on the circle when its distance from P is the radius.",
    );
  },
  (i) => {
    const [x, y, dx, dy, d] = at(rightTriangles, i + 5);
    const missing = at(MISSING_ORDER, i);
    const [bx, cy] = [y - dy, x - dx];
    return q(
      `You construct the circumcircle of the triangle A${point(y, x)}, B${point(bx, x)}, C${point(y, cy)} with a compass and a straightedge. One step is missing. ${stepList(CIRCUMCIRCLE_STEPS, missing)} Choose the missing step. Then find the compass openings.`,
      [
        choice("Missing step", CIRCUMCIRCLE_STEPS[missing], ...CIRCUMCIRCLE_ERRORS[missing]),
        ["For the arcs on side AB, the opening must be more than this number", Math.abs(dy) / 2],
        ["Compass opening for the final circle", d / 2],
      ],
      "Think about what each step gives to the next step. Two equal arcs cross only if the opening is more than half of the side.",
    );
  },
);

// ---------- 589: incircle ----------

/** [leg, leg, hypotenuse, inradius]. */
const incircleTriples = [
  [6, 8, 10, 2],
  [12, 5, 13, 2],
  [3, 4, 5, 1],
  [9, 12, 15, 3],
  [15, 8, 17, 3],
  [16, 12, 20, 4],
  [24, 7, 25, 3],
  [20, 21, 29, 6],
  [15, 20, 25, 5],
  [10, 24, 26, 4],
  [40, 9, 41, 4],
  [12, 35, 37, 5],
];
const cornerSigns = [
  [0, 0, 1, 1],
  [2, 1, 1, 1],
  [5, 3, -1, 1],
  [-1, 2, 1, -1],
  [4, -2, 1, 1],
  [6, 5, -1, -1],
  [-3, 1, 1, 1],
  [1, -4, 1, 1],
  [-2, 7, 1, -1],
  [8, 0, -1, 1],
  [-5, -1, 1, 1],
  [3, 6, -1, -1],
];
/** [AB, BC, CA, inradius, x and y of A]. */
const generalTriangles = [
  [14, 15, 13, 4, 0, 0],
  [20, 15, 7, 2, 1, 1],
  [13, 14, 15, 4, 2, 1],
  [28, 25, 17, 6, -3, 0],
  [21, 10, 17, 3.5, -5, 2],
  [15, 13, 14, 4, 3, -1],
  [36, 29, 25, 8, -4, 1],
  [20, 11, 13, 3, -6, 3],
  [17, 10, 9, 2, 0, 5],
  [28, 17, 25, 6, 4, -2],
  [35, 34, 15, 6, -1, 2],
  [56, 25, 39, 7, -10, 1],
];
const incenterAngles = [
  [60, 50],
  [48, 72],
  [90, 34],
  [56, 80],
  [70, 38],
  [44, 102],
  [64, 58],
  [36, 90],
  [82, 46],
  [110, 28],
  [52, 66],
  [78, 54],
];
/** [leg AB, leg AC, BC, distance from P to AC, distance from P to AB]. */
const checkedIncircles = [
  [6, 8, 10, 2, 2],
  [9, 12, 15, 2, 2],
  [12, 16, 20, 5, 5],
  [6, 8, 10, 1, 2],
  [12, 9, 15, 4, 4],
  [16, 12, 20, 6, 4],
  [9, 12, 15, 3, 3],
  [8, 6, 10, 1, 1],
  [12, 9, 15, 4, 2],
  [16, 12, 20, 3, 3],
  [8, 6, 10, 2.5, 2.5],
  [12, 16, 20, 4, 4],
];
const INCIRCLE_RESULTS = [
  "It is tangent to the three sides",
  "It is tangent to AB and AC, but it does not reach BC",
  "It is tangent to AB and AC, but it crosses BC",
  "It is tangent to AB, but not to AC",
];
const INCIRCLE_STEPS = [
  "Construct the bisectors of two angles of the triangle",
  "Mark the point I where the two bisectors meet",
  "Construct a perpendicular from I to a side and mark its foot F",
  "Set the compass to IF and draw the circle with center I",
];
const INCIRCLE_ERRORS = [
  [
    "Construct the perpendicular bisectors of two sides of the triangle",
    "Construct the perpendiculars from two vertices to the opposite sides",
    "Construct the lines from two vertices to the middle of the opposite sides",
  ],
  [
    "Mark the point I where one bisector meets the opposite side",
    "Mark the point I at the middle of one bisector",
    "Mark the point I at the middle of the longest side",
  ],
  [
    "Draw a line from I to a vertex and mark this vertex F",
    "Find the middle of a side, mark it F and draw IF",
    "Construct a parallel to a side through I and mark the point F on a different side",
  ],
  [
    "Set the compass from I to a vertex and draw the circle with center I",
    "Set the compass to IF and draw the circle with center F",
    "Set the compass to half of IF and draw the circle with center I",
  ],
];

const incircle = rotate(
  (i) => {
    const [a, b, c, r] = at(incircleTriples, i);
    const [x, y, sx, sy] = at(cornerSigns, i);
    return q(
      `Plot A${point(x, y)}, B${point(x + sx * a, y)} and C${point(x, y + sy * b)}. Side BC is ${c} units long. Construct the circle that is tangent to the three sides. Find its center I and its radius.`,
      [
        ["Center I: x-coordinate", x + sx * r],
        ["Center I: y-coordinate", y + sy * r],
        ["Radius", r],
      ],
      "Let the radius be r. The center is r units from each side. The two tangent segments from B are equal. The two from C are also equal. Use them to write BC.",
    );
  },
  (i) => {
    const [ab, bc, ca, r, x, y] = at(generalTriangles, i);
    const af = (ab + ca - bc) / 2;
    return q(
      `Triangle ABC has A${point(x, y)} and B${point(x + ab, y)}. C is above AB. BC = ${bc} and CA = ${ca}. The bisectors of the angles meet at I. The perpendicular distance from I to CA is ${num(r)}. You draw the incircle. It touches AB at F. Find AF, BF and the coordinates of I.`,
      [
        ["AF", af],
        ["BF", ab - af],
        ["I: x-coordinate", x + af],
        ["I: y-coordinate", y + r],
      ],
      "The two tangent segments from one vertex are equal. Let AF = t. Write the other segments with t. I has the same perpendicular distance from each side.",
    );
  },
  (i) => {
    const [a, b] = at(incenterAngles, i);
    return q(
      `Triangle ABC has angle A = ${a}° and angle B = ${b}°. To construct the incircle, you bisect the angles. The bisectors meet at I. Find the angles that your construction makes.`,
      [
        ["Angle IAB, in degrees", a / 2],
        ["Angle AIB, in degrees", 180 - (a + b) / 2],
        ["Angle ICB, in degrees", (180 - a - b) / 2],
      ],
      "A bisector divides an angle into two equal angles. Then use the angle sum of a triangle.",
    );
  },
  (i) => {
    const [a, b, c, p, d] = at(checkedIncircles, i);
    const far = round((a * b - b * p - a * d) / c, 6);
    const [x, y] = at(cornerSigns, i + 1);
    const result = INCIRCLE_RESULTS[p !== d ? 3 : far === d ? 0 : far > d ? 1 : 2];
    return q(
      `Triangle ABC has A${point(x, y)}, B${point(x + a, y)} and C${point(x, y + b)}. A student puts the center of a circle at P${point(x + p, y + d)}. The perpendicular distance from P to BC is ${far}. The compass opening is the perpendicular distance from P to AB. Find two distances. Then check the circle.`,
      [
        ["Perpendicular distance from P to AB", d],
        ["Perpendicular distance from P to AC", p],
        ["Result", result, INCIRCLE_RESULTS],
      ],
      "AB is horizontal and AC is vertical. Compare the compass opening with the distance from P to each side.",
    );
  },
  (i) => {
    const [b, a, c, r] = at(incircleTriples, i + 4);
    const missing = at(MISSING_ORDER, i + 3);
    return q(
      `You construct the incircle of the triangle A(0, 0), B(${a}, 0), C(0, ${b}). BC = ${c}. One step is missing. ${stepList(INCIRCLE_STEPS, missing)} Choose the missing step. Then find the correct opening IF. A student uses IB as the opening. Find IB too.`,
      [
        choice("Missing step", INCIRCLE_STEPS[missing], ...INCIRCLE_ERRORS[missing]),
        ["Correct opening IF", r],
        ["Incorrect opening IB, to the nearest tenth", tenth(Math.hypot(a - r, r))],
      ],
      "The radius is the perpendicular distance from I to a side. The two tangent segments from each vertex are equal. IB is the hypotenuse of a right triangle.",
    );
  },
);

// ---------- 590: circle and line ----------

/** [radius, "x" or "y" of the line, value on the line, distance to each point]. */
const centeredLines: [number, "x" | "y", number, number][] = [
  [10, "x", 6, 8],
  [13, "y", -5, 12],
  [5, "y", 3, 4],
  [17, "x", -8, 15],
  [25, "y", 24, 7],
  [15, "x", 9, 12],
  [13, "x", -12, 5],
  [20, "y", -16, 12],
  [10, "y", 8, 6],
  [25, "x", 15, 20],
  [17, "y", -15, 8],
  [26, "x", 10, 24],
];
/** [h, k, radius, variable of the line, distance from center to line with sign, distance to each point]. */
const shiftedLines: [number, number, number, "x" | "y", number, number][] = [
  [2, -1, 13, "y", 5, 12],
  [-3, 4, 5, "x", 3, 4],
  [1, 6, 10, "y", -8, 6],
  [-5, -2, 17, "x", 8, 15],
  [4, 0, 5, "y", -4, 3],
  [0, -7, 13, "x", -12, 5],
  [6, 3, 15, "x", -9, 12],
  [-1, -4, 10, "y", 6, 8],
  [7, -3, 25, "y", 7, 24],
  [-2, 5, 20, "x", 12, 16],
  [3, -6, 17, "y", -15, 8],
  [-4, 1, 26, "x", 24, 10],
];
const chordScenes = [
  ["A sprinkler waters all the points inside", "A straight path", "ft"],
  ["A radio tower gives a signal to all the points inside", "A straight road", "km"],
  ["A lamp makes light on all the points inside", "A straight wall", "m"],
  ["A robot can clean all the points inside", "A straight rail", "m"],
];
/** [slope, positive x-coordinate]. */
const slantedLines = [
  [2, 3],
  [1, 5],
  [-2, 4],
  [3, 2],
  [-1, 7],
  [4, 2],
  [2, 6],
  [-3, 3],
  [1, 9],
  [-4, 3],
  [3, 5],
  [5, 2],
];
/** [h, k, radius, variable of the line, distance from center to line with sign]. */
const meetings: [number, number, number, "x" | "y", number][] = [
  [3, 7, 15, "x", 12],
  [8, -2, 18, "y", 18],
  [-4, 1, 6, "x", -9],
  [0, 5, 7, "y", -7],
  [2, -3, 11, "y", 4],
  [-6, 2, 9, "x", 13],
  [5, 5, 12, "x", -12],
  [-1, -8, 14, "y", 17],
  [7, 0, 8, "x", -3],
  [-2, -5, 10, "y", -14],
  [4, 9, 13, "y", -10],
  [-7, 6, 16, "x", 16],
];

const circleLine = rotate(
  (i) => {
    const [r, v, c, d] = at(centeredLines, i);
    const other = v === "x" ? "y" : "x";
    return q(
      `The line ${v} = ${num(c)} meets the circle x² + y² = ${r * r} at two points. Find the ${other}-coordinates of these points.`,
      [
        [`Smaller ${other}-coordinate`, -d],
        [`Larger ${other}-coordinate`, d],
      ],
      "Substitute the value from the line into the equation of the circle. Then get the square alone on one side.",
    );
  },
  (i) => {
    const [h, k, r, v, s, d] = at(shiftedLines, i);
    const c = v === "x" ? h + s : k + s;
    const [other, mid] = v === "x" ? ["y", k] : ["x", h];
    return q(
      `Find the points where the line ${v} = ${num(c)} meets the circle ${circle(h, k, r)}.`,
      [
        [`${v}-coordinate of both points`, c],
        [`Smaller ${other}-coordinate`, (mid as number) - d],
        [`Larger ${other}-coordinate`, (mid as number) + d],
      ],
      "Substitute the value from the line. One squared group becomes a number. Remember that the other group can be positive or negative.",
    );
  },
  (i) => {
    const [h0, k0, r, v, s, d] = at(shiftedLines, i + 5);
    const [h, k] = [k0 + 2, h0 - 1];
    const c = v === "x" ? h + s : k + s;
    const [other, mid] = v === "x" ? ["y", k] : ["x", h];
    const [who, line, unit] = at(chordScenes, i);
    const shape =
      i % 2
        ? `the circle with center ${point(h, k)} and radius ${r}`
        : `the circle ${circle(h, k, r)}`;
    return q(
      `${who} ${shape}. ${line} follows the line ${v} = ${num(c)}. The coordinates are in ${unit}. Find the two ends of the part that is inside the circle. Then find its length.`,
      [
        [`Smaller ${other}-coordinate of an end`, (mid as number) - d],
        [`Larger ${other}-coordinate of an end`, (mid as number) + d],
        [`Length of the part inside the circle, in ${unit}`, 2 * d],
      ],
      "Use the equation of the circle. Substitute the value from the line. The length is the distance between the two ends.",
    );
  },
  (i) => {
    const [m, x] = at(slantedLines, i);
    const line = Math.abs(m) === 1 ? `${m < 0 ? "−" : ""}x` : `${num(m)}x`;
    return q(
      `The line y = ${line} meets the circle x² + y² = ${x * x * (1 + m * m)} at two points. Find these points.`,
      [
        ["Point with positive x: x-coordinate", x],
        ["Point with positive x: y-coordinate", m * x],
        ["Point with negative x: x-coordinate", -x],
        ["Point with negative x: y-coordinate", -m * x],
      ],
      "Replace y in the equation of the circle. Square the full expression. Then combine the x² terms.",
    );
  },
  (i) => {
    const [h, k, r, v, s] = at(meetings, i);
    const c = v === "x" ? h + s : k + s;
    const d = Math.abs(s);
    const text =
      i % 2
        ? `A fire station covers the area inside ${circle(h, k, r)}. The coordinates are in kilometers. A straight road follows the line ${v} = ${num(c)}.`
        : `A circle has the equation ${circle(h, k, r)}. A line has the equation ${v} = ${num(c)}.`;
    return q(
      `${text} Find the radius. Find the distance from the center to the line. Then find the number of points where the line meets the circle.`,
      [
        ["Radius", r],
        ["Distance from the center to the line", d],
        ["Number of common points", d < r ? 2 : d === r ? 1 : 0],
      ],
      "Read the center from the equation. The line is horizontal or vertical. Compare its distance from the center with the radius.",
    );
  },
);

// ---------- 592: parabolas in context ----------

/** [coefficient, half of the width at the rim]. */
const mirrors = [
  [10, 10],
  [12, 6],
  [16, 8],
  [20, 10],
  [6, 9],
  [8, 6],
  [24, 12],
  [5, 5],
  [18, 6],
  [14, 7],
];
const mirrorNames = ["flashlight", "car headlight", "stage light", "bicycle light", "searchlight"];
/** [coefficient, height at the center, distance from the center line]. */
const tunnels = [
  [16, 9, 8],
  [9, 4, 3],
  [20, 5, 6],
  [12, 3, 3],
  [25, 4, 5],
  [18, 8, 6],
  [10, 10, 5],
  [8, 18, 6],
  [32, 8, 8],
  [27, 12, 9],
];
/** [vertex x, vertex y, distance to the focus, height at the center]. */
const focusTunnels = [
  [4, 0, 2.5, 10],
  [3, 2, 4, 9],
  [-2, 5, 1, 16],
  [6, 1, 9, 4],
  [0, 12, 3, 12],
  [5, 8, 2, 8],
  [-4, 6, 1, 9],
  [7, 3, 5, 5],
  [1, 10, 6, 6],
  [-3, 9, 2.25, 9],
];
const dishes = [
  [24, 6],
  [40, 5],
  [36, 9],
  [60, 15],
  [48, 8],
  [20, 4],
  [80, 10],
  [30, 5],
  [16, 2],
  [100, 20],
];
const dishScenes = [
  ["A satellite dish", "receiver", "cm"],
  ["A solar cooker", "pot", "cm"],
  ["A sound collector", "microphone", "cm"],
  ["A radio telescope", "receiver", "m"],
  ["A mirror for a heater", "heat source", "cm"],
];
/** [coefficient, lowest height, given distance, height for the second part]. */
const cables = [
  [200, 5, 20, 23],
  [400, 3, 40, 12],
  [100, 4, 30, 20],
  [250, 6, 50, 46],
  [300, 8, 30, 20],
  [500, 2, 50, 22],
  [160, 10, 40, 50],
  [180, 7, 30, 27],
  [320, 5, 40, 25],
  [450, 4, 30, 36],
];
/** [coefficient, height at the center, half of the truck width, truck height]. */
const trucks = [
  [16, 12, 4, 10.5],
  [8, 15, 4, 13.5],
  [9, 10, 3, 9.2],
  [18, 14, 6, 11.4],
  [4, 13, 3, 11],
  [12, 16, 6, 12.8],
  [10, 12, 4, 10.7],
  [20, 15, 5, 13.5],
  [25, 11, 5, 9.6],
  [6, 14, 3, 12.8],
];

const parabolaContexts = rotate(
  (i) => {
    const [m, w] = at(mirrors, i);
    const [u, v] = i % 2 ? ["y", "x"] : ["x", "y"];
    return q(
      `The mirror in a ${at(mirrorNames, i)} has the shape of the parabola ${u}² = ${m}${v}. Lengths are in centimeters. The vertex is (0, 0). The bulb is at the focus. The open end of the mirror is ${2 * w} cm wide. Find the distance from the vertex to the bulb. Then find the depth of the mirror from the vertex to the open end.`,
      [
        ["Distance from the vertex to the bulb, in cm", m / 4],
        ["Depth of the mirror, in cm", (w * w) / m],
      ],
      "Compare the equation with the standard form to find p. The axis divides the open end into two equal parts.",
    );
  },
  (i) => {
    const [m, h, x] = at(tunnels, i);
    return q(
      `A tunnel roof has the shape of the parabola x² = −${m}y. Lengths are in feet. The highest point is (0, 0). The road is the line y = −${h}. Find the width of the tunnel at the road. Then find the height of the roof above the road at a point ${x} ft from the center line.`,
      [
        ["Width at the road, in feet", 2 * Math.sqrt(m * h)],
        [`Height of the roof ${x} ft from the center line, in feet`, h - (x * x) / m],
      ],
      "For the width, use the y-value of the road and find the two x-values. For the height, find y first. Then compare it with the road.",
    );
  },
  (i) => {
    const [h, k, p, d] = at(focusTunnels, i);
    return q(
      `The arch of a ${i % 2 ? "bridge" : "tunnel"} is a parabola with focus ${point(h, k - p)} and directrix y = ${num(k + p)}. Lengths are in feet. The road is the line y = ${num(k - d)}. The equation has the form ${square("x", h)} = m(y − k). Find k and m. Then find the width of the arch at the road.`,
      [
        ["k", k],
        ["m", -4 * p],
        ["Width at the road, in feet", 2 * Math.sqrt(4 * p * d)],
      ],
      "The vertex is halfway between the focus and the directrix. Decide if the parabola opens up or down. Then use the y-value of the road.",
    );
  },
  (i) => {
    const [w, d] = at(dishes, i);
    const [name, part, unit] = at(dishScenes, i);
    return q(
      `${name} has the shape of a parabola with vertex (0, 0). It opens up. It is ${w} ${unit} wide at the open end and ${d} ${unit} deep. The ${part} must be at the focus. The equation is x² = my. Find m. Then find the distance from the vertex to the ${part}.`,
      [
        ["m", (w * w) / 4 / d],
        [`Distance from the vertex to the ${part}, in ${unit}`, (w * w) / 16 / d],
      ],
      "Find the coordinates of a point on the edge of the open end. Substitute them into the equation. Then compare m with 4p.",
    );
  },
  (i) => {
    const [m, c, x, h] = at(cables, i);
    return q(
      `The main cable of a bridge has the shape of the parabola x² = ${m}(y − ${c}). Here y is the height above the road and x is the distance to the right of the center. Lengths are in meters. Find the height of the cable at x = ${x}. Then find the distance from the center to the point on the right side where the cable is ${h} m above the road.`,
      [
        [`Height of the cable at x = ${x}, in meters`, c + (x * x) / m],
        [`Distance where the height is ${h} m, in meters`, Math.sqrt(m * (h - c))],
      ],
      "Substitute the known value into the equation. Then find the other variable. Use only the right side of the bridge.",
    );
  },
  (i) => {
    const [m, h, a, t] = at(trucks, i);
    const roof = h - (a * a) / m;
    return q(
      `The arch over a road has the shape of the parabola x² = −${m}(y − ${h}). Here y is the height above the road and x is the distance from the center of the road. Lengths are in feet. A truck is ${2 * a} ft wide and ${t} ft high. It drives along the center of the road. Find the height of the arch above the side of the truck. Then compare the heights.`,
      [
        ["Height of the arch above the side of the truck, in feet", roof],
        [
          "Difference between this height and the truck height, in feet",
          round(Math.abs(roof - t), 6),
        ],
        yes("Does the truck fit under the arch?", t < roof),
      ],
      "The side of the truck is half of its width from the center. Substitute this distance for x. Then find y.",
    );
  },
);

// ---------- 593: focus and directrix ----------

/** [coordinate that the focus and vertex share, focus on the axis, directrix]. */
const focusRows = [
  [2, 5, -1],
  [0, -9, 9],
  [1, 7, -9],
  [8, 0, 4],
  [-3, -4, 2],
  [4, 1, 6],
  [-5, 3, -2],
  [6, -8, -2],
  [-1, 10, 4],
  [3, -7, 1],
];
const focusRowsSide = [
  [2, 5, 1],
  [-1, -3, 5],
  [0, 6, -6],
  [4, -2, 3],
  [-6, 8, 2],
  [3, -9, -1],
  [7, 4, -4],
  [-2, 1, 8],
  [5, -4, -7],
  [-8, 0, 10],
];
/** [h, k, 4p]. */
const equationRows = [
  [3, 4, -12],
  [0, 0, 20],
  [-2, 1, 8],
  [5, -3, -16],
  [-4, -6, 24],
  [1, 0, -8],
  [0, 7, 28],
  [6, 2, -10],
  [-7, 5, 6],
  [2, -8, 32],
];
const equationRowsSide = [
  [1, -2, 8],
  [0, 0, -12],
  [4, 3, -20],
  [-5, 6, 16],
  [2, 0, 36],
  [-3, -1, -24],
  [0, 5, 10],
  [7, -4, -6],
  [-6, 2, 12],
  [3, 8, -28],
];
const OPENINGS = ["Up", "Down", "Right", "Left"];
/** [opening, h, k, p]. */
const matchRows = [
  [0, 1, 2, 3],
  [2, -4, 5, 2],
  [1, 3, -1, 4],
  [3, 2, 6, 5],
  [2, 6, -2, 1],
  [0, -5, 3, 2],
  [3, -1, 4, 3],
  [1, -2, 7, 1],
  [2, 3, 1, 6],
  [1, 4, -3, 5],
];
/** [across, along, focus distance, distance from the point to the directrix]. The focus is `along` from the point. */
const pointRows = [
  [4, 3, 5, 5],
  [5, 12, 13, 11],
  [12, 9, 15, 15],
  [8, 6, 10, 12],
  [8, 15, 17, 16],
  [6, 8, 10, 10],
  [15, 8, 17, 17],
  [3, 4, 5, 6],
  [12, 5, 13, 13],
  [9, 12, 15, 14],
];
const focusStarts = [
  [0, 1],
  [2, -3],
  [-1, 4],
  [5, 0],
  [-4, 2],
  [1, -2],
  [3, 5],
  [-2, -1],
  [6, 3],
  [-3, 1],
];

const focusDirectrix = rotate(
  (i) => {
    const [h, f, d] = at(focusRows, i);
    return q(
      `A parabola has focus F${point(h, f)} and directrix y = ${num(d)}. Its equation has the form (x − h)² = m(y − k). Find the vertex (h, k) and the number m.`,
      [
        ["h", h],
        ["k", (f + d) / 2],
        ["m", 2 * (f - d)],
      ],
      "The vertex is halfway between the focus and the directrix. The number m is 4p. The sign of p shows the direction from the vertex to the focus.",
    );
  },
  (i) => {
    const [k, f, d] = at(focusRowsSide, i);
    return q(
      `A parabola has focus F${point(f, k)} and directrix x = ${num(d)}. Its equation has the form (y − k)² = m(x − h). Find the vertex (h, k) and the number m.`,
      [
        ["h", (f + d) / 2],
        ["k", k],
        ["m", 2 * (f - d)],
      ],
      "The directrix is vertical, so the axis is horizontal. Find the point halfway between the focus and the directrix.",
    );
  },
  (i) => {
    const [h, k, m] = at(equationRows, i);
    return q(
      `A parabola has the equation ${parabolaText("x", h, m, "y", k)}. Find its focus and its directrix.`,
      [
        ["Focus: x-coordinate", h],
        ["Focus: y-coordinate", k + m / 4],
        ["Directrix: y =", k - m / 4],
      ],
      "Find the vertex first. Then divide the number on the right side by 4 to get p. The focus and the directrix are on opposite sides of the vertex.",
    );
  },
  (i) => {
    const [h, k, m] = at(equationRowsSide, i);
    return q(
      `A parabola has the equation ${parabolaText("y", k, m, "x", h)}. Find its focus and its directrix.`,
      [
        ["Focus: x-coordinate", h + m / 4],
        ["Focus: y-coordinate", k],
        ["Directrix: x =", h - m / 4],
      ],
      "The square contains y, so the axis is horizontal. Find the vertex. Then find p from 4p.",
    );
  },
  (i) => {
    const [open, h, k, p] = at(matchRows, i);
    const s = open % 2 ? -p : p;
    const upright = open < 2;
    const focus = upright ? point(h, k + s) : point(h + s, k);
    const line = upright ? `y = ${num(k - s)}` : `x = ${num(h - s)}`;
    const rule = (up: boolean, m: number) =>
      up ? parabolaText("x", h, m, "y", k) : parabolaText("y", k, m, "x", h);
    return q(
      `A parabola has focus ${focus} and directrix ${line}. Find the direction in which it opens, the distance from the vertex to the focus and its equation.`,
      [
        ["The parabola opens", OPENINGS[open], OPENINGS],
        ["Distance from the vertex to the focus", p],
        choice(
          "Equation",
          rule(upright, 4 * s),
          rule(upright, -4 * s),
          rule(!upright, 4 * s),
          rule(!upright, -4 * s),
        ),
      ],
      "A parabola opens away from its directrix. A horizontal directrix gives a vertical axis. Then find the vertex.",
    );
  },
  (i) => {
    const [across, along, dist, line] = at(pointRows, i);
    const [x, y] = at(focusStarts, i);
    const upright = i % 4 < 2;
    const side = i % 3 ? 1 : -1;
    const p = upright ? point(x + side * across, y + along) : point(x + along, y + side * across);
    const directrix = upright ? `y = ${num(y + along - line)}` : `x = ${num(x + along - line)}`;
    return q(
      `A parabola has focus F${point(x, y)} and directrix ${directrix}. Use the definition of a parabola to test the point P${p}.`,
      [
        ["Distance PF", dist],
        ["Perpendicular distance from P to the directrix", line],
        yes("Is P on the parabola?", dist === line),
      ],
      "Find the distance between the points P and F. The other distance is horizontal or vertical. Then compare the two distances.",
    );
  },
);

// ---------- 594: parallelograms and rhombuses ----------

/** [base, height, other side]. */
const parallelograms = [
  [10, 7, 8],
  [15, 8, 10],
  [12, 5, 6.5],
  [9, 11, 12],
  [14, 6, 7.5],
  [20, 9, 15],
  [8, 12, 13],
  [16, 4.5, 6],
  [11, 10, 14],
  [25, 6, 6.4],
];
/** [area, base, other side]. */
const heights = [
  [56, 7, 16],
  [72, 9, 12],
  [90, 15, 10],
  [84, 12, 14],
  [60, 8, 15],
  [120, 16, 10],
  [54, 9, 8],
  [150, 20, 12],
  [96, 12, 10],
  [130, 20, 13],
];
/** [diagonals of the first rhombus, area and diagonal of the second rhombus]. */
const rhombuses = [
  [8, 6, 30, 10],
  [10, 14, 63, 9],
  [12, 7, 88, 11],
  [9, 16, 52, 8],
  [15, 11, 108, 12],
  [20, 13, 35, 7],
  [18, 5, 120, 15],
  [24, 10, 76, 8],
  [17, 6, 99, 18],
  [22, 9, 45, 6],
];
/** [longer diagonal divided by shorter diagonal, area]. Some diagonals are exact and some are rounded. */
const multiples = [
  [3, 130],
  [2, 36],
  [4, 70],
  [2, 121],
  [3, 28],
  [5, 40],
  [2, 90],
  [4, 50],
  [3, 110],
  [5, 90],
];
/** The two diagonals from their ratio and the area, as the end of the prompt and the fields. */
const diagonalPair = (k: number, area: number, unit: string) => {
  const x = Math.sqrt((2 * area) / k);
  const exact = Number.isInteger(x);
  const place = exact ? "" : ", to the nearest tenth";
  return {
    note: exact ? "" : ` ${EXACT_LAST}`,
    fields: [
      [`Shorter diagonal in ${unit}${place}`, exact ? x : tenth(x)],
      [`Longer diagonal in ${unit}${place}`, exact ? k * x : tenth(k * x)],
    ] as [string, number][],
  };
};
/** [diagonals of the rhombus, base of the parallelogram, price]. */
const equalAreas = [
  [14, 8, 7, 5],
  [12, 10, 15, 4],
  [9, 16, 12, 3],
  [20, 11, 22, 6],
  [18, 7, 9, 8],
  [6, 25, 10, 2],
  [16, 13, 26, 7],
  [24, 5, 8, 9],
  [30, 14, 20, 3],
  [22, 9, 18, 5],
];
/** [x and y of the first vertex, base, slide, height]. */
const gridParallelograms = [
  [0, 0, 5, 3, 4],
  [-2, 1, 7, 2, 6],
  [1, -3, 8, -2, 5],
  [-4, -1, 6, 4, 9],
  [2, 2, 9, 1, 3],
  [-5, 0, 10, 3, 7],
  [3, -4, 4, 5, 8],
  [-1, 5, 11, -3, 6],
  [0, -6, 12, 2, 5],
  [-3, -2, 8, 6, 7],
];

const parallelogramAreas = rotate(
  (i) => {
    const [b, h, s] = at(parallelograms, i);
    return q(
      `A parallelogram has a base of ${b} cm. The perpendicular height to this base is ${h} cm. The other pair of sides are ${s} cm long. Find the area and the perimeter.`,
      [
        ["Area in cm²", b * h],
        ["Perimeter in cm", 2 * (b + s)],
      ],
      "The area uses the base and the length that is perpendicular to it. The perimeter uses the four sides.",
    );
  },
  (i) => {
    const [a, b, s] = at(heights, i);
    return q(
      `A parallelogram has an area of ${a} m². One pair of sides are ${b} m long. The other pair are ${s} m long. Find the perpendicular height to each side.`,
      [
        [`Height to the ${b} m side, in meters`, a / b],
        [`Height to the ${s} m side, in meters`, a / s],
      ],
      "The area is the same for each choice of the base. Write one equation for each base.",
    );
  },
  (i) => {
    const [d, e, a, f] = at(rhombuses, i);
    return q(
      `Rhombus 1 has diagonals of ${d} cm and ${e} cm. Find its area. Rhombus 2 has an area of ${a} cm² and one diagonal of ${f} cm. Find its other diagonal.`,
      [
        ["Area of rhombus 1 in cm²", (d * e) / 2],
        ["Other diagonal of rhombus 2 in cm", (2 * a) / f],
      ],
      "The area of a rhombus is half the product of its diagonals. For rhombus 2, write an equation and solve it.",
    );
  },
  (i) => {
    const [k, area] = at(multiples, i);
    const { note, fields } = diagonalPair(k, area, "meters");
    return q(
      `A rhombus has an area of ${area} m². One diagonal is ${k} times as long as the other. Find the two diagonals.${note}`,
      fields,
      "Let the shorter diagonal be x. Write the longer diagonal with x. Then write an equation for the area.",
    );
  },
  (i) => {
    const [d, e, b, price] = at(equalAreas, i);
    const a = (d * e) / 2;
    return q(
      `A park has a flower bed with the shape of a rhombus. Its diagonals are ${d} m and ${e} m. A second flower bed is a parallelogram with a base of ${b} m. The two beds have the same area. Soil costs $${price} for each square meter. Find the area of one bed, the height of the parallelogram and the cost of soil for both beds.`,
      [
        ["Area of one bed in m²", a],
        ["Perpendicular height of the parallelogram in meters", a / b],
        ["Cost of soil for both beds, in dollars", 2 * a * price],
      ],
      "Start with the area of the rhombus. Use this area again for the parallelogram.",
    );
  },
  (i) => {
    const [x, y, b, s, h] = at(gridParallelograms, i);
    // Odd cases have a vertical base. Exchange the two coordinates.
    const p = (u: number, v: number) => (i % 2 ? point(y + v, x + u) : point(x + u, y + v));
    return q(
      `Parallelogram ABCD has vertices A${p(0, 0)}, B${p(b, 0)}, C${p(b + s, h)} and D${p(s, h)}. Use AB as the base. Find the base, the perpendicular height and the area.`,
      [
        ["Length of AB", b],
        ["Perpendicular height to AB", h],
        ["Area in square units", b * h],
      ],
      `AB is ${i % 2 ? "vertical" : "horizontal"}. The height is the ${i % 2 ? "horizontal" : "vertical"} distance between AB and DC. It is not the length of AD.`,
    );
  },
);

// ---------- 595: trapezoids and kites ----------

/** [parallel sides, height, price]. */
const trapezoids = [
  [9, 15, 8, 6],
  [4, 6, 3.5, 7],
  [12, 8, 5, 9],
  [13, 9, 6, 4],
  [20, 14, 11, 3],
  [7, 10, 4, 12],
  [16, 25, 10, 2],
  [5, 11, 9, 8],
  [18, 12, 7, 5],
  [22, 17, 6, 10],
];
const trapezoidScenes = [
  ["A garden", "Grass", "m"],
  ["A window", "Glass", "ft"],
  ["A stage floor", "Paint", "m"],
  ["A sign", "Metal", "ft"],
  ["A patio", "Stone", "m"],
];
/** [area, height, known base]. */
const missingBases = [
  [55, 5, 9],
  [100, 10, 12],
  [48, 6, 5],
  [64, 8, 12],
  [91, 7, 16],
  [126, 9, 11],
  [60, 4, 17],
  [165, 11, 14],
  [150, 12, 7],
  [57, 6, 8],
];
/** [the two parts of one diagonal, half of the other diagonal]. */
const kiteParts = [
  [4, 10, 6],
  [3, 12, 5],
  [5, 9, 12],
  [6, 16, 8],
  [2, 7, 4],
  [9, 21, 10],
  [5, 16, 7],
  [8, 15, 6],
  [7, 11, 9],
  [4, 25, 10],
];
const kiteMultiples = [
  [2, 36],
  [4, 50],
  [2, 144],
  [3, 40],
  [5, 10],
  [2, 75],
  [4, 18],
  [3, 100],
  [5, 160],
  [2, 130],
];
/** [area, parallel sides, known diagonal of the kite]. */
const missingHeights = [
  [115, 4, 19, 10],
  [78, 5, 8, 12],
  [96, 14, 10, 16],
  [63, 6, 12, 14],
  [140, 13, 7, 14],
  [75, 9, 16, 10],
  [54, 11, 13, 12],
  [168, 18, 24, 24],
  [90, 12, 13, 18],
  [104, 17, 9, 16],
];
/** [diagonals of the kite, known base and height of the trapezoid]. */
const kiteAndTrapezoid = [
  [12, 8, 5, 6],
  [10, 14, 6, 7],
  [16, 9, 11, 8],
  [20, 6, 4, 10],
  [18, 10, 7, 9],
  [15, 8, 13, 5],
  [22, 12, 9, 11],
  [7, 24, 16, 6],
  [30, 11, 18, 10],
  [28, 9, 10, 12],
];

const trapezoidKite = rotate(
  (i) => {
    const [a, b, h, price] = at(trapezoids, i);
    const [thing, material, unit] = at(trapezoidScenes, i);
    const area = ((a + b) * h) / 2;
    return q(
      `${thing} has the shape of a trapezoid. The parallel sides are ${a} ${unit} and ${b} ${unit}. The perpendicular height is ${h} ${unit}. ${material} costs $${price} for each square ${unit === "m" ? "meter" : "foot"}. Find the area and the cost.`,
      [
        [`Area in ${unit}²`, area],
        ["Cost in dollars", area * price],
      ],
      "Find the average of the parallel sides. Multiply it by the perpendicular height.",
    );
  },
  (i) => {
    const [a, h, b] = at(missingBases, i);
    return q(
      `A trapezoid has an area of ${a} ft² and a height of ${h} ft. One of its parallel sides is ${b} ft long. Find the sum of the parallel sides. Then find the other parallel side.`,
      [
        ["Sum of the parallel sides, in feet", (2 * a) / h],
        ["Other parallel side, in feet", (2 * a) / h - b],
      ],
      "Write the area rule with the known numbers. Undo the multiplication and the division first.",
    );
  },
  (i) => {
    const [p, r, s] = at(kiteParts, i);
    return q(
      `Kite ABCD has diagonals AC and BD that cross at E. AE = ${p} cm, EC = ${r} cm and BE = ED = ${s} cm. Find the diagonals and the area.`,
      [
        ["AC in cm", p + r],
        ["BD in cm", 2 * s],
        ["Area in cm²", (p + r) * s],
      ],
      "Add the parts to get each full diagonal. Then use half the product of the diagonals.",
    );
  },
  (i) => {
    const [k, area] = at(kiteMultiples, i);
    const { note, fields } = diagonalPair(k, area, "inches");
    return q(
      `A kite has an area of ${area} square inches. One diagonal is ${k} times as long as the other. Find the two diagonals.${note}`,
      fields,
      "Let the shorter diagonal be x. Write the other diagonal with x. Then write an equation for the area.",
    );
  },
  (i) => {
    const [a, b, c, d] = at(missingHeights, i);
    return q(
      `A trapezoid has parallel sides of ${b} m and ${c} m. Its area is ${a} m². Find its perpendicular height. A kite has the same area and one diagonal of ${d} m. Find its other diagonal.`,
      [
        ["Height of the trapezoid in meters", (2 * a) / (b + c)],
        ["Other diagonal of the kite in meters", (2 * a) / d],
      ],
      "Write one area equation for each figure. Put the known numbers in the equation before you solve it.",
    );
  },
  (i) => {
    const [d, e, b, h] = at(kiteAndTrapezoid, i);
    const area = (d * e) / 2;
    return q(
      `A kite has diagonals of ${d} cm and ${e} cm. A trapezoid has the same area. Its height is ${h} cm and one of its parallel sides is ${b} cm. Find the area. Then find the other parallel side.`,
      [
        ["Area of each figure in cm²", area],
        ["Other parallel side in cm", (2 * area) / h - b],
      ],
      "Start with the kite because you know both diagonals. Then write the area equation for the trapezoid.",
    );
  },
);

// ---------- 596: composite figures ----------

/** [side of the hexagon, number of squares]. */
const hexagonSquares = [
  [4, 1],
  [6, 2],
  [2, 3],
  [8, 1],
  [10, 6],
  [3, 4],
  [9, 2],
  [12, 1],
  [4, 6],
  [7, 3],
  [6, 5],
  [2, 6],
];
const POLYGONS: Record<number, string> = {
  5: "pentagon",
  6: "hexagon",
  7: "heptagon",
  8: "octagon",
  9: "nonagon",
  10: "decagon",
  12: "dodecagon",
};
/** [number of sides, side, apothem, side of the square hole]. */
const holes = [
  [8, 5, 6, 2],
  [5, 8, 5.5, 3],
  [10, 4, 6.2, 4],
  [6, 6, 5.2, 1],
  [8, 10, 12.1, 5],
  [5, 10, 6.9, 4],
  [10, 6, 9.2, 7],
  [7, 6, 6.2, 3],
  [9, 4, 5.5, 2],
  [12, 3, 5.6, 5],
  [8, 4, 4.8, 3],
  [5, 12, 8.3, 6],
];
/** [side, number of triangles, whether they are added]. */
const hexagonTriangles: [number, number, boolean][] = [
  [4, 6, true],
  [6, 3, true],
  [8, 2, false],
  [2, 5, true],
  [10, 1, true],
  [12, 3, false],
  [4, 2, true],
  [6, 1, false],
  [8, 4, true],
  [2, 1, false],
  [10, 2, false],
  [12, 6, true],
];
/** [side of the hexagon, radius of the hole]. */
const roundHoles = [
  [10, 4],
  [6, 2],
  [8, 5],
  [12, 4],
  [13, 6],
  [9, 6],
  [14, 10],
  [7, 3],
  [20, 8],
  [11, 5],
  [16, 9],
  [4, 2],
];
/** [side, apothem of the octagon, octagons, squares]. */
const tileSheets = [
  [2, 2.4, 6, 2],
  [5, 6, 4, 1],
  [3, 3.6, 9, 4],
  [4, 4.8, 6, 3],
  [10, 12.1, 2, 1],
  [6, 7.2, 5, 4],
  [2, 2.4, 12, 6],
  [8, 9.7, 3, 2],
  [5, 6, 8, 3],
  [3, 3.6, 4, 2],
  [4, 4.8, 9, 4],
  [6, 7.2, 2, 1],
];

const composite = rotate(
  (i) => {
    const [s, m] = at(hexagonSquares, i);
    const [whole, k] = [m * s * s, 1.5 * s * s];
    return q(
      `A regular hexagon has sides of ${s} cm. ${m === 1 ? "One square has" : `There are ${m} squares with`} sides of ${s} cm. ${m === 1 ? "The square" : "Each square"} shares one full side with the hexagon. The figures do not overlap. The total area is a + b√3 cm². Find a and b. Then find the total area. ${EXACT_LAST}`,
      [
        ["a", whole],
        ["b", k],
        ["Total area in cm², to the nearest tenth", tenth(whole + k * Math.sqrt(3))],
      ],
      "Divide the hexagon into six equilateral triangles. Find its area. Then add the area of the squares.",
    );
  },
  (i) => {
    const [n, s, a, h] = at(holes, i);
    const area = round((n * s * a) / 2, 6);
    return q(
      `A patio has the shape of a regular ${POLYGONS[n]}. Its sides are ${s} m long. Use ${a} m for the apothem. The patio has a square hole with sides of ${h} m. Find the area of the full ${POLYGONS[n]}. Then find the area of the patio without the hole.`,
      [
        [`Area of the full ${POLYGONS[n]} in m²`, area],
        ["Area without the hole in m²", round(area - h * h, 6)],
      ],
      "Find the perimeter of the polygon first. Use half of the perimeter and the apothem. Then subtract the hole.",
    );
  },
  (i) => {
    const [s, t, add] = at(hexagonTriangles, i);
    const one = (s * s) / 4;
    const many = t === 1 ? "one equilateral triangle" : `${t} equilateral triangles`;
    return q(
      `A regular hexagon has sides of ${s} in. ${add ? `A quilt design adds ${many} outside the hexagon. ${t === 1 ? "The" : "Each"} triangle shares one full side with the hexagon.` : `A quilt design removes ${many} from inside the hexagon. ${t === 1 ? "The triangle has one side of the hexagon as its base." : "Each triangle has one side of the hexagon as its base. The triangles do not overlap."}`} Each area below has the form k√3 square inches. Enter k for each area.`,
      [
        ["k for one triangle", one],
        ["k for the hexagon", 6 * one],
        ["k for the final figure", (add ? 6 + t : 6 - t) * one],
      ],
      "The three diagonals through the center divide the hexagon into equal triangles. Compare them with the triangles in the design.",
    );
  },
  (i) => {
    const [s, r] = at(roundHoles, i);
    const area = 1.5 * Math.sqrt(3) * s * s;
    return q(
      `A metal plate has the shape of a regular hexagon with sides of ${s} cm. A machine cuts a circular hole with a radius of ${r} cm through the plate. Find the area of the full hexagon. Then find the area of the metal that remains. ${EXACT_LAST}`,
      [
        ["Area of the full hexagon in cm², to the nearest tenth", tenth(area)],
        ["Area that remains in cm², to the nearest tenth", tenth(area - Math.PI * r * r)],
      ],
      "Find the apothem from a 30°-60°-90° triangle. Find the area of the hexagon. Then use the area of the circle.",
    );
  },
  (i) => {
    const [s, a, n, m] = at(tileSheets, i);
    const one = round(4 * s * a, 6);
    return q(
      `A sheet of kitchen tiles has ${n} regular octagons and ${m === 1 ? "1 square" : `${m} squares`}. All the sides are ${s} cm long. Use ${a} cm for the apothem of each octagon. The tiles do not overlap. Find the area of one octagon. Then find the total area of the tiles.`,
      [
        ["Area of one octagon in cm²", one],
        ["Total area in cm²", round(n * one + m * s * s, 6)],
      ],
      "An octagon has eight equal sides. Use its perimeter and its apothem. Then count each kind of tile.",
    );
  },
);

// ---------- 597: regular polygons ----------

const PARTS = ["Apothem", "Central angle", "Center", "Radius", "Side"];
/** [number of sides, index of the part]. */
const partRows = [
  [6, 0],
  [8, 3],
  [5, 1],
  [12, 0],
  [10, 2],
  [9, 3],
  [15, 4],
  [18, 1],
  [20, 0],
  [24, 3],
];
const partNames = ["segment OM", "angle AOB", "point O", "segment OA", "segment AB"];
const hexagonSides = [8, 6, 10, 12, 4, 14, 7, 20, 9, 16];
/** [number of sides, given length]. */
const apothemRows = [
  [8, 6],
  [5, 4],
  [10, 12],
  [9, 5],
  [12, 8],
  [8, 14],
  [5, 11],
  [7, 8],
  [10, 14],
  [12, 15],
];
const sideRows = [
  [5, 9],
  [8, 12.5],
  [7, 6],
  [10, 4],
  [12, 5],
  [9, 8],
  [5, 14],
  [8, 9],
  [10, 11],
  [7, 13],
];
const radiusRows = [
  [5, 10],
  [8, 12],
  [9, 7],
  [10, 15],
  [12, 6],
  [7, 11],
  [5, 16],
  [8, 5],
  [10, 8],
  [9, 20],
];
const exactRows = [4, 5, 10, 8, 6, 3, 12, 7, 2, 11];

const regularPolygons = rotate(
  (i) => {
    const [n, part] = at(partRows, i);
    return q(
      `A regular polygon has ${n} equal sides. O is the point with the same distance from all the vertices. A and B are consecutive vertices. M is the midpoint of AB. Choose the correct name for ${partNames[part]}. Then find two angles.`,
      [
        [`Name of ${partNames[part]}`, PARTS[part], PARTS],
        ["Angle AOB, in degrees", 360 / n],
        ["Angle AOM, in degrees", 180 / n],
      ],
      "The equal angles at O make a full turn. OM is perpendicular to AB and divides angle AOB into two equal angles.",
    );
  },
  (i) => {
    const s = at(hexagonSides, i);
    const given = [
      `Its sides are ${s} inches long.`,
      `Its perimeter is ${6 * s} inches.`,
      `Its radius is ${s} inches.`,
    ][i % 3];
    return q(
      `Find the exact area of a regular hexagon. ${given} The apothem is a√3 inches. The area is k√3 square inches. Find a and k. Then find the area with a calculator. ${EXACT_LAST}`,
      [
        ["a", s / 2],
        ["k", 1.5 * s * s],
        ["Area in square inches, to the nearest tenth", tenth(1.5 * s * s * Math.sqrt(3))],
      ],
      "Two radii and one side make an equilateral triangle. The apothem divides it into two 30°-60°-90° triangles.",
    );
  },
  (i) => {
    const [n, a] = at(apothemRows, i);
    const half = a * Math.tan(Math.PI / n);
    return q(
      `A regular ${POLYGONS[n]} has an apothem of ${a} m. Find the length of one side and the area. ${EXACT_LAST}`,
      [
        ["Length of one side in meters, to the nearest tenth", tenth(2 * half)],
        ["Area in m², to the nearest tenth", tenth(n * half * a)],
      ],
      "Divide 360° by the number of sides. Use half of this angle in a right triangle. The apothem is the side next to this angle.",
    );
  },
  (i) => {
    const [n, s] = at(sideRows, i);
    const a = s / 2 / Math.tan(Math.PI / n);
    return q(
      `A regular ${POLYGONS[n]} has sides of ${s} cm. Find the apothem and the area. ${EXACT_LAST}`,
      [
        ["Apothem in cm, to the nearest tenth", tenth(a)],
        ["Area in cm², to the nearest tenth", tenth((n * s * a) / 2)],
      ],
      "Draw the apothem to the middle of one side. Find the angle at the center of this right triangle. Then use a trigonometric ratio.",
    );
  },
  (i) => {
    const [n, r] = at(radiusRows, i);
    const [half, a] = [r * Math.sin(Math.PI / n), r * Math.cos(Math.PI / n)];
    return q(
      `A regular ${POLYGONS[n]} has a radius of ${r} ft. Find the apothem, the length of one side and the area. ${EXACT_LAST}`,
      [
        ["Apothem in feet, to the nearest tenth", tenth(a)],
        ["Length of one side in feet, to the nearest tenth", tenth(2 * half)],
        ["Area in ft², to the nearest tenth", tenth(n * half * a)],
      ],
      "The radius is the hypotenuse of a right triangle. The angle at the center is half of the central angle.",
    );
  },
  (i) => {
    const r = at(exactRows, i);
    return i % 2
      ? q(
          `A square has an apothem of ${r} cm. Its radius is k√2 cm. Find the side, k and the area.`,
          [
            ["Side in cm", 2 * r],
            ["k", r],
            ["Area in cm²", 4 * r * r],
          ],
          "The apothem goes from the center to the middle of a side. The radius goes from the center to a vertex. They make a 45°-45°-90° triangle.",
        )
      : q(
          `An equilateral triangle has a radius of ${r} cm. The radius goes from the center to a vertex. The side is a√3 cm and the area is k√3 cm². Find the apothem, a and k.`,
          [
            ["Apothem in cm", r / 2],
            ["a", r],
            ["k", 0.75 * r * r],
          ],
          "The radius, the apothem and half of a side make a 30°-60°-90° triangle. The radius is its hypotenuse.",
        );
  },
);

// ---------- 598: area of a circle ----------

const diameters = [14, 8, 26, 9, 30, 18, 5, 44, 22, 7];
const circleRadii = [12, 9, 15, 7, 20, 11, 6.5, 30, 2.5, 16];
/** [given length, whether it is the diameter, price]. */
const priced: [number, boolean, number][] = [
  [8, true, 3],
  [5, false, 2],
  [15, true, 4],
  [3.5, false, 6],
  [11, true, 5],
  [7, false, 3],
  [2.6, true, 9],
  [6, false, 8],
  [19, true, 2],
  [4, false, 7],
];
const plainAreas = [94, 50, 200, 31, 400, 75, 12, 650, 138, 260];
/** [diameter of the inner circle, width of the ring]. */
const rings = [
  [26, 3],
  [12, 2],
  [20, 5],
  [9, 1],
  [30, 4],
  [16, 6],
  [7, 2],
  [40, 10],
  [24, 1.5],
  [11, 3],
];
/** [number and diameter of the first pizzas, number and diameter of the second pizzas]. */
const pizzas = [
  [2, 8, 1, 12],
  [2, 10, 1, 14],
  [4, 6, 1, 12],
  [3, 10, 1, 18],
  [5, 6, 1, 14],
  [3, 8, 1, 14],
  [2, 12, 1, 16],
  [9, 4, 1, 12],
  [3, 12, 2, 14],
  [2, 9, 1, 13],
];

const circleArea = rotate(
  (i) => {
    const d = at(diameters, i);
    return q(
      `A circle has a diameter of ${d} cm. Find its radius. The exact area is kπ cm². Find k.`,
      [
        ["Radius in cm", d / 2],
        ["k", (d * d) / 4],
      ],
      "Change the diameter to the radius first. Then square the radius.",
    );
  },
  (i) => {
    const r = at(circleRadii, i);
    return q(
      `A circle has an area of ${r * r}π m². Find its radius and its diameter.`,
      [
        ["Radius in meters", r],
        ["Diameter in meters", 2 * r],
      ],
      "Write the area rule and divide both sides by π. Then find the positive number with this square.",
    );
  },
  (i) => {
    const [v, d, price] = at(priced, i);
    const area = Math.PI * (d ? v / 2 : v) ** 2;
    return q(
      `A ${at(["table top", "round rug", "pond cover", "round window", "dance floor"], i)} is a circle with a ${d ? "diameter" : "radius"} of ${v} ft. The material costs $${price} for each square foot. Find the area. Then find the cost of the exact area. ${EXACT_LAST}`,
      [
        ["Area in ft², to the nearest tenth", tenth(area)],
        ["Cost in dollars, to the nearest cent", round(area * price, 2)],
      ],
      "Decide if the given length is the radius or the diameter. Use the full calculator value of the area for the cost.",
    );
  },
  (i) => {
    const a = at(plainAreas, i);
    const r = Math.sqrt(a / Math.PI);
    return q(
      `A circle has an area of ${a} mm². Find its radius and its diameter. ${EXACT_LAST}`,
      [
        ["Radius in mm, to the nearest tenth", tenth(r)],
        ["Diameter in mm, to the nearest tenth", tenth(2 * r)],
      ],
      "Divide the area by π. Then find the positive square root. Do not double a rounded radius.",
    );
  },
  (i) => {
    const [d, w] = at(rings, i);
    const [inner, outer] = [d / 2, d / 2 + w];
    return q(
      `A circular pool has a diameter of ${d} ft. A sidewalk with a width of ${w} ft goes around the pool. Find the radius of the outer edge of the sidewalk. The area of the sidewalk is kπ ft². Find k.`,
      [
        ["Radius of the outer edge in feet", outer],
        ["k", outer * outer - inner * inner],
      ],
      "The sidewalk is the large circle without the pool. Subtract one circle area from the other.",
    );
  },
  (i) => {
    const [m, d, n, e] = at(pizzas, i);
    const [a, b] = [(m * d * d) / 4, (n * e * e) / 4];
    const many = (k: number, x: number) =>
      k === 1
        ? `one pizza with a diameter of ${x} inches`
        : `${k} pizzas with a diameter of ${x} inches each`;
    return q(
      `Offer A is ${many(m, d)}. Offer B is ${many(n, e)}. The total area of each offer is kπ square inches. Find k for each offer. Then compare the areas.`,
      [
        ["k for offer A", a],
        ["k for offer B", b],
        [
          "Offer with more pizza",
          a > b ? "Offer A" : a < b ? "Offer B" : "The areas are equal",
          ["Offer A", "Offer B", "The areas are equal"],
        ],
      ],
      "Find the area of one pizza from its radius. Then multiply by the number of pizzas.",
    );
  },
);

// ---------- 599: sectors ----------

/** [central angle, radius]. */
const sectors = [
  [150, 12],
  [45, 6],
  [120, 9],
  [72, 10],
  [240, 6],
  [40, 12],
  [300, 5],
  [135, 8],
  [80, 15],
  [270, 7],
];
/** [central angle, diameter]. */
const sectorDiameters = [
  [110, 30],
  [65, 24],
  [140, 18],
  [200, 16],
  [35, 40],
  [95, 22],
  [160, 50],
  [50, 14],
  [225, 13],
  [85, 36],
];
/** [equal sectors, radius, painted sectors]. */
const spinners = [
  [8, 6, 3],
  [6, 9, 2],
  [5, 10, 2],
  [10, 5, 7],
  [12, 6, 5],
  [9, 12, 4],
  [3, 15, 2],
  [8, 10, 5],
  [6, 12, 5],
  [4, 7, 3],
];
/** [sector area, central angle]. */
const sectorAreas = [
  [167, 110],
  [8, 45],
  [52, 70],
  [235.6, 150],
  [90, 200],
  [30, 25],
  [410, 135],
  [18, 80],
  [75, 95],
  [260, 250],
];
/** [radius, central angle]. */
const sectorAngles = [
  [6, 100],
  [12, 75],
  [9, 160],
  [10, 54],
  [4, 225],
  [15, 48],
  [8, 315],
  [18, 70],
  [5, 144],
  [20, 27],
];
const restSectors = [
  [90, 10],
  [60, 12],
  [144, 5],
  [30, 18],
  [105, 12],
  [160, 6],
  [225, 8],
  [20, 9],
  [108, 15],
  [330, 6],
];

const sectorArea = rotate(
  (i) => {
    const [t, r] = at(sectors, i);
    return q(
      `A sector has a central angle of ${t}° in a circle with a radius of ${r} inches. Find the fraction of the circle in the sector. The area of the sector is kπ square inches. Find k. You can enter a fraction such as 5/8.`,
      [
        ["Fraction of the circle", t / 360],
        ["k", (t * r * r) / 360],
      ],
      "Compare the central angle with a full turn. Take this fraction of the area of the circle.",
    );
  },
  (i) => {
    const [t, d] = at(sectorDiameters, i);
    const area = ((Math.PI * d * d) / 4) * (t / 360);
    const scene = [
      "A lawn sprinkler waters a sector of a circle.",
      "A windshield wiper cleans a sector of a circle.",
      "A stage light covers a sector of a circle.",
    ][i % 3];
    return q(
      `${scene} The full circle has a diameter of ${d} ft. The central angle of the sector is ${t}°. Find the radius and the area of the sector.`,
      [
        ["Radius in feet", d / 2],
        ["Area of the sector in ft², to the nearest tenth", tenth(area)],
      ],
      "Change the diameter to the radius. Then multiply the area of the circle by the correct fraction.",
    );
  },
  (i) => {
    const [n, r, m] = at(spinners, i);
    return q(
      `A circular spinner has a radius of ${r} cm. It has ${n} equal sectors. ${m} of the sectors are red. Find the central angle of one sector. The total area of the red sectors is kπ cm². Find k. You can enter a fraction such as 5/8.`,
      [
        ["Central angle of one sector, in degrees", 360 / n],
        ["k", (m * r * r) / n],
      ],
      "The equal central angles make a full turn. Find the fraction of the circle that is red.",
    );
  },
  (i) => {
    const [a, t] = at(sectorAreas, i);
    const whole = (a * 360) / t;
    return q(
      `A sector has an area of ${a} square inches and a central angle of ${t}°. Find the area of the full circle. Then find the radius. ${EXACT_LAST}`,
      [
        ["Area of the full circle in square inches, to the nearest tenth", tenth(whole)],
        ["Radius in inches, to the nearest tenth", tenth(Math.sqrt(whole / Math.PI))],
      ],
      "The sector is a fraction of the circle. Write an equation with the unknown full area. Then use the area rule for a circle.",
    );
  },
  (i) => {
    const [r, t] = at(sectorAngles, i);
    return q(
      `A sector of a circle with a radius of ${r} m has an area of ${num(round((t * r * r) / 360, 6))}π m². The area of the full circle is kπ m². Find k. Then find the central angle of the sector.`,
      [
        ["k", r * r],
        ["Central angle in degrees", t],
      ],
      "Compare the area of the sector with the area of the full circle. The central angle is the same fraction of 360°.",
    );
  },
  (i) => {
    const [t, r] = at(restSectors, i);
    return q(
      `A ${i % 2 ? "round cake" : "pie"} has a radius of ${r} cm. A person cuts out a sector with a central angle of ${t}°. The top area that remains is kπ cm². Find the central angle that remains. Then find k.`,
      [
        ["Central angle that remains, in degrees", 360 - t],
        ["k", ((360 - t) * r * r) / 360],
      ],
      "The part that remains is also a sector. Find its angle from a full turn.",
    );
  },
);

// ---------- 600: prisms and cylinders ----------

/** [length, width, height]. */
const boxes = [
  [5, 3, 4],
  [8, 6, 10],
  [12, 7, 5],
  [9, 4, 11],
  [10, 2.5, 6],
  [15, 8, 3],
  [7, 7, 12],
  [20, 6, 9],
  [6.5, 4, 8],
  [11, 9, 2],
];
/** [radius, height]. */
const cylinders = [
  [5, 8],
  [3, 7],
  [6, 11],
  [4, 9],
  [10, 3],
  [2.5, 12],
  [7, 5],
  [8, 15],
  [9, 4],
  [1.5, 20],
];
/** [legs and hypotenuse of the base, height of the prism]. */
const wedges = [
  [3, 4, 5, 10],
  [6, 8, 10, 7],
  [5, 12, 13, 9],
  [9, 12, 15, 4],
  [8, 15, 17, 6],
  [7, 24, 25, 3],
  [12, 16, 20, 5],
  [20, 21, 29, 2],
  [10, 24, 26, 8],
  [15, 20, 25, 12],
];
/** [radius, height] of a cylinder with a given lateral area. */
const lateralRows = [
  [6, 10],
  [4, 7],
  [9, 5],
  [3, 14],
  [8, 6],
  [5, 13],
  [12, 4],
  [7, 11],
  [2, 25],
  [10, 9],
];
const openRows = [
  [12, 10, 8],
  [3, 10, 0],
  [5, 3, 2],
  [4, 11, 0],
  [20, 14, 9],
  [9, 6, 4],
  [2, 15, 0],
  [4, 2.5, 1.5],
  [5, 9, 0],
  [8, 7, 3],
];
/** [sides of the base, perimeter of the base, area of the base, height]. */
const polygonPrisms: [string, number, number, number][] = [
  ["regular hexagon", 24, 41.6, 10],
  ["regular pentagon", 30, 61.9, 8],
  ["trapezoid", 32, 52, 9],
  ["regular octagon", 40, 120.7, 6],
  ["rhombus", 20, 24, 15],
  ["regular hexagon", 36, 93.5, 5],
  ["parallelogram", 26, 35, 12],
  ["regular pentagon", 20, 27.5, 14],
  ["trapezoid", 44, 98, 7],
  ["regular octagon", 24, 43.5, 11],
];

const prismCylinder = rotate(
  (i) => {
    const [l, w, h] = at(boxes, i);
    const side = 2 * (l + w) * h;
    return q(
      `A closed right rectangular prism has a base of ${l} cm by ${w} cm. Its height is ${h} cm. Find its lateral area and its total surface area.`,
      [
        ["Lateral area in cm²", side],
        ["Total surface area in cm²", side + 2 * l * w],
      ],
      "The lateral area is the area of the four side faces. Use the perimeter of the base. Then add the two bases.",
    );
  },
  (i) => {
    const [r, h] = at(cylinders, i);
    return q(
      `A closed right cylinder has a ${i % 2 ? `diameter of ${2 * r}` : `radius of ${r}`} cm and a height of ${h} cm. Its lateral area is aπ cm². Its total surface area is bπ cm². Find a and b.`,
      [
        ["a", 2 * r * h],
        ["b", 2 * r * h + 2 * r * r],
      ],
      "The curved side becomes a rectangle when you open it. One side of this rectangle is the circumference. Then add two circles.",
    );
  },
  (i) => {
    const [a, b, c, h] = at(wedges, i);
    return q(
      `A closed right prism has a height of ${h} m. Each base is a right triangle with sides of ${a} m, ${b} m and ${c} m. Find the area of one base, the lateral area and the total surface area.`,
      [
        ["Area of one base in m²", (a * b) / 2],
        ["Lateral area in m²", (a + b + c) * h],
        ["Total surface area in m²", (a + b + c) * h + a * b],
      ],
      "The two perpendicular sides of the triangle are its base and height. The prism has three rectangular faces and two triangles.",
    );
  },
  (i) => {
    const [r, h] = at(lateralRows, i);
    return q(
      `A closed right cylinder has a lateral area of ${2 * r * h}π m² and a height of ${h} m. Find its radius. The total surface area is kπ m². Find k.`,
      [
        ["Radius in meters", r],
        ["k", 2 * r * h + 2 * r * r],
      ],
      "Write the lateral area rule with the known numbers. Solve for the radius. Then add the two circular ends.",
    );
  },
  (i) => {
    const [a, b, c] = at(openRows, i);
    if (c === 0)
      return q(
        i % 4 === 1
          ? `A paper label covers the curved side of a can. The can has a radius of ${a} cm and a height of ${b} cm. The label does not overlap. Find the area of the label. Then find the area of paper for 12 cans. ${EXACT_LAST}`
          : `A metal pipe is a cylinder with two open ends. It has a radius of ${a} cm and a length of ${b} cm. Find the area of its outer curved side. Then find this area for 12 pipes. ${EXACT_LAST}`,
        [
          ["Area for one, in cm², to the nearest tenth", tenth(2 * Math.PI * a * b)],
          ["Area for 12, in cm², to the nearest tenth", tenth(24 * Math.PI * a * b)],
        ],
        "Decide which surfaces are part of the area. The circular ends are not part of it.",
      );
    const side = 2 * (a + b) * c;
    return q(
      i % 4 === 0
        ? `A room is ${a} ft long, ${b} ft wide and ${c} ft high. You paint the four walls and the ceiling. Do not subtract doors or windows. Find the area of the walls. Then find the total area to paint.`
        : `An open box has a bottom but no top. It is ${a} ft long, ${b} ft wide and ${c} ft high. Find the lateral area. Then find the total area of the outer surface.`,
      [
        [i % 4 === 0 ? "Area of the four walls in ft²" : "Lateral area in ft²", side],
        ["Total area in ft²", side + a * b],
      ],
      "Make a list of the faces. Decide which faces are part of the area. Then add only those faces.",
    );
  },
  (i) => {
    const [name, p, b, h] = at(polygonPrisms, i);
    return q(
      `Each base of a closed right prism is a ${name}. The perimeter of one base is ${p} in. and its area is ${b} square inches. The prism is ${h} in. high. Find the lateral area and the total surface area.`,
      [
        ["Lateral area in square inches", p * h],
        ["Total surface area in square inches", round(p * h + 2 * b, 6)],
      ],
      "The side faces make one long rectangle when you open the prism. Its length is the perimeter of the base.",
    );
  },
);

// ---------- 601: pyramids and cones ----------

/** [base side, slant height]. */
const slantPyramids = [
  [6, 5],
  [10, 12],
  [8, 7],
  [14, 9],
  [5, 11],
  [12, 8.5],
  [20, 16],
  [9, 6],
  [16, 13],
  [7, 10],
];
/** [radius, slant height]. */
const slantCones = [
  [4, 9],
  [6, 14],
  [3, 8],
  [10, 13],
  [5, 7.5],
  [7, 12],
  [2, 11],
  [12, 15],
  [9, 20],
  [8, 10.5],
];
/** [half of the base side or radius, perpendicular height, slant height]. */
const slantTriples = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [6, 8, 10],
  [12, 5, 13],
  [9, 12, 15],
  [7, 24, 25],
  [20, 21, 29],
  [12, 16, 20],
  [10, 24, 26],
];
const hatNames = ["paper hat", "party hat", "lamp shade cover", "paper cup", "plant cover"];
/** [base, number of sides, side, area of the base, slant height]. */
const otherPyramids: [string, number, number, number, number][] = [
  ["regular hexagon", 6, 4, 41.6, 9],
  ["equilateral triangle", 3, 6, 15.6, 10],
  ["regular pentagon", 5, 8, 110.1, 12],
  ["regular octagon", 8, 5, 120.7, 11],
  ["equilateral triangle", 3, 10, 43.3, 14],
  ["regular hexagon", 6, 10, 259.8, 15],
  ["regular pentagon", 5, 6, 61.9, 7],
  ["equilateral triangle", 3, 14, 84.9, 9],
  ["regular octagon", 8, 3, 43.5, 8],
  ["regular hexagon", 6, 6, 93.5, 13],
];
/** [radius or base side, slant height] for a given lateral area. */
const inverseRows = [
  [5, 9],
  [6, 11],
  [8, 13],
  [10, 8],
  [3, 14],
  [12, 7],
  [7, 15],
  [4, 9.5],
  [11, 16],
  [14, 12],
];

const pyramidCone = rotate(
  (i) => {
    const [s, l] = at(slantPyramids, i);
    return q(
      `A regular square pyramid has a base side of ${s} m. The slant height is ${l} m. Find its lateral area and its total surface area.`,
      [
        ["Lateral area in m²", 2 * s * l],
        ["Total surface area in m²", 2 * s * l + s * s],
      ],
      "Each side face is a triangle. The slant height is the height of this triangle. Then add the base.",
    );
  },
  (i) => {
    const [r, l] = at(slantCones, i);
    return q(
      `A closed right cone has a ${i % 2 ? `diameter of ${2 * r}` : `radius of ${r}`} cm and a slant height of ${l} cm. Its lateral area is aπ cm². Its total surface area is bπ cm². Find a and b.`,
      [
        ["a", r * l],
        ["b", r * l + r * r],
      ],
      "The lateral area uses the radius and the slant height. The base of a closed cone is one circle.",
    );
  },
  (i) => {
    const [half, h, l] = at(slantTriples, i);
    const s = 2 * half;
    return q(
      `A regular square pyramid has a base side of ${s} ft. Its perpendicular height is ${h} ft. Find the slant height, the lateral area and the total surface area.`,
      [
        ["Slant height in feet", l],
        ["Lateral area in ft²", 2 * s * l],
        ["Total surface area in ft²", 2 * s * l + s * s],
      ],
      "Draw a right triangle inside the pyramid. Its legs are the perpendicular height and half of the base side.",
    );
  },
  (i) => {
    const [r, h, l] = at(slantTriples, i + 5);
    return q(
      `A ${at(hatNames, i)} has the shape of a right cone with no base. The radius is ${r} cm. The perpendicular height is ${h} cm. Find the slant height. The area of the material is kπ cm². Find k.`,
      [
        ["Slant height in cm", l],
        ["k", r * l],
      ],
      "The radius, the perpendicular height and the slant height make a right triangle. The material covers only the curved side.",
    );
  },
  (i) => {
    const [name, n, s, b, l] = at(otherPyramids, i);
    return q(
      `The base of a regular pyramid is a${name.startsWith("e") ? "n" : ""} ${name} with sides of ${s} in. The area of the base is ${b} square inches. The slant height is ${l} in. Find the perimeter of the base, the lateral area and the total surface area.`,
      [
        ["Perimeter of the base in inches", n * s],
        ["Lateral area in square inches", (n * s * l) / 2],
        ["Total surface area in square inches", round((n * s * l) / 2 + b, 6)],
      ],
      "Multiply half of the perimeter by the slant height to get the lateral area. A pyramid has only one base.",
    );
  },
  (i) => {
    const [r, l] = at(inverseRows, i);
    return i % 2
      ? q(
          `A regular square pyramid has a base side of ${r} m. Its lateral area is ${2 * r * l} m². Find its slant height and its total surface area.`,
          [
            ["Slant height in meters", l],
            ["Total surface area in m²", 2 * r * l + r * r],
          ],
          "Write the lateral area rule with the known numbers. Solve for the slant height.",
        )
      : q(
          `A closed right cone has a radius of ${r} m. Its lateral area is ${r * l}π m². Find its slant height. The total surface area is kπ m². Find k.`,
          [
            ["Slant height in meters", l],
            ["k", r * l + r * r],
          ],
          "Write the lateral area rule with the known numbers. Solve for the slant height.",
        );
  },
);

// ---------- 602: spheres and composite solids ----------

const sphereRadii = [5, 9, 3, 7, 12, 4.5, 10, 6, 15, 2.5];
const greatCircles = [6, 8, 11, 3, 10, 7, 20, 4, 1.5, 14];
/** [outer radius, inner radius, height]. */
const hollow = [
  [3, 2.5, 8],
  [5, 4, 10],
  [6, 3, 7],
  [4, 1, 12],
  [10, 8, 5],
  [2, 1.5, 9],
  [7, 5, 20],
  [8, 6, 3],
  [9, 7, 11],
  [4.5, 2, 6],
];
/** [radius, height of the cylinder]. A height of 0 is a closed hemisphere. */
const domes = [
  [4, 10],
  [6, 0],
  [5, 12],
  [9, 0],
  [3, 15],
  [2, 0],
  [10, 25],
  [7, 0],
  [8, 9],
  [11, 0],
];
/** [radius, height of the cylinder, slant height of the cone]. */
const coneTops = [
  [3, 10, 5],
  [5, 8, 13],
  [4, 9, 7],
  [6, 12, 10],
  [2, 15, 6],
  [8, 5, 17],
  [7, 11, 9],
  [9, 4, 15],
  [10, 6, 12],
  [1.5, 14, 4],
];
/** [length, width and height of the large box, then of the small box]. */
const stacks = [
  [10, 8, 5, 4, 3, 2],
  [12, 12, 6, 5, 5, 4],
  [9, 7, 3, 6, 2, 5],
  [20, 10, 4, 8, 6, 3],
  [15, 6, 8, 7, 4, 2],
  [8, 8, 8, 3, 3, 6],
  [14, 9, 5, 10, 5, 4],
  [16, 11, 2, 6, 6, 7],
  [11, 10, 7, 9, 3, 5],
  [18, 5, 6, 4, 4, 9],
];

const sphereComposite = rotate(
  (i) => {
    const r = at(sphereRadii, i);
    return q(
      `A sphere has a ${i % 2 ? `diameter of ${2 * r}` : `radius of ${r}`} cm. Its exact surface area is kπ cm². Find k. Then find the surface area with a calculator.`,
      [
        ["k", 4 * r * r],
        ["Surface area in cm², to the nearest tenth", tenth(4 * Math.PI * r * r)],
      ],
      "Find the radius first. The surface area of a sphere is equal to the area of four circles with the same radius.",
    );
  },
  (i) => {
    const r = at(greatCircles, i);
    return q(
      `A great circle of a sphere has the same center and radius as the sphere. ${i % 2 ? `The area of this circle is ${r * r}π cm².` : `The circumference of this circle is ${2 * r}π cm.`} Find the radius. The surface area of the sphere is kπ cm². Find k.`,
      [
        ["Radius in cm", r],
        ["k", 4 * r * r],
      ],
      `Use the rule for the ${i % 2 ? "area" : "circumference"} of a circle to find the radius. Then use the rule for a sphere.`,
    );
  },
  (i) => {
    const [a, b, h] = at(hollow, i);
    const [outer, inner, ring] = [2 * a * h, 2 * b * h, a * a - b * b];
    return q(
      `A hollow cylinder has an outer radius of ${a} ft, an inner radius of ${b} ft and a height of ${h} ft. Both ends are open. The surface has an outer wall, an inner wall and two end rings. Each area has the form kπ ft². Enter k for each area.`,
      [
        ["k for the outer wall", outer],
        ["k for the inner wall", inner],
        ["k for one end ring", ring],
        ["k for the total area", outer + inner + 2 * ring],
      ],
      "Each wall is the curved side of a cylinder. A ring is a large circle without a small circle. Count both rings.",
    );
  },
  (i) => {
    const [r, h] = at(domes, i);
    return h === 0
      ? q(
          `A solid hemisphere has a radius of ${r} m. Its surface has a curved part and one flat circle. The curved part has an area of aπ m². The total surface area is bπ m². Find a and b.`,
          [
            ["a", 2 * r * r],
            ["b", 3 * r * r],
          ],
          "The curved part is half of a sphere. Then add the flat circle.",
        )
      : q(
          `A silo is a cylinder with a hemisphere on top. Both have a radius of ${r} m. The cylinder is ${h} m high. The outer area does not include the floor. The hemisphere has a curved area of aπ m². The total outer area is bπ m². Find a and b.`,
          [
            ["a", 2 * r * r],
            ["b", 2 * r * r + 2 * r * h],
          ],
          "The hemisphere is half of a sphere. The circle between the two solids is not on the outside.",
        );
  },
  (i) => {
    const [r, h, l] = at(coneTops, i);
    return q(
      `A solid ${i % 2 ? "model rocket" : "wooden toy"} is a cylinder with a cone on top. Both have a radius of ${r} cm. The cylinder is ${h} cm high. The slant height of the cone is ${l} cm. Each area has the form kπ cm². Enter k for each area.`,
      [
        ["k for the curved side of the cylinder", 2 * r * h],
        ["k for the curved side of the cone", r * l],
        ["k for the total surface area, with the bottom", 2 * r * h + r * l + r * r],
      ],
      "Make a list of the surfaces on the outside. The circle between the cone and the cylinder is not on the outside.",
    );
  },
  (i) => {
    const [a, b, c, d, e, f] = at(stacks, i);
    const [big, side] = [2 * (a * b + a * c + b * c), 2 * (d + e) * f];
    return q(
      `A small rectangular box stands on top of a large rectangular box. They make one solid. The large box is ${a} in. long, ${b} in. wide and ${c} in. high. The small box is ${d} in. long, ${e} in. wide and ${f} in. high. Find the full surface area of the large box alone. Then find the total surface area of the solid, with the bottom.`,
      [
        ["Surface area of the large box alone, in square inches", big],
        ["Total surface area of the solid, in square inches", big + side],
      ],
      "The small box covers a part of the large top. Compare that part with the top of the small box. Then count the other faces.",
    );
  },
);

// ---------- 603: planes of symmetry ----------

const BASES: Record<number, string> = {
  3: "an equilateral triangle",
  5: "a regular pentagon",
  6: "a regular hexagon",
  7: "a regular heptagon",
  8: "a regular octagon",
  9: "a regular nonagon",
};
/** [number of sides of the base, whether it is a prism]. */
const symmetrySolids: [number, boolean][] = [
  [3, true],
  [5, false],
  [6, true],
  [8, false],
  [5, true],
  [3, false],
  [8, true],
  [6, false],
  [7, true],
  [9, false],
  [9, true],
  [7, false],
];
const symmetryBoxes = [
  [6, 4, 10],
  [6, 6, 10],
  [8, 8, 8],
  [3, 5, 12],
  [9, 4, 4],
  [2, 7, 5],
  [5, 5, 5],
  [7, 12, 7],
  [14, 9, 3],
  [11, 11, 8],
  [12, 12, 12],
  [10, 1, 6],
];
/** [size in x, y and z, axis that is perpendicular to the plane]. */
const middleCuts = [
  [4, 6, 9, 2],
  [5, 5, 8, 2],
  [7, 3, 7, 1],
  [10, 4, 6, 0],
  [9, 6, 6, 0],
  [8, 11, 3, 1],
  [12, 5, 7, 2],
  [6, 14, 6, 1],
  [3, 8, 10, 0],
  [11, 11, 4, 2],
  [16, 9, 5, 1],
  [2, 12, 7, 0],
];
const VERDICTS = [
  "It is a plane of symmetry",
  "It is not. The parts have equal volumes, but they are not mirror images",
  "It is not. The parts have different volumes",
];
/** [size in x, y and z, x-value of the plane]. The value 0 is the diagonal plane. */
const boxPlanes = [
  [8, 5, 3, 4],
  [6, 4, 10, 0],
  [10, 7, 2, 3],
  [5, 5, 9, 0],
  [12, 5, 4, 0],
  [9, 6, 4, 2],
  [7, 8, 5, 3.5],
  [15, 4, 3, 9],
  [3, 10, 6, 0],
  [14, 3, 5, 7],
  [8, 9, 2, 6],
  [4, 7, 11, 0],
];
type RoundSolid = "cylinder" | "cone" | "sphere";
/** [solid, radius, height, height of the horizontal plane]. The plane −1 contains the axis. */
const roundCuts: [RoundSolid, number, number, number][] = [
  ["cylinder", 5, 8, 4],
  ["cone", 6, 10, 5],
  ["cylinder", 4, 11, -1],
  ["cone", 9, 12, 8],
  ["sphere", 7, 14, 7],
  ["cylinder", 3, 10, 2],
  ["cone", 8, 15, -1],
  ["cylinder", 10, 6, 5],
  ["cylinder", 6, 9, -1],
  ["cone", 12, 20, 5],
  ["cone", 5, 7, -1],
  ["cylinder", 2.5, 14, 7],
];
const SHAPES = ["Circle", "Rectangle that is not a square", "Square", "Triangle"];

const symmetryPlanes = rotate(
  (i) => {
    const [n, prism] = at(symmetrySolids, i);
    return q(
      prism
        ? `Each base of a right prism is ${BASES[n]}. The height of the prism is not equal to a side of the base. Count its planes of symmetry.`
        : `The base of a pyramid is ${BASES[n]}. The vertex is directly above the center of the base. The slanted edges are longer than the base edges. Count its planes of symmetry.`,
      [
        ["Number of symmetry planes perpendicular to the base", n],
        ["Number of symmetry planes parallel to the base", prism ? 1 : 0],
        ["Total number of planes of symmetry", prism ? n + 1 : n],
      ],
      "Each line of symmetry of the base gives one perpendicular plane. Then ask if the top and the bottom of the solid are mirror images.",
    );
  },
  (i) => {
    const [a, b, c] = at(symmetryBoxes, i);
    const equal = new Set([a, b, c]).size;
    return q(
      `A solid rectangular prism has all its points with 0 ≤ x ≤ ${a}, 0 ≤ y ≤ ${b} and 0 ≤ z ≤ ${c}. Three of its planes of symmetry are parallel to faces. Find these planes. Then find the total number of planes of symmetry. Count diagonal planes too, if they are planes of symmetry.`,
      [
        ["Plane of symmetry: x =", a / 2],
        ["Plane of symmetry: y =", b / 2],
        ["Plane of symmetry: z =", c / 2],
        ["Total number of planes of symmetry", equal === 3 ? 3 : equal === 2 ? 5 : 9],
      ],
      "A plane of symmetry parallel to two faces is halfway between them. A diagonal plane works only when it goes along the diagonals of square faces.",
    );
  },
  (i) => {
    const row = at(middleCuts, i);
    const k = row[3];
    const [u, v] = [0, 1, 2].filter((j) => j !== k).map((j) => row[j]);
    const name = ["x", "y", "z"][k];
    return q(
      `A solid rectangular prism has edges of ${row[0]} cm in the x-direction, ${row[1]} cm in the y-direction and ${row[2]} cm in the z-direction. A plane of symmetry is perpendicular to the ${name}-direction. Describe the cross section in this plane. Then find its distance from the nearest parallel face.`,
      [
        ["Shape of the cross section", u === v ? SHAPES[2] : SHAPES[1], SHAPES],
        ["Area of the cross section in cm²", u * v],
        ["Distance from the plane to a parallel face, in cm", row[k] / 2],
      ],
      "The cross section has the same size as the two faces that are parallel to the plane. Compare its two edges.",
    );
  },
  (i) => {
    const [a, b, c, x] = at(boxPlanes, i);
    const volume = a * b * c;
    const small = x === 0 ? volume / 2 : Math.min(x, a - x) * b * c;
    const verdict = x === 0 ? (a === b ? 0 : 1) : 2 * x === a ? 0 : 2;
    return q(
      `A solid rectangular prism stands on a base of ${a} cm by ${b} cm. Its height is ${c} cm. A plane ${x === 0 ? "contains one diagonal of the base and is perpendicular to the base" : `is parallel to the ${b} cm by ${c} cm faces. It is ${x} cm from the left face and ${a - x} cm from the right face`}. The plane cuts the prism into two parts. Find the volume of the smaller part. If the parts are equal, give the volume of one part. Then decide if the plane is a plane of symmetry.`,
      [
        ["Volume of the part in cm³", small],
        ["Decision about the plane", VERDICTS[verdict], VERDICTS],
      ],
      "Find the volume of each part. Then imagine a mirror in the plane. Check if the image of each vertex is also a vertex of the prism.",
    );
  },
  (i) => {
    const [solid, r, h, z] = at(roundCuts, i);
    const start = {
      cylinder: `A right cylinder has a radius of ${r} cm and a height of ${h} cm. It stands on its base.`,
      cone: `A right cone has a radius of ${r} cm and a height of ${h} cm. It stands on its base.`,
      sphere: `A sphere has a radius of ${r} cm. It touches a table.`,
    }[solid];
    const cut =
      z < 0
        ? "A plane contains the axis of the solid."
        : `A horizontal plane cuts the solid ${z} cm above the ${solid === "sphere" ? "table" : "base"}.`;
    const width = z < 0 || solid !== "cone" ? 2 * r : (2 * r * (h - z)) / h;
    const symmetric = z < 0 || (solid !== "cone" && 2 * z === h);
    return q(
      `${start} ${cut} Describe the cross section. Then decide if the plane is a plane of symmetry of the solid.`,
      [
        [
          "Shape of the cross section",
          z >= 0 ? SHAPES[0] : solid === "cone" ? SHAPES[3] : SHAPES[1],
          SHAPES,
        ],
        ["Greatest horizontal width of the cross section, in cm", width],
        yes("Is the plane a plane of symmetry?", symmetric),
      ],
      "Imagine the cut. A plane of symmetry must make the two parts mirror images of each other.",
    );
  },
);

// ---------- 604: cross sections ----------

const SECTIONS = ["Circle", "Hexagon", "Square", "Triangle"];
/** [index of the shape, size of the base, height, distance from the vertex, whether the base distance is given]. */
const parallelCuts: [number, number, number, number, boolean][] = [
  [0, 15, 12, 4, false],
  [2, 12, 9, 6, false],
  [1, 10, 15, 9, true],
  [3, 8, 20, 5, false],
  [0, 6, 14, 7, true],
  [2, 20, 16, 4, true],
  [1, 9, 18, 6, false],
  [3, 14, 10, 5, true],
  [0, 21, 24, 16, true],
  [2, 15, 25, 10, false],
  [1, 16, 12, 3, false],
  [3, 18, 27, 21, true],
];
const cutSolids = [
  ["cone", "base radius", "Radius"],
  ["pyramid with a regular hexagon as its base", "base side", "Side"],
  ["pyramid with a square base", "base side", "Side"],
  ["pyramid with an equilateral triangle as its base", "base side", "Side"],
];
const CUT_SHAPES = ["Circle", "Rectangle that is not a square", "Square", "Triangle"];
/** [text of the cut, index of the shape, area]. */
const directCuts: [string, number, number][] = [
  [
    "A right cylinder has a radius of 5 cm and a height of 8 cm. A plane contains the axis of the cylinder.",
    1,
    80,
  ],
  ["A cube has edges of 7 cm. A plane cuts it parallel to one of its faces.", 2, 49],
  [
    "A right cone has a radius of 6 cm and a height of 11 cm. A plane contains the axis of the cone.",
    3,
    66,
  ],
  [
    "A right cylinder has a radius of 4 cm and a height of 13 cm. A plane cuts it parallel to its bases.",
    0,
    16,
  ],
  [
    "A right prism has a height of 12 cm. Each base is a right triangle with perpendicular sides of 5 cm and 8 cm. A plane cuts it parallel to its bases.",
    3,
    20,
  ],
  [
    "A right rectangular prism has a base of 9 cm by 4 cm and a height of 10 cm. A plane cuts it parallel to its base.",
    1,
    36,
  ],
  [
    "A right cylinder has a radius of 6 cm and a height of 12 cm. A plane contains the axis of the cylinder.",
    2,
    144,
  ],
  [
    "A right cylinder has a radius of 9 cm and a height of 5 cm. A plane cuts it parallel to its bases.",
    0,
    81,
  ],
  [
    "A right prism has a height of 9 cm. Each base is a square with sides of 6 cm. A plane cuts it perpendicular to the bases and parallel to a side face.",
    1,
    54,
  ],
  [
    "A right cone has a radius of 10 cm and a height of 7 cm. A plane contains the axis of the cone.",
    3,
    70,
  ],
  ["A sphere has a radius of 8 cm. A plane contains the center of the sphere.", 0, 64],
  [
    "A right prism has a height of 15 cm. Each base is a square with sides of 11 cm. A plane cuts it parallel to its bases.",
    2,
    121,
  ],
];
/** [base side, height, kind of cut, distance]. Kinds: 0 parallel to the base, 1 through the vertex, 2 not through the vertex. */
const pyramidCuts = [
  [12, 9, 1, 0],
  [10, 15, 2, 3],
  [18, 12, 0, 4],
  [8, 6, 2, 1],
  [20, 10, 0, 5],
  [14, 11, 1, 0],
  [9, 21, 0, 7],
  [16, 13, 1, 0],
  [15, 8, 2, 4],
  [11, 14, 1, 0],
  [24, 16, 0, 12],
  [13, 17, 2, 2],
];
const PYRAMID_SHAPES = ["Square", "Triangle", "Trapezoid"];
const SIDED = ["Triangle", "Quadrilateral", "Pentagon", "Hexagon", "Heptagon", "Octagon"];
/** [solid, number of faces, faces that the plane cuts, number of sides to test]. */
const faceCuts: [string, number, number, number][] = [
  ["cube", 6, 5, 8],
  ["triangular prism", 5, 4, 5],
  ["square pyramid", 5, 3, 6],
  ["hexagonal prism", 8, 6, 7],
  ["cube", 6, 3, 6],
  ["pentagonal prism", 7, 5, 8],
  ["hexagonal pyramid", 7, 4, 6],
  ["triangular prism", 5, 3, 7],
  ["cube", 6, 4, 7],
  ["hexagonal prism", 8, 7, 8],
  ["pentagonal pyramid", 6, 6, 5],
  ["square pyramid", 5, 5, 7],
];
const SOLIDS = ["Cone", "Cylinder", "Sphere", "Square prism", "Square pyramid", "Triangular prism"];
const describedSections = [
  (k: number): [string, string, number] => [
    `Each cut parallel to the base gives a circle. The circles have different sizes. A cut that contains the axis gives a triangle with a base of ${8 + 6 * k} cm and a height of ${9 + 2 * k} cm.`,
    "Radius of the base in cm",
    4 + 3 * k,
  ],
  (k: number): [string, string, number] => [
    `Each cut parallel to the bases gives a circle. The circles all have the same size. A cut that contains the axis gives a rectangle. It is ${10 + 8 * k} cm wide and ${7 + 4 * k} cm high.`,
    "Radius of the base in cm",
    5 + 4 * k,
  ],
  (k: number): [string, string, number] => [
    `Each plane that cuts the solid gives a circle. The largest circle has a diameter of ${14 + 8 * k} cm.`,
    "Radius of the solid in cm",
    7 + 4 * k,
  ],
  (k: number): [string, string, number] => [
    `Each cut parallel to the bases gives a square with an area of ${25 + 24 * k} cm². The solid has six faces.`,
    "Side of the base in cm",
    5 + 2 * k,
  ],
  (k: number): [string, string, number] => [
    `Each cut parallel to the base gives a square. The squares get smaller near the top. A cut halfway between the base and the vertex gives a square with sides of ${4 + 5 * k} cm.`,
    "Side of the base in cm",
    8 + 10 * k,
  ],
  (k: number): [string, string, number] => [
    `Each cut parallel to the bases gives an equilateral triangle with a perimeter of ${18 + 9 * k} cm. The triangles all have the same size.`,
    "Side of the base in cm",
    6 + 3 * k,
  ],
];

const crossSections = rotate(
  (i) => {
    const [kind, s, h, d, fromBase] = at(parallelCuts, i);
    const [solid, given, asked] = cutSolids[kind];
    return q(
      `A solid ${solid} has a ${given} of ${s} cm and a height of ${h} cm. A plane parallel to the base cuts the solid ${fromBase ? h - d : d} cm ${fromBase ? "above the base" : "from the vertex"}. Identify the cross section and find its size.`,
      [
        ["Shape of the cross section", SECTIONS[kind], SECTIONS],
        [`${asked} of the cross section in cm`, (s * d) / h],
      ],
      "The part above the plane is similar to the full solid. Compare the heights, both measured from the vertex.",
    );
  },
  (i) => {
    const [text, shape, area] = at(directCuts, i);
    return q(
      `${text} Identify the cross section and find its area.${shape === 0 ? " The area is kπ cm². Enter k." : ""}`,
      [
        ["Shape of the cross section", CUT_SHAPES[shape], CUT_SHAPES],
        [shape === 0 ? "k" : "Area of the cross section in cm²", area],
      ],
      "Imagine the flat surface that the cut makes. Find its lengths from the radius, the edges and the height of the solid.",
    );
  },
  (i) => {
    const [s, h, kind, d] = at(pyramidCuts, i);
    const cut = [
      `A plane parallel to the base cuts the pyramid ${d} cm from the vertex.`,
      "A plane is perpendicular to the base and parallel to one side of the base. It goes through the vertex.",
      `A plane is perpendicular to the base and parallel to one side of the base. It is ${d} cm from the center of the base, so it does not go through the vertex.`,
    ][kind];
    return q(
      `A regular square pyramid has a base side of ${s} cm and a height of ${h} cm. ${cut} Identify the cross section. The plane cuts some faces along a line segment. Count these faces. The base can be one of them. Then find the lowest horizontal side of the cross section.`,
      [
        ["Shape of the cross section", PYRAMID_SHAPES[kind], PYRAMID_SHAPES],
        ["Number of faces that the plane cuts along a segment", kind === 1 ? 3 : 4],
        ["Length of the lowest horizontal side in cm", kind === 0 ? (s * d) / h : s],
      ],
      "Follow the plane from face to face. Each face that it cuts gives one side of the cross section.",
    );
  },
  (i) => {
    const [solid, faces, cut, test] = at(faceCuts, i);
    return q(
      `A plane cuts a ${solid}. It cuts exactly ${cut} faces along line segments. Name the cross section. Then decide if a different plane can give a cross section with ${test} sides.`,
      [
        ["Name of the cross section", SIDED[cut - 3], SIDED],
        [`Number of faces of a ${solid}`, faces],
        yes(`Can a cross section of this solid have ${test} sides?`, test <= faces),
      ],
      "Each face that the plane cuts gives one side of the cross section. Compare the number of sides with the number of faces.",
    );
  },
  (i) => {
    const kind = (i * 5) % 6;
    const [text, label, size] = describedSections[kind](Math.floor(i / 6));
    return q(
      `A solid is one of these: a cone, a cylinder, a sphere, a square prism, a square pyramid or a triangular prism. ${text} Identify the solid and find the length.`,
      [
        ["Solid", SOLIDS[kind], SOLIDS],
        [label, size],
      ],
      "Compare the sections at different levels. Equal sections and sections that get smaller come from different kinds of solids.",
    );
  },
);

const ID = "math.us-hs.skill.";
export const b47: SkillQuestions[] = [
  {
    id: `${ID}apply-angle-measure-relationships-to-find-arc-measures-and-u`,
    make: unknownArcs,
  },
  {
    id: `${ID}find-angle-measures-formed-by-chords-tangents-and-secants-in`,
    make: rotate(...only(circleAngles, 5, 0, 2, 3, 4)),
  },
  {
    id: `${ID}construct-the-circumcircle-of-a-triangle-in-the-coordinate-plane`,
    make: circumcircle,
  },
  { id: `${ID}construct-the-incircle-of-a-triangle`, make: incircle },
  {
    id: `${ID}find-points-of-intersection-between-a-circle-and-a-line-appl`,
    make: circleLine,
  },
  {
    id: `${ID}apply-parabolic-equations-to-real-world-contexts-highways-tu`,
    make: parabolaContexts,
  },
  {
    id: `${ID}write-the-equation-of-a-parabola-given-the-focus-and-directr`,
    make: focusDirectrix,
  },
  {
    id: `${ID}find-areas-of-parallelograms-and-rhombuses-using-appropriate`,
    make: parallelogramAreas,
  },
  {
    id: `${ID}find-areas-of-trapezoids-and-kites-solve-real-world-area-pro`,
    make: trapezoidKite,
  },
  {
    id: `${ID}find-the-area-of-composite-figures-involving-regular-polygon`,
    make: composite,
  },
  {
    id: `${ID}identify-the-center-radius-apothem-and-central-angle-of-a-re`,
    make: regularPolygons,
  },
  { id: `${ID}find-the-area-of-a-circle-and-relate-diameter-and-radius`, make: circleArea },
  { id: `${ID}find-the-area-of-a-sector-of-a-circle`, make: sectorArea },
  {
    id: `${ID}find-lateral-areas-and-surface-areas-of-prisms-and-cylinders`,
    make: prismCylinder,
  },
  {
    id: `${ID}find-lateral-areas-and-surface-areas-of-pyramids-and-cones`,
    make: pyramidCone,
  },
  { id: `${ID}find-surface-areas-of-spheres-and-composite-solids`, make: sphereComposite },
  {
    id: `${ID}describe-planes-of-symmetry-for-three-dimensional-solids-ide`,
    make: symmetryPlanes,
  },
  { id: `${ID}identify-cross-sections-of-solids`, make: crossSections },
];
