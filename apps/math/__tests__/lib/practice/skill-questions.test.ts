import { expect, it } from "vitest";
import {
  checkQuestion,
  formsOf,
  publicQuestion,
  question,
  skillsWithQuestions,
} from "@/lib/practice/skill-questions";
import { checkFields } from "@/lib/practice/check-fields";
import { getSkill } from "@/lib/mastery/graph";

it.each(skillsWithQuestions())("%s has different questions that accept their own key", (id) => {
  expect(getSkill(id)?.id).toBe(id);
  const seen = new Set<string>();
  const forms = formsOf(id);
  for (let form = 0; form < forms; form++) {
    const { prompt, fields, chart, graph } = question(id, form)!;
    seen.add(JSON.stringify([prompt, chart?.points, graph, fields.map(([label]) => label)]));
    expect(prompt).not.toMatch(/(?<!an )undefined|NaN|\+ −|− −|\[object/);
    for (const [label, key, options] of fields) {
      expect(label.trim()).not.toBe("");
      if (typeof key === "number") expect(Number.isFinite(key)).toBe(true);
      if (options) {
        expect(options).toContain(key);
        expect(new Set(options).size).toBe(options.length);
      } else expect(typeof key).toBe("number");
    }
    const answers = fields.map(([, key]) => String(key));
    expect(checkQuestion(id, form, answers)?.correct).toEqual(fields.map(() => true));
    // The browser gets the question without the key.
    expect(publicQuestion(id, form)!.fields.every((field) => !("answer" in field))).toBe(true);
  }
  expect(seen.size).toBe(forms);
});

it("accepts a comma for thousands, but not another comma", () => {
  expect(checkFields([["n", 12500]], ["12,500"])).toEqual([true]);
  expect(checkFields([["n", 12500]], ["-12,500"])).toEqual([false]);
  expect(checkFields([["n", 12]], ["1,2"])).toEqual([false]);
});
