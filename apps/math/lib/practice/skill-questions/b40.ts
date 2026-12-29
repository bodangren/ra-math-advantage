import { q, round, type Field } from "../im3-questions";
import { later, type SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;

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
/** Puts a list in a mixed order that is always the same. */
const mixed = <T>(list: readonly T[], start = 7) => {
  const result = [...list];
  let state = start;
  for (let i = result.length - 1; i > 0; i--) {
    state = (state * 48271) % 2147483647;
    const j = state % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};
/** Each combination of one value from each list. */
const combine = (...lists: (readonly number[])[]) =>
  lists.reduce<number[][]>(
    (rows, list) => rows.flatMap((row) => list.map((v) => [...row, v])),
    [[]],
  );
/** Removes the binary error of a short decimal, and negative zero. */
const tidy = (x: number) => round(x, 9) + 0;
const num = (x: number) => String(tidy(x)).replace("-", "−");
const fixed = (x: number, places: number) => x.toFixed(places).replace("-", "−");
/** The number is not close to a rounding tie. */
const clear = (x: number, places: number) => {
  const rest = Math.abs(x) * 10 ** places;
  return Math.abs(rest - Math.floor(rest) - 0.5) > 0.02;
};
/** A sum such as 3x − 2. A coefficient of 1 is not shown. */
const sum = (...terms: [coefficient: number, name: string][]) =>
  terms
    .filter(([c]) => c !== 0)
    .map(([c, name], i) => {
      const size = Math.abs(c) === 1 && name ? name : `${num(Math.abs(c))}${name}`;
      return i === 0 ? (c < 0 ? "−" : "") + size : (c < 0 ? " − " : " + ") + size;
    })
    .join("");
/** The order comes from the texts, so the position of the correct option gives no information. */
const sorted = (label: string, correct: string, ...others: string[]): Field => {
  const options = [correct, ...others].sort();
  const code = [...options.join("")].reduce((n, c) => (n * 37 + c.charCodeAt(0)) % 99991, 7);
  return [label, correct, mixed(options, code + 1)];
};
/** These options keep one natural order. */
const pick = (label: string, correct: string, options: readonly string[]): Field => [
  label,
  correct,
  [...options],
];
/** The correct option and the next `count` other options of the list. */
const among = (label: string, correct: string, pool: readonly string[], i: number, count = 3) => {
  const others = pool.filter((x) => x !== correct);
  return sorted(label, correct, ...Array.from({ length: count }, (_, k) => at(others, i + k)));
};
const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

// ---------- 450: orthographic drawings ----------

/** Stack heights. The rows go from back to front and the columns from left to right. */
type Solid = number[][];
const ROWS: Record<number, string[]> = { 2: ["back", "front"], 3: ["back", "middle", "front"] };
const columnsOf = (s: Solid) => s[0].map((_, c) => s.map((row) => row[c]));
const top = (list: number[]) => Math.max(...list);
const cubes = (s: Solid) => s.flat().reduce((a, b) => a + b, 0);
const high = (n: number) => `${n} ${n === 1 ? "cube" : "cubes"} high`;
const views = (s: Solid) =>
  [
    ...s.map(
      (row, r) =>
        `Top view, ${ROWS[s.length][r]} row: ${row.map((h) => (h ? "■" : "□")).join(" ")}`,
    ),
    `Front view, columns from left to right: ${columnsOf(s).map(top).join(", ")} cubes high`,
    `Right view: ${s.map((row, r) => `${ROWS[s.length][r]} column ${high(top(row))}`).join(", ")}`,
  ].join("\n");
const VIEW_KEY = "In the top view, ■ is a stack of unit cubes and □ is an empty place.";
const VIEW_HINT =
  "Start with a view that shows a height of 1. Each stack in that row or column has 1 cube. Then find the stacks that make the other heights.";
/**
 * One row holds the tall stacks. Each stack of the other rows has 1 cube. The views thus permit only
 * one model.
 */
const rowSolids = (width: number, depth: number, holes: boolean, start: number) =>
  mixed(
    combine(
      ...Array.from({ length: width }, () => (holes ? [0, 1, 2, 3, 4] : [1, 2, 3, 4])),
      range(0, depth - 1),
      range(0, holes ? 2 ** (width * (depth - 1)) - 1 : 0),
    ),
    start,
  )
    .map((v): Solid => {
      const tall = v.slice(0, width);
      const bits = holes ? v[width + 1] : 2 ** (width * (depth - 1)) - 1;
      let bit = 0;
      return range(0, depth - 1).map((r) =>
        r === v[width] ? tall : tall.map(() => (bits >> bit++) & 1),
      );
    })
    .filter(
      (s) =>
        s.every((row) => top(row) > 0) &&
        columnsOf(s).every((c) => top(c) > 0) &&
        s.filter((row) => top(row) > 1).length === 1 &&
        s.flat().filter((h) => h > 1).length > 1 &&
        new Set(s.flat().filter((h) => h > 1)).size > 1 &&
        (!holes || s.flat().includes(0)),
    )
    .slice(0, 24);
const wideSolids = [
  ...rowSolids(4, 2, false, 11).slice(0, 8),
  ...rowSolids(3, 2, false, 5).slice(0, 8),
];
const mixedWide = mixed(wideSolids, 3);
const holeSolids = later(() => rowSolids(3, 3, true, 19));
const turned = later(() => rowSolids(3, 3, true, 23).map(columnsOf));
const layerSolids = later(() => rowSolids(3, 3, true, 31));
const WIDE3 = ["left", "middle", "right"];
const place = (s: Solid, r: number, c: number) =>
  `${ROWS[s.length][r]} row, ${s[0].length === 3 ? `${WIDE3[c]} column` : `column ${c + 1} from the left`}`;
/** Two places to ask for: one of the tall stacks and one other place. */
const twoPlaces = (s: Solid, i: number) => {
  const all = s.flatMap((row, r) => row.map((h, c) => ({ r, c, h })));
  const tall = all.filter((p) => p.h > 1);
  const first = at(tall, i);
  const others = all.filter((p) => p.h > 0 && p !== first);
  const second = at(others, i * 3 + 1);
  return i % 2 ? [first, second] : [second, first];
};
const modelQuestion = (s: Solid, i: number, start: string) =>
  q(
    `${start} ${VIEW_KEY}\n${views(s)}\nBuild the model from the three views.`,
    [
      ...twoPlaces(s, i).map((p): Field => [`Height of the stack: ${place(s, p.r, p.c)}`, p.h]),
      ["Number of unit cubes in the model", cubes(s)],
    ],
    VIEW_HINT,
  );
const orthographic = rotate(
  (i) => modelQuestion(at(mixedWide, i), i, "Stacks of unit cubes make a solid."),
  (i) =>
    modelQuestion(at(holeSolids, i), i, "A game piece is made of unit cubes. Read its drawing."),
  (i) => modelQuestion(at(turned, i), i, "This drawing shows a solid made of unit cubes."),
  (i) => {
    const s = at(layerSolids, i);
    const layer = (k: number) => s.flat().filter((h) => h >= k).length;
    return q(
      `You build a solid in layers of unit cubes. ${VIEW_KEY}\n${views(s)}\nFind the number of cubes in each layer. Layer 1 is the bottom layer.`,
      [
        ["Cubes in layer 1", layer(1)],
        ["Cubes in layer 2", layer(2)],
        ["Cubes in layer 3", layer(3)],
        ["Cubes in the full model", cubes(s)],
      ],
      "The top view shows the places of layer 1. The front and right views show which stacks are higher.",
    );
  },
);

// ---------- 451: nets ----------

const SOLIDS = [
  "Rectangular prism",
  "Triangular prism",
  "Rectangular pyramid",
  "Triangular pyramid",
];
const boxes = mixed(
  combine([12, 9, 10, 14, 8.5], [7, 6, 5.5, 8], [3, 4, 2.5, 5]).filter(
    ([l, w, h]) => l > w && w > h,
  ),
);
const squarePyramids = [
  [8, 7],
  [10, 9],
  [5, 6],
  [12, 9.5],
  [7, 8],
  [9, 6],
];
/** Base length, base width, triangle height on the length, triangle height on the width. */
const rectanglePyramids = [
  [18, 10, 13, 15],
  [32, 10, 13, 20],
  [30, 12, 10, 17],
  [32, 18, 15, 20],
  [20, 14, 25, 26],
  [36, 14, 25, 30],
];
const rightPrisms = [
  [3, 4, 5, 10],
  [5, 12, 13, 7],
  [8, 15, 17, 6],
  [9, 12, 15, 8],
  [6, 8, 10, 9.5],
  [12, 16, 20, 5],
  [7, 24, 25, 4],
  [3, 4, 5, 6.5],
  [5, 12, 13, 11],
  [10, 24, 26, 3],
  [15, 20, 25, 8],
  [1.5, 2, 2.5, 6],
];
/** Name, sides, side length, base area (rounded), height of a rectangle or a triangle, pyramid? */
const polygons: [string, number, number, number, number, boolean][] = [
  ["pentagon", 5, 4, 27.5, 9, false],
  ["hexagon", 6, 6, 93.5, 10, true],
  ["octagon", 8, 5, 120.7, 7, false],
  ["pentagon", 5, 6, 61.9, 8, true],
  ["hexagon", 6, 4, 41.6, 7.5, false],
  ["octagon", 8, 3, 43.5, 8, true],
  ["pentagon", 5, 8, 110.1, 5, false],
  ["hexagon", 6, 5, 65, 9, true],
  ["octagon", 8, 4, 77.3, 2.5, false],
  ["pentagon", 5, 3, 15.5, 7, true],
  ["hexagon", 6, 8, 166.3, 4, false],
  ["octagon", 8, 6, 173.8, 11, true],
];
const PLATONIC = ["Tetrahedron", "Cube", "Octahedron", "Dodecahedron", "Icosahedron"];
const PLATONIC_FACES = [4, 6, 8, 12, 20];
const plainFaces = mixed(combine([0, 1, 2, 3, 4], [3, 4, 5, 6, 7]), 5);
const capital = (s: string) => s[0].toUpperCase() + s.slice(1);
const nets = rotate(
  (i) => {
    const [l, w, h] = at(boxes, i);
    const faces = [
      [l, w],
      [l, h],
      [w, h],
    ];
    const gone = faces[i % 3];
    const kept = faces.filter((f) => f !== gone);
    return q(
      `A net must fold into a closed box. One rectangle is missing from the drawing. The drawing shows two rectangles of ${kept[0].map(num).join(" cm by ")} cm, two rectangles of ${kept[1].map(num).join(" cm by ")} cm and one rectangle of ${gone.map(num).join(" cm by ")} cm. Identify the solid. Find the area of the missing rectangle and the surface area of the closed box.`,
      [
        ["Area of the missing rectangle, in cm²", tidy(gone[0] * gone[1])],
        ["Surface area of the closed box, in cm²", tidy(2 * (l * w + l * h + w * h))],
        pick("Solid", "Rectangular prism", SOLIDS),
      ],
      "Opposite faces of a box are congruent. Match the rectangles in pairs. Then add the areas of all six faces.",
    );
  },
  (i) => {
    if (i % 2 === 0) {
      const [s, h] = at(squarePyramids, i / 2);
      return q(
        `A net has one square with sides of ${num(s)} cm and four congruent triangles. Each triangle has a base of ${num(s)} cm and a height of ${num(h)} cm. The net folds into a solid. Identify the solid and find its surface area.`,
        [
          pick("Solid", "Square pyramid", [
            "Square pyramid",
            "Triangular pyramid",
            "Square prism",
            "Triangular prism",
          ]),
          ["Area of one triangle, in cm²", tidy((s * h) / 2)],
          ["Surface area, in cm²", tidy(s * s + 2 * s * h)],
        ],
        "Count the bases first. Then find the area of each face and add all the areas.",
      );
    }
    const [l, w, a, b] = at(rectanglePyramids, (i - 1) / 2);
    return q(
      `A net has one rectangle of ${l} cm by ${w} cm. A triangle with a height of ${a} cm is on each side of ${l} cm. A triangle with a height of ${b} cm is on each side of ${w} cm. Identify the solid and find its surface area.`,
      [
        pick("Solid", "Rectangular pyramid", SOLIDS),
        [`Area of one triangle on a side of ${l} cm, in cm²`, (l * a) / 2],
        ["Surface area, in cm²", l * w + l * a + w * b],
      ],
      "The net has one rectangle and two pairs of congruent triangles. Find the area of each face. Then add.",
    );
  },
  (i) => {
    const [a, b, c, long] = at(rightPrisms, i);
    return q(
      `A net has two right triangles and three rectangles. The sides of each triangle are ${num(a)} cm, ${num(b)} cm and ${num(c)} cm. Each rectangle is ${num(long)} cm long. The widths of the rectangles are ${num(a)} cm, ${num(b)} cm and ${num(c)} cm. Identify the solid and find its surface area.`,
      [
        pick("Solid", "Triangular prism", SOLIDS),
        ["Area of one triangle, in cm²", tidy((a * b) / 2)],
        ["Surface area, in cm²", tidy(a * b + long * (a + b + c))],
      ],
      "The two shorter sides of a right triangle are its base and height. Find the area of the five faces and add them.",
    );
  },
  (i) => {
    const [name, n, side, base, h, pyramid] = at(polygons, i);
    const adjective = name.replace("agon", "agonal");
    const shape = capital(`${adjective} ${pyramid ? "pyramid" : "prism"}`);
    const other = name === "octagon" ? "Hexagonal" : "Octagonal";
    return q(
      pyramid
        ? `A net has one regular ${name} and ${n} congruent triangles. The area of the ${name} is ${num(base)} cm². Each triangle has a base of ${side} cm and a height of ${num(h)} cm. Identify the solid. Use the given area to find the surface area.`
        : `A net has two regular ${name}s and ${n} congruent rectangles. The area of each ${name} is ${num(base)} cm². Each rectangle is ${side} cm by ${num(h)} cm. Identify the solid. Use the given area to find the surface area.`,
      [
        sorted(
          "Solid",
          shape,
          capital(`${adjective} ${pyramid ? "prism" : "pyramid"}`),
          `${other} prism`,
          `${other} pyramid`,
        ),
        [
          "Surface area, in cm²",
          tidy(pyramid ? base + (n * side * h) / 2 : 2 * base + n * side * h),
        ],
      ],
      "The number of bases shows if the solid is a prism or a pyramid. Find the total area of the side faces. Then add each base.",
    );
  },
  (i) => {
    const [k, side] = at(plainFaces, i);
    const square = k === 1;
    const factor = k === 3 ? 1.720477 : 0.4330127;
    const face = square ? side * side : round(factor * side * side, 1);
    const shape = square ? "squares" : k === 3 ? "regular pentagons" : "equilateral triangles";
    return q(
      `A net has ${PLATONIC_FACES[k]} congruent ${shape} with sides of ${side} cm.${square ? "" : ` The area of each face is ${num(face)} cm².`} The net folds into a Platonic solid. Identify the solid and find its surface area.${square ? "" : " Use the given area."}`,
      [
        pick("Solid", PLATONIC[k], PLATONIC),
        ["Surface area, in cm²", tidy(PLATONIC_FACES[k] * face)],
      ],
      "Count the faces and look at their shape. All faces of a Platonic solid have the same area.",
    );
  },
);

// ---------- 452: absolute error ----------

/** Thing, unit, decimal places. */
const RODS: [string, string, string][] = [
  ["A metal rod is exactly", "cm", "long"],
  ["A test object has a mass of exactly", "g", ""],
  ["A water sample has a volume of exactly", "mL", ""],
  ["A track is exactly", "m", "long"],
];
const withUnit = (text: string, value: string, unit: string, end: string) =>
  `${text} ${value} ${unit}${end ? ` ${end}` : ""}.`;
/** Actual value, error of A and error of B, in hundredths. */
const twoTools = mixed(
  combine([2500, 4000, 12550, 3680], [-18, 35, -42, 7, 64], [12, -31, 50, -9]).filter(
    ([, a, b]) => Math.abs(a) !== Math.abs(b),
  ),
  13,
);
const signed: [string, number, number, string, number][] = [
  ["A door frame is 2.13 m high. Chandra measures", 2.13, 2.24, "m", 2],
  ["Mercury freezes at −38.8 °C. A thermometer shows", -38.8, -40.1, "°C", 1],
  ["A circuit has a current of 2.5 A. A meter shows", 2.5, 2.35, "A", 2],
  ["Water boils at 100 °C in a test. A thermometer shows", 100, 101.7, "°C", 1],
  ["A scale is loaded with a mass of 5 kg. The scale shows", 5, 4.86, "kg", 2],
  ["Salt water in a test freezes at −2.4 °C. A sensor shows", -2.4, -1.9, "°C", 1],
  ["A car moves at 65 km/h. The speedometer shows", 65, 67.5, "km/h", 1],
  ["A freezer has a temperature of −18 °C. A sensor shows", -18, -19.6, "°C", 1],
  ["A bridge is 148.2 m long. A drone measures", 148.2, 147.55, "m", 2],
  ["A room has a temperature of 21.4 °C. A phone shows", 21.4, 23, "°C", 1],
  ["Dry ice in a test has a temperature of −78.5 °C. A probe shows", -78.5, -76.9, "°C", 1],
  ["A race lasts 58.42 s. A student's watch shows", 58.42, 58.07, "s", 2],
  ["A pond in a test has a temperature of 0.6 °C. A probe shows", 0.6, -0.3, "°C", 1],
  ["A board is 3.05 m long. A student measures", 3.05, 2.98, "m", 2],
  ["An oven has a temperature of 180 °C. Its display shows", 180, 174.5, "°C", 1],
];
const fourErrors = mixed(
  combine([20, 50, 8.4, 125, 36.5], [0, 1, 2, 3], [1, 2, 3]).filter(([, a, b]) => a !== b),
  29,
);
const ERROR_SETS = [
  [-0.7, 0.4, -0.2, 0.5],
  [0.6, -0.9, 0.3, 0.8],
  [-0.4, 0.2, 1.1, -1],
  [0.5, -0.1, -0.8, 0.7],
];
const LETTERS = ["A", "B", "C", "D"];
const absoluteError = rotate(
  (i) => {
    const [actual, a, b] = at(twoTools, i).map((v) => v / 100);
    const [text, unit, end] = at(RODS, i);
    return q(
      `${withUnit(text, num(actual), unit, end)} Instrument A shows ${fixed(actual + a, 2)} ${unit}. Instrument B shows ${fixed(actual + b, 2)} ${unit}. Find the absolute error of each instrument.`,
      [
        [`Absolute error of instrument A, in ${unit}`, tidy(Math.abs(a))],
        [`Absolute error of instrument B, in ${unit}`, tidy(Math.abs(b))],
        pick(
          "Instrument that is closer to the actual value",
          Math.abs(a) < Math.abs(b) ? "Instrument A" : "Instrument B",
          ["Instrument A", "Instrument B"],
        ),
      ],
      "Subtract the actual value from the shown value. The absolute error is the size of this difference without a sign.",
    );
  },
  (i) => {
    const [text, actual, measured, unit, places] = at(signed, i);
    return q(
      `${text} ${fixed(measured, places)} ${unit}. The approximate error is the measured value minus the actual value. Find the approximate error and the absolute error.`,
      [
        [`Approximate error with its sign, in ${unit}`, tidy(measured - actual)],
        [`Absolute error, in ${unit}`, tidy(Math.abs(measured - actual))],
      ],
      "Identify the actual value and the measured value. Keep the sign for the approximate error. Remove the sign for the absolute error.",
    );
  },
  (i) => {
    const actual = [40, 7.5, 250, 12.6, 98.2][i % 5];
    const error = [0.35, 0.08, 1.4, 0.6, 2.7, 0.15, 0.9][i % 7];
    const low = i % 3 !== 1;
    const second = tidy(error + [0.2, 0.05, 0.4][i % 3]);
    return q(
      `The actual mass of an object is ${num(actual)} g. The reading of scale A is too ${low ? "low" : "high"}. Its absolute error is ${num(error)} g. The reading of scale B has an absolute error of ${num(second)} g. You do not know if scale B reads too low or too high. Find the reading of scale A and the two possible readings of scale B.`,
      [
        ["Reading of scale A, in g", tidy(actual + (low ? -error : error))],
        ["Lower possible reading of scale B, in g", tidy(actual - second)],
        ["Higher possible reading of scale B, in g", tidy(actual + second)],
      ],
      "The absolute error is the distance between the reading and the actual mass. A reading can be on each side of the actual mass.",
    );
  },
  (i) => {
    const [actual, shift, scale] = at(fourErrors, i);
    const errors = LETTERS.map((_, k) => tidy(ERROR_SETS[i % 4][(k + shift) % 4] * (scale / 2)));
    const sizes = errors.map(Math.abs);
    const worst = sizes.indexOf(top(sizes));
    const [text, unit, end] = at(RODS, i + 1);
    return q(
      `${withUnit(text, num(actual), unit, end)} Four students measure it.\n${LETTERS.map((l, k) => `Student ${l}: ${fixed(actual + errors[k], 2)} ${unit}`).join("\n")}\nCompare the absolute errors.`,
      [
        pick(
          "Student with the greatest absolute error",
          `Student ${LETTERS[worst]}`,
          LETTERS.map((l) => `Student ${l}`),
        ),
        [`Greatest absolute error, in ${unit}`, sizes[worst]],
        [`Least absolute error, in ${unit}`, Math.min(...sizes)],
      ],
      "Find the distance between each measurement and the actual value. A measurement below the actual value can have the greatest error.",
    );
  },
);

// ---------- 453: accuracy and precision ----------

/** Three deviations with the sum 0, in units of the spread. */
const SPREADS = [
  [-1, 0, 1],
  [1, 1, -2],
  [2, -1, -1],
  [0, 1, -1],
  [-2, 1, 1],
];
const readings = (mean: number, unit: number, k: number) =>
  SPREADS[k % 5].map((d) => tidy(mean + d * unit));
const extent = (list: number[]) => tidy(top(list) - Math.min(...list));
const shown = (list: number[], places: number) => list.map((x) => fixed(x, places)).join(", ");
const compare = (accurate: string, precise: string, [a, b]: string[]) => {
  const text = (x: string, y: string) =>
    x === y
      ? `${x} is more accurate and more precise`
      : `${x} is more accurate, but ${y} is more precise`;
  return sorted(
    "Comparison",
    text(accurate, precise),
    ...[
      [a, a],
      [b, b],
      [a, b],
      [b, a],
    ]
      .filter(([x, y]) => x !== accurate || y !== precise)
      .map(([x, y]) => text(x, y)),
  );
};
const TARGETS: [string, string, number][] = [
  ["The true mass of a block is", "g", 50],
  ["The true length of a rod is", "cm", 24],
  ["The true volume of a sample is", "mL", 80],
  ["The true temperature of a bath is", "°C", 37],
  ["The true length of a beam is", "cm", 120],
];
const singles: [number, string, string][] = [
  [12, "12.4", "11.87"],
  [25, "24.82", "25.0"],
  [40, "40.3", "40.52"],
  [8, "7.94", "8.1"],
  [30, "29.7", "30.16"],
  [15, "15.38", "14.9"],
  [64, "64.2", "63.55"],
  [9, "9.07", "8.8"],
  [18, "18.6", "17.72"],
  [75, "74.61", "75.2"],
  [33, "33.1", "33.48"],
  [6, "6.05", "5.7"],
  [90, "90.8", "90.25"],
  [21, "20.35", "21.4"],
  [48, "47.8", "48.63"],
];
const CLASSES = [
  "Accurate and precise",
  "Accurate, but not precise",
  "Precise, but not accurate",
  "Not accurate and not precise",
];
const accuracyPrecision = rotate(
  (i) => {
    const [text, unit, target] = at(TARGETS, i);
    const extra = Math.floor(i / 4) * 0.1;
    const [near, far] = [tidy(0.1 + extra), tidy(0.8 + extra)];
    const accurateA = i % 4 < 2;
    const preciseA = i % 4 === 0 || i % 4 === 3;
    const sign = i % 3 ? 1 : -1;
    const a = readings(target + sign * (accurateA ? near : far), preciseA ? 0.1 : 0.5, i);
    const b = readings(target - sign * (accurateA ? far : near), preciseA ? 0.6 : 0.2, i + 2);
    return q(
      `${text} ${target} ${unit}. Two tools measure it three times.\nTool A: ${shown(a, 1)} ${unit}\nTool B: ${shown(b, 1)} ${unit}\nCompare the means with the true value. Then compare how close the values of each tool are to each other.`,
      [
        [`Mean of tool A, in ${unit}`, tidy((a[0] + a[1] + a[2]) / 3)],
        [`Mean of tool B, in ${unit}`, tidy((b[0] + b[1] + b[2]) / 3)],
        compare(accurateA ? "Tool A" : "Tool B", preciseA ? "Tool A" : "Tool B", [
          "Tool A",
          "Tool B",
        ]),
      ],
      "The mean shows the accuracy. The difference between the greatest and the least value shows the precision.",
    );
  },
  (i) => {
    const [actual, a, b] = at(singles, i);
    const [ea, eb] = [a, b].map((s) => tidy(Math.abs(Number(s) - actual)));
    const [text, unit] = at(TARGETS, i * 2 + 1);
    return q(
      `${text} ${actual} ${unit}. Tool A shows ${a} ${unit}. Tool B shows ${b} ${unit}. Compare the accuracy of the tools. Use the number of decimal places to compare the precision of the measurements.`,
      [
        [`Absolute error of tool A, in ${unit}`, ea],
        [`Absolute error of tool B, in ${unit}`, eb],
        compare(
          ea < eb ? "Tool A" : "Tool B",
          a.split(".")[1].length > b.split(".")[1].length ? "Tool A" : "Tool B",
          ["Tool A", "Tool B"],
        ),
      ],
      "Accuracy is the distance from the true value. A measurement with more decimal places is more precise.",
    );
  },
  (i) => {
    const target = [500, 250, 40, 355, 60][i % 5];
    const accurate = i % 4 === 0 || i % 4 === 1;
    const precise = i % 4 === 0 || i % 4 === 2;
    const turnBack = i % 3 ? 1 : -1;
    const mean = target + turnBack * (accurate ? [0, 1, 2][i % 3] : [6, 9, 7, 11][i % 4]);
    const size = precise ? [1, 1, 2][i % 3] : [5, 7, 6][i % 3];
    const list = [...SPREADS[i % 5], ...[1, -1]].map((d) => mean + d * size);
    const values = [list[3], list[0], list[4], list[1], list[2]];
    return q(
      `A company says that each package holds ${target} g. A student measures the mass of the contents of five packages: ${values.join(", ")} g. The student uses this rule. The claim is accurate if the mean is at most 3 g from ${target} g. The measurements are precise if the greatest and the least value differ by at most 6 g. Test the data.`,
      [
        ["Mean, in g", mean],
        ["Greatest value minus least value, in g", extent(values)],
        pick("Result", CLASSES[accurate ? (precise ? 0 : 1) : precise ? 2 : 3], CLASSES),
      ],
      "Find the mean and compare it with the claim. Then find the spread of the values. Use the two limits of the rule.",
    );
  },
  (i) => {
    const target = [100, 78, 64, 25, 37][i % 5];
    const precise = i % 3;
    const accurate = [1, 2, 1, 0, 0, 2, 2, 1, 0][i % 9];
    const offsets = [0, 1, 2].map((k) =>
      k === accurate ? [0, 0.5, -0.5][i % 3] : (k + i) % 2 ? 2 + (k % 2) : -3 + (k % 2),
    );
    const tools = [0, 1, 2].map((k) =>
      readings(target + offsets[k], k === precise ? 0.5 : 1.5 + ((k + i) % 2), i + k),
    );
    const names = ["Thermometer A", "Thermometer B", "Thermometer C"];
    return q(
      `Three thermometers measure a liquid with a temperature of ${target} °C. Each thermometer is used three times.\n${names.map((n, k) => `${n}: ${shown(tools[k], 1)} °C`).join("\n")}\nUse the mean of each thermometer to compare the accuracy. Use the spread to compare the precision.`,
      [
        pick("Most precise thermometer", names[precise], names),
        pick("Most accurate thermometer", names[accurate], names),
        ["Mean of the most precise thermometer, in °C", tidy(target + offsets[precise])],
      ],
      "Find the spread of each set for the precision. Find the mean of each set and its distance from the actual temperature for the accuracy.",
    );
  },
);

// ---------- 454: bounds for a calculated quantity ----------

const placesOf = (x: number) => (String(x).split(".")[1] ?? "").length;
const gardens = mixed(
  combine([41.5, 24.6, 15.2, 33.8, 18.7], [30.8, 12.3, 9.4, 21.6], [0.75, 1.2, 2.5, 3.4]).filter(
    ([l, w, c]) =>
      l > w && clear((l - 0.05) * (w - 0.05) * c, 2) && clear((l + 0.05) * (w + 0.05) * c, 2),
  ),
  17,
);
const COVERS = [
  ["A garden", "Fertilizer"],
  ["A wall", "Wallpaper"],
  ["A lawn", "Grass seed"],
  ["A road section", "Asphalt"],
];
const circles = mixed(
  [
    4.2, 6.5, 8.1, 12, 9, 3.75, 10.4, 15, 2.36, 7.3, 11, 5.8, 14, 6.12, 9.7, 18, 13, 5.1, 21, 3.4,
  ].filter((r) => {
    const e = 0.5 / 10 ** placesOf(r);
    return [r - e, r + e].every((x) => clear(Math.PI * x * x, 2) && clear(2 * Math.PI * x, 2));
  }),
  3,
);
const triangles = mixed(combine([14, 23, 9, 31, 19, 26], [8, 17, 12]), 9);
const UNIT_NAME = ["whole centimeter", "tenth of a centimeter", "hundredth of a centimeter"];
const derivedBounds = rotate(
  (i) => {
    const [l, w, c] = at(gardens, i);
    const [thing, cover] = at(COVERS, i);
    const [low, up] = [-0.05, 0.05].map((e) => (l + e) * (w + e));
    return q(
      `${thing} measures ${fixed(l, 1)} m by ${fixed(w, 1)} m. Both measurements are rounded to the nearest tenth of a meter. ${cover} costs $${c.toFixed(2)} for each square meter. Use the least and the greatest possible dimensions. Find the limits for the area and the cost.`,
      [
        ["Lower limit of the area, in m² (do not round)", tidy(low)],
        ["Lower limit of the cost, in dollars, to the nearest cent", round(low * c, 2)],
        ["Upper limit of the cost, in dollars, to the nearest cent", round(up * c, 2)],
      ],
      "Find the least and the greatest possible value of each dimension first. Do not round the area before you find the cost.",
    );
  },
  (i) => {
    const e = i % 2 ? 0.05 : 0.5;
    const p = i % 2 ? 1 : 0;
    const sides = [
      [23, 17, 31],
      [6.4, 8.9, 11.2],
      [48, 35, 0],
      [12.7, 9.3, 0],
      [64, 52, 77],
      [3.8, 4.5, 6.1],
      [120, 85, 0],
      [21.6, 14.2, 0],
      [38, 29, 45],
      [9.7, 7.6, 12.4],
      [57, 26, 0],
      [5.3, 2.9, 0],
      [81, 66, 93],
      [15.1, 13.8, 20.5],
      [72, 41, 0],
    ][i % 15];
    const triangle = sides[2] > 0;
    const total = triangle ? sides[0] + sides[1] + sides[2] : 2 * (sides[0] + sides[1]);
    const count = triangle ? 3 : 4;
    return q(
      `${
        triangle
          ? `The sides of a triangular frame measure ${sides.map((s) => fixed(s, p)).join(" cm, ")} cm.`
          : `A rectangular frame measures ${fixed(sides[0], p)} cm by ${fixed(sides[1], p)} cm.`
      } Each measurement is rounded to the nearest ${UNIT_NAME[p]}. Find the limits for the perimeter of the frame.`,
      [
        ["Greatest possible error of one side, in cm", e],
        ["Lower limit of the perimeter, in cm", tidy(total - count * e)],
        ["Upper limit of the perimeter, in cm", tidy(total + count * e)],
      ],
      "The error of each side is at most half of the smallest unit. The error is in every side of the perimeter.",
    );
  },
  (i) => {
    const r = at(circles, i);
    const p = placesOf(r);
    const e = 0.5 / 10 ** p;
    const area = i % 2 === 0;
    const f = (x: number) => (area ? Math.PI * x * x : 2 * Math.PI * x);
    const unit = area ? "cm²" : "cm";
    const name = area ? "area" : "circumference";
    return q(
      `The radius of a circle is ${fixed(r, p)} cm to the nearest ${UNIT_NAME[p]}. Find the limits for the ${name} of the circle. Use the π key of your calculator.`,
      [
        ["Least possible radius, in cm", tidy(r - e)],
        [`Lower limit of the ${name}, in ${unit}, to the nearest hundredth`, round(f(r - e), 2)],
        [`Upper limit of the ${name}, in ${unit}, to the nearest hundredth`, round(f(r + e), 2)],
      ],
      "Find the least and the greatest possible radius. Put each radius into the formula. Round only the final value.",
    );
  },
  (i) => {
    const [b0, h0] = at(triangles, i);
    const tenth = i % 2 === 1;
    const [b, h] = tenth ? [b0 / 2 + 0.3, h0 / 2 + 0.2] : [b0, h0];
    const e = tenth ? 0.05 : 0.5;
    const half = i % 3 !== 2;
    const p = tenth ? 1 : 0;
    const f = (x: number, y: number) => tidy(half ? (x * y) / 2 : x * y);
    return q(
      `A ${half ? "triangle" : "parallelogram"} has a base of ${fixed(b, p)} cm and a height of ${fixed(h, p)} cm. Each measurement is rounded to the nearest ${UNIT_NAME[p]}. Find the limits for the area. Do not round your answers.`,
      [
        ["Greatest possible base (upper limit), in cm", tidy(b + e)],
        ["Lower limit of the area, in cm²", f(b - e, h - e)],
        ["Upper limit of the area, in cm²", f(b + e, h + e)],
      ],
      "Use the two least dimensions for the lower limit. Use the two greatest dimensions for the upper limit.",
    );
  },
);

// ---------- 455: bounds for a rounded measurement ----------

const small: [string, number, number, string, string][] = [
  ["A board measures", 6.8, 1, "m", "tenth of a meter"],
  ["A seed has a mass of", 0.47, 2, "g", "hundredth of a gram"],
  ["A rope measures", 19, 0, "m", "whole meter"],
  ["A wire measures", 3.62, 2, "mm", "hundredth of a millimeter"],
  ["A melon has a mass of", 2.0, 1, "kg", "tenth of a kilogram"],
  ["A hall measures", 45, 0, "m", "whole meter"],
  ["A race lasts", 58.3, 1, "s", "tenth of a second"],
  ["A lens measures", 1.205, 3, "cm", "thousandth of a centimeter"],
  ["A bottle holds", 30, 0, "mL", "whole milliliter"],
  ["A pencil measures", 14.0, 1, "cm", "tenth of a centimeter"],
  ["A coin has a mass of", 7.5, 2, "g", "hundredth of a gram"],
  ["A fence measures", 121, 0, "m", "whole meter"],
];
const large: [string, number, number, string][] = [
  ["The mass of a truck is", 8300, 100, "kg"],
  ["The length of a tunnel is", 740, 10, "m"],
  ["The volume of a pool is", 52000, 1000, "L"],
  ["The height of a mountain is", 2460, 10, "m"],
  ["The mass of a ship is", 91000, 1000, "kg"],
  ["The length of a road is", 5600, 100, "m"],
  ["The volume of a tank is", 380, 5, "L"],
  ["The mass of a container is", 1950, 50, "kg"],
  ["The length of a field is", 210, 10, "m"],
  ["The mass of an elephant is", 4700, 100, "kg"],
  ["The volume of a truck load is", 17000, 500, "L"],
  ["The height of a tower is", 135, 5, "m"],
];
const rulers: [number, number, number][] = [
  [5, 3, 8],
  [2, 1, 4],
  [9, 1, 2],
  [11, 7, 16],
  [3, 5, 8],
  [7, 3, 4],
  [1, 9, 16],
  [6, 1, 8],
  [12, 1, 4],
  [4, 7, 8],
  [8, 3, 16],
  [10, 1, 2],
];
const counts = mixed(combine([4.6, 7.2, 12.5, 3.9, 9.1, 6], [0, 1]), 21);
const intervals = mixed(combine([7.4, 23, 0.86, 5.2, 640, 15, 3.07, 9.9, 1200, 48, 2.5, 0.31]), 27);
const TIES = "Round ties up.";
const roundedBounds = rotate(
  (i) => {
    const [text, x, p, unit, place] = at(small, i);
    const e = 0.5 / 10 ** p;
    return q(
      `${text} ${fixed(x, p)} ${unit} to the nearest ${place}. ${TIES} Find the limits for the actual value.`,
      [
        [`Greatest possible error, in ${unit}`, tidy(e)],
        [`Least possible actual value, in ${unit}`, tidy(x - e)],
        [`Upper limit of the actual value, in ${unit}`, tidy(x + e)],
      ],
      "The greatest possible error is half of the unit of rounding. Subtract it and add it.",
    );
  },
  (i) => {
    const [text, x, unit, name] = at(large, i);
    const e = unit / 2;
    const v = "x";
    const list = [
      `${num(x - e)} ≤ ${v} < ${num(x + e)}`,
      `${num(x - e)} < ${v} ≤ ${num(x + e)}`,
      `${num(x - unit)} ≤ ${v} < ${num(x + unit)}`,
      `${num(x)} ≤ ${v} < ${num(x + unit)}`,
    ];
    return q(
      `${text} ${x} ${name} to the nearest ${unit} ${name}. ${TIES} The variable x is the actual value in ${name}. Find the limits. Then select the inequality for all possible values.`,
      [
        [`Lower limit, in ${name}`, x - e],
        [`Upper limit, in ${name}`, x + e],
        sorted("Inequality", list[0], ...list.slice(1)),
      ],
      "Find half of the unit of rounding. Then round each limit and see if it gives the reported value.",
    );
  },
  (i) => {
    const [whole, a, b] = at(rulers, i);
    const x = whole + a / b;
    return q(
      `A ruler has marks at each 1/${b} inch. A bolt measures ${whole} ${a}/${b} inches to the nearest mark. Find the greatest possible error and the limits for the actual length. You can enter a fraction such as 3/32, an improper fraction or a decimal. Do not round.`,
      [
        ["Greatest possible error, in inches", 1 / (2 * b)],
        ["Lower limit of the length, in inches", x - 1 / (2 * b)],
        ["Upper limit of the length, in inches", x + 1 / (2 * b)],
      ],
      "The greatest possible error is half of the distance between two marks. Use a common denominator to subtract and add.",
    );
  },
  (i) => {
    const [x, kind] = at(counts, i);
    const list = (
      kind
        ? [-0.06, -0.05, -0.013, 0.032, 0.049, 0.05, 0.07]
        : [-0.051, -0.05, 0.004, 0.044, 0.0499, 0.05, 0.1]
    )
      .filter((_, k) => k !== [2, 3, 0, 6][i % 4])
      .map((d) => tidy(x + d));
    const good = list.filter((v) => v >= tidy(x - 0.05) && v < tidy(x + 0.05));
    return q(
      `A report gives the length of a rod as ${fixed(x, 1)} cm to the nearest tenth of a centimeter. ${TIES} The actual length is one of these values, in cm: ${mixed(
        list,
        i + 2,
      )
        .map(num)
        .join(", ")}. Find the values that agree with the report.`,
      [
        ["How many values agree with the report?", good.length],
        ["Least value in the list that agrees, in cm", good[0]],
        ["Greatest value in the list that agrees, in cm", good[good.length - 1]],
      ],
      "Find the two limits first. The report says that a tie rounds up, so test each limit separately.",
    );
  },
  (i) => {
    const x = at(intervals, i)[0];
    const unit = x === 640 || x === 1200 ? (x === 640 ? 10 : 100) : 1 / 10 ** placesOf(x);
    const e = unit / 2;
    return q(
      `A length was rounded to the nearest multiple of a unit. ${TIES} The actual length L, in meters, can be each value with ${num(x - e)} ≤ L < ${num(x + e)}. Find the reported measurement and the unit of rounding.`,
      [
        ["Reported measurement, in m", x],
        ["Unit of rounding, in m", tidy(unit)],
        ["Greatest possible error, in m", tidy(e)],
      ],
      "The reported value is in the middle of the two limits. The full distance between the limits is one unit of rounding.",
    );
  },
);

// ---------- 456: significant digits ----------

const significant = (text: string) => {
  const digits = text.replace(".", "").replace(/^0+/, "");
  return digits.length;
};
/** Each pattern shows a different use of zeros. a, b and c are digits from 1 to 9. */
const PATTERNS: ((a: number, b: number, c: number) => string)[] = [
  (a, b) => `0.0${a}0${b}`,
  (a, b) => `${a}0.${b}0`,
  (a, b, c) => `${a}${b}0${c}`,
  (a) => `0.000${a}`,
  (a, b) => `0.00${a}${b}0`,
  (a, b, c) => `${a}0${b}.0${c}`,
  (a) => `${a}00.0`,
  (a, b, c) => `${a}.0${b}${c}0`,
  (a) => `0.${a}0`,
  (a, b, c) => `${a}${b}.${c}`,
  (a, b, c) => `0.${a}0${b}0${c}`,
  (a, b) => `0.0${a}${b}00`,
];
const measure = (k: number, s: number) =>
  at(PATTERNS, k)(1 + ((s * 5 + k) % 9), 1 + ((s * 7 + 3 * k + 2) % 9), 1 + ((s * 4 + k + 5) % 9));
const UNITS = ["m", "kg", "cm", "L", "s", "g"];
const significantDigits = rotate(
  (i) => {
    const list = [0, 1, 2].map((k) => measure(i * 5 + k * 4 + (k === 2 ? 1 : 0), i + k));
    const unit = at(UNITS, i);
    return q(
      `Find the number of significant digits in each measurement: ${list.map((x) => `${x} ${unit}`).join(", ")}.`,
      list.map((x): Field => [`Significant digits in ${x} ${unit}`, significant(x)]),
      "Start at the first digit that is not 0. Then decide for each later zero if it is significant.",
    );
  },
  (i) => {
    const all = PATTERNS.map((_, k) => measure(k + i, i + k));
    const right = all[(i * 4) % all.length];
    const want = significant(right);
    const others = all.filter((x) => significant(x) !== want);
    const extra = at(others, i + 6);
    const unit = at(UNITS, i + 1);
    return q(
      `A science report needs a measurement with exactly ${want} significant ${want === 1 ? "digit" : "digits"}. Select the measurement that the student can use. Then count the significant digits in ${extra} ${unit}.`,
      [
        sorted(
          `Measurement with exactly ${want} significant ${want === 1 ? "digit" : "digits"}`,
          `${right} ${unit}`,
          ...[0, 1, 2].map((k) => `${at(others, i + k * 2)} ${unit}`),
        ),
        [`Significant digits in ${extra} ${unit}`, significant(extra)],
      ],
      "Do not count zeros before the first digit that is not 0. Count the zeros at the end when there is a decimal point.",
    );
  },
  (i) => {
    const x = measure(i * 7 + 4, i + 1 + Math.floor(i / 12));
    const zeros = x.replace(/[^0]/g, "").length;
    const lost = x.replace(".", "").length - significant(x);
    const unit = at(UNITS, i + 2);
    return q(
      `A digital instrument shows ${x} ${unit}. Look at each zero in this measurement. Decide if the zero is significant. Then count all significant digits.`,
      [
        ["Zeros that are significant", zeros - lost],
        ["Zeros that are not significant", lost],
        ["Significant digits in the measurement", significant(x)],
      ],
      "A zero can be before all other digits, between other digits, or at the end. Use the rule for each position.",
    );
  },
  (i) => {
    const [a, b, c] = [1 + (i % 9), 1 + ((i * 4 + 2) % 9), 1 + ((i * 7 + 5) % 9)];
    const base = [`${a}.${b}${c}`, `0.${a}${b}`, `${a}${b}.0${c}`][i % 3];
    const more = 1 + (i % 2);
    const longer = base + "0".repeat(more);
    const inMilli = `0.0${a}${b}`;
    const next = `0.0${a}${b}0`;
    return q(
      `One instrument shows ${base} g. A better instrument shows ${longer} g for the same object. A third object has a mass of ${i % 2 ? inMilli : next} kg. Find the number of significant digits in each measurement.`,
      [
        [`Significant digits in ${base} g`, significant(base)],
        [`Significant digits in ${longer} g`, significant(longer)],
        [`Significant digits in ${i % 2 ? inMilli : next} kg`, significant(i % 2 ? inMilli : next)],
      ],
      "A zero at the end after the decimal point shows more detail. A zero at the start shows only the position of the decimal point.",
    );
  },
);

// ---------- 457: rounding a calculation ----------

const roundTo = (x: number, digits: number) => Number(x.toPrecision(digits));
/** The rounded value shows its significant digits clearly, rounding changes it, and there is no tie. */
const reportable = (x: number, digits: number) => {
  const places = digits - 1 - Math.floor(Math.log10(x));
  return places >= 0 && clear(x, places) && Math.abs(x - roundTo(x, digits)) > 10 ** -places / 50;
};
type Factor = [string, string];
const fewer = ([a, b]: Factor) => Math.min(significant(a), significant(b));
const good = (list: Factor[], f: (a: number, b: number) => number) =>
  list.filter((p) => reportable(f(Number(p[0]), Number(p[1])), fewer(p)));
const products = good(
  mixed(
    ["4.2", "12.50", "0.36", "7.15", "23.4", "3.08"].flatMap((a) =>
      ["2.13", "6.7", "0.85", "1.247", "5.0"].map((b): Factor => [a, b]),
    ),
    15,
  ),
  (a, b) => a * b,
);
const halfProducts = good(products, (a, b) => (a * b) / 2);
const masses = good(
  mixed(
    ["2.3", "14.5", "0.75", "8.02", "31.6"].flatMap((a) =>
      ["3.6", "7.87", "2.70", "11.3", "0.92"].map((b): Factor => [a, b]),
    ),
    25,
  ),
  (a, b) => a * b,
);
const quotients = good(
  mixed(
    ["46.5", "128.0", "9.4", "75.25", "310.6"].flatMap((a) =>
      ["3.2", "6.15", "1.75", "12.5", "0.88"].map((b): Factor => [a, b]),
    ),
    35,
  ),
  (a, b) => a / b,
);
const differences: [string, string, string, string][] = [
  ["A bottle holds 8.341 mL of saline. A nurse removes 1.1 mL.", "8.341", "-1.1", "mL"],
  ["Two pieces of fruit have masses of 152.47 g and 98.3 g.", "152.47", "98.3", "g"],
  ["A trip has two parts of 12.8 km and 7.465 km.", "12.8", "7.465", "km"],
  ["A wire is 45.62 cm long. You cut off 13.872 cm.", "45.62", "-13.872", "cm"],
  ["A sample of 20.5 g loses 3.268 g of water.", "20.5", "-3.268", "g"],
  ["Two boards measure 1.27 m and 2.384 m.", "1.27", "2.384", "m"],
  ["A tank holds 63.18 L. Then 25.4 L flow out.", "63.18", "-25.4", "L"],
  ["Two runners need 11.92 s and 12.483 s.", "11.92", "12.483", "s"],
  ["A block of 7.036 kg loses a part of 2.6 kg.", "7.036", "-2.6", "kg"],
  ["Two chemicals have masses of 0.482 g and 1.55 g.", "0.482", "1.55", "g"],
  ["A hose measures 18.4 m. You remove 5.27 m.", "18.4", "-5.27", "m"],
  ["Two cans hold 3.783 L and 0.94 L.", "3.783", "0.94", "L"],
];
const KEEP = "Use the full calculator value. Round only the final result.";
const roundedCalculations = rotate(
  (i) => {
    const [story, a, b, unit] = at(differences, i);
    const minus = b.startsWith("-");
    const places = Math.min(a.split(".")[1].length, b.split(".")[1].length);
    return q(
      `${story} Find the ${minus ? "amount that is left" : "total"}. Round to the precision that the measurements support.`,
      [
        ["Decimal places in the reported result", places],
        [`Reported result, in ${unit}`, round(Number(a) + Number(b), places)],
      ],
      "For a sum or a difference, compare the decimal places. The measurement with the fewest decimal places sets the precision.",
    );
  },
  (i) => {
    const half = i % 2 === 1;
    const [a, b] = half ? at(halfProducts, i) : at(products, i);
    const n = fewer([a, b]);
    const shape = half ? "triangle" : i % 4 ? "parallelogram" : "rectangle";
    const text =
      shape === "rectangle"
        ? `A rectangle measures ${a} cm by ${b} cm.`
        : `A ${shape} has a base of ${a} cm and a height of ${b} cm.`;
    return q(
      `${text} Find its area. Round to the number of significant digits that the measurements support. ${KEEP}`,
      [
        ["Number of significant digits in the reported area", n],
        ["Reported area, in cm²", roundTo((Number(a) * Number(b)) / (half ? 2 : 1), n)],
      ],
      "Count the significant digits in each measurement. For a product, the smaller number sets the precision.",
    );
  },
  (i) => {
    const [a, b] = at(masses, i);
    const n = fewer([a, b]);
    return q(
      `A rock has a volume of ${a} cm³ and a density of ${b} g/cm³. Mass is volume multiplied by density. Find the mass. Round to the number of significant digits that the measurements support. ${KEEP}`,
      [
        ["Significant digits in the volume", significant(a)],
        ["Significant digits in the density", significant(b)],
        ["Reported mass, in g", roundTo(Number(a) * Number(b), n)],
      ],
      "Multiply first. Then round to the smaller number of significant digits.",
    );
  },
  (i) => {
    const [a, b] = at(quotients, i);
    const n = fewer([a, b]);
    const paint = i % 2 === 1;
    return q(
      `${
        paint
          ? `A worker must paint ${a} m² of wall. The worker paints ${b} m² in each hour. Find the time by division.`
          : `A cart moves ${a} m in ${b} s. Speed is distance divided by time. Find the speed.`
      } Round to the number of significant digits that the measurements support. ${KEEP}`,
      [
        ["Number of significant digits in the reported result", n],
        [
          paint ? "Reported time, in hours" : "Reported speed, in m/s",
          roundTo(Number(a) / Number(b), n),
        ],
      ],
      "A quotient follows the same rule as a product. The measurement with fewer significant digits sets the precision.",
    );
  },
  (i) => {
    const usable = products.filter((p) => {
      const d = p.map((x) => x.split(".")[1].length);
      return d[0] !== d[1] && clear(2 * (Number(p[0]) + Number(p[1])), Math.min(...d));
    });
    const [a, b] = at(usable, i + 4);
    const [x, y] = [Number(a), Number(b)];
    const places = Math.min(a.split(".")[1].length, b.split(".")[1].length);
    return q(
      `A rectangular plate measures ${a} m by ${b} m. Report its perimeter and its area with the precision that the measurements support. The factor 2 in the perimeter formula is exact. It does not limit the precision. ${KEEP}`,
      [
        ["Reported perimeter, in m", round(2 * (x + y), places)],
        ["Reported area, in m²", roundTo(x * y, fewer([a, b]))],
      ],
      "A perimeter is a sum, so compare decimal places. An area is a product, so compare significant digits.",
    );
  },
);

// ---------- 458: true or false conjectures ----------

const prime = (n: number) => n > 1 && range(2, Math.floor(Math.sqrt(n))).every((d) => n % d !== 0);
/** Coefficients of n², n and 1. */
const primeRules = [
  [0, 6, -1],
  [1, 1, 1],
  [0, 4, 3],
  [2, 0, 11],
  [0, 6, 1],
  [1, 1, 11],
  [1, 0, 1],
  [0, 10, 3],
  [2, 0, 5],
  [0, 4, -1],
  [1, -1, 5],
  [0, 30, 7],
];
const rule = ([a, b, c]: number[], n = "n") => sum([a, `${n}²`], [b, n], [c, ""]);
const valueOf = ([a, b, c]: number[], n: number) => a * n * n + b * n + c;
const first = (fails: (n: number) => boolean) => range(1, 200).find(fails) ?? 0;
const multiples = [
  [3, 6],
  [8, 4],
  [4, 12],
  [15, 5],
  [6, 9],
  [12, 6],
  [10, 4],
  [9, 27],
  [18, 9],
  [14, 7],
  [6, 4],
  [20, 8],
];
/** The number of consecutive integers, the divisor. */
const runs = [
  [3, 3],
  [3, 6],
  [5, 5],
  [4, 4],
  [4, 2],
  [5, 15],
  [7, 7],
  [4, 10],
  [6, 3],
  [7, 14],
  [9, 9],
  [6, 21],
];
const divisible: [number[], number][] = [
  [[0, 4, 6], 2],
  [[0, 4, 6], 10],
  [[1, 1, 0], 2],
  [[0, 6, 3], 9],
  [[0, 10, 15], 5],
  [[1, 1, 0], 6],
  [[0, 5, 10], 15],
  [[0, 6, 9], 3],
  [[1, 3, 0], 4],
  [[1, 3, 0], 2],
  [[0, 8, 12], 4],
  [[2, 0, 2], 4],
];
const TRUTH = ["True", "False"];
const ZERO_RULE = "Enter 0 if the conjecture is true.";
/** Pairs of integers for claims about two integers a and b. */
type Texts = [string, ...string[]];
type Claim = {
  text: string;
  given: (a: number, b: number) => boolean;
  then: (a: number, b: number) => boolean;
};
const CLAIMS: Claim[] = [
  {
    text: "If the product ab is positive, then a and b are both positive.",
    given: (a, b) => a * b > 0,
    then: (a, b) => a > 0 && b > 0,
  },
  {
    text: "If a < b, then a² < b².",
    given: (a, b) => a < b,
    then: (a, b) => a * a < b * b,
  },
  {
    text: "If a + b is even, then a and b are both even.",
    given: (a, b) => (a + b) % 2 === 0,
    then: (a, b) => a % 2 === 0 && b % 2 === 0,
  },
  {
    text: "If a + b is positive, then a and b are both positive.",
    given: (a, b) => a + b > 0,
    then: (a, b) => a > 0 && b > 0,
  },
  {
    text: "If ab is even, then a and b are both even.",
    given: (a, b) => (a * b) % 2 === 0,
    then: (a, b) => a % 2 === 0 && b % 2 === 0,
  },
  {
    text: "If a² = b², then a = b.",
    given: (a, b) => a * a === b * b,
    then: (a, b) => a === b,
  },
  {
    text: "If a > b, then a − b is less than a.",
    given: (a, b) => a > b,
    then: (a, b) => a - b < a,
  },
];
const integerPairs = combine(range(-9, 9), range(-9, 9)).filter(([a, b]) => a !== 0 && b !== 0);
const pairText = ([a, b]: number[]) => `a = ${num(a)}, b = ${num(b)}`;
const counterexample = (label: string, claim: Claim, i: number): Field => {
  const list = mixed(integerPairs, i * 31 + 5);
  const fails = list.filter(([a, b]) => claim.given(a, b) && !claim.then(a, b));
  const agrees = list.filter(([a, b]) => claim.given(a, b) && claim.then(a, b));
  const outside = list.filter(([a, b]) => !claim.given(a, b));
  return sorted(label, ...([fails[0], agrees[0], outside[0], outside[1]].map(pairText) as Texts));
};
const rectangles = mixed(
  [24, 36, 40, 48, 60, 72].flatMap((area) => {
    const widths = range(1, 8).filter((w) => area % w === 0 && w * w < area);
    return widths.flatMap((w, j) => (j ? [[area, widths[j - 1], w]] : []));
  }),
  6,
);
const DISPROVES = "It disproves the conjecture";
const AGREES = "It agrees with the conjecture, but it does not prove it";
const PROVES = "It proves the conjecture";
const conjectures = rotate(
  (i) => {
    const r = at(primeRules, i);
    const n = first((k) => !prime(valueOf(r, k)));
    return q(
      `Conjecture: for each positive integer n, the value of ${rule(r)} is a prime number. The conjecture is false. Test n = 1, 2, 3 and so on. Find the smallest positive integer n that is a counterexample.`,
      [
        ["Smallest counterexample n", n],
        [`Value of ${rule(r)} for this n`, valueOf(r, n)],
      ],
      "Find the value for each n. Look for a factor other than 1 and the number itself.",
    );
  },
  (i) => {
    if (i % 2) {
      const [k, d] = at(runs, (i - 1) / 2);
      const total = (n: number) => k * n + (k * (k - 1)) / 2;
      const n = first((m) => total(m) % d !== 0);
      return q(
        `Conjecture: the sum of ${k} consecutive positive integers is always divisible by ${d}. Is the conjecture true? If it is false, find the counterexample with the smallest first integer.`,
        [
          pick("Conjecture", n ? "False" : "True", TRUTH),
          [`First integer of the counterexample. ${ZERO_RULE}`, n],
          [`Sum of ${k} consecutive integers that starts with 2`, total(2)],
        ],
        "Write the sums that start with 1, 2 and 3. For a conjecture that seems true, write the integers as n, n + 1, n + 2 and so on.",
      );
    }
    const [a, b] = at(multiples, i / 2);
    const [c, d] = at(multiples, i / 2 + 5);
    const one = first((m) => m % a === 0 && m % b !== 0);
    const two = first((m) => m % c === 0 && m % d !== 0);
    return q(
      `Conjecture 1: if a number is divisible by ${a}, then it is divisible by ${b}.\nConjecture 2: if a number is divisible by ${c}, then it is divisible by ${d}.\nFor each false conjecture, find the smallest positive integer that is a counterexample.`,
      [
        [`Counterexample to conjecture 1. ${ZERO_RULE}`, one],
        [`Counterexample to conjecture 2. ${ZERO_RULE}`, two],
      ],
      "A counterexample agrees with the “if” part and does not agree with the “then” part. Test the multiples in order.",
    );
  },
  (i) => {
    const [area, w1, w2] = at(rectangles, i);
    const perimeter = (w: number) => 2 * (w + area / w);
    const agrees = i % 2 === 1;
    const claimed = agrees ? perimeter(w2) : perimeter(w1);
    return q(
      `Conjecture: if the area of a rectangle is ${area} m², then its perimeter is ${claimed} m. A student tests a rectangle with an area of ${area} m² and a width of ${w2} m. Find its length and its perimeter. Then decide what this rectangle shows.`,
      [
        ["Length of the rectangle, in m", area / w2],
        ["Perimeter of the rectangle, in m", perimeter(w2)],
        pick("What does this rectangle show?", agrees ? AGREES : DISPROVES, [
          PROVES,
          AGREES,
          DISPROVES,
        ]),
      ],
      "Divide the area by the width. Compare the perimeter with the conjecture. One example cannot test all rectangles.",
    );
  },
  (i) => {
    const one = at(CLAIMS, i);
    const two = at(CLAIMS, i + 1 + (Math.floor(i / 7) % 3) * 2);
    return q(
      `The variables a and b are integers. Each conjecture is false.\nConjecture 1: ${one.text}\nConjecture 2: ${two.text}\nSelect a counterexample to each conjecture.`,
      [
        counterexample("Counterexample to conjecture 1", one, i),
        counterexample("Counterexample to conjecture 2", two, i + 20),
      ],
      "First find the pairs for which the “if” part is true. Then find a pair for which the “then” part is false.",
    );
  },
  (i) => {
    if (i % 3 === 2) {
      const k = [5, 8, 12, 7][Math.floor(i / 3) % 4];
      return q(
        `Conjecture: for each positive integer n, ${k}n ≥ n². Is the conjecture true? If it is false, find the smallest positive integer n that is a counterexample.`,
        [
          pick("Conjecture", "False", TRUTH),
          [`Smallest counterexample n. ${ZERO_RULE}`, k + 1],
          [`Value of n² − ${k}n for n = ${k + 3}`, 3 * (k + 3)],
        ],
        "Compare the two sides for small and for larger values of n. The first values do not show all cases.",
      );
    }
    const [r, d] = at(divisible, i - Math.floor(i / 3));
    const n = first((k) => valueOf(r, k) % d !== 0);
    return q(
      `Conjecture: for each positive integer n, the value of ${rule(r)} is divisible by ${d}. Is the conjecture true? If it is false, find the smallest positive integer n that is a counterexample.`,
      [
        pick("Conjecture", n ? "False" : "True", TRUTH),
        [`Smallest counterexample n. ${ZERO_RULE}`, n],
        [`Value of ${rule(r)} for n = 4`, valueOf(r, 4)],
      ],
      "Find the values for n = 1, 2, 3 and 4. Divide each value by the number in the conjecture.",
    );
  },
);

// ---------- 459: patterns as conjectures ----------

const additive: [string, string, number, number][] = [
  ["The humidity on four days is", "%", 100, -7],
  ["A plant has these heights at the end of each week:", " cm", 4.5, 2.5],
  ["The temperature at the end of each hour is", " °C", 9, -4],
  ["The rows of a theater have these numbers of seats:", " seats", 18, 6],
  ["The water level at the end of each day is", " cm", 60, -4.5],
  ["A diver has these positions relative to the surface:", " m", 0, -3],
  ["A runner covers these distances on four days:", " km", 3.25, 0.75],
  ["A candle has these heights at the end of each hour:", " cm", 23, -1.5],
  ["A bank account has these balances at the end of each month:", " dollars", 140, 35],
  ["A freezer has these temperatures at each check:", " °C", 6, -5],
  ["A box has these masses after each new book:", " kg", 0.8, 1.3],
  ["A tank has these volumes at the end of each minute:", " L", 250, -18],
];
const geometric: [number, number, number][] = [
  [160, 1, 2],
  [3, 2, 1],
  [81, 1, 3],
  [5, 3, 1],
  [400, 1, 2],
  [2, 4, 1],
  [1, 1, 2],
  [7, 10, 1],
  [250, 1, 5],
  [6, 2, 1],
  [54, 1, 3],
  [1.5, 2, 1],
];
const tiles: [string, string, number, number][] = [
  ["A tile path of length n has n center tiles.", "tiles", 2, 6],
  ["A school puts tables in a row.", "seats", 4, 2],
  ["A student makes a row of squares from sticks.", "sticks", 3, 1],
  ["A fence has n equal parts.", "boards", 5, 2],
  ["A student makes a row of triangles from sticks.", "sticks", 2, 1],
  ["A designer draws a border around n flower beds.", "stones", 6, 4],
  ["A worker makes a tower with n floors.", "beams", 8, 4],
  ["A student makes a row of hexagons from sticks.", "sticks", 5, 1],
  ["A train has n cars.", "wheels", 8, 6],
  ["A gardener makes a path with n steps.", "bricks", 7, 3],
  ["A necklace has n equal parts.", "beads", 9, 2],
  ["An artist makes a mosaic with n stars.", "pieces", 10, 5],
];
/** First term, first difference, change of the difference. */
const growing = [
  [1, 2, 1],
  [2, 3, 2],
  [5, 1, 1],
  [4, 5, 3],
  [1, 3, 2],
  [3, 4, 1],
  [10, 2, 2],
  [6, 1, 3],
  [0, 4, 2],
  [7, 3, 1],
  [2, 6, 4],
  [8, 5, 2],
];
/** First time and difference, in minutes. */
const times = [
  [900, -150],
  [405, 45],
  [500, 35],
  [1005, -75],
  [560, 95],
  [1210, -50],
  [450, 140],
  [985, -105],
  [605, 25],
  [840, 80],
  [730, -65],
  [375, 110],
];
const hours = (m: number) =>
  `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, "0")} ${m % 1440 < 720 ? "a.m." : "p.m."}`;
const patterns = rotate(
  (i) => {
    const [text, unit, start, d] = at(additive, i);
    const terms = range(0, 5).map((k) => tidy(start + k * d));
    const say = (x: number) =>
      `Each term is ${num(Math.abs(x))} ${x < 0 ? "less" : "more"} than the term before it`;
    const other = tidy(d + (i % 2 ? 1 : -1) * (Math.abs(d) === 1 ? 2 : 0.5));
    return q(
      `${text} ${terms
        .slice(0, 4)
        .map((x) => `${num(x)}${unit}`)
        .join(", ")}. Make a conjecture for the pattern. Then use it to predict the terms.`,
      [
        sorted(
          "Conjecture",
          say(d),
          say(-d),
          say(other),
          `Each term is ${num(Math.abs(d))} times the term before it`,
        ),
        ["Next term (term 5)", terms[4]],
        ["Term 6", terms[5]],
      ],
      "Find the difference between each term and the term before it. The conjecture must agree with all the given terms.",
    );
  },
  (i) => {
    const [start, a, b] = at(geometric, i);
    const r = a / b;
    const show = range(0, 3).map((k) => {
      const [x, y] = [start * a ** k, b ** k];
      const g = Number.isInteger(x) ? gcd(x, y) : 1;
      return y / g === 1 ? num(x / g) : `${num(x / g)}/${y / g}`;
    });
    const names: Record<number, string> = { 2: "one-half", 3: "one-third", 5: "one-fifth" };
    const size = b === 1 ? `${a} times` : `${names[b]} of`;
    const step = Math.abs(start * r - start);
    return q(
      `Look at the sequence ${show.join(", ")}, … Make a conjecture for the pattern. Then predict the next two terms. If an answer is not a whole number, you can enter a fraction such as 5/2.`,
      [
        sorted(
          "Conjecture",
          `Each term is ${size} the term before it`,
          `Each term is ${num(step)} ${b === 1 ? "more" : "less"} than the term before it`,
          b === 1
            ? `Each term is ${a + 1} times the term before it`
            : `Each term is ${b} times the term before it`,
          b === 1
            ? `Each term is ${a} more than the term before it`
            : `Each term is ${b} less than the term before it`,
        ),
        ["Next term (term 5)", start * r ** 4],
        ["Term 6", start * r ** 5],
      ],
      "Compare the differences first. If they are not equal, divide each term by the term before it.",
    );
  },
  (i) => {
    const [text, noun, a, b] = at(tiles, i);
    const far = 15 + ((i * 7) % 20);
    return q(
      `${text} The numbers of ${noun} for n = 1, 2, 3 and 4 are ${range(1, 4)
        .map((n) => a * n + b)
        .join(
          ", ",
        )}. Write a conjecture: the number of ${noun} is a·n + b. Find a and b. Then use your conjecture for n = ${far}.`,
      [
        ["a", a],
        ["b", b],
        [`Number of ${noun} for n = ${far}`, a * far + b],
      ],
      "Find how many the figure gets in each step. Then use n = 1 to find the other number.",
    );
  },
  (i) => {
    const [start, d, dd] = at(growing, i);
    const terms = [start];
    range(0, 5).forEach((k) => terms.push(terms[k] + d + k * dd));
    return q(
      `Figures of dots make a pattern. Figures 1 to 5 have ${terms.slice(0, 5).join(", ")} dots. Find the change from each figure to the next. Write a conjecture for these changes. Use it to predict figure 6 and figure 7.`,
      [
        ["How much larger is each change than the change before it?", dd],
        ["Number of dots in figure 6", terms[5]],
        ["Number of dots in figure 7", terms[5] + d + 5 * dd],
      ],
      "Write the four changes below the sequence. Find the pattern in the changes. Then continue the changes first.",
    );
  },
  (i) => {
    const [start, d] = at(times, i);
    const list = range(0, 3).map((k) => start + k * d);
    const [say, wrong] = d < 0 ? ["earlier", "later"] : ["later", "earlier"];
    const length = (m: number) =>
      [Math.floor(m / 60) ? `${Math.floor(m / 60)} h` : "", m % 60 ? `${m % 60} min` : ""]
        .filter(Boolean)
        .join(" ");
    const size = Math.abs(d);
    const next = Math.floor(list[3] / 60) % 12 || 12;
    return q(
      `Buses arrive at ${list.slice(0, 3).map(hours).join(", ")}, … Make a conjecture for the pattern. Then predict the next arrival time.`,
      [
        sorted(
          "Conjecture",
          `Each arrival is ${length(size)} ${say} than the arrival before it`,
          `Each arrival is ${length(size)} ${wrong} than the arrival before it`,
          `Each arrival is ${length(size + 10)} ${say} than the arrival before it`,
          `Each arrival is ${length(size - 5)} ${say} than the arrival before it`,
        ),
        ["Next arrival: hour (1 to 12)", next],
        ["Next arrival: minutes", list[3] % 60],
      ],
      "Find the time between the first two arrivals and between the next two arrivals. One hour has 60 minutes.",
    );
  },
);

// ---------- 460: compound statements ----------

type Compound = { text: string; words: string; value: (v: boolean[]) => boolean };
const PQR = ["p", "q", "r"];
const compounds: Compound[] = [
  [0, 1],
  [1, 2],
  [0, 2],
].flatMap(([a, b]) =>
  [0, 1, 2, 3].flatMap((bits) =>
    [true, false].map((and): Compound => {
      const [na, nb] = [bits % 2 === 1, bits > 1];
      const part = (not: boolean, k: number, sign: string) => (not ? sign : "") + PQR[k];
      return {
        text: `${part(na, a, "~")} ${and ? "∧" : "∨"} ${part(nb, b, "~")}`,
        words: `${part(na, a, "not ")} ${and ? "and" : "or"} ${part(nb, b, "not ")}`,
        value: (v) => {
          const [x, y] = [v[a] !== na, v[b] !== nb];
          return and ? x && y : x || y;
        },
      };
    }),
  ),
);
const FACTS: [string, (n: number) => boolean][] = [
  ["is a prime number", prime],
  ["is an even number", (n) => n % 2 === 0],
  ["is a multiple of 3", (n) => n % 3 === 0],
  ["is greater than 20", (n) => n > 20],
  ["is a perfect square", (n) => Number.isInteger(Math.sqrt(n))],
  ["is a multiple of 5", (n) => n % 5 === 0],
  ["is less than 15", (n) => n < 15],
];
const FACT_SETS = mixed(
  combine(range(0, 6), range(0, 6), range(0, 6), [7, 9, 12, 15, 16, 23, 25, 27, 30, 36]).filter(
    ([a, b, c, n]) => {
      const v = [a, b, c].map((k) => FACTS[k][1](n));
      return a < b && b !== c && a !== c && new Set(v).size === 2;
    },
  ),
  41,
);
/** One statement with the wanted truth value and three with the other value. */
const only = (v: boolean[], wanted: boolean, key: "text" | "words", start: number) => {
  const list = mixed(compounds, start);
  const right = list.filter((c) => c.value(v) === wanted);
  const wrong = list.filter((c) => c.value(v) !== wanted);
  return [right[0], ...wrong.slice(0, 3)].map((c) => c[key]);
};
const TF = (x: boolean) => (x ? "true" : "false");
const ROWS4 = [
  [true, true],
  [true, false],
  [false, true],
  [false, false],
];
const rowText = ([p, r]: boolean[]) => `p is ${TF(p)}, q is ${TF(r)}`;
const twoPart = compounds.slice(0, 8);
const tablePairs = mixed(
  combine(range(0, 3), range(0, 3)).map(([a, b]) => [twoPart[2 * a], twoPart[2 * b + 1]]),
  12,
);
const STATUS = ["True", "False", "Cannot be determined"];
const statusOf = (rows: boolean[][], f: (v: boolean[]) => boolean) => {
  const values = new Set(rows.map(f));
  return values.size > 1 ? STATUS[2] : values.has(true) ? STATUS[0] : STATUS[1];
};
/** Premise compound, its truth, truth of p, compound to judge. */
const deductions = (() => {
  const all = combine(range(0, 7), [0, 1], [0, 1], range(0, 7)).flatMap(([c, truth, p, other]) => {
    const rows = ROWS4.filter((v) => v[0] === !!p && twoPart[c].value(v) === !!truth);
    if (!rows.length || c === other) return [];
    const [s, t] = [statusOf(rows, (v) => v[1]), statusOf(rows, twoPart[other].value)];
    return [{ c, truth: !!truth, p: !!p, other, s, t }];
  });
  const list = mixed(all, 8);
  // The answers go through the possible pairs in turn.
  const kinds = [...new Set(list.map((d) => d.s + d.t))].sort();
  return range(0, 23).flatMap((k) => {
    const same = list.filter((d) => d.s + d.t === kinds[k % kinds.length]);
    return same[Math.floor(k / kinds.length)] ?? [];
  });
})();
const LOGIC_KEY = "The symbol ∧ means “and”, ∨ means “or”, and ~ means “not”.";
const compoundTruth = rotate(
  (i) => {
    const [a, b, c, n] = at(FACT_SETS, i);
    const v = [a, b, c].map((k) => FACTS[k][1](n));
    const wanted = i % 2 === 0;
    const [right, ...wrong] = only(v, wanted, "words", i + 3);
    return q(
      `Use these statements.\np: ${n} ${FACTS[a][0]}.\nq: ${n} ${FACTS[b][0]}.\nr: ${n} ${FACTS[c][0]}.\nDecide if each statement is true or false. Then find the compound statement that is ${TF(wanted)}.`,
      [
        ["How many of the statements p, q and r are true?", v.filter(Boolean).length],
        sorted(`The only ${TF(wanted)} statement in this list`, right, ...wrong),
      ],
      "An “and” statement is true only if both parts are true. An “or” statement is true if at least one part is true.",
    );
  },
  (i) => {
    const v = [
      [true, false, true],
      [false, true, false],
      [false, false, true],
      [true, true, false],
      [false, true, true],
      [true, false, false],
    ][i % 6];
    const list = mixed(compounds, i * 17 + 9).slice(0, 5);
    const wanted = i % 2 === 1;
    const [right, ...wrong] = only(v, wanted, "text", i + 50);
    return q(
      `Statement p is ${TF(v[0])}. Statement q is ${TF(v[1])}. Statement r is ${TF(v[2])}. ${LOGIC_KEY}\nLook at these five compound statements: ${list.map((c) => c.text).join("; ")}.`,
      [
        ["How many of the five statements are true?", list.filter((c) => c.value(v)).length],
        sorted(`The only ${TF(wanted)} statement in this list`, right, ...wrong),
      ],
      "Find the truth value of each part first. The sign ~ changes true to false and false to true.",
    );
  },
  (i) => {
    const [and, or] = at(tablePairs, i);
    const andRow = ROWS4.find((v) => and.value(v)) ?? ROWS4[0];
    const orRow = ROWS4.find((v) => !or.value(v)) ?? ROWS4[0];
    return q(
      `Make a truth table for the statements ${and.text} and ${or.text}. The table has four rows for the truth values of p and q. ${LOGIC_KEY}`,
      [
        pick(`Row in which ${and.text} is true`, rowText(andRow), ROWS4.map(rowText)),
        pick(`Row in which ${or.text} is false`, rowText(orRow), ROWS4.map(rowText)),
        [
          "Number of rows in which the two compound statements have the same truth value",
          ROWS4.filter((v) => and.value(v) === or.value(v)).length,
        ],
      ],
      "Write a column for each negation first. Then find the two compound columns row by row.",
    );
  },
  (i) => {
    const d = at(deductions, i);
    return q(
      `Statement p is ${TF(d.p)}. The compound statement ${twoPart[d.c].text} is ${TF(d.truth)}. ${LOGIC_KEY} What do you know about q and about the statement ${twoPart[d.other].text}?`,
      [
        pick("Truth value of q", d.s, STATUS),
        pick(`Truth value of ${twoPart[d.other].text}`, d.t, STATUS),
      ],
      "Try q true and q false. Keep only the cases that agree with the given facts.",
    );
  },
);

// ---------- 461: conditional statements ----------

/** Hypothesis, its negation, conclusion, its negation. */
const IFS: [string, string, string, string][] = [
  ["it rains", "it does not rain", "the game is canceled", "the game is not canceled"],
  ["the alarm rings", "the alarm does not ring", "the doors open", "the doors do not open"],
  ["the light is not red", "the light is red", "the car moves", "the car does not move"],
  ["the plant has no water", "the plant has water", "the plant dies", "the plant does not die"],
  [
    "Mia passes the test",
    "Mia does not pass the test",
    "Mia gets a license",
    "Mia does not get a license",
  ],
  ["the store is open", "the store is not open", "the sign is on", "the sign is not on"],
  [
    "the battery is empty",
    "the battery is not empty",
    "the phone does not start",
    "the phone starts",
  ],
  [
    "the number ends in 0",
    "the number does not end in 0",
    "the number is divisible by 5",
    "the number is not divisible by 5",
  ],
  ["the river is not frozen", "the river is frozen", "the boat leaves", "the boat does not leave"],
  [
    "Omar has a ticket",
    "Omar does not have a ticket",
    "Omar enters the hall",
    "Omar does not enter the hall",
  ],
  [
    "the angle measures 40°",
    "the angle does not measure 40°",
    "the angle is acute",
    "the angle is not acute",
  ],
  ["the bus is late", "the bus is not late", "Eva does not get a seat", "Eva gets a seat"],
  [
    "the figure is a square",
    "the figure is not a square",
    "the figure has four sides",
    "the figure does not have four sides",
  ],
  ["the oven is cold", "the oven is not cold", "the bread does not rise", "the bread rises"],
  ["the team wins", "the team does not win", "the fans sing", "the fans do not sing"],
];
const related = ([p, np, r, nr]: [string, string, string, string]) => ({
  converse: `If ${r}, then ${p}.`,
  inverse: `If ${np}, then ${nr}.`,
  contrapositive: `If ${nr}, then ${np}.`,
  original: `If ${p}, then ${r}.`,
  mix: `If ${p}, then ${nr}.`,
});
const KINDS = ["converse", "inverse", "contrapositive"] as const;
/** Sentence, hypothesis, conclusion, and two wrong parts. */
const SENTENCES: [string, string, string, string, string][] = [
  [
    "All squares have four equal sides.",
    "A figure is a square",
    "A figure has four equal sides",
    "A figure is not a square",
    "A figure has no equal sides",
  ],
  [
    "You get a discount when you buy ten tickets.",
    "You buy ten tickets",
    "You get a discount",
    "You do not buy ten tickets",
    "You do not get a discount",
  ],
  [
    "Every multiple of 6 is even.",
    "A number is a multiple of 6",
    "A number is even",
    "A number is not a multiple of 6",
    "A number is not even",
  ],
  [
    "The machine stops if the door is open.",
    "The door is open",
    "The machine stops",
    "The door is closed",
    "The machine does not stop",
  ],
  [
    "Members of the club can use the pool.",
    "A person is a member of the club",
    "A person can use the pool",
    "A person is not a member",
    "A person cannot use the pool",
  ],
  [
    "An angle is obtuse when its measure is 120°.",
    "The measure of an angle is 120°",
    "An angle is obtuse",
    "The measure of an angle is not 120°",
    "An angle is not obtuse",
  ],
  [
    "Every student with a pass can leave early.",
    "A student has a pass",
    "A student can leave early",
    "A student has no pass",
    "A student cannot leave early",
  ],
  [
    "The path is closed when the river is high.",
    "The river is high",
    "The path is closed",
    "The river is not high",
    "The path is open",
  ],
  [
    "Two lines are parallel if they are in one plane and do not meet.",
    "Two lines are in one plane and do not meet",
    "Two lines are parallel",
    "Two lines meet",
    "Two lines are not parallel",
  ],
  [
    "Birds have feathers.",
    "An animal is a bird",
    "An animal has feathers",
    "An animal is not a bird",
    "An animal has no feathers",
  ],
  [
    "The lamp is on whenever the switch is up.",
    "The switch is up",
    "The lamp is on",
    "The switch is down",
    "The lamp is off",
  ],
  [
    "Each prime number greater than 2 is odd.",
    "A number is prime and greater than 2",
    "A number is odd",
    "A number is not prime",
    "A number is not odd",
  ],
  [
    "Each rectangle has four right angles.",
    "A figure is a rectangle",
    "A figure has four right angles",
    "A figure is not a rectangle",
    "A figure has no right angles",
  ],
  [
    "The train waits when the signal is red.",
    "The signal is red",
    "The train waits",
    "The signal is not red",
    "The train does not wait",
  ],
  [
    "Drivers need a permit if they park in zone B.",
    "A driver parks in zone B",
    "A driver needs a permit",
    "A driver does not park in zone B",
    "A driver does not need a permit",
  ],
];
const related3 = [
  "The converse and the inverse",
  "Only the contrapositive",
  "All three",
  "None of the three",
];
/** True only for conditionals with a finite search on the integers from −60 to 60. */
type Test = { p: string; r: string; P: (n: number) => boolean; Q: (n: number) => boolean };
const over =
  (k: number): Test["P"] =>
  (n) =>
    n > k;
const equalTo =
  (k: number): Test["P"] =>
  (n) =>
    n === k;
const factor =
  (k: number): Test["P"] =>
  (n) =>
    n % k === 0;
const T = (p: string, P: Test["P"], r: string, Q: Test["P"]): Test => ({ p, P, r, Q });
const conditionals: [Test, "positive" | "integer"][] = [
  [T("x = 6", equalTo(6), "x² = 36", (n) => n * n === 36), "integer"],
  [T("n is a multiple of 8", factor(8), "n is a multiple of 4", factor(4)), "positive"],
  [T("x + 3 = 10", equalTo(7), "x = 7", equalTo(7)), "integer"],
  [T("|x| = 9", (n) => Math.abs(n) === 9, "x = 9", equalTo(9)), "integer"],
  [T("n is a multiple of 5", factor(5), "n is a multiple of 15", factor(15)), "positive"],
  [T("n is even", factor(2), "n + 1 is odd", (n) => (n + 1) % 2 !== 0), "positive"],
  [T("n > 12", over(12), "n > 7", over(7)), "positive"],
  [T("x² = 49", (n) => n * n === 49, "x = −7", equalTo(-7)), "integer"],
  [
    T("n is a multiple of 10", factor(10), "n is a multiple of 5 and of 2", (n) => n % 10 === 0),
    "positive",
  ],
  [T("x = −4", equalTo(-4), "|x| = 4", (n) => Math.abs(n) === 4), "integer"],
  [T("n > 5", over(5), "n > 9", over(9)), "positive"],
  [T("2x = 16", equalTo(8), "x = 8", equalTo(8)), "integer"],
  [T("n is a multiple of 21", factor(21), "n is a multiple of 7", factor(7)), "positive"],
  [T("n is a multiple of 3", factor(3), "n is a multiple of 12", factor(12)), "positive"],
  [T("x − 5 = 1", equalTo(6), "x² = 36 and x > 0", equalTo(6)), "integer"],
];
const integersOf = (kind: "positive" | "integer") =>
  kind === "positive" ? range(1, 400) : range(-60, 60);
/** The first number of the list that agrees with P and does not agree with Q. */
const failure = (list: number[], P: Test["P"], Q: Test["P"], none = 0) =>
  list.find((n) => P(n) && !Q(n)) ?? none;
const symbolForms = mixed(combine([0, 1], [0, 1], [0, 1, 2]), 14);
const conditionalForms = rotate(
  (i) => {
    const forms = related(at(IFS, i));
    const [a, b] = [KINDS[i % 3], KINDS[(i + 1 + (Math.floor(i / 3) % 2)) % 3]];
    return q(
      `Statement: “${forms.original}” Find the ${a} and the ${b} of this statement.`,
      [a, b].map((k) =>
        pick(
          capital(k),
          forms[k],
          [forms.converse, forms.inverse, forms.contrapositive, forms.mix].sort(),
        ),
      ),
      "Find the hypothesis after “if” and the conclusion after “then”. Then decide if you exchange the parts, negate them, or do both.",
    );
  },
  (i) => {
    const [text, p, r, np, nr] = at(SENTENCES, i);
    const options = [p, r, np, nr].sort();
    const low = (s: string) => s.replace(/^(A|An|The|You|Two)\b/, (w) => w.toLowerCase());
    const form = (x: string, y: string) =>
      `If ${low(x)}, then ${low(y)
        .replace(/^an? /, "the ")
        .replace("of an angle", "of the angle")
        .replace(/^two lines/, "the lines")}`;
    const fits = [form(p, r), form(r, p)].every((s) => s.length <= 90);
    return q(
      `Statement: “${text}” Think of this statement in the form “If …, then …”. Find the hypothesis and the conclusion.${fits ? " Then select the converse." : ""}`,
      [
        pick("Hypothesis", p, options),
        pick("Conclusion", r, options),
        ...(fits
          ? [
              sorted(
                "Converse",
                form(r, p),
                form(p, r),
                ...[form(np, nr), form(p, nr)].filter((s) => s.length <= 90),
              ),
            ]
          : []),
      ],
      "Ask which fact is the condition and which fact is the result. The condition is not always first in the sentence.",
    );
  },
  (i) => {
    const [t, kind] = at(conditionals, i);
    const list = integersOf(kind);
    const [a, b] = [failure(list, t.P, t.Q), failure(list, t.Q, t.P)];
    const result = related3[a ? (b ? 3 : 0) : b ? 1 : 2];
    const v = t.p.includes("n") ? "n" : "x";
    return q(
      `Statement: “If ${t.p}, then ${t.r}.” The variable ${v} is ${kind === "positive" ? "a positive integer" : "an integer"}. Decide if the statement and its converse are true. Find the ${kind === "positive" ? "smallest " : ""}counterexample for a false statement. Then decide which related statements are true.`,
      [
        ["Counterexample to the statement. Enter 0 if the statement is true.", a],
        ["Counterexample to the converse. Enter 0 if the converse is true.", b],
        pick("True statements among converse, inverse and contrapositive", result, related3),
      ],
      "Exchange the parts to write the converse. Test values that agree with its “if” part. The contrapositive always agrees with the statement.",
    );
  },
  (i) => {
    const [a, b, k] = at(symbolForms, i);
    const not = (name: string, bit: number) => (bit ? `~${name}` : name);
    const [x, y] = (i + Math.floor(i / 12)) % 2 ? ["r", "s"] : ["p", "q"];
    const [p, np, r, nr] = [not(x, a), not(x, 1 - a), not(y, b), not(y, 1 - b)];
    const forms = {
      converse: `${r} → ${p}`,
      inverse: `${np} → ${nr}`,
      contrapositive: `${nr} → ${np}`,
    };
    const options = [...Object.values(forms), `${p} → ${nr}`, `${np} → ${r}`].sort();
    const one = KINDS[k];
    const two = KINDS[(k + 1) % 3];
    return q(
      `A conditional statement has the form ${p} → ${r}. The sign ~ means “not”. The statement ~(~${x}) is the same as ${x}. Find the ${one} and the ${two}.`,
      [one, two].map((name) => pick(capital(name), forms[name], options)),
      "The first part is the hypothesis, also when it has a “not”. Exchange the parts, negate the parts, or do both.",
    );
  },
);

// ---------- 462: biconditionals ----------

const single = [
  [8, 4],
  [6, 9],
  [5, 20],
  [14, 7],
  [10, 4],
  [3, 18],
  [12, 8],
  [24, 6],
  [9, 15],
  [7, 35],
  [22, 11],
  [6, 10],
  [30, 15],
  [4, 28],
  [16, 12],
];
/** A multiple of m, if and only if a multiple of a and of b. */
const double = [
  [6, 2, 3],
  [12, 2, 6],
  [10, 2, 5],
  [24, 4, 6],
  [15, 3, 5],
  [6, 4, 3],
  [20, 4, 10],
  [12, 3, 4],
  [18, 3, 6],
  [14, 2, 7],
  [10, 4, 5],
  [36, 4, 9],
  [30, 6, 10],
  [40, 4, 10],
  [21, 3, 7],
];
const iffs: Test[] = [
  T("x = 5", equalTo(5), "x² = 25", (n) => n * n === 25),
  T("3x > 12", (n) => 3 * n > 12, "x > 4", over(4)),
  T("|x| = 8", (n) => Math.abs(n) === 8, "x = −8", equalTo(-8)),
  T(
    "−2x < 6",
    (n) => -2 * n < 6,
    "x < −3",
    (n) => n < -3,
  ),
  T("x + 4 = 1", equalTo(-3), "x = −3", equalTo(-3)),
  T("x > 2", over(2), "x > 3", over(3)),
  T("x³ = 8", equalTo(2), "x = 2", equalTo(2)),
  T("x = −10", equalTo(-10), "x² = 100", (n) => n * n === 100),
  T("−5x = 20", equalTo(-4), "x = −4", equalTo(-4)),
  T("x(x − 7) = 0", (n) => n * (n - 7) === 0, "x = 7", equalTo(7)),
  T("x ≥ 6", (n) => n >= 6, "x > 6", over(6)),
  T(
    "−x > 1",
    (n) => -n > 1,
    "x < −1",
    (n) => n < -1,
  ),
  T("x = 1", equalTo(1), "x² = x", (n) => n * n === n),
  T("2x − 6 = 0", equalTo(3), "x = 3", equalTo(3)),
  T("(x − 2)(x − 9) = 0", (n) => (n - 2) * (n - 9) === 0, "x = 9", equalTo(9)),
];
/** First part, second part, converse, inverse, is the conditional true, is the converse true. */
const PARTS: [string, string, string, string, boolean, boolean][] = [
  [
    "an angle is a right angle",
    "its measure is 90°",
    "If the measure of an angle is 90°, then it is a right angle",
    "If an angle is not a right angle, then its measure is not 90°",
    true,
    true,
  ],
  [
    "a figure is a square",
    "it is a rectangle",
    "If a figure is a rectangle, then it is a square",
    "If a figure is not a square, then it is not a rectangle",
    true,
    false,
  ],
  [
    "a number is even",
    "it is a multiple of 4",
    "If a number is a multiple of 4, then it is even",
    "If a number is not even, then it is not a multiple of 4",
    false,
    true,
  ],
  [
    "a number is odd",
    "it is prime",
    "If a number is prime, then it is odd",
    "If a number is not odd, then it is not prime",
    false,
    false,
  ],
  [
    "two segments are congruent",
    "their lengths are equal",
    "If the lengths of two segments are equal, then they are congruent",
    "If two segments are not congruent, then their lengths are not equal",
    true,
    true,
  ],
  [
    "two angles are a linear pair",
    "the sum of their measures is 180°",
    "If the sum of the measures of two angles is 180°, then they are a linear pair",
    "If two angles are not a linear pair, then the sum of their measures is not 180°",
    true,
    false,
  ],
  [
    "an angle is acute",
    "its measure is 30°",
    "If the measure of an angle is 30°, then it is acute",
    "If an angle is not acute, then its measure is not 30°",
    false,
    true,
  ],
  [
    "a polygon is a triangle",
    "it has three sides",
    "If a polygon has three sides, then it is a triangle",
    "If a polygon is not a triangle, then it does not have three sides",
    true,
    true,
  ],
  [
    "a number is a multiple of 3",
    "it is a multiple of 2",
    "If a number is a multiple of 2, then it is a multiple of 3",
    "If a number is not a multiple of 3, then it is not a multiple of 2",
    false,
    false,
  ],
  [
    "a number is positive",
    "it is greater than 5",
    "If a number is greater than 5, then it is positive",
    "If a number is not positive, then it is not greater than 5",
    false,
    true,
  ],
  [
    "a rectangle has four equal sides",
    "it is a square",
    "If a rectangle is a square, then it has four equal sides",
    "If a rectangle does not have four equal sides, then it is not a square",
    true,
    true,
  ],
  [
    "a polygon is a square",
    "it has four sides",
    "If a polygon has four sides, then it is a square",
    "If a polygon is not a square, then it does not have four sides",
    true,
    false,
  ],
  [
    "two angles are complementary",
    "the sum of their measures is 90°",
    "If the sum of the measures of two angles is 90°, then they are complementary",
    "If two angles are not complementary, then the sum of their measures is not 90°",
    true,
    true,
  ],
  [
    "a number is greater than 3",
    "it is less than 10",
    "If a number is less than 10, then it is greater than 3",
    "If a number is not greater than 3, then it is not less than 10",
    false,
    false,
  ],
  [
    "a number is divisible by 10",
    "its last digit is 0",
    "If the last digit of a number is 0, then it is divisible by 10",
    "If a number is not divisible by 10, then its last digit is not 0",
    true,
    true,
  ],
];
const BI = [
  "Yes",
  "No, only the converse is false",
  "No, only the conditional is false",
  "No, both are false",
];
const biResult = (a: boolean, b: boolean) => BI[a ? (b ? 0 : 1) : b ? 2 : 3];
const biField = (a: boolean, b: boolean) => pick("Is the biconditional true?", biResult(a, b), BI);
const biconditionals = rotate(
  (i) => {
    const [a, b] = at(single, i);
    const list = range(1, 400);
    const x = failure(list, factor(a), factor(b));
    const y = failure(list, factor(b), factor(a));
    return q(
      `Biconditional: “An integer is a multiple of ${a} if and only if it is a multiple of ${b}.” Write the conditional from left to right and its converse. For each false statement, find the smallest positive counterexample.`,
      [
        ["Counterexample to the conditional. Enter 0 if it is true.", x],
        ["Counterexample to the converse. Enter 0 if it is true.", y],
        biField(!x, !y),
      ],
      "The conditional starts with the left part. The converse starts with the right part. Test the multiples of the first number in order.",
    );
  },
  (i) => {
    const t = at(iffs, i);
    const near = [0, ...range(1, 60).flatMap((n) => [n, -n])];
    const [x, y] = [failure(near, t.P, t.Q, 99), failure(near, t.Q, t.P, 99)];
    return q(
      `Biconditional: “${t.p} if and only if ${t.r}.” The variable x is an integer. Write the conditional from left to right and its converse. For each false statement, find the counterexample that is nearest to 0.`,
      [
        ["Counterexample to the conditional. Enter 99 if it is true.", x],
        ["Counterexample to the converse. Enter 99 if it is true.", y],
        biField(x === 99, y === 99),
      ],
      "Find all integers that agree with the first part. Then find all integers that agree with the second part. Compare the two sets.",
    );
  },
  (i) => {
    const [p, r, converse, inverse, a, b] = at(PARTS, i);
    const joined = i % 2 === 1;
    return q(
      joined
        ? `Biconditional: “${capital(p)} if and only if ${r}.” Its conditional from left to right is “If ${p}, then ${r}.” Select the converse. Then decide if the biconditional is true.`
        : `Conditional: “If ${p}, then ${r}.” Select the converse. Then decide if you can join the two statements into a true biconditional with “if and only if”.`,
      [
        sorted(
          "Converse",
          converse,
          inverse,
          `If ${p}, then ${r}`,
          converse
            .replace("then it is", "then it is not")
            .replace("then they are", "then they are not")
            .replace("then it has", "then it never has"),
        ),
        biField(a, b),
      ],
      "The converse exchanges the two parts. A true biconditional needs a true conditional and a true converse.",
    );
  },
  (i) => {
    const [m, a, b] = at(double, i);
    const list = range(1, 400);
    const both: Test["P"] = (n) => n % a === 0 && n % b === 0;
    const [x, y] = [failure(list, factor(m), both), failure(list, both, factor(m))];
    return q(
      `Biconditional: “An integer is a multiple of ${m} if and only if it is a multiple of ${a} and a multiple of ${b}.” Test the conditional from left to right and its converse. For each false statement, find the smallest positive counterexample.`,
      [
        ["Counterexample to the conditional. Enter 0 if it is true.", x],
        ["Counterexample to the converse. Enter 0 if it is true.", y],
        biField(!x, !y),
      ],
      `List the first multiples of ${m}. Then list the first numbers that are multiples of both ${a} and ${b}. Compare the lists.`,
    );
  },
);

// ---------- 463: laws of detachment and syllogism ----------

/** Item, first condition, second fact, third fact: with the subject "it" in the rules. */
const CHAINS: { item: string; kind: string; p: string; q: string; r: string }[] = [
  {
    item: "Parcel J",
    kind: "a parcel",
    p: "contains glass",
    q: "gets a red tag",
    r: "travels in a crate",
  },
  {
    item: "Sample M",
    kind: "a sample",
    p: "is copper",
    q: "gets a blue label",
    r: "goes in cabinet C",
  },
  {
    item: "Student Leo",
    kind: "a student",
    p: "finishes the project",
    q: "goes to the fair",
    r: "gets a free lunch",
  },
  {
    item: "Polygon K",
    kind: "a polygon",
    p: "is a square",
    q: "is a rectangle",
    r: "has congruent diagonals",
  },
  {
    item: "Truck 7",
    kind: "a truck",
    p: "carries more than 5 t",
    q: "uses the east bridge",
    r: "pays a toll",
  },
  {
    item: "Book B",
    kind: "a book",
    p: "is older than 90 years",
    q: "goes to the archive",
    r: "gets a paper cover",
  },
  {
    item: "Number N",
    kind: "a number",
    p: "is a multiple of 12",
    q: "is a multiple of 4",
    r: "is even",
  },
  {
    item: "Player Ana",
    kind: "a player",
    p: "has two warnings",
    q: "misses a game",
    r: "meets the coach",
  },
];
const ifThen = (c: (typeof CHAINS)[number], a: "p" | "q" | "r", b: "p" | "q" | "r") =>
  `If ${c.kind} ${c[a]}, then ${c.kind.replace(/^an? /, "the ")} ${c[b]}`;
/** Shipping, printing and class rules with numbers: [limit, middle value, last factor]. */
const chainNumbers = mixed(
  combine([4, 6, 9, 15], [12, 18, 25, 40], [2, 3, 5]).map((v, k) => [...v, k]),
  33,
);
const DETACH = "Valid by the Law of Detachment";
const CHAIN = "Valid by the Law of Syllogism";
const INVALID = "Not valid";
const arrow = (a: string, b: string) => `${a} → ${b}`;
/** An argument about rule c. The type selects a valid or an invalid form. */
const argument = (c: (typeof CHAINS)[number], type: number) =>
  [
    [`${ifThen(c, "p", "q")}. ${c.item} ${c.p}. Thus ${c.item} ${c.q}.`, DETACH],
    [
      `${ifThen(c, "p", "q")}. ${ifThen(c, "q", "r")}. Thus ${ifThen(c, "p", "r").replace("If", "if")}.`,
      CHAIN,
    ],
    [`${ifThen(c, "p", "q")}. ${c.item} ${c.q}. Thus ${c.item} ${c.p}.`, INVALID],
    [
      `${ifThen(c, "p", "q")}. ${ifThen(c, "p", "r")}. Thus ${ifThen(c, "q", "r").replace("If", "if")}.`,
      INVALID,
    ],
    [`${ifThen(c, "q", "r")}. ${c.item} ${c.q}. Thus ${c.item} ${c.r}.`, DETACH],
    [
      `${ifThen(c, "q", "r")}. ${ifThen(c, "p", "q")}. Thus ${ifThen(c, "p", "r").replace("If", "if")}.`,
      CHAIN,
    ],
  ][type];
const laws = rotate(
  (i) => {
    const c = at(CHAINS, i);
    // The fact is the first, the middle or the last part of the chain.
    const fact = (["p", "q", "r"] as const)[i % 3];
    const conclusion = {
      p: `${c.item} ${c.q} and ${c.r}`,
      q: `${c.item} ${c.r}, but we do not know if ${c.item} ${c.p}`,
      r: "No other fact follows",
    }[fact];
    const other = {
      p: `${c.item} ${c.q}, but we do not know if ${c.item} ${c.r}`,
      q: `${c.item} ${c.p} and ${c.r}`,
      r: `${c.item} ${c.p} and ${c.q}`,
    }[fact];
    return q(
      `These rules are true.\nRule 1: ${ifThen(c, "p", "q")}.\nRule 2: ${ifThen(c, "q", "r")}.\nFact: ${c.item} ${c[fact]}.\nWrite one rule by the Law of Syllogism. Then find all that you can conclude about ${c.item} from the fact.`,
      [
        sorted(
          "Rule by the Law of Syllogism",
          ifThen(c, "p", "r"),
          ifThen(c, "r", "p"),
          ifThen(c, "q", "p"),
          ifThen(c, "r", "q"),
        ),
        sorted(
          `Conclusion about ${c.item}`,
          conclusion,
          other,
          ...(fact === "r"
            ? [`${c.item} ${c.q}, but we do not know if ${c.item} ${c.p}`]
            : ["No other fact follows"]),
        ),
      ],
      "The conclusion of one rule must be the hypothesis of the next rule. Use the Law of Detachment only when the fact is a hypothesis.",
    );
  },
  (i) => {
    const [limit, fee, factorOf, k] = at(chainNumbers, i);
    const heavy = limit + 1 + (k % 4);
    const light = limit - 1 - (k % 2);
    const last = fee * factorOf;
    const kind = i % 4;
    const second = [
      `Parcel B has a base fee of $${fee}.`,
      `Parcel B has a mass of ${light} kg.`,
      `Parcel B has a total price of more than $${last - 1}.`,
      "Parcel B has insurance.",
    ][kind];
    const facts = [
      `Its total price is $${last}`,
      `Its mass is more than ${limit} kg`,
      "It has insurance, but we do not know its exact price",
      "No other fact follows",
    ];
    return q(
      `These rules are true.\nRule 1: If the mass of a parcel is more than ${limit} kg, then its base fee is $${fee}.\nRule 2: If the base fee of a parcel is $${fee}, then its total price is ${factorOf} times the base fee.\nRule 3: If the total price of a parcel is more than $${last - 1}, then it has insurance.\nParcel A has a mass of ${heavy} kg. ${second} Use the rules in order.`,
      [
        ["Total price of parcel A, in dollars", last],
        pick("What can you prove about parcel B?", facts[[0, 3, 2, 3][kind]], facts),
      ],
      "Match the fact with the “if” part of a rule. A fact that matches only the “then” part, or that denies the “if” part, proves nothing.",
    );
  },
  (i) => {
    const names = [
      ["p", "q", "r", "s"],
      ["a", "b", "c", "d"],
      ["w", "x", "y", "z"],
      ["h", "k", "m", "n"],
    ][i % 4];
    const order = mixed([0, 1, 2, 3], i * 13 + 4).map((k) => names[k]);
    const [a, b, c, d] = order;
    const broken = i % 3 === 2;
    const rules = broken
      ? [arrow(a, b), arrow(c, b), arrow(b, d)]
      : [arrow(a, b), arrow(b, c), arrow(c, d)];
    const facts = mixed(rules, i + 6);
    const known = [a, b, c][Math.floor(i / 3) % 3];
    const count = broken ? (known === b ? 1 : 2) : { [a]: 3, [b]: 2, [c]: 1 }[known];
    const options = broken
      ? [arrow(a, d), arrow(a, c), arrow(d, a), arrow(d, b)]
      : [arrow(a, d), arrow(d, a), arrow(c, a), arrow(d, b)];
    return q(
      `These three conditional statements are true: ${facts.join(", ")}. The statement ${known} is also true. Use the Law of Syllogism to find a new conditional statement. Then use the Law of Detachment.`,
      [
        sorted("Conditional statement that follows", options[0], ...options.slice(1)),
        [`How many other statements of ${names.join(", ")} must be true?`, count ?? 0],
      ],
      "Put the statements in a chain. The end of one arrow must be the start of the next arrow. Then start at the true statement.",
    );
  },
  (i) => {
    const one = argument(at(CHAINS, i), [0, 2, 1, 3, 4, 2, 5][i % 7]);
    const two = argument(at(CHAINS, i + 3), [1, 0, 3, 5, 2][i % 5]);
    return q(
      `Decide if each conclusion follows from the statements before it. Assume that these statements are true.\nArgument 1: ${one[0]}\nArgument 2: ${two[0]}`,
      [
        pick("Argument 1", one[1], [DETACH, CHAIN, INVALID]),
        pick("Argument 2", two[1], [DETACH, CHAIN, INVALID]),
      ],
      "Name the hypothesis and the conclusion of each rule. See if the fact is a hypothesis or if two rules make a chain.",
    );
  },
);

// ---------- 464: inductive and deductive reasoning ----------

type Story = (n: number) => string;
const INDUCTIVE: Story[] = [
  (n) => `The bus was late on each of the last ${n} Mondays. Thus it will be late next Monday.`,
  (n) => `Lena tested ${n} magnets, and each one attracted iron. Thus all magnets attract iron.`,
  (n) => `A dentist saw Mr. Diaz arrive late ${n} times. Thus he will be late for his next visit.`,
  (n) =>
    `The sums of ${n} pairs of odd numbers were even. Thus each sum of two odd numbers is even.`,
  (n) => `In each of the last ${n} winters the lake was frozen. Thus it will freeze this winter.`,
  (n) => `The first ${n} students in the line chose soup. Thus the next student will choose soup.`,
  (n) =>
    `Tom studied with a tutor before ${n} tests, and each grade was high. Thus his next grade will be high.`,
  (n) => `Grandmother called on each of the last ${n} Sundays. Thus she will call this Sunday.`,
  (n) =>
    `A student measured the angles of ${n} triangles. Each sum was 180°. Thus each triangle has the sum 180°.`,
];
const DEDUCTIVE: Story[] = [
  (n) =>
    `A school rule says that ${n} late arrivals cause a detention. Mia was late ${n} times. Thus Mia gets a detention.`,
  (n) =>
    `Each multiple of ${2 * n} is even. The number ${2 * n * 31} is a multiple of ${2 * n}. Thus ${2 * n * 31} is even.`,
  (n) =>
    `Only members can use the gym. Omar uses the gym on day ${n}. Thus Omar is a member on that day.`,
  (n) =>
    `A right angle measures 90°. Angle ${n} is a right angle. Thus the measure of angle ${n} is 90°.`,
  (n) =>
    `All tickets with a number below ${n * 10} win a prize. Eva has ticket ${n * 10 - 3}. Thus Eva wins a prize.`,
  (n) =>
    `If a tank holds more than ${n * 50} L, then it needs a permit. This tank holds ${n * 50 + 20} L. Thus it needs a permit.`,
  (n) =>
    `Vertical angles are congruent. Angles 1 and ${n} are vertical angles. Thus they are congruent.`,
  (n) =>
    `The store gives a discount for ${n} or more items. Ben buys ${n + 2} items. Thus Ben gets a discount.`,
];
const letterSet = (list: number[]) => {
  const names = list.map((k) => LETTERS[k]);
  return names.length > 1
    ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`
    : `Only ${names[0]}`;
};
/** Sets of arguments that use inductive reasoning. */
const SETS = [
  [0, 2],
  [1],
  [0, 1, 3],
  [2, 3],
  [0],
  [1, 3],
  [0, 2, 3],
  [3],
  [0, 1],
  [1, 2],
  [2],
  [1, 2, 3],
  [0, 3],
  [0, 1, 2],
];
const REASONING = [
  "Inductive reasoning, because a pattern of examples supports the claim",
  "Inductive reasoning, because a rule gives the claim",
  "Deductive reasoning, because a rule or a definition gives the claim",
  "Deductive reasoning, because a pattern of examples supports the claim",
];
/** Context, item, value name, unit, first value, step. */
const DATA: [string, string, string, string, string][] = [
  ["parking garage", "The price for 1, 2 and 3 hours was", "each hour costs", "$", "hours"],
  ["print shop", "The price for 1, 2 and 3 posters was", "each poster costs", "$", "posters"],
  ["climbing hall", "The price for 1, 2 and 3 visits was", "each visit costs", "$", "visits"],
  ["bicycle shop", "The price for 1, 2 and 3 days was", "each day costs", "$", "days"],
  ["laundry", "The price for 1, 2 and 3 bags was", "each bag costs", "$", "bags"],
];
/** Examples, claim, rule, three facts that do not prove the claim, two facts that give no support. */
const ADDED: {
  seen: Story;
  claim: string;
  rule: string;
  wrong: [string, string, string];
  other: [string, string];
}[] = [
  {
    seen: (n) => `Each of the first ${n} bags had 20 marbles.`,
    claim: "the next bag has 20 marbles",
    rule: "The factory puts 20 marbles in each bag",
    wrong: [
      "Five more bags also had 20 marbles",
      "Most bags have 20 marbles",
      "The next bag is red",
    ],
    other: ["The marbles are glass", "The factory is in another city"],
  },
  {
    seen: (n) => `The sums of the angles in ${n} triangles were 180°.`,
    claim: "the sum of the angles in triangle T is 180°",
    rule: "A theorem says that the sum is 180° in each triangle",
    wrong: [
      "Ten more triangles had the sum 180°",
      "Triangle T has a side of 9 cm",
      "Most students got the sum 180°",
    ],
    other: ["Triangle T is on page 40", "Triangle T has a blue border"],
  },
  {
    seen: (n) => `The train left at 8:15 on each of the last ${n} days.`,
    claim: "the train leaves at 8:15 today",
    rule: "The train leaves at 8:15 each day without exception",
    wrong: ["The train left at 8:15 yesterday", "The train is usually on time", "The train is new"],
    other: ["The train has six cars", "The station has two platforms"],
  },
  {
    seen: (n) => `Each of the ${n} metal samples was a conductor.`,
    claim: "sample S is a conductor",
    rule: "All metals are conductors, and sample S is a metal",
    wrong: ["Two more samples were conductors", "Sample S is heavy", "Many metals are conductors"],
    other: ["Sample S is in a box", "Sample S has a mass of 12 g"],
  },
  {
    seen: (n) => `The last ${n} visitors paid $6.`,
    claim: "Ana must pay $6",
    rule: "The price is $6 for each visitor, and Ana is a visitor",
    wrong: ["Her brother paid $6 last week", "Most visitors paid $6", "Ana has $6"],
    other: ["Ana has a blue ticket", "The park opens at 9:00"],
  },
];
const reasoning = rotate(
  (i) => {
    const set = at(SETS, i);
    const n = 5 + (i % 9);
    const text = LETTERS.map((l, k) =>
      set.includes(k)
        ? `Argument ${l}: ${at(INDUCTIVE, i * 2 + k * 2)(n + k)}`
        : `Argument ${l}: ${at(DEDUCTIVE, i * 3 + k)(n + k)}`,
    );
    const others = [1, 4, 9].map((k) => letterSet(at(SETS, i + k)));
    return q(
      `Read the four arguments.\n${text.join("\n")}\nFind the arguments that use inductive reasoning.`,
      [
        ["Number of arguments that use deductive reasoning", 4 - set.length],
        sorted("Arguments that use inductive reasoning", letterSet(set), ...others),
      ],
      "Ask what supports each claim. It can be a number of examples, or a rule that applies to one case.",
    );
  },
  (i) => {
    const [place_, prices, each, sign, noun] = at(DATA, i);
    const step = [4, 7, 3, 9, 6, 8][i % 6];
    const count = 4 + (i % 3);
    const other = 6 + (i % 5);
    const fee = step + 1 + (i % 4);
    const swap = i % 2 === 1;
    const pattern = `sees a list. ${prices} ${sign}${step}, ${sign}${2 * step} and ${sign}${3 * step}. No rule is shown. {X} predicts the price for ${count} ${noun}`;
    const byRule = `reads a sign. The rule on the sign says that ${each} ${sign}${fee}. {X} finds the price for ${other} ${noun}`;
    const [first_, second_] = swap ? [byRule, pattern] : [pattern, byRule];
    const [r1, r2] = swap ? [2, 0] : [0, 2];
    return q(
      `Two students visit different places. At one ${place_}, Ana ${first_.replace("{X}", "She")}. At a second ${place_}, Ben ${second_.replace("{X}", "He")}. Find the two results. Then name the reasoning of each student.`,
      [
        [`Result of Ana, in dollars`, swap ? fee * other : step * count],
        [`Result of Ben, in dollars`, swap ? step * count : fee * other],
        pick("Reasoning of Ana", REASONING[r1], REASONING),
        pick("Reasoning of Ben", REASONING[r2], REASONING),
      ],
      "Look at the information that each student has. Decide if it is a list of examples or a general rule.",
    );
  },
  (i) => {
    const s = at(ADDED, i);
    const n = 4 + ((i * 5) % 17);
    const [a, b, c] = s.wrong;
    const [d, e] = s.other;
    const seen = s.seen(n).slice(0, -1);
    const reasons = (key: number) => pick("Reasoning in this argument", REASONING[key], REASONING);
    // Cases 1 and 3 have the same text, but only case 1 contains a rule.
    if (i % 2) {
      const facts = i % 4 === 1 ? [seen, s.rule, c] : [seen, d, c];
      return q(
        `Marcus knows these facts.\n${mixed(facts, i)
          .map((x) => `${x}.`)
          .join(
            "\n",
          )}\nHe wants to show that ${s.claim}. Select the fact that makes this claim certain. Then name the strongest reasoning for the claim that these facts permit.`,
        [
          sorted(
            "Fact that makes the claim certain",
            i % 4 === 1 ? s.rule : "None of the facts",
            ...[...facts, "None of the facts"].filter(
              (x) => x !== (i % 4 === 1 ? s.rule : "None of the facts"),
            ),
          ),
          pick("Strongest reasoning", REASONING[i % 4 === 1 ? 2 : 0], REASONING),
        ],
        "Look for a fact that includes each case. A list of examples can support a claim, but it does not make it certain.",
      );
    }
    return i % 4 === 0
      ? q(
          `Priya writes: “${seen}. Thus ${s.claim}.” Name her reasoning. Then select the new fact that lets her prove the claim by deductive reasoning.`,
          [reasons(0), sorted("New fact for a deductive argument", s.rule, a, b, c)],
          "Look for the support of the claim. Deductive reasoning needs a rule that includes this case.",
        )
      : q(
          `Priya writes: “${s.rule}. Thus ${s.claim}.” Name her reasoning. Then select the new fact that lets her support the same claim by inductive reasoning.`,
          [reasons(2), sorted("New fact for an inductive argument", seen, d, e)],
          "Look for the support of the claim. Inductive reasoning needs examples of the same type.",
        );
  },
);

// ---------- 465, 466, 467: proofs ----------

/** A place in a proof. The first text is correct. The others are wrong in this place. */
type Blank = [kind: "statement" | "reason", correct: string, ...others: string[]];
/**
 * Writes a proof with the asked places empty. The text has a mark such as {0} at each place. The proof
 * shows the correct text at the places that are not asked.
 */
const proof = (text: string, places: Blank[], ask: number[]) => {
  const order = places
    .map((_, k) => k)
    .filter((k) => ask.includes(k))
    .sort((a, b) => text.indexOf(`{${a}}`) - text.indexOf(`{${b}}`));
  return {
    text: text.replace(/\{(\d)\}/g, (_, d: string) => {
      const k = Number(d);
      return order.includes(k) ? `[blank ${order.indexOf(k) + 1}]` : places[k][1];
    }),
    fields: order.map((k, n): Field => {
      const [kind, correct, ...others] = places[k];
      return sorted(`Blank ${n + 1} (${kind})`, correct, ...others);
    }),
  };
};
const MID = "definition of midpoint";
const CONG = "definition of congruent segments";
const TRANS = "Transitive Property of Equality";
const SYM = "Symmetric Property of Equality";
const SUBST = "Substitution Property of Equality";
const SAP = "Segment Addition Postulate";
const ADDP = "Addition Property of Equality";
const SUBP = "Subtraction Property of Equality";
const DIVP = "Division Property of Equality";
const LINEAR = "linear pairs are supplementary";
const COMP = "definition of complementary angles";
const CONGA = "definition of congruent angles";
const POINTS = [
  ["A", "B", "C", "D"],
  ["P", "Q", "R", "S"],
  ["J", "K", "L", "M"],
  ["W", "X", "Y", "Z"],
  ["E", "F", "G", "H"],
];
const asks = (sets: number[][], i: number) => at(sets, i);

const paragraphProof = rotate(
  (i) => {
    const [A, B, C, D] = at(POINTS, i);
    const n = 5 + ((i * 7) % 19);
    if (i % 2) {
      const p = proof(
        `Because ${B} is the midpoint of ${A}${C}, we know that {0}. The reason is the {1}. It is given that ${B}${C} = ${D}T. Both equations contain the length {2}. Thus ${A}${B} = ${D}T by the {3}.`,
        [
          [
            "statement",
            `${A}${B} = ${B}${C}`,
            `${A}${B} = ${A}${C}`,
            `${B}${C} = ${A}${C}`,
            `${A}${C} = ${D}T`,
          ],
          ["reason", MID, SAP, SYM, CONG],
          ["statement", `${B}${C}`, `${A}${B}`, `${D}T`, `${A}${C}`],
          ["reason", TRANS, SYM, SAP, MID],
        ],
        asks(
          [
            [0, 1, 3],
            [2, 1],
            [0, 2, 3],
            [1, 3],
            [0, 3],
          ],
          (i - 1) / 2,
        ),
      );
      return q(
        `Given: ${B} is the midpoint of ${A}${C}, and ${B}${C} = ${D}T. Prove: ${A}${B} = ${D}T.\nProof: ${p.text}\nComplete the paragraph proof. Then use the result: if ${A}${C} = ${2 * n} cm, find ${D}T.`,
        [...p.fields, [`${D}T, in cm`, n]],
        "Use the definition of the given word first. Then look for the length that is in both equations.",
      );
    }
    const p = proof(
      `The point ${B} is the midpoint of ${A}${C}, so {0}. The point ${C} is the midpoint of ${B}${D}, so {1}. Both steps use the {2}. The two equations contain the same length ${B}${C}. Thus ${A}${B} = ${C}${D} by the {3}.`,
      [
        [
          "statement",
          `${A}${B} = ${B}${C}`,
          `${A}${B} = ${A}${C}`,
          `${A}${C} = ${B}${D}`,
          `${A}${B} = ${C}${D}`,
        ],
        [
          "statement",
          `${B}${C} = ${C}${D}`,
          `${B}${C} = ${B}${D}`,
          `${A}${C} = ${B}${D}`,
          `${A}${B} = ${C}${D}`,
        ],
        ["reason", MID, SAP, SYM, CONG],
        ["reason", TRANS, SYM, SAP, MID],
      ],
      asks(
        [
          [0, 1, 3],
          [1, 2],
          [0, 2, 3],
          [1, 3],
          [0, 3],
          [1, 2, 3],
        ],
        i / 2,
      ),
    );
    return q(
      `Given: ${B} is the midpoint of ${A}${C}, and ${C} is the midpoint of ${B}${D}. Prove: ${A}${B} = ${C}${D}.\nProof: ${p.text}\nComplete the paragraph proof. Then use the result: if ${A}${D} = ${3 * n} cm, find ${C}${D}.`,
      [...p.fields, [`${C}${D}, in cm`, n]],
      "A midpoint gives two equal lengths. Find the length that is in both equations.",
    );
  },
  (i) => {
    const linear = i % 2 === 0;
    const total = linear ? 180 : 90;
    const word = linear ? "supplementary" : "complementary";
    const reason = linear ? LINEAR : COMP;
    const m = linear ? 35 + ((i * 11) % 97) : 12 + ((i * 7) % 61);
    const p = proof(
      `${linear ? "Each linear pair" : "Each pair of complementary angles"} gives one equation. The equations are m∠1 + m∠2 = ${total}° and {0}. The reason is this: {1}. By substitution, m∠1 + m∠2 = m∠2 + m∠3. Subtract {2} from both sides. The reason for this step is the {3}. The result is m∠1 = m∠3. Thus ∠1 ≅ ∠3 by the {4}.`,
      [
        [
          "statement",
          `m∠2 + m∠3 = ${total}°`,
          `m∠1 + m∠3 = ${total}°`,
          "m∠2 = m∠3",
          `m∠2 + m∠3 = ${270 - total}°`,
        ],
        ["reason", reason, CONGA, "definition of angle bisector", "vertical angles are congruent"],
        ["statement", "m∠2", "m∠1", "m∠3", `${total}°`],
        ["reason", SUBP, ADDP, DIVP, SYM],
        ["reason", CONGA, linear ? LINEAR : COMP, SUBP, "definition of angle bisector"],
      ],
      asks(
        [
          [0, 1, 2],
          [1, 3, 4],
          [0, 3],
          [1, 2, 4],
          [0, 4],
          [2, 3],
        ],
        i,
      ),
    );
    return q(
      `Given: ${
        linear
          ? "∠1 and ∠2 are a linear pair. ∠2 and ∠3 are a linear pair."
          : "∠1 and ∠2 are complementary. ∠2 and ∠3 are complementary."
      } Prove: ∠1 ≅ ∠3.\nProof: ${p.text}\nComplete the paragraph proof. Then use the result: if m∠1 = ${m}°, find m∠2 and m∠3.`,
      [...p.fields, ["m∠2, in degrees", total - m], ["m∠3, in degrees", m]],
      `Two ${word} angles have measures with a fixed sum. Both equations have the same sum and the same angle ∠2.`,
    );
  },
  (i) => {
    const [P, M, R] = at(POINTS, i + 1);
    const [a, k, x] = [2 + (i % 4), 1 + (i % 3), 5 + ((i * 5) % 8)];
    const b = 1 + (i % 5);
    const length = a * (x - k) + b;
    const plus = length - x;
    const midpoint = i % 2 === 1;
    const right = sum([1, "x"], [plus, ""]);
    const p = proof(
      midpoint
        ? `Put x = ${x} into the two expressions. The two lengths are equal, so ${P}${M} = ${M}${R}. It is also given that {0}. Thus ${M} is the midpoint of ${P}${R} by the {1}.`
        : `Put x = ${x} into the two expressions. This step uses the {0}. The two lengths are equal. Thus {1} by the {2}.`,
      midpoint
        ? [
            [
              "statement",
              `${M} is between ${P} and ${R}`,
              `${P} is between ${M} and ${R}`,
              `${P}${M} is longer than ${M}${R}`,
              `${P}${R} = ${P}${M}`,
            ],
            ["reason", MID, CONG, SAP, SYM],
          ]
        : [
            ["reason", SUBST, SAP, SYM, MID],
            [
              "statement",
              `segment ${P}${M} ≅ segment ${M}${R}`,
              `${M} is the midpoint of ${P}${R}`,
              `segment ${P}${R} ≅ segment ${P}${M}`,
              `${P}${M} + ${M}${R} = ${M}${R}`,
            ],
            ["reason", CONG, MID, SAP, TRANS],
          ],
      midpoint
        ? [0, 1]
        : asks(
            [
              [0, 1],
              [1, 2],
              [0, 2],
            ],
            i / 2,
          ),
    );
    return q(
      `Given: ${P}${M} = ${a}(x − ${k}) + ${b}, ${M}${R} = ${right} and x = ${x}.${midpoint ? ` Point ${M} is between ${P} and ${R}.` : ` Points ${P}, ${M} and ${R} are not on one line.`} Prove: ${midpoint ? `${M} is the midpoint of ${P}${R}` : `segment ${P}${M} ≅ segment ${M}${R}`}.\nProof: ${p.text}\nFind the length that the two expressions have. Then complete the paragraph proof.`,
      [[`Length of ${P}${M} and of ${M}${R}`, length], ...p.fields],
      "Find the value inside the parentheses first. Then ask what equal lengths prove and which other fact the claim needs.",
    );
  },
  (i) => {
    const [A, B, C, D] = at(POINTS, i + 2);
    const [s, t] = [3 + (i % 7), 4 + ((i * 3) % 11)];
    const forward = i % 2 === 0;
    const p = forward
      ? proof(
          `It is given that ${A}${B} = ${C}${D}. Add {0} to both sides: ${A}${B} + ${B}${C} = ${C}${D} + ${B}${C}. The reason is the {1}. By the {2}, ${A}${B} + ${B}${C} = ${A}${C} and {3}. Substitute these lengths. The result is ${A}${C} = ${B}${D}.`,
          [
            ["statement", `${B}${C}`, `${A}${C}`, `${C}${D}`, `${B}${D}`],
            ["reason", ADDP, SUBP, SYM, MID],
            ["reason", SAP, MID, TRANS, SYM],
            [
              "statement",
              `${B}${C} + ${C}${D} = ${B}${D}`,
              `${B}${C} + ${C}${D} = ${A}${D}`,
              `${A}${B} + ${C}${D} = ${B}${D}`,
              `${B}${C} = ${C}${D}`,
            ],
          ],
          asks(
            [
              [0, 2],
              [1, 3],
              [0, 1, 3],
              [2, 3],
              [0, 3],
              [1, 2],
            ],
            i / 2,
          ),
        )
      : proof(
          `By the {0}, ${A}${C} = ${A}${B} + ${B}${C} and ${B}${D} = ${B}${C} + ${C}${D}. It is given that ${A}${C} = ${B}${D}. By substitution, {1}. Subtract {2} from both sides. The reason is the {3}. The result is ${A}${B} = ${C}${D}.`,
          [
            ["reason", SAP, MID, TRANS, SYM],
            [
              "statement",
              `${A}${B} + ${B}${C} = ${B}${C} + ${C}${D}`,
              `${A}${B} + ${B}${C} = ${A}${D}`,
              `${A}${B} = ${B}${C}`,
              `${B}${C} + ${C}${D} = ${A}${D}`,
            ],
            ["statement", `${B}${C}`, `${A}${B}`, `${C}${D}`, `${A}${D}`],
            ["reason", SUBP, ADDP, SYM, MID],
          ],
          asks(
            [
              [0, 1],
              [2, 3],
              [0, 2],
              [1, 3],
              [0, 3],
              [1, 2],
            ],
            (i - 1) / 2,
          ),
        );
    return q(
      `Points ${A}, ${B}, ${C} and ${D} are on a line in this order. Given: ${forward ? `${A}${B} = ${C}${D}` : `${A}${C} = ${B}${D}`}. Prove: ${forward ? `${A}${C} = ${B}${D}` : `${A}${B} = ${C}${D}`}.\nProof: ${p.text}\nComplete the paragraph proof. Then use the result: if ${
        forward
          ? `${A}${B} = ${s} cm and ${B}${C} = ${t} cm, find ${B}${D}`
          : `${A}${C} = ${s + t} cm and ${B}${C} = ${t} cm, find ${C}${D}`
      }.`,
      [...p.fields, forward ? [`${B}${D}, in cm`, s + t] : [`${C}${D}, in cm`, s]],
      "Draw the line and mark the four points. The middle segment is a part of the two longer segments.",
    );
  },
  (i) => {
    const [A, B, C, D] = at(POINTS, i + 3);
    const n = 4 + ((i * 5) % 13);
    // Each list of sentences has only one correct order.
    const list =
      i % 2 === 0
        ? [
            `Thus ${A}${B} = ${B}${C}.`,
            `Substitute ${A}${B} for ${B}${C} in ${A}${B} + ${B}${C} = ${A}${C}. Then 2·${A}${B} = ${A}${C}.`,
            `Divide both sides by 2. Then ${A}${B} is one-half of ${A}${C}.`,
            `Thus ${A}${B} = ${n} cm, because ${A}${C} = ${2 * n} cm.`,
          ]
        : [
            `Thus ${A}${B} = ${C}${D}.`,
            `Add ${B}${C} to both sides. Then ${A}${B} + ${B}${C} = ${C}${D} + ${B}${C}.`,
            `Write each sum of two lengths as one length. Then ${A}${C} = ${B}${D}.`,
            `Thus ${B}${D} = ${n + 6} cm, because ${A}${C} = ${n + 6} cm.`,
          ];
    const order = mixed([0, 1, 2, 3], i * 7 + 2);
    const letters = ["S", "T", "U", "V"];
    const name = (sequence: number[]) => sequence.map((k) => letters[order.indexOf(k)]).join(", ");
    const wrong = [
      [0, 2, 1, 3],
      [1, 0, 2, 3],
      [3, 1, 2, 0],
      [2, 1, 0, 3],
      [0, 1, 3, 2],
    ];
    const reasons = i % 2 === 0 ? [MID, SUBST, DIVP] : [CONG, ADDP, SAP];
    const step = i % 3;
    return q(
      `The sentences of a paragraph proof are not in order. The proof starts with this sentence: ${
        i % 2 === 0
          ? `“Point ${B} is the midpoint of ${A}${C}, and ${A}${C} = ${2 * n} cm.”`
          : `“Points ${A}, ${B}, ${C}, ${D} are on a line in this order, segment ${A}${B} ≅ segment ${C}${D} and ${A}${C} = ${n + 6} cm.”`
      }\n${order.map((k, j) => `${letters[j]}: ${list[k]}`).join("\n")}\nPut the four sentences in order.`,
      [
        sorted(
          "Correct order",
          name([0, 1, 2, 3]),
          ...range(0, 2).map((k) => name(wrong[(i + k) % 5])),
        ),
        among(
          `Reason for sentence ${letters[order.indexOf(step)]}`,
          reasons[step],
          [MID, ADDP, SAP, SYM, CONG, DIVP, SUBST].filter(
            // These two reasons can support the same sentence.
            (x) => ![SAP, SUBST].includes(x) || ![SAP, SUBST].includes(reasons[step]),
          ),
          i,
        ),
      ],
      "Start with the definition of the word in the given facts. Each sentence can use only results that come before it.",
    );
  },
);

const NODE =
  "Each box shows a statement and its reason. An arrow goes from each fact to the step that uses it.";
const flowAlgebra = mixed(
  combine([3, 5, 6, 7], [1, 2, 4], [-10, -7, -3, 4, 8], [4, 6, 9, 12, 20]).filter(
    ([a, c, b, x]) => a > c && a * x + b > 0 && (a - c) * x + b > 0,
  ),
  37,
);
const TWO_POINTS = [
  ["M", "N", "P", "Q"],
  ["A", "B", "C", "D"],
  ["R", "S", "T", "U"],
  ["E", "F", "G", "H"],
  ["J", "K", "V", "W"],
];
const flowProof = rotate(
  (i) => {
    const [a, c, b, x] = at(flowAlgebra, i);
    const d = (a - c) * x + b;
    const [M, N, P, Q] = at(TWO_POINTS, i);
    const [s, t] = [`${M}${N}`, `${P}${Q}`];
    const [left, right] = [sum([a, "x"], [b, ""]), sum([c, "x"], [d, ""])];
    const p = proof(
      `Box 1: segment ${s} ≅ segment ${t} (given)\n→ Box 2: {0} ({1})\n→ Box 3: {2} (substitution)\n→ Box 4: x = ? (solve the equation)\n→ Box 5: ${s} = ? (put x into the expression for ${s})`,
      [
        [
          "statement",
          `${s} = ${t}`,
          `${s} + ${t} = x`,
          `${s} = 2·${t}`,
          `${M} is the midpoint of ${s}`,
        ],
        ["reason", CONG, MID, SAP, SYM],
        [
          "statement",
          `${left} = ${right}`,
          `${left} + ${right} = 180`,
          `${left} = 2(${right})`,
          `${left} + ${right} = 0`,
        ],
      ],
      asks(
        [
          [0, 1],
          [1, 2],
          [0, 2],
        ],
        i,
      ),
    );
    return q(
      `Given: segment ${s} ≅ segment ${t}, ${s} = ${left} and ${t} = ${right}. Find the length ${s} with a flow proof. ${NODE}\n${p.text}\nComplete the flow proof.`,
      [...p.fields, ["Box 4: x", x], [`Box 5: ${s}`, a * x + b]],
      "Change the congruence to an equation of lengths. Then put the two expressions into this equation.",
    );
  },
  (i) => {
    const [J, L, K, M] = at(TWO_POINTS, i + 1);
    const n = 6 + ((i * 5) % 17);
    // The layouts give other numbers to the boxes of the two branches.
    const layout = i % 3;
    const [g1, g2, d1, d2] = [
      [1, 2, 3, 4],
      [1, 3, 2, 4],
      [2, 3, 4, 5],
    ][layout];
    const join = d2 + 1;
    const boxes: [number, string][] = [
      [g1, `${L} is the midpoint of ${J}${K} (given)`],
      [g2, `segment ${M}${K} ≅ segment ${J}${L} (given)`],
      [d1, `${J}${L} = ${L}${K} ({0}). An arrow comes from box ${g1}.`],
      [d2, `{1} ({2}). An arrow comes from box ${g2}.`],
      [join, `${M}${K} = ${L}${K} (substitution)`],
      [join + 1, `${L}${K} = ${M}${K} ({3}). An arrow comes from box ${join}.`],
      [
        join + 2,
        `segment ${L}${K} ≅ segment ${M}${K} (${CONG}). An arrow comes from box ${join + 1}.`,
      ],
    ];
    if (layout === 2) boxes.push([1, `${J}${K} = ${2 * n} cm (given)`]);
    const p = proof(
      boxes
        .sort((a, b) => a[0] - b[0])
        .map(([k, text]) => `Box ${k}: ${text}`)
        .join("\n"),
      [
        ["reason", MID, SAP, CONG, SYM],
        [
          "statement",
          `${M}${K} = ${J}${L}`,
          `${M}${K} = ${J}${K}`,
          `${J}${L} + ${M}${K} = ${J}${K}`,
          `${M} is the midpoint of ${J}${K}`,
        ],
        ["reason", CONG, MID, SAP, SYM],
        ["reason", SYM, SAP, MID, ADDP],
      ],
      asks(
        [
          [0, 1],
          [2, 3],
          [1, 3],
          [0, 2],
          [1, 2],
        ],
        i,
      ),
    );
    return q(
      `Given: ${L} is the midpoint of ${J}${K}, and segment ${M}${K} ≅ segment ${J}${L}.${layout === 2 ? ` Also given: ${J}${K} = ${2 * n} cm.` : ""} Prove: segment ${L}${K} ≅ segment ${M}${K}. ${NODE}\n${p.text}\nComplete the flow proof. Find the two boxes that need an arrow to box ${join}. Then find ${M}${K} if ${J}${K} = ${2 * n} cm.`,
      [
        ...p.fields,
        pick(`Boxes with an arrow to box ${join}`, `Boxes ${d1} and ${d2}`, [
          "Boxes 1 and 2",
          "Boxes 2 and 3",
          "Boxes 2 and 4",
          "Boxes 3 and 4",
          "Boxes 4 and 5",
        ]),
        [`${M}${K}, in cm`, n],
      ],
      "Each given fact starts one branch. Find the box that needs the results of the two branches.",
    );
  },
  (i) => {
    const [A, M, B] = [
      ["A", "M", "B"],
      ["R", "T", "S"],
      ["C", "N", "D"],
      ["U", "V", "W"],
    ][i % 4];
    const [t, a, c] = [3 + (i % 6), 2 + (i % 3), 5 + (i % 4)];
    const b = 1 + ((i * 3) % 8);
    const length = a * t + b;
    const right = sum([c, "t"], [length - c * t, ""]);
    const boxes = [
      `t = ${t} and ${A}${M} = ${sum([a, "t"], [b, ""])} (given)`,
      `t = ${t} and ${M}${B} = ${right} (given)`,
      `${M} is between ${A} and ${B} (given)`,
    ];
    const order = mixed([0, 1, 2], i + 3);
    const between = 1 + order.indexOf(2);
    const p = proof(
      `${order.map((k, j) => `Box ${j + 1}: ${boxes[k]}`).join("\n")}\nBox 4: ${A}${M} = ? (substitution)\nBox 5: ${M}${B} = ? (substitution)\nBox 6: {0} ({1}). Arrows come from boxes 4 and 5.\nBox 7: ${M} is the midpoint of ${A}${B} ({2}).`,
      [
        [
          "statement",
          `${A}${M} = ${M}${B}`,
          `${A}${M} = ${A}${B}`,
          `${M}${B} = ${A}${B}`,
          `${A}${M} + ${M}${B} = 0`,
        ],
        ["reason", SUBST, SAP, SYM, MID],
        ["reason", MID, SAP, CONG, SUBST],
      ],
      asks([[0], [2], [1]], i),
    );
    const pairsOf = range(1, 3).map((k) => `Boxes ${k} and 6`);
    return q(
      `Given: ${M} is between ${A} and ${B}, ${A}${M} = ${sum([a, "t"], [b, ""])}, ${M}${B} = ${right} and t = ${t}. Prove: ${M} is the midpoint of ${A}${B}. ${NODE}\n${p.text}\nComplete the flow proof. Then find the two boxes with an arrow to box 7.`,
      [
        [`Box 4: ${A}${M}`, length],
        [`Box 5: ${M}${B}`, length],
        ...p.fields,
        pick("Boxes with an arrow to box 7", `Boxes ${between} and 6`, [
          ...pairsOf,
          "Boxes 4 and 5",
        ]),
      ],
      "Put the value of t into each expression. A midpoint needs equal lengths and one more fact about the position.",
    );
  },
  (i) => {
    const [a, c, b, x] = at(flowAlgebra, i * 2 + 31);
    const d = (a - c) * x + b;
    const [F, H, G] = [
      ["F", "H", "G"],
      ["P", "R", "Q"],
      ["D", "E", "K"],
    ][i % 3];
    const [left, right] = [sum([a, "x"], [b, ""]), sum([c, "x"], [d, ""])];
    const p = proof(
      `Box 1: ${H} is the midpoint of ${F}${G} (given)\n→ Box 2: {0} ({1})\n→ Box 3: ${left} = ${right} (substitution)\n→ Box 4: x = ? (solve the equation)\n→ Box 5: ${F}${H} = ${H}${G} = ? (put x into the expressions)\n→ Box 6: ${F}${G} = ? ({2})`,
      [
        [
          "statement",
          `${F}${H} = ${H}${G}`,
          `${F}${H} = ${F}${G}`,
          `${F}${H} + ${H}${G} = 90`,
          `${H}${G} = ${F}${G}`,
        ],
        ["reason", MID, CONG, SAP, SYM],
        ["reason", SAP, MID, SYM, CONG],
      ],
      asks(
        [
          [0, 1],
          [1, 2],
          [0, 2],
        ],
        i,
      ),
    );
    return q(
      `Given: ${H} is the midpoint of ${F}${G}, ${F}${H} = ${left} and ${H}${G} = ${right}. Find the length ${F}${G} with a flow proof. ${NODE}\n${p.text}\nComplete the flow proof.`,
      [...p.fields, ["Box 4: x", x], [`Box 6: ${F}${G}`, 2 * (a * x + b)]],
      "The midpoint gives an equation. The last box is about the full segment, not about one half.",
    );
  },
);

const TABLE = "Each row shows a statement and its reason.";
const rowsText = (rows: string[]) => rows.map((r, k) => `${k + 1}. ${r}`).join("\n");
const algebraRows = mixed(
  combine([2, 3, 4, 5], [6, 7, 8, 9], [1, 5, 7, 11], [1.5, 2, 2.5, 3, 4, 6]).filter(
    ([a, c, b, w]) => c - a > 1 && (c - a) * w > b && Number.isInteger((c - a) * w),
  ),
  43,
);
const angleRows = mixed(
  combine([4, 5, 7, 8], [2, 3], [-9, -4, 6, 13], [5, 8, 11, 14]).filter(
    ([a, c, b, x]) => a - c > 1 && a * x + b > 10 && (a - c) * x + b > 0,
  ),
  47,
);
const twoColumn = rotate(
  (i) => {
    const [B, A, C, D, E] = [
      ["B", "A", "C", "D", "E"],
      ["P", "M", "Q", "R", "S"],
      ["U", "T", "V", "X", "Y"],
      ["G", "H", "K", "L", "N"],
    ][i % 4];
    const n = 7 + ((i * 6) % 23);
    const p = proof(
      rowsText([
        `${A} is between ${B} and ${C} | Given`,
        `${B}${A} = ${D}${E} | Given`,
        `{0} | Given`,
        `{1} | {2}`,
        `{3} | {4}`,
      ]),
      [
        [
          "statement",
          `${D}${E} = ${A}${C}`,
          `${B}${C} = ${D}${E}`,
          `${A} is the midpoint of ${B}${C}`,
          `${B}${A} = ${B}${C}`,
        ],
        [
          "statement",
          `${B}${A} = ${A}${C}`,
          `${B}${A} = ${B}${C}`,
          `${D}${E} = ${B}${C}`,
          `${B}${A} + ${D}${E} = ${A}${C}`,
        ],
        ["reason", TRANS, SYM, SAP, MID],
        [
          "statement",
          `${A} is the midpoint of ${B}${C}`,
          `${B} is the midpoint of ${A}${C}`,
          `${C} is the midpoint of ${B}${A}`,
          `${A} is the midpoint of ${D}${E}`,
        ],
        ["reason", MID, TRANS, SAP, CONG],
      ],
      asks(
        [
          [1, 2, 4],
          [0, 1],
          [2, 3],
          [1, 4],
          [0, 2, 4],
          [1, 3],
        ],
        i,
      ),
    );
    return q(
      `Given: ${A} is between ${B} and ${C}, ${B}${A} = ${D}${E} and ${D}${E} = ${A}${C}. Prove: ${A} is the midpoint of ${B}${C}. ${TABLE}\n${p.text}\nComplete the proof. Then use the result: if ${D}${E} = ${n} cm, find ${B}${C}.`,
      [...p.fields, [`${B}${C}, in cm`, 2 * n]],
      "The two given equations share one length. A midpoint needs two equal parts and a point between the endpoints.",
    );
  },
  (i) => {
    const [a, c, b, w] = at(algebraRows, i);
    const k = tidy((c - a) * w - b);
    const [J, K, L, M] = at(TWO_POINTS, i + 4);
    const left = sum([a, "w"], [b, ""]);
    const right = sum([c, "w"], [-k, ""]);
    const p = proof(
      rowsText([
        `Segment ${J}${K} ≅ segment ${L}${M} | Given`,
        `${J}${K} = ${L}${M} | {0}`,
        `${left} = ${right} | ${SUBST}`,
        `{1} | {2}`,
        `{3} | {4}`,
        `w = ? | {5}`,
      ]),
      [
        ["reason", CONG, SAP, MID, SYM],
        [
          "statement",
          `${b} = ${sum([c - a, "w"], [-k, ""])}`,
          `${b} = ${sum([c + a, "w"], [-k, ""])}`,
          `${sum([a, "w"], [b + k, ""])} = ${c - a}w`,
          `${b} = ${sum([a - c, "w"], [-k, ""])}`,
        ],
        ["reason", SUBP, ADDP, DIVP, SYM],
        [
          "statement",
          `${num(b + k)} = ${c - a}w`,
          `${num(b - k || b + 1)} = ${c - a}w`,
          `${num(b + k)} = ${c + a}w`,
          `${num(b + k)} = ${num(a - c)}w`,
        ],
        ["reason", ADDP, SUBP, DIVP, SYM],
        ["reason", DIVP, ADDP, SUBP, SAP],
      ],
      asks(
        [
          [0, 1],
          [2, 3],
          [1, 4],
          [3, 5],
          [0, 3],
          [1, 5],
          [2, 4],
        ],
        i,
      ),
    );
    return q(
      `Given: segment ${J}${K} ≅ segment ${L}${M}, ${J}${K} = ${left} and ${L}${M} = ${right}. Find w with a two-column proof. ${TABLE} Row 4 has no term with w on the left side. Row 5 has only the term with w on the right side.\n${p.text}\nComplete the proof.`,
      [...p.fields, ["w", w], [`${J}${K}`, tidy(a * w + b)]],
      "Congruent segments have equal lengths. Compare each equation with the equation above it to find the operation.",
    );
  },
  (i) => {
    const [X, Y, Z, W] = at(POINTS, i + 3);
    const n = 6 + ((i * 7) % 25);
    const p = proof(
      rowsText([
        `${Y} is the midpoint of ${X}${Z} | Given`,
        `${Z} is the midpoint of ${Y}${W} | Given`,
        `{0} | {1}`,
        `{2} | ${MID}`,
        `${X}${Y} = ${Z}${W} | {3}`,
        `{4} | {5}`,
      ]),
      [
        [
          "statement",
          `${X}${Y} = ${Y}${Z}`,
          `${X}${Y} = ${X}${Z}`,
          `${X}${Z} = ${Y}${W}`,
          `${Y}${Z} = ${X}${Z}`,
        ],
        ["reason", MID, SAP, SYM, CONG],
        [
          "statement",
          `${Y}${Z} = ${Z}${W}`,
          `${Y}${Z} = ${Y}${W}`,
          `${X}${Z} = ${Y}${W}`,
          `${X}${Y} = ${Y}${W}`,
        ],
        ["reason", TRANS, SYM, SAP, CONG],
        [
          "statement",
          `Segment ${X}${Y} ≅ segment ${Z}${W}`,
          `Segment ${X}${Z} ≅ segment ${Z}${W}`,
          `Segment ${X}${Y} ≅ segment ${Y}${W}`,
          `${Y} is the midpoint of ${X}${W}`,
        ],
        ["reason", CONG, MID, SAP, TRANS],
      ],
      asks(
        [
          [0, 3],
          [2, 5],
          [1, 4],
          [3, 5],
          [0, 2, 5],
          [2, 3],
          [1, 3],
        ],
        i,
      ),
    );
    return q(
      `Points ${X}, ${Y}, ${Z} and ${W} are on a line in this order. Given: ${Y} is the midpoint of ${X}${Z}, and ${Z} is the midpoint of ${Y}${W}. Prove: segment ${X}${Y} ≅ segment ${Z}${W}. ${TABLE}\n${p.text}\nComplete the proof. Then use the result: if ${X}${Y} = ${n} cm, find ${X}${W}.`,
      [...p.fields, [`${X}${W}, in cm`, 3 * n]],
      "Each midpoint gives one equation. Find the length that is in both equations.",
    );
  },
  (i) => {
    const [a, c, b, x] = at(angleRows, i);
    const d = (a - c) * x + b;
    const left = sum([a, "x"], [b, ""]);
    const right = sum([c, "x"], [d, ""]);
    const p = proof(
      rowsText([
        `∠1 ≅ ∠2 | Given`,
        `{0} | {1}`,
        `{2} | ${SUBST}`,
        `${sum([a - c, "x"], [b, ""])} = ${d} | {3}`,
        `${a - c}x = ${d - b} | {4}`,
        `x = ? | ${DIVP}`,
      ]),
      [
        [
          "statement",
          "m∠1 = m∠2",
          "m∠1 + m∠2 = 180°",
          "m∠1 + m∠2 = 90°",
          "∠1 and ∠2 are vertical angles",
        ],
        ["reason", CONGA, "definition of angle bisector", LINEAR, SYM],
        [
          "statement",
          `${left} = ${right}`,
          `${left} + ${right} = 180`,
          `${left} + ${right} = 90`,
          `${left} = ${c}x`,
        ],
        ["reason", SUBP, ADDP, DIVP, SYM],
        ["reason", b > 0 ? SUBP : ADDP, b > 0 ? ADDP : SUBP, DIVP, TRANS],
      ],
      asks(
        [
          [0, 3],
          [1, 2],
          [2, 4],
          [0, 1],
          [3, 4],
          [1, 4],
        ],
        i,
      ),
    );
    return q(
      `Given: ∠1 ≅ ∠2, m∠1 = (${left})° and m∠2 = (${right})°. Find m∠1 with a two-column proof. ${TABLE}\n${p.text}\nComplete the proof.`,
      [...p.fields, ["x", x], ["m∠1, in degrees", a * x + b]],
      "Change the congruence to an equation of measures. Then compare each equation with the equation above it.",
    );
  },
);

const id = (name: string) => `math.us-hs.skill.${name}`;
export const b40: SkillQuestions[] = [
  { id: id("interpret-orthographic-drawings-to-build-models-of-three-dim"), make: orthographic },
  { id: id("use-nets-to-identify-solids-find-surface-area-and-construct"), make: nets },
  { id: id("calculate-absolute-measurement-error"), make: absoluteError },
  {
    id: id("distinguish-between-accuracy-and-precision-in-measurement-co"),
    make: accuracyPrecision,
  },
  { id: id("find-bounds-for-a-quantity-derived-from-measurements"), make: derivedBounds },
  { id: id("find-bounds-from-a-rounded-measurement"), make: roundedBounds },
  {
    id: id("count-the-number-of-significant-digits-in-a-given-measuremen"),
    make: significantDigits,
  },
  { id: id("round-calculations-to-match-measurement-precision"), make: roundedCalculations },
  { id: id("determine-whether-a-given-conjecture-is-true-or-false"), make: conjectures },
  { id: id("recognize-patterns-in-numerical-geometric-and-real-world-seq"), make: patterns },
  {
    id: id("determine-the-truth-value-of-compound-statements-formed-by-c"),
    make: compoundTruth,
  },
  {
    id: id("identify-the-hypothesis-and-conclusion-of-a-conditional-stat"),
    make: conditionalForms,
  },
  {
    id: id("write-and-analyze-a-biconditional-from-two-conditionals"),
    make: biconditionals,
  },
  { id: id("apply-the-law-of-detachment-and-the-law-of-syllogism-to-draw"), make: laws },
  { id: id("distinguish-between-inductive-and-deductive-reasoning-in-giv"), make: reasoning },
  { id: id("write-a-paragraph-proof-for-a-segment-or-angle-relationship"), make: paragraphProof },
  { id: id("write-or-complete-a-flow-proof-for-a-geometric-claim"), make: flowProof },
  {
    id: id("write-two-column-proofs-using-given-information-definitions"),
    make: twoColumn,
  },
];
