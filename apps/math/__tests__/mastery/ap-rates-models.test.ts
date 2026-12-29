// @vitest-environment node
import { expect, it } from "vitest";
import { checkQuestion, formsOf, publicQuestion, question } from "@/lib/practice/skill-questions";

const rate = "math.us-hs.skill.compute-and-interpret-average-rate-of-change";
const models = "math.us-hs.skill.fit-three-function-families-to-data";
const numbers = (text: string) =>
  text
    .replaceAll("−", "-")
    .match(/-?\d+(?:\.\d+)?/g)!
    .map(Number);

it("asks for a missing volume before the rate on the next interval in AP 1.3.A", () => {
  for (let form = 0; form < formsOf(rate); form++) {
    const { prompt, fields } = publicQuestion(rate, form)!;
    if (form % 3 !== 1) {
      expect(fields[2].label).toBe("Average rate of change");
      continue;
    }
    const [start, initial, first, middle, given, end, final] = numbers(prompt);
    expect(first).toBe(start);
    const volume = initial + given * (middle - start);
    const change = (final - volume) / (end - middle);
    expect(change).not.toBe(given);
    expect(fields[0].label).toBe(`Volume at minute ${middle} in liters`);
    expect(fields[1].label).toContain(`from minute ${middle} to minute ${end}`);
    const meaning = change > 0 ? "A net increase" : "A net decrease";
    const answers = [String(volume), String(change), meaning];
    expect(checkQuestion(rate, form, answers)?.correct).toEqual([true, true, true]);
    answers[1] = String(given);
    expect(checkQuestion(rate, form, answers)?.correct).toEqual([true, false, true]);
  }
});

it("requires the line and exponential model to recover separate initial values in AP 2.6.A", () => {
  for (let form = 0; form < formsOf(models); form++) {
    const { prompt, fields } = question(models, form)!;
    if (form % 3 !== 1) {
      expect(fields).toHaveLength(4);
      continue;
    }
    const [m, b, c, k, a, d] = fields.map(([, key]) => Number(key));
    const [x1, l1, x2, l2, x3, e1, x4, e2, initial, x5, q1, x6, q2] = numbers(prompt);
    expect([x1, x2, x3, x4, x5, x6]).not.toContain(0);
    expect(b).not.toBe(c);
    expect(k).toBeGreaterThan(0);
    expect([m * x1 + b, m * x2 + b]).toEqual([l1, l2]);
    expect([c * k ** x3, c * k ** x4]).toEqual([e1, e2]);
    const quadratic = (x: number) => a * x ** 2 + d * x + initial;
    expect([quadratic(x5), quadratic(x6)]).toEqual([q1, q2]);
    expect(checkQuestion(models, form, [m, k, a, d].map(String))).toBeNull();
  }
});
