// @vitest-environment node
/** The questions and objectives that failed the sixth independent review. */
import { expect, it, vi } from "vitest";
import { getSkill, objectivesOf } from "@/lib/mastery/graph";
import { isInLessons } from "@/lib/mastery/questions";
import { question, skillsWithQuestions } from "@/lib/practice/skill-questions";
import { FORMS } from "@/lib/practice/skill-questions/types";

vi.setConfig({ testTimeout: 60_000 });

const available = (id: string) =>
  Array.from({ length: FORMS }, (_, form) => form)
    .filter((form) => !isInLessons(id, form))
    .map((form) => question(id, form)!);

/** The power of a binomial, with one name for the variable. */
const powers = (id: string) =>
  available(id)
    .map(({ prompt }) => /\((\d*)[a-z] ([+−] \d+)\)([²³⁴⁵⁶])/.exec(prompt))
    .flatMap((m) => (m ? [m.slice(1).join(" ")] : []));

it("asks for each expansion of a binomial in one skill only", () => {
  const ids = skillsWithQuestions().filter((id) =>
    /binomial theorem|cube of a binomial|expand/i.test(getSkill(id)!.title),
  );
  const seen = new Map<string, string>();
  for (const id of ids)
    for (const power of new Set(powers(id).filter((text) => !text.endsWith("²")))) {
      expect(seen.get(power), `${power} in ${id}`).toBeUndefined();
      seen.set(power, id);
    }
  expect(seen.size).toBeGreaterThan(20);
});

/** Give each point the number of its first occurrence. */
const withoutNames = (text: string) => {
  const names = new Map<string, number>();
  return text
    .replace(/\b(SSS|SAS|ASA|AAS|HL|CPCTC)\b/g, (word) => word.toLowerCase())
    .replace(/(?<![A-Za-z])[A-Z]{1,6}(?![a-z])/g, (word) =>
      [...word].map((c) => names.get(c) ?? names.set(c, names.size).get(c)).join("."),
    );
};
const objectiveSkills = (course: "im1" | "im2", name: string) =>
  objectivesOf(course).find((objective) => objective.name.startsWith(name))!.skills;

it("does not repeat a proof with other names for the points", () => {
  for (const name of ["Apply the side-side-side", "Apply the side-angle-side"])
    for (const { id } of objectiveSkills("im1", name)) {
      const proofs = available(id).filter(({ prompt }) => prompt.includes("Prove:"));
      const texts = proofs.map(({ prompt, fields }) =>
        withoutNames([prompt, ...fields.flatMap(([label, key]) => [label, key])].join("\n")),
      );
      expect(new Set(texts).size, id).toBe(texts.length);
      // The student supplies the postulate that the objective names.
      for (const { prompt, fields } of proofs) {
        expect(prompt).not.toMatch(/(?:\| |is: )(?:SSS|SAS) Congruence Postulate/);
        expect(fields.map(([, key]) => key).join()).toMatch(/(?:SSS|SAS) Congruence Postulate/);
      }
    }
});

it("does not use one set of data and answers two times in a histogram skill", () => {
  const id = skillsWithQuestions().find((skill) => skill.includes("histogram"))!;
  const data = available(id).map(({ chart, fields }) =>
    JSON.stringify([chart, fields.map(([, key]) => key)]),
  );
  expect(new Set(data).size).toBe(data.length);
});

it("proves the rhombus objective only with questions about a rhombus", () => {
  for (const { id } of objectiveSkills("im2", "Solve problems using the properties of rhombi"))
    for (const { prompt } of available(id)) expect(prompt, id).toMatch(/rhombus/i);
});
