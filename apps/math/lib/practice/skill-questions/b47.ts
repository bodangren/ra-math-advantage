import { choice, q, round, yes } from "../im3-questions";
import { later, type SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
const num = (x: number) => String(x).replace("-", "−");
const point = (x: number, y: number) => `(${num(x)}, ${num(y)})`;
const tenth = (x: number) => round(x, 1);
/** A variable minus a number, such as x − 3 or x + 2. */
const minus = (v: string, h: number) => (h === 0 ? v : `${v} ${h > 0 ? "−" : "+"} ${Math.abs(h)}`);
const square = (v: string, h: number) => (h === 0 ? `${v}²` : `(${minus(v, h)})²`);
const linear = (a: number, b: number) => `${a}x ${b < 0 ? "−" : "+"} ${Math.abs(b)}`;
/** The parabola (u − a)² = m(v − b). */
const parabolaText = (u: string, a: number, m: number, v: string, b: number) =>
  `${square(u, a)} = ${num(m)}${b === 0 ? v : `(${minus(v, b)})`}`;
const EXACT_LAST = "Do not round before the last step.";
/** The first 60 rows of a list in a mixed order that is always the same. */
const mixed = <T>(make: () => T[]) =>
  later(() => {
    const rows = make();
    let state = 11;
    for (let i = rows.length - 1; i > 0; i--) {
      state = (state * 48271) % 2147483647;
      const j = state % (i + 1);
      [rows[i], rows[j]] = [rows[j], rows[i]];
    }
    return rows.slice(0, 60);
  });
/** Whole numbers from a to b. */
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
const cross = <A, B>(first: readonly A[], second: readonly B[]) =>
  first.flatMap((a) => second.map((b): [A, B] => [a, b]));
/** Legs and hypotenuse of right triangles. */
const TRIPLES: [number, number, number][] = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [6, 8, 10],
  [9, 12, 15],
  [7, 24, 25],
  [20, 21, 29],
  [12, 16, 20],
  [10, 24, 26],
  [15, 20, 25],
  [16, 30, 34],
  [18, 24, 30],
  [12, 35, 37],
  [14, 48, 50],
  [9, 40, 41],
];
/** Each right triangle with its legs in both orders. */
const legs = mixed(() =>
  TRIPLES.flatMap(([a, b, c]) => [
    [a, b, c],
    [b, a, c],
  ]),
);
/** A small whole number for a coordinate. */
const place = (i: number, step: number) => ((i * step) % 11) - 5;

// ---------- 586: unknown arcs and angles ----------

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
  [52, 160, true],
  [27, 50, false],
  [38, 120, true],
  [45, 35, false],
  [29, 99, true],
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
  [60, 50],
  [105, 120],
  [82, 61],
  [118, 150],
  [69, 90],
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
  [10, 6, 14, 5, 20],
  [13, 3, 11, 6, -8],
  [7, 12, 6, 8, 4],
  [17, 5, -5, 3, 9],
  [22, 3, 14, 2, -4],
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
  [17, 8, 14, 3, 9],
  [8, 20, -10, 5, 10],
  [19, 7, 7, 2, 12],
  [22, 6, 8, 3, -16],
  [25, 5, 15, 2, -10],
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
      `Two chords cross inside a circle. One of the angles measures ${num((p + r) / 2)}°. The arc of this angle measures (${linear(a, b)})°. The arc of its vertical angle measures ${r}°. Find the arc of the angle in degrees. Then find x.`,
      [
        ["Arc of the angle, in degrees", p],
        ["x", x],
      ],
      "The angle is half the sum of the two arcs. Find the unknown arc first. Then write an equation for x.",
    );
  },
  (i) => {
    const [x, a, b, c, d] = at(outsideAlgebra, i);
    const [far, near] = [a * x + b, c * x + d];
    const known = i % 4 > 1;
    return q(
      `${i % 2 ? "Two secants" : "A tangent and a secant"} meet outside a circle at an angle of ${num((far - near) / 2)}°. The far arc between the lines measures ${known ? `${far}°` : `(${linear(a, b)})°`}. The near arc measures ${known ? `(${linear(c, d)})°` : `${near}°`}. Find the ${known ? "near" : "far"} arc in degrees. Then find x.`,
      [
        [`${known ? "Near" : "Far"} arc, in degrees`, known ? near : far],
        ["x", x],
      ],
      "The angle is half the difference of the two arcs. Find the unknown arc first. Then write an equation for x.",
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

// ---------- 589: incircle ----------

// ---------- 590: circle and line ----------

const chordScenes = [
  ["A sprinkler waters all the points inside", "A straight path", "ft"],
  ["A radio tower gives a signal to all the points inside", "A straight road", "km"],
  ["A lamp makes light on all the points inside", "A straight wall", "m"],
  ["A robot can clean all the points inside", "A straight rail", "m"],
];
// ---------- 592: parabolas in context ----------

const mirrorNames = ["flashlight", "car headlight", "stage light", "bicycle light", "searchlight"];
const dishScenes = [
  ["A satellite dish", "receiver", "cm"],
  ["A solar cooker", "pot", "cm"],
  ["A sound collector", "microphone", "cm"],
  ["A radio telescope", "receiver", "m"],
  ["A mirror for a heater", "heat source", "cm"],
];
// ---------- 593: focus and directrix ----------

const OPENINGS = ["Up", "Down", "Right", "Left"];
// ---------- 594: parallelograms and rhombuses ----------

// ---------- 595: trapezoids and kites ----------

// ---------- 596: composite figures ----------

const POLYGONS: Record<number, string> = {
  5: "pentagon",
  6: "hexagon",
  7: "heptagon",
  8: "octagon",
  9: "nonagon",
  10: "decagon",
  12: "dodecagon",
};
// ---------- 597: regular polygons ----------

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

const hatNames = ["paper hat", "party hat", "lamp shade cover", "paper cup", "plant cover"];
// ---------- 602: spheres and composite solids ----------

// ---------- 603: planes of symmetry ----------

const SHAPES = ["Circle", "Rectangle that is not a square", "Square", "Triangle"];

// ---------- 604: cross sections ----------

const SECTIONS = ["Circle", "Hexagon", "Square", "Triangle"];
const cutSolids = [
  ["cone", "base radius", "Radius"],
  ["pyramid with a regular hexagon as its base", "base side", "Side"],
  ["pyramid with a square base", "base side", "Side"],
  ["pyramid with an equilateral triangle as its base", "base side", "Side"],
];
const CUT_SHAPES = ["Circle", "Rectangle that is not a square", "Square", "Triangle"];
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
    `Each cut parallel to the bases gives a square. The squares all have the same size. The perimeter of each square is ${20 + 8 * k} cm.`,
    "Side of the base in cm",
    5 + 2 * k,
  ],
  (k: number): [string, string, number] => [
    `Each cut parallel to the base gives a square. The squares get smaller near the top. The perimeter of the base is ${32 + 40 * k} cm.`,
    "Side of the base in cm",
    8 + 10 * k,
  ],
  (k: number): [string, string, number] => [
    `Each cut parallel to the bases gives an equilateral triangle with a perimeter of ${18 + 9 * k} cm. The triangles all have the same size.`,
    "Side of the base in cm",
    6 + 3 * k,
  ],
];

const ID = "math.us-hs.skill.";
// ---------- 588: circumcircle from coordinates ----------

const circumcircles = rotate(
  (i) => {
    const [a, b, d] = at(legs(), i);
    const [dx, dy] = [i % 2 ? -a : a, i % 4 < 2 ? b : -b];
    const [x, y] = [place(i, 3), place(i, 7)];
    return q(
      `Plot A${point(x, y)}, B${point(x + dx, y)} and C${point(x, y + dy)}. Construct the circle that goes through the three vertices. Draw the perpendicular bisectors of AB and AC first. Find the center and the radius of the circle.`,
      [
        ["Center: x-coordinate", x + dx / 2],
        ["Center: y-coordinate", y + dy / 2],
        ["Radius of the circle", d / 2],
      ],
      "Each perpendicular bisector goes through the midpoint of its side. The center is on both lines. The radius is the distance from the center to a vertex.",
    );
  },
  (i) => {
    const [r, a, b, u, v] = at(centeredTriangles(), i);
    const [h, k] = [place(i, 4), place(i, 9)];
    // Odd cases have a vertical side AB. Exchange the two coordinates.
    const p = (x: number, y: number) => (i % 2 ? point(k + y, h + x) : point(h + x, k + y));
    return q(
      `Plot A${p(-a, b)}, B${p(a, b)} and C${p(u, v)}. Construct the circle that goes through the three vertices. Find its center O and its radius.`,
      [
        ["Center O: x-coordinate", i % 2 ? k : h],
        ["Center O: y-coordinate", i % 2 ? h : k],
        ["Radius", r],
      ],
      "Start with the perpendicular bisector of AB. Then use a second side. O has the same distance from the three vertices.",
    );
  },
);
/** [radius, a, b, u, v]. The points (−a, b), (a, b) and (u, v) are on a circle with center (0, 0). */
const centeredTriangles = mixed(() =>
  [5, 10, 13, 15, 17, 20, 25].flatMap((r) => {
    const points = TRIPLES.flatMap(([a, b, c]) => {
      const m = r / c;
      return Number.isInteger(a * m) && Number.isInteger(b * m)
        ? cross([a * m, -a * m], [b * m, -b * m]).flatMap(([x, y]) => [
            [x, y],
            [y, x],
          ])
        : [];
    });
    return points.flatMap(([a, b]) =>
      a < 1 ? [] : points.filter(([, v]) => v !== b).map(([u, v]) => [r, a, b, u, v]),
    );
  }),
);

// ---------- 589: incircle from tangent segments ----------

const incircles = rotate(
  (i) => {
    const [a, b, c] = at(legs(), i);
    const r = (a + b - c) / 2;
    const [sx, sy] = [i % 2 ? -1 : 1, i % 4 < 2 ? 1 : -1];
    const [x, y] = [place(i, 5), place(i, 2)];
    return q(
      `Plot A${point(x, y)}, B${point(x + sx * a, y)} and C${point(x, y + sy * b)}. Side BC is ${c} units long. Construct the circle that is tangent to the three sides. Find its center I and its radius.`,
      [
        ["Radius", r],
        ["Center I: x-coordinate", x + sx * r],
        ["Center I: y-coordinate", y + sy * r],
      ],
      "Let the radius be r. The center is r units from each side. The two tangent segments from B are equal. The two from C are also equal. Use them to write BC.",
    );
  },
  (i) => {
    const [ab, bc, ca, r] = at(slantedTriangles(), i);
    const [x, y] = [place(i, 6), place(i, 8)];
    const af = (ab + ca - bc) / 2;
    return q(
      `Triangle ABC has A${point(x, y)} and B${point(x + ab, y)}. C is above AB. BC = ${bc} and CA = ${ca}. The bisectors of the angles meet at I. The perpendicular distance from I to CA is ${num(r)}. You draw the circle that is tangent to the three sides. It touches AB at F. Find AF, BF and the coordinates of I.`,
      [
        ["AF", af],
        ["BF", ab - af],
        ["I: x-coordinate", x + af],
        ["I: y-coordinate", y + r],
      ],
      "The two tangent segments from one vertex are equal. Let AF = t. Write the other segments with t. I has the same perpendicular distance from each side.",
    );
  },
);
/** [AB, BC, CA, radius of the incircle]. The sides are whole numbers. No angle is a right angle. */
const slantedTriangles = mixed(() =>
  cross(range(6, 30), range(5, 30)).flatMap(([ab, bc]) =>
    range(5, 30).flatMap((ca) => {
      const s = (ab + bc + ca) / 2;
      const r = Math.sqrt(((s - ab) * (s - bc) * (s - ca)) / s);
      const [p, t, h] = [ab, bc, ca].sort((m, n) => m - n);
      return p + t > h && bc !== ca && p * p + t * t !== h * h && s % 1 === 0 && (2 * r) % 1 === 0
        ? [[ab, bc, ca, r]]
        : [];
    }),
  ),
);

// ---------- 590: ends of a chord on a line ----------

const chordOnLine = (i: number): Question => {
  const [s0, d, r] = at(legs(), i);
  const s = i % 3 === 1 ? -s0 : s0;
  const [h, k] = [place(i, 3), place(i, 4) + 1];
  const v = i % 2 ? "x" : "y";
  const c = v === "x" ? h + s : k + s;
  const [other, mid] = v === "x" ? ["y", k] : ["x", h];
  const [who, line, unit] = at(chordScenes, i);
  return q(
    `${who} the circle with center ${point(h, k)} and radius ${r}. ${line} follows the line ${v} = ${num(c)}. The coordinates are in ${unit}. Write the equation of the circle. Use it to find the two ends of the part of the line that is inside the circle. Then find the length of this part.`,
    [
      [`Smaller ${other}-coordinate of an end`, mid - d],
      [`Larger ${other}-coordinate of an end`, mid + d],
      [`Length of the part inside the circle, in ${unit}`, 2 * d],
    ],
    "Substitute the value from the line into the equation of the circle. The other squared group can come from a positive or a negative number.",
  );
};

// ---------- 592: the focus of a mirror ----------

/** [half of the width, depth, m]. The parabola is x² = my. */
const mirrorRows = mixed(() =>
  cross(range(4, 30), range(1, 20)).flatMap(([w, d]) => {
    const m = (w * w) / d;
    return m % 1 === 0 && m > 3 && m <= 80 && d < 2 * w ? [[w, d, m]] : [];
  }),
);
const mirrorFocus = rotate(
  (i) => {
    const [w, d, m] = at(mirrorRows(), i);
    const [u, v] = i % 2 ? ["y", "x"] : ["x", "y"];
    return q(
      `The mirror in a ${at(mirrorNames, i)} has the shape of the parabola ${u}² = ${m}${v}. Lengths are in centimeters. The vertex is (0, 0). The bulb is at the focus. The open end of the mirror is ${2 * w} cm wide. Find the distance from the vertex to the bulb. Then find the depth of the mirror from the vertex to the open end.`,
      [
        ["Distance from the vertex to the bulb, in cm", m / 4],
        ["Depth of the mirror, in cm", d],
      ],
      "Compare the equation with the standard form to find p. The axis divides the open end into two equal parts.",
    );
  },
  (i) => {
    const [w, d, m] = at(mirrorRows(), i + 30);
    const [name, part, unit] = at(dishScenes, i);
    return q(
      `${name} has the shape of a parabola with vertex (0, 0). It opens up. It is ${2 * w} ${unit} wide at the open end and ${d} ${unit} deep. The ${part} must be at the focus. The equation is x² = my. Find m. Then find the distance from the vertex to the ${part}.`,
      [
        ["m", m],
        [`Distance from the vertex to the ${part}, in ${unit}`, m / 4],
      ],
      "Find the coordinates of a point on the edge of the open end. Substitute them into the equation. Then compare m with 4p.",
    );
  },
);

// ---------- 593: the equation from the focus and the directrix ----------

/** Form i has a vertical or a horizontal axis, a vertex (h, k) and a value of p that can be negative. */
const parabolaOf = (i: number) => {
  const size = at([3, 1, 4, 2, 5, 2.5, 6, 1.5, 7], i);
  return {
    upright: i % 2 === 0,
    h: place(i, 4),
    k: place(i, 7),
    p: i % 4 === 1 || i % 4 === 2 ? -size : size,
  };
};
const rule = (upright: boolean, h: number, k: number, m: number) =>
  upright ? parabolaText("x", h, m, "y", k) : parabolaText("y", k, m, "x", h);
const writeParabola = rotate(
  (i) => {
    const { upright, h, k, p } = parabolaOf(i);
    const focus = upright ? point(h, k + p) : point(h + p, k);
    const directrix = upright ? `y = ${num(k - p)}` : `x = ${num(h - p)}`;
    return q(
      `A parabola has focus F${focus} and directrix ${directrix}. Its equation has the form ${upright ? "(x − h)² = m(y − k)" : "(y − k)² = m(x − h)"}. Find the vertex (h, k) and the number m.`,
      [
        ["h", h],
        ["k", k],
        ["m", 4 * p],
      ],
      "The vertex is halfway between the focus and the directrix. The number m is 4p. The sign of p shows the direction from the vertex to the focus.",
    );
  },
  (i) => {
    const { upright, h, k, p } = parabolaOf(i + 30);
    const focus = upright ? point(h, k + p) : point(h + p, k);
    const directrix = upright ? `y = ${num(k - p)}` : `x = ${num(h - p)}`;
    return q(
      `A parabola has focus ${focus} and directrix ${directrix}. Find the direction in which it opens, the distance from the vertex to the focus and its equation.`,
      [
        ["The parabola opens", OPENINGS[(upright ? 0 : 2) + (p < 0 ? 1 : 0)], OPENINGS],
        ["Distance from the vertex to the focus", Math.abs(p)],
        choice(
          "Equation",
          rule(upright, h, k, 4 * p),
          rule(upright, h, k, -4 * p),
          rule(!upright, h, k, 4 * p),
          rule(!upright, h, k, -4 * p),
        ),
      ],
      "A parabola opens away from its directrix. A horizontal directrix gives a vertical axis. Then find the vertex.",
    );
  },
);
const readParabola = (i: number): Question => {
  const { upright, h, k, p } = parabolaOf(i + 7);
  return q(
    `A parabola has the equation ${rule(upright, h, k, 4 * p)}. Find its focus and its directrix.`,
    [
      ["Focus: x-coordinate", upright ? h : h + p],
      ["Focus: y-coordinate", upright ? k + p : k],
      upright ? ["Directrix: y =", k - p] : ["Directrix: x =", h - p],
    ],
    "Find the vertex first. Then divide the number on the right side by 4 to get p. The focus and the directrix are on opposite sides of the vertex.",
  );
};

// ---------- 594 and 595: two figures with equal areas ----------

/** [diagonals of the rhombus, base of the parallelogram, price]. */
const equalBeds = mixed(() =>
  cross(range(6, 30), range(5, 24)).flatMap(([d, e]) =>
    range(7, 25)
      .filter((b) => d > e && ((d * e) / 2) % b === 0 && b < d && b !== e)
      .map((b) => [d, e, b, 2 + ((d + e + b) % 7)]),
  ),
);
const rhombusAndParallelogram = (i: number): Question => {
  const [d, e, b, price] = at(equalBeds(), i);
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
};
/** [diagonals of the kite, known base and height of the trapezoid]. */
const kiteTrapezoids = mixed(() =>
  cross(range(8, 30), range(5, 20)).flatMap(([d, e]) =>
    cross(range(4, 18), range(4, 12))
      .filter(([b, h]) => (d * e) % h === 0 && (d * e) / h > b + 2 && (d * e) / h < 3 * b && d > e)
      .map(([b, h]) => [d, e, b, h]),
  ),
);
const kiteAndTrapezoidAreas = (i: number): Question => {
  const [d, e, b, h] = at(kiteTrapezoids(), i);
  const area = (d * e) / 2;
  const unit = at(["cm", "in", "ft", "m"], i);
  return q(
    `A kite has diagonals of ${d} ${unit} and ${e} ${unit}. A trapezoid has the same area. Its height is ${h} ${unit} and one of its parallel sides is ${b} ${unit}. Find the area. Then find the other parallel side.`,
    [
      ["Area of each figure in square units", area],
      ["Length of the other parallel side", (2 * area) / h - b],
    ],
    "Start with the kite because you know both diagonals. Then write the area equation for the trapezoid.",
  );
};

// ---------- 596 and 597: regular polygons ----------

/** The apothem of a regular polygon, rounded to the nearest tenth. */
const apothem = (n: number, s: number) => tenth(s / 2 / Math.tan(Math.PI / n));
/** [number of sides, side, side of the square hole]. */
const patios = mixed(() =>
  cross([5, 6, 8, 9, 10, 12], [3, 4, 5, 6, 7, 8, 10, 12]).map(([n, s]) => [
    n,
    s,
    1 + ((n + 3 * s) % Math.floor(apothem(n, s) - 0.5)),
  ]),
);
const polygonDesigns = rotate(
  (i) => {
    const [n, s, h] = at(patios(), i);
    const a = apothem(n, s);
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
    const s = at([2, 5, 3, 4, 10, 6, 8, 7, 9], i);
    const a = apothem(8, s);
    const [n, m] = [2 + ((i * 5) % 11), 2 + ((i * 3) % 7)];
    const one = round(4 * s * a, 6);
    return q(
      `A sheet of kitchen tiles has ${n} regular octagons and ${m} squares. All the sides are ${s} cm long. Use ${a} cm for the apothem of each octagon. The tiles do not overlap. Find the area of one octagon. Then find the total area of the tiles.`,
      [
        ["Area of one octagon in cm²", one],
        ["Total area in cm²", round(n * one + m * s * s, 6)],
      ],
      "An octagon has eight equal sides. Use its perimeter and its apothem. Then count each kind of tile.",
    );
  },
);
/** [number of sides, given length]. */
const polygonRows = mixed(() => cross([5, 8, 9, 10, 12], range(4, 23)));
const polygonAreas = (i: number): Question => {
  const [n, x] = at(polygonRows(), i);
  const [s, r] = [Math.sin(Math.PI / n), Math.cos(Math.PI / n)];
  const kind = i % 3;
  // The radius decides the other lengths.
  const radius = [x / r, x / (2 * s), x][kind];
  const [side, a] = [2 * radius * s, radius * r];
  const fields: [string, number][] = [
    ["Side in cm, to the nearest tenth", tenth(side)],
    ["Apothem in cm, to the nearest tenth", tenth(a)],
  ];
  return q(
    `A regular ${POLYGONS[n]} has ${["an apothem", "sides", "a radius"][kind]} of ${x} cm. Find its central angle, ${["its side", "its apothem", "its side, its apothem"][kind]} and its area. ${EXACT_LAST}`,
    [
      ["Central angle, in degrees", 360 / n],
      ...fields.filter((_, k) => k !== 1 - kind),
      ["Area in cm², to the nearest tenth", tenth((n * side * a) / 2)],
    ],
    "Divide 360° by the number of sides. The apothem divides this angle into two equal parts. Use one of the right triangles.",
  );
};

// ---------- 601: slant heights ----------

/** [radius or base side, slant height]. */
const slantRows = mixed(() =>
  cross(range(2, 20), range(5, 25)).filter(([r, l]) => l > r && l < 4 * r),
);
const slantAreas = rotate(
  (i) => {
    const [s, l] = at(slantRows(), i);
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
    const [r, l] = at(slantRows(), i + 30);
    return q(
      `A closed right cone has a ${i % 2 ? `diameter of ${2 * r}` : `radius of ${r}`} cm and a slant height of ${l} cm. Its lateral area is aπ cm². Its total surface area is bπ cm². Find a and b.`,
      [
        ["a", r * l],
        ["b", r * l + r * r],
      ],
      "The lateral area uses the radius and the slant height. The base of a closed cone is one circle.",
    );
  },
);
const slantFromHeight = rotate(
  (i) => {
    const [half, h, l] = at(legs(), i);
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
    const [r, h, l] = at(legs(), i + 11);
    return q(
      `A ${at(hatNames, i)} has the shape of a right cone with no base. The radius is ${r} cm. The perpendicular height is ${h} cm. Find the slant height. The area of the material is kπ cm². Find k.`,
      [
        ["Slant height in cm", l],
        ["k", r * l],
      ],
      "The radius, the perpendicular height and the slant height make a right triangle. The material covers only the curved side.",
    );
  },
);

// ---------- 602: spheres and hemispheres ----------

const sphereAreas = rotate(
  (i) => {
    const r = 2 + i / 2;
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
    const r = i + 2;
    return q(
      `A great circle of a sphere has the same center and radius as the sphere. The area of this circle is ${r * r}π cm². Find the radius. The surface area of the sphere is kπ cm². Find k.`,
      [
        ["Radius in cm", r],
        ["k", 4 * r * r],
      ],
      "Use the rule for the area of a circle to find the radius. Then compare the sphere with this circle.",
    );
  },
);
const domeAreas = (i: number): Question => {
  const [r, h] = [2 + ((i * 5) % 12), 5 + ((i * 7) % 25)];
  const floor = i % 2 === 1;
  const total = 2 * r * r + 2 * r * h + (floor ? r * r : 0);
  return q(
    `A ${floor ? "closed tank" : "silo"} is a cylinder with a hemisphere on top. Both have a radius of ${r} m. The cylinder is ${h} m high. The hemisphere has a curved area of aπ m². The curved side of the cylinder has an area of bπ m². The outer area ${floor ? "includes the flat bottom" : "does not include the floor"} and is cπ m². Find a, b and c.`,
    [
      ["a", 2 * r * r],
      ["b", 2 * r * h],
      ["c", total],
    ],
    "The hemisphere is half of a sphere. The circle between the two solids is not on the outside.",
  );
};

// ---------- 603: planes of symmetry and their cross sections ----------

const symmetryCuts = rotate(
  (i) => {
    const row = [3 + ((i * 5) % 13), 4 + ((i * 3) % 11), 5 + ((i * 7) % 9)];
    const k = i % 3;
    // Every second plane cuts the prism in a square.
    if (i % 2) row[(k + 1) % 3] = row[(k + 2) % 3];
    const [u, v] = [0, 1, 2].filter((j) => j !== k).map((j) => row[j]);
    const name = ["x", "y", "z"][k];
    return q(
      `A solid rectangular prism has edges of ${row[0]} cm in the x-direction, ${row[1]} cm in the y-direction and ${row[2]} cm in the z-direction. A plane of symmetry is perpendicular to the ${name}-direction. Describe the cross section in this plane. Then find the distance from the plane to the nearest parallel face.`,
      [
        ["Shape of the cross section", u === v ? SHAPES[2] : SHAPES[1], SHAPES],
        ["Longest side of the cross section in cm", Math.max(u, v)],
        ["Distance from the plane to a parallel face, in cm", row[k] / 2],
      ],
      "The cross section has the same size as the two faces that are parallel to the plane. Compare its two edges.",
    );
  },
  (i) => {
    const [r, h] = [2 + ((i * 5) % 11), 6 + ((i * 7) % 13)];
    const kind = i % 4;
    // A horizontal plane is a plane of symmetry only when it is halfway up.
    const half = i % 8 < 4;
    const z = half ? h / 2 : h / 2 - 1 - (i % 3) / 2;
    const [text, shape, width, symmetric] = (
      [
        [
          `A right cylinder has a radius of ${r} cm and a height of ${h} cm. It stands on its base. A horizontal plane cuts it ${z} cm above the base.`,
          SHAPES[0],
          2 * r,
          half,
        ],
        [
          `A right cone has a radius of ${r} cm and a height of ${h} cm. It stands on its base. A plane contains the axis of the cone.`,
          SHAPES[3],
          2 * r,
          true,
        ],
        [
          `A right cylinder has a radius of ${r} cm and a height of ${2 * r + 1 + (i % 3)} cm. It stands on its base. A vertical plane contains the axis of the cylinder.`,
          SHAPES[1],
          2 * r,
          true,
        ],
        [
          `A right prism has a height of ${h} cm. Each base is a square with a perimeter of ${4 * r} cm. A plane is parallel to the bases. It cuts the prism ${z} cm above the lower base.`,
          SHAPES[2],
          r,
          half,
        ],
      ] as [string, string, number, boolean][]
    )[kind];
    return q(
      `${text} Describe the cross section. Then decide if the plane is a plane of symmetry of the solid.`,
      [
        ["Shape of the cross section", shape, SHAPES],
        [
          `${["Diameter", "Length of the lowest side", "Length of the lowest side", "Length of one side"][kind]} of the cross section, in cm`,
          width,
        ],
        yes("Is the plane a plane of symmetry?", symmetric),
      ],
      "Imagine the cut. A plane of symmetry must make the two parts mirror images of each other.",
    );
  },
);

// ---------- 604: cross sections ----------

const sectionShapes = rotate(
  (i) => {
    const [r, h] = [2 + ((i * 5) % 13), 4 + ((i * 7) % 17)];
    const height = h === 2 * r ? h + 1 : h;
    const [text, shape, label, size] = (
      [
        [
          `A right cylinder has a radius of ${r} cm and a height of ${height} cm. A plane contains the axis of the cylinder.`,
          1,
          "Side of the cross section that is on the base, in cm",
          2 * r,
        ],
        [
          `A right cone has a radius of ${r} cm and a height of ${h} cm. A plane contains the axis of the cone.`,
          3,
          "Side of the cross section that is on the base, in cm",
          2 * r,
        ],
        [
          `A right cylinder has a diameter of ${2 * r} cm and a height of ${h} cm. A plane cuts it parallel to its bases.`,
          0,
          "Radius of the cross section in cm",
          r,
        ],
        [
          `A right prism has a height of ${h} cm. Each base is an equilateral triangle with a perimeter of ${3 * r} cm. A plane cuts it parallel to its bases.`,
          3,
          "Side of the cross section in cm",
          r,
        ],
        [
          `A right cylinder has a radius of ${r} cm and a height of ${2 * r} cm. A plane contains the axis of the cylinder.`,
          2,
          "Side of the cross section in cm",
          2 * r,
        ],
        [
          `A sphere has a diameter of ${2 * r} cm. A plane contains the center of the sphere.`,
          0,
          "Radius of the cross section in cm",
          r,
        ],
        [
          `A right prism has a height of ${h} cm. Each base is a square with a perimeter of ${4 * r} cm. A plane cuts it parallel to its bases.`,
          2,
          "Side of the cross section in cm",
          r,
        ],
      ] as [string, number, string, number][]
    )[i % 7];
    return q(
      `${text} Identify the cross section and find its size.`,
      [
        ["Shape of the cross section", CUT_SHAPES[shape], CUT_SHAPES],
        [label, size],
      ],
      "Imagine the flat surface that the cut makes. Find its lengths from the radius, the edges and the height of the solid.",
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
/** [size of the base, height, distance from the vertex]. */
const scaledCuts = mixed(() =>
  cross(range(6, 30), range(8, 30)).flatMap(([s, h]) =>
    range(3, 24)
      .filter((d) => s !== h && d < h - 2 && 2 * d !== h && (s * d) % h === 0)
      .map((d) => [s, h, d]),
  ),
);
const scaledSections = (i: number): Question => {
  const [s, h, d] = at(scaledCuts(), i);
  const kind = i % 4;
  const [solid, given, asked] = cutSolids[kind];
  const fromBase = i % 3 === 1;
  return q(
    `A solid ${solid} has a ${given} of ${s} cm and a height of ${h} cm. A plane parallel to the base cuts the solid ${fromBase ? h - d : d} cm ${fromBase ? "above the base" : "from the vertex"}. Identify the cross section and find its size.`,
    [
      ["Shape of the cross section", SECTIONS[kind], SECTIONS],
      [`${asked} of the cross section in cm`, (s * d) / h],
    ],
    "The part above the plane is similar to the full solid. Compare the heights, both measured from the vertex.",
  );
};

export const b47: SkillQuestions[] = [
  {
    id: `${ID}apply-angle-measure-relationships-to-find-arc-measures-and-u`,
    make: unknownArcs,
  },
  {
    id: `${ID}find-angle-measures-formed-by-chords-tangents-and-secants-in`,
    make: circleAngles,
  },
  {
    id: `${ID}construct-the-circumcircle-of-a-triangle-in-the-coordinate-plane`,
    make: circumcircles,
  },
  { id: `${ID}construct-the-incircle-of-a-triangle`, make: incircles },
  {
    id: `${ID}find-points-of-intersection-between-a-circle-and-a-line-appl`,
    make: chordOnLine,
  },
  {
    id: `${ID}apply-parabolic-equations-to-real-world-contexts-highways-tu`,
    make: mirrorFocus,
  },
  {
    id: `${ID}write-the-equation-of-a-parabola-given-the-focus-and-directr`,
    make: writeParabola,
  },
  {
    id: `${ID}find-areas-of-parallelograms-and-rhombuses-using-appropriate`,
    make: rhombusAndParallelogram,
  },
  {
    id: `${ID}find-areas-of-trapezoids-and-kites-solve-real-world-area-pro`,
    make: kiteAndTrapezoidAreas,
  },
  {
    id: `${ID}find-the-area-of-composite-figures-involving-regular-polygon`,
    make: polygonDesigns,
  },
  {
    id: `${ID}identify-the-center-radius-apothem-and-central-angle-of-a-re`,
    make: polygonAreas,
  },
  { id: `${ID}find-the-area-of-a-circle-and-relate-diameter-and-radius`, make: circleArea },
  { id: `${ID}find-the-area-of-a-sector-of-a-circle`, make: sectorArea },
  {
    id: `${ID}find-lateral-areas-and-surface-areas-of-prisms-and-cylinders`,
    make: prismCylinder,
  },
  {
    id: `${ID}find-lateral-areas-and-surface-areas-of-pyramids-and-cones`,
    make: slantAreas,
  },
  { id: `${ID}find-surface-areas-of-spheres-and-composite-solids`, make: sphereAreas },
  {
    id: `${ID}describe-planes-of-symmetry-for-three-dimensional-solids-ide`,
    make: symmetryCuts,
  },
  { id: `${ID}identify-cross-sections-of-solids`, make: sectionShapes },
  { id: `${ID}find-the-focus-and-directrix-from-the-equation-of-a-parabola`, make: readParabola },
  {
    id: `${ID}find-a-slant-height-and-the-surface-area-of-a-pyramid-or-cone`,
    make: slantFromHeight,
  },
  { id: `${ID}find-the-surface-area-of-a-cylinder-with-a-hemisphere`, make: domeAreas },
  { id: `${ID}find-the-size-of-a-cross-section-with-similar-triangles`, make: scaledSections },
];
