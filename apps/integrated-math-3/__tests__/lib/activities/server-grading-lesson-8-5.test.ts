import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { describe, expect, it } from "vitest";
import { lesson85Examples } from "@/curriculum/lesson-8-5-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function grade(number: number, mode: Mode, answers: Record<string, unknown>) {
  const id = `lesson-8-5-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id,
      stableActivityId: `math.im3.lesson.8.5.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId: id,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers,
    }),
  );
}

describe("Lesson 8.5 interval estimates", () => {
  it.each(["guided", "independent"] as const)("grades each %s example", (mode) => {
    for (const example of lesson85Examples) {
      const practice = example[mode];
      const answers = Object.fromEntries(
        practice.fields.map(({ id, answer }) => [id, Array.isArray(answer) ? answer[0] : answer]),
      );
      const result = grade(example.number, mode, answers);
      expect(result.score, `Example ${example.number}`).toBe(practice.fields.length);
      expect(
        grade(example.number, mode, { ...answers, [practice.fields[0].id]: "99999" }).score,
      ).toBe(practice.fields.length - 1);

      const publicProps = publicLesson11Practice(practice);
      expect(JSON.stringify(publicProps)).not.toContain('"answer"');
    }
  });

  it("checks the reported margin and the validity condition separately", () => {
    const practice = lesson85Examples[3].independent;
    const answers = Object.fromEntries(practice.fields.map(({ id, answer }) => [id, answer]));
    const invalidClaim = grade(4, "independent", {
      ...answers,
      "independent-10-large-count": "Yes. Both n p-hat and n q-hat are at least 5.",
    });
    expect(invalidClaim.score).toBe(practice.fields.length - 1);
    expect(
      invalidClaim.submissionData.parts.find(({ partId }) => partId === "independent-10-nqhat")
        ?.isCorrect,
    ).toBe(true);
  });
});
