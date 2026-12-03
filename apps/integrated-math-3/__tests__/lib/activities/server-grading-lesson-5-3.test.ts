import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson53Examples } from "@/curriculum/lesson-5-3-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson53Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-5-3-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.5.3.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...(lesson53Examples[number - 1][mode].graph?.expectedPoints
          ? { plot: lesson53Examples[number - 1][mode].graph?.expectedPoints }
          : {}),
        ...answers,
      },
    }),
  );
}

describe("Lesson 5.3 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each required %s response", (mode) => {
    for (const example of lesson53Examples) {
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

  it("requires correctly rounded natural-exponential evaluations and a plotted crossing", () => {
    const result = grade(2, "independent", {
      ...responses(2, "independent"),
      "independent-y-neg7": 1.9999,
      "independent-secant": -0.233,
    });
    const parts = new Map(
      result.submissionData.parts.map(({ partId, isCorrect }) => [partId, isCorrect]),
    );
    expect(parts.get("independent-y-neg7")).toBe(false);
    expect(parts.get("independent-secant")).toBe(true);
    expect(parts.get("plot")).toBe(true);
    const crossing = grade(4, "independent", {
      ...responses(4, "independent"),
      "target-rule": "-5.5",
      "exponential-rule": "(2/3)*exp(x+1)-6",
    });
    expect(crossing.score).toBe(crossing.maxScore);
  });
});
