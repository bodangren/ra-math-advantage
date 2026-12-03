import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { describe, expect, it } from "vitest";
import { lesson95Examples } from "@/curriculum/lesson-9-5-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

describe("Lesson 9-5 asymptotes and branches", () => {
  it.each(["guided", "independent"] as const)(
    "scores %s asymptotes and branch points separately",
    (mode) => {
      for (const example of lesson95Examples) {
        const practice = example[mode];
        const { graph } = practice;
        expect(graph?.trigBranches).toBeDefined();
        expect(graph?.expectedPoints?.length).toBe(graph?.trigBranches?.kind === "tangent" ? 3 : 2);
        const id = `lesson-9-5-${example.number}-${mode}`;
        const fields = practice.fields.filter(({ reviewText }) => !reviewText);
        const answers: Record<string, unknown> = Object.fromEntries(
          practice.fields.map(({ id, answer, reviewText }) => [
            id,
            reviewText
              ? "The right-triangle ratio relates the height and distance."
              : Array.isArray(answer)
                ? answer[0]
                : answer,
          ]),
        );
        answers.plot = graph?.expectedPoints;
        function grade(response: Record<string, unknown>) {
          return gradeServerOwnedSubmission(
            {
              id,
              stableActivityId: `math.im3.lesson.9.5.example-${example.number}.${mode}`,
              componentKey: LESSON11_COMPONENT,
              props: {},
            },
            buildPracticeSubmissionEnvelope({
              activityId: id,
              mode: mode === "guided" ? "guided_practice" : "independent_practice",
              answers: response,
            }),
          );
        }

        expect(grade(answers).score).toBe(fields.length + 1);
        const pole = graph?.trigBranches?.poleFieldIds[0];
        if (!pole) throw new Error("Missing asymptote response.");
        expect(grade({ ...answers, [pole]: "99999" }).score).toBe(fields.length);
        expect(grade({ ...answers, plot: [] }).score).toBe(fields.length);
        expect(publicLesson11Practice(practice).graph).not.toHaveProperty("expectedPoints");
      }
    },
  );
});
