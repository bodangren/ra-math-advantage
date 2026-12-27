import { readFileSync } from "node:fs";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { describe, expect, it } from "vitest";
import { discussion95, lesson95Examples, reciprocals95 } from "@/curriculum/im3/lesson-9-5-revised";
import {
  gradeLesson11Practice,
  LESSON11_COMPONENT,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";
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

it("scores the branch through the origin using degree notation only for angles", () => {
  const practice = lesson95Examples[0].guided;
  const parts = gradeLesson11Practice(
    practice,
    {
      period: "36°",
      midline: "y = 0",
      "left-pole": "-18°",
      "right-pole": "18°",
      "x-intercept": "0°",
      "vertical-factor": "1°",
      "horizontal-factor": "1/5",
      plot: practice.graph?.expectedPoints,
    },
    true,
  );
  expect(parts.filter((p) => !p.isCorrect).map((p) => p.partId)).toEqual(["vertical-factor"]);
  expect(practice.prompt).toContain("through the origin");
  expect(lesson95Examples[3].guided.graph?.axisLabels?.[0]).toContain("degrees");
});

it("accepts exact radian inputs for the period and poles of csc(3x)", () => {
  const practice = lesson95Examples[2].guided;
  const parts = gradeLesson11Practice(
    practice,
    {
      period: "2pi/3",
      midline: 0,
      "left-pole": "0",
      "middle-pole": "π/3",
      "right-pole": "4π/6",
      plot: practice.graph?.expectedPoints,
    },
    true,
  );
  expect(parts.filter((p) => !p.isCorrect)).toEqual([]);
  expect(
    gradeLesson11Practice(practice, { period: "120°" }, true).find((p) => p.partId === "period")
      ?.isCorrect,
  ).toBe(false);
});

it("distinguishes physical distances from mathematical branches in teacher notes", () => {
  const notes = readFileSync("curriculum/im3/modules/module-9-lesson-5", "utf8");
  expect(notes).toContain("d = 200 csc x");
  expect(notes).toContain("0° < x ≤ 90°");
  expect(notes).toContain("y = 300 cot x");
  expect(notes).toContain("local minimum at y = 3");
  expect(notes).toContain("local maximum at y = −3");
  expect(lesson95Examples[4].independent.prompt).not.toContain("acute angle");
});

it("teaches the cotangent zero and uses vertical scale for unbounded graphs", () => {
  expect(reciprocals95).toContain("cot x = cos x / sin x");
  expect(reciprocals95).toContain("cot 90° = 0");
  expect(discussion95).toContain("vertical multiplier");
  expect(discussion95).not.toContain("amplitude and period");
});
