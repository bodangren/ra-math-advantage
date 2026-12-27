import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson42Examples } from "@/curriculum/im3/lesson-4-2-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson42Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-4-2-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.4.2.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...(lesson42Examples[number - 1][mode].graph?.expectedPoints
          ? { plot: lesson42Examples[number - 1][mode].graph?.expectedPoints }
          : {}),
        ...answers,
      },
    }),
  );
}

describe("Lesson 4.2 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each required %s response", (mode) => {
    for (const example of lesson42Examples) {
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

  it("enforces polygon vertex order and the selected inverse branch", () => {
    const polygon = lesson42Examples[0].independent.graph?.expectedPoints ?? [];
    const scrambled = [polygon[1], polygon[0], ...polygon.slice(2)];
    const ordered = responses(1, "independent");
    const wrongOrder = grade(1, "independent", { ...ordered, plot: scrambled });
    expect(wrongOrder.submissionData.parts.find(({ partId }) => partId === "plot")?.isCorrect).toBe(
      false,
    );
    const correct = responses(3, "independent");
    const alternate = grade(3, "independent", {
      ...correct,
      "inverse-function": "−(√(x−4))",
      "original-domain": "(-∞,+0]",
    });
    expect(alternate.score).toBe(alternate.maxScore);
    const reversed = grade(3, "independent", {
      ...correct,
      "original-domain": "0 ≥ x",
      "inverse-domain": "4 ≤ x",
    });
    expect(reversed.score).toBe(7);
    const wrong = grade(3, "independent", {
      ...correct,
      "original-domain": "0 > x",
      "inverse-domain": "4 ≥ x",
    });
    expect(wrong.score).toBe(5);
    const wrongBranch = grade(3, "independent", { ...correct, "inverse-function": "sqrt(x-4)" });
    expect(
      wrongBranch.submissionData.parts.find(({ partId }) => partId === "inverse-function")
        ?.isCorrect,
    ).toBe(false);
  });
});
