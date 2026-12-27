import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson22Examples } from "@/curriculum/im3/lesson-2-2-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { fitPolynomialRegression } from "@/lib/activities/polynomial-regression";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

describe("Lesson 2.2 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each required %s response", (mode) => {
    for (const example of lesson22Examples) {
      const task = example[mode];
      const activity = {
        id: `lesson-2-2-${example.number}-${mode}`,
        stableActivityId: `math.im3.lesson.2.2.example-${example.number}.${mode}`,
        componentKey: LESSON11_COMPONENT,
        props: {},
      };
      const answers = Object.fromEntries(
        task.fields.map(({ id, answer }) => [
          id,
          Array.isArray(answer)
            ? answer[0]
            : typeof answer === "object"
              ? "value" in answer
                ? answer.value
                : answer.polynomial
              : answer,
        ]),
      );
      if (task.regression) {
        const fit = fitPolynomialRegression(task.regression.points, 4)!;
        answers.forecast = fit.evaluate(task.regression.forecastX);
        if ("coefficient-4" in answers) {
          for (const [power, coefficient] of fit.coefficients.entries()) {
            answers[`coefficient-${power}`] = Number(coefficient.toFixed(3));
          }
        }
      }
      const responses = { ...answers, plot: task.graph!.expectedPoints };
      const grade = (data: Record<string, unknown>) =>
        gradeServerOwnedSubmission(
          activity,
          buildPracticeSubmissionEnvelope({
            activityId: activity.id,
            mode: mode === "guided" ? "guided_practice" : "independent_practice",
            answers: data,
          }),
        );
      const correct = grade(responses);
      expect(correct.score, `Example ${example.number}`).toBe(correct.maxScore);
      expect(correct.maxScore).toBe(task.fields.length + 1);
      const wrong = grade({ ...responses, plot: [{ x: 5, y: 5 }] });
      expect(wrong.submissionData.parts.find(({ partId }) => partId === "plot")?.isCorrect).toBe(
        false,
      );
    }
  });

  it("exposes the observations but keeps predictions and answers private", () => {
    const task = lesson22Examples[3].guided;
    const props = publicLesson11Practice(task);
    expect(props.regression?.points).toEqual(task.regression?.points);
    expect(props.regression?.forecastX).toBe(9);
    expect(JSON.stringify(props)).not.toMatch(
      /"(answer|expectedPoints|coefficients|rSquared)"\s*:/,
    );
  });
});
