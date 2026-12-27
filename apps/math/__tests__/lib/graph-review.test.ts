import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { describe, expect, it } from "vitest";
import { lesson61Examples } from "@/curriculum/im3/lesson-6-1-revised";
import { lesson73Examples } from "@/curriculum/im3/lesson-7-3-revised";
import { lesson92Examples } from "@/curriculum/im3/lesson-9-2-revised";
import { graphChecks, graphSteps } from "@/lib/activities/graph-review";
import { LESSON11_COMPONENT, lesson11NumericInput } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

const cases = {
  "6.1-4": lesson61Examples[3],
  "7.3-2": lesson73Examples[1],
  "7.3-3": lesson73Examples[2],
  "7.3-4": lesson73Examples[3],
  "9.2-1": lesson92Examples[0],
  "9.2-2": lesson92Examples[1],
} as const;

describe("scored steps for the graph review tasks", () => {
  it("alerts teachers to the earlier scale ambiguity before interpreting a length error", () => {
    const check = graphChecks[graphSteps["9.2-2"].adjacent];
    expect(check.teacher).toContain("earlier question");
    expect(check.teacher).toContain("consistent scale");
    expect(check.prompt).toContain("hypotenuse is 15");
  });
  it("covers the exact parts graded by the server, including the plotted points", () => {
    expect(Object.keys(graphSteps).sort()).toEqual(Object.keys(cases).sort());
    for (const [id, example] of Object.entries(cases)) {
      const practice = example.independent;
      const answers: Record<string, unknown> = Object.fromEntries(
        practice.fields.map(({ id, answer }) => [id, Array.isArray(answer) ? answer[0] : answer]),
      );
      if (practice.graph?.expectedPoints) answers.plot = practice.graph.expectedPoints;
      const [lesson, exampleNumber] = id.split("-");
      const result = gradeServerOwnedSubmission(
        {
          id,
          stableActivityId: `math.im3.lesson.${lesson}.example-${exampleNumber}.independent`,
          componentKey: LESSON11_COMPONENT,
          props: {},
        },
        buildPracticeSubmissionEnvelope({ activityId: id, mode: "independent_practice", answers }),
      );
      expect(result.score, id).toBe(result.maxScore);
      expect(Object.keys(graphSteps[id as keyof typeof cases]).sort(), id).toEqual(
        result.submissionData.parts.map(({ partId }) => partId).sort(),
      );
    }
  });

  it("uses distinct checks for errors at different stages of the same task", () => {
    expect(graphSteps["6.1-4"]["independent-44-divide"]).not.toBe(
      graphSteps["6.1-4"]["independent-44-solution"],
    );
    expect(graphSteps["7.3-2"]["independent-8-vertical-asymptote"]).not.toBe(
      graphSteps["7.3-2"]["independent-8-horizontal-asymptote"],
    );
    expect(graphSteps["7.3-3"]["independent-12-domain"]).not.toBe(
      graphSteps["7.3-3"]["independent-12-range"],
    );
    expect(graphSteps["7.3-4"].plot).not.toBe(graphSteps["7.3-4"]["independent-48-left-point"]);
    expect(graphSteps["9.2-1"].adjacent).not.toBe(graphSteps["9.2-1"].cosine);
    expect(graphSteps["9.2-2"].cosecant).not.toBe(graphSteps["9.2-2"].secant);
  });

  it("links each check to a fresh task and gives each field one usable answer", () => {
    const linked = new Set(Object.values(graphSteps).flatMap((steps) => Object.values(steps)));
    expect([...linked].sort()).toEqual(Object.keys(graphChecks).sort());
    for (const [id, check] of Object.entries(graphChecks)) {
      expect(id).toMatch(/^graph[A-Z][a-zA-Z0-9]+$/);
      expect(check.teacher.trim()).not.toBe("");
      expect(check.retry.feedback.trim()).not.toBe("");
      expect(check.retry.prompt).not.toBe(check.prompt);
      for (const task of [check, check.retry]) {
        expect(task.fields.length).toBeGreaterThan(0);
        expect(new Set(task.fields.map(([label]) => label)).size).toBe(task.fields.length);
        for (const [label, answer, choices] of task.fields) {
          expect(label.trim()).not.toBe("");
          if (typeof answer === "number") {
            expect(lesson11NumericInput(String(answer))).toBe(answer);
          } else {
            expect(choices?.length).toBeGreaterThan(1);
            expect(choices?.filter((choice) => choice === answer)).toHaveLength(1);
            expect(new Set(choices).size).toBe(choices?.length);
          }
        }
      }
    }
  });
});
