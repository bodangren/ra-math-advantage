import { describe, expect, it } from "vitest";

import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson13Examples } from "@/curriculum/im3/lesson-1-3-revised";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";
import { LESSON11_COMPONENT } from "@/lib/activities/lesson-1-1-practice";

function makeActivity(exampleNumber: number, mode: "guided" | "independent") {
  return {
    id: `lesson-1-3-${exampleNumber}-${mode}`,
    stableActivityId: `math.im3.lesson.1.3.example-${exampleNumber}.${mode}`,
    componentKey: LESSON11_COMPONENT,
    props: {},
  };
}

function grade(
  exampleNumber: number,
  mode: "guided" | "independent",
  answers: Record<string, unknown>,
) {
  const activity = makeActivity(exampleNumber, mode);
  const envelope = buildPracticeSubmissionEnvelope({
    activityId: activity.id,
    mode: mode === "guided" ? "guided_practice" : "independent_practice",
    answers,
  });
  return gradeServerOwnedSubmission(activity, envelope);
}

describe("Lesson 1-3 server grading", () => {
  it.each(["guided", "independent"] as const)(
    "grades the private scalar rubric for every %s example",
    (mode) => {
      for (const example of lesson13Examples) {
        const answers = Object.fromEntries(
          example[mode].fields.map(({ id, answer }) => [
            id,
            Array.isArray(answer) ? answer[0] : answer,
          ]),
        );

        const result = grade(example.number, mode, answers);

        expect(
          result.score,
          `example ${example.number}: ${result.submissionData.parts
            .filter((part) => !part.isCorrect)
            .map((part) => part.partId)
            .join(", ")}`,
        ).toBe(result.maxScore);
        expect(result.submissionData.parts.every((part) => part.isCorrect)).toBe(true);
      }
    },
  );

  it("accepts equivalent signed fractions in exact quotient fields", () => {
    const result = grade(7, "guided", {
      "conjugate-real-part": -4,
      "conjugate-imaginary-coefficient": -3,
      "real-numerator": 6,
      "imaginary-numerator": -8,
      "real-denominator": 25,
      "real-part": "+6/25",
      "imaginary-coefficient": "8/-25",
    });

    expect(result.score).toBe(result.maxScore);

    const signedDenominator = grade(7, "guided", {
      "conjugate-real-part": -4,
      "conjugate-imaginary-coefficient": -3,
      "real-numerator": 6,
      "imaginary-numerator": -8,
      "real-denominator": 25,
      "real-part": "6/+25",
      "imaginary-coefficient": "8/-25",
    });
    expect(signedDenominator.score).toBe(signedDenominator.maxScore);

    const answers = { "real-part": "６／＋２５", "imaginary-coefficient": "８／－２５" };
    const wide = grade(7, "guided", answers);
    expect(wide.submissionData.answers).toMatchObject(answers);
    expect(wide.score).toBe(2);
    for (const value of ["６／２ ５", "６／０", "６／２５．１", "６²／２５"]) {
      expect(grade(7, "guided", { "real-part": value }).score).toBe(0);
    }
  });

  it("accepts an explicit plus sign on positive integer fields", () => {
    const result = grade(1, "guided", {
      "square-factor": "+36",
      "imaginary-unit": "i",
      "imaginary-coefficient": "+6",
      "radical-factor": "+3",
    });

    expect(result.score).toBe(result.maxScore);
  });

  it("requires reduced exact fractions", () => {
    const result = grade(7, "guided", {
      "conjugate-real-part": -4,
      "conjugate-imaginary-coefficient": -3,
      "real-numerator": 6,
      "imaginary-numerator": -8,
      "real-denominator": 25,
      "real-part": "+12/50",
      "imaginary-coefficient": "-16/50",
    });

    expect(result.submissionData.parts.find((part) => part.partId === "real-part")?.isCorrect).toBe(
      false,
    );
    expect(
      result.submissionData.parts.find((part) => part.partId === "imaginary-coefficient")
        ?.isCorrect,
    ).toBe(false);
  });

  it("accepts commuted coefficient matches but rejects solved values as match evidence", () => {
    const accepted = grade(4, "guided", {
      "real-match": "9=3x",
      "imaginary-match": "12=4y",
      x: 3,
      y: 3,
    });
    expect(accepted.score).toBe(accepted.maxScore);

    const rejected = grade(4, "guided", {
      "real-match": "x=3",
      "imaginary-match": "y=3",
      x: 3,
      y: 3,
    });
    expect(
      rejected.submissionData.parts.find((part) => part.partId === "real-match")?.isCorrect,
    ).toBe(false);
    expect(
      rejected.submissionData.parts.find((part) => part.partId === "imaginary-match")?.isCorrect,
    ).toBe(false);
  });

  it("rejects wrong simplification factors and decimal approximations to exact fractions", () => {
    const radicalResult = grade(1, "guided", {
      "imaginary-coefficient": 3,
      "radical-factor": 12,
    });
    expect(radicalResult.score).toBe(0);

    const quotientResult = grade(7, "guided", {
      "conjugate-real-part": -4,
      "conjugate-imaginary-coefficient": -3,
      "real-numerator": 6,
      "imaginary-numerator": -8,
      "real-denominator": 25,
      "real-part": "0.24",
      "imaginary-coefficient": "-8/25",
    });
    expect(
      quotientResult.submissionData.parts.find((part) => part.partId === "real-part")?.isCorrect,
    ).toBe(false);
  });

  it("rejects a submission mode that does not match the stable activity ID", () => {
    const activity = makeActivity(3, "guided");
    const envelope = buildPracticeSubmissionEnvelope({
      activityId: activity.id,
      mode: "independent_practice",
      answers: { "positive-imaginary-root": 3, "root-check": 0 },
    });

    expect(() => gradeServerOwnedSubmission(activity, envelope)).toThrow(
      "Invalid lesson practice submission",
    );
  });

  it.each(["guided", "independent"] as const)(
    "rejects one plausible wrong field in every %s example",
    (mode) => {
      for (const example of lesson13Examples) {
        const fields = example[mode].fields;
        const first = fields[0];
        const answers = Object.fromEntries(
          fields.map(({ id, answer }) => [id, Array.isArray(answer) ? answer[0] : answer]),
        );
        answers[first.id] = typeof first.answer === "number" ? first.answer + 1 : "not equivalent";

        const result = grade(example.number, mode, answers);

        expect(
          result.submissionData.parts.find((part) => part.partId === first.id)?.isCorrect,
          `example ${example.number}, field ${first.id}`,
        ).toBe(false);
      }
    },
  );
});
