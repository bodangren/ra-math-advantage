import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson76Examples } from "@/curriculum/lesson-7-6-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function responses(exampleNumber: number, mode: Mode) {
  return Object.fromEntries(
    lesson76Examples[exampleNumber - 1][mode].fields.map(({ id, answer }) => [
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
  const activityId = `lesson-7-6-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.7.6.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers: {
        ...(lesson76Examples[number - 1][mode].graph?.expectedPoints
          ? { plot: lesson76Examples[number - 1][mode].graph?.expectedPoints }
          : {}),
        ...answers,
      },
    }),
  );
}

describe("Lesson 7.6 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each complete %s activity", (mode) => {
    for (const example of lesson76Examples) {
      const practice = example[mode];
      const result = grade(example.number, mode, responses(example.number, mode));
      expect(result.maxScore).toBe(
        practice.fields.length + Number(Boolean(practice.graph?.expectedPoints)),
      );
      expect(result.score, `Example ${example.number}`).toBe(result.maxScore);
      const wrong = grade(example.number, mode, {
        ...responses(example.number, mode),
        [practice.fields[0].id]: "314159",
      });
      expect(
        wrong.submissionData.parts.find(({ partId }) => partId === practice.fields[0].id)
          ?.isCorrect,
      ).toBe(false);
      expect(JSON.stringify(publicLesson11Practice(practice))).not.toContain('"expectedPoints"');
    }
  });

  it("does not award an excluded solution or include an endpoint in a strict inequality", () => {
    for (const [example, mode, part, value] of [
      [2, "guided", "guided-45-result", "{-4,3}"],
      [2, "independent", "independent-9-result", "{-1}"],
      [6, "guided", "guided-21-solution", "(-infinity,-2)U(2,14]"],
      [6, "independent", "independent-24-solution", "(-infinity,-5]U(-2,1)U(2,infinity)"],
      [7, "independent", "independent-26-minimum", "418"],
    ] as const) {
      const result = grade(example, mode, { ...responses(example, mode), [part]: value });
      expect(result.submissionData.parts.find(({ partId }) => partId === part)?.isCorrect).toBe(
        false,
      );
    }
  });
  it("accepts common equivalent rate and mixture equations", () => {
    const mixture = grade(3, "guided", {
      ...responses(3, "guided"),
      "guided-13-equation": "(0.75x+1.2)/(x+8)=0.5",
    });
    const mower = grade(5, "independent", {
      ...responses(5, "independent"),
      "independent-18-rate-equation": "4/13+1/p=1/2",
    });
    expect(mixture.score).toBe(mixture.maxScore);
    expect(mower.score).toBe(mower.maxScore);
  });
});
