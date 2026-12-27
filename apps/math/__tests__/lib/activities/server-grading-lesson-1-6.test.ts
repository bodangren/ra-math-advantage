import { describe, expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { lesson16Examples } from "@/curriculum/im3/lesson-1-6-revised";
import { LESSON11_COMPONENT } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

function grade(example: number, mode: "guided" | "independent", answers: Record<string, unknown>) {
  const activity = {
    id: `lesson-1-6-${example}-${mode}`,
    stableActivityId: `math.im3.lesson.1.6.example-${example}.${mode}`,
    componentKey: LESSON11_COMPONENT,
    props: {},
  };
  return gradeServerOwnedSubmission(
    activity,
    buildPracticeSubmissionEnvelope({
      activityId: activity.id,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers,
    }),
  );
}

function correctAnswers(example: number, mode: "guided" | "independent") {
  const practice = lesson16Examples.find((candidate) => candidate.number === example)![mode];
  return Object.fromEntries(
    practice.fields.map(({ id, answer }) => [id, Array.isArray(answer) ? answer[0] : answer]),
  );
}

describe("Lesson 1.6 server grading", () => {
  it.each(["guided", "independent"] as const)("grades each required %s response", (mode) => {
    for (const example of lesson16Examples) {
      const fields = example[mode].fields;
      const answers = Object.fromEntries(
        fields.map(({ id, answer }) => [id, Array.isArray(answer) ? answer[0] : answer]),
      );
      const result = grade(example.number, mode, answers);
      expect(result.maxScore).toBe(fields.length);
      expect(result.score).toBe(fields.length);
      expect(
        grade(example.number, mode, { ...answers, [fields[0].id]: "not equivalent" }).score,
      ).toBe(fields.length - 1);
    }
  });

  it("checks exact irrational root components", () => {
    const answers = correctAnswers(2, "guided");
    expect(grade(2, "guided", answers).score).toBe(lesson16Examples[1].guided.fields.length);
    expect(grade(2, "guided", { ...answers, "root-1": 2 }).score).toBe(
      lesson16Examples[1].guided.fields.length - 1,
    );
  });

  it("checks both signs in an exact nonreal conjugate pair", () => {
    const answers = correctAnswers(3, "independent");
    expect(grade(3, "independent", answers).score).toBe(
      lesson16Examples[2].independent.fields.length,
    );
    expect(grade(3, "independent", { ...answers, "negative-imaginary-root": 1 }).score).toBe(
      lesson16Examples[2].independent.fields.length - 1,
    );
  });

  it("grades discriminant classification as a separate required response", () => {
    const answers = correctAnswers(4, "guided");
    expect(grade(4, "guided", answers).score).toBe(lesson16Examples[3].guided.fields.length);
    expect(grade(4, "guided", { ...answers, "negative-type": "two-irrational-real" }).score).toBe(
      lesson16Examples[3].guided.fields.length - 1,
    );
  });

  it("rejects a submission mode that does not match the activity ID", () => {
    const activity = {
      id: "lesson-1-6-2-guided",
      stableActivityId: "math.im3.lesson.1.6.example-2.guided",
      componentKey: LESSON11_COMPONENT,
      props: {},
    };
    expect(() =>
      gradeServerOwnedSubmission(
        activity,
        buildPracticeSubmissionEnvelope({
          activityId: activity.id,
          mode: "independent_practice",
          answers: correctAnswers(2, "guided"),
        }),
      ),
    ).toThrow("Invalid lesson practice submission");
  });
});
