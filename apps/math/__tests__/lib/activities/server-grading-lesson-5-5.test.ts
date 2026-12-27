import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson55Examples } from "@/curriculum/im3/lesson-5-5-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson55Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-5-5-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.5.5.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...(lesson55Examples[number - 1][mode].graph?.expectedPoints
          ? { plot: lesson55Examples[number - 1][mode].graph?.expectedPoints }
          : {}),
        ...answers,
      },
    }),
  );
}

describe("Lesson 5.5 server grading", () => {
  it.each(["guided", "independent"] as const)("grades both complete %s activities", (mode) => {
    for (const example of lesson55Examples) {
      const practice = example[mode];
      const choice = practice.familyRegression?.expectedFamily;
      const correct = grade(example.number, mode, {
        ...responses(example.number, mode),
        ...(choice ? { "model-family": choice } : {}),
      });
      expect(correct.score).toBe(correct.maxScore);
      expect(correct.maxScore).toBe(practice.fields.length + 1 + Number(Boolean(choice)));
      expect(publicLesson11Practice(practice).familyRegression?.families).toEqual(
        practice.familyRegression?.families,
      );
      expect(publicLesson11Practice(practice).familyRegression ?? {}).not.toHaveProperty(
        "expectedFamily",
      );
    }
  });

  it.each(["guided", "independent"] as const)("grades an incorrect visual model in %s", (mode) => {
    const result = grade(1, mode, { ...responses(1, mode), family: "exponential" });
    expect(result.submissionData.parts.find(({ partId }) => partId === "family")?.isCorrect).toBe(
      false,
    );
    expect(result.maxScore).toBe(3);
    expect(result.score).toBe(2);
  });

  it("requires the Word scatter coordinates, including the two negative fractional inputs", () => {
    const mode = "guided";
    const points = lesson55Examples[0][mode].graph!.expectedPoints!;
    expect(points).toContainEqual({ x: -1.4, y: 0.9 });
    expect(points).toContainEqual({ x: -2.8, y: -0.4 });
    const result = grade(1, mode, {
      ...responses(1, mode),
      plot: points.map(({ x, y }) => ({ x: x === -1.4 ? -1 : x, y })),
    });
    expect(result.submissionData.parts.find(({ partId }) => partId === "plot")?.isCorrect).toBe(
      false,
    );
  });

  it("requires the selected model and all 11 distinct marks", () => {
    const practice = lesson55Examples[1].independent;
    const points = practice.graph!.expectedPoints!;
    expect(points).toHaveLength(11);
    expect(practice.familyRegression?.repeatPoint).toEqual({ x: 5, y: 77 });
    const result = grade(2, "independent", {
      ...responses(2, "independent"),
      "model-family": "exponential",
    });
    expect(
      result.submissionData.parts.find(({ partId }) => partId === "model-family")?.isCorrect,
    ).toBe(false);
    expect(result.submissionData.parts.find(({ partId }) => partId === "plot")?.isCorrect).toBe(
      true,
    );
  });
});
