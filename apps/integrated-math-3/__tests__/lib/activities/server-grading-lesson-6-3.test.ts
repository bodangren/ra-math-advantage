import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson63Examples } from "@/curriculum/lesson-6-3-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson63Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-6-3-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.6.3.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...(lesson63Examples[number - 1][mode].graph?.expectedPoints
          ? { plot: lesson63Examples[number - 1][mode].graph?.expectedPoints }
          : {}),
        ...answers,
      },
    }),
  );
}

describe("Lesson 6.3 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each complete %s activity", (mode) => {
    for (const example of lesson63Examples) {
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

  it("grades all three log intersections using their rounded coordinates", () => {
    for (const [number, mode] of [
      [2, "independent"],
      [6, "guided"],
      [6, "independent"],
    ] as const) {
      const example = lesson63Examples[number - 1];
      expect(example[mode].graph?.expectedPoints).toHaveLength(1);
      const result = grade(number, mode, { ...responses(number, mode), plot: [] });
      expect(result.submissionData.parts.find(({ partId }) => partId === "plot")?.isCorrect).toBe(
        false,
      );
    }
  });

  it("distinguishes the legal inequality directions after division", () => {
    const correct = grade(4, "independent", responses(4, "independent"));
    expect(correct.score).toBe(correct.maxScore);
    const wrong = grade(4, "independent", {
      ...responses(4, "independent"),
      "independent-32-solution": "n>-0.9950",
    });
    expect(
      wrong.submissionData.parts.find(({ partId }) => partId === "independent-32-solution")
        ?.isCorrect,
    ).toBe(false);
  });
});
