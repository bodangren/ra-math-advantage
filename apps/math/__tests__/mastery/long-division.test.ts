// @vitest-environment node
import { afterAll, expect, it, vi } from "vitest";
import { checkQuestion, formsOf, question } from "@/lib/practice/skill-questions";
import { at, world } from "./world";

afterAll(() => void vi.useRealTimers());
const id = "math.us-hs.skill.divide-polynomials-by-using-long-division";

it("checks the first product and difference before accepting a long division answer", () => {
  // Include a missing square term, a non-monic divisor and a quadratic divisor.
  const examples = [
    [7, 4, 1, 4, 5],
    [-12, 12, 2, 12, 2, 9],
    [9, -2, 3, -1, 3],
    [2, -3, 2, -3, 3, -1],
  ];
  for (let form = 0; form < formsOf(id); form++) {
    const { fields } = question(id, form)!;
    const answers = fields.map(([, key]) => Number(key));
    if (form < examples.length) expect(answers).toEqual(examples[form]);
    expect(fields[0][0]).toMatch(/product/i);
    expect(fields[1][0]).toMatch(/subtract/i);
    expect(checkQuestion(id, form, answers.slice(2).map(String))).toBeNull();
    expect(checkQuestion(id, form, answers.map(String))?.correct).toEqual(answers.map(() => true));
    for (const index of [0, 1]) {
      const wrong = answers.map((n, i) => String(i === index ? n + 1 : n));
      expect(checkQuestion(id, form, wrong)?.correct).toEqual(answers.map((_, i) => i !== index));
    }
  }
});

it(
  "uses the same long division evidence in IM3 and AP Precalculus",
  { timeout: 60_000 },
  async () => {
    at(0);
    const w = await world();
    await w.lesson("im3", "2.4");
    await w.lesson("precalc", "1.11");
    await w.ctx.db.patch(w.classes.im3, { startUnit: 2 });
    for (const student of ["Ana", "Ben"] as const) {
      const studentId = w.students[student];
      const scope = { studentId, courseKey: "im3" };
      let count = 0;
      for (let day = 0; day < 12 && count < 12; day++) {
        for (let m = 0; m < 12 && count < 12; m++) {
          at(day, m);
          const { question: item } = await w.run("dailyPractice:getNext", {
            ...scope,
            now: Date.now(),
          });
          if (!item) break;
          const { skillId, form, version } = item;
          const answers = question(skillId, form)!.fields.map(([, key]) => String(key));
          const submit = (work: string[]) =>
            w.run("dailyPractice:saveAnswer", { ...scope, skillId, form, version, answers: work });
          if (skillId === id) {
            expect(await submit(answers.slice(2))).toBeNull();
            if (student === "Ben") answers[1] = String(Number(answers[1]) + 1);
            count++;
          }
          expect((await submit(answers)).correct.every(Boolean)).toBe(
            skillId !== id || student === "Ana",
          );
        }
      }
      expect(count).toBe(12);
      for (const [courseKey, prefix] of [
        ["im3", "2g."],
        ["precalc", "1.11.B"],
      ]) {
        const reports = await w.run("mastery:getObjectives", {
          studentId,
          courseKey,
          now: Date.now(),
        });
        expect(reports.find((row: { name: string }) => row.name.startsWith(prefix))).toMatchObject({
          state: student === "Ana" ? "mastered" : "difficulty",
          results: 12,
        });
      }
    }
  },
);
