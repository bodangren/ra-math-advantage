import { readFileSync } from "node:fs";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { describe, expect, it } from "vitest";
import { lesson91Examples } from "@/curriculum/im3/lesson-9-1-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

const notes = readFileSync("curriculum/im3/modules/module-9-lesson-1", "utf8");

type Mode = "guided" | "independent";

function grade(number: number, mode: Mode, answers: Record<string, unknown>) {
  const id = `lesson-9-1-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id,
      stableActivityId: `math.im3.lesson.9.1.example-${number}.${mode}`,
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

describe("Lesson 9.1 angle measure", () => {
  it.each(["guided", "independent"] as const)("grades each %s example", (mode) => {
    for (const example of lesson91Examples) {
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

  it("accepts different valid coterminal rotations but rejects the original angle", () => {
    const base = { "positive-coterminal-degrees": "785°", "negative-coterminal-degrees": "-655" };
    expect(grade(3, "guided", base).score).toBe(2);
    expect(grade(3, "guided", { ...base, "positive-coterminal-degrees": "65" }).score).toBe(1);
    expect(grade(3, "guided", { ...base, "positive-coterminal-degrees": "425.01" }).score).toBe(1);
  });

  it("accepts equivalent exact radian forms but not a decimal approximation", () => {
    expect(grade(4, "guided", { radians: "(7/9)pi" }).score).toBe(1);
    expect(grade(4, "guided", { radians: "140π/180" }).score).toBe(1);
    expect(grade(4, "guided", { radians: "140×π/180" }).score).toBe(1);
    expect(grade(4, "guided", { radians: "140×π/90" }).score).toBe(0);
    expect(grade(4, "guided", { radians: "2.44346" }).score).toBe(0);
    expect(grade(4, "guided", { radians: "(7/9pi" }).score).toBe(0);
  });
});

it("keeps signed turns separate from the terminal ray and accepts degree units", () => {
  const turns = {
    "terminal-angle-degrees": "−60°",
    "whole-revolutions": "-1",
    "full-angle-degrees": "-420 °",
  };
  expect(grade(2, "independent", turns).score).toBe(3);
  expect(grade(2, "independent", { ...turns, "whole-revolutions": "-1°" }).score).toBe(2);
  expect(grade(2, "independent", { ...turns, "terminal-angle-degrees": "300°" }).score).toBe(2);
  expect(grade(1, "guided", { "terminal-angle-degrees": "160°" }).score).toBe(1);
  expect(grade(5, "independent", { degrees: "−210°" }).score).toBe(1);
  expect(grade(5, "independent", { degrees: "－２１０°" }).score).toBe(1);
  for (const degrees of ["150°", "-210°°", "-210 rad", "-210 0/2", "－２１０ ０／２"])
    expect(grade(5, "independent", { degrees }).score).toBe(0);
  expect(grade(6, "independent", { radius: "5°" }).score).toBe(0);
});

it("accepts a conventional direction abbreviation without changing the clock angle", () => {
  const answers = {
    radius: 5,
    direction: "CW",
    "central-angle": "(4/3)pi",
    "arc-length-exact": "20π/3",
    "arc-length-approx": "20.94",
  };
  expect(grade(6, "independent", answers).score).toBe(5);
  expect(grade(6, "independent", { ...answers, direction: "CCW" }).score).toBe(4);
  expect(grade(6, "independent", { ...answers, "central-angle": "-4π/3" }).score).toBe(4);
});

it("preserves revolutions and distance in the teacher solutions", () => {
  expect(notes).toContain("400° = 360° + 40°");
  expect(notes).toContain("−420° = −360° − 60°");
  expect(notes).toContain("−7π/6");
  expect(notes).toContain("−210°");
  expect(notes).toContain("−4π/3");
  expect(notes).toContain("20.94");
  expect(notes).not.toMatch(/400° = 400 - 360|its own positive coterminal|!\[\]\(media/);
  expect(notes.match(/^## Example \d/gm)).toHaveLength(6);
});
