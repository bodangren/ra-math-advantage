import { choice, q, round, type Field } from "../im3-questions";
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
/** One of n values, from first. The step makes the order mixed. */
const pick = (i: number, first: number, n: number, step = 1) => first + ((i * step) % n);
/** One option of the list is correct. The others are wrong. */
const oneOf = (label: string, correct: string, options: readonly string[]): Field =>
  choice(label, correct, ...options.filter((o) => o !== correct));
const big = (n: number) => n.toLocaleString("en-US");
const list = (items: (string | number)[]) =>
  `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
const range = (from: number, to: number) =>
  Array.from({ length: Math.max(0, to - from + 1) }, (_, k) => from + k);
const arrange = (n: number, r: number) => range(n - r + 1, n).reduce((a, b) => a * b, 1);
const choose = (n: number, r: number) => arrange(n, r) / arrange(r, r);
const small = (n: number) =>
  String(n)
    .split("")
    .map((d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)])
    .join("");
const FRACTION = "You can enter a fraction such as 9/23.";
const IN_PI =
  "Give the volume in terms of π. Enter only the number that multiplies π. For example, enter 31 for 31π.";
const TENTH = "Use the π key. Round to the nearest tenth.";
const UNITS = ["cm", "in", "m", "ft"];

// ---------- 605: solids of revolution ----------

const SOLIDS = [
  "Cylinder",
  "Cone",
  "Sphere",
  "Hemisphere",
  "Cylinder with a cylindrical hole",
  "Cylinder with a cone on one end",
];
const solid = (name: string) => oneOf("Solid", name, SOLIDS);
const FLAT = [
  "Square pyramid",
  "Rectangular prism",
  "Hexagonal pyramid",
  "Cube",
  "Triangular prism",
];
const TURN_HINT =
  "Points on the axis do not move. Each other point makes a circle around the axis. Find the farthest point from the axis.";

const revolution = rotate(
  (i) => {
    const a = pick(i, 3, 7, 3);
    const b = a + pick(i, 2, 5, 2);
    const u = at(UNITS, i);
    const axis = i % 2 ? a : b;
    return q(
      `Rotate a ${a} ${u} by ${b} ${u} rectangle one full turn about one of its ${axis} ${u} sides. Identify the solid and its dimensions.`,
      [solid("Cylinder"), [`Radius (${u})`, a + b - axis], [`Length along the axis (${u})`, axis]],
      TURN_HINT,
    );
  },
  (i) => {
    const a = pick(i, 4, 7, 2);
    const b = a + pick(i, 1, 6, 5);
    const u = at(UNITS, i + 1);
    const axis = i % 2 ? b : a;
    return q(
      `A right triangle has legs of ${a} ${u} and ${b} ${u}. It rotates one full turn about the ${axis} ${u} leg. Identify the solid and its dimensions.`,
      [solid("Cone"), [`Radius (${u})`, a + b - axis], [`Height (${u})`, axis]],
      TURN_HINT,
    );
  },
  (i) => {
    const w = 2 * pick(i, 3, 7, 4) + (i % 3 === 2 ? 1 : 0);
    const h = pick(i, 5, 11, 3);
    const u = at(UNITS, i + 2);
    return i % 2
      ? q(
          `An isosceles triangle has a base of ${w} ${u} and a height of ${h} ${u}. It rotates one full turn about its line of symmetry. Identify the solid and its dimensions.`,
          [solid("Cone"), [`Radius (${u})`, w / 2], [`Height (${u})`, h]],
          "The line of symmetry goes through the middle of the base. Find the distance from this line to the end of the base.",
        )
      : q(
          `A rectangle is ${w} ${u} wide and ${h} ${u} high. It rotates one full turn about the vertical line through its center. Identify the solid and its dimensions.`,
          [solid("Cylinder"), [`Radius (${u})`, w / 2], [`Height (${u})`, h]],
          "The axis cuts the width into two equal parts. Find the distance from the axis to a vertical side.",
        );
  },
  (i) => {
    const d = 2 * pick(i, 3, 11, 4);
    const u = at(UNITS, i);
    const [shape, name, length] = at(
      [
        [`A semicircle region has a diameter of ${d}`, "Sphere", d],
        [`A semicircle region has a diameter of ${d}`, "Hemisphere", d / 2],
        [`A circle region has a diameter of ${d}`, "Sphere", d],
        [`A quarter circle region has two straight edges of ${d / 2}`, "Hemisphere", d / 2],
      ] as [string, string, number][],
      i,
    );
    const axis = at(
      ["its diameter", "its line of symmetry", "one of its diameters", "one of its straight edges"],
      i,
    );
    return q(
      `${shape} ${u}. It rotates one full turn about ${axis}. Identify the solid and its dimensions.`,
      [solid(name), [`Radius (${u})`, d / 2], [`Length along the axis (${u})`, length]],
      "Draw the shape and the axis. Reflect the shape across the axis to see a slice of the solid.",
    );
  },
  (i) => {
    const gap = pick(i, 2, 5, 2);
    const w = pick(i, 1, 4, 3);
    const h = pick(i, 2, 7, 3);
    const u = at(UNITS, i);
    return q(
      `A rectangle has two vertical sides of ${h} ${u} and two horizontal sides of ${w} ${u}. A vertical axis is outside the rectangle. The distance from the axis to the nearer vertical side is ${gap} ${u}. The rectangle rotates one full turn about this axis. Identify the solid and its dimensions.`,
      [
        solid("Cylinder with a cylindrical hole"),
        [`Outer radius (${u})`, gap + w],
        [`Diameter of the hole (${u})`, 2 * gap],
        [`Height (${u})`, h],
      ],
      "No point of the rectangle touches the axis. Find the distance from the axis to each vertical side.",
    );
  },
  (i) => {
    const p = pick(i, 3, 7, 3);
    const more = pick(i, 2, 5, 2);
    const s = pick(i, 2, 6, 5);
    const u = at(UNITS, i + 3);
    return q(
      `A right trapezoid has parallel sides of ${p} ${u} and ${p + more} ${u}. A side of ${s} ${u} is perpendicular to both of them. The trapezoid rotates one full turn about the ${p + more} ${u} side. Identify the solid and its dimensions.`,
      [
        solid("Cylinder with a cone on one end"),
        [`Radius (${u})`, s],
        [`Height of the cylinder part (${u})`, p],
        [`Height of the cone part (${u})`, more],
      ],
      "Cut the trapezoid into a rectangle and a right triangle. Rotate each part about the same line.",
    );
  },
  (i) => {
    const a = pick(i, 2, 7, 3);
    const b = a + pick(i, 1, 5, 2);
    const axis = i % 4 < 2 ? "x" : "y";
    const [r, h] = axis === "x" ? [b, a] : [a, b];
    return q(
      i % 2
        ? `A triangle has vertices (0, 0), (${a}, 0) and (0, ${b}). It rotates one full turn about the ${axis}-axis. Identify the solid and its dimensions.`
        : `A region is bounded by the lines x = 0, x = ${a}, y = 0 and y = ${b}. It rotates one full turn about the ${axis}-axis. Identify the solid and its dimensions.`,
      [solid(i % 2 ? "Cone" : "Cylinder"), ["Radius (units)", r], ["Height (units)", h]],
      "Draw the region. Find which side is on the axis and which side is perpendicular to the axis.",
    );
  },
  (i) => {
    const n = at([4, 6, 3, 8, 5, 9, 12, 10], i);
    const base = `regular polygon with ${n} sides`;
    const round3 = at(["Cone", "Cylinder", "Sphere", "Hemisphere"], i);
    return q(
      i % 2
        ? `A right pyramid has a base that is a ${base}. The axis goes through the vertex and the center of the base. Turn the pyramid about the axis until it looks unchanged. Then compare it with a solid of revolution.`
        : `A right prism has bases that are each a ${base}. The axis goes through the centers of the two bases. Turn the prism about the axis until it looks unchanged. Then compare it with a solid of revolution.`,
      [
        ["Smallest turn that leaves the solid unchanged (degrees)", 360 / n],
        ["Number of such positions in one full turn. Count the start one time", n],
        choice(
          "Solid that looks unchanged after every turn about its axis",
          round3,
          ...[0, 1, 2].map((k) => at(FLAT, i * 2 + k)),
        ),
      ],
      "The corners of the base must go to positions of other corners. The turns between corners are equal.",
    );
  },
);

// ---------- 607: prisms and pyramids ----------

const TRIPLES = [
  [3, 4, 5],
  [5, 12, 13],
  [6, 8, 10],
  [8, 15, 17],
  [9, 12, 15],
  [4, 3, 5],
  [12, 5, 13],
  [12, 16, 20],
];

const prismPyramid = rotate(
  (i) => {
    const [a, b, c] = at(TRIPLES, i);
    const h = pick(i, 7, 9, 4);
    return q(
      `A right prism is ${h} cm high. Its base is a right triangle with sides of ${a} cm, ${b} cm and ${c} cm. The ${c} cm side is the longest side. Find the volume of the prism.`,
      [
        ["Area of the base (cm²)", (a * b) / 2],
        ["Volume (cm³)", (a * b * h) / 2],
      ],
      "Find the area of the triangle first. Use the two sides that make the right angle.",
    );
  },
  (i) => {
    const l = pick(i, 5, 9, 4);
    const w = pick(i, 4, 7, 3);
    const h = 3 * pick(i, 2, 7, 2);
    return q(
      `A pyramid has a rectangular base that is ${l} m by ${w} m. Its perpendicular height is ${h} m. Find its volume.`,
      [["Volume (m³)", (l * w * h) / 3]],
      "Find the area of the base. Compare the pyramid with a prism that has the same base and height.",
    );
  },
  (i) => {
    const [a, b, c] = [pick(i, 2, 3), pick(i, 1, 4, 3), pick(i, 3, 4)];
    const x = pick(i, 2, 5, 2);
    const t = (k: number) => (k === 1 ? "x" : `${k}x`);
    const k = i % 2 ? a * a * b : a * b * c;
    return q(
      i % 2
        ? `A square pyramid has a base side of ${t(a)} cm and a perpendicular height of ${3 * b}x cm. The volume is kx³ cm³. Find the number k. Then find the volume when x = ${x}.`
        : `A rectangular prism is ${t(a)} in by ${t(b)} in by ${t(c)} in. The volume is kx³ in³. Find the number k. Then find the volume when x = ${x}.`,
      [
        ["k", k],
        [`Volume when x = ${x} (${i % 2 ? "cm³" : "in³"})`, k * x ** 3],
      ],
      "Write the volume formula with the given expressions. Multiply the numbers. The factor x occurs three times.",
    );
  },
  (i) => {
    const B = 6 * pick(i, 4, 11, 3);
    const h = pick(i, 5, 11, 4);
    return i % 2
      ? q(
          `A pyramid has a volume of ${(B * h) / 3} ft³. The area of its base is ${B} ft². Find its perpendicular height.`,
          [["Height (ft)", h]],
          "Write the pyramid formula with the given numbers. Then solve for the height.",
        )
      : q(
          `A right prism has a volume of ${B * h} ft³. Its base is a rectangle that is ${B / 6} ft by 6 ft. Find its height.`,
          [["Height (ft)", h]],
          "Find the area of the base. Write the prism formula with the given numbers. Then solve for the height.",
        );
  },
  (i) => {
    const b = 2 * pick(i, 3, 7, 3);
    const h = pick(i, 4, 7, 2);
    const L = pick(i, 9, 11, 4);
    return q(
      `A tent is a right prism that lies on one side face. The front of the tent is a triangle. The triangle is ${b} ft wide and ${h} ft high. The tent is ${L} ft long. Find the volume of the tent.`,
      [["Volume (ft³)", (b * h * L) / 2]],
      "The base of a prism is not always at the bottom. Find the two parallel faces that have the same shape.",
    );
  },
  (i) => {
    const B = pick(i, 14, 29, 9);
    const h = pick(i, 4, 7, 3);
    return q(
      `A prism has a base area of ${B} cm² and a height of ${h} cm. A pyramid has the same base area. The volumes of the two solids are equal. Find the volume of each solid and the height of the pyramid.`,
      [
        ["Volume of each solid (cm³)", B * h],
        ["Height of the pyramid (cm)", 3 * h],
      ],
      "Find the volume of the prism. Then think how the two volume formulas differ.",
    );
  },
  (i) => {
    const [p, h, l] = at(TRIPLES, i + 2);
    return q(
      `A square pyramid has a base side of ${2 * p} in. Its perpendicular height is ${h} in. Its slant height is ${l} in. Find the volume of the pyramid.`,
      [["Volume (in³)", (4 * p * p * h) / 3]],
      "Decide which of the two heights is perpendicular to the base. The volume formula uses that height.",
    );
  },
  (i) => {
    const a = 2 * pick(i, 2, 6, 5);
    const b = pick(i, 5, 7, 2);
    const h = 3 * pick(i, 3, 5, 2);
    return q(
      `A pyramid has a triangular base. The base is a right triangle with legs of ${a} m and ${b} m. The perpendicular height of the pyramid is ${h} m. Find the volume.`,
      [
        ["Area of the base (m²)", (a * b) / 2],
        ["Volume (m³)", (a * b * h) / 6],
      ],
      "Find the area of the triangular base. Then use the volume formula for a pyramid.",
    );
  },
);

// ---------- 606: composite prisms and pyramids ----------

const compositePrisms = rotate(
  (i) => {
    const l = pick(i, 8, 9, 4);
    const w = pick(i, 4, 5, 2);
    const h = pick(i, 3, 4, 3);
    const roof = 3 * pick(i, 1, 3);
    return q(
      `A shed is a rectangular prism with a pyramid roof. The base is ${l} ft by ${w} ft. The walls are ${h} ft high. The roof covers the same base. Its perpendicular height is ${roof} ft. Find the total volume.`,
      [["Total volume (ft³)", l * w * h + (l * w * roof) / 3]],
      "Find the volume of each part separately. The two parts have different formulas.",
    );
  },
  (i) => {
    const a = pick(i, 30, 21, 8);
    const b = a - pick(i, 4, 7, 3);
    const t = pick(i, 3, 3);
    const d = pick(i, 2, 4, 3);
    return q(
      `A picture frame is a block of wood with a rectangular hole through it. The block is ${a} cm by ${b} cm and ${d} cm thick. The hole is ${a - 2 * t} cm by ${b - 2 * t} cm. Find the volume of the wood in the frame.`,
      [["Volume of the wood (cm³)", d * (a * b - (a - 2 * t) * (b - 2 * t))]],
      "Think of a full block first. The hole is also a prism, and it has the same thickness.",
    );
  },
  (i) => {
    const n = pick(i, 3, 3);
    const run = pick(i, 9, 4, 3);
    const rise = pick(i, 6, 3, 2);
    const w = 10 * pick(i, 3, 4, 3);
    return q(
      `Solid concrete stairs have ${n} steps. Each step is ${run} in deep, ${rise} in high and ${w} in wide. The concrete below each step goes down to the ground. Find the total volume of concrete.`,
      [
        ["Volume of the tallest part, below the top step (in³)", run * w * rise * n],
        ["Total volume (in³)", (run * w * rise * n * (n + 1)) / 2],
      ],
      "Cut the stairs into one tall block below each step. The heights of the blocks are different.",
    );
  },
  (i) => {
    const l = pick(i, 12, 9, 4);
    const w = 2 * pick(i, 3, 5, 2);
    const h = pick(i, 5, 4, 3);
    const g = pick(i, 2, 3);
    return q(
      `A barn has a rectangular floor that is ${l} m long and ${w} m wide. The walls are ${h} m high. The space below the roof is a triangular prism. Its triangular ends are ${w} m wide and ${g} m high. The prism is ${l} m long. Find the total volume of the barn.`,
      [["Total volume (m³)", l * w * h + (l * w * g) / 2]],
      "The space below the roof is a prism, not a pyramid. Use the triangular end as its base.",
    );
  },
  (i) => {
    const s = pick(i, 4, 7, 3);
    const h1 = 3 * pick(i, 1, 4, 3);
    const h2 = h1 + 3 * pick(i, 1, 3);
    return q(
      `A decoration is two square pyramids that share one base. The base side is ${s} cm. The upper pyramid is ${h1} cm high. The lower pyramid is ${h2} cm high. Find the total volume of the decoration.`,
      [["Total volume (cm³)", (s * s * (h1 + h2)) / 3]],
      "Find the area of the shared base. Find the volume of each pyramid. Then add.",
    );
  },
  (i) => {
    const s = 3 * pick(i, 3, 4, 3);
    const H = pick(i, 10, 5, 2);
    const d = pick(i, 4, 5, 3);
    return q(
      `A stone block is a prism with a square base. The base side is ${s} cm and the height is ${H} cm. A worker cuts a pyramid-shaped hole into the top. The opening of the hole is the full square top. The hole is ${d} cm deep. Find the volume of the stone that remains.`,
      [
        ["Volume of the hole (cm³)", (s * s * d) / 3],
        ["Volume of the stone that remains (cm³)", s * s * H - (s * s * d) / 3],
      ],
      "Find the volume of the full block. The hole has the shape of a pyramid with the same base.",
    );
  },
  (i) => {
    const w = pick(i, 5, 4, 3);
    const l1 = pick(i, 6, 5, 2);
    const l2 = pick(i, 4, 3);
    const d1 = pick(i, 1, 2);
    const d2 = d1 + pick(i, 1, 3, 2);
    const v = w * (l1 * d1 + l2 * d2);
    const rate = at([2, 4, 5], i);
    return q(
      `A pool is ${w} m wide. It has two parts with flat floors. The first part is ${l1} m long and ${d1} m deep. The second part is ${l2} m long and ${d2} m deep. A pump adds ${rate} m³ of water each hour. Find the volume of the full pool. Then find the time to fill the empty pool.`,
      [
        ["Volume of the pool (m³)", v],
        ["Time to fill the pool (hours)", v / rate],
      ],
      "Each part of the pool is a rectangular prism. Add the volumes. Then use the water added in one hour.",
    );
  },
  (i) => {
    const a = pick(i, 1, 4, 3);
    const c = pick(i, 1, 2);
    const n = pick(i, 2, 3, 2);
    const [s, h] = [2 * a, 3 * c];
    return q(
      `A stage has the shape of a square pyramid with the top cut off. The full pyramid has a base side of ${n * s} ft and a height of ${n * h} ft. The top part that was removed is a square pyramid. It has a base side of ${s} ft and a height of ${h} ft. Find the volume of the stage.`,
      [
        ["Height of the stage (ft)", n * h - h],
        ["Volume of the stage (ft³)", (n ** 3 * s * s * h - s * s * h) / 3],
      ],
      "Find the volume of the full pyramid. Then think about the part that is not there.",
    );
  },
);

// ---------- 609: cylinders, cones and spheres ----------

const roundSolids = rotate(
  (i) => {
    const r = pick(i, 3, 8, 3);
    const h = pick(i, 4, 11, 5);
    const u = at(UNITS, i);
    return q(
      `A cylinder has a diameter of ${2 * r} ${u} and a height of ${h} ${u}. Find its volume. ${IN_PI}`,
      [[`Volume (multiple of π, ${u}³)`, r * r * h]],
      "The formula uses the radius, not the diameter. Find the area of one circular base first.",
    );
  },
  (i) => {
    const r = pick(i, 2, 7, 3);
    const h = 3 * pick(i, 2, 7, 4);
    const u = at(UNITS, i + 1);
    const size = i % 2 ? `diameter of ${2 * r}` : `radius of ${r}`;
    return q(
      `A cone has a ${size} ${u} and a perpendicular height of ${h} ${u}. Find its volume. ${IN_PI}`,
      [[`Volume (multiple of π, ${u}³)`, (r * r * h) / 3]],
      "Compare the cone with a cylinder that has the same radius and height.",
    );
  },
  (i) => {
    const r = pick(i, 2, 11, 4);
    const u = at(UNITS, i + 2);
    const size = i % 2 ? `radius of ${r}` : `diameter of ${2 * r}`;
    return q(
      `A sphere has a ${size} ${u}. Find the volume of the sphere and of one hemisphere of it. ${IN_PI} You can enter a fraction such as 7/3.`,
      [
        [`Volume of the sphere (multiple of π, ${u}³)`, (4 * r ** 3) / 3],
        [`Volume of the hemisphere (multiple of π, ${u}³)`, (2 * r ** 3) / 3],
      ],
      "Find the radius. Multiply the radius by itself three times. Then use the formula for a sphere.",
    );
  },
  (i) => {
    const r = pick(i, 3, 7, 2);
    const h = pick(i, 5, 11, 6);
    const cone = i % 2 === 1;
    return q(
      cone
        ? `A paper cup is a cone. The top has a diameter of ${2 * r} cm. The perpendicular height is ${h} cm. Find the volume of the cup. ${TENTH}`
        : `A can is a cylinder. Its inside diameter is ${2 * r} in. Its inside height is ${h} in. Find the volume of the can. ${TENTH}`,
      [
        [
          `Volume to the nearest tenth (${cone ? "cm³" : "in³"})`,
          round((Math.PI * r * r * h) / (cone ? 3 : 1), 1),
        ],
      ],
      "Find the radius first. Do not round before the last step.",
    );
  },
  (i) => {
    const r = pick(i, 2, 7, 3);
    const h = pick(i, 5, 11, 4);
    return i % 2
      ? q(
          `A cone has a volume of ${r * r * h}π cm³. Its radius is ${r} cm. Find its perpendicular height.`,
          [["Height (cm)", 3 * h]],
          "Write the cone formula with the given numbers. Divide both sides by π. Then solve for the height.",
        )
      : q(
          `A cylinder has a volume of ${r * r * h}π cm³. Its diameter is ${2 * r} cm. Find its height.`,
          [["Height (cm)", h]],
          "Find the radius. Write the cylinder formula with the given numbers. Then solve for the height.",
        );
  },
  (i) => {
    const [r, a] = at(
      [
        [3, 2],
        [6, 4],
        [6, 3],
        [3, 6],
        [9, 6],
        [6, 12],
        [3, 3],
        [12, 8],
      ],
      i,
    );
    return q(
      `A solid clay sphere has a radius of ${r} cm. An artist changes all the clay into a solid cylinder with a radius of ${a} cm. The volume does not change. Find the volume of the sphere and the height of the cylinder. For the volume, enter only the number that multiplies π.`,
      [
        ["Volume of the sphere (multiple of π, cm³)", (4 * r ** 3) / 3],
        ["Height of the cylinder (cm)", (4 * r ** 3) / 3 / (a * a)],
      ],
      "Find the volume of the sphere first. The cylinder has the same volume. Use the cylinder formula to find its height.",
    );
  },
  (i) => {
    const x = pick(i, 3, 6, 5);
    const c = pick(i, 1, 4, 3);
    return i % 2
      ? q(
          `A cylinder has a radius of 2x mm and a height of (x − ${c}) mm. Here x > ${c}. Find its volume when x = ${x + c}. ${IN_PI}`,
          [["Volume (multiple of π, mm³)", 4 * (x + c) ** 2 * x]],
          "Put the value of x in each expression. Find the radius and the height. Then use the formula.",
        )
      : q(
          `A cone has a radius of ${3 * c}x cm and a perpendicular height of (x + ${c}) cm. Here x > 0. Find its volume when x = ${x}. ${IN_PI}`,
          [["Volume (multiple of π, cm³)", 3 * c * c * x * x * (x + c)]],
          "Put the value of x in each expression. Find the radius and the height. Then use the formula.",
        );
  },
  (i) => {
    const r = pick(i, 2, 8, 3);
    return q(
      `A cylinder, a cone and a sphere each have a radius of ${r} in. The cylinder and the cone are each ${2 * r} in high. Find the three volumes. For each volume, enter only the number that multiplies π. You can enter a fraction such as 7/3.`,
      [
        ["Cylinder (multiple of π, in³)", 2 * r ** 3],
        ["Cone (multiple of π, in³)", (2 * r ** 3) / 3],
        ["Sphere (multiple of π, in³)", (4 * r ** 3) / 3],
      ],
      "Write the three formulas. Use the same radius in each one.",
    );
  },
);

// ---------- 608: composites with cylinders, cones and spheres ----------

const roundComposites = rotate(
  (i) => {
    const r = pick(i, 2, 6, 5);
    const h = r + 3 * pick(i, 1, 4);
    return q(
      `An ice cream treat is a full cone with a hemisphere on top. Both have a radius of ${r} cm. The cone is ${h} cm high. Find the total volume. ${IN_PI}`,
      [["Total volume (multiple of π, cm³)", (r * r * h + 2 * r ** 3) / 3]],
      "Find the volume of the cone. A hemisphere is half of a sphere. Then add the two volumes.",
    );
  },
  (i) => {
    const r = pick(i, 2, 6, 5);
    const H = pick(i, 7, 5, 3);
    const h = 3 * pick(i, 1, 3);
    return q(
      `A cylinder has a radius of ${r} m and a height of ${H} m. A cone sits on one end. It has the same radius, and it is ${h} m high. Find the total volume. ${IN_PI}`,
      [["Total volume (multiple of π, m³)", r * r * H + (r * r * h) / 3]],
      "Find the volume of each part. Only one of the two formulas has the factor 1/3.",
    );
  },
  (i) => {
    const r = i % 2 ? 6 : 3;
    const H = pick(i, 8, 9, 2);
    return q(
      `A grain silo is a cylinder with a hemisphere on top. The diameter is ${2 * r} ft. The total height of the silo is ${H + r} ft. Find the height of the cylinder part and the total volume. ${IN_PI}`,
      [
        ["Height of the cylinder part (ft)", H],
        ["Total volume (multiple of π, ft³)", r * r * H + (2 * r ** 3) / 3],
      ],
      "The height of a hemisphere is equal to its radius. Remove this height from the total height first.",
    );
  },
  (i) => {
    const r = i % 2 ? 3 : 6;
    const H = pick(i, 5, 9, 4);
    return q(
      `A tank is a cylinder with a hemisphere on each end. The radius is ${r} m. The total length of the tank is ${H + 2 * r} m. Find the length of the cylinder part and the total volume. ${IN_PI}`,
      [
        ["Length of the cylinder part (m)", H],
        ["Total volume (multiple of π, m³)", r * r * H + (4 * r ** 3) / 3],
      ],
      "Each hemisphere has a length equal to the radius. Together the two hemispheres make one full sphere.",
    );
  },
  (i) => {
    const r = pick(i, 2, 6, 5);
    const H = pick(i, 10, 5, 3);
    const d = 3 * pick(i, 1, 3, 2);
    return q(
      `A metal cylinder has a radius of ${r} cm and a height of ${H} cm. A machine cuts a cone-shaped hole into one end. The hole has the same radius as the cylinder. It is ${d} cm deep. Find the volume of the metal that remains. ${IN_PI}`,
      [["Volume that remains (multiple of π, cm³)", r * r * H - (r * r * d) / 3]],
      "Find the volume of the full cylinder. Then think about the volume that the machine removes.",
    );
  },
  (i) => {
    const n = pick(i, 2, 4);
    const r = at([3, 6, 9], i);
    return q(
      `A cylinder box holds ${n} balls in one stack. Each ball has a radius of ${r} cm. The balls touch the side, the bottom and the top of the box. Find the volume of the box and the volume of the empty space. For each volume, enter only the number that multiplies π.`,
      [
        ["Volume of the box (multiple of π, cm³)", 2 * n * r ** 3],
        ["Volume of the empty space (multiple of π, cm³)", (2 * n * r ** 3) / 3],
      ],
      "The radius of the box is the radius of a ball. The height of the box is the sum of the ball diameters.",
    );
  },
  (i) => {
    const a = pick(i, 2, 3);
    const b = a + pick(i, 1, 2);
    const c = b + pick(i, 1, 3, 2);
    const h = pick(i, 3, 4, 3);
    return q(
      `A cake has three tiers. Each tier is a cylinder that is ${h} in high. The diameters are ${2 * a} in, ${2 * b} in and ${2 * c} in. Find the total volume of the cake. ${TENTH}`,
      [
        [
          "Total volume to the nearest tenth (in³)",
          round(Math.PI * h * (a * a + b * b + c * c), 1),
        ],
      ],
      "Find the radius of each tier. Add the three volumes. Round only the final answer.",
    );
  },
  (i) => {
    const r = pick(i, 2, 5, 3);
    const H = r + pick(i, 2, 4, 3);
    return i % 2
      ? q(
          `A solid hemisphere has a base area of ${r * r}π cm². It is on top of a cylinder with the same radius. The cylinder is ${H} cm high. Find the total volume. ${TENTH}`,
          [
            [`Radius (cm)`, r],
            [
              "Total volume to the nearest tenth (cm³)",
              round(Math.PI * (r * r * H + (2 * r ** 3) / 3), 1),
            ],
          ],
          "Use the area of the circle to find the radius. Then find the volume of each part.",
        )
      : q(
          `A wood cylinder has a radius of ${r} in and a height of ${H} in. A worker cuts a hemisphere out of the top to make a bowl. The hemisphere has the same radius as the cylinder. Find the volume of the wood that remains. ${TENTH}`,
          [
            [
              "Volume that remains to the nearest tenth (in³)",
              round(Math.PI * (r * r * H - (2 * r ** 3) / 3), 1),
            ],
          ],
          "Find the volume of the full cylinder and the volume of the hemisphere. Do not round before the last step.",
        );
  },
);

// ---------- 610: similar figures, areas ----------

/** Scale factors p/q in lowest terms, with p larger than q. */
const SCALES = [
  [2, 1],
  [3, 2],
  [5, 2],
  [3, 1],
  [4, 3],
  [5, 3],
  [5, 4],
  [4, 1],
  [7, 2],
  [6, 5],
];
const SHAPES = ["rectangles", "triangles", "trapezoids", "pentagons", "parallelograms"];

const similarAreas = rotate(
  (i) => {
    const [p, s] = at(SCALES, i);
    const t = pick(i, 2, 4, 3);
    const m = pick(i, 3, 6, 5);
    const up = i % 2 === 0;
    return q(
      `Two ${at(SHAPES, i)} are similar. Two matching sides are ${s * t} cm and ${p * t} cm long. The area of the ${up ? "smaller" : "larger"} figure is ${up ? s * s * m : p * p * m} cm². Find the area of the ${up ? "larger" : "smaller"} figure.`,
      [[`Area of the ${up ? "larger" : "smaller"} figure (cm²)`, up ? p * p * m : s * s * m]],
      "Find the scale factor of the sides first. An area has two dimensions, so the area changes by more than the sides.",
    );
  },
  (i) => {
    const [p, s] = at(SCALES, i + 3);
    const t = pick(i, 2, 5, 2);
    const m = pick(i, 1, 4, 3);
    return q(
      `Two similar figures have areas of ${s * s * m} cm² and ${p * p * m} cm². A side of the larger figure is ${p * t} cm. Find the scale factor from the larger figure to the smaller figure. Then find the matching side of the smaller figure. ${FRACTION}`,
      [
        ["Scale factor from larger to smaller", s / p],
        ["Matching side of the smaller figure (cm)", s * t],
      ],
      "Write the ratio of the areas, smaller to larger. The scale factor of the lengths is the square root of this ratio.",
    );
  },
  (i) => {
    const [p, s] = at(SCALES, i + 5);
    const m = pick(i, 2, 5, 3);
    const t = pick(i, 8, 7, 4);
    return q(
      `Two similar garden plots have areas of ${s * s * m} m² and ${p * p * m} m². The perimeter of the smaller plot is ${s * t} m. Find the scale factor from the smaller plot to the larger plot. Then find the perimeter of the larger plot. ${FRACTION}`,
      [
        ["Scale factor from smaller to larger", p / s],
        ["Perimeter of the larger plot (m)", p * t],
      ],
      "A perimeter is a length. Find the scale factor of the lengths from the ratio of the areas.",
    );
  },
  (i) => {
    const [p, s] = at(SCALES, i + 1);
    const side = s * pick(i, 3, 5, 2);
    const up = i % 2 === 0;
    const [top, bottom] = up ? [p, s] : [s, p];
    const start = up ? side : (side / s) * p;
    const factor = bottom === 1 ? `${top * top}` : `${top * top}/${bottom * bottom}`;
    return q(
      `A designer draws a similar copy of a polygon. The area of the copy is ${factor} times the area of the original. One side of the original is ${start} in. Find the scale factor and the matching side of the copy. ${FRACTION}`,
      [
        ["Scale factor from the original to the copy", top / bottom],
        ["Matching side of the copy (in)", (start * top) / bottom],
      ],
      "The number in the question multiplies the area, not the sides. Which number, multiplied by itself, gives this number?",
    );
  },
  (i) => {
    const a = pick(i, 11, 9, 4);
    const b = a - pick(i, 3, 4, 3);
    const area = pick(i, 82, 41, 11) + 0.5;
    return q(
      `Two rectangular posters are similar. Their lengths are ${a} in and ${b} in. The area of the larger poster is ${area} in². Find the area of the smaller poster. Round to the nearest tenth.`,
      [
        [
          "Area of the smaller poster to the nearest tenth (in²)",
          round((area * b * b) / (a * a), 1),
        ],
      ],
      "Write the scale factor from the larger poster to the smaller poster. Use its square. Round only the final answer.",
    );
  },
  (i) => {
    const s = pick(i, 2, 7, 3);
    const m = pick(i, 6, 11, 4);
    const l = pick(i, 3, 5, 2);
    return q(
      `A plan and the real floor are similar figures. A length of 1 cm on the plan is ${s} m on the real floor. A room has an area of ${m} cm² on the plan. One wall of the room is ${l * s} m long on the real floor. Find the real area of the room. Then find the length of the wall on the plan.`,
      [
        ["Real area of the room (m²)", m * s * s],
        ["Length of the wall on the plan (cm)", l],
      ],
      "Find the real area of a square that is 1 cm by 1 cm on the plan. Use a length ratio for the wall.",
    );
  },
);

// ---------- 611: similar solids ----------

const THINGS = ["candles", "soaps", "boxes", "bottles", "statues"];

const similarSolids = rotate(
  (i) => {
    const [p, s] = at(SCALES, i);
    const t = pick(i, 2, 4, 3);
    const m = pick(i, 2, 5, 2);
    const up = i % 3 !== 1;
    return q(
      `Two ${at(["prisms", "cylinders", "cones", "pyramids"], i)} are similar. Their heights are ${s * t} ft and ${p * t} ft. The volume of the ${up ? "smaller" : "larger"} solid is ${big((up ? s : p) ** 3 * m)} ft³. Find the volume of the ${up ? "larger" : "smaller"} solid.`,
      [[`Volume of the ${up ? "larger" : "smaller"} solid (ft³)`, (up ? p : s) ** 3 * m]],
      "Find the scale factor of the heights. A volume has three dimensions. Use the scale factor three times.",
    );
  },
  (i) => {
    const [p, s] = at(SCALES, i + 2);
    // The volume must be possible for a solid with this surface area.
    const a = 10 * pick(i, 3, 5, 3);
    const m = a / 5 + pick(i, 0, 4, 3);
    return q(
      `Two similar solid ${at(THINGS, i)} have surface areas of ${big(s * s * a)} cm² and ${big(p * p * a)} cm². The volume of the small one is ${big(s ** 3 * m)} cm³. Find the scale factor from small to large. Then find the volume of the large one. ${FRACTION}`,
      [
        ["Scale factor from small to large", p / s],
        ["Volume of the large one (cm³)", p ** 3 * m],
      ],
      "The ratio of the surface areas is not the scale factor. Find the scale factor of the lengths first. Then change the volume.",
    );
  },
  (i) => {
    const [p, s] = at(SCALES, i + 4);
    const m = pick(i, 1, 4, 3);
    const a = 6 * m + pick(i, 1, 5, 2);
    return q(
      `Two similar ${at(THINGS, i + 2)} have volumes of ${big(s ** 3 * m)} in³ and ${big(p ** 3 * m)} in³. The surface area of the small one is ${big(s * s * a)} in². Find the scale factor from small to large. Then find the surface area of the large one. ${FRACTION}`,
      [
        ["Scale factor from small to large", p / s],
        ["Surface area of the large one (in²)", p * p * a],
      ],
      "Write the ratio of the volumes in lowest terms. Which number, used as a factor three times, gives this ratio?",
    );
  },
  (i) => {
    const [p, s] = at(SCALES, i + 1);
    const m = pick(i, 2, 4, 3);
    return q(
      `Two cubes have surface areas of ${6 * m * m * s * s} in² and ${big(6 * m * m * p * p)} in². Compare the larger cube with the smaller cube. ${FRACTION}`,
      [
        ["Edge of the larger cube ÷ edge of the smaller cube", p / s],
        ["Volume of the larger cube ÷ volume of the smaller cube", (p / s) ** 3],
      ],
      "Write the ratio of the surface areas, larger to smaller. Change it to a ratio of edges. Then change that to a ratio of volumes.",
    );
  },
  (i) => {
    const [p, s] = at(SCALES, i + 6);
    const paint = pick(i, 2, 6, 5);
    const clay = pick(i, 2, 5, 3);
    const h = pick(i, 3, 4, 3);
    return q(
      `An artist makes a small statue that is ${s * h} cm high. It needs ${s * s * paint} g of paint for its surface and ${s ** 3 * clay} g of clay for its solid body. The artist then makes a similar statue that is ${p * h} cm high. Each part of the surface gets the same thickness of paint. Find the paint and the clay for the taller statue.`,
      [
        ["Paint (g)", p * p * paint],
        ["Clay (g)", p ** 3 * clay],
      ],
      "Paint covers an area. Clay fills a volume. The scale factor has a different effect on each.",
    );
  },
  (i) => {
    const [p, s] = at(SCALES, i + 7);
    const m = pick(i, 2, 5, 2);
    const h = pick(i, 2, 6, 5);
    return q(
      `Two similar water tanks have volumes of ${big(p ** 3 * m)} m³ and ${big(s ** 3 * m)} m³. The larger tank is ${p * h} m high. Find the scale factor from the larger tank to the smaller tank. Then find the height of the smaller tank. ${FRACTION}`,
      [
        ["Scale factor from larger to smaller", s / p],
        ["Height of the smaller tank (m)", s * h],
      ],
      "Write the ratio of the volumes, smaller to larger, in lowest terms. The scale factor of the lengths is its cube root.",
    );
  },
);

// ---------- 612: density ----------

const TOWNS = ["town", "county", "valley", "district"];
const MATERIALS: [string, number][] = [
  ["Aluminum", 2.7],
  ["Titanium", 4.5],
  ["Iron", 7.9],
  ["Silver", 10.5],
];

const density = rotate(
  (i) => {
    const a = pick(i, 4, 7, 3);
    const b = a + pick(i, 2, 5, 2);
    const d = 10 * pick(i, 12, 31, 7);
    return q(
      `A ${at(TOWNS, i)} has the shape of a rectangle that is ${a} km by ${b} km. Its population is ${big(d * a * b)}. Find the area and the population density.`,
      [
        ["Area (km²)", a * b],
        ["Population density (people per km²)", d],
      ],
      "Find the area first. Then find the number of people for one square kilometer.",
    );
  },
  (i) => {
    const cap = 50 * pick(i, 1, 4, 3);
    const area = pick(i, 6, 9, 4);
    const k = pick(i, 2, 4);
    return q(
      `A nature plan needs ${cap * k} bats for each square mile. The area is ${area} square miles. One bat box holds ${cap} bats. Find the number of bats in the plan. Then find the number of boxes that can hold them.`,
      [
        ["Number of bats", cap * k * area],
        ["Number of boxes", k * area],
      ],
      "Use the density and the area to find the number of bats. Then use the number of bats for one box.",
    );
  },
  (i) => {
    const [a, b, c] = [pick(i, 5, 4, 3), pick(i, 3, 3), 2];
    const d = at([3, 2.5, 4, 1.5, 6, 7.5, 2, 5], i);
    const v2 = 20 * pick(i, 4, 9, 4);
    return q(
      `A sample of material is a rectangular prism that is ${a} cm by ${b} cm by ${c} cm. Its mass is ${d * a * b * c} g. Find its density. Then find the volume of a ${big(d * v2)} g sample of the same material.`,
      [
        ["Density (g/cm³)", d],
        [`Volume of the ${big(d * v2)} g sample (cm³)`, v2],
      ],
      "Find the volume of the first sample. The density is the mass of 1 cm³. Use the same density for the second sample.",
    );
  },
  (i) => {
    const [a, b, c] = [pick(i, 8, 5, 2), pick(i, 4, 4, 3), pick(i, 2, 3)];
    const d = at([0.6, 0.7, 0.5, 0.8, 1.2, 0.9, 2.5, 0.4], i);
    return q(
      `A solid block is ${a} cm by ${b} cm by ${c} cm. The density of its material is ${d} g/cm³. Find the mass of the block.`,
      [
        ["Volume (cm³)", a * b * c],
        ["Mass (g)", round(a * b * c * d, 4)],
      ],
      "Find the volume of the block. The density tells you the mass of each cubic centimeter.",
    );
  },
  (i) => {
    const w = pick(i, 4, 6, 5);
    const l = w + pick(i, 1, 6, 3);
    const d = 5 * pick(i, 7, 13, 4);
    return q(
      `A rectangular park is ${w} mi wide. The population density of deer in the park is ${d} deer per square mile. There are ${big(d * w * l)} deer. Find the area and the length of the park.`,
      [
        ["Area (mi²)", w * l],
        ["Length (mi)", l],
      ],
      "How many square miles contain this number of deer? Then use the area of a rectangle.",
    );
  },
  (i) => {
    const total = 10 * pick(i, 2, 5, 3);
    const east = at([25, 20, 40, 75, 60], i);
    const d1 = 20 + 4 * pick(i, 1, 9, 4);
    const d2 = d1 - 4 * pick(i, 1, 4, 3);
    const all = (total * (east * d1 + (100 - east) * d2)) / 100;
    return q(
      `A region has an area of ${total} km². The east part has an area of ${(total * east) / 100} km². It has ${d1} people per km². The west part is the rest of the region. It has ${d2} people per km². Find the total population. Then find the population density of the full region.`,
      [
        ["Total population", all],
        ["Population density of the region (people per km²)", all / total],
      ],
      "Find the area and the population of each part. The density of the region is the total population for the total area.",
    );
  },
  (i) => {
    const b = 2 * pick(i, 3, 4, 3);
    const h = pick(i, 3, 5, 2);
    const L = 10 * pick(i, 2, 3);
    const d = at([8, 5, 9, 6], i);
    const mass = ((b * h) / 2) * L * d;
    const limit = (Math.floor(mass / 500) + 2) * 500;
    return q(
      `A metal bar is a right prism. Each end is a triangle that is ${b} cm wide and ${h} cm high. The bar is ${L} cm long. The metal has a density of ${d} g/cm³. A shelf can hold ${big(limit)} g. Find the mass of the bar. Then find the mass that you can still add to the shelf.`,
      [
        ["Mass of the bar (g)", mass],
        ["Mass that you can still add (g)", limit - mass],
      ],
      "Find the volume of the prism. Use the density to find the mass. Then compare the mass with the limit.",
    );
  },
  (i) => {
    const [name, d] = at(MATERIALS, i * 3 + (i > 3 ? 1 : 0));
    const [a, b, c] = [pick(i, 4, 3), pick(i, 2, 4, 3), 5];
    return q(
      `A paperweight is a solid metal prism that is ${a} cm by ${b} cm by ${c} cm. Its mass is ${round(d * a * b * c, 1)} g. The densities of four metals in g/cm³ are ${list(MATERIALS.map(([m, x]) => `${m.toLowerCase()} ${x}`))}. Find the density of the paperweight. Then identify the metal.`,
      [
        ["Density (g/cm³)", d],
        oneOf(
          "Metal",
          name,
          MATERIALS.map(([m]) => m),
        ),
      ],
      "Find the volume. Divide the mass by the volume. Then compare the result with the four densities.",
    );
  },
);

// ---------- 613: Fundamental Counting Principle ----------

const PARITY = ["odd", "even"];

const counting = rotate(
  (i) => {
    const [a, b, c] = [pick(i, 3, 5, 3), pick(i, 4, 4, 3), pick(i, 2, 3, 2)];
    const v = pick(i, 1, 3, 2);
    return q(
      `A lunch has one soup, one main dish and one dessert. There are ${a} soups, ${b} main dishes and ${c} desserts. Of the main dishes, ${v} ${v === 1 ? "has" : "have"} no meat. You can choose any combination. Find the number of possible lunches. Then find the number of lunches in the event “the main dish has no meat”.`,
      [
        ["Number of possible lunches", a * b * c],
        ["Number of lunches in the event", a * v * c],
      ],
      "Each soup can go with each main dish and with each dessert. Think of a tree diagram with three stages.",
    );
  },
  (i) => {
    const letters = pick(i, 4, 6, 5);
    const digits = pick(i, 2, 2);
    const last = "ABCDEFGHIJ"[letters - 1];
    const odd = at(PARITY, i >> 1);
    return q(
      `A locker code has one letter from A to ${last}. Then it has ${digits} digits. Each digit is from 0 to 9, and digits can repeat. Find the number of possible codes. Then find the number of codes in the event “the last digit is ${odd}”.`,
      [
        ["Number of possible codes", letters * 10 ** digits],
        ["Number of codes in the event", letters * 10 ** (digits - 1) * 5],
      ],
      "Find the number of choices for each position. Count the digits from 0 to 9 carefully.",
    );
  },
  (i) => {
    const n = at([4, 5, 3, 6], i);
    const k = i < 4 ? 3 : 4;
    const odd = Math.ceil(n / 2);
    return q(
      `A spinner has ${n} equal sectors with the numbers 1 to ${n}. You spin it ${k} times. You write the results in order. Find the number of possible outcomes. Then find the number of outcomes in the event “every result is odd”.`,
      [
        ["Number of possible outcomes", n ** k],
        ["Number of outcomes in the event", odd ** k],
      ],
      "Each spin is one stage. For the event, count only the odd numbers at each stage.",
    );
  },
  (i) => {
    const [a, b, c] = [pick(i, 4, 5, 2), pick(i, 3, 4, 3), pick(i, 2, 5, 3)];
    return q(
      `An outfit has one shirt, one pair of pants and one hat. Nina has ${a} shirts and ${b} pairs of pants. She can make ${a * b * c} different outfits. One of her hats is red. Find the number of hats. Then find the number of outfits in the event “the hat is red”.`,
      [
        ["Number of hats", c],
        ["Number of outfits in the event", a * b],
      ],
      "Write the product of the three numbers of choices. One factor is unknown.",
    );
  },
  (i) => {
    const d = pick(i, 4, 5, 3);
    const jul = pick(i, 1, 2);
    const c = pick(i, 3, 3, 2);
    return q(
      `A student chooses an internship. The student chooses June, July or August, then one department and then one of ${c} companies. In June and in August, all ${d} departments have places. In July, only ${jul} ${jul === 1 ? "department has" : "departments have"} places. Find the number of choices in the event “the month is July”. Then find the number of all possible choices.`,
      [
        ["Number of choices in the event", jul * c],
        ["Number of all possible choices", (2 * d + jul) * c],
      ],
      "The number of departments is not the same for each month. Count the choices for each month separately. Then add.",
    );
  },
  (i) => {
    const k = pick(i, 3, 2);
    const five = i % 4 < 2;
    const from = Math.floor(i / 4) % 2 ? "0 to 5" : "0 to 9";
    const n = Math.floor(i / 4) % 2 ? 6 : 10;
    return q(
      `You make a ${k}-digit number with the digits from ${from}. The first digit cannot be 0. Digits can repeat. Find the number of possible numbers. Then find the number of numbers in the event “the number ${five ? "is a multiple of 5" : "is odd"}”.`,
      [
        ["Number of possible numbers", (n - 1) * n ** (k - 1)],
        ["Number of numbers in the event", (n - 1) * n ** (k - 2) * (five ? 2 : n / 2)],
      ],
      "Find the number of choices for each position. The first position has a special rule. For the event, the last position also has a rule.",
    );
  },
  (i) => {
    const [a, b, c] = [pick(i, 5, 5, 2), pick(i, 2, 4, 3), pick(i, 2, 3)];
    return q(
      `A car order includes one of ${a} colors, one of ${b} interiors and one of ${c} engines. The customer can order a sunroof or no sunroof. Every combination is possible. Find the number of possible orders. Then find the number of orders in the event “the car is not white”. White is one of the colors.`,
      [
        ["Number of possible orders", 2 * a * b * c],
        ["Number of orders in the event", 2 * (a - 1) * b * c],
      ],
      "The sunroof is a stage with two choices. Multiply the numbers of choices of all the stages.",
    );
  },
  (i) => {
    const t = pick(i, 2, 4, 3);
    const m = pick(i, 1, 2);
    const c = pick(i, 3, 3, 2);
    const what = m === 1 ? "1 question" : `${m} questions`;
    return q(
      `A test has ${t} questions with the answers True and False. It also has ${what} with ${c} choices. A student answers every question. The student gives one answer to each question. Find the number of possible answer sheets. Then find the number of answer sheets in the event “the first answer is True”.`,
      [
        ["Number of possible answer sheets", 2 ** t * c ** m],
        ["Number of answer sheets in the event", 2 ** (t - 1) * c ** m],
      ],
      "Each question is one stage. Write the number of choices for each question. Then multiply.",
    );
  },
);

// ---------- 618: geometric probability ----------

const COLORS = ["Red", "Blue", "Green", "Yellow"];

const geometric = rotate(
  (i) => {
    const a = pick(i, 3, 6, 5);
    const b = pick(i, 5, 7, 3);
    const total = a + b + pick(i, 4, 8, 5);
    return q(
      `Points Z, Q, R and P are in this order on a segment. ZP = ${total} cm, ZQ = ${a} cm and QR = ${b} cm. Choose a point M on ZP at random. Find the probabilities that M is on QR and that M is on RP. ${FRACTION}`,
      [
        ["P(M is on QR)", b / total],
        ["P(M is on RP)", (total - a - b) / total],
      ],
      "Find the length of RP. Then compare the length of each part with the full length.",
    );
  },
  (i) => {
    const s = -pick(i, 2, 8, 3);
    const c = s + pick(i, 3, 5, 2);
    const d = c + pick(i, 4, 6, 5);
    const e = d + pick(i, 2, 5, 3);
    const num = (n: number) => String(n).replace("-", "−");
    return q(
      `A number line shows a segment from ${num(s)} to ${num(e)}. Choose a point on the segment at random. Find the probability that the point is between ${num(c)} and ${num(d)}. ${FRACTION}`,
      [
        ["Length of the full segment (units)", e - s],
        [`P(the point is between ${num(c)} and ${num(d)})`, (d - c) / (e - s)],
      ],
      "Subtract the coordinates of the endpoints to find each length. Then write a ratio.",
    );
  },
  (i) => {
    const y = pick(i, 4, 4, 3);
    const g = 60 + pick(i, 5, 43, 11);
    const cycle = at([150, 180, 240, 200], i);
    const red = cycle - g - y;
    return q(
      `A traffic light repeats a cycle. It is green for 1 minute ${g - 60} seconds. Then it is yellow for ${y} seconds. Then it is red for ${red} seconds. You look at the light at a random time. Find the probabilities. ${FRACTION}`,
      [
        ["Length of the cycle (seconds)", cycle],
        ["P(green)", g / cycle],
        ["P(not green)", (y + red) / cycle],
      ],
      "Change all the times to seconds. Find the time for one full cycle. Then compare the times.",
    );
  },
  (i) => {
    const r = pick(i, 3, 6, 5);
    const w = 2 * r + pick(i, 8, 9, 4);
    const l = w + 5 * pick(i, 2, 5, 3);
    return q(
      `A field is a rectangle that is ${l} yd by ${w} yd. A circular target with a diameter of ${2 * r} yd is completely in the field. A point in the field is chosen at random. Find the probability that the point is in the target. Use the π key. Round to the nearest thousandth.`,
      [["Probability to the nearest thousandth", round((Math.PI * r * r) / (l * w), 3)]],
      "Find the radius of the target. Compare the area of the target with the area of the field.",
    );
  },
  (i) => {
    const a = pick(i, 2, 4, 3);
    const b = a + pick(i, 1, 4);
    const c = b + pick(i, 2, 5, 2);
    return q(
      `A round board has three circles with the same center. Their radii are ${a} cm, ${b} cm and ${c} cm. The largest circle is the edge of the board. A dart hits a random point of the board. Find the probabilities. ${FRACTION}`,
      [
        ["P(the dart is in the smallest circle)", (a * a) / (c * c)],
        [
          "P(the dart is between the smallest circle and the middle circle)",
          (b * b - a * a) / (c * c),
        ],
      ],
      "Find the area of each circle in terms of π. Subtract two areas to find the area of a ring. The factor π cancels in the ratio.",
    );
  },
  (i) => {
    const b = 2 * pick(i, 2, 4, 3);
    const h = pick(i, 3, 5, 2);
    const l = b + pick(i, 3, 5, 3);
    const w = h + pick(i, 1, 6, 5);
    return i % 2
      ? q(
          `A poster is a rectangle that is ${l} in by ${w} in. A blue triangle is completely on the poster. The triangle has a base of ${b} in and a height of ${h} in. A small insect lands on a random point of the poster. Find the probability that the point is in the blue triangle. ${FRACTION}`,
          [["P(blue triangle)", (b * h) / 2 / (l * w)]],
          "Find the area of the triangle and the area of the poster. Then write a ratio.",
        )
      : q(
          `A wall is a rectangle that is ${l} ft by ${w} ft. A window in the wall is ${b} ft by ${h} ft. A ball hits a random point of this area. Find the probability that the ball does not hit the window. ${FRACTION}`,
          [["P(not the window)", (l * w - b * h) / (l * w)]],
          "Find the area of the full rectangle. Then find the area that is outside the window.",
        );
  },
  (i) => {
    const n = at([20, 15, 30, 12, 24, 18, 40, 25], i);
    const m = Math.floor(n / 3) - pick(i, 0, 3);
    const k = n - pick(i, 3, 4, 3);
    return q(
      `A bus leaves a stop every ${n} minutes. You arrive at the stop at a random time. Your wait is from 0 to ${n} minutes. Find the probabilities. ${FRACTION}`,
      [
        [`P(you wait less than ${m} minutes)`, m / n],
        [`P(you wait more than ${k} minutes)`, (n - k) / n],
      ],
      "Draw a segment for the possible waiting times. Mark the part that agrees with each event.",
    );
  },
  (i) => {
    const a = 10 * pick(i, 4, 7, 3);
    const b = 10 * pick(i, 6, 6, 5);
    const c = 10 * pick(i, 3, 5, 2);
    const [p, r] = at(
      [
        [1, 8],
        [3, 10],
        [2, 5],
        [5, 12],
      ],
      i,
    );
    const rest = 360 - a - b - c;
    return q(
      `A spinner has four sectors. The central angles are ${a}° for red, ${b}° for blue and ${c}° for green. The other sector is yellow. Find P(yellow) and P(${COLORS[i % 2].toLowerCase()} or green). A second spinner must have a black sector with a probability of ${p}/${r}. Find the central angle of the black sector. ${FRACTION}`,
      [
        ["P(yellow)", rest / 360],
        [`P(${COLORS[i % 2].toLowerCase()} or green)`, ((i % 2 ? b : a) + c) / 360],
        ["Central angle of the black sector (degrees)", (360 * p) / r],
      ],
      "The full turn is 360°. The area of a sector is proportional to its central angle.",
    );
  },
);

// ---------- 620: permutations ----------

/** Actions with R of N objects. Each result of the first list has an order. */
const WITH_ORDER = [
  "Put R of N different books in order on a shelf",
  "Give R different prizes to R of N students, one prize to each",
  "Write a code with R different letters from N letters",
  "Assign R different roles to R of N players",
  "Play R of N different songs in a planned order",
];
const WITHOUT_ORDER = [
  "Choose R of N different books to take on a trip",
  "Make one group of R players from N players",
  "Select which R of N lamps are on",
  "Buy R different pens from N different pens",
];
const fillIn = (text: string, n: number, r: number) =>
  text.replaceAll("R ", `${r} `).replaceAll("N ", `${n} `);

const PLACES = ["", "first", "second", "third", "fourth"];
const ordinals = (r: number) => list(range(1, r).map((k) => PLACES[k]));

const permutations = rotate(
  (i) => {
    const n = pick(i, 6, 9, 4);
    const r = 2 + (i % 3 === 2 ? 2 : i % 2);
    return q(
      `${n} runners are in a race. There are no ties. Find the number of ways to finish in ${ordinals(r)} place. All these results are equally likely. A friend names one runner for each of these places. Find the probability that the friend is correct for every place. ${FRACTION}`,
      [
        ["Number of ways", arrange(n, r)],
        ["Probability that the friend is correct", 1 / arrange(n, r)],
      ],
      "A runner cannot finish in two places. Write the number of runners that are possible for each place in order.",
    );
  },
  (i) => {
    const n = pick(i, 8, 11, 4);
    return q(
      `A team has ${n} students. It selects a captain and a different co-captain at random. Find the number of ordered results. Then find the probability that Ana and Ben get the two roles in either order. ${FRACTION}`,
      [
        ["Number of ordered results", arrange(n, 2)],
        ["P(Ana and Ben get the two roles)", 2 / arrange(n, 2)],
      ],
      "Order is important because the two roles are different. How many of the ordered results contain both Ana and Ben?",
    );
  },
  (i) => {
    const [d, r] = [pick(i, 5, 5, 3), 3 + (i % 2)];
    const code = range(1, r)
      .map((k) => ((k * (2 + (i % 3))) % d) + 1)
      .filter((x, k, all) => all.indexOf(x) === k);
    const number = code.length === r ? code.join("") : range(1, r).reverse().join("");
    return q(
      `A parking card has ${r} different digits in order. The digits are from 1 to ${d}. All the possible cards are equally likely. Find the number of possible cards. Then find the probability that a card has the number ${number}. ${FRACTION}`,
      [
        ["Number of possible cards", arrange(d, r)],
        [`P(the number is ${number})`, 1 / arrange(d, r)],
      ],
      "The digits do not repeat. After each digit, there is one choice less for the next digit.",
    );
  },
  (i) => {
    const n = pick(i, 4, 5, 2);
    const thing = at(["books", "songs", "photos", "flags"], i);
    return q(
      `You put ${n} different ${thing} in a random order. All the orders are equally likely. Find the number of possible orders. Then find the probability that they are in ${i % 2 ? "the order from oldest to newest" : "alphabetical order by name"}. The ${i % 2 ? "ages" : "names"} are all different. ${FRACTION}`,
      [
        ["Number of possible orders", arrange(n, n)],
        ["Probability of this one order", 1 / arrange(n, n)],
      ],
      `Every one of the ${n} positions gets one item. Start with the number of choices for the first position. Then go to 1.`,
    );
  },
  (i) => {
    const mix = (i * 7) % 18;
    const a = 2 + (mix % 3);
    const b = 1 + (Math.floor(mix / 3) % 3);
    const c = 1 + Math.floor(mix / 9);
    const digits = [...Array(a).fill(2), ...Array(b).fill(5), ...range(7, 6 + c)];
    const n = digits.length;
    const count = arrange(n, n) / arrange(a, a) / arrange(b, b);
    return q(
      `You arrange the digits ${list(digits)} in a row. Digits that are equal look the same. All the different rows are equally likely. Find the number of different rows. Then find the probability of the row ${digits.join("")}. ${FRACTION}`,
      [
        ["Number of different rows", count],
        [`P(${digits.join("")})`, 1 / count],
      ],
      "Find the number of orders as if all the digits were different. An exchange of equal digits gives the same row. Divide by the number of these exchanges.",
    );
  },
  (i) => {
    const [n, r] = [pick(i, 7, 5, 3), 3 + (i % 2)];
    return q(
      `Look at the number ${small(n)}P${small(r)}. Find its value. Then find the action that has this number of possible results. All the results are equally likely. Find the probability of one named result. ${FRACTION}`,
      [
        [`Value of ${small(n)}P${small(r)}`, arrange(n, r)],
        choice(
          `Action that has ${small(n)}P${small(r)} possible results`,
          fillIn(at(WITH_ORDER, i), n, r),
          ...[0, 1, 2].map((k) => fillIn(at(WITHOUT_ORDER, i + k), n, r)),
        ),
        ["Probability of one named result", 1 / arrange(n, r)],
      ],
      "The first number is the number of different objects. The second number is the number of ordered positions.",
    );
  },
);

// ---------- 619: combinations ----------

const NAMES = ["Ana", "Ben", "Carla", "Dan"];

const combinations = rotate(
  (i) => {
    const [n, r] = [pick(i, 6, 5, 2), 2 + (i % 3)];
    return q(
      `A class chooses ${r} different students from ${n} volunteers to carry a banner together. All the roles are the same. Find the number of different teams. All the teams are equally likely. Find the probability that the team is ${list(NAMES.slice(0, r))}. ${FRACTION}`,
      [
        ["Number of different teams", choose(n, r)],
        [`P(the team is ${list(NAMES.slice(0, r))})`, 1 / choose(n, r)],
      ],
      "Order is not important here. Count the ordered results first. Then find how many orders give the same team.",
    );
  },
  (i) => {
    const n = pick(i, 5, 11, 4);
    return q(
      `${n} teams are in a league. Each team plays one game against each other team. Find the number of games. One game is chosen at random for television. Find the probability that it is the game between the Bears and the Lions. These are two teams of the league. ${FRACTION}`,
      [
        ["Number of games", choose(n, 2)],
        ["P(the Bears play the Lions in this game)", 1 / choose(n, 2)],
      ],
      "A game is a pair of teams. The pair “Bears and Lions” is the same as the pair “Lions and Bears”.",
    );
  },
  (i) => {
    const [n, r] = [pick(i, 6, 5, 3), 3 + (i % 2)];
    return q(
      `You choose ${r} of ${n} different songs. First, count the ordered lists of ${r} songs. Then count the groups of ${r} songs without an order. The groups are equally likely. Find the probability that a group has your ${r} favorite songs. ${FRACTION}`,
      [
        ["Number of ordered lists", arrange(n, r)],
        ["Number of orders for one group", arrange(r, r)],
        ["Number of groups", choose(n, r)],
        ["P(the group has your favorite songs)", 1 / choose(n, r)],
      ],
      "Each group appears many times in the ordered lists. Find how many times.",
    );
  },
  (i) => {
    const [n, r] = [pick(i, 6, 5, 4), i % 2 ? 3 : 4];
    return q(
      `A pizza shop has ${n} different toppings. A pizza gets ${r} different toppings at random. All the groups of toppings are equally likely. Mushroom is one of the toppings. Find the number of groups of ${r} toppings. Then find the number of groups that contain mushroom, and the probability of mushroom. ${FRACTION}`,
      [
        [`Number of groups of ${r} toppings`, choose(n, r)],
        ["Number of groups that contain mushroom", choose(n - 1, r - 1)],
        ["P(the pizza has mushroom)", choose(n - 1, r - 1) / choose(n, r)],
      ],
      "If mushroom is in the group, you must choose the other toppings from the ones that remain.",
    );
  },
  (i) => {
    const n = pick(i, 5, 10, 3);
    return q(
      `${n} points are on a circle. Two of the points are A and B. Draw a line through each pair of points. Draw a triangle for each group of three points. Find the number of lines and the number of triangles. Then choose one of the lines at random. Find the probability that it is line AB. ${FRACTION}`,
      [
        ["Number of lines", choose(n, 2)],
        ["Number of triangles", choose(n, 3)],
        ["P(line AB)", 1 / choose(n, 2)],
      ],
      "Line AB is the same as line BA. For a triangle, find how many orders the three points have.",
    );
  },
  (i) => {
    const [n, r] = [pick(i, 7, 5, 3), 2 + (i % 2)];
    return q(
      `Look at the number ${small(n)}C${small(r)}. Find its value. Then find the action that has this number of possible results. All the results are equally likely. Find the probability of one named result. ${FRACTION}`,
      [
        [`Value of ${small(n)}C${small(r)}`, choose(n, r)],
        choice(
          `Action that has ${small(n)}C${small(r)} possible results`,
          fillIn(at(WITHOUT_ORDER, i + (i >> 2)), n, r),
          ...[0, 1, 2].map((k) => fillIn(at(WITH_ORDER, i + k), n, r)),
        ),
        ["Probability of one named result", 1 / choose(n, r)],
      ],
      "The letter C is for a combination. Ask if a new order of the same objects makes a new result.",
    );
  },
);

// ---------- 621: permutations or combinations ----------

const METHODS = ["Permutation", "Combination"];
/** Pairs of situations: with order, then without order. */
const ORDERED = [
  "put R of N different books in order on a shelf",
  "give R different roles to R of N students, one role to each",
  "choose R of N songs and put them in order for a concert",
  "make a code with R different letters from N letters",
];
const UNORDERED = [
  "choose R of N dogs for a walk together",
  "choose R of N flavors for one bowl",
  "invite R of N friends to a game",
  "choose R of N cards to hold in one hand",
];

const selection = rotate(
  (i) => {
    const [n, r] = [pick(i, 5, 7, 3), 3 + (i % 2)];
    const roles = r === 3 ? "a chair, a recorder and a treasurer" : "four different roles";
    return q(
      `A club chooses a committee of ${r} from ${n} members at random. Mia and Leo are two of the members. Find the probability that Mia and Leo are both on the committee. Then count the ways to choose ${r} of the ${n} members for ${roles}. ${FRACTION}`,
      [
        ["Number of possible committees", choose(n, r)],
        ["P(Mia and Leo are both on the committee)", choose(n - 2, r - 2) / choose(n, r)],
        ["Number of ways to assign the roles", arrange(n, r)],
      ],
      "On a committee, order is not important. If Mia and Leo are both on it, choose the other members from the rest. Different roles make order important.",
    );
  },
  (i) => {
    const r = 2 + (i % 3);
    const a = pick(i, 4, 5, 3);
    const n = a + pick(i, 3, 6, 5);
    return q(
      `An app chooses ${r} different attractions at random from ${n} attractions. ${a} of the ${n} attractions are roller coasters. Order is not important. Find the probability that ${r === 2 ? "both" : `all ${r}`} attractions are roller coasters. ${FRACTION}`,
      [
        ["Number of possible groups", choose(n, r)],
        ["Number of groups with only roller coasters", choose(a, r)],
        ["P(only roller coasters)", choose(a, r) / choose(n, r)],
      ],
      "Count all the groups. Then count the groups that you can make with only the roller coasters.",
    );
  },
  (i) => {
    const [n, r] = [pick(i, 6, 7, 2), 2 + (i % 2)];
    const fill = (s: string) => s.replaceAll("R", String(r)).replaceAll("N", String(n));
    const [o, u] = [fill(at(ORDERED, i)), fill(at(UNORDERED, i + (i >> 2)))];
    const first = at([1, 0, 0, 1, 1, 0, 0, 1, 0, 1], i) === 1;
    return q(
      `Situation 1: ${first ? o : u}. Situation 2: ${first ? u : o}. For each situation, decide if you need a permutation or a combination. Then count the ways. All the ways are equally likely. Find the probability of one named result in situation 1. ${FRACTION}`,
      [
        ["Method for situation 1", METHODS[first ? 0 : 1], METHODS],
        ["Number of ways in situation 1", first ? arrange(n, r) : choose(n, r)],
        ["Method for situation 2", METHODS[first ? 1 : 0], METHODS],
        ["Number of ways in situation 2", first ? choose(n, r) : arrange(n, r)],
        [
          "Probability of one named result in situation 1",
          1 / (first ? arrange(n, r) : choose(n, r)),
        ],
      ],
      "Exchange two of the chosen objects. If the result is different, order is important.",
    );
  },
  (i) => {
    const n = pick(i, 5, 10, 3);
    return q(
      `A shop has ${n} different coupons. One is for 10% off and one is for 25% off. The first customer gets one coupon at random. The second customer gets one of the coupons that remain at random. Find the probability that the first customer gets 10% off and the second customer gets 25% off. Then find the number of different groups of 2 coupons. ${FRACTION}`,
      [
        ["P(first gets 10% off and second gets 25% off)", 1 / arrange(n, 2)],
        ["Number of different groups of 2 coupons", choose(n, 2)],
      ],
      "In the first part, it is important which customer gets each coupon. In the second part, order is not important.",
    );
  },
  (i) => {
    const [n, r] = [pick(i, 7, 5, 3), 3 + (i % 2)];
    const cities = ["Atlanta", "Boston", "Chicago", "Denver"].slice(0, r);
    const who = NAMES.slice(0, r);
    return q(
      `A manager has ${n} workers. The manager sends ${r} workers at random to ${r} conferences, one worker to each. The conferences are in ${list(cities)}. Find the probability that ${list(who)} are the ${r} workers, in any cities. Then find the probability that they go to ${list(cities)} in this exact order. ${FRACTION}`,
      [
        [`P(${list(who)} are the ${r} workers)`, 1 / choose(n, r)],
        ["P(each of them goes to the named city)", 1 / arrange(n, r)],
      ],
      "For the first probability, count groups. For the second probability, count the ways to put workers in different cities.",
    );
  },
  (i) => {
    const [g, r] = [pick(i, 5, 5, 2), 2 + (i % 2)];
    const b = pick(i, 4, 5, 3);
    const n = g + b;
    return q(
      `${g} girls and ${b} boys enter a drawing for ${r} equal movie tickets. Each person can win only one ticket. The winners are chosen at random. Find the probability that girls win ${r === 2 ? "both" : `all ${r}`} tickets. Tom is one of the boys. Find the probability that Tom does not win. ${FRACTION}`,
      [
        ["Number of possible groups of winners", choose(n, r)],
        [`P(girls win ${r === 2 ? "both" : `all ${r}`} tickets)`, choose(g, r) / choose(n, r)],
        ["P(Tom does not win)", choose(n - 1, r) / choose(n, r)],
      ],
      "The tickets are equal, so order is not important. For each event, find the people that can be in the group of winners.",
    );
  },
);

// ---------- 627: Addition Rule ----------

const TWO_EVENTS = [
  ["buy bread", "buy milk", "customers", "customer", "buys bread or milk"],
  ["play soccer", "play tennis", "students", "student", "plays soccer or tennis"],
  ["have a cat", "have a dog", "families", "family", "has a cat or a dog"],
  ["speak Spanish", "speak French", "workers", "worker", "speaks Spanish or French"],
];
const DECK =
  "A standard deck has 52 cards. It has 4 suits: clubs, diamonds, hearts and spades. Each suit has 13 cards: ace, 2 to 10, jack, queen and king. Diamonds and hearts are red. Jacks, queens and kings are face cards.";
/** Two events for one card: the text, the counts of each event and of both. */
type Cards = [string, string, number, number, number];
const SHARED_CARDS: Cards[] = [
  ["a queen", "a heart", 4, 13, 1],
  ["a face card", "a spade", 12, 13, 3],
  ["a red card", "a 5", 26, 4, 2],
  ["a black card", "a face card", 26, 12, 6],
  ["an ace", "a club", 4, 13, 1],
  ["a face card", "a king", 12, 4, 4],
  ["a black card", "a 10", 26, 4, 2],
  ["a red card", "a heart", 26, 13, 13],
  ["a diamond", "a 7", 13, 4, 1],
  ["a red card", "a face card", 26, 12, 6],
];
const SEPARATE_CARDS: Cards[] = [
  ["an ace", "a 7", 4, 4, 0],
  ["a club", "a diamond", 13, 13, 0],
  ["a face card", "a 10", 12, 4, 0],
  ["a red card", "a spade", 26, 13, 0],
  ["a king", "a queen", 4, 4, 0],
  ["an ace", "a face card", 4, 12, 0],
  ["a black card", "a heart", 26, 13, 0],
  ["a heart", "a spade", 13, 13, 0],
  ["a 3", "a face card", 4, 12, 0],
  ["a diamond", "a black card", 13, 26, 0],
  ["a jack", "a 2", 4, 4, 0],
  ["a club", "a red card", 13, 26, 0],
  ["a face card", "a 6", 12, 4, 0],
  ["a spade", "a diamond", 13, 13, 0],
  ["a 9", "an ace", 4, 4, 0],
];
/** [number of tickets, first factor, second factor]. */
const SHARED_TICKETS = [
  [20, 4, 6],
  [30, 6, 4],
  [40, 10, 8],
  [36, 9, 12],
  [25, 3, 4],
  [32, 5, 3],
  [28, 4, 7],
  [45, 6, 9],
  [50, 10, 15],
  [24, 8, 6],
];
const SEPARATE_TICKETS = [
  [18, 7, 5],
  [24, 5, 6],
  [25, 9, 4],
  [16, 5, 4],
  [20, 3, 8],
  [30, 7, 6],
  [35, 9, 5],
  [22, 6, 8],
  [40, 9, 7],
  [32, 11, 3],
  [28, 10, 8],
  [27, 7, 4],
  [23, 12, 8],
  [45, 10, 7],
  [36, 8, 15],
];
const isMultiple = (k: number) => (x: number) => x % k === 0;

const ticketUnion =
  (tickets: number[][]) =>
  (i: number): Question => {
    const [N, x, y] = at(tickets, i);
    const all = range(1, N);
    const A = all.filter(isMultiple(x)).length;
    const B = all.filter(isMultiple(y)).length;
    const AB = all.filter((k) => k % x === 0 && k % y === 0).length;
    return q(
      `Tickets have the numbers 1 to ${N}. Choose one ticket at random. Event A is “the number is a multiple of ${x}”. Event B is “the number is a multiple of ${y}”. ${FRACTION}`,
      [
        ["Number of tickets in both events", AB],
        ["P(A or B)", (A + B - AB) / N],
      ],
      "List the numbers in each event. Look for a number that is in both lists.",
    );
  };
const cardUnion =
  (cards: Cards[]) =>
  (i: number): Question => {
    const [e1, e2, a, b, c] = at(cards, i);
    return q(
      `${DECK} Choose one card at random. Find the probability that the card is ${e1} or ${e2}. ${FRACTION}`,
      [
        ["Number of cards that are in both events", c],
        [`P(${e1} or ${e2})`, (a + b - c) / 52],
      ],
      "Count the cards in each event. Then ask if one card can be in both events.",
    );
  };
/** Events that can occur together. */
const overlapRule = rotate(
  (i) => {
    const [a1, b1, many, one, or] = at(TWO_EVENTS, i);
    const n = 20 * pick(i, 3, 5, 2);
    const c = pick(i, 5, 7, 3);
    const a = c + pick(i, 12, 9, 4);
    const b = c + pick(i, 9, 8, 3);
    return q(
      `A survey has ${n} ${many}. Of these, ${a} ${a1}, ${b} ${b1} and ${c} do both. Choose one ${one} at random. Find the probability that the ${one} ${or}. ${FRACTION}`,
      [
        ["Number in at least one of the two groups", a + b - c],
        [`P(the ${one} ${or})`, (a + b - c) / n],
      ],
      "Some people are in both groups. If you add the two counts, you count them twice.",
    );
  },
  ticketUnion(SHARED_TICKETS),
  (i) => {
    const c = pick(i, 6, 11, 4);
    const a = c + pick(i, 14, 17, 5);
    const b = c + pick(i, 11, 13, 6);
    return q(
      `At a school, ${a}% of the students take art. ${b}% take music. ${a + b - c}% take art or music. Choose one student at random. Find the percent probability that the student takes both. Then find the percent probability that the student takes only art.`,
      [
        ["P(art and music), in percent", c],
        ["P(art, but not music), in percent", a - c],
      ],
      "Write the Addition Rule with the three known numbers. The unknown number is the overlap.",
    );
  },
  cardUnion(SHARED_CARDS),
  (i) => {
    const [fo, fs, mo, ms] = [pick(i, 2, 4, 3), pick(i, 3, 3), pick(i, 1, 3, 2), pick(i, 2, 5, 2)];
    const n = fo + fs + mo + ms;
    return q(
      `A shelter has ${n} kittens. The counts are ${fo} for orange females, ${fs} for striped females, ${mo} for orange males and ${ms} for striped males. Choose one kitten at random. Find the probability that the kitten is female or orange. ${FRACTION}`,
      [
        ["Number of female kittens", fo + fs],
        ["Number of orange kittens", fo + mo],
        ["P(female or orange)", (fo + fs + mo) / n],
      ],
      "Find the two totals first. One group of kittens is in both totals.",
    );
  },
  (i) => {
    const N = 1000 * pick(i, 2, 3);
    const c = 50 * pick(i, 13, 9, 4);
    const a = c + 10 * pick(i, 14, 17, 5);
    const b = c + 10 * pick(i, 9, 13, 6);
    return q(
      `Judges read ${big(N)} essays. ${big(a)} essays have the correct length. ${big(b)} essays have the correct topic. ${big(c)} essays have both. Choose one essay at random. Give each probability as an exact decimal or a fraction.`,
      [
        ["P(correct length or correct topic)", (a + b - c) / N],
        ["P(correct length, but not correct topic)", (a - c) / N],
      ],
      "Write the Addition Rule for the counts. Then divide by the number of essays.",
    );
  },
);
/** Events that cannot occur together. */
const exclusiveRule = rotate(
  (i) => {
    const [r, b, g] = [pick(i, 3, 7, 2), pick(i, 4, 6, 5), pick(i, 5, 5, 3)];
    const w = pick(i, 2, 4, 3);
    const n = r + b + g + w;
    return q(
      `A bag has ${r} red, ${b} blue, ${g} green and ${w} white marbles. Take one marble at random. Event A is “the marble is red”. Event B is “the marble is ${i % 2 ? "green" : "blue"}”. ${FRACTION}`,
      [
        ["P(A and B)", 0],
        ["P(A or B)", (r + (i % 2 ? g : b)) / n],
      ],
      "Can one marble have both colors? Use the answer in the Addition Rule.",
    );
  },
  ticketUnion(SEPARATE_TICKETS),
  (i) => {
    const a = 5 * pick(i, 3, 5, 2);
    const b = 5 * pick(i, 4, 6, 5);
    return i % 2
      ? q(
          `A bowler gets a strike with probability ${a / 100}. The bowler gets a spare with probability ${b / 100}. A strike and a spare cannot both occur in one frame. Find the probabilities for one frame.`,
          [
            ["P(strike and spare)", 0],
            ["P(strike or spare)", (a + b) / 100],
          ],
          "The two events have no outcomes in common. Decide if you need to subtract an overlap.",
        )
      : q(
          `Events A and B are mutually exclusive. P(A) = ${a / 100} and P(A or B) = ${(a + b) / 100}. Find the other probabilities.`,
          [
            ["P(A and B)", 0],
            ["P(B)", b / 100],
          ],
          "Mutually exclusive events have no outcomes in common. Write the Addition Rule with the known numbers.",
        );
  },
  cardUnion(SEPARATE_CARDS),
);

// ---------- 625: expected value and decisions ----------

const cents = (x: number) => round(x, 4);
const NET =
  "The net saving is the reduction minus the plan fee. It is negative if the fee is larger.";
/** A plan: situation, unit, two causes. */
const PLANS = [
  ["A library", "service call", "a new part", "an extra visit"],
  ["A school", "print job", "a color correction", "a reprint"],
  ["A shop", "delivery", "a second trip", "a special truck"],
  ["A clinic", "computer repair", "a new screen", "a new battery"],
];

const decisions = rotate(
  (i) => {
    const [who, unit, c1, c2] = at(PLANS, i);
    const ab = 5 * pick(i, 1, 3);
    const a = ab + 5 * pick(i, 3, 5, 2);
    const b = ab + 5 * pick(i, 2, 4, 3);
    const p = a + b - ab;
    const save = 20 * pick(i, 3, 4, 3);
    const fee = cents(Math.round((save * p) / 100 / 2) + pick(i, 1, 5, 2));
    const net = cents((save * p) / 100 - fee);
    const other = Math.max(1, Math.floor(net) + (i % 2 ? 3 : -2));
    const plan = net > other;
    return q(
      `${who} can pay a plan fee of $${fee} for each ${unit}. The plan reduces the bill by $${save} if the ${unit} needs ${c1} or ${c2}. It gives only one reduction if both are necessary. The probabilities are ${a / 100} for ${c1}, ${b / 100} for ${c2} and ${ab / 100} for both. Another option has a net saving of $${other} each time. ${NET}`,
      [
        ["P(the plan gives a reduction)", p / 100],
        ["Expected net saving of the plan (dollars)", net],
        [
          "Option with the greater expected net saving",
          plan ? "Plan" : "Other option",
          ["Other option", "Plan"],
        ],
      ],
      "Use the overlap to find the probability of a reduction. The fee is paid with and without a reduction.",
    );
  },
  (i) => {
    const n = at([200, 500, 400, 1000], i);
    const top = 50 * pick(i, 4, 7, 3);
    const k = pick(i, 2, 4);
    const low = 5 * pick(i, 2, 5, 3);
    const price = pick(i, 2, 4, 3);
    const prize = (top + k * low) / n;
    return q(
      `A raffle sells ${big(n)} tickets for $${price} each. One ticket wins $${top}. ${k} other tickets win $${low} each. The other tickets win nothing. You buy one ticket. The net result is the prize minus the price. It can be negative. Give exact values in dollars.`,
      [
        ["Probability that your ticket wins nothing", (n - 1 - k) / n],
        ["Expected prize (dollars)", cents(prize)],
        ["Expected net result (dollars)", cents(prize - price)],
      ],
      "Multiply each prize by its probability. Add the products. Then use the price of the ticket.",
    );
  },
  (i) => {
    const p = 5 * pick(i, 1, 5, 3);
    const cost = 100 * pick(i, 3, 5, 2);
    const part = 10 * pick(i, 2, 4, 3);
    const none = (p * cost) / 100;
    const share = (p * part) / 100;
    const fee = Math.max(3, Math.round(none - share) + (i % 2 ? 4 : -4));
    const plan = cents(fee + share);
    return q(
      `Omar can buy phone insurance for one year. The probability of one broken phone in the year is ${p / 100}. More than one broken phone is not possible. Without insurance, a repair costs Omar $${cost}. With insurance, he pays $${fee} for the year and also $${part} for a repair. Compare the expected costs for one year.`,
      [
        ["Expected cost without insurance (dollars)", cents(none)],
        ["Expected cost with insurance (dollars)", plan],
        [
          "Option with the lower expected cost",
          plan < none ? "Insurance" : "No insurance",
          ["Insurance", "No insurance"],
        ],
      ],
      "For each option, find the cost if the phone breaks and the cost if it does not break. Use the probability of each case.",
    );
  },
  (i) => {
    const [who, unit, c1, c2] = at(PLANS, i + 2);
    const ab = 5 * pick(i, 1, 2);
    const a = ab + 5 * pick(i, 2, 5, 3);
    const b = ab + 5 * pick(i, 1, 4, 3);
    const p = a + b - ab;
    const save = 20 * pick(i, 2, 7, 3);
    const even = (save * p) / 100;
    const fee = Math.floor(even) - pick(i, 2, 4, 3);
    return q(
      `${who} thinks about a plan for each ${unit}. The plan reduces the bill by $${save} if the ${unit} needs ${c1} or ${c2}, or both. The probabilities are ${a / 100} for ${c1}, ${b / 100} for ${c2} and ${ab / 100} for both. The plan fee is $${fee}. ${NET}`,
      [
        ["P(the plan gives a reduction)", p / 100],
        ["Expected net saving with this fee (dollars)", cents(even - fee)],
        ["Fee that makes the expected net saving equal to 0 (dollars)", cents(even)],
      ],
      "Use the Addition Rule for the probability. Then find the expected reduction. Compare it with the fee.",
    );
  },
  (i) => {
    const pn = 5 * pick(i, 9, 7, 4);
    const save = 10 * pick(i, 5, 7, 2);
    const p = 100 - pn;
    const fee = Math.round((save * p) / 100) + (i % 2 ? pick(i, 1, 4, 3) : -pick(i, 2, 3));
    const net = cents((save * p) / 100 - fee);
    return q(
      `A repair plan costs $${fee} for each job. It reduces the bill by $${save} if the job needs a new part or extra labor, or both. The probability that a job needs neither is ${pn / 100}. A manager has 100 jobs. Without the plan, the net saving is $0. ${NET}`,
      [
        ["P(the plan gives a reduction)", p / 100],
        ["Expected net saving for one job (dollars)", net],
        ["Expected net saving for 100 jobs (dollars)", cents(100 * net)],
        [
          "Better decision for the expected saving",
          net > 0 ? "Buy the plan" : "Do not buy the plan",
          ["Buy the plan", "Do not buy the plan"],
        ],
      ],
      "The event “neither” is the complement of the event that gives a reduction. Then find the expected net saving.",
    );
  },
);

// ---------- 628: conditional probability from the definition ----------

const ORDERS: [string, string, string][] = [
  ["At a picnic", "order a hamburger", "order chips"],
  ["At a gym", "take yoga", "take swimming"],
  ["At a school", "take algebra", "take health"],
  ["At a zoo", "visit the lions", "visit the birds"],
];

const conditional = rotate(
  (i) => {
    const [where, a1, b1] = at(ORDERS, i);
    const a = 10 * pick(i, 4, 5, 2);
    const b = 10 * pick(i, 3, 4, 3);
    const c = Math.min(a - 5, b - 5, 5 * pick(i, 3, 6, 5));
    return q(
      `${where}, ${a}% of the people ${a1}. ${b}% ${b1}. ${c}% do both. Event A is “${a1}”. Event B is “${b1}”. Choose one person at random. ${FRACTION}`,
      [
        ["P(B | A)", c / a],
        ["P(A | B)", c / b],
      ],
      "The event after the vertical line is given. Divide the probability of both events by the probability of the given event.",
    );
  },
  (i) => {
    const c = pick(i, 4, 7, 3);
    const a = c + pick(i, 3, 6, 5);
    const b = c + pick(i, 5, 7, 2);
    const none = pick(i, 2, 5, 3);
    return q(
      `A Venn diagram shows ${a + b - c + none} students. ${a - c} students study only at the library. ${b - c} students study only at home. ${c} students study at both places. ${none} students study at neither place. Event L is “studies at the library”. Event H is “studies at home”. ${FRACTION}`,
      [
        ["Number of students in event L", a],
        ["P(H | L)", c / a],
        ["P(L | H)", c / b],
      ],
      "The word “only” excludes the students who use both places. Find the total for each event first.",
    );
  },
  (i) => {
    const d = at([12, 20, 15, 24, 30, 18], i);
    const a = pick(i, Math.ceil(d / 2), 4, 3);
    const c = pick(i, 2, 4, 3);
    const m = pick(i, c + 1, 3, 2);
    return q(
      `For events A and B, P(A) = ${a}/${d}, P(B) = ${m}/${d} and P(A and B) = ${c}/${d}. Use the definition of conditional probability. ${FRACTION}`,
      [
        ["P(B | A)", c / a],
        ["P(A | B)", c / m],
        ["P(not B | A)", (a - c) / a],
      ],
      "Write the definition for each probability. The given event goes in the denominator. For the last field, find P(A and not B) first.",
    );
  },
  (i) => {
    const a = 20 * pick(i, 2, 3);
    const n = a + 20 * pick(i, 1, 4, 3);
    const c = pick(i, 7, 23, 9);
    const b = c + pick(i, 3, 11, 4);
    return q(
      `A parking area has ${n} bicycles. ${a} have lights, ${b} have baskets and ${c} have both. Choose one bicycle at random. ${FRACTION}`,
      [
        ["P(lights and basket)", c / n],
        ["P(basket | lights)", c / a],
        ["P(lights | basket)", c / b],
      ],
      "For a conditional probability, the given event is the new total. For the first field, use all the bicycles.",
    );
  },
  (i) => {
    const a = pick(i, 20, 21, 8);
    const g = at([25, 40, 60, 75, 80], i);
    const [x, y] = at(
      [
        ["Rain tomorrow", "rain on both days"],
        ["A late second bus", "two late buses"],
        ["A win in game 2", "a win in both games"],
      ],
      i,
    );
    const first = at(["rain today", "a late first bus", "a win in game 1"], i);
    const p = round((a * g) / 100, 2);
    return q(
      `The probability of ${first} is ${a}%. The probability of ${y} is ${p}%. Event A is “${first}”. Event B is “${x.toLowerCase()}”. Find the percent probability of B given A. Then find the probability in the numerator and in the denominator of the definition.`,
      [
        ["P(B | A), in percent", g],
        ["Percent probability in the numerator", p],
        ["Percent probability in the denominator", a],
      ],
      "In the definition, the numerator is for both events. The denominator is for the given event.",
    );
  },
);

// ---------- 629: restricted sample space ----------

/** A given condition and an event for one card: the text and the counts. */
const CARD_GIVEN: [string, string, number, number][] = [
  ["a face card", "a king", 12, 4],
  ["a red card", "a heart", 26, 13],
  ["a heart", "a face card", 13, 3],
  ["not a face card", "an ace", 40, 4],
  ["a black card", "a queen", 26, 2],
  ["not a heart", "a club", 39, 13],
  ["a number from 2 to 10", "a 4 or a 5", 36, 8],
  ["a king or a queen", "a red card", 8, 4],
  ["not an ace", "a face card", 48, 12],
  ["a spade", "an ace or a king", 13, 2],
];
const WORDS = [
  "PROBABILITY",
  "STATISTICS",
  "ALGEBRA",
  "GEOMETRY",
  "CONDITIONAL",
  "TRIANGLE",
  "INDEPENDENT",
  "OUTCOME",
  "EXPERIMENT",
  "MATHEMATICS",
];
const GIVEN: [string, (n: number, N: number) => boolean][] = [
  ["odd", (n) => n % 2 === 1],
  ["even", (n) => n % 2 === 0],
  ["greater than 6", (n) => n > 6],
  ["a multiple of 3", (n) => n % 3 === 0],
  ["less than 11", (n) => n < 11],
];
const DICE = "Roll a red die and a blue die. Each die has the numbers 1 to 6. Both dice are fair.";
const FACES = range(1, 6);
const ROLLS = FACES.flatMap((r) => FACES.map((b): [number, number] => [r, b]));

const restricted = rotate(
  (i) => {
    const [text, test] = at(GIVEN, i);
    const N = pick(i, 13, 13, 5);
    const d = at([3, 4, 5, 2, 3, 5, 3, 4, 6, 4], i);
    const given = range(1, N).filter((n) => test(n, N));
    return q(
      `Cards have the numbers 1 to ${N}. All the cards are equally likely. You choose one card. Given that the number is ${text}, find the probability that it is a multiple of ${d}. ${FRACTION}`,
      [
        ["Number of cards that agree with the given information", given.length],
        ["Conditional probability", given.filter(isMultiple(d)).length / given.length],
      ],
      "List only the cards that agree with the given information. This list is the new sample space.",
    );
  },
  (i) => {
    const [text, test] = at(
      [
        ["odd", (r: number) => r % 2 === 1],
        ["greater than 4", (r: number) => r > 4],
        ["even", (r: number) => r % 2 === 0],
        ["less than 4", (r: number) => r < 4],
      ] as [string, (r: number) => boolean][],
      i,
    );
    const s = pick(i, 6, 5);
    const given = ROLLS.filter(([r]) => test(r));
    return q(
      `${DICE} Given that the red number is ${text}, find the probability that the sum is ${s}. ${FRACTION}`,
      [
        ["Number of outcomes (red, blue) that agree with the given information", given.length],
        ["Conditional probability", given.filter(([r, b]) => r + b === s).length / given.length],
      ],
      "Keep only the outcomes with an allowed red number. The blue number can still be any of the six numbers.",
    );
  },
  (i) => {
    const r = pick(i, 3, 6, 5);
    const b = pick(i, 5, 7, 3);
    const blue = i % 3 !== 0;
    const next = i % 2 === 0;
    const left = (blue === next ? -1 : 0) + (next ? b : r);
    return q(
      `A bag has ${r} red marbles and ${b} blue marbles. You take a ${blue ? "blue" : "red"} marble and keep it. Then you take another marble at random. Find the probability that the second marble is ${next ? "blue" : "red"}. ${FRACTION}`,
      [
        ["Number of marbles in the bag before the second draw", r + b - 1],
        [`P(the second marble is ${next ? "blue" : "red"})`, left / (r + b - 1)],
      ],
      "The first draw changes the bag. Count the marbles that remain, in total and for the color.",
    );
  },
  (i) => {
    const [given, event, n, k] = at(CARD_GIVEN, i);
    return q(
      `${DECK} You choose one card at random. Given that the card is ${given}, find the probability that it is ${event}. ${FRACTION}`,
      [
        ["Number of cards that agree with the given information", n],
        ["Conditional probability", k / n],
      ],
      "Use only the cards that agree with the given information as the new sample space.",
    );
  },
  (i) => {
    const word = at(WORDS, i);
    const vowels = word.split("").filter((c) => "AEIOU".includes(c));
    const others = word.split("").filter((c) => !"AEIOU".includes(c));
    const group = i % 2 ? others : vowels;
    const letter = i % 2 ? others[others.length - 1] : vowels[0];
    return q(
      `Each letter of the word ${word} is on one tile. You choose one tile at random. Given that the letter is ${i % 2 ? "not a vowel" : "a vowel"}, find the probability that it is ${letter}. The vowels are A, E, I, O and U. ${FRACTION}`,
      [
        ["Number of tiles that agree with the given information", group.length],
        ["Conditional probability", group.filter((c) => c === letter).length / group.length],
      ],
      "Write only the letters that agree with the given information. Write a letter again each time that it occurs.",
    );
  },
  (i) => {
    const n = 3 + (i % 2);
    const k = 1 + (Math.floor(i / 6) % 2);
    const m = Math.min(n, k + (Math.floor(i / 2) % 3));
    const heads = range(0, 2 ** n - 1).map(
      (x) =>
        x
          .toString(2)
          .split("")
          .filter((c) => c === "1").length,
    );
    const given = heads.filter((h) => h >= k);
    const what = (h: number) => (h === 1 ? "1 head" : `${h} heads`);
    return q(
      `You toss a fair coin ${n} times and write the results in order. Given that there ${k === 1 ? "is" : "are"} at least ${what(k)}, find the probability of exactly ${what(m)}. ${FRACTION}`,
      [
        ["Number of outcomes that agree with the given information", given.length],
        ["Conditional probability", given.filter((h) => h === m).length / given.length],
      ],
      "List the possible outcomes in order, such as HHT. Remove the outcomes that do not agree with the given information.",
    );
  },
);

// ---------- 630: independence ----------

const VERDICTS = [
  "Independent",
  "Dependent: B is more likely when A occurs",
  "Dependent: B is less likely when A occurs",
];
/** Compares P(B | A) with P(B): equal, larger or smaller. */
const verdict = (given: number, plain: number) =>
  oneOf(
    "Conclusion",
    VERDICTS[Math.abs(given - plain) < 1e-9 ? 0 : given > plain ? 1 : 2],
    VERDICTS,
  );
const COMPARE =
  "Find P(B | A) with only the outcomes of A. Then find P(B) with all the outcomes. Compare the two numbers.";

const independence = rotate(
  (i) => {
    const [x, y] = at(
      [
        [2, 5],
        [3, 4],
        [2, 3],
        [3, 5],
        [1, 4],
      ],
      i,
    );
    const lit = 2 * pick(i, 2, 3);
    const total = lit + 2 * pick(i, 1, 4, 3);
    const [N, A, B] = [y * total, y * lit, x * total];
    const C = x * lit + [0, 1, -1][i % 3] * pick(i, 1, 2);
    return q(
      `A school has ${N} bicycles. ${A} have lights, ${B} have baskets and ${C} have both. Choose one bicycle at random. Event A is “the bicycle has lights”. Event B is “the bicycle has a basket”. ${FRACTION}`,
      [["P(B | A)", C / A], ["P(B)", B / N], verdict(C / A, B / N)],
      COMPARE,
    );
  },
  (i) => {
    const a = 10 * pick(i, 3, 5, 2);
    const b = 10 * pick(i, 2, 4, 3);
    const c = (a * b) / 100 + [1, 0, -1][i % 3] * pick(i, 2, 3);
    return q(
      `For events A and B, P(A) = ${a / 100}, P(B) = ${b / 100} and P(A and B) = ${c / 100}. Decide if A and B are independent. ${FRACTION}`,
      [["P(B | A)", c / a], verdict(c / a, b / 100)],
      "Use the definition of conditional probability to find P(B | A). Then compare it with P(B).",
    );
  },
  (i) => {
    const [x, y, k, m] = at(
      [
        [4, 8, 3, 6],
        [6, 4, 3, 7],
        [3, 5, 9, 3],
        [6, 9, 4, 6],
        [8, 5, 6, 5],
        [2, 9, 7, 6],
        [5, 10, 4, 8],
        [9, 6, 4, 5],
        [4, 6, 10, 4],
        [10, 5, 6, 3],
      ],
      i,
    );
    const n = x + y + k + m;
    return q(
      `Of ${n} students, ${y} play only a sport, ${x} play a sport and also sing, ${k} only sing and ${m} do neither. Choose one student at random. Event A is “the student plays a sport”. Event B is “the student sings”. ${FRACTION}`,
      [["P(B | A)", x / (x + y)], ["P(B)", (x + k) / n], verdict(x / (x + y), (x + k) / n)],
      `The word “only” excludes the students who do both. Find the total for A and the total for B. ${COMPARE}`,
    );
  },
  (i) => {
    const a = 10 * pick(i, 2, 6, 5);
    const b = 5 * pick(i, 3, 10, 3);
    const c = (a * b) / 100;
    return q(
      `At a school, ${a}% of the students take accounting. ${c}% take both accounting and Spanish. The two events are independent. Find the percent of all students who take Spanish. Then find the percent of the accounting students who take Spanish.`,
      [
        ["Percent of all students who take Spanish", b],
        ["Percent of the accounting students who take Spanish", b],
        ["Percent of all students who take accounting, but not Spanish", a - c],
      ],
      "Find the conditional probability of Spanish given accounting. What does independence tell you about this number?",
    );
  },
  (i) => {
    const [x, y] = at(
      [
        [1, 4],
        [2, 5],
        [1, 3],
        [3, 4],
        [3, 5],
      ],
      i,
    );
    const a = y * pick(i, 4, 5, 3);
    const n = a + y * pick(i, 3, 6, 5);
    const b = (n * x) / y;
    const c = (a * x) / y;
    const real = c + [-1, 1, 0][i % 3] * pick(i, 1, 2);
    return q(
      `A clinic asks ${n} people about sleep. ${a} people exercise. ${b} people sleep well. Event A is “the person exercises”. Event B is “the person sleeps well”. First, find the number of people in both events that makes A and B independent. The real number of people in both events is ${real}. Then state the conclusion for the real data.`,
      [["Number in both events that makes A and B independent", c], verdict(real / a, b / n)],
      "For independent events, the fraction of B in event A is the same as the fraction of B in the full group.",
    );
  },
  (i) => {
    const N = at([12, 10, 6, 15, 20, 12, 18, 24, 16, 10], i);
    const cut = at([8, 5, 4, 9, 14, 4, 6, 8, 8, 6], i);
    const k = at([2, 3, 2, 2, 5, 3, 3, 4, 2, 4], i);
    const all = range(1, N);
    const A = all.filter(isMultiple(k));
    const over = i % 2 === 1;
    const test = (v: number) => (over ? v > cut : v <= cut);
    const given = A.filter(test).length / A.length;
    const plain = all.filter(test).length / N;
    return q(
      `A spinner has ${N} equal sectors with the numbers 1 to ${N}. Spin it one time. Event A is “the number is a multiple of ${k}”. Event B is “the number is ${over ? `greater than ${cut}` : `at most ${cut}`}”. ${FRACTION}`,
      [["P(B | A)", given], ["P(B)", plain], verdict(given, plain)],
      COMPARE,
    );
  },
);

export const b48: SkillQuestions[] = [
  {
    id: "math.us-hs.skill.identify-solids-formed-by-rotating-two-dimensional-shapes-ab",
    make: rotate(...only(revolution, 8, 0, 1, 2, 3, 4, 5, 6)),
  },
  {
    id: "math.us-hs.skill.find-volumes-of-composite-solids-and-solve-real-world-volume",
    make: compositePrisms,
  },
  { id: "math.us-hs.skill.find-volumes-of-prisms-and-pyramids", make: prismPyramid },
  {
    id: "math.us-hs.skill.find-volumes-of-composite-solids-involving-cylinders-cones-a",
    make: roundComposites,
  },
  { id: "math.us-hs.skill.find-volumes-of-cylinders-cones-and-spheres", make: roundSolids },
  {
    id: "math.us-hs.skill.find-missing-areas-given-similar-figures-find-scale-factors",
    make: similarAreas,
  },
  {
    id: "math.us-hs.skill.find-volumes-of-similar-solids-and-apply-similarity-to-real",
    make: similarSolids,
  },
  {
    id: "math.us-hs.skill.find-population-density-and-mass-density-solve-real-world-de",
    make: rotate(...only(density, 8, 2, 3, 6, 7)),
  },
  {
    id: "math.us-hs.skill.find-and-use-population-density",
    make: rotate(...only(density, 8, 0, 1, 4, 5)),
  },
  {
    id: "math.us-hs.skill.apply-the-fundamental-counting-principle-to-determine-the-nu",
    make: counting,
  },
  {
    id: "math.us-hs.skill.find-geometric-probability-from-lengths-and-areas",
    make: rotate(...only(geometric, 8, 0, 1, 2, 6)),
  },
  {
    id: "math.us-hs.skill.find-geometric-probability-from-areas-and-sectors",
    make: rotate(...only(geometric, 8, 3, 4, 5, 7)),
  },
  { id: "math.us-hs.skill.compute-combinations-and-interpret-ncr-in-context", make: combinations },
  { id: "math.us-hs.skill.compute-permutations-and-interpret-npr-in-context", make: permutations },
  {
    id: "math.us-hs.skill.use-combinations-and-permutations-to-solve-real-world-select",
    make: selection,
  },
  {
    id: "math.us-hs.skill.apply-expected-value-to-real-world-decisions-such-as-insuran",
    make: decisions,
  },
  {
    id: "math.us-hs.skill.find-probability-of-a-union-using-the-addition-rule",
    make: overlapRule,
  },
  {
    id: "math.us-hs.skill.find-the-probability-of-a-union-of-mutually-exclusive-events",
    make: exclusiveRule,
  },
  { id: "math.us-hs.skill.source-objective-1-8", make: conditional },
  { id: "math.us-hs.skill.source-objective-2-8", make: restricted },
  { id: "math.us-hs.skill.source-objective-3-8", make: independence },
];
