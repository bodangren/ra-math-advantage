import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson31Examples } from "@/curriculum/im3/lesson-3-1-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson31Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-3-1-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.3.1.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: { plot: lesson31Examples[number - 1][mode].graph?.expectedPoints, ...answers },
    }),
  );
}

describe("Lesson 3.1 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each required %s response", (mode) => {
    for (const example of lesson31Examples) {
      const answers = responses(example.number, mode);
      const correct = grade(example.number, mode, answers);
      expect(correct.maxScore).toBe(example[mode].fields.length + 1);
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

  it("grades all graph crossings as a required product", () => {
    const guided = responses(1, "guided");
    expect(grade(1, "guided", { ...guided, plot: [{ x: -2.64, y: 0 }] }).score).toBe(5);
    const independent = responses(2, "independent");
    expect(grade(2, "independent", { ...independent, plot: [{ x: 5, y: 0 }] }).score).toBe(5);
    expect(grade(2, "independent", independent).score).toBe(6);
  });

  it("accepts the same function forms in the graph and server grader", () => {
    const guided = responses(1, "guided");
    expect(grade(1, "guided", { ...guided, "related-function": "f(x)=0.5x⁴-4x²-x+1" }).score).toBe(
      6,
    );
    expect(grade(1, "guided", { ...guided, "related-function": "(1/2)x^4-4x^2-x+1=0" }).score).toBe(
      6,
    );
    expect(grade(1, "guided", { ...guided, "related-function": "0.5x^4-4x^2-x+1=1" }).score).toBe(
      5,
    );
  });
});
