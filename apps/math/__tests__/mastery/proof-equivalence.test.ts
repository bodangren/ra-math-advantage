// @vitest-environment node
import { afterEach, expect, it, vi } from "vitest";
import { getSkill } from "@/lib/mastery/graph";
import { formsOf, isInLessons } from "@/lib/mastery/questions";
import { question, skillsWithQuestions } from "@/lib/practice/skill-questions";
import { at, world } from "./world";

afterEach(() => void vi.useRealTimers());

const sas = "math.us-hs.skill.prove-triangle-congruence-with-the-sas-postulate";

// Changing the wrong reason does not change the proof or the step that needs a correction.
function correctedProof(id: string, form: number) {
  const { prompt, fields } = question(id, form)!;
  if (!prompt.includes("Exactly one reason is wrong.")) return;
  const [[, step], [, reason]] = fields;
  const rows = prompt
    .split("\n")
    .map((row) => (row.startsWith(step + ". ") ? row.replace(/ \| .*$/, " | " + reason) : row));
  const names = new Map<string, number>();
  return [...rows, ...fields.map(([, answer]) => answer)]
    .join("\n")
    .replace(/\b(SSS|SAS|ASA|AAS|HL|CPCTC)\b/g, (word) => word.toLowerCase())
    .replace(/\b[A-Z]{1,6}\b/g, (word) =>
      [...word]
        .map((letter) => {
          if (!names.has(letter)) names.set(letter, names.size);
          return names.get(letter);
        })
        .join("."),
    );
}

it("does not repeat a proof correction under new point names or with a different wrong reason", () => {
  const seen = new Map<string, string>();
  for (const id of skillsWithQuestions()) {
    if (!/proof|prove/i.test(getSkill(id)!.title)) continue;
    for (let form = 0; form < formsOf(id); form++) {
      if (isInLessons(id, form)) continue;
      const proof = correctedProof(id, form);
      if (!proof) continue;
      expect(seen.get(proof), id + " form " + form).toBeUndefined();
      seen.set(proof, id + " form " + form);
    }
  }
  for (const [first, repeated] of [
    [2, 34],
    [18, 50],
    [26, 58],
  ]) {
    const proof = correctedProof(sas, first);
    expect(proof).toBeDefined();
    expect(correctedProof(sas, repeated)).toBe(proof);
    expect(seen.get(proof!)).toBe(sas + " form " + first);
  }
});

it(
  "skips equivalent SAS proofs even when the student needs all available questions",
  { timeout: 60_000 },
  async () => {
    at(0);
    const school = await world();
    await school.lesson("im1", "14.3");
    const student = { studentId: school.students.Ana, courseKey: "im1" };
    const offered: number[] = [];
    for (let day = 0; day < 30; day++) {
      for (let minute = 0; minute < 12; minute++) {
        at(day, minute);
        const next = await school.run("dailyPractice:getNext", { ...student, now: Date.now() });
        if (next.usedUp.includes(getSkill(sas)!.title)) {
          expect(offered).toEqual(
            Array.from({ length: formsOf(sas) }, (_, form) => form).filter(
              (form) => !isInLessons(sas, form),
            ),
          );
          expect(offered).toEqual(expect.arrayContaining([2, 18, 26]));
          for (const duplicate of [34, 50, 58]) expect(offered).not.toContain(duplicate);
          return;
        }
        if (!next.question) break;
        const { skillId, form } = next.question;
        if (skillId === sas) offered.push(form);
        // Solve the three original proofs. Continue to need help with the other SAS proofs.
        const correct = skillId !== sas || [2, 18, 26].includes(form);
        const answers = correct
          ? question(skillId, form)!.fields.map(([, key]) => String(key))
          : [];
        const saved = await school.run("dailyPractice:saveAnswer", {
          ...student,
          skillId,
          form,
          answers,
        });
        expect(saved.correct.every(Boolean)).toBe(correct);
      }
    }
    throw new Error("Did not exhaust SAS questions: " + offered.join(", "));
  },
);
