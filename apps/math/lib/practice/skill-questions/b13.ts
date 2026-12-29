import { choice, q, round, samples, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Trig = "sin" | "cos" | "tan" | "csc" | "sec" | "cot";
type Wave = "sin" | "cos";
type Pair = readonly [number, number];

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
const num = (x: number) => String(round(x, 6)).replace("-", "−");
const deg = (x: number) => `${num(x)}°`;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const mod = (a: number, n: number) => ((a % n) + n) % n;
/** The angle top·π/bottom as text. */
const angle = (top: number, bottom = 1) => {
  if (top === 0) return "0";
  const g = gcd(top, bottom);
  const n = Math.abs(top / g);
  return `${top < 0 ? "−" : ""}${n === 1 ? "" : n}π${bottom === g ? "" : `/${bottom / g}`}`;
};
const point = (x: number, y: number) => `(${num(x)}, ${num(y)})`;
const plus = (x: number) => `${x < 0 ? "−" : "+"} ${num(Math.abs(x))}`;
const PI_NOTE =
  "Give each angle as a multiple of π. For example, enter 3/4 for 3π/4 and −1/2 for −π/2.";
const ARC_NOTE =
  "For an exact value with π, enter only the factor of π. For example, enter 3/4 for 3π/4.";
const PI = "(multiple of π)";
/** Names for a complete list in order from smallest to largest. */
const ORDINALS = ["First", "Second", "Third", "Fourth", "Fifth"];
const FRACTION_NOTE = "You can enter a fraction such as −3/4.";
const QUADRANTS = ["I", "II", "III", "IV"];
const quadrant = (degrees: number) => QUADRANTS[Math.floor(mod(degrees, 360) / 90)];
const quadrantField = (degrees: number): Field => [
  "Quadrant of the terminal side",
  quadrant(degrees),
  QUADRANTS,
];
/** The acute angle between the terminal side and the x-axis, for one turn of the given size. */
const reference = (a: number, turn: number) => {
  const r = mod(a, turn / 2);
  return Math.min(r, turn / 2 - r);
};
/** Special angles between the axes, in twelfths of π. */
const SPECIAL = [2, 3, 4, 8, 9, 10, 14, 15, 16, 20, 21, 22];
const trig: Record<Trig, (radians: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  csc: (a) => 1 / Math.sin(a),
  sec: (a) => 1 / Math.cos(a),
  cot: (a) => 1 / Math.tan(a),
};
const sizes: Record<Trig, [text: string, size: number][]> = (() => {
  const half: [string, number][] = [
    ["1/2", 1 / 2],
    ["√2/2", Math.SQRT2 / 2],
    ["√3/2", Math.sqrt(3) / 2],
  ];
  const slope: [string, number][] = [
    ["√3/3", Math.sqrt(3) / 3],
    ["1", 1],
    ["√3", Math.sqrt(3)],
  ];
  const upside: [string, number][] = [
    ["2", 2],
    ["√2", Math.SQRT2],
    ["2√3/3", 2 / Math.sqrt(3)],
  ];
  return { sin: half, cos: half, tan: slope, cot: slope, sec: upside, csc: upside };
})();
/** A choice of the exact value of a function at t·π/12. */
const exactField = (label: string, f: Trig, t: number): Field => {
  const value = trig[f]((t * Math.PI) / 12);
  const text = sizes[f].find(([, size]) => Math.abs(size - Math.abs(value)) < 1e-9)?.[0] ?? "";
  return [
    label,
    value < 0 ? `−${text}` : text,
    sizes[f].flatMap(([size]) => [size, `−${size}`]).sort(),
  ];
};
const quarterSin = (h: number) => [0, 1, 0, -1][mod(h, 4)];
/** The value of the parent wave after h quarter cycles. */
const quarter = (f: Wave, h: number) => quarterSin(f === "sin" ? h : h + 1);
/** The number of quarter cycles, from 0 to 3, at which a·f has its maximum. */
const topQuarter = (f: Wave, a: number) =>
  [0, 1, 2, 3].find((h) => quarter(f, h) === Math.sign(a)) ?? 0;
const factor = (a: number) => (a === 1 ? "" : a === -1 ? "−" : `${num(a)} `);
/** The product of the fraction p/q and a variable. */
const inside = ([p, d]: Pair, name: string) =>
  `${p === 1 ? "" : p}${name}${d === 1 ? "" : `/${d}`}`;
/** A rule such as −2 cos(3θ). */
const rule = (a: number, f: Trig, b: Pair, name: string) =>
  `${factor(a)}${f}${b[0] === b[1] ? ` ${name}` : `(${inside(b, name)})`}`;

// ---------- 883: arc length ----------

const CLOCKS: Pair[] = [
  [6, 25],
  [5, 40],
  [9, 10],
  [12, 35],
  [8, 50],
  [15, 20],
  [10, 55],
  [7, 5],
  [14, 45],
  [11, 15],
  [6, 70],
  [9, 80],
  [4, 33],
  [16, 12],
  [13, 48],
];
const CIRCLES: [place: string, diameter: number, top: number, bottom: number][] = [
  ["A car drives on a traffic circle", 160, 3, 4],
  ["A cyclist rides on a round track", 200, 1, 4],
  ["A runner moves on a round path", 90, 2, 3],
  ["A toy train moves on a round track", 12, 5, 6],
  ["A horse walks on a round path", 40, 3, 8],
  ["A car drives on a traffic circle", 120, 1, 3],
  ["A skater moves on a round rink", 50, 4, 5],
  ["A cyclist rides on a round track", 140, 7, 10],
  ["A toy train moves on a round track", 18, 1, 6],
  ["A runner moves on a round path", 64, 5, 8],
  ["A horse walks on a round path", 36, 2, 5],
  ["A skater moves on a round rink", 44, 1, 8],
  ["A cyclist rides on a round track", 250, 3, 5],
  ["A runner moves on a round path", 110, 7, 8],
  ["A toy train moves on a round track", 30, 3, 10],
];
const SWINGS: [thing: string, size: number, unit: string, degrees: number][] = [
  ["The tip of a windshield wiper", 18, "inches", 110],
  ["The end of a gate", 4, "meters", 75],
  ["The tip of a robot arm", 30, "centimeters", 140],
  ["The seat of a swing", 9, "feet", 48],
  ["The tip of a crane arm", 25, "meters", 162],
  ["The end of a door", 3, "feet", 100],
  ["The bob of a pendulum", 40, "centimeters", 36],
  ["The tip of a windshield wiper", 21, "inches", 95],
  ["The end of a gate", 5, "meters", 84],
  ["The tip of a robot arm", 45, "centimeters", 220],
  ["The seat of a swing", 12, "feet", 65],
  ["The tip of a crane arm", 32, "meters", 135],
  ["The bob of a pendulum", 60, "centimeters", 27],
  ["The end of a door", 2, "feet", 105],
  ["The tip of a robot arm", 24, "centimeters", 310],
];
const DISKS: [rim: number, inner: number, top: number, bottom: number][] = [
  [20, 6, 7, 4],
  [36, 10, 5, 6],
  [28, 9, 4, 3],
  [50, 15, 11, 5],
  [18, 4, 5, 2],
  [24, 7, 13, 6],
  [40, 12, 3, 8],
  [32, 10, 9, 4],
  [60, 20, 7, 12],
  [26, 8, 8, 3],
  [44, 14, 5, 9],
  [30, 11, 17, 10],
  [22, 5, 7, 3],
  [48, 18, 11, 8],
  [54, 16, 10, 9],
];

const arcLength = rotate(
  (i) => {
    const [r, minutes] = at(CLOCKS, i);
    return q(
      `The tip of the minute hand of a clock moves on a circle with a diameter of ${2 * r} cm. The hand moves for ${minutes} minutes. Find the size of its rotation in degrees and in radians. Then find the distance that its tip moves. ${ARC_NOTE}`,
      [
        ["Rotation (degrees)", 6 * minutes],
        [`Rotation in radians ${PI}`, minutes / 30],
        [`Exact distance in cm ${PI}`, (r * minutes) / 30],
        ["Distance, to the nearest hundredth of a cm", round((Math.PI * r * minutes) / 30)],
      ],
      "The minute hand makes one full turn in 60 minutes. Find the part of a turn. Change the angle to radians. The arc length formula uses the radius, not the diameter.",
    );
  },
  (i) => {
    const [place, d, a, b] = at(CIRCLES, i);
    return q(
      `${place} with a diameter of ${d} m. The distance covered is ${a}/${b} of one full lap. Find the central angle in degrees and in radians. Then find the arc length. ${ARC_NOTE}`,
      [
        ["Central angle (degrees)", (360 * a) / b],
        [`Central angle in radians ${PI}`, (2 * a) / b],
        [`Exact arc length in m ${PI}`, (d * a) / b],
        ["Arc length, to the nearest hundredth of a m", round((Math.PI * d * a) / b)],
      ],
      "Find the given part of a full turn. The arc length formula uses the radius and the angle in radians.",
    );
  },
  (i) => {
    const [thing, r, unit, d] = at(SWINGS, i);
    return q(
      `${thing} moves on part of a circle. The diameter of this circle is ${2 * r} ${unit}. The turn is ${d}°. Change the angle to radians. Then find the length of the arc that it makes. ${ARC_NOTE}`,
      [
        [`Angle in radians ${PI}`, d / 180],
        [`Exact arc length in ${unit} ${PI}`, (r * d) / 180],
        [`Arc length in ${unit}, to the nearest tenth`, round((Math.PI * r * d) / 180, 1)],
      ],
      "Multiply the degrees by π/180. Find the radius from the diameter. Then use the radius and the radian measure.",
    );
  },
  (i) => {
    const [rim, inner, a, b] = at(DISKS, i);
    return q(
      `A wheel has a diameter of ${rim} cm. It turns through ${angle(a, b)} radians. One mark is on the rim. A second mark is ${inner} cm from the center. Find the angle in degrees. Then find the arc length for each mark. ${ARC_NOTE}`,
      [
        ["Angle (degrees)", (180 * a) / b],
        [`Arc length of the mark on the rim, in cm ${PI}`, (rim * a) / (2 * b)],
        [`Arc length of the second mark, in cm ${PI}`, (inner * a) / b],
        [
          "Difference of the two distances, to the nearest tenth of a cm",
          round((Math.PI * (rim / 2 - inner) * a) / b, 1),
        ],
      ],
      "The two marks turn through the same angle, but they have different radii. Find the radius for each mark first.",
    );
  },
);

// ---------- 884: coterminal angles ----------

const COTERMINAL = [-125, 65, 200, -310, 415, -48, 137, 512, -230, 290, -395, 18, 74, -162, 333];

const SPINS: [thing: string, degrees: number][] = [
  ["A drill", 1130],
  ["A wheel", -850],
  ["A game spinner", 1540],
  ["A fan", -1300],
  ["A skater", 940],
  ["A drill", -2000],
  ["A wheel", 1985],
  ["A game spinner", -475],
  ["A fan", 1650],
  ["A skater", -1085],
  ["A drill", 800],
  ["A wheel", -1690],
  ["A fan", 1250],
  ["A game spinner", -935],
  ["A skater", 1375],
];
const TURNS = [2, -1, 1, -3, 3, -2, 4, -4, 2, -3, 1, -2];
const WINDOWS: Pair[] = [
  [-720, 720],
  [-800, 600],
  [-500, 900],
  [-900, 400],
  [0, 1440],
  [-1200, 0],
];
const coterminal = rotate(
  (i) => {
    const a = at(COTERMINAL, i);
    const least = mod(a, 360);
    // The class asks for angles that are different from the given angle.
    const up = least === a ? a + 360 : least;
    const down = least - 360 === a ? a - 360 : least - 360;
    return q(
      `An angle in standard position measures ${deg(a)}. Give coterminal angles that are different from ${deg(a)}. Then name the quadrant of the terminal side.`,
      [
        ["Smallest positive coterminal angle that is not the given angle (degrees)", up],
        ["Negative coterminal angle nearest to 0° that is not the given angle (degrees)", down],
        quadrantField(a),
      ],
      "Coterminal angles differ by full turns of 360°. Add or subtract full turns until you get the first positive angle and the first negative angle.",
    );
  },
  (i) => {
    const [thing, a] = at(SPINS, i);
    return q(
      `${thing} starts on the positive x-axis. It turns ${num(Math.abs(a))}° ${a > 0 ? "counterclockwise" : "clockwise"} and stops. Find how many complete turns it makes. Then describe its last position.`,
      [
        ["Number of complete turns", Math.floor(Math.abs(a) / 360)],
        ["Coterminal angle from 0° to 360° for the last position (degrees)", mod(a, 360)],
        quadrantField(a),
      ],
      "Take away as many full turns of 360° as possible. A clockwise rotation is a negative angle.",
    );
  },
  (i) => {
    const a = at(COTERMINAL, i + 5) + (i % 2 ? 4 : 0);
    const n = at(TURNS, i);
    const right = a + 360 * n;
    const others = [right - 2 * a, right + 180, 180 + 360 * n - a];
    const m = (n > 0 ? -1 : 1) * (1 + (i % 3));
    return q(
      `One of the four angles in the list is coterminal with ${deg(a)}. Find it. Then find the number of full turns that you add to ${deg(a)}. Use a negative number when you subtract turns. Then name the quadrant of the terminal side.`,
      [
        choice(`Angle that is coterminal with ${deg(a)}`, deg(right), ...others.map(deg)),
        [`Full turns from ${deg(a)} to this angle`, n],
        [
          `Angle after ${num(m)} full turn${Math.abs(m) === 1 ? "" : "s"} from ${deg(a)} (degrees)`,
          a + 360 * m,
        ],
        quadrantField(a),
      ],
      "Subtract the given angle from each angle in the list. The difference must be a whole number of full turns.",
    );
  },
  (i) => {
    const a = at(COTERMINAL, i + 2) + 7;
    const [low, high] = at(WINDOWS, i);
    const first = low + mod(a - low, 360);
    const last = high - mod(high - a, 360);
    return q(
      `Find all the angles from ${deg(low)} to ${deg(high)} that have the same terminal side as ${deg(a)}. Count ${deg(a)} too if it is in this interval. Write the angles in order from smallest to largest. Then name the quadrant of the terminal side.`,
      [
        ...Array.from({ length: (last - first) / 360 + 1 }, (_, k): Field => [
          `${ORDINALS[k]} angle (degrees)`,
          first + 360 * k,
        ]),
        quadrantField(a),
      ],
      "Start at the given angle. Add 360° again and again. Then subtract 360° again and again. Stop at the ends of the interval.",
    );
  },
);

// ---------- 886: reference angles ----------

/** Angles outside the first turn, in degrees. */
const FAR_ANGLES = [
  -245, 490, -130, 675, -310, 580, -25, 795, -497, 1000, -198, 1115, -680, 437, -92, 524, -344, 612,
  -161, 748, -406, 859, -53, 395, -276, 1262, -570, 921, -218, 704,
];

/** Angles outside the first turn, as factors of π. */
const FAR_RADIANS: Pair[] = [
  [-8, 3],
  [23, 6],
  [-7, 4],
  [19, 5],
  [-13, 9],
  [25, 9],
  [-5, 12],
  [43, 18],
  [-12, 5],
  [49, 20],
  [-10, 9],
  [33, 10],
  [-17, 6],
  [27, 4],
  [-31, 15],
  [29, 12],
  [-7, 10],
  [38, 15],
  [-23, 18],
  [47, 12],
  [-3, 5],
  [61, 20],
  [-29, 9],
  [55, 18],
  [-49, 15],
  [21, 5],
  [-37, 20],
  [31, 12],
  [-41, 10],
  [26, 9],
];
const referenceAngle = (seed: number) => {
  const i = Math.floor(seed / 2);
  const [n, m] = at(FAR_RADIANS, i);
  const radians = seed % 2 === 1;
  const a = radians ? (180 * n) / m : at(FAR_ANGLES, i);
  return q(
    `Draw ${radians ? `${angle(n, m)} radians` : deg(a)} in standard position. Find the coterminal angle from 0° to 360°. Name the quadrant. Then find the reference angle in degrees and in radians. ${ARC_NOTE}`,
    [
      ["Coterminal angle from 0° to 360° (degrees)", mod(a, 360)],
      quadrantField(a),
      ["Reference angle (degrees)", reference(a, 360)],
      [`Reference angle in radians ${PI}`, reference(a, 360) / 180],
    ],
    `${radians ? "Change the angle to degrees. " : ""}Add or subtract full turns first. Then find the acute angle between the terminal side and the x-axis. Multiply this angle by π/180 to change it to radians.`,
  );
};

// ---------- 887: values with reference angles ----------

const LAPS = [-1, 1, -2, 2, 3, -3, 4];

const valueByReference = (f: Trig, t: number, radians: boolean) => {
  const name = radians ? angle(t, 12) : deg(15 * t);
  return q(
    `Find the exact value of ${f}${radians || t < 0 ? `(${name})` : ` ${name}`}. First find the coterminal angle in the first turn. Then use the quadrant and the reference angle. ${radians ? PI_NOTE : "Give the angles in degrees."}`,
    [
      radians
        ? [`Coterminal angle from 0 to 2π ${PI}`, mod(t, 24) / 12]
        : ["Coterminal angle from 0° to 360° (degrees)", mod(t, 24) * 15],
      quadrantField(15 * t),
      radians
        ? [`Reference angle ${PI}`, reference(t, 24) / 12]
        : ["Reference angle (degrees)", reference(t, 24) * 15],
      exactField(`Exact value of ${f}`, f, t),
    ],
    "Find the value for the acute reference angle in a special right triangle. Then use the signs of x and y in the quadrant.",
  );
};
const referenceValues = rotate(
  (i) => valueByReference(i % 2 ? "sin" : "cos", at(SPECIAL, 7 * i + 9) + 24 * at(LAPS, i), true),
  (i) =>
    valueByReference(i % 2 ? "cos" : "sin", at(SPECIAL, 5 * i + 6) + 24 * at(LAPS, i + 1), false),
  (i) => valueByReference("tan", at(SPECIAL, 7 * i + 3) + 24 * at(LAPS, i + 2), i % 2 === 0),
  (i) =>
    valueByReference(
      (["sec", "csc", "cot"] as const)[i % 3],
      at(SPECIAL, 5 * i + 7) + 24 * at(LAPS, i + 3),
      i % 2 === 1,
    ),
);

// ---------- 889: values from a point ----------

const TRIPLES: [number, number, number][] = [
  [5, -12, 13],
  [-4, 3, 5],
  [-9, -40, 41],
  [8, 15, 17],
  [-24, 7, 25],
  [20, -21, 29],
  [-6, -8, 10],
  [-15, 8, 17],
  [9, -12, 15],
  [-7, -24, 25],
  [12, 35, 37],
  [-10, 24, 26],
  [40, -9, 41],
  [-21, -20, 29],
  [-28, 45, 53],
];

const UNDEFINED = ["tan θ and sec θ", "cot θ and csc θ", "sin θ and csc θ", "tan θ and cot θ"];

const pointValues = rotate(
  (i) => {
    const [first, second, r] = at(TRIPLES, i);
    // The second time through the list, the two coordinates change places.
    const [x, y] = i < TRIPLES.length ? [first, second] : [second, first];
    const extra = (
      [
        ["csc θ", r / y],
        ["sec θ", r / x],
        ["cot θ", x / y],
      ] as Field[]
    )[i % 3];
    return q(
      `The terminal side of θ in standard position goes through ${point(x, y)}. Find the distance r from the origin. Then find the trigonometric values. ${FRACTION_NOTE}`,
      [["Distance r", r], ["sin θ", y / r], ["cos θ", x / r], ["tan θ", y / x], extra],
      "Use the Pythagorean Theorem for r. Then use x, y and r with their signs in each ratio.",
    );
  },
  (i) => {
    const [x0, y0, r0] = at(TRIPLES, i + 4);
    const k = 2 + (i % 2);
    const r = k * r0;
    const [x, y] = i < TRIPLES.length ? [-k * x0, k * y0] : [k * y0, -k * x0];
    return q(
      `A ray from the origin goes through ${point(x, y)}. The angle θ in standard position has this ray as its terminal side. Find r and the three reciprocal functions of θ. ${FRACTION_NOTE}`,
      [
        ["Distance r", r],
        ["csc θ", r / y],
        ["sec θ", r / x],
        ["cot θ", x / y],
      ],
      "Find the sine, cosine and tangent as ratios of x, y and r. Then exchange the numerator and the denominator.",
    );
  },
);
/** The terminal side is on an axis. */
const axisValues = (i: number) => {
  const r = 1 + ((i * 7 + 3) % 15);
  const [ux, uy] = at(
    [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ],
    i,
  );
  const [x, y] = [r * ux || 0, r * uy || 0];
  return q(
    `The terminal side of θ in standard position goes through ${point(x, y)}. Find r, sin θ and cos θ. Then find which trigonometric functions have no value at θ.`,
    [
      ["Distance r", r],
      ["sin θ", uy || 0],
      ["cos θ", ux || 0],
      ["Functions that have no value at θ", UNDEFINED[x === 0 ? 0 : 1], UNDEFINED],
      ["Value of the function sec θ or csc θ that has a value at θ", ux + uy],
    ],
    "Write each function as a ratio of x, y and r. A ratio has no value when its denominator is 0.",
  );
};

// ---------- 894: values of periodic models ----------

/** Special angles between the axes, in twelfths of π. */
const VALUE_ANGLES = [4, 8, 14, 3, 20, 10, 16, 9, 22, 2, 15, 21];
const RATES = [12, 6, 24, 3, 12, 6, 48, 4, 24, 12, 4, 3, 24, 6, 12];
const MODELS: [middle: number, a: number][] = [
  [80, 12],
  [50, -20],
  [35, 14],
  [120, 30],
  [64, -18],
  [90, 40],
  [25, 16],
  [70, -24],
  [44, 10],
  [150, 60],
  [58, 22],
  [32, -8],
  [100, 36],
  [76, 28],
  [48, -26],
];
const WAVES: [text: string, unit: string][] = [
  ["The depth of the water in a harbor", "hours"],
  ["The depth of the water at one point in a wave pool", "seconds"],
  ["The depth of the water at the edge of a pier", "seconds"],
];
/** The rate m is in the angle πt/m. The times always give special angles between the axes. */
const TIDES: [middle: number, a: number, rate: number, first: number, second: number][] = [
  [6, 2, 6, 4, 20],
  [10, 3, 4, 3, 17],
  [8, -2, 3, 5, 13],
  [12, 5, 6, 1, 16],
  [7, 3, 4, 7, 13],
  [9, -4, 3, 7, 20],
  [15, 6, 6, 10, 26],
  [11, 4, 4, 1, 21],
  [5, -2, 3, 2, 16],
  [14, 7, 6, 13, 32],
  [16, -6, 4, 9, 23],
  [13, 5, 3, 10, 23],
  [18, 8, 6, 19, 28],
  [20, -9, 4, 5, 19],
  [17, 6, 3, 14, 25],
  [22, 10, 6, 11, 29],
  [19, 7, 4, 7, 25],
  [4, 1, 3, 8, 22],
  [24, -9, 6, 17, 34],
  [21, -8, 4, 3, 15],
];

const periodicValues = rotate(
  (i) => {
    const m = at(RATES, i);
    const s = at(VALUE_ANGLES, i);
    const [middle, a] = at(MODELS, i);
    const t = (m * (s + 24 * (1 + (i % 2)))) / 12;
    return q(
      `A marker on a machine has the height h(t) = ${middle} ${a < 0 ? "−" : "+"} ${Math.abs(a)} sin(πt/${m}) cm. The time t is in seconds. Find the time for one full cycle. At t = ${num(t)}, find the angle from 0 to 2π that is equivalent to πt/${m}. Then find the height. ${PI_NOTE}`,
      [
        ["Period (seconds)", 2 * m],
        [`Equivalent angle from 0 to 2π ${PI}`, s / 12],
        [
          `Height at t = ${num(t)}, to the nearest hundredth (cm)`,
          round(middle + a * Math.sin((s * Math.PI) / 12)),
        ],
      ],
      `One cycle is complete when the angle πt/${m} gets to 2π. For the height, substitute t and take away full turns from the angle.`,
    );
  },
  (i) => {
    const step = [30, 15, 45, 60, 10, 20, 90][i % 7];
    const base = at(VALUE_ANGLES, 4 * i + 1) * 15;
    const [middle, a] = at(MODELS, i + 6);
    // The time must be a decimal that ends.
    const usable = step === 45 || step === 90 ? 45 + 90 * (Math.floor(i / 7) % 4) : base;
    const angleNow = mod(usable, 360) + 360 * (1 + (i % 3));
    const t = angleNow / step;
    return q(
      `The height of a point on a turning disk is h(t) = ${middle} ${a < 0 ? "−" : "+"} ${Math.abs(a)} cos(${step}t) cm. The angle ${step}t is in degrees and t is in seconds. Find the period. At t = ${num(t)}, find the equivalent angle in the first turn. Then find the height.`,
      [
        ["Period (seconds)", 360 / step],
        ["Equivalent angle from 0° to 360° (degrees)", mod(usable, 360)],
        [
          `Height at t = ${num(t)}, to the nearest hundredth (cm)`,
          round(middle + a * Math.cos((usable * Math.PI) / 180)),
        ],
      ],
      "One cycle is complete when the angle gets to 360°. Substitute t. Then take away full turns from the angle.",
    );
  },
  (i) => {
    const [middle, a, m, first, second] = at(TIDES, i);
    const [text, unit] = at(WAVES, i);
    const depth = (t: number) => round(middle + a * Math.cos((t * Math.PI) / m));
    return q(
      `${text} is d(t) = ${middle} ${a < 0 ? "−" : "+"} ${Math.abs(a)} cos(πt/${m}) feet. The time t is in ${unit}. Find the period. Then find the depth at t = ${first} and at t = ${second}.`,
      [
        [`Period (${unit})`, 2 * m],
        [`Depth at t = ${first}, to the nearest hundredth (feet)`, depth(first)],
        [`Depth at t = ${second}, to the nearest hundredth (feet)`, depth(second)],
      ],
      `The angle πt/${m} is in radians. When the angle is more than 2π, subtract 2π. Then use the unit circle.`,
    );
  },
);

// ---------- 895: periodic models ----------

const B_NOTE = "Give b as a multiple of π. For example, enter 3/4 for 3π/4.";
const START_FORMS: [text: string, form: string][] = [
  ["at the midline and then rises", "y = A sin(bt)"],
  ["at its greatest value", "y = A cos(bt)"],
  ["at the midline and then falls", "y = −A sin(bt)"],
  ["at its least value", "y = −A cos(bt)"],
];
const SIGNALS: [text: string, size: number, unit: string, frequency: number][] = [
  ["The voltage in an outlet", 120, "volts", 50],
  ["The displacement of a guitar string", 2, "millimeters", 110],
  ["The displacement of a spring", 25, "centimeters", 0.5],
  ["The pressure change of a sound", 4, "units", 220],
  ["The voltage of a signal", 9, "volts", 60],
  ["The displacement of a tuning fork", 0.8, "millimeters", 256],
  ["The displacement of a buoy", 3, "feet", 0.25],
  ["The voltage of a sensor", 5, "volts", 12],
  ["The displacement of a piston", 7, "centimeters", 30],
  ["The displacement of a speaker cone", 1.5, "millimeters", 80],
  ["The voltage of a generator", 170, "volts", 25],
  ["The displacement of a bridge cable", 6, "centimeters", 1.5],
];
const periodicModels = rotate(
  (i) => {
    const d = at([24, 65, 30, 18, 50, 42, 80, 26, 36, 15, 70, 54], i);
    const rate = at([2, 4, 3, 5, 1, 6, 8, 10, 15, 12, 20], i);
    const minutes = at([3, 2, 5, 4, 7, 2, 6, 3, 5, 2, 4, 8], i);
    const low = i % 3 !== 1;
    return q(
      `A wheel has a diameter of ${d} m and turns ${rate} time${rate === 1 ? "" : "s"} each minute. At t = 0 a mark is at the ${low ? "bottom" : "top"}. Let y be the signed height of the mark above the axle in meters after t seconds. Write the model y = a cos(bt) with b > 0. ${B_NOTE}`,
      [
        ["a (include the sign)", (low ? -1 : 1) * (d / 2)],
        ["Period (seconds)", 60 / rate],
        [`b ${PI}`, rate / 30],
        [`Number of cycles in ${minutes} minutes`, rate * minutes],
      ],
      "The value of cosine at 0 is 1. Use the first position to choose the sign of a. Then find b from the time for one full turn.",
    );
  },
  (i) => {
    const [text, size, unit, f] = at(SIGNALS, i);
    const [start, form] = at(START_FORMS, 3 * i + Math.floor(i / 4));
    return q(
      `${text} changes between −${size} and ${size} ${unit}. It makes ${f} cycle${f === 1 ? "" : "s"} each second. At t = 0 it is ${start}. Choose the form of the model. Then find A and b. Use A > 0 and b > 0. ${B_NOTE}`,
      [
        ["Form of the model", form, START_FORMS.map(([, x]) => x)],
        [`A (${unit})`, size],
        [`b ${PI}`, 2 * f],
      ],
      "Compare the start with the graphs of sine and cosine. In one period, the angle bt must increase by 2π.",
    );
  },
  (i) => {
    const cycles = at([6, 4, 10, 3, 5, 8, 2, 12, 9, 15, 4, 20], i);
    const time = at([30, 32, 25, 24, 40, 20, 18, 30, 27, 60, 12, 50], i);
    const total = at([3, 8, 5, 12, 7, 2, 9, 4, 11, 6, 14], i);
    const top = i % 2 === 0;
    const T = time / cycles;
    const [k, value] = at(
      [
        [1 / 2, -1],
        [1 / 4, 0],
        [2, 1],
        [3 / 2, -1],
        [3 / 4, 0],
      ] as const,
      i,
    );
    const a = ((top ? 1 : -1) * total) / 2;
    return q(
      `A boat moves up and down through ${cycles} complete cycles in ${time} seconds. The vertical distance between its highest and lowest points is ${total} feet. Its average position is 0 feet. It starts at its ${top ? "highest" : "lowest"} point. Write the model y = a cos(bt) with b > 0. ${B_NOTE}`,
      [
        ["Period (seconds)", T],
        ["a (include the sign)", a],
        [`b ${PI}`, 2 / T],
        [`Position at t = ${num(T * k)} (feet)`, a * value || 0],
      ],
      "Divide the time by the number of cycles. The amplitude is half of the distance between the highest and lowest points.",
    );
  },
);

// ---------- 896: period from peaks ----------

/** Eight quarter-cycle points of a cosine curve. They always contain two peaks and two troughs. */
const landmarks = (i: number) => {
  const step = [2, 1, 3, 1.5, 2.5][i % 5];
  const start = [0, 1, -2, 0, 3, -1, 2][i % 7];
  const middle = [2, 5, -1, 3, 0, 4, 1, -3, 6][i % 9];
  const a = [3, 2, 4, 5, 1, 6][i % 6];
  const first = (3 * i + 1) % 4;
  const points = Array.from({ length: 8 }, (_, k): [number, number] => [
    round(start + step * k, 6),
    middle + a * quarter("cos", first + k),
  ]);
  const chart: Chart = {
    kind: "curve",
    points: samples(
      start,
      start + 7 * step,
      140,
      (x) => middle + a * Math.cos((Math.PI / 2) * (first + (x - start) / step)),
    ),
    description:
      "A smooth cosine curve that goes through the eight points in the question, in the same order.",
  };
  return { step, points, chart, first, list: points.map(([x, y]) => point(x, y)).join(", ") };
};
const fromLandmarks = (i: number, peaks: boolean) => {
  const { step, points, chart, first, list } = landmarks(i);
  const wanted = peaks ? 0 : 2;
  const xs = points.filter((_, k) => mod(first + k, 4) === wanted).map(([x]) => x);
  const word = peaks ? "maximum" : "minimum";
  const later = 3 + (i % 3);
  return q(
    `A cosine curve goes through its key points ${list}. The graph shows this part of the curve. Find the inputs of the two consecutive ${word} points in this part. Then find the period. The curve continues with the same pattern to the right. The first ${word} in this part is number 1.`,
    [
      [`Input of the first ${word}`, xs[0]],
      [`Input of the second ${word}`, xs[1]],
      ["Period", 4 * step],
      [`Input of ${word} number ${later}`, xs[0] + 4 * step * (later - 1)],
    ],
    `Find the two points with the ${peaks ? "greatest" : "least"} output. The period is the horizontal distance between them.`,
    chart,
  );
};

const readPeriod = rotate(
  (i) => fromLandmarks(i, true),
  (i) => fromLandmarks(i + 17, false),
  (i) => {
    const step = [3, 4, 2, 6, 8, 5, 9, 1][i % 8];
    const start = [0, 2, -3, 4, -6, 3, 6][i % 7];
    const high = [5, 1, 3, 7, 2, 4][i % 6];
    const low = high - 2 * [1, 3, 2, 4, 5][i % 5];
    const first = i % 4;
    const wantPeak = Math.floor(i / 2) % 2 === 0;
    const x = (k: number) => start + step * k;
    const list = Array.from({ length: 8 }, (_, k) => {
      const v = quarter("cos", first + k);
      return `(${angle(x(k), 12)}, ${num(v === 1 ? high : v === -1 ? low : (high + low) / 2)})`;
    }).join(", ");
    const k = mod((wantPeak ? 0 : 2) - first, 4);
    const word = wantPeak ? "maximum" : "minimum";
    return q(
      `A sine curve goes through its key points ${list}. Find the inputs of the two consecutive ${word} points in this list. Then find the period. ${PI_NOTE}`,
      [
        [`Input of the first ${word} ${PI}`, x(k) / 12],
        [`Input of the second ${word} ${PI}`, x(k + 4) / 12],
        [`Period ${PI}`, (4 * step) / 12],
      ],
      `Look at the outputs first. Find the two points with the ${wantPeak ? "greatest" : "least"} output. Then subtract their inputs.`,
    );
  },
);

// ---------- 897: amplitude and period ----------

const NEGATIVES = [-5, -3, -0.5, -2, -4, -1.5, -7, -8, -2.5, -6, -0.25, -9, -12];

const PARTS: Pair[] = [
  [1, 2],
  [2, 3],
  [1, 4],
  [3, 4],
  [5, 2],
  [1, 3],
  [3, 2],
  [4, 5],
  [1, 6],
  [5, 3],
  [2, 5],
  [1, 5],
  [8, 3],
  [5, 4],
  [9, 2],
];

const WHOLES = [3, 5, 4, 2, 6, 8, 1, 9, 10, 12, 15, 18, 20, 24, 30];
const amplitudePeriod = (i: number) => {
  const k = Math.floor(i / 2);
  const b: Pair = i % 2 ? at(PARTS, k) : [at(WHOLES, k), 1];
  const a = at(NEGATIVES, i);
  const name = k % 2 ? "x" : "θ";
  return q(
    `Find the amplitude of y = ${rule(a, i % 3 === 1 ? "sin" : "cos", b, name)}. Then find the period in degrees and in radians. ${ARC_NOTE}`,
    [
      ["Amplitude", Math.abs(a)],
      ["Period (degrees)", (360 * b[1]) / b[0]],
      [`Period in radians ${PI}`, (2 * b[1]) / b[0]],
    ],
    `The amplitude is the absolute value of the factor in front of the function. For the period, divide 360° by the factor of ${name}. Then multiply by π/180 to change it to radians.`,
  );
};

// ---------- 898: sine and cosine graphs ----------

const HEIGHTS = [2, -3, 4, 1.5, -5, 6, -2, 0.5, 3, -4, 7, -1, 2.5, -6, 8];
const DEGREE_FACTORS: Pair[] = [
  [3, 1],
  [2, 1],
  [1, 2],
  [4, 1],
  [1, 1],
  [2, 3],
  [5, 1],
  [6, 1],
  [1, 3],
  [9, 1],
  [3, 2],
  [10, 1],
  [1, 4],
  [12, 1],
  [3, 4],
];
const RADIAN_FACTORS: Pair[] = [
  [1, 1],
  [2, 1],
  [1, 3],
  [4, 1],
  [3, 1],
  [1, 2],
  [2, 3],
  [5, 1],
  [6, 1],
  [3, 2],
  [1, 4],
  [8, 1],
  [4, 3],
  [2, 5],
  [1, 6],
];
const SHAPES = [
  "It rises and is above the midline",
  "It falls and is above the midline",
  "It falls and is below the midline",
  "It rises and is below the midline",
];
const waveGraphs = rotate(
  (i) => {
    const a = HEIGHTS[i];
    const [p, d] = DEGREE_FACTORS[i];
    const T = (360 * d) / p;
    const f: Wave = i % 3 === 2 ? "cos" : "sin";
    const top = topQuarter(f, a);
    const bottom = topQuarter(f, -a);
    // Cosine with a > 0 has its maximum at 0 and again at T. Use the inner points only.
    const inner: Field =
      f === "sin"
        ? ["θ of the x-intercept inside the cycle (degrees)", T / 2]
        : ["θ of the second x-intercept (degrees)", (3 * T) / 4];
    return q(
      `Draw one cycle of y = ${rule(a, f, [p, d], "θ")} that starts at θ = 0°. Find the period and the key points. The angle θ is in degrees.`,
      [
        ["Period (degrees)", T],
        ...(top === 0
          ? []
          : [["θ of the maximum inside the cycle (degrees)", (top * T) / 4] as Field]),
        ...(bottom === 0
          ? []
          : [["θ of the minimum inside the cycle (degrees)", (bottom * T) / 4] as Field]),
        inner,
        ["Least value of y", -Math.abs(a)],
      ],
      "Divide the period into four equal parts. The key points are at the ends of these parts. A negative factor reflects the wave.",
    );
  },
  (i) => {
    const a = at(HEIGHTS, i + 5);
    const [p, d] = RADIAN_FACTORS[i];
    const T = (2 * d) / p;
    const f: Wave = i % 3 === 2 ? "sin" : "cos";
    return q(
      `Draw one cycle of y = ${rule(a, f, [p, d], "x")} from x = 0 to the end of the cycle. The angle is in radians. Find the key points in order. ${PI_NOTE}`,
      [
        [`x at the end of the cycle ${PI}`, T],
        ["y at the start of the cycle", a * quarter(f, 0) || 0],
        [`x after the first quarter of the cycle ${PI}`, T / 4],
        ["y after the first quarter of the cycle", a * quarter(f, 1) || 0],
        ["y in the middle of the cycle", a * quarter(f, 2) || 0],
      ],
      "Find the period first. Divide it by 4 to get the distance between two key points. Then use the order of the outputs of the parent function.",
    );
  },
  (i) => {
    const a = at(HEIGHTS, i + 9);
    const b = [2, 3, 4, 5, 6, 2, 3, 8, 4, 5, 9, 6, 10, 2, 3][i];
    const f: Wave = i % 2 ? "sin" : "cos";
    const T = 360 / b;
    // The turning points inside the interval, in quarter cycles.
    const inner = f === "sin" ? [1, 3, 5] : [2, 4, 6];
    const turns = i % 3 === 0 ? 2 : 1;
    const end = 360 * turns;
    return q(
      `Draw y = ${rule(a, f, [b, 1], "θ")} from θ = 0° to θ = ${end}°, with both ends included. Count the cycles. Then find the first three points where the graph changes direction, from left to right. Do not count the point at θ = 0°. The angle θ is in degrees.`,
      [
        ["Number of complete cycles", b * turns],
        ["First point: θ (degrees)", (inner[0] * T) / 4],
        ["First point: y", a * quarter(f, inner[0])],
        ["Second point: θ (degrees)", (inner[1] * T) / 4],
        ["Second point: y", a * quarter(f, inner[1])],
        ["Third point: θ (degrees)", (inner[2] * T) / 4],
      ],
      "Find the length of one cycle and count the cycles. Find the key points of the first cycle. Then add full periods.",
    );
  },
  (i) => {
    const a = at(HEIGHTS, i + 2);
    const degrees = i % 2 === 0;
    const [p, d] = at(degrees ? DEGREE_FACTORS : RADIAN_FACTORS, i + 3);
    const f: Wave = i % 4 < 2 ? "sin" : "cos";
    const h = (5 * i + 2) % 7;
    const step = degrees ? (90 * d) / p : d / (2 * p);
    const name = degrees ? "θ" : "x";
    const show = (k: number) => (degrees ? deg(step * k) : angle(d * k, 2 * p));
    const [left, right] = [a * quarter(f, h) || 0, a * quarter(f, h + 1) || 0];
    const shape = SHAPES[left + right > 0 ? (right > left ? 0 : 1) : right > left ? 3 : 2];
    return q(
      `Look at the graph of y = ${rule(a, f, [p, d], name)} between ${name} = ${show(h)} and ${name} = ${show(h + 1)}. ${degrees ? "The angle is in degrees." : "The angle is in radians."} Find the height at each end. Then describe the graph between the two ends.`,
      [
        [`y at ${name} = ${show(h)}`, left],
        [`y at ${name} = ${show(h + 1)}`, right],
        ["Graph between the two ends", shape, SHAPES],
      ],
      "Find the period and one quarter of it. Then find which key points of the wave are at the two ends.",
    );
  },
);

// ---------- 900: frequency, period and domain ----------

const MOTIONS = [
  ["A swing", "centimeters"],
  ["A spring", "inches"],
  ["A boat on waves", "feet"],
  ["A pendulum", "centimeters"],
  ["A piston", "millimeters"],
] as const;
const MEANINGS = [
  "The time in seconds for one complete cycle",
  "The number of complete cycles in one second",
  "The greatest distance from the middle position",
  "The radians that the angle increases in one second",
];
const domainField = (end: number | null, a: number, other: number): Field => {
  const stop = end ?? other;
  return [
    "Domain of the model for this motion",
    end === null ? "t ≥ 0" : `0 ≤ t ≤ ${stop}`,
    ["All real numbers", "t ≥ 0", `0 ≤ t ≤ ${stop}`, `−${a} ≤ t ≤ ${a}`],
  ];
};
const motionTime = (end: number | null) =>
  end === null
    ? "It starts at t = 0 and the model has no end time."
    : `It starts at t = 0 and stops at t = ${end}.`;
const frequencies = rotate(
  (i) => {
    const [thing, unit] = at(MOTIONS, i);
    const a = at([40, 25, 3, 12, 8, 30, 6, 5, 18, 14, 22, 9, 2, 35, 50], i);
    const c = at([1, 4, 0.5, 8, 5, 0.4, 6, 10, 0.2, 2.5, 16, 0.8, 20, 3, 1.6], i);
    const T = 2 / c;
    const cycles = at([6, 10, 4, 24, 15, 3, 9, 20, 2, 5, 40, 8, 30, 12, 16], i);
    const end = i % 2 ? null : round(T * cycles, 6);
    return q(
      `${thing} has the displacement y = ${a} cos(${c === 1 ? "" : num(c)}πt) ${unit} from its middle position. The time t is in seconds. ${motionTime(end)} Find the period, the frequency, the domain and the range. ${FRACTION_NOTE}`,
      [
        ["Period (seconds)", 2 / c],
        ["Frequency (cycles per second)", c / 2],
        domainField(end, a, round(T * cycles, 6)),
        ["Range: least value of y", -a],
        ["Range: greatest value of y", a],
      ],
      "Find the time for one cycle from the factor of t. Frequency tells you how many cycles occur in one second. The start and the end of the motion limit t.",
    );
  },
  (i) => {
    const [thing, unit] = at(MOTIONS, i + 1);
    const a = at([15, 7, 2, 24, 10, 32, 5, 4, 20, 6, 45, 11, 3, 28, 9], i);
    const b = at([5, 2, 4, 3, 8, 6, 7, 1, 10, 9, 12, 0.5, 15, 20, 0.8], i);
    const end = i % 2 ? at([40, 60, 90, 25, 30, 45, 120], (i - 1) / 2) : null;
    return q(
      `${thing} has the displacement y = ${a} cos(${b === 1 ? "" : num(b)}t) ${unit} from its middle position. The time t is in seconds. ${motionTime(end)} Find how the angle changes and how often the motion repeats. For the exact period, enter only the factor of π. For example, enter 3/4 for 3π/4.`,
      [
        ["Angular frequency (radians per second)", b],
        [`Exact period in seconds ${PI}`, 2 / b],
        ["Frequency, to the nearest thousandth (cycles per second)", round(b / (2 * Math.PI), 3)],
        domainField(end, a, 75),
      ],
      "The factor of t is the angular frequency. One cycle needs an angle of 2π. Frequency is the reciprocal of the period.",
    );
  },
  (i) => {
    const [thing, unit] = at(MOTIONS, i + 3);
    const c = at([4, 5, 10, 1, 8, 2.5, 20, 0.5, 16, 0.4, 6.25, 12.5, 0.8, 5, 3.2], i);
    const a = at([6, 9, 14, 30, 11, 21, 7, 16, 24, 8, 13, 27, 18, 33, 12], i);
    const shown = [num(2 / c), num(c / 2), num(a), `${c === 1 ? "" : num(c)}π`];
    const k = (i * 3 + 1) % 4;
    const minutes = 1 + (i % 3);
    const end = i % 2 ? null : 60 * minutes;
    return q(
      `${thing} has the displacement y = ${a} sin(${c === 1 ? "" : num(c)}πt) ${unit} from its middle position. The time t is in seconds. ${motionTime(end)} Find how much time there is between two consecutive maximum points and how many cycles occur in ${minutes} minute${minutes === 1 ? "" : "s"}. Then explain the value ${shown[k]}.`,
      [
        ["Time between two consecutive maximum points (seconds)", round(2 / c, 6)],
        [
          `Number of cycles in ${minutes} minute${minutes === 1 ? "" : "s"}`,
          round(30 * c * minutes, 6),
        ],
        [`Meaning of the value ${shown[k]}`, MEANINGS[k], MEANINGS],
        domainField(end, a, 60 * minutes),
      ],
      "Find the period and the frequency first. Then compare the given value with the amplitude, the period, the frequency and the factor of t. The start and the end of the motion limit t.",
    );
  },
);

// ---------- 904: reciprocal graphs ----------

const FACTORS = [3, -2, 0.5, 4, -5, 1.5, -1, 6, -3, 2, -4, 7, 2.5, -6, 5];
const VERTICAL_CHANGES = [
  "A vertical stretch with no reflection",
  "A vertical stretch and a reflection across the x-axis",
  "A vertical compression with no reflection",
  "A vertical compression and a reflection across the x-axis",
];
/** Factors of tangent and cotangent rules. Each of the four vertical changes occurs equally often. */
const TANGENT_FACTORS = [
  3, -2, 0.5, -0.25, 4, -5, 0.2, -0.5, 6, -3, 0.25, -0.75, 1.5, -4, 0.4, -0.1,
];
const verticalChange = (a: number, parent: string): Field => [
  `Vertical change from the graph of y = ${parent}`,
  VERTICAL_CHANGES[(Math.abs(a) > 1 ? 0 : 2) + (a < 0 ? 1 : 0)],
  VERTICAL_CHANGES,
];
const RATIOS: Pair[] = [
  [3, 5],
  [-1, 2],
  [4, 5],
  [-2, 3],
  [1, 4],
  [-5, 6],
  [2, 7],
  [-3, 4],
];
const reciprocalGraphs = rotate(
  (i) => {
    const a = at(FACTORS, i + Math.floor(i / 15));
    const [p, d] = at(RADIAN_FACTORS, i * 4);
    const T = (2 * d) / p;
    return q(
      `Draw one cycle of y = ${rule(a, "csc", [p, d], "x")}. Start at the vertical asymptote x = 0. The angle is in radians. First draw the related sine curve. ${PI_NOTE}`,
      [
        [`Period ${PI}`, T],
        [`Next vertical asymptote x after 0 ${PI}`, T / 2],
        [`x of the local minimum in this cycle ${PI}`, a > 0 ? T / 4 : (3 * T) / 4],
        ["y of the local minimum", Math.abs(a)],
        [`x of the local maximum in this cycle ${PI}`, a > 0 ? (3 * T) / 4 : T / 4],
      ],
      "The asymptotes are at the zeros of the sine curve. Each branch touches the sine curve at a maximum or a minimum of that curve.",
    );
  },
  (i) => {
    const a = at(FACTORS, i + 6 + Math.floor(i / 15));
    const [p, d] = at(DEGREE_FACTORS, i * 2);
    const T = (360 * d) / p;
    return q(
      `Draw y = ${rule(a, "sec", [p, d], "θ")} from θ = 0° to the end of one cycle. The angle θ is in degrees. First draw the related cosine curve.`,
      [
        ["First vertical asymptote θ (degrees)", T / 4],
        ["Second vertical asymptote θ (degrees)", (3 * T) / 4],
        ["y at θ = 0°", a],
        ["θ of the extremum between the two asymptotes (degrees)", T / 2],
        ["y of the extremum between the two asymptotes", -a],
      ],
      "The asymptotes are at the zeros of the cosine curve. The branch between them touches the cosine curve in the middle.",
    );
  },
  (i) => {
    const a = at(FACTORS, i + 11);
    const b = at([2, 1, 3, 4, 2, 5, 3, 1, 6, 4, 2, 9, 5, 3, 6], i);
    const [f, base]: [Trig, Wave] = i % 2 ? ["csc", "sin"] : ["sec", "cos"];
    const [n, m] = at(RATIOS, i);
    const last = f === "csc" ? 360 - 180 / b : 360 - 90 / b;
    return q(
      `Compare the graph of y = ${rule(a, f, [b, 1], "θ")} with the related ${base === "sin" ? "sine" : "cosine"} curve. The angle θ is in degrees. ${FRACTION_NOTE}`,
      [
        [`y at an angle where ${rule(1, base, [b, 1], "θ")} = ${num(n)}/${m}`, (a * m) / n],
        ["Largest number k for which the graph has no points with −k < y < k", Math.abs(a)],
        ["Period (degrees)", 360 / b],
        ["Largest asymptote θ in the interval 0° ≤ θ < 360° (degrees)", last],
      ],
      "The function is the factor times the reciprocal of the wave. The asymptotes are at the zeros of the wave.",
    );
  },
);
const cotangentGraphs = (i: number) => {
  const a = at(TANGENT_FACTORS, 5 * i + Math.floor(i / 2));
  const degrees = i % 2 === 0;
  const [p, d] = at(degrees ? DEGREE_FACTORS : RADIAN_FACTORS, i + 1);
  const T = ((degrees ? 180 : 1) * d) / p;
  const [name, unit] = degrees ? ["θ", "(degrees)"] : ["x", PI];
  return q(
    `Draw one cycle of y = ${rule(a, "cot", [p, d], name)}. Start at the vertical asymptote ${name} = 0. The angle is in ${degrees ? "degrees" : `radians. ${PI_NOTE}`}${degrees ? "." : ""}`,
    [
      [`Next vertical asymptote ${name} after 0 ${unit}`, T],
      [`x-intercept between these asymptotes ${unit}`, T / 2],
      ["y at the point halfway between the first asymptote and the x-intercept", a],
      verticalChange(a, `cot ${name}`),
    ],
    "Write cotangent as cosine divided by sine. The asymptotes are at the zeros of sine. The x-intercepts are at the zeros of cosine.",
  );
};

// ---------- 905: tangent graphs ----------

const tangentCenter = (i: number, a: number, [p, d]: Pair, degrees: boolean) => {
  const T = ((degrees ? 180 : 1) * d) / p;
  const [name, unit] = degrees ? ["θ", "(degrees)"] : ["x", PI];
  const right = i % 4 < 2;
  return q(
    `Draw the branch of y = ${rule(a, "tan", [p, d], name)} that goes through the origin. The angle is in ${degrees ? "degrees." : `radians. ${PI_NOTE}`}`,
    [
      [`Period ${unit}`, T],
      [`Left asymptote ${name} ${unit}`, -T / 2],
      [`Right asymptote ${name} ${unit}`, T / 2],
      [
        `y at the point halfway between the origin and the ${right ? "right" : "left"} asymptote`,
        right ? a : -a,
      ],
      verticalChange(a, `tan ${name}`),
    ],
    "The parent tangent has asymptotes where the angle is −90° and 90°, or −π/2 and π/2. Make the angle in the rule equal to these values.",
  );
};
const tangentGraphs = rotate(
  (i) =>
    tangentCenter(
      i,
      TANGENT_FACTORS[i],
      [[5, 3, 2, 4, 1, 6, 9, 10, 12, 3, 2, 5, 15, 4, 6][i], 1],
      true,
    ),
  (i) => tangentCenter(i, at(TANGENT_FACTORS, i + 5), PARTS[i], true),
  (i) => tangentCenter(i, at(TANGENT_FACTORS, i + 10), at(RADIAN_FACTORS, 2 * i + 1), false),
  (i) => {
    const a = at(FACTORS, i + 8);
    const degrees = i % 2 === 0;
    const [p, d] = at(degrees ? PARTS : RADIAN_FACTORS, 4 * i + 2);
    const T = ((degrees ? 180 : 1) * d) / p;
    const [name, unit] = degrees ? ["θ", "(degrees)"] : ["x", PI];
    return q(
      `Compare y = ${rule(a, "tan", [p, d], name)} with y = tan ${name}. Give each stretch or compression as a positive factor. Enter 1 if there is no stretch or compression. Then describe the branch immediately to the right of the branch through the origin. The angle is in ${degrees ? "degrees." : `radians. ${PI_NOTE}`} ${FRACTION_NOTE}`,
      [
        ["Factor of the vertical stretch or compression", Math.abs(a)],
        ["Factor of the horizontal stretch or compression", d / p],
        [`x-intercept of the next branch to the right ${unit}`, T],
        [`Right asymptote of the next branch ${unit}`, (3 * T) / 2],
        ["y at the point halfway between this x-intercept and this asymptote", a],
      ],
      "The number in front of tan multiplies the outputs. The factor of the variable has the reciprocal effect on horizontal distances. The branches repeat after one period.",
    );
  },
);

// ---------- 907: horizontal translations ----------

const DEGREE_SHIFTS = [45, -30, 60, -45, 90, -60, 120, -90, 20, -120, 150, -15, 75, -135, 30];
const RADIAN_SHIFTS: Pair[] = [
  [-1, 4],
  [1, 3],
  [-1, 2],
  [2, 3],
  [-1, 6],
  [3, 4],
  [-1, 3],
  [1, 6],
  [-3, 4],
  [1, 2],
  [-5, 6],
  [1, 4],
  [-2, 3],
  [5, 6],
  [1, 5],
];
/** A rule such as 3 sin(x + π/4) or −2 cos(3(θ − 20°)). */
const shiftedRule = (a: number, f: Trig, b: Pair, name: string, back: boolean, size: string) => {
  const group = `${name} ${back ? "+" : "−"} ${size}`;
  const full =
    b[0] === b[1] ? `(${group})` : `(${b[1] === 1 ? b[0] : `${b[0]}/${b[1]} `}(${group}))`;
  return `${factor(a)}${f}${full}`;
};
const shiftedWave = (a: number, f: Wave, b: Pair, h: number, degrees: boolean, text: string) => {
  const T = ((degrees ? 360 : 2) * b[1]) / b[0];
  const unit = degrees ? "(degrees)" : PI;
  const name = degrees ? "θ" : "x";
  // A cosine with a > 0 starts at a maximum. Then ask for the minimum.
  const top = topQuarter(f, a);
  return q(
    `Draw one cycle of y = ${text}. Start the cycle at the phase shift. The angle is in ${degrees ? "degrees." : `radians. ${PI_NOTE}`} A shift to the left is negative.`,
    [
      [`Phase shift ${unit}`, h],
      [`Period ${unit}`, T],
      [`${name} at the end of this cycle ${unit}`, h + T],
      [
        `${name} of the ${top ? "maximum" : "minimum"} inside this cycle ${unit}`,
        h + ((top || 2) * T) / 4,
      ],
      ["Range: least value of y", -Math.abs(a)],
    ],
    "Compare the parentheses with the form (variable − h). Put the start of the parent cycle at h. Then mark the quarter-cycle points.",
  );
};
const horizontalShifts = rotate(
  (i) => {
    const h = at(DEGREE_SHIFTS, i);
    const f: Wave = i % 2 ? "sin" : "cos";
    const a = at([2, 3, 1, -4, 5, 1.5, -2, 6, 4, -3, 7, 2.5, 8, -1, 0.5], i + Math.floor(i / 15));
    return shiftedWave(
      a,
      f,
      [1, 1],
      h,
      true,
      shiftedRule(a, f, [1, 1], "θ", h < 0, `${Math.abs(h)}°`),
    );
  },
  (i) => {
    const [n, m] = at(RADIAN_SHIFTS, i);
    const f: Wave = i % 2 ? "cos" : "sin";
    const a = at([3, -2, 4, 1, 6, -5, 0.5, 2, -3, 8, 1.5, -1, 5, 7, -4], i + Math.floor(i / 15));
    return shiftedWave(
      a,
      f,
      [1, 1],
      n / m,
      false,
      shiftedRule(a, f, [1, 1], "x", n < 0, angle(Math.abs(n), m)),
    );
  },
  (i) => {
    const f: Wave = i % 2 ? "sin" : "cos";
    const a = at([3, 2, -4, 5, 1, -2, 6, 4, -3, 2.5, 7, -1, 1.5, 8, -5], i + Math.floor(i / 15));
    if (i % 3 === 2) {
      const [n, m] = at(RADIAN_SHIFTS, i + 3);
      const b: Pair = [at([2, 4, 3, 5, 6], (i - 2) / 3), 1];
      return shiftedWave(
        a,
        f,
        b,
        n / m,
        false,
        shiftedRule(a, f, b, "x", n < 0, angle(Math.abs(n), m)),
      );
    }
    const h = at(DEGREE_SHIFTS, i + 7);
    const b: Pair = at(
      [
        [2, 1],
        [3, 1],
        [1, 2],
        [4, 1],
        [6, 1],
        [2, 3],
        [5, 1],
      ],
      i,
    ) as Pair;
    return shiftedWave(a, f, b, h, true, shiftedRule(a, f, b, "θ", h < 0, `${Math.abs(h)}°`));
  },
);

// ---------- 908: vertical translations ----------

const LIFTS = [-2, 3, 5, -4, 1, -6, 7, 2, -3, 8, -1, 4, -5, 6, 10];

const domainChoice = (low: number, high: number): Field => [
  "Domain of the complete function",
  "All real numbers",
  [
    "All real numbers",
    "All real numbers except the asymptotes",
    "0° ≤ θ ≤ 360° only",
    `${num(low)} ≤ θ ≤ ${num(high)}`,
  ],
];
const verticalShifts = rotate(
  (i) => {
    const a = at([5, 3, -2, 4, 2, 6, -3, 1, 7, -4, 1.5, -5, 8, 2.5, -6], i + Math.floor(i / 15));
    const k = at(LIFTS, i);
    const f: Wave = i % 3 === 1 ? "cos" : "sin";
    const bottom = topQuarter(f, -a);
    const top = topQuarter(f, a);
    // Name the extremum that occurs one time between 0° and 360°.
    const useTop = top !== 0;
    return q(
      `Draw y = ${rule(a, f, [1, 1], "θ")} ${plus(k)} from θ = 0° to θ = 360°. Find the midline, the range and the key points. The angle θ is in degrees.`,
      [
        ["Midline: y =", k],
        ["Range: least value of y", k - Math.abs(a)],
        ["Range: greatest value of y", k + Math.abs(a)],
        [
          `θ of the ${useTop ? "maximum" : "minimum"} between 0° and 360° (degrees)`,
          90 * (useTop ? top : bottom),
        ],
        ["y at θ = 0°", k + a * quarter(f, 0)],
      ],
      "Draw the wave without the last number first. Then move each point up or down by the same distance.",
    );
  },
  (i) => {
    const a = at([2, -4, 3, 6, -1, 5, 0.5, -3, 4, 8, -2, 1, 7, -5, 2.5], i + Math.floor(i / 15));
    const k = at(LIFTS, i + 4);
    const b = at(RADIAN_FACTORS, i * 2 + 3);
    const f: Wave = i % 3 === 1 ? "sin" : "cos";
    const T = (2 * b[1]) / b[0];
    return q(
      `Draw one cycle of y = ${rule(a, f, b, "x")} ${plus(k)} from x = 0. The angle is in radians. Find the midline and three key points in order. ${PI_NOTE}`,
      [
        ["Midline: y =", k],
        ["y at x = 0", k + a * quarter(f, 0)],
        [`x after the first quarter of the cycle ${PI}`, T / 4],
        ["y after the first quarter of the cycle", k + a * quarter(f, 1)],
        ["y in the middle of the cycle", k + a * quarter(f, 2)],
      ],
      "The last number moves the midline. Find the quarter-cycle points of the wave. Then add the last number to each output.",
    );
  },
  (i) => {
    const a = at([3, 5, 2, 4, 6, 1.5, 7, 8, 2.5, 9, 3.5, 10, 12, 4.5, 11], i + Math.floor(i / 15));
    const k = at(LIFTS, i + 7);
    const f: Wave = i % 2 ? "sin" : "cos";
    const b: Pair = [at([1, 2, 3, 1, 4, 2, 1, 5, 3, 2, 1, 6, 4, 1, 2], i), 1];
    const known = i % 4 < 2;
    return q(
      `The graph of y = ${rule(a, f, b, "θ")} moves ${k > 0 ? "up" : "down"}. After the move, its ${known ? "greatest" : "least"} value is ${num(k + (known ? a : -a))}. Find the vertical shift. Then find the features of the new graph.`,
      [
        ["Vertical shift (negative for down)", k],
        [`Range: ${known ? "least" : "greatest"} value of y`, k + (known ? -a : a)],
        domainChoice(k - a, k + a),
      ],
      "Find the greatest and least values before the move. Compare one of them with the given new value.",
    );
  },
);

// ---------- 912: every solution on an interval ----------

/** [function, value, the two solutions in one turn], in twelfths of π. */
const EQUATIONS: [Wave, string, Pair][] = [
  ["sin", "−√2/2", [15, 21]],
  ["cos", "1/2", [4, 20]],
  ["sin", "1/2", [2, 10]],
  ["cos", "−√3/2", [10, 14]],
  ["sin", "−√3/2", [16, 20]],
  ["cos", "√2/2", [3, 21]],
  ["sin", "√3/2", [4, 8]],
  ["cos", "−1/2", [8, 16]],
  ["sin", "√2/2", [3, 9]],
  ["cos", "−√2/2", [9, 15]],
  ["sin", "−1/2", [14, 22]],
  ["cos", "√3/2", [2, 22]],
];
const TANGENTS: [string, number][] = [
  ["1", 3],
  ["−√3", 8],
  ["√3/3", 2],
  ["−1", 9],
  ["√3", 4],
  ["−√3/3", 10],
];
const solutionsIn = (bases: readonly number[], period: number, low: number, high: number) => {
  const list: number[] = [];
  for (let t = low; t < high; t++) if (bases.some((b) => mod(t - b, period) === 0)) list.push(t);
  return list;
};
const PLACES = ["Smallest solution", "Second solution", "Third solution", "Largest solution"];
const listed = (i: number, starts: readonly number[], degrees: boolean) => {
  const [f, value, bases] = at(EQUATIONS, i);
  const low = at(starts, i);
  const show = (t: number) => (degrees ? deg(15 * t) : angle(t, 12));
  return q(
    `Find every solution of ${f} θ = ${value} on the interval ${show(low)} ≤ θ < ${show(low + 48)}. ${degrees ? "Give the exact angles in degrees." : PI_NOTE} Write the solutions in order from smallest to largest.`,
    solutionsIn(bases, 24, low, low + 48).map((t, k): Field =>
      degrees ? [`${PLACES[k]} (degrees)`, 15 * t] : [`${PLACES[k]} ${PI}`, t / 12],
    ),
    "Find the two solutions in one full turn. Use the reference angle and the correct quadrants. Then add or subtract full turns. Keep each angle that is in the interval.",
  );
};
const AXIS_EQUATIONS: [text: string, bases: number[], period: number][] = [
  ["tan θ = 0", [0], 12],
  ["cos θ = −1", [12], 24],
  ["sin θ = 1", [6], 24],
  ["cos θ = 0", [6], 12],
  ["sin θ = −1", [18], 24],
  ["sin θ = 0", [0], 12],
  ["cos θ = 1", [0], 24],
];
const ENDS = [
  "It is a solution, and it is in the interval",
  "It is a solution, but it is not in the interval",
  "It is in the interval, but it is not a solution",
  "It is not a solution, and it is not in the interval",
];
const AXIS_INTERVALS: Pair[] = [
  [-12, 36],
  [-24, 36],
  [0, 60],
  [-18, 30],
  [-36, 24],
  [-6, 54],
  [6, 66],
  [-30, 24],
];
const everySolution = rotate(
  (i) => listed(i, [-12, 0, -24, 12, -12, -24, 6, 0, -36, -12, -6, -24, 0, -36, 12], true),
  (i) => {
    const [value, base] = at(TANGENTS, i);
    const low = [-12, 0, -24, -18, 6, -12, 0, -30, -12, -6, 12, -24, -36, 0, -18][i];
    const size = [48, 36, 42, 60, 48, 36, 54, 60, 42, 36, 48, 42, 60, 60, 36][i];
    const degrees = i % 3 === 1;
    const list = solutionsIn([base], 12, low, low + size);
    const show = (t: number) => (degrees ? deg(15 * t) : angle(t, 12));
    const key = (t: number) => (degrees ? 15 * t : t / 12);
    const unit = degrees ? "(degrees)" : PI;
    return q(
      `Find every solution of tan θ = ${value} on the interval ${show(low)} ≤ θ < ${show(low + size)}. ${degrees ? "Give the exact angles in degrees." : PI_NOTE} Write the solutions in order from smallest to largest.`,
      [...list.map((t, k): Field => [`${ORDINALS[k]} solution ${unit}`, key(t)])],
      "Find one angle with this tangent. Tangent repeats after a half turn. Add or subtract half turns until you leave the interval.",
    );
  },
  (i) => {
    const [text, bases, period] = at(AXIS_EQUATIONS, i);
    const [low, high] = at(AXIS_INTERVALS, i);
    const list = solutionsIn(bases, period, low, high);
    const solves = (t: number) => bases.some((b) => mod(t - b, period) === 0);
    const end = [low, high][Math.floor(i / 2) % 2];
    const status = ENDS[solves(end) ? (end === low ? 0 : 1) : end === low ? 2 : 3];
    return q(
      `Find every solution of ${text} on the interval ${angle(low, 12)} ≤ θ < ${angle(high, 12)}. Write the solutions in order from smallest to largest. Check the two ends of the interval. ${PI_NOTE}`,
      [
        ...list.map((t, k): Field => [`${ORDINALS[k]} solution ${PI}`, t / 12]),
        [`What is true about θ = ${angle(end, 12)}?`, status, ENDS],
      ],
      "Find the points on the unit circle that have this value. Then list the angles for all the turns in the interval. Look at the signs ≤ and <.",
    );
  },
  (i) => listed(i + 3, [-12, -24, 6, 0, -6, -36, -18, 12, 0, -12, -24, 18, -30, 12, -12], false),
);

// ---------- 913: inverse trigonometric functions ----------

/** [value, principal angle in degrees]. */
const PRINCIPAL: Record<"arcsin" | "arccos" | "arctan", [string, number][]> = {
  arcsin: [
    ["−√2/2", -45],
    ["√3/2", 60],
    ["−1/2", -30],
    ["1", 90],
    ["1/2", 30],
    ["−√3/2", -60],
    ["√2/2", 45],
    ["−1", -90],
  ],
  arccos: [
    ["−1/2", 120],
    ["√2/2", 45],
    ["−√3/2", 150],
    ["0", 90],
    ["√3/2", 30],
    ["−1", 180],
    ["1/2", 60],
    ["−√2/2", 135],
  ],
  arctan: [
    ["√3", 60],
    ["−1", -45],
    ["√3/3", 30],
    ["−√3", -60],
    ["1", 45],
    ["−√3/3", -30],
    ["0", 0],
  ],
};
const ARCS = ["arcsin", "arccos", "arctan"] as const;
const REASONS = [
  "The range of this function is from −90° to 90°. The angle is outside this range",
  "The range of this function is from 0° to 180°. The angle is outside this range",
  "The angle is in the range of this function, but it does not have the given value",
];
/** [inverse function, index of the value, wrong angle, index of the reason]. */
const MISTAKES: [0 | 1 | 2, number, number, number][] = [
  [0, 0, 225, 0],
  [1, 0, 240, 1],
  [2, 1, 45, 2],
  [0, 1, 120, 0],
  [1, 7, -135, 1],
  [0, 2, 30, 2],
  [2, 0, 240, 0],
  [1, 1, 315, 1],
  [1, 2, 30, 2],
  [2, 5, 150, 0],
  [1, 4, -30, 1],
  [0, 5, -30, 2],
  [0, 6, 135, 0],
  [1, 6, 300, 1],
  [2, 2, 60, 2],
  [0, 3, -270, 0],
  [1, 3, 270, 1],
  [2, 3, 120, 0],
  [0, 4, 150, 0],
  [1, 5, -180, 1],
  [2, 4, 225, 0],
  [0, 7, 270, 0],
  [1, 0, 60, 2],
  [2, 0, 30, 2],
  [0, 1, 30, 2],
  [1, 6, 30, 2],
  [2, 3, -30, 2],
  [0, 3, 0, 2],
  [1, 7, 45, 2],
  [2, 5, -60, 2],
];

const AXIS_VALUES: [(typeof ARCS)[number], string, number][] = [
  ["arcsin", "1", 90],
  ["arccos", "0", 90],
  ["arctan", "0", 0],
  ["arcsin", "−1", -90],
  ["arccos", "−1", 180],
  ["arcsin", "0", 0],
  ["arccos", "1", 0],
];
const SPECIAL_VALUES: typeof AXIS_VALUES = [
  ["arcsin", "√3/2", 60],
  ["arctan", "−1", -45],
  ["arccos", "−1/2", 120],
  ["arctan", "√3", 60],
];
const inverseTrig = rotate(
  (i) => {
    // One point on an axis and one special angle.
    const [axis, v, a] = at(AXIS_VALUES, i);
    const other = ARCS[(ARCS.indexOf(axis) + 1 + (i % 2)) % 3];
    const list = PRINCIPAL[other].filter(([, x]) => x % 90 !== 0);
    const [w, b] = at(list, i + Math.floor(i / 7));
    const both: [string, string, number][] = [
      [axis, v, a],
      [other, w, b],
    ];
    if (i % 4 > 1) both.reverse();
    const [one, two] = both.map(([f, x]) => `${f}(${x})`);
    return q(
      `Find the principal values of ${one} and ${two} without a calculator. Give each angle in degrees and in radians. ${PI_NOTE.replace("each angle", "each radian measure")}`,
      both.flatMap(([f, x, y]): Field[] => [
        [`${f}(${x}) in degrees`, y],
        [`${f}(${x}) in radians ${PI}`, y / 180],
      ]),
      "Find an angle with this trigonometric value on the unit circle. Then make sure that the angle is in the range of the inverse function.",
    );
  },
  (i) => {
    const [k, index, wrong, reason] = MISTAKES[i];
    const [v, a] = PRINCIPAL[ARCS[k]][index];
    // The second value is on an axis if the first one is not, and the opposite.
    const others = a % 90 ? AXIS_VALUES : SPECIAL_VALUES;
    const [f, w, b] = at(
      others.filter(([name]) => name !== ARCS[k]),
      i,
    );
    return q(
      `A student writes ${ARCS[k]}(${v}) = ${deg(wrong)}. This is not correct. Find the correct angle and the reason. Then find ${f}(${w}) in degrees. ${PI_NOTE.replace("each angle", "the radian measure")}`,
      [
        ["Correct angle in degrees", a],
        [`Correct angle in radians ${PI}`, a / 180],
        [`Why is ${deg(wrong)} not correct?`, REASONS[reason], REASONS],
        [`${f}(${w}) in degrees`, b],
      ],
      "Check two things. The angle must have the given trigonometric value. It must also be in the range of the inverse function.",
    );
  },
);
const principalDecimals = (i: number) => {
  const f = (["sin", "cos", "tan"] as const)[i % 3];
  const size = f === "tan" ? (3 + ((i * 7) % 50)) / 10 : (4 + ((i * 37) % 93)) / 100;
  const v = i % 4 === 3 ? size : -size;
  const a = f === "sin" ? Math.asin(v) : f === "cos" ? Math.acos(v) : Math.atan(v);
  const other = f === "cos" ? "sin" : "cos";
  return q(
    `The equation ${f} θ = ${num(v)} has one principal solution. Use a calculator to find it in degrees. Then find ${other}(arc${f}(${num(v)})).`,
    [
      ["Principal solution θ, to the nearest hundredth of a degree", round((a * 180) / Math.PI)],
      [`${other}(arc${f}(${num(v)})), to the nearest hundredth`, round(Math[other](a))],
      [
        "Interval of the principal values",
        f === "sin" ? "−90° ≤ θ ≤ 90°" : f === "cos" ? "0° ≤ θ ≤ 180°" : "−90° < θ < 90°",
        ["−90° ≤ θ ≤ 90°", "0° ≤ θ ≤ 180°", "−90° < θ < 90°", "0° ≤ θ < 360°"],
      ],
    ],
    "Use the inverse function in degree mode. Do not round the angle before you use it in the second part.",
  );
};

// ---------- 917: increase, decrease and constant ----------

/** U is an upward segment, D is a downward segment and C is a level segment. */
const PATTERNS = ["UUDCU", "DDUCD", "UCDDU", "CUUDU", "UDDCU", "DCUUD", "DUUCU", "UDUUC"];
const WIDTHS = [
  [1, 1, 2, 1, 1],
  [2, 1, 1, 3, 1],
  [1, 2, 1, 1, 3],
  [2, 2, 1, 1, 2],
  [1, 3, 1, 2, 1],
  [3, 1, 2, 1, 1],
  [1, 1, 3, 1, 2],
];
const CHANGES = [
  [4, 2, 5, 3, 6],
  [3, 5, 2, 6, 4],
  [6, 1, 4, 5, 2],
  [2, 4, 3, 1, 5],
  [5, 3, 6, 2, 4],
];
const segmentGraph = (i: number, start: number, scale: number, up: number) => {
  const pattern = at(PATTERNS, i);
  const points: Pair[] = [[start, up]];
  [...pattern].forEach((kind, k) => {
    const [x, y] = points[k];
    const change = { U: 1, D: -1, C: 0 }[kind] ?? 0;
    points.push([x + scale * at(WIDTHS, i)[k], y + change * at(CHANGES, i)[k]]);
  });
  // Neighbor segments with the same behavior make one full interval.
  const runs: { kind: string; from: number; to: number }[] = [];
  [...pattern].forEach((kind, k) => {
    const last = runs[runs.length - 1];
    if (last?.kind === kind) last.to = points[k + 1][0];
    else runs.push({ kind, from: points[k][0], to: points[k + 1][0] });
  });
  const list = points.map(([x, y]) => point(x, y)).join(", ");
  const chart: Chart = {
    kind: "curve",
    points: points.map(([x, y]) => [x, y]),
    description: `Straight segments join the points ${list} in this order.`,
  };
  return { pattern, points, runs, list, chart };
};
const WORDS: Record<string, string> = { U: "increase", D: "decrease", C: "constant value" };
const ORDER = ["First", "Second"];
const runFields = (runs: { kind: string; from: number; to: number }[], k: number, unit = "") => {
  const run = runs[k];
  const same = runs.filter((r) => r.kind === run.kind);
  const name =
    same.length === 1
      ? `Interval of ${WORDS[run.kind]}`
      : `${ORDER[same.indexOf(run)]} interval of ${WORDS[run.kind]}`;
  return [
    [`${name}: left end${unit}`, run.from],
    [`${name}: right end${unit}`, run.to],
  ] as Field[];
};
const BEHAVIORS = [
  "Increasing on the whole interval",
  "Decreasing on the whole interval",
  "Constant on the whole interval",
  "The behavior changes in the interval",
];
const STORIES: [text: string, output: string, unit: string][] = [
  ["The amount of water in a tank, in liters,", "amount of water", "minutes"],
  ["The height of a drone, in meters,", "height", "seconds"],
  ["The temperature in a room, in °C,", "temperature", "hours"],
  ["The distance of a bus from its station, in km,", "distance", "minutes"],
  ["The charge of a battery, in percent,", "charge", "hours"],
];
/** Turning points and end points of a smooth curve. */
const TURNS_OF_CURVE: [number, number][][] = [
  [
    [-4, -3],
    [-1, 5],
    [3, -2],
    [5, 4],
  ],
  [
    [-3, 6],
    [0, 1],
    [2, 4],
    [6, -4],
  ],
  [
    [-5, 0],
    [-2, 4],
    [1, -5],
    [4, 3],
  ],
  [
    [0, 5],
    [3, -3],
    [4, 2],
    [8, -1],
  ],
  [
    [-6, 2],
    [-3, 7],
    [0, 3],
    [2, 6],
  ],
  [
    [-2, 3],
    [1, -4],
    [5, 6],
    [7, 0],
  ],
  [
    [1, -2],
    [2, 6],
    [6, 1],
    [9, 5],
  ],
  [
    [-4, 7],
    [-2, -1],
    [3, 5],
    [5, 2],
  ],
  [
    [-7, -4],
    [-4, 1],
    [-1, -6],
    [2, -2],
  ],
  [
    [0, 2],
    [4, -5],
    [6, 0],
    [9, -3],
  ],
  [
    [-3, 1],
    [1, 8],
    [4, 2],
    [6, 7],
  ],
  [
    [-5, 5],
    [-4, 0],
    [0, 3],
    [3, -6],
  ],
  [
    [2, 0],
    [5, 7],
    [7, -2],
    [10, 6],
  ],
  [
    [-6, 4],
    [-1, -3],
    [1, 6],
    [4, 1],
  ],
  [
    [-2, -6],
    [0, -1],
    [3, -4],
    [7, 2],
  ],
];
const intervalsFromGraph = rotate(
  (i) => {
    const { runs, list, chart } = segmentGraph(i, [0, -3, -2, 1, -4][i % 5], 1, [10, 8, 9][i % 3]);
    const pick = 1 + (i % 2);
    const rising = runs.filter((r) => r.kind === "U").length;
    return q(
      `Straight segments join ${list}. The graph shows the function. Use the x values to give each full interval. Neighbor segments with the same behavior make one interval.`,
      [
        ...runFields(runs, pick),
        ...runFields(runs, pick + 1),
        ["Number of separate intervals of increase", rising],
      ],
      "Read the graph from left to right. Look at the outputs. Decide if each segment goes up, goes down or stays level.",
      chart,
    );
  },
  (i) => {
    const knots = TURNS_OF_CURVE[i];
    const rises = knots[1][1] > knots[0][1];
    const points = knots.slice(1).flatMap(([x1, y1], k) => {
      const [x0, y0] = knots[k];
      return samples(x0, x1, 24, (x) => {
        const part = (1 - Math.cos((Math.PI * (x - x0)) / (x1 - x0))) / 2;
        return y0 + (y1 - y0) * part;
      });
    });
    const [single, double] = rises ? ["decreases", "increases"] : ["increases", "decreases"];
    return q(
      "The graph shows a smooth function f on a closed interval. Its turning points and end points are at whole-number inputs. Find the full intervals where f increases and where it decreases. Give the x values.",
      [
        [`f ${single} from x =`, knots[1][0]],
        [`f ${single} to x =`, knots[2][0]],
        [`f first ${double} from x =`, knots[0][0]],
        [`f ${double} for the second time from x =`, knots[2][0]],
        [`f ${double} for the second time to x =`, knots[3][0]],
      ],
      "Read the graph from left to right. The behavior changes at each turning point. Give the inputs, not the outputs.",
      {
        kind: "curve",
        points,
        description: `A smooth curve goes through ${knots.map(([x, y]) => point(x, y)).join(", ")} in this order. It turns only at the two middle points.`,
      },
    );
  },
  (i) => {
    const [text, output, unit] = at(STORIES, i);
    const { runs, list } = segmentGraph(i + 3, 0, [2, 5, 1, 3][i % 4], 30);
    const level = runs.findIndex((r) => r.kind === "C");
    const up = runs.filter((r) => r.kind === "U").reduce((s, r) => s + r.to - r.from, 0);
    const down = runs.filter((r) => r.kind === "D").reduce((s, r) => s + r.to - r.from, 0);
    return q(
      `${text} is a function of the time in ${unit}. Straight segments join ${list} on its graph. Describe how the ${output} changes.`,
      [
        ...runFields(runs, level, ` (${unit})`),
        [`Total time when the ${output} increases (${unit})`, up],
        [`Total time when the ${output} decreases (${unit})`, down],
      ],
      "Compare the second coordinates of neighbor points. Use the first coordinates for the time.",
    );
  },
  (i) => {
    const { points, pattern, list, chart } = segmentGraph(i + 5, [-5, 0, 2, -1][i % 4], 1, 11);
    const windows = [
      [0, 2],
      [1, 3],
      [2, 4],
      [3, 5],
      [0, 1],
      [2, 3],
      [3, 4],
    ];
    const level = pattern.indexOf("C");
    const merged = [0, 1, 2, 3].find((k) => pattern[k] === pattern[k + 1]) ?? 0;
    const spans = [[level, level + 1], [merged, merged + 2], at(windows, i * 3 + 1)];
    const order = [0, 1, 2].map((k) => spans[(k + i) % 3]);
    const distinct = order.filter(
      (s, k) => order.findIndex((o) => o[0] === s[0] && o[1] === s[1]) === k,
    );
    return q(
      `Straight segments join ${list}. The graph shows the function. Describe its behavior on each interval.`,
      distinct.map(([l, r]): Field => {
        const kinds = new Set(pattern.slice(l, r));
        return [
          `Behavior for ${num(points[l][0])} < x < ${num(points[r][0])}`,
          BEHAVIORS[kinds.size > 1 ? 3 : "UDC".indexOf(pattern[l])],
          BEHAVIORS,
        ];
      }),
      "Mark the two ends of the interval on the x-axis. Then look only at the part of the graph between them.",
      chart,
    );
  },
);

const skill = (name: string, make: SkillQuestions["make"]): SkillQuestions => ({
  id: `math.us-hs.skill.${name}`,
  make,
});

// Mastery Advantage questions for the skills of batch 13.
export const b13: SkillQuestions[] = [
  skill("find-arc-length-from-radius-and-radian-measure", arcLength),
  skill("find-positive-and-negative-coterminal-angles", coterminal),
  skill("find-a-reference-angle", referenceAngle),
  skill("find-values-of-trigonometric-functions-by-using-reference-an", referenceValues),
  skill("find-values-of-trigonometric-functions-of-general-angles", pointValues),
  skill("find-trigonometric-values-of-an-angle-on-an-axis", axisValues),
  skill("find-values-of-trigonometric-functions-that-model-periodic-e", periodicValues),
  skill("model-periodic-real-world-situations-with-sine-and-cosine-fu", periodicModels),
  skill("read-a-period-from-consecutive-peaks-or-troughs", readPeriod),
  skill("find-amplitude-and-period-from-a-sinusoidal-rule", amplitudePeriod),
  skill("graph-and-analyze-sine-and-cosine-functions", waveGraphs),
  skill("interpret-sinusoidal-frequency-period-and-domain", frequencies),
  skill("graph-and-analyze-reciprocal-trigonometric-functions", reciprocalGraphs),
  skill("graph-cotangent-functions", cotangentGraphs),
  skill("graph-and-analyze-tangent-functions", tangentGraphs),
  skill("graph-horizontal-translations-of-trigonometric-functions", horizontalShifts),
  skill("graph-vertical-translations-of-trigonometric-functions", verticalShifts),
  skill("find-all-solutions-of-a-basic-trigonometric-equation-on-an-interval", everySolution),
  skill("find-values-of-angle-measures-by-using-inverse-trigonometric", inverseTrig),
  skill("find-a-principal-angle-with-a-calculator", principalDecimals),
  skill("identify-intervals-of-increase-decrease-from-graphs", intervalsFromGraph),
];
