// @vitest-environment node
import { expect, it } from "vitest";
import { checkQuestion, formsOf, publicQuestion } from "@/lib/practice/skill-questions";

it("asks about multiplicity and graph behavior without listing the zeros in AP 1.5", () => {
  const id = "math.us-hs.skill.factor-a-polynomial-and-describe-its-zeros";
  for (let form = 0; form < formsOf(id); form++) {
    const { prompt, fields } = publicQuestion(id, form)!;
    expect(prompt).not.toMatch(/x =/);
    for (const field of fields) expect(field.label).not.toMatch(/\d/);
  }
  // 3x(x − 6)² has a simple zero at 0 and a double zero at 6.
  const { fields } = publicQuestion(id, 1)!;
  expect(fields.slice(2).map((field) => field.label)).toEqual([
    "Multiplicity of the smaller zero",
    "Multiplicity of the larger zero",
    "Graph at the smaller zero",
  ]);
  const graph = "Crosses the axis without a flat part";
  expect(checkQuestion(id, 1, ["0", "6", "1", "2", graph])?.correct).toEqual([
    true,
    true,
    true,
    true,
    true,
  ]);
  expect(checkQuestion(id, 1, ["0", "-6", "2", "1", graph])?.correct).toEqual([
    true,
    false,
    false,
    false,
    true,
  ]);
});

it("keeps the repeated input out of the final inverse question in AP 2.8", () => {
  const id = "math.us-hs.skill.find-inverse-function-values-from-tables-and-graphs";
  for (let form = 1; form < formsOf(id); form += 3) {
    const { prompt, fields } = publicQuestion(id, form)!;
    expect(fields[3].label).toContain("at the same input");
    expect(fields[3].label).not.toMatch(/\d/);
    const pairs = [...prompt.replaceAll("−", "-").matchAll(/\((-?\d+), (-?\d+)\)/g)];
    const repeated = pairs.filter((p) => pairs.some((q) => p[2] === q[2] && p[1] !== q[1]));
    expect(repeated).toHaveLength(2);
    const [a, b] = repeated.sort((p, q) => Number(p[1]) - Number(q[1]));
    const limit = Number(prompt.replaceAll("−", "-").match(/x ≤ (-?\d+)/)![1]);
    expect(Number(a[1])).toBeLessThanOrEqual(limit);
    expect(Number(b[1])).toBeGreaterThan(limit);
    const answers = [a[2], a[1], b[1], a[1]];
    expect(checkQuestion(id, form, answers)?.correct).toEqual([true, true, true, true]);
    answers[3] = b[1];
    expect(checkQuestion(id, form, answers)?.correct).toEqual([true, true, true, false]);
  }
});
