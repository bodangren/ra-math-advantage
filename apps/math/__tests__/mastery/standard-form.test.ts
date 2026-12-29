// @vitest-environment node
import { afterAll, expect, it, vi } from "vitest";
import { objectivesOf } from "@/lib/mastery/graph";
import { isInLessons } from "@/lib/mastery/questions";
import { checkQuestion, formsOf, question } from "@/lib/practice/skill-questions";
import { at, world } from "./world";

afterAll(() => void vi.useRealTimers());

const goal = "Write polynomials in standard form";
const objectives = objectivesOf("im2");
const standard = objectives.find(({ name }) => name === goal)!;
const id = standard.skills[0].id;
const available = (skill: string) =>
  Array.from({ length: formsOf(skill) }, (_, form) => form).filter(
    (form) => !isInLessons(skill, form),
  );

// Read the signed terms from the student prompt. Sort on the requested variable only.
function ordered(expression: string, variable: string) {
  const terms = expression.replaceAll(" ", "").match(/[+−]?[^+−]+/g)!;
  const power = (term: string) => {
    const start = term.indexOf(variable);
    if (start < 0) return 0;
    const degree = "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(term[start + 1]);
    return degree < 0 ? 1 : degree;
  };
  expect(terms.length).toBeGreaterThan(1);
  return terms
    .sort((a, b) => power(b) - power(a))
    .map((term, index) =>
      term.startsWith("−") ? term : (index ? "+" : "") + term.replace(/^\+/, ""),
    )
    .join("");
}

it("requires the complete term order in each available two-variable polynomial", () => {
  expect(standard.skills).toHaveLength(1);
  const checked: number[] = [];
  for (const form of available(id)) {
    const { prompt, fields } = question(id, form)!;
    if (!prompt.includes("two variables")) continue;
    const [, polynomial, variable] =
      /^The polynomial (.+) has two variables.*descending powers of ([a-z])\.$/.exec(prompt)!;
    const [label, key, choices] = fields.at(-1)!;
    expect(label).toContain("descending powers of " + variable);
    expect(String(key).replaceAll(" ", "")).toBe(ordered(polynomial, variable));
    const entries = fields.map(([, value]) => String(value));
    expect(checkQuestion(id, form, entries.slice(0, -1))).toBeNull();
    entries[entries.length - 1] = choices!.find((choice) => choice !== key)!;
    expect(checkQuestion(id, form, entries)).toMatchObject({
      correct: [true, true, true, true, false],
    });
    checked.push(form);
  }
  expect(checked).toEqual(expect.arrayContaining([10, 19, 40]));
});

it(
  "requires more than classification for mastery in IM2 Lesson 11.1",
  { timeout: 60_000 },
  async () => {
    at(0);
    const w = await world();
    const courseKey = "im2";
    await w.lesson(courseKey, "11.1");
    await w.ctx.db.patch(w.classes.im2, { startUnit: 11 });
    for (const student of ["Ana", "Ben"] as const) {
      const scope = { studentId: w.students[student], courseKey };
      const asked = new Set<number>();
      for (let day = 0; day < 20 && asked.size < 12; day++) {
        for (let i = 0; i < 12 && asked.size < 12; i++) {
          at(day, i);
          const { question: item } = await w.run("dailyPractice:getNext", {
            ...scope,
            now: Date.now(),
          });
          if (!item) break;
          const { skillId, form, version } = item;
          const { fields } = question(skillId, form)!;
          const answers = fields.map(([, value]) => String(value));
          if (skillId === id) {
            expect(asked.has(form)).toBe(false);
            asked.add(form);
            if (student === "Ben") {
              const index = fields.findIndex(([label]) =>
                /standard form|descending powers/i.test(label),
              );
              const [, key, options] = fields[index];
              answers[index] = options?.find((value) => value !== key) ?? "999";
            }
          }
          const saved = await w.run("dailyPractice:saveAnswer", {
            ...scope,
            skillId,
            form,
            version,
            answers,
          });
          expect(saved.correct.every(Boolean)).toBe(skillId !== id || student === "Ana");
        }
      }
      expect(asked.size).toBe(12);
      const report = await w.run("mastery:getObjectives", { ...scope, now: Date.now() });
      expect(report.find((row: { name: string }) => row.name === goal)).toMatchObject({
        results: 12,
        state: student === "Ana" ? "mastered" : "difficulty",
      });
    }
  },
);

it("uses the given approximate half-angle for estimates in rhombus problems", () => {
  const rhombi = objectives.find(({ name }) => name.endsWith("properties of rhombi"))!;
  let checked = 0;
  for (const skill of rhombi.skills) {
    for (const form of available(skill.id)) {
      const { prompt, fields } = question(skill.id, form)!;
      if (!prompt.includes("Its diagonals are")) continue;
      const [, first, second] = /diagonals are \w+ = (\d+) \w+ and \w+ = (\d+)/.exec(prompt)!;
      const half = Math.round((Math.atan2(Number(second), Number(first)) * 180) / Math.PI);
      expect(prompt).toContain("approximately " + half + "°");
      expect(prompt).toContain("Use " + half + "° to estimate");
      const side = Math.sqrt(Number(first) ** 2 + Number(second) ** 2) / 2;
      expect(fields.map(([, answer]) => answer)).toEqual([
        side,
        4 * side,
        2 * half,
        180 - 2 * half,
      ]);
      checked++;
    }
  }
  expect(checked).toBeGreaterThan(0);
});
