import { q, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
const pick = (label: string, correct: string, options: string[]): Field => [
  label,
  correct,
  options,
];
const num = (x: number) => String(x).replace("-", "−");
const yesNo = (label: string, pass: boolean): Field => [label, pass ? "Yes" : "No", ["Yes", "No"]];
/** ax + b as text. A coefficient of 1 is not shown. */
const lin = (a: number, b: number, v = "x") => {
  const first = `${a < 0 ? "−" : ""}${Math.abs(a) === 1 ? "" : Math.abs(a)}${v}`;
  return b === 0 ? first : `${first} ${b < 0 ? "−" : "+"} ${Math.abs(b)}`;
};
/** The same expression as an angle measure. */
const deg = (a: number, b: number, v = "x") =>
  b === 0 ? `${lin(a, 0, v)}°` : `(${lin(a, b, v)})°`;
const plus = (b: number) => (b === 0 ? "" : ` ${b < 0 ? "−" : "+"} ${Math.abs(b)}`);
const point = (x: number | string, y: number | string) =>
  `(${typeof x === "number" ? num(x) : x}, ${typeof y === "number" ? num(y) : y})`;
const listText = (items: string[]) => `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
const FRACTION_NOTE = "You can enter a fraction such as −3/4.";

const TRIANGLES = ["ABC", "DEF", "PQR", "XYZ", "JKL", "RST", "GHK", "MNP"];
const QUADS = ["ABCD", "EFGH", "JKLM", "PQRS", "WXYZ", "RSTU", "KLMN"];
const PERMUTATIONS = [
  [0, 1, 2],
  [2, 0, 1],
  [1, 0, 2],
  [2, 1, 0],
  [0, 2, 1],
  [1, 2, 0],
];
/** The values in a mixed order. */
const permute = <T>(list: T[], i: number) => at(PERMUTATIONS, i).map((k) => list[k]);
const seg = (p: string, r: string) => [p, r].sort().join("");
/** The side opposite each vertex of a triangle. */
const opposite = ([a, b, c]: string[]) => [seg(b, c), seg(a, c), seg(a, b)];
const orderField = (label: string, names: string[], values: number[]): Field => [
  label,
  names
    .map((name, k): [string, number] => [name, values[k]])
    .sort((p, r) => p[1] - r[1])
    .map(([name]) => name)
    .join(", "),
  PERMUTATIONS.map((p) => p.map((k) => names[k]).join(", ")).sort(),
];
const nameOfMax = (names: string[], values: number[]) => names[values.indexOf(Math.max(...values))];
const nameOfMin = (names: string[], values: number[]) => names[values.indexOf(Math.min(...values))];
const angles = (v: string[]) => v.map((p) => `∠${p}`);

// ---------- 525: side and angle inequalities in proofs and in context ----------

const TOWNS = [
  ["Hill", "Pond", "Barn"],
  ["Depot", "Market", "Airport"],
  ["Camp", "Lake", "Tower"],
  ["Dock", "Island", "Reef"],
  ["School", "Park", "Library"],
  ["Farm", "Mill", "Bridge"],
];
const COURSES = [
  ["Tree 1", "Tree 2", "Tree 3"],
  ["Flag 1", "Flag 2", "Flag 3"],
  ["Buoy 1", "Buoy 2", "Buoy 3"],
  ["Cone 1", "Cone 2", "Cone 3"],
];

const inequalitiesInContext = rotate(
  (i) => {
    const towns = at(TOWNS, i);
    const v = permute([38 + ((i * 5) % 17), 62 + ((i * 3) % 7)], 0);
    const [a, b, c] = permute([v[0], v[1], 180 - v[0] - v[1]], i);
    const pairs = [
      `${towns[1]} and ${towns[2]}`,
      `${towns[0]} and ${towns[2]}`,
      `${towns[0]} and ${towns[1]}`,
    ];
    return q(
      `A map shows ${towns[0]}, ${towns[1]} and ${towns[2]} at the corners of a triangle. The angle at ${towns[0]} is ${a}°. The angle at ${towns[1]} is ${b}°. Compare the straight distances between the places.`,
      [
        [`Angle at ${towns[2]}, in degrees`, c],
        pick("Two places that are nearest to each other", nameOfMin(pairs, [a, b, c]), pairs),
        pick("Two places that are farthest apart", nameOfMax(pairs, [a, b, c]), pairs),
      ],
      "Find the third angle first. Then find the side opposite each angle.",
    );
  },
  (i) => {
    const spots = at(COURSES, i);
    const base = 24 + ((i * 7) % 20);
    const [x, y, z] = permute([base, base + 3 + (i % 5), base + 11 + ((i * 3) % 7)], i + 1);
    return q(
      `${listText(spots)} are the corners of a triangular course. The full course is ${x + y + z} meters long. ${spots[1]} and ${spots[2]} are ${x} meters apart. ${spots[0]} and ${spots[2]} are ${y} meters apart. A runner turns at each corner. Find the corner with the largest interior angle and the corner with the smallest interior angle.`,
      [
        [`Distance between ${spots[0]} and ${spots[1]}, in meters`, z],
        pick("Corner with the largest interior angle", nameOfMax(spots, [x, y, z]), spots),
        pick("Corner with the smallest interior angle", nameOfMin(spots, [x, y, z]), spots),
      ],
      "Find the missing distance from the full length. Then find the corner that is opposite each side.",
    );
  },
  (i) => {
    const [z, w, x, y] = at(["ZWXY", "ABCD", "PQRS", "EFGH", "JKLM", "RSTU"], i).split("");
    const e = 98 + ((i * 7) % 51);
    const REASONS = [
      "The larger angle is opposite the longer side",
      "An exterior angle is greater than each remote interior angle",
      "The two angles of a linear pair add to 180°",
    ];
    const step = i % 2;
    const small = `∠${y}${w}${x}`;
    return q(
      `Point ${w} is between ${z} and ${x} on a line. Point ${y} is not on the line. In triangle ${w}${x}${y}, side ${w}${y} is longer than side ${x}${y}. Here is a proof that m∠${z}${w}${y} > m${small}. Step 1: the measure of ∠${x} is greater than the measure of one other angle of the triangle. Step 2: m∠${z}${w}${y} > m∠${x}. Step 3: use steps 1 and 2. Complete the proof. Then use m∠${z}${w}${y} = ${e}° to find limits for the other angles.`,
      [
        pick(
          `Step 1: the angle that is smaller than ∠${x}`,
          small,
          permute([small, `∠${w}${y}${x}`, `∠${z}${w}${y}`], i),
        ),
        pick(`Reason for step ${step + 1}`, REASONS[step], REASONS),
        [`m∠${x} must be greater than this number of degrees`, 180 - e],
        [`m∠${w}${y}${x} must be less than this number of degrees`, 2 * e - 180],
      ],
      `Find the angles that are opposite ${w}${y} and ${x}${y}. Angle ${z}${w}${y} is outside the triangle. It is equal to the sum of two angles of the triangle.`,
    );
  },
  (i) => {
    const [p, a, b] = at(["PAB", "SQR", "KLM", "TUV", "CDE", "WXY"], i).split("");
    const angle = [37, 52, 28, 61, 33, 56, 41, 67, 24, 49, 39, 58][i % 12];
    const what = at(["swimmer", "boat", "hiker", "drone"], i);
    const line = at(["straight shore", "straight pier", "straight road", "straight fence"], i);
    return q(
      `A ${what} is at point ${p}. Points ${a} and ${b} are on a ${line}. The path from ${p} to ${a} is perpendicular to the ${line}. The angle at ${b} between the path ${seg(b, p)} and the ${line} is ${angle}°. Put the three distances in order. The order also shows that the perpendicular path from ${p} is shorter than the other path.`,
      [
        [`m∠${a}${p}${b}, in degrees`, 90 - angle],
        orderField(
          "Distances from shortest to longest",
          [seg(a, b), seg(p, b), seg(p, a)],
          [90 - angle, 90, angle],
        ),
      ],
      `Triangle ${p}${a}${b} has a right angle at ${a}. Find the third angle. Then use the side opposite each angle.`,
    );
  },
  (i) => {
    const [a, b, c, d] = at(QUADS, i).split("");
    const big = 72 + ((i * 5) % 17);
    const mid = 58 + ((i * 3) % 7);
    const rest = 180 - big - mid;
    const kind = i % 5;
    // The angles opposite the shared path, then the other two. The path is the longest side of one triangle or of both.
    const shared = [big + (i % 4), rest - (i % 4), mid];
    const first = [[mid, rest, big], [mid, big, rest], shared, shared, shared][kind];
    const other = [big + 2, mid - 3, rest + 1];
    const second = [other, other, other, [mid, big, rest], [mid, rest, big]][kind];
    const paths = [seg(a, b), seg(b, c), seg(c, d), seg(a, d), seg(b, d)];
    // Law of sines, with the same length for the shared path in both triangles.
    const scale = Math.sin((second[0] * Math.PI) / 180) / Math.sin((first[0] * Math.PI) / 180);
    const size = (x: number) => Math.sin((x * Math.PI) / 180);
    const lengths = [
      size(first[1]) * scale,
      size(second[2]),
      size(second[1]),
      size(first[2]) * scale,
      size(second[0]),
    ];
    return q(
      `A park has the shape of quadrilateral ${a}${b}${c}${d}. A straight path ${seg(b, d)} divides it into triangles ${a}${b}${d} and ${b}${c}${d}. In triangle ${a}${b}${d}, m∠${a} = ${first[0]}° and m∠${a}${b}${d} = ${first[2]}°. In triangle ${b}${c}${d}, m∠${c} = ${second[0]}° and m∠${c}${b}${d} = ${second[1]}°. Find the longest of the five straight paths.`,
      [
        [`m∠${a}${d}${b}, in degrees`, first[1]],
        [`m∠${b}${d}${c}, in degrees`, second[2]],
        pick("Longest path", nameOfMax(paths, lengths), paths),
      ],
      `Find the longest side of each triangle. Path ${seg(b, d)} is in both triangles, so use it to compare them.`,
    );
  },
);

// ---------- 526: order of angles and sides ----------

const COEFFICIENTS = [
  [1, 2, 1],
  [2, 3, 1],
  [3, 1, 2],
  [2, 1, 1],
  [1, 3, 2],
  [3, 2, 2],
  [2, 1, 2],
];
const orderBoth = rotate(
  (i) => {
    const v = at(TRIANGLES, i).split("");
    const c = at(COEFFICIENTS, i);
    const total = c[0] + c[1] + c[2];
    const d = [at([-1, 4, -7, 9, 2], i), at([3, -5, 8, -2], i)];
    const x = Math.floor((180 - d[0] - d[1]) / total) - 1 - (i % 2);
    const all = [d[0], d[1], 180 - d[0] - d[1] - total * x];
    const m = c.map((k, j) => k * x + all[j]);
    return q(
      `Triangle ${v.join("")} has m∠${v[0]} = ${deg(c[0], all[0])}, m∠${v[1]} = ${deg(c[1], all[1])} and m∠${v[2]} = ${deg(c[2], all[2])}. Find x. Then put the angles and the sides in order.`,
      [
        ["x", x],
        orderField("Angles from smallest to largest", angles(v), m),
        orderField("Sides from shortest to longest", opposite(v), m),
      ],
      "The three angles add to 180°. Solve for x and find each angle. Then use the side opposite each angle.",
    );
  },
  (i) => {
    const v = at(TRIANGLES, i + 1).split("");
    const small = 27 + ((i * 7) % 24);
    const next = small + 5 + ((i * 3) % 11);
    const m = permute([small, next, 180 - small - next], i + 2);
    return q(
      `In triangle ${v.join("")}, m∠${v[0]} = ${m[0]}° and m∠${v[1]} = ${m[1]}°. Put the angles and the sides in order.`,
      [
        [`m∠${v[2]}, in degrees`, m[2]],
        orderField("Angles from smallest to largest", angles(v), m),
        orderField("Sides from shortest to longest", opposite(v), m),
      ],
      "Find the third angle first. The shortest side is opposite the smallest angle.",
    );
  },
  (i) => {
    const v = at(TRIANGLES, i + 3).split("");
    const base = 4 + ((i * 7) % 12);
    const s = permute([base + 0.8, base + 1.3 + (i % 3) / 5, base + 2.6 + (i % 4) / 2], i + 3).map(
      (x) => Number(x.toFixed(1)),
    );
    const names = opposite(v);
    return q(
      `Triangle ${v.join("")} has ${names[0]} = ${s[0]} cm, ${names[1]} = ${s[1]} cm and ${names[2]} = ${s[2]} cm. Put the sides and the angles in order.`,
      [
        orderField("Sides from shortest to longest", names, s),
        orderField("Angles from smallest to largest", angles(v), s),
      ],
      "Compare the side lengths first. Then find the angle that is opposite each side.",
    );
  },
  (i) => {
    const v = at(TRIANGLES, i + 5).split("");
    const names = opposite(v);
    const n = 9 + ((i * 5) % 11);
    const s = permute([n, n + 1 + (i % 2), n + 3 + (i % 4)], i + 1);
    const x = 3 + ((i * 3) % 5);
    const text = at(COEFFICIENTS, i + 2).map((c, k) => lin(c, s[k] - c * x));
    return q(
      `Triangle ${v.join("")} has a perimeter of ${s[0] + s[1] + s[2]} cm. The side lengths in centimeters are ${names[0]} = ${text[0]}, ${names[1]} = ${text[1]} and ${names[2]} = ${text[2]}. Find x. Then put the sides and the angles in order.`,
      [
        ["x", x],
        orderField("Sides from shortest to longest", names, s),
        orderField("Angles from smallest to largest", angles(v), s),
      ],
      "The three sides add to the perimeter. Solve for x and find each side. Then use the angle opposite each side.",
    );
  },
);

// ---------- Exterior angle inequality ----------

const exteriorInequality = rotate(
  (i) => {
    const letters = at(TRIANGLES, i + 2).split("");
    const [a, b, c] = permute(letters, i);
    const out = at(["W", "V", "U"], Math.floor(i / 2));
    const first = 34 + ((i * 11) % 29);
    let second = 41 + ((i * 7) % 26) + (i % 2);
    while (new Set([first, second, 180 - first - second]).size < 3) second += 1;
    // The numbers of the angles at a, b, c and of the exterior angle.
    const [n1, n2, n3, n4] = at(
      [
        [1, 3, 2, 4],
        [4, 2, 1, 3],
        [1, 2, 3, 4],
        [3, 4, 2, 1],
        [4, 1, 3, 2],
        [2, 3, 4, 1],
      ],
      i,
    );
    const both = (p: number, t: number) => `∠${Math.min(p, t)} and ∠${Math.max(p, t)}`;
    const options = [
      both(n1, n2),
      both(n1, n3),
      both(n2, n3),
      listText([n1, n2, n3].sort().map((k) => `∠${k}`)),
    ];
    return q(
      `Side ${b}${c} of triangle ${letters.join("")} continues past ${c} to point ${out}. The angles of the triangle are ∠${n1} at ${a}, ∠${n2} at ${b} and ∠${n3} at ${c}. The exterior angle at ${c} is ∠${n4}. The measures are m∠${n4} = ${first + second}° and m∠${n1} = ${first}°. Compare the angles.`,
      [
        [`m∠${n2}, in degrees`, second],
        pick(
          `All angles that are less than ∠${n4} in each triangle, not only in this one`,
          options[0],
          [...options].sort(),
        ),
      ],
      "The exterior angle is the sum of the two angles that do not touch it. Compare the sum with each part.",
    );
  },
  (i) => {
    const [a, b, c, d] = at(["ABCD", "EFGH", "PQRS", "XYZW", "JKLM", "RSTV"], i).split("");
    // D is on BC. The exterior angle at D belongs to the triangle with base angle "near".
    const [near, far] = i % 2 ? [c, b] : [b, c];
    const base = 28 + ((i * 7) % 27);
    const top = 17 + ((i * 5) % 19);
    const exterior = base + top;
    let last = 36 + ((i * 13) % 31);
    while (new Set([exterior, last, 180 - exterior - last]).size < 3) last += 1;
    return q(
      `Point ${d} is on side ${seg(b, c)} of triangle ${a}${b}${c}. In triangle ${[a, near, d].join("")}, m∠${near} = ${base}° and m∠${near}${a}${d} = ${top}°. Also, m∠${far} = ${last}°. Compare the angles in the figure.`,
      [
        [`m∠${a}${d}${far}, in degrees`, exterior],
        pick(
          `Angle that is less than ∠${a}${d}${far} in each figure of this type`,
          i % 4 < 2 ? `∠${near}` : `∠${near}${a}${d}`,
          i % 4 < 2
            ? [`∠${b}`, `∠${c}`, `∠${d}${a}${far}`]
            : [`∠${b}${a}${d}`, `∠${c}${a}${d}`, `∠${far}`],
        ),
        [`m∠${d}${a}${far}, in degrees`, 180 - exterior - last],
      ],
      `Angle ${a}${d}${far} is an exterior angle of triangle ${[a, near, d].join("")}. Find it first. Then find the last angle of triangle ${a}${d}${far}.`,
    );
  },
  (i) => {
    const [a, b, c] = permute(at(TRIANGLES, i + 1).split(""), i);
    const out = at(["W", "V", "U"], i);
    const e = 53 + ((i * 17) % 89);
    return q(
      `Side ${b}${c} of triangle ${[a, b, c].sort().join("")} continues past ${c} to point ${out}. The exterior angle ∠${a}${c}${out} measures ${e}°. Each angle of the triangle measures a whole number of degrees. Find the limits.`,
      [
        [`Greatest possible m∠${a}, in degrees`, e - 1],
        [`m∠${a}${c}${b}, in degrees`, 180 - e],
        yesNo(`Is ∠${a}${c}${out} greater than ∠${a}${c}${b}?`, e > 90),
      ],
      `The exterior angle is greater than each angle that does not touch it. Angle ${a}${c}${b} touches it, so you must calculate that angle.`,
    );
  },
  (i) => {
    const [a, b, c, d, e] = at(["ABCDE", "PQRST", "JKLMN", "UVWXY", "FGHKL"], i).split("");
    const [m, n, k] = [21 + ((i * 7) % 18), 14 + ((i * 5) % 13), 17 + ((i * 3) % 16)];
    const names = [`∠${a}${d}${b}`, `∠${d}${a}${c}`, `∠${d}${e}${c}`];
    return q(
      `Point ${d} is on side ${b}${c} of triangle ${a}${b}${c}. Point ${e} is on segment ${a}${d}. Segment ${e}${c} is drawn. The measures are m∠${d}${a}${c} = ${m}°, m∠${a}${c}${e} = ${n}° and m∠${e}${c}${d} = ${k}°. Use the exterior angles of triangles ${a}${e}${c} and ${e}${d}${c} to compare the angles.`,
      [
        [`m${names[2]}, in degrees`, m + n],
        [`m${names[0]}, in degrees`, m + n + k],
        orderField("Angles from smallest to largest", names, [m + n + k, m, m + n]),
      ],
      `Angle ${d}${e}${c} is outside triangle ${a}${e}${c}. Angle ${a}${d}${b} is outside triangle ${e}${d}${c}. Each exterior angle is greater than the two angles that do not touch it.`,
    );
  },
);

// ---------- 527: angles from side lengths ----------

const sideSet = (i: number) => {
  const x = 8 + ((i * 5) % 13);
  const d = 1 + (i % 4);
  return permute([x, x + d, x + d + 1 + (i % 3)], i);
};
const UNITS = ["cm", "m", "ft", "yd"];
const anglesFromSides = rotate(
  (i) => {
    const v = at(TRIANGLES, i + 1).split("");
    const s = sideSet(i);
    const names = opposite(v);
    const ask = (i + 1) % 3;
    const unit = at(UNITS, i);
    return q(
      `In triangle ${v.join("")}, ${names[2]} = ${s[2]} ${unit}, ${names[0]} = ${s[0]} ${unit} and ${names[1]} = ${s[1]} ${unit}. Put the angles in order.`,
      [
        [`Length of the side opposite ∠${v[ask]}, in ${unit}`, s[ask]],
        orderField("Angles from smallest to largest", angles(v), s),
      ],
      "The side opposite an angle does not touch the vertex of that angle. Match each angle with its opposite side.",
    );
  },
  (i) => {
    const v = at(TRIANGLES, i + 4).split("");
    const half = i % 2 ? 0.5 : 0;
    const s = sideSet(i + 4).map((x, k) => x + (k === 1 ? half : 0));
    const names = opposite(v);
    const hidden = i % 3;
    const [p, r] = [0, 1, 2].filter((k) => k !== hidden);
    const unit = at(UNITS, i + 1);
    return q(
      `The perimeter of triangle ${v.join("")} is ${s[0] + s[1] + s[2]} ${unit}. Two sides are ${names[p]} = ${s[p]} ${unit} and ${names[r]} = ${s[r]} ${unit}. Find the third side. Then put the angles in order.`,
      [
        [`Length of ${names[hidden]}, in ${unit}`, s[hidden]],
        orderField("Angles from smallest to largest", angles(v), s),
      ],
      "Subtract the two known sides from the perimeter. Then compare the three sides.",
    );
  },
  (i) => {
    const [a, b, c, d] = at(QUADS, i).split("");
    const shared = 13 + ((i * 4) % 9);
    const one = [
      [shared + 3, shared - 4],
      [shared - 5, shared - 2],
      [shared - 3, shared + 5],
      [shared + 2, shared + 4],
    ][i % 4];
    const two = [
      [shared - 1, shared + 4],
      [shared + 2, shared - 6],
      [shared - 4, shared - 3],
      [shared - 2, shared + 1],
      [shared + 6, shared + 1],
    ][i % 5];
    const names1 = [`∠${a}`, `∠${a}${b}${d}`, `∠${a}${d}${b}`];
    const names2 = [`∠${c}`, `∠${c}${b}${d}`, `∠${c}${d}${b}`];
    // Opposite sides: BD, AD, AB and BD, CD, BC.
    const s1 = [shared, one[1], one[0]];
    const s2 = [shared, two[1], two[0]];
    return q(
      `Segment ${seg(b, d)} divides quadrilateral ${a}${b}${c}${d} into two triangles. The lengths are ${seg(a, b)} = ${one[0]} cm, ${seg(a, d)} = ${one[1]} cm, ${seg(b, d)} = ${shared} cm, ${seg(b, c)} = ${two[0]} cm and ${seg(c, d)} = ${two[1]} cm. Compare the angles in each triangle.`,
      [
        pick(`Largest angle of triangle ${a}${b}${d}`, nameOfMax(names1, s1), names1),
        pick(`Smallest angle of triangle ${a}${b}${d}`, nameOfMin(names1, s1), names1),
        orderField(`Angles of triangle ${b}${c}${d} from smallest to largest`, names2, s2),
      ],
      "Work with one triangle at a time. Write the three sides of that triangle. Then find the angle opposite each side.",
    );
  },
  (i) => {
    const v = at(TRIANGLES, i + 6).split("");
    const names = opposite(v);
    const base = 14 + ((i * 5) % 17);
    const [more, less] = [2 + (i % 5), 1 + ((i * 2) % 7)];
    const values = [base, i % 3 === 2 ? base + more + 3 : base - less, base + more];
    const s = permute(values, i + 1);
    const known = s.indexOf(base);
    const others = [0, 1, 2].filter((k) => k !== known);
    const compare = (k: number) =>
      `${names[k]} is ${Math.abs(s[k] - base)} cm ${s[k] > base ? "longer" : "shorter"} than ${names[known]}`;
    return q(
      `In triangle ${v.join("")}, ${names[known]} = ${base} cm. Side ${compare(others[0])}. Side ${compare(others[1])}. Find the other sides. Then put the angles in order.`,
      [
        [`Length of ${names[others[0]]}, in cm`, s[others[0]]],
        [`Length of ${names[others[1]]}, in cm`, s[others[1]]],
        orderField("Angles from smallest to largest", angles(v), s),
      ],
      "Find the two lengths first. Then match each side with the angle that it does not touch.",
    );
  },
);

// ---------- 528: sides from angle measures ----------

const angleSet = (i: number) => {
  const a = 24 + ((i * 11) % 29);
  const b = a + 4 + ((i * 5) % 13);
  return permute([a, b, 180 - a - b], i);
};
const sidesFromAngles = rotate(
  (i) => {
    const v = at(TRIANGLES, i + 3).split("");
    const m = angleSet(i);
    const hidden = (i + 2) % 3;
    const [p, r] = [0, 1, 2].filter((k) => k !== hidden);
    return q(
      `In triangle ${v.join("")}, angle ${v[p]} measures ${m[p]}° and angle ${v[r]} measures ${m[r]}°. Put the sides in order.`,
      [
        [`m∠${v[hidden]}, in degrees`, m[hidden]],
        orderField("Sides from shortest to longest", opposite(v), m),
      ],
      "The three angles add to 180°. After you find the third angle, find the side that does not touch each vertex.",
    );
  },
  (i) => {
    const v = at(TRIANGLES, i + 5).split("");
    const small = 19 + ((i * 7) % 24);
    const m = permute([small, 90 - small, 90], i + 2);
    const right = m.indexOf(90);
    const known = (right + 1 + (i % 2)) % 3;
    const hidden = 3 - right - known;
    return q(
      `Triangle ${v.join("")} has a right angle at ${v[right]}. Angle ${v[known]} measures ${m[known]}°. Put the sides in order.`,
      [
        [`m∠${v[hidden]}, in degrees`, m[hidden]],
        orderField("Sides from shortest to longest", opposite(v), m),
      ],
      "A right angle measures 90°. Find the third angle. The longest side is opposite the largest angle.",
    );
  },
  (i) => {
    const [a, b, c, d] = at(QUADS, i + 2).split("");
    // Angles at A, ABD, ADB and at C, CBD, CDB.
    const one = angleSet(i + 3);
    // The two angles at B and the two angles at D must each have a sum that is less than 180°.
    let turn = i * 7 + 1;
    while ([1, 2].some((k) => one[k] + angleSet(turn)[k] >= 175)) turn += 1;
    const two = angleSet(turn);
    const names1 = [seg(b, d), seg(a, d), seg(a, b)];
    const names2 = [seg(b, d), seg(c, d), seg(b, c)];
    return q(
      `Segment ${seg(b, d)} divides quadrilateral ${a}${b}${c}${d} into two triangles. In triangle ${a}${b}${d}, m∠${a} = ${one[0]}° and m∠${a}${b}${d} = ${one[1]}°. In triangle ${b}${c}${d}, m∠${c} = ${two[0]}° and m∠${c}${d}${b} = ${two[2]}°. Compare the sides in each triangle.`,
      [
        [`m∠${a}${d}${b}, in degrees`, one[2]],
        pick(`Longest side of triangle ${a}${b}${d}`, nameOfMax(names1, one), names1),
        [`m∠${c}${b}${d}, in degrees`, two[1]],
        pick(`Shortest side of triangle ${b}${c}${d}`, nameOfMin(names2, two), names2),
      ],
      "Find the third angle of each triangle. Then compare the sides of one triangle at a time.",
    );
  },
  (i) => {
    const v = at(TRIANGLES, i + 7).split("");
    const base = 47 + ((i * 5) % 14);
    const change = (4 + ((i * 3) % 13)) * (i % 2 ? -1 : 1);
    const values = [base, base + change, 180 - 2 * base - change];
    const slots = at(PERMUTATIONS, i + 3);
    const m = slots.map((k) => values[k]);
    const [known, second, hidden] = [slots.indexOf(0), slots.indexOf(1), slots.indexOf(2)];
    return q(
      `In triangle ${v.join("")}, m∠${v[known]} = ${base}°. Angle ${v[second]} is ${Math.abs(change)}° ${change > 0 ? "larger" : "smaller"} than angle ${v[known]}. Put the sides in order.`,
      [
        [`m∠${v[hidden]}, in degrees`, m[hidden]],
        orderField("Sides from shortest to longest", opposite(v), m),
      ],
      `Find angle ${v[second]} first. Then use the angle sum to find angle ${v[hidden]}.`,
    );
  },
);

// ---------- 529: indirect reasoning with integers and geometry ----------

const SALES = [
  ["soft drinks", "small drinks", "large drinks"],
  ["tickets", "child tickets", "adult tickets"],
  ["boxes", "small boxes", "large boxes"],
  ["plants", "small plants", "large plants"],
];
const parity = (even: boolean) => (even ? "even" : "odd");
const parityField = (label: string, even: boolean): Field => [
  label,
  even ? "Even" : "Odd",
  ["Even", "Odd"],
];

const indirectIntegers = rotate(
  (i) => {
    const p = [3, 5, 7, 1, 9, 11][(i * 5) % 6];
    const r = 1 + ((i * 4) % 9);
    const square = i % 4 === 3;
    // The claim is that n is even or odd. The assumption is the other one.
    const assumeOdd = square || i % 4 !== 1;
    const e = square ? `n²${plus(r)}` : lin(p, r, "n");
    const [a, b] = square ? [4, 1 + r] : assumeOdd ? [2 * p, p + r] : [2 * p, r];
    const even = b % 2 === 0;
    return q(
      `Let n be an integer. Prove indirectly: if ${e} is ${parity(!even)}, then n is ${parity(assumeOdd)}. ${square ? "Use the fact (2k + 1)² = 4k² + 4k + 1." : "For an integer k, 2k is an even integer and 2k + 1 is an odd integer."} Start with the correct assumption. Then write ${e} with k.`,
      [
        pick("Assumption", `n is ${parity(!assumeOdd)}`, [
          "n is even",
          "n is odd",
          `${e} is even`,
          `${e} is odd`,
        ]),
        ...(square
          ? ([[`${e} = 4k² + 4k + c. Value of c`, b]] as Field[])
          : ([
              [`${e} = ak + b. Value of a`, a],
              [`${e} = ak + b. Value of b`, b],
            ] as Field[])),
        parityField(`From the assumption, ${e} is`, even),
      ],
      "Assume that the conclusion is false. Replace n with the correct expression in k. Then compare the result with the given fact.",
    );
  },
  (i) => {
    const j = Math.floor(i / 2);
    const p = [3, 5, 1, 7, 9, 11][j % 6];
    const other = j % 2 === 1;
    const first = p === 1 ? "" : p;
    if (i % 2 === 0) {
      const r = (i * 3) % 10;
      const e = `${first}xy${plus(r)}`;
      // Other: the claim is that one number is even. The opposite is that both are odd.
      const y = 3 + 2 * (j % 3);
      const [a, b] = other ? [2 * p * y, p * y + r] : [2 * p, r];
      return q(
        `Let x and y be integers. Prove indirectly: if ${e} is ${parity((r % 2 === 0) === other)}, then ${other ? "at least one of x and y is even" : "x and y are both odd"}. Find the assumption. Then examine one case of it: ${other ? `x = 2k + 1 and y = ${y}` : "x = 2k"}, where k is an integer. In this case, ${e} = ${other ? "ak + b" : "a(ky) + b"}.`,
        [
          pick("Assumption", other ? "Both x and y are odd" : "At least one of x and y is even", [
            "At least one of x and y is even",
            "At least one of x and y is odd",
            "Both x and y are even",
            "Both x and y are odd",
          ]),
          ["Value of a", a],
          ["Value of b", b],
          parityField(`In this case, ${e} is`, b % 2 === 0),
        ],
        "Assume that the conclusion is false. The opposite of “both” is “not both”. The opposite of “at least one” is “none”. Then replace x and multiply.",
      );
    }
    const c = [5, 1, 3, 7, 9, 13][j % 6];
    const t = 2 + ((i * 3) % 9);
    const e = `${first}x + ${c === 1 ? "" : c}y + ${t}`;
    const constant = other ? c + t : t;
    const mixed = "One of x and y is even and the other is odd";
    const same = "x and y are both even or both odd";
    return q(
      `Let x and y be integers. Prove indirectly: if ${e} is ${parity(constant % 2 === 1)}, then ${other ? same : "one of x and y is even and the other is odd"}. Find the assumption. Then examine the case x = 2m and y = ${other ? "2k + 1" : "2k"}, where m and k are integers. In this case, ${e} = am + bk + c.`,
      [
        pick("Assumption", other ? mixed : same, [
          mixed,
          same,
          "x and y are both odd",
          "At least one of x and y is even",
        ]),
        ["Value of a", 2 * p],
        ["Value of b", 2 * c],
        ["Value of c", constant],
        parityField(`In this case, ${e} is`, constant % 2 === 0),
      ],
      "Assume that the conclusion is false. List the possible types for x and y. Then replace x and y, and combine the numbers.",
    );
  },
  (i) => {
    const d = [3, 4, 5, 6, 7, 2, 8, 9, 10, 11, 12, 13][i % 12];
    if (i % 2) {
      const extra = 2 + ((i * 3) % 5);
      return q(
        `Let n be an integer. Prove indirectly: if ${extra === 1 ? "" : extra}n² is not a multiple of ${d * d}, then n is not a multiple of ${d}. Find the assumption. The assumption means that n = ak for an integer k. Then find ${extra}n².`,
        [
          pick("Assumption", `n is a multiple of ${d}`, [
            `n is a multiple of ${d}`,
            `n is not a multiple of ${d}`,
            `${extra}n² is not a multiple of ${d * d}`,
            `n is a multiple of ${d * d}`,
          ]),
          ["Value of a in n = ak", d],
          [`${extra}n² = ck². Value of c`, extra * d * d],
          [`${extra}n² = ${d * d}(mk²). Value of m`, extra],
        ],
        "Assume that the conclusion is false. Multiply n by n. Then find the multiple that contradicts the given fact.",
      );
    }
    const m = 2 + ((i * 5) % 7);
    return q(
      `Let n be an integer. Prove indirectly: if n is not a multiple of ${d}, then n is not a multiple of ${d * m}. Find the assumption. The assumption means that n = ak for an integer k. Then write n as a multiple of ${d}.`,
      [
        pick("Assumption", `n is a multiple of ${d * m}`, [
          `n is a multiple of ${d}`,
          `n is a multiple of ${d * m}`,
          `n is not a multiple of ${d}`,
          `n is not a multiple of ${d * m}`,
        ]),
        ["Value of a in n = ak", d * m],
        [`n = ${d}(ck). Value of c`, m],
      ],
      `Assume that the conclusion is false. Then divide the multiplier of k by ${d}.`,
    );
  },
  (i) => {
    const [all, small, large] = at(SALES, i);
    const [low, high] = [2 + (i % 3), 4 + ((i * 2) % 5) + (i % 3)];
    const total = 60 + ((i * 25) % 90);
    const least = 21 + ((i * 7) % 30);
    const income = high * (least - 1) + low * (total - least + 1);
    return q(
      `A shop sells ${total} ${all}. It sells only ${small} at ${low} dollars each and ${large} at ${high} dollars each. The income is more than ${income} dollars. Prove indirectly that the shop sells at least ${least} ${large}. Find the numbers for the proof.`,
      [
        [`Assumption: the shop sells at most this number of ${large}`, least - 1],
        [`At this limit, the number of ${small}`, total - least + 1],
        ["Greatest possible income from the assumption, in dollars", income],
      ],
      "The number of items is a whole number. Find the opposite of “at least”. Then find the income at the limit.",
    );
  },
  (i) => {
    const [a, b, c] = at(TRIANGLES, i + 2).split("");
    if (i % 2) {
      const t = 90 + ((i * 7) % 31);
      return q(
        `Triangle ${a}${b}${c} has ${seg(a, b)} = ${seg(a, c)}, so m∠${b} = m∠${c}. Prove indirectly that angle ${b} cannot measure ${t}°. Find the assumption and the numbers for the contradiction.`,
        [
          pick("Assumption", `m∠${b} = ${t}°`, [
            `m∠${b} = ${t}°`,
            `m∠${b} ≠ ${t}°`,
            `m∠${a} = ${t}°`,
            `m∠${b} < ${t}°`,
          ]),
          [`From the assumption, m∠${b} + m∠${c}, in degrees`, 2 * t],
          [`From the angle sum, m∠${a} would be this number of degrees`, 180 - 2 * t],
        ],
        "Assume that the angle has this measure. The other equal angle has the same measure. Then use the angle sum of a triangle.",
      );
    }
    const known = 96 + ((i * 7) % 47);
    const t = 180 - known + ((i * 5) % 23);
    return q(
      `In triangle ${a}${b}${c}, m∠${c} = ${known}°. Prove indirectly that m∠${a} < ${t}°. Find the assumption and the numbers for the contradiction.`,
      [
        pick("Assumption", `m∠${a} ≥ ${t}°`, [
          `m∠${a} < ${t}°`,
          `m∠${a} ≤ ${t}°`,
          `m∠${a} > ${t}°`,
          `m∠${a} ≥ ${t}°`,
        ]),
        [`Least value of m∠${a} + m∠${c} from the assumption, in degrees`, known + t],
        [`Greatest value of m∠${b} from the assumption, in degrees`, 180 - known - t],
      ],
      "The opposite of “less than” includes the limit. Use the limit and the angle sum of a triangle.",
    );
  },
);

// ---------- 530: indirect proofs of algebraic and geometric statements ----------

const SYMBOLS = ["<", "≤", ">", "≥"];
const FLIP: Record<string, string> = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" };
const NOT: Record<string, string> = { "<": "≥", "≥": "<", ">": "≤", "≤": ">" };
const relations = (left: string, right: string) => SYMBOLS.map((s) => `${left} ${s} ${right}`);
const PRICES = [
  ["bracelets", "bracelet", "dollars", "costs"],
  ["packages", "package", "kilograms", "weighs"],
  ["trips", "trip", "minutes", "takes"],
  ["books", "book", "dollars", "costs"],
  ["ropes", "rope", "meters", "measures"],
];

const indirectProofs = rotate(
  (i) => {
    const n = ((i * 5) % 13) - 6 || 8;
    const c = [-4, 5, -3, 2, -6, 7, -2, 3][i % 8];
    const d = ((i * 7) % 17) - 8 || 9;
    const given = at(SYMBOLS, i * 3 + Math.floor(i / 4));
    const conclusion = c < 0 ? FLIP[given] : given;
    const assumed = NOT[conclusion];
    const e = c * n + d;
    return q(
      `Write an indirect proof: if ${lin(c, d)} ${given} ${num(e)}, then x ${conclusion} ${num(n)}. Start with the assumption. Multiply both sides of the assumption by ${num(c)}. Then ${d > 0 ? `add ${d}` : `subtract ${-d}`}.`,
      [
        pick("Assumption", `x ${assumed} ${num(n)}`, relations("x", num(n))),
        pick(`Symbol after you multiply by ${num(c)} (${num(c)}x ? number)`, NOT[given], SYMBOLS),
        [`Number after you multiply by ${num(c)} (${num(c)}x ? number)`, c * n],
        pick(
          "Last statement, which contradicts the given fact",
          `${lin(c, d)} ${NOT[given]} ${num(e)}`,
          relations(lin(c, d), num(e)),
        ),
      ],
      "Assume that the conclusion is false. Examine the case of equality with care. If you multiply by a negative number, change the direction of the symbol.",
    );
  },
  (i) => {
    const n = 2 + ((i * 3) % 8);
    const p = 1 + (i % 4);
    const d = [8, -3, 5, -7, 11, 4, -9][i % 7];
    const e = p * n * n + d;
    const square = `${p === 1 ? "" : p}x²${plus(d)}`;
    const conclusion = at(["≤", "≥", "<", ">"], i);
    const assumed = NOT[conclusion];
    return q(
      `The number x is positive. Write an indirect proof: if ${square} ${conclusion} ${num(e)}, then x ${conclusion} ${n}. Start with the assumption. Then find the limits for x² and for ${square}.`,
      [
        pick("Assumption", `x ${assumed} ${n}`, relations("x", String(n))),
        [`From the assumption, x² ${assumed} this number`, n * n],
        ...(p === 1
          ? []
          : ([[`From the assumption, ${p}x² ${assumed} this number`, p * n * n]] as Field[])),
        pick(
          "Last statement, which contradicts the given fact",
          `${square} ${assumed} ${num(e)}`,
          relations(square, num(e)),
        ),
      ],
      "Assume that the conclusion is false. For positive numbers, a larger number has a larger square.",
    );
  },
  (i) => {
    const [many, one, unit, verb] = at(PRICES, i);
    const count = 2 + (i % 4);
    const limit = 12 + ((i * 7) % 25);
    const gap = 1 + ((i * 3) % (count + 3));
    const over = i % 2 === 0;
    const total = count * limit + (over ? gap : -gap);
    const options = [
      `Each ${one} ${verb} at most ${limit} ${unit}`,
      `Each ${one} ${verb} at least ${limit} ${unit}`,
      `At least one ${one} ${verb} at most ${limit} ${unit}`,
      `At least one ${one} ${verb} at least ${limit} ${unit}`,
    ];
    return q(
      `The total for ${count} ${many} is ${total} ${unit}. Write an indirect proof that at least one ${one} ${verb} ${over ? "more" : "less"} than ${limit} ${unit}.`,
      [
        pick("Assumption", options[over ? 0 : 1], options),
        [
          `${over ? "Greatest" : "Least"} possible total from the assumption, in ${unit}`,
          count * limit,
        ],
        [`Difference between this total and the true total, in ${unit}`, gap],
      ],
      `The opposite of “at least one is ${over ? "more" : "less"}” is a statement about all ${count} ${many}. Use the limit for each one to find the total.`,
    );
  },
  (i) => {
    const [a, b, c] = permute(at(TRIANGLES, i).split(""), i);
    const known = 34 + ((i * 13) % 71);
    const exact = Math.floor((180 - known) / 2);
    const low = i % 2 === 0;
    const t = low ? exact - 1 - (i % 6) : exact + 2 + (i % 5);
    const sum = known + 2 * t;
    const options = [
      `m∠${b} and m∠${c} are both less than ${t}°`,
      `m∠${b} and m∠${c} are both greater than ${t}°`,
      `Only one of m∠${b} and m∠${c} is less than ${t}°`,
      `At least one of m∠${b} and m∠${c} is greater than ${t}°`,
    ];
    const compare = ["less than", "equal to", "greater than"].map(
      (s) => `The angle sum is ${s} 180°`,
    );
    return q(
      `In triangle ${[a, b, c].sort().join("")}, m∠${a} = ${known}°. Write an indirect proof that ${low ? `at least one of the angles ${b} and ${c} measures ${t}° or more` : `the angles ${b} and ${c} do not both measure more than ${t}°`}.`,
      [
        pick("Assumption", options[low ? 0 : 1], options),
        [
          `From the assumption, the angle sum is ${low ? "less" : "greater"} than this number of degrees`,
          sum,
        ],
        pick(
          "Result that contradicts the Triangle Angle-Sum Theorem",
          compare[low ? 0 : 2],
          compare,
        ),
      ],
      "Write the opposite of the statement that you must prove. Use the limit for each unknown angle. Then add the three angles.",
    );
  },
);

// ---------- 531: Triangle Inequality Theorem in context and proofs ----------

const BORDERS = ["garden", "sail", "sign", "field", "flag", "roof panel"];
const RODS = [
  [8, 10, 12, 18],
  [3, 5, 9, 12],
  [4, 6, 7, 15],
  [5, 7, 12, 16],
  [2, 6, 7, 9],
  [6, 9, 10, 20],
  [3, 8, 10, 11],
  [4, 9, 13, 14],
  [7, 11, 12, 13],
  [5, 7, 11, 18],
  [6, 8, 15, 22],
  [9, 10, 17, 19],
];
const triples = (r: number[]) => [
  [r[0], r[1], r[2]],
  [r[0], r[1], r[3]],
  [r[0], r[2], r[3]],
  [r[1], r[2], r[3]],
];
const triangleInequalityInContext = rotate(
  (i) => {
    const a = 6 + ((i * 5) % 11);
    const b = a + 2 + ((i * 3) % 9);
    const what = at(BORDERS, i);
    const [x, y] = i % 2 ? [b, a] : [a, b];
    return q(
      `A ${what} is a triangle. Two sides measure ${x} m and ${y} m. The third side is a whole number of meters. Find the limits for the third side and for a border around the ${what}.`,
      [
        ["Smallest possible third side, in meters", b - a + 1],
        ["Greatest possible third side, in meters", a + b - 1],
        ["Greatest possible perimeter, in meters", 2 * (a + b) - 1],
      ],
      "The sum of two sides must be greater than the third side. The sum cannot be equal to the third side.",
    );
  },
  (i) => {
    const y = 6 + ((i * 5) % 9);
    const x = 3 + (i % 3) + (i % 2);
    const kind = i % 3;
    const z = x + y + [3, 0, -2][kind] + (kind === 0 ? i % 4 : 0);
    const lengths = [x, y, z].sort((p, r) => p - r);
    const compare = ["Less than", "Equal to", "Greater than"];
    return q(
      `Straight pieces of wood measure ${permute(lengths, i).join(" cm, ")} cm. A student must decide if the pieces can form a triangle. Compare the sum of the two shorter pieces with the longest piece. Then keep the two longer pieces and find a new third piece.`,
      [
        ["Sum of the two shorter pieces, in cm", lengths[0] + lengths[1]],
        pick(
          "This sum compared with the longest piece",
          compare[Math.sign(lengths[0] + lengths[1] - lengths[2]) + 1],
          compare,
        ),
        [
          "Smallest whole number of cm that forms a triangle with the two longer pieces",
          lengths[2] - lengths[1] + 1,
        ],
      ],
      "In a triangle, the sum of the two shorter sides is greater than the longest side. Use this fact also for the new piece.",
    );
  },
  (i) => {
    const rods = at(RODS, i);
    const good = triples(rods).filter(([x, y, z]) => x + y > z);
    const perimeters = good.map(([x, y, z]) => x + y + z);
    return q(
      `You have four straight pieces of wood. They measure ${rods.join(" in., ")} in. You use three full pieces for each triangle. Examine each group of three pieces.`,
      [
        ...triples(rods).map(([x, y, z]) =>
          yesNo(`Do ${x} in., ${y} in. and ${z} in. form a triangle?`, x + y > z),
        ),
        ["Greatest perimeter of a possible triangle, in inches", Math.max(...perimeters)],
        ["Smallest perimeter of a possible triangle, in inches", Math.min(...perimeters)],
      ],
      "Four pieces give four groups of three. In each group, add the two shorter pieces and compare the sum with the longest piece.",
    );
  },
  (i) => {
    const s = 4 + ((i * 5) % 11);
    const l = i % 2 ? 2 * s - 1 - (i % 3) : 2 * s + (i % 3);
    const both = 2 * s > l;
    const what = at(BORDERS, i + 2);
    return q(
      `A ${what} is a triangle with two equal sides. One side measures ${i % 4 < 2 ? s : l} ft. Another side measures ${i % 4 < 2 ? l : s} ft. The third side is equal to one of these two sides. Find all possible triangles.`,
      [
        ["Number of possible lengths for the third side", both ? 2 : 1],
        ["Greatest possible perimeter, in feet", s + 2 * l],
        ["Smallest possible perimeter, in feet", both ? 2 * s + l : s + 2 * l],
      ],
      "Try each of the two lengths as the third side. Keep only a group that agrees with the Triangle Inequality Theorem.",
    );
  },
  (i) => {
    const [a, b, c, d] = at(QUADS, i).split("");
    const [x, y, z] = [5 + ((i * 3) % 10), 4 + ((i * 7) % 9), 3 + ((i * 5) % 8)];
    return q(
      `A walker goes from ${a} to ${b}, then to ${c}, then to ${d}. These points are the corners of quadrilateral ${a}${b}${c}${d}. The lengths are ${seg(a, b)} = ${x} km, ${seg(b, c)} = ${y} km and ${seg(c, d)} = ${z} km. Prove that the straight path ${seg(a, d)} is shorter than this walk. Draw diagonal ${seg(a, c)}. Use triangle ${a}${b}${c} and then triangle ${a}${c}${d}.`,
      [
        [`Triangle ${a}${b}${c}: ${seg(a, c)} is less than this number of km`, x + y],
        [`Triangle ${a}${c}${d}: ${seg(a, d)} is less than this number of km`, x + y + z],
        [`Greatest possible whole number of km for ${seg(a, d)}`, x + y + z - 1],
      ],
      `In each triangle, one side is less than the sum of the other two sides. The limit for ${seg(a, c)} helps you to find the limit for ${seg(a, d)}.`,
    );
  },
);

// ---------- 532: three lengths and the range of the third side ----------

const lengthSet = (i: number) => {
  const x = 3 + ((i * 5) % 8);
  const y = x + 1 + ((i * 3) % 5);
  return [x, y, x + y + [-2, 0, 3, -1, 0, 1][i % 6]];
};
const thirdSide = rotate(
  (i) => {
    const one = lengthSet(i);
    const two = lengthSet(i * 5 + 3 + (i % 2));
    const shortest = (s: number[]) => s.reduce((p, x) => p + x) - Math.max(...s);
    const text = (s: number[], k: number) => permute(s, k).join(" cm, ") + " cm";
    return q(
      `Set 1 has the lengths ${text(one, i + 1)}. Set 2 has the lengths ${text(two, i + 3)}. Decide if each set can form a triangle.`,
      [
        ["Set 1: sum of the two shortest lengths, in cm", shortest(one)],
        yesNo("Can set 1 form a triangle?", one[0] + one[1] > one[2]),
        ["Set 2: sum of the two shortest lengths, in cm", shortest(two)],
        yesNo("Can set 2 form a triangle?", two[0] + two[1] > two[2]),
      ],
      "Find the longest length in each set. The sum of the other two lengths must be greater than the longest length.",
    );
  },
  (i) => {
    const step = [1, 0.5, 0.1][i % 3];
    const a = Number((4 + ((i * 7) % 12) + (i % 3 ? step * (1 + (i % 4)) : 0)).toFixed(1));
    const b = a + 3 + ((i * 5) % 11);
    const unit = at(UNITS, i);
    const sides = i % 2 ? [b, a] : [a, b];
    return q(
      `Two sides of a triangle measure ${sides.map((x) => Number(x.toFixed(1))).join(` ${unit} and `)} ${unit}. The third side measures s ${unit}. All possible values of s are between two numbers. Find these numbers.`,
      [
        ["s is greater than this number", Number((b - a).toFixed(1))],
        ["s is less than this number", Number((a + b).toFixed(1))],
      ],
      "Suppose that s is the longest side. Then suppose that the longer known side is the longest side. Write the triangle inequality for each case.",
    );
  },
  (i) => {
    const a = 5 + ((i * 5) % 9);
    const b = a + 2 + ((i * 3) % 8);
    const [lo, hi] = [b - a, a + b];
    const text = [`${lo} < s < ${hi}`, `${lo} ≤ s ≤ ${hi}`, `${a} < s < ${b}`, `0 < s < ${hi}`];
    const test = [lo, hi - 1, hi, lo + 1, hi + 2, a + 1][i % 6];
    return q(
      `Two sides of a triangle measure ${a} cm and ${b} cm. The third side measures s cm. Select the inequality that gives all possible values of s. Then test the length s = ${test}.`,
      [
        pick("Inequality for s", text[0], [...text.slice(i % 4), ...text.slice(0, i % 4)]),
        yesNo(`Is s = ${test} possible?`, test > lo && test < hi),
        ["Number of possible whole-number values of s", hi - lo - 1],
      ],
      "Find the difference and the sum of the two known sides. Decide if the triangle can have a third side equal to one of these numbers.",
    );
  },
  (i) => {
    const a = 4 + ((i * 3) % 10);
    const b = a + 3 + ((i * 5) % 7);
    const [lo, hi] = [b - a, a + b];
    const pool = [
      [lo - 1, lo, lo + 1, hi - 2, hi],
      [lo, lo + 2, b, hi - 1, hi + 1],
      [lo - 1, lo + 1, a + 2, hi, hi + 3],
      [lo, lo + 1, b - 1, b + 1, hi],
      [lo - 2, lo, lo + 3, hi + 1, hi + 4],
    ][i % 5];
    const start = i % 5;
    const shown = pool.map((_, k) => pool[(start + k * 2) % 5]);
    return q(
      `Two pieces of a triangular frame measure ${b} in. and ${a} in. A box has pieces of ${shown.slice(0, 4).join(" in., ")} in. and ${shown[4]} in. Decide which pieces can be the third side.`,
      shown.map((p) => yesNo(`Can the ${p} in. piece be the third side?`, p > lo && p < hi)),
      "Find the two limits for the third side. A piece that is equal to a limit does not form a triangle.",
    );
  },
);

// ---------- 533: Hinge Theorem ----------

const NO_INFO = "Not enough information";
const compareText = (left: string, right: string) => [
  `${left} < ${right}`,
  `${left} = ${right}`,
  `${left} > ${right}`,
];
const TWO_TRIANGLES = [
  ["ABC", "DEF"],
  ["PQR", "XYZ"],
  ["JKL", "MNP"],
  ["RST", "UVW"],
  ["GHK", "ABD"],
];
const hinge = rotate(
  (i) => {
    const [one, two] = at(TWO_TRIANGLES, i).map((s) => s.split(""));
    const v = i % 3;
    const [w, u] = [(v + 1) % 3, (v + 2) % 3];
    const kind = [2, 0, 3, 0, 2, 1][(i + Math.floor(i / 6)) % 6];
    const scale = 1 + (i % 3);
    const [long, short] = [12 * scale, 10 * scale];
    const base = 31 + ((i * 5) % 9);
    const [x, y] =
      kind === 3
        ? i % 4 < 2
          ? [base, base + 4]
          : [base + 4, base]
        : [2 * base, 2 * base + [-1, 0, 1][2 - kind] * (6 + (i % 7))];
    const place = kind === 3 ? w : v;
    return q(
      `Triangles ${one.join("")} and ${two.join("")} have ${seg(one[v], one[w])} = ${seg(two[v], two[w])} = ${long} cm and ${seg(one[v], one[u])} = ${seg(two[v], two[u])} = ${short} cm. Also, m∠${one[place]} = ${x}° and m∠${two[place]} = ${y}°. Compare ${seg(one[w], one[u])} and ${seg(two[w], two[u])}.`,
      [
        pick(
          `Angle between the sides ${seg(one[v], one[w])} and ${seg(one[v], one[u])}`,
          `∠${one[v]}`,
          angles(one),
        ),
        pick(
          "Comparison of the third sides",
          kind === 3 ? NO_INFO : compareText(seg(one[w], one[u]), seg(two[w], two[u]))[kind],
          [...compareText(seg(one[w], one[u]), seg(two[w], two[u])), NO_INFO],
        ),
      ],
      "Find the angle between the two equal pairs of sides. The Hinge Theorem uses only this angle. Examine which angles are given.",
    );
  },
  (i) => {
    const [one, two] = at(TWO_TRIANGLES, i + 1).map((s) => s.split(""));
    const v = (i + 1) % 3;
    const [w, u] = [(v + 1) % 3, (v + 2) % 3];
    const kind = [0, 2, 1, 2, 0][i % 5];
    const [p, r] = [9 + ((i * 5) % 8), 7 + ((i * 3) % 6)];
    const x = Math.abs(p - r) + 5 + (i % 5);
    const y = x + [3 + (i % 2), 0, -2 - (i % 3)][kind];
    const pairs = [0, 1, 2].map((k) => `∠${one[k]} and ∠${two[k]}`);
    return q(
      `Triangles ${one.join("")} and ${two.join("")} have ${seg(one[v], one[w])} = ${seg(two[v], two[w])} = ${p} cm and ${seg(one[v], one[u])} = ${seg(two[v], two[u])} = ${r} cm. The third sides are ${seg(one[w], one[u])} = ${x} cm and ${seg(two[w], two[u])} = ${y} cm. Compare the angles between the equal sides.`,
      [
        pick("Angles between the equal sides", pairs[v], pairs),
        pick(
          "Comparison of these angles",
          compareText(`m∠${one[v]}`, `m∠${two[v]}`)[kind],
          compareText(`m∠${one[v]}`, `m∠${two[v]}`),
        ),
      ],
      "Two equal pairs of sides meet at one vertex of each triangle. The converse of the Hinge Theorem compares the angles at these vertices.",
    );
  },
  (i) => {
    const [x, y] = at(
      [
        ["Ana", "Ben"],
        ["Mia", "Leo"],
        ["Zoe", "Sam"],
      ],
      i,
    );
    const [p, r] = [3 + ((i * 5) % 7), 2 + ((i * 3) % 5)];
    const one = 25 + ((i * 17) % 70);
    const two = i % 4 === 3 ? one : 25 + ((i * 29 + 40) % 77);
    const far = one === two ? "The distances are equal" : one < two ? x : y;
    return q(
      `${x} and ${y} start at the same camp. ${x} walks ${p} km in a straight line, turns ${one}° to the left and walks ${r} km. ${y} walks ${p} km in a different direction, turns ${two}° to the right and walks ${r} km. The camp, the turning point and the end point form a triangle for each person. Who is farther from the camp?`,
      [
        [`Angle at the turning point in the triangle of ${x}, in degrees`, 180 - one],
        [`Angle at the turning point in the triangle of ${y}, in degrees`, 180 - two],
        pick("Person who is farther from the camp", far, [x, y, "The distances are equal"]),
      ],
      "A turn is measured from the straight path ahead. The angle of the triangle and the turn form a straight line.",
    );
  },
  (i) => {
    const hours = [
      [3, 8],
      [2, 5],
      [9, 4],
      [1, 7],
      [10, 2],
      [5, 11],
      [8, 1],
      [4, 9],
      [7, 3],
      [11, 4],
      [5, 7],
      [2, 9],
    ];
    const [h, k] = at(hours, i);
    const size = (t: number) => Math.min(30 * t, 360 - 30 * t);
    const [long, short] = [12 + (i % 5), 7 + (i % 4)];
    const far =
      size(h) > size(k) ? `${h}:00` : size(k) > size(h) ? `${k}:00` : "The distances are equal";
    return q(
      `A clock has a minute hand of ${long} cm and an hour hand of ${short} cm. Compare the distance between the ends of the hands at ${h}:00 and at ${k}:00. Use the smaller angle between the hands. Two consecutive hour marks are 30° apart.`,
      [
        [`Angle between the hands at ${h}:00, in degrees`, size(h)],
        [`Angle between the hands at ${k}:00, in degrees`, size(k)],
        pick("Time with the greater distance", far, [
          `${h}:00`,
          `${k}:00`,
          "The distances are equal",
        ]),
      ],
      "At each full hour, the minute hand points to 12. The lengths of the hands do not change, so compare the angles between them.",
    );
  },
  (i) => {
    const [a, b, c, d] = at(["ABCD", "PQRS", "JKLM", "EFGH", "XYZW", "RSTV"], i).split("");
    const intro = `Point ${d} is the midpoint of side ${seg(a, c)} of triangle ${a}${b}${c}. Segment ${seg(b, d)} divides the triangle into triangles ${a}${b}${d} and ${b}${c}${d}.`;
    const kind = [2, 0, 0, 2, 1, 1, 2, 0, 0, 2, 0, 1][i % 12];
    if (i % 2 === 0) {
      const angle = [97 + ((i * 5) % 31), 90, 81 - ((i * 7) % 37)][2 - kind];
      return q(
        `${intro} Angle ${a}${d}${b} measures ${angle}°. The two small triangles have two equal pairs of sides. Compare ${seg(a, b)} and ${seg(b, c)}.`,
        [
          [`m∠${b}${d}${c}, in degrees`, 180 - angle],
          pick(
            "Comparison of the sides",
            compareText(seg(a, b), seg(b, c))[kind],
            compareText(seg(a, b), seg(b, c)),
          ),
        ],
        `The angles at ${d} form a straight line. The equal pairs are ${seg(a, d)} with ${seg(c, d)}, and ${seg(b, d)} with itself.`,
      );
    }
    const x = 9 + ((i * 3) % 8);
    const y = x + [3 + (i % 3), 0, -2 - (i % 4)][kind];
    const types = ["Acute", "Right", "Obtuse"];
    return q(
      `${intro} The lengths are ${seg(a, b)} = ${x} cm and ${seg(b, c)} = ${y} cm. The two small triangles have two equal pairs of sides. Compare the two angles at ${d}.`,
      [
        pick(
          `Comparison of the angles at ${d}`,
          compareText(`m∠${a}${d}${b}`, `m∠${b}${d}${c}`)[kind],
          compareText(`m∠${a}${d}${b}`, `m∠${b}${d}${c}`),
        ),
        pick(`Type of ∠${b}${d}${c}`, types[2 - kind], types),
      ],
      `Use the converse of the Hinge Theorem. Then use the fact that the two angles at ${d} form a straight line.`,
    );
  },
);

// ---------- 534: ranges from the Hinge Theorem ----------

const hingeRanges = rotate(
  (i) => {
    const [one, two] = at(TWO_TRIANGLES, i);
    const k = 2 + (i % 4);
    const x = 13 + ((i * 3) % 11);
    const d = ((i * 7) % 21) - 6 || 5;
    const known = k * x + d;
    const larger = i % 2 === 0;
    const [ab, de] = [one, two].map((s) => seg(s[0], s[1]));
    const [ac, df] = [one, two].map((s) => seg(s[0], s[2]));
    const [bc, ef] = [one, two].map((s) => seg(s[1], s[2]));
    return q(
      `Triangles ${one} and ${two} have ${ab} = ${de} and ${ac} = ${df}. Also, ${bc} ${larger ? ">" : "<"} ${ef}. Angle ${one[0]} measures ${deg(k, d)} and angle ${two[0]} measures ${known}°. An angle of a triangle is greater than 0° and less than 180°. Find all possible values of x. You can enter a fraction such as 170/3.`,
      [
        ["x is greater than this number", larger ? x : -d / k],
        ["x is less than this number", larger ? (180 - d) / k : x],
      ],
      `Use the third sides to decide which angle is larger. Write one inequality with ${known}° and one inequality with the limit for an angle of a triangle.`,
    );
  },
  (i) => {
    const [one, two] = at(TWO_TRIANGLES, i + 2);
    const v = i % 3;
    const [w, u] = [(v + 1) % 3, (v + 2) % 3];
    const x = 4 + ((i * 5) % 11);
    const [p, r] = [4 + (i % 3), 1 + ((i * 2) % 3)];
    const b = 3 - ((i * 4) % 9);
    const c = (p - r) * x + b;
    const larger = i % 4 < 2;
    const big = 58 + ((i * 7) % 60);
    const small = big - 8 - (i % 9);
    const third = (s: string) => seg(s[w], s[u]);
    const pair = (t: number) => `${seg(one[v], one[t])} = ${seg(two[v], two[t])}`;
    return q(
      `Triangles ${one} and ${two} have ${pair(w)} and ${pair(u)}. Also, m∠${one[v]} = ${larger ? big : small}° and m∠${two[v]} = ${larger ? small : big}°. The third sides are ${third(one)} = ${lin(p, b)} cm and ${third(two)} = ${lin(r, c)} cm. Use the Hinge Theorem to find a limit for x.`,
      [
        pick(
          "Comparison of the third sides",
          compareText(third(one), third(two))[larger ? 2 : 0],
          compareText(third(one), third(two)),
        ),
        [`x is ${larger ? "greater" : "less"} than this number`, x],
        [
          `${larger ? "Smallest" : "Greatest"} whole number x that agrees with the Hinge Theorem`,
          larger ? x + 1 : x - 1,
        ],
      ],
      "Find the triangle with the larger angle between the equal sides. Its third side is longer. Write an inequality with the two expressions.",
    );
  },
  (i) => {
    const what = at(
      [
        ["ladders", "feet"],
        ["compasses", "tips"],
        ["tent frames", "feet"],
        ["folding stands", "feet"],
      ],
      i,
    );
    const k = 2 + ((i * 3) % 5);
    const x = 12 + ((i * 4) % 9);
    const d = [-4, 5, -7, 8, 3, -5, 10][i % 7];
    const known = k * x + d;
    const larger = i % 3 !== 1;
    return q(
      `Two ${what[0]} are identical. Each one has two legs that meet at the top. The first one opens to an angle of ${deg(k, d)}. The second one opens to an angle of ${known}°. The distance between the ${what[1]} is ${larger ? "greater" : "smaller"} for the first one. The angle is greater than 0° and less than 180°. Find the whole-number values of x that are possible.`,
      [
        ["Smallest possible whole number x", larger ? x + 1 : Math.max(0, Math.floor(-d / k) + 1)],
        ["Greatest possible whole number x", larger ? Math.ceil((180 - d) / k) - 1 : x - 1],
      ],
      "The legs are equal in the two objects. The greater distance is opposite the larger angle. Use also the limits for an angle of a triangle.",
    );
  },
  (i) => {
    const [a, b, c, d] = at(["ABCD", "PQRS", "JKLM", "EFGH", "XYZW"], i).split("");
    const x = 8 + ((i * 5) % 12);
    const [p, r] = [3 + (i % 3), 1 + (i % 2)];
    const c1 = 4 + ((i * 7) % 12) - 6;
    const c2 = (p - r) * x + c1;
    const unit = i % 4 < 2 ? "ft" : "cm";
    const base = 11 + (i % 6);
    const larger = i % 2 === 0;
    const [ab, bc] = larger ? [base + 4, base] : [base, base + 3];
    const compare = compareText(`m∠${a}${d}${b}`, `m∠${b}${d}${c}`);
    return q(
      `Triangles ${a}${b}${d} and ${b}${c}${d} share side ${seg(b, d)}. Also, ${seg(a, d)} = ${seg(c, d)}, ${seg(a, b)} = ${ab} ${unit} and ${seg(b, c)} = ${bc} ${unit}. Angle ${a}${d}${b} measures ${deg(p, c1)} and angle ${b}${d}${c} measures ${deg(r, c2)}. Each angle is greater than 0° and less than 180°. Find all possible values of x. You can enter a fraction such as 170/3.`,
      [
        pick("Comparison of the angles", compare[larger ? 2 : 0], compare),
        ["x is greater than this number", larger ? x : -c1 / p || 0],
        ["x is less than this number", larger ? (180 - c1) / p : x],
      ],
      `The equal pairs are ${seg(a, d)} with ${seg(c, d)}, and ${seg(b, d)} with itself. Compare the third sides to find the larger angle. Then write the inequalities for x.`,
    );
  },
);

// ---------- 535: exterior angles ----------

const WHOLE_SIDES = [5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 60];
const REGULAR = ["fence", "tower floor", "coin", "window", "garden bed", "tile"];
const FIGURES: Record<number, string> = {
  4: "quadrilateral",
  5: "pentagon",
  6: "hexagon",
  7: "heptagon",
  8: "octagon",
  9: "nonagon",
  10: "decagon",
};

const exteriorAngles = rotate(
  (i) => {
    const n = [5, 9, 16, 24, 10, 25, 40, 12, 32, 72, 15, 50][i % 12];
    const extra = i % 2;
    return q(
      `A regular polygon has ${n} sides. Each vertex has one exterior angle. Find the measure of each exterior angle.${extra ? " Then find the sum of three of these exterior angles." : " Then find the interior angle at the same vertex."}`,
      [
        ["Each exterior angle, in degrees", 360 / n],
        extra
          ? ["Sum of three exterior angles, in degrees", 1080 / n]
          : ["Each interior angle, in degrees", 180 - 360 / n],
      ],
      "The exterior angles of a convex polygon have a fixed sum. In a regular polygon, all of them are equal.",
    );
  },
  (i) => {
    const n = at(WHOLE_SIDES, i * 4 + 3);
    return q(
      `A ${at(REGULAR, i)} has the shape of a regular polygon. Each interior angle measures ${180 - 360 / n}°. Find the number of sides.`,
      [
        ["Each exterior angle, in degrees", 360 / n],
        ["Number of sides", n],
      ],
      "An interior angle and its exterior angle form a straight line. Find the exterior angle first. Then use the sum of all exterior angles.",
    );
  },
  (i) => {
    const n = 4 + (i % 4);
    const x = 14 + ((i * 5) % 11);
    const values = Array.from({ length: n - 1 }, (_, j) =>
      Math.round(360 / n + [14, -9, 21, -13, 6, -4, 11][(j + i) % 7]),
    );
    const c = values.map((v) => Math.max(1, Math.round(v / x)));
    const last = 360 - values.reduce((p, k) => p + k, 0);
    return q(
      `The exterior angles of a convex ${FIGURES[n]}, one at each vertex, measure ${listText([...c.map((k, j) => deg(k, values[j] - k * x)), `${last}°`])}. Find x and the largest exterior angle.`,
      [
        ["x", x],
        ["Largest exterior angle, in degrees", Math.max(...values, last)],
      ],
      "Write the sum of the exterior angles. It does not depend on the number of sides. Set the sum equal to the correct number of degrees.",
    );
  },
  (i) => {
    const n = 5 + (i % 5);
    const missing = 24 + ((i * 11) % 47);
    const average = (360 - missing) / (n - 1);
    const shown = Array.from({ length: n - 2 }, (_, j) =>
      Math.round(average + [-9, 6, 13, -4, -7, 5, 3, -2][(j + i) % 8]),
    );
    shown.push(360 - missing - shown.reduce((p, r) => p + r, 0));
    return q(
      `A robot moves around a convex ${FIGURES[n]} and turns through one exterior angle at each vertex. The first ${n - 1} turns measure ${listText(shown.map((s) => `${s}°`))}. After one more turn, the robot has its first direction again. Find the last turn and the interior angle at the last vertex.`,
      [
        ["Last exterior angle, in degrees", missing],
        ["Interior angle at the last vertex, in degrees", 180 - missing],
      ],
      "The robot makes one full turn around the polygon. Subtract the known turns. Then use the straight line at the last vertex.",
    );
  },
  (i) => {
    const n = [8, 12, 20, 9, 18, 24, 15, 36, 40, 30, 10, 45][i % 12];
    const e = 360 / n;
    const k = Math.max(1, Math.floor((180 - e) / e) - (i % 2));
    const c = 180 - e - k * e;
    return q(
      `In a regular polygon, each interior angle is ${c === 0 ? "" : `${c}° more than `}${k === 1 ? "each exterior angle" : `${k} times each exterior angle`}. Find the exterior angle and the number of sides.`,
      [
        ["Each exterior angle, in degrees", e],
        ["Number of sides", n],
      ],
      "Let e be the exterior angle. Write the interior angle with e. The interior angle and the exterior angle add to 180°.",
    );
  },
);

// ---------- 536: interior angles ----------

const interiorAngles = rotate(
  (i) => {
    const n = [10, 8, 15, 6, 20, 9, 12, 16, 5, 24, 18, 25][i % 12];
    const what = at(["room", "table top", "sign", "pool", "garden", "stage"], i);
    return q(
      `A ${what} has the shape of a regular polygon with ${n} sides. Find the sum of its interior angles. Then find each interior angle.`,
      [
        ["Sum of the interior angles, in degrees", (n - 2) * 180],
        ["Each interior angle, in degrees", ((n - 2) * 180) / n],
      ],
      "Draw all diagonals from one vertex. Count the triangles. Each triangle has an angle sum of 180°.",
    );
  },
  (i) => {
    const n = 4 + (i % 5);
    const x = 24 + ((i * 7) % 19);
    const average = ((n - 2) * 180) / n;
    const values = Array.from({ length: n - 1 }, (_, j) =>
      Math.round(average + [12, -15, 20, -6, 9, -18, 4][(j + i) % 7]),
    );
    const c = values.map((v) => Math.max(1, Math.round(v / x)));
    const last = (n - 2) * 180 - values.reduce((p, r) => p + r, 0);
    return q(
      `The interior angles of a convex ${FIGURES[n]} measure ${listText([...c.map((k, j) => deg(k, values[j] - k * x)), `${last}°`])}. Find x. Then find the largest interior angle.`,
      [
        ["x", x],
        ["Largest interior angle, in degrees", Math.max(...values, last)],
      ],
      `Find the angle sum for a ${FIGURES[n]} first. Then add the expressions and set the sum equal to this number.`,
    );
  },
  (i) => {
    const n = [11, 13, 7, 17, 14, 22, 19, 27, 16, 32, 23, 42][i % 12];
    return q(
      `The interior angles of a convex polygon have a sum of ${(n - 2) * 180}°. Find the number of sides. Then find the angle sum of a polygon with ${2 + (i % 4)} more sides.`,
      [
        ["Number of sides", n],
        ["Angle sum of the second polygon, in degrees", (n + (i % 4)) * 180],
      ],
      "Write an equation with the formula for the angle sum. Let n be the number of sides. Divide by 180 first.",
    );
  },
  (i) => {
    const n = 5 + (i % 5);
    const total = (n - 2) * 180;
    const missing = 88 + ((i * 13) % 61);
    const average = (total - missing) / (n - 1);
    const shown = Array.from({ length: n - 2 }, (_, j) =>
      Math.round(average + [11, -8, 5, -14, 9, -3, 2][(j * 2 + i) % 7]),
    );
    shown.push(total - missing - shown.reduce((p, r) => p + r, 0));
    return q(
      `A surveyor measures the corners of a field that is a convex ${FIGURES[n]}. The first ${n - 1} interior angles are ${listText(shown.map((s) => `${s}°`))}. Find the last interior angle.`,
      [
        ["Sum of all interior angles, in degrees", total],
        ["Last interior angle, in degrees", missing],
      ],
      "Find the angle sum from the number of sides. Then subtract the known angles.",
    );
  },
  (i) => {
    const n = 4 + (i % 4);
    const r = 2 + (i % 3 === 0 ? 1 : 0);
    const y = 37 + ((i * 5) % 17);
    const known = (n - 2) * 180 - (r + 1) * y;
    const shown = Array.from({ length: n - 3 }, (_, j) =>
      Math.round(known / (n - 2) + [7, -11, 4, -6][(j + i) % 4]),
    );
    shown.push(known - shown.reduce((p, s) => p + s, 0));
    return q(
      `A convex ${FIGURES[n]} has interior angles of ${listText(shown.map((s) => `${s}°`))}. The last two interior angles measure x° and ${r}x°. Find these two angles.`,
      [
        ["Smaller angle, in degrees", y],
        ["Larger angle, in degrees", r * y],
      ],
      "Find the angle sum first. Then add all the angles and set the sum equal to this number.",
    );
  },
);

// ---------- 537: area and perimeter of parallelograms ----------

const areaPerimeter = rotate(
  (i) => {
    const [m, k] = [
      [3, 2],
      [4, 3],
      [5, 2],
      [5, 4],
    ][i % 4];
    const u = 3 + (i % 5);
    const w = 1 + ((i * 3) % (u - 1));
    const [a, b, h] = [m * u, k * u, k * w];
    return q(
      `A parallelogram has adjacent sides of ${a} cm and ${b} cm. The perpendicular height to the ${a} cm side is ${h} cm. Find the area and the perimeter. Then find the perpendicular height to the ${b} cm side.`,
      [
        ["Area, in square centimeters", a * h],
        ["Perimeter, in centimeters", 2 * (a + b)],
        [`Height to the ${b} cm side, in centimeters`, m * w],
      ],
      "Multiply a side by the perpendicular height to that side. The area is the same for each side that you use as the base.",
    );
  },
  (i) => {
    const what = at(["garden", "field", "parking area", "wall panel"], i);
    const short = 7 + ((i * 5) % 13);
    const times = i % 3 === 2;
    const more = times ? short * (1 + (i % 2)) : 2 + ((i * 3) % 9);
    return q(
      `A ${what} has the shape of a parallelogram. Its perimeter is ${2 * (2 * short + more)} m. ${times ? `One side is ${2 + (i % 2)} times as long as` : `One side is ${more} m longer than`} the side next to it. Find the two side lengths.`,
      [
        ["Shorter side, in meters", short],
        ["Longer side, in meters", short + more],
      ],
      "Let the shorter side be x. Write the longer side with x. A parallelogram has two sides of each length.",
    );
  },
  (i) => {
    const base = 9 + ((i * 5) % 14);
    const h = 4 + ((i * 3) % 9);
    const other = h + 1 + ((i * 2) % 6);
    return q(
      `A parallelogram has an area of ${base * h} square feet and a perimeter of ${2 * (base + other)} feet. One side measures ${base} feet. Find the perpendicular height to this side and the length of the adjacent side.`,
      [
        [`Height to the ${base}-foot side, in feet`, h],
        ["Length of the adjacent side, in feet", other],
      ],
      "Write the area formula with the unknown height. Write the perimeter formula with the unknown side. Solve each equation.",
    );
  },
  (i) => {
    const v = at(QUADS, i).split("");
    const x = 3 + ((i * 4) % 9);
    const [p, r] = [2 + (i % 3), 4 + (i % 3) + (i % 2)];
    const b1 = 3 + ((i * 5) % 11);
    const b2 = (p - r) * x + b1;
    const s = 1 + (i % 3);
    const b3 = 2 + ((i * 3) % 7);
    const [ab, bc] = [p * x + b1, s * x + b3];
    return q(
      `${v.join("")} is a parallelogram. The side lengths are ${seg(v[0], v[1])} = ${lin(p, b1)} cm, ${seg(v[1], v[2])} = ${lin(s, b3)} cm and ${seg(v[2], v[3])} = ${lin(r, b2)} cm. Find x and the perimeter.`,
      [
        ["x", x],
        ["Perimeter, in centimeters", 2 * (ab + bc)],
      ],
      "Find the two sides that are opposite each other. They have equal lengths. Then find the lengths of all four sides.",
    );
  },
  (i) => {
    const [a, b] = [12 + ((i * 5) % 13), 8 + ((i * 3) % 7)];
    const h = b - 1 - (i % 4);
    const fence = 6 + (i % 7);
    const seed = 2 + (i % 4);
    const what = at(["garden", "play area", "sheep pen", "lawn"], i);
    return q(
      `A ${what} is a parallelogram with adjacent sides of ${a} m and ${b} m. The perpendicular distance between the two ${a} m sides is ${h} m. A fence goes around the ${what} and costs ${fence} dollars for each meter. Grass covers the ${what} and costs ${seed} dollars for each square meter.`,
      [
        ["Cost of the fence, in dollars", 2 * (a + b) * fence],
        ["Cost of the grass, in dollars", a * h * seed],
      ],
      "Decide which cost uses the perimeter and which cost uses the area. The height is perpendicular to the base.",
    );
  },
);

// ---------- 538: properties of parallelograms ----------

/** Two expressions px + b and rx + c that have the value v at x. */
const equalPair = (x: number, v: number, p: number, r: number, name = "x") =>
  [lin(p, v - p * x, name), lin(r, v - r * x, name)] as const;

const parallelogramProperties = rotate(
  (i) => {
    const v = at(QUADS, i + 3).split("");
    const x = 9 + ((i * 7) % 16);
    const angle = 52 + ((i * 11) % 71) + (52 + ((i * 11) % 71) === 90 ? 3 : 0);
    const [p, r] = [2 + (i % 3), 4 + (i % 4) + (i % 3)];
    const start = i % 2;
    const [one, two, ask] = [v[start], v[start + 2], v[(start + 1) % 4]];
    return q(
      `${v.join("")} is a parallelogram. Angle ${one} measures ${deg(p, angle - p * x)} and angle ${two} measures ${deg(r, angle - r * x)}. Find x and the measure of angle ${ask}.`,
      [
        ["x", x],
        [`m∠${ask}, in degrees`, 180 - angle],
      ],
      `Decide if angles ${one} and ${two} are opposite angles or consecutive angles. Then find how angle ${ask} is related to angle ${one}.`,
    );
  },
  (i) => {
    const v = at(QUADS, i + 1).split("");
    const x = 11 + ((i * 5) % 14);
    const angle = 47 + ((i * 13) % 37);
    const [p, r] = [2 + (i % 2), 3 + (i % 4)];
    const k = i % 4;
    const [one, two, ask] = [v[k], v[(k + 1) % 4], v[(k + 2) % 4]];
    return q(
      `${v.join("")} is a parallelogram. Angle ${one} measures ${deg(p, angle - p * x)} and angle ${two} measures ${deg(r, 180 - angle - r * x)}. Find x and the measure of angle ${ask}.`,
      [
        ["x", x],
        [`m∠${ask}, in degrees`, angle],
      ],
      `Angles ${one} and ${two} share a side. Use the relation between consecutive angles to write an equation.`,
    );
  },
  (i) => {
    const v = at(QUADS, i + 4).split("");
    const t = at(
      ["T", "O", "G"].filter((s) => !v.includes(s)),
      i,
    );
    const x = 3 + ((i * 5) % 9);
    const half = 11 + ((i * 7) % 18);
    const other = 6 + ((i * 3) % 11);
    const [one, two] = equalPair(x, half, 2 + (i % 2), 4 + (i % 3));
    const [p, r, s, u] = i % 2 ? [v[1], v[3], v[0], v[2]] : [v[0], v[2], v[1], v[3]];
    return q(
      `The diagonals of parallelogram ${v.join("")} meet at ${t}. The lengths are ${p}${t} = ${one} cm, ${t}${r} = ${two} cm and ${s}${t} = ${other} cm. Find the length of each diagonal.`,
      [
        ["x", x],
        [`Length of ${seg(p, r)}, in centimeters`, 2 * half],
        [`Length of ${seg(s, u)}, in centimeters`, 2 * other],
      ],
      "Each diagonal cuts the other diagonal into two equal parts. Set the two parts equal to find x.",
    );
  },
  (i) => {
    const v = at(QUADS, i + 5).split("");
    const [x, y] = [4 + ((i * 3) % 8), 2 + ((i * 5) % 9)];
    const [one, two] = [13 + ((i * 7) % 15), 9 + ((i * 5) % 11)];
    const a = equalPair(x, one, 1 + (i % 3), 4 + (i % 2));
    const b = equalPair(y, two, 2 + (i % 2), 5 - (i % 2) * 4, "y");
    return q(
      `${v.join("")} is a parallelogram. The side lengths in centimeters are ${seg(v[0], v[1])} = ${a[0]}, ${seg(v[1], v[2])} = ${b[0]}, ${seg(v[2], v[3])} = ${a[1]} and ${seg(v[0], v[3])} = ${b[1]}. Find x, y and the side lengths.`,
      [
        ["x", x],
        ["y", y],
        [`Length of ${seg(v[2], v[3])}, in centimeters`, one],
        [`Length of ${seg(v[0], v[3])}, in centimeters`, two],
      ],
      "Find the pairs of opposite sides. The sides in each pair have equal lengths. Write one equation for each pair.",
    );
  },
  (i) => {
    const v = at(QUADS, i + 2).split("");
    const [a, b] = [8 + ((i * 5) % 11), 5 + ((i * 3) % 8)];
    const angle = 41 + ((i * 17) % 94);
    const k = i % 4;
    return q(
      `${v.join("")} is a parallelogram. ${seg(v[0], v[1])} = ${a} in., ${seg(v[1], v[2])} = ${b} in. and m∠${v[k]} = ${angle}°. Find the other measures.`,
      [
        [`Length of ${seg(v[2], v[3])}, in inches`, a],
        [`Length of ${seg(v[0], v[3])}, in inches`, b],
        [`m∠${v[(k + 1) % 4]}, in degrees`, 180 - angle],
        [`m∠${v[(k + 2) % 4]}, in degrees`, angle],
      ],
      "Opposite sides and opposite angles have equal measures. Two angles that share a side have a fixed sum.",
    );
  },
);

// ---------- 539: tests for parallelograms ----------

const TESTS = [
  "Both pairs of opposite sides are parallel",
  "Both pairs of opposite sides are congruent",
  "One pair of opposite sides is parallel and congruent",
  "Both pairs of opposite angles are congruent",
  "The facts do not prove a parallelogram",
];
const facts = (v: string[], kind: number, i: number) => {
  const [ab, bc, cd, ad] = [
    [0, 1],
    [1, 2],
    [2, 3],
    [0, 3],
  ].map(([p, r]) => seg(v[p], v[r]));
  const x = 9 + ((i * 5) % 12);
  const y = x + 3 + (i % 4);
  const t = 61 + ((i * 7) % 24);
  return [
    [`${ab} is parallel to ${cd}, and ${bc} is parallel to ${ad}`],
    [`${ab} = ${cd} = ${x} cm and ${bc} = ${ad} = ${y} cm`],
    [
      `${ab} is parallel to ${cd}, and ${ab} = ${cd} = ${y} cm`,
      `${bc} is parallel to ${ad}, and ${bc} = ${ad} = ${x} cm`,
    ],
    [`m∠${v[0]} = m∠${v[2]} = ${t}° and m∠${v[1]} = m∠${v[3]} = ${180 - t}°`],
    [
      `${ab} is parallel to ${cd}, and ${bc} = ${ad} = ${x} cm`,
      `${ab} = ${bc} = ${x} cm and ${cd} = ${ad} = ${y} cm`,
      `m∠${v[0]} = m∠${v[2]} = ${t}°`,
    ],
  ][kind];
};

const parallelogramTests = rotate(
  (i) => {
    const [one, two] = [at(QUADS, i).split(""), at(QUADS, i + 3).split("")];
    const [k1, k2] = [
      [4, 2],
      [1, 4],
      [3, 0],
      [4, 1],
      [2, 4],
      [0, 3],
      [2, 1],
      [4, 3],
    ][i % 8];
    return q(
      `Quadrilateral ${one.join("")}: ${at(facts(one, k1, i), i)}. Quadrilateral ${two.join("")}: ${at(facts(two, k2, i + 5), i + 2)}. For each quadrilateral, select the test that uses the given facts directly. If the facts can also describe a figure that is not a parallelogram, select the last option.`,
      [
        pick(`Quadrilateral ${one.join("")}`, TESTS[k1], TESTS),
        pick(`Quadrilateral ${two.join("")}`, TESTS[k2], TESTS),
      ],
      "Write which sides or angles are equal or parallel. Try to draw a different figure with the same facts.",
    );
  },
  (i) => {
    const v = at(QUADS, i + 1).split("");
    const x = 4 + ((i * 7) % 13);
    const [ab, bc, cd, ad] = [seg(v[0], v[1]), seg(v[1], v[2]), seg(v[2], v[3]), seg(v[0], v[3])];
    const kind = i % 3;
    const value = kind === 0 ? 58 + ((i * 11) % 63) : 15 + ((i * 5) % 19);
    const [p, r] = equalPair(x, value, 2 + (i % 2), 4 + (i % 4));
    const text = [
      `Angle ${v[1]} and angle ${v[3]} have equal measures. Angle ${v[0]} measures (${p})° and angle ${v[2]} measures (${r})°.`,
      `Side ${ab} is parallel to side ${cd}. ${ab} = ${p} cm and ${cd} = ${r} cm.`,
      `${ab} = ${cd} = ${value + 6} cm, ${bc} = ${p} cm and ${ad} = ${r} cm.`,
    ][kind];
    const test = TESTS[[3, 2, 1][kind]];
    const what = [`m∠${v[0]}, in degrees`, `Length of ${ab}, in cm`, `Length of ${bc}, in cm`][
      kind
    ];
    return q(
      `In quadrilateral ${v.join("")}, ${text.replace(/^(Angle|Side)/, (s) => s.toLowerCase())} Find x so that ${v.join("")} must be a parallelogram.`,
      [
        ["x", x],
        [`${what}, for this value of x`, value],
        pick("Test that proves the parallelogram", test, TESTS.slice(0, 4)),
      ],
      "Find the condition that is already true. Then find the condition that is missing to complete a test. Write an equation for it.",
    );
  },
  (i) => {
    const v = at(QUADS, i + 2).split("");
    const [x, y] = [7 + ((i * 5) % 12), 11 + ((i * 3) % 10)];
    if (i % 2 === 0) {
      const t = 53 + ((i * 7) % 71) + (i % 2);
      return q(
        `A worker makes a gate with four corners ${listText(v)}, in this order. Angle ${v[0]} measures ${t}°. The gate must be a parallelogram. The worker uses the test about opposite angles. Find the other angles that the gate must have.`,
        [
          [`m∠${v[2]}, in degrees`, t],
          [`m∠${v[1]}, in degrees`, 180 - t],
          [`m∠${v[3]}, in degrees`, 180 - t],
        ],
        "Each pair of opposite angles must be equal. The four angles add to 360°.",
      );
    }
    return q(
      `Four rods are the sides of a frame ${v.join("")}. Rod ${seg(v[0], v[1])} is ${x} in. long and rod ${seg(v[1], v[2])} is ${y} in. long. You can select the lengths of the other two rods. The frame must be a parallelogram for each shape that the hinges permit. Find the rods and the total length.`,
      [
        [`Length of ${seg(v[2], v[3])}, in inches`, x],
        [`Length of ${seg(v[0], v[3])}, in inches`, y],
        ["Total length of the four rods, in inches", 2 * (x + y)],
      ],
      "Use the test about both pairs of opposite sides. Find the rod that is opposite each known rod.",
    );
  },
);

// ---------- Diagonal test for parallelograms ----------

const diagonalTest = rotate(
  (i) => {
    const v = at(QUADS, i + 4).split("");
    const m = v.includes("T") ? "O" : "T";
    const [x, y] = [3 + ((i * 5) % 8), 2 + ((i * 3) % 9)];
    const [h1, h2] = [12 + ((i * 7) % 13), 9 + ((i * 4) % 11)];
    const a = equalPair(x, h1, 1 + (i % 3), 5 + (i % 2));
    const b = equalPair(y, h2, 2 + (i % 2), 4 + (i % 3), "y");
    return q(
      `The diagonals of quadrilateral ${v.join("")} meet at ${m}. The lengths in centimeters are ${v[0]}${m} = ${a[0]}, ${m}${v[2]} = ${a[1]}, ${v[1]}${m} = ${b[0]} and ${m}${v[3]} = ${b[1]}. Find x and y so that ${v.join("")} must be a parallelogram. Then find the diagonals.`,
      [
        ["x", x],
        ["y", y],
        [`Length of ${seg(v[0], v[2])}, in centimeters`, 2 * h1],
        [`Length of ${seg(v[1], v[3])}, in centimeters`, 2 * h2],
      ],
      `Point ${m} must be the midpoint of each diagonal. Write one equation for each diagonal.`,
    );
  },
  (i) => {
    const v = at(QUADS, i + 2).split("");
    const m = v.includes("T") ? "O" : "T";
    const [x, y] = [7 + ((i * 5) % 12), 11 + ((i * 3) % 10)];
    return q(
      `Two sticks form an X. They cross at ${m}. The ends of the sticks are the corners of quadrilateral ${v.join("")}, and the sticks are its diagonals. Stick ${seg(v[0], v[2])} is ${2 * y + (i % 2)} cm long. The part ${v[1]}${m} of the other stick is ${x} cm long. The quadrilateral must be a parallelogram. Find the lengths.`,
      [
        [`Length of ${v[0]}${m}, in centimeters`, y + (i % 2) / 2],
        [`Length of ${m}${v[3]}, in centimeters`, x],
        [`Length of the stick ${seg(v[1], v[3])}, in centimeters`, 2 * x],
      ],
      "Use the test about diagonals. Decide where the sticks must cross.",
    );
  },
  (i) => {
    const v = at(QUADS, i).split("");
    const m = v.includes("T") ? "O" : "T";
    const kind = i % 4;
    const [x, y] = [6 + ((i * 5) % 11), 8 + ((i * 7) % 13)];
    // Kinds 0 and 2 bisect. In kind 1 one diagonal is not cut in half. In kind 3 the diagonals are only equal.
    const [am, mc, bm, md] = [
      [x, x, y, y],
      [x, x, y, y + 1 + (i % 3)],
      [y, y, x, x],
      [x, x + 3, x, x + 3],
    ][kind];
    const [ac, bd] = [seg(v[0], v[2]), seg(v[1], v[3])];
    return q(
      `The diagonals of quadrilateral ${v.join("")} meet at ${m}. ${ac} = ${am + mc} cm and ${v[0]}${m} = ${am} cm. ${bd} = ${bm + md} cm and ${v[1]}${m} = ${bm} cm. Find the other part of each diagonal. Then decide if ${v.join("")} is a parallelogram.`,
      [
        [`Length of ${m}${v[2]}, in centimeters`, mc],
        [`Length of ${m}${v[3]}, in centimeters`, md],
        yesNo(`Is ${v.join("")} a parallelogram?`, kind % 2 === 0),
      ],
      "Each diagonal must cut the other diagonal into two equal parts. Diagonals of equal length are not sufficient.",
    );
  },
  (i) => {
    const v = at(QUADS, i + 5).split("");
    const m = v.includes("T") ? "O" : "T";
    const x = 3 + ((i * 5) % 9);
    const [known, half] = [6 + ((i * 7) % 12), 10 + ((i * 3) % 14)];
    const [one, two] = equalPair(x, half, 2 + (i % 3), 5 + (i % 2));
    return q(
      `The diagonals of quadrilateral ${v.join("")} meet at ${m}. The lengths in centimeters are ${v[0]}${m} = ${m}${v[2]} = ${known}, ${v[1]}${m} = ${one} and ${m}${v[3]} = ${two}. Find x so that ${v.join("")} must be a parallelogram. Then find the diagonals.`,
      [
        ["x", x],
        [`Length of ${seg(v[0], v[2])}, in centimeters`, 2 * known],
        [`Length of ${seg(v[1], v[3])}, in centimeters`, 2 * half],
      ],
      `One diagonal is already cut in half. Point ${m} must also be the midpoint of the other diagonal.`,
    );
  },
);

// ---------- 540: parallelograms in the coordinate plane ----------

const VECTORS: [number[], number[]][] = [
  [
    [4, 1],
    [2, 3],
  ],
  [
    [5, -2],
    [1, 4],
  ],
  [
    [6, 3],
    [-2, 4],
  ],
  [
    [3, 1],
    [1, 5],
  ],
  [
    [8, 2],
    [-3, 6],
  ],
  [
    [4, -3],
    [2, 5],
  ],
  [
    [5, 2],
    [-1, 3],
  ],
];
const plane = (i: number) => {
  const [u, w] = at(VECTORS, i);
  const a = [((i * 5) % 9) - 5, ((i * 3) % 8) - 4];
  const b = [a[0] + u[0], a[1] + u[1]];
  const d = [a[0] + w[0], a[1] + w[1]];
  return { u, w, a, b, d, c: [b[0] + w[0], b[1] + w[1]] };
};
const slope = (p: number[], r: number[]) => (r[1] - p[1]) / (r[0] - p[0]) || 0;
const named = (v: string[], points: number[][]) =>
  listText(points.map((p, k) => `${v[k]}${point(p[0], p[1])}`));
const LETTERS = [
  [2, 2, 2],
  [4, 2, 2],
  [2, 4, 2],
  [2, 2, 4],
  [4, 4, 2],
  [6, 2, 4],
  [2, 6, 2],
  [4, 2, 6],
  [6, 4, 2],
  [2, 4, 6],
  [4, 6, 4],
  [6, 6, 2],
  [8, 2, 4],
  [2, 8, 2],
  [4, 8, 6],
];

const coordinateParallelograms = rotate(
  (i) => {
    const v = at(QUADS, i).split("");
    const { a, b, c, d, u } = plane(i);
    const pass = i % 2 === 0;
    // In the other case, one pair of sides is still parallel.
    const c2 = pass ? c : [c[0] + u[0], c[1] + u[1]];
    return q(
      `A quadrilateral has the vertices ${named(v, [a, b, c2, d])}, in this order. Find the slope of each side. Then decide if ${v.join("")} is a parallelogram. ${FRACTION_NOTE}`,
      [
        [`Slope of ${seg(v[0], v[1])}`, slope(a, b)],
        [`Slope of ${seg(v[2], v[3])}`, slope(c2, d)],
        [`Slope of ${seg(v[1], v[2])}`, slope(b, c2)],
        [`Slope of ${seg(v[0], v[3])}`, slope(a, d)],
        yesNo("Is it a parallelogram?", pass),
      ],
      "Divide the change in y by the change in x. Compare the slopes of the opposite sides. Examine the two pairs.",
    );
  },
  (i) => {
    const v = at(QUADS, i + 3).split("");
    const { a, b, c, d } = plane(i + 3);
    const pass = i % 2 === 1;
    const c2 = pass ? c : [c[0] + (i % 4 ? 0 : 2), c[1] + (i % 4 ? 2 : 0)];
    return q(
      `Use the diagonals to decide if ${v.join("")} is a parallelogram. The vertices, in order, are ${named(v, [a, b, c2, d])}.`,
      [
        [`x-coordinate of the midpoint of ${seg(v[0], v[2])}`, (a[0] + c2[0]) / 2],
        [`y-coordinate of the midpoint of ${seg(v[0], v[2])}`, (a[1] + c2[1]) / 2],
        [`x-coordinate of the midpoint of ${seg(v[1], v[3])}`, (b[0] + d[0]) / 2],
        [`y-coordinate of the midpoint of ${seg(v[1], v[3])}`, (b[1] + d[1]) / 2],
        yesNo("Is it a parallelogram?", pass),
      ],
      "Find the mean of the x-coordinates and the mean of the y-coordinates for each diagonal. Then compare the two midpoints.",
    );
  },
  (i) => {
    const v = at(QUADS, i + 5).split("");
    const all = plane(i * 2 + 1);
    const points = [all.a, all.b, all.c, all.d];
    const hidden = 3 - (i % 4);
    const shown = [0, 1, 2, 3].filter((k) => k !== hidden);
    return q(
      `${v.join("")} is a parallelogram. Three of its vertices are ${listText(shown.map((k) => `${v[k]}${point(points[k][0], points[k][1])}`))}. Find vertex ${v[hidden]}. Then find the point where the diagonals meet.`,
      [
        [`x-coordinate of ${v[hidden]}`, points[hidden][0]],
        [`y-coordinate of ${v[hidden]}`, points[hidden][1]],
        ["x-coordinate of the point where the diagonals meet", (all.a[0] + all.c[0]) / 2],
        ["y-coordinate of the point where the diagonals meet", (all.a[1] + all.c[1]) / 2],
      ],
      `Use the order of the letters to find the opposite sides. The move along one side is the same as the move along the opposite side.`,
    );
  },
  (i) => {
    const [m, n, k] = at(LETTERS, i);
    const v = at(QUADS, i).split("");
    const known = i % 2 === 0;
    const term = (p: number, s: string) => `${p === 1 ? "" : p}${s}`;
    const both = (p: number, r: number) => `${term(p, "a")} + ${term(r, "b")}`;
    const [c, d] = [point(both(m, n), term(k, "c")), point(term(n, "b"), term(k, "c"))];
    const missing = known ? d : c;
    const wrong = [
      point(term(m, "a"), term(k, "c")),
      point(both(m, n), term(2 * k, "c")),
      known ? c : d,
    ];
    const mid = point(both(m / 2, n / 2), term(k / 2, "c"));
    return q(
      `A coordinate proof uses quadrilateral ${v.join("")} with ${v[0]}(0, 0), ${v[1]}(${term(m, "a")}, 0) and ${known ? `${v[2]}${c}` : `${v[3]}${d}`}. The numbers a, b and c are positive. The proof must show that ${v.join("")} is a parallelogram. Find the coordinates of ${known ? v[3] : v[2]}. Then find the midpoint of each diagonal for the proof.`,
      [
        pick(`Coordinates of ${known ? v[3] : v[2]}`, missing, [missing, ...wrong].sort()),
        pick(
          `Midpoint of ${seg(v[0], v[2])} and of ${seg(v[1], v[3])}`,
          mid,
          [
            mid,
            point(both(m, n), term(k / 2, "c")),
            point(term(m / 2, "a"), term(k / 2, "c")),
            point(both(m / 2, n / 2), term(k, "c")),
          ].sort(),
        ),
      ],
      `Side ${seg(v[2], v[3])} must be parallel to side ${seg(v[0], v[1])} and have the same length. For a midpoint, divide each sum of coordinates by 2.`,
    );
  },
);

// ---------- 541: properties of rectangles ----------

const TRIPLES = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [6, 8, 10],
  [20, 21, 29],
  [9, 12, 15],
  [9, 40, 41],
  [12, 16, 20],
  [15, 20, 25],
  [10, 24, 26],
  [12, 35, 37],
];
const RECTANGLES = ["ABCD", "PQRS", "JKLM", "WXYZ", "FGHK"];
const rectangleProperties = rotate(
  (i) => {
    const v = at(RECTANGLES, i).split("");
    const [a, b, c, d] = v;
    const x = 4 + ((i * 5) % 9);
    const half = 9 + ((i * 7) % 16);
    const kind = i % 3;
    const p = 2 + (i % 2);
    const wholeRate = 5 + (i % 4);
    const [first, second, ask, value] = [
      [
        `${seg(a, c)} = ${lin(wholeRate, 2 * half - wholeRate * x)}`,
        `${a}E = ${lin(p - 1, half - (p - 1) * x)}`,
        `Length of ${seg(b, d)}`,
        2 * half,
      ],
      [
        `${seg(a, c)} = ${lin(p, 2 * half - p * x)}`,
        `${seg(b, d)} = ${lin(wholeRate, 2 * half - wholeRate * x)}`,
        `Length of ${b}E`,
        half,
      ],
      [
        `${a}E = ${lin(wholeRate, half - wholeRate * x)}`,
        `${b}E = ${lin(p, half - p * x)}`,
        `Length of ${seg(a, c)}`,
        2 * half,
      ],
    ][kind] as [string, string, string, number];
    return q(
      `The diagonals of rectangle ${v.join("")} meet at E. The lengths in centimeters are ${first} and ${second}. Find x and the length that is asked.`,
      [
        ["x", x],
        [`${ask}, in centimeters`, value],
      ],
      "The diagonals of a rectangle are equal, and each one cuts the other into two equal parts. Use these facts to write an equation.",
    );
  },
  (i) => {
    const v = at(RECTANGLES, i + 2).split("");
    const [a, b, c, d] = v;
    const x = 6 + ((i * 5) % 11);
    const angle = [50, 34, 61, 27, 56, 38, 64, 41, 23, 52, 36, 67][i % 12];
    const [p, r] = [2 + (i % 3), 1 + ((i * 2) % 5)];
    return q(
      `${v.join("")} is a rectangle with diagonal ${seg(a, c)}. Angle ${b}${a}${c} measures ${deg(p, angle - p * x)} and angle ${d}${a}${c} measures ${deg(r, 90 - angle - r * x)}. Find x and the angles.`,
      [
        ["x", x],
        [`m∠${b}${a}${c}, in degrees`, angle],
        [`m∠${a}${c}${b}, in degrees`, 90 - angle],
      ],
      `The diagonal divides the corner at ${a} into two parts. Add the two parts. For the last angle, use triangle ${a}${b}${c}.`,
    );
  },
  (i) => {
    const v = at(RECTANGLES, i + 1).split("");
    const [a, b, c, d] = v;
    const angle = [32, 27, 58, 36, 63, 24, 51, 39, 66, 29, 54, 41][i % 12];
    if (i % 2) {
      return q(
        `The diagonals of rectangle ${v.join("")} meet at E. Angle ${a}E${b} measures ${180 - 2 * angle}°. Find the angles.`,
        [
          [`m∠${b}${a}${c}, in degrees`, angle],
          [`m∠${d}${b}${c}, in degrees`, 90 - angle],
        ],
        `The segments ${a}E and ${b}E are equal, so triangle ${a}E${b} is isosceles. Each corner of the rectangle measures 90°.`,
      );
    }
    return q(
      `The diagonals of rectangle ${v.join("")} meet at E. Angle ${b}${a}${c} measures ${angle}°. Find the angles.`,
      [
        [`m∠${a}${b}${d}, in degrees`, angle],
        [`m∠${a}E${b}, in degrees`, 180 - 2 * angle],
        [`m∠${d}${b}${c}, in degrees`, 90 - angle],
      ],
      `The segments ${a}E and ${b}E are equal. Find the type of triangle ${a}E${b}. Each corner of the rectangle measures 90°.`,
    );
  },
  (i) => {
    const v = at(RECTANGLES, i + 3).split("");
    const [a, b, c, d] = v;
    const [x, y, z] = at(TRIPLES, i);
    const [w, l] = i % 2 ? [x, y] : [y, x];
    return q(
      `Rectangle ${v.join("")} has ${seg(a, b)} = ${w} ft and ${seg(b, c)} = ${l} ft. Its diagonals meet at E. For a rectangle with length l, width w and diagonal d, use d² = l² + w².`,
      [
        [`Length of ${seg(a, c)}, in feet`, z],
        [`Length of ${d}E, in feet`, z / 2],
        [`Perimeter of triangle ${a}${b}E, in feet`, w + z],
      ],
      "Find one diagonal with the given relation. Then use the two facts about the diagonals of a rectangle.",
    );
  },
  (i) => {
    const v = at(RECTANGLES, i + 4).split("");
    const [a, b, c, d] = v;
    const w = 6 + ((i * 5) % 11);
    const l = w + [3, -2, 5, -4, 7][i % 5];
    // In each case, AB, BC and the right angle at B match the parts of the second triangle.
    const other = [
      [c, d, a],
      [d, c, b],
      [b, a, d],
    ][i % 3];
    const orders = [
      other,
      [other[2], other[1], other[0]],
      [other[1], other[0], other[2]],
      [other[0], other[2], other[1]],
    ].map((t) => `△${t.join("")}`);
    return q(
      `Rectangle ${v.join("")} has ${seg(a, b)} = ${w} cm and ${seg(b, c)} = ${l} cm. Prove that triangle ${a}${b}${c} is congruent to the triangle with vertices ${listText([...other].sort())}. Match each vertex. Then find parts of the second triangle.`,
      [
        pick(`△${a}${b}${c} ≅`, orders[0], [...orders].sort()),
        [`Length of ${seg(other[0], other[1])}, in centimeters`, w],
        [`Length of ${seg(other[1], other[2])}, in centimeters`, l],
      ],
      `Angle ${b} is a right angle of triangle ${a}${b}${c}. Find the right angle of the second triangle first. Then match the sides with equal lengths.`,
    );
  },
);

// ---------- 542: rectangles in the coordinate plane ----------

/** Sides u and w. The first four pairs are perpendicular. */
const CORNERS: [number[], number[], boolean][] = [
  [[6, 2], [-1, 3], true],
  [[6, 2], [1, 4], false],
  [[4, 2], [-3, 6], true],
  [[4, -2], [3, 5], false],
  [[6, 3], [-2, 4], true],
  [[8, 4], [-1, 3], false],
  [[4, -6], [3, 2], true],
  [[5, 5], [-2, 3], false],
  [[8, -4], [2, 4], true],
  [[6, -3], [1, 3], false],
  [[9, 3], [-2, 6], true],
  [[3, 6], [-5, 2], false],
];
const field = (i: number) => {
  const [u, w, right] = at(CORNERS, i);
  const a = [((i * 5) % 8) - 4, ((i * 3) % 7) - 3];
  const b = [a[0] + u[0], a[1] + u[1]];
  return { a, b, c: [b[0] + w[0], b[1] + w[1]], d: [a[0] + w[0], a[1] + w[1]], right };
};
const squared = (p: number[], r: number[]) => (p[0] - r[0]) ** 2 + (p[1] - r[1]) ** 2;
const TYPES = ["Not a parallelogram", "Parallelogram but not a rectangle", "Rectangle"];

const coordinateRectangles = rotate(
  (i) => {
    const v = at(QUADS, i).split("");
    const { a, b, c, d, right } = field(i);
    return q(
      `${v.join("")} is a parallelogram with vertices ${named(v, [a, b, c, d])}. Find the slopes of two adjacent sides. Then decide if ${v.join("")} is a rectangle. ${FRACTION_NOTE}`,
      [
        [`Slope of ${seg(v[0], v[1])}`, slope(a, b)],
        [`Slope of ${seg(v[1], v[2])}`, slope(b, c)],
        yesNo("Is it a rectangle?", right),
      ],
      "A parallelogram with one right angle is a rectangle. Multiply the two slopes and examine the product.",
    );
  },
  (i) => {
    const v = at(QUADS, i + 2).split("");
    const { a, b, c, d, right } = field(i * 5 + 1);
    return q(
      `${v.join("")} is a parallelogram with vertices ${named(v, [a, b, c, d])}. Use the lengths of the diagonals to decide if ${v.join("")} is a rectangle. Give the square of each length, so that you do not round.`,
      [
        [`(${seg(v[0], v[2])})²`, squared(a, c)],
        [`(${seg(v[1], v[3])})²`, squared(b, d)],
        yesNo("Is it a rectangle?", right),
      ],
      "Add the square of the change in x and the square of the change in y. A parallelogram with equal diagonals is a rectangle.",
    );
  },
  (i) => {
    const v = at(QUADS, i + 4).split("");
    const kind = i % 3;
    const box = field(kind === 2 ? 2 * i : 2 * i + 1);
    let points = [box.a, box.b, box.c, box.d];
    if (kind === 0) {
      // A trapezoid. The diagonals can be equal, but it is not a parallelogram.
      const [x, y, long, cut, h] = [
        (i % 5) - 4,
        ((i * 2) % 5) - 2,
        8 + (i % 4),
        1 + (i % 3),
        3 + (i % 4),
      ];
      points = [
        [x, y],
        [x + long, y],
        [x + long - cut, y + h],
        // In two of four questions, the diagonals are also not equal.
        [x + cut + (i % 4 > 1 ? 1 : 0), y + h],
      ];
      if (i % 2) points = points.map(([p, r]) => [r, p]);
    }
    const [a, b, c, d] = points;
    return q(
      `Quadrilateral ${v.join("")} has vertices ${named(v, points)}, in this order. Find the midpoint of each diagonal. Then find the square of the length of each diagonal. Use these facts to select the type of ${v.join("")}.`,
      [
        [`x-coordinate of the midpoint of ${seg(v[1], v[3])}`, (b[0] + d[0]) / 2],
        [`y-coordinate of the midpoint of ${seg(v[1], v[3])}`, (b[1] + d[1]) / 2],
        [`(${seg(v[0], v[2])})²`, squared(a, c)],
        [`(${seg(v[1], v[3])})²`, squared(b, d)],
        pick(`Type of ${v.join("")}`, TYPES[kind], TYPES),
      ],
      "The diagonals of a parallelogram have the same midpoint. Compare the two coordinates of each midpoint. The diagonals of a rectangle also have equal lengths.",
    );
  },
  (i) => {
    const v = at(QUADS, i + 1).split("");
    const { a, b, c, d, right } = field(i * 7 + 2 + Math.floor(i / 12));
    const what = at(["field", "building", "court", "pool"], i);
    return q(
      `A map shows a ${what} with the shape of a parallelogram ${v.join("")}. Three corners, in order, are ${named(v, [a, b, c])}. Find corner ${v[3]}. Then decide if the ${what} is a rectangle.`,
      [
        [`x-coordinate of ${v[3]}`, d[0]],
        [`y-coordinate of ${v[3]}`, d[1]],
        yesNo("Is it a rectangle?", right),
      ],
      `The move from ${v[1]} to ${v[2]} is the same as the move from ${v[0]} to ${v[3]}. Then examine the angle at ${v[1]}.`,
    );
  },
);

const skill = (id: string, make: SkillQuestions["make"]): SkillQuestions => ({
  id: `math.us-hs.skill.${id}`,
  make,
});

export const b44: SkillQuestions[] = [
  skill("apply-triangle-inequality-relationships-in-proofs-and-real-w", inequalitiesInContext),
  skill("order-angles-and-sides-of-a-triangle-from-smallest-to-larges", orderBoth),
  skill("use-the-exterior-angle-inequality-to-compare-angles", exteriorInequality),
  skill("order-triangle-angles-from-side-lengths", anglesFromSides),
  skill("order-triangle-sides-from-angle-measures", sidesFromAngles),
  skill("use-indirect-reasoning-with-integer-properties-and-geometry", indirectIntegers),
  skill("write-indirect-proofs-of-algebraic-and-geometric-statements", indirectProofs),
  skill(
    "apply-the-triangle-inequality-theorem-in-proofs-and-real-wor",
    triangleInequalityInContext,
  ),
  skill("determine-whether-three-lengths-can-form-a-triangle-find-the", thirdSide),
  skill("apply-the-hinge-theorem-to-compare-sides-and-angles-in-two-t", hinge),
  skill("use-the-hinge-theorem-and-its-converse-to-find-ranges-of-val", hingeRanges),
  skill("find-the-sum-of-exterior-angles-and-apply-exterior-angle-rel", exteriorAngles),
  skill("find-the-sum-of-interior-angles-and-the-measure-of-each-inte", interiorAngles),
  skill("find-the-area-and-perimeter-of-parallelograms-and-solve-for", areaPerimeter),
  skill("use-properties-of-parallelograms-to-find-angle-measures-and", parallelogramProperties),
  skill("determine-whether-a-quadrilateral-is-a-parallelogram-using-s", parallelogramTests),
  skill("use-the-diagonals-to-prove-or-complete-a-parallelogram", diagonalTest),
  skill("use-coordinate-geometry-to-verify-parallelograms-and-write-c", coordinateParallelograms),
  skill("apply-properties-of-rectangles-to-find-angle-measures-diagon", rectangleProperties),
  skill("use-coordinate-geometry-to-determine-whether-a-quadrilateral", coordinateRectangles),
];
