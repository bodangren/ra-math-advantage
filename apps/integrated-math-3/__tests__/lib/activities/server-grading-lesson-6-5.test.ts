import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson65Examples } from "@/curriculum/lesson-6-5-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson65Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-6-5-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.6.5.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...(lesson65Examples[number - 1][mode].graph?.expectedPoints
          ? { plot: lesson65Examples[number - 1][mode].graph?.expectedPoints }
          : {}),
        ...answers,
      },
    }),
  );
}

describe("Lesson 6.5 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each complete %s activity", (mode) => {
    for (const example of lesson65Examples) {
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

  it("distinguishes strict growth comparison, rate units, and loss from retention", () => {
    for (const [number, mode, part, answer] of [
      [1, "guided", "guided-comparison-direction", "t<16.4325"],
      [1, "independent", "independent-7a-k", "0.071089536"],
      [2, "independent", "independent-6c-time", "t=8"],
      [3, "guided", "guided-4a-remaining", "0.95"],
    ] as const) {
      const result = grade(number, mode, { ...responses(number, mode), [part]: answer });
      expect(result.submissionData.parts.find(({ partId }) => partId === part)?.isCorrect).toBe(
        false,
      );
    }
  });
});
