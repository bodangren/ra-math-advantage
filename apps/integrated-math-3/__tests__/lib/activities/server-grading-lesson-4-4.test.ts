import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson44Examples } from "@/curriculum/lesson-4-4-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson44Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-4-4-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.4.4.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...(lesson44Examples[number - 1][mode].graph?.expectedPoints
          ? { plot: lesson44Examples[number - 1][mode].graph?.expectedPoints }
          : {}),
        ...answers,
      },
    }),
  );
}

describe("Lesson 4.4 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each required %s response", (mode) => {
    for (const example of lesson44Examples) {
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

  it("accepts a coherent test point within the domain and distinguishes strict inequalities", () => {
    const data = { "test-x": -3, "test-y": 0, "test-value": 0, "test-satisfies": "true" };
    const inclusive = grade(4, "guided", { ...responses(4, "guided"), ...data });
    expect(inclusive.score).toBe(inclusive.maxScore);
    const strict = grade(4, "independent", {
      ...responses(4, "independent"),
      "test-x": -7,
      "test-y": -5,
      "test-value": -5,
      "test-satisfies": "true",
    });
    expect(strict.maxScore).toBe(9);
    expect(strict.score).toBe(8);
    expect(
      strict.submissionData.parts.find(({ partId }) => partId === "test-satisfies")?.isCorrect,
    ).toBe(false);
    const outOfDomain = grade(4, "independent", {
      ...responses(4, "independent"),
      "test-x": -8,
    });
    expect(
      outOfDomain.submissionData.parts.find(({ partId }) => partId === "test-x")?.isCorrect,
    ).toBe(false);
  });

  it("requires the actual transformed radical and its plot points", () => {
    const result = grade(5, "guided", {
      ...responses(5, "guided"),
      curve: "cbrt(x-2)+3",
      plot: [
        { x: 1, y: 2 },
        { x: 2, y: 3 },
        { x: 3, y: 4 },
      ],
    });
    expect(result.maxScore).toBe(9);
    expect(result.score).toBe(7);
  });
});
