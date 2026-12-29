import { choice, q, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Point = [x: number, y: number];

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
/** A fixed sequence of numbers for one question. The same i and salt always give the same numbers. */
const dice = (i: number, salt: number) => {
  let state = Math.imul(i + 1, 0x9e3779b1) ^ Math.imul(salt, 0x85ebca6b);
  const next = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (low: number, high: number) => low + Math.floor(next() * (high - low + 1));
  const pick = <T>(list: readonly T[]): T => list[int(0, list.length - 1)];
  const shuffle = <T>(list: readonly T[]): T[] => {
    const copy = [...list];
    for (let k = copy.length - 1; k > 0; k -= 1) {
      const j = int(0, k);
      [copy[k], copy[j]] = [copy[j], copy[k]];
    }
    return copy;
  };
  /** An integer from −size to size that is not 0. */
  const signed = (size: number, least = 1) => int(least, size) * pick([-1, 1]);
  return { int, pick, shuffle, signed };
};
type Dice = ReturnType<typeof dice>;

const num = (x: number) => String(x === 0 ? 0 : x).replace("-", "−");
const pt = ([x, y]: Point) => `(${num(x)}, ${num(y)})`;
const vec = ([x, y]: Point) => `⟨${num(x)}, ${num(y)}⟩`;
/** A linear expression such as 3x − 2. */
const line = (a: number, b: number, name = "x") =>
  `${a === 1 ? "" : num(a)}${name}${b === 0 ? "" : ` ${b < 0 ? "−" : "+"} ${Math.abs(b)}`}`;
const same = (p: Point, s: Point) => p[0] === s[0] && p[1] === s[1];

// ---------- Rigid motions ----------

type Motion = { text: string; go: (p: Point) => Point };
const LINEAR = {
  x: { text: "reflect in the x-axis", go: ([x, y]: Point): Point => [x, -y] },
  y: { text: "reflect in the y-axis", go: ([x, y]: Point): Point => [-x, y] },
  up: { text: "reflect in the line y = x", go: ([x, y]: Point): Point => [y, x] },
  down: { text: "reflect in the line y = −x", go: ([x, y]: Point): Point => [-y, -x] },
  r90: {
    text: "rotate 90° counterclockwise about the origin",
    go: ([x, y]: Point): Point => [-y, x],
  },
  r180: { text: "rotate 180° about the origin", go: ([x, y]: Point): Point => [-x, -y] },
  r270: {
    text: "rotate 270° counterclockwise about the origin",
    go: ([x, y]: Point): Point => [y, -x],
  },
  c90: { text: "rotate 90° clockwise about the origin", go: ([x, y]: Point): Point => [y, -x] },
} satisfies Record<string, Motion>;
const slide = (v: Point): Motion => ({
  text: `translate along ${vec(v)}`,
  go: ([x, y]) => [x + v[0], y + v[1]],
});
const flipX = (k: number): Motion => ({
  text: `reflect in the line x = ${num(k)}`,
  go: ([x, y]) => [2 * k - x, y],
});
const flipY = (k: number): Motion => ({
  text: `reflect in the line y = ${num(k)}`,
  go: ([x, y]) => [x, 2 * k - y],
});
const run = (motions: Motion[], p: Point) => motions.reduce<Point>((s, m) => m.go(s), p);
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** The motions as numbered sentences. */
const steps = (motions: Motion[]) =>
  motions.map((m, k) => `Motion ${k + 1}: ${cap(m.text)}.`).join(" ");
const xy = (name: string, p: Point): Field[] => [
  [`${name}: x-coordinate`, p[0]],
  [`${name}: y-coordinate`, p[1]],
];

/** Three points that make a triangle without equal sides. */
const triangle = (d: Dice, size = 6): [Point, Point, Point] => {
  for (;;) {
    const [a, b, c] = [0, 1, 2].map((): Point => [d.int(-size, size), d.int(-size, size)]);
    const length = (p: Point, s: Point) => (p[0] - s[0]) ** 2 + (p[1] - s[1]) ** 2;
    const sides = [length(a, b), length(b, c), length(c, a)];
    const area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
    if (area >= 6 && new Set(sides).size === 3) return [a, b, c];
  }
};
const TRIANGLES = ["ABC", "DEF", "JKL", "MNP", "RST", "UVW", "XYZ", "FGH", "PQR", "KLM"];
/** Names of two figures without a common letter. */
const twoNames = (d: Dice) => {
  const first = d.pick(TRIANGLES);
  const second = d.pick(TRIANGLES.filter((s) => ![...s].some((c) => first.includes(c))));
  return [first, second];
};
const list = (name: string, points: Point[]) =>
  points.map((p, k) => `${name[k]}${pt(p)}`).join(", ");

// ---------- 487: congruence by rigid motions ----------

const RIGHT = "Congruent";
const congruence = rotate(
  (i) => {
    const d = dice(i, 1);
    const kinds = [LINEAR.x, LINEAR.r90, LINEAR.y, LINEAR.r270, LINEAR.r180, LINEAR.up];
    const first = at(kinds, i);
    const v: Point = [d.signed(6), d.signed(6)];
    const [s, t] = twoNames(d);
    const pre = triangle(d, 5);
    return q(
      `△${s} has vertices ${list(s, pre)}. △${t} has vertices ${list(
        t,
        pre.map((p) => run([first, slide(v)], p)),
      )}. The triangles are congruent, because one motion from the list and then one translation map △${s} onto △${t}. ${s[0]} maps to ${t[0]}, ${s[1]} maps to ${t[1]} and ${s[2]} maps to ${t[2]}. Find the two motions.`,
      [
        ["Motion 1", cap(first.text), kinds.map((m) => cap(m.text)).sort()],
        ["Motion 2: horizontal component of the translation", v[0]],
        ["Motion 2: vertical component of the translation", v[1]],
      ],
      "Compare the direction of each side of the first triangle with the matching side of the second triangle. A translation does not change a direction.",
    );
  },
  (i) => {
    const d = dice(i, 2);
    const [s, t] = twoNames(d);
    const [a, b] = [d.int(2, 5), d.int(6, 9)];
    const kind = i % 3;
    const more = d.pick([1, 2, 3]);
    const corner: Point = [d.int(-5, 2), d.int(-6, 0)];
    const pre: Point[] = [[corner[0] + a, corner[1]], corner, [corner[0], corner[1] + b]];
    const [a2, b2] = [kind === 1 ? a + more : a, kind === 2 ? b + more : b];
    const turn = d.pick([LINEAR.x, LINEAR.y, LINEAR.r90, LINEAR.r180, LINEAR.r270]);
    const move = slide([d.int(-4, 4), d.int(-4, 4)]);
    const image = [
      [a2, 0],
      [0, 0],
      [0, b2],
    ].map((p) => run([turn, move], p as Point));
    const [one, two] = [`${s[0]}${s[1]} and ${t[0]}${t[1]}`, `${s[1]}${s[2]} and ${t[1]}${t[2]}`];
    return q(
      `△${s} has vertices ${list(s, pre)}. △${t} has vertices ${list(t, image)}. Each triangle has a right angle at its second vertex. The legs are horizontal or vertical. Decide if a sequence of rigid motions maps ${s[0]} to ${t[0]}, ${s[1]} to ${t[1]} and ${s[2]} to ${t[2]}.`,
      [
        [`Length ${s[0]}${s[1]}`, a],
        [`Length ${t[0]}${t[1]}`, a2],
        [`Length ${s[1]}${s[2]}`, b],
        [`Length ${t[1]}${t[2]}`, b2],
        [
          "Decision",
          [
            "Such a sequence exists",
            `No such sequence: ${one} have different lengths`,
            `No such sequence: ${two} have different lengths`,
          ][kind],
          [
            "Such a sequence exists",
            `No such sequence: ${one} have different lengths`,
            `No such sequence: ${two} have different lengths`,
          ],
        ],
      ],
      "Count the units along each leg. A rigid motion keeps each length and each angle.",
    );
  },
  (i) => {
    const d = dice(i, 3);
    const k = d.pick([2, 3, 4]);
    const side = 12 * d.int(1, 5);
    const angle = 5 * d.int(5, 26);
    const rigid = d.shuffle([
      `Reflect it in the line x = ${num(d.signed(5))}`,
      `Rotate it ${d.pick([90, 180, 270])}° about the origin`,
      `Translate it along ${vec([d.signed(7), d.signed(7)])}`,
      `Rotate it ${10 * d.int(2, 8)}° clockwise about one vertex`,
    ]);
    const grow = `Multiply each distance from the origin by ${k}`;
    const shrink = `Divide each distance from the origin by ${k}`;
    const kind = i % 4;
    const parts = [
      [rigid[0], grow, rigid[1]],
      [rigid[0], rigid[1], rigid[2]],
      [rigid[0], shrink, rigid[1]],
      [grow, rigid[0], shrink],
    ][kind];
    const factor = [k, 1, 1 / k, 1][kind];
    const options = [
      `${RIGHT}: each length and each angle is the same as before`,
      "Not congruent: the lengths are different",
      "Not congruent: the angles are different",
    ];
    return q(
      `A drawing program moves a triangle in three steps. ${parts
        .map((s, j) => `Step ${j + 1}: ${s}.`)
        .join(
          " ",
        )} In the first triangle, side AB is ${side} mm long and ∠B measures ${angle}°. The last image is △A′B′C′. A change of all distances from the origin by one factor keeps the angles. Find its measures. Then decide if △A′B′C′ is congruent to △ABC.`,
      [
        ["Length of A′B′ (mm)", side * factor],
        ["Measure of ∠B′ (degrees)", angle],
        ["Decision", options[factor === 1 ? 0 : 1], options],
      ],
      "Find the steps that are rigid motions. Follow the length of one side through each other step.",
    );
  },
  (i) => {
    const d = dice(i, 4);
    const first = at([LINEAR.r90, LINEAR.y, LINEAR.r180, LINEAR.x, LINEAR.c90, LINEAR.down], i);
    const v: Point = [d.signed(7), d.signed(7)];
    const [s, t] = twoNames(d);
    const pre = triangle(d, 5);
    const image = pre.map((p) => run([first, slide(v)], p));
    return q(
      `△${s} ≅ △${t}. △${s} has vertices ${list(s, pre)}. Two rigid motions map △${s} onto △${t}: first ${first.text}, then translate. The image of ${s[0]} is ${t[0]}${pt(image[0])}. Find the translation vector. Then find vertices ${t[1]} and ${t[2]}. Give ${t[1]} as x and y, and only the x-coordinate of ${t[2]}.`,
      [
        ["Horizontal component of the vector", v[0]],
        ["Vertical component of the vector", v[1]],
        ...xy(t[1], image[1]),
        [`${t[2]}: x-coordinate`, image[2][0]],
      ],
      `Do the first motion on ${s[0]}. Then find the change from this point to ${t[0]}.`,
    );
  },
);

// ---------- 488: order of two motions ----------

const YES = "Yes, the two final points are different";
const NO = "No, the two final points are the same";
const ORDER_PAIRS: ((d: Dice) => [Motion, Motion])[] = [
  (d) => [slide([0, d.signed(7)]), LINEAR.x],
  () => [LINEAR.x, LINEAR.y],
  () => [LINEAR.up, LINEAR.x],
  (d) => [slide([d.signed(7), 0]), LINEAR.x],
  (d) => [LINEAR.r90, slide([d.signed(6), d.signed(6)])],
  () => [LINEAR.y, LINEAR.r180],
  (d) => [LINEAR.y, slide([d.signed(6), d.signed(6)])],
  (d) => [slide([d.signed(5), d.signed(5)]), slide([d.signed(8), d.signed(8)])],
  () => [LINEAR.y, LINEAR.c90],
  (d) => [slide([0, d.signed(8)]), LINEAR.y],
  (d) => [flipX(d.signed(3)), LINEAR.r180],
  () => [LINEAR.r270, LINEAR.r180],
  (d) => [flipX(d.signed(4)), flipY(d.signed(4))],
  (d) => [flipX(d.int(1, 3)), flipX(d.int(-4, -1))],
  () => [LINEAR.down, LINEAR.up],
];
/** An image rule such as (−x + 3, y − 2). */
const ruleText = (parts: [string, string]) => `(${parts[0]} + p, ${parts[1]} + q)`;
const RULES: [Motion, [string, string]][] = [
  [LINEAR.x, ["x", "−y"]],
  [LINEAR.y, ["−x", "y"]],
  [LINEAR.r180, ["−x", "−y"]],
  [LINEAR.up, ["y", "x"]],
  [LINEAR.r90, ["−y", "x"]],
];
const orderMatters = rotate(
  (i) => {
    const d = dice(i, 5);
    const [a, b] = at(ORDER_PAIRS, i)(d);
    let p: Point = [2, 5];
    for (let k = 0; k < 50; k += 1) {
      p = [d.signed(7), d.signed(7)];
      const probe: Point = [13.3, 29.1];
      const always = same(
        run([a, b], probe).map((x) => Math.round(x * 100)) as Point,
        run([b, a], probe).map((x) => Math.round(x * 100)) as Point,
      );
      if (Math.abs(p[0]) !== Math.abs(p[1]) && same(run([a, b], p), run([b, a], p)) === always)
        break;
    }
    const [one, two] = [run([a, b], p), run([b, a], p)];
    return q(
      `Motion A: ${a.text}. Motion B: ${b.text}. Start each time at P${pt(p)}. Do A first and then B. Then start again at P and do B first and then A. Compare the two final points.`,
      [
        ...xy("A first, then B", one),
        ...xy("B first, then A", two),
        ["Does the order change the final point?", same(one, two) ? NO : YES, [NO, YES]],
      ],
      "Find the first image. Use this image as the start of the second motion.",
    );
  },
  (i) => {
    const d = dice(i, 6);
    const [turn, parts] = at(RULES, i);
    const size = d.signed(8);
    // A translation along the mirror line gives the same image in each order.
    const along = i % 2 === 1 && ([[size, 0], [0, size], null, [size, size], null][i % 5] as Point);
    const w: Point = along || [size, d.signed(8)];
    const moved = turn.go(w);
    const always = same(moved, w);
    return q(
      `Use a general point (x, y). Order 1: ${turn.text}, then translate along ${vec(w)}. Order 2: translate along ${vec(w)}, then ${turn.text}. Each final image has the form ${ruleText(parts)}. Find p and q for each order. A negative number shows a subtraction.`,
      [
        ["Order 1: p", w[0]],
        ["Order 1: q", w[1]],
        ["Order 2: p", moved[0]],
        ["Order 2: q", moved[1]],
        [
          "Compare the two orders",
          always ? "Same image for each point" : "Different images for each point",
          ["Different images for each point", "Same image for each point"],
        ],
      ],
      "For order 2, write the point after the translation. Then apply the second motion to the two complete coordinates.",
    );
  },
  (i) => {
    const d = dice(i, 7);
    const turn = at([LINEAR.y, LINEAR.r90, LINEAR.x, LINEAR.r180, LINEAR.up, LINEAR.c90], i);
    let v: Point;
    do v = [d.signed(6), d.signed(6)];
    while (same(turn.go(v), v));
    const p: Point = [d.signed(6), d.signed(6)];
    const one = run([turn, slide(v)], p);
    const two = run([slide(v), turn], p);
    return q(
      `Vertex K${pt(p)} of a figure moves in two ways. Way 1: ${turn.text}, then translate along ${vec(v)}. Way 2: translate along ${vec(v)}, then ${turn.text}. Find the final image of K for way 1. Then find the translation vector from the way 1 image to the way 2 image.`,
      [
        ...xy("Way 1 image", one),
        ["Vector to the way 2 image: horizontal component", two[0] - one[0]],
        ["Vector to the way 2 image: vertical component", two[1] - one[1]],
      ],
      "Find both final images. Then subtract the way 1 coordinates from the way 2 coordinates.",
    );
  },
  (i) => {
    const d = dice(i, 8);
    const vertical = i % 2 === 0;
    const k = d.signed(5);
    const mirror = vertical ? flipX(k) : flipY(k);
    const s = d.signed(8, 2);
    const along = vertical ? slide([0, s]) : slide([s, 0]);
    const across = vertical ? slide([s, 0]) : slide([0, s]);
    const third = d.pick([slide([s, s]), slide([s, -s])]);
    const p: Point = [d.signed(7), d.signed(7)];
    const axis = vertical ? 0 : 1;
    const name = vertical ? "x" : "y";
    return q(
      `Motion M is: ${mirror.text}. You combine M with one translation. For one of the three translations, the order of the two motions does not change the image of any point. Choose this translation. Then combine M with the translation along ${across.text.slice(16)} in each order. Start at Q${pt(p)}.`,
      [
        choice(
          "Translation for which the order does not matter",
          cap(along.text),
          cap(across.text),
          cap(third.text),
        ),
        [`M first: final ${name}-coordinate`, run([mirror, across], p)[axis]],
        [`Translation first: final ${name}-coordinate`, run([across, mirror], p)[axis]],
      ],
      "Think about a motion along the mirror line and a motion across it. Which motion changes the distance to the line?",
    );
  },
);

// ---------- 489: compositions ----------

const GLIDE = "They agree with the definition";
const CROSS = "They do not agree: the vector is not parallel to the line";
const TURN = "They do not agree: the second motion is a rotation";
const composition = rotate(
  (i) => {
    const d = dice(i, 9);
    const s = d.signed(7, 2);
    const k = d.signed(4);
    const [v, mirror] = at<[Point, Motion]>(
      [
        [[s, 0], flipY(k)],
        [[0, s], LINEAR.y],
        [[s, s], LINEAR.up],
        [[s, 0], LINEAR.x],
        [[0, s], flipX(k)],
        [[s, -s], LINEAR.down],
      ],
      i,
    );
    const [a, b, c] = triangle(d);
    const all = [slide(v), mirror];
    return q(
      `Graph △ABC with A${pt(a)}, B${pt(b)} and C${pt(c)}. Then graph its image after a glide reflection: translate along ${vec(v)}, then ${mirror.text}. Give the final images A″ and C″ from your graph.`,
      [...xy("A″", run(all, a)), ...xy("C″", run(all, c))],
      "Move each vertex along the vector first. Then find the point on the opposite side of the line at the same distance.",
    );
  },
  (i) => {
    const d = dice(i, 10);
    const all = [
      at([LINEAR.x, LINEAR.y, LINEAR.up, flipX(d.signed(3)), flipY(d.signed(3))], i),
      at([LINEAR.r90, LINEAR.r180, LINEAR.r270, LINEAR.c90], i),
    ];
    if (i % 3 === 2) all.reverse();
    const [a, b] = triangle(d);
    return q(
      `Segment FG has endpoints F${pt(a)} and G${pt(b)}. ${steps(all)} Do the motions in this order. Graph the segment and its final image. Give the endpoints of the image.`,
      [...xy("F″", run(all, a)), ...xy("G″", run(all, b))],
      "Write the image of each endpoint after motion 1. Then use these images for motion 2.",
    );
  },
  (i) => {
    const d = dice(i, 11);
    const s = d.signed(6, 2);
    const kind = i % 3;
    // [not parallel, parallel, rotation]. Each kind uses horizontal and vertical lines.
    const cases: [Point, Motion][][] = [
      [
        [[d.signed(6), d.signed(6)], LINEAR.x],
        [[s, 0], flipX(d.signed(4))],
        [[d.signed(6), d.signed(6)], LINEAR.y],
      ],
      [
        [[s, 0], flipY(d.signed(4))],
        [[0, s], LINEAR.y],
        [[s, 0], LINEAR.x],
        [[0, s], flipX(d.signed(4))],
      ],
      [
        [[s, 0], LINEAR.r90],
        [[0, s], LINEAR.r180],
        [[s, 0], LINEAR.r270],
      ],
    ];
    const [v, second] = at(cases[kind], Math.floor(i / 3));
    const [a, b] = triangle(d);
    const all = [slide(v), second];
    return q(
      `Segment ST has endpoints S${pt(a)} and T${pt(b)}. Translate it along ${vec(v)}, then ${second.text}. Find the final endpoints. Then compare the two motions, as given, with the definition of a glide reflection.`,
      [
        ...xy("S″", run(all, a)),
        ...xy("T″", run(all, b)),
        [
          "Definition of a glide reflection",
          [CROSS, GLIDE, TURN][kind],
          [CROSS, GLIDE, TURN].sort(),
        ],
      ],
      "Do the translation first. A glide reflection has a mirror line that is parallel to the vector.",
    );
  },
  (i) => {
    const d = dice(i, 12);
    const all = [
      slide([d.signed(6), d.signed(6)]),
      at([flipY(d.signed(3)), flipX(d.signed(3)), LINEAR.x, LINEAR.y], i),
      at([LINEAR.r90, LINEAR.r270, LINEAR.r180], i),
    ];
    if (i % 2) [all[0], all[2]] = [all[2], all[0]];
    const [a, b, c] = triangle(d);
    return q(
      `△PQR has vertices P${pt(a)}, Q${pt(b)} and R${pt(c)}. ${steps(all)} Do the three motions in this order. Give the final images of P and Q.`,
      [...xy("Final image of P", run(all, a)), ...xy("Final image of Q", run(all, b))],
      "Make a table with one row for each motion. Use the last row to start the next motion.",
    );
  },
);

// ---------- 490: two reflections as one motion ----------

const KINDS = ["Reflection", "Rotation", "Translation"];
const DIRECTIONS = ["Down", "Left", "Right", "Up"];
const TURNS = ["Clockwise", "Counterclockwise"];
const twoReflections = rotate(
  (i) => {
    const d = dice(i, 13);
    const vertical = i % 2 === 0;
    const a = d.int(-6, 6);
    const b = a + d.signed(7, 2);
    const [first, second] = vertical ? [flipX(a), flipX(b)] : [flipY(a), flipY(b)];
    const [p, s, r] = triangle(d, 5);
    const v = 2 * (b - a);
    return q(
      `△ABC has vertices A${pt(p)}, B${pt(s)} and C${pt(r)}. ${cap(first.text)} and then ${second.text}. Find the final image of A. Then identify the single motion that maps △ABC onto the final image.`,
      [
        ...xy("Final image of A", run([first, second], p)),
        ["Kind of single motion", "Translation", KINDS],
        ["Horizontal component of its vector", vertical ? v : 0],
        ["Vertical component of its vector", vertical ? 0 : v],
      ],
      "Track one vertex through the two reflections. Then check if each vertex moves in the same direction by the same distance.",
    );
  },
  (i) => {
    const d = dice(i, 14);
    const [h, k] = [d.signed(5), d.signed(5)];
    const [first, second, center, angle] = at<[Motion, Motion, Point, number]>(
      [
        [flipX(h), flipY(k), [h, k], 180],
        [LINEAR.x, LINEAR.up, [0, 0], 90],
        [LINEAR.up, LINEAR.x, [0, 0], 270],
        [flipY(k), LINEAR.y, [0, k], 180],
        [LINEAR.y, LINEAR.up, [0, 0], 270],
        [LINEAR.up, LINEAR.y, [0, 0], 90],
        [LINEAR.x, flipX(h), [h, 0], 180],
        [LINEAR.y, LINEAR.down, [0, 0], 90],
      ],
      i,
    );
    const [p, s] = triangle(d, 6);
    return q(
      `Segment JK has endpoints J${pt(p)} and K${pt(s)}. ${cap(first.text)}, then ${second.text}. Identify the single motion that gives the same final image for each point.`,
      [
        ["Kind of single motion", "Rotation", KINDS],
        ["Center: x-coordinate", center[0]],
        ["Center: y-coordinate", center[1]],
        ["Counterclockwise angle, from 0° to 360° (degrees)", angle],
      ],
      "Find the point that is on both mirror lines. This point does not move. Then follow J to see the turn.",
    );
  },
  (i) => {
    const d = dice(i, 15);
    const vertical = d.pick([true, false]);
    const gap = d.int(3, 14) + (i % 2 ? 0.5 : 0);
    const back = i % 4 > 1;
    const way = vertical ? (back ? "left" : "right") : back ? "below" : "above";
    const direction = vertical ? (back ? "Left" : "Right") : back ? "Down" : "Up";
    const second = 2 * d.int(3, 24);
    return q(
      `Lines u and v are ${vertical ? "vertical" : "horizontal"}. Line v is ${gap} cm ${vertical ? `to the ${way} of` : way} line u. A logo is reflected in line u and then in line v. One translation gives the same final image. Then the designer uses two other parallel lines. The two reflections in these lines are the same as one translation of ${second} cm.`,
      [
        ["Distance that the logo moves (cm)", 2 * gap],
        ["Direction that the logo moves", direction, DIRECTIONS],
        ["Distance between the two other lines (cm)", second / 2],
      ],
      "Choose a point on line u. The first reflection does not move it. Find where the second reflection puts it.",
    );
  },
  (i) => {
    const d = dice(i, 16);
    const acute = d.int(11, 88);
    const other = 2 * d.int(10, 44);
    const ccw = i % 2 === 0;
    const away = d.int(2, 15);
    return q(
      `Lines m and n intersect at point P. A ${ccw ? "counterclockwise" : "clockwise"} turn of ${acute}° about P moves line m onto line n. Point A is ${away} cm from P. A is reflected in m and then in n. One rotation gives the same final image. A different pair of intersecting lines gives a rotation of ${other}°.`,
      [
        ["Angle of the rotation for m and n (degrees)", 2 * acute],
        ["Direction of this rotation", TURNS[ccw ? 1 : 0], TURNS],
        ["Distance from P to the final image of A (cm)", away],
        ["Acute angle between the lines of the different pair (degrees)", other / 2],
      ],
      "Choose a point on line m. The first reflection does not move it. Find the angle that the second reflection moves it.",
    );
  },
);

// ---------- 491: preimages ----------

type Undo = { motion: Motion; back: Motion };
const undoSlide = (v: Point): Undo => ({
  motion: slide(v),
  back: slide([-v[0], -v[1]]),
});
const undoTurns: Undo[] = [
  { motion: LINEAR.r90, back: LINEAR.c90 },
  { motion: LINEAR.c90, back: LINEAR.r90 },
];
const preimage = rotate(
  (i) => {
    const d = dice(i, 17);
    const all = [
      at([LINEAR.y, flipY(d.signed(4)), LINEAR.x, LINEAR.up, flipX(d.signed(4))], i),
      slide([d.signed(7), d.signed(7)]),
    ];
    if (i % 3 === 1) all.reverse();
    const p: Point = [d.signed(8), d.signed(8)];
    return q(
      `Point A moves in two motions. ${steps(all)} The final image is A″${pt(run(all, p))}. Find the image after motion 1. Then find the preimage A.`,
      [...xy("A′ (after motion 1)", run([all[0]], p)), ...xy("A (preimage)", p)],
      "Start with the final image. Undo motion 2 first.",
    );
  },
  (i) => {
    const d = dice(i, 18);
    const turn = at([LINEAR.r90, LINEAR.r270, LINEAR.c90, LINEAR.r180], i);
    const all = [turn, slide([d.signed(6), d.signed(6)])];
    if (i % 3 === 2) all.reverse();
    const pre = triangle(d);
    const [one, two] = [pre[0], pre[2]];
    return q(
      `△DEF goes through two motions. ${steps(all)} The final image has vertices ${pre
        .map((p, k) => `${"DEF"[k]}″${pt(run(all, p))}`)
        .join(", ")}. Find vertices D and F of the first triangle.`,
      [...xy("D", one), ...xy("F", two)],
      "Undo the last motion first. To undo a rotation, turn by the same angle in the opposite direction.",
    );
  },
  (i) => {
    const d = dice(i, 19);
    const undo = [undoSlide([d.signed(7), d.signed(7)]), at(undoTurns, i)];
    if (i % 4 > 1) undo.reverse();
    const [a, b] = undo;
    const p: Point = [d.signed(7), d.signed(7)];
    const both = (x: Motion, y: Motion) => `${cap(x.text)}, then ${y.text}`;
    return q(
      `Point K moves in two motions. ${steps([a.motion, b.motion])} The final image is K″${pt(run([a.motion, b.motion], p))}. Choose the sequence that maps each final image back to its preimage. Then find K.`,
      [
        choice(
          "Sequence that maps K″ back to K",
          both(b.back, a.back),
          both(a.back, b.back),
          both(b.motion, a.motion),
          both(b.back, a.motion),
        ),
        ...xy("K", p),
      ],
      "Think of the last motion. You must undo it before you can undo the first motion.",
    );
  },
  (i) => {
    const d = dice(i, 20);
    const all = [
      at([LINEAR.x, LINEAR.r90, LINEAR.y, LINEAR.r270], i),
      slide([d.signed(6), d.signed(6)]),
      at([LINEAR.r180, LINEAR.up, flipX(d.signed(3)), flipY(d.signed(3)), LINEAR.down], i),
    ];
    const p: Point = [d.signed(7), d.signed(7)];
    return q(
      `Point M moves in three motions. ${steps(all)} The final image is M‴${pt(run(all, p))}. Work back to the start. Find the image after motion 1 and the preimage M.`,
      [...xy("M′ (after motion 1)", run([all[0]], p)), ...xy("M (preimage)", p)],
      "Undo motion 3, then motion 2, then motion 1.",
    );
  },
);

// ---------- 492: regular polygons ----------

const NAMES: Record<number, string> = {
  3: "equilateral triangle",
  4: "square",
  5: "regular pentagon",
  6: "regular hexagon",
  8: "regular octagon",
  9: "regular nonagon",
  10: "regular decagon",
  12: "regular dodecagon",
};
const polygon = (n: number) => NAMES[n] ?? `regular ${n}-gon`;
const plural = (n: number) => `${polygon(n)}s`;
const inside = (n: number) => 180 - 360 / n;
const FILLS = ["Yes", "No, a gap remains and the next tile does not fit"];
const POLYGON_HINT =
  "The interior angles of an n-gon have the sum (n − 2) × 180°. The angles of a regular polygon are equal. Compare one angle with 360°.";
const regularTiles = rotate(
  (i) => {
    const n = at([9, 6, 5, 3, 12, 4, 8, 10, 15, 18, 20, 24, 30, 36, 40], i);
    const a = inside(n);
    return q(
      `A company wants to cover a floor edge to edge with copies of one tile. The tile is a ${polygon(n)} with ${n} equal sides. Examine the corners around one point of the floor.`.replace(
        "a equilateral",
        "an equilateral",
      ),
      [
        ["Interior angle of the tile (degrees)", a],
        ["Largest number of tiles that fit around the point without overlap", Math.floor(360 / a)],
        ["Angle that these tiles leave open (degrees)", 360 % a],
        ["Does this tile alone tessellate the plane?", FILLS[360 % a ? 1 : 0], FILLS],
      ],
      POLYGON_HINT,
    );
  },
  (i) => {
    const [good, ...bad] = at(
      [
        [6, 5, 8, 9],
        [3, 9, 10, 12],
        [4, 5, 10, 15],
        [6, 10, 12, 18],
        [4, 8, 9, 20],
        [3, 5, 12, 24],
        [6, 8, 15, 20],
        [3, 8, 18, 30],
        [4, 9, 12, 36],
        [6, 9, 24, 40],
        [4, 5, 18, 45],
        [3, 10, 15, 60],
        [6, 5, 12, 30],
        [3, 8, 9, 40],
        [4, 10, 24, 36],
      ],
      i,
    );
    const other = bad[i % 3];
    return q(
      `Four regular tiles are available: ${[good, ...bad]
        .sort((x, y) => x - y)
        .map((n) => polygon(n))
        .join(
          ", ",
        )}. Only one of them covers the plane alone, edge to edge. Find this tile. Also examine the ${polygon(other)}.`,
      [
        choice("Tile that tessellates alone", polygon(good), ...bad.map(polygon)),
        ["Number of these tiles that meet at each vertex", 360 / inside(good)],
        [`Interior angle of the ${polygon(other)} (degrees)`, inside(other)],
      ],
      POLYGON_HINT,
    );
  },
  (i) => {
    const [n, k] = at(
      [
        [5, 3],
        [8, 3],
        [6, 3],
        [10, 2],
        [9, 3],
        [4, 4],
        [12, 2],
        [5, 4],
        [3, 6],
        [15, 2],
        [10, 3],
        [3, 5],
        [8, 2],
        [12, 3],
        [6, 4],
      ],
      i,
    );
    const sum = k * inside(n);
    const options = [
      "They fill the point exactly",
      "They leave a gap",
      "They overlap, because the sum is too large",
    ];
    return q(
      `A student puts one corner of each of ${k} ${plural(n)} at the same point. The student wants to know if the corners fill all the space around the point.`,
      [
        [`Interior angle of the ${polygon(n)} (degrees)`, inside(n)],
        [`Sum of the ${k} angles at the point (degrees)`, sum],
        ["What do the corners do?", options[sum === 360 ? 0 : sum < 360 ? 1 : 2], options],
      ],
      POLYGON_HINT,
    );
  },
  (i) => {
    const [m, n] = at(
      [
        [6, 8],
        [5, 9],
        [10, 3],
        [3, 6],
        [12, 4],
        [4, 15],
        [8, 20],
        [9, 6],
        [6, 4],
        [18, 5],
        [3, 24],
        [10, 6],
        [4, 3],
        [12, 30],
        [5, 6],
      ],
      i,
    );
    const ok = [m, n].map((s) => 360 % inside(s) === 0);
    const options = ["Only tile 1", "Only tile 2", "Both tiles", "Neither tile"];
    return q(
      `Tile 1 is a ${polygon(m)}. Tile 2 is a ${polygon(n)}. Examine each tile alone. Which tile tessellates the plane?`.replace(
        /a equilateral/g,
        "an equilateral",
      ),
      [
        ["Interior angle of tile 1 (degrees)", inside(m)],
        ["Interior angle of tile 2 (degrees)", inside(n)],
        ["Tile that tessellates alone", options[ok[0] ? (ok[1] ? 2 : 0) : ok[1] ? 1 : 3], options],
      ],
      POLYGON_HINT,
    );
  },
);

// ---------- 493: tessellations from one figure ----------

const RESULTS = [
  "Yes, and translations alone are enough",
  "Yes, but some copies must turn or flip",
  "No tessellation is possible",
];
const RESULT = (figure: string) => `Can copies of ${figure} tessellate the plane?`;
const withArticle = (n: number) => `${n === 3 ? "an" : "a"} ${polygon(n)}`;
const regularResult = (n: number) => RESULTS[n === 3 ? 1 : n === 4 || n === 6 ? 0 : 2];
const figureTiles = rotate(
  (i) => {
    const d = dice(i, 21);
    const kind = i % 3;
    let [a, b, c] = [0, 0, 0];
    // Without a right angle at A for equal sides, and without other equal sides.
    while (a < 25 || a === b || a === c || (b === c && a === 90)) {
      b = d.int(28, 62);
      c = [90 - b, b, b + d.int(8, 20)][kind];
      a = 180 - b - c;
      if (kind === 0 && b === c) a = 0;
    }
    const shapes = [
      "Rectangle",
      "Rhombus without right angles",
      "Parallelogram that is not a rectangle and not a rhombus",
    ];
    return q(
      `Triangle ABC is a tile with ∠B = ${b}° and ∠C = ${c}°. ${kind === 1 ? "Sides AB and AC are equal" : "The three sides have different lengths"}. You rotate a copy 180° about the midpoint of side BC. The tile and the copy make one larger figure. Copies of this larger figure then continue the pattern.`,
      [
        ["Measure of ∠A (degrees)", a],
        ["Angle of the larger figure at B (degrees)", b + c],
        ["Kind of larger figure", shapes[a === 90 ? 0 : kind === 1 ? 1 : 2], shapes],
        [RESULT("triangle ABC"), RESULTS[1], RESULTS],
      ],
      "The angles of a triangle have the sum (3 − 2) × 180°. At B, the copy puts its angle next to ∠B. Find which angle of the triangle moves to B.",
    );
  },
  (i) => {
    const d = dice(i, 22);
    const [w, s, h] = [d.int(4, 9), d.signed(3), d.int(2, 7)];
    const a: Point = [d.int(-6, 2), d.int(-5, 1)];
    const corner: Point = [a[0] + s, a[1] + h];
    const b: Point = [a[0] + w, a[1]];
    return q(
      `A tile is parallelogram ABCD with A${pt(a)}, B${pt(b)}, C${pt([b[0] + s, b[1] + h])} and D${pt(corner)}. The next copy must share side BC with the tile. Side AD of the copy goes on side BC. A second copy must share side DC. Side AB of the second copy goes on side DC. Find the translation vector for each copy.`,
      [
        ["First copy: horizontal component", w],
        ["First copy: vertical component", 0],
        ["Second copy: horizontal component", s],
        ["Second copy: vertical component", h],
        [RESULT("parallelogram ABCD"), RESULTS[0], RESULTS],
      ],
      "For the first copy, find the change from A to B. For the second copy, find the change from A to D.",
    );
  },
  (i) => {
    const n = at([5, 6, 8, 3, 9, 4, 12], i);
    const a = inside(n);
    return q(
      `A puzzle maker has only one kind of piece: ${withArticle(n)}. The pieces must fit edge to edge. The maker can translate, reflect and rotate the pieces.`,
      [
        ["Interior angle of the piece (degrees)", a],
        [
          `Open angle after ${Math.floor(360 / a)} pieces meet at one point (degrees)`,
          360 - Math.floor(360 / a) * a,
        ],
        [RESULT(`the ${polygon(n)}`), regularResult(n), RESULTS],
      ],
      "Find one interior angle of the regular polygon. Then subtract the angles at the point from 360°.",
    );
  },
  (i) => {
    const d = dice(i, 23);
    let angles: number[];
    do {
      const three = [d.int(55, 85), d.int(86, 100), d.int(101, 125)];
      angles = d.shuffle([...three, 360 - three[0] - three[1] - three[2]]);
    } while (
      new Set(angles).size < 4 ||
      Math.min(...angles) < 45 ||
      angles.some((a, k) => a + angles[(k + 1) % 4] === 180)
    );
    const gap = d.int(0, 3);
    const corners = ["A", "B", "C", "D"];
    const placed = corners.filter((_, k) => k !== gap);
    return q(
      `Quadrilateral ABCD is a tile. Its angles are ${corners
        .map((c, k) => (k === (gap + 2) % 4 ? "" : `∠${c} = ${angles[k]}°`))
        .filter(Boolean)
        .join(
          ", ",
        )}. No sides are equal and no sides are parallel. At one point, you put corners ${placed.join(", ")} of three copies. The corner of a fourth copy must fill the open angle.`,
      [
        [`Measure of ∠${corners[(gap + 2) % 4]} (degrees)`, angles[(gap + 2) % 4]],
        ["Open angle for the fourth copy (degrees)", angles[gap]],
        ["Corner of the fourth copy at the point", corners[gap], corners],
        [RESULT("quadrilateral ABCD"), RESULTS[1], RESULTS],
      ],
      "The interior angles of a four-sided polygon have the sum (4 − 2) × 180°. Compare this sum with the angle around a point.",
    );
  },
  (i) => {
    const d = dice(i, 24);
    const a = d.int(95, 125);
    const b = d.int(100, 135);
    const c = 360 - a - b;
    return q(
      `A hexagon tile ABCDEF has three pairs of opposite sides. The sides of each pair are parallel and equal. Opposite angles are equal: ∠A = ∠D, ∠B = ∠E and ∠C = ∠F. ∠A = ${a}° and ∠B = ${b}°. A corner A, a corner B and a corner C of three copies meet at each vertex of the pattern.`,
      [
        ["Measure of ∠C (degrees)", c],
        [RESULT("hexagon ABCDEF"), RESULTS[0], RESULTS],
      ],
      "Use (6 − 2) × 180° for the interior angles. Half of this sum is ∠A + ∠B + ∠C. Then see which side of a copy fits on each opposite side.",
    );
  },
  (i) => {
    const n = at([24, 3, 5, 6, 8, 4, 10], i);
    const k = at([2, 5, 4, 3, 2, 5, 3], i);
    const a = inside(n);
    const options = ["A gap", "An overlap", "An exact fit"];
    return q(
      `An artist cuts many copies of ${withArticle(n)}. The copies must cover a wall edge to edge. The artist puts ${k} corners at one point and looks at the space around the point.`,
      [
        ["Interior angle of the figure (degrees)", a],
        [`Sum of ${k} corners (degrees)`, k * a],
        ["Result at the point", options[k * a < 360 ? 0 : k * a > 360 ? 1 : 2], options],
        [RESULT(`the ${polygon(n)}`), regularResult(n), RESULTS],
      ],
      "Find one interior angle first. Then ask if any whole number of these angles has the sum 360°.",
    );
  },
  (i) => {
    const d = dice(i, 25);
    const base = d.int(50, 80);
    const [short, long] = [d.int(3, 8), d.int(10, 18)];
    return q(
      `An isosceles trapezoid tile has parallel sides of ${short} cm and ${long} cm. Each angle at the ${long} cm side is ${base}°. You rotate a copy 180° about the midpoint of one leg. The tile and the copy make a parallelogram. Copies of this parallelogram continue the pattern.`,
      [
        [`Each angle at the ${short} cm side of the tile (degrees)`, 180 - base],
        ["Length of the long side of the parallelogram (cm)", short + long],
        [RESULT("the trapezoid tile"), RESULTS[1], RESULTS],
      ],
      `Draw the tile and the turned copy. The ${short} cm side of one figure is in line with the ${long} cm side of the other figure.`,
    );
  },
  (i) => {
    const d = dice(i, 26);
    const n = at([6, 3, 4], i);
    const other = at([5, 8, 10, 9, 12, 15, 18], i);
    return q(
      `A company makes ${withArticle(n)} tile with sides of ${d.int(3, 20)} cm. It also makes a ${polygon(other)} tile. The wall must have only copies of the first tile, edge to edge. Find the angles of the two tiles. Then examine the first tile.`,
      [
        ["Interior angle of the first tile (degrees)", inside(n)],
        [`Interior angle of the ${polygon(other)} (degrees)`, inside(other)],
        ["Number of copies of the first tile that meet at each vertex", 360 / inside(n)],
        [RESULT("the first tile"), regularResult(n), RESULTS],
      ],
      "Test 360° first. Then see if each side of the first tile has an opposite side that is parallel and equal.",
    );
  },
  (i) => {
    const [m, n] = at(
      [
        [5, 15],
        [8, 3],
        [9, 6],
        [10, 24],
        [12, 5],
        [15, 4],
        [20, 9],
      ],
      i,
    );
    return q(
      `A designer has many copies of two figures. Figure 1 is ${withArticle(m)}. Figure 2 is ${withArticle(n)}. Each pattern can use only one kind of figure. Find the angle of each figure. Then decide what the designer can do with figure 2.`,
      [
        ["Interior angle of figure 1 (degrees)", inside(m)],
        ["Interior angle of figure 2 (degrees)", inside(n)],
        [RESULT("figure 2"), regularResult(n), RESULTS],
      ],
      "Find one interior angle of each regular polygon. Compare 360° with whole-number multiples of the angle.",
    );
  },
);

// ---------- 494: classification ----------

const REGULAR = "Regular tessellation";
const SEMI = "Semiregular tessellation";
const MIXED = "Tessellation that is not uniform";
const PLAIN = "Uniform tessellation, but not regular and not semiregular";
const NONE = "Not a tessellation";
const CLASSES = [NONE, REGULAR, SEMI, MIXED, PLAIN].sort();
const TILE: Record<number, string> = {
  3: "equilateral triangle",
  4: "square",
  5: "regular pentagon",
  6: "regular hexagon",
  8: "regular octagon",
  9: "regular nonagon",
  10: "regular decagon",
  12: "regular dodecagon",
};
const tiles = (count: number, n: number) => `${count} ${TILE[n]}${count === 1 ? "" : "s"}`;
/** The corners at one vertex, for example [3, 12, 12] as 1 equilateral triangle and 2 regular dodecagons. */
const corners = (shape: number[]) => {
  const kinds = [...new Set(shape)].sort((a, b) => a - b);
  const parts = kinds.map((n) => tiles(shape.filter((s) => s === n).length, n));
  return parts.length === 1
    ? parts[0]
    : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
};
/** The tiles at one vertex in their order. */
const inOrder = (shape: number[]) => shape.map((n) => tiles(1, n)).join(", ");
const angleSum = (shape: number[]) => shape.reduce((s, n) => s + inside(n), 0);
const SEMIS = [
  [4, 8, 8],
  [3, 6, 3, 6],
  [3, 12, 12],
  [3, 4, 6, 4],
  [4, 6, 12],
  [3, 3, 3, 4, 4],
  [3, 3, 3, 3, 6],
];
const MIXES: [number[], number[]][] = [
  [
    [3, 3, 3, 3, 3, 3],
    [3, 3, 4, 3, 4],
  ],
  [
    [3, 12, 12],
    [3, 4, 3, 12],
  ],
  [
    [3, 4, 6, 4],
    [4, 6, 12],
  ],
  [
    [3, 6, 3, 6],
    [3, 3, 6, 6],
  ],
  [
    [3, 3, 4, 3, 4],
    [4, 3, 4, 3, 3],
  ],
  [
    [3, 3, 3, 3, 3, 3],
    [3, 3, 4, 12],
  ],
  [
    [3, 4, 6, 4],
    [3, 4, 4, 6],
  ],
  [
    [3, 4, 6, 4],
    [4, 6, 4, 3],
  ],
  [
    [3, 6, 3, 6],
    [6, 3, 6, 3],
  ],
  [
    [3, 3, 3, 3, 3, 3],
    [3, 3, 3, 3, 6],
  ],
  [
    [3, 6, 3, 6],
    [3, 4, 4, 6],
  ],
  [
    [3, 3, 3, 4, 4],
    [4, 4, 3, 3, 3],
  ],
];
/** Two lists are the same vertex if one list starts at a different tile of the other. */
const sameVertex = (a: number[], b: number[]) =>
  a.length === b.length && a.some((_, k) => b.every((n, j) => n === a[(j + k) % a.length]));
/** The plans of one vertex. Some plans fill a full turn. */
const PLANS = [
  [5, 5, 5],
  [6, 6, 6],
  [4, 4, 5, 5],
  [8, 8, 3],
  [4, 8, 8],
  [10, 10, 4],
  [3, 3, 5, 5],
  [3, 3, 3, 3, 3, 3],
  [8, 8, 5],
  [3, 4, 4, 5],
  [4, 6, 12],
  [9, 9, 4],
];
const CLASS_HINT =
  "Find one interior angle of each regular polygon. Add the angles at each vertex. Then compare the kinds of tiles and the order at each vertex.";
const missingCount = (shape: number[], n: number, known: string) => {
  const count = shape.filter((s) => s === n).length;
  const rest = shape.filter((s) => s !== n);
  return q(
    `An edge-to-edge pattern covers a plane without gaps or overlaps. Each vertex has the same tiles in the same order. The tiles are ${known}. At each vertex there ${rest.length === 1 ? "is" : "are"} ${corners(rest)}. All the other tiles at the vertex are ${TILE[n]}s.`,
    [
      [
        `Angle that ${rest.length === 1 ? "the known tile fills" : "the known tiles fill together"} (degrees)`,
        angleSum(rest),
      ],
      [`Number of ${TILE[n]}s at each vertex`, count],
      ["Classification", SEMI, CLASSES],
    ],
    CLASS_HINT,
  );
};
const classify = rotate(
  (i) => {
    // Every shape of each semiregular pattern can be the missing one.
    const all = SEMIS.flatMap((shape) =>
      [...new Set(shape)].map((n): [number[], number] => [shape, n]),
    );
    const [shape, n] = all[(i * 5) % all.length];
    const known = [...new Set(shape)].sort((a, b) => a - b).map((s) => `${TILE[s]}s`);
    return missingCount(
      shape,
      n,
      known.join(" and ").replace(" and ", known.length > 2 ? ", " : " and "),
    );
  },
  (i) => {
    const [a, b] = at(MIXES, i);
    // If the two vertices have the same tiles, only the order is different.
    const sameTiles = corners(a) === corners(b);
    return q(
      `A mosaic covers a plane without gaps or overlaps. All tiles are regular polygons with equal sides. At the first group of vertices, ${sameTiles ? inOrder(a) : corners(a)} meet${sameTiles ? " in this clockwise order" : ""}. At the second group, which has all the other vertices, ${sameTiles ? inOrder(b) : corners(b)} meet${sameTiles ? " in this clockwise order" : ""}.`,
      [
        ["Angle sum at the first group of vertices (degrees)", angleSum(a)],
        [
          `Angle that one ${TILE[Math.max(...b)]} fills at the second group of vertices (degrees)`,
          inside(Math.max(...b)),
        ],
        ["Number of tiles at the second group of vertices", b.length],
        ["Classification", sameVertex(a, b) ? SEMI : MIXED, CLASSES],
      ],
      CLASS_HINT,
    );
  },
  (i) => {
    const shape = at(PLANS, i);
    const fits = shape.every((n) => n === shape[0]) ? REGULAR : SEMI;
    const sum = angleSum(shape);
    const options = ["A gap", "An overlap", "An exact fit"];
    return q(
      `A student plans a pattern. The plan puts ${corners(shape)} around each vertex, edge to edge and in the same order. All sides are equal. Test the plan.`,
      [
        ["Angle sum at a vertex (degrees)", sum],
        ["Result at the vertex", options[sum < 360 ? 0 : sum > 360 ? 1 : 2], options],
        ["Difference from a full turn (degrees)", Math.abs(360 - sum)],
        ["Classification", sum === 360 ? fits : NONE, CLASSES],
      ],
      CLASS_HINT,
    );
  },
  (i) => {
    const d = dice(i, 27);
    const kind = i % 3;
    if (kind === 0) {
      const a = 49 + 3 * i;
      return q(
        `Copies of one parallelogram cover a plane without gaps or overlaps. The parallelogram has two angles of ${a}° and two other equal angles. At each vertex, two of the smaller angles and two of the larger angles meet in the same order.`,
        [
          ["Larger angle of the parallelogram (degrees)", 180 - a],
          ["Angle sum at each vertex (degrees)", 360],
          ["Classification", PLAIN, CLASSES],
        ],
        "The four corners at a vertex fill a full turn. Then compare the tile with the definition of a regular polygon.",
      );
    }
    if (kind === 1) {
      const [w, h] = [3 + i, d.int(16, 25)];
      return q(
        `Rectangular tiles of ${w} cm by ${h} cm cover a plane in straight rows and columns. There are no gaps and no overlaps. The full sides of adjacent tiles match.`,
        [
          ["Number of tiles that meet at each vertex", 4],
          ["Distance around one tile (cm)", 2 * (w + h)],
          ["Classification", PLAIN, CLASSES],
        ],
        "A regular polygon has equal angles and also equal sides. Check both for the tile. Then compare the vertices.",
      );
    }
    const a = d.int(60, 80);
    const b = d.int(85, 98);
    const c = d.int(100, 105);
    return q(
      `Copies of one quadrilateral cover a plane without gaps or overlaps. At each vertex, the four different corners of the quadrilateral meet in the same order. Three of the angles are ${a}°, ${b}° and ${c}°.`,
      [
        ["Fourth angle of the quadrilateral (degrees)", 360 - a - b - c],
        ["Number of tiles that meet at each vertex", 4],
        ["Classification", PLAIN, CLASSES],
      ],
      "The four corners at a vertex fill a full turn. Then compare the tile with the definition of a regular polygon.",
    );
  },
  (i) => {
    const n = at([6, 3, 4], i);
    const count = 360 / inside(n);
    const side = 2 + i;
    const kind = Math.floor(i / 3) % 2;
    // Half of these seeds give a regular pattern. The others give a complete semiregular vertex.
    if (kind === 0)
      return q(
        `An edge-to-edge pattern covers a plane. All the tiles are congruent. Each tile has ${n} equal sides of ${side} cm and ${n} equal angles.`,
        [
          ["Angle of one tile (degrees)", inside(n)],
          ["Number of tiles that meet at each vertex", count],
          ["Classification", REGULAR, CLASSES],
        ],
        CLASS_HINT,
      );
    const shape = SEMIS[(i * 3 + 1) % SEMIS.length];
    const largest = Math.max(...shape);
    return q(
      `A floor has no gaps and no overlaps. All tiles have sides of ${side} cm. At each vertex, ${corners(shape)} meet in the same order.`,
      [
        [`Angle of one ${TILE[largest]} (degrees)`, inside(largest)],
        [
          `Angle that all the other tiles at a vertex fill together (degrees)`,
          360 - inside(largest) * shape.filter((s) => s === largest).length,
        ],
        ["Classification", SEMI, CLASSES],
      ],
      CLASS_HINT,
    );
  },
);

// ---------- 496: lines of symmetry ----------

/** A figure in words and its number of lines of symmetry. */
const figures = (d: Dice): [string, number][] => {
  const [a, b] = [d.int(4, 9), d.int(10, 15)];
  const n = d.pick([5, 6, 7, 8, 9, 10, 11, 12]);
  return [
    [`rectangle ${a} cm by ${b} cm`, 2],
    [`parallelogram with sides ${a} cm and ${b} cm and no right angles`, 0],
    [`triangle with sides ${b} cm, ${b} cm and ${a} cm`, 1],
    [`triangle with sides ${a} cm, ${a} cm and ${a} cm`, 3],
    [`rhombus with one angle of ${5 * d.int(8, 16)}°`, 2],
    [`square with sides of ${b} cm`, 4],
    [`triangle with sides ${b} cm, ${b + 2} cm and ${b + a} cm`, 0],
    [`kite with sides ${a} cm, ${a} cm, ${b} cm and ${b} cm`, 1],
    [`isosceles trapezoid with parallel sides ${a} cm and ${b} cm`, 1],
    [`regular ${n}-gon`, n],
  ];
};
const FOLD_HINT =
  "Imagine a fold along each possible line: vertical, horizontal and diagonal. The two halves must match exactly.";
const lineSymmetry = rotate(
  (i) => {
    const d = dice(i, 29);
    const three = d.shuffle(figures(d)).slice(0, 3);
    return q(
      `Sketch each figure and draw all its lines of symmetry. Count the lines. Figure 1: ${three[0][0]}. Figure 2: ${three[1][0]}. Figure 3: ${three[2][0]}. Enter 0 if a figure has no line of symmetry.`,
      three.map(([, count], k): Field => [`Lines of symmetry of figure ${k + 1}`, count]),
      FOLD_HINT,
    );
  },
  (i) => {
    const d = dice(i, 30);
    const all = d.shuffle(figures(d));
    const goal = [1, 0, 2, 1, 4, 0, 3, 2][i % 8];
    const right = all.filter(([, c]) => c === goal)[0];
    const wrong = all.filter(([, c]) => c !== goal).slice(0, 3);
    const words = ["no line of symmetry", "exactly 1 line of symmetry"][goal];
    return q(
      `Which figure has ${words ?? `exactly ${goal} lines of symmetry`}? Then count the lines of symmetry of two other figures: ${wrong[0][0]}, and ${wrong[1][0]}.`,
      [
        choice("Figure", cap(right[0]), ...wrong.map(([s]) => cap(s))),
        [`Lines of the ${wrong[0][0]}`, wrong[0][1]],
        [`Lines of the ${wrong[1][0]}`, wrong[1][1]],
      ],
      FOLD_HINT,
    );
  },
  (i) => {
    const d = dice(i, 31);
    const [h, k] = [d.int(-5, 5), d.int(-5, 5)];
    const [a, b] = [d.int(1, 3), d.int(4, 7)];
    const swap = d.pick([true, false]);
    const [p, r] = swap ? [b, a] : [a, b];
    const kind = i % 3;
    if (kind === 2) {
      const upright = d.pick([true, false]);
      const [tip, left, right]: Point[] = upright
        ? [
            [h, k + b + 1],
            [h - a, k],
            [h + a, k],
          ]
        : [
            [h + b + 1, k],
            [h, k + a],
            [h, k - a],
          ];
      const names = d.shuffle([0, 1, 2]);
      const spots = names.map((j) => [tip, left, right][j]);
      const tipName = "PQR"[names.indexOf(0)];
      return q(
        `△PQR has vertices ${list("PQR", spots)}. It has two equal sides, and the third side has a different length. Find its line of symmetry. The line has the equation x = c or y = c.`,
        [
          [
            "Direction of the line",
            upright ? "Vertical" : "Horizontal",
            ["Horizontal", "Vertical"],
          ],
          ["Value of c", upright ? h : k],
          ["Vertex that is on the line", tipName, ["P", "Q", "R"]],
        ],
        "Plot the three vertices. Find the fold that puts two vertices on each other.",
      );
    }
    const loop: Point[] =
      kind === 0
        ? [
            [h - p, k - r],
            [h + p, k - r],
            [h + p, k + r],
            [h - p, k + r],
          ]
        : [
            [h - p, k],
            [h, k - r],
            [h + p, k],
            [h, k + r],
          ];
    const start = d.int(0, 3);
    const spots = loop.map((_, j) => loop[(j + start) % 4]);
    const from = kind === 0 ? d.int(0, 3) : spots.findIndex((s) => s[1] === k);
    const mirror = flipX(h).go(spots[from]);
    const to = spots.findIndex((s) => same(s, mirror));
    return q(
      `Quadrilateral ABCD has vertices ${list("ABCD", spots)}. It has exactly two lines of symmetry. One line is vertical and one line is horizontal. Find both lines. Then find the vertex that matches ${"ABCD"[from]} when you fold along the vertical line.`,
      [
        ["Vertical line x =", h],
        ["Horizontal line y =", k],
        [
          `Vertex that matches ${"ABCD"[from]}`,
          "ABCD"[to],
          [..."ABCD"].filter((c) => c !== "ABCD"[from]),
        ],
      ],
      "Plot the vertices. A line of symmetry is at equal distances from each pair of matching vertices.",
    );
  },
  (i) => {
    const n = at([5, 8, 6, 9, 10, 7, 12, 15, 14, 11, 16, 13, 18, 20, 21], i);
    const even = n % 2 === 0;
    return q(
      `Draw all lines of symmetry of a regular ${n}-gon. Then put the lines in three groups. Group 1: lines through two vertices. Group 2: lines through the midpoints of two sides. Group 3: lines through one vertex and the midpoint of one side. Enter 0 for an empty group.`,
      [
        ["Total number of lines of symmetry", n],
        ["Lines in group 1", even ? n / 2 : 0],
        ["Lines in group 2", even ? n / 2 : 0],
        ["Lines in group 3", even ? 0 : n],
      ],
      "Start a line at one vertex and go through the center. Look at the opposite side of the polygon. Is there a vertex or a side?",
    );
  },
);

// ---------- 498: exterior angles ----------

const exteriorAngle = rotate(
  (i) => {
    const d = dice(i, 32);
    const [a, b] = [d.int(25, 75), d.int(28, 80)];
    return q(
      `In △ABC, side BC is extended through C to point D. ∠A = ${a}° and ∠B = ${b}°. Find the exterior angle at C and the interior angle next to it.`,
      [
        ["Measure of ∠ACD (degrees)", a + b],
        ["Measure of ∠ACB (degrees)", 180 - a - b],
      ],
      "Find the two interior angles that are not next to the exterior angle.",
    );
  },
  (i) => {
    const d = dice(i, 33);
    for (;;) {
      const x = d.int(6, 20);
      const [m, k] = [d.int(4, 7), d.int(1, 3)];
      const [b, c] = [d.signed(12), d.int(3, 20)];
      const fixed = m * x + b - (k * x + c);
      if (fixed >= 25 && fixed <= 80 && m * x + b <= 155 && k * x + c >= 15)
        return q(
          `An exterior angle of a triangle measures (${line(m, b)})°. Its two remote interior angles measure (${line(k, c)})° and ${fixed}°. Find x. Then find the exterior angle and the first remote interior angle.`,
          [
            ["x", x],
            ["Exterior angle (degrees)", m * x + b],
            [`Remote interior angle (${line(k, c)})° (degrees)`, k * x + c],
          ],
          "Write an equation. One side is the exterior angle. The other side uses the two remote interior angles.",
        );
    }
  },
  (i) => {
    const d = dice(i, 34);
    const [one, two] = [d.int(24, 70), d.int(30, 80)];
    const interior = 180 - one - two;
    const next = i % 2 === 0;
    return q(
      next
        ? `The exterior angle at vertex R of △PQR measures ${one + two}°. ∠P = ${one}°. Find ∠Q. Then find the exterior angle at vertex P.`
        : `In △PQR, the interior angle at R measures ${interior}° and ∠Q = ${two}°. Find the exterior angle at R. Then use it to find ∠P.`,
      next
        ? [
            ["Measure of ∠Q (degrees)", two],
            ["Exterior angle at P (degrees)", 180 - one],
          ]
        : [
            ["Exterior angle at R (degrees)", 180 - interior],
            ["Measure of ∠P (degrees)", one],
          ],
      "The exterior angle and the interior angle at the same vertex make a straight line. The exterior angle is the sum of the two remote interior angles.",
    );
  },
  (i) => {
    const d = dice(i, 35);
    for (;;) {
      const x = d.int(7, 25);
      const [m, k] = [d.int(2, 4), d.int(1, 3)];
      const [b, c] = [d.signed(10), d.signed(15)];
      const [one, two] = [m * x + b, k * x + c];
      if (one >= 20 && two >= 20 && one + two <= 160)
        return q(
          `A brace makes an exterior angle of ${one + two}° with a triangular frame. The two remote interior angles measure (${line(m, b)})° and (${line(k, c)})°. Find x and the two remote interior angles.`,
          [
            ["x", x],
            [`Angle (${line(m, b)})° (degrees)`, one],
            [`Angle (${line(k, c)})° (degrees)`, two],
          ],
          "The sum of the two remote interior angles is equal to the exterior angle. Combine like terms.",
        );
    }
  },
  (i) => {
    const d = dice(i, 36);
    const [b, bad, dac] = [d.int(25, 50), d.int(20, 45), d.int(20, 50)];
    return q(
      `Point D is on side BC of △ABC. Side BC is extended through C to point E. ∠B = ${b}°, ∠BAD = ${bad}° and ∠DAC = ${dac}°. ∠ADC is an exterior angle of △ABD. ∠ACE is an exterior angle of △ADC. Find both angles.`,
      [
        ["Measure of ∠ADC (degrees)", b + bad],
        ["Measure of ∠ACE (degrees)", b + bad + dac],
      ],
      "Use △ABD first. Its remote interior angles for ∠ADC are at A and B. Then use your answer in △ADC.",
    );
  },
);

// ---------- Names of matching parts ----------

const mixLetters = (d: Dice): [string, string] => {
  const [a, b] = twoNames(d);
  return [d.shuffle([...a]).join(""), d.shuffle([...b]).join("")];
};
const reversed = (s: string) => [...s].reverse().join("");
/** The three sides of a triangle name: 01, 12 and 20. */
const sidesOf = (s: string) => [s[0] + s[1], s[1] + s[2], s[2] + s[0]];
/** The vertices of a name in a different order. */
const order = (s: string, o: readonly number[]) => o.map((k) => s[k]).join("");
const ORDERS = [
  [1, 2, 0],
  [2, 0, 1],
  [0, 2, 1],
  [2, 1, 0],
  [1, 0, 2],
];
/** Four possible statements. The second triangle has the correct order in one of them. */
const statementField = (label: string, second: string, d: Dice): Field =>
  choice(
    label,
    `△${second}`,
    ...d
      .shuffle(ORDERS)
      .slice(0, 3)
      .map((o) => `△${order(second, o)}`),
  );

// ---------- 499: missing measures ----------

const missingMeasures = rotate(
  (i) => {
    const d = dice(i, 37);
    const [s, t] = mixLetters(d);
    const [x, m, b] = [d.int(3, 14), d.int(2, 6), d.signed(9)];
    const [y, k, c] = [d.int(3, 12), d.int(2, 5), d.signed(8)];
    const [one, two] = [m * x + b + 10, k * y + c + 12];
    const j = d.int(0, 2);
    const g = (j + 1) % 3;
    return q(
      `△${s} ≅ △${t}. ${sidesOf(s)[j]} = ${line(m, b + 10)} cm and ${sidesOf(t)[j]} = ${one} cm. Also ${reversed(sidesOf(t)[g])} = ${line(k, c + 12, "y")} cm and ${sidesOf(s)[g]} = ${two} cm. Find x and y.`,
      [
        ["x", x],
        ["y", y],
      ],
      "Use the order of the letters in the congruence statement. Find the two sides that match. Then set their lengths equal.",
    );
  },
  (i) => {
    const d = dice(i, 38);
    const [s, t] = mixLetters(d);
    const [x, m, k] = [d.int(4, 16), d.int(4, 8), d.int(1, 3)];
    const b = d.signed(9);
    const c = (m - k) * x + b;
    const j = d.int(0, 2);
    const extra = d.int(5, 30);
    return q(
      `△${s} ≅ △${t}. ${sidesOf(s)[j]} = ${line(m, b)} mm, ${sidesOf(t)[j]} = ${line(k, c)} mm and ${sidesOf(s)[(j + 1) % 3]} = ${line(1, extra)} mm. Find x. Then find the lengths of two sides of △${t}.`,
      [
        ["x", x],
        [`${sidesOf(t)[j]} (mm)`, m * x + b],
        [`${sidesOf(t)[(j + 1) % 3]} (mm)`, x + extra],
      ],
      "Match the letters in the congruence statement. Set the two expressions for matching sides equal.",
    );
  },
  (i) => {
    const d = dice(i, 39);
    const [s, t] = mixLetters(d);
    const [a, b] = [d.int(28, 78), d.int(30, 85)];
    const c = 180 - a - b;
    const o = d.shuffle([0, 1, 2]);
    const angles = [0, 0, 0];
    [angles[o[0]], angles[o[1]], angles[o[2]]] = [a, b, c];
    const m = d.pick([2, 3, 4]);
    const x = d.int(5, 20);
    const shift = c - m * x;
    return q(
      `△${s} ≅ △${t}. ∠${s[o[0]]} = ${a}° and ∠${t[o[1]]} = ${b}°. ∠${t[o[2]]} measures (${line(m, shift, "z")})°. Find the two angles and z.`,
      [
        [`Measure of ∠${s[o[1]]} (degrees)`, angles[o[1]]],
        [`Measure of ∠${s[o[2]]} (degrees)`, angles[o[2]]],
        ["z", x],
      ],
      "Matching angles have equal measures. Then use the sum of the three angles of one triangle.",
    );
  },
  (i) => {
    const d = dice(i, 40);
    const s = d.pick(["ABCD", "EFGH", "JKLM"]);
    const t = d.pick(["PQRS", "TUVW", "WXYZ"]);
    const o = d.int(0, 3);
    const second = order(
      t,
      [0, 1, 2, 3].map((k) => (k + o) % 4),
    );
    const [x, m, k] = [d.int(4, 12), d.int(3, 6), d.int(1, 2)];
    const b = d.int(1, 9);
    const [y, u, w] = [d.int(8, 20), d.int(3, 5), d.int(1, 9)];
    const j = d.int(0, 3);
    const side = (name: string) => name[j] + name[(j + 1) % 4];
    const g = d.int(0, 3);
    return q(
      `Polygon ${s} ≅ polygon ${second}. ${side(s)} = ${line(m, -b)} ft and ${side(second)} = ${line(k, (m - k) * x - b)} ft. ∠${s[g]} = (${line(u, w, "y")})° and ∠${second[g]} = ${u * y + w}°. Find x, the length of ${side(second)}, and y.`,
      [
        ["x", x],
        [`${side(second)} (ft)`, m * x - b],
        ["y", y],
      ],
      "Write the two names one above the other. Letters in the same position are matching vertices.",
    );
  },
  (i) => {
    const d = dice(i, 41);
    const [s, t] = mixLetters(d);
    const lengths = [d.int(10, 15), d.int(11, 16), d.int(12, 17)];
    const j = d.int(0, 2);
    const [g, h] = [(j + 1) % 3, (j + 2) % 3];
    const total = lengths[0] + lengths[1] + lengths[2];
    const scale = d.int(2, 5);
    const n = d.int(2, 6);
    const shift = lengths[h] - scale * n;
    return q(
      `Two congruent supports have the shape of △${s} and △${t}, with △${s} ≅ △${t}. ${sidesOf(s)[j]} = ${lengths[j]} in. and ${reversed(sidesOf(t)[g])} = ${lengths[g]} in. The perimeter of △${s} is ${total} in. ${sidesOf(t)[h]} = ${line(scale, shift, "w")} in. Find the two lengths and w.`,
      [
        [`${sidesOf(s)[g]} (in.)`, lengths[g]],
        [`${sidesOf(s)[h]} (in.)`, lengths[h]],
        ["w", n],
      ],
      "Use the congruence statement to move each length to the matching side. Then use the perimeter.",
    );
  },
);

// ---------- 500: corresponding parts ----------

/** The side of the other figure that matches side j. The options are all its sides. */
const sideField = (label: string, sides: string[], j: number): Field => [
  label,
  sides[j],
  [...sides].sort(),
];
const angleName = (s: string, k: number) => s[(k + 2) % 3] + s[k] + s[(k + 1) % 3];
const correspondingParts = rotate(
  (i) => {
    const d = dice(i, 42);
    const [s, t] = mixLetters(d);
    const [j, o] = [d.int(0, 2), d.pick(ORDERS)];
    const shown = d.shuffle([0, 1, 2]);
    return q(
      `Two triangles are congruent. ${shown.map((k) => `∠${s[k]} matches ∠${t[k]}`).join(", ")}. Complete the congruence statement △${order(s, o)} ≅ ? and find the matching sides.`,
      [
        statementField(`△${order(s, o)} ≅`, order(t, o), d),
        sideField(`Side that matches ${sidesOf(s)[j]}`, sidesOf(t), j),
        sideField(`Side that matches ${sidesOf(t)[(j + 1) % 3]}`, sidesOf(s), (j + 1) % 3),
      ],
      "Replace each letter with the letter of the matching vertex. Keep the order.",
    );
  },
  (i) => {
    const d = dice(i, 43);
    const [s, t] = mixLetters(d);
    const [j, k, o] = [d.int(0, 2), d.int(0, 2), d.pick(ORDERS)];
    return q(
      `△${s} ≅ △${t}. The order of the letters shows the matching vertices. Find the parts that match. Then write the same congruence with a different first triangle.`,
      [
        [
          `Angle that matches ∠${angleName(s, k)}`,
          `∠${angleName(t, k)}`,
          [0, 1, 2].map((a) => `∠${angleName(t, a)}`).sort(),
        ],
        sideField(`Side that matches ${sidesOf(s)[j]}`, sidesOf(t), j),
        statementField(`△${order(s, o)} ≅`, order(t, o), d),
      ],
      "The middle letter of an angle name is the vertex. Find its position in the first triangle name.",
    );
  },
  (i) => {
    const d = dice(i, 44);
    const [s, t] = mixLetters(d);
    const shown = d.shuffle([0, 1, 2]);
    const side = (name: string, k: number) =>
      d.pick([true, false]) ? reversed(sidesOf(name)[k]) : sidesOf(name)[k];
    const k = d.int(0, 2);
    const o = d.pick(ORDERS);
    return q(
      `Marks on a diagram show three pairs of congruent sides: ${shown
        .map((j) => `${side(s, j)} ≅ ${side(t, j)}`)
        .join(
          ", ",
        )}. The triangles are congruent. Letters in a side name can be in either order. Find the matching vertices and write a correct statement.`,
      [
        [`Vertex that matches ${s[k]}`, t[k], [...t].sort()],
        [`Vertex that matches ${s[(k + 1) % 3]}`, t[(k + 1) % 3], [...t].sort()],
        statementField(`△${order(s, o)} ≅`, order(t, o), d),
      ],
      "A vertex is on two sides. Find the two matching sides in the other triangle. The common letter is the matching vertex.",
    );
  },
  (i) => {
    const d = dice(i, 45);
    const s = d.pick(["ABCD", "EFGH", "JKLM"]);
    const base = d.pick(["PQRS", "TUVW", "WXYZ"]);
    const o = d.int(0, 3);
    const t = order(
      base,
      [0, 1, 2, 3].map((k) => (k + o) % 4),
    );
    const sides = (name: string) => [0, 1, 2, 3].map((k) => name[k] + name[(k + 1) % 4]);
    const [j, k, turn] = [d.int(0, 3), d.int(0, 3), d.int(1, 3)];
    const go = [0, 1, 2, 3].map((v) => (v + turn) % 4);
    const right = order(t, go);
    const wrong = [
      reversed(right),
      right[1] + right[0] + right[2] + right[3],
      right[0] + right[3] + right[2] + right[1],
    ];
    return q(
      `Polygon ${s} ≅ polygon ${t}. Find the parts of polygon ${t} that match. Then complete the statement: polygon ${order(s, go)} ≅ ?`,
      [
        sideField(`Side that matches ${sides(s)[j]}`, sides(t), j),
        [`Angle that matches ∠${s[k]}`, `∠${t[k]}`, [...t].map((c) => `∠${c}`).sort()],
        choice(
          `Polygon ${order(s, go)} ≅`,
          `Polygon ${right}`,
          ...wrong.map((w) => `Polygon ${w}`),
        ),
      ],
      "Write the two names one above the other. Letters in the same position match.",
    );
  },
  (i) => {
    const d = dice(i, 46);
    const [s, t] = mixLetters(d);
    const a = d.int(7, 12);
    const lengths = d.shuffle([a, a + d.int(1, 2), a + d.int(3, 5)]);
    const shown = d.shuffle([0, 1, 2]);
    const o = d.pick(ORDERS);
    const [k, j] = d.shuffle([0, 1, 2]);
    return q(
      `Two triangles are congruent. In the first triangle, ${sidesOf(s)
        .map((n, m) => `${n} = ${lengths[m]} cm`)
        .join(", ")}. In the second triangle, ${shown
        .map((m) => `${reversed(sidesOf(t)[m])} = ${lengths[m]} cm`)
        .join(", ")}. Find the matching angles and write a congruence statement.`,
      [
        [`Angle that matches ∠${s[k]}`, `∠${t[k]}`, [...t].map((c) => `∠${c}`).sort()],
        [`Angle that matches ∠${s[j]}`, `∠${t[j]}`, [...t].map((c) => `∠${c}`).sort()],
        statementField(`△${order(s, o)} ≅`, order(t, o), d),
      ],
      "Match the equal sides first. The angle between two sides matches the angle between the two matching sides.",
    );
  },
);

// ---------- Proofs ----------

const R = {
  given: "Given",
  reflexive: "Reflexive Property of Congruence",
  transitive: "Transitive Property of Congruence",
  midpoint: "Definition of midpoint",
  segment: "Definition of segment bisector",
  bisector: "Definition of angle bisector",
  vertical: "Vertical angles are congruent",
  alternate: "Alternate interior angles of parallel lines are congruent",
  corresponding: "Corresponding angles of parallel lines are congruent",
  right: "All right angles are congruent",
  third: "Third Angles Theorem",
  addition: "Segment Addition Postulate",
  definition: "Definition of congruent triangles (all six pairs of parts match)",
  sss: "SSS Congruence Postulate",
  sas: "SAS Congruence Postulate",
  asa: "ASA Congruence Postulate",
  aas: "AAS Congruence Theorem",
} as const;
type Reason = keyof typeof R;
/** One row: statement, reason, and wrong statements that can replace it. */
type Row = [statement: string, reason: Reason, wrong?: string[]];
type Proof = { figure: string; given: string[]; prove: [string, string]; rows: Row[] };
/** Reasons that are too similar to be a fair wrong option for each other. */
const CLOSE: Partial<Record<Reason, Reason[]>> = {
  midpoint: ["segment"],
  segment: ["midpoint"],
  definition: ["given"],
  vertical: ["third"],
};
const CRITERIA: Reason[] = ["sss", "sas", "asa", "aas", "definition"];
const wrongReasons = (d: Dice, reason: Reason, pool: Reason[], finals: Reason[]) =>
  (CRITERIA.includes(reason)
    ? finals.filter((r) => r !== reason)
    : d.shuffle(pool.filter((r) => r !== reason && !CLOSE[reason]?.includes(r)))
  )
    .slice(0, 3)
    .map((r) => R[r]);
const lastRow = ({ prove: [, second] }: Proof, first: string): string[] =>
  [
    [0, 2, 1],
    [1, 0, 2],
    [2, 1, 0],
  ].map((o) => `△${first} ≅ △${order(second, o)}`);
const allRows = (p: Proof, last: Reason): Row[] => [
  ...p.rows,
  [`△${p.prove[0]} ≅ △${p.prove[1]}`, last, lastRow(p, p.prove[0])],
];
const heading = (p: Proof) =>
  `${p.figure}\nGiven: ${p.given.join("; ")}.\nProve: △${p.prove[0]} ≅ △${p.prove[1]}.`;
type Kit = { pool: Reason[]; finals: Reason[] };

/** Complete a proof. The blanks go through the rows that are not given. */
const blanks = (p: Proof, last: Reason, turn: number, salt: number, i: number, kit: Kit) => {
  const d = dice(i, salt);
  const rows = allRows(p, last);
  const open = rows.map((_, k) => k).filter((k) => rows[k][1] !== "given");
  const chosen = open
    .map((_, k) => open[(k + turn) % open.length])
    .slice(0, 3)
    .sort((a, b) => a - b);
  // The definition is always the last reason. Ask for the last statement in these proofs.
  const asStatement = (k: number) =>
    rows[k][1] === "definition" || (Boolean(rows[k][2]) && (chosen.indexOf(k) + turn) % 2 === 1);
  const paragraph = (i + turn) % 2 === 1;
  return q(
    `${heading(p)}\n${paragraph ? "Complete the paragraph proof." : "Complete the two-column proof."}\n${rows
      .map(([s, r], k) => {
        const hidden = chosen.includes(k);
        const left = hidden && asStatement(k) ? "?" : s;
        const right = hidden && !asStatement(k) ? "?" : R[r];
        return paragraph
          ? `(${k + 1}) ${left}. The reason is: ${right}.`
          : `${k + 1}. ${left} | ${right}`;
      })
      .join(paragraph ? " " : "\n")}`,
    chosen.map((k): Field =>
      asStatement(k)
        ? choice(`Statement in step ${k + 1}`, rows[k][0], ...(rows[k][2] ?? []))
        : choice(
            `Reason in step ${k + 1}`,
            R[rows[k][1]],
            ...wrongReasons(d, rows[k][1], kit.pool, kit.finals),
          ),
    ),
    "Draw the figure and mark the given parts. For each blank, ask which earlier step makes the statement true.",
  );
};
/** Find and correct one wrong reason. */
const mistake = (p: Proof, last: Reason, turn: number, salt: number, i: number, kit: Kit) => {
  const d = dice(i, salt);
  const rows = allRows(p, last);
  const open = rows.map((_, k) => k).filter((k) => rows[k][1] !== "given");
  const bad = open[(i + turn) % open.length];
  const reason = rows[bad][1];
  const wrong = wrongReasons(d, reason, kit.pool, kit.finals);
  return q(
    `${heading(p)}\nA student wrote this proof. Exactly one reason is wrong.\n${rows
      .map(([s, r], k) => `${k + 1}. ${s} | ${k === bad ? wrong[0] : R[r]}`)
      .join("\n")}`,
    [
      ["Number of the step with the wrong reason", bad + 1],
      choice("Correct reason for this step", R[reason], ...wrong),
    ],
    "Read one step at a time. Ask if the reason really makes the statement true in this figure.",
  );
};
/** Plan a proof: count the given pairs and justify the others. */
const plan = (p: Proof, last: Reason, salt: number, i: number, kit: Kit, criterion?: Field) => {
  const d = dice(i, salt);
  const pairs = p.rows.filter(([s]) => /^(∠?\w+) ≅ /.test(s));
  // A pair with a third segment or triangle is not a pair of corresponding parts.
  const parts = pairs.filter(([s]) => matches(s, p.prove));
  const direct = parts.filter(([, r]) => r === "given").length;
  const derived = parts.filter(([, r]) => r !== "given");
  return q(
    `${heading(p)}\nMake a plan before you write the proof. Compare the given information with the parts of the two triangles.${criterion ? "" : " Use the definition of congruent triangles: all six pairs of corresponding parts must be congruent."}`,
    [
      [
        "Number of pairs of corresponding parts that the given list states directly as congruent",
        direct,
      ],
      ...derived
        .slice(0, 3)
        .map(([s, r]) =>
          choice(`Reason for ${s}`, R[r], ...wrongReasons(d, r, kit.pool, kit.finals)),
        ),
      ...(criterion ? [criterion] : []),
    ],
    "Mark each given congruence on a sketch. A midpoint, a bisector or parallel lines give a new pair only after one more step.",
  );
};
/** True if the statement compares corresponding parts of the two triangles. */
const matches = (statement: string, [first, second]: [string, string]) => {
  const [a, b] = statement.split(" ≅ ");
  const key = (name: string, tri: string) => {
    const s = name.replace("∠", "");
    if (name.startsWith("∠")) return s.length === 1 ? tri.indexOf(s) : tri.indexOf(s[1]);
    return [...s]
      .map((c) => tri.indexOf(c))
      .sort()
      .join("");
  };
  return ![...a.replace("∠", "")].some((c) => !first.includes(c)) &&
    ![...b.replace("∠", "")].some((c) => !second.includes(c))
    ? key(a, first) === key(b, second)
    : false;
};

type Draw = (l: string) => Proof;
const LETTERS = ["ABCDEF", "PQRSTU", "JKLMNP", "FGHJKL", "RSTUVW", "UVWXYZ", "KLMNPR"];
const draw = (list: [Draw, Reason][], i: number): [Proof, Reason] => {
  const [make, last] = at(list, i);
  return [make(at(LETTERS, i * 3)), last];
};

const shared = ([A, B, C, D]: string) =>
  `Triangles ${A}${B}${D} and ${C}${B}${D} share side ${B}${D}.`;
const angleWrong = ([A, B, C, D]: string) => [
  `∠${A}${B}${D} ≅ ∠${C}${D}${B}`,
  `∠${A}${D}${B} ≅ ∠${C}${B}${D}`,
  `∠${B}${A}${D} ≅ ∠${C}${B}${D}`,
];

// ---------- 501: proofs with all corresponding parts ----------

const PARTS: Draw[] = [
  ([A, B, C, D]) => ({
    figure: shared(A + B + C + D),
    given: [
      `${A}${B} ≅ ${C}${B}`,
      `${A}${D} ≅ ${C}${D}`,
      `∠${B}${A}${D} ≅ ∠${B}${C}${D}`,
      `${B}${D} bisects ∠${A}${B}${C}`,
    ],
    prove: [A + B + D, C + B + D],
    rows: [
      [`${A}${B} ≅ ${C}${B}`, "given"],
      [`${A}${D} ≅ ${C}${D}`, "given"],
      [`∠${B}${A}${D} ≅ ∠${B}${C}${D}`, "given"],
      [`${B}${D} bisects ∠${A}${B}${C}`, "given"],
      [`∠${A}${B}${D} ≅ ∠${C}${B}${D}`, "bisector", angleWrong(A + B + C + D)],
      [`∠${A}${D}${B} ≅ ∠${C}${D}${B}`, "third", angleWrong(A + B + C + D)],
      [
        `${B}${D} ≅ ${B}${D}`,
        "reflexive",
        [`${A}${B} ≅ ${B}${D}`, `${A}${B} ≅ ${C}${D}`, `${B}${D} ≅ ${A}${C}`],
      ],
    ],
  }),
  ([A, B, C, D, E]) => ({
    figure: `Segments ${A}${C} and ${B}${D} intersect at ${E}. They make triangles ${A}${E}${D} and ${C}${E}${B}.`,
    given: [
      `∠${A} ≅ ∠${C}`,
      `∠${D} ≅ ∠${B}`,
      `${A}${D} ≅ ${C}${B}`,
      `${A}${E} ≅ ${C}${E}`,
      `${A}${C} bisects ${B}${D}`,
    ],
    prove: [A + E + D, C + E + B],
    rows: [
      [`∠${A} ≅ ∠${C}`, "given"],
      [`∠${D} ≅ ∠${B}`, "given"],
      [`${A}${D} ≅ ${C}${B}`, "given"],
      [`${A}${E} ≅ ${C}${E}`, "given"],
      [`${A}${C} bisects ${B}${D}`, "given"],
      [
        `${E}${D} ≅ ${E}${B}`,
        "segment",
        [`${A}${B} ≅ ${C}${D}`, `${E}${D} ≅ ${E}${A}`, `${A}${C} ≅ ${B}${D}`],
      ],
      [
        `∠${A}${E}${D} ≅ ∠${C}${E}${B}`,
        "vertical",
        [
          `∠${A}${E}${D} ≅ ∠${A}${E}${B}`,
          `∠${A}${E}${D} ≅ ∠${D}${E}${C}`,
          `∠${A}${D}${E} ≅ ∠${C}${E}${B}`,
        ],
      ],
    ],
  }),
  ([A, B, C, D]) => ({
    figure: shared(A + B + C + D),
    given: [
      `${B}${D} bisects ∠${A}${B}${C}`,
      `${B}${D} bisects ∠${A}${D}${C}`,
      `${A}${B} ≅ ${C}${B}`,
      `${A}${D} ≅ ${C}${D}`,
    ],
    prove: [A + B + D, C + B + D],
    rows: [
      [`${B}${D} bisects ∠${A}${B}${C} and ∠${A}${D}${C}`, "given"],
      [`${A}${B} ≅ ${C}${B}`, "given"],
      [`${A}${D} ≅ ${C}${D}`, "given"],
      [`∠${A}${B}${D} ≅ ∠${C}${B}${D}`, "bisector", angleWrong(A + B + C + D)],
      [`∠${A}${D}${B} ≅ ∠${C}${D}${B}`, "bisector", angleWrong(A + B + C + D)],
      [
        `∠${A} ≅ ∠${C}`,
        "third",
        [`∠${A} ≅ ∠${A}${B}${C}`, `∠${C} ≅ ∠${A}${D}${C}`, `∠${A} ≅ ∠${C}${B}${D}`],
      ],
      [
        `${B}${D} ≅ ${B}${D}`,
        "reflexive",
        [`${A}${B} ≅ ${B}${D}`, `${A}${B} ≅ ${C}${D}`, `${B}${D} ≅ ${A}${C}`],
      ],
    ],
  }),
  ([A, B, C, D]) => ({
    figure: `Point ${D} is on segment ${A}${C}. Segment ${B}${D} makes triangles ${A}${B}${D} and ${C}${B}${D}.`,
    given: [
      `${D} is the midpoint of ${A}${C}`,
      `${B}${D} ⟂ ${A}${C}`,
      `${A}${B} ≅ ${C}${B}`,
      `∠${A} ≅ ∠${C}`,
    ],
    prove: [A + B + D, C + B + D],
    rows: [
      [`${D} is the midpoint of ${A}${C}, and ${B}${D} ⟂ ${A}${C}`, "given"],
      [`${A}${B} ≅ ${C}${B}`, "given"],
      [`∠${A} ≅ ∠${C}`, "given"],
      [
        `${A}${D} ≅ ${C}${D}`,
        "midpoint",
        [`${A}${D} ≅ ${B}${D}`, `${A}${B} ≅ ${C}${D}`, `${A}${C} ≅ ${B}${D}`],
      ],
      [`∠${A}${D}${B} ≅ ∠${C}${D}${B}`, "right", angleWrong(A + B + C + D)],
      [`∠${A}${B}${D} ≅ ∠${C}${B}${D}`, "third", angleWrong(A + B + C + D)],
      [`${B}${D} ≅ ${B}${D}`, "reflexive"],
    ],
  }),
  ([A, B, C, D]) => ({
    figure: `Quadrilateral ${A}${B}${C}${D} has diagonal ${A}${C}.`,
    given: [
      `${A}${B} ∥ ${C}${D}`,
      `${B}${C} ∥ ${D}${A}`,
      `${A}${B} ≅ ${C}${D}`,
      `${B}${C} ≅ ${D}${A}`,
    ],
    prove: [A + B + C, C + D + A],
    rows: [
      [`${A}${B} ∥ ${C}${D} and ${B}${C} ∥ ${D}${A}`, "given"],
      [`${A}${B} ≅ ${C}${D}`, "given"],
      [`${B}${C} ≅ ${D}${A}`, "given"],
      [
        `∠${B}${A}${C} ≅ ∠${D}${C}${A}`,
        "alternate",
        [
          `∠${B}${A}${C} ≅ ∠${D}${A}${C}`,
          `∠${B}${A}${C} ≅ ∠${B}${C}${A}`,
          `∠${A}${B}${C} ≅ ∠${D}${C}${A}`,
        ],
      ],
      [
        `∠${B}${C}${A} ≅ ∠${D}${A}${C}`,
        "alternate",
        [
          `∠${B}${C}${A} ≅ ∠${D}${C}${A}`,
          `∠${B}${C}${A} ≅ ∠${B}${A}${C}`,
          `∠${B}${C}${A} ≅ ∠${A}${D}${C}`,
        ],
      ],
      [
        `∠${B} ≅ ∠${D}`,
        "third",
        [`∠${B} ≅ ∠${B}${A}${C}`, `∠${D} ≅ ∠${D}${A}${C}`, `∠${B} ≅ ∠${D}${C}${A}`],
      ],
      [`${A}${C} ≅ ${C}${A}`, "reflexive"],
    ],
  }),
  ([A, B, C, D, E, F]) => ({
    figure: `Triangles ${A}${B}${C} and ${D}${E}${F} are separate triangles.`,
    given: [
      `${A}${B} ≅ ${D}${E}`,
      `${B}${C} ≅ ${E}${F}`,
      `${C}${A} ≅ ${F}${D}`,
      `∠${A} ≅ ∠${D}`,
      `∠${B} ≅ ∠${E}`,
    ],
    prove: [A + B + C, D + E + F],
    rows: [
      [`${A}${B} ≅ ${D}${E}`, "given"],
      [`${B}${C} ≅ ${E}${F}`, "given"],
      [`${C}${A} ≅ ${F}${D}`, "given"],
      [`∠${A} ≅ ∠${D}`, "given"],
      [`∠${B} ≅ ∠${E}`, "given"],
      [`∠${C} ≅ ∠${F}`, "third", [`∠${C} ≅ ∠${D}`, `∠${C} ≅ ∠${E}`, `∠${B} ≅ ∠${F}`]],
    ],
  }),
  ([A, B, C, D]) => ({
    figure: `Triangles ${A}${B}${C} and ${D}${C}${B} overlap. They share side ${B}${C}. ${A} and ${D} are on the same side of ${B}${C}.`,
    given: [
      `${A}${B} ≅ ${D}${C}`,
      `${A}${C} ≅ ${D}${B}`,
      `∠${A} ≅ ∠${D}`,
      `∠${A}${B}${C} ≅ ∠${D}${C}${B}`,
    ],
    prove: [A + B + C, D + C + B],
    rows: [
      [`${A}${B} ≅ ${D}${C}`, "given"],
      [`${A}${C} ≅ ${D}${B}`, "given"],
      [`∠${A} ≅ ∠${D}`, "given"],
      [`∠${A}${B}${C} ≅ ∠${D}${C}${B}`, "given"],
      [
        `∠${A}${C}${B} ≅ ∠${D}${B}${C}`,
        "third",
        [
          `∠${A}${C}${B} ≅ ∠${D}${C}${B}`,
          `∠${A}${C}${B} ≅ ∠${B}${D}${C}`,
          `∠${A}${B}${C} ≅ ∠${D}${B}${C}`,
        ],
      ],
      [`${B}${C} ≅ ${C}${B}`, "reflexive"],
    ],
  }),
  ([A, B, C, D, E, F]) => ({
    figure: `Triangles ${A}${B}${C} and ${D}${E}${F} are separate triangles. GO is a separate segment.`,
    given: [
      `${A}${B} ≅ GO`,
      `GO ≅ ${D}${E}`,
      `${B}${C} ≅ ${E}${F}`,
      `${C}${A} ≅ ${F}${D}`,
      `∠${A} ≅ ∠${D}`,
      `∠${C} ≅ ∠${F}`,
    ],
    prove: [A + B + C, D + E + F],
    rows: [
      [`${A}${B} ≅ GO and GO ≅ ${D}${E}`, "given"],
      [`${B}${C} ≅ ${E}${F}`, "given"],
      [`${C}${A} ≅ ${F}${D}`, "given"],
      [`∠${A} ≅ ∠${D}`, "given"],
      [`∠${C} ≅ ∠${F}`, "given"],
      [
        `${A}${B} ≅ ${D}${E}`,
        "transitive",
        [`${A}${B} ≅ ${E}${F}`, `${A}${C} ≅ ${D}${E}`, `${B}${C} ≅ GO`],
      ],
      [`∠${B} ≅ ∠${E}`, "third", [`∠${B} ≅ ∠${D}`, `∠${B} ≅ ∠${F}`, `∠${C} ≅ ∠${E}`]],
    ],
  }),
  ([A, B, C, D, E]) => ({
    figure: `Segments ${A}${C} and ${B}${D} intersect at ${E}. They make triangles ${A}${E}${B} and ${C}${E}${D}.`,
    given: [
      `${E} is the midpoint of ${A}${C}`,
      `${E} is the midpoint of ${B}${D}`,
      `${A}${B} ≅ ${C}${D}`,
      `∠${A} ≅ ∠${C}`,
    ],
    prove: [A + E + B, C + E + D],
    rows: [
      [`${E} is the midpoint of ${A}${C} and of ${B}${D}`, "given"],
      [`${A}${B} ≅ ${C}${D}`, "given"],
      [`∠${A} ≅ ∠${C}`, "given"],
      [
        `${A}${E} ≅ ${C}${E}`,
        "midpoint",
        [`${A}${E} ≅ ${B}${E}`, `${A}${C} ≅ ${B}${D}`, `${A}${E} ≅ ${C}${D}`],
      ],
      [
        `${E}${B} ≅ ${E}${D}`,
        "midpoint",
        [`${E}${B} ≅ ${E}${C}`, `${A}${C} ≅ ${B}${D}`, `${E}${B} ≅ ${A}${B}`],
      ],
      [
        `∠${A}${E}${B} ≅ ∠${C}${E}${D}`,
        "vertical",
        [
          `∠${A}${E}${B} ≅ ∠${B}${E}${C}`,
          `∠${A}${E}${B} ≅ ∠${A}${E}${D}`,
          `∠${E}${A}${B} ≅ ∠${C}${E}${D}`,
        ],
      ],
      [`∠${B} ≅ ∠${D}`, "third", [`∠${B} ≅ ∠${C}`, `∠${B} ≅ ∠${A}${E}${B}`, `∠${A} ≅ ∠${D}`]],
    ],
  }),
  ([A, B, C, D]) => ({
    figure: `Point ${D} is on segment ${A}${C}. Segment ${B}${D} makes triangles ${A}${B}${D} and ${C}${B}${D}.`,
    given: [
      `${B}${D} bisects ∠${A}${B}${C}`,
      `${B}${D} ⟂ ${A}${C}`,
      `${B}${D} bisects ${A}${C}`,
      `${A}${B} ≅ ${C}${B}`,
    ],
    prove: [A + B + D, C + B + D],
    rows: [
      [`${B}${D} bisects ∠${A}${B}${C} and bisects ${A}${C}`, "given"],
      [`${B}${D} ⟂ ${A}${C}`, "given"],
      [`${A}${B} ≅ ${C}${B}`, "given"],
      [
        `${A}${D} ≅ ${C}${D}`,
        "segment",
        [`${A}${D} ≅ ${B}${D}`, `${A}${B} ≅ ${C}${D}`, `${A}${C} ≅ ${B}${D}`],
      ],
      [`∠${A}${B}${D} ≅ ∠${C}${B}${D}`, "bisector", angleWrong(A + B + C + D)],
      [`∠${A}${D}${B} ≅ ∠${C}${D}${B}`, "right", angleWrong(A + B + C + D)],
      [
        `∠${A} ≅ ∠${C}`,
        "third",
        [`∠${A} ≅ ∠${A}${B}${C}`, `∠${C} ≅ ∠${C}${B}${D}`, `∠${A} ≅ ∠${C}${D}${B}`],
      ],
      [`${B}${D} ≅ ${B}${D}`, "reflexive"],
    ],
  }),
];
const ALL_PARTS = PARTS.map((make): [Draw, Reason] => [make, "definition"]);
const PARTS_KIT: Kit = {
  pool: [
    "given",
    "reflexive",
    "midpoint",
    "bisector",
    "vertical",
    "alternate",
    "third",
    "transitive",
  ],
  finals: ["definition", "third", "reflexive", "transitive"],
};
const definitionProofs = rotate(
  (i) => blanks(...draw(ALL_PARTS, i), 0, 47, i, PARTS_KIT),
  (i) => plan(...draw(ALL_PARTS, i + 6), 48, i, PARTS_KIT),
  (i) => mistake(...draw(ALL_PARTS, i + 3), 0, 49, i, PARTS_KIT),
  (i) => blanks(...draw(ALL_PARTS, i + 9), 1, 50, i, PARTS_KIT),
  (i) => mistake(...draw(ALL_PARTS, i + 8), 0, 51, i + 6, PARTS_KIT),
  (i) => blanks(...draw(ALL_PARTS, i + 5), 2, 52, i, PARTS_KIT),
);

// ---------- 505: SSS and SAS proofs ----------

const twoTriangles = (A: string, B: string, C: string, D: string, E: string, F: string) =>
  `Triangles ${A}${B}${C} and ${D}${E}${F} are separate triangles.`;
const SSS_SAS: [Draw, Reason][] = [
  [
    ([A, B, C, D]) => ({
      figure: `Point ${D} is on segment ${A}${C}. Segment ${B}${D} makes triangles ${A}${B}${D} and ${C}${B}${D}.`,
      given: [`${A}${B} ≅ ${C}${B}`, `${D} is the midpoint of ${A}${C}`],
      prove: [A + B + D, C + B + D],
      rows: [
        [`${A}${B} ≅ ${C}${B}`, "given"],
        [`${D} is the midpoint of ${A}${C}`, "given"],
        [
          `${A}${D} ≅ ${C}${D}`,
          "midpoint",
          [`${A}${D} ≅ ${B}${D}`, `${A}${B} ≅ ${A}${C}`, `${A}${C} ≅ ${B}${D}`],
        ],
        [
          `${B}${D} ≅ ${B}${D}`,
          "reflexive",
          [`${A}${B} ≅ ${B}${D}`, `${B}${D} ≅ ${A}${D}`, `${B}${D} ≅ ${B}${C}`],
        ],
      ],
    }),
    "sss",
  ],
  [
    ([A, B, C, D, E]) => ({
      figure: `Segments ${A}${C} and ${B}${D} intersect at ${E}. They make triangles ${A}${E}${B} and ${C}${E}${D}.`,
      given: [`${E} is the midpoint of ${A}${C}`, `${E} is the midpoint of ${B}${D}`],
      prove: [A + E + B, C + E + D],
      rows: [
        [`${E} is the midpoint of ${A}${C} and of ${B}${D}`, "given"],
        [
          `${A}${E} ≅ ${C}${E}`,
          "midpoint",
          [`${A}${E} ≅ ${B}${E}`, `${A}${C} ≅ ${B}${D}`, `${A}${B} ≅ ${C}${D}`],
        ],
        [
          `∠${A}${E}${B} ≅ ∠${C}${E}${D}`,
          "vertical",
          [
            `∠${A}${E}${B} ≅ ∠${B}${E}${C}`,
            `∠${A}${E}${B} ≅ ∠${A}${E}${D}`,
            `∠${E}${A}${B} ≅ ∠${E}${D}${C}`,
          ],
        ],
        [
          `${E}${B} ≅ ${E}${D}`,
          "midpoint",
          [`${E}${B} ≅ ${E}${C}`, `${A}${C} ≅ ${B}${D}`, `${A}${B} ≅ ${C}${D}`],
        ],
      ],
    }),
    "sas",
  ],
  [
    ([A, B, C, D]) => ({
      figure: `Quadrilateral ${A}${B}${C}${D} has diagonal ${A}${C}.`,
      given: [`${A}${B} ≅ ${C}${D}`, `${B}${C} ≅ ${D}${A}`],
      prove: [A + B + C, C + D + A],
      rows: [
        [`${A}${B} ≅ ${C}${D}`, "given"],
        [`${B}${C} ≅ ${D}${A}`, "given"],
        [
          `${A}${C} ≅ ${C}${A}`,
          "reflexive",
          [`${A}${C} ≅ ${B}${D}`, `${A}${B} ≅ ${B}${C}`, `${A}${C} ≅ ${C}${D}`],
        ],
      ],
    }),
    "sss",
  ],
  [
    ([A, B, C, D]) => ({
      figure: shared(A + B + C + D),
      given: [`${A}${B} ≅ ${C}${B}`, `${B}${D} bisects ∠${A}${B}${C}`],
      prove: [A + B + D, C + B + D],
      rows: [
        [`${A}${B} ≅ ${C}${B}`, "given"],
        [`${B}${D} bisects ∠${A}${B}${C}`, "given"],
        [
          `${B}${D} ≅ ${B}${D}`,
          "reflexive",
          [`${A}${B} ≅ ${B}${D}`, `${A}${B} ≅ ${A}${D}`, `${B}${D} ≅ ${A}${C}`],
        ],
        [`∠${A}${B}${D} ≅ ∠${C}${B}${D}`, "bisector", angleWrong(A + B + C + D)],
      ],
    }),
    "sas",
  ],
  [
    ([A, B, C, D, E, F]) => ({
      figure: `Points ${B}, ${E}, ${C} and ${F} are on a line in this order. Triangles ${A}${B}${C} and ${D}${E}${F} have sides on this line.`,
      given: [`${A}${B} ≅ ${D}${E}`, `${A}${C} ≅ ${D}${F}`, `${B}${E} ≅ ${C}${F}`],
      prove: [A + B + C, D + E + F],
      rows: [
        [`${A}${B} ≅ ${D}${E}`, "given"],
        [`${A}${C} ≅ ${D}${F}`, "given"],
        [`${B}${E} ≅ ${C}${F}`, "given"],
        [`${E}${C} ≅ ${E}${C}`, "reflexive"],
        [
          `${B}${C} ≅ ${E}${F}`,
          "addition",
          [`${B}${C} ≅ ${B}${F}`, `${B}${E} ≅ ${E}${C}`, `${B}${C} ≅ ${D}${E}`],
        ],
      ],
    }),
    "sss",
  ],
  [
    ([A, B, C, D]) => ({
      figure: `Quadrilateral ${A}${B}${C}${D} has diagonal ${A}${C}.`,
      given: [`${A}${B} ∥ ${C}${D}`, `${A}${B} ≅ ${C}${D}`],
      prove: [A + B + C, C + D + A],
      rows: [
        [`${A}${B} ≅ ${C}${D}`, "given"],
        [`${A}${B} ∥ ${C}${D}`, "given"],
        [
          `∠${B}${A}${C} ≅ ∠${D}${C}${A}`,
          "alternate",
          [
            `∠${B}${A}${C} ≅ ∠${D}${A}${C}`,
            `∠${B}${A}${C} ≅ ∠${B}${C}${A}`,
            `∠${A}${B}${C} ≅ ∠${D}${C}${A}`,
          ],
        ],
        [
          `${A}${C} ≅ ${C}${A}`,
          "reflexive",
          [`${A}${C} ≅ ${B}${D}`, `${A}${D} ≅ ${A}${B}`, `${A}${C} ≅ ${C}${D}`],
        ],
      ],
    }),
    "sas",
  ],
  [
    ([A, B, C, D, E, F]) => ({
      figure: `${twoTriangles(A, B, C, D, E, F)} GO is a separate segment.`,
      given: [`${A}${B} ≅ GO`, `GO ≅ ${D}${E}`, `${B}${C} ≅ ${E}${F}`, `${C}${A} ≅ ${F}${D}`],
      prove: [A + B + C, D + E + F],
      rows: [
        [`${A}${B} ≅ GO and GO ≅ ${D}${E}`, "given"],
        [
          `${A}${B} ≅ ${D}${E}`,
          "transitive",
          [`${A}${B} ≅ ${E}${F}`, `${A}${C} ≅ ${D}${E}`, `${B}${C} ≅ GO`],
        ],
        [`${B}${C} ≅ ${E}${F}`, "given"],
        [`${C}${A} ≅ ${F}${D}`, "given"],
      ],
    }),
    "sss",
  ],
  [
    ([A, B, C, D]) => ({
      figure: `Point ${D} is on segment ${A}${C}. Segment ${B}${D} makes triangles ${A}${B}${D} and ${C}${B}${D}.`,
      given: [`${B}${D} ⟂ ${A}${C}`, `${D} is the midpoint of ${A}${C}`],
      prove: [A + B + D, C + B + D],
      rows: [
        [`${B}${D} ⟂ ${A}${C}, and ${D} is the midpoint of ${A}${C}`, "given"],
        [
          `${A}${D} ≅ ${C}${D}`,
          "midpoint",
          [`${A}${D} ≅ ${B}${D}`, `${A}${B} ≅ ${A}${C}`, `${A}${C} ≅ ${B}${D}`],
        ],
        [`∠${A}${D}${B} ≅ ∠${C}${D}${B}`, "right", angleWrong(A + B + C + D)],
        [
          `${B}${D} ≅ ${B}${D}`,
          "reflexive",
          [`${A}${B} ≅ ${B}${D}`, `${B}${D} ≅ ${A}${D}`, `${B}${D} ≅ ${B}${C}`],
        ],
      ],
    }),
    "sas",
  ],
  [
    ([A, B, C, D]) => ({
      figure: `Triangles ${A}${B}${C} and ${D}${C}${B} overlap. They share side ${B}${C}. ${A} and ${D} are on the same side of ${B}${C}.`,
      given: [`${A}${B} ≅ ${D}${C}`, `${A}${C} ≅ ${D}${B}`],
      prove: [A + B + C, D + C + B],
      rows: [
        [`${A}${B} ≅ ${D}${C}`, "given"],
        [`${A}${C} ≅ ${D}${B}`, "given"],
        [
          `${B}${C} ≅ ${C}${B}`,
          "reflexive",
          [`${A}${D} ≅ ${B}${C}`, `${A}${B} ≅ ${D}${B}`, `${B}${C} ≅ ${A}${C}`],
        ],
      ],
    }),
    "sss",
  ],
  [
    ([A, B, C, D, E, F]) => ({
      figure: twoTriangles(A, B, C, D, E, F),
      given: [`${A}${B} ≅ ${D}${E}`, `${A}${C} ≅ ${D}${F}`, `∠${A} and ∠${D} are right angles`],
      prove: [A + B + C, D + E + F],
      rows: [
        [`${A}${B} ≅ ${D}${E}`, "given"],
        [`${A}${C} ≅ ${D}${F}`, "given"],
        [`∠${A} and ∠${D} are right angles`, "given"],
        [`∠${A} ≅ ∠${D}`, "right", [`∠${B} ≅ ∠${E}`, `∠${A} ≅ ∠${E}`, `∠${C} ≅ ∠${F}`]],
      ],
    }),
    "sas",
  ],
];
const SIDES_KIT: Kit = {
  pool: ["given", "reflexive", "midpoint", "bisector", "vertical", "alternate", "third", "right"],
  finals: ["sss", "sas", "definition", "third"],
};
const criterionField = (last: Reason, finals: Reason[]): Field => [
  "Reason for the last step (use only the given pairs and the pairs above)",
  R[last],
  finals.map((r) => R[r]).sort(),
];
/** Side lengths from coordinates. Squared lengths keep the answers exact. */
const coordinateSss = (i: number, salt: number) => {
  const d = dice(i, salt);
  const [s, t] = twoNames(d);
  const pre = triangle(d);
  const squares = [0, 1, 2].map((k) => {
    const [a, b] = [pre[k], pre[(k + 1) % 3]];
    return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
  });
  const kind = [3, 0, 1, 2, 3][(i + salt) % 5];
  const other = squares.map((v, k) => (k === kind ? v + d.pick([1, 2, 3, 4]) : v));
  const roots = other.map((v) => {
    const r = Math.sqrt(v);
    return Number.isInteger(r) ? String(r) : `√${v}`;
  });
  const names = sidesOf(s).map((n, k) => `${n} and ${sidesOf(t)[k]}`);
  const options = [...names.map((n) => `Not congruent: ${n} are different`), "Congruent by SSS"];
  return q(
    `△${s} has vertices ${list(s, pre)}. △${t} has side lengths ${sidesOf(t)
      .map((n, k) => `${n} = ${roots[k]}`)
      .join(
        ", ",
      )}. Find the square of each side length of △${s}. Then compare the matching sides: ${s[0]} with ${t[0]}, ${s[1]} with ${t[1]}, ${s[2]} with ${t[2]}.`,
    [
      ...sidesOf(s).map((n, k): Field => [`${n}²`, squares[k]]),
      ["Decision", options[kind], options],
    ],
    "Use the distance formula. Add the square of the horizontal change and the square of the vertical change.",
  );
};
const SSS = SSS_SAS.filter(([, last]) => last === "sss");
const SAS = SSS_SAS.filter(([, last]) => last === "sas");
const sidesProofs = rotate(
  (i) => blanks(...draw(SSS, i), 0, 53, i, SIDES_KIT),
  (i) => coordinateSss(i, 54),
  (i) => mistake(...draw(SSS, i + 4), 1, 55, i, SIDES_KIT),
  (i) => plan(...draw(SSS, i + 2), 56, i, SIDES_KIT, criterionField("sss", SIDES_KIT.finals)),
  (i) => blanks(...draw(SSS, i + 1), 1, 57, i, SIDES_KIT),
  (i) => coordinateSss(i, 58),
);
const includedAngleProofs = rotate(
  (i) => blanks(...draw(SAS, i), 0, 53, i, SIDES_KIT),
  (i) => plan(...draw(SAS, i + 2), 56, i, SIDES_KIT, criterionField("sas", SIDES_KIT.finals)),
  (i) => mistake(...draw(SAS, i + 4), 1, 55, i, SIDES_KIT),
  (i) => blanks(...draw(SAS, i + 1), 1, 57, i, SIDES_KIT),
);

// ---------- 506: congruent parts for ASA and AAS ----------

const crossing = ([A, B, C, D, E]: string) =>
  `Segments ${A}${D} and ${B}${C} intersect at ${E}. They make triangles ${A}${E}${B} and ${D}${E}${C}.`;
const verticalWrong = ([A, B, C, D, E]: string) => [
  `∠${A}${E}${B} ≅ ∠${B}${E}${D}`,
  `∠${A}${E}${B} ≅ ∠${A}${E}${C}`,
  `∠${E}${A}${B} ≅ ∠${D}${E}${C}`,
];
const ASA_AAS: [Draw, Reason][] = [
  [
    ([A, B, C, D, E]) => ({
      figure: crossing(A + B + C + D + E),
      given: [`${A}${B} ∥ ${C}${D}`, `${E} is the midpoint of ${A}${D}`],
      prove: [A + E + B, D + E + C],
      rows: [
        [`${A}${B} ∥ ${C}${D}, and ${E} is the midpoint of ${A}${D}`, "given"],
        [
          `∠${E}${A}${B} ≅ ∠${E}${D}${C}`,
          "alternate",
          [
            `∠${E}${A}${B} ≅ ∠${E}${C}${D}`,
            `∠${E}${A}${B} ≅ ∠${E}${B}${A}`,
            `∠${A}${E}${C} ≅ ∠${E}${D}${C}`,
          ],
        ],
        [
          `${A}${E} ≅ ${D}${E}`,
          "midpoint",
          [`${A}${E} ≅ ${B}${E}`, `${A}${D} ≅ ${B}${C}`, `${A}${B} ≅ ${C}${D}`],
        ],
        [`∠${A}${E}${B} ≅ ∠${D}${E}${C}`, "vertical", verticalWrong(A + B + C + D + E)],
      ],
    }),
    "asa",
  ],
  [
    ([A, B, C, D]) => ({
      figure: shared(A + B + C + D),
      given: [`∠${A} ≅ ∠${C}`, `${B}${D} bisects ∠${A}${B}${C}`],
      prove: [A + B + D, C + B + D],
      rows: [
        [`∠${A} ≅ ∠${C}`, "given"],
        [`${B}${D} bisects ∠${A}${B}${C}`, "given"],
        [`∠${A}${B}${D} ≅ ∠${C}${B}${D}`, "bisector", angleWrong(A + B + C + D)],
        [
          `${B}${D} ≅ ${B}${D}`,
          "reflexive",
          [`${A}${B} ≅ ${B}${D}`, `${A}${B} ≅ ${A}${D}`, `${B}${D} ≅ ${A}${C}`],
        ],
      ],
    }),
    "aas",
  ],
  [
    ([A, B, C, D]) => ({
      figure: `Quadrilateral ${A}${B}${C}${D} has diagonal ${A}${C}.`,
      given: [`${A}${B} ∥ ${C}${D}`, `${B}${C} ∥ ${D}${A}`],
      prove: [A + B + C, C + D + A],
      rows: [
        [`${A}${B} ∥ ${C}${D} and ${B}${C} ∥ ${D}${A}`, "given"],
        [
          `∠${B}${A}${C} ≅ ∠${D}${C}${A}`,
          "alternate",
          [
            `∠${B}${A}${C} ≅ ∠${D}${A}${C}`,
            `∠${B}${A}${C} ≅ ∠${B}${C}${A}`,
            `∠${A}${B}${C} ≅ ∠${D}${C}${A}`,
          ],
        ],
        [
          `${A}${C} ≅ ${C}${A}`,
          "reflexive",
          [`${A}${C} ≅ ${B}${D}`, `${A}${B} ≅ ${B}${C}`, `${A}${C} ≅ ${C}${D}`],
        ],
        [
          `∠${B}${C}${A} ≅ ∠${D}${A}${C}`,
          "alternate",
          [
            `∠${B}${C}${A} ≅ ∠${D}${C}${A}`,
            `∠${B}${C}${A} ≅ ∠${B}${A}${C}`,
            `∠${B}${C}${A} ≅ ∠${A}${D}${C}`,
          ],
        ],
      ],
    }),
    "asa",
  ],
  [
    ([A, B, C, D, E]) => ({
      figure: crossing(A + B + C + D + E),
      given: [`${A}${B} ∥ ${C}${D}`, `${B}${C} bisects ${A}${D}`],
      prove: [A + E + B, D + E + C],
      rows: [
        [`${A}${B} ∥ ${C}${D}, and ${B}${C} bisects ${A}${D}`, "given"],
        [
          `∠${E}${B}${A} ≅ ∠${E}${C}${D}`,
          "alternate",
          [
            `∠${E}${B}${A} ≅ ∠${E}${D}${C}`,
            `∠${E}${B}${A} ≅ ∠${E}${A}${B}`,
            `∠${E}${B}${A} ≅ ∠${B}${E}${D}`,
          ],
        ],
        [`∠${A}${E}${B} ≅ ∠${D}${E}${C}`, "vertical", verticalWrong(A + B + C + D + E)],
        [
          `${A}${E} ≅ ${D}${E}`,
          "segment",
          [`${B}${E} ≅ ${A}${E}`, `${A}${D} ≅ ${B}${C}`, `${A}${B} ≅ ${C}${D}`],
        ],
      ],
    }),
    "aas",
  ],
  [
    ([A, B, C, D]) => ({
      figure: shared(A + B + C + D),
      given: [`${B}${D} bisects ∠${A}${B}${C}`, `${B}${D} bisects ∠${A}${D}${C}`],
      prove: [A + B + D, C + B + D],
      rows: [
        [`${B}${D} bisects ∠${A}${B}${C} and ∠${A}${D}${C}`, "given"],
        [`∠${A}${B}${D} ≅ ∠${C}${B}${D}`, "bisector", angleWrong(A + B + C + D)],
        [
          `${B}${D} ≅ ${B}${D}`,
          "reflexive",
          [`${A}${B} ≅ ${B}${D}`, `${A}${B} ≅ ${A}${D}`, `${B}${D} ≅ ${A}${C}`],
        ],
        [`∠${A}${D}${B} ≅ ∠${C}${D}${B}`, "bisector", angleWrong(A + B + C + D)],
      ],
    }),
    "asa",
  ],
  [
    ([A, B, C, D]) => ({
      figure: `Quadrilateral ${A}${B}${C}${D} has diagonal ${A}${C}.`,
      given: [`${A}${B} ∥ ${C}${D}`, `∠${B} ≅ ∠${D}`],
      prove: [A + B + C, C + D + A],
      rows: [
        [`${A}${B} ∥ ${C}${D}`, "given"],
        [`∠${B} ≅ ∠${D}`, "given"],
        [
          `∠${B}${A}${C} ≅ ∠${D}${C}${A}`,
          "alternate",
          [
            `∠${B}${A}${C} ≅ ∠${D}${A}${C}`,
            `∠${B}${A}${C} ≅ ∠${B}${C}${A}`,
            `∠${A}${B}${C} ≅ ∠${D}${C}${A}`,
          ],
        ],
        [
          `${A}${C} ≅ ${C}${A}`,
          "reflexive",
          [`${A}${C} ≅ ${B}${D}`, `${A}${D} ≅ ${A}${B}`, `${A}${C} ≅ ${C}${D}`],
        ],
      ],
    }),
    "aas",
  ],
  [
    ([A, B, C, D, E]) => ({
      figure: `Points ${A}, ${B} and ${C} are on a line in this order. Points ${D} and ${E} are on the same side of this line. The figure has triangles ${A}${B}${D} and ${B}${C}${E}.`,
      given: [`${A}${D} ∥ ${B}${E}`, `${B}${D} ∥ ${C}${E}`, `${B} is the midpoint of ${A}${C}`],
      prove: [A + B + D, B + C + E],
      rows: [
        [`${A}${D} ∥ ${B}${E} and ${B}${D} ∥ ${C}${E}`, "given"],
        [`${B} is the midpoint of ${A}${C}`, "given"],
        [
          `∠${D}${A}${B} ≅ ∠${E}${B}${C}`,
          "corresponding",
          [
            `∠${D}${A}${B} ≅ ∠${E}${C}${B}`,
            `∠${D}${A}${B} ≅ ∠${A}${B}${D}`,
            `∠${D}${A}${B} ≅ ∠${D}${B}${E}`,
          ],
        ],
        [
          `${A}${B} ≅ ${B}${C}`,
          "midpoint",
          [`${A}${B} ≅ ${B}${D}`, `${A}${C} ≅ ${D}${E}`, `${B}${D} ≅ ${B}${E}`],
        ],
        [
          `∠${A}${B}${D} ≅ ∠${B}${C}${E}`,
          "corresponding",
          [
            `∠${A}${B}${D} ≅ ∠${E}${B}${C}`,
            `∠${A}${B}${D} ≅ ∠${B}${E}${C}`,
            `∠${A}${B}${D} ≅ ∠${A}${D}${B}`,
          ],
        ],
      ],
    }),
    "asa",
  ],
  [
    ([A, B, C, D, E]) => ({
      figure: crossing(A + B + C + D + E),
      given: [`∠${B} ≅ ∠${C}`, `${E} is the midpoint of ${A}${D}`],
      prove: [A + E + B, D + E + C],
      rows: [
        [`∠${B} ≅ ∠${C}`, "given"],
        [`${E} is the midpoint of ${A}${D}`, "given"],
        [`∠${A}${E}${B} ≅ ∠${D}${E}${C}`, "vertical", verticalWrong(A + B + C + D + E)],
        [
          `${A}${E} ≅ ${D}${E}`,
          "midpoint",
          [`${A}${E} ≅ ${B}${E}`, `${A}${D} ≅ ${B}${C}`, `${A}${B} ≅ ${C}${D}`],
        ],
      ],
    }),
    "aas",
  ],
  [
    ([A, B, C, D]) => ({
      figure: `Point ${D} is on segment ${A}${C}. Segment ${B}${D} makes triangles ${A}${B}${D} and ${C}${B}${D}.`,
      given: [`${B}${D} ⟂ ${A}${C}`, `${B}${D} bisects ∠${A}${B}${C}`],
      prove: [A + B + D, C + B + D],
      rows: [
        [`${B}${D} ⟂ ${A}${C}, and ${B}${D} bisects ∠${A}${B}${C}`, "given"],
        [`∠${A}${D}${B} ≅ ∠${C}${D}${B}`, "right", angleWrong(A + B + C + D)],
        [
          `${B}${D} ≅ ${B}${D}`,
          "reflexive",
          [`${A}${B} ≅ ${B}${D}`, `${A}${B} ≅ ${A}${D}`, `${B}${D} ≅ ${A}${C}`],
        ],
        [`∠${A}${B}${D} ≅ ∠${C}${B}${D}`, "bisector", angleWrong(A + B + C + D)],
      ],
    }),
    "asa",
  ],
  [
    ([A, B, C, D]) => ({
      figure: `Point ${D} is on segment ${A}${C}. Segment ${B}${D} makes triangles ${A}${B}${D} and ${C}${B}${D}.`,
      given: [`${B}${D} ⟂ ${A}${C}`, `∠${A} ≅ ∠${C}`],
      prove: [A + B + D, C + B + D],
      rows: [
        [`${B}${D} ⟂ ${A}${C}`, "given"],
        [`∠${A} ≅ ∠${C}`, "given"],
        [`∠${A}${D}${B} ≅ ∠${C}${D}${B}`, "right", angleWrong(A + B + C + D)],
        [
          `${B}${D} ≅ ${B}${D}`,
          "reflexive",
          [`${A}${B} ≅ ${B}${D}`, `${A}${B} ≅ ${A}${D}`, `${B}${D} ≅ ${A}${C}`],
        ],
      ],
    }),
    "aas",
  ],
];
const ANGLES_KIT: Kit = {
  pool: ["given", "reflexive", "midpoint", "bisector", "vertical", "alternate", "right"],
  finals: ["asa", "aas", "sas", "sss"],
};
const CRITERION = "Congruence criterion for these three pairs";
const SHORT = ["AAS", "ASA", "SAS", "SSS"];
const neededParts = rotate(
  (i) => {
    const d = dice(i, 59);
    const [P, Q, S, T, X] = at(["PQSRT", "ABDCE", "JKMLN", "FGJHK", "UVXWY"], i);
    const [a, b] = [d.int(11, 18), d.int(12, 19)];
    const long = d.int(Math.max(a, b) + 1, a + b - 3);
    const asa = i % 2 === 0;
    const pair = asa ? `∠${P} ≅ ∠${S}` : `∠${Q} ≅ ∠${T}`;
    const ends = [`∠${S}`, `∠${T}`, `∠${S}${X}${T}`];
    return q(
      `Beams ${P}${Q} and ${T}${S} are parallel. Cables ${P}${S} and ${Q}${T} intersect at ${X}. ${X} is the midpoint of ${P}${S}. ${P}${Q} = ${long} m, ${P}${X} = ${a} m and ${Q}${X} = ${b} m. Prove △${P}${Q}${X} ≅ △${S}${T}${X} with ${pair}, ∠${P}${X}${Q} ≅ ∠${S}${X}${T} and ${P}${X} ≅ ${S}${X}. Then find the measures.`,
      [
        choice(
          `Angle congruent to ∠${asa ? Q : P} because the beams are parallel`,
          asa ? ends[1] : ends[0],
          ...(asa ? [ends[0], ends[2]] : [ends[1], ends[2]]),
        ),
        [CRITERION, asa ? "ASA" : "AAS", SHORT],
        [`${S}${X} (m)`, a],
        [`Perimeter of △${S}${T}${X} (m)`, long + a + b],
      ],
      "Each cable is a transversal of the parallel beams. Find the alternate interior angles. For the criterion, ask if the side is between the two angles.",
    );
  },
  (i) => blanks(...draw(ASA_AAS, i), 0, 60, i, ANGLES_KIT),
  (i) => {
    const d = dice(i, 61);
    const [A, B, C, D] = at(["ABCD", "KLMN", "PQRS", "WXYZ", "EFGH"], i);
    const half = d.int(24, 42);
    const angle = d.int(95 - half + 3, 112);
    const asa = i % 2 === 1;
    const [x, m, b] = [d.int(3, 12), d.int(2, 5), d.signed(5)];
    const length = m * x + b + 6;
    return q(
      `Quadrilateral ${A}${B}${C}${D} has diagonal ${B}${D}. ${B}${D} bisects ∠${A}${B}${C}. ∠${A}${B}${C} = ${2 * half}°. ${
        asa
          ? `${B}${D} also bisects ∠${A}${D}${C}, and ∠${A}${D}${C} = ${2 * (180 - half - angle)}°.`
          : `∠${A} ≅ ∠${C}, and ∠${A} = ${angle}°.`
      } ${A}${D} = ${line(m, b + 6)} cm and ${C}${D} = ${length} cm. Use the ${asa ? "two pairs of angles from the bisector" : "given pair of angles, the pair of angles from the bisector"} and the shared side.`,
      [
        [`Measure of ∠${C}${B}${D} (degrees)`, half],
        [CRITERION, asa ? "ASA" : "AAS", SHORT],
        asa
          ? [`Measure of ∠${C}${D}${B} (degrees)`, 180 - half - angle]
          : [`Measure of ∠${C} (degrees)`, angle],
        ["x", x],
      ],
      `The bisector divides an angle into two equal angles. Find if ${B}${D} is between the two angles that you use.`,
    );
  },
  (i) => {
    const [p, last] = draw(ASA_AAS, i + 6);
    return plan(p, last, 62, i, ANGLES_KIT, criterionField(last, ANGLES_KIT.finals));
  },
  (i) => {
    const d = dice(i, 63);
    const [A, B, M, C, K] = at(["ABMCK", "PQRST", "DEFGH", "JKLMN", "UVWXY"], i);
    const [half, one, two] = [d.int(10, 20), d.int(12, 19), d.int(10, 18)];
    const angles = [`∠${K}${B}${M}`, `∠${B}${K}${M}`, `∠${K}${M}${B}`];
    if (i % 2) {
      const [left, right] = [d.int(35, 80), d.int(40, 85)];
      const [x, m, c] = [d.int(3, 9), d.int(2, 5), d.signed(5)];
      return q(
        `Points ${A}, ${B} and ${M} are on a horizontal beam, in this order. ${C} and ${K} are above the beam. ${A}${C} ∥ ${B}${K}, ${B}${C} ∥ ${M}${K}, and ${B} is the midpoint of ${A}${M}. ∠${C}${A}${B} = ${left}° and ∠${A}${B}${C} = ${right}°. ${A}${B} = ${line(m, c + 6)} ft and ${B}${M} = ${m * x + c + 6} ft. Find the parts of △${B}${M}${K} that you need to prove △${A}${B}${C} ≅ △${B}${M}${K}. Also find x and the third angle.`,
        [
          [`Measure of ∠${K}${B}${M} (degrees)`, left],
          [`Measure of ∠${K}${M}${B} (degrees)`, right],
          ["x", x],
          [`Measure of ∠${B}${K}${M} (degrees)`, 180 - left - right],
        ],
        `Line ${A}${M} is a transversal of each pair of parallel segments. Find the corresponding angles. Then use the midpoint.`,
      );
    }
    return q(
      `A bridge has points ${A}, ${B} and ${M} on a horizontal beam, in this order. ${C} and ${K} are above the beam. ${A}${C} ∥ ${B}${K}, ${B}${C} ∥ ${M}${K}, and ${B} is the midpoint of ${A}${M}. ${A}${M} = ${2 * half} ft, ${A}${C} = ${one} ft and ${B}${C} = ${two} ft. Find the parts that you need for △${A}${B}${C} ≅ △${B}${M}${K}. Then find the perimeter of △${B}${M}${K}.`,
      [
        choice(`Angle congruent to ∠${C}${A}${B}`, angles[0], angles[1], angles[2]),
        choice(`Angle congruent to ∠${A}${B}${C}`, angles[2], angles[0], angles[1]),
        [`${B}${M} (ft)`, half],
        [`Perimeter of △${B}${M}${K} (ft)`, half + one + two],
      ],
      `Line ${A}${M} is a transversal of each pair of parallel segments. Find the corresponding angles. Then use the midpoint.`,
    );
  },
  (i) => blanks(...draw(ASA_AAS, i + 3), 1, 64, i, ANGLES_KIT),
);

// ---------- 502: constructions ----------

const METHOD = "Postulate that proves the copy is congruent";
const METHODS = ["AAA", "SAS", "SSA", "SSS"];
const sidesFor = (d: Dice): [number, number, number] => {
  for (;;) {
    const three: [number, number, number] = [d.int(4, 13), d.int(3, 12), d.int(3, 12)];
    const largest = Math.max(...three);
    if (new Set(three).size === 3 && three[0] + three[1] + three[2] > 2 * largest + 1) return three;
  }
};
const construction = rotate(
  (i) => {
    const d = dice(i, 65);
    const [s, t] = mixLetters(d);
    const [base, right, left] = sidesFor(d);
    return q(
      `△${s} has ${s[0]}${s[1]} = ${base} cm, ${s[1]}${s[2]} = ${right} cm and ${s[2]}${s[0]} = ${left} cm. You construct △${t} ≅ △${s} with a compass and a straightedge. First you copy ${s[0]}${s[1]} as ${t[0]}${t[1]}. Then you draw one arc from ${t[0]} and one arc from ${t[1]}. The arcs intersect at ${t[2]}.`,
      [
        [`Radius of the arc with center ${t[0]} (cm)`, left],
        [`Radius of the arc with center ${t[1]} (cm)`, right],
        [METHOD, "SSS", METHODS],
      ],
      `Write which vertex of △${s} matches each center. The radius is the distance from this vertex to ${s[2]}.`,
    );
  },
  (i) => {
    const d = dice(i, 66);
    const [s, t] = mixLetters(d);
    const [one, two, angle] = [d.int(4, 9), d.int(10, 15), 5 * d.int(8, 28)];
    const flip = i % 2 === 1;
    const [v, w] = flip ? [1, 0] : [0, 1];
    return q(
      `In △${s}, ${s[v]}${s[w]} = ${one} cm, ${s[v]}${s[2]} = ${two} cm and ∠${s[v]} = ${angle}°. You construct △${t} ≅ △${s} from these three parts. First you copy ${s[0]}${s[1]} as ${t[0]}${t[1]}. Then you copy the angle and mark point ${t[2]} on the new ray.`,
      [
        [`Vertex where you copy the angle`, t[v], [...t].sort()],
        ["Measure of the angle that you copy (degrees)", angle],
        [`Distance from this vertex to ${t[2]} on the new ray (cm)`, two],
        [METHOD, "SAS", METHODS],
      ],
      "The angle must be between the two sides that you copy. Use the order of the letters in the congruence statement.",
    );
  },
  (i) => {
    const d = dice(i, 67);
    const [a, b] = [d.int(-6, 0), d.int(-5, 3)];
    const [p, w, h] = [d.pick([-3, -2, -1, 1, 2]), d.int(4, 8), d.int(2, 6)];
    const [dx, dy] = [d.int(2, 9), d.signed(6)];
    return q(
      `△ABC has vertices A${pt([a, b])}, B${pt([a + w, b])} and C${pt([a + p, b + h])}. You copy side AB as segment DE with D${pt([a + dx, b + dy])} and E${pt([a + dx + w, b + dy])}. An arc from D with radius AC and an arc from E with radius BC intersect at two points. F can be at each point. Find both possible positions of F.`,
      [
        ["x-coordinate of both points", a + dx + p],
        ["y-coordinate of the point above DE", b + dy + h],
        ["y-coordinate of the point below DE", b + dy - h],
      ],
      "Find how to go from A to C. Do the same movement from D. Then reflect this point in line DE.",
    );
  },
  (i) => {
    const d = dice(i, 68);
    const [s, t] = mixLetters(d);
    const [one, two, base] = [d.int(28, 65), d.int(70, 105), d.int(5, 16)];
    const j = d.int(0, 2);
    const g = (j + 1) % 3;
    return q(
      `In △${s}, ∠${s[j]} = ${one}°, ∠${s[g]} = ${two}° and ${s[j]}${s[g]} = ${base} cm. You construct △${t} ≅ △${s}. You start with segment ${t[g]}${t[j]}. Then you copy one angle at each end of the segment. The two new rays intersect at the last vertex.`,
      [
        [`Length of ${t[g]}${t[j]} (cm)`, base],
        [`Angle that you copy at ${t[g]} (degrees)`, two],
        [`Angle that you copy at ${t[j]} (degrees)`, one],
        ["Vertex where the two rays intersect", t[(j + 2) % 3], [...t].sort()],
      ],
      "Write the two triangle names one above the other. Then find the matching vertex for each end of the segment.",
    );
  },
  (i) => {
    const d = dice(i, 69);
    const [s, t] = mixLetters(d);
    const [base, right, left] = sidesFor(d);
    const swap = i % 3 !== 0;
    const [atFirst, atSecond] = swap ? [right, left] : [left, right];
    const correct = swap ? `△${order(t, [1, 0, 2])}` : `△${t}`;
    return q(
      `A student copies △${s} with ${s[0]}${s[1]} = ${base} cm, ${s[1]}${s[2]} = ${right} cm and ${s[2]}${s[0]} = ${left} cm. The student draws ${t[0]}${t[1]} = ${base} cm. The arc from ${t[0]} has the radius ${atFirst} cm. The arc from ${t[1]} has the radius ${atSecond} cm. The arcs intersect at ${t[2]}. Find the sides of the new triangle. Then write the correct congruence statement for the drawing.`,
      [
        [`${t[0]}${t[2]} (cm)`, atFirst],
        [`${t[1]}${t[2]} (cm)`, atSecond],
        choice(
          `△${s} ≅`,
          correct,
          ...[t, order(t, [1, 0, 2]), order(t, [2, 1, 0]), order(t, [0, 2, 1])]
            .map((n) => `△${n}`)
            .filter((n) => n !== correct),
        ),
      ],
      "Each radius is the length of a side of the new triangle. Match the equal sides before you write the statement.",
    );
  },
);

// ---------- 503: included angle and SAS ----------

/** Two sides, the angle between them in degrees, and the exact third side. */
const SAS_TRIANGLES = [
  [8, 3, 60, 7],
  [5, 8, 60, 7],
  [15, 7, 60, 13],
  [8, 15, 60, 13],
  [21, 5, 60, 19],
  [16, 21, 60, 19],
  [5, 3, 120, 7],
  [7, 8, 120, 13],
  [16, 5, 120, 19],
  [3, 4, 90, 5],
  [12, 5, 90, 13],
  [15, 8, 90, 17],
];
const includedAngle = rotate(
  (i) => {
    const d = dice(i, 70);
    const [s, t] = mixLetters(d);
    const j = d.int(0, 2);
    const [before, after] = [(j + 2) % 3, (j + 1) % 3];
    const [x, m, b] = [d.int(6, 18), d.int(2, 5), d.signed(9)];
    const value = m * x + b;
    return q(
      `In △${s} and △${t}, ${s[before]}${s[j]} ≅ ${t[before]}${t[j]} and ${s[j]}${s[after]} ≅ ${t[j]}${t[after]}. Also, the angles between these sides are congruent. ∠${s[before]} = (${line(m, b)})° and ∠${t[before]} = ${value}°. Name the angle between the two sides in each triangle. Then use SAS to find x.`,
      [
        [`Included angle in △${s}`, `∠${s[j]}`, [...s].map((c) => `∠${c}`).sort()],
        [`Included angle in △${t}`, `∠${t[j]}`, [...t].map((c) => `∠${c}`).sort()],
        ["x", x],
      ],
      "The included angle has its vertex at the letter that both sides contain. After SAS, all matching angles are equal.",
    );
  },
  (i) => {
    const d = dice(i, 71);
    const [s, t] = mixLetters(d);
    const [one, two, angle, third] = at(SAS_TRIANGLES, i);
    const scale = d.pick([1, 2, 3]);
    const j = d.int(0, 2);
    const [before, after] = [(j + 2) % 3, (j + 1) % 3];
    const [x, m] = [d.int(2, 6), d.int(2, 4)];
    const length = scale * third;
    return q(
      `In △${s}, ${s[before]}${s[j]} = ${scale * one} cm, ${s[j]}${s[after]} = ${scale * two} cm and ∠${s[j]} = ${angle}°. In △${t}, ${t[j]}${t[before]} = ${scale * one} cm and ${t[j]}${t[after]} = ${scale * two} cm. Which other fact gives △${s} ≅ △${t} by SAS? Use this fact. ${s[after]}${s[before]} = ${length} cm and ${t[after]}${t[before]} = ${line(m, length - m * x)} cm. Find x.`,
      [
        choice(
          "Fact that you need for SAS",
          `∠${t[j]} = ${angle}°`,
          `∠${t[before]} = ${angle}°`,
          `∠${t[after]} = ${angle}°`,
        ),
        ["x", x],
      ],
      "Find the vertex that the two known sides of the second triangle have in common. After SAS, the third sides are equal.",
    );
  },
  (i) => {
    const d = dice(i, 72);
    const [s, t] = mixLetters(d);
    const j = d.int(0, 2);
    const [known, other] = d.shuffle([(j + 1) % 3, (j + 2) % 3]);
    const angle = 5 * d.int(7, 25);
    const [x, m, b] = [d.int(3, 15), d.int(2, 6), d.signed(8)];
    const length = m * x + b + 10;
    return q(
      `In △${s} and △${t}, ∠${s[j]} = ∠${t[j]} = ${angle}° and ${s[j]}${s[known]} ≅ ${t[j]}${t[known]}. You want to prove △${s} ≅ △${t} by SAS. Choose the other pair of sides that you need. In this pair, the side of △${s} is ${line(m, b + 10)} mm long and the side of △${t} is ${length} mm long. Find x.`,
      [
        choice(
          "Other pair of sides",
          `${s[j]}${s[other]} ≅ ${t[j]}${t[other]}`,
          `${s[known]}${s[other]} ≅ ${t[known]}${t[other]}`,
          `${s[j]}${s[other]} ≅ ${t[known]}${t[other]}`,
        ),
        ["x", x],
      ],
      "The equal angles must be between the two pairs of sides. Both sides must have one end at the vertex of the angle.",
    );
  },
  (i) => {
    const d = dice(i, 73);
    const [N, P, M, L] = at(["NPML", "ABCD", "EFGH", "RSTU", "JKQV"], i);
    const [angle, near] = [d.int(20, 48), d.int(9, 24)];
    let [x, m, b] = [0, 0, 0];
    // The third side must be longer than the distance from the vertex to the shared side.
    while (m * x + b + 5 <= near) [x, m, b] = [d.int(2, 9), d.int(2, 5), d.signed(4)];
    const far = m * x + b + 5;
    const total = d.pick([true, false]);
    // The vertex of the included angle is not always the same letter position in the names.
    const named = (first: string) =>
      order(
        first + P + L,
        at(
          [
            [0, 1, 2],
            [2, 0, 1],
            [1, 2, 0],
          ],
          i,
        ),
      );
    const [one, two] = [named(N), named(M)];
    const angleAt = (a: string, v: string, b: string) => `∠${d.pick([a + v + b, b + v + a])}`;
    const included = angleAt(M, P, L);
    return q(
      `Triangles ${one} and ${two} share side ${P}${L}. ${N}${P} = ${M}${P} = ${near} cm and ${total ? `${P}${L} bisects ∠${N}${P}${M}, with ∠${N}${P}${M} = ${2 * angle}°` : `∠${N}${P}${L} = ∠${M}${P}${L} = ${angle}°`}. Use SAS. The third sides are ${N}${L} = ${line(m, b + 5)} cm and ${M}${L} = ${far} cm.`,
      [
        [
          `Included angle in △${two} for SAS`,
          included,
          d.shuffle([included, angleAt(P, M, L), angleAt(M, L, P)]),
        ],
        ["Measure of this included angle (degrees)", angle],
        ["x", x],
      ],
      `In each triangle, one side starts at ${P} and goes to a different point. The other side is the shared side. Find the angle between them.`,
    );
  },
);

// ---------- 504: insufficient data ----------

const ENOUGH = {
  sss: "Enough: SSS",
  sas: "Enough: SAS",
  ssa: "Not enough: the equal angles are not between the two sides",
  aaa: "Not enough: equal angles do not fix the size",
  two: "Not enough: only two pairs of parts are known",
} as const;
type Data = keyof typeof ENOUGH;
const DATA: Data[] = ["ssa", "sas", "aaa", "sss", "two"];
const VERDICTS = Object.values(ENOUGH).sort();
const VERDICT = "Is this enough to prove the triangles congruent?";
const insufficient = rotate(
  (i) => {
    const d = dice(i, 74);
    const [s, t] = mixLetters(d);
    const kind = at(DATA, i);
    const j = d.int(0, 2);
    const [g, h] = d.shuffle([(j + 1) % 3, (j + 2) % 3]);
    const side = (a: number, b: number) => `${s[a]}${s[b]} ≅ ${t[a]}${t[b]}`;
    const angle = (a: number) => `∠${s[a]} ≅ ∠${t[a]}`;
    const parts = {
      sss: [side(j, g), side(g, h), side(h, j)],
      sas: [side(j, g), side(j, h), angle(j)],
      ssa: [side(j, g), side(j, h), angle(g)],
      aaa: [angle(j), angle(g), angle(h)],
      two: [side(j, g), side(j, h)],
    }[kind];
    return q(
      `You know only these facts about △${s} and △${t}: ${d.shuffle(parts).join(", ")}. Decide if they prove △${s} ≅ △${t}. Also name the angle between sides ${s[j]}${s[g]} and ${s[j]}${s[h]}.`,
      [
        [VERDICT, ENOUGH[kind], VERDICTS],
        [
          `Angle between ${s[j]}${s[g]} and ${s[j]}${s[h]}`,
          `∠${s[j]}`,
          [...s].map((c) => `∠${c}`).sort(),
        ],
      ],
      "Count the pairs of sides and the pairs of angles. If there is one angle, find its position between or outside the two sides.",
    );
  },
  (i) => {
    const d = dice(i, 75);
    const base = d.int(-5, 1);
    const [foot, gap, h] = [d.int(6, 10), d.int(2, 5), d.int(3, 9)];
    const near = d.pick([true, false]);
    const [c1, c2] = near ? [foot - gap, foot + gap] : [foot + gap, foot - gap];
    return q(
      `A is at ${pt([base, 0])} and B is at ${pt([base + foot, h])}. △ABC₁ has C₁ at ${pt([base + c1, 0])}. The point (${num(base + foot)}, 0) is directly below B. C₂ is on the x-axis at the same distance from this point, but on its other side. For this reason, BC₂ = BC₁. Compare △ABC₁ with △ABC₂. A student knows only that AB, side BC and ∠A are equal in the two triangles.`,
      [
        ["x-coordinate of C₂", base + c2],
        ["Length AC₁", c1],
        ["Length AC₂", c2],
        [VERDICT, ENOUGH.ssa, VERDICTS],
      ],
      "Find the distance from C₁ to the point below B. Go the same distance to the other side. Then measure from A.",
    );
  },
  (i) => {
    const d = dice(i, 76);
    const [s, t] = mixLetters(d);
    const kind = at(DATA, i + 2);
    const [one, two, angle, third] = SAS_TRIANGLES[d.int(0, 8)];
    const k = d.pick([1, 2]);
    // The angle at vertex 1 is between sides 01 and 12.
    const long = 10 * k + d.int(0, 5);
    const facts = {
      sss: [`{0}{1} = ${k * one} cm, {1}{2} = ${k * two} cm, {2}{0} = ${k * third} cm`, 3, 0],
      sas: [`{0}{1} = ${k * one} cm, {1}{2} = ${k * two} cm, ∠{1} = ${angle}°`, 2, 1],
      ssa: [`{0}{1} = ${long} cm, {1}{2} = ${long - 2} cm, ∠{0} = ${d.int(25, 45)}°`, 2, 1],
      aaa: [`∠{0} = ${35 + d.int(0, 9)}°, ∠{1} = ${60 + i}°, ∠{2} = {last}°`, 0, 3],
      two: [`{0}{1} = ${k * one} cm, ∠{1} = ${angle}°`, 1, 1],
    }[kind] as [string, number, number];
    let text = facts[0];
    if (kind === "aaa") {
      const [a, b] = [...text.matchAll(/(\d+)°/g)].map((m) => Number(m[1]));
      text = text.replace("{last}", String(180 - a - b));
    }
    const show = (name: string) => text.replace(/\{(\d)\}/g, (_, n: string) => name[Number(n)]);
    return q(
      `Two people measure two triangles. Triangle 1: ${show(s)}. Triangle 2: ${show(t)}. They know no other measures. Is it certain that △${s} ≅ △${t}?`,
      [
        ["Number of pairs of equal sides", facts[1]],
        ["Number of pairs of equal angles", facts[2]],
        [VERDICT, ENOUGH[kind], VERDICTS],
      ],
      "Mark the equal parts on a sketch. Then check if the parts have the pattern of SSS or SAS.",
    );
  },
  (i) => {
    const d = dice(i, 77);
    const k = d.pick([2, 3, 4]);
    const [a, b, c] = sidesFor(d);
    const other = i % 3 === 1;
    const goal = i % 3 === 0 ? "aaa" : other ? "sss" : "two";
    const known = {
      aaa: "The student knows only that the three pairs of angles are equal",
      sss: "The student then replaces △DEF with a triangle that has the same three side lengths as △ABC. The student knows only these side lengths",
      two: "The student then replaces △DEF with a triangle that has DE = AB and EF = BC. The student knows only these two side lengths",
    }[goal];
    const first = goal === "aaa" ? "" : " in the first △DEF";
    return q(
      `△ABC has AB = ${a} cm, BC = ${b} cm and CA = ${c} cm. △DEF has the same three angles as △ABC, but each side of △DEF is ${k} times as long. ${known}. Find DE and FD${first}. Then decide if the facts that the student knows prove congruence.`,
      [
        [`DE${first} (cm)`, k * a],
        [`FD${first} (cm)`, k * c],
        [VERDICT, ENOUGH[goal], VERDICTS],
      ],
      "Compare matching sides. Two congruent triangles must have equal matching sides.",
    );
  },
  (i) => {
    const d = dice(i, 78);
    const [A, B, C, D] = d.shuffle([...at(["ABCD", "KLMN", "PQRS", "WXYZ", "EFGH"], i)]);
    const facts = {
      sss: `${A}${D} ≅ ${C}${D}`,
      sas: `∠${A}${B}${D} ≅ ∠${C}${B}${D}`,
      ssa: `∠${B}${A}${D} ≅ ∠${B}${C}${D}`,
    };
    const goal = at(["sss", "sas"] as const, i);
    const [x, m, b] = [d.int(3, 14), d.int(2, 5), d.signed(6)];
    const length = m * x + b + 8;
    return q(
      `Triangles ${A}${B}${D} and ${C}${B}${D} share side ${B}${D}. ${A}${B} ≅ ${C}${B}. ${A}${B} = ${line(m, b + 8)} cm and ${C}${B} = ${length} cm. You can add one fact from this list: ${facts.sss}; ${facts.sas}; ${facts.ssa}. Find x. Then choose the correct fact for each case.`,
      [
        ["x", x],
        [
          `Fact that gives a proof by ${goal.toUpperCase()}`,
          facts[goal],
          Object.values(facts).sort(),
        ],
        ["Fact that is not enough", facts.ssa, Object.values(facts).sort()],
      ],
      "Mark the shared side and the given pair of sides. Then test each fact. Is an angle between the two marked sides?",
    );
  },
);

export const b42: SkillQuestions[] = [
  ["decide-congruence-by-a-sequence-of-rigid-motions", congruence],
  ["determine-how-the-order-of-two-rigid-motions-affects-the-image", orderMatters],
  ["graph-the-image-of-a-figure-after-a-glide-reflection-or-othe", composition],
  ["identify-a-single-transformation-that-is-equivalent-to-a-com", twoReflections],
  ["recover-a-preimage-by-reversing-a-composition-of-rigid-motions", preimage],
  ["determine-whether-a-regular-polygon-will-tessellate-the-plan", regularTiles],
  ["determine-whether-a-tessellation-can-be-created-from-a-given", figureTiles],
  ["recognize-and-classify-a-tessellation", classify],
  ["identify-and-draw-lines-of-symmetry-for-two-dimensional-figu", lineSymmetry],
  ["use-the-exterior-angle-theorem-to-relate-exterior-and-remote", exteriorAngle],
  ["find-missing-measures-from-congruent-corresponding-parts", missingMeasures],
  ["identify-all-congruent-corresponding-parts-of-polygons-and-w", correspondingParts],
  ["write-two-column-proofs-and-paragraph-proofs-to-show-that-tw", definitionProofs],
  ["construct-a-congruent-triangle-from-specified-parts", construction],
  ["identify-the-included-angle-and-apply-the-sas-congruence-pos", includedAngle],
  ["reject-insufficient-data-for-triangle-congruence", insufficient],
  ["write-two-column-paragraph-and-flow-proofs-to-prove-triangle", sidesProofs],
  ["prove-triangle-congruence-with-the-sas-postulate", includedAngleProofs],
  ["use-properties-of-parallel-lines-midpoints-and-angle-bisecto", neededParts],
].map(([name, make]) => ({
  id: `math.us-hs.skill.${name as string}`,
  make: make as SkillQuestions["make"],
}));
