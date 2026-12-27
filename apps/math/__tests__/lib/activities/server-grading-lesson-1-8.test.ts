import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson18Examples } from "@/curriculum/im3/lesson-1-8-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

describe("Lesson 1.8 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each required %s response", (mode) => {
    for (const example of lesson18Examples) {
      const practice = example[mode];
      const activity = {
        id: `lesson-1-8-${example.number}-${mode}`,
        stableActivityId: `math.im3.lesson.1.8.example-${example.number}.${mode}`,
        componentKey: LESSON11_COMPONENT,
        props: {},
      };
      const answers = Object.fromEntries(
        practice.fields.map(({ id, answer }) => [id, Array.isArray(answer) ? answer[0] : answer]),
      );
      const points = practice.graph?.expectedPoints;
      const responses = { ...answers, ...(points ? { plot: [...points].reverse() } : {}) };
      const grade = (data: Record<string, unknown>) =>
        gradeServerOwnedSubmission(
          activity,
          buildPracticeSubmissionEnvelope({
            activityId: activity.id,
            mode: mode === "guided" ? "guided_practice" : "independent_practice",
            answers: data,
          }),
        );
      const result = grade(responses);
      const expected = practice.fields.length + (points ? 1 : 0);
      expect(result.maxScore).toBe(expected);
      expect(result.score, `Example ${example.number}`).toBe(result.maxScore);
      if (example.number === 1) {
        const expression = mode === "guided" ? "y² - 2 + y" : "y² + 2 - 3*y";
        for (const equation of [`${expression}=0`, `0=${expression}`]) {
          expect(grade({ ...responses, "zero-form": equation }).score).toBe(result.maxScore);
        }
        expect(
          grade({ ...responses, "zero-form": expression.replaceAll("y", "x") + "=0" }).score,
        ).toBe(expected - 1);
      }
      const wrongPart = points ? "plot" : practice.fields[0].id;
      const incorrect = grade({
        ...responses,
        [wrongPart]: points ? [{ x: 99, y: 99 }] : "not equivalent",
      });
      expect(
        incorrect.submissionData.parts.find(({ partId }) => partId === wrongPart)?.isCorrect,
      ).toBe(false);
    }
  });

  it("keeps the graph solutions and learner-built curves private until entry", () => {
    for (const number of [3, 4, 5, 7]) {
      for (const mode of ["guided", "independent"] as const) {
        const activity = publicLesson11Practice(lesson18Examples[number - 1][mode]);
        expect(activity.plot).toBe(true);
        expect(activity.graph?.functions?.length ?? 0).toBe(number === 4 ? 1 : 0);
        expect(JSON.stringify(activity)).not.toMatch(/"(answer|expectedPoints)"\s*:/);
      }
    }
  });
});
