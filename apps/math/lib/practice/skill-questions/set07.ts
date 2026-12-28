import { q, choice, round, samples, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Point = [number, number];

/** One row for each form. */
function set<Row>(
  id: string,
  rows: Row[],
  ask: (row: Row, form: number) => ReturnType<typeof q>,
): SkillQuestions {
  return { id: `math.us-hs.skill.${id}`, make: (form) => ask(rows[form], form) };
}
/** A choice field from one shared list of options. */
const pick = (label: string, options: string[], correct: string) =>
  choice(label, correct, ...options.filter((option) => option !== correct));
const show = (n: number) => String(n).replace("-", "−");
const pair = ([x, y]: Point) => `(${show(x)}, ${show(y)})`;

const simpleForms = ["sin θ", "cos θ", "tan θ", "csc θ", "sec θ", "cot θ", "tan² θ", "sec² θ", "1"];
const trigNames = ["sine", "cosine", "tangent"];
const angleRule = (name: string, a: number, b: number, isSum: boolean) => {
  const [s, t] = isSum ? ["+", "−"] : ["−", "+"];
  if (name === "sin") return `sin ${a}° cos ${b}° ${s} cos ${a}° sin ${b}°`;
  if (name === "cos") return `cos ${a}° cos ${b}° ${t} sin ${a}° sin ${b}°`;
  return `(tan ${a}° ${s} tan ${b}°)/(1 ${t} tan ${a}° tan ${b}°)`;
};
const comparisons = ["x < c", "x ≤ c", "x > c", "x ≥ c"];

/** Statements about an average rate. Only the first one is a correct interpretation. R hides the value. */
function rateStatement(subject: string, rate: number, unit: string, per: string): Field {
  const amount = `R ${unit}`;
  const [verb, wrong] = rate > 0 ? ["increased", "decreased"] : ["decreased", "increased"];
  return choice(
    "Statement that the rate supports (R is the average rate without its sign)",
    `On average, ${subject} ${verb} by ${amount} per ${per}.`,
    `On average, ${subject} ${wrong} by ${amount} per ${per}.`,
    `In total, ${subject} ${verb} by ${amount}.`,
    `For every ${per}, ${subject} ${verb} by exactly ${amount}.`,
  );
}
const dots = (points: Point[], what: string): Chart => ({
  kind: "scatter",
  points,
  description: `${what} The points are ${points.map(pair).join(", ")}.`,
});

/** log base b of c = n, and the same fact as a power. */
const logText = (b: string, c: string, n: string) =>
  b === "e" ? `ln ${c} = ${n}` : `log base ${b} of ${c} = ${n}`;
const power = (b: string, n: string) =>
  `${/[−/]/.test(b) ? `(${b})` : b}^${/[/]|\dx/.test(n) ? `(${n})` : n}`;

export const set07: SkillQuestions[] = [
  set<[string, string, string, number, number, string, number]>(
    "apply-sin-cos-1-and-its-pythagorean-variants",
    [
      ["tan θ = 8/15", "sec", "sec² θ", 17, 15, "6 sin² θ + 6 cos² θ", 6],
      ["sin θ = 5/13", "cos", "cos² θ", 12, 13, "9 sec² θ − 9 tan² θ", 9],
      ["cot θ = 24/7", "csc", "csc² θ", 25, 7, "tan² θ − sec² θ", -1],
      ["cos θ = 20/29", "sin", "sin² θ", 21, 29, "4 csc² θ − 4 cot² θ + 3", 7],
      ["sec θ = 41/9", "tan", "tan² θ", 40, 9, "5 − sin² θ − cos² θ", 4],
      ["csc θ = 37/12", "cot", "cot² θ", 35, 12, "3 cot² θ − 3 csc² θ", -3],
      ["sin θ = 9/41", "cos", "cos² θ", 40, 41, "2 sec² θ − 2 tan² θ + 8", 10],
      ["cot θ = 3/4", "csc", "csc² θ", 5, 4, "11 − 6 sin² θ − 6 cos² θ", 5],
      ["cos θ = 11/61", "sin", "sin² θ", 60, 61, "6 tan² θ − 6 sec² θ + 4", -2],
      ["sec θ = 13/5", "tan", "tan² θ", 12, 5, "(1/2) sin² θ + (1/2) cos² θ", 1 / 2],
      ["csc θ = 17/8", "cot", "cot² θ", 15, 8, "8 cot² θ − 8 csc² θ + 3", -5],
      ["tan θ = 20/21", "sec", "sec² θ", 29, 21, "csc² θ − cot² θ + sin² θ + cos² θ", 2],
    ],
    ([given, name, square, top, bottom, expression, value]) =>
      q(
        `Angle θ is between 0° and 90°, and ${given}. Use a Pythagorean identity to find ${name} θ. Then use a Pythagorean identity to find the value of ${expression}. Enter a fraction when the value is not an integer.`,
        [
          [square, (top * top) / (bottom * bottom)],
          [`${name} θ`, top / bottom],
          [`Value of ${expression}`, value],
        ],
        "Start with sin² θ + cos² θ = 1. Divide it by cos² θ or by sin² θ to get the identity for the other functions.",
      ),
  ),
  set<[string, string, string, number, string, number, string, string]>(
    "use-pythagorean-identities-to-find-missing-trig-values-and-s",
    [
      ["II", "sin θ = 8/17", "cos θ", -15 / 17, "tan θ", -8 / 15, "(1 − sin² θ)/cos θ", "cos θ"],
      ["III", "cos θ = −5/13", "sin θ", -12 / 13, "tan θ", 12 / 5, "(sec² θ − 1)/tan θ", "tan θ"],
      ["IV", "cos θ = 24/25", "sin θ", -7 / 25, "csc θ", -25 / 7, "sin θ (1 + cot² θ)", "csc θ"],
      ["II", "tan θ = −9/40", "sec θ", -41 / 40, "sin θ", 9 / 41, "cos θ (1 + tan² θ)", "sec θ"],
      ["III", "tan θ = 20/21", "sec θ", -29 / 21, "sin θ", -20 / 29, "(csc² θ − 1)/cot θ", "cot θ"],
      ["IV", "sec θ = 61/11", "tan θ", -60 / 11, "sin θ", -60 / 61, "(1 − cos² θ) csc θ", "sin θ"],
      ["II", "csc θ = 13/12", "cot θ", -5 / 12, "cos θ", -5 / 13, "sin² θ (1 + cot² θ)", "1"],
      [
        "III",
        "cot θ = 12/35",
        "csc θ",
        -37 / 35,
        "cos θ",
        -12 / 37,
        "sec θ − sin θ tan θ",
        "cos θ",
      ],
      [
        "IV",
        "sin θ = −3/5",
        "cos θ",
        4 / 5,
        "cot θ",
        -4 / 3,
        "(1 + tan² θ)/(1 + cot² θ)",
        "tan² θ",
      ],
      ["I", "sin θ = 12/37", "cos θ", 35 / 37, "tan θ", 12 / 35, "cos θ + sin θ tan θ", "sec θ"],
      [
        "III",
        "sin θ = −11/61",
        "cos θ",
        -60 / 61,
        "sec θ",
        -61 / 60,
        "csc θ − cos θ cot θ",
        "sin θ",
      ],
      [
        "II",
        "cos θ = −33/65",
        "sin θ",
        56 / 65,
        "cot θ",
        -33 / 56,
        "tan² θ cot² θ + tan² θ",
        "sec² θ",
      ],
    ],
    ([quadrant, given, first, a, second, b, expression, simple]) =>
      q(
        `Angle θ is in Quadrant ${quadrant} and ${given}. Find ${first} and ${second}. Enter fractions. Then simplify ${expression} for each angle where the expression is defined.`,
        [[first, a], [second, b], pick(`Simplified form of ${expression}`, simpleForms, simple)],
        "Use a Pythagorean identity to find the square of the missing value. Use the quadrant to choose the sign. To simplify, replace a sum or difference of squares with one square.",
      ),
  ),
  set<[string, string, number, string, string, number]>(
    "apply-sum-and-difference-identities-for-sine-cosine-and-tang",
    [
      [
        "sin A = 3/5, cos A = 4/5, sin B = 5/13 and cos B = 12/13",
        "sin(A − B)",
        16 / 65,
        "cos 50° cos 20° − sin 50° sin 20°",
        "cosine",
        70,
      ],
      [
        "sin A = 8/17, cos A = 15/17, sin B = 3/5 and cos B = 4/5",
        "cos(A + B)",
        36 / 85,
        "sin 80° cos 25° − cos 80° sin 25°",
        "sine",
        55,
      ],
      [
        "tan A = 1/2 and tan B = 1/4",
        "tan(A + B)",
        6 / 7,
        "cos 75° cos 40° + sin 75° sin 40°",
        "cosine",
        35,
      ],
      [
        "sin A = 5/13, cos A = 12/13, sin B = 8/17 and cos B = 15/17",
        "sin(A + B)",
        171 / 221,
        "(tan 50° + tan 15°)/(1 − tan 50° tan 15°)",
        "tangent",
        65,
      ],
      [
        "sin A = 7/25, cos A = 24/25, sin B = 4/5 and cos B = 3/5",
        "cos(A − B)",
        4 / 5,
        "sin 35° cos 27° + cos 35° sin 27°",
        "sine",
        62,
      ],
      [
        "tan A = 3 and tan B = 2/3",
        "tan(A − B)",
        7 / 9,
        "cos 64° cos 14° + sin 64° sin 14°",
        "cosine",
        50,
      ],
      [
        "sin A = 3/5, cos A = −4/5, sin B = 12/13 and cos B = 5/13",
        "cos(A + B)",
        -56 / 65,
        "(tan 85° − tan 28°)/(1 + tan 85° tan 28°)",
        "tangent",
        57,
      ],
      [
        "sin A = 5/13, cos A = 12/13, sin B = 4/5 and cos B = 3/5",
        "sin(A − B)",
        -33 / 65,
        "cos 33° cos 44° − sin 33° sin 44°",
        "cosine",
        77,
      ],
      [
        "tan A = 2 and tan B = 5",
        "tan(A + B)",
        -7 / 9,
        "sin 72° cos 31° − cos 72° sin 31°",
        "sine",
        41,
      ],
      [
        "sin A = 15/17, cos A = −8/17, sin B = 4/5 and cos B = 3/5",
        "sin(A + B)",
        13 / 85,
        "cos 110° cos 37° + sin 110° sin 37°",
        "cosine",
        73,
      ],
      [
        "sin A = −5/13, cos A = −12/13, sin B = 3/5 and cos B = 4/5",
        "cos(A − B)",
        -63 / 65,
        "sin 18° cos 66° + cos 18° sin 66°",
        "sine",
        84,
      ],
      [
        "tan A = −1/3 and tan B = 2",
        "tan(A − B)",
        -7,
        "(tan 17° + tan 29°)/(1 − tan 17° tan 29°)",
        "tangent",
        46,
      ],
    ],
    ([values, target, value, expression, name, angle]) =>
      q(
        `Angles A and B have ${values}. Find ${target}. Enter an integer or a fraction. Then use a sum or difference identity to write ${expression} as one function of one angle. Use the sum or the difference of the two given angles.`,
        [
          [target, value],
          pick("Function for the second expression", trigNames, name),
          ["Angle for the second expression (degrees)", angle],
        ],
        "Write the identity before you substitute. In the cosine identities, the sign between the products is the opposite of the sign between the angles.",
      ),
  ),
  set<[string, number, number, number, boolean, number, number]>(
    "evaluate-angle-sums-and-differences",
    [
      ["sin", 15, 45, 30, false, 1, -1],
      ["cos", 165, 120, 45, true, -1, -1],
      ["tan", 75, 45, 30, true, 2, 1],
      ["sin", 105, 60, 45, true, 1, 1],
      ["cos", 75, 45, 30, true, 1, -1],
      ["tan", 15, 60, 45, false, 2, -1],
      ["sin", 285, 240, 45, true, -1, -1],
      ["cos", 15, 60, 45, false, 1, 1],
      ["tan", 105, 60, 45, true, -2, -1],
      ["cos", 255, 210, 45, true, -1, 1],
      ["sin", 165, 120, 45, true, 1, -1],
      ["tan", 165, 120, 45, true, -2, 1],
    ],
    ([name, angle, a, b, isSum, m, n]) => {
      const shape = name === "tan" ? "m + n√3" : "(m√6 + n√2)/4";
      const other = name === "sin" ? "cos" : "sin";
      const rule = angleRule(name, a, b, isSum);
      return q(
        `Use the angles ${a}° and ${b}° to find the exact value of ${name} ${angle}°. Choose the correct formula. Then write the value in the form ${shape}, where m and n are integers. An integer can be negative.`,
        [
          choice(
            `Expression equal to ${name} ${angle}°`,
            rule,
            angleRule(name, a, b, !isSum),
            `${name} ${a}° ${isSum ? "+" : "−"} ${name} ${b}°`,
            // The cosine of a different angle can equal the sine. The cosine of the same angle cannot.
            ...(name === "tan" ? [] : [angleRule(other, a, b, isSum)]),
          ),
          ["m", m],
          ["n", n],
        ],
        `Decide if ${angle}° is the sum or the difference of the two angles. Then substitute the exact values of the special angles.`,
      );
    },
  ),
  set<[string, string, number, string, number, number, string, string, number]>(
    "apply-double-angle-identities-for-sine-cosine-all-three-form",
    [
      ["II", "sin θ = 3/5", -24 / 25, "", 7 / 25, -24 / 7, "cos² 3x − sin² 3x", "cosine", 6],
      ["IV", "cos θ = 5/13", -120 / 169, "", -119 / 169, 120 / 119, "2 sin 4x cos 4x", "sine", 8],
      ["I", "tan θ = 2", 4 / 5, "", -3 / 5, -4 / 3, "1 − 2 sin² 5x", "cosine", 10],
      ["I", "sin θ = 1/3", 4 / 9, "√2", 7 / 9, 4 / 7, "2 tan 7x/(1 − tan² 7x)", "tangent", 14],
      ["III", "cos θ = −8/17", 240 / 289, "", -161 / 289, -240 / 161, "2 cos² 2x − 1", "cosine", 4],
      ["IV", "sin θ = −7/25", -336 / 625, "", 527 / 625, -336 / 527, "2 sin 6x cos 6x", "sine", 12],
      ["II", "cos θ = −2/3", -4 / 9, "√5", -1 / 9, 4, "1 − 2 sin² 9x", "cosine", 18],
      ["II", "tan θ = −3", -3 / 5, "", -4 / 5, 3 / 4, "2 tan 10x/(1 − tan² 10x)", "tangent", 20],
      ["III", "sin θ = −3/4", 3 / 8, "√7", -1 / 8, -3, "2 cos² 8x − 1", "cosine", 16],
      ["IV", "cos θ = 1/4", -1 / 8, "√15", -7 / 8, 1 / 7, "2 sin 11x cos 11x", "sine", 22],
      [
        "I",
        "sin θ = 20/29",
        840 / 841,
        "",
        41 / 841,
        840 / 41,
        "cos² 12x − sin² 12x",
        "cosine",
        24,
      ],
      ["III", "tan θ = 1/3", 3 / 5, "", 4 / 5, 3 / 4, "2 tan 15x/(1 − tan² 15x)", "tangent", 30],
    ],
    ([quadrant, given, sine, root, cosine, tangent, expression, name, k]) =>
      q(
        `Angle θ is in Quadrant ${quadrant} and ${given}. Find sin 2θ, cos 2θ and tan 2θ exactly.${root ? ` Write sin 2θ = a${root} and tan 2θ = b${root}, and enter a and b.` : ""} Enter an integer or a fraction. Then use a double-angle identity to write ${expression} as one function of kx, with k > 0.`,
        [
          [root ? `a in sin 2θ = a${root}` : "sin 2θ", sine],
          ["cos 2θ", cosine],
          [root ? `b in tan 2θ = b${root}` : "tan 2θ", tangent],
          pick(`Function for ${expression}`, trigNames, name),
          ["k", k],
        ],
        "First find the missing value of sin θ or cos θ and use the quadrant for its sign. Then select a double-angle identity.",
      ),
  ),
  set<[string, number[], number[], Point, Point]>(
    "calculate-average-rate-of-change-from-a-table",
    [
      ["f", [-3, -1, 0, 2, 5], [20, 8, 5, 5, 20], [-3, 2], [-1, 5]],
      ["g", [0, 1, 2, 3, 4, 5], [1, 2, 4, 8, 16, 32], [1, 4], [0, 5]],
      ["h", [2, 4, 6, 8, 10], [50, 41, 35, 32, 31], [2, 8], [4, 10]],
      ["p", [-4, -2, 0, 2, 4], [-7, 5, 9, 5, -7], [-4, 0], [-2, 2]],
      ["q", [1, 3, 4, 7, 9], [2, -6, 5, 14, -10], [3, 7], [1, 9]],
      ["r", [-6, -5, -2, 1, 3], [4, 4, 10, -11, -5], [-5, 1], [-6, 3]],
      ["f", [0, 5, 10, 15, 20], [12, 27, 37, 42, 42], [0, 15], [5, 20]],
      ["g", [-3, -2, -1, 0, 1, 2], [-27, -8, -1, 0, 1, 8], [-3, 0], [-2, 2]],
      ["h", [0.5, 1, 2, 4, 8], [16, 8, 4, 2, 1], [1, 4], [2, 8]],
      ["p", [-8, -4, -1, 2, 5], [6, 0, -3, -3, 9], [-4, 2], [-8, 5]],
      ["q", [1, 2, 3, 4, 5, 6], [10, 13, 11, 17, 12, 10], [1, 6], [3, 6]],
      ["r", [-5, -2, 3, 6, 10], [-14, 7, -3, 15, -2], [-5, 6], [-2, 10]],
    ],
    ([name, xs, ys, first, second]) => {
      const rate = ([a, b]: Point): Field => [
        `Average rate of change from x = ${show(a)} to x = ${show(b)}`,
        (ys[xs.indexOf(b)] - ys[xs.indexOf(a)]) / (b - a),
      ];
      return q(
        `A table gives these values of ${name}: ${xs.map((x, j) => `${name}(${show(x)}) = ${show(ys[j])}`).join(", ")}. Find the average rate of change of ${name} over each interval. Enter an integer or a fraction.`,
        [rate(first), rate(second)],
        "Use only the two rows at the ends of the interval. Divide the change in output by the change in input.",
      );
    },
  ),
  set<[string, number, number, number, number]>(
    "calculate-average-rate-of-change-from-an-equation",
    [
      ["f(x) = 2x² − 5x + 1", -1, 3, 8, 4],
      ["g(x) = x³ − 4x", -1, 3, 3, 15],
      ["h(x) = −x² + 6x − 2", 1, 5, 3, 3],
      ["f(x) = √(x + 4)", 0, 12, 2, 4],
      ["g(x) = 3 · 2^x", 1, 3, 6, 24],
      ["h(x) = 12/x", 2, 6, 6, 2],
      ["f(x) = |2x − 3|", -2, 1, 7, 1],
      ["g(x) = −2x² + x + 7", -3, 0, -14, 7],
      ["h(x) = x³ + 2x²", -2, 2, 0, 16],
      ["f(x) = (1/2)x² − 3x", -4, 2, 20, -4],
      ["g(x) = 10 − x³", -2, 1, 18, 9],
      ["h(x) = 18/(x + 1)", 1, 5, 9, 3],
    ],
    ([rule, a, b, start, end]) =>
      q(
        `For ${rule} on the interval [${show(a)}, ${show(b)}], calculate the output at each endpoint. Then find the average rate of change over the interval. Enter an integer or a fraction.`,
        [
          [`${rule[0]}(${show(a)})`, start],
          [`${rule[0]}(${show(b)})`, end],
          ["Average rate of change", (end - start) / (b - a)],
        ],
        "Substitute each endpoint into the rule. Put a negative input in parentheses. Then divide the change in output by the change in input.",
      ),
  ),
  set<[string, number, number, string, string, string, Chart?]>(
    "find-and-interpret-the-average-rate-of-change",
    [
      [
        "The water depth in a tank is D(t) = 90 − 3t² cm for 0 ≤ t ≤ 5, where t is the time in minutes. Use the interval from minute 1 to minute 4.",
        -45,
        3,
        "the water depth",
        "cm",
        "minute",
      ],
      [
        "The graph shows the temperature in °C at different times. The horizontal axis shows the time in hours. Use the interval from hour 2 to hour 5.",
        6,
        3,
        "the temperature",
        "°C",
        "hour",
        dots(
          [
            [0, 2],
            [2, 3],
            [5, 9],
            [8, 8],
          ],
          "Four points show temperature against time.",
        ),
      ],
      [
        "An app has 120 users on day 0, 186 users on day 3, 215 users on day 5 and 282 users on day 9. Use the interval from day 3 to day 9.",
        96,
        6,
        "the number of users",
        "users",
        "day",
      ],
      [
        "The cost to make n shirts is C(n) = 200 + 12n − 0.1n² dollars for 0 ≤ n ≤ 50. Use the interval from 10 shirts to 40 shirts.",
        210,
        30,
        "the cost",
        "dollars",
        "shirt",
      ],
      [
        "The graph shows the depth of snow in cm at different times. The horizontal axis shows the time in days. Use the interval from day 1 to day 4.",
        -6,
        3,
        "the snow depth",
        "cm",
        "day",
        dots(
          [
            [0, 9],
            [1, 8],
            [4, 2],
            [7, 1],
          ],
          "Four points show snow depth against time.",
        ),
      ],
      [
        "The height of a ball is h(t) = 20t − 5t² meters for 0 ≤ t ≤ 4, where t is the time in seconds. Use the interval from second 1 to second 3.",
        0,
        2,
        "",
        "meters",
        "second",
      ],
      [
        "The water level of a lake was 64 m in 2010, 61 m in 2014, 55 m in 2018 and 52 m in 2026. Use the interval from 2010 to 2026.",
        -12,
        16,
        "the water level",
        "m",
        "year",
      ],
      [
        "The number of bacteria in a dish is N(t) = 50 · 2^t, where t is the time in hours. Use the interval from hour 1 to hour 5. Enter numbers without commas.",
        1500,
        4,
        "the number of bacteria",
        "bacteria",
        "hour",
      ],
      [
        "The graph shows the speed of a cyclist in m/s at different times. The horizontal axis shows the time in seconds. Use the interval from second 2 to second 6.",
        6,
        4,
        "the speed",
        "m/s",
        "second",
        dots(
          [
            [0, 1],
            [2, 4],
            [6, 10],
            [9, 4],
          ],
          "Four points show speed against time.",
        ),
      ],
      [
        "A weather balloon measures the air temperature at different altitudes: 18 °C at 0 km, 6 °C at 2 km, −15 °C at 5 km and −30 °C at 8 km. Use the interval from 2 km to 8 km.",
        -36,
        6,
        "the temperature",
        "°C",
        "kilometer",
      ],
      [
        "The value of a car is V(t) = 24,000 · (1/2)^(t/4) dollars, where t is the time in years after the sale. Use the interval from year 4 to year 8. Enter numbers without commas.",
        -6000,
        4,
        "the value",
        "dollars",
        "year",
      ],
      [
        "A museum counts the visitors in the building: 45 at 1:00 p.m., 78 at 2:30 p.m., 96 at 4:00 p.m. and 90 at 5:00 p.m. Use the interval from 1:00 p.m. to 2:30 p.m. and measure time in hours.",
        33,
        1.5,
        "the number of visitors",
        "visitors",
        "hour",
      ],
    ],
    ([situation, change, run, subject, unit, per, chart]) =>
      q(
        `${situation} Find the average rate of change and interpret it. Use a negative number for a decrease.`,
        [
          [`Change in the output (${unit})`, change],
          [`Average rate of change (${unit} per ${per})`, change / run],
          change
            ? rateStatement(subject, change / run, unit, per)
            : choice(
                "Statement that the rate supports",
                "The ball has the same height at the start and at the end of the interval.",
                "The ball does not move during the interval.",
                "The ball is on the ground at the end of the interval.",
                "The ball moves up during the full interval.",
              ),
        ],
        "Find the output at each end of the interval. Divide the change in output by the change in input. The rate describes the full interval, not each moment.",
        chart,
      ),
  ),
  set<[string, string, number, string, string[]]>(
    "interpret-average-rate-of-change-in-context",
    [
      [
        "A snack had 36.2 million buyers in 2013 and 44.2 million buyers in 2018.",
        "number of buyers",
        1.6,
        "million people per year",
        ["people per year", "million people", "years per million people"],
      ],
      [
        "The depth of a submarine below the surface is 45 m at minute 3 and 27 m at minute 9.",
        "depth below the surface",
        3,
        "meters per minute",
        ["minutes per meter", "meters", "meters per hour"],
      ],
      [
        "A theater sells 340 tickets when the price is $10. It sells 220 tickets when the price is $16. The input is the price.",
        "number of tickets sold",
        20,
        "tickets per dollar",
        ["dollars per ticket", "tickets", "tickets per day"],
      ],
      [
        "The temperature of an oven is 25 °C at the start and 185 °C after 8 minutes.",
        "oven temperature",
        20,
        "°C per minute",
        ["minutes per °C", "°C", "°C per hour"],
      ],
      [
        "The air temperature is 14 °C at an altitude of 1 km and −1 °C at an altitude of 3.5 km. The input is the altitude.",
        "air temperature as the altitude increases",
        6,
        "°C per kilometer",
        ["kilometers per °C", "°C", "°C per hour"],
      ],
      [
        "P(t) is the population of a town in thousands, t years after 2010. The values are P(4) = 52 and P(10) = 52.",
        "population",
        0,
        "thousand people per year",
        ["years per thousand people", "thousand people", "people per month"],
      ],
      [
        "H(w) is the height of a plant in centimeters after w weeks. The values are H(2) = 5 and H(10) = 25.",
        "plant height",
        2.5,
        "centimeters per week",
        ["weeks per centimeter", "centimeters", "centimeters per day"],
      ],
      [
        "A truck has 48 liters of fuel at the start of a trip and 30 liters after 240 kilometers. The input is the distance.",
        "amount of fuel",
        0.075,
        "liters per kilometer",
        ["kilometers per liter", "liters", "liters per hour"],
      ],
      [
        "R(d) is the total sales of a shop in hundreds of dollars after d days. The values are R(5) = 40 and R(20) = 86.5.",
        "total sales",
        3.1,
        "hundred dollars per day",
        ["dollars per day", "hundred dollars", "days per hundred dollars"],
      ],
      [
        "The height of an elevator is 62 m at second 4 and 18 m at second 20.",
        "elevator height",
        2.75,
        "meters per second",
        ["seconds per meter", "meters", "meters per minute"],
      ],
      [
        "C(n) is the cost in dollars to make n bags. The values are C(20) = 150 and C(50) = 255.",
        "cost",
        3.5,
        "dollars per bag",
        ["bags per dollar", "dollars", "dollars per day"],
      ],
      [
        "The battery level of a phone is 80 percent at 9:00 a.m. and 44 percent at 1:00 p.m.",
        "battery level",
        9,
        "percentage points per hour",
        ["hours per percentage point", "percentage points", "percentage points per minute"],
      ],
    ],
    ([situation, subject, amount, unit, units], form) =>
      q(
        `${situation} Interpret the average rate of change between these two readings. Give its amount, its units and its direction. Do not convert the units in the situation.`,
        [
          ["Amount of the average change, without a sign", amount],
          choice("Units of the rate", unit, ...units),
          pick(
            `Direction of the ${subject}`,
            ["Increase", "Decrease", "No net change"],
            form === 5
              ? "No net change"
              : [0, 3, 6, 8, 10].includes(form)
                ? "Increase"
                : "Decrease",
          ),
        ],
        "Subtract the first output from the second output. Divide by the change in input. The units are output units for each input unit.",
      ),
  ),
  set<[number, number, number, number, number, boolean]>(
    "state-the-domain-and-range-of-a-quadratic-from-its-graph",
    [
      [2, 4, -1, -1, 5, true],
      [1, -3, 1, -1, 4, false],
      [-3, -2, 1, -6, 0, true],
      [-2, 5, -1, -4, 1, false],
      [4, -1, -1, 1.5, 6.5, true],
      [2, -4, 1, 2, 5, false],
      [3, 7, -1, 0, 4, false],
      [-1, -6, 1, -4, 2, true],
      [1, 6, -1, -2, 4, true],
      [-4, -5, 1, -6, -1, false],
      [3, 1, 1, 0.5, 5.5, true],
      [-1, 8, -1, -3, 2, false],
    ],
    ([h, k, s, x0, x1, continues]) => {
      const f = (x: number) => k + s * (x - h) ** 2;
      const between = (v: string, a: number, b: number) => `${show(a)} ≤ ${v} ≤ ${show(b)}`;
      const ends = [f(x0), f(x1)].sort((a, b) => a - b);
      const [low, high] = s > 0 ? [k, ends[1]] : [ends[0], k];
      const [side, opposite] = s > 0 ? ["≥", "≤"] : ["≤", "≥"];
      const all = "All real numbers";
      const marks: Point[] = [x0, h, x1]
        .filter((x, j, xs) => xs.indexOf(x) === j)
        .map((x) => [x, f(x)]);
      return q(
        `The graph shows a quadratic function. ${continues ? "Both arms continue beyond the picture." : "The picture shows the complete graph. Both endpoints are on the graph."} State the coordinates of the vertex, the domain and the range.`,
        [
          ["x-coordinate of the vertex", h],
          ["y-coordinate of the vertex", k],
          continues
            ? choice("Domain", all, between("x", x0, x1), `x ≥ ${show(h)}`, `x ≤ ${show(h)}`)
            : choice(
                "Domain",
                between("x", x0, x1),
                all,
                between("x", low, high),
                `x ≥ ${show(x0)}`,
              ),
          continues
            ? choice(
                "Range",
                `y ${side} ${show(k)}`,
                `y ${opposite} ${show(k)}`,
                `y ${side} ${show(h)}`,
                between("y", low, high),
                all,
              )
            : choice(
                "Range",
                between("y", low, high),
                between("y", x0, x1),
                `y ${side} ${show(k)}`,
                `y ${opposite} ${show(k)}`,
                all,
              ),
        ],
        "The domain is the set of x-values that the full graph uses. The range is the set of y-values. Look at the vertex, the direction of opening and the ends of the graph.",
        {
          kind: "curve",
          points: samples(x0, x1, Math.round((x1 - x0) * 10), f),
          description: `A parabola that opens ${s > 0 ? "up" : "down"}. The picture shows the part through ${marks.map(pair).join(", ")}. ${continues ? "Both arms continue outside the picture." : "The first and last points are endpoints of the graph."}`,
        },
      );
    },
  ),
  set<[string, number, number, number, number, string[]]>(
    "solve-polynomial-inequalities-using-sign-charts",
    [
      [
        "(x − 4)(x + 1)(x + 3) > 0",
        3,
        0,
        -12,
        3,
        ["(−3, −1) ∪ (4, ∞)", "(−∞, −3) ∪ (−1, 4)", "[−3, −1] ∪ [4, ∞)", "(4, ∞)"],
      ],
      [
        "(x + 5)(x − 1)(x − 3) < 0",
        3,
        2,
        -7,
        2,
        ["(−∞, −5) ∪ (1, 3)", "(−5, 1) ∪ (3, ∞)", "(−∞, −5] ∪ [1, 3]", "(1, 3)"],
      ],
      ["x² − x − 12 ≤ 0", 2, 1, -12, 8, ["[−3, 4]", "(−3, 4)", "(−∞, −3] ∪ [4, ∞)", "[−4, 3]"]],
      [
        "−2(x + 2)(x − 1)(x − 5) ≥ 0",
        3,
        2,
        24,
        10,
        ["(−∞, −2] ∪ [1, 5]", "[−2, 1] ∪ [5, ∞)", "(−∞, −2) ∪ (1, 5)", "[1, 5]"],
      ],
      [
        "(x − 2)²(x + 4) ≤ 0",
        2,
        -5,
        -49,
        4,
        ["(−∞, −4] ∪ {2}", "(−∞, −4]", "[−4, 2]", "[−4, ∞)", "(−∞, −4] ∪ [2, ∞)"],
      ],
      [
        "x³ − 9x > 0",
        3,
        -1,
        8,
        5,
        ["(−3, 0) ∪ (3, ∞)", "(−∞, −3) ∪ (0, 3)", "(3, ∞)", "(−∞, −3) ∪ (3, ∞)"],
      ],
      [
        "(x + 1)²(x − 3) < 0",
        2,
        -2,
        -5,
        8,
        ["(−∞, −1) ∪ (−1, 3)", "(−∞, 3)", "(−1, 3)", "(3, ∞)", "(−∞, −1) ∪ (3, ∞)"],
      ],
      [
        "(3 − x)(x + 2) < 0",
        2,
        0,
        6,
        7,
        ["(−∞, −2) ∪ (3, ∞)", "(−2, 3)", "(−∞, −2] ∪ [3, ∞)", "(−∞, −3) ∪ (2, ∞)"],
      ],
      [
        "x(x + 4)(x − 2)(x − 5) ≤ 0",
        4,
        1,
        20,
        9,
        ["[−4, 0] ∪ [2, 5]", "(−∞, −4] ∪ [0, 2] ∪ [5, ∞)", "(−4, 0) ∪ (2, 5)", "[−4, 5]"],
      ],
      [
        "(x² + 4)(x − 1)(x + 6) ≥ 0",
        2,
        0,
        -24,
        7,
        ["(−∞, −6] ∪ [1, ∞)", "[−6, 1]", "(−∞, −6) ∪ (1, ∞)", "(−∞, −6] ∪ [−2, 1] ∪ [2, ∞)"],
      ],
      [
        "2x³ + 5x² − 3x < 0",
        3,
        1,
        4,
        3,
        ["(−∞, −3) ∪ (0, 1/2)", "(−3, 0) ∪ (1/2, ∞)", "(−∞, −1/2) ∪ (0, 3)", "(−3, 1/2)"],
      ],
      [
        "−x⁴ + 5x² − 4 ≥ 0",
        4,
        3,
        -40,
        4,
        ["[−2, −1] ∪ [1, 2]", "(−∞, −2] ∪ [−1, 1] ∪ [2, ∞)", "[−2, 2]", "(−2, −1) ∪ (1, 2)"],
      ],
    ],
    ([inequality, zeros, x, value, count, [correct, ...others]]) =>
      q(
        `Solve ${inequality}. Make a sign chart. Then give the solution in interval notation.`,
        [
          ["Number of different real zeros of the polynomial", zeros],
          [`Value of the polynomial at the test input x = ${show(x)}`, value],
          choice("Solution", correct, ...others),
          ["Number of integers from −6 to 6 that are solutions", count],
        ],
        "Find each real zero and put the zeros on a number line. Test one input in each interval. Examine each zero separately.",
      ),
  ),
  set<[string, number, number, string, number, number]>(
    "identify-polynomial-degree-and-leading-coefficient",
    [
      ["4x² − 7x⁵ + 1", 5, -7, "(2x + 3)(x² − 5)", 3, 2],
      ["9 − x³ + 6x", 3, -1, "(3x − 1)(4x³ + x)", 4, 12],
      ["8t + 5t⁴ − 2t⁶", 6, -2, "−13", 0, -13],
      ["(1/2)x − x² + 3x⁷", 7, 3, "(x + 4)²(5 − x)", 3, -1],
      ["12 − 5m", 1, -5, "−2x(x² − 3)(x² + 1)", 5, -2],
      ["6y³ − y⁸ + 2y⁴", 8, -1, "(2x − 1)³", 3, 8],
      ["3x² + 4x − 8x² + 6", 2, -5, "(x² + 1)(6 − 2x²)", 4, -2],
      ["x⁴ − 3x⁹ + 10x⁶", 9, -3, "7", 0, 7],
      ["5x³ + 2x² − 5x³ − 9x", 2, 2, "(4 − 3x)(2x⁵ + x)", 6, -6],
      ["−6 + 11z + 4z¹⁰", 10, 4, "3(2x + 5)²", 2, 12],
      ["2x − (1/3)x⁴ + x²", 4, -1 / 3, "(x³ − 2)(5x³ + x²)", 6, 5],
      ["17 − 3w² + 2w³ − 9w⁷", 7, -9, "(1 − x)(1 + x)(x² + 3)", 4, -1],
    ],
    ([a, degreeA, leadA, b, degreeB, leadB]) =>
      q(
        `Find the degree and the leading coefficient of each polynomial. Polynomial A: ${a}. Polynomial B: ${b}.`,
        [
          ["Degree of A", degreeA],
          ["Leading coefficient of A", leadA],
          ["Degree of B", degreeB],
          ["Leading coefficient of B", leadB],
        ],
        "Combine like terms and find the term with the greatest exponent. For a product, multiply the leading terms of the factors.",
      ),
  ),
  set<[string, string, number, number, string[], string, string, number, number]>(
    "find-inverses-of-relations",
    [
      [
        "x² + 5",
        "x ≤ 0",
        14,
        -3,
        ["−√(x − 5)", "√(x − 5)", "−√(x + 5)", "±√(x − 5)"],
        "≥",
        "≤",
        5,
        0,
      ],
      ["(x − 3)²", "x ≥ 3", 16, 7, ["3 + √x", "3 − √x", "−3 + √x", "3 ± √x"], "≥", "≥", 0, 3],
      [
        "x² − 4",
        "x ≥ 0",
        21,
        5,
        ["√(x + 4)", "−√(x + 4)", "√(x − 4)", "±√(x + 4)"],
        "≥",
        "≥",
        -4,
        0,
      ],
      [
        "(x + 2)² + 1",
        "x ≤ −2",
        10,
        -5,
        ["−2 − √(x − 1)", "−2 + √(x − 1)", "2 − √(x − 1)", "−2 ± √(x − 1)"],
        "≥",
        "≤",
        1,
        -2,
      ],
      [
        "−x² + 6",
        "x ≤ 0",
        2,
        -2,
        ["−√(6 − x)", "√(6 − x)", "−√(x − 6)", "±√(6 − x)"],
        "≤",
        "≤",
        6,
        0,
      ],
      [
        "(x − 1)² − 7",
        "x ≤ 1",
        -3,
        -1,
        ["1 − √(x + 7)", "1 + √(x + 7)", "1 − √(x − 7)", "1 ± √(x + 7)"],
        "≥",
        "≤",
        -7,
        1,
      ],
      [
        "2x² + 3",
        "x ≥ 0",
        35,
        4,
        ["√((x − 3)/2)", "−√((x − 3)/2)", "√(x − 3)/2", "±√((x − 3)/2)"],
        "≥",
        "≥",
        3,
        0,
      ],
      [
        "−(x − 4)² + 9",
        "x ≥ 4",
        0,
        7,
        ["4 + √(9 − x)", "4 − √(9 − x)", "4 + √(x − 9)", "4 ± √(9 − x)"],
        "≤",
        "≥",
        9,
        4,
      ],
      [
        "3(x + 1)²",
        "x ≤ −1",
        75,
        -6,
        ["−1 − √(x/3)", "−1 + √(x/3)", "−1 − √(3x)", "−1 ± √(x/3)"],
        "≥",
        "≤",
        0,
        -1,
      ],
      ["√(x − 2)", "x ≥ 2", 5, 27, ["x² + 2", "x² − 2", "(x + 2)²", "−x² + 2"], "≥", "≥", 0, 2],
      [
        "2x³ − 1",
        "all real numbers",
        53,
        3,
        ["∛((x + 1)/2)", "∛(x + 1)/2", "∛((x − 1)/2)", "√((x + 1)/2)"],
        "",
        "",
        -1,
        0,
      ],
      [
        "(x + 4)² − 6",
        "x ≥ −4",
        19,
        1,
        ["−4 + √(x + 6)", "−4 − √(x + 6)", "4 + √(x + 6)", "−4 ± √(x + 6)"],
        "≥",
        "≥",
        -6,
        -4,
      ],
    ],
    ([rule, domain, n, value, [correct, ...others], xSide, ySide, k, h]) => {
      const all = "All real numbers";
      const region = (v: string) => [
        all,
        ...[k, h].flatMap((c) => [`${v} ≥ ${show(c)}`, `${v} ≤ ${show(c)}`]),
      ];
      return q(
        `Let f(x) = ${rule}. The domain of f is ${domain}. Find the inverse function f⁻¹, its domain and its range.`,
        [
          choice("f⁻¹(x)", correct, ...others),
          [`f⁻¹(${show(n)})`, value],
          pick("Domain of f⁻¹", region("x"), xSide ? `x ${xSide} ${show(k)}` : all),
          pick("Range of f⁻¹", region("y"), ySide ? `y ${ySide} ${show(h)}` : all),
        ],
        "Exchange x and y, and solve for y. The range of the inverse is the domain of f, so use that domain to choose the correct part.",
      );
    },
  ),
  set<[string, string, Point[], number]>(
    "verify-that-two-relations-are-inverses-by-using-compositions",
    // Two points: the coefficient and the constant of each composition. A nonlinear row gives input and output.
    [
      [
        "f(x) = 4x − 8",
        "g(x) = x/4 + 2",
        [
          [1, 0],
          [1, 0],
        ],
        0,
      ],
      [
        "f(x) = 3x + 6",
        "g(x) = x/3 + 2",
        [
          [1, 12],
          [1, 4],
        ],
        1,
      ],
      [
        "f(x) = x² + 1 for all real x",
        "g(x) = √(x − 1) for x ≥ 1",
        [
          [10, 10],
          [-4, 4],
        ],
        2,
      ],
      [
        "f(x) = 5 − 2x",
        "g(x) = (5 − x)/2",
        [
          [1, 0],
          [1, 0],
        ],
        0,
      ],
      [
        "f(x) = 6x − 2",
        "g(x) = x/6 + 2",
        [
          [1, 10],
          [1, 5 / 3],
        ],
        1,
      ],
      [
        "f(x) = (x − 3)² for x ≥ 3",
        "g(x) = √x + 3 for x ≥ 0",
        [
          [25, 25],
          [7, 7],
        ],
        0,
      ],
      [
        "f(x) = 7 − x",
        "g(x) = x − 7",
        [
          [-1, 14],
          [-1, 0],
        ],
        1,
      ],
      [
        "f(x) = (2/3)x − 4",
        "g(x) = (3/2)x + 6",
        [
          [1, 0],
          [1, 0],
        ],
        0,
      ],
      [
        "f(x) = (x + 2)² for all real x",
        "g(x) = √x − 2 for x ≥ 0",
        [
          [9, 9],
          [-5, 1],
        ],
        2,
      ],
      [
        "f(x) = 4/(x − 2) for x ≠ 2",
        "g(x) = 4/x + 2 for x ≠ 0",
        [
          [8, 8],
          [-2, -2],
        ],
        0,
      ],
      [
        "f(x) = 2x + 9",
        "g(x) = x/2 − 9",
        [
          [1, -9],
          [1, -9 / 2],
        ],
        1,
      ],
      [
        "f(x) = x³ − 4 for all real x",
        "g(x) = ∛(x + 4) for all real x",
        [
          [23, 23],
          [2, 2],
        ],
        0,
      ],
    ],
    ([f, g, [first, second], result]) => {
      const linear = !f.includes(" for ");
      const results = [
        "f and g are inverses",
        "Not inverses: f(g(x)) = x is false for some x in the domain of g",
        "Not inverses: f(g(x)) = x is true, but g(f(x)) = x is false for some x in the domain of f",
      ];
      const fields: Field[] = linear
        ? [
            ["Coefficient of x in f(g(x))", first[0]],
            ["Constant in f(g(x))", first[1]],
            ["Coefficient of x in g(f(x))", second[0]],
            ["Constant in g(f(x))", second[1]],
          ]
        : [
            [`f(g(${show(first[0])}))`, first[1]],
            [`g(f(${show(second[0])}))`, second[1]],
          ];
      return q(
        `Let ${f} and ${g}. Use compositions to decide if f and g are inverses. ${linear ? "Simplify f(g(x)) and g(f(x)). Enter 0 for a constant that is not there." : "Simplify f(g(x)) and g(f(x)) on the given domains. Also calculate the two values."}`,
        [...fields, pick("Conclusion", results, results[result])],
        "Substitute the full rule of the inner function. Two functions are inverses only when both compositions give x on the full domain of the inner function.",
      );
    },
  ),
  set<[number, number, number, number, number, number, string]>(
    "add-subtract-and-multiply-radicals",
    [
      [2, 3, 5, 1, 3, -2, "+"],
      [5, 2, 2, 3, 4, 1, "−"],
      [3, 7, 4, -1, 2, 3, "+"],
      [2, 5, 7, 2, -2, 1, "−"],
      [3, 5, 3, -2, 5, -1, "+"],
      [7, 2, 3, 1, 2, -4, "−"],
      [6, 5, 2, 3, 3, 2, "+"],
      [2, 7, 6, -1, 4, 3, "−"],
      [5, 3, 3, 4, -2, 2, "+"],
      [3, 2, 6, -5, 3, -1, "−"],
      [10, 3, 2, 1, 3, -2, "+"],
      [2, 11, 8, 1, 5, -3, "−"],
    ],
    ([m, n, a, b, c, d, operation]) => {
      const expression = (p: number, r: number) =>
        `${p < 0 ? "−" : ""}√${p * p * m} ${r < 0 ? "−" : "+"} ${Math.abs(r) === 1 ? "" : Math.abs(r)}√${n}`;
      const side = operation === "+" ? 1 : -1;
      const name = `A ${operation} B`;
      return q(
        `Let A = ${expression(a, b)} and B = ${expression(c, d)}. Find ${name} and AB in simplest form. Write ${name} = p√${m} + q√${n} and AB = r + s√${m * n}. A number can be negative.`,
        [
          ["p", a + side * c],
          ["q", b + side * d],
          ["r", a * c * m + b * d * n],
          ["s", a * d + b * c],
        ],
        "Take the square factor out of the large radicand first. Combine only like radicals. For AB, multiply each term of A by each term of B.",
      );
    },
  ),
  set<[string, string, [string, number][], string[]]>(
    "divide-and-simplify-radical-expressions-by-rationalizing-the",
    [
      [
        "6/(√5 − √2)",
        "p√5 + q√2",
        [
          ["p", 2],
          ["q", 2],
        ],
        ["√5 + √2", "√5 − √2", "√5", "√2"],
      ],
      ["15/√12", "p√3", [["p", 5 / 2]], ["√3", "√5", "√2", "√15"]],
      [
        "10/(√11 + 1)",
        "p√11 + q",
        [
          ["p", 1],
          ["q", -1],
        ],
        ["√11 − 1", "√11 + 1", "√11", "√10"],
      ],
      [
        "√3/(2 − √3)",
        "p√3 + q",
        [
          ["p", 2],
          ["q", 3],
        ],
        ["2 + √3", "2 − √3", "√3", "2"],
      ],
      [
        "12/(√10 + √6)",
        "p√10 + q√6",
        [
          ["p", 3],
          ["q", -3],
        ],
        ["√10 − √6", "√10 + √6", "√6", "√10"],
      ],
      ["√7/√18", "p√14", [["p", 1 / 6]], ["√2", "√7", "√3", "√9"]],
      [
        "(4 + √2)/(3 − √2)",
        "p√2 + q",
        [
          ["p", 1],
          ["q", 2],
        ],
        ["3 + √2", "3 − √2", "4 − √2", "4 + √2"],
      ],
      [
        "√7/(√7 − √5)",
        "p√35 + q",
        [
          ["p", 1 / 2],
          ["q", 7 / 2],
        ],
        ["√7 + √5", "√7 − √5", "√7", "√5"],
      ],
      [
        "6/∛4",
        "p∛n, where n is the least possible positive integer",
        [
          ["p", 3],
          ["n", 2],
        ],
        ["∛2", "∛4", "√4", "∛3"],
      ],
      [
        "(1 − √5)/(3 + √5)",
        "p√5 + q",
        [
          ["p", -1],
          ["q", 2],
        ],
        ["3 − √5", "3 + √5", "1 + √5", "1 − √5"],
      ],
      [
        "3/(2√3 + √6)",
        "p√3 + q√6",
        [
          ["p", 1],
          ["q", -1 / 2],
        ],
        ["2√3 − √6", "2√3 + √6", "√3", "√6"],
      ],
      [
        "14/(5 − 3√2)",
        "p√2 + q",
        [
          ["p", 6],
          ["q", 10],
        ],
        ["5 + 3√2", "5 − 3√2", "3√2", "5 + √2"],
      ],
    ],
    ([expression, shape, values, [correct, ...others]]) =>
      q(
        `Rationalize the denominator of ${expression} and simplify. Multiply the numerator and the denominator by the same expression. Write the result in the form ${shape}. A number can be negative or a fraction.`,
        [
          choice("Expression that removes all radicals from the denominator", correct, ...others),
          ...values,
        ],
        "For a denominator with two terms, use the conjugate. For one radical, make the radicand a perfect power. Then divide each term by the new denominator.",
      ),
  ),
  set<[string, number, string, number]>(
    "solve-exponential-equations-in-one-variable",
    [
      ["4^(x + 3) = 8^(x − 1)", 9, "(1/5)^(x − 2) = 25^x", 2 / 3],
      ["27^(2x − 1) = 9^(x + 4)", 11 / 4, "(1/2)^(3x) = 4^(x − 5)", 2],
      ["25^(x − 2) = 125^(x + 1)", -7, "(1/9)^(x + 1) = 27^(x − 3)", 7 / 5],
      ["16^(x + 1) = 32^(x − 2)", 14, "7^(2x + 3) = 1/49", -5 / 2],
      ["36^(2x + 1) = 6^(x − 7)", -3, "(2/3)^x = (3/2)^(4x − 5)", 1],
      ["8^(3x) = 1/64", -2 / 3, "100^(x − 4) = 1000^(2x)", -2],
      ["9^x = 3^(5x − 12)", 4, "(1/4)^(x − 3) = 32^(x + 1)", 1 / 7],
      ["49^(3x − 2) = 7^(2x + 16)", 5, "(1/3)^(2x + 1) = 81^(x − 2)", 7 / 6],
      ["64^(x − 1) = 16^(2x + 1)", -5, "(1/10)^(x + 6) = 1000^(x − 2)", 0],
      ["3 · 2^(x + 1) = 384", 6, "(1/27)^x = 9^(x + 5)", -2],
      ["2 · 5^(2x − 1) = 250", 2, "(1/8)^(x + 2) = 16^(x − 1)", -2 / 7],
      ["243^(x − 2) = 27^(x + 4)", 11, "(1/6)^(4x − 3) = 36^x", 1 / 2],
    ],
    ([first, a, second, b]) =>
      q(
        `Solve each equation. Equation 1: ${first}. Equation 2: ${second}. Enter an integer or a fraction.`,
        [
          ["Equation 1: x", a],
          ["Equation 2: x", b],
        ],
        "Write both sides as powers of the same base. Use a negative exponent for a reciprocal. Then set the exponents equal.",
      ),
  ),
  set<[string, number, string, string, number, string]>(
    "solve-exponential-inequalities-in-one-variable",
    [
      ["2^(3x − 1) > 32", 2, ">", "(1/3)^(x + 2) ≥ 1/243", 3, "≤"],
      ["(1/2)^(2x + 1) < 1/8", 1, ">", "9^(x − 1) ≤ 27^(x + 2)", -8, "≥"],
      ["5^(4 − x) < 1/25", 6, ">", "(1/4)^x ≥ 8^(x + 5)", -3, "≤"],
      ["16^(x + 1) ≥ 8^(2x)", 2, "≤", "(1/5)^(3x − 2) > 25", 0, "<"],
      ["(2/3)^(x − 4) ≤ 8/27", 7, "≥", "3^(5x + 1) < 9^(x − 4)", -3, "<"],
      ["7^(2x) > 1/7", -1 / 2, ">", "(1/9)^(x − 1) ≤ 3^(x + 8)", -2, "≥"],
      ["4^(x + 5) ≤ 2^x", -10, "≤", "(1/10)^(2x) < 1000", -3 / 2, ">"],
      ["(1/6)^(x + 3) > 36^x", -1, "<", "2^(7 − 2x) ≥ 1/2", 4, "≤"],
      ["(3/4)^(5x) ≥ (3/4)^(2x + 12)", 4, "≤", "25^(x − 2) < 5^(6 − x)", 10 / 3, "<"],
      ["3 · 2^x ≥ 96", 5, "≥", "(1/8)^(x + 1) < 16^(x − 6)", 3, ">"],
      ["27^x < 81^(x − 1)", 4, ">", "(1/7)^(4 − x) ≤ 1/49", 2, "≤"],
      ["(1/2)^(x − 5) < 4^(x + 1)", 1, ">", "10^(3x + 2) ≤ 0.001", -5 / 3, "≤"],
    ],
    ([first, a, signA, second, b, signB]) =>
      q(
        `Solve each inequality. Inequality 1: ${first}. Inequality 2: ${second}. For each one, give the boundary value c as an integer or a fraction. Then choose the form of the solution.`,
        [
          ["Inequality 1: c", a],
          pick("Inequality 1: solution", comparisons, `x ${signA} c`),
          ["Inequality 2: c", b],
          pick("Inequality 2: solution", comparisons, `x ${signB} c`),
        ],
        "Write both sides as powers of the same base. A base greater than 1 keeps the direction. A base between 0 and 1 reverses it.",
      ),
  ),
  set<[string, number, number]>(
    "calculate-a-continuously-compounded-balance",
    [
      [
        "Mia deposits $2,400 in an account that earns 3.5% interest per year, compounded continuously. She leaves the money there for 6 years.",
        3.5,
        72,
      ],
      [
        "An account starts with $850. It grows continuously at an annual rate of 4%. Find the balance after 18 months.",
        4,
        18,
      ],
      [
        "A business invests $12,000 at 6.2% per year with continuous compounding. The investment lasts 10 years.",
        6.2,
        120,
      ],
      [
        "Sam puts $500 into savings. The bank pays 0.8% annual interest, compounded continuously. Find the balance after 9 months.",
        0.8,
        9,
      ],
      [
        "The model A = Pe^(rt) describes a fund that starts with $7,300. The annual rate is 5.4%. The time is 2 years and 6 months.",
        5.4,
        30,
      ],
      [
        "Ana inherits $15,500. She invests it at 2.9% per year, compounded continuously, from her 18th birthday to her 30th birthday.",
        2.9,
        144,
      ],
      [
        "A loan of $3,200 grows continuously at 11% per year. The borrower makes no payments for 3 years and 9 months.",
        11,
        45,
      ],
      [
        "A school deposits $42,000 in January 2020. The account pays 1.75% per year, compounded continuously. Find the balance in January 2028.",
        1.75,
        96,
      ],
      [
        "Leo invests $1,150 for 42 months. The annual interest rate is 7%, compounded continuously.",
        7,
        42,
      ],
      [
        "A trust starts with $96,000 and grows continuously at 4.25% per year. Find the balance after 20 years.",
        4.25,
        240,
      ],
      [
        "Kim opens an account with $640. It earns 9.5% per year with continuous compounding. Find the balance after 6 months.",
        9.5,
        6,
      ],
      [
        "A city places $250,000 in a fund for 5 years and 3 months. The fund earns 3.2% per year, compounded continuously.",
        3.2,
        63,
      ],
    ],
    ([situation, percent, months]) => {
      const principal = Number(situation.match(/\$([\d,]+)/)![1].replace(",", ""));
      return q(
        `${situation} Do not round before the last step. Enter numbers without commas.`,
        [
          ["Annual rate as a decimal", (percent * 100) / 10000],
          ["Time in years", months / 12],
          [
            "Final balance in dollars, to the nearest cent",
            round(principal * Math.exp((percent * months) / 1200)),
          ],
        ],
        "Use A = Pe^(rt). Write the rate as a decimal and the time in years. Then use the e key of your calculator.",
      );
    },
  ),
  set<
    ["log" | "power", [string, string, string], [number, number, number], [string, string, string]]
  >(
    "write-logarithmic-expressions-in-exponential-form-and-write",
    // Each fact is base, exponent, result.
    [
      ["log", ["2", "6", "64"], [2, 6, 64], ["5", "−3", "1/125"]],
      ["power", ["10", "3", "1000"], [10, 3, 1000], ["9", "1/2", "3"]],
      ["log", ["1/3", "−2", "9"], [1 / 3, -2, 9], ["e", "t", "20"]],
      ["power", ["8", "2/3", "4"], [8, 2 / 3, 4], ["e", "5", "x"]],
      ["log", ["25", "1/2", "5"], [25, 1 / 2, 5], ["1/2", "−4", "16"]],
      ["power", ["6", "−2", "1/36"], [6, -2, 1 / 36], ["7", "0", "1"]],
      ["log", ["10", "−3", "1/1000"], [10, -3, 1 / 1000], ["3", "k", "w"]],
      ["power", ["27", "1/3", "3"], [27, 1 / 3, 3], ["b", "a", "11"]],
      ["log", ["4", "−1", "1/4"], [4, -1, 1 / 4], ["e", "2x", "9"]],
      ["power", ["3/2", "3", "27/8"], [3 / 2, 3, 27 / 8], ["10", "4", "m"]],
      ["log", ["32", "3/5", "8"], [32, 3 / 5, 8], ["15", "0", "1"]],
      ["power", ["7", "3", "343"], [7, 3, 343], ["e", "−2", "p"]],
    ],
    ([given, [b, n, c], [base, exponent, result], [b2, n2, c2]]) => {
      const equation = (x: string, y: string, z: string) => `${power(x, y)} = ${z}`;
      return given === "log"
        ? q(
            `Rewrite ${logText(b, c, n)} in exponential form A^B = C. Then rewrite ${equation(b2, n2, c2)} in logarithmic form. Enter a fraction when a value is not an integer.`,
            [
              ["A", base],
              ["B", exponent],
              ["C", result],
              choice(
                `Logarithmic form of ${equation(b2, n2, c2)}`,
                logText(b2, c2, n2),
                logText(b2, n2, c2),
                logText(c2, b2, n2),
                logText(n2, c2, b2),
              ),
            ],
            "A logarithm is an exponent. The base of the logarithm is also the base of the power. The symbol ln means a logarithm with base e.",
          )
        : q(
            `Rewrite ${equation(b, n, c)} in logarithmic form: log base A of B = C. Then rewrite ${logText(b2, c2, n2)} in exponential form. Enter a fraction when a value is not an integer.`,
            [
              ["A", base],
              ["B", result],
              ["C", exponent],
              choice(
                `Exponential form of ${logText(b2, c2, n2)}`,
                equation(b2, n2, c2),
                equation(n2, b2, c2),
                equation(b2, c2, n2),
                equation(c2, n2, b2),
              ),
            ],
            "A logarithm is an exponent. The base of the power is also the base of the logarithm. The symbol ln means a logarithm with base e.",
          );
    },
  ),
  set<[string, number, number, number]>(
    "solve-logarithmic-equations-using-properties-of-equality",
    [
      ["log₅(2x² − 3) = log₅(5x)", -1 / 2, 3, 1],
      ["log₄(x² + 6) = log₄(−5x)", -3, -2, 2],
      ["log₇(x² − 12) = log₇(−x)", -4, 3, 0],
      ["log₃ x + log₃(x − 6) = log₃ 16", -2, 8, 1],
      ["log₆(x² − 4x − 4) = log₆(x − 10)", 2, 3, 3],
      ["ln(x² − 4x) = ln 12", -2, 6, 2],
      ["2 log₅ x = log₅(x + 12)", -3, 4, 1],
      ["log₂(2x² − 9) = log₂(−3x)", -3, 3 / 2, 0],
      ["log₈(x² + x − 9) = log₈(2x − 7)", -1, 2, 3],
      ["log₂(2x² + x) = log₂ 6", -2, 3 / 2, 2],
      ["log₂(x² − 10) = log₂(3x)", -2, 5, 1],
      ["log₉(x − 2) + log₉(x + 4) = log₉(5x − 10)", 1, 2, 3],
    ],
    ([equation, small, large, result]) => {
      const results = [
        "Only the smaller candidate",
        "Only the larger candidate",
        "Both candidates",
        "Neither candidate",
      ];
      return q(
        `Solve ${equation}. Set the arguments equal and find the two candidates. Then check each candidate in the original equation. Enter an integer or a fraction.`,
        [
          ["Smaller candidate", small],
          ["Larger candidate", large],
          pick("Solution of the original equation", results, results[result]),
        ],
        "Write each side as one logarithm first. When the bases are equal, the arguments are equal. Each original argument must be positive.",
      );
    },
  ),
  set<{
    story: string;
    target: number;
    x: number;
    last: [string, number];
    curve?: { f: (x: number) => number; from: number; to: number; marks: Point[] };
  }>(
    "solve-a-logarithmic-model-by-graph-intersection",
    [
      {
        story:
          "The model f(x) = 2 + 2 log₂(x + 1) gives a deer population in hundreds, x years after 2015. The model applies for x ≥ 0. Find when there are 800 deer.",
        target: 8,
        x: 7,
        last: ["Calendar year", 2022],
        curve: {
          f: (x) => 2 + 2 * Math.log2(x + 1),
          from: 0,
          to: 10,
          marks: [
            [0, 2],
            [1, 4],
            [3, 6],
          ],
        },
      },
      {
        story:
          "The model f(x) = 9 − 2 log₂(x + 1) gives the water depth in a tank in tens of centimeters, x hours after 6:00 a.m. The model applies for x ≥ 0. Find when the depth is 50 cm.",
        target: 5,
        x: 3,
        last: ["Hour of the morning (for example, enter 7 for 7:00 a.m.)", 9],
        curve: {
          f: (x) => 9 - 2 * Math.log2(x + 1),
          from: 0,
          to: 10,
          marks: [
            [0, 9],
            [1, 7],
            [7, 3],
          ],
        },
      },
      {
        story:
          "The model f(x) = 5 + 4 log₃(x + 1) gives the number of members of a club in hundreds, x years after the club opens. The model applies for x ≥ 0. Find when the club has 1,200 members.",
        target: 12,
        x: 5.8,
        last: ["Time after the club opens, to the nearest whole month", 70],
      },
      {
        story:
          "The model f(x) = 1 + 3 log₃(x + 1) gives the total downloads of a game in thousands, x weeks after its release. The model applies for x ≥ 0. Find when there are 4,000 downloads.",
        target: 4,
        x: 2,
        last: ["Number of days after the release", 14],
        curve: {
          f: (x) => 1 + (3 * Math.log(x + 1)) / Math.log(3),
          from: 0,
          to: 9,
          marks: [
            [0, 1],
            [8, 7],
          ],
        },
      },
      {
        story:
          "The model f(x) = 4 log₃(x + 1) gives the annual sales of a company in millions of dollars, x years after 2008. The model applies for x ≥ 0. Find when the annual sales are 8,000,000 dollars.",
        target: 8,
        x: 8,
        last: ["Calendar year", 2016],
        curve: {
          f: (x) => (4 * Math.log(x + 1)) / Math.log(3),
          from: 0,
          to: 10,
          marks: [
            [0, 0],
            [2, 4],
          ],
        },
      },
      {
        story:
          "The model f(x) = 3 + 8 log₇(x + 2) gives an elk population in hundreds, x years after 2012. The model applies for x ≥ 0. Find when there are 1,300 elk.",
        target: 13,
        x: 9.4,
        last: ["Time after the start of the model, to the nearest whole month", 113],
      },
      {
        story:
          "The model f(x) = 10 − 2 log₂(x + 2) gives the mean score on a memory test in tens of points, x weeks after a class. The model applies for x ≥ 0. Find when the mean score is 40 points.",
        target: 4,
        x: 6,
        last: ["Number of days after the class", 42],
        curve: {
          f: (x) => 10 - 2 * Math.log2(x + 2),
          from: 0,
          to: 10,
          marks: [
            [0, 8],
            [2, 6],
          ],
        },
      },
      {
        story:
          "The model f(x) = 3 + log₂(x − 1) gives the number of trees in a park in thousands, x years after 1999. The model applies for x ≥ 2. Find when there are 5,000 trees.",
        target: 5,
        x: 5,
        last: ["Calendar year", 2004],
        curve: {
          f: (x) => 3 + Math.log2(x - 1),
          from: 2,
          to: 10,
          marks: [
            [2, 3],
            [3, 4],
            [9, 6],
          ],
        },
      },
      {
        story:
          "The model f(x) = 20 − 6 log₂(x + 1) gives the water in a reservoir in thousands of liters, x days after a valve opens. The model applies for 0 ≤ x ≤ 9. Find when the reservoir has 9,000 liters.",
        target: 9,
        x: 2.6,
        last: ["Time after the valve opens, to the nearest whole hour", 62],
      },
      {
        story:
          "The model f(x) = 2 log₂ x gives the mass of a harvest in hundreds of kilograms, x years after 2019. The model applies for x ≥ 1. Find when the mass is 400 kg.",
        target: 4,
        x: 4,
        last: ["Calendar year", 2023],
        curve: {
          f: (x) => 2 * Math.log2(x),
          from: 1,
          to: 10,
          marks: [
            [1, 0],
            [2, 2],
            [8, 6],
          ],
        },
      },
      {
        story:
          "The model f(x) = 1.2 + 2.5 ln(x + 1) gives the number of users of a website in millions, x years after it opens. The model applies for x ≥ 0. Find when there are 5,000,000 users.",
        target: 5,
        x: 3.6,
        last: ["Time after the website opens, to the nearest whole month", 43],
      },
      {
        story:
          "The model f(x) = 2 + 3 log₄(x + 4) gives the number of fish in a lake in hundreds, x years after 2003. The model applies for x ≥ 0. Find when there are 800 fish.",
        target: 8,
        x: 12,
        last: ["Calendar year", 2015],
        curve: {
          f: (x) => 2 + (3 * Math.log(x + 4)) / Math.log(4),
          from: 0,
          to: 14,
          marks: [
            [0, 5],
            [4, 6.5],
          ],
        },
      },
    ],
    ({ story, target, x, last, curve }) =>
      q(
        `${story} ${curve ? "The graph shows the model. Add the horizontal line for the target and find the intersection." : "Use a graphing tool. Graph the model and the horizontal line for the target, and find the intersection. Use the unrounded intersection to convert the time."}`,
        [
          ["Height of the target line in the units of the model", target],
          [`x-coordinate of the intersection${curve ? "" : ", to the nearest tenth"}`, x],
          last,
        ],
        "Convert the target to the output units of the model. Read the input where the curve meets that horizontal line. Then use the start time and the unit of x.",
        curve && {
          kind: "curve",
          points: samples(curve.from, curve.to, (curve.to - curve.from) * 10, curve.f),
          description: `A curve that ${curve.f(curve.to) > curve.f(curve.from) ? "rises" : "falls"} from left to right and becomes less steep. It goes through ${curve.marks.map(pair).join(", ")}.`,
        },
      ),
  ),
];
