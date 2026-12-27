import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson72Examples } from "@/curriculum/im3/lesson-7-2-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson72Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-7-2-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.7.2.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...(lesson72Examples[number - 1][mode].graph?.expectedPoints
          ? { plot: lesson72Examples[number - 1][mode].graph?.expectedPoints }
          : {}),
        ...answers,
      },
    }),
  );
}

describe("Lesson 7.2 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each complete %s activity", (mode) => {
    for (const example of lesson72Examples) {
      const practice = example[mode];
      const result = grade(example.number, mode, responses(example.number, mode));
      expect(result.maxScore).toBe(
        practice.fields.length + Number(Boolean(practice.graph?.expectedPoints)),
      );
      expect(result.score, `Example ${example.number}`).toBe(result.maxScore);
      const wrong = grade(example.number, mode, {
        ...responses(example.number, mode),
        [practice.fields[0].id]: "314159",
      });
      expect(
        wrong.submissionData.parts.find(({ partId }) => partId === practice.fields[0].id)
          ?.isCorrect,
      ).toBe(false);
      expect(JSON.stringify(publicLesson11Practice(practice))).not.toContain('"expectedPoints"');
    }
  });

  it("requires the original exclusions for every combined expression", () => {
    for (const [number, mode, partId, answer] of [
      [1, "guided", "guided-5-domain", "y"],
      [2, "independent", "independent-12-domain", "-2,3"],
      [4, "guided", "guided-16-restrictions", "-3,3"],
      [5, "guided", "guided-17-restrictions", "-5,6"],
    ] as const) {
      const actual = grade(number, mode, { ...responses(number, mode), [partId]: answer });
      expect(actual.submissionData.parts.find((part) => part.partId === partId)?.isCorrect).toBe(
        false,
      );
    }
  });

  it("grades an alternative factored LCD and exact cleared terms", () => {
    const result = grade(2, "guided", {
      ...responses(2, "guided"),
      "guided-7-lcd": "(w+3)(w-3)",
    });
    expect(result.score).toBe(result.maxScore);
  });
  it.each([
    ["guided", "guided-17-final-quotient", "(73-3x)/(13x+21)"],
    ["independent", "independent-18-final-quotient", "(x^2+14x-4)/(-2x^2-2x-5)"],
  ] as const)("requires the correctly oriented final quotient in %s", (mode, partId, answer) => {
    const actual = grade(5, mode, { ...responses(5, mode), [partId]: answer });
    expect(actual.submissionData.parts.find((part) => part.partId === partId)?.isCorrect).toBe(
      false,
    );
  });

  it("accepts reordered monomials but checks the sign of the second term", () => {
    const answers = {
      ...responses(1, "independent"),
      "independent-6-lcd": "4h^2g",
      "independent-25-lcd": "105*z*y^4*x^3",
      "independent-25-first": "28zy²b",
      "independent-25-second": "-9xb",
    };
    expect(grade(1, "independent", answers).score).toBe(11);
    expect(grade(1, "independent", { ...answers, "independent-25-second": "9xb" }).score).toBe(10);
  });

  it("accepts factors in any order and keeps exclusions in the original variable", () => {
    const answers = {
      ...responses(2, "independent"),
      "independent-12-factor-first": "(y+4)(y-3)",
      "independent-12-factor-second": "(y+4)(y+2)",
      "independent-12-lcd": "(y+2)(y+4)(y-3)",
      "independent-12-domain": "y≠3,-4,-2",
    };
    expect(grade(2, "independent", answers).score).toBe(7);
    for (const [field, answer] of [
      ["independent-12-factor-first", "y^2+y-12"],
      ["independent-12-lcd", "(y+2)(y+4)^2(y-3)"],
      ["independent-12-domain", "x=3,-4,-2"],
      ["independent-12-domain", "y≠3,-2"],
    ])
      expect(grade(2, "independent", { ...answers, [field]: answer }).score).toBe(6);
  });

  it("keeps the positive distances and accepts either order of the product", () => {
    const answers = {
      ...responses(3, "independent"),
      "independent-36-lcd": "qp",
      "independent-36-domain-p": "0<p",
      "independent-36-domain-q": "0<q",
    };
    expect(grade(3, "independent", answers).score).toBe(6);
    expect(grade(3, "independent", { ...answers, "independent-36-domain-q": "q≠0" }).score).toBe(5);
  });

  it("keeps signs paired when reducing the complex fraction", () => {
    const answers = {
      ...responses(4, "guided"),
      "guided-16-reduced-numerator": "5x+6",
      "guided-16-reduced-denominator": "-x-9",
    };
    expect(grade(4, "guided", answers).score).toBe(13);
    expect(grade(4, "guided", { ...answers, "guided-16-reduced-denominator": "x+9" }).score).toBe(
      12,
    );
    expect(grade(4, "guided", { ...answers, "guided-16-reduced-numerator": "-5x-6" }).score).toBe(
      12,
    );
  });

  it("accepts reordered cleared products and retains the nonzero divisor", () => {
    const answers = {
      ...responses(4, "independent"),
      "independent-check-top-lcd": "yx",
      "independent-check-top-second-cleared": "-2yx",
      "independent-check-bottom-first-cleared": "2y^2x",
    };
    expect(grade(4, "independent", answers).score).toBe(12);
    expect(
      grade(4, "independent", { ...answers, "independent-check-divisor-restriction": "xy" }).score,
    ).toBe(11);
  });

  it.each([
    [2, "guided", "guided-7-domain", "w", "-3,3"],
    [2, "independent", "independent-12-domain", "y", "-4,-2,3"],
    [3, "guided", "guided-13-domain", "r", "0,1"],
    [4, "guided", "guided-16-restrictions", "x", "-9,-3,3"],
    [5, "guided", "guided-17-restrictions", "x", "-5,6,73/3"],
    [5, "independent", "independent-18-denominator-restrictions", "x", "-6,1/2"],
  ] as const)(
    "grades the original exclusions for example %i in %s field %s",
    (number, mode, field, axis, values) => {
      for (const [answer, correct] of [
        [axis + "≠" + values, true],
        [axis + "!=" + values.split(",").join(", " + axis + "!="), true],
        ["{" + values + "}", true],
        [axis + "=" + values, false],
        ["z≠" + values, false],
        [values.split(",").slice(1).join(","), false],
      ] as const) {
        const result = grade(number, mode, { ...responses(number, mode), [field]: answer });
        expect(result.submissionData.parts.find((p) => p.partId === field)?.isCorrect, answer).toBe(
          correct,
        );
      }
    },
  );
});
