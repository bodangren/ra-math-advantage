// @vitest-environment node
import { expect, it } from "vitest";
import { isInLessons } from "@/lib/mastery/questions";
import { checkQuestion, formsOf, question } from "@/lib/practice/skill-questions";

const skill = "math.us-hs.skill.analyze-reciprocal-trigonometric-functions";

it("requires the least positive solution of secant, cosecant and cotangent equations in AP 3.11", () => {
  const prompts = new Set<string>();
  const equations = new Set<string>();
  const available = new Set<string>();
  expect(formsOf(skill)).toBe(60);
  for (let form = 0; form < formsOf(skill); form++) {
    const { prompt, fields } = question(skill, form)!;
    prompts.add(prompt);
    expect(fields, prompt).toHaveLength(6);
    if (form % 2) {
      expect(prompt).toMatch(/^Graph h/);
      continue;
    }
    const [, fn, given] =
      /^Least positive x-value where ([fg])\(x\) = (-?\d+)\. Write it as nπ/.exec(
        fields[5][0].replaceAll("−", "-"),
      )!;
    const output = Number(given);
    expect(output).not.toBe(0);
    const [rule, a, trig, b, divisor, shift] = prompt
      .replaceAll("−", "-")
      .split(`${fn}(x) = `)[1]
      .match(/^(-?\d+) (sec|csc|cot)\((\d*)x(?:\/(\d+))?\)(?: ([+-] \d+))?/)!;
    equations.add(`${rule} = ${given}`);
    const offset = Number(shift?.replace(" ", "") ?? 0);
    const ratio = (output - offset) / Number(a);
    expect(Math.abs(ratio)).toBe(trig === "cot" ? 1 : 2);
    if (!isInLessons(skill, form)) available.add(`${trig} ${ratio}`);

    // Every solution for these ratios is a multiple of π/12 in the argument.
    const roots: number[] = [];
    for (let i = 1; i <= 24; i++) {
      const angle = (i * Math.PI) / 12;
      const denominator = trig === "sec" ? Math.cos(angle) : Math.sin(angle);
      if (Math.abs(denominator) < 1e-10) continue;
      const value = (trig === "cot" ? Math.cos(angle) : 1) / denominator;
      if (Math.abs(Number(a) * value + offset - output) < 1e-10) roots.push(i);
    }
    expect(roots).toHaveLength(2);
    const answers = fields.slice(0, 5).map(([, answer]) => String(answer));
    expect(answers).not.toContain(given);
    const [first, later] = roots.map((i) => `${i * Number(divisor || 1)}/${12 * Number(b || 1)}`);
    expect(checkQuestion(skill, form, [...answers, first])?.correct).toEqual(Array(6).fill(true));
    expect(checkQuestion(skill, form, [...answers, later])?.correct?.[5]).toBe(false);
  }
  expect(prompts.size).toBe(60);
  expect(equations.size).toBe(30);
  expect(available).toEqual(new Set(["sec 2", "sec -2", "csc 2", "csc -2", "cot 1", "cot -1"]));
});
