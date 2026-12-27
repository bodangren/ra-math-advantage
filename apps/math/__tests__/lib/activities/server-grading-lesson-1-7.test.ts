import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson17Examples } from "@/curriculum/im3/lesson-1-7-revised";
import { LESSON11_COMPONENT } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function correctAnswers(number: number, mode: Mode) {
  const practice = lesson17Examples.find((example) => example.number === number)![mode];
  return {
    ...Object.fromEntries(
      practice.fields.map(({ id, answer }) => [id, Array.isArray(answer) ? answer[0] : answer]),
    ),
    plot: practice.graph?.expectedPoints,
  };
}

function grade(number: number, mode: Mode, answers: Record<string, unknown>) {
  const id = `lesson-1-7-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id,
      stableActivityId: `math.im3.lesson.1.7.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId: id,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers,
    }),
  );
}

describe("Lesson 1.7 server grading", () => {
  it.each(["guided", "independent"] as const)(
    "requires the graph and every %s response",
    (mode) => {
      for (const { number } of lesson17Examples) {
        const response = correctAnswers(number, mode);
        const correct = grade(number, mode, response);
        expect(correct.maxScore).toBe(lesson17Examples[number - 1][mode].fields.length + 1);
        expect(correct.score).toBe(correct.maxScore);
        const incorrect = grade(number, mode, { ...response, plot: [{ x: 17, y: 17 }] });
        expect(
          incorrect.submissionData.parts.find(({ partId }) => partId === "plot")?.isCorrect,
        ).toBe(false);
      }
    },
  );

  it("accepts different valid student test points on both sides of the same boundary", () => {
    const response = correctAnswers(2, "independent");
    for (const [x, y, value, satisfies] of [
      [1, 5, 3, "false"],
      [3, 2, 3, "true"],
    ] as const) {
      const result = grade(2, "independent", {
        ...response,
        "test-x": x,
        "test-y": y,
        "test-value": value,
        "test-satisfies": satisfies,
      });
      expect(result.score).toBe(result.maxScore);
    }
  });

  it("rejects an on-curve test point and a false evaluation of an off-curve point", () => {
    const response = correctAnswers(2, "independent");
    const onCurve = grade(2, "independent", {
      ...response,
      "test-x": 0,
      "test-y": 0,
      "test-value": 0,
      "test-satisfies": "false",
    });
    expect(onCurve.submissionData.parts.find(({ partId }) => partId === "test-x")?.isCorrect).toBe(
      false,
    );
    const faultyValue = grade(2, "independent", { ...response, "test-value": 5 });
    expect(
      faultyValue.submissionData.parts.find(({ partId }) => partId === "test-value")?.isCorrect,
    ).toBe(false);
  });
});
