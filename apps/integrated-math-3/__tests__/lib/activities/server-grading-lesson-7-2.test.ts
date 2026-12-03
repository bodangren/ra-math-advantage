import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson72Examples } from "@/curriculum/lesson-7-2-revised";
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
});
