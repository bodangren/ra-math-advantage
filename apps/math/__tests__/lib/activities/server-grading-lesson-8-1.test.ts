import { readFileSync } from "node:fs";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { describe, expect, it } from "vitest";
import { lesson81Examples } from "@/curriculum/im3/lesson-8-1-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function grade(number: number, mode: Mode, answers: Record<string, unknown>) {
  const activityId = `lesson-8-1-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id: activityId,
      stableActivityId: `math.im3.lesson.8.1.example-${number}.${mode}`,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers,
    }),
  );
}

describe("Lesson 8.1 server grading", () => {
  it("distinguishes sampling error, undercoverage and assignment in the teacher examples", () => {
    const notes = readFileSync("curriculum/im3/modules/module-8-lesson-1", "utf8");
    expect(notes).toMatch(/every possible sample of the same size/i);
    expect(notes).toMatch(/eight[\s\S]{0,150}size alone does not (show|prove) bias/i);
    expect(notes).toMatch(/museum[\s\S]{0,250}undercoverage/i);
    expect(notes).toMatch(/random selection alone does not establish/i);
    expect(notes).toContain("93.7%");
    expect(notes).toContain("57.5%");
    expect(notes).not.toContain("media/");
    expect(lesson81Examples[6].independent.prompt).toMatch(/before tickets go on sale/i);
  });

  it("scores the two observed means as percentages separately from causal claims", () => {
    const fields = lesson81Examples[5].independent.fields;
    const answers = Object.fromEntries(fields.map(({ id, answer }) => [id, answer]));
    const submitted = {
      ...answers,
      "independent-18-engaged-mean": "93.7%",
      "independent-18-not-engaged-mean": "57.50%",
    };
    expect(grade(6, "independent", submitted).score).toBe(6);
    const result = grade(6, "independent", {
      ...submitted,
      "independent-18-engaged-mean": "0.937%",
    });
    expect(result.score).toBe(5);
    expect(result.submissionData.parts.filter((p) => !p.isCorrect).map((p) => p.partId)).toEqual([
      "independent-18-engaged-mean",
    ]);
  });

  it.each(["guided", "independent"] as const)(
    "grades the closed responses and preserves the %s drafts",
    (mode) => {
      for (const example of lesson81Examples) {
        const practice = example[mode];
        const sampleDraft = "Would you attend this event?\nYes, no, or not sure.";
        const answers = Object.fromEntries(
          practice.fields.map(({ id, answer, reviewText }) => [
            id,
            reviewText ? sampleDraft : answer,
          ]),
        );
        const autoFields = practice.fields.filter(({ reviewText }) => !reviewText);
        const result = grade(example.number, mode, answers);
        expect(result.maxScore, `Example ${example.number}`).toBe(autoFields.length);
        expect(result.score, `Example ${example.number}`).toBe(result.maxScore);

        const field = autoFields.find(({ options }) => options && options.length > 1);
        if (!field) throw new Error("Expected a closed response.");
        const wrong = field.options?.find((option) => option !== field.answer);
        const alternate = grade(example.number, mode, { ...answers, [field.id]: wrong });
        expect(alternate.score).toBe(autoFields.length - 1);

        const publicFields = publicLesson11Practice(practice).fields ?? [];
        expect(publicFields.length).toBe(practice.fields.length);
        expect(publicFields.every((entry) => !Object.hasOwn(entry, "answer"))).toBe(true);
        for (const { id } of practice.fields.filter(({ reviewText }) => reviewText)) {
          expect(result.submissionData.answers[id]).toBe(sampleDraft);
          expect(result.submissionData.parts.some((part) => part.partId === id)).toBe(false);
          for (const invalid of [" ", "x".repeat(241), undefined, 0]) {
            expect(() => grade(example.number, mode, { ...answers, [id]: invalid })).toThrow(
              expect.objectContaining({
                data: "Invalid written practice response",
                name: "ConvexError",
              }),
            );
          }
          const longest = "x".repeat(240);
          expect(
            grade(example.number, mode, { ...answers, [id]: longest }).submissionData.answers[id],
          ).toBe(longest);
        }
      }
    },
  );
});
