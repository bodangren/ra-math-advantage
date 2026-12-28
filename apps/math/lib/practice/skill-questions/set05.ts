import { q, choice, samples, graphInputs, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

/** A choice field from one shared list of options. */
const pick = (label: string, options: string[], correct: string) =>
  choice(label, correct, ...options.filter((option) => option !== correct));

/** A fields list for a single term: one coefficient and the exponent of each variable. */
const term = (coefficient: number, powers: Record<string, number>): Field[] => [
  ["Coefficient", coefficient],
  ...Object.entries(powers).map(([v, n]): Field => [`Exponent of ${v}`, n]),
];

type Point = [number, number];
const show = (n: number) => String(n).replace("-", "−");
const pair = ([x, y]: Point) => `(${show(x)}, ${show(y)})`;

/** A smooth curve. The first and last points are ends. All other points are turning points. */
function turningCurve(knots: Point[]): Point[] {
  const last = knots.length - 2;
  return knots.slice(1).flatMap(([x1, y1], j) => {
    const [x0, y0] = knots[j];
    const part = samples(x0, x1, 24, (x) => {
      const t = (x - x0) / (x1 - x0);
      if (j === 0) return y1 + (y0 - y1) * (1 - t) ** 2;
      if (j === last) return y0 + (y1 - y0) * t * t;
      return y0 + (y1 - y0) * t * t * (3 - 2 * t);
    });
    return j === 0 ? part : part.slice(1);
  });
}

const properties = ["One-to-one only", "Onto only", "Both", "Neither"];
const symmetries = ["Line symmetry only", "Point symmetry only", "Both", "Neither"];
const axes = [
  "Line symmetry in the y-axis only",
  "Point symmetry about the origin only",
  "Both",
  "Neither",
];
const reflections = ["Across the x-axis", "Across the y-axis", "Across both axes", "No reflection"];
const dilations = [
  "Vertical stretch",
  "Vertical compression",
  "Horizontal stretch",
  "Horizontal compression",
  "No stretch or compression",
];
const verticals = [
  "Vertical stretch",
  "Vertical compression",
  "No vertical stretch or compression",
];
const rays = [
  "Open circle, shade to the left",
  "Open circle, shade to the right",
  "Closed circle, shade to the left",
  "Closed circle, shade to the right",
];
const places = ["Numerator", "Denominator", "Not in the answer"];
const nonzero = (a: string, b: string, correct: "both" | "first" | "second") => {
  const options = [`${a} ≠ 0 and ${b} ≠ 0`, `${a} ≠ 0 only`, `${b} ≠ 0 only`, "No restriction"];
  return pick(
    "Restriction from the original denominator",
    options,
    options[["both", "first", "second"].indexOf(correct)],
  );
};

export const set05: SkillQuestions[] = [
  {
    id: "math.us-hs.skill.test-one-to-one-and-onto",
    make: (form) => {
      const finite = (
        rule: string,
        codomain: string,
        kind: string,
        outputs: number,
        shared: number,
        unused: number,
      ) =>
        q(
          `A function f has these values: ${rule}. The domain contains only these inputs. The codomain is {${codomain}}. Decide if f is one-to-one, and decide if f is onto this codomain.`,
          [
            ["Number of different values in the range", outputs],
            ["Largest number of inputs that have the same output", shared],
            ["Number of codomain values that are not outputs", unused],
            pick("Classification of f", properties, kind),
          ],
          "List each output one time to get the range. Look for repeated outputs. Then compare the range with the codomain.",
        );
      const real = (
        rule: string,
        domain: string,
        codomain: string,
        kind: string,
        [y1, n1]: Point,
        [y2, n2]: Point,
      ) =>
        q(
          `Let ${rule}. The domain is ${domain}. The codomain is ${codomain}. Decide if f is one-to-one, and decide if f is onto this codomain.`,
          [
            [`Number of inputs with f(x) = ${show(y1)}`, n1],
            [`Number of inputs with f(x) = ${show(y2)}`, n2],
            pick("Classification of f", properties, kind),
          ],
          "Solve f(x) = c for different values c in the codomain. Count the solutions that are in the domain.",
        );
      return [
        () => finite("f(1) = 7, f(2) = 9, f(3) = 7, f(4) = 4", "4, 7, 9, 11", "Neither", 3, 2, 1),
        () => finite("f(−2) = 5, f(0) = 8, f(3) = 1", "1, 2, 5, 8", "One-to-one only", 3, 1, 1),
        () =>
          finite(
            "f(1) = 3, f(2) = 6, f(3) = 3, f(4) = 0, f(5) = 6",
            "0, 3, 6",
            "Onto only",
            3,
            2,
            0,
          ),
        () =>
          real("f(x) = 2x − 5", "all real numbers", "all real numbers", "Both", [9, 1], [-4, 1]),
        () => finite("f(−1) = 10, f(2) = −3, f(5) = 4, f(6) = 0", "−3, 0, 4, 10", "Both", 4, 1, 0),
        () =>
          real("f(x) = x² − 4", "all real numbers", "all real numbers", "Neither", [5, 2], [-6, 0]),
        () =>
          finite(
            "f(1) = 2, f(2) = 4, f(3) = 6, f(4) = 8, f(5) = 10",
            "2, 4, 6, 8, 10, 12, 14",
            "One-to-one only",
            5,
            1,
            2,
          ),
        () =>
          real(
            "f(x) = |x|",
            "all real numbers",
            "all real numbers y with y ≥ 0",
            "Onto only",
            [7, 2],
            [0, 1],
          ),
        () =>
          finite(
            "f(−3) = 6, f(−1) = 1, f(0) = 6, f(2) = 6, f(4) = 1",
            "1, 3, 5, 6",
            "Neither",
            2,
            3,
            2,
          ),
        () =>
          finite(
            "f(0) = 9, f(2) = 7, f(4) = 1, f(6) = 5, f(8) = 3",
            "1, 3, 5, 7, 9",
            "Both",
            5,
            1,
            0,
          ),
        () =>
          real(
            "f(x) = √x",
            "all real numbers x with x ≥ 0",
            "all real numbers",
            "One-to-one only",
            [5, 1],
            [-5, 0],
          ),
        () =>
          finite(
            "f(1) = 8, f(2) = 2, f(3) = 8, f(4) = 5, f(5) = 8, f(6) = 11",
            "2, 5, 8, 11",
            "Onto only",
            4,
            3,
            0,
          ),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.identify-line-and-point-symmetry-of-graphs",
    make: (form) => {
      const rule = (equation: string, x: number, right: number, left: number, kind: number) =>
        q(
          `Test the graph of ${equation} for symmetry in the y-axis and for symmetry about the origin.`,
          [
            [`y when x = ${x}`, right],
            [`y when x = −${x}`, left],
            pick("Symmetry of the full graph", axes, axes[kind]),
          ],
          "Replace x with −x in the equation. Compare the new output with y and with −y.",
        );
      const relation = (equation: string, x: number, y: number) =>
        q(
          `Test the full graph of ${equation} for symmetry in the y-axis and for symmetry about the origin.`,
          [
            [`Positive value of y when x = ${x}`, y],
            [`Negative value of y when x = −${x}`, -y],
            pick("Symmetry of the full graph", axes, axes[2]),
          ],
          "Replace x with −x. Then replace x with −x and y with −y. See if the equation stays the same.",
        );
      const graph = (
        points: Point[],
        marks: Point[],
        extra: Point,
        image: Point,
        axis: number,
        kind: number,
      ) => {
        const chart: Chart = {
          kind: "curve",
          points,
          description: `A curve through ${marks.map(pair).join(", ")}. The curve continues beyond the window.`,
        };
        return q(
          `Find the symmetry of this graph. The curve continues beyond the window in the same way. The point ${pair(extra)} is also on the curve, outside the window. The symmetry moves this point to a second point on the curve.`,
          [
            pick("Symmetry of the full graph", symmetries, symmetries[kind]),
            ["x-coordinate of the line or center of symmetry", axis],
            ["x-coordinate of the second point", image[0]],
            ["y-coordinate of the second point", image[1]],
          ],
          "Look for a fold line first. Then look for a center where a half-turn gives the same graph.",
          chart,
        );
      };
      return [
        () => rule("y = x⁴ − 3x²", 2, 4, 4, 0),
        () => rule("y = x³ − 5x", 2, -2, 2, 1),
        () =>
          graph(
            samples(0.5, 5.5, 60, (x) => (x - 3) ** 2 - 2),
            [
              [1, 2],
              [2, -1],
              [3, -2],
              [4, -1],
              [5, 2],
            ],
            [7, 14],
            [-1, 14],
            3,
            0,
          ),
        () => rule("y = x² − 4x", 2, -4, 12, 3),
        () => relation("x² + y² = 25", 3, 4),
        () =>
          graph(
            samples(-1.2, 3.2, 66, (x) => (x - 1) ** 3 - 3 * (x - 1) + 2),
            [
              [-1, 0],
              [0, 4],
              [1, 2],
              [2, 0],
              [3, 4],
            ],
            [4, 20],
            [-2, -16],
            1,
            1,
          ),
        () => rule("y = 2|x| − 7", 3, -1, -1, 0),
        () => rule("y = x³ + x²", 2, 12, -4, 3),
        () =>
          graph(
            samples(-6, 2, 64, (x) => 3 - Math.abs(x + 2)),
            [
              [-5, 0],
              [-3, 2],
              [-2, 3],
              [-1, 2],
              [1, 0],
            ],
            [5, -4],
            [-9, -4],
            -2,
            0,
          ),
        () => relation("|x| + |y| = 8", 2, 6),
        () => rule("y = x⁵ − 10x", 2, 12, -12, 1),
        () =>
          graph(
            samples(-4, 0, 64, (x) => 1 - (x + 2) ** 3 / 2),
            [
              [-4, 5],
              [-3, 1.5],
              [-2, 1],
              [-1, 0.5],
              [0, -3],
            ],
            [2, -31],
            [-6, 33],
            -2,
            1,
          ),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.identify-relative-and-absolute-extrema-from-graphs",
    make: (form) => {
      // Knots, then true for each end that stops at its point.
      const cases: [Point[], boolean, boolean][] = [
        [
          [
            [-4, 1],
            [-2, 6],
            [1, -3],
            [3, 4],
          ],
          true,
          true,
        ],
        [
          [
            [0, 0],
            [1, -4],
            [4, 3],
            [6, -5],
          ],
          true,
          true,
        ],
        [
          [
            [-4.5, -3],
            [-3, 4],
            [-1, -2],
            [2, 6],
            [4, -3],
          ],
          false,
          false,
        ],
        [
          [
            [-3.5, 4],
            [-2, -4],
            [0, 1],
            [3, -1],
            [5, 4],
          ],
          false,
          false,
        ],
        [
          [
            [-3.5, -4],
            [-2, 5],
            [1, -2],
            [3, 6],
          ],
          false,
          false,
        ],
        [
          [
            [-3, 7],
            [-1, 2],
            [2, 5],
            [5, 0],
          ],
          true,
          true,
        ],
        [
          [
            [-3, 5],
            [-1, -3],
            [3, 2],
            [5, -5],
          ],
          false,
          false,
        ],
        [
          [
            [0, 3],
            [2, 6],
            [5, 1],
            [7, 9],
          ],
          true,
          false,
        ],
        [
          [
            [-5, -2],
            [-3, 3],
            [0, -1],
            [2, 5],
            [4, -4],
          ],
          true,
          true,
        ],
        [
          [
            [-4, -2],
            [-2, 7],
            [1, 2],
            [3, 4],
            [5, -2],
          ],
          false,
          false,
        ],
        [
          [
            [-4, -3],
            [-1, 4],
            [2, 0],
            [4, 7],
          ],
          true,
          false,
        ],
        [
          [
            [-2, -1],
            [0, -5],
            [2, 2],
            [4, -1],
            [6, 5],
          ],
          true,
          true,
        ],
      ];
      const [knots, leftStops, rightStops] = cases[form];
      const turns = knots.slice(1, -1);
      const firstIsMax = turns[0][1] > knots[0][1];
      const highs = turns.filter((_, j) => (j % 2 === 0) === firstIsMax);
      const lows = turns.filter((_, j) => (j % 2 === 0) !== firstIsMax);
      const top = (ps: Point[]) => ps.reduce((a, b) => (b[1] > a[1] ? b : a));
      const bottom = (ps: Point[]) => ps.reduce((a, b) => (b[1] < a[1] ? b : a));
      const first = knots[0];
      const last = knots[knots.length - 1];
      const listed = [...(leftStops ? [first] : []), ...turns, ...(rightStops ? [last] : [])];
      const lastTurn = turns[turns.length - 1];
      const ends = [
        ...(leftStops ? [] : [first[1] - turns[0][1]]),
        ...(rightStops ? [] : [last[1] - lastTurn[1]]),
      ];
      const rises = ends.some((change) => change > 0);
      const falls = ends.some((change) => change < 0);
      const direction = (p: Point, turn: Point) => (p[1] > turn[1] ? "rises" : "falls");
      const leftText = leftStops
        ? `The graph starts at the endpoint ${pair(first)}, which is included.`
        : `The left end ${direction(first, turns[0])} without bound.`;
      const rightText = rightStops
        ? `The graph stops at the endpoint ${pair(last)}, which is included.`
        : `The right end ${direction(last, lastTurn)} without bound.`;
      const options = [...listed.map(pair), "None"];
      return q(
        `Read the extrema of this graph. ${leftText} ${rightText} Count only turning points as relative extrema. Do not count endpoints as relative extrema.`,
        [
          ["Number of relative maxima", highs.length],
          ["x-coordinate of the highest relative maximum", top(highs)[0]],
          ["x-coordinate of the lowest relative minimum", bottom(lows)[0]],
          pick("Point of the absolute maximum", options, rises ? "None" : pair(top(listed))),
          pick("Point of the absolute minimum", options, falls ? "None" : pair(bottom(listed))),
        ],
        "Find where the graph changes direction. Then compare those heights with the endpoints or with the end behavior.",
        {
          kind: "curve",
          points: turningCurve(knots),
          description: `A smooth curve. From left to right it goes through ${listed.map(pair).join(", ")}. It moves in one direction between each two of these points. ${leftText} ${rightText}`,
        },
      );
    },
  },
  {
    id: "math.us-hs.skill.graph-reflections-stretches-and-compressions-of-parent-funct",
    make: (form) => {
      const cases: [string, string, number[], number[], number, number][] = [
        ["3x²", "x²", [-2, 1, 2], [12, 3, 12], 3, 0],
        ["−|x|", "|x|", [-5, 2, 4], [-5, -2, -4], 0, 2],
        ["½x²", "x²", [-4, 2, 6], [8, 2, 18], 3, 1],
        ["−2|x|", "|x|", [-3, 1, 4], [-6, -2, -8], 0, 0],
        ["√(−x)", "√x", [-9, -4, 0], [3, 2, 0], 1, 2],
        ["¼|x|", "|x|", [-8, 2, 4], [2, 0.5, 1], 3, 1],
        ["−3√x", "√x", [1, 4, 9], [-3, -6, -9], 0, 0],
        ["−¼x²", "x²", [-4, 2, 6], [-4, -1, -9], 0, 1],
        ["(2x)²", "x²", [-2, 1, 3], [16, 4, 36], 3, 0],
        ["2√(−x)", "√x", [-16, -4, -1], [8, 4, 2], 1, 0],
        ["−x²", "x²", [-3, 1, 2], [-9, -1, -4], 0, 2],
        ["½x³", "x³", [-2, 2, 4], [-4, 4, 32], 3, 1],
      ];
      const [rule, parent, xs, ys, reflection, vertical] = cases[form];
      return q(
        `Graph y = ${rule} as a transformation of the parent function y = ${parent}. Enter each y-coordinate to plot the point. Then name the reflection and the vertical stretch or compression of the parent graph. Do not name a reflection that does not change the parent graph.`,
        [
          ...ys.map((y, j): Field => [`y when x = ${show(xs[j])}`, y]),
          pick("Reflection of the parent graph", reflections, reflections[reflection]),
          pick("Vertical stretch or compression", verticals, verticals[vertical]),
        ],
        "Substitute each x-value and follow the order of operations. Then find the number that multiplies each y-coordinate of the parent graph. If −x replaces x, each x-coordinate changes its sign.",
        graphInputs(xs, ys, "The points that you enter on the new graph."),
      );
    },
  },
  {
    id: "math.us-hs.skill.graph-vertical-and-horizontal-shifts-of-parent-functions",
    make: (form) => {
      const cases: [string, string, number[], number[], Point][] = [
        ["|x| − 4", "|x|", [-3, 1, 6], [-1, -3, 2], [0, -4]],
        ["(x − 5)²", "x²", [3, 4, 7], [4, 1, 4], [5, 0]],
        ["(x + 2)² − 3", "x²", [-4, -1, 1], [1, -2, 6], [-2, -3]],
        ["|x + 6|", "|x|", [-8, -5, -1], [2, 1, 5], [-6, 0]],
        ["√(x − 3)", "√x", [4, 7, 12], [1, 2, 3], [3, 0]],
        ["x² + 2", "x²", [-3, -1, 2], [11, 3, 6], [0, 2]],
        ["|x − 1| + 5", "|x|", [-2, 0, 4], [8, 6, 8], [1, 5]],
        ["√x − 6", "√x", [1, 4, 9], [-5, -4, -3], [0, -6]],
        ["(x + 4)²", "x²", [-7, -5, -2], [9, 1, 4], [-4, 0]],
        ["√(x + 1) + 3", "√x", [0, 3, 8], [4, 5, 6], [-1, 3]],
        ["|x + 3| − 7", "|x|", [-5, -1, 6], [-5, -5, 2], [-3, -7]],
        ["(x − 2)² + 1", "x²", [-1, 1, 4], [10, 2, 5], [2, 1]],
      ];
      const [rule, parent, xs, ys, key] = cases[form];
      return q(
        `Graph y = ${rule} as a translation of the parent function y = ${parent}. Enter each y-coordinate to plot the point. Then give the new position of the parent point (0, 0).`,
        [
          ...ys.map((y, j): Field => [`y when x = ${show(xs[j])}`, y]),
          ["New x-coordinate of the point (0, 0)", key[0]],
          ["New y-coordinate of the point (0, 0)", key[1]],
        ],
        "Substitute each x-value. For the horizontal shift, find the x-value that makes the inside expression zero.",
        graphInputs(xs, ys, "The points that you enter on the translated graph."),
      );
    },
  },
  {
    id: "math.us-hs.skill.source-objective-1-10",
    make: (form) => {
      // The horizontal and vertical shifts are signed: right and up are positive.
      const cases: [string, string, number, number][] = [
        ["x²", "(x − 7)² + 2", 7, 2],
        ["|x|", "|x + 5| − 8", -5, -8],
        ["x³", "(x + 1)³ + 6", -1, 6],
        ["√x", "√(x − 4) − 9", 4, -9],
        ["x²", "x² − 11", 0, -11],
        ["|x|", "3 + |x − 10|", 10, 3],
        ["√x", "√(x + 12)", -12, 0],
        ["x²", "−6 + (x + 3)²", -3, -6],
        ["x³", "(x − 8)³ − 1", 8, -1],
        ["|x|", "|x − 2.5|", 2.5, 0],
        ["x²", "(9 + x)² + 4", -9, 4],
        ["√x", "√x + 13", 0, 13],
      ];
      const [parent, rule, h, k] = cases[form];
      return q(
        `Describe the translation from the graph of y = ${parent} to the graph of y = ${rule}. If there is no shift in a direction, enter 0 for that distance.`,
        [
          ["Horizontal distance in units", Math.abs(h)],
          pick(
            "Horizontal direction",
            ["Left", "Right", "No horizontal shift"],
            h > 0 ? "Right" : h < 0 ? "Left" : "No horizontal shift",
          ),
          ["Vertical distance in units", Math.abs(k)],
          pick(
            "Vertical direction",
            ["Up", "Down", "No vertical shift"],
            k > 0 ? "Up" : k < 0 ? "Down" : "No vertical shift",
          ),
        ],
        "Find the number that is grouped with x and the number that is outside. Find where the parent point (0, 0) moves.",
      );
    },
  },
  {
    id: "math.us-hs.skill.source-objective-2-10",
    make: (form) => {
      const hint =
        "Decide if the number multiplies the input or the output. An input multiplier has the opposite effect on the x-coordinates.";
      const general = (
        rule: string,
        from: Point,
        to: Point,
        reflection: number,
        dilation: number,
      ) =>
        q(
          `The point ${pair(from)} is on the graph of y = f(x). Let g(x) = ${rule}. Describe the change from the graph of f to the graph of g, and find the new position of this point.`,
          [
            ["New x-coordinate", to[0]],
            ["New y-coordinate", to[1]],
            pick("Reflection", reflections, reflections[reflection]),
            pick("Dilation", dilations, dilations[dilation]),
          ],
          hint,
        );
      const named = (
        rule: string,
        parent: string,
        change: "horizontal" | "vertical",
        factor: number,
        from: Point,
        to: number,
        reflection: number,
        dilation: number,
      ) => {
        const c = change === "vertical" ? "y" : "x";
        return q(
          `Describe y = ${rule} relative to y = ${parent}. Use a ${change} change. It multiplies the ${c}-coordinate of each point by the same number.`,
          [
            [`Number that multiplies each ${c}-coordinate`, factor],
            [`New ${c}-coordinate of the point ${pair(from)}`, to],
            pick("Reflection", reflections, reflections[reflection]),
            pick("Dilation", dilations, dilations[dilation]),
          ],
          hint,
        );
      };
      return [
        () => general("f(2x)", [6, 8], [3, 8], 3, 3),
        () => named("−4|x|", "|x|", "vertical", -4, [3, 3], -12, 0, 0),
        () => general("3f(x)", [4, -5], [4, -15], 3, 0),
        () => general("f(−3x)", [-9, 2], [3, 2], 1, 3),
        () => named("¼x²", "x²", "vertical", 1 / 4, [6, 36], 9, 3, 1),
        () => general("−f(−x)", [2, 7], [-2, -7], 2, 4),
        () => general("−½f(x)", [-3, 10], [-3, -5], 0, 1),
        () => general("f(x/2)", [5, -4], [10, -4], 3, 2),
        () => named("√(−x/4)", "√x", "horizontal", -4, [9, 3], -36, 1, 2),
        () => general("−f(4x)", [8, 6], [2, -6], 0, 3),
        () => general("f(−x)", [-7, 3], [7, 3], 1, 4),
        () => named("−2.5√x", "√x", "vertical", -5 / 2, [4, 2], -5, 0, 0),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.source-objective-3-10",
    make: (form) => {
      // Parabola or absolute value, a, h, k and half of the window width.
      const cases: ["x²" | "|x|", number, number, number, number][] = [
        ["x²", 1, 3, -2, 3],
        ["|x|", -2, -2, 5, 4],
        ["x²", -1, -1, 4, 3],
        ["|x|", 1 / 2, 4, -3, 4],
        ["x²", 2, -3, -5, 2],
        ["|x|", 3, 1, -4, 3],
        ["x²", -1 / 2, 2, 6, 4],
        ["|x|", -1, 5, 2, 4],
        ["x²", -3, 4, 3, 1.5],
        ["|x|", 2, -4, 1, 4],
        ["x²", 1 / 2, -5, -1, 4],
        ["|x|", -3 / 2, 3, 0, 4],
      ];
      const [parent, a, h, k, width] = cases[form];
      const f = (x: number) => k + a * (parent === "x²" ? (x - h) ** 2 : Math.abs(x - h));
      const step = Number.isInteger(a) ? 1 : 2;
      const marks = [-step, 0, step].map((d): Point => [h + d, f(h + d)]);
      return q(
        `This graph is a transformation of y = ${parent}. Its vertex and the point ${pair(marks[2])} are on grid points. Write its equation as y = ${parent === "x²" ? "a(x − h)² + k" : "a|x − h| + k"}.`,
        [
          ["a", a],
          ["h", h],
          ["k", k],
        ],
        "Read the vertex first. Then substitute the coordinates of the other point to find a.",
        {
          kind: "curve",
          points: samples(h - width, h + width, 64, f),
          description: `${parent === "x²" ? "A parabola" : "A V-shaped graph"} through ${marks.map(pair).join(", ")}. The graph is symmetric. Both arms continue beyond the window.`,
        },
      );
    },
  },
  {
    id: "math.us-hs.skill.solve-and-graph-one-variable-and-two-variable-linear-inequal",
    make: (form) => {
      const cases: [string, number, number][] = [
        ["4x + 7 ≤ −9", -4, 2],
        ["6 − 2x < 16", -5, 1],
        ["7x − 3 ≥ 4x + 12", 5, 3],
        ["3(x − 4) > 5x + 2", -7, 0],
        ["−x/3 + 2 ≥ 4", -6, 2],
        ["5x + 8 > 2x + 10", 2 / 3, 1],
        ["9 ≤ 1 − 4x", -2, 2],
        ["2(3x + 1) < 4x + 13", 11 / 2, 0],
        ["−3(2x − 5) ≤ 3", 2, 3],
        ["8 − x > 3x − 4", 3, 0],
        ["(2x + 1)/5 > −3", -8, 1],
        ["12 − 5x ≥ 2x + 5", 1, 2],
      ];
      const [inequality, boundary, ray] = cases[form];
      return q(
        `Solve ${inequality}. Then describe the graph of the solution set on a number line. Smaller numbers are on the left.`,
        [["Boundary number", boundary], pick("Graph of the solution set", rays, rays[ray])],
        "Isolate x. If you multiply or divide by a negative number, reverse the inequality symbol. The symbols ≤ and ≥ include the boundary number.",
      );
    },
  },
  {
    id: "math.us-hs.skill.apply-the-product-rule-quotient-rule-and-power-rule-to-simpl",
    make: (form) => {
      const cases: [string, number, Record<string, number>][] = [
        ["(3a²)³(a⁴)²", 27, { a: 14 }],
        ["(−2x³y)²(5xy⁴)", 20, { x: 7, y: 6 }],
        ["(4m⁵)²/(2m³)", 8, { m: 7 }],
        ["(−x⁴y²)³/(x⁵y)", -1, { x: 7, y: 5 }],
        ["45a⁶b⁸(a²)²/(−9a²b³)", -5, { a: 8, b: 5 }],
        ["(2p³/q)³(q⁵)", 8, { p: 9, q: 2 }],
        ["(6c⁴d³)²/(3cd²)²", 4, { c: 6, d: 2 }],
        ["(−3n²)³(2n)²", -108, { n: 8 }],
        ["(15x⁵y³/(5x²y))²", 9, { x: 6, y: 4 }],
        ["7w(w³)⁵/(w²)⁴", 7, { w: 8 }],
        ["(½r²s)³(16rs²)", 2, { r: 7, s: 5 }],
        ["(−2h⁴)⁵/(8(h³)²)", -4, { h: 14 }],
      ];
      const [expression, coefficient, powers] = cases[form];
      return q(
        `Simplify ${expression}. Write the answer as one coefficient multiplied by powers. No variable is zero.`,
        term(coefficient, powers),
        "Apply each outside power first. Then combine the powers that have the same base.",
      );
    },
  },
  {
    id: "math.us-hs.skill.multiply-powers-with-the-same-base",
    make: (form) => {
      const hint =
        "Multiply the coefficients. Keep each base and add its exponents. A variable without an exponent has exponent 1.";
      const product = (expression: string, c: number, powers: Record<string, number>) =>
        q(
          `Simplify ${expression}. Write the answer as one coefficient multiplied by powers.`,
          term(c, powers),
          hint,
        );
      return [
        () => product("(x⁵y²)(4x³y⁷)", 4, { x: 8, y: 9 }),
        () =>
          q(
            "Write each product as one power: 3⁴ · 3⁶ = 3ⁿ and 5 · 5⁷ = 5ᵐ.",
            [
              ["n", 10],
              ["m", 8],
            ],
            hint,
          ),
        () => product("(−2a⁴b)(5a³b⁸)", -10, { a: 7, b: 9 }),
        () =>
          q(
            "Simplify r² · r⁵ · r⁶ and p · p² · p³. Write each product as one power.",
            [
              ["Exponent of r", 13],
              ["Exponent of p", 6],
            ],
            hint,
          ),
        () =>
          q(
            "Find the missing exponents: c⁴ · cⁿ = c¹¹ and d · dᵐ · d⁵ = d¹⁰.",
            [
              ["n", 7],
              ["m", 4],
            ],
            hint,
          ),
        () => product("(−3r²s⁴)(−4r⁹s)", 12, { r: 11, s: 5 }),
        () => product("(½u⁶v³)(8uv³)", 4, { u: 7, v: 6 }),
        () =>
          q(
            "A rectangle has length 6h³k centimeters and width 2hk⁴ centimeters. Simplify its area (6h³k)(2hk⁴) in square centimeters.",
            term(12, { h: 4, k: 5 }),
            hint,
          ),
        () => product("(x²y³z)(7x⁴y⁵z²)", 7, { x: 6, y: 8, z: 3 }),
        () => product("(−a³b²)(2ab⁶)(3a⁵b)", -6, { a: 9, b: 9 }),
        () =>
          q(
            "Find the missing exponents: 10³ · 10ⁿ = 10¹² and 2 · 2⁴ · 2⁷ = 2ᵐ.",
            [
              ["n", 9],
              ["m", 12],
            ],
            hint,
          ),
        () => product("(0.5t⁸w)(6t²w⁵)", 3, { t: 10, w: 6 }),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.raise-a-power-to-a-power",
    make: (form) => {
      const simplify = (a: string, b: string) =>
        `Simplify ${a} and ${b}. Write each answer as one power.`;
      const missing = (a: string, b: string) => `Find the missing exponents: ${a} and ${b}.`;
      const cases: [string, string, number, string, number][] = [
        [simplify("(a³)⁵", "(b²)⁷"), "Exponent of a", 15, "Exponent of b", 14],
        [simplify("(x⁴)²", "((y³)²)²"), "Exponent of x", 8, "Exponent of y", 12],
        [missing("(5²)⁵ = 5ⁿ", "(2³)³ = 2ᵐ"), "n", 10, "m", 9],
        [missing("(aⁿ)⁴ = a²⁴", "(b⁵)ᵐ = b³⁵"), "n", 6, "m", 7],
        [simplify("(r⁶)³", "((s²)⁴)³"), "Exponent of r", 18, "Exponent of s", 24],
        [
          "Use 8 = 2³ and 9 = 3² to write 8⁷ = 2ⁿ and 9⁴ = 3ᵐ. Find the exponents.",
          "n",
          21,
          "m",
          8,
        ],
        [
          "A cube has side length p⁴ centimeters. Its volume is (p⁴)³ cubic centimeters. A square has side length q⁸ centimeters. Its area is (q⁸)² square centimeters. Write each measure as one power.",
          "Exponent of p in the volume",
          12,
          "Exponent of q in the area",
          16,
        ],
        [missing("(cⁿ)³ = (c⁵)⁶", "(d⁴)ᵐ = d²⁰"), "n", 10, "m", 5],
        [simplify("(k⁸)⁴", "(w¹⁰)³"), "Exponent of k", 32, "Exponent of w", 30],
        [missing("((t⁵)²)⁴ = tⁿ", "((v³)ᵐ)² = v²⁴"), "n", 40, "m", 4],
        [missing("(10³)² = 10ⁿ", "(10ᵐ)⁵ = 10¹⁵"), "n", 6, "m", 3],
        [
          "Use 25 = 5² and 16 = 2⁴ to write 25¹¹ = 5ⁿ and 16⁵ = 2ᵐ. Find the exponents.",
          "n",
          22,
          "m",
          20,
        ],
      ];
      const [prompt, l1, a1, l2, a2] = cases[form];
      return q(
        prompt,
        [
          [l1, a1],
          [l2, a2],
        ],
        "Write the power as repeated factors. Count how many times the inner exponent occurs.",
      );
    },
  },
  {
    id: "math.us-hs.skill.raise-a-product-to-a-power",
    make: (form) => {
      const hint =
        "Write the product as repeated factors. Apply the outside exponent to the number and to each variable.";
      const power = (expression: string, c: number, powers: Record<string, number>) =>
        q(`Simplify ${expression}. Write the answer without parentheses.`, term(c, powers), hint);
      return [
        () => power("(4x²y)³", 64, { x: 6, y: 3 }),
        () => power("(−2ab³)⁴", 16, { a: 4, b: 12 }),
        () => power("(−5c⁴d)³", -125, { c: 12, d: 3 }),
        () => power("(10p³q²)²", 100, { p: 6, q: 4 }),
        () => power("(½r⁵s²)³", 1 / 8, { r: 15, s: 6 }),
        () =>
          q(
            "A cube has side length 2h³k centimeters. Simplify its volume (2h³k)³ in cubic centimeters.",
            term(8, { h: 9, k: 3 }),
            hint,
          ),
        () => power("(−3u⁵v²w)²", 9, { u: 10, v: 4, w: 2 }),
        () => power("(−xy⁶)⁵", -1, { x: 5, y: 30 }),
        () =>
          q(
            "Find the real number c and the exponent n so that (cxⁿ)³ = −27x²¹.",
            [
              ["c", -3],
              ["n", 7],
            ],
            hint,
          ),
        () => power("(−2t²w⁴)⁵", -32, { t: 10, w: 20 }),
        () => power("(0.1g⁴h⁷)²", 1 / 100, { g: 8, h: 14 }),
        () =>
          q(
            "Find the positive number c and the exponents n and m so that (cxⁿy²)⁴ = 16x²⁴yᵐ.",
            [
              ["c", 2],
              ["n", 6],
              ["m", 8],
            ],
            hint,
          ),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.divide-powers-with-the-same-base",
    make: (form) => {
      const hint =
        "Divide the coefficients. For each base, subtract the denominator exponent from the numerator exponent. No variable in the original denominator can be zero.";
      const divide = (
        expression: string,
        c: number,
        powers: Record<string, number>,
        limit: "both" | "first" | "second",
      ) => {
        const [a, b] = Object.keys(powers);
        return q(
          `Simplify ${expression}. Give the restriction that the original expression needs.`,
          [...term(c, powers), nonzero(a, b, limit)],
          hint,
        );
      };
      const missing = (prompt: string, n: number, m: number) =>
        q(
          `${prompt} Find the missing exponents.`,
          [
            ["n", n],
            ["m", m],
          ],
          hint,
        );
      return [
        () => divide("28x⁸y⁶/(7x³y²)", 4, { x: 5, y: 4 }, "both"),
        () => divide("−30a⁷b⁴/(5a²)", -6, { a: 5, b: 4 }, "first"),
        () => divide("x⁶y⁹/(3y⁴)", 1 / 3, { x: 6, y: 5 }, "second"),
        () => divide("18c¹⁰d³/(−2c⁴d)", -9, { c: 6, d: 2 }, "both"),
        () => missing("7⁹/7⁴ = 7ⁿ and 2ᵐ/2⁵ = 2⁸.", 5, 13),
        () => divide("−16p⁵q⁸/(−4q³)", 4, { p: 5, q: 5 }, "second"),
        () => divide("6r⁷s⁴/(9r⁶s)", 2 / 3, { r: 1, s: 3 }, "both"),
        () => divide("45u¹²v/(15u⁴)", 3, { u: 8, v: 1 }, "first"),
        () => missing("The variables x and y are not zero. xⁿ/x³ = x⁸ and y¹⁰/yᵐ = y⁴.", 11, 6),
        () => divide("−8g⁶h¹¹/(12g²h⁴)", -2 / 3, { g: 4, h: 7 }, "both"),
        () => divide("5a³b⁹/(10b²)", 1 / 2, { a: 3, b: 7 }, "second"),
        () =>
          q(
            "A rectangle has area 36x⁷y⁴ square meters and width 4x²y³ meters. Its length is 36x⁷y⁴/(4x²y³) meters. Simplify the length. The variables x and y are positive.",
            term(9, { x: 5, y: 1 }),
            hint,
          ),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.raise-a-quotient-to-a-power",
    make: (form) => {
      const hint =
        "Apply the outside exponent to each factor in the numerator and to each factor in the denominator.";
      const power = (
        expression: string,
        top: number | null,
        up: Record<string, number>,
        under: number | null,
        down: Record<string, number>,
      ) =>
        q(
          `Simplify ${expression}. Write the answer as one fraction in lowest terms. If the answer is negative, put the negative sign in the numerator. No denominator is zero.`,
          [
            ...(top === null ? [] : [["Numerator coefficient", top] as Field]),
            ...Object.entries(up).map(([v, n]): Field => [`Exponent of ${v} in the numerator`, n]),
            ...(under === null ? [] : [["Denominator coefficient", under] as Field]),
            ...Object.entries(down).map(([v, n]): Field => [
              `Exponent of ${v} in the denominator`,
              n,
            ]),
          ],
          hint,
        );
      return [
        () => power("(2x³/(5y²))³", 8, { x: 9 }, 125, { y: 6 }),
        () => power("(−3a⁴/b⁵)²", 9, { a: 8 }, null, { b: 10 }),
        () => power("(−c²/(2d³))⁵", -1, { c: 10 }, 32, { d: 15 }),
        () => power("(4pq²/(3r⁵))²", 16, { p: 2, q: 4 }, 9, { r: 10 }),
        () =>
          q(
            "Find the real number c and the exponent n so that (cx²/yⁿ)³ = 64x⁶/y¹⁵. The variable y is not zero.",
            [
              ["c", 4],
              ["n", 5],
            ],
            hint,
          ),
        () => power("(6c⁵/(4d))²", 9, { c: 10 }, 4, { d: 2 }),
        () => power("(−2h/(3k⁴))³", -8, { h: 3 }, 27, { k: 12 }),
        () => power("(u³v/(10w²))⁴", null, { u: 12, v: 4 }, 10000, { w: 8 }),
        () => power("(−5s²/(2t³))⁴", 625, { s: 8 }, 16, { t: 12 }),
        () => power("(7g⁶/(8h⁹))²", 49, { g: 12 }, 64, { h: 18 }),
        () => power("(3ab²/(2c))⁴", 81, { a: 4, b: 8 }, 16, { c: 4 }),
        () =>
          q(
            "Find the exponents n and m so that (a³/(2bⁿ))ᵐ = a¹⁸/(64b¹²). The variable b is not zero.",
            [
              ["n", 2],
              ["m", 6],
            ],
            hint,
          ),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.rewrite-expressions-with-negative-exponents-using-positive-e",
    make: (form) => {
      // A negative number means that the power goes in the denominator.
      const cases: [string, number, Record<string, number>][] = [
        ["r³n⁻⁵/(r⁷n²)", 1, { r: -4, n: -7 }],
        ["6a⁻³b⁵/(2b⁻²)", 3, { a: -3, b: 7 }],
        ["(x⁻⁴y²)⁻³", 1, { x: 12, y: -6 }],
        ["10c²d⁻¹/(15c⁻⁴d³)", 2 / 3, { c: 6, d: -4 }],
        ["4⁻²p⁵q⁻³", 1 / 16, { p: 5, q: -3 }],
        ["−5u⁸v⁻⁴/(u²v⁵)", -5, { u: 6, v: -9 }],
        ["(2g⁴h⁻⁵)⁻²", 1 / 4, { g: -8, h: 10 }],
        ["3s⁻⁶t⁴/(9s⁻⁶t⁹)", 1 / 3, { s: 0, t: -5 }],
        ["7/(m⁻²w³)", 7, { m: 2, w: -3 }],
        ["(3k⁻¹z³)³", 27, { k: -3, z: 9 }],
        ["a⁻⁵b⁻²/(a⁻⁹b⁻¹⁰)", 1, { a: 4, b: 8 }],
        ["−8x⁻³y/(2x⁴y⁵)", -4, { x: -7, y: -4 }],
      ];
      const [expression, coefficient, powers] = cases[form];
      return q(
        `Simplify ${expression}. Use only positive exponents. No variable is zero. The answer has a numerical coefficient (1 if there is no other number). If a variable is not in the answer, enter 0 for its exponent.`,
        [
          ["Coefficient (an integer or a fraction)", coefficient],
          ...Object.entries(powers).flatMap(([v, n]): Field[] => [
            pick(`Position of ${v}`, places, places[n > 0 ? 0 : n < 0 ? 1 : 2]),
            [`Positive exponent of ${v}`, Math.abs(n)],
          ]),
        ],
        "Combine the powers of each base first. Then use b⁻ⁿ = 1/bⁿ to remove each negative exponent.",
      );
    },
  },
  {
    id: "math.us-hs.skill.simplify-expressions-with-zero-exponents",
    make: (form) => {
      const cases: [string, Field[]][] = [
        [
          "Simplify (5x)⁰ and 5x⁰. The variable x is not zero.",
          [
            ["Value of (5x)⁰", 1],
            ["Value of 5x⁰", 5],
          ],
        ],
        [
          "Simplify 6(2t − 10)⁰. Find the value of t that is not allowed.",
          [
            ["Value for each allowed t", 6],
            ["Value of t that is not allowed", 5],
          ],
        ],
        [
          "Evaluate −6⁰ and (−6)⁰.",
          [
            ["Value of −6⁰", -1],
            ["Value of (−6)⁰", 1],
          ],
        ],
        [
          "Simplify 3a⁰ + 4b⁰. The variables a and b are not zero. Then look at (3a + 4)⁰. Find the value of a that is not allowed.",
          [
            ["Value of 3a⁰ + 4b⁰", 7],
            ["Value of a that is not allowed in (3a + 4)⁰", -4 / 3],
          ],
        ],
        [
          "Simplify 8(12c³/(4cd⁵))⁰. Give the condition on the variables.",
          [
            ["Value for all allowed c and d", 8],
            pick(
              "Condition on the variables",
              ["c ≠ 0 and d ≠ 0", "c ≠ 0 only", "d ≠ 0 only", "No restriction"],
              "c ≠ 0 and d ≠ 0",
            ),
          ],
        ],
        [
          "Simplify −2(3x + 12)⁰. Find the value of x that is not allowed.",
          [
            ["Value for each allowed x", -2],
            ["Value of x that is not allowed", -4],
          ],
        ],
        [
          "Simplify 9c⁰/(3d⁰) and (9c)⁰/3. The variables c and d are not zero.",
          [
            ["Value of 9c⁰/(3d⁰)", 3],
            ["Value of (9c)⁰/3", 1 / 3],
          ],
        ],
        [
          "Evaluate x⁰y³ and (4x⁰)² when x = 7 and y = 2.",
          [
            ["Value of x⁰y³", 8],
            ["Value of (4x⁰)²", 16],
          ],
        ],
        [
          "Simplify 10 − (6 − 4w)⁰. Find the value of w that is not allowed.",
          [
            ["Value for each allowed w", 9],
            ["Value of w that is not allowed", 3 / 2],
          ],
        ],
        [
          "Simplify 7 − 3k⁰ and (7 − 3)⁰ + k⁰. The variable k is not zero.",
          [
            ["Value of 7 − 3k⁰", 4],
            ["Value of (7 − 3)⁰ + k⁰", 2],
          ],
        ],
        [
          "Simplify (x/2 + 3)⁰/4. Find the value of x that is not allowed.",
          [
            ["Value for each allowed x", 1 / 4],
            ["Value of x that is not allowed", -6],
          ],
        ],
        [
          "Evaluate −4h⁰k² and (−4hk)⁰ − 1 when h = 5 and k = 3.",
          [
            ["Value of −4h⁰k²", -36],
            ["Value of (−4hk)⁰ − 1", 0],
          ],
        ],
      ];
      const [prompt, fields] = cases[form];
      return q(
        prompt,
        fields,
        "Find the exact base of the zero exponent. A number outside the parentheses is not part of the base. The base cannot be zero.",
      );
    },
  },
  {
    id: "math.us-hs.skill.simplify-expressions-in-exponential-or-radical-form",
    make: (form) => {
      const hint =
        "The denominator of a rational exponent is the index of the radical. The numerator is the power.";
      const evaluate = (base: number, top: number, index: number, value: number) => {
        const b = base < 0 ? `(${show(base)})` : `${base}`;
        return q(
          `Write ${b}^(${top}/${index}) as the kth root of ${show(base)}, raised to the power p. Use the smallest positive integers k and p. Then evaluate it.`,
          [
            ["Index k of the root", index],
            ["Power p", top],
            ["Value", value],
          ],
          hint,
        );
      };
      return [
        () => evaluate(27, 2, 3, 9),
        () =>
          q(
            "Write ⁵√(x³) as xʳ. Write √y as yˢ. The variables are positive.",
            [
              ["r", 3 / 5],
              ["s", 1 / 2],
            ],
            hint,
          ),
        () => evaluate(16, 5, 4, 32),
        () =>
          q(
            "Write 4∛(a²b) in the form c · aʳ · bˢ with rational exponents. The variables are positive.",
            [
              ["c", 4],
              ["r", 2 / 3],
              ["s", 1 / 3],
            ],
            hint,
          ),
        () =>
          q(
            "Write 6w^(4/7) in radical form as c times the kth root of wᵖ. Use the smallest positive integers k and p. The variable w is positive.",
            [
              ["c", 6],
              ["Index k of the root", 7],
              ["Power p", 4],
            ],
            hint,
          ),
        () => evaluate(100, 3, 2, 1000),
        () =>
          q(
            "Write (⁴√z)⁵ as zʳ. Write ∛(w⁶) as wˢ. The variables are positive.",
            [
              ["r", 5 / 4],
              ["s", 2],
            ],
            hint,
          ),
        () =>
          q(
            "Write 5x^(1/3) in radical form. Look carefully at the base of the exponent.",
            [
              ["Number outside the radical", 5],
              ["Index of the radical", 3],
              pick("Expression inside the radical", ["x", "5x", "x³", "125x"], "x"),
            ],
            hint,
          ),
        () => evaluate(81, 3, 4, 27),
        () =>
          q(
            "Write 7√(p³q) in the form c · pʳ · qˢ with rational exponents. The variables are positive.",
            [
              ["c", 7],
              ["r", 3 / 2],
              ["s", 1 / 2],
            ],
            hint,
          ),
        () => evaluate(-8, 5, 3, -32),
        () =>
          q(
            "Write (3y)^(2/5) as the kth root of cy². Use the smallest positive integer k. The variable y is positive.",
            [
              ["Index k of the root", 5],
              ["Number c inside the radical", 9],
            ],
            hint,
          ),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.simplify-radical-expressions",
    make: (form) => {
      const square = "Find the largest perfect-square factor of the number inside the radical.";
      const cube = "Find the largest perfect-cube factor of each part inside the radical.";
      const number = (expression: string, target: string, a: number, b: number, hint: string) =>
        q(
          `Write ${expression} in simplest form as ${target}. The number b is a positive integer and is as small as possible.`,
          [
            ["a", a],
            ["b", b],
          ],
          hint,
        );
      const variable = (
        expression: string,
        condition: string,
        target: string,
        fields: Field[],
        hint: string,
      ) => q(`Write ${expression} in simplest form as ${target}. ${condition}`, fields, hint);
      return [
        () => number("√72", "a√b", 6, 2, square),
        () =>
          number(
            "√(98/25)",
            "a√b, where a is a fraction",
            7 / 5,
            2,
            "Write the root of the numerator and the root of the denominator separately.",
          ),
        () =>
          variable(
            "∛(40x⁵)",
            "The variable x is a real number.",
            "axⁿ∛(bxᵐ)",
            [
              ["a", 2],
              ["n", 1],
              ["b", 5],
              ["m", 2],
            ],
            cube,
          ),
        () =>
          variable(
            "√(45y⁷)",
            "The variable y is not negative.",
            "ayⁿ√(byᵐ)",
            [
              ["a", 3],
              ["n", 3],
              ["b", 5],
              ["m", 1],
            ],
            square,
          ),
        () => number("5√48", "a√b", 20, 3, square),
        () => number("∛(−128)", "a∛b", -4, 2, cube),
        () =>
          variable(
            "√(24c⁴d³)",
            "The variables are not negative.",
            "acⁿdᵐ√(bd)",
            [
              ["a", 2],
              ["n", 2],
              ["m", 1],
              ["b", 6],
            ],
            square,
          ),
        () =>
          number(
            "⁴√162",
            "a⁴√b, which means a times the fourth root of b",
            3,
            2,
            "Find the largest factor of 162 that is a perfect fourth power.",
          ),
        () => number("√(50/81)", "a√b, where a is a fraction", 5 / 9, 2, square),
        () =>
          variable(
            "∛(−81w¹⁰)",
            "The variable w is a real number.",
            "awⁿ∛(bwᵐ), where b is positive",
            [
              ["a", -3],
              ["n", 3],
              ["b", 3],
              ["m", 1],
            ],
            cube,
          ),
        () => number("√180", "a√b", 6, 5, square),
        () =>
          q(
            "Simplify √(28x²). The variable x is any real number, so it can be negative. Write the answer as a number a, times a variable part, times √b.",
            [["a", 2], pick("Variable part", ["x", "|x|", "x²", "√x"], "|x|"), ["b", 7]],
            "Find the largest perfect-square factor. A principal square root cannot be negative.",
          ),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.source-objective-1",
    make: (form) => {
      const hint =
        "Radicals are like terms only if the index and the expression inside the radical are the same. Combine only their coefficients.";
      const combine = (
        expression: string,
        parts: [radical: string, coefficient: number][],
        note = "",
      ) =>
        q(
          `Simplify ${expression}.${note} Enter the coefficient of each radical in the answer.${parts.length > 1 ? " Enter 0 if a radical is not in the answer." : ""}`,
          parts.map(([r, c]): Field => [`Coefficient of ${r}`, c]),
          hint,
        );
      return [
        () =>
          combine("8√(5x) − 13√(5x) + 2√(5x)", [["√(5x)", -3]], " The variable x is not negative."),
        () =>
          combine("5√3 + 2√7 − 9√3 + √7", [
            ["√3", -4],
            ["√7", 3],
          ]),
        () => combine("6∛2 + 4∛2 − ∛2", [["∛2", 9]]),
        () =>
          combine("√11 − 6√11 + 5√2 − √2", [
            ["√11", -5],
            ["√2", 4],
          ]),
        () =>
          q(
            "A rectangle has length 7√6 meters and width 4√6 meters. Its perimeter is c√6 meters. Find c.",
            [["c", 22]],
            hint,
          ),
        () =>
          combine("3√5 + 2∛5 − √5 + 6∛5", [
            ["√5", 2],
            ["∛5", 8],
          ]),
        () =>
          combine("9√(2n) − 4√(2n) − 12√(2n)", [["√(2n)", -7]], " The variable n is not negative."),
        () => q("Find the number c so that 10√13 − c√13 + √13 = 5√13.", [["c", 6]], hint),
        () =>
          combine("2√10 − (8√10 − 3√6) + 2√6", [
            ["√10", -6],
            ["√6", 5],
          ]),
        () =>
          combine("½√7 + 3√7 + √15 − 4√15", [
            ["√7", 7 / 2],
            ["√15", -3],
          ]),
        () =>
          combine(
            "9√y − 2√3 − 9√y + 8√3",
            [
              ["√y", 0],
              ["√3", 6],
            ],
            " The variable y is not negative.",
          ),
        () => combine("20√17 − 8√17 − √17", [["√17", 11]]),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.source-objective-2",
    make: (form) => {
      const hint =
        "Remove the largest perfect-power factor from each radical first. Then combine the like radicals.";
      const single = (expression: string, a: number, b: number, root = "√") =>
        q(
          `Simplify ${expression}. Write the answer as a${root}b, where b is a positive integer that is as small as possible.`,
          [
            ["a", a],
            ["b", b],
          ],
          hint,
        );
      const double = (expression: string, [r1, c1]: [string, number], [r2, c2]: [string, number]) =>
        q(
          `Simplify ${expression}. Write the answer as a${r1} + b${r2}. The numbers a and b can be negative.`,
          [
            ["a", c1],
            ["b", c2],
          ],
          hint,
        );
      return [
        () => single("4√3 − 2√27", -2, 3),
        () => single("√50 + √18", 8, 2),
        () => single("3√20 − √45", 3, 5),
        () => double("2√12 + √75 − √8", ["√3", 9], ["√2", -2]),
        () => single("∛16 + ∛54", 5, 2, "∛"),
        () => single("√63 − 5√28 + √7", -6, 7),
        () =>
          q(
            "Simplify √(54x) + 4√(24x). The variable x is not negative. Write the answer as a√(bx), where b is a positive integer that is as small as possible.",
            [
              ["a", 11],
              ["b", 6],
            ],
            hint,
          ),
        () => single("½√80 + √125", 7, 5),
        () => single("6√2 − √98 + 2√32", 7, 2),
        () => single("2√40 − √90", 1, 10),
        () => double("√44 + √48 − √99 − √12", ["√11", -1], ["√3", 2]),
        () => single("5∛24 + ∛81", 13, 3, "∛"),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.source-objective-3",
    make: (form) => {
      const hint =
        "Distribute each term to each term. Multiply the coefficients and multiply the numbers inside the radicals. Then simplify each radical.";
      const twoRadicals = (expression: string, a: number, m: number, b: number, n: number) =>
        q(
          `Expand and simplify ${expression}. Write the answer in simplest form as a√m + b√n, where m is less than n. The numbers a and b can be negative.`,
          [
            ["a", a],
            ["m", m],
            ["b", b],
            ["n", n],
          ],
          hint,
        );
      const withInteger = (expression: string, a: number, b: number, m: number) =>
        q(
          `Expand and simplify ${expression}. Write the answer in simplest form as a + b√m, where a, b and m are integers. The numbers a and b can be negative.`,
          [
            ["a", a],
            ["b", b],
            ["m", m],
          ],
          hint,
        );
      return [
        () => twoRadicals("√3(4√6 + 5√15)", 12, 2, 15, 5),
        () => twoRadicals("√2(√10 − 3√14)", 2, 5, -6, 7),
        () => withInteger("(2 + √5)(4 − √5)", 3, 2, 5),
        () =>
          q(
            "Multiply and simplify 5√8 · 3√6. Write the answer in simplest form as a√m.",
            [
              ["a", 60],
              ["m", 3],
            ],
            hint,
          ),
        () =>
          q(
            "Expand and simplify (3√2 − √7)(3√2 + √7) and √5(2√5 + √20). Each answer is an integer.",
            [
              ["Value of (3√2 − √7)(3√2 + √7)", 11],
              ["Value of √5(2√5 + √20)", 20],
            ],
            hint,
          ),
        () => withInteger("(√3 + √6)²", 9, 6, 2),
        () => withInteger("−2√5(√15 − 4√5)", 40, -10, 3),
        () => withInteger("(2√3 + √5)(√3 − 4√5)", -14, -7, 15),
        () =>
          q(
            "Expand and simplify √(2x)(√(6x) + 3√8). The variable x is not negative. Write the answer as ax√3 + b√x.",
            [
              ["a", 2],
              ["b", 12],
            ],
            hint,
          ),
        () => withInteger("(√10 − 5)²", 35, -10, 10),
        () => twoRadicals("4√7(√14 − 2√21)", 28, 2, -56, 3),
        () => twoRadicals("(√6 + √2)(√3 + 2)", 5, 2, 3, 6),
      ][form]();
    },
  },
];
