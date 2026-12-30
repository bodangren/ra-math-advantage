// @vitest-environment node
import { afterEach, expect, it, vi } from "vitest";
import { studentResults, VERSION } from "@/convex/mastery";
import { isInLessons } from "@/lib/mastery/questions";
import { checkQuestion, question } from "@/lib/practice/skill-questions";
import { FORMS } from "@/lib/practice/skill-questions/types";
import { at, world } from "./world";

const quadratic = "math.us-hs.skill.solve-quadratic-equations-by-finding-x-intercepts-of-the-rel";
const polynomial = "math.us-hs.skill.solve-polynomial-equations-by-graphing";
afterEach(() => void vi.useRealTimers());

it("specifies the graph when a scaled equation would have different heights", () => {
  for (let form = 0; form < FORMS; form++) {
    const { prompt } = question(quadratic, form)!;
    if (form % 2 === 0) expect(prompt).toContain("integer x-values");
    if (form % 4 === 3) {
      expect(prompt).toContain("Subtract the right side from both sides");
      expect(prompt).toContain("Keep the original coefficient of x²");
    }
    expect(question(polynomial, form)!.prompt).toContain(
      "Subtract the right side from the left side",
    );
  }
});

it.each([
  [11, 24, -8, 2, 6],
  [55, 10, 18, -1, 5],
])("grades the original graph on form %i", (form, intercept, vertex, left, right) => {
  for (const scale of [1, 0.5]) {
    const answers = [intercept * scale, vertex * scale, left, right].map(String);
    expect(checkQuestion(quadratic, form, answers)).toMatchObject({
      correct: [scale === 1, scale === 1, true, true],
    });
  }
});

it("keeps valid earlier graphs and excludes ambiguous graphs and invalid table ranges", async () => {
  at(0);
  const w = await world();
  const studentId = w.students.Ana;
  for (const [skillId, form, version] of [
    [quadratic, 0, 10],
    [quadratic, 1, 10],
    [quadratic, 2, 10],
    [quadratic, 11, 10],
    [quadratic, 14, 10],
    [quadratic, 20, 10],
    [quadratic, 55, VERSION],
    [polynomial, 0, 10],
    [polynomial, 1, VERSION],
  ] as const) {
    expect(isInLessons(skillId, form)).toBe(false);
    const fields = question(skillId, form)!.fields;
    await w.ctx.db.insert("skill_answers", {
      studentId,
      skillId,
      form,
      version,
      courseKey: "im3",
      reason: "class",
      answers: fields.map(([, key]) => String(key)),
      correct: fields.map(() => true),
      submittedAt: Date.now(),
    });
  }
  const results = await studentResults(w.ctx, studentId as never);
  expect(results.map((r) => [r.skillId, r.question])).toEqual([
    [quadratic, "daily.1"],
    [quadratic, "daily.14"],
    [quadratic, "daily.20"],
    [quadratic, "daily.55"],
    [polynomial, "daily.1"],
  ]);
});
