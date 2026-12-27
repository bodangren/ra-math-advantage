import { expect, it } from "vitest";
import { logsolveTransfer } from "@/lib/precalc/practice/logsolve-transfer";
import { logsolveRecovery } from "@/lib/precalc/practice/logsolve-recovery";
import written from "@/curriculum/precalc/skill-checks/logsolve.json";

const seeds = Array.from({ length: 12 }, (_, i) => i);
const numbers = (text: string) =>
  [...text.replaceAll("−", "-").matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));

it.each(seeds)("exchanges the domain and range of both inverse functions %i", (seed) => {
  const { prompt, parts } = logsolveTransfer(904, seed)!;
  const [a, base, h, k, m, c, d] = numbers(prompt);
  expect(base).toBe(2);
  expect(parts.map((p) => p.answer)).toEqual([
    h + " + log₂((x − " + k + ")/" + a + ")",
    k,
    c + " + 2^((x − " + d + ")/" + m + ")",
    c,
  ]);
  for (const t of [-2, 0, 2]) {
    const y = a * 2 ** t + k;
    expect(h + Math.log2((y - k) / a)).toBe(h + t);
    expect(m * Math.log2(c + 2 ** t - c) + d).toBe(m * t + d);
  }
});

it.each(seeds)(
  "solves both exponential equations and rejects a root of the product equation %i",
  (seed) => {
    const { prompt, parts } = logsolveTransfer(905, seed)!;
    const [base, a, rhs, b, shift, value, p, q, product] = numbers(prompt);
    const [power, exact, boundary, law, solution] = parts.map((p) => p.answer);
    expect(base ** (Number(power) - a)).toBe(rhs);
    expect(exact).toBe(shift + " + ln(" + value + ")/ln(" + b + ")");
    expect(Number.isInteger(Math.log(value) / Math.log(b))).toBe(false);
    expect(boundary).toBe(Math.max(p, q));
    expect(law).toBe("(x − " + p + ")(x − " + q + ")");
    const x = Number(solution);
    expect(x).toBeGreaterThan(Number(boundary));
    expect(Math.log(x - p) + Math.log(x - q)).toBeCloseTo(Math.log(product), 9);
    const invalid = p + q - x;
    expect((invalid - p) * (invalid - q)).toBe(product);
    expect(invalid).toBeLessThan(Math.min(p, q));
    const show = (n: number) => String(n).replace("-", "−");
    expect(parts[4].feedback).toContain("Reject " + show(invalid));
    expect(parts[4].feedback).toContain(show(invalid - p) + " and " + show(invalid - q));
  },
);

it.each(seeds)("checks equality and both sides of each inequality %i", (seed) => {
  const { prompt, parts } = logsolveTransfer(906, seed)!;
  const [b, h, v, c, p, d] = numbers(prompt);
  const [edge, sign, limit, y, interval] = parts.map((p) => p.answer);
  const pow = (x: number) => b ** (x - h);
  const log = (x: number) => Math.log(x - p) / Math.log(c);
  expect(pow(Number(edge))).toBe(v);
  expect(limit).toBe(p);
  expect(log(Number(y))).toBeCloseTo(d);
  const expEqual = prompt.includes("≥");
  const logEqual = prompt.includes("≤");
  expect(sign).toBe(pow(Number(edge) + 1) > v ? (expEqual ? "≥" : ">") : expEqual ? "≤" : "<");
  expect(parts[4].choices!.join(" ")).not.toMatch(/\d/);
  expect(parts[4].label).toMatch(/t.*u/);
  expect(String(interval).replace("t", String(p)).replace("u", String(y))).toBe(
    log(Number(y) + 1) < d
      ? (logEqual ? "[" : "(") + y + ", +∞)"
      : "(" + p + ", " + y + (logEqual ? "]" : ")"),
  );
  expect(Number(y)).toBeGreaterThan(p);
});

it.each(seeds)(
  "checks the two-point fit, predictions and least squares on log inputs %i",
  (seed) => {
    const { prompt, parts } = logsolveTransfer(907, seed)!;
    const [x1, y1, x2, y2, outputX, inputY, x, y, z, w, ...observed] = numbers(prompt);
    const [b, a, prediction, input, fitA, fitB] = parts.map((p) => Number(p.answer));
    const f = (x: number) => a + b * Math.log2(x);
    expect([x1, x2, outputX, input].map(f)).toEqual([y1, y2, prediction, inputY]);
    expect(new Set([x1, x2, outputX, input]).size).toBe(4);
    const u = [x, y, z, w].map(Math.log2);
    const errors = observed.map((v, i) => v - fitA - fitB * u[i]);
    expect(errors).toHaveLength(4);
    expect(errors.every((e) => e !== 0)).toBe(true);
    expect(errors.reduce((sum, e) => sum + e, 0)).toBe(0);
    expect(errors.reduce((sum, e, i) => sum + e * u[i], 0)).toBe(0);
  },
);

it("preserves the four skills, every part and the written checks", () => {
  const ids = new Map([
    [904, ["inverseF", "domain", "inverseG", "range"]],
    [905, ["power", "exact", "boundary", "product", "solution"]],
    [906, ["threshold", "exponential", "boundary", "endpoint", "logarithmic"]],
    [907, ["rate", "initial", "output", "input", "fitA", "fitB"]],
  ]);
  const prompts = new Set<string>();
  expect(Object.values(written).map((w) => w.row)).toEqual([...ids.keys()]);
  for (const item of Object.values(written)) {
    expect(item.lesson).toBe(item.row === 907 ? "Topic 2.14" : "Topic 2.13");
    const vectors = new Set<string>();
    for (const sheet of [item.entry, item.return, item.confirmation]) {
      expect(sheet.solution.length).toBeGreaterThan(80);
      expect(prompts.has(sheet.prompt)).toBe(false);
      prompts.add(sheet.prompt);
    }
    for (const seed of seeds) {
      const q = logsolveTransfer(item.row, seed)!;
      expect(prompts.has(q.prompt)).toBe(false);
      prompts.add(q.prompt);
      vectors.add(JSON.stringify(q.parts.map((p) => p.answer)));
      expect(q.parts.map((p) => p.id)).toEqual(ids.get(item.row));
      for (const part of q.parts) {
        if (part.choices) {
          expect(new Set(part.choices).size).toBe(part.choices.length);
          expect(part.choices).toContain(part.answer);
        }
        const check = logsolveRecovery(item.row, part.id)!;
        for (const t of [check.step, check.retry, check.returnTask]) {
          expect(t.choices).toContain(t.answer);
          expect(new Set(t.choices).size).toBe(t.choices.length);
        }
        const task = check.returnTask;
        expect(Object.keys(task.choiceChecks!).sort()).toEqual(
          task.choices.filter((c) => c !== task.answer).sort(),
        );
      }
    }
    expect(vectors.size).toBe(12);
    expect(logsolveRecovery(item.row, "unknown")).toBeUndefined();
  }
  expect(logsolveTransfer(903, 0)).toBeUndefined();
  expect(logsolveRecovery(903, "domain")).toBeUndefined();
});

it("separates solving for a constant, evaluating a log and undoing a log", () => {
  const initial = logsolveRecovery(907, "initial")!;
  const output = logsolveRecovery(907, "output")!;
  const inverse = logsolveRecovery(906, "endpoint")!;
  expect(initial.earlierLesson).toBe("Integrated Math 1, Lesson 5.1");
  expect(initial.step.prompt).toMatch(/slope/);
  expect(output.earlierLesson).toBe("Integrated Math 3, Lesson 6.3");
  expect(output.step.prompt).toMatch(/log_2\(32\)/);
  expect(new Set([initial.title, output.title, inverse.title]).size).toBe(3);
});
