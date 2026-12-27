import { readFileSync } from "node:fs";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { describe, expect, it } from "vitest";
import { lesson85Examples } from "@/curriculum/im3/lesson-8-5-revised";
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
  it("uses the course approximation and checks impossible counts in the teacher key", () => {
    const notes = readFileSync("curriculum/im3/modules/module-8-lesson-5", "utf8");
    expect(notes).toContain("0.1645");
    expect(notes).toMatch(/19.4%[\s\S]{0,180}finite-population correction/i);
    expect(notes).toMatch(/13\.125[\s\S]{0,180}1\.875/);
    expect(notes).toMatch(/45%[\s\S]{0,120}51%[\s\S]{0,350}0\.0619/);
    expect(notes).toContain("0.106");
    expect(notes).toContain("0.206");
    expect(notes).not.toContain("media/");
  });

  it("accepts the original ratios and unrounded interval calculations without relaxing counts", () => {
    const p = 46 / 215;
    const margin = 1.96 * Math.sqrt((p * (1 - p)) / 215);
    const answers = {
      "independent-8-phat": "46/215",
      "independent-8-qhat": "169/215",
      "independent-8-nphat": 46,
      "independent-8-nqhat": 169,
      "independent-8-error": margin,
      "independent-8-lower": p - margin,
      "independent-8-upper": p + margin,
      "independent-8-assumption": lesson85Examples[2].independent.fields.at(-1)?.answer,
    };
    expect(grade(3, "independent", answers).score).toBe(8);
    const bad = grade(3, "independent", {
      ...answers,
      "independent-8-phat": 0.215,
      "independent-8-nqhat": 168.9999,
      "independent-8-error": 0.054,
    });
    expect(bad.score).toBe(5);
  });

  it("accepts table and calculator precision for a mean without rounding a margin twice", () => {
    expect(grade(1, "guided", { "guided-1-z": 1.644853627, "guided-1-error": 0.1645 }).score).toBe(
      2,
    );
    expect(grade(1, "guided", { "guided-1-z": 1.645, "guided-1-error": 0.17 }).score).toBe(1);
    expect(
      grade(2, "independent", {
        "independent-5-z": 2.575829,
        "independent-5-error": (2.575829 * 1.5) / Math.sqrt(700),
        "independent-5-lower": 5.354,
        "independent-5-upper": 5.646,
      }).score,
    ).toBe(4);
  });

  it("requires students to calculate counts and estimates before choosing an explanation", () => {
    const example = lesson85Examples[3];
    for (const mode of ["guided", "independent"] as const) {
      const options = example[mode].fields.flatMap((f) => f.options ?? []);
      expect(options.join(" ")).not.toMatch(/13\.125|1\.875|48%/);
    }
    expect(example.guided.prompt).toMatch(/four decimal places/i);
    expect(lesson85Examples[2].independent.prompt).toMatch(/large-count condition/i);
  });
  it.each(["guided", "independent"] as const)("grades each %s example", (mode) => {
    for (const example of lesson85Examples) {
      const practice = example[mode];
      const answers = Object.fromEntries(
        practice.fields.map(({ id, answer }) => [
          id,
          Array.isArray(answer)
            ? answer[0]
            : typeof answer === "object" && "value" in answer
              ? answer.value
              : answer,
        ]),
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
