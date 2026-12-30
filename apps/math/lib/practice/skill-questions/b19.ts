import { choice, q, round, samples, type Chart, type Field } from "../im3-questions";
import { later, type SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
const num = (x: number) => String(x).replace("-", "−");
/** A number with a comma for thousands. */
const big = (x: number) => x.toLocaleString("en-US").replace("-", "−");
const money = (x: number) =>
  `$${x.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(x) ? 0 : 2 })}`;
const upper = (s: string) => s[0].toUpperCase() + s.slice(1);
/** A choice field from one shared list of options. */
const pick = (label: string, options: readonly string[], correct: string) =>
  choice(label, correct, ...options.filter((option) => option !== correct));
/** A choice field from a list that starts with the correct option. */
const first = (label: string, [correct, ...others]: string[]) => choice(label, correct, ...others);
/** Labels the items A, B and C in a turned order. Item 0 is the correct one. */
function lettered(name: string, items: string[], turn: number) {
  const order = items.map((_, j) => (j + turn) % items.length);
  const names = items.map((_, j) => `${name} ${"ABCD"[j]}`);
  return {
    text: order.map((j, place) => `${names[place]}: ${items[j]}`).join(" "),
    names,
    correct: names[order.indexOf(0)],
  };
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const ratio = (top: number, bottom: number) => {
  const g = gcd(top, bottom) * Math.sign(bottom);
  return bottom === g ? num(top / g) : `${num(top / g)}/${bottom / g}`;
};
const POWERS = ["", "", "²"];
/** Text of a polynomial. The coefficients start at the highest power. */
const poly = (cs: number[]) =>
  cs
    .map((c, i): [number, string] => {
      const power = cs.length - 1 - i;
      return [c, power ? `x${POWERS[power]}` : ""];
    })
    .filter(([c]) => c !== 0)
    .map(([c, name], i) => {
      const size = Math.abs(c) === 1 && name ? name : `${Math.abs(c)}${name}`;
      return i === 0 ? (c < 0 ? "−" : "") + size : (c < 0 ? " − " : " + ") + size;
    })
    .join("") || "0";
/** Text of (x − p)(x − r) after multiplication. */
const square = (p: number, r: number) => poly([1, -p - r, p * r]);
/** Text of the factor x − r. */
const factor = (r: number) => (r === 0 ? "x" : `(x ${r > 0 ? "−" : "+"} ${Math.abs(r)})`);
const over = (top: string, bottom: string) => {
  const wrap = (s: string) => (/ /.test(s) && !/^\([^()]*\)$/.test(s) ? `(${s})` : s);
  return `${wrap(top)}/${wrap(bottom)}`;
};
/** Text of a sum of terms. A term starts with − if it is negative. */
const sum = (...terms: string[]) =>
  terms
    .filter((t) => t !== "0")
    .map((t, i) => (i === 0 ? t : t.startsWith("−") ? ` − ${t.slice(1)}` : ` + ${t}`))
    .join("");
const FRACTION = "You can enter a fraction such as −3/4.";

// ---------- Solution sets ----------

const RELATIONS = ["<", "≤", ">", "≥"] as const;
type Relation = (typeof RELATIONS)[number];
type Mark = { x: number; zero: boolean };
/** Text of the set of inputs that satisfy "holds". A closed mark belongs to the set. */
function setText(
  marks: Mark[],
  holds: (x: number) => boolean,
  closed: (mark: Mark) => boolean,
): string {
  const xs = marks.map((m) => m.x);
  const inside = [xs[0] - 1, ...xs.slice(1).map((x, j) => (x + xs[j]) / 2), xs[xs.length - 1] + 1];
  const parts: string[] = [];
  let open = holds(inside[0]) ? "(−∞" : "";
  marks.forEach((mark, j) => {
    const end = closed(mark);
    const [before, after] = [holds(inside[j]), holds(inside[j + 1])];
    if (before && !(after && end)) {
      parts.push(`${open}, ${num(mark.x)}${end ? "]" : ")"}`);
      open = "";
    }
    if (!before && !after && end) parts.push(`{${num(mark.x)}}`);
    if (after && !open) open = `${end ? "[" : "("}${num(mark.x)}`;
  });
  if (open) parts.push(`${open}, ∞)`);
  return parts.join(" ∪ ") || "No solution";
}
const isStrict = (relation: Relation) => relation === "<" || relation === ">";
/** The inequality lead·(product of x − zeros)/(product of x − poles) relation 0. */
function rational(lead: number, zeros: number[], poles: number[], relation: Relation) {
  const top = (x: number) => zeros.reduce((v, r) => v * (x - r), lead);
  const bottom = (x: number) => poles.reduce((v, r) => v * (x - r), 1);
  const up = relation === ">" || relation === "≥";
  const strict = isStrict(relation);
  const marks: Mark[] = [...new Set([...zeros, ...poles])]
    .sort((a, b) => a - b)
    .map((x) => ({ x, zero: !poles.includes(x) }));
  const holds = (x: number) => top(x) * bottom(x) > 0 === up;
  /** An error that multiplies both sides by the denominator and keeps the direction. */
  const cleared = (x: number) => top(x) > 0 === up;
  const closed = (m: Mark) => m.zero && !strict;
  const correct = setText(marks, holds, closed);
  const wrong = [
    setText(marks, (x) => !holds(x), closed),
    setText(marks, holds, (m) => (strict ? m.zero : true)),
    setText(
      marks.filter((m) => m.zero),
      cleared,
      closed,
    ),
    setText(
      marks,
      (x) => !holds(x),
      (m) => (strict ? m.zero : true),
    ),
    setText(marks, holds, () => true),
    setText(marks, holds, () => false),
  ];
  const others = [...new Set(wrong)].filter((s) => s !== correct && s !== "No solution");
  return {
    field: choice("Solution set", correct, ...others.slice(0, 3)),
    /** The number of integers from a to b in the solution set. */
    count: (a: number, b: number) => {
      let n = 0;
      for (let x = a; x <= b; x++) {
        const mark = marks.find((m) => m.x === x);
        if (mark ? closed(mark) : holds(x)) n++;
      }
      return n;
    },
  };
}

// ---------- 853: inverse variation ----------

const LETTERS = [
  ["f", "g"],
  ["m", "n"],
  ["y", "x"],
  ["p", "t"],
  ["w", "h"],
];
/** [output, input, new input] */
const inverseOutputs = [
  [14, 9, -6],
  [-8, 15, 12],
  [7, -4, -14],
  [18, -5, 4],
  [-9, -16, 12],
  [5, 11, -10],
  [2.5, 12, -8],
  [-16, 7, 8],
  [6, -14, 9],
  [-20, -3, 8],
];
/** [output, input, new output] */
const inverseInputs = [
  [3, 14, 6],
  [-4, 15, 10],
  [12, -7, 21],
  [9, 8, -5],
  [-16, -5, 10],
  [11, 6, -4],
  [-2.5, 8, 4],
  [20, 9, 15],
  [7, -12, -8],
  [-6, 25, -10],
];
/** [constant, inputs of the table, next input] */
const inverseTables: [number, number[], number][] = [
  [24, [2, 3, 8], 10],
  [-36, [3, 4, 9], 8],
  [60, [4, 5, 6], 8],
  [-30, [2, 5, 6], 4],
  [48, [3, 6, 8], 5],
  [-18, [1, 3, 6], 12],
  [90, [5, 6, 9], 4],
  [-40, [2, 4, 8], 25],
  [72, [4, 6, 9], 16],
  [-84, [3, 6, 7], 8],
];
/** [law, input text, input unit, output text, output unit] */
const inverseContexts = [
  [
    "A driver travels the same distance on each trip. The travel time varies inversely as the speed.",
    "a speed",
    "miles per hour",
    "the travel time",
    "hours",
  ],
  [
    "Painters who work at the same rate paint a building. The time for the job varies inversely as the number of painters.",
    "a team",
    "painters",
    "the time",
    "days",
  ],
  [
    "A gas stays at one temperature. Its volume varies inversely as its pressure.",
    "a pressure",
    "atmospheres",
    "the volume",
    "liters",
  ],
  [
    "Each rectangle in a set has the same area. The length varies inversely as the width.",
    "a width",
    "centimeters",
    "the length",
    "centimeters",
  ],
  [
    "A seesaw is balanced. The distance of a person from the center varies inversely as the mass of the person.",
    "a mass",
    "kilograms",
    "the distance",
    "meters",
  ],
];
/** [input, output, new input, new output], in the order of the contexts */
const inverseContextValues = [
  [60, 4, 48, 3],
  [6, 10, 4, 5],
  [2, 30, 5, 24],
  [8, 15, 10, 24],
  [40, 3, 60, 2.4],
  [50, 6, 40, 4],
  [8, 9, 6, 18],
  [3, 20, 8, 15],
  [9, 14, 12, 21],
  [45, 2, 36, 1.5],
];
/** [output, input, new input, new output] */
const inverseBoth = [
  [12, 5, 20, -15],
  [9, 8, -6, 4],
  [-14, 3, 7, 6],
  [2.5, 16, -8, 10],
  [22, 4, 11, -2],
  [-6, -13, 39, 3],
  [7, 15, -21, 30],
  [-11, 12, 33, -44],
  [0.5, 64, -4, 16],
  [18, -7, 9, 42],
];

const inverseVariation = rotate(
  (i) => {
    const [o, v] = at(LETTERS, i);
    const [y1, x1, x2] = at(inverseOutputs, i);
    return q(
      `${o} varies inversely as ${v}. ${o} = ${num(y1)} when ${v} = ${num(x1)}. Find the constant of variation. Then find ${o} when ${v} = ${num(x2)}. ${FRACTION}`,
      [
        ["Constant of variation k", y1 * x1],
        [`${o} when ${v} = ${num(x2)}`, (y1 * x1) / x2],
      ],
      "In an inverse variation, the product of the two variables is constant. Use the known pair to find this product.",
    );
  },
  (i) => {
    const [k, xs, next] = at(inverseTables, i);
    const table = (f: (x: number) => number) =>
      xs.map((x) => `(${x}, ${num(round(f(x), 4))})`).join(", ");
    const total = xs[0] + k / xs[0];
    const slope = Math.sign(k) * (2 + (i % 3));
    const tables = lettered(
      "Table",
      [`${table((x) => k / x)}.`, `${table((x) => total - x)}.`, `${table((x) => slope * x)}.`],
      i + Math.floor(i / 3),
    );
    return q(
      `Each table gives three pairs (x, y). ${tables.text} In only one table, y varies inversely as x. Find this table, its constant of variation and one more value of y. ${FRACTION}`,
      [
        ["Table that shows inverse variation", tables.correct, tables.names],
        ["Constant of variation k of this table", k],
        [`y when x = ${next}, for this table`, k / next],
      ],
      "Test each table. Calculate x times y for each pair. Look for one product that does not change.",
    );
  },
  (i) => {
    const [o, v] = at(LETTERS, i + 2);
    const [y1, x1, y2] = at(inverseInputs, i);
    return q(
      `${o} varies inversely as ${v}, and ${o} = ${num(y1)} when ${v} = ${num(x1)}. Write the equation of this variation. Use it to find ${v} when ${o} = ${num(y2)}. ${FRACTION}`,
      [
        ["Constant of variation k", y1 * x1],
        [`${v} when ${o} = ${num(y2)}`, (y1 * x1) / y2],
      ],
      `Start with ${o} = k/${v}. Find k from the known pair. Then replace ${o} and solve for ${v}.`,
    );
  },
  (i) => {
    const [law, input, inUnit, output, outUnit] = at(inverseContexts, i);
    const [x1, y1, x2, y3] = at(inverseContextValues, i);
    const k = x1 * y1;
    return q(
      `${law} For ${input} of ${x1} ${inUnit}, ${output} is ${y1} ${outUnit}. Find the constant of variation. Then answer for two other cases.`,
      [
        ["Constant of variation k (input × output)", k],
        [`${upper(output.slice(4))} for ${input} of ${x2} ${inUnit}, in ${outUnit}`, k / x2],
        [
          input === "a team"
            ? `Number of painters for a time of ${y3} days`
            : `${upper(input.slice(2))} for which ${output} is ${y3} ${outUnit}, in ${inUnit}`,
          round(k / y3, 6),
        ],
      ],
      "The product of the two quantities is the same in each case. Find it from the first case.",
    );
  },
  (i) => {
    const [size, x] = [
      [12, 8],
      [15, 6],
      [20, 16],
      [18, 4],
      [28, 5],
      [30, 8],
      [14, 4],
      [24, 9],
      [21, 6],
      [36, 16],
    ][i];
    const k = i % 3 === 1 ? -size : size;
    const s = num(k);
    const correct = [
      `y = ${s}/x`,
      `xy ${k < 0 ? "+" : "−"} ${size} = 0`,
      `x = ${s}/y`,
      `2xy = ${num(2 * k)}`,
      `${k < 0 ? "−" : ""}y/${size} = 1/x`,
    ][i % 5];
    const wrong = [
      [`y = x/${size}`, `x + y = ${s}`],
      [`y = ${s}x`, `y = ${s}/x + 1`],
      [`y/x = ${s}`, `x − y = ${size}`],
      [`2y = ${s}x`, `y = 2 − ${size}/x`],
      [`y = ${size} − x`, `x/y = ${size}`],
    ][(i + 1) % 5];
    const order = [0, 1, 2].map((j) => [correct, ...wrong][(j + i) % 3]);
    return q(
      `Only one of these equations shows that y varies inversely as x: ${order.join("; ")}. Find this equation. Write it as y = k/x. Then use it. ${FRACTION}`,
      [
        choice("Equation that shows inverse variation", correct, ...wrong),
        ["Constant of variation k", k],
        [`y when x = ${x}`, k / x],
      ],
      "Try to write each equation in the form xy = k. The product must be a constant, and no number is added to a variable.",
    );
  },
  (i) => {
    const [o, v] = at(LETTERS, i + 1);
    const [y1, x1, x2, y2] = inverseBoth[i];
    const k = y1 * x1;
    return q(
      `${o} varies inversely as ${v}. When ${v} = ${num(x1)}, ${o} = ${num(y1)}. Write the equation of this variation. Then find ${o} when ${v} = ${num(x2)}, and find ${v} when ${o} = ${num(y2)}. ${FRACTION}`,
      [
        ["Constant of variation k", k],
        [`${o} when ${v} = ${num(x2)}`, k / x2],
        [`${v} when ${o} = ${num(y2)}`, k / y2],
      ],
      `The product of ${o} and ${v} is constant. Find it from the known pair. Then use the equation two times.`,
    );
  },
);

// ---------- 854: joint variation ----------

/** [output, two inputs, two new inputs] */
const jointOutputs = [
  [-24, 3, 4, 5, -2],
  [45, -3, 5, 2, 7],
  [18, 4, 9, -6, 5],
  [-60, -5, -4, 3, 8],
  [35, 7, -2, 4, 6],
  [16, 6, 8, -9, 5],
  [-21, 6, -7, 8, 3],
  [72, 3, -6, -5, -2],
  [-10, 4, 5, -3, 12],
  [54, -9, 2, 7, -4],
];
/** [output, two inputs, new output, new second input] */
const jointInputs = [
  [30, 2, 5, 84, 7],
  [-48, 4, 6, 30, -3],
  [20, -5, 2, -36, 9],
  [42, 7, 3, -60, 5],
  [-36, -3, 4, 45, -5],
  [9, 6, 3, 28, -8],
  [-40, -2, -5, 96, -8],
  [60, -6, 4, 50, 10],
  [33, 11, 3, -27, 6],
  [-63, 7, 9, -44, 11],
];
/** [law, first input with #, second input with #, output, dollars or unit, constant] */
const jointContexts: [string, string, string, string, string, number][] = [
  [
    "The simple interest on a deposit varies jointly as the amount of the deposit and the time.",
    "a deposit of $#",
    "# years",
    "Interest",
    "dollars",
    0.04,
  ],
  [
    "The cost of a carpet varies jointly as its length and its width.",
    "a length of # meters",
    "a width of # meters",
    "Cost",
    "dollars",
    18,
  ],
  [
    "The energy of a raised object varies jointly as its mass and its height.",
    "a mass of # kilograms",
    "a height of # meters",
    "Energy",
    "joules",
    9.8,
  ],
  [
    "The total pay of a team varies jointly as the number of workers and the number of hours.",
    "# workers",
    "# hours",
    "Total pay",
    "dollars",
    19,
  ],
  [
    "The volume of a pyramid varies jointly as the area of its base and its height.",
    "a base area of # square centimeters",
    "a height of # centimeters",
    "Volume",
    "cubic centimeters",
    1 / 3,
  ],
];
const jointContextValues = [
  [500, 3, 800, 5],
  [4, 5, 6, 3.5],
  [5, 4, 8, 2.5],
  [6, 8, 5, 7],
  [24, 10, 36, 7],
  [700, 2, 450, 6],
  [3, 7, 5, 4.5],
  [2, 15, 6, 10],
  [4, 6, 9, 5],
  [18, 5, 40, 9],
];
/** [constant, pairs of inputs] for a table with x, z and y */
const jointTables: [number, [number, number][], [number, number]][] = [
  [
    2,
    [
      [1, 3],
      [2, 4],
      [6, 2],
    ],
    [5, 7],
  ],
  [
    3,
    [
      [2, 2],
      [4, 1],
      [6, 3],
    ],
    [8, 5],
  ],
  [
    -2,
    [
      [3, 1],
      [4, 2],
      [9, 3],
    ],
    [5, 6],
  ],
  [
    0.5,
    [
      [4, 2],
      [6, 3],
      [10, 5],
    ],
    [8, 7],
  ],
  [
    4,
    [
      [2, 1],
      [6, 2],
      [9, 3],
    ],
    [5, 3],
  ],
  [
    -3,
    [
      [1, 2],
      [8, 4],
      [5, 1],
    ],
    [7, 2],
  ],
  [
    5,
    [
      [3, 2],
      [2, 2],
      [8, 1],
    ],
    [4, 6],
  ],
  [
    1.5,
    [
      [2, 4],
      [6, 1],
      [8, 2],
    ],
    [10, 3],
  ],
  [
    -4,
    [
      [1, 1],
      [6, 3],
      [10, 2],
    ],
    [3, 5],
  ],
  [
    2.5,
    [
      [4, 4],
      [2, 1],
      [6, 2],
    ],
    [8, 3],
  ],
];
/** [x factor top and bottom, z factor top and bottom, first output] */
const jointFactors = [
  [2, 1, 3, 1, 5],
  [4, 1, 1, 2, -7],
  [3, 1, 3, 1, 4],
  [1, 3, 6, 1, 11],
  [5, 1, 2, 1, -3],
  [3, 4, 8, 1, 2],
  [1, 2, 1, 2, 20],
  [10, 1, 1, 5, -9],
  [3, 2, 4, 1, 5],
  [2, 3, 9, 1, -2],
];

const jointVariation = rotate(
  (i) => {
    const [y1, x1, z1, x2, z2] = jointOutputs[i];
    const k = y1 / (x1 * z1);
    return q(
      `y varies jointly as x and z. y = ${num(y1)} when x = ${num(x1)} and z = ${num(z1)}. Find the constant of variation. Then find y when x = ${num(x2)} and z = ${num(z2)}. ${FRACTION}`,
      [
        ["Constant of variation k", k],
        [`y when x = ${num(x2)} and z = ${num(z2)}`, k * x2 * z2],
      ],
      "In a joint variation, y is a constant times the product of the other two variables. Use the known values to find the constant.",
    );
  },
  (i) => {
    const size = 2 + (i % 5);
    const k = i % 2 ? -size : size;
    const s = num(k);
    const correct = [
      `y/(xz) = ${s}`,
      `3y = ${num(3 * k)}xz`,
      `y/x = ${s}z`,
      `y ${k < 0 ? "+" : "−"} ${size}xz = 0`,
      `y/z = ${s}x`,
    ][(i + Math.floor(i / 5)) % 5];
    const wrong = [
      [`y = ${s}x + z`, `y = ${s}x/z`],
      [`y = ${s}(x + z)`, `xyz = ${s}`],
      [`y/x = ${s}/z`, `y = xz + ${size}`],
      [`y − x = ${size}z`, `yz = ${s}x`],
      [`y = ${s}z/x`, `x + z = ${size}y`],
    ][i % 5];
    const [x, z] = [3 + (i % 4), 5 - (i % 3)];
    return q(
      `Only one of these equations shows that y varies jointly as x and z: ${[0, 1, 2].map((j) => [wrong[0], correct, wrong[1]][(j + i) % 3]).join("; ")}. Find this equation. Write it as y = kxz. Then use it.`,
      [
        choice("Equation that shows joint variation", correct, ...wrong),
        ["Constant of variation k", k],
        [`y when x = ${x} and z = ${z}`, k * x * z],
      ],
      "Solve each equation for y. In a joint variation, y is a constant times x times z. No term is added.",
    );
  },
  (i) => {
    const [y1, x1, z1, y2, z2] = jointInputs[i];
    const k = y1 / (x1 * z1);
    return q(
      `y varies jointly as x and z. y = ${num(y1)} when x = ${num(x1)} and z = ${num(z1)}. Write the equation of this variation. Use it to find x when y = ${num(y2)} and z = ${num(z2)}. ${FRACTION}`,
      [
        ["Constant of variation k", k],
        [`x when y = ${num(y2)} and z = ${num(z2)}`, round(y2 / (k * z2), 6)],
      ],
      "Start with y = kxz. Find k from the known values. Then replace y and z, and solve for x.",
    );
  },
  (i) => {
    const [law, one, two, output, unit, k] = at(jointContexts, i);
    const [x1, z1, x2, z2] = jointContextValues[i];
    const put = (x: number, z: number) =>
      `${one.replace("#", String(x))} and ${two.replace("#", String(z))}`;
    return q(
      `${law} For ${put(x1, z1)}, the ${output.toLowerCase()} is ${big(round(k * x1 * z1, 4))} ${unit}. Find the constant of variation. Then find the ${output.toLowerCase()} for ${put(x2, z2)}. ${FRACTION}`,
      [
        ["Constant of variation k", k],
        [`${output} for the second case, in ${unit}`, round(k * x2 * z2, 6)],
      ],
      "Write output = k × (first quantity) × (second quantity). The first case gives k.",
    );
  },
  (i) => {
    const [k, rows, [x, z]] = jointTables[i];
    const table = (f: (x: number, z: number) => number) =>
      rows.map(([a, b]) => `(${a}, ${b}, ${num(round(f(a, b), 4))})`).join(", ");
    const tables = lettered(
      "Table",
      [
        `${table((a, b) => k * a * b)}.`,
        `${table((a, b) => k * a + b)}.`,
        `${table((a, b) => k * (a + b))}.`,
      ],
      i + 1 + Math.floor(i / 3),
    );
    return q(
      `Each table gives three groups of values (x, z, y). ${tables.text} In only one table, y varies jointly as x and z. Find this table, its constant of variation and one more value of y.`,
      [
        ["Table that shows joint variation", tables.correct, tables.names],
        ["Constant of variation k of this table", k],
        [`y when x = ${x} and z = ${z}, for this table`, k * x * z],
      ],
      "For each group, divide y by the product of x and z. Look for one quotient that does not change.",
    );
  },
  (i) => {
    const [a, b, c, d, y1] = jointFactors[i];
    return q(
      `y varies jointly as x and z. For one pair of values of x and z, y = ${num(y1)}. Then x is multiplied by ${ratio(a, b)}, and z is multiplied by ${ratio(c, d)}. Find the number that multiplies y. Then find the new value of y. ${FRACTION}`,
      [
        ["Number that multiplies y", (a * c) / (b * d)],
        ["New value of y", (y1 * a * c) / (b * d)],
      ],
      "Write y = kxz. Replace x and z with the changed values. Then compare the result with the first product.",
    );
  },
);

// ---------- 855: direct and joint variation ----------

const DIRECT_JOINT = ["Direct variation", "Joint variation", "Neither"];
const relationTexts = [
  ["y/x = 6", "5y = 20x", "y − 3x = 0", "x = y/7", "y = −x/2", "3y + 12x = 0"],
  ["y = 2xz", "y/(xz) = 5", "y/x = −3z", "4y = 12xz", "y − 6xz = 0", "y/z = 8x"],
  ["y = 3x + 2", "xy = 12", "y = 4x/z", "y = 5x + z", "y = 7 − x", "xyz = 9"],
];
/** The constant of variation of each direct and joint relation above. */
const relationConstants = [
  [6, 4, 3, 7, -1 / 2, -4],
  [2, 5, -3, 3, 6, 8],
];
/** [names, letters of the inputs] */
const twoRules = [
  ["A", "B", "u", "v"],
  ["P", "Q", "s", "t"],
  ["C", "D", "m", "n"],
];
/** [u, v, constant of A, constant of B, new u, new v] */
const twoRuleValues = [
  [4, 3, -2.5, 2, 6, -5],
  [-2, 5, 6, -1.5, 3, 4],
  [6, -1, 1.5, 4, -4, 7],
  [-3, -4, 5, 0.5, 8, 9],
  [8, 2, -0.5, -3, -6, 5],
  [5, -2, 3, 2.5, -7, 4],
  [-6, 3, -4, 1 / 3, 5, -9],
  [10, 4, 0.3, -2, -8, 3],
  [-5, -3, 2, 3, 4, -6],
  [2, 7, -7.5, -4, -3, -2],
  [9, -4, 2 / 3, 0.25, 12, 5],
  [-8, 6, -1.5, -0.5, 7, 4],
];
/** [constant, rows with x and z, new x and z] */
const kindTables: [number, [number, number][], [number, number]][] = [
  [
    4,
    [
      [1, 5],
      [2, 3],
      [3, 7],
      [6, 2],
    ],
    [5, 4],
  ],
  [
    2,
    [
      [1, 4],
      [3, 2],
      [5, 6],
      [2, 7],
    ],
    [4, 9],
  ],
  [
    3,
    [
      [2, 1],
      [5, 4],
      [3, 6],
      [7, 2],
    ],
    [6, 8],
  ],
  [
    -2,
    [
      [1, 3],
      [4, 2],
      [2, 5],
      [5, 6],
    ],
    [7, 3],
  ],
  [
    5,
    [
      [4, 1],
      [2, 3],
      [6, 8],
      [3, 5],
    ],
    [7, 9],
  ],
  [
    -3,
    [
      [2, 6],
      [5, 1],
      [4, 7],
      [1, 3],
    ],
    [8, 2],
  ],
  [
    0.5,
    [
      [2, 8],
      [6, 4],
      [3, 10],
      [5, 2],
    ],
    [7, 6],
  ],
  [
    1.5,
    [
      [4, 3],
      [2, 5],
      [6, 1],
      [8, 7],
    ],
    [10, 9],
  ],
  [
    -4,
    [
      [3, 2],
      [1, 6],
      [5, 3],
      [2, 8],
    ],
    [6, 5],
  ],
  [
    2.5,
    [
      [2, 4],
      [4, 1],
      [6, 3],
      [8, 5],
    ],
    [10, 7],
  ],
  [
    6,
    [
      [1, 2],
      [3, 5],
      [2, 9],
      [4, 3],
    ],
    [5, 8],
  ],
  [
    -0.5,
    [
      [4, 6],
      [2, 3],
      [6, 5],
      [8, 1],
    ],
    [3, 10],
  ],
];
const paintJobs = [
  [18, 4, 0.8, 5, 3],
  [21, 6, 1.2, 4, 2.5],
  [16.5, 8, 0.6, 7, 4],
  [24, 5, 1.5, 6, 2],
];

const directAndJoint = rotate(
  (i) => {
    const [a, b, u, v] = at(twoRules, i);
    const [u1, v1, ka, kb, u2, v2] = twoRuleValues[i];
    return q(
      `${a} varies directly as ${u}. When ${u} = ${num(u1)}, ${a} = ${num(round(ka * u1, 4))}. ${b} varies jointly as ${u} and ${v}. When ${u} = ${num(u1)} and ${v} = ${num(v1)}, ${b} = ${num(round(kb * u1 * v1, 4))}. Find both rules. Then find both outputs when ${u} = ${num(u2)} and ${v} = ${num(v2)}. ${FRACTION}`,
      [
        [`Constant of variation of ${a}`, ka],
        [`Constant of variation of ${b}`, kb],
        [`${a} when ${u} = ${num(u2)}`, round(ka * u2, 9)],
        [`${b} when ${u} = ${num(u2)} and ${v} = ${num(v2)}`, round(kb * u2 * v2, 9)],
      ],
      `Write ${a} = k × ${u} for the first rule. Write ${b} = k × ${u} × ${v} for the second rule. The two constants are different.`,
    );
  },
  (i) => {
    const kinds = [
      [0, 1, 2],
      [2, 1, 1],
      [1, 0, 0],
      [2, 0, 1],
      [0, 0, 2],
      [1, 1, 0],
      [1, 0, 2],
      [2, 1, 0],
      [0, 1, 1],
      [2, 0, 2],
      [1, 1, 2],
      [0, 0, 1],
    ][i];
    const which = kinds.map((_, j) => (i + 2 * j) % 6);
    const constant = relationConstants[kinds[1]][which[1]];
    return q(
      `Classify each equation. Decide if y varies directly as x, if y varies jointly as x and z, or if it does neither. ${kinds.map((kind, j) => `Equation ${j + 1}: ${relationTexts[kind][which[j]]}.`).join(" ")} Equation 2 is a variation. Find its constant of variation. ${FRACTION}`,
      [
        ...kinds.map((kind, j) =>
          pick(`Type of equation ${j + 1}`, DIRECT_JOINT, DIRECT_JOINT[kind]),
        ),
        ["Constant of variation k of equation 2", constant],
      ],
      "Solve each equation for y. Compare the result with y = kx and with y = kxz.",
    );
  },
  (i) => {
    const [k, rows, [x, z]] = kindTables[i];
    const kind = [0, 2, 1, 2, 0, 1, 1, 0, 2, 1, 2, 0][i];
    const f = (a: number, b: number) => round(k * [a, b, a * b][kind], 6);
    const options = ["Directly as x", "Directly as z", "Jointly as x and z"];
    return q(
      `The table gives four groups of values (x, z, y): ${rows.map(([a, b]) => `(${a}, ${b}, ${num(f(a, b))})`).join(", ")}. Here y varies directly as x, directly as z, or jointly as x and z. Use all the groups to decide. Then use the rule.`,
      [
        pick("Type of variation", options, options[kind]),
        ["Constant of variation k", k],
        [`y when x = ${x} and z = ${z}`, f(x, z)],
      ],
      "Calculate y/x, y/z and y/(xz) for the groups. Only one of these quotients is the same for all the groups.",
    );
  },
  (i) => {
    const j = Math.floor(i / 3);
    if (i % 3 === 0) {
      const [rate, hours, wall, length, height] = paintJobs[j];
      const [newHours, newLength, newHeight] = [hours + 3, length + 2, height + 0.5];
      return q(
        `The pay of a painter varies directly as the time. The pay for ${hours} hours is ${money(rate * hours)}. The amount of paint varies jointly as the length and the height of the wall. A wall that is ${length} m long and ${height} m high needs ${round(wall * length * height, 4)} liters. A job takes ${newHours} hours. Its wall is ${newLength} m long and ${newHeight} m high.`,
        [
          ["Constant of variation for the pay", rate],
          ["Pay for the job, in dollars", rate * newHours],
          ["Constant of variation for the paint", wall],
          ["Paint for the job, in liters", round(wall * newLength * newHeight, 6)],
        ],
        "The pay depends on one quantity. The paint depends on the product of two quantities. Find one constant for each rule.",
      );
    }
    if (i % 3 === 1) {
      const [c, d, k, w, l] = [
        [0.4, 25, 3, 4, 6],
        [0.5, 18, 2, 5, 9],
        [0.25, 32, 4, 3, 7],
        [0.6, 15, 5, 2, 8],
      ][j];
      const [stretch, newWidth, newLoad] = [c * (d + 10), w + 3, l * (w + 3) * k * 2];
      return q(
        `The stretch of a spring varies directly as the force. A force of ${d} newtons gives a stretch of ${round(c * d, 4)} cm. The mass of a steel plate varies jointly as its width and its length. A plate that is ${w} m wide and ${l} m long has a mass of ${k * w * l} kg. Find the unknown quantity in each new case.`,
        [
          ["Constant of variation for the spring", c],
          [`Force for a stretch of ${round(stretch, 4)} cm, in newtons`, d + 10],
          ["Constant of variation for the plate", k],
          [
            `Length of a plate that is ${newWidth} m wide with a mass of ${newLoad} kg, in meters`,
            2 * l,
          ],
        ],
        "Write one equation for each law. Find its constant from the first case. Then solve for the unknown quantity.",
      );
    }
    const [rate, x1, work, crew, hours] = [
      [3.2, 15, 12, 4, 5],
      [2.75, 8, 9, 6, 3],
      [4.5, 12, 14, 3, 7],
      [3.6, 25, 8, 5, 6],
    ][j];
    return q(
      `The cost of fuel varies directly as the volume. The cost of ${x1} gallons is ${money(rate * x1)}. The number of boxes that a crew packs varies jointly as the number of workers and the time. A crew of ${crew} workers packs ${work * crew * hours} boxes in ${hours} hours. Find both constants. Then find the results for ${x1 + 6} gallons, and for ${crew + 2} workers and ${hours + 4} hours.`,
      [
        ["Constant of variation for the fuel", rate],
        [`Cost of ${x1 + 6} gallons, in dollars`, round(rate * (x1 + 6), 6)],
        ["Constant of variation for the boxes", work],
        [`Boxes for ${crew + 2} workers and ${hours + 4} hours`, work * (crew + 2) * (hours + 4)],
      ],
      "The cost depends on one quantity. The number of boxes depends on the product of two quantities.",
    );
  },
  (i) => {
    const [x1, ka, y2, kb, z1, z2] = [
      [6, 2, 3, 3, 4, 5],
      [-4, 3.5, 8, 2, 5, -3],
      [9, -2, -7, 0.5, 6, 8],
      [-8, 0.5, 12, -3, 2, 4],
      [5, -3, 4, 1.5, -6, 2],
      [12, 0.25, -20, 4, 3, -5],
      [-3, 6, 7, -2, -5, 9],
      [10, -1.5, 6, 2.5, 4, -8],
      [-7, 4, -2.5, 3, -2, 6],
      [15, 0.4, 25, -0.5, 8, 6],
      [4, -5, 9, 6, 2.5, -4],
      [-6, 1.5, 14, -4, 3, 7],
    ][i];
    return q(
      `(a) y varies directly as x. y = ${num(ka * x1)} when x = ${num(x1)}. (b) w varies jointly as x and z. w = ${num(kb * x1 * z1)} when x = ${num(x1)} and z = ${num(z1)}. Use each rule to find an unknown input. ${FRACTION}`,
      [
        [`(a) x when y = ${num(round(ka * y2, 6))}`, y2],
        ["(b) Constant of variation k", kb],
        [`(b) z when w = ${num(round(kb * y2 * z2, 6))} and x = ${num(y2)}`, z2],
      ],
      "Find the constant of each rule first. Then put the known values in the rule and solve for the other variable.",
    );
  },
);

// ---------- 856: inverse and combined variation ----------

/** [x, y, constant of F, constant of G, new x, new y] */
const inverseCombined = [
  [-4, 6, -20, 3, 5, -8],
  [3, 5, 36, -6, -9, 4],
  [6, -2, 30, 9, 4, 7],
  [-5, -3, 40, 10, 16, -2],
  [8, 4, -12, -4, -6, 9],
  [2, -7, 45, 1.5, 6, -10],
  [-6, 9, -54, 2, 12, 5],
  [10, 3, 70, -20, -4, 6],
  [-3, -8, 24, 0.75, 9, 12],
  [4, 11, -28, 8, -16, -3],
  [5, -6, 65, -2.5, 2, 14],
  [-12, 2, -18, 30, 8, -5],
];
/** [output, input, new output] and [output, y, z, new output, new y] */
const inverseThenCombined = [
  [
    [8, 9, -6],
    [6, 14, 7, 10, -5],
  ],
  [
    [-5, 12, 4],
    [-8, 4, 3, 9, 6],
  ],
  [
    [14, -3, 6],
    [10, 15, 6, -16, 8],
  ],
  [
    [-9, -8, 16],
    [4, -10, 5, 12, 18],
  ],
  [
    [7, 10, -4],
    [-15, 9, 3, 25, -10],
  ],
  [
    [2.5, 16, 5],
    [12, 8, -2, -9, 21],
  ],
  [
    [-11, 4, 8],
    [7, 28, 6, 2, -20],
  ],
  [
    [18, 5, -12],
    [-3, -6, 8, 16, 4],
  ],
  [
    [6, -15, -20],
    [20, 5, 4, 8, -3],
  ],
  [
    [-13, -2, 4],
    [9, -12, 4, -6, 10],
  ],
  [
    [3, 22, 12],
    [-14, 21, 9, 18, 15],
  ],
  [
    [-7, 6, -21],
    [2.5, 10, 2, 3, 24],
  ],
];
/** [law, direct input, its unit, inverse input, its unit, output, its unit, numbers]. The numbers are k, two known inputs, two new inputs, a direct input and an output. */
const combinedModels: [string, string, string, string, string, string, string, number[]][] = [
  [
    "The number of days that a food supply lasts varies directly as its mass and inversely as the number of animals.",
    "mass",
    "kg",
    "number of animals",
    "",
    "number of days",
    "",
    [2, 60, 8, 90, 12, 120, 16],
  ],
  [
    "The pressure of a box on the floor varies directly as its weight and inversely as the area of its base.",
    "weight",
    "newtons",
    "area",
    "cm²",
    "pressure",
    "kilopascals",
    [10, 240, 300, 350, 500, 180, 4],
  ],
  [
    "The time to download a file varies directly as the size of the file and inversely as the speed of the connection.",
    "file size",
    "megabytes",
    "speed",
    "megabits per second",
    "time",
    "seconds",
    [8, 150, 60, 420, 80, 900, 75],
  ],
  [
    "The number of turns of a wheel varies directly as the number of turns of the motor and inversely as the number of teeth on the wheel.",
    "number of motor turns",
    "",
    "number of teeth",
    "",
    "number of wheel turns",
    "",
    [24, 50, 40, 75, 60, 45, 18],
  ],
  [
    "The height of the water in a tank varies directly as the volume of the water and inversely as the area of the base.",
    "volume",
    "liters",
    "area",
    "m²",
    "height",
    "cm",
    [0.1, 300, 2, 840, 3, 600, 15],
  ],
  [
    "The time to print an order varies directly as the number of pages and inversely as the number of printers.",
    "number of pages",
    "",
    "number of printers",
    "",
    "time",
    "minutes",
    [0.05, 960, 4, 1500, 5, 1800, 15],
  ],
  [
    "The cost of a cabin for each person varies directly as the number of nights and inversely as the number of people.",
    "number of nights",
    "",
    "number of people",
    "",
    "cost",
    "dollars",
    [180, 3, 9, 4, 6, 5, 75],
  ],
  [
    "The number of laps that a runner completes varies directly as the time and inversely as the length of the track.",
    "time",
    "minutes",
    "length",
    "meters",
    "number of laps",
    "",
    [240, 10, 400, 35, 300, 25, 24],
  ],
  [
    "The number of tiles for a floor varies directly as the area of the floor and inversely as the area of one tile.",
    "floor area",
    "m²",
    "tile area",
    "cm²",
    "number of tiles",
    "",
    [10000, 9, 900, 14, 400, 12, 75],
  ],
  [
    "The number of servings varies directly as the mass of the rice and inversely as the size of one serving.",
    "mass",
    "kg",
    "serving size",
    "grams",
    "number of servings",
    "",
    [1000, 6, 75, 9, 60, 14, 175],
  ],
  [
    "The acceleration of a toy car varies directly as the force and inversely as its mass.",
    "force",
    "newtons",
    "mass",
    "grams",
    "acceleration",
    "m/s²",
    [1000, 3, 750, 2, 400, 4.5, 6],
  ],
  [
    "The number of weeks that a box of candles lasts varies directly as the number of candles and inversely as the number of rooms.",
    "number of candles",
    "",
    "number of rooms",
    "",
    "number of weeks",
    "",
    [0.5, 64, 4, 99, 9, 150, 25],
  ],
];
/** [situation, first case, output, unit, constant, new case, new output, text of both formulas] */
type CombinedCase = [string, string, number, string, string, number, string, number];
const combinedCases: CombinedCase[] = [
  [
    "The resistance of a wire varies directly as its length and inversely as the area of its cross section.",
    "A wire that is 12 m long with an area of 3 mm² has a resistance of 0.08 ohms.",
    (0.08 * 3) / 12,
    "resistance in ohms, length in meters, area in mm²",
    "Resistance of a wire that is 30 m long with an area of 4 mm², in ohms",
    (0.02 * 30) / 4,
    "Length of a wire with a resistance of 0.5 ohms and an area of 2 mm², in meters",
    50,
  ],
  [
    "The volume of a gas varies directly as its temperature in kelvins and inversely as its pressure.",
    "At 300 kelvins and 2 atmospheres, the volume is 45 liters.",
    (45 * 2) / 300,
    "volume in liters, temperature in kelvins, pressure in atmospheres",
    "Volume at 360 kelvins and 3 atmospheres, in liters",
    (0.3 * 360) / 3,
    "Pressure for a volume of 60 liters at 400 kelvins, in atmospheres",
    2,
  ],
  [
    "The speed of a bicycle varies jointly as the pedal rate and the number of front teeth, and inversely as the number of rear teeth.",
    "At 60 turns per minute with 45 front teeth and 18 rear teeth, the speed is 12 miles per hour.",
    (12 * 18) / (60 * 45),
    "speed in miles per hour, pedal rate in turns per minute",
    "Speed at 80 turns per minute with 36 front teeth and 12 rear teeth, in miles per hour",
    (0.08 * 80 * 36) / 12,
    "Rear teeth for a speed of 16 miles per hour at 75 turns per minute with 40 front teeth",
    15,
  ],
  [
    "The number of days for a job varies directly as the length of the road and inversely as the number of workers.",
    "A team of 8 workers repairs 6 km in 15 days.",
    (15 * 8) / 6,
    "time in days, length in kilometers",
    "Days for 12 workers to repair 9 km",
    (20 * 9) / 12,
    "Workers that are necessary to repair 7 km in 10 days",
    14,
  ],
  [
    "The earned run average of a pitcher varies directly as the earned runs and inversely as the innings.",
    "A pitcher with 20 earned runs in 60 innings has an average of 3.",
    (3 * 60) / 20,
    "earned runs as a count, playing time in innings",
    "Average for 28 earned runs in 72 innings",
    (9 * 28) / 72,
    "Innings for an average of 2.5 with 15 earned runs",
    54,
  ],
  [
    "The daily calls between two cities vary jointly as the two populations and inversely as the square of the distance.",
    "Two cities with 40 thousand and 60 thousand people are 20 km apart. They have 300 calls each day.",
    (300 * 400) / (40 * 60),
    "calls for each day, populations in thousands, distance in kilometers",
    "Calls for 30 thousand and 80 thousand people at a distance of 50 km",
    (50 * 30 * 80) / 2500,
    "Second population for 75 calls, if the first is 24 thousand and the distance is 40 km, in thousands",
    100,
  ],
  [
    "The safe load of a beam varies jointly as its width and the square of its height, and inversely as its length.",
    "A beam that is 5 cm wide, 10 cm high and 2 m long holds 750 kg.",
    (750 * 2) / (5 * 100),
    "load in kilograms, width and height in centimeters, length in meters",
    "Safe load for 8 cm wide, 15 cm high and 3 m long, in kilograms",
    (3 * 8 * 225) / 3,
    "Length for a load of 900 kg with a width of 6 cm and a height of 20 cm, in meters",
    8,
  ],
  [
    "The travel time varies directly as the distance and inversely as the speed.",
    "A runner covers 6 km in 40 minutes at 9 km per hour.",
    (40 * 9) / 6,
    "time in minutes, distance in kilometers, speed in kilometers per hour",
    "Time for 15 km at 12 km per hour, in minutes",
    (60 * 15) / 12,
    "Speed for 21 km in 90 minutes, in kilometers per hour",
    14,
  ],
  [
    "The concentration of salt varies directly as the mass of the salt and inversely as the volume of the solution.",
    "A tank with 24 grams of salt in 600 milliliters has a concentration of 4%.",
    (4 * 600) / 24,
    "concentration in percent, mass in grams, volume in milliliters",
    "Concentration for 45 grams in 750 milliliters, in percent",
    (100 * 45) / 750,
    "Volume for 36 grams with a concentration of 8%, in milliliters",
    450,
  ],
  [
    "The current in a heater varies directly as the voltage and inversely as the resistance.",
    "At 120 volts and 80 ohms, the current is 3 amperes.",
    (3 * 80) / 120,
    "current in amperes, voltage in volts, resistance in ohms",
    "Current at 90 volts and 40 ohms, in amperes",
    (2 * 90) / 40,
    "Resistance for a current of 5 amperes at 110 volts, in ohms",
    44,
  ],
  [
    "The time to empty a tank varies directly as its volume and inversely as the number of pumps.",
    "Three pumps empty 900 liters in 50 minutes.",
    (50 * 3) / 900,
    "time in minutes, volume in liters",
    "Time for 5 pumps to empty 2,400 liters, in minutes",
    2400 / 6 / 5,
    "Volume that 4 pumps empty in 35 minutes, in liters",
    840,
  ],
  [
    "The force that a wrench needs varies directly as the resistance of the bolt and inversely as the length of the wrench.",
    "A bolt with a resistance of 60 needs a force of 150 newtons with a wrench of 20 cm.",
    (150 * 20) / 60,
    "force in newtons, length in centimeters",
    "Force for a resistance of 84 with a wrench of 35 cm, in newtons",
    (50 * 84) / 35,
    "Length for a resistance of 72 with a force of 120 newtons, in centimeters",
    30,
  ],
];
const KINDS = ["Direct", "Joint", "Inverse", "Combined"];
const kindTexts = [
  ["y = #x", "y/x = #", "y − #x = 0"],
  ["y = #xz", "y/x = #z", "y/(xz) = #"],
  ["xy = #", "y = #/x", "x = #/y"],
  ["yz = #x", "y = #x/z", "y/x = #/z"],
];

const inverseAndCombined = rotate(
  (i) => {
    const [x1, y1, kf, kg, x2, y2] = inverseCombined[i];
    return q(
      `F varies inversely as x. G varies directly as y and inversely as x. At x = ${num(x1)} and y = ${num(y1)}, F = ${num(kf / x1)} and G = ${ratio(4 * kg * y1, 4 * x1)}. Find both rules. Then evaluate both at x = ${num(x2)} and y = ${num(y2)}. ${FRACTION}`,
      [
        ["Constant of variation of F", kf],
        ["Constant of variation of G", kg],
        [`F at x = ${num(x2)}`, kf / x2],
        [`G at x = ${num(x2)} and y = ${num(y2)}`, (kg * y2) / x2],
      ],
      "Write F = k/x for the first rule. Write G = ky/x for the second rule. The two constants are different.",
    );
  },
  (i) => {
    const [law, direct, unit1, inverse, unit2, output, unit3, numbers] = combinedModels[i];
    const [k, d1, v1, d2, v2, d3, y3] = numbers;
    const of = (x: number, unit: string) => `${big(x)}${unit ? ` ${unit}` : ""}`;
    const y = (d: number, v: number) => round((k * d) / v, 6);
    return q(
      `${law} The ${output} is ${of(y(d1, v1), unit3)} when the ${direct} is ${of(d1, unit1)} and the ${inverse} is ${of(v1, unit2)}. Write one equation for this law. ${FRACTION}`,
      [
        ["Constant of variation k", k],
        [
          `${upper(output)} when the ${direct} is ${of(d2, unit1)} and the ${inverse} is ${of(v2, unit2)}`,
          y(d2, v2),
        ],
        [
          `${upper(inverse)} when the ${direct} is ${of(d3, unit1)} and the ${output} is ${of(y3, unit3)}`,
          round((k * d3) / y3, 6),
        ],
      ],
      `Write the ${direct} in the numerator and the ${inverse} in the denominator. Use the known values to find k.`,
    );
  },
  (i) => {
    const [[f1, g1, f2], [x1, y1, z1, x2, y2]] = inverseThenCombined[i];
    const k = (x1 * z1) / y1;
    return q(
      `(a) f varies inversely as g. f = ${num(f1)} when g = ${num(g1)}. (b) x varies directly as y and inversely as z. z = ${num(z1)} when x = ${num(x1)} and y = ${num(y1)}. Use each rule to find an unknown value. ${FRACTION}`,
      [
        [`(a) g when f = ${num(f2)}`, (f1 * g1) / f2],
        ["(b) Constant of variation k", k],
        [`(b) z when x = ${num(x2)} and y = ${num(y2)}`, (k * y2) / x2],
      ],
      "For (a), the product fg is constant. For (b), write x = ky/z and find k from the known values.",
    );
  },
  (i) => {
    const [law, known, k, units, one, a, two, b] = combinedCases[i];
    return q(
      `${law} ${known} Write one equation for this law. Use these units: ${units}. ${FRACTION}`,
      [
        ["Constant of variation k", k],
        [one, a],
        [two, b],
      ],
      "A quantity with direct or joint variation goes in the numerator. A quantity with inverse variation goes in the denominator.",
    );
  },
  (i) => {
    const size = 2 + ((i * 5) % 9);
    const [one, two] = [
      [2, 3],
      [3, 0],
      [1, 2],
      [0, 3],
      [2, 1],
      [3, 2],
      [2, 0],
      [3, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [3, 2],
    ][i];
    const form = Math.floor(i / 2) % 3;
    const write = (kind: number, f: number, n: number) =>
      kindTexts[kind][f].replace("#", String(n));
    const [n1, n2] = [size * 6, size + 1];
    const value = [
      (x: number) => n1 * x,
      (x: number, z: number) => n1 * x * z,
      (x: number) => n1 / x,
      (x: number, z: number) => (n1 * x) / z,
    ][one];
    const [x, z] = [4 + (i % 3), 8 - (i % 4)];
    return q(
      `Classify each variation. Equation 1: ${write(one, form, n1)}. Equation 2: ${write(two, (form + 1) % 3, n2)}. A combined variation has direct variation and inverse variation in one rule. ${FRACTION}`,
      [
        pick("Variation in equation 1", KINDS, KINDS[one]),
        pick("Variation in equation 2", KINDS, KINDS[two]),
        [`y in equation 1 when x = ${x} and z = ${z}`, value(x, z)],
      ],
      "Solve each equation for y. A variable in the numerator varies directly. A variable in the denominator varies inversely.",
    );
  },
);

// ---------- 857 and 858: graphs ----------

const LIMIT = 5;
/** Text of c/(x − h) + k. */
const curveText = (c: number, h: number, k = 0) => sum(over(num(c), factor(h)), num(k));
/** Both branches of y = c/(x − h) + k and the dashed line y = mx + b, near x = h. */
function graphs(c: number, h: number, k: number, m: number, b: number): Chart {
  const f = (x: number) => c / (x - h) + k;
  const [from, to] = [h - LIMIT, h + LIMIT];
  const s = Math.sign(c) * LIMIT;
  const left = samples(from, h + c / (-s - k), 60, f);
  const right = samples(h + c / (s - k), to, 60, f);
  const cuts = m === 0 ? [from, to] : [(-LIMIT - b) / m, (LIMIT - b) / m].sort((x, y) => x - y);
  return {
    kind: "curve",
    points: [...left, ...right],
    split: left.length,
    comparison: samples(Math.max(from, cuts[0]), Math.min(to, cuts[1]), 1, (x) => m * x + b),
    description:
      "The solid graph is y = f(x), with two branches. The dashed graph is the line y = g(x). Each graph continues outside the window.",
  };
}
/** [m, u, v]: the line has slope m and meets the curve at the inputs h + u and h + v. */
const chartMeets = [
  [1, -3, 2],
  [-1, 1, 4],
  [1, -2, 1],
  [-1, -4, -1],
  [2, -1, 2],
  [-1, -2, 1],
  [1, -4, 1],
  [1, 1, 3],
  [-2, -2, 1],
  [1, -1, 4],
  [-1, 2, 3],
  [1, -4, -2],
];
const paperMeets = [
  [1, -6, 2],
  [-1, 2, 5],
  [1, -2, 5],
  [-1, -6, -1],
  [2, -3, 2],
  [1, 3, 5],
  [-2, -1, 4],
  [3, -1, 2],
  [-1, -6, 3],
  [-1, 1, 6],
  [1, -7, 1],
  [-2, 1, 3],
];
const meeting = ([m, u, v]: number[], h: number) => ({
  c: -m * u * v,
  m,
  b: -m * (u + v + h),
  low: h + Math.min(u, v),
  high: h + Math.max(u, v),
});
/** [numerator, output of the horizontal line] */
const levels = [
  [6, 3],
  [-6, 2],
  [8, -2],
  [-12, -4],
  [10, 5],
  [-10, 2],
  [9, -3],
  [-8, -4],
  [4, 1],
  [-15, 3],
  [12, -6],
  [-14, -2],
];
/** [c, h, k, output of the horizontal line] with f(x) = c/(x − h) + k */
const shiftedLevels = [
  [6, 1, 2, 5],
  [-4, -2, 3, 1],
  [8, 3, -1, 1],
  [-9, 2, -2, 1],
  [5, -4, 4, -1],
  [-12, -1, 5, 2],
  [10, 4, -3, -5],
  [-6, 5, 1, 4],
  [3, -3, -4, -1],
  [-8, 1, 2, -2],
  [14, -5, 1, 3],
  [-10, 3, -5, 0],
];

const graphInequality = rotate(
  (i) => {
    const h = [0, 1, -1, 2, -2][i % 5];
    const { c, m, b, low, high } = meeting(chartMeets[i], h);
    const relation = at(RELATIONS, i + 1);
    return q(
      `The solid graph is f(x) = ${curveText(c, h)}. The dashed graph is g(x) = ${poly([m, b])}. Use the graphs to solve f(x) ${relation} g(x).`,
      [
        ["Input x for which f has no value", h],
        ["Smaller x-coordinate of an intersection", low],
        ["Larger x-coordinate of an intersection", high],
        rational(-m, [low, high], [h], relation).field,
      ],
      "Mark the intersections and the vertical asymptote on the x-axis. On each interval, decide which graph is higher.",
      graphs(c, h, 0, m, b),
    );
  },
  (i) => {
    const h = [-1, 2, -3, 1, 4, -2, 0][i % 7];
    const [c, level] = levels[i];
    const x = h + c / level;
    const relation = at(RELATIONS, i + Math.floor(i / 4) + 3);
    const words = { "<": "below", "≤": "on or below", ">": "above", "≥": "on or above" }[relation];
    return q(
      `Graph f(x) = ${curveText(c, h)} and g(x) = ${num(level)} on the same axes on paper. Use your graphs to find where the curve y = f(x) is ${words} the line y = g(x).`,
      [
        ["Input x of the vertical asymptote of f", h],
        ["x-coordinate of the intersection", x],
        rational(-level, [x], [h], relation).field,
      ],
      "Make a table of values on each side of the vertical asymptote. Draw both branches and the horizontal line. Then compare the heights.",
    );
  },
  (i) => {
    const h = [-1, 2, 0, -2, 1][(i + 1) % 5];
    const { c, m, b, low, high } = meeting(at(chartMeets, i * 5 + 3), h);
    const relation = at(RELATIONS, i + Math.floor(i / 4));
    const flipped = ({ "<": ">", "≤": "≥", ">": "<", "≥": "≤" } as const)[relation];
    return q(
      `The solid graph is f(x) = ${curveText(c, h)}. The dashed graph is g(x) = ${poly([m, b])}. Use the graphs to solve g(x) ${relation} f(x).`,
      [
        ["Smaller x-coordinate of an intersection", low],
        ["Larger x-coordinate of an intersection", high],
        rational(-m, [low, high], [h], flipped).field,
      ],
      "Find the intervals where the line has the correct position. Check each end point. The function f has no value at its asymptote.",
      graphs(c, h, 0, m, b),
    );
  },
  (i) => {
    const h = [1, -2, 0, 3, -1, 2, -3][i % 7];
    const { c, m, b, low, high } = meeting(paperMeets[i], h);
    const relation = at(RELATIONS, i + Math.floor(i / 4) + 2);
    const flipped = ({ "<": ">", "≤": "≥", ">": "<", "≥": "≤" } as const)[relation];
    return q(
      `Graph f(x) = ${poly([m, b])} and g(x) = ${curveText(c, h)} on the same axes on paper. Use your graphs to solve f(x) ${relation} g(x).`,
      [
        ["Input x for which g has no value", h],
        ["Smaller x-coordinate of an intersection", low],
        ["Larger x-coordinate of an intersection", high],
        rational(-m, [low, high], [h], flipped).field,
      ],
      "Draw both branches of g and the line. Check the intersections in both rules. Then compare the heights on each interval.",
    );
  },
  (i) => {
    const [c, h, k, level] = shiftedLevels[i];
    const x = h + c / (level - k);
    const relation = at(RELATIONS, i + 2 * Math.floor(i / 4) + 1);
    const set = rational(k - level, [x], [h], relation);
    return q(
      `Graph f(x) = ${curveText(c, h, k)} and g(x) = ${num(level)} on the same axes on paper. Use your graphs to solve f(x) ${relation} g(x).`,
      [
        ["Output y of the horizontal asymptote of f", k],
        ["x-coordinate of the intersection", x],
        set.field,
        [
          `Number of integers from ${num(h - 10)} to ${num(h + 10)} in the solution set`,
          set.count(h - 10, h + 10),
        ],
      ],
      "The graph of f is a reciprocal graph after two shifts. Draw both asymptotes, both branches and the line. Then compare the heights.",
    );
  },
);

/** [c, h, k, slope, intercept] with no solution, one solution or two solutions */
const solutionCounts = [
  [2, 1, 1, 0, 1],
  [4, 0, 0, -1, 4],
  [2, -2, -1, -1, 0],
  [-3, 0, 0, 1, 0],
  [3, 2, 0, 1, 0],
  [4, -2, -1, 0, 1],
  [1, 2, 3, 1, 1],
  [-4, 1, 2, 0, 2],
  [1, -1, 0, -1, 1],
  [-4, 0, 0, 1, -5],
  [6, -1, -2, 0, 1],
  [3, 2, -1, 0, -1],
];
/** The real solutions of c/(x − h) + k = mx + b. */
function solutions(c: number, h: number, k: number, m: number, b: number) {
  if (m === 0) return b === k ? [] : [h + c / (b - k)];
  // With t = x − h, the equation is mt² + (mh + b − k)t − c = 0.
  const middle = m * h + b - k;
  const d = middle ** 2 + 4 * m * c;
  if (d < 0) return [];
  const ends = [-1, 1].map((s) => h + (-middle + s * Math.sqrt(d)) / (2 * m));
  return [...new Set(ends)].sort((x, y) => x - y);
}

const graphEquation = rotate(
  (i) => {
    const h = [1, -1, 0, -2, 2][i % 5];
    const { c, m, b, low, high } = meeting(at(chartMeets, i * 7 + 1), h);
    return q(
      `Graph f(x) = ${curveText(c, h)} and g(x) = ${poly([m, b])} on the same axes on paper. Use your graphs to solve f(x) = g(x). Check each solution in the equation.`,
      [
        ["Input x for which f has no value", h],
        ["Smaller solution", low],
        ["Larger solution", high],
        [
          i % 2
            ? "Height y of the graphs at the smaller solution"
            : "Height y of the graphs at the larger solution",
          m * (i % 2 ? low : high) + b,
        ],
      ],
      "A solution is the x-coordinate of a point that is on both graphs. Make a table for each graph and mark each intersection. Then put its x-coordinate in both rules.",
    );
  },
  (i) => {
    const h = [-1, 2, -3, 1, 4, -2][i % 6];
    const k = [2, -1, 3, -4, 1][i % 5];
    const { c, m, b, low, high } = meeting(paperMeets[i], h);
    return q(
      `Graph f(x) = ${curveText(c, h, k)} and g(x) = ${poly([m, b + k])} on the same axes on paper. Find the asymptotes of f. Then use your graphs to solve f(x) = g(x). Check each solution in the equation.`,
      [
        ["Input x of the vertical asymptote of f", h],
        ["Height y of the horizontal asymptote of f", k],
        ["Smaller solution", low],
        ["Larger solution", high],
      ],
      "Draw the two asymptotes first. Make a table of integer inputs on both sides of the vertical asymptote. Look for the points that are on both graphs.",
    );
  },
  (i) => {
    const [c, h, k, m, b] = solutionCounts[i];
    const xs = solutions(c, h, k, m, b).sort((x, y) => x - y);
    // Other inputs near the asymptote complete the list of options.
    const near = [h + 1, h - 1, h + 2, h - 2].filter((x) => !xs.includes(x));
    const [s, t] = [...xs, ...near].slice(0, 2).sort((x, y) => x - y);
    const sets = [
      "No solution",
      `Only x = ${num(s)}`,
      `Only x = ${num(t)}`,
      `x = ${num(s)} and x = ${num(t)}`,
    ];
    return q(
      `Graph f(x) = ${curveText(c, h, k)} and g(x) = ${poly([m, b])} on the same axes on paper. Use your graphs to solve f(x) = g(x). Check each solution in the equation.`,
      [
        ["Input x for which f has no value", h],
        pick(
          "All solutions",
          sets,
          sets[xs.length === 2 ? 3 : xs.length === 0 ? 0 : xs[0] === s ? 1 : 2],
        ),
      ],
      "Find each point that is on both graphs. A line can touch a branch at one point. A line can also be an asymptote.",
    );
  },
  (i) => {
    const h = [2, -1, 3, 0, -2, 1, -3][i % 7];
    const { c, m, b, low, high } = meeting(at(paperMeets, i * 5 + 2), h);
    return q(
      `Graph f(x) = ${curveText(c, h)} and g(x) = ${poly([m, b])} on the same axes on paper. Use your graphs to solve f(x) = g(x). Check each solution in the equation.`,
      [
        ["Input x of the vertical asymptote of f", h],
        ["Smaller solution", low],
        ["Larger solution", high],
        ["Height y of the graphs at the smaller solution", m * low + b],
      ],
      "Make a table of integer inputs on both sides of the asymptote. Draw both branches and the line. Then find the points that are on both graphs.",
    );
  },
  (i) => {
    const h = [2, 0, -2, 1, -1][i % 5];
    const k = [-2, 1, 3, -1, 2][(i + Math.floor(i / 5)) % 5];
    const { c, m, b, low, high } = meeting(at(chartMeets, i * 5 + 2), h);
    return q(
      `Graph f(x) = ${curveText(c, h, k)} and g(x) = ${poly([m, b + k])} on the same axes on paper. Use your graphs to solve f(x) = g(x). Check each solution in the equation.`,
      [
        ["Input x of the vertical asymptote of f", h],
        ["Smaller solution", low],
        ["Larger solution", high],
        ["Height y of the graphs at the larger solution", m * high + b + k],
      ],
      "Draw the two asymptotes of f first. Use a table of values for the two branches. Then draw the line and find the points that are on both graphs.",
    );
  },
);

// ---------- 859: rational equations ----------

/** Text of c/(x − h) with the terms of a sum. */
const part = (c: number, h: number) => over(num(c), factor(h));
/** [a, b, p, r, solution] for a/(x − p) − b/(x − r) = c/((x − p)(x − r)) */
const linearEquations = [
  [5, 3, 2, -1, 4],
  [8, 5, 4, 1, 6],
  [7, 4, -3, 1, 2],
  [6, 2, -5, -2, 3],
  [3, -4, 1, 5, -2],
  [10, 7, -4, -6, 5],
  [4, 9, 3, -2, 8],
  [2, -5, -1, 6, 3],
  [11, 8, 2, 7, -3],
  [5, 6, -6, -1, 4],
  [7, 3, 8, 5, 2],
  [9, -2, -3, 4, 1],
  [7, 4, 8, 1, 4],
  [9, -1, -7, 4, 6],
  [4, -3, -4, 6, 9],
];
/** [a, b, p, r, solution] for a/(x − p) + b/(x − r) = c/((x − p)(x − r)) */
const clearedEquations = [
  [9, 8, 5, 6, 4],
  [5, 1, -7, -5, 3],
  [5, -3, -1, -4, -6],
  [9, 4, 4, -6, -2],
  [5, 2, 3, 7, 8],
  [2, -8, 1, -7, -4],
  [4, -1, 1, 6, -2],
  [2, 1, 6, 8, -7],
  [2, -6, -3, -7, 5],
  [3, 4, -1, 5, -2],
  [9, -5, 2, 1, -2],
  [7, -4, 3, -5, -6],
  [2, 3, 8, -2, 6],
  [8, 9, -2, 7, -1],
  [2, -5, 5, 7, 9],
];
/** The same form. The candidate can be an excluded value. */
const possiblyNone = [
  [7, 8, -7, -4, -7],
  [7, -1, 3, 6, 4],
  [5, -3, -1, 2, 2],
  [5, -8, -6, -7, -5],
  [4, -2, -6, -7, -6],
  [5, -8, -3, 2, 2],
  [3, -4, 5, 4, 3],
  [2, 4, -4, 1, 1],
  [3, 6, 8, 4, 9],
  [4, -2, 5, -2, -2],
  [8, 8, 3, 6, 6],
  [9, 4, 8, 2, 4],
  [6, 6, 6, 4, 4],
  [2, -4, 7, -4, 4],
  [2, 3, 2, 4, 4],
];
/** [a, b, p, r, s, solution] for a/((x − p)(x − r)) + b/((x − p)(x − s)) = 0 */
const threeFactors = [
  [7, -8, -5, 4, 3, 11],
  [4, -1, -2, -5, 1, 3],
  [3, -4, 2, 3, 1, 9],
  [5, -6, -2, -3, -4, 2],
  [8, 8, -4, 7, -3, 2],
  [6, 3, 4, -1, 5, 3],
  [4, -5, 6, -4, -5, 0],
  [9, 3, -2, -5, 3, 1],
  [5, -6, 4, 6, 5, 11],
  [3, -6, 7, -3, 3, -9],
  [9, -5, 2, 1, 5, 10],
  [3, 2, -4, -2, 3, 1],
  [9, -5, -6, -3, 1, 6],
  [9, 9, -4, -5, 7, 1],
  [7, 7, -6, 7, -3, 2],
];
const OUTCOMES = [
  "The candidate is the only solution",
  "The equation has no solution",
  "Each number except the excluded value is a solution",
];
/** Text of a/(x − p) + b/(x − r) = c/((x − p)(x − r)) with the solution x */
const oneRootText = (a: number, b: number, p: number, r: number, x: number) =>
  `${sum(part(a, p), part(b, r))} = ${over(num(a * (x - r) + b * (x - p)), square(p, r))}`;

const rationalEquation = rotate(
  (i) => {
    const [a, b, p, r, x] = linearEquations[i];
    return q(
      `Solve ${oneRootText(a, -b, p, r, x)}. State the excluded values. Multiply by the least common denominator. Check your solution.`,
      [
        ["Smaller excluded value", Math.min(p, r)],
        ["Larger excluded value", Math.max(p, r)],
        ["Solution x", x],
      ],
      "Factor the quadratic denominator first. Multiply each term by the least common denominator, and then distribute.",
    );
  },
  (i) => {
    const [a, b, p, r, x] = clearedEquations[i];
    return q(
      `Solve ${oneRootText(a, b, p, r, x)}. Multiply each term by the least common denominator. Simplify the left side to Px + Q. Then solve the equation and check the solution.`,
      [
        ["P", a + b],
        ["Q", -a * r - b * p],
        ["Solution x", x],
      ],
      "Factor the quadratic denominator to find the least common denominator. In each term, divide out the common factor. Then distribute and combine like terms.",
    );
  },
  (i) => {
    const [a, b, p, r, x] = possiblyNone[i];
    return q(
      `Solve ${oneRootText(a, b, p, r, x)}. Clear the fractions to find the candidate. Then check the candidate in the original equation.`,
      [
        ["Smaller excluded value", Math.min(p, r)],
        ["Larger excluded value", Math.max(p, r)],
        ["Candidate x after you clear the fractions", x],
        pick("Result of the check", OUTCOMES, OUTCOMES[x === p || x === r ? 1 : 0]),
      ],
      "Factor the quadratic denominator. A candidate that makes a denominator zero is not a solution.",
    );
  },
  (i) => {
    const [a, b, p, r, s, x] = threeFactors[i];
    const [low, middle, high] = [p, r, s].sort((m, n) => m - n);
    return q(
      `Solve ${sum(over(num(a), square(p, r)), over(num(b), square(p, s)))} = 0. Factor the denominators and find all excluded values. Then multiply by the least common denominator.`,
      [
        ["Least excluded value", low],
        ["Middle excluded value", middle],
        ["Greatest excluded value", high],
        ["Solution x", x],
      ],
      "The two denominators have one common factor. The least common denominator has three different factors.",
    );
  },
);

// ---------- rational equations that give a quadratic equation ----------

/** [p, r, two candidates] for x/(x − p) − b/(x − r) = c/((x − p)(x − r)) */
const quadraticEquations = [
  [3, -2, 3, -4],
  [-2, 4, 3, 6],
  [-1, 3, -5, 4],
  [2, -4, -4, 1],
  [6, -2, 1, 3],
  [1, -3, 2, -6],
  [3, 1, 3, 1],
  [-5, -3, 2, -6],
  [5, 2, 5, -1],
  [-3, -1, -3, 6],
  [-4, 2, -2, 5],
  [4, -1, -1, 7],
  [-6, 1, -6, 2],
  [7, -3, 2, 8],
  [2, 5, 5, -4],
];
/** [a, b, p, r, two solutions] for a/(x − p) + b/(x − r) = 1 */
const equalToOne = [
  [-3, 2, 7, -5, -2, 3],
  [10, -7, 1, -1, -3, 6],
  [-2, -2, -4, -1, -7, -2],
  [3, -10, 4, 6, 1, 2],
  [6, -15, 3, 5, -1, 0],
  [4, -14, 2, 5, -2, -1],
  [-9, 8, 2, 3, -1, 5],
  [6, 3, -4, 2, -1, 8],
  [12, -9, 2, -1, -4, 8],
  [-6, 10, 1, 2, 0, 7],
  [4, -12, 5, 7, 1, 3],
  [4, -4, -2, -4, -6, 0],
  [3, 5, 2, -2, 0, 8],
  [-7, 15, -5, -1, -7, 9],
  [1, -6, -6, -4, -8, -7],
];
/** [distance of one direction, speed in still water, speed of the current, total time] */
const boats = [
  [6, 4, 2, 4],
  [24, 9, 3, 6],
  [12, 8, 4, 4],
  [30, 16, 4, 4],
  [18, 12, 6, 4],
  [9, 4, 2, 6],
  [36, 9, 3, 9],
  [60, 16, 4, 8],
  [24, 8, 4, 8],
  [60, 25, 5, 5],
  [15, 9, 6, 6],
  [36, 12, 6, 8],
  [24, 18, 6, 3],
  [12, 4, 2, 8],
  [18, 8, 4, 6],
];
/** [time of the fast machine, time together, time of the slow machine] */
const jobs = [
  [3, 2, 6],
  [6, 4, 12],
  [5, 4, 20],
  [9, 6, 18],
  [4, 3, 12],
  [10, 6, 15],
  [12, 8, 24],
  [8, 6, 24],
  [15, 10, 30],
  [6, 5, 30],
  [14, 10, 35],
  [12, 9, 36],
  [20, 12, 30],
  [18, 12, 36],
  [21, 12, 28],
];
const MACHINES = [
  ["pump", "fill a tank"],
  ["printer", "print a book order"],
  ["mower", "cut a large lawn"],
  ["machine", "clean the solar panels"],
];
const VALID = [
  "Only the smaller candidate",
  "Only the larger candidate",
  "Both candidates",
  "No solution",
];

const quadraticRational = rotate(
  (i) => {
    const [p, r, s, t] = quadraticEquations[i];
    const b = s + t - r;
    const c = b * p - s * t;
    const good = [s, t].filter((x) => x !== p && x !== r);
    return q(
      `Solve ${sum(over("x", factor(p)), part(-b, r))} = ${over(num(c), square(p, r))}. Multiply by the least common denominator. The result is a quadratic equation with two candidates. Check each candidate.`,
      [
        ["Smaller candidate", Math.min(s, t)],
        ["Larger candidate", Math.max(s, t)],
        pick(
          "Solutions of the original equation",
          VALID,
          VALID[good.length === 2 ? 2 : good.length === 0 ? 3 : good[0] === Math.min(s, t) ? 0 : 1],
        ),
      ],
      "After you clear the fractions, write the quadratic equation in standard form. A candidate that makes a denominator zero is not a solution.",
    );
  },
  (i) => {
    const [a, b, p, r, low, high] = equalToOne[i];
    const good = [low, high].filter((x) => x !== p && x !== r);
    return q(
      `Solve ${sum(part(a, p), part(b, r))} = 1. Find the excluded values. Clear the fractions and solve the quadratic equation. Check the two solutions.`,
      [
        ["Smaller excluded value", Math.min(p, r)],
        ["Larger excluded value", Math.max(p, r)],
        ["Smaller solution", good[0]],
        ["Larger solution", good[1]],
      ],
      "Multiply all three terms by the least common denominator. On the right side, you get the product of the two denominators.",
    );
  },
  (i) => {
    const [d, v, w, total] = boats[i];
    return q(
      `The speed of a current is ${w} miles per hour. A boat goes ${d} miles with the current and ${d} miles back against the current. The two parts take ${total} hours in total. Let b be the speed of the boat in still water, in miles per hour. Write a rational equation for b, and solve it. ${FRACTION}`,
      [
        ["Speed b of the boat in still water, in miles per hour", v],
        ["Candidate that you must reject", (-w * w) / v],
        ["Time for the part with the current, in hours", d / (v + w)],
      ],
      "Time is distance divided by speed. The current increases the speed in one direction and decreases it in the other direction.",
    );
  },
  (i) => {
    const [fast, both, slow] = jobs[i];
    const [tool, job] = at(MACHINES, i);
    return q(
      `A new ${tool} can ${job} in t hours. An old ${tool} needs ${slow - fast} hours more than the new ${tool} for the same job. When they work together, the job takes ${both} hours. Write a rational equation with t, and solve it.`,
      [
        [`Time t for the new ${tool} alone, in hours`, fast],
        ["Candidate that you must reject", (-(slow - fast) * both) / fast],
        [`Time for the old ${tool} alone, in hours`, slow],
      ],
      "In 1 hour, the new one does 1/t of the job. Write the parts of the job for 1 hour and add them.",
    );
  },
);

// ---------- 860: sign charts ----------

/** Text of (ax + b) from its coefficients. */
const line = (a: number, b: number) => poly([a, b]);
/** [two zeros, pole] */
const twoZeros = [
  [-4, -2, 3],
  [-7, 8, -1],
  [-3, -1, 2],
  [-8, 5, -6],
  [-7, 4, -2],
  [-2, 7, 4],
  [5, 7, 4],
  [-6, -2, 8],
  [-7, 3, 6],
  [-8, -3, -5],
  [-1, 3, -6],
  [-8, -1, 4],
];
/** [zero, two poles, number in front] */
const oneZeroTwoPoles = [
  [2, -6, 3, 1],
  [-1, 4, -3, 2],
  [5, 1, 2, 1],
  [-4, -2, 6, -1],
  [0, -5, 3, 2],
  [3, -1, 7, 1],
  [-6, -1, 2, 3],
  [1, 5, -4, -2],
  [4, -3, -1, 1],
  [-2, 1, 8, -1],
  [6, 2, 4, 3],
  [-3, -7, 5, 1],
];
/** [two zeros, one double pole] */
const doublePoles = [
  [-3, 3, 4],
  [-1, 5, 2],
  [-4, 4, -2],
  [1, 6, 3],
  [-5, 2, -6],
  [2, 7, 5],
  [-5, 5, 1],
  [-6, -1, 3],
  [-2, 4, -3],
  [-1, 1, -4],
  [-4, 3, -1],
  [3, 8, 4],
];
/** [single zero, double zero, pole] */
const doubleZeros = [
  [1, -2, 3],
  [-3, 4, 1],
  [5, 2, -1],
  [-4, -1, 2],
  [2, 6, -3],
  [-1, -5, -3],
  [4, 1, 6],
  [-6, 3, -2],
  [3, -4, -6],
  [0, 5, 2],
  [-2, 1, -5],
  [6, -3, 4],
];
/** [zero, input of the hole, pole] */
const holeQuotients = [
  [3, -3, 5],
  [-4, 2, 1],
  [1, 6, -2],
  [-5, -1, -3],
  [4, -4, -1],
  [2, 5, 7],
  [-1, 3, -6],
  [6, 1, 4],
  [-2, -6, 3],
  [5, 2, -5],
  [-3, 4, -1],
  [7, -2, 2],
];

const signChart = rotate(
  (i) => {
    const [low, high, pole] = twoZeros[i];
    const relation = at(RELATIONS, i + 3);
    return q(
      `Solve ${over(square(low, high), factor(pole))} ${relation} 0 with a sign chart.`,
      [
        ["Smaller zero of the expression", low],
        ["Larger zero of the expression", high],
        ["Excluded value", pole],
        rational(1, [low, high], [pole], relation).field,
      ],
      "Factor the numerator. Mark the two zeros and the excluded value on a number line. Test one value in each interval.",
    );
  },
  (i) => {
    const [zero, p, r, lead] = oneZeroTwoPoles[i];
    const relation = at(RELATIONS, i + Math.floor(i / 4));
    return q(
      `Solve ${over(line(lead, -lead * zero), square(p, r))} ${relation} 0 with a sign chart.`,
      [
        ["Zero of the expression", zero],
        ["Smaller excluded value", Math.min(p, r)],
        ["Larger excluded value", Math.max(p, r)],
        rational(lead, [zero], [p, r], relation).field,
      ],
      "Factor the denominator. Mark the zero and the excluded values on a number line. Then find the sign in each interval.",
    );
  },
  (i) => {
    const [a, b, p] = doublePoles[i];
    const relation = at(RELATIONS, i + Math.floor(i / 4) + 1);
    return q(
      `Solve ${over(square(a, b), square(p, p))} ${relation} 0 with a sign chart.`,
      [
        ["Smaller zero of the expression", Math.min(a, b)],
        ["Larger zero of the expression", Math.max(a, b)],
        ["Excluded value", p],
        rational(1, [a, b], [p, p], relation).field,
      ],
      "Factor the numerator and the denominator. A squared factor has the same sign on both sides of its zero.",
    );
  },
  (i) => {
    const [a, b, p] = doubleZeros[i];
    const relation = (["≥", "≤", "<", "≥", "≤", ">"] as const)[i % 6];
    return q(
      `Solve ${factor(a)}(${square(b, b)})/${factor(p)} ${relation} 0 with a sign chart.`,
      [
        ["Smaller zero of the expression", Math.min(a, b)],
        ["Larger zero of the expression", Math.max(a, b)],
        ["Excluded value", p],
        rational(1, [a, b, b], [p], relation).field,
      ],
      "Factor the trinomial. Mark all three inputs on the number line. A squared factor does not change the sign. Then decide which end points to include.",
    );
  },
  (i) => {
    const [zero, hole, pole] = holeQuotients[i];
    const relation = at(RELATIONS, i + 2 * Math.floor(i / 4) + 2);
    return q(
      `Find the zero of ${over(square(zero, hole), square(hole, pole))} and all excluded values. Then solve ${over(square(zero, hole), square(hole, pole))} ${relation} 0 with a sign chart.`,
      [
        ["Zero of the expression", zero],
        ["Smaller excluded value", Math.min(hole, pole)],
        ["Larger excluded value", Math.max(hole, pole)],
        rational(1, [zero, hole], [hole, pole], relation).field,
      ],
      "Factor both parts. Find the excluded values from the original denominator before you divide out a common factor.",
    );
  },
);

// ---------- 861: rational inequalities ----------

/** [p, r, b, zero] for x/(x − p) + b/(x − r) compared with 1 */
const twoFractions = [
  [6, -2, -2, -6],
  [-2, 3, 1, 8],
  [-3, -2, 6, -4],
  [-5, 1, -5, -2],
  [-6, 8, -6, 1],
  [4, -2, 4, 1],
  [-5, -1, 3, 5],
  [6, 5, -3, 4],
  [-5, 3, -5, -1],
  [3, -5, -7, 9],
  [-2, 8, 7, -6],
  [-6, -7, 9, -4],
];
/** [m, p, c, d, zero] for x/m − c/(x − p) compared with (x − d)/m */
const mixedParts = [
  [5, -5, 4, 5, -1],
  [6, 1, 3, 2, 10],
  [2, 1, -5, -5, 3],
  [6, -2, 4, 3, 6],
  [4, 5, 2, -1, -3],
  [5, 4, -6, 2, -11],
  [3, -3, 5, 1, 12],
  [2, -3, 2, -2, -5],
  [6, -6, 2, -3, -10],
  [2, -4, -5, -1, 6],
  [5, -1, 6, 2, 14],
  [5, 6, 2, 5, 8],
];
/** [a, k, p, zero] for (ax + b)/(x − p) compared with k */
const oneFraction = [
  [5, 2, 3, -4],
  [1, 4, -2, 5],
  [3, -1, 1, 6],
  [2, 5, -4, -1],
  [7, 3, 2, 8],
  [-2, 1, 5, 3],
  [4, 6, -3, -7],
  [1, -2, 6, 2],
  [6, 5, -1, -9],
  [-3, 2, -5, 4],
  [8, 3, 4, 7],
  [3, 7, -6, -3],
];
/** [a, b, p, r] for a/(x − p) compared with b/(x − r) */
const twoReciprocals = [
  [3, 1, 2, -4],
  [5, 2, -1, 5],
  [4, 6, 3, 1],
  [2, 3, -2, 4],
  [7, 4, 1, -5],
  [-1, 2, 3, -3],
  [6, 3, -4, 2],
  [1, 5, 4, -4],
  [3, 5, 6, 2],
  [-2, 4, -1, 5],
  [8, 6, 2, -1],
  [2, 6, -5, 3],
];
/** [start of the situation, item, fixed cost, cost of one item, limit, strict] */
const averageCosts: [string, string, number, number, number, boolean][] = [
  ["A team pays $450 to set up a print and $6 to make each T-shirt.", "T-shirt", 450, 6, 15, false],
  ["A baker pays $280 for an oven and $1.50 to make each loaf.", "loaf", 280, 1.5, 5, false],
  ["A club pays $600 for a hall and $9 for the dinner of each guest.", "guest", 600, 9, 21, true],
  [
    "A student pays $175 for a machine and $2.25 to make each candle.",
    "candle",
    175,
    2.25,
    4,
    true,
  ],
  ["A printer costs $260, and each poster costs $3.40.", "poster", 260, 3.4, 8, false],
  [
    "A school pays $1,320 for a bus and $18 for the ticket of each student.",
    "student",
    1320,
    18,
    48,
    true,
  ],
  ["A company pays $5,000 for a mold and $0.80 to make each toy.", "toy", 5000, 0.8, 2.4, false],
  ["An artist pays $340 for tools and $11 to make each bowl.", "bowl", 340, 11, 25, true],
  ["A gym pays $900 for a room and $4 for the towel of each member.", "member", 900, 4, 16, true],
  ["A farm pays $730 for a press and $1.20 to fill each bottle.", "bottle", 730, 1.2, 3, false],
  ["A band pays $2,400 for a studio and $1.75 to make each disc.", "disc", 2400, 1.75, 7.75, false],
  [
    "A theater pays $1,150 for costumes and $5 for the meal of each actor.",
    "actor",
    1150,
    5,
    28,
    true,
  ],
];

const rationalInequality = rotate(
  (i) => {
    const [p, r, b, zero] = twoFractions[i];
    const relation = at(RELATIONS, i + Math.floor(i / 4));
    return q(
      `Solve ${sum(over("x", factor(p)), part(b, r))} ${relation} 1. Find the excluded values and the solution of the related equation. Then test each interval.`,
      [
        ["Smaller excluded value", Math.min(p, r)],
        ["Larger excluded value", Math.max(p, r)],
        ["Solution of the related equation", zero],
        rational(p + b, [zero], [p, r], relation).field,
      ],
      "Replace the inequality sign with = and solve the equation. The terms with x² cancel. Mark the solution and the excluded values on a number line. Then test the intervals.",
    );
  },
  (i) => {
    const [a, k, p, zero] = oneFraction[i];
    const relation = at(RELATIONS, i + Math.floor(i / 4) + 2);
    return q(
      `Solve ${over(line(a, -k * p - zero * (a - k)), factor(p))} ${relation} ${num(k)}. Do not multiply both sides by the denominator, because its sign can change.`,
      [
        ["Excluded value", p],
        ["Solution of the related equation", zero],
        rational(a - k, [zero], [p], relation).field,
      ],
      "Move all terms to one side and write one fraction. Then make a sign chart from the numerator and the denominator.",
    );
  },
  (i) => {
    const [text, item, fixed, each, limit, strict] = averageCosts[i];
    const edge = (fixed * 100) / Math.round(limit * 100 - each * 100);
    const least = i % 2 === 0;
    const words = least ? (strict ? "less than" : "at most") : strict ? "more than" : "at least";
    const [low, high] = strict ? ["<", ">"] : ["≤", "≥"];
    const sets = [
      `n < 0 or n ${high} E`,
      `0 < n ${low} E`,
      `n ${high} E, and no other numbers`,
      `n ${low} E, and all negative numbers`,
    ];
    const [down, up] = [Math.floor(edge + 1e-9), Math.ceil(edge - 1e-9)];
    return q(
      `${text} Find when the average cost for each ${item} is ${words} ${money(limit)}. Let n be the number of ${item === "loaf" ? "loaves" : `${item}s`}. Write a rational inequality and solve it. The related equation has one solution, E. Give the exact value of E. ${FRACTION}`,
      [
        ["Solution E of the related equation", edge],
        pick("Solution set for all real numbers n", sets, sets[least ? 0 : 1]),
        [
          `${least ? "Smallest" : "Greatest"} whole number n for this situation`,
          least ? (strict ? down + 1 : up) : strict ? up - 1 : down,
        ],
      ],
      "The average cost is the total cost divided by n. Solve the related equation first. Then test one value in each interval.",
    );
  },
  (i) => {
    const [m, p, c, d, zero] = mixedParts[i];
    const relation = at(RELATIONS, i + 2 * Math.floor(i / 4) + 1);
    return q(
      `Solve ${sum(`x/${m}`, part(-c, p))} ${relation} ${over(poly([1, -d]), String(m))}. Find the excluded value and the solution of the related equation. Then test each interval.`,
      [
        ["Excluded value", p],
        ["Solution of the related equation", zero],
        rational(d, [zero], [p], relation).field,
      ],
      `Multiply the related equation by ${m}${factor(p)}. The terms with x² cancel. Do not forget the excluded value on the number line.`,
    );
  },
  (i) => {
    const [a, b, p, r] = twoReciprocals[i];
    const zero = (a * r - b * p) / (a - b);
    const relation = at(RELATIONS, i + Math.floor(i / 4) + 3);
    return q(
      `Solve ${part(a, p)} ${relation} ${part(b, r)}. Find the critical values. Then test each interval. ${FRACTION}`,
      [
        ["Smaller excluded value", Math.min(p, r)],
        ["Larger excluded value", Math.max(p, r)],
        ["Solution of the related equation", zero],
        rational(a - b, [zero], [p, r], relation).field,
      ],
      "Move both fractions to one side. Use the common denominator to write one fraction. Its numerator is a linear expression.",
    );
  },
);

// ---------- Rational inequalities that give a quadratic equation ----------

/** The numbers in a mixed order that is always the same. */
const shuffled = <T>(rows: T[], step: number) => {
  let by = step;
  while (gcd(by, rows.length) > 1) by++;
  return rows.slice(0, 60).map((_, i) => rows[(i * by) % rows.length]);
};
/** The two integer zeros of ax² + bx + c in increasing order, or nothing. */
const integerZeros = (a: number, b: number, c: number) => {
  const root = Math.sqrt(b * b - 4 * a * c);
  const zeros = [(-b - root) / (2 * a), (-b + root) / (2 * a)].sort((x, y) => x - y);
  return root > 0 && zeros.every((z) => Number.isInteger(z) && Math.abs(z) <= 12) ? zeros : null;
};
const POLES = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5];
const SIZES = [-8, -6, -5, -4, -3, -2, 1, 2, 3, 4, 5, 6, 8];
const NUMBER_TEXT: Record<number, string> = { 0.5: "1/2", 1.5: "3/2" };
type Zeros = { p: number; r: number; a: number; b: number; k: number; zeros: number[] };
/** All rows with two integer zeros. The function gives the coefficients of the numerator. */
const withZeros = (
  as: number[],
  bs: number[],
  ks: number[],
  numerator: (row: Omit<Zeros, "zeros">) => number[],
) =>
  later(() => {
    const rows: Zeros[] = [];
    for (const p of POLES)
      for (const r of POLES)
        for (const a of as)
          for (const b of bs)
            for (const k of ks) {
              if (p === r) continue;
              const [A, B, C] = numerator({ p, r, a, b, k });
              const zeros = integerZeros(A, B, C);
              if (zeros && !zeros.includes(p) && !zeros.includes(r))
                rows.push({ p, r, a, b, k, zeros });
            }
    return shuffled(rows, 97);
  });
/** x/(x − p) + b/(x − r) compared with k */
const withFraction = withZeros([1], SIZES, [2, 3, -1, 0.5, 1.5], ({ p, r, b, k }) => [
  1 - k,
  b - r + k * (p + r),
  -b * p - k * p * r,
]);
/** a/(x − p) + b/(x − r) compared with k */
const withNumber = withZeros(SIZES, SIZES, [1, 2, -1], ({ p, r, a, b, k }) => [
  -k,
  a + b + k * (p + r),
  -a * r - b * p - k * p * r,
]);
/** x/(x − p) compared with b/(x − r) */
const withReciprocal = withZeros([1], SIZES, [0], ({ p, r, b }) => [1, -r - b, b * p]);
/** [pole p, zeros u and v] for x + b compared with c/(x − p) */
const withLine = [
  [1, -4, 3],
  [-2, -5, 2],
  [3, 1, 6],
  [2, -3, 4],
  [-1, -6, 1],
  [4, 2, 7],
  [-3, -7, -1],
  [5, 3, 9],
  [1, -2, 5],
  [-4, -6, 3],
  [2, 1, 8],
  [-2, -8, -1],
  [3, -1, 5],
  [-5, -9, -4],
  [4, -2, 6],
];

const quadraticInequality = rotate(
  (i) => {
    const { p, r, b, k, zeros } = at(withFraction(), i);
    const relation = at(RELATIONS, i + Math.floor(i / 4));
    return q(
      `Solve ${sum(over("x", factor(p)), part(b, r))} ${relation} ${NUMBER_TEXT[k] ?? num(k)}. Find the excluded values and the solutions of the related equation. Then test each interval.`,
      [
        ["Smaller excluded value", Math.min(p, r)],
        ["Larger excluded value", Math.max(p, r)],
        ["Smaller solution of the related equation", zeros[0]],
        ["Larger solution of the related equation", zeros[1]],
        rational(1 - k, zeros, [p, r], relation).field,
      ],
      "Replace the inequality sign with = and clear the fractions. Solve the quadratic equation. Mark the two solutions and the two excluded values on a number line. Then test the intervals.",
    );
  },
  (i) => {
    const [p, u, v] = withLine[i];
    const [b, c] = [p - u - v, p * (u + v) - p * p - u * v];
    const relation = at(RELATIONS, i + Math.floor(i / 4) + 2);
    return q(
      `Solve ${poly([1, b])} ${relation} ${part(c, p)}. Do not multiply both sides by the denominator, because its sign can change.`,
      [
        ["Excluded value", p],
        ["Smaller solution of the related equation", u],
        ["Larger solution of the related equation", v],
        rational(1, [u, v], [p], relation).field,
      ],
      "Replace the inequality sign with = and solve the quadratic equation. Mark the two solutions and the excluded value on a number line. Then test one value in each interval.",
    );
  },
  (i) => {
    const { p, r, a, b, k, zeros } = at(withNumber(), i);
    const relation = at(RELATIONS, i + Math.floor(i / 4) + 3);
    return q(
      `Solve ${sum(part(a, p), part(b, r))} ${relation} ${num(k)}. Find the critical values. Then test each interval.`,
      [
        ["Smaller excluded value", Math.min(p, r)],
        ["Larger excluded value", Math.max(p, r)],
        ["Smaller solution of the related equation", zeros[0]],
        ["Larger solution of the related equation", zeros[1]],
        rational(-k, zeros, [p, r], relation).field,
      ],
      "Multiply the related equation by the common denominator. Solve the quadratic equation. The solutions and the excluded values are the critical values.",
    );
  },
  (i) => {
    const { p, r, b, zeros } = at(withReciprocal(), i);
    const relation = at(RELATIONS, i + Math.floor(i / 4) + 1);
    return q(
      `Solve ${over("x", factor(p))} ${relation} ${part(b, r)}. Find the excluded values and the solutions of the related equation. Then test each interval.`,
      [
        ["Smaller excluded value", Math.min(p, r)],
        ["Larger excluded value", Math.max(p, r)],
        ["Smaller solution of the related equation", zeros[0]],
        ["Larger solution of the related equation", zeros[1]],
        rational(1, zeros, [p, r], relation).field,
      ],
      "Move all terms to one side and write one fraction. Its numerator is a quadratic expression. Factor it. Then make a sign chart.",
    );
  },
);

// ---------- 862 and 866: samples and surveys ----------

type Setting = {
  who: string;
  /** The objective of the survey. */
  goal: string;
  otherGoals: [string, string];
  /** The population, a plural name, and a group that is too wide. */
  all: string;
  people: string;
  wide: string;
  /** The complete list, and a list that leaves out part of the population. */
  list: string;
  shortList: string;
  /** People who are easy to reach. */
  near: string;
  strata: string;
  neutral: string;
  leading: [string, string];
  double: [string, string];
  other: string;
  /** Text after "On how many days last month did you ..." */
  habit: string;
};
const settings: Setting[] = [
  {
    who: "A library",
    goal: "learn which new service its registered members want most",
    otherGoals: [
      "count the books that members borrow each week",
      "convince the town to pay for longer hours",
    ],
    all: "All registered members of the library",
    people: "members",
    wide: "All people who live in the town",
    list: "the complete member list",
    shortList: "the list of members who borrow electronic books",
    near: "the members who visit the library on Saturday morning",
    strata: "age group",
    neutral:
      "Which new service do you want most: longer hours, study rooms, classes or another service?",
    leading: [
      "Do you want the longer hours that our hard-working community deserves?",
      "Don’t you agree that the library needs quiet study rooms?",
    ],
    double: [
      "Do you want longer hours and new study rooms?",
      "Are the classes and the staff good?",
    ],
    other: "How far do you live from the library?",
    habit: "visit the library",
  },
  {
    who: "A prom committee",
    goal: "estimate how many juniors and seniors at the school plan to attend prom",
    otherGoals: [
      "find which prom music the students like",
      "persuade more students to buy a prom ticket",
    ],
    all: "All juniors and seniors at the school",
    people: "juniors and seniors",
    wide: "All students at the school",
    list: "the complete list of juniors and seniors",
    shortList: "the list of juniors and seniors who play a sport",
    near: "the juniors and seniors who are in the line for prom tickets",
    strata: "grade level",
    neutral: "Do you plan to attend prom: yes, no or not sure?",
    leading: [
      "You will not miss the best night of the year, will you?",
      "Do you plan to join your friends at our amazing prom?",
    ],
    double: [
      "Do you plan to attend prom and the dinner before it?",
      "Will you attend prom and help to decorate the room?",
    ],
    other: "Which color do you like best for a prom ticket?",
    habit: "talk with friends about prom",
  },
  {
    who: "A town",
    goal: "learn if its adult residents support a new bus line",
    otherGoals: ["learn if bus riders like the drivers", "prove that the town needs more buses"],
    all: "All adult residents of the town",
    people: "adult residents",
    wide: "All adults in the state",
    list: "the complete list of adult residents",
    shortList: "the list of adult residents who own a bus pass",
    near: "the adult residents who wait at the main bus station",
    strata: "neighborhood",
    neutral: "Do you support or oppose a new bus line?",
    leading: [
      "Do you support a clean and modern bus line that helps families?",
      "Should the town waste more money on another bus line?",
    ],
    double: [
      "Do you support a new bus line and lower ticket prices?",
      "Do you want new buses and new bus stops?",
    ],
    other: "How many years ago did you move to the town?",
    habit: "use the bus",
  },
  {
    who: "A company",
    goal: "learn if the employees in its building would use an exercise room",
    otherGoals: ["measure the health of the employees", "get more employees to exercise"],
    all: "All employees who work in the building",
    people: "employees",
    wide: "All adults who live near the building",
    list: "the complete employee list",
    shortList: "the list of employees who belong to a sports club",
    near: "the employees who come to work by bicycle",
    strata: "department",
    neutral: "If the building had an exercise room, would you use it: yes, no or not sure?",
    leading: [
      "Do you agree that each healthy person needs an exercise room?",
      "Wouldn’t an exercise room be better than a boring meeting room?",
    ],
    double: [
      "Would you use an exercise room and a new lunch room?",
      "Do you want an exercise room and a shorter workday?",
    ],
    other: "How do you travel to work?",
    habit: "exercise",
  },
  {
    who: "A music center",
    goal: "learn which new class its members prefer",
    otherGoals: ["learn how many members play in a band", "show that members want a drum class"],
    all: "All members of the music center",
    people: "members",
    wide: "All people who like music",
    list: "the complete member list",
    shortList: "the list of members who take piano lessons",
    near: "the members who stay after the Monday concert",
    strata: "instrument",
    neutral: "Which new class do you prefer: drums, guitar, singing or another class?",
    leading: [
      "Would you like an exciting new drum class?",
      "Don’t you think that a singing class is a great idea?",
    ],
    double: [
      "Do you want a drum class and a singing class?",
      "Which class and which teacher do you prefer?",
    ],
    other: "How many concerts did you attend last year?",
    habit: "practice music",
  },
  {
    who: "A student council",
    goal: "learn if the students at the school support a later start time",
    otherGoals: [
      "learn how students travel to school",
      "convince the principal to change the start time",
    ],
    all: "All students at the school",
    people: "students",
    wide: "All teenagers in the city",
    list: "the complete student list",
    shortList: "the list of students who drive to school",
    near: "the students who arrive late on Friday",
    strata: "grade level",
    neutral: "Do you support or oppose a later start time?",
    leading: [
      "Do you support a later start so that tired students can finally sleep?",
      "Isn’t it unfair that school starts so early?",
    ],
    double: [
      "Do you support a later start time and a longer lunch?",
      "Should school start later and end later?",
    ],
    other: "Which school subject do you like best?",
    habit: "arrive at school before 8:00",
  },
  {
    who: "A clinic",
    goal: "learn how satisfied its patients of last year are with the waiting time",
    otherGoals: ["find which doctor treats the most patients", "show that the clinic is fast"],
    all: "All patients of last year",
    people: "patients",
    wide: "All people who live near the clinic",
    list: "the complete list of last year’s patients",
    shortList: "the list of last year’s patients who paid online",
    near: "last year’s patients who are in the waiting room today",
    strata: "age group",
    neutral: "How satisfied or dissatisfied are you with the waiting time?",
    leading: [
      "How annoyed were you by the terrible waiting time?",
      "How much do you like our fast and friendly service?",
    ],
    double: [
      "Are you satisfied with the waiting time and the visit?",
      "Were the wait and the bill acceptable?",
    ],
    other: "How far do you live from the clinic?",
    habit: "take a walk",
  },
  {
    who: "A city",
    goal: "learn if its registered voters support a street without cars",
    otherGoals: [
      "count the cars that use the street each day",
      "get enough votes to pass the plan",
    ],
    all: "All registered voters in the city",
    people: "registered voters",
    wide: "All drivers in the country",
    list: "the complete list of registered voters",
    shortList: "the list of registered voters who own a car",
    near: "the registered voters who shop on the street today",
    strata: "district",
    neutral: "Do you support or oppose a street without cars?",
    leading: [
      "Should we stop dangerous cars from filling our beautiful street?",
      "Do you oppose the plan that will hurt our local shops?",
    ],
    double: [
      "Do you support a street without cars and lower taxes?",
      "Do you want fewer cars and more trees?",
    ],
    other: "How many cars does your family own?",
    habit: "drive on Main Street",
  },
  {
    who: "A swim team",
    goal: "learn how satisfied its swimmers are with the practice time",
    otherGoals: [
      "measure the speed of the swimmers",
      "get the swimmers to accept the practice time",
    ],
    all: "All swimmers on the team",
    people: "swimmers",
    wide: "All athletes at the school",
    list: "the complete team list",
    shortList: "the list of swimmers who won a race this year",
    near: "the swimmers who are first in the pool",
    strata: "age group",
    neutral: "How satisfied or dissatisfied are you with the practice time?",
    leading: [
      "Isn’t it terrible to start practice so early?",
      "How happy are you with our excellent practice time?",
    ],
    double: [
      "Are you satisfied with the practice time and the coach?",
      "Do you like the practice time and the practice plan?",
    ],
    other: "Which swimming stroke do you like best?",
    habit: "practice in the pool",
  },
  {
    who: "A museum",
    goal: "learn which topic its season-pass holders want for the next exhibit",
    otherGoals: [
      "learn how much visitors spend in the gift shop",
      "prove that the space exhibit was the best one",
    ],
    all: "All season-pass holders of the museum",
    people: "season-pass holders",
    wide: "All tourists in the city",
    list: "the complete list of season-pass holders",
    shortList: "the list of season-pass holders who joined a space tour",
    near: "the season-pass holders who are in the gift shop",
    strata: "type of pass",
    neutral: "Which topic do you want for the next exhibit: art, history, space or another topic?",
    leading: [
      "Do you want another wonderful exhibit about space?",
      "Wouldn’t an exhibit about history be dull?",
    ],
    double: [
      "Do you want an exhibit about art and lower prices?",
      "Do you like the space exhibit and the gift shop?",
    ],
    other: "How did you travel to the museum?",
    habit: "visit a museum",
  },
  {
    who: "An apartment manager",
    goal: "learn if the residents of a building want a roof garden",
    otherGoals: ["learn which residents have a pet", "convince the owner to build a roof garden"],
    all: "All residents of the building",
    people: "residents",
    wide: "All people who live on the street",
    list: "the complete list of residents",
    shortList: "the list of residents who live on the top floor",
    near: "the residents who sit in the lobby on Sunday",
    strata: "floor",
    neutral: "Do you want a roof garden: yes, no or not sure?",
    leading: [
      "Do you want a lovely roof garden where everyone can relax?",
      "Do you really want a noisy roof garden above your home?",
    ],
    double: [
      "Do you want a roof garden and a new elevator?",
      "Do you want a roof garden and a new laundry room?",
    ],
    other: "On which floor do you live?",
    habit: "cook dinner at home",
  },
  {
    who: "A park office",
    goal: "learn how satisfied the campers of this month are with the campground",
    otherGoals: ["count the tents in the campground", "get more campers to visit next year"],
    all: "All campers of this month",
    people: "campers",
    wide: "All people who like to camp",
    list: "the complete list of this month’s campers",
    shortList: "the list of this month’s campers who rent a boat",
    near: "the campers who sleep near the park office",
    strata: "campsite area",
    neutral: "How satisfied or dissatisfied are you with the campground?",
    leading: [
      "How much did you enjoy our beautiful campground?",
      "How bad was the noise at the campground?",
    ],
    double: [
      "Are you satisfied with the campsites and the prices?",
      "Were the showers and the trails clean?",
    ],
    other: "How many people are in your family?",
    habit: "eat outdoors",
  },
];

const METHODS = ["Simple random", "Systematic", "Self-selected", "Convenience", "Stratified"];
const BIAS = {
  under: "Undercoverage: some of the population cannot be selected",
  self: "Voluntary response: people decide to take part",
  silent: "Nonresponse: many of the selected people do not answer",
  none: "No clear bias in the sample",
};
const WORDING = [
  "No clear problem: the words are neutral",
  "Leading: the words push people to one answer",
  "Double-barreled: it asks about two things",
];
const ORDINALS = ["4th", "5th", "6th", "8th", "10th", "12th"];

const classifySample = (seed: number) => {
  const round5 = Math.floor(seed / 5);
  const method = (seed + 2 * round5) % 5;
  const s = at(settings, round5 + 5 * method);
  const size = 40 + 10 * (round5 % 6);
  const few = Math.round(size * 0.2);
  const answers = `All ${size} selected people answer.`;
  const silent = `Only ${few} of the ${size} selected people answer.`;
  const kth = at(ORDINALS, round5);
  const random = `A computer selects ${size} names at random from`;
  const interval = `After a random start, the staff selects every ${kth}`;
  const [plan, bias]: [string, keyof typeof BIAS] = (
    [
      [
        [`${random} ${s.list}. ${answers}`, "none"],
        [`${random} ${s.list}. ${silent}`, "silent"],
        [`${random} ${s.shortList}. ${answers}`, "under"],
      ],
      [
        [
          `${interval} name on ${s.list}. The order of the list has no pattern. All the selected people answer.`,
          "none",
        ],
        [`${interval} person among ${s.near}. All the selected people answer.`, "under"],
        [`${interval} name on ${s.list}. Most of the selected people do not answer.`, "silent"],
      ],
      [
        [
          `The staff puts a poster with a link where all the ${s.people} can see it. ${size} people decide to use the link and answer.`,
          "self",
        ],
        [
          `An announcement tells all the ${s.people} about an online form. The ${size} people who want to complete it send their answers.`,
          "self",
        ],
        [
          `The staff tells all the ${s.people} that each of them can ask for a card. ${size} people choose to ask for a card and complete it.`,
          "self",
        ],
      ],
      [
        [`To save time, the staff asks ${size} of ${s.near}. ${answers}`, "under"],
        [
          `The staff asks ${s.near}, because they are easy to find. All these people answer.`,
          "under",
        ],
        [
          `The staff needs answers today. It asks only ${s.near}. All these people answer.`,
          "under",
        ],
      ],
      [
        [
          `The staff divides ${s.list} by ${s.strata}. A computer then selects 12 names at random from each group. All the selected people answer.`,
          "none",
        ],
        [
          `The staff divides ${s.list} by ${s.strata}. A computer then selects 15 names at random from each group. Only a quarter of the selected people answer.`,
          "silent",
        ],
        [
          `The staff puts the names on ${s.list} in groups by ${s.strata}. It takes a random sample from each group. Each selected person answers.`,
          "none",
        ],
      ],
    ] as [string, keyof typeof BIAS][][]
  )[method][round5 % 3];
  const wording = (round5 + method + Math.floor(round5 / 3)) % 3;
  const question = [s.neutral, at(s.leading, round5), at(s.double, round5)][wording];
  return q(
    `${s.who} wants to ${s.goal}. ${plan} The survey question is: “${question}” Classify the sample. Then look for bias in the sample and in the question.`,
    [
      first("Population", [s.all, s.wide, "Only the people who answer the question"]),
      pick("Sampling method", METHODS, METHODS[method]),
      pick("Bias in the sample", Object.values(BIAS), BIAS[bias]),
      pick("Problem with the question", WORDING, WORDING[wording]),
    ],
    "Find how each person gets into the sample. Ask who cannot be selected and who does not answer. Then read the question for pressure or for two topics.",
  );
};

// ---------- 863: types of studies ----------

const STUDIES = ["Sample survey", "Experiment", "Observational study"];
/** [who and goal, plural, population, too wide, treatment, other group, habit, result] */
const topics: string[][] = [
  [
    "A clinic wants to know if music helps its adult patients to relax",
    "adult patients",
    "All adult patients of the clinic",
    "All adults in the country",
    "listen to soft music for 20 minutes",
    "sit in a quiet room",
    "listen to music each day",
    "heart rate",
  ],
  [
    "A school wants to know if a short walk helps its students to concentrate",
    "students",
    "All students at the school",
    "All students in the country",
    "walk for 10 minutes before class",
    "stay in the room before class",
    "walk to school",
    "concentration",
  ],
  [
    "A hotel wants to know if thick curtains help its guests to sleep",
    "guests",
    "All guests of the hotel",
    "All travelers in the region",
    "sleep in a room with thick curtains",
    "sleep in a room with thin curtains",
    "sleep with closed curtains at home",
    "hours of sleep",
  ],
  [
    "A bus company wants to know if a phone app makes its riders more punctual",
    "riders",
    "All riders of the bus company",
    "All people who use a phone",
    "use the app for one month",
    "use a printed schedule",
    "use a travel app",
    "missed buses",
  ],
  [
    "A college wants to know if flash cards help its language students",
    "language students",
    "All language students at the college",
    "All students at all colleges",
    "study with flash cards",
    "study with a word list",
    "study with flash cards",
    "vocabulary",
  ],
  [
    "A gym wants to know if a coach helps its members to become stronger",
    "members",
    "All members of the gym",
    "All people who exercise",
    "train with a coach",
    "train alone",
    "train with a coach",
    "strength",
  ],
  [
    "A dentist wants to know if a new toothbrush gives patients cleaner teeth",
    "patients",
    "All patients of the dentist",
    "All people with a toothbrush",
    "use the new toothbrush",
    "use a standard toothbrush",
    "use an electric toothbrush",
    "tooth health",
  ],
  [
    "A camp wants to know if a nap helps its campers to feel better",
    "campers",
    "All campers at the camp",
    "All children in the state",
    "take a nap after lunch",
    "play games after lunch",
    "take a nap each day",
    "mood in the evening",
  ],
  [
    "A company wants to know if standing desks help its office workers",
    "office workers",
    "All office workers at the company",
    "All workers in the city",
    "work at a standing desk",
    "work at a normal desk",
    "work at a standing desk",
    "back pain",
  ],
  [
    "A city wants to know if a reminder helps its residents to save water",
    "residents",
    "All residents of the city",
    "All people in the state",
    "read a reminder each week",
    "read no reminder",
    "read tips about water",
    "water use",
  ],
  [
    "A running club wants to know if stretching prevents injuries of its runners",
    "runners",
    "All runners in the club",
    "All athletes in the world",
    "stretch before each run",
    "start each run without stretching",
    "stretch before each run",
    "injuries",
  ],
  [
    "A bank wants to know if a video helps its young customers to save money",
    "young customers",
    "All young customers of the bank",
    "All customers of all banks",
    "watch a video about saving",
    "read a normal bank letter",
    "write down what they spend",
    "savings",
  ],
  [
    "A hospital wants to know if a night light helps its nurses to stay awake",
    "nurses",
    "All nurses at the hospital",
    "All people who work at night",
    "work with a bright light",
    "work with the usual light",
    "drink coffee at night",
    "sleep",
  ],
  [
    "A theater wants to know if a tour gives its members more interest in plays",
    "members",
    "All members of the theater",
    "All people in the town",
    "take a tour of the stage",
    "get a program to read",
    "read reviews of plays",
    "interest in plays",
  ],
  [
    "A tennis league wants to know if a light racket gives its players less arm pain",
    "players",
    "All players in the league",
    "All people who play a sport",
    "play with a light racket",
    "play with a standard racket",
    "play with a light racket",
    "arm pain",
  ],
  [
    "A driving school wants to know if a simulator helps its new drivers",
    "new drivers",
    "All new drivers at the school",
    "All drivers on the road",
    "practice in a simulator",
    "practice only in a car",
    "play driving games",
    "driving errors",
  ],
  [
    "A nursing home wants to know if a pet helps its residents to feel happy",
    "residents",
    "All residents of the nursing home",
    "All older adults in the city",
    "spend an hour with a dog",
    "spend an hour with a book",
    "keep a small pet",
    "happiness",
  ],
  [
    "A cooking school wants to know if videos help its students to cook better",
    "students",
    "All students of the cooking school",
    "All people who cook at home",
    "learn a recipe from a video",
    "learn a recipe from a book",
    "watch cooking videos",
    "cooking skill",
  ],
  [
    "A phone company wants to know if a dark screen gives its users better sleep",
    "users",
    "All users of the phone company",
    "All people who own a screen",
    "use a dark screen at night",
    "use a normal screen at night",
    "use a dark screen at night",
    "sleep quality",
  ],
  [
    "An airline wants to know if more water makes its frequent passengers less tired",
    "frequent passengers",
    "All frequent passengers of the airline",
    "All people who travel",
    "drink water each hour",
    "drink only when they want to",
    "drink water each hour",
    "tiredness",
  ],
];

const studyType = (seed: number) => {
  const block = Math.floor(seed / 3);
  const type = [
    [0, 1, 2],
    [1, 2, 0],
    [0, 2, 1],
    [2, 0, 1],
    [1, 0, 2],
  ][block % 5][seed % 3];
  const [goal, people, all, wide, treatment, control, habit, result] = at(topics, block + 7 * type);
  const total = 60 + 12 * (seed % 7) + 10 * (block % 4);
  const some = Math.round(total * [0.4, 0.55, 0.65, 0.5][seed % 4]);
  const rest = total - some;
  const design = [
    [
      `Each one answers written questions about ${result}. One question asks if they ${habit}, and ${some} of them say yes.`,
      `Each one gets a call and answers questions about ${result}. On the calls, ${some} of them say that they ${habit}.`,
      `Each one completes an online form about daily habits and ${result}. The answers show that ${some} of them ${habit}.`,
    ],
    [
      `A computer divides them at random. It tells ${some} of them to ${treatment} and the other ${rest} to ${control}. The team then measures ${result} in both groups.`,
      `A coin or a computer puts each one in a group. One group of ${some} must ${treatment}. The other ${rest} must ${control}. At the end, each one answers questions about ${result}.`,
      `The team decides by a random draw that ${some} of them ${treatment} and that ${rest} of them ${control}. It then compares ${result} in the two groups.`,
    ],
    [
      `Their records show that ${some} of them already ${habit}. The team changes nothing. It compares ${result} for these ${some} and for the other ${rest}.`,
      `The team watches them for a month and does not tell them what to do. It notes that ${some} of them ${habit}. It also records ${result}.`,
      `The team notes that ${some} of them ${habit} by their own choice, and that ${rest} do not. It measures ${result} in both groups.`,
    ],
  ][type][(block + seed) % 3];
  return q(
    `${goal}. It selects ${total} ${people} at random. ${design} Classify the study. Identify the population. Then find how many people the team tells to try the new method.`,
    [
      pick("Type of study", STUDIES, STUDIES[type]),
      first("Population", [all, `Only the ${total} selected ${people}`, wide]),
      ["Number of people in the sample", total],
      [
        "Number of people that the team tells to try the new method (enter 0 if there are none)",
        type === 1 ? some : 0,
      ],
    ],
    "Ask what the team does. It can ask questions, give a treatment, or only record what people already do.",
  );
};

// ---------- 864: conclusions ----------

/** [plural, place, treatment, other method, result and unit, difference between two classes or places] */
const comparisons = [
  [
    "tomato plants",
    "one greenhouse",
    "a new plant food",
    "no plant food",
    "growth in cm",
    "The two groups also got different amounts of light",
  ],
  [
    "students",
    "one school",
    "a study app",
    "paper notes",
    "test score",
    "The two groups also had different teachers",
  ],
  [
    "runners",
    "one team",
    "a new training plan",
    "the old training plan",
    "time cut in seconds",
    "The two groups also ran on different tracks",
  ],
  [
    "patients",
    "one clinic",
    "a daily walk",
    "daily rest",
    "days to recover",
    "The two groups also had different ages",
  ],
  [
    "loaves",
    "one bakery",
    "a new yeast",
    "the usual yeast",
    "height in cm",
    "The two groups were also baked at different temperatures",
  ],
  [
    "workers",
    "one factory",
    "short breaks",
    "one long break",
    "parts per hour",
    "The two groups also used different machines",
  ],
  [
    "batteries",
    "one factory",
    "a new coating",
    "no coating",
    "hours of use",
    "The two groups were also used in different devices",
  ],
  [
    "gardens",
    "one city",
    "a layer of mulch",
    "bare soil",
    "liters of water per week",
    "The two groups also had different sizes",
  ],
  [
    "swimmers",
    "one club",
    "a strength program",
    "extra laps",
    "laps in 10 minutes",
    "The two groups also swam in different pools",
  ],
  [
    "chickens",
    "one farm",
    "a corn feed",
    "a grain feed",
    "eggs per month",
    "The two groups also lived in different barns",
  ],
  [
    "readers",
    "one library",
    "a summer contest",
    "a book list",
    "books read",
    "The two groups also had different amounts of free time",
  ],
  [
    "bridges",
    "one county",
    "a new paint",
    "the standard paint",
    "rust spots",
    "The two groups were also of different ages",
  ],
];
/** Differences from the mean. Each list has the sum 0. */
const spreads = [
  [-3, 1, 2, 0],
  [2, -4, 1, 1],
  [-1, 3, -2, 0],
  [4, -1, -3, 0],
  [-2, -2, 1, 3],
  [0, 5, -3, -2],
  [-4, 2, 3, -1],
];
const DESIGN = {
  assigned: "Chance decided which group each subject joined",
  existing: "The two groups existed before the study",
  mixedUp: "The groups differ in more than one condition",
  random: "The sample was selected at random from the population",
  volunteer: "People decided to take part",
};
const comparisonStudy = (kind: "assigned" | "existing" | "mixedUp") => (i: number) => {
  const turn = { assigned: 0, existing: 5, mixedUp: 9 }[kind];
  const [people, place, method, control, result, confounder] = at(comparisons, i + turn);
  const base = 14 + ((i * 7 + turn) % 15);
  const gap = 5 + ((i + turn) % 4);
  const [high, low] = i % 3 === 1 ? [base, base + gap] : [base + gap, base];
  const list = (mean: number, j: number) =>
    at(spreads, j)
      .map((d) => mean + d)
      .join(", ");
  const text = {
    assigned: `A team takes 8 similar ${people} from ${place}. A computer puts them in two groups at random. One group gets ${method}. The other group gets ${control}. Nothing else is different. Chance alone rarely gives a difference this large.`,
    existing: `A team looks at old records of 8 ${people} from ${place}. Four of them had ${method}. The other four had ${control}. The team did not decide which ones had each condition.`,
    mixedUp: `A team compares 8 ${people}. The first four get ${method}. The other four get ${control}. ${confounder}.`,
  }[kind];
  const conclusions = [
    `For these ${people}, the change in method caused the difference between the means.`,
    `The means are different, but this study does not show the cause of the difference.`,
    `The method with the higher mean always gives a higher value to all ${people}.`,
  ];
  return q(
    `${text} The results (${result}) with ${method} are ${list(high, i)}. The results with ${control} are ${list(low, i + 3)}. Calculate the means. Then evaluate the conclusion.`,
    [
      [`Mean with ${method}`, high],
      [`Mean with ${control}`, low],
      pick(
        "Conclusion that the study supports",
        conclusions,
        conclusions[kind === "assigned" ? 0 : 1],
      ),
      pick("Fact about the design that decides this", Object.values(DESIGN), DESIGN[kind]),
    ],
    "Ask how each subject got into its group. Ask if the method is the only difference. A cause needs both random assignment and a fair comparison.",
  );
};
const evaluateStudy = rotate(
  comparisonStudy("assigned"),
  comparisonStudy("mixedUp"),
  comparisonStudy("existing"),
);

// ---------- 865: systematic samples ----------

/** [who and place, item, plural, population size, three intervals, group, easy place, population, too wide] */
type Stock = [
  string,
  string,
  string,
  number,
  [number, number, number],
  string,
  string,
  string,
  string,
];
const stocks: Stock[] = [
  [
    "A factory makes 600 phones in one day. A manager wants to know how many of them work.",
    "phone",
    "phones",
    600,
    [15, 20, 12],
    "color",
    "the phones nearest to the door",
    "All phones that the factory made that day",
    "All phones of every company",
  ],
  [
    "A school has 960 students. The principal wants to know how they travel to school.",
    "student",
    "students",
    960,
    [24, 16, 30],
    "grade",
    "the students in the front hall",
    "All students at the school",
    "All students in the country",
  ],
  [
    "An orchard has 450 apple trees. The owner wants to know how many have a disease.",
    "tree",
    "trees",
    450,
    [9, 15, 18],
    "type of apple",
    "the trees near the house",
    "All apple trees in the orchard",
    "All apple trees in the state",
  ],
  [
    "A bank has 2,400 accounts. An auditor wants to know how many have an error.",
    "account",
    "accounts",
    2400,
    [30, 40, 48],
    "type of account",
    "the accounts that opened this week",
    "All accounts at the bank",
    "All accounts at all banks",
  ],
  [
    "A concert has 1,750 guests. The planner wants to know how far they traveled.",
    "guest",
    "guests",
    1750,
    [35, 25, 50],
    "type of ticket",
    "the guests at the first gate",
    "All guests at the concert",
    "All people who like concerts",
  ],
  [
    "A library has 3,600 old books. A worker wants to know how many have damage.",
    "book",
    "books",
    3600,
    [45, 60, 36],
    "topic",
    "the books on the lowest shelf",
    "All old books in the library",
    "All books in the country",
  ],
  [
    "A town has 1,200 households. The mayor wants to know how many have a garden.",
    "household",
    "households",
    1200,
    [20, 24, 40],
    "street",
    "the households near the town hall",
    "All households in the town",
    "All households in the state",
  ],
  [
    "A clinic has 540 patients. A nurse wants to know how many of them smoke.",
    "patient",
    "patients",
    540,
    [18, 12, 27],
    "age group",
    "the patients in the waiting room",
    "All patients of the clinic",
    "All people who are ill",
  ],
  [
    "A hotel has 312 rooms. The manager wants to know how many need new paint.",
    "room",
    "rooms",
    312,
    [13, 12, 8],
    "floor",
    "the rooms next to the lobby",
    "All rooms in the hotel",
    "All rooms in the city’s hotels",
  ],
  [
    "A club has 875 members. The leader wants to know how many like the new logo.",
    "member",
    "members",
    875,
    [25, 35, 7],
    "age group",
    "the members at the Friday meeting",
    "All members of the club",
    "All people who like clubs",
  ],
  [
    "A stadium has 6,400 seats. A team wants to know how many are broken.",
    "seat",
    "seats",
    6400,
    [40, 64, 80],
    "section",
    "the seats in the first row",
    "All seats in the stadium",
    "All seats in all stadiums",
  ],
  [
    "A warehouse has 1,100 boxes. A worker wants to know how many are too heavy.",
    "box",
    "boxes",
    1100,
    [22, 25, 44],
    "size",
    "the boxes near the entrance",
    "All boxes in the warehouse",
    "All boxes that trucks carry",
  ],
  [
    "A company has 1,680 trucks. An engineer wants to know how many need new tires.",
    "truck",
    "trucks",
    1680,
    [28, 42, 35],
    "model",
    "the trucks in the nearest garage",
    "All trucks of the company",
    "All trucks on the road",
  ],
  [
    "A museum has 720 paintings. An expert wants to know how many need repair.",
    "painting",
    "paintings",
    720,
    [16, 18, 45],
    "century",
    "the paintings in the main hall",
    "All paintings in the museum",
    "All paintings in the world",
  ],
  [
    "A farm has 990 sheep. A vet wants to know how many are healthy.",
    "sheep",
    "sheep",
    990,
    [11, 33, 22],
    "age",
    "the sheep near the gate",
    "All sheep on the farm",
    "All sheep in the country",
  ],
];
const ordinal = (n: number) => {
  const ending = n % 100 > 10 && n % 100 < 14 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th");
  return `${n}${ending}`;
};

const systematicSample = rotate(
  (i) => {
    const [text, item, items, total, [k], group, easy] = stocks[i];
    const start = 2 + ((i * 5) % (k - 2));
    const place = 4 + (i % 5);
    const plans = lettered(
      "Plan",
      [
        `Select a random start from 1 to ${k}. The start is ${item} number ${start}. Then select every ${ordinal(k)} ${item} to the end of the list.`,
        i % 2
          ? `A computer selects ${total / k} numbers at random from 1 to ${total}.`
          : `Select ${easy}. Continue until there are ${total / k} ${items}.`,
        `Put the ${items} in groups by ${group}. Select some ${items} at random from each group.`,
      ],
      i + Math.floor(i / 3),
    );
    return q(
      `${text} The ${items} have numbers from 1 to ${total}. ${plans.text} One plan gives a systematic sample. Use it for the numbers.`,
      [
        ["Plan that gives a systematic sample", plans.correct, plans.names],
        [`Number of ${items} in the systematic sample`, total / k],
        [
          `Number of the ${item} in position ${place} of the systematic sample`,
          start + (place - 1) * k,
        ],
      ],
      "A systematic sample has one fixed interval. To find its size, divide the population size by the interval.",
    );
  },
  (i) => {
    const [text, item, items, total, [, k], group, easy] = at(stocks, i + 4);
    const size = total / k;
    const method = [1, 0, 1, 4, 1, 3, 1, 0, 4, 1, 3, 1, 4, 0, 1][i];
    const plan = [
      `Each ${item} has a number from 1 to ${total}. A computer selects ${size} of these numbers, and each number has the same chance.`,
      `The ${items} are in one long list. A computer selects one of the first ${k} at random. After that, the team takes one ${item}, skips ${k - 1}, takes the next one, and so on.`,
      "",
      `The team has little time. It takes ${easy} until it has ${size} ${items}.`,
      `The team puts the ${items} in groups by ${group}. Then a computer selects some ${items} at random from each group. The total is ${size}.`,
    ][method];
    return q(
      `${text} ${plan} Decide if the sample is systematic. Then find the size of the sample. A systematic sample has a fixed interval between the selected items. Find the interval, if there is one.`,
      [
        pick("Is the sample systematic?", ["Yes", "No"], method === 1 ? "Yes" : "No"),
        [`Number of ${items} in the sample`, size],
        ["Fixed interval of the selection (enter 0 if there is none)", method === 1 ? k : 0],
      ],
      "Look at the way of selection. It can use chance for each item, a fixed interval, groups, or items that are easy to reach.",
    );
  },
  (i) => {
    const [, , items, total, [, , k]] = at(stocks, i + 8);
    const start = 1 + ((i * 7 + 2) % k);
    const lists = lettered(
      "List",
      [
        [0, 1, 2, 3, 4].map((n) => start + n * k),
        [0, 1, 2, 3, 4].map((n) => start + n * k + [0, 2, -1, 3, 0][n]),
        [0, 1, 2, 3, 4].map((n) => start + (k * n * (n + 1)) / 2),
      ].map((numbers) => `${numbers.join(", ")}, …`),
      i * 2 + Math.floor(i / 3) + 1,
    );
    return q(
      `The ${big(total)} ${items} on a list have numbers from 1 to ${total}. Three samples start with these numbers. ${lists.text} Only one sample is systematic, and it continues to the end of the list. The list can also have a repeating pattern. Decide which pattern gives the greatest risk of bias.`,
      [
        ["Systematic sample", lists.correct, lists.names],
        ["Interval between the numbers of the systematic sample", k],
        ["Number of items in the systematic sample", total / k],
        first("Pattern with the greatest risk of bias", [
          `A pattern that repeats every ${k} numbers`,
          ...[
            [k - 1, k + 1],
            [k + 1, k + 2],
            [k - 2, k - 1],
          ][i % 3].map((other) => `A pattern that repeats every ${other} numbers`),
        ]),
      ],
      "Subtract each number from the next number and look for one fixed difference. There is a risk if the sample always meets the same part of a pattern.",
    );
  },
  (i) => {
    const [text, item, items, total, ks] = at(stocks, i + 11);
    const k = ks[i % 2];
    const start = 3 + ((i * 11) % (k - 3));
    const least = Math.round(total * [0.35, 0.6, 0.48, 0.72][i % 4]);
    const next = start + Math.ceil((least - start) / k) * k;
    return q(
      `${text} The ${items} have numbers from 1 to ${total}. Design a systematic sample of ${total / k} ${items}. A computer selects the start at random, and the start is number ${start}. Find the numbers of the sample.`,
      [
        ["Interval of the systematic sample", k],
        [`Number of the third ${item} in the sample`, start + 2 * k],
        [`Number of the last ${item} in the sample`, start + total - k],
        [`Smallest number in the sample that is ${least} or more`, next],
      ],
      "Divide the population size by the sample size to find the interval. Add the interval again and again to the start.",
    );
  },
);

// ---------- 866: plan a survey ----------

const PARTS = ["The population", "The way to select the sample", "The question", "No part"];
const PROBLEMS = {
  none: "The plan is fair",
  wide: "The stated population is not the group that the objective describes",
  under: "Part of the population has no chance of selection",
  self: "People decide to take part",
  leading: "The words push people to one answer",
  double: "One question asks about two things",
};
const mean = (list: number[]) => list.reduce((s, x) => s + x, 0) / list.length;

/** Second neutral questions, in the order of the settings. */
const secondQuestions = [
  "How often would you use the new service that you selected?",
  "How sure or unsure are you that you will be at prom?",
  "On how many days each week would you use a new bus line, if there is one?",
  "On how many days each week would you use the room, if there is one?",
  "How likely or unlikely are you to join the new class that you selected?",
  "What is the best time for school to start, in your opinion?",
  "Was the waiting time shorter than, equal to or longer than you expected?",
  "How would a street without cars change your trips, if it would change them?",
  "At what time do you prefer to start practice?",
  "Which topic is your second choice for the next exhibit?",
  "How often would you use a roof garden, if there is one?",
  "How likely or unlikely are you to stay at the campground again?",
];

const surveyPlan = rotate(
  (i) => {
    const s = at(settings, i);
    const size = 60 + 15 * Math.floor(i / 12);
    return q(
      `${s.who} wants to ${s.goal}. Plan the survey. Select the population, a fair sample of ${size} people and a neutral question that measures the objective.`,
      [
        first("Population", [s.all, s.wide, `Only ${s.near}`]),
        first("Fair way to select the sample", [
          (i + Math.floor(i / 12)) % 2
            ? `Select ${size} names at random from ${s.list}`
            : `Use a random start and a fixed interval on ${s.list}`,
          `Select ${size} names at random from ${s.shortList}`,
          `Use the ${size} newest names on ${s.list}`,
          `Use the first ${size} answers from ${s.people} who want to take part`,
        ]),
        first("Question for the survey", [
          s.neutral,
          at(s.leading, i + Math.floor(i / 12)),
          at(s.double, i + 1 + Math.floor(i / 12)),
          s.other,
        ]),
      ],
      "Name the people that the objective describes. A fair plan gives all of them a chance. A neutral question asks one thing and suggests no answer.",
    );
  },
  (i) => {
    const s = settings[(i + 5) % 12];
    const problem = (["under", "leading", "none", "wide", "self", "double"] as const)[
      (i + Math.floor(i / 6) * 2) % 6
    ];
    const part = { none: 3, wide: 0, under: 1, self: 1, leading: 2, double: 2 }[problem];
    const sample =
      problem === "under"
        ? `Ask 80 of ${s.near}.`
        : problem === "self"
          ? `Put a form online and use the answers of all the ${s.people} who want to complete it.`
          : problem === "wide"
            ? "Select 80 people at random from a complete list of this population."
            : `Select 80 names at random from ${s.list}.`;
    const question =
      problem === "leading" ? at(s.leading, i) : problem === "double" ? at(s.double, i) : s.neutral;
    return q(
      `Examine this draft of a survey plan. Objective: ${s.goal}. Population: ${problem === "wide" ? s.wide.toLowerCase() : s.all.toLowerCase()}. Sample: ${sample} Question: “${question}” Decide if one part of the plan has a problem.`,
      [
        pick("Part that must change", PARTS, PARTS[part]),
        pick("Reason", Object.values(PROBLEMS), PROBLEMS[problem]),
      ],
      "Compare the population with the objective. Then ask who can be selected. Then read the question for pressure or for two topics.",
    );
  },
  (i) => {
    const s = settings[(i + 10) % 12];
    const size = 50 + 40 * Math.floor(i / 12);
    const goals = [s.goal, ...s.otherGoals].map((g) => upper(g));
    return q(
      `${s.who} makes a survey with this question: “${s.neutral}” The answers must describe ${s.all[0].toLowerCase()}${s.all.slice(1)}. Complete the plan. Select ${size} people.`,
      [
        first("Objective that the question measures", goals),
        first("Fair way to select the sample", [
          (i + Math.floor(i / 12)) % 2
            ? `Use ${s.list}. Sample at random from each ${s.strata}`
            : `Let a computer select ${size} names at random from ${s.list}`,
          `Use the ${size} newest names on ${s.list}`,
          `Select ${size} names at random from ${s.shortList}`,
        ]),
        first("Neutral second question about the same objective", [
          secondQuestions[(i + 10) % 12],
          at(s.leading, i + Math.floor(i / 12)),
          at(s.double, i + Math.floor(i / 12)),
          s.other,
        ]),
      ],
      "Ask what the answers can tell the group. Then find the plan that can reach each person in the population.",
    );
  },
);

// ---------- 867: theoretical and experimental probabilities ----------

const COMPARE = ["Below the theoretical", "Equal to the theoretical", "Above the theoretical"];
/** [experiment with # for the number of trials, event, number of good outcomes, number of outcomes, trials, successes] */
type Trial = [string, string, number, number, number, number];
const dieTrials: Trial[] = [
  ["A fair six-sided die is rolled # times.", "a 4", 1, 6, 90, 18],
  ["A fair six-sided die is rolled # times.", "a number greater than 4", 2, 6, 150, 44],
  [
    "A fair eight-sided die has the numbers 1 to 8. It is rolled # times.",
    "an odd number",
    4,
    8,
    140,
    70,
  ],
  [
    "A fair twelve-sided die has the numbers 1 to 12. It is rolled # times.",
    "a multiple of 5",
    2,
    12,
    240,
    46,
  ],
  ["A fair six-sided die is rolled # times.", "a factor of 6", 4, 6, 120, 75],
  [
    "A fair ten-sided die has the numbers 1 to 10. It is rolled # times.",
    "a prime number",
    4,
    10,
    200,
    80,
  ],
  [
    "A fair eight-sided die has the numbers 1 to 8. It is rolled # times.",
    "a multiple of 3",
    2,
    8,
    160,
    52,
  ],
  [
    "A fair twelve-sided die has the numbers 1 to 12. It is rolled # times.",
    "a number less than 6",
    5,
    12,
    300,
    114,
  ],
  [
    "A fair twenty-sided die has the numbers 1 to 20. It is rolled # times.",
    "a multiple of 4",
    5,
    20,
    220,
    55,
  ],
  [
    "A fair ten-sided die has the numbers 1 to 10. It is rolled # times.",
    "a number greater than 7",
    3,
    10,
    80,
    31,
  ],
  ["A fair eight-sided die has the numbers 1 to 8. It is rolled # times.", "a 5", 1, 8, 250, 24],
  ["A fair six-sided die is rolled # times.", "an even number", 3, 6, 180, 90],
];
const bagTrials: Trial[] = [
  [
    "A spinner has 5 equal sections. Two sections are red. It is spun # times.",
    "red",
    2,
    5,
    150,
    48,
  ],
  [
    "A bag has 3 red, 5 blue and 4 green marbles. A student takes one marble at random, records it and puts it back. The student does this # times.",
    "a blue marble",
    5,
    12,
    240,
    100,
  ],
  [
    "A standard deck has 52 cards, and 13 are hearts. A student takes one card at random, records it and puts it back. The student does this # times.",
    "a heart",
    13,
    52,
    120,
    39,
  ],
  [
    "A box has 6 white and 9 black counters. A student takes one counter at random, records it and puts it back. The student does this # times.",
    "a white counter",
    6,
    15,
    90,
    27,
  ],
  [
    "A spinner has 9 equal sections. Four sections are blue. It is spun # times.",
    "blue",
    4,
    9,
    180,
    80,
  ],
  [
    "A jar has 7 mint and 13 lemon sweets. A student takes one sweet at random, records it and puts it back. The student does this # times.",
    "a mint sweet",
    7,
    20,
    160,
    68,
  ],
  [
    "A spinner has 12 equal sections. Three sections are green. It is spun # times.",
    "green",
    3,
    12,
    210,
    42,
  ],
  [
    "A drawer has 10 black and 15 gray socks. A student takes one sock at random, records it and puts it back. The student does this # times.",
    "a gray sock",
    15,
    25,
    140,
    84,
  ],
  [
    "A bag has 8 tiles, and 3 of them have a vowel. A student takes one tile at random, records it and puts it back. The student does this # times.",
    "a vowel",
    3,
    8,
    320,
    136,
  ],
  [
    "A spinner has 7 equal sections. Two sections are yellow. It is spun # times.",
    "yellow",
    2,
    7,
    280,
    70,
  ],
  [
    "A box has 4 gold and 20 silver coins. A student takes one coin at random, records it and puts it back. The student does this # times.",
    "a gold coin",
    4,
    24,
    300,
    50,
  ],
  [
    "A deck has 40 cards, and 6 are blank. A student takes one card at random, records it and puts it back. The student does this # times.",
    "a blank card",
    6,
    40,
    200,
    37,
  ],
];
const doubleTrials: Trial[] = [
  ["Two fair coins are tossed together # times.", "two heads", 1, 4, 160, 48],
  ["Two fair six-sided dice are rolled together # times.", "a sum of 7", 6, 36, 180, 21],
  ["Two fair coins are tossed together # times.", "exactly one head", 2, 4, 240, 120],
  ["Two fair six-sided dice are rolled together # times.", "a sum of 5", 4, 36, 270, 36],
  ["Three fair coins are tossed together # times.", "exactly two heads", 3, 8, 200, 82],
  ["Two fair six-sided dice are rolled together # times.", "two equal numbers", 6, 36, 300, 41],
  ["Three fair coins are tossed together # times.", "three tails", 1, 8, 400, 44],
  ["Two fair six-sided dice are rolled together # times.", "a sum of 10 or more", 6, 36, 240, 40],
  [
    "A fair coin and a fair six-sided die are used together # times.",
    "heads and a 6",
    1,
    12,
    360,
    36,
  ],
  [
    "Two fair four-sided dice with the numbers 1 to 4 are rolled together # times.",
    "a sum of 5",
    4,
    16,
    160,
    40,
  ],
  ["Two fair six-sided dice are rolled together # times.", "a sum of 4", 3, 36, 360, 34],
  [
    "A fair coin and a fair four-sided die (1 to 4) are used together # times.",
    "tails and an even number",
    2,
    8,
    220,
    48,
  ],
];
const percentFields = ([, , good, all, trials, hits]: Trial): Field[] => [
  ["Theoretical probability, as a percent", round((100 * good) / all, 1)],
  ["Experimental probability, as a percent", round((100 * hits) / trials, 1)],
  pick("Experimental probability is", COMPARE, COMPARE[1 + Math.sign(hits * all - good * trials)]),
  [
    "Difference between the two probabilities, in percentage points",
    round((100 * Math.abs(hits * all - good * trials)) / (all * trials), 1),
  ],
];
const TENTH = "Round to the nearest tenth of a percent when necessary.";
const PROBABILITY_HINT =
  "Count the equally likely outcomes for the theoretical probability. Divide the recorded count by the number of trials for the experimental probability.";
const simpleTrial = (list: Trial[]) => (i: number) => {
  const [text, event, , , trials, hits] = list[i];
  return q(
    `${text.replace("#", String(trials))} The result is ${event} in ${hits} of the trials. Compare the theoretical and experimental probabilities of ${event}. ${TENTH}`,
    percentFields(list[i]),
    PROBABILITY_HINT,
  );
};
/** [rolls, differences from the equal count, event, good results] */
const dieTables: [number, number[], string, number[]][] = [
  [150, [7, -7, 2, -9, 8, -1], "a 3", [3]],
  [120, [-3, 4, -2, 6, -1, -4], "an even number", [2, 4, 6]],
  [180, [5, -5, 3, -3, 6, -6], "a number less than 3", [1, 2]],
  [240, [-5, 2, 8, -6, 4, -3], "a 1 or a 6", [1, 6]],
  [90, [3, -4, 1, 2, -5, 3], "a number greater than 4", [5, 6]],
  [210, [-2, 6, -7, 1, 5, -3], "an odd number", [1, 3, 5]],
  [300, [9, -8, -4, 6, -7, 4], "a multiple of 3", [3, 6]],
  [150, [-5, 3, 6, -2, -4, 2], "a 5", [5]],
  [180, [4, 1, -6, -4, 7, -2], "a prime number", [2, 3, 5]],
  [270, [-8, 7, 5, -3, 2, -3], "a 2", [2]],
  [120, [2, -5, 3, 4, -6, 2], "a 1 or a 4", [1, 4]],
  [240, [3, -2, -9, 7, -4, 5], "a number greater than 2", [3, 4, 5, 6]],
];
/** [experiment, event, good, all, first trials, first successes, all trials, all successes] */
const longRuns: [string, string, number, number, number, number, number, number][] = [
  ["A fair coin is tossed", "heads", 1, 2, 20, 13, 1000, 512],
  ["A fair six-sided die is rolled", "a 6", 1, 6, 30, 9, 1200, 210],
  ["A spinner with 4 equal sections, one of them red, is spun", "red", 1, 4, 40, 10, 800, 212],
  ["A fair eight-sided die is rolled", "a 1", 1, 8, 40, 6, 1600, 160],
  ["A fair coin is tossed", "tails", 1, 2, 50, 26, 400, 188],
  ["A fair ten-sided die (1 to 10) is rolled", "a multiple of 3", 3, 10, 20, 9, 500, 145],
  ["A spinner with 5 equal sections, two of them blue, is spun", "blue", 2, 5, 30, 12, 600, 252],
  ["A fair six-sided die is rolled", "a number less than 3", 2, 6, 24, 5, 900, 306],
  ["A fair twenty-sided die (1 to 20) is rolled", "a 20", 1, 20, 50, 5, 2000, 94],
  ["A fair six-sided die is rolled", "an even number", 3, 6, 40, 21, 300, 162],
  [
    "A spinner with 8 equal sections, three of them green, is spun",
    "green",
    3,
    8,
    40,
    9,
    1000,
    384,
  ],
  ["A fair coin is tossed", "heads", 1, 2, 25, 13, 200, 91],
];
const DISTANCES = ["Closer to it", "Farther from it", "At the same distance from it"];

const compareProbabilities = rotate(
  simpleTrial(dieTrials),
  (i) => {
    const [rolls, differences, event, good] = dieTables[i];
    const counts = differences.map((d) => rolls / 6 + d);
    const hits = good.reduce((s, face) => s + counts[face - 1], 0);
    return q(
      `A fair six-sided die is rolled ${rolls} times. The numbers 1, 2, 3, 4, 5 and 6 appear ${counts.slice(0, 5).join(", ")} and ${counts[5]} times, in this order. Compare the theoretical and experimental probabilities of ${event}. ${TENTH}`,
      percentFields(["", event, good.length, 6, rolls, hits]),
      "List the numbers on the die that belong to the event. Add their recorded counts for the experimental probability.",
    );
  },
  simpleTrial(bagTrials),
  (i) => {
    const [text, event, good, all, n1, h1, n2, h2] = longRuns[i];
    const [before, after] = [Math.abs(h1 / n1 - good / all), Math.abs(h2 / n2 - good / all)];
    const change = Math.abs(before - after) < 1e-9 ? 2 : after < before ? 0 : 1;
    return q(
      `${text} many times. After ${n1} trials, the count for ${event} is ${h1}. After ${big(n2)} trials in total, the count for ${event} is ${h2}. Compare the experimental probabilities with the theoretical probability. ${TENTH}`,
      [
        [`Theoretical probability of ${event}, as a percent`, round((100 * good) / all, 1)],
        [`Experimental probability after ${n1} trials, as a percent`, round((100 * h1) / n1, 1)],
        [
          `Experimental probability after ${big(n2)} trials, as a percent`,
          round((100 * h2) / n2, 1),
        ],
        pick(
          "Compared with the first result, the last result is this far from the theoretical probability",
          DISTANCES,
          DISTANCES[change],
        ),
      ],
      "Find the distance from each experimental probability to the theoretical probability. More trials usually give a closer value, but check the numbers.",
    );
  },
  simpleTrial(doubleTrials),
);

// ---------- 868: models and simulations ----------

/** A generator of numbers from 0 to 1. The same seed always gives the same numbers. */
function random(seed: number) {
  let state = seed * 7919 + 12345;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) | 0;
    let t = state ^ (state >>> 15);
    t = Math.imul(t, 2246822519);
    t ^= t >>> 13;
    return (t >>> 0) / 4294967296;
  };
}
/** Simulates runs of n trials with probability p. Returns [successes, number of runs]. */
function simulate(p: number, n: number, runs: number, seed: number) {
  const next = random(seed);
  const table = new Map<number, number>();
  for (let r = 0; r < runs; r++) {
    let hits = 0;
    for (let t = 0; t < n; t++) if (next() < p) hits++;
    table.set(hits, (table.get(hits) ?? 0) + 1);
  }
  return [...table].sort((a, b) => a[0] - b[0]);
}
const runsText = (table: [number, number][]) =>
  table.map(([hits, runs]) => `${hits} (${runs})`).join(", ");
const VERDICTS = [
  "The result is consistent with the model",
  "The result gives evidence against the model",
  "The result proves that the model is correct",
];
/** [model and real result, probability, trials, real result, direction, successes] */
const claims: [string, [number, number], number, number, 1 | -1, string][] = [
  [
    "A coach’s model says that a player makes 70% of free throws. The player makes 9 of the next 20 free throws.",
    [7, 10],
    20,
    9,
    -1,
    "free throws made",
  ],
  [
    "A model says that a coin is fair. The coin shows 13 heads in 20 tosses.",
    [1, 2],
    20,
    13,
    1,
    "heads",
  ],
  [
    "A company says that 1 of every 4 cereal boxes has a prize. A family opens 24 boxes and finds 3 prizes.",
    [1, 4],
    24,
    3,
    -1,
    "prizes",
  ],
  [
    "A seed company says that 80% of its seeds grow. A gardener plants 25 seeds, and 14 of them grow.",
    [4, 5],
    25,
    14,
    -1,
    "seeds that grow",
  ],
  [
    "A sign on a game says that a player wins 1 of every 5 spins. A player wins 11 of 25 spins.",
    [1, 5],
    25,
    11,
    1,
    "wins",
  ],
  [
    "A bus company says that 90% of its buses are on time. A student records 30 buses, and 25 are on time.",
    [9, 10],
    30,
    25,
    -1,
    "buses on time",
  ],
  [
    "A model says that a six-sided die is fair. The die shows a 6 in 8 of 30 rolls.",
    [1, 6],
    30,
    8,
    1,
    "sixes",
  ],
  [
    "A factory says that 5% of its parts have a defect. A worker inspects 40 parts and finds 6 with a defect.",
    [1, 20],
    40,
    6,
    1,
    "parts with a defect",
  ],
  [
    "A mayor says that 60% of the residents support a plan. In a random sample of 40 residents, 15 support it.",
    [3, 5],
    40,
    15,
    -1,
    "residents who support the plan",
  ],
  [
    "A model says that a baseball player gets a hit in 30% of the times at bat. The player gets 3 hits in 20 times at bat.",
    [3, 10],
    20,
    3,
    -1,
    "hits",
  ],
  [
    "A store says that half of its tickets win a discount. A customer gets 16 tickets, and 14 of them win.",
    [1, 2],
    16,
    14,
    1,
    "winning tickets",
  ],
  [
    "A weather model gives a 40% chance of rain for each day. It rains on 8 of the next 14 days.",
    [2, 5],
    14,
    8,
    1,
    "days with rain",
  ],
];
/** [one of how many, trials with no success, situation] */
const dryRuns: [number, number, string][] = [
  [
    8,
    12,
    "A drink company says that 1 of every 8 caps wins. A customer opens 12 bottles and wins nothing.",
  ],
  [5, 15, "A game says that 1 of every 5 plays wins. A player loses 15 plays in a row."],
  [6, 20, "A box says that 1 of every 6 bags has a toy. A family opens 20 bags and finds no toy."],
  [4, 9, "A quiz has 4 options for each question. A student guesses 9 answers, and all are wrong."],
  [
    12,
    20,
    "A club says that 1 of every 12 tickets wins a book. A member buys 20 tickets and wins nothing.",
  ],
  [
    3,
    8,
    "A store says that 1 of every 3 receipts gets a coupon. A customer gets 8 receipts and no coupon.",
  ],
  [
    4,
    14,
    "An app says that 1 of every 4 users gets a free month. A group of 14 users gets no free month.",
  ],
  [
    20,
    30,
    "A factory says that 1 of every 20 lamps has a defect. A worker tests 30 lamps and finds no defect.",
  ],
  [5, 11, "A spinner has 5 equal sections, and one is gold. It does not stop on gold in 11 spins."],
  [10, 32, "A cafe says that 1 of every 10 cups wins. An office buys 32 cups and wins nothing."],
  [7, 13, "A machine gives a bonus on 1 of every 7 days. A worker gets no bonus for 13 days."],
  [8, 26, "A radio station says that 1 of every 8 callers wins. The next 26 callers win nothing."],
];
/** [model, percent, trials, result, limits of the middle 95% of the runs, success] */
const designs: [string, number, number, number, number, number, string][] = [
  ["A basketball player makes 35% of long shots.", 35, 100, 41, 26, 44, "long shot made"],
  ["A label says that 80% of the seeds grow.", 80, 50, 31, 34, 45, "seed that grows"],
  ["A shop says that customers open 24% of its emails.", 24, 150, 20, 26, 46, "opened email"],
  [
    "A train company says that 92% of its trains are on time.",
    92,
    200,
    186,
    176,
    191,
    "train on time",
  ],
  [
    "A cafe says that 40% of its customers buy a cold drink.",
    40,
    120,
    63,
    38,
    58,
    "customer with a cold drink",
  ],
  [
    "A maker says that 75% of its batteries last ten hours.",
    75,
    80,
    66,
    52,
    67,
    "battery that lasts",
  ],
  [
    "A weather model gives a 15% chance of snow for each winter day.",
    15,
    60,
    11,
    4,
    15,
    "day with snow",
  ],
  ["A coach says that a goalkeeper stops 72% of the shots.", 72, 50, 27, 30, 42, "stopped shot"],
  ["A factory says that 6% of its lamps have a defect.", 6, 150, 17, 4, 15, "lamp with a defect"],
  [
    "A newspaper says that 55% of the voters support a law.",
    55,
    200,
    104,
    96,
    124,
    "voter who supports the law",
  ],
  [
    "A hotel says that 88% of its guests pay by card.",
    88,
    100,
    79,
    81,
    94,
    "guest who pays by card",
  ],
  [
    "A school says that 28% of its students walk to school.",
    28,
    75,
    16,
    14,
    29,
    "student who walks",
  ],
];
/** [people, people in the group, winners, the event, the group] */
const raffles: [number, number, number, string, string][] = [
  [25, 10, 2, "raffle", "band members"],
  [40, 12, 3, "raffle", "soccer players"],
  [50, 14, 3, "prize draw", "seniors"],
  [20, 8, 2, "draw for the front seats", "cousins of the teacher"],
  [36, 14, 2, "draw for a free trip", "members of the chess club"],
  [60, 10, 2, "raffle", "friends of the organizer"],
  [32, 10, 3, "draw for team captains", "swimmers"],
  [24, 16, 3, "draw for the first turns", "juniors"],
  [18, 9, 3, "draw for a jury", "women"],
  [45, 8, 2, "prize draw", "employees of the shop"],
  [28, 15, 2, "draw for concert tickets", "singers"],
  [35, 6, 2, "draw for a scholarship", "students from one class"],
];
/** [situation, success, trials, percent in model 1, percent in model 2, real result] */
const rivals: [string, string, number, number, number, number][] = [
  ["Two models describe how often a player hits a target.", "hits", 20, 20, 50, 7],
  ["Two models describe how often a cat selects the blue bowl.", "blue bowls", 25, 40, 80, 13],
  ["Two models describe how often a customer uses a coupon.", "coupons", 30, 30, 50, 16],
  ["Two models describe how often a seed grows in dry soil.", "seeds that grow", 30, 20, 70, 14],
  ["Two models describe how often a student finishes early.", "early students", 24, 25, 50, 9],
  ["Two models describe how often a tourist takes the tour.", "tours", 25, 20, 40, 12],
  ["Two models describe how often a fish takes the bait.", "fish", 20, 30, 70, 8],
  ["Two models describe how often a machine stops in one day.", "days with a stop", 40, 10, 50, 12],
  ["Two models describe how often a driver takes the bridge.", "bridge drivers", 18, 40, 75, 13],
  ["Two models describe how often a patient forgets a pill.", "forgotten pills", 16, 25, 50, 6],
  ["Two models describe how often a robot solves a maze.", "solved mazes", 25, 20, 80, 12],
  ["Two models describe how often a visitor buys a map.", "maps", 30, 40, 75, 15],
];
const RIVAL_OPTIONS = ["Only model 1", "Only model 2", "Both models", "Neither model"];
const count = (table: [number, number][], keep: (hits: number) => boolean) =>
  table.reduce((s, [hits, runs]) => s + (keep(hits) ? runs : 0), 0);

const simulationCheck = rotate(
  (i) => {
    const [text, [top, bottom], size, real, side, unit] = claims[i];
    const runs = 200;
    const table = simulate(top / bottom, size, runs, 11 + i);
    const event = `${real} or ${side < 0 ? "fewer" : "more"}`;
    const share = count(table, (hits) => (hits - real) * side >= 0) / runs;
    return q(
      `${text} A computer uses the model to simulate ${runs} runs of ${size} trials. The list gives the number of ${unit}, with the number of runs in parentheses: ${runsText(table)}. Find how often the simulation gives ${event}. Use this rule: a relative frequency of 0.05 or less is evidence against the model.`,
      [
        [`Expected number of ${unit} in ${size} trials, from the model`, (size * top) / bottom],
        [`Relative frequency of ${event} in the simulation, as a decimal`, share],
        pick("Conclusion", VERDICTS, VERDICTS[share <= 0.05 ? 1 : 0]),
      ],
      "Multiply the number of trials by the model probability. Then add the runs that are at least as extreme as the real result.",
    );
  },
  (i) => {
    const [one, n, text] = dryRuns[i];
    const p = (1 - 1 / one) ** n;
    const runs = 400;
    const zero = simulate(p, 1, runs, 40 + i).find(([hits]) => hits === 1)?.[1] ?? 0;
    return q(
      `${text} A computer uses the model to simulate ${runs} groups of ${n} trials. There is no success in ${zero} of these groups. Compare the simulation with the real result. Use this rule: a relative frequency of 0.05 or less is evidence against the model.`,
      [
        [
          `Expected number of successes in ${n} trials, from the model, as a decimal (nearest hundredth)`,
          round(n / one, 2),
        ],
        ["Relative frequency of no success in the simulation, as a decimal", zero / runs],
        pick("Conclusion about the real result", VERDICTS, VERDICTS[zero / runs <= 0.05 ? 1 : 0]),
      ],
      "Multiply the number of trials by the model probability of a success. Then divide the number of groups with no success by the number of all groups.",
    );
  },
  (i) => {
    const [text, percent, trials, real, low, high, success] = designs[i];
    const inside = real >= low && real <= high;
    return q(
      `${text} Design a simulation of ${trials} trials. Use random integers from 1 to 100, and start the integers for a success at 1. Each success is one ${success}. A computer does 1,000 runs. The middle 95% of the runs have ${low} to ${high} successes. In real life, ${trials} trials have ${real} successes. Use this rule: a result outside the middle 95% is evidence against the model.`,
      [
        ["Largest integer that represents a success", percent],
        [`Expected number of successes in ${trials} trials`, (trials * percent) / 100],
        [
          "Real relative frequency of a success, as a percent (nearest tenth)",
          round((100 * real) / trials, 1),
        ],
        pick("Conclusion about the real result", VERDICTS, VERDICTS[inside ? 0 : 1]),
      ],
      "The number of integers for a success must match the percent in the model. Then compare the real result with the runs.",
    );
  },
  (i) => {
    const [people, group, winners, event, name] = raffles[i];
    const steps = Array.from({ length: winners }, (_, j) => (group - j) / (people - j));
    const p = steps.reduce((a, b) => a * b, 1);
    const runs = 500;
    const all = simulate(p, 1, runs, 70 + i).find(([hits]) => hits === 1)?.[1] ?? 0;
    return q(
      `A ${event} has ${people} people, and ${group} of them are ${name}. The ${winners} different winners are all ${name}. Is the draw fair? A computer simulates ${runs} fair draws, and ${all} of them have this result. Use this rule: a relative frequency of 0.05 or less is evidence against the model of a fair draw. Round the percent and the expected number to the nearest hundredth when necessary. Give the exact relative frequency.`,
      [
        ["Percent of all the people who are in this group", round((100 * group) / people, 2)],
        [
          "Expected number of winners from this group in a fair draw",
          round((winners * group) / people, 2),
        ],
        ["Relative frequency of this result in the simulation, as a decimal", all / runs],
        pick("Conclusion about the draw", VERDICTS, VERDICTS[all / runs <= 0.05 ? 1 : 0]),
      ],
      "In a fair draw, the group gets its part of the winners on average. Then divide the number of simulated draws with this result by the number of all the simulated draws.",
    );
  },
  (i) => {
    const [text, unit, n, p1, p2, real] = rivals[i];
    const runs = 100;
    const [one, two] = [simulate(p1 / 100, n, runs, 100 + i), simulate(p2 / 100, n, runs, 130 + i)];
    const [high, low] = [
      count(one, (hits) => hits >= real) / runs,
      count(two, (hits) => hits <= real) / runs,
    ];
    const kept = high > 0.05 ? (low > 0.05 ? 2 : 0) : low > 0.05 ? 1 : 3;
    return q(
      `${text} Model 1 uses ${p1}%. Model 2 uses ${p2}%. A real test of ${n} trials has ${real} ${unit}. A computer does ${runs} runs of ${n} trials for each model. The lists give the number of ${unit}, with the number of runs in parentheses. Model 1: ${runsText(one)}. Model 2: ${runsText(two)}. A model is consistent with the real result if the relative frequency below is more than 0.05.`,
      [
        [`Model 1: relative frequency of ${real} or more, as a decimal`, high],
        [`Model 2: relative frequency of ${real} or fewer, as a decimal`, low],
        pick("Models that are consistent with the real result", RIVAL_OPTIONS, RIVAL_OPTIONS[kept]),
      ],
      "For each model, add the runs that are at least as far in the given direction as the real result. Then divide by the number of runs.",
    );
  },
);

// ---------- 869: mean and standard deviation ----------

const squares = (list: number[]) => {
  const m = mean(list);
  return list.reduce((s, x) => s + (x - m) ** 2, 0);
};
/** The population standard deviation. */
const deviation = (list: number[]) => Math.sqrt(squares(list) / list.length);
/** Lists of differences from the mean. Each list has the sum 0. */
const differences = [
  [3, -4, 0, 2, -1],
  [1, -5, 6, -3, 1],
  [4, 0, -6, 3, -2, 1],
  [-1, 5, -3, 2, -3],
  [2, -7, 4, -1, 2],
  [6, -4, 0, 3, -4, -1],
  [-3, 6, 1, -8, 4],
  [-1, 6, -2, 0, -1, -2],
  [7, -5, 1, -4, 3, -2],
  [3, -9, 2, 4, 0],
  [2, -2, 6, -3, -1, -2],
  [5, -6, 2, 4, -5],
];
/** [text about the whole population, unit, mean] */
const populations: [string, string, number][] = [
  ["The list gives the ages of all the dogs in a shelter, in years", "years", 11],
  ["The list gives the books that each member of a club read", "books", 9],
  ["The list gives the scores of all the players on a team", "points", 15],
  ["The list gives the prices of all the lamps in a shop, in dollars", "dollars", 38],
  ["The list gives the times of all the swimmers on a team, in seconds", "seconds", 64],
  ["The list gives the masses of all the bags on a cart, in kilograms", "kilograms", 21],
  ["The list gives the noon temperatures for all the days of a trip, in °C", "°C", 12],
  ["The list gives the number of pages in each chapter of a book", "pages", 27],
  ["The list gives the heights of all the plants in a box, in centimeters", "centimeters", 33],
  ["The list gives the number of emails that each worker of an office sent", "emails", 45],
  ["The list gives the lengths of all the songs in a show, in minutes", "minutes", 8],
  ["The list gives the number of seats in each room of a school", "seats", 52],
];
/** [values, frequencies] */
const frequencyTables = [
  [
    [1, 2, 3, 4],
    [4, 7, 6, 3],
  ],
  [
    [0, 1, 2, 5],
    [6, 5, 3, 1],
  ],
  [
    [10, 12, 15, 20],
    [2, 8, 4, 6],
  ],
  [
    [5, 6, 7, 8],
    [3, 9, 2, 6],
  ],
  [
    [2, 4, 6, 10],
    [5, 5, 8, 2],
  ],
  [
    [0, 3, 6, 9],
    [4, 6, 1, 5],
  ],
  [
    [20, 25, 30, 40],
    [7, 3, 4, 1],
  ],
  [
    [1, 3, 5, 8],
    [2, 10, 5, 3],
  ],
  [
    [12, 13, 14, 16],
    [6, 6, 5, 8],
  ],
  [
    [0, 2, 3, 7],
    [8, 1, 4, 2],
  ],
  [
    [50, 60, 70, 90],
    [3, 5, 9, 3],
  ],
  [
    [4, 5, 9, 10],
    [10, 4, 2, 9],
  ],
];
const tableSubjects = [
  "goals that a team scored in each game of a season",
  "days that each worker in a shop was ill last year",
  "dollars that each child in a camp spent",
  "hours that each guest at a small hotel slept",
  "rooms in each house on a street",
  "miles that each member of a walking club walked",
  "minutes that each student in a class needs to travel to school",
  "tickets that each family on a list bought",
  "years of age of all the players in a youth league",
  "cups of tea that each person in an office drank",
  "points that each student in a class got on a quiz",
  "kilometers that each runner on a team ran",
];
/** [first population, second population, situation and names] */
const twoPopulations: [number[], number[], string, string, string][] = [
  [
    [82, 90, 75, 88, 95],
    [84, 86, 81, 87, 82],
    "the exam scores of all the students in two small classes",
    "Class A",
    "Class B",
  ],
  [
    [12, 15, 11, 14, 13],
    [16, 22, 9, 18, 25],
    "the ages of all the bikes in two shops, in years",
    "Shop A",
    "Shop B",
  ],
  [
    [30, 32, 29, 31, 33],
    [21, 35, 27, 18, 29],
    "the times of all the runners in two teams, in minutes",
    "Team A",
    "Team B",
  ],
  [
    [5, 9, 2, 14, 10],
    [12, 13, 11, 15, 14],
    "the hours of sun on five days in two towns",
    "Town A",
    "Town B",
  ],
  [
    [101, 98, 104, 99, 97],
    [95, 110, 88, 102, 121],
    "the prices of all the coats in two stores, in dollars",
    "Store A",
    "Store B",
  ],
  [
    [44, 60, 52, 39, 71],
    [47, 45, 49, 50, 44],
    "the masses of all the dogs in two shows, in kilograms",
    "Show A",
    "Show B",
  ],
  [
    [7, 8, 6, 9, 8],
    [4, 1, 7, 10, 3],
    "the scores of all the dancers in two groups",
    "Group A",
    "Group B",
  ],
  [
    [20, 24, 31, 12, 18],
    [27, 29, 26, 30, 28],
    "the number of pupils in all the classes of two schools",
    "School A",
    "School B",
  ],
  [
    [66, 64, 67, 63, 69],
    [58, 74, 61, 80, 71],
    "the heart rates of all the members of two clubs",
    "Club A",
    "Club B",
  ],
  [
    [15, 3, 22, 9, 17],
    [11, 8, 10, 12, 7],
    "the daily rain in one week of storms for two islands, in millimeters",
    "Island A",
    "Island B",
  ],
  [
    [250, 262, 255, 248, 259],
    [240, 215, 268, 231, 222],
    "the pages of all the books on two shelves",
    "Shelf A",
    "Shelf B",
  ],
  [
    [33, 41, 28, 50, 36],
    [42, 44, 40, 45, 43],
    "the points of two players in all the games of a cup",
    "Player A",
    "Player B",
  ],
];
/** Two lists of differences for one longer list. No value is near a limit of the interval. */
const near = (list: number[]) =>
  list.filter((x) => Math.abs(x - mean(list)) < deviation(list)).length;
const pairs = [
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
  [4, 9],
  [5, 9],
  [6, 11],
  [7, 11],
  [8, 0],
  [9, 1],
  [10, 2],
  [11, 3],
];
const meanHint =
  "Find the mean first. Square each distance from the mean. Divide the sum of the squares by the number of values. Then take the square root.";

const describeDistribution = rotate(
  (i) => {
    const [text, unit, m] = populations[i];
    const list = differences[i].map((d) => m + d);
    return q(
      `${text}: ${list.join(", ")}. This is the whole population. Find the population mean, the sum of the squared deviations from the mean, and the population standard deviation. Then count the values that are within one standard deviation of the mean.`,
      [
        [`Population mean, in ${unit}`, m],
        ["Sum of the squared deviations", squares(list)],
        [
          `Population standard deviation, in ${unit} (nearest hundredth)`,
          round(deviation(list), 2),
        ],
        ["Number of values within one standard deviation of the mean", near(list)],
      ],
      meanHint,
    );
  },
  (i) => {
    const [a, b, text, nameA, nameB] = twoPopulations[i];
    const higher = mean(a) > mean(b) ? nameA : nameB;
    const wider = deviation(a) > deviation(b) ? nameA : nameB;
    const options = [nameA, nameB].flatMap((x) =>
      [nameA, nameB].map((y) =>
        x === y
          ? `${x} has the higher mean and the greater spread`
          : `${x} has the higher mean, and ${y} has the greater spread`,
      ),
    );
    return q(
      `The lists give ${text}. ${nameA}: ${a.join(", ")}. ${nameB}: ${b.join(", ")}. Each list is a whole population. Find each mean and each population standard deviation. Compare the two distributions. Then count the values of ${nameA} that are within one standard deviation of its mean. Round to the nearest tenth.`,
      [
        [`Mean of ${nameA}`, round(mean(a), 1)],
        [`Standard deviation of ${nameA}`, round(deviation(a), 1)],
        [`Mean of ${nameB}`, round(mean(b), 1)],
        [`Standard deviation of ${nameB}`, round(deviation(b), 1)],
        [`Number of values of ${nameA} within one standard deviation of its mean`, near(a)],
        pick(
          "Comparison",
          options,
          higher === wider
            ? `${higher} has the higher mean and the greater spread`
            : `${higher} has the higher mean, and ${wider} has the greater spread`,
        ),
      ],
      "The mean describes the center. The standard deviation describes the spread. Divide by the number of values, because each list is a population.",
    );
  },
  (i) => {
    const [text, unit, m] = at(populations, i + 5);
    const next = random(312 + i);
    const size = 10 + (i % 5);
    const width = 4 + (i % 6);
    const list = Array.from({ length: size }, () => m + Math.round((next() + next() - 1) * width));
    return q(
      `${text}: ${list.map(num).join(", ")}. This is the whole population of ${size} values. Use a calculator with one-variable statistics. Round to the nearest tenth. Then count the values that are within one standard deviation of the mean.`,
      [
        [`Population mean, in ${unit}`, round(mean(list), 1)],
        [`Population standard deviation, in ${unit}`, round(deviation(list), 1)],
        [
          "Number of values within one standard deviation of the mean",
          list.filter((x) => Math.abs(x - mean(list)) <= deviation(list)).length,
        ],
      ],
      "Enter all the values in one list. Use the symbol σ for a population. Use the unrounded results to find the two limits.",
    );
  },
  (i) => {
    const [values, counts] = frequencyTables[i];
    const list = values.flatMap((v, j) => new Array<number>(counts[j]).fill(v));
    return q(
      `The table gives the ${tableSubjects[i]}. Each value has its frequency in parentheses: ${values.map((v, j) => `${v} (${counts[j]})`).join(", ")}. This is the whole population. Describe the distribution. Count each value as many times as it occurs. Round to the nearest hundredth.`,
      [
        ["Population mean", round(mean(list), 2)],
        ["Population standard deviation", round(deviation(list), 2)],
        ["Number of values within one standard deviation of the mean", near(list)],
      ],
      "A frequency tells how many times a value occurs. Multiply each value and each squared deviation by its frequency.",
    );
  },
  (i) => {
    const [text, unit, m] = at(populations, i + 7);
    const list = [...differences[pairs[i][0]], ...differences[pairs[i][1]]].map((d) => m + 5 + d);
    const s = deviation(list);
    return q(
      `${text}: ${list.join(", ")}. This is the whole population. Find the mean and the population standard deviation. Then find the interval that is within one standard deviation of the mean. Round to the nearest hundredth. Use the unrounded standard deviation for the interval.`,
      [
        [`Population mean, in ${unit}`, m + 5],
        [`Population standard deviation, in ${unit}`, round(s, 2)],
        ["Lower limit of the interval", round(m + 5 - s, 2)],
        ["Upper limit of the interval", round(m + 5 + s, 2)],
        ["Number of values in the interval", list.filter((x) => Math.abs(x - m - 5) <= s).length],
      ],
      `${meanHint} Subtract it from the mean and add it to the mean.`,
    );
  },
);

// ---------- 870: Empirical Rule ----------

/** [situation, mean, standard deviation, unit] */
const normals: [string, number, number, string][] = [
  ["The masses of the apples in a harvest", 160, 12, "grams"],
  ["The scores on a test", 500, 80, "points"],
  ["The times of the runners in a race", 28.5, 2.5, "minutes"],
  ["The lives of a type of battery", 42.4, 3.6, "hours"],
  ["The heights of the adult men in a town", 176, 7, "centimeters"],
  ["The volumes of juice in bottles", 502, 1.5, "milliliters"],
  ["The waiting times at a clinic", 18, 4, "minutes"],
  ["The lengths of the fish in a lake", 31.2, 2.4, "centimeters"],
  ["The speeds of the cars on a road", 64, 5.5, "miles per hour"],
  ["The wingspans of a type of bird", 98.6, 6.3, "centimeters"],
  ["The prices of used bicycles in a city", 215, 35, "dollars"],
  ["The lengths of the bolts from a machine", 50.5, 0.2, "millimeters"],
];
/** Percent of the data below the mean plus z standard deviations, from the Empirical Rule. */
const below = (z: number) => [0.15, 2.5, 16, 50, 84, 97.5, 99.85][z + 3];
const between = (a: number, b: number) => round(below(b) - below(a), 4);
const MIDDLE = [68, 95, 99.7];

const empiricalRule = rotate(
  (i) => {
    const [text, m, s, unit] = normals[i];
    const v = (z: number) => round(m + z * s, 4);
    const k = 1 + ((i + Math.floor(i / 3)) % 3);
    const z = [2, -1, 1, -2, 3, -3, 1, -1, 2, 1, -2, -1][i];
    const more = i % 2 === 0;
    return q(
      `${text} have a normal distribution. The mean is ${m} ${unit}, and the standard deviation is ${s} ${unit}. Use the Empirical Rule.`,
      [
        [`Lower limit of the middle ${MIDDLE[k - 1]}% of the data, in ${unit}`, v(-k)],
        [`Upper limit of the middle ${MIDDLE[k - 1]}% of the data, in ${unit}`, v(k)],
        [
          `Percent of the data that is ${more ? "greater" : "less"} than ${v(z)} ${unit}`,
          more ? round(100 - below(z), 4) : below(z),
        ],
      ],
      "About 68%, 95% and 99.7% of the data are within 1, 2 and 3 standard deviations of the mean. Half of the data are on each side of the mean.",
    );
  },
  (i) => {
    const [text, m, s, unit] = at(normals, i + 5);
    const v = (z: number) => round(m + z * s, 4);
    const [a, b, c, d] = [
      [-1, 2, 1, 3],
      [0, 1, -3, -1],
      [-2, 1, 0, 2],
      [1, 2, -2, 0],
      [-3, 1, -2, -1],
      [-1, 3, 2, 3],
      [-2, 3, 0, 3],
      [-1, 0, 1, 2],
      [-3, 2, -1, 1],
      [0, 2, -3, -2],
      [-2, -1, -1, 2],
      [1, 3, -3, 0],
    ][i];
    return q(
      `${text} have a normal distribution with a mean of ${m} ${unit} and a standard deviation of ${s} ${unit}. Use the Empirical Rule to find the percent of the data in each interval.`,
      [
        [`Percent from ${v(a)} to ${v(b)} ${unit}`, between(a, b)],
        [`Percent from ${v(c)} to ${v(d)} ${unit}`, between(c, d)],
      ],
      "Find how many standard deviations each limit is from the mean. Then use the symmetry of the curve. Each half of the middle 68% has 34% of the data.",
    );
  },
  (i) => {
    const [text, m, s, unit] = at(normals, i + 2);
    const v = (z: number) => round(m + z * s, 4);
    const [z1, z2] = [
      [2, -1],
      [1, -2],
      [-1, 3],
      [-2, 1],
      [3, -1],
      [-3, 1],
      [2, 1],
      [-1, -2],
      [1, -3],
      [-2, 2],
      [0, 2],
      [-1, 1],
    ][i];
    const label = (z: number, up: boolean) =>
      up
        ? `Value that is the lower limit of the upper ${round(100 - below(z), 4)}% of the data`
        : `Value that has ${below(z)}% of the data below it`;
    return q(
      `${text} have a normal distribution. The mean is ${m} ${unit}, and the standard deviation is ${s} ${unit}. Use the Empirical Rule to find each value in ${unit}.`,
      [
        [label(z1, true), v(z1)],
        [label(z2, false), v(z2)],
      ],
      "Change each percent to a position on the curve. For example, compare it with 50%. Then find how many standard deviations that position is from the mean.",
    );
  },
  (i) => {
    const [text, m, s, unit] = at(normals, i + 9);
    const v = (z: number) => round(m + z * s, 4);
    const total = [2000, 4000, 6000][i % 3];
    const [a, b] = [
      [-1, 1],
      [0, 2],
      [-2, 2],
      [-1, 2],
      [-2, 0],
      [1, 2],
      [-3, -1],
      [-2, 1],
      [2, 3],
      [0, 1],
      [-1, 3],
      [-3, 3],
    ][i];
    const z = [2, -2, 1, 3, -1, -1, 1, 2, -2, -3, 0, 1][i];
    return q(
      `${text} have a normal distribution with a mean of ${m} ${unit} and a standard deviation of ${s} ${unit}. A set has ${big(total)} values. Use the Empirical Rule to estimate how many values are in each interval.`,
      [
        [
          `Number of values from ${v(a)} to ${v(b)} ${unit}`,
          round((total * between(a, b)) / 100, 4),
        ],
        [
          `Number of values greater than ${v(z)} ${unit}`,
          round((total * (100 - below(z))) / 100, 4),
        ],
      ],
      "Find the percent for each interval first. Then multiply the percent by the number of values.",
    );
  },
  (i) => {
    const [text, m, s, unit] = at(normals, i + 4);
    const v = (z: number) => round(m + z * s, 4);
    const k = 1 + ((i * 2 + Math.floor(i / 4)) % 3);
    const z = [1, -2, 2, -1, 3, -1, -3, 2, 1, -2, -1, 1][i];
    return q(
      `${text} have a normal distribution. The middle ${MIDDLE[k - 1]}% of the data are from ${v(-k)} to ${v(k)} ${unit}. Use the Empirical Rule to find the mean and the standard deviation.`,
      [
        [`Mean, in ${unit}`, m],
        [`Standard deviation, in ${unit}`, s],
        [`Percent of the data that is less than ${v(z)} ${unit}`, below(z)],
      ],
      "The mean is in the center of the interval. Decide how many standard deviations are between the mean and each end.",
    );
  },
);

const skill = (name: string, make: SkillQuestions["make"]): SkillQuestions => ({
  id: `math.us-hs.skill.${name}`,
  make,
});

export const b19: SkillQuestions[] = [
  skill("identify-and-solve-inverse-variation", inverseVariation),
  skill("identify-and-solve-joint-variation", jointVariation),
  skill("recognize-and-solve-direct-and-joint-variation-equations", directAndJoint),
  skill("recognize-and-solve-inverse-and-combined-variation-equations", inverseAndCombined),
  skill("solve-a-rational-inequality-by-graph-comparison", graphInequality),
  skill("solve-rational-equations-by-graphing", graphEquation),
  skill("solve-rational-equations-in-one-variable", rationalEquation),
  skill("solve-rational-equations-that-give-a-quadratic-equation", quadraticRational),
  skill("solve-rational-inequalities-by-sign-chart", signChart),
  skill("solve-rational-inequalities-in-one-variable", rationalInequality),
  skill("solve-rational-inequalities-that-give-a-quadratic-equation", quadraticInequality),
  skill("classify-sampling-methods-and-identify-bias-in-samples-and-s", classifySample),
  skill("distinguish-among-sample-surveys-experiments-and-observation", studyType),
  skill("evaluate-conclusions-from-a-study", evaluateStudy),
  skill("identify-a-systematic-sample", systematicSample),
  skill("plan-a-sample-survey-with-unbiased-questions", surveyPlan),
  skill("compare-theoretical-and-experimental-probabilities", compareProbabilities),
  skill("determine-whether-models-are-consistent-with-results-from-si", simulationCheck),
  skill("describe-distributions-by-finding-their-mean-and-standard-de", describeDistribution),
  skill("analyze-normally-distributed-variables-by-using-the-empirica", empiricalRule),
];
