import { choice, q, round, samples, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Point = [number, number];
type Fraction = [top: number, bottom: number];

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
const num = (x: number) => String(x).replace("-", "−");
const big = (x: number) => x.toLocaleString("en-US", { maximumFractionDigits: 4 });
const usd = (x: number) =>
  Number.isInteger(x)
    ? `$${big(x)}`
    : `$${x.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const ratio = (top: number, bottom: number) => {
  const g = gcd(top, bottom) * Math.sign(bottom);
  return bottom === g ? num(top / g) : `${num(top / g)}/${bottom / g}`;
};
/** A sum such as −3x + 2. A term with coefficient 0 and a coefficient of 1 are not shown. */
const sum = (...terms: [coefficient: number, name: string][]) =>
  terms
    .filter(([c]) => c !== 0)
    .map(([c, name], i) => {
      const size = Math.abs(c) === 1 && name ? name : `${Math.abs(c)}${name}`;
      return i === 0 ? (c < 0 ? "−" : "") + size : (c < 0 ? " − " : " + ") + size;
    })
    .join("");
const linear = (m: number, b: number, x = "x") => sum([m, x], [b, ""]);
/** A coefficient before a letter or parentheses: 3, −(2/5), or nothing for 1. */
const factor = ([top, bottom]: Fraction) => {
  const size = Math.abs(top) / bottom;
  const text = bottom === 1 ? String(size) : `(${Math.abs(top)}/${bottom})`;
  return `${top < 0 ? "−" : ""}${size === 1 ? "" : text}`;
};
const plus = (b: number) => (b === 0 ? "" : ` ${b < 0 ? "−" : "+"} ${Math.abs(b)}`);
const pt = ([x, y]: Point) => `(${num(x)}, ${num(y)})`;
/** The options stay in one order, so the position of the correct one gives no information. */
const pick = (label: string, correct: string, options: string[]): Field => [
  label,
  correct,
  options,
];
/** The same options in another order. Without this, the correct one has always the same position. */
const turn = (options: string[], i: number) => options.map((_, j) => at(options, i + j));
const FRACTION = "You can enter a fraction such as −3/4.";
const lower = (s: string) => s[0].toLowerCase() + s.slice(1);
const upper = (s: string) => s[0].toUpperCase() + s.slice(1);
/** Hours, weeks and other times pass. For other inputs, the text uses “for”. */
const link = (input: string) =>
  /^(second|minute|hour|day|week|month)s$/.test(input) ? "after" : "for";
const a = (word: string) => `${/^[aeiou]/.test(word) ? "an" : "a"} ${word}`;

// ---------- 4: properties of equality ----------

const REFLEXIVE = "Reflexive Property of Equality";
const SYMMETRIC = "Symmetric Property of Equality";
const TRANSITIVE = "Transitive Property of Equality";
const EQUALITY = [REFLEXIVE, SYMMETRIC, TRANSITIVE, "None of these three properties"];

const equalityStatement = (kind: number, v: number) => {
  const [m, n] = [3 + (v % 7), 11 + ((v * 3) % 8)];
  const x = at(["x", "k", "w", "h"], v);
  const half = m + n + 2;
  return at(
    [
      [
        `${m}${x} + ${n} = ${m}${x} + ${n}.`,
        `${m} × ${n} = ${m} × ${n}.`,
        `${x} − ${n} = ${x} − ${n}.`,
      ],
      [
        `If ${m} + ${n} = ${m + n}, then ${m + n} = ${m} + ${n}.`,
        `If y = ${m}${x} − ${n}, then ${m}${x} − ${n} = y.`,
        `If ${m * n} = ${m}${x}, then ${m}${x} = ${m * n}.`,
      ],
      [
        `If y = ${x} + ${m} and ${x} + ${m} = ${n}, then y = ${n}.`,
        `If ${half + m} + ${half - m} = ${2 * half} and ${2 * half} = 2 × ${half}, then ${half + m} + ${half - m} = 2 × ${half}.`,
        `If ${m}${x} = p and p = ${n} − r, then ${m}${x} = ${n} − r.`,
      ],
      [
        `${m} + ${n} = ${n} + ${m}.`,
        `If ${x} = ${n}, then ${x} + ${m} = ${n} + ${m}.`,
        `If ${x} + ${m} = ${n + m}, then ${x} = ${n}.`,
      ],
    ][kind],
    v,
  );
};

const equalityProperties = rotate(
  (i) => {
    const kinds = [i % 4, (i + 1 + Math.floor(i / 4)) % 4, (3 * i + 2) % 4];
    return q(
      `Read each statement. Which property of equality does it show?\nStatement 1: ${equalityStatement(kinds[0], i)}\nStatement 2: ${equalityStatement(kinds[1], i + 4)}\nStatement 3: ${equalityStatement(kinds[2], i + 8)}`,
      kinds.map((k, j) => pick(`Statement ${j + 1}`, EQUALITY[k], EQUALITY)),
      "Count the equations before the word “then”. Look at which sides change places.",
    );
  },
  (i) => {
    const [m, n, c, d] = [4 + (i % 5), 7 + ((i * 2) % 9), 3 + (i % 7), 5 + ((i * 5) % 6)];
    const [s, t] = [12 + i, 23 + ((i * 7) % 11)];
    return q(
      `Use the named property to find each missing number.\nA. Transitive Property: If n + ${m} = k − ${n} and k − ${n} = ${c} × ${d}, then n + ${m} = □.\nB. Symmetric Property: If ${s + t} = ${s} + ${t}, then □ + ${t} = ${s + t}.\nC. Reflexive Property: ${m}y + ${n} = □y + ${n}.`,
      [
        ["Missing number in A", c * d],
        ["Missing number in B", s],
        ["Missing number in C", m],
      ],
      "Two of the properties need a given equation. Write what each property does with the letters a, b and c first.",
    );
  },
  (i) => {
    const [first, second, small] = at(
      [
        ["a museum ticket", "a zoo ticket", "bus ticket"],
        ["a large pizza", "a family salad", "bottle of juice"],
        ["a concert seat", "a theater seat", "cinema seat"],
        ["a wool scarf", "a sun hat", "pair of socks"],
        ["a desk lamp", "a wall clock", "notebook"],
      ],
      i,
    );
    const n = 3 + (i % 4);
    const price = 1.25 + 0.35 * ((i * 4) % 9);
    const facts = [
      [`The cost of ${first} = the cost of ${first}`, REFLEXIVE],
      [
        `If the cost of ${second} = ${n} × the cost of a ${small}, then ${n} × the cost of a ${small} = the cost of ${second}`,
        SYMMETRIC,
      ],
      [
        `If the cost of ${first} = the cost of ${second} and the cost of ${second} = ${n} × the cost of a ${small}, then the cost of ${first} = ${n} × the cost of a ${small}`,
        TRANSITIVE,
      ],
    ];
    const [p, r] = [facts[i % 3], facts[(i + 1 + (Math.floor(i / 3) % 2)) % 3]];
    return q(
      `The cost of ${first} is equal to the cost of ${second}. The cost of ${second} is equal to ${n} times the cost of a ${small}. A ${small} costs ${usd(round(price))}.\nStatement 1: ${p[0]}.\nStatement 2: ${r[0]}.`,
      [
        [`Cost of ${first}, in dollars`, round(n * round(price))],
        pick("Property in statement 1", p[1], EQUALITY),
        pick("Property in statement 2", r[1], EQUALITY),
      ],
      "Write the three costs as a chain of equal quantities. Then compare each statement with the form of each property.",
    );
  },
  (i) => {
    const [m, n, c] = [3 + (i % 6), 2 + ((i * 5) % 9), 11 + ((i * 3) % 7)];
    const [p, r, s] = at(
      [
        ["p", "r", "s"],
        ["a", "b", "c"],
        ["d", "g", "h"],
        ["u", "v", "w"],
      ],
      i,
    );
    const [left, middle, right] = [p, `${m}${r} + ${n}`, `${c}${s}`];
    const options = [
      `${left} = ${right}`,
      `${middle} = ${left}`,
      `${right} = ${middle}`,
      `${left} = ${left}`,
      `${left} + ${n} = ${right} + ${n}`,
    ];
    const second = i % 2;
    return q(
      `Two equations are true.\nEquation 1: ${left} = ${middle}\nEquation 2: ${middle} = ${right}\nFind the statement that each property gives.`,
      [
        pick("Transitive Property with equations 1 and 2", options[0], turn(options, i)),
        pick(
          `Symmetric Property with equation ${second + 1}`,
          options[1 + second],
          turn(options, i),
        ),
        pick(`Reflexive Property for ${left}`, options[3], turn(options, i)),
      ],
      "One property joins two equations. One property exchanges the two sides of one equation. One property needs no equation.",
    );
  },
);

// ---------- 5: properties of operations ----------

const OPERATIONS = [
  "Commutative Property of Addition",
  "Commutative Property of Multiplication",
  "Associative Property of Addition",
  "Associative Property of Multiplication",
  "Additive Identity Property",
  "Additive Inverse Property",
  "Multiplicative Identity Property",
  "Multiplicative Inverse Property",
];
const easyProducts: [string, string, number][] = [
  ["25", "4", 100],
  ["(3/4)", "8", 6],
  ["5", "20", 100],
  ["50", "2", 100],
  ["(2/3)", "15", 10],
  ["125", "8", 1000],
  ["2.5", "4", 10],
  ["(5/6)", "12", 10],
  ["15", "4", 60],
];
/** Two numbers that are far apart in the sum, and their easy total. */
const easySums: Point[] = [
  [25, 15],
  [4.3, 9.7],
  [38, 62],
  [6.4, 3.6],
  [47, 13],
  [2.8, 7.2],
  [56, 24],
  [1.9, 8.1],
];
const numberProperties = rotate(
  (i) => {
    const [u, v, easy] = at(easyProducts, i);
    const m = at([7, 11, 13, 9, 17, 19, 21, 23, 14, 18, 27, 31, 33, 16, 22, 6, 29, 37, 24, 26], i);
    const start = i % 2 === 0;
    // In some questions the groups change first. Then the step number does not show the property.
    const groupsFirst = i % 8 > 3;
    const steps = groupsFirst
      ? [`(${m} × ${u}) × ${v}`, `${m} × (${u} × ${v})`, `(${u} × ${v}) × ${m}`]
      : start
        ? [`${u} × (${m} × ${v})`, `${u} × (${v} × ${m})`, `(${u} × ${v}) × ${m}`]
        : [`(${u} × ${m}) × ${v}`, `(${m} × ${u}) × ${v}`, `${m} × (${u} × ${v})`];
    return q(
      `Use properties to find a product in an easy way.\n${steps[0]}\nStep 1: = ${steps[1]}\nStep 2: = ${steps[2]}`,
      [
        [`Value of ${u} × ${v}`, easy],
        ["Final product", easy * m],
        pick("Property in step 1", OPERATIONS[groupsFirst ? 3 : 1], OPERATIONS),
        pick("Property in step 2", OPERATIONS[groupsFirst ? 1 : 3], OPERATIONS),
      ],
      "Look for a change of order or a change of parentheses in each step.",
    );
  },
  (i) => {
    const [u, v] = at(easySums, i);
    const m = 14 + ((i * 3) % 10);
    const other = 50 - m;
    const groupsFirst = i % 8 < 4;
    const steps = groupsFirst
      ? [
          `(${m} + ${u}) + (${v} + ${other})`,
          `${m} + (${u} + ${v}) + ${other}`,
          `(${u} + ${v}) + ${m} + ${other}`,
        ]
      : [
          `${u} + (${m} + ${v}) + ${other}`,
          `${u} + (${v} + ${m}) + ${other}`,
          `(${u} + ${v}) + (${m} + ${other})`,
        ];
    return q(
      `Use properties to find a sum in an easy way.\n${steps[0]}\nStep 1: = ${steps[1]}\nStep 2: = ${steps[2]}`,
      [
        [`Value of ${u} + ${v}`, round(u + v)],
        ["Final sum", round(u + v + 50)],
        pick("Property in step 1", OPERATIONS[groupsFirst ? 2 : 0], OPERATIONS),
        pick("Property in step 2", OPERATIONS[groupsFirst ? 0 : 2], OPERATIONS),
      ],
      "Look for a change of order or a change of parentheses in each step.",
    );
  },
  (i) => {
    // The student chooses the order and the groups.
    const [d, e] = [20 * (2 + (i % 4)), 5];
    const c = 11 + ((i * 7) % 13);
    const [n, m] = [13 + ((i * 7) % 20), 27 + ((i * 11) % 30)];
    const rest = 100 - n;
    const order = i % 2 === 0;
    return q(
      `Change the order and the groups to find each value in an easy way.\nProduct: ${d} × ${c} × ${e}\nSum: ${n} + (${m} + ${rest})\nThen find the property for this step: ${order ? `${m} + ${rest} = ${rest} + ${m}` : `(${d} × ${e}) × ${c} = ${d} × (${e} × ${c})`}`,
      [
        ["Product", d * c * e],
        ["Sum", 100 + m],
        pick("Property for the step", OPERATIONS[order ? 0 : 3], OPERATIONS),
      ],
      "In the product, find two factors that give a multiple of 100. In the sum, find two numbers that give 100.",
    );
  },
);

const identityAndInverse = rotate(
  (i) => {
    const [m, n] = [3 + (i % 8), 5 + ((i * 3) % 7)];
    const [c, d] = [12 + ((i * 5) % 17), 4 + ((i * 7) % 9)];
    const top = m === n ? m + 1 : m;
    const [expression, value, facts] = at<[string, number, [string, number][]]>(
      [
        [
          `(${top}/${n}) × (${n}/${top}) + ${c} + (−${c}) + ${d} × ${m}`,
          1 + d * m,
          [
            [`(${top}/${n}) × (${n}/${top}) = 1`, 7],
            [`${c} + (−${c}) = 0`, 5],
          ],
        ],
        [
          `${c} × ((${n} + (−${n})) + 1) − ${d}`,
          c - d,
          [
            [`${n} + (−${n}) = 0`, 5],
            ["0 + 1 = 1", 4],
            [`${c} × 1 = ${c}`, 6],
          ],
        ],
        [
          `${d} + (${m} × (1/${m})) × ${c} + 0`,
          d + c,
          [
            [`${m} × (1/${m}) = 1`, 7],
            [`1 × ${c} = ${c}`, 6],
            ["n + 0 = n", 4],
          ],
        ],
      ],
      i,
    );
    const shown = facts.length === 2 ? facts : facts.filter((_, k) => k !== Math.floor(i / 3) % 3);
    return q(
      `Evaluate the expression ${expression}. Use the correct order of operations. The two statements are parts of the work. Name the property in each statement.\n${shown
        .map(([text], j) => `Statement ${j + 1}: ${text}`)
        .join("\n")}`,
      [
        ["Value of the expression", value],
        ...shown.map(([, k], j) =>
          pick(`Property in statement ${j + 1}`, OPERATIONS[k], OPERATIONS),
        ),
      ],
      "Do the operations in the parentheses first. Then multiply. Add and subtract at the end. For each statement, look for a 0, a 1 or an opposite.",
    );
  },
  (i) => {
    // A chain that uses the inverse and identity properties to simplify.
    const [m, c, b] = [3 + (i % 7), 11 + ((i * 7) % 13), 6 + ((i * 5) % 9)];
    const sumFirst = i % 2 === 1;
    const lines = sumFirst
      ? [
          `((${c} + ${b}) + (−${b})) × (${m} × (1/${m}))`,
          `(${c} + (${b} + (−${b}))) × (${m} × (1/${m}))`,
          `(${c} + 0) × (${m} × (1/${m}))`,
          `${c} × (${m} × (1/${m}))`,
          `${c} × 1`,
        ]
      : [
          `(1/${m}) × (${m} × ${c}) + ${b} + (−${b})`,
          `((1/${m}) × ${m}) × ${c} + ${b} + (−${b})`,
          `1 × ${c} + ${b} + (−${b})`,
          `${c} + ${b} + (−${b})`,
          `${c} + 0`,
        ];
    const reasons = (sumFirst ? [2, 5, 4, 7, 6] : [3, 7, 6, 5, 4]).map((k) => OPERATIONS[k]);
    // Step 1 changes only the groups. The other steps use an identity or an inverse.
    const asked = [
      [1, 2, 3],
      [1, 2, 4],
      [1, 3, 4],
      [2, 3, 4],
    ][i % 4];
    return q(
      `Each step uses one property.\n${lines[0]}\n${lines
        .slice(1, 5)
        .map((l, j) => `Step ${j + 1}: = ${l}`)
        .join("\n")}\nStep 5: = the final value`,
      [
        ["Final value", c],
        ...asked.map((s) => pick(`Property in step ${s + 1}`, reasons[s], OPERATIONS)),
      ],
      "Compare each line with the line before it. Find the one thing that changed.",
    );
  },
);

// ---------- 9: absolute value expressions for distances ----------

const targets: [text: string, letter: string, target: number, real: number, unit: string][] = [
  ["A label says that a bag holds 500 grams. The real mass is m grams.", "m", 500, 488, "grams"],
  [
    "A freezer must have a temperature of −18 °C. The real temperature is t °C.",
    "t",
    -18,
    -23,
    "°C",
  ],
  [
    "A golf ball box must have a mass of 540 grams. The real mass is g grams.",
    "g",
    540,
    553,
    "grams",
  ],
  [
    "A sensor is at an elevation of −40 meters. A diver is at an elevation of d meters.",
    "d",
    -40,
    -27,
    "meters",
  ],
  [
    "A swimming pool must have a temperature of 26 °C. The real temperature is p °C.",
    "p",
    26,
    23.5,
    "°C",
  ],
  [
    "A cave floor is at an elevation of −125 meters. A climber is at an elevation of c meters.",
    "c",
    -125,
    -148,
    "meters",
  ],
  [
    "A ruler must have a length of 300 millimeters. The real length is r millimeters.",
    "r",
    300,
    298.6,
    "millimeters",
  ],
  [
    "A game score must be −15 points to win a prize. The real score is s points.",
    "s",
    -15,
    8,
    "points",
  ],
  [
    "A bus must arrive 45 minutes after noon. It arrives b minutes after noon.",
    "b",
    45,
    38,
    "minutes",
  ],
  [
    "The usual January temperature in a town is −7 °C. The temperature today is x °C.",
    "x",
    -7,
    4,
    "°C",
  ],
  [
    "A bottle must hold 750 milliliters. The real volume is v milliliters.",
    "v",
    750,
    762,
    "milliliters",
  ],
  [
    "A submarine must stay at an elevation of −210 meters. Its real elevation is e meters.",
    "e",
    -210,
    -196,
    "meters",
  ],
];
const places: [string, string, string][] = [
  ["bird", "pier", "fish"],
  ["drone", "dolphin", "diver"],
  ["window", "street", "parking level"],
  ["cable car", "tunnel", "cave"],
];

const distanceExpressions = rotate(
  (i) => {
    const [text, v, target, real, unit] = at(targets, i);
    const s = Math.abs(target);
    const options = [
      `${v} − ${s}`,
      `|${v} − ${s}|`,
      `|${v} + ${s}|`,
      `${v} + ${s}`,
      `|${v}| − ${s}`,
    ];
    return q(
      `${text} Write the expression that always gives the positive difference between the two values. Then use it for ${v} = ${num(real)}.`,
      [
        pick("Expression for the positive difference", options[target > 0 ? 1 : 2], options),
        [`Positive difference for ${v} = ${num(real)}, in ${unit}`, round(Math.abs(real - target))],
      ],
      "Subtract one value from the other value first. Then make sure that the result is never negative.",
    );
  },
  (i) => {
    const [first, second, third] = at(places, i);
    const heights = [
      12 + ((i * 5) % 17),
      (i % 2 ? -1 : 1) * (2 + ((i * 2) % 5)),
      -9 - ((i * 7) % 16),
    ];
    const order = [0, 1, 2].map((k) => (k + i) % 3);
    const names = order.map((k) => [first, second, third][k]);
    const [h0, h1, h2] = order.map((k) => heights[k]);
    return q(
      `Elevations are positive above sea level and negative below sea level. The elevation of the ${names[0]} is ${num(h0)} meters. The elevation of the ${names[1]} is ${num(h1)} meters. The elevation of the ${names[2]} is ${num(h2)} meters. Write an absolute value expression for each distance. For the last question, a balloon has an elevation of x meters.`,
      [
        [`Vertical distance from the ${names[0]} to the ${names[1]}, in meters`, Math.abs(h0 - h1)],
        [`Vertical distance from the ${names[1]} to the ${names[2]}, in meters`, Math.abs(h1 - h2)],
        [`Value of A if |x − A| is the distance from the balloon to the ${names[2]}`, h2],
      ],
      "Use |a − b| for the distance between a and b. Put a negative number in parentheses when you subtract it.",
    );
  },
  (i) => {
    const down = i % 2 === 0;
    const rate = 4 + ((i * 3) % 9);
    const meet = 5 + (i % 4);
    const t = meet + 2 + (i % 3);
    const other = 30 + 5 * ((i * 3) % 7);
    // The height is start − rate·t or start + rate·t. The other object stays at one height.
    const start = down ? other + rate * meet : other;
    const target = down ? other : other + rate * meet;
    const mover = at(["balloon", "drone", "lift"], i);
    return q(
      `${upper(a(mover))} is ${start} meters above the ground. It goes ${down ? "down" : "up"} ${rate} meters each second. A flag is ${target} meters above the ground. After t seconds, the vertical distance between them is |A − Bt| meters. Simplify the expression between the bars. B is positive.`,
      [
        ["A", rate * meet],
        ["B", rate],
        [`Vertical distance after ${t} seconds, in meters`, rate * (t - meet)],
      ],
      `Write the height of the ${mover} after t seconds. Then find the difference between the two heights. The two orders of subtraction give the same distance.`,
    );
  },
  (i) => {
    const [thing, one, box, unit] = at(
      [
        ["bars of soap", "bar of soap", "box", "grams"],
        ["batteries", "battery", "pack", "grams"],
        ["cans of beans", "can of beans", "crate", "ounces"],
        ["books", "book", "parcel", "grams"],
      ],
      i,
    );
    const n = 4 + (i % 6);
    const each = 40 + 5 * ((i * 5) % 9);
    const empty = 20 + 10 * (i % 4);
    const total = n * each + empty;
    const real = each + (i % 2 ? 3 : -2) - (i % 3);
    return q(
      `${upper(a(box))} holds ${n} ${thing}. The empty ${box} has a mass of ${empty} ${unit}. The full ${box} must have a mass of ${total} ${unit}. Each ${one} has a real mass of m ${unit}. The positive difference between the real mass and the correct mass of the full ${box} is |Am − B| ${unit}. A and B are positive.`,
      [
        ["A", n],
        ["B", total - empty],
        [`Positive difference for m = ${real}, in ${unit}`, Math.abs(n * real - n * each)],
      ],
      `Write the real mass of the full ${box} first. Include the empty ${box}. Then subtract the correct mass.`,
    );
  },
  (i) => {
    const real = 180 + ((i * 47) % 260);
    const near = 9 + ((i * 5) % 14);
    const far = near + (i % 3 === 2 ? 0 : 3 + (i % 4));
    const [low, high] = i % 4 < 2 ? [near, far] : [far, near];
    const names = at(
      [
        ["Ana", "Ben"],
        ["Kim", "Omar"],
        ["Lea", "Raj"],
      ],
      i,
    );
    const guesses = i % 2 ? [real - low, real + high] : [real + low, real - high];
    const thing = at(["beads", "beans", "coins", "buttons"], i);
    const options = [`g − ${real}`, `|${real} − g|`, `|g| − ${real}`, `|g + ${real}|`];
    const same = [`${real} − g`, `|g − ${real}|`, `${real} + |g|`, `|g + ${real}|`];
    return q(
      `A jar holds ${real} ${thing}. A student guesses g ${thing}. ${names[0]} guesses ${guesses[0]}. ${names[1]} guesses ${guesses[1]}. The error is the positive difference between the guess and the real number.`,
      [
        i % 2
          ? pick("Expression that is always the error", options[1], turn(options, i))
          : pick("Expression that is always the error", same[1], turn(same, i)),
        [`Error of ${names[0]}`, low],
        [`Error of ${names[1]}`, high],
        pick(
          "Better guess",
          low < high ? names[0] : low > high ? names[1] : "The two guesses are equally good",
          [...names, "The two guesses are equally good"],
        ),
      ],
      "An error is a distance on the number line. It is never negative.",
    );
  },
);

// ---------- 10: reasonable accuracy ----------

const ROUNDING = [
  "Up to the next whole number",
  "Down to the whole number",
  "To the nearest whole number",
];
/** [area, extra percent, area of one carton] */
const tiles: [number, number, number][] = [
  [43, 10, 4],
  [58, 5, 3],
  [36, 15, 5],
  [72, 10, 7],
  [25, 20, 4],
  [64, 5, 6],
  [81, 10, 8],
  [47, 10, 3],
  [90, 15, 8],
  [52, 5, 4],
  [38, 10, 6],
  [66, 15, 7],
];
const wholeItems: ((
  v: number,
) => [text: string, usable: number, one: number, usable: string, item: string])[] = [
  (v) => {
    const [length, waste, piece] = [12 + v, 0.5 + 0.25 * (v % 3), 0.8 + 0.1 * (v % 4)];
    return [
      `A rope is ${length} meters long. A worker cuts ${waste} meters of damaged rope from the end and throws it away. Then the worker cuts pieces of ${round(piece)} meters. How many full pieces does the worker get?`,
      length - waste,
      round(piece),
      "Length of good rope, in meters",
      "Number of full pieces",
    ];
  },
  (v) => {
    const [money, fee, price] = [60 + 7 * v, 4 + (v % 5), 6.5 + 0.75 * (v % 4)];
    return [
      `A club has $${money} for tickets. The website adds one fee of $${fee} to the order. Each ticket costs ${usd(price)}. How many tickets can the club buy?`,
      money - fee,
      price,
      "Money for tickets after the fee, in dollars",
      "Greatest number of tickets",
    ];
  },
  (v) => {
    const [shelf, gap, book] = [95 + 6 * v, 13 + (v % 6), 3.5 + 0.5 * (v % 3)];
    return [
      `A shelf is ${shelf} centimeters long. A clock uses ${gap} centimeters of the shelf. Each book is ${book} centimeters thick. How many books fit beside the clock?`,
      shelf - gap,
      book,
      "Length of shelf for books, in centimeters",
      "Greatest number of books",
    ];
  },
];
const ACCURACY = [
  "To the nearest 10",
  "To the nearest whole number",
  "To the nearest tenth",
  "To the nearest hundredth",
];
const REPORTS = [
  "An exact count is reasonable",
  "It is a rounded number",
  "It claims too much accuracy",
];
const reports: [string, number][] = [
  ["A school office counts the names on its list. It reports 3,103 students.", 0],
  ["A newspaper reports that about 40,000 people watched a parade.", 1],
  ["A student reports that a bucket holds exactly 1,578,932 grains of sand.", 2],
  ["A driver counts the seats in a bus and reports 52 seats.", 0],
  ["A web page reports that a lake holds exactly 918,264,537 liters of water.", 2],
  ["A guide reports that a tree is about 300 years old.", 1],
  ["A librarian scans each book on a shelf and reports 218 books.", 0],
  ["A person reads a wall clock and reports a run of 12.48371 seconds.", 2],
  ["A teacher reports that the walk to the park takes about 20 minutes.", 1],
  ["A computer counts each ticket sold and reports 1,847 tickets.", 0],
  ["A person measures a table with a meter stick and reports 1.2083746 meters.", 2],
  ["A radio station reports that nearly 5,000 homes have no power.", 1],
];
const rounded: [string, number, number][] = [
  ["traffic lights in a city", 12000, 1000],
  ["visitors at a fair", 8600, 100],
  ["trees in a park", 2430, 10],
  ["cars in a parking area", 700, 100],
  ["books in a library", 54000, 1000],
  ["seats in a stadium", 31500, 100],
  ["bees in a hive", 47000, 1000],
  ["steps to the top of a hill", 1280, 10],
  ["people in a town", 26000, 1000],
  ["letters in a mail room", 3900, 100],
  ["bricks in a wall", 5160, 10],
  ["houses in a district", 9000, 1000],
];
const readings: [string, string, number, number[]][] = [
  ["kitchen scale", "grams", 1, [48, 47, 51]],
  ["digital thermometer", "°C", 0.1, [21.4, 21.9, 20.7]],
  ["truck scale", "kilograms", 10, [2140, 2170, 2210]],
  ["laboratory scale", "grams", 0.01, [3.17, 3.22, 3.18]],
  ["meter stick", "centimeters", 0.1, [84.2, 83.7, 84.8]],
  ["bathroom scale", "kilograms", 1, [62, 63, 66]],
  ["electronic timer", "seconds", 0.01, [12.41, 12.38, 12.52]],
  ["farm scale", "kilograms", 10, [430, 460, 450]],
  ["wall thermometer", "°C", 1, [17, 19, 22]],
  ["bicycle computer", "kilometers", 0.1, [14.6, 15.1, 14.3]],
  ["floor scale", "kilograms", 10, [780, 810, 840]],
  ["steel gauge", "millimeters", 0.01, [6.04, 6.11, 6.09]],
];
const MONEY = ["To the nearest cent", "To the nearest dollar", "To the nearest hundred dollars"];

const accuracy = rotate(
  (i) => {
    const [area, extra, carton] = at(tiles, i);
    const total = round((area * (100 + extra)) / 100, 4);
    return q(
      `A floor has an area of exactly ${area} m². A worker needs ${round((area * extra) / 100, 4)} m² of tile more than this area, because some tiles break. One carton covers ${carton} m². The store sells only full cartons.`,
      [
        ["Area of tile that the worker needs, in m² (exact)", total],
        ["Least number of cartons", Math.ceil(total / carton)],
        pick("How do you round the quotient?", ROUNDING[0], ROUNDING),
      ],
      "Find the total area with the extra tile. Do not round it. Divide by the area of one carton. Then think about what happens if the worker buys too little.",
    );
  },
  (i) => {
    const [text, usable, one, usableLabel, item] = at(wholeItems, i)(i);
    return q(
      text,
      [
        [`${usableLabel} (exact)`, round(usable)],
        [item, Math.floor(usable / one + 1e-9)],
        pick("How do you round the quotient?", ROUNDING[1], ROUNDING),
      ],
      "Do the subtraction first. Then divide. A part of one item does not count.",
    );
  },
  (i) => {
    const [tool, unit, step, values] = at(readings, i);
    const mean = values.reduce((s, v) => s + v, 0) / 3;
    return q(
      `${upper(a(tool))} gives three readings of the same quantity: ${values
        .map((v) => (step === 0.01 ? v.toFixed(2) : step === 0.1 ? v.toFixed(1) : v))
        .join(", ")} ${unit}. ${
        step === 10
          ? "The tool shows only multiples of 10."
          : step === 1
            ? "The tool shows only whole numbers."
            : `The tool shows ${step === 0.1 ? "one decimal place" : "two decimal places"}.`
      } The mean is the sum of the readings divided by 3. Find the mean. Report it with the accuracy of the tool.`,
      [
        pick(
          "Reasonable accuracy for the report",
          ACCURACY[[10, 1, 0.1, 0.01].indexOf(step)],
          ACCURACY,
        ),
        [`Mean with this accuracy, in ${unit}`, round(Math.round(mean / step) * step)],
      ],
      "Add the readings and divide by the number of readings. A mean cannot be more accurate than the tool.",
    );
  },
  (i) => {
    const [thing, value, step] = at(rounded, i);
    const [text, kind] = at(reports, i);
    return q(
      `Report 1 gives the number of ${thing} as ${big(value)}. The writer rounded the number to the nearest ${big(step)}. The real number is a whole number.\nReport 2: ${text} Decide how accurate report 2 is.`,
      [
        ["Report 1: least possible real number", value - step / 2],
        ["Report 1: greatest possible real number", value + step / 2 - 1],
        pick("Report 2", REPORTS[kind], REPORTS),
      ],
      "For report 1, find the numbers halfway to the next rounded values. A number at the lower halfway point rounds up. For report 2, ask how a person got the number.",
    );
  },
  (i) => {
    const v = Math.floor(i / 3);
    if (i % 3 === 0) {
      const [n, price, tax] = at(
        [
          [3, 14.99, 7.25],
          [4, 8.79, 6.5],
          [6, 12.49, 8.25],
          [7, 5.35, 7.5],
        ],
        v,
      );
      const total = (n * price * (100 + tax)) / 100;
      return q(
        `A store sells shirts for ${usd(price)} each. The cost with tax is ${round((100 + tax) / 100, 4)} times the cost before tax. A customer buys ${n} shirts. The store prints the exact amount to pay on the receipt. Find the amount with tax. Decide the accuracy for the receipt.`,
        [
          ["Cost before tax, in dollars", round(n * price)],
          pick("Reasonable accuracy", MONEY[0], MONEY),
          ["Amount to report with this accuracy, in dollars", round(total)],
        ],
        "Multiply first. Then find the cost with tax. Do not round before the last step. Think about the smallest coin.",
      );
    }
    if (i % 3 === 1) {
      const [n, price] = at(
        [
          [420, 6.35],
          [380, 7.15],
          [510, 4.65],
          [290, 8.85],
        ],
        v,
      );
      return q(
        `An event sells about ${n} tickets. This number is correct only to the nearest 10. Each ticket costs ${usd(price)}. A student multiplies ${n} by ${usd(price)} to estimate the income. Decide the accuracy for the report.`,
        [
          ["Result of the multiplication, in dollars", round(n * price)],
          pick("Reasonable accuracy", MONEY[2], MONEY),
          ["Income to report with this accuracy, in dollars", Math.round((n * price) / 100) * 100],
        ],
        "Five more or five fewer tickets change the income by several dollars. Use this change to decide which digits have meaning.",
      );
    }
    const [x, y, z, n] = at(
      [
        [148, 263, 97, 7],
        [215, 186, 333, 6],
        [402, 157, 268, 9],
        [324, 91, 176, 8],
      ],
      v,
    );
    return q(
      `Three costs of a trip are $${x}, $${y} and $${z}. Each cost is rounded to the nearest dollar. ${n} families share the total equally. Find the cost for each family. Decide the accuracy for the report.`,
      [
        ["Total cost, in dollars", x + y + z],
        pick("Reasonable accuracy", MONEY[1], MONEY),
        ["Cost for each family with this accuracy, in dollars", Math.round((x + y + z) / n)],
      ],
      "Add the costs. Divide by the number of families. Each cost can be wrong by a maximum of $0.50. Find how much the three errors can change the cost for each family. Then decide if the cents have meaning.",
    );
  },
);

// ---------- 12: equations and formulas into words ----------

/** Four equations and their sentences. Each sentence is correct for one equation. */
const differences = (m: number, b: number, c: number): [string, string][] => [
  [`${m}(x − ${b}) = ${c}`, `${m} times the difference of a number and ${b} is ${c}.`],
  [`${m}x − ${b} = ${c}`, `${b} less than ${m} times a number is ${c}.`],
  [`${m}(${b} − x) = ${c}`, `${m} times the difference of ${b} and a number is ${c}.`],
  [`${b} − ${m}x = ${c}`, `${b} decreased by ${m} times a number is ${c}.`],
];
const totals = (m: number, b: number, c: number): [string, string][] => [
  [`(x + ${b})/${m} = ${c}`, `The sum of a number and ${b}, divided by ${m}, is ${c}.`],
  [`${m}(x + ${b}) = ${c}`, `${m} times the sum of a number and ${b} is ${c}.`],
  [`x/${m} + ${b} = ${c}`, `${b} more than the quotient of a number and ${m} is ${c}.`],
  [`${m}x + ${b} = ${c}`, `${b} more than ${m} times a number is ${c}.`],
];
const squares = (m: number, b: number, c: number): [string, string][] => [
  [`x² − ${b} = ${c}`, `${b} less than the square of a number is ${c}.`],
  [`(x − ${b})² = ${c}`, `The square of the difference of a number and ${b} is ${c}.`],
  [`${m}x² = ${c}`, `${m} times the square of a number is ${c}.`],
  [`(${m}x)² = ${c}`, `The square of the product of ${m} and a number is ${c}.`],
];
const rentals: {
  y: string;
  x: string;
  output: string;
  input: string;
  one: string;
  m: number;
  b: number;
}[] = [
  {
    y: "C",
    x: "h",
    output: "the cost, in dollars, to rent a boat",
    input: "hours",
    one: "hour",
    m: 12,
    b: 30,
  },
  {
    y: "W",
    x: "t",
    output: "the water in a tank, in liters,",
    input: "minutes",
    one: "minute",
    m: -15,
    b: 480,
  },
  {
    y: "H",
    x: "w",
    output: "the height of a plant, in centimeters,",
    input: "weeks",
    one: "week",
    m: 3,
    b: 14,
  },
  {
    y: "B",
    x: "d",
    output: "the money on a lunch card, in dollars,",
    input: "days",
    one: "day",
    m: -4,
    b: 90,
  },
  {
    y: "P",
    x: "n",
    output: "the cost, in dollars, to print a book order",
    input: "books",
    one: "book",
    m: 7,
    b: 55,
  },
  {
    y: "D",
    x: "h",
    output: "the distance to a city, in kilometers,",
    input: "hours",
    one: "hour",
    m: -80,
    b: 640,
  },
  {
    y: "S",
    x: "m",
    output: "the money in a savings account, in dollars,",
    input: "months",
    one: "month",
    m: 25,
    b: 160,
  },
];
const formulas: { rule: string; about: string; say: string[]; vary: [string, number][] }[] = [
  {
    rule: "V = πr²h",
    about: "the volume V of a cylinder with radius r and height h",
    say: [
      "The volume is π times the square of the radius times the height.",
      "The volume is the square of π times the radius times the height.",
      "The volume is π times the radius times the square of the height.",
    ],
    vary: [
      ["the radius", 2],
      ["the height", 1],
    ],
  },
  {
    rule: "I = Prt",
    about: "the simple interest I for principal P, yearly rate r and time t in years",
    say: [
      "The interest is the principal times the rate times the time.",
      "The interest is the principal plus the rate times the time.",
      "The interest is the principal times the sum of the rate and the time.",
    ],
    vary: [
      ["the time", 1],
      ["the principal", 1],
    ],
  },
  {
    rule: "A = (1/2)bh",
    about: "the area A of a triangle with base b and height h",
    say: [
      "The area is half of the product of the base and the height.",
      "The area is half of the sum of the base and the height.",
      "The area is half of the base plus the height.",
    ],
    vary: [
      ["the base", 1],
      ["the height", 1],
    ],
  },
  {
    rule: "S = 4πr²",
    about: "the surface area S of a sphere with radius r",
    say: [
      "The surface area is 4 times π times the square of the radius.",
      "The surface area is the square of 4 times π times the radius.",
      "The surface area is 4 times the sum of π and the square of the radius.",
    ],
    vary: [["the radius", 2]],
  },
  {
    rule: "E = (1/2)mv²",
    about: "the kinetic energy E of an object with mass m and speed v",
    say: [
      "The energy is half of the mass times the square of the speed.",
      "The energy is half of the square of the mass times the speed.",
      "The energy is half of the sum of the mass and the square of the speed.",
    ],
    vary: [
      ["the speed", 2],
      ["the mass", 1],
    ],
  },
  {
    rule: "P = 2(ℓ + w)",
    about: "the perimeter P of a rectangle with length ℓ and width w",
    say: [
      "The perimeter is 2 times the sum of the length and the width.",
      "The perimeter is 2 times the length plus the width.",
      "The perimeter is 2 times the product of the length and the width.",
    ],
    vary: [["both the length and the width", 1]],
  },
  {
    rule: "V = s³",
    about: "the volume V of a cube with side length s",
    say: [
      "The volume is the cube of the side length.",
      "The volume is 3 times the side length.",
      "The volume is the sum of three side lengths.",
    ],
    vary: [["the side length", 3]],
  },
  {
    rule: "F = ma",
    about: "the force F that gives a mass m an acceleration a",
    say: [
      "The force is the product of the mass and the acceleration.",
      "The force is the sum of the mass and the acceleration.",
      "The force is the quotient of the mass and the acceleration.",
    ],
    vary: [
      ["the mass", 1],
      ["both the mass and the acceleration", 2],
    ],
  },
];

const equationsInWords = rotate(
  (i) => {
    const [m, b] = [3 + (i % 6), 10 + ((i * 3) % 8)];
    const lists = [
      differences(m, b, 20 + i),
      totals(m + 1, b - 5, 12 + 2 * i),
      squares(m, b - 7, 144 + 9 * i),
    ];
    const chosen = [i % 4, (i + 1 + Math.floor(i / 4)) % 4, (3 * i + 2) % 4];
    const n = 3 + ((i * 2) % 5);
    const c = b - 7;
    const left = [n * n - c, (n - c) ** 2, m * n * n, (m * n) ** 2][chosen[2]];
    return q(
      `Which sentence means the same as each equation? The letter x is “a number”.\n${chosen
        .map((c, j) => `Equation ${j + 1}: ${lists[j][c][0]}`)
        .join("\n")}\nThen find the value of the left side of equation 3 for x = ${n}.`,
      [
        ...chosen.map((k, j) =>
          pick(
            `Equation ${j + 1}`,
            lists[j][k][1],
            lists[j].map(([, sentence]) => sentence),
          ),
        ),
        [`Left side of equation 3 for x = ${n}`, left],
      ],
      "Find the last operation on the side with x. Parentheses show a sum or a difference that you must name as one quantity.",
    );
  },
  (i) => {
    const r = at(rentals, i);
    const v = Math.floor(i / rentals.length);
    const [m, b] = [r.m + v * Math.sign(r.m), r.b + 20 * v];
    const constantFirst = i % 2 === 1 || m < 0;
    const rule = constantFirst ? sum([b, ""], [m, r.x]) : linear(m, b, r.x);
    const parts = [
      [`the number ${Math.abs(m)}`, `The size of the change for 1 more ${r.one}`],
      [`the number ${b}`, `The value of ${r.y} ${link(r.input)} 0 ${r.input}`],
      [`the term ${Math.abs(m)}${r.x}`, `The size of the change for all ${r.x} ${r.input}`],
    ];
    const [part, meaning] = parts[i % 3];
    const values: Field[] = [
      [`Change in ${r.y} for 1 more ${r.one}. Use a negative number for a decrease`, m],
      [`${r.y} ${link(r.input)} 0 ${r.input}`, b],
    ];
    return q(
      `The formula ${r.y} = ${rule} gives ${r.output} ${link(r.input)} ${r.x} ${r.input}. Explain the parts of the formula.`,
      [
        // The label of a value must not state the meaning that the last field asks for.
        ...values.filter((_, j) => j !== i % 3),
        pick(`Meaning of ${part}`, meaning, [
          ...parts.map(([, text]) => text),
          `The value of ${r.y} ${link(r.input)} 1 ${r.one}`,
        ]),
      ],
      `One part of the formula does not contain ${r.x}. It stays the same. The other part changes when ${r.x} changes.`,
    );
  },
  (i) => {
    const f = at(formulas, i);
    const v = Math.floor(i / formulas.length);
    const [name, power] = at(f.vary, v);
    const times = 2 + ((i + v) % 4);
    return q(
      `The formula ${f.rule} gives ${f.about}. Select the correct sentence for the formula. Then use the formula to explain a change. Someone makes ${name} ${times} times as large. All other quantities stay the same.`,
      [
        pick("Sentence for the formula", f.say[0], turn(f.say, i)),
        [`The result ${f.rule[0]} becomes how many times as large?`, times ** power],
      ],
      "Read the formula from left to right. Name each operation. For the change, look at each factor and its exponent.",
    );
  },
  (i) => {
    const [m, b, c, d] = [5 + (i % 5), 3 + ((i * 7) % 11), 2 + (i % 3), 17 + ((i * 3) % 14)];
    const [equation, sentence, numbers] = at<[string, string, number[]]>(
      [
        [
          `${m}(x + ${b}) = ${c}x + ${d}`,
          "P times the sum of a number and Q is R more than S times the number.",
          [m, b, d, c],
        ],
        [
          `${m}x − ${b} = ${c}(x + ${d})`,
          "P less than Q times a number is R times the sum of the number and S.",
          [b, m, c, d],
        ],
        [
          `${m}(${b} − x) = ${c}x − ${d}`,
          "P times the difference of Q and a number is R less than S times the number.",
          [m, b, d, c],
        ],
        [
          `x/${m} + ${b} = ${c}(x − ${d})`,
          "P more than the quotient of a number and Q is R times the difference of the number and S.",
          [b, m, c, d],
        ],
        [
          `${d} − ${m}x = x/${c} + ${b}`,
          "P decreased by Q times a number is R more than the quotient of the number and S.",
          [d, m, b, c],
        ],
      ],
      i,
    );
    const n = m * (1 + (i % 2));
    const left = [m * (n + b), m * n - b, m * (b - n), n / m + b, d - m * n][i % 5];
    return q(
      `The sentence has the same meaning as the equation. Find the number for each capital letter. Then find the value of the left side of the equation for x = ${n}.\nEquation: ${equation}\nSentence: ${sentence}`,
      [
        ...["P", "Q", "R", "S"].map((letter, j): Field => [letter, numbers[j]]),
        [`Left side of the equation for x = ${n}`, left],
      ],
      "The words “more than” and “less than” change the order of the numbers. The equation and the sentence can use different orders.",
    );
  },
);

// ---------- 15: one-step equations for situations ----------

const [ADD, SUBTRACT, MULTIPLY, DIVIDE] = [
  "Addition Property of Equality",
  "Subtraction Property of Equality",
  "Multiplication Property of Equality",
  "Division Property of Equality",
];
const SOLVING = [ADD, SUBTRACT, MULTIPLY, DIVIDE];
type Situation = {
  text: string;
  ask: string;
  equations: string[];
  answer: number;
  property?: string;
};
/** x plus change = now. A negative change is a decrease. */
const changed = (text: string, ask: string, x: string, change: number, now: number): Situation => {
  const [size, n] = [num(Math.abs(change)), num(now)];
  const options = [
    `${x} + ${size} = ${n}`,
    `${x} − ${size} = ${n}`,
    `${size} − ${x} = ${n}`,
    `${x} = ${n} ${change > 0 ? "+" : "−"} ${size}`,
  ];
  return {
    text,
    ask,
    equations: change > 0 ? options : [options[1], options[0], options[2], options[3]],
    answer: round(now - change),
    property: change > 0 ? SUBTRACT : ADD,
  };
};
const additive: ((v: number) => Situation)[] = [
  (v) => {
    const [c, now] = [9 + (v % 8), 4 - (v % 6)];
    return changed(
      `The temperature rises ${c} °C. It is now ${num(now)} °C.`,
      "Temperature t before the change, in °C",
      "t",
      c,
      now,
    );
  },
  (v) => {
    const [c, now] = [24 + 3 * (v % 9), 61 + 7 * (v % 7)];
    return changed(
      `Maya spends $${c} from her account. The account now has $${now}.`,
      "Money m at the start, in dollars",
      "m",
      -c,
      now,
    );
  },
  (v) => {
    const [c, now] = [18 + 2 * (v % 9), -(7 + 5 * (v % 6))];
    return changed(
      `A diver goes up ${c} meters. The elevation of the diver is now ${num(now)} meters.`,
      "Elevation d before the change, in meters",
      "d",
      c,
      now,
    );
  },
  (v) => {
    const [c, now] = [round(1.3 + 0.2 * (v % 6)), round(3.8 + 0.7 * (v % 7))];
    return changed(
      `A tree grows ${c} meters in five years. It is now ${now} meters tall.`,
      "Height h five years ago, in meters",
      "h",
      c,
      now,
    );
  },
  (v) => {
    const [c, now] = [13 + (v % 8), -(3 + (v % 7))];
    return changed(
      `The temperature falls ${c} °C during the night. In the morning it is ${num(now)} °C.`,
      "Temperature n before the night, in °C",
      "n",
      -c,
      now,
    );
  },
  (v) => {
    const [c, now] = [145 + 15 * (v % 7), 260 + 35 * (v % 8)];
    return changed(
      `A driver takes ${c} boxes from a truck. ${now} boxes stay in the truck.`,
      "Number of boxes b at the start",
      "b",
      -c,
      now,
    );
  },
];
const multiplied = (text: string, ask: string, x: string, k: number, total: number): Situation => ({
  text,
  ask,
  equations: [
    `${k}${x} = ${total}`,
    `${x}/${k} = ${total}`,
    `${total}${x} = ${k}`,
    `${x} + ${k} = ${total}`,
  ],
  answer: total / k,
  property: DIVIDE,
});
const divided = (text: string, ask: string, x: string, k: number, part: number): Situation => ({
  text,
  ask,
  equations: [
    `${x}/${k} = ${part}`,
    `${k}${x} = ${part}`,
    `${x}/${part} = 1/${k}`,
    `${x} − ${k} = ${part}`,
  ],
  answer: round(k * part),
  property: MULTIPLY,
});
const multiplicative: ((v: number) => Situation)[] = [
  (v) => {
    const [k, part] = [4 + (v % 7), round(1.4 + 0.3 * (v % 8))];
    return divided(
      `A worker cuts a ribbon into ${k} equal pieces. Each piece is ${part} meters long.`,
      "Original length r of the ribbon, in meters",
      "r",
      k,
      part,
    );
  },
  (v) => {
    const [k, price] = [6 + (v % 7), 8.5 + 1.5 * (v % 9)];
    return multiplied(
      `${k} equal tickets cost ${usd(k * price)} in total.`,
      "Price p of one ticket, in dollars",
      "p",
      k,
      k * price,
    );
  },
  (v) => {
    const [top, bottom, k] = [at([3, 2, 3, 5], v), at([5, 3, 4, 8], v), 9 + ((v * 5) % 13)];
    const part = top * k;
    return {
      text: `A store sells a jacket for ${top}/${bottom} of the first price. The new price is $${part}.`,
      ask: "First price f, in dollars",
      equations: [
        `(${top}/${bottom})f = ${part}`,
        `(${bottom}/${top})f = ${part}`,
        `f − ${top}/${bottom} = ${part}`,
        `f + ${top}/${bottom} = ${part}`,
      ],
      answer: bottom * k,
    };
  },
  (v) => {
    const [k, part] = [3 + (v % 6), 14.5 + 2.25 * (v % 8)];
    return divided(
      `${k} friends share a restaurant bill equally. Each friend pays ${usd(part)}.`,
      "Total bill b, in dollars",
      "b",
      k,
      part,
    );
  },
  (v) => {
    const [k, hours] = [40 + 10 * (v % 6), 3.5 + (v % 9)];
    return multiplied(
      `A machine makes ${k} parts each hour. It must make ${k * hours} parts.`,
      "Time h that the machine needs, in hours",
      "h",
      k,
      k * hours,
    );
  },
];

const oneStepSituations = (seed: number) => {
  const first = at(additive, seed)(seed + Math.floor(seed / 6));
  const second = at(multiplicative, seed)(seed + 2 * Math.floor(seed / 5));
  // The fraction can be undone in two ways. Then the property question is about the first equation.
  const second_ = second.property !== undefined && seed % 2 === 1;
  const property = (second_ ? second.property : first.property) as string;
  return q(
    `Write a one-step equation for each situation. The first sentence gives the operation in the equation. Then solve the equation.\nSituation 1: ${first.text} Find the ${lower(first.ask)}.\nSituation 2: ${second.text} Find the ${lower(second.ask)}.`,
    [
      choice("Equation 1", first.equations[0], ...first.equations.slice(1)),
      [first.ask, first.answer],
      choice("Equation 2", second.equations[0], ...second.equations.slice(1)),
      [second.ask, second.answer],
      pick(`Property that solves equation ${second_ ? 2 : 1} in one step`, property, SOLVING),
    ],
    "Start with the unknown quantity. Write what happens to it. Then use the opposite operation on both sides. Check the answer in the situation.",
  );
};

// ---------- 20: graphs of absolute value equations ----------

/** |x − h| as text. */
const bars = (h: number, x = "x") =>
  h === 0 ? `|${x}|` : `|${x} ${h > 0 ? "−" : "+"} ${Math.abs(h)}|`;
const pairsOfPoints: Point[] = [
  [-1, 5],
  [-7, 1],
  [2, 8],
  [-9, -3],
  [-2, 8],
  [-6, 3],
  [1, 6],
  [-8, 2],
  [3, 9],
  [-7, -2],
  [-3, 4],
  [-5, -1],
];
const centerOptions = (h: number, d: number) => {
  const s = Math.abs(h);
  return [`|x − ${s}| = ${d}`, `|x + ${s}| = ${d}`, `|x − ${d}| = ${s}`, `|x + ${d}| = ${s}`];
};
const tolerances: [string, number, number, string][] = [
  [
    "A machine fills bags with 250 grams of rice. The real mass x can differ by up to 4 grams.",
    250,
    4,
    "grams",
  ],
  [
    "A freezer has a set temperature of −18 °C. The real temperature x can differ by up to 2 °C.",
    -18,
    2,
    "°C",
  ],
  [
    "An oven has a set temperature of 400 °F. The real temperature x can differ by up to 15 °F.",
    400,
    15,
    "°F",
  ],
  [
    "A sensor hangs at an elevation of −35 meters. The real elevation x can differ by up to 1.5 meters.",
    -35,
    1.5,
    "meters",
  ],
  [
    "A poll gives a result of 38%. The real result x can differ by up to 5 percentage points.",
    38,
    5,
    "percent",
  ],
  [
    "A cold room has a set temperature of −4 °C. The real temperature x can differ by up to 1.2 °C.",
    -4,
    1.2,
    "°C",
  ],
  [
    "A pipe must be 12.5 centimeters long. The real length x can differ by up to 0.3 centimeters.",
    12.5,
    0.3,
    "centimeters",
  ],
  [
    "A submarine has a set elevation of −160 meters. The real elevation x can differ by up to 6 meters.",
    -160,
    6,
    "meters",
  ],
  [
    "A fish tank must have a temperature of 25 °C. The real temperature x can differ by up to 1.5 °C.",
    25,
    1.5,
    "°C",
  ],
  [
    "A gas must have a temperature of −62 °C. The real temperature x can differ by up to 3 °C.",
    -62,
    3,
    "°C",
  ],
  ["A trip takes 95 minutes. The real time x can differ by up to 8 minutes.", 95, 8, "minutes"],
  [
    "A mine lift stops at an elevation of −85 meters. The real elevation x can differ by up to 0.5 meters.",
    -85,
    0.5,
    "meters",
  ],
];

const absoluteGraphs = rotate(
  (i) => {
    const h = (i % 2 ? -1 : 1) * (3 + ((i * 5) % 11));
    const d = 4 + ((i * 7) % 9);
    const [k, right] = [2 + ((i * 3) % 8), [-3, 0, 6][i % 3] * (1 + (i % 4))];
    return q(
      `Solve ${bars(h)} = ${d}. Then graph the solutions as closed circles on a number line. Also decide how many closed circles the graph of ${bars(-Math.sign(h) * k)} = ${num(right)} has.`,
      [
        [`Left circle for ${bars(h)} = ${d}`, h - d],
        [`Right circle for ${bars(h)} = ${d}`, h + d],
        [`Number of circles for ${bars(-Math.sign(h) * k)} = ${num(right)}`, i % 3],
      ],
      "The left side is a distance on the number line. Find the center first. Then move the given distance in each direction.",
    );
  },
  (i) => {
    const [p, r] = at(pairsOfPoints, i);
    const [h, d] = [(p + r) / 2, (r - p) / 2];
    return q(
      "The number line shows all solutions of an absolute value equation. Write the equation in the form |x − h| = d.",
      [
        ["Center h of the two circles", h],
        ["Distance d from the center to each circle", d],
        pick("Equation", centerOptions(h, d)[h > 0 ? 0 : 1], centerOptions(h, d)),
      ],
      "Read the two numbers. Find the number in the middle. Then find its distance to one circle.",
      {
        kind: "scatter",
        points: [
          [p, 0],
          [r, 0],
        ],
        description: `A number line with closed circles at ${num(p)} and ${num(r)}.`,
      },
    );
  },
  (i) => {
    const [text, h, d, unit] = at(tolerances, i);
    return q(
      `${text} Write an equation for the least and the greatest values of x. Then find the points that you mark on the number line.`,
      [
        pick("Equation", centerOptions(h, d)[h > 0 ? 0 : 1], centerOptions(h, d)),
        [`Left point, in ${unit}`, round(h - d)],
        [`Right point, in ${unit}`, round(h + d)],
      ],
      "The distance between x and the set value is equal to the largest possible difference.",
    );
  },
  (i) => {
    const d = [2.5, 14, 0.75, 36, 7.5, 120][i % 6] * (1 + Math.floor(i / 6));
    const h = (i % 2 ? 1 : -1) * [6, 45, 2, 110, 18.5, 75][i % 6] - Math.floor(i / 6);
    return q(
      `A number line has closed circles only at ${num(round(h - d))} and ${num(round(h + d))}. The equation |x − h| = d has this graph.`,
      [
        ["h (h can be negative)", h],
        ["d", d],
        ["Value of |x − h| for x = 0", Math.abs(h)],
      ],
      "The number h is in the middle of the two circles. The number d is the distance from the middle to a circle.",
    );
  },
  (i) => {
    const m = [2, 4, 2, 5, 2, 4][i % 6];
    const p = -6 + ((i * 5) % 9);
    const r = p + [5, 3, 7, 4, 9, 5][i % 6];
    const [b, c] = [(-m * (p + r)) / 2, (m * (r - p)) / 2];
    return q(
      `Graph the solutions of |${linear(m, b)}| = ${num(c)}. Then write the equation |x − h| = d that has the same graph. ${FRACTION}`,
      [
        ["Left point on the graph", p],
        ["Right point on the graph", r],
        ["h (h can be negative)", (p + r) / 2],
        ["d", (r - p) / 2],
      ],
      "Write two equations without absolute value bars. Solve both. Then find the middle of the two solutions.",
    );
  },
);

// ---------- 21: absolute value equations ----------

const absoluteEquations = rotate(
  (i) => {
    const m = 2 + (i % 4);
    const p = -9 + ((i * 5) % 8);
    const r = p + 2 * (2 + ((i * 3) % 5)) + (m % 2 === 0 ? (i % 3 === 0 ? 1 : 0) : 0);
    return q(
      `Solve |${linear(m, (-m * (p + r)) / 2)}| = ${(m * (r - p)) / 2}.`,
      [
        ["Smaller solution", p],
        ["Larger solution", r],
      ],
      "The expression between the bars can be positive or negative. Write one equation for each case.",
    );
  },
  (i) => {
    const counts = [i % 3, (i + 1 + (Math.floor(i / 3) % 2)) % 3];
    const [m, b, s] = [3 + (i % 5), 4 + ((i * 3) % 7), 5 + (i % 6)];
    // The absolute value is −e, 0 or e after the constant moves to the right side.
    const e = 2 + (i % 5);
    const first = `|${linear(m, -b)}| = ${num([-e, 0, e][counts[0]])}`;
    const second = `|x + ${b}| + ${s + e} = ${s + e + [-e, 0, e][counts[1]]}`;
    const [h, d] = [-3 + (i % 8), 3 + ((i * 5) % 8)];
    return q(
      `Find how many solutions each equation has. Then solve equation 3.\nEquation 1: ${first}\nEquation 2: ${second}\nEquation 3: ${bars(h || 9)} − ${s} = ${num(d - s)}`,
      [
        ["Number of solutions of equation 1", counts[0]],
        ["Number of solutions of equation 2", counts[1]],
        ["Smaller solution of equation 3", (h || 9) - d],
        ["Larger solution of equation 3", (h || 9) + d],
      ],
      "Get the absolute value alone on one side first. Then look at the sign of the other side.",
    );
  },
  (i) => {
    const [k, h, d, c] = [2 + (i % 4), 4 - ((i * 5) % 11) || 6, 2 + ((i * 3) % 7), 3 + (i % 8)];
    const minus = i % 3 === 2;
    // Every third equation is c − k|x − h| = right.
    const left = minus ? `${c} − ${k}${bars(h)}` : `${k}${bars(h)} ${i % 3 ? "+" : "−"} ${c}`;
    const right = minus ? c - k * d : k * d + (i % 3 ? c : -c);
    return q(
      `Solve ${left} = ${num(right)}.`,
      [
        [`Value of ${bars(h)}`, d],
        ["Smaller solution", h - d],
        ["Larger solution", h + d],
      ],
      "Undo the operations outside the bars first. Then write two equations.",
    );
  },
  (i) => {
    const [top, bottom] = at<Fraction>(
      [
        [3, 4],
        [1, 2],
        [2, 3],
        [2, 5],
        [1, 3],
        [5, 2],
      ],
      i,
    );
    const [s, t] = [(i % 2 ? -1 : 1) * (1 + (i % 4)), 2 + ((i * 3) % 5) + Math.floor(i / 6)];
    return q(
      `Solve |(${top}/${bottom})x${plus(-top * s)}| = ${top * t}.`,
      [
        ["Smaller solution", bottom * (s - t)],
        ["Larger solution", bottom * (s + t)],
      ],
      "Write one equation for the positive case and one for the negative case. Multiply by the reciprocal of the fraction at the end.",
    );
  },
  (i) => {
    const m = [2, 5, 4][i % 3];
    const b = 3 + ((i * 5) % 9);
    const c =
      4 +
      ((i * 7) % 11) +
      (i % 3 === 0 && (3 + ((i * 5) % 9) + 4 + ((i * 7) % 11)) % 2 === 0 ? 1 : 0);
    // |b − mx| = c. The solutions are (b − c)/m and (b + c)/m.
    return q(
      `Solve ${c} = |${b} − ${m}x|. The solutions can be decimals or fractions. ${FRACTION}`,
      [
        ["Smaller solution", (b - c) / m],
        ["Larger solution", (b + c) / m],
      ],
      "The expression between the bars has two possible values. Write one equation for each value. Take care when the coefficient of x is negative.",
    );
  },
);

// ---------- 22: proportions in situations ----------

const proportions = rotate(
  (i) => {
    const v = Math.floor(i / 3);
    if (i % 3 === 0) {
      const [percent, whole] = at<Point>(
        [
          [45, 40],
          [35, 60],
          [24, 75],
          [65, 80],
        ],
        v,
      );
      const part = (percent * whole) / 100;
      return q(
        `In a music club, ${part} students play the guitar. This is ${percent}% of the club.`,
        [
          ["Number of students in the club", whole],
          ["Number of students in the club who do not play the guitar", whole - part],
        ],
        "Compare the part with the whole. This ratio is equal to the percent divided by 100.",
      );
    }
    if (i % 3 === 1) {
      const [percent, whole] = at<Point>(
        [
          [35, 480],
          [12, 650],
          [85, 340],
          [28, 225],
        ],
        v,
      );
      const part = (percent * whole) / 100;
      return q(
        `A school has ${whole} students. ${percent}% of the students come by bus.`,
        [
          ["Number of students who come by bus", part],
          ["Number of students who do not come by bus", whole - part],
        ],
        "Write a proportion with the percent divided by 100 on one side.",
      );
    }
    const [made, shots, next] = at(
      [
        [18, 24, 60],
        [21, 35, 50],
        [27, 60, 80],
        [34, 40, 100],
      ],
      v,
    );
    return q(
      `A player makes ${made} of ${shots} shots. The player continues at the same rate and takes ${next} more shots.`,
      [
        ["Percent of the shots that the player makes", (100 * made) / shots],
        [`Expected number of successful shots in the next ${next} shots`, (next * made) / shots],
      ],
      "Write the ratio of successful shots to all shots. Then make an equal ratio for each question.",
    );
  },
  (i) => {
    const map = 2 + (i % 4);
    const real = [5, 7, 9, 15, 25, 12][i % 6] * (map % 2 ? map : 1);
    const [x, y] = [map * 2 + 1 + (i % 3), 3 + ((i * 5) % 7) + 0.5];
    const [name, drawn, unit] = at(
      [
        ["building plan", "hallway", "meters"],
        ["road map", "road", "kilometers"],
        ["model train plan", "wagon", "feet"],
        ["park map", "path", "yards"],
      ],
      i,
    );
    const longer = round((y * real) / map, 4);
    const second = at(["kitchen wall", "river", "track", "fence"], i);
    return q(
      `On a ${name}, ${map} centimeters show ${real} ${unit}. A ${drawn} is ${x} centimeters long on the ${name}. The real ${second} is ${longer} ${unit} long.`,
      [
        [`Real length of the ${drawn}, in ${unit} (exact)`, round((x * real) / map, 4)],
        [`Length of the ${second} on the ${name}, in centimeters`, y],
      ],
      "Put the lengths from the plan or map in the numerators. Put the real lengths in the denominators. Keep the same order on both sides.",
    );
  },
  (i) => {
    const v = Math.floor(i / 3);
    const [text, [first, x], [second, y]] = [
      () => {
        const [gallons, hours, long, tank] = at(
          [
            [5, 4, 10, 30],
            [6, 5, 8, 21],
            [9, 4, 7, 45],
            [3, 2, 11, 24],
          ],
          v,
        );
        return [
          `A machine uses ${gallons} gallons of fuel in ${hours} hours. It uses fuel at a constant rate. Its tank holds ${tank} gallons.`,
          [`Fuel for ${long} hours, in gallons (exact)`, (gallons * long) / hours],
          ["Time to use a full tank, in hours", (tank * hours) / gallons],
        ];
      },
      () => {
        const [packs, cost, more, money] = at(
          [
            [3, 5.4, 10, 27],
            [4, 9, 14, 54],
            [6, 7.5, 16, 45],
            [5, 13, 8, 65],
          ],
          v,
        );
        return [
          `A store sells ${packs} packs of paper for ${usd(cost)}. The price for each pack is always the same.`,
          [`Cost of ${more} packs, in dollars`, round((more * cost) / packs)],
          [`Number of packs for ${usd(money)}`, round((money * packs) / cost)],
        ];
      },
      () => {
        const [dollars, euros, buy, back] = at(
          [
            [25, 23, 150, 184],
            [20, 17, 130, 68],
            [50, 44, 175, 110],
            [10, 9, 85, 63],
          ],
          v,
        );
        return [
          `A bank gives ${euros} euros for $${dollars}. It uses the same rate for all amounts in both directions.`,
          [`Euros for $${buy}`, round((buy * euros) / dollars)],
          [`Dollars for ${back} euros`, round((back * dollars) / euros)],
        ];
      },
    ][i % 3]() as [string, [string, number], [string, number]];
    return q(
      text,
      [
        [first, x],
        [second, y],
      ],
      "Write two equal ratios with the same units in the same positions. Then use cross products.",
    );
  },
  (i) => {
    const v = Math.floor(i / 3);
    if (i % 3 === 0) {
      const [percent, water] = at<Point>(
        [
          [20, 600],
          [25, 450],
          [12, 1100],
          [40, 90],
        ],
        v,
      );
      const acid = (percent * water) / (100 - percent);
      return q(
        `A chemist mixes pure acid and ${water} milliliters of water. The mixture must be ${percent}% acid and ${100 - percent}% water.`,
        [
          ["Volume of the mixture, in milliliters", acid + water],
          ["Acid in the mixture, in milliliters", acid],
        ],
        "Compare the water with the full mixture. This ratio is equal to the percent of water divided by 100.",
      );
    }
    if (i % 3 === 1) {
      const [pounds, percent] = at<Point>(
        [
          [8, 25],
          [9, 45],
          [14, 35],
          [12, 16],
        ],
        v,
      );
      const total = (100 * pounds) / percent;
      return q(
        `A coffee blend has two types of beans. ${pounds} pounds of the blend are dark beans. This is ${percent}% of the blend. The other beans are light beans.`,
        [
          ["Mass of the full blend, in pounds", total],
          ["Mass of the light beans, in pounds", total - pounds],
        ],
        "Compare the dark beans with the full blend. This ratio is equal to the percent divided by 100.",
      );
    }
    const [x, y, total] = at(
      [
        [2, 5, 63],
        [3, 4, 56],
        [3, 7, 45],
        [5, 6, 88],
      ],
      v,
    );
    return q(
      `A painter mixes ${x} parts of blue paint with ${y} parts of white paint. The painter needs ${total} liters of the mixture.`,
      [
        ["Blue paint, in liters", (x * total) / (x + y)],
        ["White paint, in liters", (y * total) / (x + y)],
      ],
      "Find the number of parts in the full mixture. Then compare one color with the full mixture.",
    );
  },
  (i) => {
    const [food, first, second] = at(
      [
        ["soup", "carrots", "beans"],
        ["bread", "flour", "water"],
        ["salad", "rice", "corn"],
      ],
      i,
    );
    const serves = [4, 6, 8, 5][i % 4];
    const [one, two] = [serves * (30 + 5 * (i % 5)), serves * (12.5 + 2.5 * ((i * 3) % 7))];
    const people = serves + 3 + ((i * 5) % 9);
    const group = serves * 2 + 1 + (i % 4);
    return q(
      `A recipe for ${serves} people uses ${num(one)} grams of ${first} and ${num(two)} grams of ${second}. A cook makes the same ${food} for more people.`,
      [
        [`Grams of ${first} for ${people} people`, (one * people) / serves],
        [`Number of people if the cook uses ${(two * group) / serves} grams of ${second}`, group],
      ],
      "Compare grams with people. The ratio for the recipe is equal to the ratio for the larger group.",
    );
  },
);

// ---------- 33: standard form ----------

/** A, B and C for Ax + By = C with integers, no common factor and A > 0. */
const standard = (x: number, y: number, c: number): Field[] => {
  const g = gcd(gcd(x, y), c) * Math.sign(x);
  return [
    ["A", x / g],
    ["B", y / g],
    ["C", c / g],
  ];
};
const STANDARD =
  "Write it in standard form Ax + By = C. Use integers with no common factor except 1. A must be positive.";
const slopes: Fraction[] = [
  [-3, 2],
  [2, 3],
  [5, 4],
  [-1, 2],
  [3, 5],
  [-4, 3],
  [4, 1],
  [-5, 6],
  [-2, 1],
  [7, 2],
  [-3, 4],
  [1, 3],
  [-2, 5],
  [6, 1],
  [5, 3],
];

const standardForm = rotate(
  (i) => {
    const [top, bottom] = at(slopes, i * 2 + 1);
    const b = (i % 2 ? -1 : 1) * (2 + ((i * 5) % 9));
    const half = i % 3 === 2 && bottom % 2 === 1;
    const [t, u] = half ? [2 * b + 1, 2] : [b, 1];
    return q(
      `A line has the equation y = ${factor([top, bottom])}x ${t < 0 ? "−" : "+"} ${ratio(Math.abs(t), u)}. ${STANDARD}`,
      // Multiply by bottom·u. Then −top·u·x + bottom·u·y = t·bottom.
      standard(-top * u, bottom * u, t * bottom),
      "Multiply each term by a number that removes all fractions. Then move the x-term to the left side.",
    );
  },
  (i) => {
    const [top, bottom] = at(slopes, i);
    const [x0, y0] = [
      (i % 3 === 0 ? -1 : 1) * (1 + ((i * 4) % 7)),
      (i % 2 ? 1 : -1) * (2 + ((i * 3) % 8)),
    ];
    return q(
      `A line has the equation y${plus(-y0)} = ${factor([top, bottom])}(x${plus(-x0)}). ${STANDARD}`,
      standard(-top, bottom, y0 * bottom - top * x0),
      "Remove the fraction first, if there is one. Then remove the parentheses. Put the x-term and the y-term on the left side.",
    );
  },
  (i) => {
    const [thing, input] = at(
      [
        ["cable", "meters of cable"],
        ["taxi trip", "kilometers"],
        ["phone plan", "gigabytes"],
        ["print order", "posters"],
        ["bike rental", "hours"],
      ],
      i,
    );
    const m = round([1.5, 0.75, 2.4, 0.6, 3.25][i % 5] + (i > 4 ? 2 : 0) + (i > 9 ? 2 : 0));
    const b = [4, 2.5, 12, 7, 9.5][(i + Math.floor(i / 5)) % 5];
    return q(
      `The cost y of a ${thing}, in dollars, is y = ${m}x + ${b} for x ${input}. ${STANDARD}`,
      standard(-round(m * 100), 100, round(b * 100)),
      "Multiply each term by a number that changes the decimals into integers. Then put the two variables on one side.",
    );
  },
  (i) => {
    const [m, h, k, d] = [
      (i % 2 ? -1 : 1) * (2 + (i % 5)),
      1 + ((i * 3) % 5),
      2 + ((i * 7) % 6),
      (i % 3 ? 1 : -1) * (3 + ((i * 5) % 11)),
    ];
    // m(x − h) = ky + d or ky = d − m(x + h)
    return i % 2
      ? q(
          `A linear function has the equation ${k}y${plus(d)} = ${num(m)}(x + ${h}). ${STANDARD}`,
          standard(m, -k, d - m * h),
          "Remove the parentheses. Move each term with a variable to the left side and each number to the right side.",
        )
      : q(
          `A linear function has the equation ${m}(x − ${h}) = ${k}y${plus(d)}. ${STANDARD}`,
          standard(m, -k, d + m * h),
          "Remove the parentheses. Move each term with a variable to the left side and each number to the right side.",
        );
  },
);

// ---------- 37: solve equations by graphing ----------

/** [slope 1, slope 2, x of the common point, y of the common point] */
const crossings: [number, number, number, number][] = [
  [2, -1, 4, 3],
  [1, 0, 3, 5],
  [-2, 1, 2, -1],
  [3, 1, 1, 2],
  [-1, 2, -2, 1],
  [2, 0, -3, -4],
  [-3, -1, -1, 4],
  [1, -2, 3, -2],
  [0, -1, 5, 2],
  [-2, 2, 1, 3],
  [1, 3, -2, -3],
  [-1, 0, -4, 4],
];
/** The two solutions, and the slope of the line that has the two common points. */
const roots: [number, number, number][] = [
  [2, 4, 1],
  [-3, 2, 0],
  [-1, 3, -1],
  [-2, 1, 1],
  [0, 3, 0],
  [-1, 4, 0],
  [-3, -1, -1],
  [-3, 1, 0],
  [1, 3, 0],
  [-2, 2, 1],
  [-4, -1, 0],
  [2, 5, -1],
  [-4, -2, 1],
  [-2, 0, 0],
  [0, 2, 2],
  [-1, 2, 0],
  [1, 4, -1],
  [1, 5, 0],
  [-3, 0, 1],
  [0, 4, 0],
];
type Rule = (x: number) => number;
/** At most 10 units on each axis give one grid line for each unit. */
const fits = (f: Rule, g: Rule, start: number, stop: number) => {
  const ys = [0, 1, ...[f, g].flatMap((h) => samples(start, stop, 60, h).map(([, y]) => y))];
  const width = Math.max(0, stop) - Math.min(0, start);
  return width <= 10 && Math.ceil(Math.max(...ys)) - Math.floor(Math.min(...ys)) <= 10;
};
const MARGINS = [2, 1.5, 1, 0.5];
/**
 * The solid graph of f and the dashed graph of g around the inputs from low to high.
 * The description gives points between grid lines, so it does not state an answer.
 */
const graphPair = (f: Rule, g: Rule, low: number, high: number, fx: number[], gx: number[]) => {
  const margin = MARGINS.find((d) => fits(f, g, low - d, high + d))!;
  const [start, stop] = [low - margin, high + margin];
  const through = (h: Rule, xs: number[]) => xs.map((x) => pt([x, h(x)])).join(", ");
  return {
    kind: "curve",
    points: samples(start, stop, 60, f),
    comparison: samples(start, stop, 1, g),
    description: `The solid graph is the graph of f. It goes through these points: ${through(f, fx)}. The dashed graph is the graph of g. It goes through these points: ${through(g, gx)}.`,
  } satisfies Chart;
};
const linearModels: {
  name: string;
  x: string;
  text: string;
  input: string;
  one: string;
  /** The start value, the zero and the last input. The zero and one more point are on grid lines. */
  lines: [start: number, zero: number, end: number][];
  meaning: string[];
}[] = [
  {
    name: "B",
    x: "t",
    text: "is the battery level of a phone, in percent, after t hours",
    input: "hours",
    one: "hour",
    lines: [
      [100, 20, 20],
      [72, 12, 12],
      [50, 10, 10],
      [80, 16, 16],
      [90, 20, 20],
      [45, 18, 18],
      [60, 12, 12],
      [100, 10, 10],
      [72, 18, 18],
      [45, 12, 12],
      [80, 20, 20],
      [36, 18, 18],
    ],
    meaning: ["The battery is empty", "The battery is full", "The battery starts to lose power"],
  },
  {
    name: "F",
    x: "t",
    text: "is the money of a class, in dollars, after t hours of a sale. A negative value is a debt",
    input: "hours",
    one: "hour",
    lines: [
      [-150, 6, 10],
      [-60, 3, 10],
      [-100, 4, 10],
      [-140, 7, 10],
      [-80, 8, 10],
      [-50, 5, 10],
      [-120, 6, 10],
      [-60, 6, 10],
      [-100, 5, 10],
      [-80, 4, 10],
      [-40, 4, 10],
      [-150, 3, 10],
    ],
    meaning: [
      "The class has no debt and no money",
      "The sale starts",
      "The class has the largest debt",
    ],
  },
  {
    name: "H",
    x: "t",
    text: "is the height of a climber above the ground, in meters, after t minutes",
    input: "minutes",
    one: "minute",
    lines: [
      [100, 40, 40],
      [200, 50, 50],
      [150, 30, 30],
      [120, 24, 24],
      [180, 40, 40],
      [100, 50, 50],
      [120, 30, 30],
      [200, 40, 40],
      [250, 50, 50],
      [90, 30, 30],
      [160, 32, 32],
      [140, 20, 20],
    ],
    meaning: [
      "The climber is on the ground",
      "The climber starts to move",
      "The climber is at the highest point",
    ],
  },
  {
    name: "D",
    x: "t",
    text: "is the elevation of a hiker who climbs out of a deep valley, in meters, after t minutes. Sea level is 0",
    input: "minutes",
    one: "minute",
    lines: [
      [-120, 24, 40],
      [-150, 30, 50],
      [-140, 28, 40],
      [-160, 16, 20],
      [-120, 18, 30],
      [-140, 35, 50],
      [-60, 12, 20],
      [-180, 36, 40],
      [-70, 28, 40],
      [-160, 24, 30],
      [-80, 32, 40],
      [-90, 18, 20],
    ],
    meaning: [
      "The hiker is at sea level",
      "The hiker is at the lowest point",
      "The hiker starts to climb",
    ],
  },
  {
    name: "R",
    x: "g",
    text: "is the ribbon that is left, in meters, after g gift bags",
    input: "gift bags",
    one: "gift bag",
    lines: [
      [20, 40, 40],
      [24, 32, 32],
      [18, 36, 36],
      [27, 18, 18],
      [30, 50, 50],
      [27, 36, 36],
      [16, 32, 32],
      [40, 50, 50],
      [36, 27, 27],
      [50, 20, 20],
      [32, 24, 24],
      [45, 36, 36],
    ],
    meaning: [
      "No ribbon is left",
      "The ribbon has its full length",
      "Each bag has 1 meter of ribbon",
    ],
  },
];

/** The distance between two grid lines of the diagram. */
const gridStep = (range: number) => Math.max(1, Math.ceil(range / 10));
const zeroFromGraph = (i: number) => {
  const f = at(linearModels, i);
  const v = Math.floor(i / linearModels.length);
  const [start, zero, end] = at(f.lines, v);
  const falls = start > 0;
  const height = (x: number) => round((start * (zero - x)) / zero, 5);
  const [dx, dy] = [gridStep(end), gridStep(Math.abs(height(end) - start))];
  const inputs = Array.from({ length: Math.floor(end / dx) }, (_, j) => (j + 1) * dx);
  const input = at(
    inputs.filter((x) => x !== zero && height(x) % dy === 0),
    3 * v + 1,
  );
  // The text alternative gives the line, but it does not give an answer.
  const other = inputs.find((x) => x !== zero && x !== input)!;
  const times = [`Before ${f.one} z`, `After ${f.one} z`, `Only at ${f.one} z`, "Never"];
  return q(
    `${f.name}(${f.x}) ${f.text}. The line is the graph of the function. Read its zero z on the graph. Then use the graph to explain the function.`,
    [
      [`Zero z, in ${f.input}`, zero],
      [`Value of ${f.x} for which ${f.name}(${f.x}) = ${num(height(input))}`, input],
      pick("What happens at the zero?", f.meaning[0], turn(f.meaning, v)),
      pick(`When is ${f.name} positive in this model?`, times[falls ? 0 : 1], times),
    ],
    "The zero is the input for which the output is 0. On the graph, look at the horizontal axis. For another output, find its height on the vertical axis. Then find the point of the line at this height.",
    {
      kind: "curve",
      points: samples(0, end, 1, height),
      description: `A line that starts at ${pt([0, start])} and goes through ${pt([other, height(other)])}. It ${falls ? "ends on" : "crosses"} the horizontal axis.`,
    },
  );
};

const SOLUTIONS = ["No solution", "One solution", "Two solutions"];
const CONTINUE = "The graphs continue in the same way outside the diagram.";
const solveByGraphing = rotate(
  (i) => {
    const [m1, m2, x0, y0] = at(crossings, i);
    const height = y0 + Math.floor(i / crossings.length);
    const xs = [x0 - 1.5, x0 + 0.5];
    return q(
      "The solid line is the graph of f. The dashed line is the graph of g. Use the graphs to solve the equation f(x) = g(x). The answers are integers.",
      [
        ["Solution x", x0],
        ["Value of f(x) and g(x) for this x", height],
      ],
      "Find the point that is on both lines. Decide which coordinate is the solution of the equation.",
      graphPair(
        (x) => m1 * (x - x0) + height,
        (x) => m2 * (x - x0) + height,
        x0,
        x0,
        xs,
        xs,
      ),
    );
  },
  (i) => {
    const [r1, r2, m] = at(roots, i);
    const a = Math.floor(i / 2) % 2 ? -1 : 1;
    const middle = (r1 + r2) / 2;
    const c = at([1, -1, 2, 0], i) + a;
    const g = (x: number) => m * (x - Math.round(middle)) + c;
    return q(
      "The solid curve is the graph of the quadratic function f. The dashed line is the graph of g. Use the graphs to solve the equation f(x) = g(x). The answers are integers.",
      [
        ["Smaller solution", r1],
        ["Larger solution", r2],
        ["Value of f(x) and g(x) for the larger solution", g(r2)],
      ],
      "The two graphs have two common points. Read the x-coordinate of each one.",
      graphPair(
        (x) => a * (x - r1) * (x - r2) + g(x),
        g,
        r1,
        r2,
        [r1 - 0.5, r1 + 0.5, r2 + 0.5],
        [r1 - 0.5, r1 + 0.5],
      ),
    );
  },
  (i) => {
    const j = Math.floor(i / 3);
    const lines = (m1: number, m2: number, x0: number, y0: number, up: number) => {
      const f = (x: number) => m1 * (x - x0) + y0;
      const g = (x: number) => m2 * (x - x0) + y0 + up;
      const [p, r] = j % 2 ? [x0 - 1, x0 + 1] : [x0 + 1, x0 - 1];
      const xs = [x0 - 0.5, x0 + 0.5];
      return q(
        `The solid line is the graph of f. The dashed line is the graph of g. ${CONTINUE} Use the graphs to solve three equations. The answers are integers.`,
        [
          pick("Number of solutions of f(x) = g(x)", SOLUTIONS[m1 === m2 ? 0 : 1], SOLUTIONS),
          [`Solution of f(x) = ${num(f(p))}`, p],
          [`Solution of g(x) = ${num(g(r))}`, r],
        ],
        "Count the points that are on both graphs. For the other equations, start at the given height. Find the point of the line at this height.",
        graphPair(f, g, x0, x0, xs, xs),
      );
    };
    // On a horizontal line, each input is a solution.
    const sloped = crossings.filter(([one, two]) => one && two);
    const [m1, m2, x0, y0] = at(sloped, 3 * j);
    if (i % 3 === 0) return lines(m1, m1, x0, y0, y0 > 0 ? -3 : 3);
    if (i % 3 === 1) return lines(m2, m1, x0, y0, 0);
    const [h, k, a] = at(
      [
        [1, -1, 1],
        [-2, 2, -1],
        [2, 2, 1],
        [-1, 3, -1],
        [3, -2, 1],
        [-3, 1, -1],
      ],
      j,
    );
    const g = () => k + a * [-2, 0, 1][j % 3];
    return q(
      `The solid curve is the graph of the quadratic function f. The dashed line is the graph of g. ${CONTINUE} Use the graphs to solve two equations. The answers are integers.`,
      [
        pick("Number of solutions of f(x) = g(x)", SOLUTIONS[j % 3], SOLUTIONS),
        [`Smaller solution of f(x) = ${num(k + 4 * a)}`, h - 2],
        [`Larger solution of f(x) = ${num(k + 4 * a)}`, h + 2],
      ],
      "Count the points that are on both graphs. For the other equation, start at the given height. Find the two points of the curve at this height.",
      graphPair(
        (x) => a * (x - h) ** 2 + k,
        g,
        h - 2,
        h + 2,
        [h - 0.5, h + 0.5, h + 1.5],
        [h - 0.5, h + 0.5],
      ),
    );
  },
);

// ---------- 41: compare functions, revenue, cost and profit ----------

/** [start of the graph, change each week, last week, start of the description, change each week] */
const savings: [number, number, number, number, number][] = [
  [20, 10, 8, 50, 5],
  [10, 15, 6, 40, 5],
  [40, 15, 4, 70, 5],
  [100, -10, 6, 20, 10],
  [20, 20, 4, 65, 5],
  [100, -15, 6, 25, 10],
  [10, 10, 9, 60, 0],
  [100, -5, 8, 55, 10],
  [30, 10, 7, 45, 5],
  [100, -20, 5, 10, 10],
  [0, 20, 5, 60, 0],
  [40, 10, 6, 65, 5],
  [100, -10, 9, 35, 3],
  [50, 5, 10, 14, 14],
  [30, 14, 5, 60, 4],
];
/** [start, lowest value, its time, last value, last time] of the graph, then start and change of the line. */
const users: [number, number, number, number, number, number, number][] = [
  [10, 2, 4, 10, 8, 1, 1],
  [10, 4, 3, 8, 7, 2, 2],
  [20, 8, 6, 14, 9, 5, 3],
  [10, 1, 3, 9, 7, 2, 1],
  [20, 4, 4, 18, 8, 8, 2],
  [10, 2, 8, 5, 10, 1, 2],
  [20, 10, 5, 16, 8, 2, 4],
  [10, 3, 7, 9, 10, 4, 0],
  [20, 6, 7, 12, 10, 4, 2],
  [10, 5, 5, 8, 8, 7, 0],
  [20, 2, 6, 14, 9, 4, 1],
  [10, 0, 5, 10, 8, 4, 0],
  [20, 8, 4, 16, 7, 11, 0],
  [10, 4, 2, 9, 8, 5, 2],
  [20, 10, 5, 18, 8, 8, 1],
];
/** [price, fixed cost, cost of one item]. The graph shows 0 to 10 items. */
const sales: [number, number, number][] = [
  [10, 40, 2],
  [20, 60, 10],
  [50, 100, 25],
  [10, 30, 5],
  [20, 80, 4],
  [50, 150, 20],
  [10, 20, 5],
  [20, 40, 10],
  [50, 200, 25],
  [10, 40, 5],
  [20, 100, 0],
  [50, 150, 25],
  [10, 60, 4],
  [20, 60, 8],
  [50, 100, 0],
];

/** [profit for one item, fixed cost] of shop A, then of shop B. The graph shows 0 to 10 items. */
const profits: [number, number, number, number][] = [
  [30, 210, 25, 170],
  [5, 30, 15, 110],
  [10, 30, 5, 5],
  [8, 40, 12, 52],
  [25, 125, 10, 5],
  [8, 32, 10, 48],
  [12, 84, 10, 74],
  [12, 36, 25, 101],
  [12, 72, 5, 44],
  [8, 16, 12, 40],
  [25, 150, 12, 98],
  [5, 35, 8, 44],
  [10, 40, 5, 10],
  [10, 50, 25, 110],
  [30, 60, 25, 20],
];

const compareFunctions = rotate(
  (i) => {
    const thing = at(["bicycles", "lamps", "chairs", "shirts"], i);
    const [m, fixed, margin, start] = at(profits, i);
    const n = 9 + (i % 2);
    const same = (fixed - start) / (m - margin);
    const [a, b] = [m * n - fixed, margin * n - start];
    return q(
      `The graph shows the profit of shop A, in dollars, for x ${thing}. The profit of shop B for x ${thing} is P(x) = ${linear(margin, -start)}, in dollars. A negative profit is a loss. Compare the two functions.`,
      [
        ["Profit of shop A for 0 items, in dollars", -fixed],
        ["Break-even point of shop A, in items", fixed / m],
        ["Number of items for which the two profits are equal", same],
        ["Profit of each shop for this number of items, in dollars", m * same - fixed],
        pick(
          `Shop with more profit for ${n} items`,
          a > b ? "Shop A" : a < b ? "Shop B" : "The profits are equal",
          ["Shop A", "Shop B", "The profits are equal"],
        ),
      ],
      "At the break-even point, the profit is 0 and the graph crosses the horizontal axis. For equal profits, draw the graph for shop B on the same axes and find the common point.",
      {
        kind: "curve",
        points: samples(0, 10, 10, (x) => m * x - fixed),
        description: `A line for the profit of shop A. It goes from (0, ${num(-fixed)}) to (10, ${num(10 * m - fixed)}).`,
      },
    );
  },
  (i) => {
    const [s, m, last, start, change] = at(savings, i);
    const week = (start - s) / (m - change);
    const [ada, ben] = at(
      [
        ["Ada", "Ben"],
        ["Mia", "Luis"],
        ["Zoe", "Sam"],
      ],
      i,
    );
    // The question alternates between a week before the common point and the last week.
    const leads = (w: number) => start + change * w > s + m * w;
    const check = [1, last].find((w) => leads(w) === (i % 2 === 0)) ?? last;
    return q(
      `The graph shows the money of ${ben}, in dollars, after x weeks. ${ada} has $${start} at the start and ${change === 0 ? "does not save or spend money" : `saves $${change} each week`}. Draw the graph for ${ada} on the same axes. Compare the two functions.`,
      [
        [`Money of ${ben} at the start, in dollars`, s],
        ["Week when they have the same amount", week],
        ["Amount of each person in that week, in dollars", s + m * week],
        pick(`Who has more money in week ${check}?`, leads(check) ? ada : ben, [
          ada,
          ben,
          "The amounts are equal",
        ]),
      ],
      `Read the start on the vertical axis. Find some points for ${ada}. The two graphs meet at a point with the same input and the same output.`,
      {
        kind: "curve",
        points: samples(0, last, last, (w) => s + m * w),
        description: `A line for the money of ${ben}. It goes from (0, ${s}) to (${last}, ${s + m * last}).`,
      },
    );
  },
  (i) => {
    const [top, low, tLow, end, last, s, m] = at(users, i);
    const slope = (low - top) / tLow;
    const meet = (top - s) / (m - slope);
    const line = s + m * last;
    const thing = at(["visitors to a museum", "users of a web page", "riders of a bus line"], i);
    return q(
      `The graph shows the number of ${thing}, in thousands, in year x for city A. In city B, the number is ${s} thousand in year 0. ${m === 0 ? "It does not change." : `It increases by ${m} thousand each year.`} Compare the two functions from year 0 to year ${last}.`,
      [
        ["Number in city A in year 0, in thousands", top],
        ["First year when the two cities have the same number", meet],
        [`Number in city B in year ${last}, in thousands`, line],
        pick(
          `City with the larger number in year ${last}`,
          line > end ? "City B" : line < end ? "City A" : "The numbers are equal",
          ["City A", "City B", "The numbers are equal"],
        ),
      ],
      "Draw the graph for city B on the same axes. Start at its value for year 0. Then look for the first common point.",
      {
        kind: "curve",
        points: [
          [0, top],
          [tLow, low],
          [last, end],
        ],
        description: `Two straight segments join (0, ${top}), (${tLow}, ${low}) and (${last}, ${end}) in this order.`,
      },
    );
  },
  (i) => {
    const [price, fixed, cost] = at(sales, i);
    const even = fixed / (price - cost);
    const n = [even - 2, even, even + 2][i % 3];
    const thing = at(["model boats", "clay pots", "bags", "toy robots"], i);
    return q(
      `A small shop makes ${thing}. The solid line shows the revenue in dollars for x ${thing}. The dashed line shows the cost in dollars. Use the graphs.`,
      [
        ["Fixed cost, in dollars", fixed],
        ["Number of items at the break-even point", even],
        ["Revenue at the break-even point, in dollars", price * even],
        pick(`Result for ${n} items`, ["Loss", "No profit and no loss", "Profit"][i % 3], [
          "Profit",
          "Loss",
          "No profit and no loss",
        ]),
      ],
      "The fixed cost is the cost for 0 items. At the break-even point, the revenue is equal to the cost.",
      {
        kind: "curve",
        points: samples(0, 10, 10, (x) => price * x),
        comparison: samples(0, 10, 10, (x) => fixed + cost * x),
        description: `The solid revenue line goes from (0, 0) to (10, ${10 * price}). The dashed cost line goes from (0, ${fixed}) to (10, ${fixed + 10 * cost}).`,
      },
    );
  },
);

// ---------- 48: rate of change and slope ----------

const SLOPE_KINDS = ["Positive", "Negative", "Zero", "Undefined"];
const slopePart = (seed: number): [string, Field[]] => {
  const run = 2 + ((seed * 3) % 7);
  const rise = (seed % 2 ? 1 : -1) * (1 + ((seed * 5) % 11));
  const [x, y] = [-7 + ((seed * 4) % 9), -6 + ((seed * 7) % 13)];
  const first: Point = [x, y];
  const second: Point = [x + run, y + rise];
  const [p, r] = seed % 3 ? [first, second] : [second, first];
  const kind = (seed + Math.floor(seed / 4)) % 4;
  const [u, v] = [2 + (seed % 6), -8 + ((seed * 3) % 6)];
  const other: Point = [
    [u + 4, v + 9],
    [u + 5, v - 3],
    [u - 7, v],
    [u, v + 11],
  ][kind] as Point;
  return [
    `Part 1. Line j goes through ${pt(p)} and ${pt(r)}. Line k goes through ${pt([u, v])} and ${pt(other)}. ${FRACTION}`,
    [["Slope of line j", rise / run], pick("Slope of line k", SLOPE_KINDS[kind], SLOPE_KINDS)],
  ];
};
/** Lines whose start and end are on grid lines: [start, change for each unit, last input]. */
const readableLines: [number, number, number][] = [
  [20, 10, 8],
  [100, -15, 4],
  [10, 5, 8],
  [50, -5, 6],
  [40, 30, 2],
  [100, -20, 5],
  [0, 2.5, 8],
  [20, -1.5, 8],
  [60, 20, 7],
  [200, -20, 7],
  [8, 2, 6],
  [100, -12.5, 8],
  [5, 7.5, 6],
  [10, -0.75, 8],
  [40, 20, 8],
  [500, -50, 6],
  [30, 10, 7],
  [100, -10, 9],
  [0, 12.5, 8],
  [20, -2, 5],
];

const slopeAndRate = rotate(
  (i) => {
    const [text, fields] = slopePart(i * 3);
    const [thing, unit, time] = at(
      [
        ["A printer has printed", "pages", "minutes"],
        ["A truck has used", "liters of fuel", "hours"],
        ["A plant has a height of", "centimeters", "weeks"],
        ["A tank contains", "liters", "minutes"],
      ],
      i,
    );
    const rate =
      i % 4 === 3 ? -(3 + (i % 5)) : [7, 4.5, 1.5, 0][i % 4] + (i > 7 ? 2 : 0) + (i > 15 ? 2 : 0);
    const times = [2, 5 + (i % 2), 9 + ((i * 3) % 5)];
    const start = i % 4 === 3 ? 140 + i : 6 + ((i * 5) % 17);
    const values = times.map((t) => start + rate * (t - 2));
    return q(
      `${text}\nPart 2. ${thing} ${values
        .map((v, k) => `${v} ${unit} after ${times[k]} ${time}`)
        .join(", ")
        .replace(/, (?=[^,]*$)/, " and ")}.`,
      [...fields, [`Part 2: rate of change, in ${unit} for each ${time.slice(0, -1)}`, rate]],
      "Divide the change in the vertical direction by the change in the horizontal direction. In part 2, divide the change in the quantity by the change in time.",
    );
  },
  (i) => {
    const [text, fields] = slopePart(i * 3 + 1);
    const [start, rate, last] = at(readableLines, i);
    const [quantity, unit, time] = at(
      [
        ["the distance of a drone from its base", "meters", "seconds"],
        ["the volume of water in a barrel", "liters", "minutes"],
        ["the length of a queue", "meters", "hours"],
        ["the money of a club", "dollars", "weeks"],
      ],
      i,
    );
    return q(
      `${text}\nPart 2. The graph shows ${quantity}, in ${unit}. The horizontal axis shows the time in ${time}. Find the rate of change.`,
      [...fields, [`Part 2: rate of change, in ${unit} for each ${time.slice(0, -1)}`, rate]],
      "Use two points for each line. In part 2, read the start and the end of the graph on the axes. A decrease gives a negative rate.",
      {
        kind: "curve",
        points: samples(0, last, last, (x) => start + rate * x),
        description: `A line from (0, ${start}) to (${last}, ${start + rate * last}).`,
      },
    );
  },
  (i) => {
    const [text, fields] = slopePart(i * 3 + 2);
    const [quantity, unit] = at(
      [
        ["The number of members of a band", "members"],
        ["The population of a village", "people"],
        ["The yearly coal export of a country", "million tons"],
        ["The number of trees in a park", "trees"],
      ],
      i,
    );
    const years = 4 + ((i * 3) % 7);
    const rate = (i % 3 ? 1 : -1) * (6 + ((i * 7) % 19)) + (i % 4 === 2 ? 0.5 : 0);
    const [from, value] = [2001 + ((i * 2) % 11), 320 + 14 * (i % 9)];
    return q(
      `${text}\nPart 2. ${quantity} was ${value}${i % 4 === 2 ? " million tons" : ""} in ${from}. It was ${num(value + rate * years)}${i % 4 === 2 ? " million tons" : ""} in ${from + years}. Find the average rate of change.`,
      [...fields, [`Part 2: average rate of change, in ${unit} for each year`, rate]],
      "Subtract the values in the same order in the numerator and in the denominator. A decrease gives a negative rate.",
    );
  },
);

// ---------- 50: check for a constant rate ----------

const constantRate = rotate(
  (i) => {
    const [text, unit, time, sign] = at<[string, string, string, number]>(
      [
        ["A barrel contains", "liters", "minutes", -1],
        ["A runner has gone", "meters", "seconds", 1],
        ["A candle has a height of", "millimeters", "hours", -1],
        ["A machine has filled", "bottles", "minutes", 1],
      ],
      i,
    );
    const times = [2, 5 + (i % 3), 10 + ((i * 3) % 5)];
    const r1 = sign * (3 + ((i * 3) % 5));
    const constant = (i + Math.floor(i / 4)) % 2 === 0;
    const r2 = constant ? r1 : r1 + (i % 3 === 0 ? 0.5 : i % 3 === 1 ? 1 : -1);
    const start = sign < 0 ? 96 + 2 * i : 7 + i;
    const values = [start, start + r1 * (times[1] - times[0])];
    values.push(values[1] + r2 * (times[2] - times[1]));
    return q(
      `${text} ${values
        .map((v, k) => `${num(v)} ${unit} after ${times[k]} ${time}`)
        .join(", ")
        .replace(/, (?=[^,]*$)/, " and ")}. Decide if a linear function fits the readings.`,
      [
        [`First rate of change, in ${unit} for each ${time.slice(0, -1)}`, r1],
        [`Second rate of change, in ${unit} for each ${time.slice(0, -1)}`, r2],
        pick("Do the three readings fit one line?", constant ? "Yes" : "No", ["Yes", "No"]),
      ],
      "The time steps are not equal. Divide each change in the quantity by its own change in time.",
    );
  },
  (i) => {
    const steps = [2, 1 + (i % 3) * 2, 4 - (i % 2)];
    const x0 = -5 + ((i * 2) % 6);
    const rate = [-3, 2, 1.5, -2, 4, 0.5, -1.5][i % 7];
    const constant = (i + Math.floor(i / 4)) % 2 === 1;
    const rates = constant ? [rate, rate, rate] : [rate, rate, rate + (i % 4 < 2 ? 1 : -1)];
    if (!constant && i % 3 === 0) rates.reverse();
    const xs = [x0];
    const ys = [(i * 5) % 11];
    steps.forEach((s, k) => {
      xs.push(xs[k] + s);
      ys.push(ys[k] + s * rates[k]);
    });
    return q(
      `A table shows four points of a function.\nx: ${xs.map(num).join(", ")}\ny: ${ys.map(num).join(", ")}\nFind the rate of change between each pair of points that are next to each other. Then decide if the function can be linear.`,
      [
        ["Rate from point 1 to point 2", rates[0]],
        ["Rate from point 2 to point 3", rates[1]],
        ["Rate from point 3 to point 4", rates[2]],
        pick("Can the function be linear?", constant ? "Yes" : "No", ["Yes", "No"]),
      ],
      "Find the change in y and the change in x for each step. The steps in x can be different.",
    );
  },
  (i) => {
    const [x0, d1, d2] = [-2 + (i % 5), 2 + (i % 4), 3 + ((i * 3) % 5)];
    const rate = [3, -2, 2.5, 4, -1.5][i % 5];
    const y0 = 4 + ((i * 7) % 13);
    const xs = [x0, x0 + d1, x0 + d1 + d2];
    const k = y0 + rate * (d1 + d2);
    const wrong = k + (i % 2 ? 2 : -3) * d2;
    return q(
      `A function has these values. One value is missing.\nx: ${xs.map(num).join(", ")}\ny: ${num(y0)}, ${num(y0 + rate * d1)}, k\nFind the value of k that makes the function linear. Then a student uses ${num(wrong)} for k.`,
      [
        ["Rate of change between the first two points", rate],
        ["Value of k for a linear function", k],
        [
          `Rate of change between the last two points for k = ${num(wrong)}`,
          (wrong - (y0 + rate * d1)) / d2,
        ],
      ],
      "A linear function has the same rate of change between all pairs of points. Use the first two points to find the rate.",
    );
  },
  (i) => {
    const rate = [5, -4, 2.5, 8, -3][i % 5];
    const other = rate + [2, -1, 1, -2][i % 4];
    const odd = (i + Math.floor(i / 4)) % 4;
    const steps = [0, 1, 2, 3].map((j) => 1 + ((i + 2 * j) % 4));
    const xs = [i % 3];
    const ys = [30 + ((i * 7) % 20)];
    steps.forEach((s, j) => {
      xs.push(xs[j] + s);
      ys.push(ys[j] + s * (j === odd ? other : rate));
    });
    const options = steps.map((_, j) => `From x = ${xs[j]} to x = ${xs[j + 1]}`);
    return q(
      `The rate of change of this function is constant in all intervals except one. So the function is not linear.\nx: ${xs.join(", ")}\ny: ${ys.map(num).join(", ")}`,
      [
        ["Rate of change in the three equal intervals", rate],
        ["Rate of change in the other interval", other],
        pick("Interval with the different rate", options[odd], options),
      ],
      "Calculate the rate of change for each interval. Divide the change in y by the change in x.",
    );
  },
);

// ---------- 54: slope-intercept models ----------

type Model = {
  noun: string;
  unit: string;
  x: string;
  one: string;
  m: number;
  b: number;
  start: (n: string) => string;
  change: (n: string) => string;
};
const models: Model[] = [
  {
    noun: "water in the tank",
    unit: "liters",
    x: "hours",
    one: "hour",
    m: -20,
    b: 500,
    start: (n) => `The tank has ${n} liters at the start.`,
    change: (n) => `The tank loses ${n} liters each hour.`,
  },
  {
    noun: "cost of the order",
    unit: "dollars",
    x: "boxes",
    one: "box",
    m: 4,
    b: 11,
    start: (n) => `The company charges $${n} for each order, before it adds boxes.`,
    change: (n) => `The company charges $${n} for each box.`,
  },
  {
    noun: "height of the plant",
    unit: "centimeters",
    x: "days",
    one: "day",
    m: 0.5,
    b: 12,
    start: (n) =>
      `The plant is ${n} ${n === "1" ? "centimeter" : "centimeters"} tall at the start.`,
    change: (n) => `The plant grows ${n} ${n === "1" ? "centimeter" : "centimeters"} each day.`,
  },
  {
    noun: "height of the candle",
    unit: "millimeters",
    x: "minutes",
    one: "minute",
    m: -1.5,
    b: 180,
    start: (n) => `The candle is ${n} millimeters tall at the start.`,
    change: (n) => `The candle becomes ${n} millimeters shorter each minute.`,
  },
  {
    noun: "money that Wade has",
    unit: "dollars",
    x: "months",
    one: "month",
    m: 25,
    b: 100,
    start: (n) => `Wade has $${n} at the start.`,
    change: (n) => `Wade saves $${n} each month.`,
  },
  {
    noun: "elevation of the balloon",
    unit: "meters",
    x: "minutes",
    one: "minute",
    m: -35,
    b: 640,
    start: (n) => `The balloon is at ${n} meters at the start.`,
    change: (n) => `The balloon goes down ${n} meters each minute.`,
  },
  {
    noun: "monthly cost of the streaming plan",
    unit: "dollars",
    x: "extra channels",
    one: "extra channel",
    m: 8,
    b: 13,
    start: (n) => `The plan costs $${n} without extra channels.`,
    change: (n) => `The plan costs $${n} more for each extra channel.`,
  },
];
/** Other values of the same situation. */
const variant = (i: number): Model => {
  const v = Math.floor(i / models.length);
  const s = at(models, i);
  return { ...s, m: s.m + Math.sign(s.m) * v * (Number.isInteger(s.m) ? 1 : 0.25), b: s.b + 6 * v };
};
const MEANINGS = (s: Model) => [
  `Change in the ${s.noun} for each ${s.one}`,
  `Value of the ${s.noun} ${link(s.x)} 0 ${s.x}`,
  `Value of the ${s.noun} ${link(s.x)} 1 ${s.one}`,
  `Number of ${s.x} until this value is 0`,
];
const meaningsOf = (s: Model, i: number) =>
  ["m", "b"].map((letter, k) =>
    pick(`Meaning of ${letter} in this situation`, MEANINGS(s)[k], turn(MEANINGS(s), i)),
  );

const slopeInterceptModels = rotate(
  (i) => {
    const s = variant(i);
    const [size, b] = [String(Math.abs(s.m)), String(s.b)];
    const lines = [s.start(b), s.change(size)];
    const x = 6 + (i % 5);
    return q(
      `${lines[i % 2]} ${lines[1 - (i % 2)]} Let y be the ${s.noun}, in ${s.unit}, ${link(s.x)} x ${s.x}. Write the equation y = mx + b.`,
      [["m", s.m], ["b", s.b], ...meaningsOf(s, i), [`y for x = ${x}`, s.m * x + s.b]],
      "One number tells how much y changes for each unit of x. The other number is the value of y before any change.",
    );
  },
  (i) => {
    const s = variant(i + 2);
    const first = 1 + (i % 3);
    const xs = [first, first + 2, first + 5];
    const x = 9 + (i % 3);
    return q(
      `The table shows the ${s.noun}, in ${s.unit}, ${link(s.x)} x ${s.x}. The relationship is linear. Write the equation y = mx + b.\nx: ${xs.join(", ")}\ny: ${xs.map((v) => num(s.m * v + s.b)).join(", ")}`,
      [["m", s.m], ["b", s.b], ...meaningsOf(s, i), [`y for x = ${x}`, s.m * x + s.b]],
      `Divide a change in y by the change in x. Then find the value of y for 0 ${s.x}.`,
    );
  },
  (i) => {
    const s = variant(i + 4);
    const [x1, x2] = [4 + (i % 4), 9 + (i % 3)];
    return q(
      `The ${s.noun} is a linear function of the number of ${s.x}. ${upper(link(s.x))} 0 ${s.x}, the value is ${s.b} ${s.unit}. ${upper(link(s.x))} ${x1} ${s.x}, the value is ${s.m * x1 + s.b} ${s.unit}. Write the equation y = mx + b for x ${s.x}.`,
      [["m", s.m], ["b", s.b], ...meaningsOf(s, i), [`y for x = ${x2}`, s.m * x2 + s.b]],
      `Find the total change. Then divide it by the number of ${s.x}. A decrease gives a negative slope.`,
    );
  },
  (i) => {
    const s = variant(i + 6);
    const x1 = 5 + (i % 4);
    const y = s.m * x1 + s.b;
    return q(
      `${s.change(String(Math.abs(s.m)))} ${upper(link(s.x))} ${x1} ${s.x}, the ${s.noun} is ${y} ${s.unit}. Write the equation y = mx + b. Here y is the ${s.noun}, in ${s.unit}, ${link(s.x)} x ${s.x}.`,
      [["m", s.m], ["b", s.b], ...meaningsOf(s, i)],
      `Write the sign of m first. Then go back from ${x1} ${s.x} to 0 ${s.x} to find b.`,
    );
  },
);

// ---------- 56: write and rewrite equations ----------

const equationText = (m: Fraction, b: number) => `y = ${factor(m)}x${plus(b)}`;
const slopeInterceptForm = (seed: number) => {
  const slope = at(slopes, seed + Math.floor(seed / slopes.length));
  const b = (seed % 2 ? -1 : 1) * (1 + ((seed * 5) % 12));
  const flat = seed % 10 === 7;
  const opposite: Fraction = [-slope[0], slope[1]];
  const options = flat
    ? [`y = ${num(b)}`, `x = ${num(b)}`, `y = ${factor([b, 1])}x`, `y = x${plus(b)}`]
    : [
        equationText(slope, b),
        equationText(opposite, b),
        equationText(slope, -b),
        slope[1] === 1 && Math.abs(slope[0]) !== Math.abs(b)
          ? equationText([b, 1], slope[0])
          : equationText(opposite, -b),
      ];
  const place = seed % 3 ? `y-intercept ${num(b)}` : `it crosses the y-axis at (0, ${num(b)})`;
  const first =
    seed % 3
      ? `Line 1 has slope ${flat ? 0 : ratio(...slope)} and ${place}.`
      : `Line 1 has slope ${flat ? 0 : ratio(...slope)}, and ${place}.`;
  // Ax + By = C with a slope and an intercept that are integers, halves, quarters or fifths.
  const by = [-2, 3, 2, -1, 4, -5, 1, -4, 5, -3][seed % 10];
  const k = Math.abs(by) === 3 ? 3 : seed % 4 === 0 ? 1 : by;
  const ax = (seed % 3 ? 1 : -1) * (2 + ((seed * 7) % 5)) * (Math.abs(by) === 3 ? 3 : 1);
  const c = (2 + ((seed * 3) % 7)) * k * (seed % 5 === 1 ? -1 : 1);
  return q(
    `${first} Write its equation in the form y = mx + b.\nLine 2 has the equation ${sum([ax, "x"], [by, "y"])} = ${num(c)}. Write it in the form y = mx + b. ${FRACTION}`,
    [
      choice("Equation of line 1", options[0], ...options.slice(1)),
      ["Line 2: m", -ax / by],
      ["Line 2: b", c / by],
    ],
    "The slope multiplies x. For line 2, move the x-term first. Then divide each term by the coefficient of y.",
  );
};

// ---------- 58 and 59: dilations and reflections of f(x) = x ----------

const DILATIONS = [
  "Vertical stretch",
  "Vertical compression",
  "Horizontal stretch",
  "Horizontal compression",
];
const AXES = ["Across the x-axis", "Across the y-axis", "No reflection"];
const scales: Fraction[] = [
  [5, 1],
  [1, 3],
  [3, 2],
  [3, 4],
  [4, 1],
  [2, 5],
  [7, 1],
  [1, 4],
  [5, 2],
  [2, 3],
  [6, 1],
  [1, 2],
  [8, 1],
  [4, 5],
  [3, 1],
  [5, 3],
  [9, 1],
  [1, 5],
  [2, 1],
  [5, 6],
];
/** The number multiplies the output (outside) or the input (inside). */
const scaled = (s: Fraction, inside: boolean, negative = false) => {
  const k = factor([negative ? -s[0] : s[0], s[1]]);
  return inside ? `(${k}x)` : `${k}(x)`;
};
const dilation = ([top, bottom]: Fraction, inside: boolean) =>
  DILATIONS[inside ? (top > bottom ? 3 : 2) : top > bottom ? 0 : 1];
const dilationFactor = ([top, bottom]: Fraction, inside: boolean) =>
  inside ? bottom / top : top / bottom;
const FACTOR_NOTE = `The factor is the positive number that multiplies each x-coordinate or each y-coordinate. You can enter a fraction such as 3/4.`;
const POSITION = "Use the position of the number in the rule. The parentheses show the input of f.";

const describeDilations = rotate(
  (i) => {
    const [s, t] = [at(scales, i), at(scales, i * 3 + 4)];
    const inside = [i % 2 === 1, (i % 2 === 1) === i % 4 > 1];
    return q(
      `The parent function is f(x) = x. Describe how each graph is related to the graph of f. ${POSITION}\nRule 1: g(x) = ${scaled(s, inside[0])}\nRule 2: h(x) = ${scaled(t, inside[1])}\n${FACTOR_NOTE}`,
      [
        pick("Rule 1: dilation", dilation(s, inside[0]), DILATIONS),
        ["Rule 1: factor", dilationFactor(s, inside[0])],
        pick("Rule 2: dilation", dilation(t, inside[1]), DILATIONS),
        ["Rule 2: factor", dilationFactor(t, inside[1])],
      ],
      "First decide if the number changes the input or the output. Then decide if points move away from the axis or toward it.",
    );
  },
  (i) => {
    const s = at(scales, i * 7 + 3);
    const inside = (i + Math.floor(i / 4)) % 2 === 0;
    const p = s[0] * s[1] * (i % 3 === 0 ? 2 : 1) * (i % 5 === 1 ? -1 : 1);
    const name = inside ? `f(${factor(s)}x)` : `${factor(s)}f(x)`;
    return q(
      `The parent function is f(x) = x. The new function is g(x) = ${name}. The graph of f has the point (${num(p)}, ${num(p)}). The dilation moves this point to a point on the graph of g. ${POSITION} ${FACTOR_NOTE}`,
      [
        pick("Dilation", dilation(s, inside), DILATIONS),
        ["Factor", dilationFactor(s, inside)],
        ["x-coordinate of the new point", inside ? p * dilationFactor(s, true) : p],
        ["y-coordinate of the new point", inside ? p : p * dilationFactor(s, false)],
      ],
      "A vertical dilation changes only the y-coordinates. A horizontal dilation changes only the x-coordinates.",
    );
  },
  (i) => {
    const three = [0, 1, 2].map((j) => at(scales, i * 3 + j * 7 + 1));
    const inside = [i % 2 === 0, i % 3 === 0, (i >> 1) % 2 === 0];
    const asked = i % 3;
    return q(
      `The parent function is f(x) = x. Select the dilation for each graph. ${POSITION}\nRule 1: g(x) = ${scaled(three[0], inside[0])}\nRule 2: h(x) = ${scaled(three[1], inside[1])}\nRule 3: k(x) = ${scaled(three[2], inside[2])}\n${FACTOR_NOTE}`,
      [
        ...three.map((s, j) => pick(`Rule ${j + 1}: dilation`, dilation(s, inside[j]), DILATIONS)),
        [`Rule ${asked + 1}: factor`, dilationFactor(three[asked], inside[asked])],
      ],
      "Compare each number with 1. Remember that a number inside the parentheses has the opposite effect.",
    );
  },
);

const describeReflections = rotate(
  (i) => {
    const [s, t] = [at(scales, i * 3 + 2), at(scales, i)];
    // 0: outside and negative, 1: inside and negative, 2: positive.
    const kinds = [i % 3, (i + 1 + (Math.floor(i / 3) % 2)) % 3];
    const inside = kinds.map((k, j) => k === 1 || (k === 2 && (i + j) % 2 === 0));
    return q(
      `The parent function is f(x) = x. Describe how each graph is related to the graph of f. ${POSITION}\nRule 1: g(x) = ${scaled(s, inside[0], kinds[0] < 2)}\nRule 2: h(x) = ${scaled(t, inside[1], kinds[1] < 2)}\n${FACTOR_NOTE}`,
      [
        pick("Rule 1: reflection", AXES[kinds[0]], AXES),
        ["Rule 1: factor of the dilation", dilationFactor(s, inside[0])],
        pick("Rule 2: reflection", AXES[kinds[1]], AXES),
        ["Rule 2: factor of the dilation", dilationFactor(t, inside[1])],
      ],
      "Find the minus sign. Decide if it changes the output or the input of f. Then look at the size of the number.",
    );
  },
  (i) => {
    const s = at(scales, i * 3 + 1);
    const inside = (i + Math.floor(i / 4)) % 2 === 1;
    const p = s[0] * s[1] * (i % 4 === 1 ? 2 : 1) * (i % 5 === 2 ? -1 : 1);
    const k = factor([-s[0], s[1]]);
    return q(
      `The parent function is f(x) = x. The new function is g(x) = ${inside ? `f(${k}x)` : `${k}f(x)`}. The graph of f has the point (${num(p)}, ${num(p)}). The reflection and the dilation move this point to a point on the graph of g. ${POSITION} ${FRACTION}`,
      [
        pick("Reflection", AXES[inside ? 1 : 0], AXES),
        pick("Dilation", dilation(s, inside), DILATIONS),
        ["x-coordinate of the new point", inside ? -p * dilationFactor(s, true) : p],
        ["y-coordinate of the new point", inside ? p : -p * dilationFactor(s, false)],
      ],
      "A reflection across an axis changes the sign of one coordinate. The dilation changes the size of the same coordinate.",
    );
  },
  (i) => {
    const [s, u] = [at(scales, i * 7 + 6), at(scales, i * 3 + 9)];
    const c = 2 + (i % 9);
    const inside = [i % 2 === 1, i % 4 > 1];
    const negative = [i % 5 !== 4, i % 3 !== 0];
    const [last, axis] = at<[string, number]>(
      [
        [`(x) − ${c}`, 2],
        [`(−x)`, 1],
        [`−(x)`, 0],
        [`(x − ${c})`, 2],
        [`(−x) + ${c}`, 1],
      ],
      i,
    );
    const axes = [...[0, 1].map((j) => (negative[j] ? (inside[j] ? 1 : 0) : 2)), axis];
    return q(
      `The parent function is f(x) = x. Which reflection does each new graph have? Also find the factor of the dilation in rule 1 and in rule 2. ${POSITION}\nRule 1: g(x) = ${scaled(s, inside[0], negative[0])}\nRule 2: h(x) = ${scaled(u, inside[1], negative[1])}\nRule 3: k(x) = ${last}\n${FACTOR_NOTE}`,
      [
        ...axes.map((k, j) => pick(`Rule ${j + 1}: reflection`, AXES[k], AXES)),
        ["Rule 1: factor of the dilation", dilationFactor(s, inside[0])],
        ["Rule 2: factor of the dilation", dilationFactor(u, inside[1])],
      ],
      "A minus sign that multiplies the output changes the y-coordinates. A minus sign that multiplies the input changes the x-coordinates. A subtraction is not a reflection.",
    );
  },
);

const id = (name: string) => `math.us-hs.skill.${name}`;

export const b22: SkillQuestions[] = [
  {
    id: id("identify-and-apply-the-reflexive-symmetric-and-transitive-pr"),
    make: equalityProperties,
  },
  {
    id: id("use-the-commutative-associative-identity-and-inverse-propert"),
    make: numberProperties,
  },
  {
    id: id("evaluate-expressions-with-identity-and-inverse-properties"),
    make: identityAndInverse,
  },
  {
    id: id("write-absolute-value-expressions-that-model-real-world-dista"),
    make: distanceExpressions,
  },
  { id: id("determine-a-reasonable-level-of-accuracy-when-performing-mul"), make: accuracy },
  {
    id: id("translate-algebraic-equations-and-formulas-into-complete-ver"),
    make: equationsInWords,
  },
  {
    id: id("write-and-solve-one-step-equations-to-model-real-world-situa"),
    make: oneStepSituations,
  },
  { id: id("graph-the-solution-set-of-an-absolute-value-equation-on-a-nu"), make: absoluteGraphs },
  { id: id("solve-absolute-value-equations-of-the-form"), make: absoluteEquations },
  { id: id("apply-proportions-to-percent-situations-scaling-problems-and"), make: proportions },
  { id: id("convert-linear-equations-to-standard-form"), make: standardForm },
  { id: id("solve-linear-and-quadratic-equations-by-graphing-and-find-th"), make: solveByGraphing },
  {
    id: id("find-the-zero-of-a-linear-function-from-its-graph-and-explain-it"),
    make: zeroFromGraph,
  },
  {
    id: id("compare-two-functions-by-interpreting-their-key-features-fro"),
    make: compareFunctions,
  },
  { id: id("calculate-the-rate-of-change-from-tables-graphs-and-real-wor"), make: slopeAndRate },
  { id: id("determine-whether-a-function-is-linear-by-checking-for-a-con"), make: constantRate },
  {
    id: id("model-contexts-with-slope-intercept-equations-and-interpret-parameters"),
    make: slopeInterceptModels,
  },
  {
    id: id("write-linear-equations-in-slope-intercept-form-given-the-slo"),
    make: slopeInterceptForm,
  },
  {
    id: id("describe-dilations-of-linear-functions-relative-to-the-parent-function"),
    make: describeDilations,
  },
  {
    id: id("describe-reflections-of-linear-functions-relative-to-the-parent-function"),
    make: describeReflections,
  },
];
