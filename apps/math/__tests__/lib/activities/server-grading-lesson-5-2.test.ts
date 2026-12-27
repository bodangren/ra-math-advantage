import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson52Examples } from "@/curriculum/im3/lesson-5-2-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson52Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-5-2-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.5.2.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...(lesson52Examples[number - 1][mode].graph?.expectedPoints
          ? { plot: lesson52Examples[number - 1][mode].graph?.expectedPoints }
          : {}),
        ...answers,
      },
    }),
  );
}

describe("Lesson 5.2 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each required %s response", (mode) => {
    for (const example of lesson52Examples) {
      const answers = responses(example.number, mode);
      const correct = grade(example.number, mode, answers);
      expect(correct.maxScore).toBe(
        example[mode].fields.length + Number(Boolean(example[mode].graph?.expectedPoints)),
      );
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

  it("checks contextual interpretation and interval direction separately from the plotted intersection", () => {
    const population = grade(2, "guided", {
      ...responses(2, "guided"),
      "nearest-year": "2024",
      "whole-year": "2023",
    });
    const results = new Map(
      population.submissionData.parts.map(({ partId, isCorrect }) => [partId, isCorrect]),
    );
    expect(results.get("nearest-year")).toBe(false);
    expect(results.get("whole-year")).toBe(false);
    expect(results.get("plot")).toBe(true);
    const negative = grade(4, "guided", { ...responses(4, "guided"), "guided-solution": "x>1" });
    expect(
      negative.submissionData.parts.find(({ partId }) => partId === "guided-solution")?.isCorrect,
    ).toBe(false);
  });
});
