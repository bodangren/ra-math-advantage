// @vitest-environment node
/** The questions, checks and objectives that failed the fifth independent review. */
import { expect, it, vi } from "vitest";
import { getSkill, objectivesOf } from "@/lib/mastery/graph";
import { checkResults } from "@/lib/mastery/lesson-evidence";
import { isInLessons } from "@/lib/mastery/questions";
import { transferSkills, transferTask } from "@/lib/precalc/practice/transfer-questions";
import { question, skillsWithQuestions } from "@/lib/practice/skill-questions";
import { FORMS } from "@/lib/practice/skill-questions/types";

vi.setConfig({ testTimeout: 60_000 });

// 968: one number for each tank is sufficient. 904 and 922: the choices show the answer.
// 934: the first point is on the x-axis. 860: the text under the graph gives the points.
it.each([968, 904, 922, 934, 860])("gives no skill for AP check %i", (number) => {
  const check = transferSkills.find(({ row }) => row === number)!;
  for (let attemptOrdinal = 1; attemptOrdinal <= 12; attemptOrdinal++) {
    const parts = transferTask(number, attemptOrdinal).parts.map((part) => ({
      partId: part.id,
      rawAnswer: part.answer,
      isCorrect: true,
    }));
    const row = {
      attemptOrdinal,
      submittedAt: 1,
      score: parts.length,
      maxScore: parts.length,
      submissionData: { parts },
    };
    expect(checkResults(`${check.nodeId}.transfer.v1`, row as never)).toEqual([]);
  }
});

it("asks for numbers without a common factor, so a fraction has one correct answer", () => {
  const skill = "math.us-hs.skill.raise-a-quotient-to-a-power";
  for (let form = 3; form < FORMS; form += 4)
    expect(question(skill, form)!.prompt).toContain("no common factor greater than 1");
});

it("reports only the IM2 objectives of the source list", () => {
  const names = objectivesOf("im2").map(({ name }) => name);
  for (const name of [
    "Test whether a relation is a function",
    "Test for line symmetry",
    "Use function notation",
    "Write expressions with rational exponents",
    "Perform operations with radical expressions",
  ])
    expect(names).not.toContain(name);
  expect(names).toHaveLength(123);
});

it("does not ask the same numbers with the same answers two times in one skill", () => {
  const numbers = (text: string) =>
    (
      text
        .replaceAll("²", "^2")
        .replaceAll("³", "^3")
        .replace(/[−-]\s*/g, "-")
        // Keep a signed coefficient with its power. A renamed variable does not change it.
        .replace(/([0-9])[a-z]\^(\d+)/gi, "$1x^$2")
        .match(/-?\d+(?:[.,]\d+)*(?:x\^\d+)?/g) ?? []
    ).sort();
  // The constant in the binomial and its root swap signs. Their sorted answers alone are equal.
  expect(numbers("x³ − 2x² − 9x + 18")).not.toEqual(numbers("x³ + 2x² − 9x − 18"));
  expect(numbers("x³ − 2x² − x + 2")).not.toEqual(numbers("x³ + 2x² − x − 2"));
  expect(numbers("x³ − 2x² − 9x + 18")).toEqual(numbers("t³ -2t² -9t + 18"));
  for (const skill of skillsWithQuestions()) {
    const seen = new Map<string, number>();
    for (let form = 0; form < FORMS; form++) {
      if (isInLessons(skill, form)) continue;
      const { prompt, chart, fields } = question(skill, form)!;
      const given = numbers(prompt);
      const answers = fields.map(([, answer]) =>
        typeof answer === "number"
          ? String(+answer.toFixed(4))
          : answer.toLowerCase().replace(/\s/g, ""),
      );
      // The numbers of a proof only count its steps.
      const isData = given.length > 2 && !prompt.includes("Prove:");
      const key = JSON.stringify([isData ? given : prompt, chart, answers.sort()]);
      expect(seen.get(key), `${getSkill(skill)!.title}, form ${form}`).toBeUndefined();
      seen.set(key, form);
    }
  }
});
