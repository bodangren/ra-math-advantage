import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson45Examples } from "@/curriculum/im3/lesson-4-5-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson45Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
      id,
      Array.isArray(answer)
        ? answer[0]
        : typeof answer === "object"
          ? "polynomial" in answer
            ? answer.polynomial
            : answer.value
          : answer,
    ]),
  );
}

function grade(number: number, mode: Mode, answers: Record<string, unknown>) {
  const activityId = `lesson-4-5-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.4.5.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...answers,
      },
    }),
  );
}

describe("Lesson 4.5 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each required %s response", (mode) => {
    for (const example of lesson45Examples) {
      const answers = responses(example.number, mode);
      const correct = grade(example.number, mode, answers);
      expect(correct.maxScore).toBe(example[mode].fields.length);
      expect(correct.score, `Example ${example.number}`).toBe(correct.maxScore);
      const part = example[mode].fields[0].id;
      const wrong = grade(example.number, mode, { ...answers, [part]: "12345" });
      expect(wrong.submissionData.parts.find(({ partId }) => partId === part)?.isCorrect).toBe(
        false,
      );
      expect(JSON.stringify(publicLesson11Practice(example[mode]))).not.toMatch(
        /"(answer|polynomial)"\s*:/,
      );
    }
  });

  it.each([
    ["guided", "-sqrt(14)+3sqrt(7x)+2sqrt(7x)", "-sqrt(14)+5sqrt(7x)"],
    ["guided", "3√(7x)+2√(7x)−√14", "−√14+5√(7x)"],
    ["independent", "3sqrt(15)-6sqrt(15)+5sqrt(10d)", "-3sqrt(15)+5sqrt(10d)"],
    ["independent", "−6√15+5√(10d)+3√15", "−3√15+5√(10d)"],
  ] as const)("keeps each sign when the %s terms change order to %s", (mode, terms, result) => {
    const submission = grade(3, mode, {
      [mode + "-simplified-terms"]: terms,
      [mode + "-answer"]: result,
    });
    expect(submission.score).toBe(2);
    expect(submission.submissionData.parts.map((p) => p.isCorrect)).toEqual([true, true]);
  });

  it.each([
    ["3sqrt(15)-6sqrt(15)+5sqrt(10d)", "3sqrt(15)+5sqrt(10d)", [true, false]],
    ["3sqrt(15)+6sqrt(15)+5sqrt(10d)", "-3sqrt(15)+5sqrt(10d)", [false, true]],
    ["3sqrt(15)-6sqrt(15)", "5sqrt(10d)", [false, false]],
    ["5sqrt(10d)-3sqrt(15)", "3sqrt(15)+5sqrt(10d)-6sqrt(15)", [false, false]],
  ] as const)("keeps the two required forms separate for %s and %s", (terms, result, expected) => {
    const submission = grade(3, "independent", {
      "independent-simplified-terms": terms,
      "independent-answer": result,
    });
    expect(submission.submissionData.parts.map((p) => p.isCorrect)).toEqual(expected);
  });

  it("checks principal roots, exact products, and reduced denominators", () => {
    const examples = [
      [1, "guided", "guided-simplified", "2ab*sqrt(2)", false],
      [3, "guided", "guided-answer", "4sqrt(7x)-sqrt(14)", false],
      [5, "independent", "exact-area", "60+36sqrt(2)+20sqrt(3)+36sqrt(6)", false],
      [5, "independent", "exact-area", "18sqrt(6)+18sqrt(2)+30+10sqrt(3)", true],
      [6, "independent", "exact-form", "sqrt(7x)/sqrt(10x^3)", false],
      [7, "independent", "exact-form", "x(3+sqrt(2))", true],
    ] as const;
    for (const [number, mode, field, answer, correct] of examples) {
      const result = grade(number, mode, {
        ...responses(number, mode),
        [field]: answer,
      });
      expect(result.submissionData.parts.find(({ partId }) => partId === field)?.isCorrect).toBe(
        correct,
      );
    }
  });
});

it("specifies when to divide the triangle product by two", () => {
  const submission = grade(5, "independent", {
    ...responses(5, "independent"),
    setup: "(1/2)*(6sqrt(3)+5sqrt(2))*(2sqrt(6)+3sqrt(8))",
  });
  expect(submission.score).toBe(submission.maxScore);
  expect(lesson45Examples[4].independent.prompt).toMatch(
    /base by the height.*before dividing by 2/i,
  );
});

it("keeps both valid rationalizations coherent and isolates a misplaced power", () => {
  const full = responses(6, "independent");
  const shorter = {
    ...full,
    multiplier: "sqrt(10x)",
    product: "sqrt(70x^2)",
    denominator: "10x^2",
    "simplified-numerator": "xsqrt(70)",
  };
  const incorrect = (answers: Record<string, unknown>) =>
    grade(6, "independent", answers)
      .submissionData.parts.filter((p) => !p.isCorrect)
      .map((p) => p.partId);
  expect(incorrect(shorter)).toEqual([]);
  expect
    .soft(
      incorrect({
        ...shorter,
        multiplier: "sqrt(10*x)",
        product: "sqrt(70*x^2)",
        denominator: "10*x^2",
        "simplified-numerator": "x*sqrt(70)",
      }),
    )
    .toEqual([]);
  expect
    .soft(
      incorrect({
        ...full,
        multiplier: "sqrt(10*x^3)",
        product: "sqrt(70*x^4)",
        denominator: "10*x^3",
        "simplified-numerator": "x^2*sqrt(70)",
      }),
    )
    .toEqual([]);
  expect.soft(incorrect({ ...shorter, multiplier: "sqrt(7x)" })).toEqual(["multiplier"]);
  expect
    .soft(
      incorrect({
        ...shorter,
        multiplier: "sqrt(7x)",
        product: "sqrt(77x)",
        denominator: full.denominator,
      }),
    )
    .toEqual(["multiplier", "product", "simplified-numerator"]);
  expect
    .soft(incorrect({ ...shorter, multiplier: "sqrt(7x)", product: "sqrt(77x)" }))
    .toEqual(["multiplier", "product"]);
  expect(
    incorrect({
      ...shorter,
      multiplier: "√(10x)",
      product: "√(70x²)",
      denominator: "10x²",
      "simplified-numerator": "x√70",
    }),
  ).toEqual([]);
  for (const id of ["product", "denominator", "simplified-numerator"] as const) {
    expect(incorrect({ ...shorter, [id]: full[id] })).toEqual([id]);
    expect(incorrect({ ...full, [id]: shorter[id] })).toEqual([id]);
  }
  expect(incorrect({ ...full, multiplier: "sqrt(7x)" })).toEqual(["multiplier"]);
  expect(incorrect({ ...shorter, domain: "x>=0" })).toEqual(["domain"]);
  expect(incorrect({ ...shorter, "exact-form": "sqrt(70)/10" })).toEqual(["exact-form"]);
  expect(JSON.stringify(publicLesson11Practice(lesson45Examples[5].independent))).not.toContain(
    "sqrt(70x",
  );
});

it.each([
  [
    "guided",
    "1+sqrt(5)",
    "3sqrt(7)(1+sqrt(5))",
    "3sqrt(7)+3sqrt(35)",
    "(sqrt(5)-1)(1+sqrt(5))",
    "(3sqrt(7)+3sqrt(35))/4",
    "5-1",
  ],
  ["guided", "1+√5", "(1+√5)3√7", "3√7+3√35", "(1+√5)(√5−1)", "3(√7+√35)/4", "(√5)^2-1^2"],
  [
    "independent",
    "sqrt(2)+3",
    "7x(sqrt(2)+3)",
    "7xsqrt(2)+21x",
    "(3-sqrt(2))(sqrt(2)+3)",
    "x(sqrt(2)+3)",
    "9-2",
  ],
  ["independent", "√2+3", "(√2+3)7x", "7x√2+21x", "(√2+3)(3−√2)", "x√2+3x", "3^2-(√2)^2"],
] as const)(
  "accepts the same conjugate throughout %s work with %s",
  (mode, multiplier, product, expanded, denominator, exact, squares) => {
    const work = {
      ...responses(7, mode),
      multiplier,
      "numerator-product": product,
      "expanded-numerator": expanded,
      "denominator-product": denominator,
      "exact-form": exact,
    };
    const misses = (changes: Record<string, string>) =>
      grade(7, mode, { ...work, ...changes })
        .submissionData.parts.filter((p) => !p.isCorrect)
        .map((p) => p.partId);
    expect(misses({})).toEqual([]);
    expect(misses({ "denominator-product": squares })).toEqual([]);
    expect(misses({ multiplier: multiplier.replace("+", "-") })).toEqual(["multiplier"]);
    expect(misses({ "expanded-numerator": product })).toEqual(["expanded-numerator"]);
    expect(misses({ "denominator-product": squares.replace("-", "+") })).toEqual([
      "denominator-product",
    ]);
    expect(misses({ "denominator-product": mode === "guided" ? "4" : "7" })).toEqual([
      "denominator-product",
    ]);
    expect(misses({ "exact-form": exact.replace("+", "-") })).toEqual(["exact-form"]);
  },
);
