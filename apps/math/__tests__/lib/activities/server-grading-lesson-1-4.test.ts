import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson14Examples } from "@/curriculum/im3/lesson-1-4-revised";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";
import { LESSON11_COMPONENT } from "@/lib/activities/lesson-1-1-practice";

function grade(
  exampleNumber: number,
  mode: "guided" | "independent",
  answers: Record<string, unknown>,
) {
  const activity = {
    id: `lesson-1-4-${exampleNumber}-${mode}`,
    stableActivityId: `math.im3.lesson.1.4.example-${exampleNumber}.${mode}`,
    componentKey: LESSON11_COMPONENT,
    props: {},
  };
  const envelope = buildPracticeSubmissionEnvelope({
    activityId: activity.id,
    mode: mode === "guided" ? "guided_practice" : "independent_practice",
    answers,
  });
  return gradeServerOwnedSubmission(activity, envelope);
}

describe("Lesson 1.4 server grading", () => {
  it.each([
    [6, "guided", "root", ["−4/6", "x = -2/3", "2/-3"], ["y=-2/3", "-0.66667", "2/3"]],
    [
      6,
      "independent",
      "root",
      [0.6, ".6", "0.60", "6/10", "y = 3/5"],
      ["x=.6", "0.60000000000000001", "3/0", "y=y=3/5"],
    ],
    [1, "independent", "second-root", ["−2/6", "x = -1/3"], ["y=-1/3", "-0.3333333333333333"]],
    [1, "independent", "check-second", ["-10/6", "5/-3"], ["x=-5/3", "-1.66667", "-1 0/6"]],
  ] as const)(
    "checks exact equivalent values in Example %i %s %s",
    (number, mode, id, valid, invalid) => {
      for (const rawAnswer of [...valid, ...invalid]) {
        const result = grade(number, mode, { [id]: rawAnswer });
        const correct = valid.some((candidate) => candidate === rawAnswer);
        expect(
          result.submissionData.parts.find((part) => part.partId === id),
          String(rawAnswer),
        ).toMatchObject({
          rawAnswer,
          isCorrect: correct,
          score: Number(correct),
        });
      }
    },
  );

  it.each([
    ["25*y^2-30*y+9=0", true],
    ["9 + 25·y² − 30y = 0", true],
    ["25x^2-30x+9=0", false],
    ["25y^2-30x+9=0", false],
    ["25y^2-30y+14=5", false],
    ["25y^2-30y+9", false],
    ["0=25y^2-30y+9", false],
    ["2 5y^2-30y+9=0", false],
    ["25y^2-30y+8=0", false],
  ] as const)("checks the variable and the right side in Example 6: %s", (rawAnswer, isCorrect) => {
    const { submissionData } = grade(6, "independent", { "zero-form": rawAnswer });
    expect(submissionData.parts.find((part) => part.partId === "zero-form")).toMatchObject({
      rawAnswer,
      isCorrect,
    });
  });

  it("grades the independently solved acceleration models and rejects the factored form of a different model", () => {
    const guided = {
      "speed-conversion": "22",
      model: "168=22t+t^2",
      "zero-form": "t² + 22t − 168 = 0",
      factorization: "(t - 6)(t + 28) = 0",
      "negative-time": "-28",
      "positive-time": "6",
      "feasible-time": "6",
      reason: "Time cannot be negative.",
    };
    const independent = {
      "speed-conversion": "66",
      model: "355=66t+t^2",
      "zero-form": "t^2+66t-355=0",
      factorization: "(t - 5)(t + 71) = 0",
      "negative-time": "-71",
      "positive-time": "5",
      "feasible-time": "5",
      reason: "Time cannot be negative.",
    };
    for (const [mode, answers] of [
      ["guided", guided],
      ["independent", independent],
    ] as const) {
      const result = grade(3, mode, answers);
      const expectedPoints = Object.keys(answers).length;
      expect(result.maxScore).toBe(expectedPoints);
      expect(result.score).toBe(expectedPoints);
      const incorrect = grade(3, mode, { ...answers, factorization: "(t - 5)(t + 28) = 0" });
      expect(incorrect.score).toBe(expectedPoints - 1);
      expect(
        incorrect.submissionData.parts.find(({ partId }) => partId === "factorization")?.isCorrect,
      ).toBe(false);
    }
  });

  it("accepts a factored equation in either factor order and requires factored form", () => {
    for (const factorization of ["4(x+2)(x-1)=0", "4(x-1)(x+2)=0"]) {
      const result = grade(4, "independent", { factorization });
      expect(
        result.submissionData.parts.find(({ partId }) => partId === "factorization")?.isCorrect,
      ).toBe(true);
    }
    const result = grade(4, "independent", { factorization: "4x^2+4x-8=0" });
    expect(
      result.submissionData.parts.find(({ partId }) => partId === "factorization")?.isCorrect,
    ).toBe(false);
  });

  it.each(["guided", "independent"] as const)(
    "grades the private rubric for every %s example",
    (mode) => {
      for (const example of lesson14Examples) {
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
      }
    },
  );

  it.each(["guided", "independent"] as const)(
    "rejects one wrong private answer in every %s example",
    (mode) => {
      for (const example of lesson14Examples) {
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

it.each(["guided", "independent"] as const)(
  "requires zero on the right for all Lesson 1.4 %s factoring questions",
  (mode) => {
    for (const { number, [mode]: exercise } of lesson14Examples) {
      const field = exercise.fields.find((item) => item.id === "zero-form")!;
      const forms = Array.isArray(field.answer) ? field.answer : [String(field.answer)];
      const correct = (answer: string) =>
        grade(number, mode, { "zero-form": answer }).submissionData.parts.find(
          (p) => p.partId === "zero-form",
        )?.isCorrect;
      for (const form of forms) {
        expect.soft(correct(form), form).toBe(true);
        expect.soft(correct("0=" + form.split("=")[0]), form).toBe(false);
      }
    }
  },
);
