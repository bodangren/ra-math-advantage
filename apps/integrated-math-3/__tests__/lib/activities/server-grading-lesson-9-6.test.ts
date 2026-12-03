import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { describe, expect, it } from "vitest";
import { lesson96Examples } from "@/curriculum/lesson-9-6-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

describe("Lesson 9-6 equations from worksheet graphs", () => {
  it.each([
    ["guided", "cos(2x)-3", "cos(x)-3"],
    ["independent", "y=3*sin(x+2*pi)-2", "y=3*sin(x)-3"],
  ] as const)("grades the %s model from the source image", (mode, correct, incorrect) => {
    const practice = lesson96Examples[4][mode];
    const model = practice.trigonometricModel;
    if (!model) throw new Error("Missing the model field.");
    const { fieldId } = model;
    const activityId = `lesson-9-6-example-5-${mode}`;
    const answers = Object.fromEntries(practice.fields.map(({ id, answer }) => [id, answer]));

    function score(value: string) {
      return gradeServerOwnedSubmission(
        {
          id: activityId,
          stableActivityId: `math.im3.lesson.9.6.example-5.${mode}`,
          componentKey: LESSON11_COMPONENT,
          props: {},
        },
        buildPracticeSubmissionEnvelope({
          activityId,
          mode: mode === "guided" ? "guided_practice" : "independent_practice",
          answers: { ...answers, [fieldId]: value },
        }),
      ).score;
    }

    expect(score(correct)).toBe(practice.fields.length);
    expect(score(incorrect)).toBe(practice.fields.length - 1);
    const publicProps = publicLesson11Practice(practice);
    expect(publicProps.prompt).toContain("/im3-lesson-9-6-worksheet-");
    expect(publicProps).not.toHaveProperty("graph");
    expect(JSON.stringify(publicProps)).not.toContain('"answer"');
  });
});
