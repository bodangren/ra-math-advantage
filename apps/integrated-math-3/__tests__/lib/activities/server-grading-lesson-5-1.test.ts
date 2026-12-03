import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson51Examples } from "@/curriculum/lesson-5-1-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson51Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-5-1-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.5.1.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...(lesson51Examples[number - 1][mode].graph?.expectedPoints
          ? { plot: lesson51Examples[number - 1][mode].graph?.expectedPoints }
          : {}),
        ...answers,
      },
    }),
  );
}

describe("Lesson 5.1 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each required %s response", (mode) => {
    for (const example of lesson51Examples) {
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

  it("grades equivalent model notation and both piecewise endpoints", () => {
    const model = grade(4, "guided", {
      ...responses(4, "guided"),
      model: "S(t)=40(1+0.20)^t",
    });
    expect(model.submissionData.parts.find(({ partId }) => partId === "model")?.isCorrect).toBe(
      true,
    );
    const branches = responses(8, "independent");
    const result = grade(8, "independent", {
      ...branches,
      "exp-rule": "-(1/2)^x",
      "exp-domain": "x<=-1",
      "line-domain": "[-1,inf)",
    });
    const parts = new Map(
      result.submissionData.parts.map(({ partId, isCorrect }) => [partId, isCorrect]),
    );
    expect(parts.get("exp-rule")).toBe(false);
    expect(parts.get("exp-domain")).toBe(false);
    expect(parts.get("line-domain")).toBe(true);
    expect(parts.get("plot")).toBe(true);
  });
});
