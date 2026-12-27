// @vitest-environment node
import { expect, it } from "vitest";
import { checkProblem, publicProblem } from "@/lib/practice/im3-skills";

// Solve the three printed prompts in field order. The fixtures intentionally
// use fractions and reduced values. No solution comes from the grading key.
const Y = "Yes",
  N = "No",
  pos = "Positive",
  neg = "Negative";
const R = "All real numbers",
  above = "At or above the boundary",
  below = "At or below the boundary";
const invalid = "Outside the time domain",
  squares = "Difference of squares",
  ivt = "Continuity and a change of sign";
const inside = "Interpolation",
  outside = "Extrapolation",
  cancel = "The entire factor cancels";
const direct = "Direct",
  joint = "Joint",
  inverse = "Inverse";
const sample = "Randomly select from the full student roster",
  nonusers = "Offer a separate option for no experience";
const cw = "Clockwise",
  ccw = "Counterclockwise",
  axis = "Horizontal coordinate is zero";
const acute = "0° < θ < 90°",
  level = "A level ramp cannot reach this rise",
  between = "Between the solutions";

type Answer = (string | number)[];
const responses: [string, Answer, Answer, Answer][] = [
  [
    "build-and-simplify-a-quadratic-profit-model-from-context",
    [-1, 10, 200],
    [-1, 7, 330],
    [-1, 4, 480],
  ],
  ["compare-maximum-values-of-quadratic-functions", [6, 4, "A"], [7, 10, "B"], [8, 7, "A"]],
  [
    "determine-the-contextual-domain-and-range-of-a-quadratic-model",
    [0, 4, 0, 4, Y],
    [0, 6, 0, 9, Y],
    [0, 8, 0, 16, Y],
  ],
  [
    "find-and-interpret-the-average-rate-of-change",
    [12, 3, "Filling", N],
    [-16, -4, "Draining", N],
    [8, 2, "Filling", N],
  ],
  [
    "find-and-interpret-the-maximum-of-a-quadratic-profit-model",
    [4, 62, 2],
    [5, 80, 2],
    [6, 102, 2],
  ],
  ["identify-a-quadratic-maximum-from-its-graph", [-2, 5, N], [-1, 7, N], [0, 9, N]],
  [
    "interpret-average-rate-of-change-in-context",
    [-6, -3, "Toward the surface", N],
    [12, 4, "Away from the surface", N],
    [-8, -2, "Toward the surface", N],
  ],
  [
    "state-the-domain-and-range-of-a-quadratic-from-its-graph",
    [R, -2, above],
    [R, 0, below],
    [R, 2, above],
  ],
  [
    "interpret-zeros-of-a-quadratic-function-in-real-world-contex",
    [-2, 6, 6, invalid],
    [-3, 7, 7, invalid],
    [-4, 8, 8, invalid],
  ],
  [
    "solve-quadratic-equations-by-finding-x-intercepts-of-the-rel",
    [-3, 1, 0],
    [-2, 2, 0],
    [-1, 3, 0],
  ],
  [
    "perform-operations-with-complex-numbers",
    [6, 1, -2, 3, 10, 6, "6/17", "10/17"],
    [8, 1, -2, 3, 17, 7, "1/2", "1/2"],
    [10, 1, -2, 3, 26, 8, "22/37", "16/37"],
  ],
  ["find-real-zeros-of-factored-polynomials", [-2, "3/2", 2, N], [-3, 2, 2, N], [-4, "5/2", 2, N]],
  [
    "recognize-special-factor-patterns-gcf-trinomials-difference",
    [2, 1, 2, 3, squares, 2],
    [3, 1, 3, 4, squares, 3],
    [4, 1, 4, 5, squares, 4],
  ],
  [
    "use-the-discriminant-to-determine-the-number-and-type-of-sol",
    [4, 2, "Crosses twice"],
    [0, 1, "Touches once"],
    [-12, 0, "Does not meet"],
  ],
  [
    "model-and-solve-a-quadratic-inequality-in-context",
    [3, -28, -7, 4, pos, neg, pos, N, 4, Y],
    [3, -40, -8, 5, pos, neg, pos, N, 5, Y],
    [3, -54, -9, 6, pos, neg, pos, N, 6, Y],
  ],
  [
    "solve-polynomial-inequalities-using-sign-charts",
    [-1, 2, 4, neg, pos, neg, pos, "(−∞, −1] ∪ [2, 4]"],
    [-2, 3, 5, neg, pos, neg, pos, "(−∞, −2] ∪ [3, 5]"],
    [-3, 4, 6, neg, pos, neg, pos, "(−∞, −3] ∪ [4, 6]"],
  ],
  [
    "locate-a-zero-by-continuity-and-opposite-signs",
    [2, 3, ivt, N],
    [3, 4, ivt, N],
    [4, 5, ivt, N],
  ],
  [
    "divide-a-polynomial-by-a-monomial",
    [3, 2, -5, 1, 2, 0],
    [3, 2, -5, 1, 3, 0],
    [3, 2, -5, 1, 4, 0],
  ],
  [
    "compute-a-probability-from-a-binomial-expansion",
    [2, 6, 16, "3/8"],
    [3, 10, 32, "5/16"],
    [4, 15, 64, "15/64"],
  ],
  [
    "factor-sums-and-differences-of-cubes",
    [2, 2, -2, 4, -2, 2, 4],
    [3, 3, -3, 9, -3, 3, 9],
    [4, 4, -4, 16, -4, 4, 16],
  ],
  ["write-a-polynomial-in-quadratic-form", [2, 2, -5, 7, N], [3, 3, -6, 7, N], [4, 4, -7, 7, N]],
  [
    "apply-complex-conjugate-zeros-theorem",
    [1, -2, 3, -2, 5],
    [2, -3, 3, -4, 13],
    [3, -4, 3, -6, 25],
  ],
  [
    "count-possible-zeros-with-descartes-rule-of-signs",
    [3, 1, "3 or 1", "1 only"],
    [1, 3, "1 only", "3 or 1"],
    [2, 2, "2 or 0", "2 or 0"],
  ],
  [
    "find-sums-differences-products-and-quotients-of-functions",
    [2, -3, 7, -3, -10, 2, -5, 5, Y],
    [2, -3, 9, -3, -18, 3, -6, 6, Y],
    [2, -3, 11, -3, -28, 4, -7, 7, Y],
  ],
  [
    "describe-domain-and-range-restrictions-in-terms-of-real-worl",
    [0, 6, 0, 18, 3, N],
    [0, 7, 0, 28, 4, N],
    [0, 8, 0, 40, 5, N],
  ],
  [
    "find-domain-and-range-from-graphs-tables-equations-and-word",
    [Y, 2, -2, 4, N, 2, 0, 4, 8],
    [Y, 3, -2, 5, N, 3, 0, 5, 10],
    [Y, 4, -2, 6, N, 4, 0, 6, 12],
  ],
  [
    "find-domain-and-range-of-a-square-root-function-algebraically",
    [1, 4, "y ≥ 4", Y],
    [2, 5, "y ≤ 5", Y],
    [3, 6, "y ≥ 6", Y],
  ],
  ["add-subtract-and-multiply-radicals", [6, -2, 16], [8, -2, 30], [10, -2, 48]],
  [
    "analyze-expressions-and-functions-involving-the-natural-base",
    [3, 1, "Decay", 0, N],
    [4, 1, "Growth", 0, N],
    [5, 1, "Decay", 0, N],
  ],
  [
    "calculate-a-continuously-compounded-balance",
    [1000, 0.03, 2, 0.06, 1061.84],
    [1250, 0.04, 3, 0.12, 1409.37],
    [1500, 0.05, 4, 0.2, 1832.1],
  ],
  [
    "convert-an-explicit-geometric-formula-to-a-recursive-formula",
    [4, -2, 2, 16],
    [5, 3, 2, 45],
    [6, 0.5, 2, 1.5],
  ],
  [
    "derive-the-finite-geometric-sum-formula",
    [4, 4, 3, "a − ar^4", "1 − r", N, 8],
    [5, 5, 4, "a − ar^5", "1 − r", N, 10],
    [6, 6, 5, "a − ar^6", "1 − r", N, 12],
  ],
  [
    "extend-and-graph-a-geometric-sequence",
    [1, 2, 4, 8, 16, 32, 2, 1, 32, N],
    [2, -4, 8, -16, 32, -64, -2, -64, 32, N],
    [3, 1.5, "3/4", "3/8", "3/16", "3/32", 0.5, "3/32", 3, N],
  ],
  [
    "find-all-real-common-ratios-and-intermediate-geometric-terms",
    [2, 4, -2, 2, -2, 2],
    [2, 9, -3, 3, -6, 6],
    [2, 16, -4, 4, -12, 12],
  ],
  [
    "recover-the-first-term-from-a-finite-geometric-sum",
    [7, 4, 16, N],
    [3, 5, 5, N],
    [3, 6, 24, N],
  ],
  ["sum-a-geometric-series-from-a-later-index", [2, 4, 30, 28], [4, 4, 60, 56], [8, 4, 120, 112]],
  [
    "compare-regression-fits-on-the-original-response-scale",
    [0.9, 0.95, "B", N, N],
    [0.89, 0.91, "B", N, N],
    [0.88, 0.87, "A", N, N],
  ],
  [
    "construct-scatter-plots-from-paired-data",
    [3, 1, 4, 6, 2, N],
    [6, 5, 3, 2, 2, N],
    [2, 5, 1, 3, 2, N],
  ],
  [
    "distinguish-interpolation-from-extrapolation",
    [inside, outside, N],
    [outside, inside, N],
    [outside, outside, N],
  ],
  ["source-objective-3-6", [5, 27, 75, N], [5, 32, 80, N], [5, 37, 85, N]],
  [
    "write-logarithmic-expressions-in-exponential-form-and-write",
    [2, 3, 8, 2, 4, 2],
    [3, 3, 27, 3, 9, 2],
    [4, 3, 64, 4, 16, 2],
  ],
  [
    "expand-and-condense-logarithmic-expressions",
    [2, 1, -2, 3, -2, 1, N],
    [3, 1, -2, 3, -3, 1, N],
    [4, 1, -2, 3, -4, 1, N],
  ],
  [
    "solve-a-logarithmic-model-by-graph-intersection",
    [2, 4, 2, 4, N],
    [3, 8, 3, 8, N],
    [4, 16, 4, 16, N],
  ],
  [
    "fit-a-natural-logarithmic-regression",
    [2, 5, 8, 2, 3, 1, 11, N, Y],
    [3, 7, 11, 3, 4, 1, 15, N, Y],
    [4, 9, 14, 4, 5, 1, 19, N, Y],
  ],
  [
    "compare-exponential-models-at-a-strict-crossing",
    [2, "t > 2", 3],
    [3, "t > 3", 4],
    [4, "t > 4", 5],
  ],
  [
    "fit-a-continuous-exponential-rate",
    [2, 0.3466, "Growth", 160],
    [0.5, -0.231, "Decay", 10],
    [3, 0.2747, "Growth", 360],
  ],
  ["find-excluded-inputs-from-original-denominators", [-1, 2, 4, N], [-1, 3, 5, N], [-1, 4, 6, N]],
  [
    "distinguish-holes-from-vertical-asymptotes",
    [2, "4/5", -3, cancel],
    [3, "5/7", -4, cancel],
    [4, "2/3", -5, cancel],
  ],
  ["find-slant-asymptotes-by-long-division", [1, 2, 1, 5, 0], [1, 3, 1, 6, 0], [1, 4, 1, 7, 0]],
  ["identify-vertical-asymptotes-by-factoring", [1, -2, 2, N], [1, -3, 3, N], [1, -4, 4, N]],
  ["locate-holes-in-a-rational-graph", [-2, -1, 2, 3, 0], [-3, -2, 3, 4, 0], [-4, -3, 4, 5, 0]],
  [
    "identify-and-solve-combined-variation",
    ["kx z²/w", 2, -6, N],
    ["kx z²/w", 3, -9, N],
    ["kx z²/w", 4, -12, N],
  ],
  ["identify-and-solve-direct-variation", [direct, -2, 6], [direct, 3, -9], [direct, -4, 12]],
  [
    "identify-and-solve-inverse-variation",
    [inverse, 12, 2, N],
    [inverse, 18, 3, N],
    [inverse, 24, 4, N],
  ],
  ["identify-and-solve-joint-variation", ["kxz", 2, -24], ["kxz", 3, -36], ["kxz", 4, -48]],
  [
    "recognize-and-solve-direct-and-joint-variation-equations",
    [direct, 3, 21, joint, 4, 80],
    [direct, 4, 28, joint, 5, 100],
    [direct, 5, 35, joint, 6, 120],
  ],
  [
    "recognize-and-solve-inverse-and-combined-variation-equations",
    [inverse, 8, 2, "kV/n", 4, 8],
    [inverse, 10, 2.5, "kV/n", 5, 10],
    [inverse, 12, 3, "kV/n", 6, 12],
  ],
  [
    "solve-a-rational-inequality-by-graph-comparison",
    [0, 1, N, "(0, 1]"],
    [0, 2, N, "(0, 2]"],
    [0, 3, N, "(0, 3]"],
  ],
  ["solve-rational-equations-by-graphing", [2, 1, 0, 1], [3, 1, 0, 1], [4, 1, 0, 1]],
  [
    "solve-rational-inequalities-by-sign-chart",
    [1, 4, pos, neg, pos, "[1, 4)"],
    [2, 5, pos, neg, pos, "[2, 5)"],
    [3, 6, pos, neg, pos, "[3, 6)"],
  ],
  [
    "classify-sampling-methods-and-identify-bias-in-samples-and-s",
    ["Convenience", "Nonmembers may be missed", N],
    ["Voluntary response", "Strong opinions may dominate", N],
    ["Systematic", "A repeating roster pattern may bias the sample", N],
  ],
  [
    "identify-a-systematic-sample",
    ["Systematic", 90, 30, 8, N],
    ["Systematic", 120, 30, 10, N],
    ["Systematic", 150, 30, 12, N],
  ],
  [
    "identify-the-intended-population-for-a-survey",
    [600, 52, "All residents", N],
    [700, 52, "All residents", N],
    [800, 52, "All residents", N],
  ],
  [
    "plan-a-sample-survey-with-unbiased-questions",
    [
      "Estimate student satisfaction with lunch service",
      sample,
      "How satisfied or dissatisfied are you with lunch service?",
      nonusers,
    ],
    [
      "Estimate student satisfaction with bus service",
      sample,
      "How satisfied or dissatisfied are you with bus service?",
      nonusers,
    ],
    [
      "Estimate student satisfaction with library hours",
      sample,
      "How satisfied or dissatisfied are you with library hours?",
      nonusers,
    ],
  ],
  [
    "compare-theoretical-and-experimental-probabilities",
    ["1/6", "7/60", "-1/20", N],
    ["1/6", "11/60", "1/60", N],
    ["1/6", "3/20", "-1/60", N],
  ],
  [
    "find-probabilities-of-independent-and-dependent-events",
    ["3/7", "1/3", "1/7", "9/49", N],
    ["1/2", "3/7", "3/14", "1/4", N],
    ["5/9", "1/2", "5/18", "25/81", N],
  ],
  [
    "calculate-standard-deviation-under-a-stated-divisor-convention",
    [3, 8, 3, 1.633],
    [4, 8, 2, 2],
    [5, 8, 3, 1.633],
  ],
  ["calculate-the-arithmetic-mean-of-a-data-set", [18, 4, 4.5], [22, 4, 5.5], [26, 4, 6.5]],
  ["compare-distribution-centers-using-given-evidence", ["A", 5, N], ["B", 3, N], ["Equal", 0, N]],
  ["compare-distribution-spreads-using-given-evidence", ["A", 3, N], ["B", 1, N], ["A", 2, N]],
  [
    "interpret-standard-deviation-in-context",
    [8, 12, "Minutes", N],
    [8, 14, "Minutes", N],
    [8, 16, "Minutes", N],
  ],
  ["calculate-a-signed-z-score", [-12, -1.5, "Below"], [16, 2, "Above"], [-4, -0.5, "Below"]],
  [
    "classify-a-random-variable",
    ["number of visitors", "Discrete", N],
    ["waiting time in minutes", "Continuous", Y],
    ["number of packages", "Discrete", N],
  ],
  [
    "classify-variables-and-analyze-probability-distributions-to",
    ["Discrete", 0.2, 0.6, 0.2, 0.8, 1],
    ["Discrete", 0.3, 0.5, 0.2, 0.7, 0.9],
    ["Discrete", 0.4, 0.4, 0.2, 0.6, 0.8],
  ],
  [
    "describe-distribution-shape-from-a-histogram",
    [3, 14, "Symmetric"],
    [1, 15, "Longer right tail"],
    [5, 15, "Longer left tail"],
  ],
  [
    "read-areas-from-a-cumulative-normal-table",
    [0.3085, 0.383, 0.617],
    [0.1587, 0.6826, 0.3174],
    [0.0668, 0.8664, 0.1336],
  ],
  [
    "calculate-the-margin-of-error-for-a-population-mean",
    [2, 3.92, 46.08, 53.92, N],
    [3, 5.88, 44.12, 55.88, N],
    [4, 7.84, 42.16, 57.84, N],
  ],
  [
    "check-the-counts-behind-a-proportion-interval",
    [0.08, 8, 92, Y, N],
    [0.45, 45, 55, Y, Y],
    [0.725, 72.5, 27.5, N, N],
  ],
  [
    "convert-between-degree-and-radian-measures-and-find-arc-leng",
    ["1/3", 2, 45],
    ["1/2", "7/2", 90],
    ["2/3", "16/3", 135],
  ],
  ["convert-between-degrees-and-radians", ["-1/3", 90], ["3/4", -60], ["7/6", 150]],
  [
    "draw-a-directed-angle-in-standard-position",
    [cw, 1, 60, 300],
    [ccw, 1, 150, 150],
    [cw, 2, 45, 315],
  ],
  [
    "draw-angles-in-standard-position-and-identify-coterminal-ang",
    [ccw, 1, 50, 50, -310],
    [cw, 1, 135, 225, -135],
    [ccw, 2, 105, 105, -255],
  ],
  [
    "find-arc-length-from-radius-and-radian-measure",
    [1.5, 7.5, N],
    [0.8, 4.8, N],
    [2.25, 15.75, N],
  ],
  ["find-positive-and-negative-coterminal-angles", [65, -295, -1], [310, -50, 2], [30, -330, -2]],
  [
    "apply-reciprocal-and-quotient-identities-to-simplify-and-eva",
    ["tan θ", "3/4", "4/3", "5/3"],
    ["tan θ", "5/12", "12/5", "13/5"],
    ["tan θ", "8/15", "15/8", "17/8"],
  ],
  [
    "evaluate-tangent-from-terminal-ray-coordinates",
    ["-4/3", "Undefined", axis],
    ["-12/5", "Undefined", axis],
    ["15/8", "Undefined", axis],
  ],
  ["find-a-reference-angle", [2, neg, 35], [3, neg, 35], [4, pos, 42]],
  [
    "find-trigonometric-ratios-sine-cosine-tangent-for-acute-angl",
    [5, "3/5", "4/5", "3/4"],
    [13, "5/13", "12/13", "5/12"],
    [17, "8/17", "15/17", "8/15"],
  ],
  [
    "use-trigonometric-ratios-to-find-missing-side-lengths-and-an",
    [60, 5, 8.66],
    [45, 7.78, 7.78],
    [30, 10.39, 6],
  ],
  [
    "analyze-periodic-phenomena-and-periodic-functions",
    [4, 0, 12, 3],
    [8, 0, 24, 4],
    [12, 0, 36, 5],
  ],
  [
    "evaluate-sine-cosine-and-tangent-using-the-unit-circle",
    [0.5, 0.5, 1],
    [0.5, -0.5, -1],
    [-0.5, -0.5, 1],
  ],
  [
    "find-exact-trigonometric-values-at-special-angles",
    [60, 0.5, -0.5, -1],
    [60, -0.5, -0.5, 1],
    [60, -0.5, 0.5, -1],
  ],
  [
    "find-values-of-trigonometric-functions-that-model-periodic-e",
    [0, 8, 15, 8],
    [-1, 5, 18, 5],
    [0, 8, 21, 8],
  ],
  ["read-a-period-from-consecutive-peaks-or-troughs", [2, 6, 4], [4, 12, 8], [6, 18, 12]],
  [
    "use-periodicity-to-evaluate-a-trigonometric-value",
    [120, 2, -0.5],
    [60, -2, 0.5],
    [60, 1, 0.5],
  ],
  ["find-amplitude-and-period-from-a-sinusoidal-rule", [3, 180, 2], [4, 120, 3], [5, 90, 4]],
  [
    "identify-sinusoidal-function-parameters",
    [2, 0, 4, 0.25],
    [3, 0, 8, 0.125],
    [4, 0, 12, "1/12"],
  ],
  [
    "interpret-sinusoidal-frequency-period-and-domain",
    [0.5, 4, 0.25, 24, 6, N],
    ["1/3", 6, "1/6", 24, 4, N],
    [0.25, 8, 0.125, 24, 3, N],
  ],
  [
    "write-and-graph-sinusoidal-function-transformations",
    [5, 3, 1, 3, 5, 2, "1/2", 3],
    [7, 4, 1, 4, 7, 3, "1/4", 4],
    [9, 5, 1, 5, 9, 4, "1/6", 5],
  ],
  [
    "analyze-reciprocal-trigonometric-functions",
    [90, 180, 180, N, 60],
    [45, 90, 90, N, 30],
    [30, 60, 60, N, 20],
  ],
  [
    "analyze-the-tangent-function-and-its-transformations",
    [90, -2, -45, 45, N],
    [60, -2, -30, 30, N],
    [45, -2, -22.5, 22.5, N],
  ],
  [
    "model-distance-with-a-reciprocal-trigonometric-function",
    ["5 csc θ", acute, 10, level],
    ["6 csc θ", acute, 12, level],
    ["7 csc θ", acute, 14, level],
  ],
  [
    "model-periodic-contexts-with-sinusoidal-functions",
    [-2, 0.25, 3, 5, 8],
    [-3, "1/6", 4, 7, 12],
    [-4, 0.125, 5, 9, 16],
  ],
  [
    "find-all-solutions-of-a-basic-trigonometric-equation-on-an-interval",
    [3, 0, 180, 360],
    [3, 0, 90, 180],
    [3, 0, 60, 120],
  ],
  [
    "solve-trigonometric-equations-on-specified-intervals",
    [60, 300, between, N],
    [30, 150, between, N],
    [20, 100, between, N],
  ],
];
it.each(responses)("accepts the three independent solutions for %s", (skill, ...forms) => {
  const id = "math.us-hs.skill." + skill;
  for (const [form, entries] of forms.entries()) {
    const result = checkProblem(id, form, entries.map(String));
    expect(result?.correct, "Question " + (form + 1)).toEqual(entries.map(() => true));
  }
});

function question(slug: string, form: number) {
  const problem = publicProblem("math.us-hs.skill." + slug, form);
  if (!problem) throw new Error("Missing question for " + slug);
  return problem;
}

it.each([0, 1, 2])("states the model assumptions and answer conventions in form %i", (form) => {
  expect(question("write-a-polynomial-in-quadratic-form", form).prompt).toMatch(/quadratic in u/);
  expect(question("apply-complex-conjugate-zeros-theorem", form).prompt).toMatch(
    /real coefficients/,
  );
  expect(
    question("expand-and-condense-logarithmic-expressions", form).fields.at(-1)?.label,
  ).toMatch(/always/);
  expect(question("fit-a-continuous-exponential-rate", form).prompt).toMatch(/unrounded/);
  expect(question("compare-theoretical-and-experimental-probabilities", form).prompt).toMatch(
    /six-sided/,
  );
  expect(question("identify-a-systematic-sample", form).prompt).not.toContain("3th");
  expect(question("model-periodic-contexts-with-sinusoidal-functions", form).prompt).toMatch(
    /constant speed/,
  );
});

it.each([0, 1, 2])("draws exact crossings and stays in the physical domain in form %i", (form) => {
  const downloads = question("solve-a-logarithmic-model-by-graph-intersection", form).chart!;
  expect(downloads.points.every(([day, count]) => day >= 1 && count >= 0)).toBe(true);
  expect(downloads.points).toContainEqual([[4, 8, 16][form], form + 2]);
  for (const [slug, roots] of [
    ["solve-a-rational-inequality-by-graph-comparison", [1, 2, 3]],
    ["solve-rational-equations-by-graphing", [2, 3, 4]],
  ] as const) {
    const graph = question(slug, form).chart!;
    expect(graph.points).toContainEqual([roots[form], 1]);
    expect(graph.points.every(([x]) => x !== 0)).toBe(true);
  }
});
