import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson33Examples } from "@/curriculum/im3/lesson-3-3-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson33Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-3-3-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.3.3.example-${number}.${mode}`,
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

describe("Lesson 3.3 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each required %s response", (mode) => {
    for (const example of lesson33Examples) {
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

  it("requires the products, terms that cancel, and proof reason", () => {
    const guided = responses(1, "guided");
    expect(
      grade(1, "guided", { ...guided, "reason-difference": "distributive property" }).score,
    ).toBe(9);
    const independent = responses(1, "independent");
    const reordered = grade(1, "independent", { ...independent, "terms-from-x": "y²x+x³−yx²" });
    expect(reordered.score).toBe(6);
    expect(grade(1, "independent", { ...independent, "terms-from-x": "x³+y³" }).score).toBe(5);
  });
});
