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
    const { prompt, fields, chart } = question(id, form)!;
    seen.add(JSON.stringify([prompt, chart, fields.map(([label]) => label)]));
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

it("specifies the angle correspondence when either acute angle measures 45°", () => {
  const id = "math.us-hs.skill.write-similarity-statements-for-the-altitude-to-the-hypotenuse";
  const isosceles = [];
  for (let form = 0; form < formsOf(id); form++) {
    const { prompt, fields } = publicQuestion(id, form)!;
    if (!prompt.includes("45°")) continue;
    isosceles.push(form);
    expect(prompt).toContain("match the shared acute angle to itself");
    const [, a, b, c, d] = prompt.match(
      /Triangle (\w)(\w)(\w) has a right angle at \w\. (\w) is the foot/,
    )!;
    const large = `△${a}${b}${c} ~ △`;
    for (const left of fields[2].options!) {
      for (const right of fields[3].options!) {
        expect(checkQuestion(id, form, ["45", "45", left, right])?.correct).toEqual([
          true,
          true,
          left === large + a + c + d,
          right === large + c + b + d,
        ]);
      }
    }
  }
  expect(isosceles).toEqual([31, 50]);
});

it("accepts a comma for thousands, but not another comma", () => {
  expect(checkFields([["n", 12500]], ["12,500"])).toEqual([true]);
  expect(checkFields([["n", 12500]], ["-12,500"])).toEqual([false]);
  expect(checkFields([["n", 12]], ["1,2"])).toEqual([false]);
});
