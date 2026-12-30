// @vitest-environment node
import { afterEach, expect, it, vi } from "vitest";
import { getSkill, prerequisitesOf } from "@/lib/mastery/graph";
import { formsOf, isInLessons } from "@/lib/mastery/questions";
import { question, skillsWithQuestions } from "@/lib/practice/skill-questions";
import { at, world } from "./world";

afterEach(() => void vi.useRealTimers());

const sas = "math.us-hs.skill.prove-triangle-congruence-with-the-sas-postulate";
const sss = "math.us-hs.skill.write-two-column-paragraph-and-flow-proofs-to-prove-triangle";
const parts = "math.us-hs.skill.use-properties-of-parallel-lines-midpoints-and-angle-bisecto";

it("checks the definitions used by each proof without requiring an angle equation", () => {
  const bisector = "math.us-hs.skill.identify-the-congruent-angles-of-an-angle-bisector";
  const equation = "math.us-hs.skill.use-an-angle-bisector-to-find-angle-measures-with-an-equation";
  const proof = "math.us-hs.skill.write-two-column-proofs-and-paragraph-proofs-to-show-that-tw";
  const right = "math.us-hs.skill.write-two-column-proofs-and-paragraph-proofs-for-right-trian";
  const needs = (id: string) => prerequisitesOf(id).map((p) => p.id);
  expect(question(right, 11)!.fields[0][1]).toBe("Definition of perpendicular lines");
  expect(needs(right)).toContain(
    "math.us-hs.skill.use-the-fact-that-perpendicular-lines-form-right-angles-to-w",
  );
  expect(needs(proof)).toContain(
    "math.us-hs.skill.apply-the-triangle-angle-sum-theorem-to-find-unknown-interio",
  );
  expect(getSkill(bisector)?.lessons).toEqual(["im1 11.1"]);
  expect(needs(bisector)).toEqual([
    "math.us-hs.skill.identify-and-name-the-parts-of-an-angle-including-the-vertex",
  ]);
  expect(needs(equation)).toContain(bisector);
  for (const id of [
    proof,
    parts,
    sas,
    right,
    "math.us-hs.skill.write-two-column-proofs-using-the-isosceles-triangle-theorem",
  ]) {
    expect(needs(id), id).toContain(bisector);
    expect(needs(id), id).not.toContain(equation);
  }
});

// Changing the wrong reason does not change the proof or the step that needs a correction.
function correctedProof(id: string, form: number) {
  const { prompt, fields } = question(id, form)!;
  if (!prompt.includes("Prove:")) return;
  const [[, step], [, reason]] = fields;
  const proof = prompt.includes("Exactly one reason is wrong.")
    ? prompt
        .split("\n")
        .map((row) => (row.startsWith(step + ". ") ? row.replace(/ \| .*$/, " | " + reason) : row))
        .join("\n")
    : prompt;
  const names = new Map<string, number>();
  return [
    proof.replace("A student", "One student"),
    ...fields.flatMap(([label, answer]) => [label, answer]),
  ]
    .join("\n")
    .replace("Complete the paragraph proof.", "Complete the two-column proof.")
    .replace(/\((\d+)\) ([^.]+)\. The reason is: ([^.]+)\./g, "$1. $2 | $3")
    .replace(/\s+/g, " ")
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

it("does not repeat proofs by changing point names, wrong reasons or layout", () => {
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
    [10, 42],
    [14, 46],
    [18, 50],
    [26, 58],
  ]) {
    const proof = correctedProof(sas, first);
    expect(proof).toBeDefined();
    expect(correctedProof(sas, repeated)).toBe(proof);
    expect(seen.get(proof!)).toBe(sas + " form " + first);
  }
});

it("uses a midpoint and transitivity for SSS and an angle bisector for ASA and AAS", () => {
  const keys = (id: string, form: number) => question(id, form)!.fields.map(([, key]) => key);
  expect(keys(sss, 40)).toEqual(["Definition of midpoint", "BE ≅ DE", "SSS Congruence Postulate"]);
  expect(keys(sss, 42)).toEqual([
    1,
    "Definition of midpoint",
    "Transitive Property of Congruence",
    "SSS Congruence Postulate",
  ]);
  expect(keys(sss, 43)).toEqual([
    "PT ≅ RT",
    "Transitive Property of Congruence",
    "SSS Congruence Postulate",
  ]);
  expect(keys(parts, 40)).toEqual(["Definition of angle bisector", "BD ≅ BD"]);
  expect(keys(parts, 44)).toEqual([
    "Definition of angle bisector",
    "BD ≅ BD",
    "All right angles are congruent",
  ]);
  for (let form = 40; form < 44; form++) {
    const proof = question(sss, form)!;
    expect(proof.prompt).toContain("midpoint");
    expect(proof.fields.map(([, key]) => key)).toContain("SSS Congruence Postulate");
    expect(proof.prompt).not.toContain("SSS Congruence Postulate");
  }
  for (let form = 40; form < 48; form++) {
    const proof = question(parts, form)!;
    expect(proof.prompt).toContain("bisects ∠");
    expect(proof.prompt).toContain(
      form < 44 ? "AAS Congruence Theorem" : "ASA Congruence Postulate",
    );
    expect(proof.fields.map(([label]) => label)).not.toContain(
      "Reason for the last step (use only the given pairs and the pairs above)",
    );
  }
});

it.each([
  [sas, "14.3", [34, 42, 46, 50, 58]],
  [sss, "14.3", [20, 23, 28, 35, 39]],
  [parts, "14.4", [20, 22, 24, 26, 28, 30, 32, 34, 36, 38]],
] as const)(
  "skips equivalent proofs even when the student needs all available questions for %s",
  { timeout: 60_000 },
  async (target, lesson, repeats) => {
    at(0);
    const school = await world();
    await school.lesson("im1", lesson);
    const student = { studentId: school.students.Ana, courseKey: "im1" };
    const offered: number[] = [];
    for (let day = 0; day < 30; day++) {
      for (let minute = 0; minute < 12; minute++) {
        at(day, minute);
        const next = await school.run("dailyPractice:getNext", { ...student, now: Date.now() });
        if (next.usedUp.includes(getSkill(target)!.title)) {
          expect(offered).toEqual(
            Array.from({ length: formsOf(target) }, (_, form) => form).filter(
              (form) => !isInLessons(target, form),
            ),
          );
          expect(offered.length).toBeGreaterThanOrEqual(24);
          if (target === sas) expect(offered).toEqual(expect.arrayContaining([2, 18, 26]));
          for (const duplicate of repeats) expect(offered).not.toContain(duplicate);
          return;
        }
        if (!next.question) break;
        const { skillId, form, version } = next.question;
        if (skillId === target) offered.push(form);
        // Solve the three original proofs. Continue to need help with the other SAS proofs.
        const correct = skillId !== target || (target === sas && [2, 18, 26].includes(form));
        const answers = correct
          ? question(skillId, form)!.fields.map(([, key]) => String(key))
          : [];
        const saved = await school.run("dailyPractice:saveAnswer", {
          ...student,
          skillId,
          form,
          version,
          answers,
        });
        expect(saved.correct.every(Boolean)).toBe(correct);
      }
    }
    throw new Error("Did not exhaust proof questions: " + offered.join(", "));
  },
);
