import { q, choice, round, samples, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

const show = (n: number) => String(n).replace("-", "−");
/** A choice field from one shared list of options. */
const pick = (label: string, options: string[], correct: string) =>
  choice(label, correct, ...options.filter((option) => option !== correct));
/** A choice field from a list that starts with the correct option. */
const first = (label: string, [correct, ...others]: string[]) => choice(label, correct, ...others);
const letters = ["A", "B", "C"];
/** Three labeled options in a turned order. The first item is the correct one. */
function lettered(items: string[], turn: number) {
  const shift = turn % items.length;
  const text = letters.map((l, j) => `${l}: ${items[(j + shift) % items.length]}`).join(" ");
  return { text, correct: letters[(items.length - shift) % items.length] };
}

type Point = [number, number];

/** One interval union. The sign of the expression changes at each critical value. */
type Critical = [x: number, kind: "zero" | "pole"];
function union(critical: Critical[], start: boolean, closed: Critical[1][]) {
  const ends = critical.map(([x, kind]) => ({ x: show(x), closed: closed.includes(kind) }));
  const parts: string[] = [];
  for (let j = start ? 0 : 1; j <= ends.length; j += 2) {
    const left = ends[j - 1];
    const right = ends[j];
    parts.push(
      `${left ? (left.closed ? "[" : "(") + left.x : "(−∞"}, ${right ? right.x + (right.closed ? "]" : ")") : "∞)"}`,
    );
  }
  return parts.join(" ∪ ");
}
/** The solution set field. "start" tells if the leftmost interval is in the solution set. */
function solutionSet(critical: Critical[], start: boolean, strict: boolean): Field {
  const zeros = critical.filter(([, kind]) => kind === "zero");
  const last = start === (critical.length % 2 === 0);
  const closed: Critical[1][] = strict ? [] : ["zero"];
  return choice(
    "Solution set",
    union(critical, start, closed),
    union(critical, !start, closed),
    union(critical, start, strict ? ["zero"] : ["zero", "pole"]),
    union(zeros, last === (zeros.length % 2 === 0), closed),
  );
}

const LIMIT = 5;
/** A straight dashed line y = mx + b, cut at the graph window. */
function lineIn(from: number, to: number, m: number, b: number): Point[] {
  const cuts = m === 0 ? [from, to] : [(-LIMIT - b) / m, (LIMIT - b) / m].sort((s, t) => s - t);
  return samples(Math.max(from, cuts[0]), Math.min(to, cuts[1]), 1, (x) => m * x + b);
}
const legend = "The solid graph is y = f(x). The dashed graph is y = g(x).";
/** Both branches of y = c/(x − h) + k and a dashed line y = mx + b. */
function hyperbola(
  c: number,
  h: number,
  k: number,
  [m, b]: Point,
  [from, to]: Point = [-5, 5],
): Chart {
  const f = (x: number) => c / (x - h) + k;
  const s = Math.sign(c) * LIMIT;
  const left = samples(from, h + c / (-s - k), 60, f);
  const right = samples(h + c / (s - k), to, 60, f);
  return {
    kind: "curve",
    points: [...left, ...right],
    split: left.length,
    comparison: lineIn(from, to, m, b),
    description: legend,
  };
}
/** The line y = x + a with a gap at x = h, and a dashed line y = mx + b. */
function gapLine(a: number, h: number, line: Point, [from, to]: Point): Chart {
  const left = samples(from, h - 0.2, 1, (x) => x + a);
  const right = samples(h + 0.2, to, 1, (x) => x + a);
  return {
    kind: "curve",
    points: [...left, ...right],
    split: left.length,
    comparison: lineIn(from, to, ...line),
    description: legend,
  };
}

const variationTypes = ["Direct", "Joint", "Inverse", "None of these"];

const samplingMethods = [
  "Simple random",
  "Systematic",
  "Self-selected",
  "Convenience",
  "Stratified",
];
const sampleBias = {
  under: "Undercoverage: some of the population cannot be selected",
  self: "Voluntary response: people decide to take part",
  silent: "Nonresponse: many selected people do not answer",
  none: "No clear source of bias",
};
const wording = {
  lead: "Leading: it suggests an answer",
  two: "Double-barreled: it asks two things at once",
  ok: "Neutral: no clear problem",
};

const studyTypes = ["Survey", "Experiment", "Observational study"];

const reasons = {
  assigned: "The groups were assigned at random",
  existing:
    "The groups were not assigned at random, so another variable can explain the difference",
  random: "The sample was selected at random from the population in the conclusion",
  volunteer: "The people chose to answer, so they can differ from the population",
};

const verdicts = {
  yes: "The result is consistent with the model",
  no: "The result gives evidence against the model",
};
const verdictOptions = [
  verdicts.yes,
  verdicts.no,
  "The result proves that the model is correct",
  "The result proves that the model is wrong",
];

/** The mean, the standard deviation and the count of values within one standard deviation. */
function population(values: number[]) {
  const n = values.length;
  // Integer tenths keep the sums exact.
  const tenths = values.map((v) => Math.round(v * 10));
  const sum = tenths.reduce((s, v) => s + v, 0);
  const squares = tenths.reduce((s, v) => s + (n * v - sum) ** 2, 0);
  return {
    mean: sum / (10 * n),
    deviation: round(Math.sqrt(squares / n) / (10 * n)),
    within: tenths.filter((v) => n * (n * v - sum) ** 2 <= squares).length,
  };
}

export const set14: SkillQuestions[] = [
  {
    id: "math.us-hs.skill.identify-and-solve-combined-variation",
    make: (form) => {
      // Output, factors in the numerator, factor in the denominator, relation, first record, k, question, key.
      const [y, top, bottom, relation, known, k, find, answer] = (
        [
          [
            "a",
            ["b"],
            "c",
            "a varies directly as b and inversely as c.",
            "a = 9 when b = 6 and c = 4",
            6,
            "a when b = 10 and c = −5",
            -12,
          ],
          [
            "m",
            ["p"],
            "n",
            "m varies inversely as n and directly as p.",
            "m = 8 when n = 3 and p = 12",
            2,
            "n when m = −6 and p = 15",
            -5,
          ],
          [
            "r",
            ["s", "t"],
            "u",
            "r varies jointly as s and t and inversely as u.",
            "r = 10 when s = 4, t = 5 and u = 6",
            3,
            "r when s = −2, t = 7 and u = 3",
            -14,
          ],
          [
            "y",
            ["x"],
            "w²",
            "y varies directly as x and inversely as the square of w.",
            "y = 6 when x = 8 and w = 2",
            3,
            "y when x = 12 and w = 3",
            4,
          ],
          [
            "p",
            ["q"],
            "v",
            "p varies directly as q and inversely as v.",
            "p = −4 when q = 10 and v = 5",
            -2,
            "q when p = 6 and v = 7",
            -21,
          ],
          [
            "h",
            ["g²"],
            "j",
            "h varies directly as the square of g and inversely as j.",
            "h = 18 when g = 3 and j = 10",
            20,
            "h when g = −2 and j = 16",
            5,
          ],
          [
            "z",
            ["x", "y"],
            "w",
            "z varies jointly as x and y and inversely as w.",
            "z = −9 when x = 6, y = 3 and w = 4",
            -2,
            "w when z = 15, x = 5 and y = −3",
            2,
          ],
          [
            "d",
            ["e"],
            "f",
            "d varies inversely as f and directly as e.",
            "d = 2 when e = 9 and f = 15",
            10 / 3,
            "d when e = 12 and f = −4",
            -10,
          ],
          [
            "N",
            ["p"],
            "w",
            "The number of days N for a scan job varies directly as the number of pages p and inversely as the number of workers w.",
            "N = 6 when p = 240 and w = 5",
            1 / 8,
            "w when N = 10 and p = 640",
            8,
          ],
          [
            "P",
            ["T"],
            "V",
            "The pressure P of a gas in kilopascals varies directly as its temperature T in kelvins and inversely as its volume V in liters.",
            "P = 90 when T = 300 and V = 4",
            6 / 5,
            "V when P = 60 and T = 350",
            7,
          ],
          [
            "c",
            ["a", "b"],
            "d²",
            "c varies jointly as a and b and inversely as the square of d.",
            "c = 8 when a = 2, b = 9 and d = 3",
            4,
            "a when c = −5, b = 10 and d = 4",
            -2,
          ],
          [
            "u",
            ["v"],
            "w",
            "u varies directly as v and inversely as w.",
            "u = 7 when v = −4 and w = 8",
            -14,
            "v when u = 4 and w = 21",
            -6,
          ],
        ] as [string, string[], string, string, string, number, string, number][]
      )[form];
      const product = top.join("");
      const under = top.length > 1 ? `(${product})` : product;
      return q(
        `${relation} It is known that ${known}. Use k for the constant of variation. Find ${find}.`,
        [
          choice(
            "Equation for the relation",
            `${y} = k${product}/${bottom}`,
            `${y} = k${bottom}/${under}`,
            `${y} = k${product}${bottom}`,
            `${y} = k/(${product}${bottom})`,
          ),
          ["Constant of variation k", k],
          [`Value of ${find[0]}`, answer],
        ],
        "Put the direct factors in the numerator and the inverse factor in the denominator. Use the known values to find k first.",
      );
    },
  },
  {
    id: "math.us-hs.skill.identify-and-solve-direct-variation",
    make: (form) => {
      const j = Math.floor(form / 2);
      if (form % 2 === 0) {
        const [direct, line, inverse, find, k, answer] = (
          [
            [
              "(2, −8), (3, −12), (5, −20).",
              "(2, −8), (3, −11), (5, −17).",
              "(2, −12), (3, −8), (4, −6).",
              "y when x = −3",
              -4,
              12,
            ],
            [
              "(2, 3), (4, 6), (10, 15).",
              "(2, 3), (4, 5), (10, 11).",
              "(2, 30), (4, 15), (10, 6).",
              "x when y = −9",
              3 / 2,
              -6,
            ],
            [
              "(−2, −14), (1, 7), (4, 28).",
              "(−2, −9), (1, 6), (4, 21).",
              "(−2, −14), (1, 28), (4, 7).",
              "y when x = −5",
              7,
              -35,
            ],
            [
              "(2, −5), (−4, 10), (6, −15).",
              "(2, −5), (−4, 7), (6, −13).",
              "(2, −30), (−4, 15), (6, −10).",
              "x when y = 40",
              -5 / 2,
              -16,
            ],
            [
              "(3, 2), (9, 6), (−6, −4).",
              "(3, 5), (9, 9), (−6, −1).",
              "(3, 6), (9, 2), (−6, −3).",
              "y when x = 15",
              2 / 3,
              10,
            ],
            [
              "(−3, 18), (2, −12), (5, −30).",
              "(−3, 19), (2, −11), (5, −29).",
              "(−3, −20), (2, 30), (5, 12).",
              "x when y = −54",
              -6,
              9,
            ],
          ] as [string, string, string, string, number, number][]
        )[j];
        const relations = lettered([direct, line, inverse], [1, 0, 2, 1, 2, 0][j]);
        return q(
          `Three relations have these points (x, y). ${relations.text} In one relation, y varies directly as x. For that relation, find the constant of variation k in y = kx. Then find ${find}.`,
          [
            pick("Direct variation", letters, relations.correct),
            ["Constant of variation k", k],
            [`Value of ${find[0]}`, answer],
          ],
          "Divide y by x for each point. In a direct variation, this ratio does not change.",
        );
      }
      const [prompt, k, label, answer] = (
        [
          [
            "If x varies directly as y, find x when y = 6 if x = 14 when y = −4.",
            -7 / 2,
            "Value of x",
            -21,
          ],
          [
            "If a varies directly as b, find b when a = 6 if a = −9 when b = 12.",
            -3 / 4,
            "Value of b",
            -8,
          ],
          [
            "The stretch d of a spring varies directly as the mass m on the spring. A mass of 15 kg stretches the spring 6 cm. Find the mass that stretches the spring 14 cm.",
            2 / 5,
            "Mass (kg)",
            35,
          ],
          [
            "If p varies directly as q, find p when q = 18 if p = −15 when q = −6.",
            5 / 2,
            "Value of p",
            45,
          ],
          [
            "The pay E varies directly as the time h at work. A worker earns $57 in 3 hours. Find the pay for 8 hours.",
            19,
            "Pay ($)",
            152,
          ],
          [
            "If w varies directly as z, find w when z = 9 if w = 5 when z = −12.",
            -5 / 12,
            "Value of w",
            -15 / 4,
          ],
        ] as [string, number, string, number][]
      )[j];
      const rule = ["x = ky", "a = kb", "d = km", "p = kq", "E = kh", "w = kz"][j];
      return q(
        prompt,
        [
          [`Constant of variation k in ${rule}`, k],
          [label, answer],
        ],
        "Substitute the known pair in the rule to find k. Keep its sign.",
      );
    },
  },
  {
    id: "math.us-hs.skill.identify-and-solve-inverse-variation",
    make: (form) => {
      const j = Math.floor(form / 2);
      if (form % 2 === 0) {
        const [inverse, line, direct, find, k, answer] = (
          [
            [
              "(2, 12), (3, 8), (6, 4).",
              "(2, 12), (3, 10), (6, 4).",
              "(2, 12), (3, 18), (6, 36).",
              "y when x = −4",
              24,
              -6,
            ],
            [
              "(2, −15), (5, −6), (10, −3).",
              "(2, −15), (5, −12), (10, −7).",
              "(2, −4), (5, −10), (10, −20).",
              "x when y = 4",
              -30,
              -15 / 2,
            ],
            [
              "(−3, −12), (4, 9), (6, 6).",
              "(−3, −12), (4, 2), (6, 6).",
              "(−3, −9), (4, 12), (6, 18).",
              "y when x = −9",
              36,
              -4,
            ],
            [
              "(−4, 10), (5, −8), (8, −5).",
              "(−4, 10), (5, 1), (8, −2).",
              "(−4, 8), (5, −10), (8, −16).",
              "x when y = −20",
              -40,
              2,
            ],
            [
              "(1, 18), (2, 9), (6, 3).",
              "(1, 18), (2, 15), (6, 3).",
              "(1, 3), (2, 6), (6, 18).",
              "y when x = 12",
              18,
              3 / 2,
            ],
            [
              "(−6, 2), (−1, 12), (3, −4).",
              "(−6, 2), (−1, −3), (3, −7).",
              "(−6, 12), (−1, 2), (3, −6).",
              "x when y = 8",
              -12,
              -3 / 2,
            ],
          ] as [string, string, string, string, number, number][]
        )[j];
        const relations = lettered([inverse, line, direct], [2, 1, 0, 0, 1, 2][j]);
        return q(
          `Three relations have these points (x, y). ${relations.text} In one relation, y varies inversely as x. For that relation, find the constant of variation k in y = k/x. Then find ${find}.`,
          [
            pick("Inverse variation", letters, relations.correct),
            ["Constant of variation k", k],
            [`Value of ${find[0]}`, answer],
          ],
          "Multiply x by y for each point. In an inverse variation, this product does not change.",
        );
      }
      const [prompt, k, label, answer] = (
        [
          [
            "If f varies inversely as g, find f when g = −6 if f = −9 when g = 14.",
            -126,
            "Value of f",
            21,
          ],
          [
            "If a varies inversely as b, find b when a = −10 if a = 15 when b = 8.",
            120,
            "Value of b",
            -12,
          ],
          [
            "The time t for a trip varies inversely as the speed r. The trip takes 6 hours at 45 miles per hour. Find the speed for a trip of 5 hours.",
            270,
            "Speed (miles per hour)",
            54,
          ],
          [
            "If m varies inversely as n, find m when n = 9 if m = −7 when n = −12.",
            84,
            "Value of m",
            28 / 3,
          ],
          [
            "The time t to paint a hall varies inversely as the number of painters p. Four painters need 15 hours. Find the time for 10 painters.",
            60,
            "Time (hours)",
            6,
          ],
          [
            "The frequency f of a guitar string varies inversely as its length L. A length of 60 cm gives 440 hertz. Find the length that gives 550 hertz.",
            26400,
            "Length (cm)",
            48,
          ],
        ] as [string, number, string, number][]
      )[j];
      return q(
        `${prompt} Use k for the constant of variation.`,
        [
          ["Constant of variation k", k],
          [label, answer],
        ],
        "Two quantities that vary inversely have a constant product. Use the known pair to find this product.",
      );
    },
  },
  {
    id: "math.us-hs.skill.identify-and-solve-joint-variation",
    make: (form) => {
      if (form % 3 === 0) {
        const j = form / 3;
        const [joint, sum, quotient, find, k, answer] = (
          [
            [
              "(2, 3, 12), (4, 5, 40), (1, 6, 12).",
              "(2, 3, 10), (4, 5, 18), (1, 6, 14).",
              "(6, 3, 4), (10, 5, 4), (8, 2, 8).",
              "y when x = −3 and z = 4",
              2,
              -24,
            ],
            [
              "(1, 4, −12), (2, 5, −30), (3, 2, −18).",
              "(1, 4, −15), (2, 5, −21), (3, 2, −15).",
              "(4, 1, −12), (10, 5, −6), (6, 2, −9).",
              "z when x = −2 and y = 42",
              -3,
              7,
            ],
            [
              "(2, 6, 6), (4, 5, 10), (8, 3, 12).",
              "(2, 6, 4), (4, 6, 5), (8, 4, 6).",
              "(6, 3, 1), (8, 2, 2), (20, 2, 5).",
              "y when x = −10 and z = 7",
              1 / 2,
              -35,
            ],
            [
              "(2, 1, −8), (3, 2, −24), (1, 5, −20).",
              "(2, 1, −12), (3, 2, −20), (1, 5, −24).",
              "(2, 1, −8), (6, 2, −12), (10, 5, −8).",
              "x when y = 36 and z = 3",
              -4,
              -3,
            ],
          ] as [string, string, string, string, number, number][]
        )[j];
        const relations = lettered([joint, sum, quotient], [2, 0, 1, 2][j]);
        return q(
          `Three relations have these records (x, z, y). ${relations.text} In one relation, y varies jointly as x and z. For that relation, find the constant of variation k. Then find ${find}.`,
          [
            pick("Joint variation", letters, relations.correct),
            ["Constant of variation k", k],
            [`Value of ${find[0]}`, answer],
          ],
          "Multiply x by z in each record. Divide y by this product, and look for a ratio that does not change.",
        );
      }
      const [prompt, k, label, answer] = (
        [
          [
            "If y varies jointly as x and z, find y when x = −4 and z = 6 if y = −30 when x = 5 and z = 2.",
            -3,
            "Value of y",
            72,
          ],
          [
            "If a varies jointly as b and c, find c when a = −15 and b = 6 if a = 14 when b = 4 and c = 7.",
            1 / 2,
            "Value of c",
            -5,
          ],
          [
            "Boxes of one height have a volume V that varies jointly as the length l and the width w. A box with l = 8 cm and w = 5 cm has a volume of 240 cm³. Find the volume of a box with l = 12 cm and w = 7 cm.",
            6,
            "Volume (cm³)",
            504,
          ],
          [
            "If p varies jointly as q and r, find p when q = 9 and r = −2 if p = −20 when q = −4 and r = 15.",
            1 / 3,
            "Value of p",
            -6,
          ],
          [
            "If m varies jointly as n and the square of r, find m when n = −3 and r = 2 if m = 90 when n = 2 and r = 3.",
            5,
            "Value of m",
            -60,
          ],
          [
            "Simple interest I varies jointly as the amount P and the time t. An amount of $1500 earns $90 in 2 years. Find the time in which $2000 earns $480.",
            3 / 100,
            "Time (years)",
            8,
          ],
          [
            "If w varies jointly as u and v, find u when w = 40 and v = 5 if w = 8 when u = −6 and v = −2.",
            2 / 3,
            "Value of u",
            12,
          ],
          [
            "If c varies jointly as a and d, find c when a = −2 and d = 10 if c = −21 when a = 6 and d = 2.",
            -7 / 4,
            "Value of c",
            35,
          ],
        ] as [string, number, string, number][]
      )[form - Math.ceil(form / 3)];
      return q(
        `${prompt} Use k for the constant of variation.`,
        [
          ["Constant of variation k", k],
          [label, answer],
        ],
        "Write the output as k times the product of the two inputs. Use the known values to find k.",
      );
    },
  },
  {
    id: "math.us-hs.skill.recognize-and-solve-direct-and-joint-variation-equations",
    make: (form) => {
      const [equation, type] = (
        [
          ["y/(xz) = 3", "Joint"],
          ["y/x = −2", "Direct"],
          ["xy = 5", "Inverse"],
          ["y = 2x + 1", "None of these"],
          ["3y = 7x", "Direct"],
          ["y/x = 4z", "Joint"],
          ["x = 6y", "Direct"],
          ["y = 8/x", "Inverse"],
          ["xz = y/5", "Joint"],
          ["y = x + z", "None of these"],
          ["y = x/4", "Direct"],
          ["y = −2xz", "Joint"],
        ] as [string, string][]
      )[form];
      const classify = pick(`Type of variation of y in ${equation}`, variationTypes, type);
      const hint =
        "For a direct variation, divide the output by one input to find the constant. For a joint variation, divide the output by the product of both inputs.";
      const context = (
        {
          4: [
            "The cost of a cable varies directly as its length. A cable of 5 m costs $35. The cost of a panel varies jointly as its length and width. A panel of 2 m by 3 m costs $54.",
            "Constant for the cable ($ per m)",
            7,
            "Cost of 8 m of cable ($)",
            56,
            "Constant for the panel ($ per m²)",
            9,
            "Cost of a panel of 4 m by 5 m ($)",
            180,
          ],
          7: [
            "The pay of a clerk varies directly as the hours of work. The clerk earns $108 in 6 hours. The pay of a crew varies jointly as the number of workers and the hours of work. A crew of 3 workers earns $480 in 8 hours.",
            "Constant for the clerk ($ per hour)",
            18,
            "Pay of the clerk for 11 hours ($)",
            198,
            "Constant for the crew ($ per worker per hour)",
            20,
            "Pay of a crew of 5 workers for 7 hours ($)",
            700,
          ],
        } as Record<
          number,
          [string, string, number, string, number, string, number, string, number]
        >
      )[form];
      if (context) {
        const [text, l1, k1, l2, a1, l3, k2, l4, a2] = context;
        return q(
          `${text} Find both constants and both new values. Then classify the equation ${equation}, where x, y and z are variables.`,
          [[l1, k1], [l2, a1], [l3, k2], [l4, a2], classify],
          hint,
        );
      }
      // u and A, then v and B for the same u, both constants, the question, both labels and keys.
      const [u, a, v, b, k1, k2, find, l1, a1, l2, a2] = (
        {
          0: [-3, 12, 2, -18, -4, 3, "A and B when u = 5 and v = −2", "A", -20, "B", -30],
          1: [4, 10, 3, -24, 5 / 2, -2, "A and B when u = −6 and v = 5", "A", -15, "B", 60],
          2: [-8, 12, 5, -20, -3 / 2, 1 / 2, "A and B when u = 12 and v = −4", "A", -18, "B", -24],
          3: [
            2,
            6,
            -5,
            -40,
            3,
            4,
            "u when A = −21. Then use this u to find B when v = 2",
            "u",
            -7,
            "B",
            -56,
          ],
          5: [9, -3, 2, -90, -1 / 3, -5, "A and B when u = −6 and v = 4", "A", 2, "B", 120],
          6: [
            -2,
            -12,
            9,
            -12,
            6,
            2 / 3,
            "u when A = 36. Then use this u to find v when B = 20",
            "u",
            6,
            "v",
            5,
          ],
          8: [10, 8, -7, 70, 4 / 5, -1, "A and B when u = −15 and v = −2", "A", -12, "B", -30],
          9: [3, -21, 4, 30, -7, 5 / 2, "A and B when u = −2 and v = −8", "A", 14, "B", 40],
          10: [
            6,
            -15,
            2,
            -18,
            -5 / 2,
            -3 / 2,
            "u when A = 10. Then use this u to find v when B = −42",
            "u",
            -4,
            "v",
            -7,
          ],
          11: [-1, -11, -3, -18, 11, -6, "A and B when u = 4 and v = 1/2", "A", 44, "B", -12],
        } as Record<
          number,
          [number, number, number, number, number, number, string, string, number, string, number]
        >
      )[form];
      return q(
        `A varies directly as u. When u = ${show(u)}, A = ${show(a)}. B varies jointly as u and v. When u = ${show(u)} and v = ${show(v)}, B = ${show(b)}. Find both constants of variation. Find ${find}. Then classify the equation ${equation}, where x, y and z are variables.`,
        [
          ["Constant of variation for A", k1],
          ["Constant of variation for B", k2],
          [`Value of ${l1}`, a1],
          [`Value of ${l2}`, a2],
          classify,
        ],
        hint,
      );
    },
  },
  {
    id: "math.us-hs.skill.solve-a-rational-inequality-by-graph-comparison",
    make: (form) => {
      // f, g, relation, c and h of f, slope and intercept of g, window, intersections, leftmost interval.
      const [f, g, relation, c, h, line, view, meets, start] = (
        [
          ["6/x", "x − 1", "≥", 6, 0, [1, -1], [-5, 5], [-2, 3], true],
          ["4/(x − 1)", "2", "≤", 4, 1, [0, 2], [-4, 6], [3], true],
          ["−2/(x − 1)", "−x", "<", -2, 1, [-1, 0], [-5, 5], [-1, 2], true],
          ["−8/(x + 1)", "x − 5", "≤", -8, -1, [1, -5], [-5, 5], [1, 3], false],
          ["−3/(x + 2)", "1", ">", -3, -2, [0, 1], [-7, 3], [-5], false],
          ["4/(x − 2)", "−x − 3", ">", 4, 2, [-1, -3], [-4, 6], [-2, 1], false],
          ["4/x", "2x − 2", "≤", 4, 0, [2, -2], [-5, 5], [-1, 2], false],
          ["−6/x", "−2", "≥", -6, 0, [0, -2], [-5, 5], [3], true],
          ["2/(x − 1)", "x − 2", ">", 2, 1, [1, -2], [-4, 6], [0, 3], true],
          ["−6/(x + 2)", "−x − 1", "≥", -6, -2, [-1, -1], [-6, 4], [-4, 1], false],
          ["3/(x − 2)", "−1", "<", 3, 2, [0, -1], [-4, 6], [-1], false],
          ["4/x", "x/2 + 1", "<", 4, 0, [1 / 2, 1], [-5, 5], [-4, 2], false],
        ] as [string, string, string, number, number, Point, Point, number[], boolean][]
      )[form];
      const critical: Critical[] = [
        ...meets.map((x): Critical => [x, "zero"]),
        [h, "pole"] as Critical,
      ].sort((s, t) => s[0] - t[0]);
      return q(
        `The solid curve is f(x) = ${f}. The dashed line is g(x) = ${g}. Use the graphs to solve f(x) ${relation} g(x).`,
        [
          ["Input x where f is undefined", h],
          ...(meets.length === 1
            ? [["x-coordinate of the intersection", meets[0]] as Field]
            : [
                ["Smaller x-coordinate of an intersection", meets[0]] as Field,
                ["Larger x-coordinate of an intersection", meets[1]] as Field,
              ]),
          solutionSet(critical, start, relation === "<" || relation === ">"),
        ],
        "Mark the intersections and the vertical asymptote on the x-axis. On each interval, decide which graph is higher.",
        hyperbola(c, h, 0, line, view),
      );
    },
  },
  {
    id: "math.us-hs.skill.solve-rational-equations-by-graphing",
    make: (form) => {
      const [f, g, excluded, solutions, chart] = (
        [
          ["6/x", "x + 1", 0, [-3, 2], hyperbola(6, 0, 0, [1, 1])],
          ["−6/(x + 1)", "3", -1, [-3], hyperbola(-6, -1, 0, [0, 3], [-6, 4])],
          ["4/x", "−x + 4", 0, [2], hyperbola(4, 0, 0, [-1, 4], [-4, 6])],
          ["2/(x − 1) + 1", "1", 1, [], hyperbola(2, 1, 1, [0, 1], [-4, 6])],
          ["(x² + x − 6)/(x − 2)", "5", 2, [], gapLine(3, 2, [0, 5], [-5, 5])],
          ["3/(x − 2)", "x", 2, [-1, 3], hyperbola(3, 2, 0, [1, 0], [-3, 7])],
          ["4/(x + 3)", "x", -3, [-4, 1], hyperbola(4, -3, 0, [1, 0], [-6, 4])],
          ["2/(x + 2) − 1", "−x", -2, [-1, 0], hyperbola(2, -2, -1, [-1, 0], [-6, 4])],
          ["−3/x", "x", 0, [], hyperbola(-3, 0, 0, [1, 0])],
          ["(x² − x − 2)/(x + 1)", "−x + 4", -1, [3], gapLine(-2, -1, [-1, 4], [-3, 7])],
          ["1/(x − 3) + 2", "3", 3, [4], hyperbola(1, 3, 2, [0, 3], [-2, 8])],
          ["4/(x − 1)", "2x", 1, [-1, 2], hyperbola(4, 1, 0, [2, 0])],
        ] as [string, string, number, number[], Chart][]
      )[form];
      return q(
        `The solid graph is f(x) = ${f}. The dashed line is g(x) = ${g}. Use the graphs to solve f(x) = g(x). Check each solution in the equation.`,
        [
          ["Input x where f is undefined", excluded],
          ["Number of solutions", solutions.length],
          [
            "Sum of the solutions (enter 0 if there is no solution)",
            solutions.reduce((s, x) => s + x, 0),
          ],
        ],
        "A solution is the x-coordinate of a point that is on both graphs. An excluded input cannot be a solution.",
        chart,
      );
    },
  },
  {
    id: "math.us-hs.skill.solve-rational-equations-in-one-variable",
    make: (form) => {
      const clear =
        "Factor each denominator. Multiply each term by the least common denominator. Then compare each candidate with the excluded values.";
      const contexts: Record<number, () => ReturnType<typeof q>> = {
        8: () =>
          q(
            "A chemist has 50 mL of a 20% acid solution. The chemist adds x mL of a 75% acid solution to make a 50% acid solution. Write a rational equation for the concentration and solve it.",
            [
              ["Acid in the first solution (mL)", 10],
              ["Volume x to add (mL)", 60],
              ["Total volume of the mixture (mL)", 110],
            ],
            "Divide the total amount of acid by the total volume. Set this fraction equal to the new concentration.",
          ),
        9: () =>
          q(
            "Pump A fills a tank alone in x hours. Pump B needs 5 hours more than pump A to fill the tank alone. Together, the pumps fill the tank in 6 hours. Solve 1/x + 1/(x + 5) = 1/6 and use the context.",
            [
              ["Smaller candidate for x", -3],
              ["Larger candidate for x", 10],
              ["Time for pump B alone (hours)", 15],
            ],
            "Multiply each term by 6x(x + 5). A time must be positive.",
          ),
        10: () =>
          q(
            "A boat moves at 12 miles per hour in still water. It goes 18 miles upstream in the same time that it goes 30 miles downstream. Write a rational equation for the speed c of the current and solve it.",
            [
              ["Speed of the current (miles per hour)", 3],
              ["Time for the upstream trip (hours)", 2],
            ],
            "Time is distance divided by speed. The current decreases the upstream speed and increases the downstream speed.",
          ),
      };
      if (contexts[form]) return contexts[form]();
      const [equation, excluded, candidates, valid] = (
        {
          0: ["5/(x − 2) − 3/(x + 1) = 19/(x² − x − 2)", [-1, 2], [4], [4]],
          1: ["4/(x − 3) − 2/(x + 1) = 16/(x² − 2x − 3)", [-1, 3], [3], []],
          2: ["12/x − 12/(x + 2) = 1", [-2, 0], [-6, 4], [-6, 4]],
          3: ["x/(x − 2) + 3/(x + 1) = 6/(x² − x − 2)", [-1, 2], [-6, 2], [-6]],
          4: ["7/(x + 4) + 2/(x − 1) = −17/(x² + 3x − 4)", [-4, 1], [-2], [-2]],
          5: ["x/(x + 3) − 2/(x − 1) = 12/(x² + 2x − 3)", [-3, 1], [-3, 6], [6]],
          6: ["(x + 5)/(3x − 6) + x/(3x − 6) = (x + 1)/(x − 2)", [2], [2], []],
          7: ["x/(x + 6) = 1/x", [-6, 0], [-2, 3], [-2, 3]],
          11: ["x/(x − 2) − 1/(x + 1) = (x + 4)/(x² − x − 2)", [-1, 2], [-1, 2], []],
        } as Record<number, [string, number[], number[], number[]]>
      )[form];
      const limits: Field[] =
        excluded.length === 1
          ? [["Excluded value of x", excluded[0]]]
          : [
              ["Smaller excluded value of x", excluded[0]],
              ["Larger excluded value of x", excluded[1]],
            ];
      if (candidates.length === 1) {
        return q(
          `Solve ${equation}. Find the excluded values. Clear the denominators to find the candidate. Then check the candidate.`,
          [
            ...limits,
            ["Candidate after you clear the denominators", candidates[0]],
            pick(
              "Solution of the original equation",
              [
                "The candidate is the only solution",
                "There is no solution",
                "All real numbers except the excluded values",
              ],
              valid.length ? "The candidate is the only solution" : "There is no solution",
            ),
          ],
          clear,
        );
      }
      const results = [
        "Both candidates",
        "Only the smaller candidate",
        "Only the larger candidate",
        "Neither candidate",
      ];
      const result =
        valid.length === 2 ? 0 : valid.length === 0 ? 3 : valid[0] === candidates[0] ? 1 : 2;
      return q(
        `Solve ${equation}. Find the excluded values. Clear the denominators to find two candidates. Then check both candidates.`,
        [
          ...limits,
          ["Smaller candidate after you clear the denominators", candidates[0]],
          ["Larger candidate after you clear the denominators", candidates[1]],
          pick("Solutions of the original equation", results, results[result]),
        ],
        clear,
      );
    },
  },
  {
    id: "math.us-hs.skill.solve-rational-inequalities-in-one-variable",
    make: (form) => {
      const [inequality, poles, zeros, start, strict] = (
        [
          ["3/(x − 2) > 1", [2], [5], false, true],
          ["12/x − 12/(x + 2) ≥ 1", [-2, 0], [-6, 4], false, false],
          ["(x + 4)/(x − 1) ≤ 2", [1], [6], true, false],
          ["1/(x − 1) + 3/(x + 3) > 1", [-3, 1], [-1, 3], false, true],
          ["2/(x + 1) ≥ −1", [-1], [-3], true, false],
          ["x/(x + 6) < 1/x", [-6, 0], [-2, 3], false, true],
          ["5/(x + 4) ≤ 2/(x − 2)", [-4, 2], [6], true, false],
          ["4/(x − 1) > 1/(x + 2)", [-2, 1], [-3], false, true],
          ["x − 8/x ≥ 2", [0], [-2, 4], false, false],
          ["6/(x + 3) < −2", [-3], [-6], false, true],
          ["x/(x − 1) + 2/(x + 2) ≤ 1", [-2, 1], [0], true, false],
          ["x/(x + 1) − 2/(x − 3) ≤ 3/2", [-1, 3], [-5, 1], true, false],
        ] as [string, number[], number[], boolean, boolean][]
      )[form];
      const critical: Critical[] = [
        ...poles.map((x): Critical => [x, "pole"]),
        ...zeros.map((x): Critical => [x, "zero"]),
      ].sort((s, t) => s[0] - t[0]);
      const list = (values: number[], one: string, many: string): Field[] =>
        values.length === 1
          ? [[one, values[0]]]
          : [
              [`Smaller ${many}`, values[0]],
              [`Larger ${many}`, values[1]],
            ];
      return q(
        `Solve ${inequality}. Write the inequality with 0 on the right side and one fraction on the left side. Find the excluded values and the zeros of that fraction. Then test each interval.`,
        [
          ...list(poles, "Excluded value of x", "excluded value of x"),
          ...list(zeros, "Zero of the fraction", "zero of the fraction"),
          solutionSet(critical, start, strict),
        ],
        "Subtract the right side from both sides. Do not multiply by an expression that can be negative.",
      );
    },
  },
  {
    id: "math.us-hs.skill.classify-sampling-methods-and-identify-bias-in-samples-and-s",
    make: (form) => {
      const [text, method, bias, words] = (
        [
          [
            "A librarian wants the opinions of all library members. She asks the first 30 members who come in on Saturday morning. All 30 answer. The question is “Do you agree that our wonderful library needs more money?”",
            "Convenience",
            "under",
            "lead",
          ],
          [
            "A school wants the opinions of all its students about a study app. It puts a link on its website, and any student can open it and answer. The question is “How satisfied or dissatisfied are you with the app?”",
            "Self-selected",
            "self",
            "ok",
          ],
          [
            "A town wants the opinions of all its 4,000 households. It uses the full list of households. It starts at a random name and then selects every 20th household. All selected households answer. The question is “Should the town build a new park and a new pool?”",
            "Systematic",
            "none",
            "two",
          ],
          [
            "A school wants to know about the homework of all its students. It divides the full roster by grade. Then a computer selects 25 students at random from each grade. All selected students answer. The question is “How many hours of homework did you do last night?”",
            "Stratified",
            "none",
            "ok",
          ],
          [
            "A company wants the opinions of all its 3,000 employees. A computer selects 200 names at random from the full list and sends an email to each person. Only 31 people answer. The question is “Don’t you think that the new schedule is unfair?”",
            "Simple random",
            "silent",
            "lead",
          ],
          [
            "A health group wants to know about the exercise of all adults in a city. It asks every fifth adult who enters a gym. All of them answer. The question is “On how many days did you exercise last week?”",
            "Systematic",
            "under",
            "ok",
          ],
          [
            "A radio station wants the opinions of all its listeners. It asks them to call and give an answer. The question is “Should the city increase parking fees and close Main Street to cars?”",
            "Self-selected",
            "self",
            "two",
          ],
          [
            "A student wants to know how all students at the school travel. He asks the students at his lunch table because they are near him. All of them answer. The question is “How do you usually travel to school?”",
            "Convenience",
            "under",
            "ok",
          ],
          [
            "A hotel wants the opinions of all guests of last year. It divides the full guest list by room type. Then it selects 50 guests at random from each type and sends a letter to each one. Most of these guests do not answer. The question is “Were the room and the breakfast good?”",
            "Stratified",
            "silent",
            "two",
          ],
          [
            "A coach wants the opinions of all 90 players in a club. She puts all 90 names in a box, mixes them and takes 15 names. All 15 players answer. The question is “Wouldn’t you prefer the attractive new uniform to the old one?”",
            "Simple random",
            "none",
            "lead",
          ],
          [
            "A mayor wants the opinions of all adults in a town. A computer selects 150 names at random from a list of homeowners. The list does not include people who rent. All 150 answer. The question is “Do you support or oppose a new bus route?”",
            "Simple random",
            "under",
            "ok",
          ],
          [
            "A restaurant wants the opinions of all its customers. It leaves cards on a table near the door. A customer can take a card, answer and put it in a box. The question is “How much did you enjoy our excellent service?”",
            "Self-selected",
            "self",
            "lead",
          ],
        ] as [string, string, keyof typeof sampleBias, keyof typeof wording][]
      )[form];
      return q(
        `${text} Classify the sample. Then look for bias in the sample and in the question.`,
        [
          pick("Sampling method", samplingMethods, method),
          pick("Main source of bias in the sample", Object.values(sampleBias), sampleBias[bias]),
          pick("Wording of the question", Object.values(wording), wording[words]),
        ],
        "Decide how each person gets into the sample. Compare the people who can answer with the population. Then read the question again.",
      );
    },
  },
  {
    id: "math.us-hs.skill.distinguish-among-sample-surveys-experiments-and-observation",
    make: (form) => {
      // The first population and the first sample are correct.
      const [text, type, populations, sample] = (
        [
          [
            "A phone company wants to know what its customers think of its service. It selects 300 customers at random and sends each one five questions. All 300 answer.",
            0,
            [
              "All customers of the company",
              "The 300 selected customers",
              "All people with a phone",
            ],
            [
              "The 300 customers who answer",
              "All customers of the company",
              "The customers who like the service",
            ],
          ],
          [
            "A researcher wants to know if a new fertilizer helps the tomato plants of a farm. She selects 80 plants at random from the farm. She gives the fertilizer to 40 of them, selected at random. She gives no fertilizer to the other 40. She compares the mass of the tomatoes.",
            1,
            [
              "All tomato plants on the farm",
              "The 80 selected plants",
              "The plants that get fertilizer",
            ],
            [
              "The 80 selected plants",
              "Only the 40 plants that get fertilizer",
              "All tomato plants on the farm",
            ],
          ],
          [
            "A doctor wants to compare the sleep of patients who drink coffee and patients who do not. He selects 120 patients of his clinic at random. He uses their medical records to put them in two groups. He does not change what they drink.",
            2,
            [
              "All patients of the clinic",
              "The 120 selected patients",
              "All patients who drink coffee",
            ],
            [
              "The 120 patients with selected records",
              "Only the patients who drink coffee",
              "All patients of the clinic",
            ],
          ],
          [
            "A biologist wants to know how the sea lions at a zoo use their time. She selects 12 of the sea lions at random. She watches them from a distance and writes down what they do.",
            2,
            ["All sea lions at the zoo", "The 12 selected sea lions", "All animals at the zoo"],
            [
              "The 12 sea lions that she watches",
              "All sea lions at the zoo",
              "The sea lions that sleep",
            ],
          ],
          [
            "A teacher wants to know if short breaks help the seniors of a school on a test. She selects 60 seniors at random. A computer puts each one in a group with a break or a group with no break. All of them take the same test.",
            1,
            ["All seniors at the school", "The 60 selected seniors", "All students at the school"],
            [
              "The 60 selected seniors",
              "Only the seniors who take a break",
              "All seniors at the school",
            ],
          ],
          [
            "A city wants to know how many residents support a new bridge. It calls 500 residents, selected at random, and asks each one for an opinion. All 500 answer.",
            0,
            [
              "All residents of the city",
              "The residents who support the bridge",
              "The 500 residents who get a call",
            ],
            [
              "The 500 residents who get a call",
              "All residents of the city",
              "All drivers in the city",
            ],
          ],
          [
            "A store manager wants to know how long customers wait in line. He selects 90 customers at random during one week. He uses the store camera to measure the time of each one. He does not speak to them.",
            2,
            [
              "All customers of the store in that week",
              "The 90 customers on the camera record",
              "The customers who wait too long",
            ],
            [
              "The 90 customers with a measured time",
              "All customers of the store in that week",
              "All employees of the store",
            ],
          ],
          [
            "A shoe company wants to know if a new sole improves the running times of the members of a club. It selects 50 members at random. A coin toss decides if each runner gets the new sole or the old sole. The company compares the times.",
            1,
            [
              "All members of the running club",
              "The 50 selected runners",
              "The runners with the new sole",
            ],
            [
              "The 50 selected runners",
              "Only the runners with the new sole",
              "All members of the running club",
            ],
          ],
          [
            "A theater wants to learn which type of play its ticket holders prefer. It selects 200 ticket holders at random. Each one marks a choice on a card and returns it.",
            0,
            [
              "All ticket holders of the theater",
              "The 200 people who return a card",
              "All people who like plays",
            ],
            [
              "The 200 people who return a card",
              "All ticket holders of the theater",
              "The actors in the plays",
            ],
          ],
          [
            "A coach wants to compare the injuries of the league’s players who stretch each day and players who do not. The players already have these habits. The coach selects 140 players of the league at random and counts their injuries in the team reports.",
            2,
            [
              "All players in the league",
              "The 140 players in the comparison",
              "The players who had an injury",
            ],
            [
              "The 140 selected players",
              "Only the players who stretch each day",
              "All players in the league",
            ],
          ],
          [
            "A bakery wants to know how its regular buyers rate the taste of its bread. It selects 75 regular buyers at random and asks each one to give the bread a score from 1 to 10. It gives the same bread to all of them.",
            0,
            [
              "All regular buyers at the bakery",
              "The 75 selected buyers",
              "All people who eat bread",
            ],
            [
              "The 75 buyers who give a score",
              "All regular buyers at the bakery",
              "The buyers who give a score of 10",
            ],
          ],
          [
            "A hospital wants to know if music decreases the heart rate of its adult patients. It selects 100 adult patients at random. It plays music for a random half of them and no music for the other half. Then a nurse measures each heart rate.",
            1,
            [
              "All adult patients at the hospital",
              "The 100 selected patients",
              "The patients who hear music",
            ],
            [
              "The 100 selected patients",
              "Only the 50 patients who hear music",
              "All adult patients at the hospital",
            ],
          ],
        ] as [string, number, string[], string[]][]
      )[form];
      return q(
        `${text} Classify the study. Identify the population and the sample.`,
        [
          pick("Type of study", studyTypes, studyTypes[type]),
          first("Population", populations),
          first("Sample", sample),
        ],
        "Ask what the researcher does. Does the researcher ask questions, give a treatment to some subjects, or only record what occurs?",
      );
    },
  },
  {
    id: "math.us-hs.skill.evaluate-conclusions-from-a-study",
    make: (form) => {
      const chance = "Chance alone rarely gives a difference this large.";
      const [text, numbers, conclusions, reason] = (
        [
          [
            `A computer puts 6 similar plants from one greenhouse in two groups at random. The plants with a new food grow 14, 17 and 20 cm. The plants with no food grow 8, 9 and 10 cm. ${chance}`,
            [
              ["Mean growth with the new food (cm)", 17],
              ["Mean growth with no food (cm)", 9],
            ],
            [
              "The new food caused more growth in these plants.",
              "The study cannot show a cause, because it only records plants.",
              "The new food increases the growth of every type of plant.",
            ],
            "assigned",
          ],
          [
            "A school looks at its records. Five students who chose to play in the band have grade averages of 91, 84, 88, 95 and 87. Four students who did not choose the band have grade averages of 80, 76, 85 and 79.",
            [
              ["Mean for the band students", 89],
              ["Mean for the other students", 80],
            ],
            [
              "In these records, the band students have a higher mean grade average.",
              "Playing in the band caused the higher grade averages.",
              "Every student in the band has a higher grade average than every other student.",
            ],
            "existing",
          ],
          [
            "A computer selects 250 of the 2,000 students at a high school at random. All 250 answer a survey. Of these, 90 students want a later start time.",
            [
              ["Percent of the sample that wants a later start time", 36],
              ["Estimated number of students at the school who want it", 720],
            ],
            [
              "About 36% of the students at this school want a later start time.",
              "Exactly 36% of the students at this school want a later start time.",
              "About 36% of all high school students in the country want a later start time.",
            ],
            "random",
          ],
          [
            "A news website asks its readers to vote on a new tax for the city. Of the 800 readers who vote, 680 oppose the tax.",
            [
              ["Percent of the votes that oppose the tax", 85],
              ["Number of votes that do not oppose the tax", 120],
            ],
            [
              "Of the readers who voted, 85% oppose the tax.",
              "About 85% of the adults in the city oppose the tax.",
              "The website caused people to oppose the tax.",
            ],
            "volunteer",
          ],
          [
            "A mall records its visitors. Of 150 teens who pass a table, 93 take a free drink. Of 200 adults who pass the table, 40 take a free drink.",
            [
              ["Percent of the teens who take a drink", 62],
              ["Percent of the adults who take a drink", 20],
            ],
            [
              "At this table, teens took a drink at a higher rate than adults.",
              "Age is the cause of the difference between the rates.",
              "All teens like this drink more than all adults do.",
            ],
            "existing",
          ],
          [
            `A trainer puts 8 runners from one team in two groups at random. After four weeks, the runners with a new plan cut their times by 9, 12, 7 and 12 seconds. The runners with the old plan cut their times by 3, 5, 2 and 6 seconds. ${chance}`,
            [
              ["Mean decrease with the new plan (seconds)", 10],
              ["Mean decrease with the old plan (seconds)", 4],
            ],
            [
              "The new plan caused a larger mean decrease for these runners.",
              "The new plan gives every runner in the world a decrease of 10 seconds.",
              "The runners with the new plan chose a better plan, so no cause is possible.",
            ],
            "assigned",
          ],
          [
            "A gym puts forms near its door. A total of 60 members decide to complete a form, and 48 of them rate the gym as excellent. The gym has 1,500 members.",
            [
              ["Percent of the forms with a rating of excellent", 80],
              ["Percent of the members who completed a form", 4],
            ],
            [
              "Of the members who completed a form, 80% rate the gym as excellent.",
              "About 1,200 of the 1,500 members rate the gym as excellent.",
              "The forms made the members like the gym more.",
            ],
            "volunteer",
          ],
          [
            "A city has 12,000 registered voters. A computer selects 400 of them at random. All 400 answer, and 220 support a new library.",
            [
              ["Percent of the sample that supports the library", 55],
              ["Estimated number of registered voters who support it", 6600],
            ],
            [
              "About 55% of the registered voters in this city support the library.",
              "About 55% of all residents, children included, support the library.",
              "Exactly 6,600 registered voters support the library.",
            ],
            "random",
          ],
          [
            "A researcher records six streets. Three streets that already had speed cameras had 4, 7 and 4 accidents last year. Three streets that had no cameras had 12, 9 and 15 accidents.",
            [
              ["Mean for the streets with cameras", 5],
              ["Mean for the streets with no cameras", 12],
            ],
            [
              "In this study, the streets with cameras had a lower mean number of accidents.",
              "The cameras prevented a mean of 7 accidents per street.",
              "A camera will decrease the accidents on every street.",
            ],
            "existing",
          ],
          [
            "A singer asks followers to answer an online poll. Of the 1,250 followers who decide to answer, 800 prefer the new album to the old one.",
            [
              ["Percent of the answers that prefer the new album", 64],
              ["Percent of the answers that do not prefer the new album", 36],
            ],
            [
              "Of the followers who answered, 64% prefer the new album.",
              "About 64% of all people who listen to music prefer the new album.",
              "The poll shows that the new album will sell more copies than the old one.",
            ],
            "volunteer",
          ],
          [
            "A factory makes 9,000 lamps in one day. A worker selects 180 of these lamps at random and tests all of them. Of the 180 lamps, 9 do not work.",
            [
              ["Percent of the sample that does not work", 5],
              ["Estimated number of lamps from that day that do not work", 450],
            ],
            [
              "About 5% of the lamps made that day do not work.",
              "About 5% of all lamps from every factory do not work.",
              "Exactly 9 of the 9,000 lamps do not work.",
            ],
            "random",
          ],
          [
            `A teacher uses a coin toss to put each student of one class in a quiet room or in a room with music. The five test scores in the quiet room are 85, 90, 78, 92 and 80. The five scores in the room with music are 70, 74, 68, 77 and 71. ${chance}`,
            [
              ["Mean score in the quiet room", 85],
              ["Mean score in the room with music", 72],
            ],
            [
              "The quiet room caused a higher mean score than music for these students.",
              "Music decreases the test score of every student in every school.",
              "The study shows no relation between music and the scores of these students.",
            ],
            "assigned",
          ],
        ] as [string, Field[], string[], keyof typeof reasons][]
      )[form];
      return q(
        `${text} Calculate the results. Then select the conclusion that the study supports.`,
        [
          ...numbers,
          first("Conclusion that the study supports", conclusions),
          pick(
            "Fact about the design that decides which conclusion is correct",
            Object.values(reasons),
            reasons[reason],
          ),
        ],
        "Decide how the groups or the sample were formed. Random assignment and random selection support different conclusions.",
      );
    },
  },
  {
    id: "math.us-hs.skill.identify-a-systematic-sample",
    make: (form) => {
      const j = Math.floor(form / 2);
      if (form % 2 === 0) {
        // Context, N, k, start, position, other plans, item, populations.
        const [text, total, k, start, position, item, others, populations] = (
          [
            [
              "A factory makes 600 phones in one day and numbers them from 1 to 600. A manager wants to know how many phones from that day work correctly.",
              600,
              15,
              4,
              5,
              "phone",
              [
                "Put the phones in groups by color. Select 10 phones at random from each color.",
                "Inspect the 40 phones that are nearest to the door.",
              ],
              [
                "All 600 phones made that day",
                "The phones that the manager inspects",
                "All phones of every company",
              ],
            ],
            [
              "A school has 960 students on a numbered roster. The principal wants to know how the students travel to school.",
              960,
              24,
              17,
              4,
              "student",
              [
                "A computer selects 40 roster numbers at random.",
                "Ask the students who volunteer after a meeting.",
              ],
              [
                "All 960 students at the school",
                "The students who take the bus",
                "The students that the principal asks",
              ],
            ],
            [
              "An orchard has 450 numbered apple trees. The owner wants to know how many of the trees have a disease.",
              450,
              9,
              2,
              7,
              "tree",
              [
                "Inspect the first 50 trees near the house.",
                "Divide the orchard into 5 areas. Select 10 trees at random from each area.",
              ],
              [
                "All 450 apple trees in the orchard",
                "The trees that have the disease",
                "The trees that the owner inspects",
              ],
            ],
            [
              "A bank has 2,400 numbered accounts. An auditor wants to know how many of these accounts have an error.",
              2400,
              30,
              11,
              6,
              "account",
              [
                "A computer selects 80 account numbers at random.",
                "Divide the accounts by type. Select 20 accounts at random from each type.",
              ],
              [
                "All 2,400 accounts at the bank",
                "The accounts that the auditor examines",
                "All accounts at all banks",
              ],
            ],
            [
              "A concert has 1,750 guests with numbered tickets. The planner wants to know how far the guests travel.",
              1750,
              35,
              23,
              3,
              "ticket",
              [
                "Put a link on a website and use each answer that comes in.",
                "Put all the ticket numbers in a box, mix them and take 50 numbers.",
              ],
              [
                "All 1,750 guests at the concert",
                "The guests who travel by car",
                "The guests in the sample",
              ],
            ],
            [
              "A library has 3,600 numbered books. A worker wants to know how many of the books have damage.",
              3600,
              45,
              8,
              9,
              "book",
              [
                "Inspect the 80 books that are easiest to reach.",
                "A computer selects 80 book numbers at random.",
              ],
              [
                "All 3,600 books in the library",
                "The books that have damage",
                "The books that the worker inspects",
              ],
            ],
          ] as [string, number, number, number, number, string, string[], string[]][]
        )[j];
        const plans = lettered(
          [
            `Select a random start from 1 to ${k}. The start is ${item} ${start}. Then select every ${k}th ${item} after it.`,
            ...others,
          ],
          [0, 1, 2, 1, 2, 0][j],
        );
        return q(
          `${text} There are three plans. ${plans.text} Identify the plan that gives a systematic sample. Use that plan for the next answers.`,
          [
            pick("Systematic sample", letters, plans.correct),
            first("Population", populations),
            ["Number of items in the systematic sample", total / k],
            [
              `Number of the ${item} in position ${position} of the systematic sample`,
              start + (position - 1) * k,
            ],
          ],
          "A systematic sample has one fixed interval between items. Divide the population size by the interval to find the sample size.",
        );
      }
      // Items, N, k, start, two selections with no fixed interval.
      const [items, total, k, start, others] = (
        [
          ["households in a town", 1200, 20, 7, ["7, 19, 52, 60, 91", "10, 20, 40, 80, 160"]],
          ["patients of a clinic", 540, 18, 5, ["1, 4, 9, 16, 25", "3, 31, 44, 78, 90"]],
          ["cars in a parking area", 312, 13, 9, ["6, 12, 24, 48, 96", "9, 20, 35, 41, 66"]],
          ["members of a club", 875, 25, 16, ["16, 38, 66, 90, 121", "2, 6, 18, 54, 162"]],
          ["seats in a stadium", 6400, 40, 31, ["5, 47, 81, 130, 155", "31, 62, 124, 248, 496"]],
          ["boxes in a warehouse", 1100, 22, 3, ["3, 21, 50, 68, 95", "1, 3, 6, 10, 15"]],
        ] as [string, number, number, number, string[]][]
      )[j];
      const fixed = Array.from({ length: 5 }, (_, n) => start + n * k).join(", ");
      const lists = lettered(
        [fixed, ...others].map((numbers) => `${numbers}, …`),
        [2, 0, 1, 2, 1, 0][j],
      );
      return q(
        `The ${total} ${items} have numbers from 1 to ${total}. Three samples start with these numbers. ${lists.text} One sample is systematic, and it continues to the end of the list. Identify it.`,
        [
          pick("Systematic sample", letters, lists.correct),
          ["Selection interval", k],
          ["Number of items in the systematic sample", total / k],
          first("Repeating pattern in the list with the greatest risk of bias", [
            `A pattern that repeats every ${k} numbers`,
            `A pattern that repeats every ${k - 1} numbers`,
            `A pattern that repeats every ${k + 1} numbers`,
          ]),
        ],
        "Subtract each number from the next number. Look for one fixed difference. A sample has bias if it always meets the same part of a pattern.",
      );
    },
  },
  {
    id: "math.us-hs.skill.plan-a-sample-survey-with-unbiased-questions",
    make: (form) => {
      // The first option of each list is correct.
      const [text, objectives, populations, plans, questions] = (
        [
          [
            "A music center will add one new class. It wants to know which class its 480 members prefer.",
            [
              "Learn which new class the members prefer",
              "Learn how many members play in a band",
              "Show that members want a drum class",
            ],
            ["All 480 members", "The members in the drum class", "All people who like music"],
            [
              "Select 60 names at random from the member list",
              "Ask the first 60 members who come in on Monday",
              "Ask members to complete a form if they want to",
            ],
            [
              "Which new class do you prefer: drums, guitar, piano or another class?",
              "Would you like an exciting new drum class?",
              "Which class and which day do you prefer?",
              "How many years ago did you become a member?",
            ],
          ],
          [
            "A prom committee wants to estimate how many of the juniors and seniors at the school will attend prom.",
            [
              "Estimate how many juniors and seniors will attend prom",
              "Find which prom music students prefer",
              "Persuade more students to attend prom",
            ],
            [
              "All juniors and seniors at the school",
              "All students who bought a prom ticket",
              "All students at the school",
            ],
            [
              "Select 40 juniors and 40 seniors at random from the class rosters",
              "Ask 80 students in the line for prom tickets",
              "Ask 80 friends of the committee members",
            ],
            [
              "Do you plan to attend prom: yes, no or not sure?",
              "You will not miss the best night of the year, will you?",
              "Do you plan to attend prom and the dinner?",
              "What color will you wear to prom?",
            ],
          ],
          [
            "A town wants to know how often its adult residents use the bus.",
            [
              "Learn how often adult residents use the bus",
              "Learn if bus riders like the drivers",
              "Prove that the town needs more buses",
            ],
            ["All adult residents of the town", "All people on the bus", "All bus drivers"],
            [
              "Select 300 adults at random from a list of all adult residents",
              "Ask 300 adults at the bus station",
              "Ask adults to call a number and give an answer",
            ],
            [
              "On how many days did you use the bus last week?",
              "Why don’t you use our clean and safe buses more often?",
              "Do you use the bus and the train each week?",
              "Do you think that the bus drivers are friendly?",
            ],
          ],
          [
            "A company wants to know if its employees would use an exercise room in its building.",
            [
              "Learn if employees would use an exercise room",
              "Learn how healthy the employees are",
              "Increase the number of employees who exercise",
            ],
            [
              "All employees who work in the building",
              "The employees who already exercise",
              "All adults who live near the building",
            ],
            [
              "Select every 10th name on the full employee list after a random start",
              "Ask the employees who come to work by bicycle",
              "Ask the managers on the top floor",
            ],
            [
              "If the building had an exercise room, would you use it: yes, no or not sure?",
              "Do you agree that a healthy person needs an exercise room?",
              "Would you use an exercise room and a new lunch room?",
              "How many hours do you sleep each night?",
            ],
          ],
          [
            "A restaurant wants to know how satisfied its customers of this month are with the menu.",
            [
              "Measure the satisfaction of this month’s customers with the menu",
              "Count the meals that the restaurant sells in one month",
              "Show that customers like the menu",
            ],
            [
              "All customers of this month",
              "The customers who order dessert",
              "The people who work in the kitchen",
            ],
            [
              "Select days and times at random, and ask each customer at those times",
              "Leave cards near the door for customers who want to write a comment",
              "Ask the customers who come each day",
            ],
            [
              "How satisfied or dissatisfied are you with the menu?",
              "What do you like most about our great menu?",
              "How satisfied are you with the menu and the prices?",
              "How did you learn about the restaurant?",
            ],
          ],
          [
            "A student council wants to know if the 1,100 students at the school support a longer lunch and a longer school day to permit it.",
            [
              "Learn if students support a longer lunch with a longer school day",
              "Learn which lunch food students like",
              "Convince the principal to make lunch longer",
            ],
            [
              "All 1,100 students at the school",
              "The members of the student council",
              "The students who buy lunch at school",
            ],
            [
              "Divide the roster by grade and select 30 students at random from each grade",
              "Ask the students who come to a council meeting",
              "Ask 120 students in the lunch line",
            ],
            [
              "Do you support or oppose a longer lunch if the school day is also longer?",
              "Do you want more time to relax with your friends at lunch?",
              "Should lunch be longer, and should the food be better?",
              "Do you bring your lunch from home?",
            ],
          ],
          [
            "A clinic wants to know how long its patients of last year waited for an appointment.",
            [
              "Estimate how long patients waited for an appointment",
              "Find which doctor the patients prefer",
              "Show that the clinic is fast",
            ],
            [
              "All patients of last year",
              "All people who live near the clinic",
              "The patients who made a complaint",
            ],
            [
              "Select 150 patients at random from the records of last year",
              "Call the 150 patients who made a complaint",
              "Ask the patients in the waiting room today",
            ],
            [
              "About how many days did you wait for your last appointment?",
              "How annoyed were you by the long wait for your appointment?",
              "Were the wait and the visit both too long?",
              "How far do you live from the clinic?",
            ],
          ],
          [
            "A city wants the opinions of its registered voters about a plan to make a street free of cars.",
            [
              "Learn if registered voters support or oppose the plan",
              "Count the cars that use the street each day",
              "Get enough votes to pass the plan",
            ],
            [
              "All registered voters in the city",
              "The owners of shops on the street",
              "All drivers who use the street",
            ],
            [
              "Select 500 names at random from the list of registered voters",
              "Ask 500 drivers who are on the street",
              "Put a poll on the website of a bicycle club",
            ],
            [
              "Do you support or oppose the plan to make the street free of cars?",
              "Should we stop dangerous cars from filling our street?",
              "Do you support a street free of cars and lower taxes?",
              "How many cars does your family own?",
            ],
          ],
          [
            "A book club has 90 members. It wants to know on which day most members can meet.",
            [
              "Find the day on which most members can meet",
              "Find how many books each member reads",
              "Show that Friday is the best day",
            ],
            [
              "All 90 members of the club",
              "The members who came to the last meeting",
              "All people who like to read",
            ],
            [
              "Put all 90 names in a box, mix them and take 30 names",
              "Ask the 30 members who came to the last Friday meeting",
              "Ask the 5 leaders of the club",
            ],
            [
              "On which days of the week can you come to a meeting?",
              "Friday is a good day for a meeting, isn’t it?",
              "Which day and which book do you prefer?",
              "How many books did you read last month?",
            ],
          ],
          [
            "A swim team wants to know if its 64 swimmers are satisfied with the practice time.",
            [
              "Measure the satisfaction of the swimmers with the practice time",
              "Measure the speed of the swimmers at practice",
              "Get the swimmers to accept the practice time",
            ],
            [
              "All 64 swimmers on the team",
              "The swimmers who are always early",
              "The parents of the swimmers",
            ],
            [
              "A computer selects 20 of the 64 names at random",
              "Ask the first 20 swimmers in the pool",
              "Ask the 20 fastest swimmers",
            ],
            [
              "How satisfied or dissatisfied are you with the practice time?",
              "Isn’t it terrible to start practice so early?",
              "Are you satisfied with the practice time and the coach?",
              "How long have you been on the team?",
            ],
          ],
          [
            "A museum wants to know how much the visitors of a new exhibit learned about space.",
            [
              "Learn how much the visitors think they learned about space",
              "Learn how much visitors spend in the gift shop",
              "Prove that the exhibit is the best one",
            ],
            [
              "All visitors of the new exhibit",
              "All people who study space",
              "The visitors who take a guided tour",
            ],
            [
              "Ask every 15th visitor who leaves the exhibit, after a random start",
              "Ask the visitors who stay to talk to a guide",
              "Send a poll to a club for people who study space",
            ],
            [
              "How much did you learn about space: nothing, a little, some or a lot?",
              "How much did our amazing exhibit teach you about space?",
              "Did you learn a lot and enjoy the exhibit?",
              "Did you visit the museum last year?",
            ],
          ],
          [
            "A farm market wants to know if the households in a village would buy fruit online.",
            [
              "Estimate how many households would buy fruit online",
              "Find which fruit grows best in the village",
              "Persuade households to buy fruit online",
            ],
            [
              "All households in the village",
              "The households that already buy online",
              "All households in the country",
            ],
            [
              "Number the households and use random numbers to select 70 of them",
              "Ask 70 people who shop at the market today",
              "Send an online form and use the answers that come back",
            ],
            [
              "Would you buy fruit online from the market: yes, no or not sure?",
              "Would you like to save time with easy online orders?",
              "Would you buy fruit and vegetables online?",
              "What is your favorite fruit?",
            ],
          ],
        ] as [string, string[], string[], string[], string[]][]
      )[form];
      return q(
        `${text} Plan a sample survey.`,
        [
          first("Objective of the survey", objectives),
          first("Population", populations),
          first("Fair way to select the sample", plans),
          first("Neutral question that measures the objective", questions),
        ],
        "Name the information that the group needs and the people that it describes. A fair plan gives all of those people a chance of selection. A neutral question asks one thing and suggests no answer.",
      );
    },
  },
  {
    id: "math.us-hs.skill.compare-theoretical-and-experimental-probabilities",
    make: (form) => {
      // Text, favorable outcomes, all outcomes, observed count, trials, event.
      const [text, good, all, hits, trials, event] = (
        [
          ["A fair six-sided die is rolled 90 times. A 4 appears 18 times.", 1, 6, 18, 90, "a 4"],
          ["A fair coin is tossed 80 times. It shows heads 36 times.", 1, 2, 36, 80, "heads"],
          [
            "A spinner has 5 equal sections. Two sections are red. In 150 spins, the spinner stops on red 60 times.",
            2,
            5,
            60,
            150,
            "red",
          ],
          [
            "A fair six-sided die is rolled 120 times. A number greater than 4 appears 35 times.",
            2,
            6,
            35,
            120,
            "a number greater than 4",
          ],
          [
            "A fair eight-sided die has the numbers 1 to 8. In 200 rolls, a multiple of 3 appears 58 times.",
            2,
            8,
            58,
            200,
            "a multiple of 3",
          ],
          [
            "A bag contains 3 red, 5 blue and 4 green marbles. A student takes one marble at random, records its color and puts it back. In 240 trials, the marble is blue 95 times.",
            5,
            12,
            95,
            240,
            "a blue marble",
          ],
          [
            "Two fair coins are tossed together 160 times. Both coins show heads 48 times.",
            1,
            4,
            48,
            160,
            "two heads",
          ],
          [
            "A standard deck has 52 cards, and 13 of them are hearts. A student takes one card at random, records it and puts it back. In 100 trials, the card is a heart 22 times.",
            13,
            52,
            22,
            100,
            "a heart",
          ],
          [
            "Two fair six-sided dice are rolled together 180 times. The sum is 7 in 30 of the rolls.",
            6,
            36,
            30,
            180,
            "a sum of 7",
          ],
          [
            "A spinner has 10 equal sections with the numbers 1 to 10. In 250 spins, it stops on a prime number 115 times.",
            4,
            10,
            115,
            250,
            "a prime number",
          ],
          [
            "A fair six-sided die is rolled 120 times. The numbers 1 to 6 appear 14, 22, 17, 25, 19 and 23 times, in that order.",
            3,
            6,
            70,
            120,
            "an even number",
          ],
          [
            "Two fair six-sided dice are rolled together 270 times. The sum is 5 in 24 of the rolls.",
            4,
            36,
            24,
            270,
            "a sum of 5",
          ],
        ] as [string, number, number, number, number, string][]
      )[form];
      const gap = hits * all - good * trials;
      const compare = [
        "Below the theoretical",
        "Equal to the theoretical",
        "Above the theoretical",
      ];
      return q(
        `${text} Compare the theoretical and experimental probabilities of ${event}. Give each probability as an exact fraction or decimal.`,
        [
          ["Theoretical probability", good / all],
          ["Experimental probability", hits / trials],
          pick("Experimental probability is", compare, compare[Math.sign(gap) + 1]),
          ["Difference: larger probability − smaller probability", Math.abs(gap) / (all * trials)],
        ],
        "Count the equally likely outcomes for the theoretical probability. Use the recorded results for the experimental probability.",
      );
    },
  },
  {
    id: "math.us-hs.skill.determine-whether-models-are-consistent-with-results-from-si",
    make: (form) => {
      // Model, percent model, size of one batch, result, direction, batches, frequency table [count, batches].
      const [text, [part, whole], size, observed, tail, unit, table] = (
        [
          [
            "A coach’s model says that a player makes 70% of free throws. The player makes 9 of the next 20 free throws.",
            [7, 10],
            20,
            9,
            -1,
            "free throws made",
            [
              [10, 2],
              [11, 4],
              [12, 6],
              [13, 5],
              [14, 8],
              [15, 10],
              [16, 8],
              [17, 6],
              [18, 1],
            ],
          ],
          [
            "A model says that a coin is fair. The coin shows 13 heads in 20 tosses.",
            [1, 2],
            20,
            13,
            1,
            "heads",
            [
              [3, 1],
              [5, 3],
              [6, 4],
              [7, 7],
              [8, 11],
              [9, 12],
              [10, 19],
              [11, 15],
              [12, 17],
              [13, 4],
              [14, 5],
              [15, 2],
            ],
          ],
          [
            "A company says that 1 of every 4 cereal boxes contains a prize. A family opens 24 boxes and finds 3 prizes.",
            [1, 4],
            24,
            3,
            -1,
            "prizes",
            [
              [2, 2],
              [3, 3],
              [4, 11],
              [5, 13],
              [6, 4],
              [7, 6],
              [8, 5],
              [9, 1],
              [10, 3],
              [11, 2],
            ],
          ],
          [
            "A seed company says that 80% of its seeds grow. A gardener plants 25 seeds, and 14 of them grow.",
            [4, 5],
            25,
            14,
            -1,
            "seeds that grow",
            [
              [14, 2],
              [15, 2],
              [16, 6],
              [17, 6],
              [18, 11],
              [19, 8],
              [20, 24],
              [21, 20],
              [22, 14],
              [23, 6],
              [24, 1],
            ],
          ],
          [
            "A bus company says that 90% of its buses are on time. A student records 30 buses, and 25 of them are on time.",
            [9, 10],
            30,
            25,
            -1,
            "buses on time",
            [
              [22, 1],
              [24, 2],
              [25, 4],
              [26, 10],
              [27, 12],
              [28, 9],
              [29, 12],
            ],
          ],
          [
            "The sign on a game says that a player wins 1 of every 5 spins. A player wins 11 of 25 spins.",
            [1, 5],
            25,
            11,
            1,
            "wins",
            [
              [1, 3],
              [2, 6],
              [3, 18],
              [4, 23],
              [5, 16],
              [6, 11],
              [7, 12],
              [8, 5],
              [9, 2],
              [10, 4],
            ],
          ],
          [
            "A model says that a six-sided die is fair. The die shows a 6 in 8 of 30 rolls.",
            [1, 6],
            30,
            8,
            1,
            "sixes",
            [
              [0, 2],
              [2, 2],
              [3, 6],
              [4, 7],
              [5, 9],
              [6, 11],
              [7, 7],
              [8, 3],
              [9, 2],
              [10, 1],
            ],
          ],
          [
            "A factory says that 5% of its parts have a defect. A worker inspects 40 parts and finds 6 parts with a defect.",
            [1, 20],
            40,
            6,
            1,
            "parts with a defect",
            [
              [0, 13],
              [1, 31],
              [2, 24],
              [3, 15],
              [4, 10],
              [5, 6],
              [6, 1],
            ],
          ],
          [
            "A model says that a baseball player gets a hit in 30% of the times at bat. The player gets 3 hits in the next 20 times at bat.",
            [3, 10],
            20,
            3,
            -1,
            "hits",
            [
              [1, 1],
              [2, 5],
              [3, 8],
              [4, 12],
              [5, 23],
              [6, 20],
              [7, 6],
              [8, 12],
              [9, 9],
              [10, 2],
              [11, 2],
            ],
          ],
          [
            "A mayor says that 60% of the residents support a plan. In a random sample of 40 residents, 15 support the plan.",
            [3, 5],
            40,
            15,
            -1,
            "residents who support the plan",
            [
              [19, 2],
              [20, 2],
              [21, 6],
              [22, 6],
              [23, 3],
              [24, 12],
              [25, 2],
              [26, 6],
              [27, 4],
              [28, 4],
              [30, 2],
              [32, 1],
            ],
          ],
          [
            "A weather model gives a 40% chance of rain for each day. It rains on 8 of the next 14 days. Treat the days as independent.",
            [2, 5],
            14,
            8,
            1,
            "days with rain",
            [
              [1, 1],
              [2, 2],
              [3, 4],
              [4, 13],
              [5, 6],
              [6, 9],
              [7, 8],
              [8, 3],
              [9, 2],
              [10, 1],
              [12, 1],
            ],
          ],
          [
            "A store says that half of its tickets win a discount. A customer gets 16 tickets, and 14 of them win.",
            [1, 2],
            16,
            14,
            1,
            "tickets that win",
            [
              [3, 2],
              [4, 3],
              [5, 8],
              [6, 8],
              [7, 11],
              [8, 25],
              [9, 16],
              [10, 14],
              [11, 13],
            ],
          ],
        ] as [string, Point, number, number, number, string, Point[]][]
      )[form];
      const batches = table.reduce((s, [, n]) => s + n, 0);
      const extreme = table
        .filter(([count]) => (count - observed) * tail >= 0)
        .reduce((s, [, n]) => s + n, 0);
      const event = `${observed} or ${tail < 0 ? "fewer" : "more"}`;
      return q(
        `${text} A computer uses the model to simulate ${batches} batches of ${size}. The list gives the number of ${unit}, with the number of batches in parentheses: ${table.map(([count, n]) => `${count} (${n})`).join(", ")}. Find how often the simulation gives ${event}. Use this rule: if that relative frequency is 0.05 or less, the result gives evidence against the model.`,
        [
          [
            `Expected number of ${unit} in one batch of ${size}, from the model`,
            (size * part) / whole,
          ],
          [`Relative frequency of ${event} in the simulation`, extreme / batches],
          pick(
            "Conclusion",
            verdictOptions,
            extreme / batches <= 0.05 ? verdicts.no : verdicts.yes,
          ),
        ],
        "Multiply the batch size by the model probability. Then add the batches that are at least as extreme as the real result, and divide by the number of batches.",
      );
    },
  },
  {
    id: "math.us-hs.skill.describe-distributions-by-finding-their-mean-and-standard-de",
    make: (form) => {
      const hint =
        "Find the mean first. Square each distance from the mean. Divide the sum of the squares by the number of values, and then take the square root.";
      if (form % 3 === 2) {
        const [text, nameA, a, nameB, b, unit] = (
          [
            [
              "Groups A and B each have five workers. The lists give the years of work of all the workers.",
              "A",
              [10, 12, 14, 16, 18],
              "B",
              [4, 9, 14, 19, 24],
              "years",
            ],
            [
              "Classes A and B each have four teams. The lists give the scores of all the teams.",
              "A",
              [60, 70, 80, 90],
              "B",
              [82, 84, 85, 89],
              "points",
            ],
            [
              "Streets A and B each have four houses. The lists give the ages of all the houses.",
              "A",
              [3, 5, 7, 9],
              "B",
              [23, 25, 27, 29],
              "years",
            ],
            [
              "Towns A and B recorded the noon temperature on the same four days. The lists give all the records.",
              "A",
              [-3, 0, 1, 6],
              "B",
              [1, 5, 9, 13],
              "°C",
            ],
          ] as [string, string, number[], string, number[], string][]
        )[(form - 2) / 3];
        const [pa, pb] = [population(a), population(b)];
        const options = ["Distribution A", "Distribution B", "The spreads are equal"];
        const wider = pa.deviation > pb.deviation ? 0 : pa.deviation < pb.deviation ? 1 : 2;
        return q(
          `${text} ${nameA}: ${a.map(show).join(", ")}. ${nameB}: ${b.map(show).join(", ")}. Find the population mean and the population standard deviation of each distribution. Then compare the spreads.`,
          [
            [`Mean of A (${unit})`, pa.mean],
            [`Standard deviation of A, to the nearest hundredth (${unit})`, pa.deviation],
            [`Mean of B (${unit})`, pb.mean],
            [`Standard deviation of B, to the nearest hundredth (${unit})`, pb.deviation],
            pick("Distribution with the greater spread around its mean", options, options[wider]),
          ],
          hint,
        );
      }
      const [text, values, unit] = (
        [
          [
            "A shelf has eight boxes. The numbers of toys in the boxes are 3, 5, 6, 6, 7, 8, 9 and 12.",
            [3, 5, 6, 6, 7, 8, 9, 12],
            "toys",
          ],
          [
            "A scientist recorded the temperature in °C on each day of a six-day trip. The records are −4, −1, 0, 3, 5 and 9.",
            [-4, -1, 0, 3, 5, 9],
            "°C",
          ],
          [
            "All ten students in a class took a quiz. Their scores are 12, 15, 15, 16, 18, 18, 19, 20, 22 and 25 points.",
            [12, 15, 15, 16, 18, 18, 19, 20, 22, 25],
            "points",
          ],
          [
            "All 20 families on a street gave the number of phones in the home. Two families have 1 phone, five have 2 phones, eight have 3 phones and five have 4 phones.",
            [1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4],
            "phones",
          ],
          [
            "A swim team has five members. Their times are 10.2, 10.6, 11.1, 11.4 and 12.2 seconds.",
            [10.2, 10.6, 11.1, 11.4, 12.2],
            "seconds",
          ],
          [
            "An office has seven workers. Their travel times to work are 20, 22, 23, 23, 24, 25 and 59 minutes.",
            [20, 22, 23, 23, 24, 25, 59],
            "minutes",
          ],
          [
            "A store sells six types of shoes. The prices are $44, $50, $51, $60, $65 and $90.",
            [44, 50, 51, 60, 65, 90],
            "$",
          ],
          [
            "A farm has eight goats. Their masses are 31, 34, 34, 37, 38, 40, 41 and 43 kg.",
            [31, 34, 34, 37, 38, 40, 41, 43],
            "kg",
          ],
        ] as [string, number[], string][]
      )[form - Math.floor((form + 1) / 3)];
      const { mean, deviation, within } = population(values);
      return q(
        `${text} These data are the full population. Find the population mean and the population standard deviation. Then count the values that are within one standard deviation of the mean.`,
        [
          [`Exact mean (${unit})`, mean],
          [`Population standard deviation, to the nearest hundredth (${unit})`, deviation],
          ["Number of values within one standard deviation of the mean", within],
        ],
        hint,
      );
    },
  },
];
