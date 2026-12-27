import { practiceSeed } from "@/lib/precalc/practice/independent-form";
import {
  PRECALCULUS_TOPIC_13_CONCAVITY_INDEPENDENT_ACTIVITY_ID,
  PRECALCULUS_TOPIC_13_RATE_PATTERN_CLASSIFICATION_INDEPENDENT_ACTIVITY_ID,
  PRECALCULUS_TOPIC_14_POLYNOMIAL_DEGREE_LEADING_COEFFICIENT_INDEPENDENT_ACTIVITY_ID,
  PRECALCULUS_TOPIC_14_POLYNOMIAL_END_BEHAVIOR_INDEPENDENT_ACTIVITY_ID,
  PRECALCULUS_TOPIC_14_POLYNOMIAL_EXTREMA_INDEPENDENT_ACTIVITY_ID,
  PRECALCULUS_TOPIC_14_RATE_SIGN_AND_TREND_INDEPENDENT_ACTIVITY_ID,
  PRECALCULUS_TOPIC_15_LEAST_POLYNOMIAL_DEGREE_INDEPENDENT_ACTIVITY_ID,
  PRECALCULUS_TOPIC_15_POLYNOMIAL_INEQUALITY_INDEPENDENT_ACTIVITY_ID,
  PRECALCULUS_TOPIC_15_REAL_ZEROS_AND_MULTIPLICITIES_INDEPENDENT_ACTIVITY_ID,
  PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_INDEPENDENT_ACTIVITY_ID,
} from "@/lib/precalc/learning-evidence/precalc-pilot";
import { expect, it } from "vitest";
import {
  concavityFromRateChangeSchema,
  ratePatternClassificationSchema,
  polynomialDegreeLeadingCoefficientSchema,
  polynomialExtremaFromGraphSchema,
  polynomialEndBehaviorSchema,
  rateSignAndTrendFromGraphSchema,
  leastPolynomialDegreeSchema,
  polynomialInequalitySignChartSchema,
  realZerosAndMultiplicitiesSchema,
  polynomialEquationEndBehaviorSchema,
} from "@math-platform/math-content/schemas";
import {
  generateTopic13ConcavityFromRateChangeOutput,
  generateTopic13RatePatternClassificationOutput,
  generateTopic14PolynomialDegreeLeadingCoefficientOutput,
  generateTopic14PolynomialExtremaFromGraphOutput,
  generateTopic14PolynomialEndBehaviorOutput,
  generateTopic14RateSignAndTrendOutput,
  generateTopic15LeastPolynomialDegreeOutput,
  generateTopic15PolynomialInequalityOutput,
  generateTopic15RealZerosAndMultiplicitiesOutput,
  generateTopic16EquationEndBehaviorOutput,
} from "@math-platform/math-content/knowledge-space";
import { gradeTopic13ConcavityFromRateChange } from "@/lib/precalc/practice/topic13-concavity-from-rate-change";
import { gradeTopic13RatePatternClassification } from "@/lib/precalc/practice/topic13-rate-pattern-classification";
import { gradeTopic14PolynomialDegreeLeadingCoefficient } from "@/lib/precalc/practice/topic14-polynomial-degree-leading-coefficient";
import { gradeTopic14PolynomialExtremaFromGraph } from "@/lib/precalc/practice/topic14-polynomial-extrema-from-graph";
import { gradeTopic14PolynomialEndBehavior } from "@/lib/precalc/practice/topic14-polynomial-end-behavior";
import { gradeTopic14RateSignAndTrend } from "@/lib/precalc/practice/topic14-rate-sign-and-trend";
import { gradeTopic15LeastPolynomialDegree } from "@/lib/precalc/practice/topic15-least-polynomial-degree";
import { gradeTopic15PolynomialInequalitySignChart } from "@/lib/precalc/practice/topic15-polynomial-inequality-sign-chart";
import { gradeTopic15RealZerosAndMultiplicities } from "@/lib/precalc/practice/topic15-real-zeros-and-multiplicities";
import { gradeTopic16EquationEndBehavior } from "@/lib/precalc/practice/topic16-equation-end-behavior";

// Solve the displayed questions separately from the generator's answer key.
// Each complete answer must fail at least one part of every earlier question.
function checkAnswer<A>(
  grade: (
    seed: number,
    answers: A,
  ) => { score: number; maxScore: number; parts: readonly { isCorrect: boolean }[] },
  seed: number,
  answers: A,
  count: number,
) {
  const result = grade(seed, answers);
  expect(result.score).toBe(count);
  expect(result.maxScore).toBe(count);
  expect(result.parts.map((part) => part.isCorrect)).toEqual(Array(count).fill(true));
  for (const earlier of [0, 1, 2]) expect(grade(earlier, answers).score).toBeLessThan(count);
}

it("1.3 distinguishes a reversal in the change of the rate", () => {
  const seed = practiceSeed(PRECALCULUS_TOPIC_13_CONCAVITY_INDEPENDENT_ACTIVITY_ID, 2, true);
  expect(seed).toBe(3);
  const table = concavityFromRateChangeSchema.parse(
    generateTopic13ConcavityFromRateChangeOutput(seed).data.rendererProps,
  );
  expect(table.xValues).toEqual([44, 45, 46, 47]);
  expect(table.yValues).toEqual([-88, -173, -238, -323]);
  // Slopes of -85, -65, -85 first increase and then decrease.
  checkAnswer(gradeTopic13ConcavityFromRateChange, seed, { classification: "neither" }, 1);
});

it("1.3 checks unequal intervals before classifying the three tables", () => {
  const seed = practiceSeed(
    PRECALCULUS_TOPIC_13_RATE_PATTERN_CLASSIFICATION_INDEPENDENT_ACTIVITY_ID,
    2,
    true,
  );
  expect(seed).toBe(3);
  const { cases } = ratePatternClassificationSchema.parse(
    generateTopic13RatePatternClassificationOutput(seed).data.rendererProps,
  );
  expect(cases).toMatchObject([
    { id: "a", xValues: [0, 1, 3, 7], yValues: [0, 3, 6, 4] },
    { id: "b", xValues: [2, 4, 6, 8], yValues: [0, -3, -8, -15] },
    { id: "c", xValues: [2, 3, 4, 5], yValues: [0, -4, -8, -12] },
  ]);
  // The second divided differences for a are -1/2 and -1/3.
  checkAnswer(
    gradeTopic13RatePatternClassification,
    seed,
    { a: "neither", b: "quadratic", c: "linear" },
    3,
  );
});

it("1.4 identifies the highest term, including a constant and an unordered polynomial", () => {
  const seed = practiceSeed(
    PRECALCULUS_TOPIC_14_POLYNOMIAL_DEGREE_LEADING_COEFFICIENT_INDEPENDENT_ACTIVITY_ID,
    2,
    true,
  );
  expect(seed).toBe(3);
  const { items } = polynomialDegreeLeadingCoefficientSchema.parse(
    generateTopic14PolynomialDegreeLeadingCoefficientOutput(seed).data.rendererProps,
  );
  expect(items.map((item) => item.terms.map((term) => [term.coefficient, term.exponent]))).toEqual([
    [
      [-1, 5],
      [-8, 4],
      [5, 0],
    ],
    [
      [-6, 1],
      [-4, 2],
      [-6, 0],
    ],
    [[-8, 0]],
  ]);
  checkAnswer(
    gradeTopic14PolynomialDegreeLeadingCoefficient,
    seed,
    {
      a_degree: "5",
      a_leading_coefficient: "-1",
      b_degree: "2",
      b_leading_coefficient: "-4",
      c_degree: "0",
      c_leading_coefficient: "-8",
    },
    6,
  );
});

it("1.4 checks the ends of a negative cubic", () => {
  const seed = practiceSeed(
    PRECALCULUS_TOPIC_14_POLYNOMIAL_END_BEHAVIOR_INDEPENDENT_ACTIVITY_ID,
    2,
    true,
  );
  expect(seed).toBe(3);
  const { leadingTerm } = polynomialEndBehaviorSchema.parse(
    generateTopic14PolynomialEndBehaviorOutput(seed).data.rendererProps,
  );
  expect(leadingTerm).toEqual({ coefficient: -7, exponent: 3 });
  checkAnswer(
    gradeTopic14PolynomialEndBehavior,
    seed,
    { leftEnd: "positive_infinity", rightEnd: "negative_infinity" },
    2,
  );
});

it("1.4 identifies the turning points and lowest point on the displayed domain", () => {
  const seed = practiceSeed(
    PRECALCULUS_TOPIC_14_POLYNOMIAL_EXTREMA_INDEPENDENT_ACTIVITY_ID,
    2,
    true,
  );
  expect(seed).toBe(7);
  const { points, domain } = polynomialExtremaFromGraphSchema.parse(
    generateTopic14PolynomialExtremaFromGraphOutput(seed).data.rendererProps,
  );
  expect(domain).toEqual([-14, -7]);
  expect(
    points.filter(
      ({ y }, i) =>
        i > 0 && i < points.length - 1 && (y - points[i - 1]!.y) * (points[i + 1]!.y - y) < 0,
    ),
  ).toEqual([
    { x: -12, y: 8 },
    { x: -8, y: 648 },
  ]);
  expect(Math.min(...points.map((point) => point.y))).toBe(8);
  checkAnswer(
    gradeTopic14PolynomialExtremaFromGraph,
    seed,
    { relative_minimum_x: "-12", relative_maximum_x: "-8", absolute_minimum_x: "-12" },
    3,
  );
});

it("1.4 distinguishes decreasing values from an increasing rate", () => {
  const seed = practiceSeed(
    PRECALCULUS_TOPIC_14_RATE_SIGN_AND_TREND_INDEPENDENT_ACTIVITY_ID,
    2,
    true,
  );
  expect(seed).toBe(24);
  const { points } = rateSignAndTrendFromGraphSchema.parse(
    generateTopic14RateSignAndTrendOutput(seed).data.rendererProps,
  );
  const slopes = points.slice(1).map(({ x, y }, i) => (y - points[i]!.y) / (x - points[i]!.x));
  expect(slopes).toEqual([-3.75, -3.25, -2.75, -2.25]);
  checkAnswer(
    gradeTopic14RateSignAndTrend,
    seed,
    { rateSign: "negative", rateTrend: "increasing" },
    2,
  );
});

it("1.5 counts five real zeros and both members of the nonreal conjugate pair", () => {
  const seed = practiceSeed(
    PRECALCULUS_TOPIC_15_LEAST_POLYNOMIAL_DEGREE_INDEPENDENT_ACTIVITY_ID,
    2,
    true,
  );
  expect(seed).toBe(7);
  const question = leastPolynomialDegreeSchema.parse(
    generateTopic15LeastPolynomialDegreeOutput(seed).data.rendererProps,
  );
  expect(question).toMatchObject({ givenNonrealZero: "-4 + i", realZeroCount: 5 });
  checkAnswer(gradeTopic15LeastPolynomialDegree, seed, { leastDegree: 7 }, 1);
});

it("1.5 includes zero as a root and excludes it from the strict inequality solution", () => {
  const seed = practiceSeed(
    PRECALCULUS_TOPIC_15_POLYNOMIAL_INEQUALITY_INDEPENDENT_ACTIVITY_ID,
    2,
    true,
  );
  expect(seed).toBe(6);
  const question = polynomialInequalitySignChartSchema.parse(
    generateTopic15PolynomialInequalityOutput(seed).data.rendererProps,
  );
  expect(question).toMatchObject({
    expression: "(x+5)x(x-2)",
    operator: ">",
    distinctRootCount: 3,
  });
  checkAnswer(
    gradeTopic15PolynomialInequalitySignChart,
    seed,
    { roots: [-5, 0, 2], intervalSigns: ["-", "+", "-", "+"], solution: "(-5,0) U (2,infinity)" },
    3,
  );
});

it("1.5 needs three distinct roots for each factored polynomial", () => {
  const seed = practiceSeed(
    PRECALCULUS_TOPIC_15_REAL_ZEROS_AND_MULTIPLICITIES_INDEPENDENT_ACTIVITY_ID,
    2,
    true,
  );
  expect(seed).toBe(3);
  const { items } = realZerosAndMultiplicitiesSchema.parse(
    generateTopic15RealZerosAndMultiplicitiesOutput(seed).data.rendererProps,
  );
  expect(items.map((item) => item.expression)).toEqual([
    "-3(x+5)^2x^2(x-3)",
    "-2(x+5)^2(x+3)^3(x-2)^3",
  ]);
  checkAnswer(
    gradeTopic15RealZerosAndMultiplicities,
    seed,
    {
      a: [
        { zero: -5, multiplicity: 2 },
        { zero: 0, multiplicity: 2 },
        { zero: 3, multiplicity: 1 },
      ],
      b: [
        { zero: -5, multiplicity: 2 },
        { zero: -3, multiplicity: 3 },
        { zero: 2, multiplicity: 3 },
      ],
    },
    2,
  );
});

it("1.6 checks both ends of all six equations, including the negative sign from 10 - x", () => {
  const seed = practiceSeed(
    PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_INDEPENDENT_ACTIVITY_ID,
    2,
    true,
  );
  expect(seed).toBe(3);
  const { items } = polynomialEquationEndBehaviorSchema.parse(
    generateTopic16EquationEndBehaviorOutput(seed).data.rendererProps,
  );
  expect(items.map((item) => item.expression)).toEqual([
    "-4x^5",
    "(1/6)x^2",
    "-2(x + 1)^5",
    "3 - 4x^2",
    "3x^3 + 2 - 2x^7",
    "4x(x - 4)(10 - x)",
  ]);
  checkAnswer(
    gradeTopic16EquationEndBehavior,
    seed,
    {
      a_leftEnd: "up",
      a_rightEnd: "down",
      b_leftEnd: "up",
      b_rightEnd: "up",
      c_leftEnd: "up",
      c_rightEnd: "down",
      d_leftEnd: "down",
      d_rightEnd: "down",
      e_leftEnd: "up",
      e_rightEnd: "down",
      f_leftEnd: "up",
      f_rightEnd: "down",
    },
    12,
  );
});
