import { q, choice, round, samples, graphInputs, type Chart, type Field } from "../im3-questions";
import { FORMS, later, type SkillQuestions } from "./types";

const at = <T>(list: readonly T[], i: number): T =>
  list[((i % list.length) + list.length) % list.length];
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
/** A number with a real minus sign and commas for thousands. */
const m = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 6 }).replace("-", "−");
/** An exact fraction such as −3/4. */
function frac(top: number, bottom = 1) {
  const g = gcd(top, bottom) * Math.sign(bottom);
  return bottom / g === 1 ? m(top / g) : `${m(top / g)}/${bottom / g}`;
}
/** An exact multiple of π such as −3π/4. */
function pi(top: number, bottom = 1) {
  if (top === 0) return "0";
  const g = gcd(top, bottom);
  const n = Math.abs(top) / g;
  return `${top < 0 ? "−" : ""}${n === 1 ? "" : n}π${bottom / g === 1 ? "" : `/${bottom / g}`}`;
}
/** " + 4", " − 4" or an empty text for zero. The text must start with − when it is negative. */
const plus = (text: string) =>
  text === "0" ? "" : text.startsWith("−") ? ` − ${text.slice(1)}` : ` + ${text}`;
/** A time with its unit, for example 1 hour or 3 hours. */
const count = (n: number, unit: string) => `${m(n)} ${unit}${n === 1 ? "" : "s"}`;
const co = (a: number) => (a === 1 ? "" : a === -1 ? "−" : `${m(a)} `);
const pick = (label: string, options: readonly string[], correct: string) =>
  choice(label, correct, ...options.filter((option) => option !== correct));
const asPi = (label: string) => `${label}. Write it as nπ and enter n (a fraction is allowed)`;
const orFraction = ", as an integer or a fraction";

// Angles are whole multiples of π/12. A full turn is 24.
type Trig = "sin" | "cos" | "tan";
const turn = (u: number) => ((u % 24) + 24) % 24;
const reference = (u: number) => {
  const half = turn(u) % 12;
  return Math.min(half, 12 - half);
};
const sinSign = (u: number) => (turn(u) % 12 === 0 ? 0 : turn(u) < 12 ? 1 : -1);
const cosSign = (u: number) => sinSign(u + 6);
const sinText: Record<number, string> = { 0: "0", 2: "1/2", 3: "√2/2", 4: "√3/2", 6: "1" };
const tanText: Record<number, string> = { 0: "0", 2: "√3/3", 3: "1", 4: "√3" };
const signed = (s: number, text: string) => (s < 0 ? `−${text}` : text);
function exact(f: Trig, u: number) {
  if (f === "sin") return signed(sinSign(u), sinText[reference(u)]);
  if (f === "cos") return exact("sin", u + 6);
  return signed(sinSign(u) * cosSign(u), tanText[reference(u)]);
}
const both = (texts: string[]) => texts.flatMap((text) => [text, `−${text}`]);
const sineValues = both(["1/2", "√2/2", "√3/2"]);
const tangentValues = both(["√3/3", "1", "√3"]);
const values = (f: Trig) => (f === "tan" ? tangentValues : sineValues);
const quadrants = ["Quadrant I", "Quadrant II", "Quadrant III", "Quadrant IV"];
const quadrant = (x: number, y: number) => quadrants[y > 0 ? (x > 0 ? 0 : 1) : x < 0 ? 2 : 3];
const signs = [
  [-1, 1],
  [1, -1],
  [-1, -1],
  [1, 1],
] as const;
/** Right triangles: leg, leg, hypotenuse. */
const triples = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [24, 7, 25],
  [20, 21, 29],
  [12, 5, 13],
  [9, 40, 41],
  [4, 3, 5],
  [15, 8, 17],
  [12, 35, 37],
  [7, 24, 25],
  [21, 20, 29],
  [28, 45, 53],
] as const;

/** A wave from x = 0 to x = 10 with a highest point at (peak, max). */
function wave(max: number, min: number, period: number, peak: number): Chart {
  const late = peak + period;
  return {
    kind: "curve",
    points: samples(
      0,
      10,
      160,
      (x) => (max + min) / 2 + ((max - min) / 2) * Math.cos((2 * Math.PI * (x - peak)) / period),
    ),
    description: `A smooth wave from x = 0 to x = 10. One highest point is (${m(late)}, ${m(max)}). The lowest point immediately before it is (${m(late - period / 2)}, ${m(min)}).`,
  };
}
// Highest value, lowest value, period, first peak. Each peak and trough is on a grid point.
const waves = [
  [5, 1, 4, 1],
  [3, -5, 6, 2],
  [4, -2, 8, 1],
  [7, 2, 4, 3],
  [2, -5, 6, 1],
  [6, 0, 8, 2],
  [1, -4, 4, 2],
  [8, 3, 6, 4],
  [4, -6, 4, 1],
  [3, -6, 8, 1],
  [6, -1, 6, 3],
  [9, 5, 4, 2],
  [2, -4, 8, 2],
  [5, -4, 6, 1],
  [7, -1, 4, 3],
] as const;

const regions = ["0 ≤ t < T", "0 ≤ t ≤ T", "t > T", "t ≥ T"];
const relations = ["less than", "at most", "greater than", "at least"];
const setTypes = ["A < θ < B", "A ≤ θ ≤ B", "0 ≤ θ < A or B < θ < 2π", "0 ≤ θ ≤ A or B ≤ θ < 2π"];

function sinusoidGraph(seed: number) {
  const [max, min, period, peak] = at(waves, seed);
  return { max, min, period, peak, chart: wave(max, min, period, peak) };
}

// Mastery Advantage questions for the skills of batch 2.
// ---------- 914: trigonometric equations and inequalities ----------

const angleField = (label: string, u: number): Field => [asPi(label), u / 12];
const solutionFields = (list: number[]) =>
  list.map((u, i) =>
    angleField(
      `Solution ${i + 1}${i === 0 ? ", the least one" : i === list.length - 1 ? ", the greatest one" : ""}`,
      u,
    ),
  );
const ORDERED = "Enter all the solutions in this interval from the least to the greatest.";
/** The angles in one turn, in order, with the given exact sine or cosine. */
const specialAngles = (f: "sin" | "cos", value: string) =>
  [2, 3, 4, 8, 9, 10, 14, 15, 16, 20, 21, 22].filter((u) => exact(f, u) === value);
const EVERY =
  "Add each integer multiple of T to each of these angles. The results are all the solutions and no other angles. Find the least positive T";

function linearTrig(seed: number) {
  const t = Math.floor(seed / 4);
  const again = Math.floor(t / 10);
  const value = at(
    ["1/2", "−√2/2", "√3/2", "−1/2", "√2/2", "−√3/2", "√2/2", "1/2", "−√3/2", "−1/2"],
    t,
  );
  const twice = value.replace("/2", "");
  const opposite = twice.startsWith("−") ? twice.slice(1) : `−${twice}`;
  const f = (t + again) % 2 ? "sin" : "cos";
  switch (seed % 4) {
    case 0: {
      const n = at([3, 5, 2, 7, 4], t + again);
      return q(
        `Solve ${2 * n} ${f} θ${plus(opposite === "1" || opposite === "−1" ? m(n * Number(opposite.replace("−", "-"))) : opposite.replace("√", `${n}√`))} = 0. First find the solutions for 0 ≤ θ < 2π. ${ORDERED} Then find all real solutions.`,
        [...solutionFields(specialAngles(f, value)), angleField(EVERY, 24)],
        `Isolate ${f} θ. Find the reference angle. Use the sign to find the two quadrants. Then use the period of the function.`,
      );
    }
    case 1: {
      const [u, b] = at(
        [
          [4, 1],
          [9, 1],
          [2, 2],
          [8, 1],
          [3, 2],
          [10, 1],
          [4, 2],
          [8, 2],
          [9, 2],
          [2, 1],
          [10, 2],
          [3, 1],
          [4, 1],
          [8, 1],
          [2, 2],
        ],
        t,
      );
      const text = exact("tan", u);
      const [left, right] = text.endsWith("/3")
        ? ["3", text.replace("/3", "")]
        : t % 2
          ? ["2", text === "−1" ? "−2" : text === "1" ? "2" : text.replace("√3", "2√3")]
          : ["", text];
      const [k, side] = t < 12 ? [left, right] : ["5", text.replace("√3", "5√3")];
      const factor = text.endsWith("/3") ? left : k;
      return q(
        `Solve ${factor}${factor && " "}tan${b === 1 ? " θ" : "(2θ)"} = ${text.endsWith("/3") ? right : side}. First look at the interval ${t === 14 ? "0 ≤ θ < π" : "0 ≤ θ < 2π"}. ${ORDERED} Then find all real solutions.`,
        [
          ...solutionFields(
            Array.from({ length: t === 14 ? b : 2 * b }, (_, i) => (u + 12 * i) / b),
          ),
          angleField(EVERY, 12 / b),
        ],
        "Isolate the tangent. Find one angle with this tangent. The tangent repeats after π. If the argument is 2θ, find each value of 2θ first and divide by 2 at the end.",
      );
    }
    case 2: {
      const g = t % 2 ? "cos" : "sin";
      const b = at([2, 3, 4], t + Math.floor(t / 6));
      const height = at(["1/2", "−√2/2", "√3/2", "−1/2", "√2/2", "−√3/2"], t);
      const turns = b === 2 ? 2 : b === 4 ? 4 : 3;
      const end = b === 2 ? 24 : 12;
      const list = Array.from({ length: turns }, (_, i) =>
        specialAngles(g, height).map((u) => (u + 24 * i) / b),
      )
        .flat()
        .filter((u) => u < end);
      return q(
        `Solve 2 ${g}(${b}θ) = ${height.replace("/2", "")}. First look at the interval 0 ≤ θ < ${pi(end, 12)}. ${ORDERED} Then find all real solutions.`,
        [...solutionFields(list), angleField(EVERY, 24 / b)],
        `Find every value of the argument ${b}θ first. If θ goes through one turn, ${b}θ goes through ${b} turns. Divide by ${b} at the end.`,
      );
    }
    default: {
      const [one, two] = specialAngles(f, value);
      const sign = at(["≥", ">", "<", "≤", "≤", "<", ">", "≥", "<", ">"], t + again);
      const greater = sign === ">" || sign === "≥";
      // Test the angle halfway between the two boundary angles.
      const middle = (Math.PI * (one + two)) / 24;
      const big = (f === "sin" ? Math.sin(middle) : Math.cos(middle)) > 0.99;
      const between = big === greater;
      const closed = sign === "≥" || sign === "≤";
      return q(
        `Solve 2 ${f} θ ${sign} ${twice} for 0 ≤ θ < 2π. Let A and B be the two boundary angles, with A < B.`,
        [
          angleField("A", one),
          angleField("B", two),
          pick("Solution", setTypes, setTypes[(between ? 0 : 2) + (closed ? 1 : 0)]),
        ],
        "Change the inequality to an equation to find the boundary angles. Test one angle in each interval between them.",
      );
    }
  }
}

/** The factors 2u + r and pu + s of a quadratic in u = sin θ or u = cos θ. */
type Factors = { f: "sin" | "cos"; r: number; p: number; s: number };
/** The second factor pu ± s gives no angle, because s > p. The order is mixed. */
const factorCases = (...factors: [p: number, s: number][]): Factors[] => {
  const all = (["sin", "cos"] as const).flatMap((f) =>
    factors.flatMap(([p, size]) =>
      [1, -1].flatMap((r) => [size, -size].map((s) => ({ f, r, p, s }))),
    ),
  );
  return all.map((_, i) => all[(i * 5) % all.length]);
};
/** The terms of (2u + r)(pu + s), multiplied by k. */
const expanded = ({ f, r, p, s }: Factors, k = 1) => {
  const term = (n: number, name: string) =>
    `${n < 0 ? "−" : ""}${Math.abs(n) === 1 ? "" : `${Math.abs(n)} `}${name}`;
  return [term(2 * p * k, `${f}²θ`), term((2 * s + r * p) * k, `${f} θ`), m(r * s * k)];
};
/** All angles from 0 to 2π that make one of the two factors zero. */
const zerosOf = ({ f, r, p, s }: Factors) =>
  Array.from({ length: 24 }, (_, u) => u).filter((u) => {
    const x = Math[f]((u * Math.PI) / 12);
    return Math.abs(2 * x + r) < 1e-9 || Math.abs(p * x + s) < 1e-9;
  });
const quadraticCases = later(() => factorCases([1, 7], [3, 4], [3, 5]));
const TURNS: [from: number, text: string][] = [
  [0, "0 ≤ θ < 2π"],
  [-12, "−π ≤ θ < π"],
  [-24, "−2π ≤ θ < 0"],
  [-6, "−π/2 ≤ θ < 3π/2"],
  [12, "π ≤ θ < 3π"],
  [24, "2π ≤ θ < 4π"],
];

function quadraticTrig(seed: number) {
  // Both factors of every third equation give angles. The other equations have one factor that gives no angle.
  const form = seed % FORMS;
  const [t, both] = [Math.floor(form / 3), form % 3 === 0];
  const n = both ? t : form - t - 1;
  const item: Factors = both ? { f: "sin", r: -1, p: 1, s: -1 } : at(quadraticCases(), n);
  const style = both ? Math.floor(t / 6) : n % 4;
  const [square, middle, last] = expanded(item);
  const minus = (text: string) => (text.startsWith("−") ? text.slice(1) : `−${text}`);
  const equation = [
    `${square}${plus(middle)}${plus(last)} = 0`,
    `${square}${plus(middle)} = ${minus(last)}`,
    `${square}${plus(last)} = ${minus(middle)}`,
    `${square} = ${minus(middle)}${plus(minus(last))}`,
  ][style];
  const [from, interval] = at(TURNS, both ? t : n + Math.floor(n / 24));
  const list = zerosOf(item)
    .map((u) => from + turn(u - from))
    .sort((a, b) => a - b);
  const [a, b, c, d] = item.p < 2 ? [item.p, item.s, 2, item.r] : [2, item.r, item.p, item.s];
  const roots = [-item.r / 2, -item.s / item.p].sort((a, b) => a - b);
  return q(
    `Solve ${equation} for ${interval}. Let u = ${item.f} θ. Factor the quadratic as (au + b)(cu + d) = 0. Use integers with 0 < a < c. Find both roots of the quadratic. Then find the angles. ${ORDERED}`,
    [
      ["a in au + b", a],
      ["b in au + b", b],
      ["c in cu + d", c],
      ["d in cu + d", d],
      ["Smaller root u of the quadratic equation", roots[0]],
      ["Larger root u of the quadratic equation", roots[1]],
      ...solutionFields(list),
    ],
    "Move all terms to one side and factor. Sine and cosine are never less than −1 or greater than 1, so a root u outside this range gives no angle. Find every angle for each other root.",
  );
}

const inequalityCases = later(() => factorCases([1, 10], [2, 9], [3, 7], [3, 8]));

function quadraticTrigInequality(seed: number) {
  // Keep each seed's polynomial. Every tenth form has an extra zero at θ = 0.
  const group = Math.floor(seed / 10);
  const zeroAtStart = seed % 10 === 0;
  const n = seed - group - 1;
  const pair = Math.floor(n / 2);
  const item: Factors = zeroAtStart ? { f: "cos", r: 1, p: 1, s: -1 } : at(inequalityCases(), pair);
  const k = zeroAtStart ? 1 + Math.floor(group / 2) : 1;
  const [square, middle, last] = expanded(item, k);
  const left = `${square}${plus(middle)}${plus(last)}`;
  const [A, B] = zerosOf(item).filter((u) => u > 0);
  const signs = [A / 2, (A + B) / 2, (B + 24) / 2].map((u) => {
    const x = Math[item.f]((u * Math.PI) / 12);
    return (2 * x + item.r) * (item.p * x + item.s) > 0 ? "Positive" : "Negative";
  });
  // Rotate the solution across pairs. The lesson exclusions can remove one form of a pair.
  const outside = zeroAtStart ? group % 2 === 0 : pair % 2 === 1;
  const strict = zeroAtStart || (n + Math.floor(pair / 2)) % 2 === 0;
  const positive = signs[outside ? 0 : 1] === "Positive";
  const relation = strict ? (positive ? ">" : "<") : positive ? "≥" : "≤";
  const includeZero = outside && !zeroAtStart;
  const intervals = ["0 < θ < A", "A < θ < B", "B < θ < 2π"];
  const outer = `${intervals[0]} or ${intervals[2]}`;
  return q(
    `Solve ${left} ${relation} 0 for 0 ≤ θ < 2π. Let A and B be the zeros of the left side with 0 < A < B < 2π. Complete the sign chart. Select the open intervals in the solution. Then select the endpoints that belong to the solution.`,
    [
      angleField("A", A),
      angleField("B", B),
      ...intervals.map((interval, i) =>
        pick(`Sign of the left side for ${interval}`, ["Positive", "Negative"], signs[i]),
      ),
      pick("Open intervals in the solution", [...intervals, outer], outside ? outer : intervals[1]),
      pick(
        "Which of 0, A, B and 2π are in the solution?",
        ["None", "0 only", "A and B", "0, A and B", "A, B and 2π", "All four"],
        includeZero ? (strict ? "0 only" : "0, A and B") : strict ? "None" : "A and B",
      ),
    ],
    "Factor the left side. Find the zeros. Test one angle in each open interval. Check the inequality and the given domain at each endpoint.",
  );
}

export const b02: SkillQuestions[] = [
  {
    id: "math.us-hs.skill.fit-a-continuous-exponential-rate",
    make: (seed) => {
      const t = Math.floor(seed / 10);
      const kind = seed % 10;
      const start = at([90, 60, 120, 250, 75, 40], t);
      const span = at([25, 16, 35, 12, 18, 45], t);
      const [top, bottom] = at(
        [
          [6, 1],
          [5, 2],
          [15, 4],
          [9, 5],
          [8, 3],
          [7, 2],
        ],
        t,
      );
      const loss = at([40, 25, 65, 30, 55, 15], t);
      const years = at([5, 3, 9, 4, 7, 6], t);
      const early = at([3, 2, 5, 4, 6, 1], t);
      const grow = (story: string, ratio: number, time: number, unit: string) =>
        ask(story, ratio, time, unit, false);
      const decay = (story: string, ratio: number, time: number, unit: string) =>
        ask(story, ratio, time, unit, true);
      const ask = (story: string, ratio: number, time: number, unit: string, falls: boolean) =>
        q(
          `${story} Here k is positive. Find k. Do not round before the last step.`,
          [
            [
              `Value of ${falls ? "e^(−kd)" : "e^(kd)"} for the elapsed time d between the two amounts, as an exact fraction or decimal`,
              ratio,
            ],
            [`k per ${unit}, to five decimal places`, round(Math.abs(Math.log(ratio)) / time, 5)],
          ],
          "Divide the later amount by the earlier amount to isolate the power of e. Use the time unit of the model. Then take the natural logarithm of both sides.",
        );
      switch (kind) {
        case 0:
          return grow(
            `A dish has ${m(start * bottom)} cells at the start and ${m(start * top)} cells after ${span} minutes. Use N(t) = ${m(start * bottom)}e^(kt), with t in minutes.`,
            top / bottom,
            span,
            "minute",
          );
        case 1: {
          const h = at([5.3, 8.02, 48.8, 14, 29, 3.6], t);
          return decay(
            `A radioactive substance has a half-life of ${h} days. Use N(t) = ae^(−kt), with t in days.`,
            1 / 2,
            h,
            "day",
          );
        }
        case 2: {
          const now = at([12000, 45000, 8000, 30000, 64000, 25000], t);
          const factor = at([1.25, 1.12, 1.4, 1.08, 1.15, 1.3], t);
          return grow(
            `A town has ${m(now)} people now and ${m(round(now * factor))} people ${years + 3} years later. Use P(t) = ${m(now)}e^(kt), with t in years.`,
            factor,
            years + 3,
            "year",
          );
        }
        case 3: {
          const dose = at([200, 160, 500, 80, 240, 400], t);
          const left = at([75, 100, 120, 28, 90, 260], t);
          return decay(
            `A patient has ${dose} mg of a medicine in the blood. After ${years} hours, ${left} mg is left. Use M(t) = ${dose}e^(−kt), with t in hours.`,
            left / dose,
            years,
            "hour",
          );
        }
        case 4: {
          const time = at([9, 13, 7.5, 11, 16, 5], t);
          const [word, ratio] = at(
            [
              ["doubles", 2],
              ["triples", 3],
            ] as const,
            t,
          );
          return grow(
            `The value of an investment ${word} every ${time} years. Use A(t) = Pe^(kt), with t in years.`,
            ratio,
            time,
            "year",
          );
        }
        case 5:
          return decay(
            `A machine loses ${loss}% of its value in ${years} years. Use V(t) = V₀e^(−kt), with t in years.`,
            1 - loss / 100,
            years,
            "year",
          );
        case 6:
          return grow(
            `A rabbit population is ${m(start * bottom)} in month ${early} and ${m(start * top)} in month ${early + years}. Use P(t) = Ce^(kt), with t in months.`,
            top / bottom,
            years,
            "month",
          );
        case 7: {
          const minutes = at([90, 45, 30, 150, 75, 105], t);
          const first = at([160, 200, 96, 250, 150, 120], t);
          const last = at([20, 80, 60, 40, 48, 27], t);
          return decay(
            `The strength of a signal decreases from ${first} units to ${last} units in ${minutes} minutes. Use S(t) = ${first}e^(−kt), with t in hours.`,
            last / first,
            minutes / 60,
            "hour",
          );
        }
        case 8: {
          const gain = at([35, 60, 18, 45, 72, 24], t);
          return grow(
            `The number of users of an app increases by ${gain}% in ${years + 1} months. Use U(t) = U₀e^(kt), with t in months.`,
            (100 + gain) / 100,
            years + 1,
            "month",
          );
        }
        default: {
          const first = at([480, 360, 720, 250, 640, 900], t);
          const last = at([300, 270, 180, 90, 400, 540], t);
          return decay(
            `A block of ice has a mass of ${first} g at hour ${early} and ${last} g at hour ${early + years + 5}. Use M(t) = Ce^(−kt), with t in hours.`,
            last / first,
            years + 5,
            "hour",
          );
        }
      }
    },
  },
  {
    id: "math.us-hs.skill.write-and-solve-exponential-decay-equations",
    make: (seed) => {
      const t = Math.floor(seed / 5);
      const half = at([6, 14, 32, 8, 5.3, 27, 12, 22, 9, 16, 25, 3.6], t);
      const rate = Math.LN2 / half;
      const kField: Field = ["k, to five decimal places", round(rate, 5)];
      const whole = (what: string, n: number): Field => [
        `${what} is between n half-lives and n + 1 half-lives. Enter the whole number n`,
        Math.floor(n),
      ];
      const end = "Here k is positive. Do not round before the last step.";
      const hint =
        "After one half-life, one half of the amount is left. Use this fact to estimate and to find k. Write the equation with the known amounts. Use a natural logarithm when the unknown is in the exponent.";
      switch (seed % 5) {
        case 0: {
          const a = at([250, 80, 5, 400, 36, 120, 60, 15, 500, 200, 48, 90], t);
          const time = round(half * at([2.2, 1.4, 3.1, 0.7, 2.6, 1.8], t), 1);
          return q(
            `A sample has ${a} grams of a substance. The half-life of the substance is ${half} days. Write N(t) = ae^(−kt), with t in days. Find the mass that is left after ${time} days. ${end}`,
            [
              whole(`The time ${time} days`, time / half),
              kField,
              ["Mass left in grams, to two decimal places", round(a * Math.exp(-rate * time))],
            ],
            hint,
          );
        }
        case 1: {
          const percent = at([35, 21, 8, 62, 15, 42, 30, 72, 11, 18, 5, 38], t);
          return q(
            `The strength of a signal decreases exponentially. The half-life of the strength is ${half} years. Now ${percent}% of the original strength is left. Write an equation of the form R = e^(−kt), with t in years. Solve it for the age of the signal. ${end}`,
            [
              whole("The age", Math.log2(100 / percent)),
              kField,
              ["Age in years, to the nearest tenth", round(Math.log(100 / percent) / rate, 1)],
            ],
            hint,
          );
        }
        case 2: {
          const percent = at([18.6, 64, 12, 34, 71, 8.5, 42, 5.4, 22, 81, 15, 29], t);
          const lost = t % 2 === 1;
          return q(
            `Carbon-14 has a half-life of about 5,730 years. An old ${at(["bowl", "bone", "basket", "tool"], t)} ${lost ? `has lost ${m(round(100 - percent, 1))}%` : `contains ${percent}%`} of its original Carbon-14. Write N(t) = ae^(−kt), with t in years. Find the age of the object. ${end}`,
            [
              ["Part of the original amount that is left, as a decimal", round(percent / 100, 4)],
              ["Value of 1,000 · k, to four decimal places", round((1000 * Math.LN2) / 5730, 4)],
              ["Age to the nearest year", round((Math.log(100 / percent) * 5730) / Math.LN2, 0)],
            ],
            hint,
          );
        }
        case 3: {
          const first = at([500, 1200, 360, 90, 640, 250, 800, 75, 2000, 150, 420, 960], t);
          const kept = at([0.64, 0.75, 0.55, 0.8, 0.45, 0.72], t);
          const span = at([4, 10, 7, 3, 12, 5, 9], t);
          const goal = first * at([0.1, 0.22, 0.06, 0.25], t);
          const k = -Math.log(kept) / span;
          return q(
            `The amount of a chemical in a lake decreases exponentially. It decreases from ${m(first)} units to ${m(round(first * kept, 2))} units in ${span} weeks. Write N(t) = ae^(−kt), with t in weeks. Find the half-life. Then find when the amount is ${m(goal)} units. ${end}`,
            [
              ["k, to five decimal places", round(k, 5)],
              ["Half-life in weeks, to two decimal places", round(Math.LN2 / k)],
              [
                "Time from the first reading in weeks, to two decimal places",
                round(Math.log(first / goal) / k),
              ],
            ],
            hint,
          );
        }
        default: {
          const a = at([80, 45, 200, 12, 150, 64, 30, 480, 24, 90, 18, 350], t);
          const time = round(half * at([1.6, 2.4, 0.8, 3.3, 1.3], t), 1);
          if (t % 2)
            return q(
              `A laboratory has ${a} mg of a substance now. The half-life of the substance is ${half} hours. The laboratory made the sample ${time} hours ago. Write ${a} = ae^(−kt) with t in hours. Find the original mass a. ${end}`,
              [
                whole(`The time ${time} hours`, time / half),
                kField,
                [
                  "Original mass a in mg, to the nearest tenth",
                  round(a * Math.exp(rate * time), 1),
                ],
              ],
              hint,
            );
          const gone = at([0.84, 0.35, 0.9, 0.6, 0.7, 0.45], t / 2);
          return q(
            `A patient takes ${a} mg of a medicine. Its half-life in the body is ${half} hours. Write N(t) = ae^(−kt), with t in hours. Find when the body has removed ${m(round(a * gone, 2))} mg of the medicine. ${end}`,
            [
              ["Amount left at that time, in mg", round(a - a * gone, 2)],
              kField,
              ["Time in hours, to two decimal places", round(-Math.log(1 - gone) / rate)],
            ],
            hint,
          );
        }
      }
    },
  },
  {
    id: "math.us-hs.skill.write-and-solve-exponential-growth-equations-and-inequalitie",
    make: (seed) => {
      const t = Math.floor(seed / 3);
      const relation = (seed + Math.floor(seed / 4)) % 4;
      const [minutes, unit] = at(
        [
          ["minutes", "minute"],
          ["hours", "hour"],
          ["days", "day"],
        ] as const,
        t,
      );
      const a = at([80, 60, 120, 250, 45, 90, 150], t);
      const factor = at([7.5, 4, 3.2, 6, 2.4, 9, 5, 3.5], t);
      const span = at([20, 30, 12, 45, 18], t);
      const fitted = Math.log(factor) / span;
      const rule = "Let T be the boundary time. Use t ≥ 0. Do not round before the last step.";
      const ending = (T: number, region: string): Field[] => [
        [`T in ${minutes}, to two decimal places`, round(T)],
        pick("Solution of the inequality", regions, region),
      ];
      const hint =
        "Use the known amounts to find k. Change the inequality to an equation and use a natural logarithm to find T. Then test one time on each side of T.";
      if (seed % 3 === 0) {
        const goal = a * at([40, 75, 25, 60, 110], t);
        return q(
          `A culture has ${m(a)} cells at the start and ${m(a * factor)} cells after ${span} ${minutes}. Write N(t) = ${m(a)}e^(kt), with t in ${minutes}. Find when the number of cells is ${relations[relation]} ${m(goal)}. ${rule}`,
          [
            [`k per ${unit}, to five decimal places`, round(fitted, 5)],
            ...ending(Math.log(goal / a) / fitted, regions[relation]),
          ],
          hint,
        );
      }
      if (seed % 3 === 1) {
        const time = at([8, 13, 5, 21, 17, 11, 26], t);
        const triple = t % 3 === 2;
        const k = Math.log(triple ? 3 : 2) / time;
        const first = at([35, 400, 120, 1500, 60], t);
        const goal = first * at([17, 6, 30, 9, 45, 22], t);
        return q(
          `Algae cover ${m(first)} m² of a lake. The area ${triple ? "triples" : "doubles"} every ${time} ${minutes}. Write A(t) = ${m(first)}e^(kt), with t in ${minutes}. Find when the area is ${relations[relation]} ${m(goal)} m². ${rule}`,
          [
            [`k per ${unit}, to five decimal places`, round(k, 5)],
            ...ending(Math.log(goal / first) / k, regions[relation]),
          ],
          hint,
        );
      }
      // Culture A starts higher and grows slowly, or starts lower and grows fast.
      const slow = t % 2 === 0;
      const other = slow ? round(fitted + 0.0278, 4) : round(fitted * 0.6, 4);
      const b = slow ? round(a * at([0.4, 0.6, 0.25], t), 0) : a * at([4, 7, 3], t);
      const T = Math.log(b / a) / (fitted - other);
      const greater = relation > 1;
      const strict = relation % 2 === 0;
      const late = greater !== slow;
      return q(
        `Culture A has ${m(a)} cells at the start and ${m(a * factor)} cells after ${span} ${minutes}. Write A(t) = ${m(a)}e^(kt), with t in ${minutes}. Culture B follows B(t) = ${m(b)}e^(${other}t). Find when ${
          strict
            ? `A is ${greater ? "greater" : "less"} than B`
            : `A is ${greater ? "greater" : "less"} than or equal to B`
        }. ${rule}`,
        [
          [`k per ${unit}, to five decimal places`, round(fitted, 5)],
          ...ending(T, regions[(late ? 2 : 0) + (strict ? 0 : 1)]),
        ],
        "Use the known amounts of A to find k. Set the models equal. Divide to write one power of e and use a natural logarithm to find T. Then test one time on each side of T.",
      );
    },
  },
  {
    id: "math.us-hs.skill.evaluate-tangent-from-terminal-ray-coordinates",
    make: (seed) => {
      const [sx, sy] = at(signs, seed);
      const [ux, uy] = at(signs, seed + 1 + Math.floor(seed / 4));
      const x = sx * at([6, 17, 4, 10, 9, 3, 14], seed);
      const y = sy * at([4, 8, 11, 7, 2, 12, 5, 9], seed);
      const [a, b, c] = at(triples, seed);
      const size = at([3, 8, 5, 6, 2, 9, 7], seed);
      const kind = (seed + Math.floor(seed / 4)) % 4;
      const down = Math.floor(seed / 4) % 2 ? -1 : 1;
      const [px, py, result] = at(
        [
          [0, down * size, "Undefined"],
          [down * size, 0, "0"],
          [down * size, down * size, "1"],
          [-down * size, down * size, "−1"],
        ] as const,
        kind,
      );
      return q(
        `Three rays start at the origin. They are the terminal rays of the angles α, β and γ in standard position.\nThe ray of α goes through (${m(x)}, ${m(y)}).\nThe ray of β intersects the unit circle at (${frac(ux * a, c)}, ${frac(uy * b, c)}).\nThe ray of γ goes through (${m(px)}, ${m(py)}).\nFind the tangent of each angle.`,
        [
          [`tan α${orFraction}`, y / x],
          [`tan β${orFraction}`, (uy * b) / (ux * a)],
          pick("tan γ", ["0", "1", "−1", "Undefined"], result),
        ],
        "The tangent is the slope of the terminal ray. Divide the change in y by the change in x from the origin. Division by zero has no value.",
      );
    },
  },
  {
    id: "math.us-hs.skill.analyze-periodic-phenomena-and-periodic-functions",
    make: (seed) => {
      const t = Math.floor(seed / 2);
      const hint =
        "The period is the length of one complete cycle. The distance between two peaks is the period only if the complete pattern starts again at the second peak. Add or subtract whole periods until the input is in the given cycle.";
      const first = at([2, 5, 1, 3, 4, 7, 6], t);
      const n = at([2, 4, 3, 5], t + Math.floor(t / 4));
      if (seed % 2 === 0) {
        const period = at([12, 10, 24, 14, 8, 20, 16, 18, 30, 6, 28], t);
        const [story, unit, time, high, low] = at(
          [
            [
              "The function f(t) gives the depth of the water at a dock",
              "meters",
              "hours",
              4.2,
              0.8,
            ],
            ["The function f(t) gives the length of a spring", "centimeters", "seconds", 9, 3],
            ["The function f(t) gives the temperature in a greenhouse", "°C", "minutes", 31, 12],
            ["The function f(t) gives the height of a seat on a wheel", "feet", "seconds", 46, 6],
            [
              "The function f(t) gives the distance from a carousel rider to a wall",
              "feet",
              "seconds",
              65,
              15,
            ],
            ["The function f(t) gives the brightness of a lamp", "lumens", "seconds", 880, 240],
          ] as const,
          t,
        );
        const peak = first + n * period;
        const valley = first + (at([3, 2, 5, 1], t) + 0.5) * period;
        return q(
          `${story} in ${unit}. The time t is in ${time}. The function is periodic. One complete cycle starts at the peak at t = ${first} and ends at the next peak, at t = ${first + period}. Each peak has a value of ${high} ${unit}. Between these two peaks, the function decreases until t = ${first + period / 2}. There it has its least value, ${low} ${unit}. Then it increases.`,
          [
            [`Period in ${time}`, period],
            [`f(${peak})`, high],
            [`f(${valley})`, low],
            pick(
              `Behavior of f from t = ${valley + period / 2} to t = ${valley + period}`,
              ["It increases", "It decreases", "It is constant"],
              "It decreases",
            ),
            [
              `f(${first + (n + 1.5) * period}) − f(${first + (n + 3) * period}). It can be negative`,
              round(low - high, 2),
            ],
          ],
          hint,
        );
      }
      const [b, c, d, period] = at(
        [
          [3, 5, 8, 10],
          [2, 5, 7, 8],
          [4, 5, 8, 9],
          [1, 4, 6, 7],
          [5, 8, 10, 12],
          [2, 6, 8, 11],
          [1, 3, 5, 6],
        ],
        t,
      ).map((x, j) => (j < 3 ? x + first : x));
      // A second peak of the same height shows that the distance between peaks is not always the period.
      const second = first + at([4, 3, 6, 2, 6, 4, 2], t);
      const top = at([14, 9, 12, 10, 16, 11], t);
      const r = at([-3, 5, 2, -6, 4], t);
      const p = at([6, 7, 1, 8, 3, -1, 5, 2], t);
      const low = -8;
      return q(
        `The function g is periodic. Its graph has peaks at (${first}, ${top}), (${second}, ${top}) and (${first + period}, ${top}). The pattern starts again only at the third peak, so one complete cycle goes from x = ${first} to x = ${first + period}. In this cycle, the graph also goes through (${b}, ${m(p)}), (${c}, ${m(low)}) and (${d}, ${m(r)}).`,
        [
          ["Period of g", period],
          [`g(${b + n * period})`, p],
          [`g(${m(c - (n + 1) * period)})`, low],
          [`g(${m(d - n * period)})`, r],
          [
            `The input from ${first} to ${first + period} that is in the same position of the cycle as x = ${m(b - n * period)}`,
            b,
          ],
        ],
        hint,
      );
    },
  },
  {
    id: "math.us-hs.skill.evaluate-sine-cosine-and-tangent-using-the-unit-circle",
    make: (seed) => {
      const t = Math.floor(seed / 4);
      const [sx, sy] = at(signs, seed + t);
      const [a, b, c] = at(triples, seed);
      const [x, y] = [sx * a, sy * b];
      const where = quadrant(x, y);
      const ratios: Field[] = [
        [`sin θ${orFraction}`, y / c],
        [`cos θ${orFraction}`, x / c],
        [`tan θ${orFraction}`, y / x],
      ];
      const hint =
        "Use x² + y² = r² to find the missing length. Then use sin θ = y/r, cos θ = x/r and tan θ = y/x. The quadrant gives the signs of x and y.";
      switch (seed % 4) {
        case 0: {
          const n = at([1, 2, 3], t);
          return q(
            `The terminal ray of the angle θ in standard position goes through the point (${m(n * x)}, ${m(n * y)}). Let r be the distance from the origin to this point. The ray intersects the unit circle at the point (cos θ, sin θ). Find the three ratios.`,
            [["r", n * c], ...ratios],
            hint,
          );
        }
        case 1: {
          const n = at([2, 1, 3], t);
          const known = t % 2 === 0;
          return q(
            `A circle with its center at the origin has a radius of ${n * c}. The point P(${known ? m(n * x) : "x"}, ${known ? "y" : m(n * y)}) is on the circle in ${where}. The terminal ray of θ goes through P.`,
            [[`The missing coordinate ${known ? "y" : "x"}`, known ? n * y : n * x], ...ratios],
            hint,
          );
        }
        case 2: {
          const known = t % 2 === 1;
          return q(
            `The terminal ray of the angle θ intersects the unit circle in ${where} at the point P(${known ? frac(x, c) : "x"}, ${known ? "y" : frac(y, c)}). Find the missing coordinate. Then find the three ratios.`,
            [
              [`The missing coordinate ${known ? "y" : "x"}${orFraction}`, known ? y / c : x / c],
              ...ratios,
            ],
            hint,
          );
        }
        default: {
          return q(
            `The terminal ray of the angle θ is in ${where} on the line y = (${frac(y, x)})x. Choose a point on this ray. Find its distance from the origin. Then find the three ratios for θ.`,
            ratios,
            hint,
          );
        }
      }
    },
  },
  {
    id: "math.us-hs.skill.find-exact-trigonometric-values-at-special-angles",
    make: (seed) => {
      const r = at([4, 6, 10, 8, 14, 12, 18], seed);
      const hint =
        "Move the angle to one turn from 0 to 2π. Find its reference angle. Use the 30°-60°-90° or the 45°-45°-90° triangle in the unit circle. The quadrant gives each sign. On a circle with radius r, x = r cos θ and y = r sin θ.";
      const intro = (u: number) =>
        `The terminal ray of the angle θ = ${pi(u, 12)} goes through the point P. P is on the circle with radius ${r} and its center at the origin.`;
      const turns = Math.floor(seed / 12);
      const odd = (seed + Math.floor(seed / 4)) % 2 === 1;
      const base = at([8, 21, 14, 3, 20, 10, 15, 22, 4, 9, 16, 2], 5 * seed);
      const moved = at([0, 24, 0, -24], seed + turns);
      const u = base + moved;
      const half = r / 2;
      const coordinate = (name: "x" | "y") => {
        const size = { 2: `${half}`, 3: `${half}√2`, 4: `${half}√3` };
        const correct = signed(
          name === "x" ? cosSign(u) : sinSign(u),
          size[reference(name === "x" ? u + 6 : u) as 2 | 3 | 4],
        );
        return pick(`${name}-coordinate of P`, both(Object.values(size)), correct);
      };
      const ref: Field = [asPi("Reference angle of θ"), reference(u) / 12];
      const f = odd ? "sin" : "cos";
      return q(
        `${intro(u)} Find exact values without a calculator. Note that 1/√2 = √2/2 and 1/√3 = √3/3.`,
        moved
          ? [
              [asPi("The angle in the interval [0, 2π) that has the same terminal ray"), base / 12],
              ref,
              pick(`${f} θ`, sineValues, exact(f, u)),
              pick("tan θ", tangentValues, exact("tan", u)),
              coordinate(odd ? "x" : "y"),
            ]
          : [
              ref,
              pick("sin θ", sineValues, exact("sin", u)),
              pick("cos θ", sineValues, exact("cos", u)),
              pick("tan θ", tangentValues, exact("tan", u)),
              coordinate(odd ? "y" : "x"),
            ],
        hint,
      );
    },
  },
  {
    id: "math.us-hs.skill.sine-and-cosine-at-quadrantal-angles-on-a-circle",
    make: (seed) => {
      const base = at([6, 12, 18, 0], seed);
      const u = base + at([24, -24, 48, -48, 72], Math.floor(seed / 4));
      const r = at([7, 9, 11, 5, 16, 20, 3], seed);
      return q(
        `The terminal ray of the angle θ = ${pi(u, 12)} goes through the point P. P is on the circle with radius ${r} and its center at the origin. Do not use a calculator.`,
        [
          [asPi("The angle in the interval [0, 2π) that has the same terminal ray"), base / 12],
          ["sin θ", sinSign(u)],
          ["cos θ", cosSign(u)],
          ["x-coordinate of P", r * cosSign(u)],
          ["y-coordinate of P", r * sinSign(u)],
        ],
        "Add or subtract whole turns of 2π. This terminal ray is on an axis. Find the point where the axis intersects the unit circle. The cosine is its x-coordinate and the sine is its y-coordinate.",
      );
    },
  },
  {
    id: "math.us-hs.skill.identify-sinusoidal-function-parameters",
    make: (seed) => {
      const t = Math.floor(seed / 4);
      const hint =
        "The midline is halfway between the highest and the lowest value. The amplitude is the distance from the midline to the highest value. A peak and the next trough are one half of a period apart. The frequency is 1 divided by the period.";
      const max = at([7, 14, 0, 9, 3, 20, -2, 12], t);
      const min = max - at([10, 8, 5, 16, 3, 7, 12], t);
      const size: Field[] = [
        ["Amplitude", (max - min) / 2],
        ["Midline: y =", (max + min) / 2],
      ];
      switch (seed % 4) {
        case 0: {
          const g = sinusoidGraph(t);
          return q(
            "The graph shows a sinusoidal function. Each highest point and each lowest point is where two grid lines meet. Read the graph.",
            [
              ["Amplitude", (g.max - g.min) / 2],
              ["Midline: y =", (g.max + g.min) / 2],
              ["Period", g.period],
              ["Frequency, as a fraction", 1 / g.period],
            ],
            hint,
            g.chart,
          );
        }
        case 1: {
          const [a, b, d] = at(
            [
              [1, 4, 1],
              [1, 3, 2],
              [0, 5, 1],
              [1, 5, 4],
              [2, 3, 1],
              [1, 2, 3],
              [-1, 1, 2],
              [3, 11, 1],
            ],
            t,
          );
          const minFirst = t % 2 === 0;
          return q(
            `A sinusoidal function f has a ${minFirst ? "minimum" : "maximum"} at (${pi(a, d)}, ${m(minFirst ? min : max)}). The next ${minFirst ? "maximum" : "minimum"} is at (${pi(b, d)}, ${m(minFirst ? max : min)}).`,
            [
              ...size,
              [asPi("Period"), (2 * (b - a)) / d],
              ["Frequency. Write it as n/π and enter n (a fraction is allowed)", d / (2 * (b - a))],
            ],
            hint,
          );
        }
        case 2: {
          const peak = at([30, 45, 15, 60, 20, 90], t);
          const period = at([240, 180, 120, 360, 90, 72, 160], t);
          return q(
            `A sinusoidal function has consecutive peaks at (${peak}°, ${m(max)}) and (${peak + period}°, ${m(max)}). The trough between them is (${peak + period / 2}°, ${m(min)}).`,
            [
              ...size,
              ["Period in degrees", period],
              [
                `x-value in degrees of the first trough after x = ${peak + period}°`,
                peak + 1.5 * period,
              ],
            ],
            hint,
          );
        }
        default: {
          const first = at([2, 1, 5, 3], t);
          const gap = at([6, 5, 4, 12, 3, 8, 2.5], t);
          const [thing, unit, time] = at(
            [
              ["The depth of the water in a harbor", "feet", "hour"],
              ["The voltage in a circuit", "volts", "second"],
              ["The temperature in a room", "°C", "minute"],
            ],
            t,
          );
          const [hi, lo] = [Math.abs(max) + 12, Math.abs(max) + 12 - (max - min)];
          const lowFirst = t % 2 === 1;
          return q(
            `${thing} is a sinusoidal function of time. It is ${lowFirst ? `lowest at t = ${count(first, time)}, with a value of ${m(lo)}` : `highest at t = ${count(first, time)}, with a value of ${hi}`} ${unit}. It is next ${lowFirst ? `highest at t = ${first + gap} ${time}s, with a value of ${hi}` : `lowest at t = ${first + gap} ${time}s, with a value of ${m(lo)}`} ${unit}.`,
            [
              [`Amplitude in ${unit}`, (hi - lo) / 2],
              [`Midline value in ${unit}`, (hi + lo) / 2],
              [`Period in ${time}s`, 2 * gap],
              [`Frequency in cycles per ${time}, as a fraction`, 1 / (2 * gap)],
            ],
            hint,
          );
        }
      }
    },
  },
  {
    id: "math.us-hs.skill.write-and-graph-sinusoidal-function-transformations",
    make: (seed) => {
      const t = Math.floor(seed / 4);
      const f = seed % 2 ? "cos" : "sin";
      const degrees = seed % 4 > 1;
      const a = at([-7, 3, 5, -2, 4, -6, 9, -3], t + seed);
      const d = at([4, -1, 2, -5, 6, -3, 8], seed);
      const [b, below] = at(
        [
          [2, 1],
          [3, 1],
          [1, 2],
          [4, 1],
          [1, 3],
        ],
        t + (seed % 4),
      );
      const x = `${b === 1 ? "" : b}x${below === 1 ? "" : `/${below}`}`;
      const [c, cb] = at(
        [
          [1, 1],
          [-1, 3],
          [1, 2],
          [-1, 4],
          [2, 3],
          [-1, 2],
          [1, 6],
        ],
        t + 2 * seed,
      );
      // The horizontal positions are fractions of a half turn.
      const shift = (-c * below) / (cb * b);
      const period = (2 * below) / b;
      const high = (t + (f === "cos" ? (a > 0 ? 1 : 0) : t >> 1)) % 2 === 0;
      const up = a > 0 === high;
      const argument = f === "sin" ? (up ? 0.5 : 1.5) : up ? 2 : 1;
      const point = shift + (argument * below) / b;
      const scale = degrees ? 180 : 1;
      const place = (label: string, value: number): Field =>
        degrees ? [`${label}, in degrees`, round(value * scale, 6)] : [asPi(label), value];
      const inside = `${x}${plus(degrees ? `${m((180 * c) / cb)}°` : pi(c, cb))}`;
      return q(
        `Graph one cycle of y = ${co(a)}${f}(${inside})${plus(m(d))}. Start at the point where the argument ${inside} equals 0${degrees ? "°" : ""}. Give the features and one key point of the graph.`,
        [
          ["Amplitude", Math.abs(a)],
          ["Vertical shift. Use a negative number for a shift down", d],
          place("Period", period),
          place("Phase shift. Use a negative number for a shift left", shift),
          place(
            `x-value of the first ${high ? "highest" : "lowest"} point to the right of the start point`,
            point,
          ),
        ],
        `Solve ${inside} = 0 to find the start point. Divide ${degrees ? "360°" : "2π"} by the coefficient of x to find the period. Then mark the quarter points of the parent ${f === "sin" ? "sine" : "cosine"} graph. A negative outer factor turns the graph over its midline.`,
      );
    },
  },
  {
    id: "math.us-hs.skill.analyze-reciprocal-trigonometric-functions",
    make: (seed) => {
      const t = Math.floor(seed / 2);
      const secant = seed % 4 > 1;
      const f = secant ? "sec" : "csc";
      const inside = (b: number, below: number) =>
        `${b === 1 ? "" : b}x${below === 1 ? "" : `/${below}`}`;
      if (seed % 2 === 0) {
        const factors = [
          [2, 1],
          [1, 2],
          [3, 1],
          [1, 3],
          [4, 1],
          [1, 4],
          [5, 1],
        ] as const;
        const [b, below] = at(factors, t);
        const [c, under] = at(factors, 2 * t + 1 + Math.floor(t / 7));
        const a = at([3, -2, 5, 4, -6], t);
        const d = at([1, -4, 5, 2, -3, 6], t);
        const g = at([-4, 2, 7, -3], t);
        // These ratios keep the given output different from the five earlier answers.
        const ratio = at([2, 2, -1, -2, -2, 2, -2, 1, 2, 1, -1], t);
        const cotangent = Math.abs(ratio) === 1;
        const output = cotangent ? g * ratio : a * ratio + d;
        const least = cotangent
          ? ((ratio > 0 ? 1 : 3) * under) / (4 * c)
          : (specialAngles(secant ? "cos" : "sin", signed(ratio, "1/2"))[0] * below) / (12 * b);
        return q(
          `Let f(x) = ${co(a)}${f}(${inside(b, below)})${plus(m(d))} and g(x) = ${co(g)}cot(${inside(c, under)}), with x in radians.`,
          [
            [
              asPi("Least positive x-value of a vertical asymptote of f"),
              (secant ? 0.5 : 1) * (below / b),
            ],
            ["The range of f is y ≤ L or y ≥ U. Enter L", d - Math.abs(a)],
            ["Enter U", d + Math.abs(a)],
            [asPi("Least positive x-value of a vertical asymptote of g"), under / c],
            [asPi("Least positive x-value where g(x) = 0"), under / (2 * c)],
            [
              asPi(`Least positive x-value where ${cotangent ? "g" : "f"}(x) = ${m(output)}`),
              least,
            ],
          ],
          "Use sec u = 1/cos u, csc u = 1/sin u and cot u = cos u/sin u. Exclude zeros of the denominator. They give the vertical asymptotes. Use the extremes of sine or cosine to find the range. Cotangent is zero where cosine is zero. For a nonzero output, isolate the trigonometric function. Find the least positive angle on the unit circle. Then solve for x.",
        );
      }
      const graphs = [
        [1, 1],
        [2, 1],
        [1, 2],
        [3, 1],
        [1, 3],
        [4, 1],
        [1, 4],
      ] as const;
      const [b, below] = at(graphs, t);
      const size = at([2, 5, 3, 7, 4], t);
      const a = Math.floor(t / 2) % 2 ? -size : size;
      const d = at([1, -2, 4, -5, 3, 6, -1], t + Math.floor(t / 7));
      // One period has two branches. A quarter of the period is this multiple of π.
      const quarter = below / (2 * b);
      const first = secant ? 0 : quarter;
      const [c, under] = at(graphs, 3 * t + 2 + Math.floor(t / 7));
      const e = at([-3, 4, 2, -5, 6], t + 1);
      const k = at([2, -1, 5, -4], t);
      const turns = at([1, 2, 1, 3], t);
      return q(
        `Graph h(x) = ${co(a)}${f}(${inside(b, below)})${plus(m(d))} for ${secant ? "0 ≤ x" : "0 < x"} < ${pi(2 * below, b)}. This is one period with two turning points. Also graph k(x) = ${co(e)}cot(${inside(c, under)})${plus(m(k))}. Look at the branch of k that starts at the vertical asymptote x = ${pi((turns - 1) * under, c)} and continues to the right to the next asymptote.`,
        [
          [asPi("First turning point of h from the left: x-value"), first],
          ["First turning point of h from the left: y-value", d + a],
          [
            asPi("Vertical asymptote of h between the two turning points: x-value"),
            first + quarter,
          ],
          ["Second turning point of h: y-value", d - a],
          [asPi("Next vertical asymptote of k: x-value"), (turns * under) / c],
          [`y-value of k where the argument is ${pi(4 * turns - 3, 4)}`, k + e],
        ],
        `Start with the graph of the ${secant ? "cosine" : "sine"} function that has the same argument as h. The reciprocal function has an asymptote at each zero of this function. It turns at each highest and lowest point. For k, write the cotangent as cosine divided by sine. Its asymptotes are at the zeros of the sine.`,
      );
    },
  },
  {
    id: "math.us-hs.skill.analyze-the-tangent-function-and-its-transformations",
    make: (seed) => {
      const t = Math.floor(seed / 3);
      const kind = seed % 3;
      const a = at([5, -2, 3, -4, 7, -1, 2], seed);
      const d = at([-2, 1, 4, -5, 3, 6, -7, 2], seed);
      const n = at([4, 2, 3, 5, 6], t);
      const wide = (seed + t) % 2 === 0;
      const [b, below] = wide ? [1, n] : [n, 1];
      const [c, cb] = at(
        [
          [1, 1],
          [-1, 3],
          [1, 4],
          [-1, 2],
          [-1, 6],
          [2, 3],
          [1, 2],
          [-3, 4],
        ],
        t + 3 * kind,
      );
      if (seed % 2 === 1) {
        const left = pi(2 * b * c - below * cb, 2 * b * cb);
        const right = pi(2 * b * c + below * cb, 2 * b * cb);
        return q(
          `A branch of y = A tan(B(θ − h)) + D has consecutive vertical asymptotes at θ = ${left} and θ = ${right}. Use radians. Take B > 0 and choose h between the asymptotes.\nMeasure the horizontal distance from the left asymptote to the right one. At one quarter of this distance, y = ${m(d - a)}. At three quarters, y = ${m(d + a)}. Find the four parameters.`,
          [
            [asPi("h"), c / cb],
            [`B${orFraction}`, b / below],
            ["A", a],
            ["D", d],
          ],
          "The midpoint gives h. The distance between the asymptotes is π/B. At the quarter points, the tangent values are −1 and 1. Use both heights to find A and D.",
        );
      }
      const degrees = kind === 1;
      const center = degrees ? `${m((180 * c) / cb)}°` : pi(c, cb);
      const minus = plus(center.startsWith("−") ? center.slice(1) : `−${center}`);
      const inside = wide ? `(θ${minus})/${below}` : `${b}(θ${minus})`;
      const [et, eb] = [-c * b, cb * below];
      const expanded = `${b === 1 ? "" : b}θ${below === 1 ? "" : `/${below}`}${plus(pi(et, eb))}`;
      const place = (label: string, value: number): Field =>
        degrees ? [`${label}, in degrees`, round(180 * value, 6)] : [asPi(label), value];
      const gap = below / (2 * b);
      const size = center.replace("−", "");
      const change = (stretch: boolean, right: boolean) =>
        `Horizontal ${stretch ? `stretch by the factor ${n}` : `compression by the factor 1/${n}`}, then a shift ${right ? "right" : "left"} by ${size}`;
      return q(
        `Start with the branch centered at (0, 0) on y = tan θ. Transform this branch into the branch of y = ${co(a)}tan(${kind === 2 ? expanded : inside})${plus(m(d))} centered at (${center}, ${m(d)}).`,
        [
          choice(
            "Horizontal changes from y = tan θ",
            change(wide, c > 0),
            change(wide, c < 0),
            change(!wide, c > 0),
            change(!wide, c < 0),
          ),
          place("Period", 2 * gap),
          place("Vertical asymptote to the left of the center: θ-value", c / cb - gap),
          place("Vertical asymptote to the right of the center: θ-value", c / cb + gap),
          [
            `y-value at the θ-value where the argument of the tangent is ${degrees ? "45°" : "π/4"}`,
            a + d,
          ],
        ],
        `Set the argument of the tangent equal to ${degrees ? "−90° and to 90°" : "−π/2 and to π/2"}. The solutions are the asymptotes on the two sides of the center. For the height, start with the parent tangent value. Multiply it by the outer factor and then add the constant.`,
      );
    },
  },
  {
    id: "math.us-hs.skill.describe-key-characteristics-of-the-tangent-function",
    make: (seed) => {
      const t = Math.floor(seed / 3);
      const n = at([1, -2, 4, 3, -5, 2, -1, 6, -3, 5, 8, -4, 7, -6, 10, -7, 9, -8, 11, -9], t);
      const limits = ["Increases without bound", "Decreases without bound", "Approaches 0"];
      const hint =
        "Write tan θ as sin θ divided by cos θ. The tangent is 0 where the sine is 0. It has a vertical asymptote where the cosine is 0. The pattern repeats after each half turn.";
      if (seed % 3 === 0)
        return q(
          `Look at the branch of y = tan θ that goes through the point (${pi(n)}, 0). Describe this branch.`,
          [
            [asPi("Vertical asymptote on the left side of the branch: θ-value"), n - 0.5],
            [asPi("Vertical asymptote on the right side of the branch: θ-value"), n + 0.5],
            pick(
              "Behavior of tan θ when θ gets close to the right asymptote inside this branch",
              limits,
              limits[0],
            ),
            pick(
              `Shape of the graph from θ = ${pi(n)} to the right asymptote`,
              ["Concave up", "Concave down", "Straight"],
              "Concave up",
            ),
            pick(
              `Shape of the graph from the left asymptote to θ = ${pi(n)}`,
              ["Concave up", "Concave down", "Straight"],
              "Concave down",
            ),
          ],
          hint,
        );
      if (seed % 3 === 1)
        return q(
          `The graph of y = tan θ has a vertical asymptote at θ = ${pi(2 * n + 1, 2)}. Describe the graph near this asymptote.`,
          [
            [asPi("Next vertical asymptote to the right: θ-value"), n + 1.5],
            [asPi("Zero between these two asymptotes: θ-value"), n + 1],
            pick(
              `Behavior of tan θ when θ gets close to ${pi(2 * n + 1, 2)} from the left`,
              limits,
              limits[0],
            ),
            pick(
              `Behavior of tan θ when θ gets close to ${pi(2 * n + 1, 2)} from the right`,
              limits,
              limits[1],
            ),
          ],
          hint,
        );
      const value = at([2.5, -0.4, 1.8, -3.2, 0.7, 4.1, -1.3], t);
      const wide = at([3, 5, 4, 7, 6], t);
      return q(
        `The angle A is in radians, and tan A = ${m(value)}. Use the characteristics of the graph of y = tan θ.`,
        [
          [`tan(${pi(n)} − A)`, -value],
          [asPi("Period of the tangent function"), 1],
          [`Number of vertical asymptotes from θ = 0 to θ = ${pi(wide)}`, wide],
          [`Number of zeros from θ = 0 to θ = ${pi(wide)}. Count the two ends`, wide + 1],
          pick(
            "Direction of the graph on each branch",
            ["It rises", "It falls", "It rises and then falls"],
            "It rises",
          ),
        ],
        hint,
      );
    },
  },
  {
    id: "math.us-hs.skill.model-periodic-contexts-with-sinusoidal-functions",
    make: (seed) => {
      const t = Math.floor(seed / 5);
      const step = at([2, 8, 3, 10, 4, 9, 6], seed);
      // The cosine after 2, 3, 4, … twelfths of a cycle.
      const wavePart = at([1 / 2, 0, -1 / 2, 0, -1, 0, -1 / 2, 0, 1 / 2], step - 2);
      const cycles = at([1, 2, 3], t);
      const make = (
        story: string,
        [a, d, period, c]: [number, number, number, number],
        unit: string,
        time: string,
      ) =>
        q(
          `${story} Write a model y = a cos(b(t − c)) + d, with t in ${time}s and the angle in radians. Use a > 0 and b > 0. Let c be the time of the first highest value at or after t = 0.`,
          [
            [`a in ${unit}`, a],
            [asPi("b"), 2 / period],
            [`c in ${time}s`, c],
            [`d in ${unit}`, d],
            [
              `Value of the model at t = ${m(round(c + (cycles + step / 12) * period, 4))} ${time}s, in ${unit}`,
              d + a * wavePart,
            ],
          ],
          "Use the highest and lowest values to find a and d. Find the time of one full cycle. Then divide 2π by this time to find b. The cosine graph starts at a highest point, so c is the time of that point.",
        );
      switch (seed % 5) {
        case 0: {
          const low = at([2, 1, 3, 5, 4], t);
          const a = at([8, 10, 6, 14, 20, 12, 4], t);
          const half = at([12, 6, 18, 30, 24], t);
          const first = at([3, 2, 5, 4], t);
          return make(
            `A marker on a wheel is at its lowest point, ${low} m above the ground, at t = ${first} seconds. The wheel turns at constant speed. The marker next reaches its highest point, ${low + 2 * a} m, at t = ${first + half} seconds.`,
            [a, low + a, 2 * half, first + half],
            "meters",
            "second",
          );
        }
        case 1: {
          const a = at([10, 6, 16, 12, 2, 18], t);
          const center = a + at([5, 4, 9, 3], t);
          const turns = at([4, 5, 2, 3], t);
          const period = at([12, 6, 24, 36, 18], t);
          const start = at([2, 1, 5, 7, 4], t);
          const [place, c] = at(
            [
              ["highest", start],
              ["lowest", start + period / 2],
            ] as const,
            t,
          );
          return make(
            `A blade of a fan has a length of ${a} feet. It turns at constant speed in a vertical plane and completes ${turns} rotations in ${turns * period} seconds. The center of the fan is ${center} feet above the ground. The tip of the blade is at its ${place} point at t = ${count(start, "second")}. Let y be the height of the tip above the ground.`,
            [a, center, period, c],
            "feet",
            "second",
          );
        }
        case 2: {
          const high = at([14, 13, 22, 17, 15], t);
          const a = at([4, 2, 6, 5, 3, 1], t);
          const first = at([3, 1, 5, 4, 2], t);
          const half = at([6, 12, 18], t);
          return make(
            `The depth of the water at a dock changes as a sinusoidal function of time. High water is ${high} feet at t = ${count(first, "hour")}. The next low water is ${high - 2 * a} feet at t = ${first + half} hours.`,
            [a, high - a, 2 * half, first],
            "feet",
            "hour",
          );
        }
        case 3: {
          const mean = at([61, 48, 55, 70, 39], t);
          const a = at([26, 14, 20, 8, 24, 18, 12], t);
          const c = at([7, 1, 8, 2, 6], t);
          return make(
            `The average monthly temperature in a city is a sinusoidal function of the month number t. The least positive period of the function is 12 months. The greatest average is ${mean + a} °F at t = ${c}. The least average is ${mean - a} °F at t = ${c + (c > 6 ? -6 : 6)}.`,
            [a, mean, 12, c],
            "°F",
            "month",
          );
        }
        default: {
          const low = at([0, 2, 6, 10], t);
          const a = at([54, 40, 12, 30, 24], t);
          const [rate, period] = at(
            [
              [5, 12],
              [2, 30],
              [10, 6],
              [4, 15],
              [20, 3],
            ],
            t,
          );
          return make(
            `A machine moves a hook up and down. The height of the hook is a sinusoidal function of time. The hook moves between ${low} inches and ${low + 2 * a} inches. It completes ${rate} full cycles each minute. At t = 0 seconds the hook is at its lowest height.`,
            [a, low + a, period, period / 2],
            "inches",
            "second",
          );
        }
      }
    },
  },
  {
    id: "math.us-hs.skill.write-a-sinusoidal-function-from-its-graph",
    make: (seed) => {
      const t = Math.floor(seed / 2);
      const hint =
        "Use the highest and lowest values to find a and k. Find the period P and use b = 2π/P. A cosine cycle starts at a highest point. A sine cycle starts on the midline, one quarter of a period before a highest point.";
      // A shift of 0 gives no translation. Then the question uses the other function.
      const wantsSine = seed % 4 > 1;
      const form = (sine: boolean, period: string) =>
        `Write a rule y = a ${sine ? "sin" : "cos"}(b(x − h)) + k with a > 0, b > 0 and 0 ≤ h < ${period}.`;
      if (seed % 2 === 0) {
        const row = at(waves, t);
        const [period, peak] = [row[2], row[3]];
        const sine = wantsSine && peak !== period / 4;
        const lift = wantsSine && !sine ? 2 : 0;
        const [max, min] = [row[0] + lift, row[1] + lift];
        const h = sine ? (peak - period / 4 + period) % period : peak;
        return q(
          `The graph shows a sinusoidal function. Each highest point and each lowest point is where two grid lines meet. ${form(sine, "P")} P is the period.`,
          [
            ["a", (max - min) / 2],
            [asPi("b"), 2 / period],
            ["h", h],
            ["k", (max + min) / 2],
          ],
          hint,
          wave(max, min, period, peak),
        );
      }
      const high = at([13, 7, 6, 10, 4, 16, 2], t);
      const drop = at([16, 8, 10, 4, 6, 14, 5, 12], t);
      const max = 2 * high === drop ? high + 4 : high;
      const min = max - drop;
      const mid = (max + min) / 2;
      // Positions are quarter periods in units of π/part.
      const [first, quarter, part] = at(
        [
          [1, 2, 1],
          [1, 1, 2],
          [1, 1, 4],
          [2, 3, 1],
          [1, 2, 3],
          [3, 1, 4],
          [1, 1, 3],
          [1, 4, 1],
        ],
        t,
      );
      const x = (n: number) => pi(first + n * quarter, part);
      const lowFirst = Math.floor((t + 1) / 2) % 2 === 1;
      const heights = lowFirst ? [min, mid, max, mid, min] : [max, mid, min, mid, max];
      const peak = first + (lowFirst ? 2 * quarter : 0);
      const sine = wantsSine && peak % (4 * quarter) !== quarter;
      const h = (sine ? peak - quarter + 4 * quarter : peak) % (4 * quarter);
      return q(
        `The graph of a sinusoidal function goes through five points that are one quarter of a period apart: ${heights.map((y, n) => `(${x(n)}, ${m(y)})`).join(", ")}. The greatest and least heights in the list are the maximum and the minimum of the function. ${form(sine, pi(4 * quarter, part))}`,
        [
          ["a", (max - min) / 2],
          [`b${orFraction}`, part / (2 * quarter)],
          [asPi("h"), h / part],
          ["k", mid],
        ],
        hint,
      );
    },
  },
  {
    id: "math.us-hs.skill.evaluate-inverse-trigonometric-functions",
    make: (seed) => {
      const t = Math.floor(seed / 3);
      const f = at(["sin", "cos", "tan"] as const, seed);
      const u =
        f === "cos"
          ? at([14, -3, 20, 16, -2, 15, 22, -4, 21, 27], t)
          : at([14, 9, 20, 10, 15, 8, 22, 16, 21, -9], t + (f === "tan" ? 3 : 0));
      const principal =
        f === "cos"
          ? turn(u) > 12
            ? 24 - turn(u)
            : turn(u)
          : f === "tan"
            ? ((turn(u) + 6) % 12) - 6
            : sinSign(u) * reference(u);
      const [inner, outer] = at(
        [
          ["cos", "tan"],
          ["sin", "cos"],
          ["tan", "sin"],
          ["cos", "sin"],
          ["sin", "tan"],
          ["tan", "cos"],
        ] as const,
        seed + t,
      );
      const s = (seed + Math.floor(seed / 5)) % 3 === 0 ? 1 : -1;
      const [a, b, c] = at(triples, seed);
      // The point (x, y) at the distance c is on the ray of the inner angle.
      const [x, y] = inner === "cos" ? [s * a, b] : [b, s * a];
      const given = inner === "cos" ? frac(x, c) : inner === "sin" ? frac(y, c) : frac(y, x);
      const ranges = {
        sin: "−π/2 ≤ θ ≤ π/2",
        cos: "0 ≤ θ ≤ π",
        tan: "−π/2 < θ < π/2",
      };
      return q(
        `Do not use a calculator.\nExpression A: arc${f}(${f}(${pi(u, 12)}))\nExpression B: ${outer}(θ), where θ = arc${inner}(${given})`,
        [
          pick(`Expression A: value of ${f}(${pi(u, 12)})`, values(f), exact(f, u)),
          [asPi("Value of expression A"), principal / 12],
          pick(
            `Expression B: range of arc${inner}`,
            [...Object.values(ranges), "0 ≤ θ < 2π"],
            ranges[inner],
          ),
          [
            `Value of expression B${orFraction}`,
            outer === "tan" ? y / x : outer === "sin" ? y / c : x / c,
          ],
        ],
        "Work from the inside to the outside. An inverse function gives only one angle, and this angle must be in its range. For expression B, put the angle in the correct quadrant and find the missing side of the right triangle.",
      );
    },
  },
  {
    id: "math.us-hs.skill.solve-trigonometric-equations-on-specified-intervals",
    make: linearTrig,
  },
  {
    id: "math.us-hs.skill.solve-quadratic-trigonometric-equations-by-factoring",
    make: quadraticTrig,
  },
  {
    id: "math.us-hs.skill.solve-quadratic-trigonometric-inequalities-with-a-sign-chart",
    make: quadraticTrigInequality,
  },
  {
    id: "math.us-hs.skill.determine-concavity-from-rate-of-change",
    make: (seed) => {
      const t = Math.floor(seed / 5);
      const behaviours = [
        "Rises faster and faster",
        "Rises more and more slowly",
        "Falls faster and faster",
        "Falls more and more slowly",
        "Changes at a constant rate",
      ];
      const ask = (story: string, xs: number[], ys: number[], names: [string, string]) => {
        const rates = [0, 1, 2].map((i) => round((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]), 6));
        const change = Math.sign(round(rates[1] - rates[0], 6));
        const size = Math.abs(rates[1]) - Math.abs(rates[0]);
        return q(
          `${story}\n${names[0]}: ${xs.map(m).join(", ")}\n${names[1]}: ${ys.map(m).join(", ")}\nFind the average rate of change on each interval between neighboring inputs. Use the values in the table.`,
          [
            ...rates.map((rate, i): Field => [
              `Average rate from ${m(xs[i])} to ${m(xs[i + 1])}, exact (a fraction is allowed)`,
              rate,
            ]),
            pick(
              "Concavity of the graph on this interval",
              ["Concave up", "Concave down", "Neither. The graph is a line"],
              change > 0
                ? "Concave up"
                : change < 0
                  ? "Concave down"
                  : "Neither. The graph is a line",
            ),
            pick(
              "Behavior of the graph from left to right",
              behaviours,
              behaviours[change === 0 ? 4 : (rates[0] > 0 ? 0 : 2) + (size > 0 ? 0 : 1)],
            ),
          ],
          "Divide each change in the output by the change in the input. Then compare the rates from left to right as signed numbers. For example, −5 is less than −2.",
        );
      };
      const build = (first: number, step: number, start: number, rates: number[]) => {
        const xs = [0, 1, 2, 3].map((i) => first + i * step);
        const ys = [start];
        for (const rate of rates) ys.push(round(ys[ys.length - 1] + rate * step, 6));
        return [xs, ys] as const;
      };
      switch (seed % 5) {
        case 0: {
          const [rate, change] = at(
            [
              [2, 3],
              [-3, -2],
              [11, -4],
              [-8, 3],
            ],
            t,
          );
          const extra = Math.floor(t / 4);
          const start = rate + Math.sign(rate) * extra;
          const [xs, ys] = build(
            at([1, 0, -4, 2, -1], t),
            at([2, 3, 1, 4], t + extra),
            at([5, 30, -8, 12, 40, 3, -6], t),
            [start, start + change, start + 2 * change],
          );
          return ask("A quadratic model h has the values in the table.", xs, ys, ["x", "h(x)"]);
        }
        case 1:
        case 3: {
          const i = 2 * t + (seed % 5 === 3 ? 1 : 0);
          const quarter = i % 4;
          const radius = at([10, 20, 6, 30, 16, 40, 8], i);
          const center = radius + at([2, 5, 4, 12, 3], i);
          const step = at([2, 5, 1, 4, 10], i);
          const start = quarter * 3 * step;
          const xs = [0, 1, 2, 3].map((n) => start + n * step);
          const ys = xs.map((_, n) =>
            round(center + radius * Math.sin(((quarter * 3 + n) * Math.PI) / 6), 1),
          );
          return ask(
            `A wheel turns at constant speed. The height of a point on the rim is a sinusoidal function of time. The table gives heights for one quarter turn, rounded to the nearest tenth of a meter. Here t is in seconds and H is in meters. Describe the graph of H on this quarter turn.`,
            xs,
            ys,
            ["t", "H(t)"],
          );
        }
        case 2: {
          if (t % 2 === 0) {
            const rate = at([3, -2, 0.5, -4, 6, -1.5], t / 2);
            const [xs, ys] = build(
              at([2, -3, 0], t / 2),
              at([4, 2], t / 2),
              at([7, 15, -4], t / 2),
              [rate, rate, rate],
            );
            return ask("A function L is linear on this interval.", xs, ys, ["x", "L(x)"]);
          }
          const i = (t - 1) / 2;
          const base = at([3, 2, 4], i);
          const start = at([2, 5, 1, 4, 6, 3], i);
          const powers = i % 2 ? [3, 2, 1, 0] : [0, 1, 2, 3];
          const step = at([2, 1, 4], i);
          return ask(
            `An exponential function E has the values in the table.`,
            [0, 1, 2, 3].map((n) => n * step),
            powers.map((n) => start * base ** n),
            ["x", "E(x)"],
          );
        }
        default: {
          const xs = at(
            [
              [0, 1, 4, 6],
              [1, 3, 4, 8],
              [0, 2, 3, 7],
              [2, 4, 9, 10],
              [1, 2, 6, 9],
            ],
            t,
          );
          const [a, b] = at(
            [
              [1, 3],
              [-1, -2],
              [-1, 20],
              [1, -21],
              [2, 1],
              [-2, -1],
            ],
            t,
          );
          const c = at([4, 50, -6, 11, 25, 60, 9], t);
          return ask(
            "A quadratic model p has the values in the table. The input steps are not equal.",
            xs,
            xs.map((x) => a * x * x + b * x + c),
            ["x", "p(x)"],
          );
        }
      }
    },
  },
  {
    id: "math.us-hs.skill.sketch-periodic-graphs-from-verbal-descriptions",
    make: (seed) => {
      const t = Math.floor(seed / 4);
      const hint =
        "Mark the start point. Add the time of each stage to the previous time and mark the next point. Join the points of a constant-speed stage with a straight segment. Then add one period to each time to repeat the cycle.";
      const CORNERS =
        "The graph starts at t = 0. Number the corners after the start from left to right: corner 1, corner 2, and so on.";
      const task = (quantity: string) =>
        `Sketch two cycles of the graph of ${quantity} against time on paper. Then give these facts about your sketch.`;
      switch (seed % 4) {
        case 0: {
          const low = at([1, 2, 4, 3, 5], t);
          const speed = at([2, 3, 4], t);
          const up = at([3, 4, 6, 5], t);
          const wait = at([2, 5, 3, 4, 7, 6], t);
          const down = (up * speed) % 2 ? 1 : 2;
          const high = low + up * speed;
          const period = up + wait + down;
          return q(
            `A lift starts ${low} m above the floor. It rises at constant speed to ${high} m in ${up} seconds. It stops for ${wait} seconds. It returns at constant speed to its starting height in ${down} ${down === 1 ? "second" : "seconds"}. It repeats this motion without a pause. ${task("height")} ${CORNERS}`,
            [
              ["Corner 2: time in seconds", up + wait],
              ["Corner 3: time in seconds", period],
              ["Corner 3: height in meters", low],
              ["Corner 4: time in seconds", period + up],
              ["Corner 5: time in seconds", period + up + wait],
              ["Corner 5: height in meters", high],
            ],
            hint,
          );
        }
        case 1: {
          const low = at([2, 5, 10, 12], t);
          const fill = at([2, 3, 4, 5, 1], t);
          const drain = at([4, 6, 2, 8], t);
          const rate = at([3, 2, 5], t);
          const rise = fill * rate;
          const high = low + rise;
          const period = fill + drain;
          return q(
            `A tank holds ${low} liters of water. It fills at a constant rate to ${high} liters in ${fill} ${fill === 1 ? "minute" : "minutes"}. It then drains at a constant rate to ${low} liters in ${drain} minutes. The cycle repeats without a pause. ${task("volume")} ${CORNERS}`,
            [
              ["Corner 1: time in minutes", fill],
              ["Corner 2: time in minutes", period],
              ["Corner 2: volume in liters", low],
              ["Corner 3: time in minutes", period + fill],
              ["Corner 3: volume in liters", high],
              ["Right end of the second cycle: time in minutes", 2 * period],
            ],
            hint,
          );
        }
        case 2: {
          const radius = at([8, 20, 12, 15, 6, 25], t);
          const center = radius + at([12, 0, 5, 30, 2], t);
          const period = at([8, 20, 40, 12, 16], t);
          const [place, k] = at(
            [
              ["highest", 0],
              ["lowest", 2],
            ] as const,
            t,
          );
          const times = [4, 5, 6, 7].map((n) => (n * period) / 4);
          const heights = [0, 1, 2, 3].map((n) => center + radius * at([1, 0, -1, 0], n + k));
          return q(
            `A wheel turns at constant speed. It has a radius of ${radius} inches, and its center is ${center} inches above the floor. One rotation takes ${period} seconds. A mark on the rim is at its ${place} point at t = 0. ${task("the height of the mark")} The picture plots the heights that you enter. All the points are in the second cycle.`,
            [
              ...times.map((time, n): Field => [
                `Height in inches at t = ${m(time)} seconds`,
                heights[n],
              ]),
              pick(
                "Shape of the graph at its highest points",
                ["A smooth turn", "A sharp corner", "A horizontal segment"],
                "A smooth turn",
              ),
            ],
            "Find the height at each quarter turn: the highest point, the center height and the lowest point. The second cycle starts after one period.",
            graphInputs(
              times,
              heights,
              "Your points. The horizontal axis shows time in seconds. The vertical axis shows height in inches.",
            ),
          );
        }
        default: {
          const low = at([4, 10, 1, 6], t);
          const wait = at([3, 2, 5, 4, 6], t);
          const up = at([2, 4, 3], t);
          const down = at([1, 2], t);
          const speed = at([4, 6, 2, 8, 10], t);
          const high = low + up * speed;
          const period = wait + up + down;
          return q(
            `A gate moves in a pattern that repeats without a pause, before and after t = 0. At t = 0 minutes the gate is ${low} cm open. It stays there for ${wait} minutes. It opens at constant speed to ${high} cm in ${up} minutes. It closes at constant speed to ${low} cm in ${down} ${down === 1 ? "minute" : "minutes"}. Sketch the graph of the opening against time on paper. Show the cycle that starts at t = 0 and the cycle before it. Number the corners after the left end of the sketch from left to right: corner 1, corner 2, and so on. Then give these facts about your sketch.`,
            [
              ["Left end of the sketch: time in minutes", -period],
              ["Corner 1: time in minutes", -up - down],
              ["Corner 2: time in minutes", -down],
              ["Corner 2: opening in cm", high],
              ["Corner 3: opening in cm", low],
              ["Corner 5: time in minutes", wait + up],
            ],
            hint,
          );
        }
      }
    },
  },
  {
    id: "math.us-hs.skill.convert-between-polar-and-rectangular-coordinates",
    make: (seed) => {
      const t = Math.floor(seed / 6);
      const u = at([8, 14, 21, 4, 10, 15, 20, 2, 9, 16, 22, 3], 7 * seed);
      const r = at([4, -6, 10, -8, 12, 14, -2], seed);
      const half = Math.abs(r) / 2;
      const diagonal = reference(u) === 3;
      const size = (ref: number) =>
        at(["", `${half === 1 ? "" : half}√2`, `${half === 1 ? "" : half}√3`], ref - 2);
      const options = diagonal
        ? both([size(3), `${2 * half}`, `${half}`])
        : both([`${half}`, size(4), size(3)]);
      const coordinate = (name: string, sign: number, ref: number) =>
        pick(
          `Point A: ${name}`,
          options,
          signed(sign * Math.sign(r), ref === 2 ? `${half}` : size(ref)),
        );
      const n = at([4, 3, 5, 2, 7, 6, 9], seed);
      const root = n === 1 ? "√3" : `${n}√3`;
      const [sx, sy] = at(signs, seed + t);
      const kind = seed % 6;
      // Point B is on an axis for one kind of question.
      const axis = at([18, 12, 6, 18, 12], t);
      const B: [x: string, y: string, radiusCoefficient: number, u: number] =
        kind === 5
          ? [
              axis === 12 ? `−${n}` : "0",
              axis === 6 ? `${n}` : axis === 18 ? `−${n}` : "0",
              n,
              axis,
            ]
          : kind % 3 === 0
            ? [signed(sx, `${n}`), signed(sy, `${n}`), n, 3]
            : kind % 3 === 1
              ? [signed(sx, `${n}`), signed(sy, root), 2 * n, 4]
              : [signed(sx, root), signed(sy, `${n}`), 2 * n, 2];
      const angle =
        kind === 5 ? axis : sx > 0 ? (sy > 0 ? B[3] : 24 - B[3]) : sy > 0 ? 12 - B[3] : 12 + B[3];
      const complex = seed % 4 === 3 && kind !== 5;
      const point = complex
        ? `Point B shows the complex number ${B[0]}${B[1].startsWith("−") ? ` − ${B[1].slice(1)}` : ` + ${B[1]}`}${B[1].includes("√") ? " " : ""}i. Write this number as r(cos θ + i sin θ)`
        : `Point B has the rectangular coordinates (${B[0]}, ${B[1]}). Find its polar coordinates (r, θ)`;
      const bothRadii = seed % 2 === 1;
      const format = kind % 3 === 0 ? ". Write it as n√2 and enter n" : "";
      const fields: Field[] = [
        coordinate("x-coordinate", cosSign(u), 6 - reference(u)),
        coordinate("y-coordinate", sinSign(u), reference(u)),
        [`Point B: ${bothRadii ? "positive r" : "r"}${format}`, B[2]],
        pick(
          "Point B: position",
          [...quadrants, "On an axis"],
          kind === 5 ? "On an axis" : quadrant(sx, sy),
        ),
        [asPi(bothRadii ? "Point B: θ for positive r" : "Point B: θ"), angle / 12],
      ];
      if (bothRadii) {
        fields.push(
          [`Point B: negative r${format}`, -B[2]],
          [asPi("Point B: θ for negative r"), turn(angle + 12) / 12],
        );
      }
      return q(
        `Point A has the polar coordinates (${m(r)}, ${pi(u, 12)}). Find its rectangular coordinates.\n${point} with r > 0 and 0 ≤ θ < 2π.${bothRadii ? " Give another pair (r, θ) for point B with r < 0 and 0 ≤ θ < 2π." : ""}`,
        fields,
        `For point A, use x = r cos θ and y = r sin θ. Keep the sign of r. For point B, use r² = x² + y². Check for points on the axes before you use tan θ = y/x. Use the signs of x and y to select the quadrant.${bothRadii ? " For a negative radius, turn the ray by π. Keep the angle in the given interval." : ""}`,
      );
    },
  },
];
