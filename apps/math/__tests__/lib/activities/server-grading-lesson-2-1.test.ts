import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson21Examples } from "@/curriculum/im3/lesson-2-1-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

describe("Lesson 2.1 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each %s stage", (mode) => {
    for (const example of lesson21Examples) {
      const task = example[mode];
      const activity = {
        id: `lesson-2-1-${example.number}-${mode}`,
        stableActivityId: `math.im3.lesson.2.1.example-${example.number}.${mode}`,
        componentKey: LESSON11_COMPONENT,
        props: {},
      };
      const answers = Object.fromEntries(
        task.fields.map(({ id, answer }) => [id, Array.isArray(answer) ? answer[0] : answer]),
      );
      if (task.quadraticTable) {
        const { a, b, c } = task.quadraticTable;
        const inputs = [-2, -1, 0, 1, 2];
        const outputs = inputs.map((x) => a * x * x + b * x + c);
        Object.assign(answers, {
          offsets: [1, 2],
          inputs,
          table: outputs,
          plot: inputs.map((x, index) => ({ x, y: outputs[index] })),
        });
      } else if (task.graph?.expectedPoints) {
        Object.assign(answers, { plot: task.graph.expectedPoints });
      }
      const grade = (responses: Record<string, unknown>) =>
        gradeServerOwnedSubmission(
          activity,
          buildPracticeSubmissionEnvelope({
            activityId: activity.id,
            mode: mode === "guided" ? "guided_practice" : "independent_practice",
            answers: responses,
          }),
        );
      const result = grade(answers);
      expect(result.score, `Example ${example.number}`).toBe(result.maxScore);
      if (task.graph?.expectedPoints || task.quadraticTable) {
        const wrong = grade({ ...answers, plot: [{ x: 5, y: 5 }] });
        expect(wrong.submissionData.parts.find(({ partId }) => partId === "plot")?.isCorrect).toBe(
          false,
        );
      }
    }
  });

  it("does not expose the number or location of graph-reading answers", () => {
    const plot = publicLesson11Practice(lesson21Examples[4].independent);
    expect(plot.plot).toBe(true);
    expect(plot.graph?.freePlot).toBe(true);
    expect(plot.pointCount).toBeUndefined();
    expect(JSON.stringify(plot)).not.toMatch(/"(answer|expectedPoints)"\s*:/);
  });
});
