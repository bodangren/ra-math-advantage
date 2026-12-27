import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson25Examples } from "@/curriculum/im3/lesson-2-5-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson25Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-2-5-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.2.5.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers,
    }),
  );
}

describe("Lesson 2.5 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each required %s response", (mode) => {
    for (const example of lesson25Examples) {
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

  it("grades a reordered model and distinguishes exact and rounded probabilities", () => {
    const answers = responses(2, "independent");
    const correct = grade(2, "independent", { ...answers, "model-base": "n+m" });
    expect(correct.score).toBe(8);
    expect(correct.maxScore).toBe(8);
    const wrong = grade(2, "independent", {
      ...answers,
      fraction: "28/256",
      "exact-percent": "11",
    });
    expect(wrong.score).toBe(6);
    expect(
      wrong.submissionData.parts.filter(({ isCorrect }) => !isCorrect).map(({ partId }) => partId),
    ).toEqual(["fraction", "exact-percent"]);
  });
});
