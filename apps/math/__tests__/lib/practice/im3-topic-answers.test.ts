// @vitest-environment node
import { it, expect } from "vitest";
import { IM3_PROBLEM_FAMILIES } from "@math-platform/math-content/problem-families/im3";
import { checkProblem, publicProblem } from "@/lib/practice/im3-skills";
import keys from "./im3-topic-answers.json";
type Answers = Record<string, { task: (number | string)[]; bridge: (number | string)[] }[]>;
const reference: Answers = keys;

it("checks every family against separate answer vectors", () => {
  expect(Object.keys(keys).sort()).toEqual(IM3_PROBLEM_FAMILIES.map((f) => f.variantKey).sort());
});

it.each(IM3_PROBLEM_FAMILIES)(
  "grades all three forms and isolates each error for $variantKey",
  ({ variantKey }) => {
    const forms = reference[variantKey];
    expect(forms).toHaveLength(3);
    expect(new Set(forms.map((f) => JSON.stringify(f.task))).size).toBe(3);
    for (const [form, pair] of forms.entries()) {
      for (const step of ["task", "bridge"] as const) {
        const id = step === "bridge" ? "earlier:" + variantKey : variantKey;
        const response = pair[step].map(String);
        const question = publicProblem(id, form)!;
        const label = id + " " + (form + 1);
        expect(question.fields, label).toHaveLength(response.length);
        expect(checkProblem(id, form, response)?.correct, label).toEqual(response.map(() => true));
        expect(checkProblem(id, form, response.slice(1)), label).toBeNull();
        expect(checkProblem(id, form, [...response, "2"]), label).toBeNull();
        for (const [j, field] of question.fields.entries()) {
          const options = field.options;
          if (options) {
            expect(options, label).toContain(response[j]);
            expect(options.length, label).toBeGreaterThan(1);
            expect(new Set(options).size, label).toBe(options.length);
          }
          const changed = response.slice();
          changed[j] = options?.find((x) => x !== response[j]) ?? "987654321";
          const result = checkProblem(id, form, changed);
          expect(result?.correct, label).toEqual(response.map((_, i) => i !== j));
          expect(result?.hint?.trim().length, label).toBeGreaterThan(8);
        }
        if (question.chart) {
          const { points, description, comparison } = question.chart;
          expect(description.length, label).toBeGreaterThan(8);
          expect([...points, ...(comparison ?? [])].flat().every(Number.isFinite), label).toBe(
            true,
          );
          if (question.chart.inputStart !== undefined)
            expect(points.length, label).toBeLessThanOrEqual(response.length);
        }
      }
    }
  },
);
