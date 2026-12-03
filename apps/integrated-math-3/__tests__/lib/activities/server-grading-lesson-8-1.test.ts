import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { describe, expect, it } from "vitest";
import { lesson81Examples } from "@/curriculum/lesson-8-1-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function grade(number: number, mode: Mode, answers: Record<string, unknown>) {
  const activityId = `lesson-8-1-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.8.1.example-${number}.${mode}`,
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

describe("Lesson 8.1 server grading", () => {
  it.each(["guided", "independent"] as const)(
    "grades the closed responses and preserves the %s drafts",
    (mode) => {
      for (const example of lesson81Examples) {
        const practice = example[mode];
        const sampleDraft = "Would you attend this event?\nYes, no, or not sure.";
        const answers = Object.fromEntries(
          practice.fields.map(({ id, answer, reviewText }) => [
            id,
            reviewText ? sampleDraft : answer,
          ]),
        );
        const autoFields = practice.fields.filter(({ reviewText }) => !reviewText);
        const result = grade(example.number, mode, answers);
        expect(result.maxScore, `Example ${example.number}`).toBe(autoFields.length);
        expect(result.score, `Example ${example.number}`).toBe(result.maxScore);

        const field = autoFields.find(({ options }) => options && options.length > 1);
        if (!field) throw new Error("Expected a closed response.");
        const wrong = field.options?.find((option) => option !== field.answer);
        const alternate = grade(example.number, mode, { ...answers, [field.id]: wrong });
        expect(alternate.score).toBe(autoFields.length - 1);

        const publicFields = publicLesson11Practice(practice).fields ?? [];
        expect(publicFields.length).toBe(practice.fields.length);
        expect(publicFields.every((entry) => !Object.hasOwn(entry, "answer"))).toBe(true);
        for (const { id } of practice.fields.filter(({ reviewText }) => reviewText)) {
          expect(result.submissionData.answers[id]).toBe(sampleDraft);
          expect(result.submissionData.parts.some((part) => part.partId === id)).toBe(false);
          expect(() => grade(example.number, mode, { ...answers, [id]: " " })).toThrow(
            "Invalid written practice response",
          );
        }
      }
    },
  );
});
