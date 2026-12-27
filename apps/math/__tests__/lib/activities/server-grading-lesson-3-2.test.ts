import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson32Examples } from "@/curriculum/im3/lesson-3-2-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson32Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-3-2-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.3.2.example-${number}.${mode}`,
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

describe("Lesson 3.2 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each required %s response", (mode) => {
    for (const example of lesson32Examples) {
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

  it("requires the requested factors and full algebraic roots", () => {
    const factors = responses(2, "independent");
    const reordered = grade(2, "independent", { ...factors, "common-trinomial": "g−3h+6f" });
    expect(reordered.score).toBe(5);
    const partial = grade(2, "independent", { ...factors, "difference-linear": "x^2-y^2" });
    expect(partial.score).toBe(4);
    const missingComplex = { ...responses(5, "guided"), "nonreal-imaginary": "" };
    const model = grade(5, "guided", missingComplex);
    expect(model.maxScore).toBe(10);
    expect(model.score).toBe(9);
  });

  it("requires both sides of the volume equation", () => {
    const correct = responses(5, "independent");
    const alternate = grade(5, "independent", {
      ...correct,
      "volume-equation": "973L³/1000=7,784",
    });
    expect(alternate.score).toBe(9);
    expect(grade(5, "independent", { ...correct, "volume-equation": "0.973L^3" }).score).toBe(8);
  });
});
