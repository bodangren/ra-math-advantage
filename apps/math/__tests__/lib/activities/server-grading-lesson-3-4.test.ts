import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson34Examples } from "@/curriculum/im3/lesson-3-4-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson34Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-3-4-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.3.4.example-${number}.${mode}`,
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

describe("Lesson 3.4 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each required %s response", (mode) => {
    for (const example of lesson34Examples) {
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

  it("requires separate synthetic evaluations and the third product in factor testing", () => {
    const workedValues = responses(2, "independent");
    const correct = grade(2, "independent", workedValues);
    expect(correct.score).toBe(correct.maxScore);
    const swapped = grade(2, "independent", { ...workedValues, "ad-revenue-2022": "20.4" });
    expect(
      swapped.submissionData.parts.find(({ partId }) => partId === "ad-revenue-2022")?.isCorrect,
    ).toBe(false);
    const factor = grade(3, "guided", {
      ...responses(3, "guided"),
      "factor-guided-product-2": "-2",
    });
    expect(
      factor.submissionData.parts.find(({ partId }) => partId === "factor-guided-product-2")
        ?.isCorrect,
    ).toBe(true);
    for (const { guided, independent } of lesson34Examples) {
      for (const practice of [guided, independent]) {
        const labels = practice.fields.map(({ label }) => label);
        expect(new Set(labels).size).toBe(labels.length);
      }
    }
  });
});
