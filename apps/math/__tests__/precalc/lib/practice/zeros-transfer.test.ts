import { expect, it } from "vitest";
import { unmatchedZero, zerosTransfer } from "@/lib/precalc/practice/zeros-transfer";
import { zerosRecovery } from "@/lib/precalc/practice/zeros-recovery";
import written from "@/curriculum/precalc/skill-checks/zeros.json";

const seeds = Array.from({ length: 12 }, (_, i) => i);
const numbers = (s: string) =>
  [...s.replaceAll("−", "-").replaceAll(" ", "").matchAll(/-?\d+/g)].map((m) => Number(m[0]));
const answer = (row: number, seed: number) => zerosTransfer(row, seed)!.parts.map((p) => p.answer);

it.each(seeds)("finds distinct real roots from the printed factors %i", (seed) => {
  const { prompt } = zerosTransfer(753, seed)!;
  const [a, b, c, d, e] = numbers(prompt);
  const roots = new Set([-b / a, -d / c]);
  if (e < 0) {
    roots.add(-Math.sqrt(-e));
    roots.add(Math.sqrt(-e));
  }
  for (const x of roots) expect(Math.abs((a * x + b) ** 2 * (c * x + d) * (x * x + e))).toBe(0);
  expect(answer(753, seed)).toEqual([-b / a, -d / c, e > 0 ? 0 : 2, roots.size]);
});

it.each(seeds)(
  "preserves the real part and multiplicity only under the theorem's hypothesis %i",
  (seed) => {
    const { prompt } = zerosTransfer(776, seed)!;
    const [x, y, n] = numbers(prompt);
    const [a, b, times, required] = answer(776, seed);
    expect(y).not.toBe(0);
    expect([a, b, times]).toEqual([x, -y, n]);
    // The product (X-z)(X-w) must have real coefficients.
    expect(y + Number(b)).toBe(0);
    expect(x * Number(b) + y * Number(a)).toBe(0);
    expect(required).toBe(prompt.includes("All coefficients of q are real") ? "Yes" : "No");
  },
);

it("requires the unmatched zero and both parts of its missing conjugate in 12 distinct lists", () => {
  const prompts = new Set<string>();
  const partners = new Set<string>();
  const positions = new Set<number>();
  for (const seed of seeds) {
    const { prompt, parts } = unmatchedZero(seed);
    prompts.add(prompt);
    expect(prompt).toMatch(/real coefficients/);
    expect(prompt).not.toMatch(/degree|multiplicity/);
    expect(parts.map((p) => p.id)).toEqual(["unmatched", "partnerReal", "partnerImaginary"]);
    const [selection, real, imaginary] = parts;
    const choices = selection.choices!;
    expect(new Set(choices).size).toBe(3);
    const roots = choices.map((z) => {
      expect(prompt).toContain(z);
      const [a, b] = numbers(z);
      expect(b).not.toBe(0);
      return { z, a, b };
    });
    const missing = roots.filter(({ a, b }) => !roots.some((r) => r.a === a && r.b === -b));
    expect(missing).toHaveLength(1);
    const [{ z, a, b }] = missing;
    expect([selection.answer, real.answer, imaginary.answer]).toEqual([z, a, -b]);
    positions.add(choices.indexOf(z));
    partners.add(z);
  }
  expect(prompts.size).toBe(12);
  expect(partners.size).toBe(12);
  expect(positions.size).toBe(3);
});

it("separates pairing, real-part and imaginary-part errors and returns to a new conjugate", () => {
  const checks = ["unmatched", "partnerReal", "partnerImaginary"].map((id) =>
    zerosRecovery(776, id)!,
  );
  expect(checks[1]).toEqual(zerosRecovery(776, "real"));
  expect(checks[2]).toEqual(zerosRecovery(776, "imaginary"));
  expect(new Set(checks.map((c) => c.title)).size).toBe(3);
  expect(checks[0].step.prompt).toMatch(/pair/i);
  expect(checks[1].step.prompt).toMatch(/real part/i);
  expect(checks[2].step.prompt).toMatch(/coefficient of i/i);
  for (const check of checks) {
    const { step, retry, returnTask } = check;
    expect(check.earlierLesson).toBe("Integrated Math 3, Lesson 3.5");
    expect(new Set([step.prompt, retry.prompt, returnTask.prompt]).size).toBe(3);
    for (const question of [step, retry, returnTask]) {
      expect(question.choices).toContain(question.answer);
      expect(question.prompt).not.toMatch(/degree/);
    }
    expect(returnTask.prompt).toMatch(/real coefficients/);
    expect(returnTask.answer).toMatch(/i$/);
    const wrong = returnTask.choices.filter((c) => c !== returnTask.answer);
    expect(Object.keys(returnTask.choiceChecks!).sort()).toEqual(wrong.sort());
    expect(new Set(Object.values(returnTask.choiceChecks!)).size).toBe(wrong.length);
  }
});

it.each(seeds)("classifies by the full polynomial identity, including mixed powers %i", (seed) => {
  const [a, n, b, m] = numbers(zerosTransfer(869, seed)!.prompt);
  expect(n).toBeGreaterThan(m);
  const f = (x: number) => a * x ** n + b * x ** m;
  const [first, second, parity, symmetry] = answer(869, seed);
  const inputs = Array.from({ length: n + 1 }, (_, x) => x);
  for (const x of inputs) expect(Number(first) * x ** n + Number(second) * x ** m).toBe(f(-x));
  const even = inputs.every((x) => f(-x) === f(x));
  const odd = inputs.every((x) => f(-x) === -f(x));
  expect([parity, symmetry]).toEqual(
    even ? ["Even", "y-axis"] : odd ? ["Odd", "Origin"] : ["Neither", "Neither"],
  );
});

it.each(seeds)(
  "checks every intercept by direct substitution and samples on both sides %i",
  (seed) => {
    const [a, b, m, c, d, e, n] = numbers(zerosTransfer(871, seed)!.prompt);
    const f = (x: number) => a * (x + b) ** m * (c * x + d) * (x + e) ** n;
    expect(c * b).toBe(d);
    const left = -b,
      right = -e;
    expect(left).toBeLessThan(right);
    expect([Math.abs(f(left)), Math.abs(f(right))]).toEqual([0, 0]);
    const behavior = (x: number) => {
      const before = f(x - 0.25) > 0,
        after = f(x + 0.25) > 0;
      return before
        ? after
          ? "Touches from above"
          : "Crosses downward"
        : after
          ? "Crosses upward"
          : "Touches from below";
    };
    expect(answer(871, seed)).toEqual([left, right, m + 1, n, behavior(left), behavior(right)]);
  },
);

it("keeps questions distinct and routes every part to a specific earlier check", () => {
  const titles = new Set<string>(),
    prompts = new Set<string>();
  const counts = [4, 4, 4, 6];
  expect(Object.values(written).map((s) => s.row)).toEqual([753, 776, 869, 871]);
  expect(zerosTransfer(870, 0)).toBeUndefined();
  expect(zerosRecovery(870, "imaginary")).toBeUndefined();
  for (const [i, sheet] of Object.values(written).entries()) {
    const { row } = sheet;
    expect(sheet.lesson).toBe("Topic 1.5");
    for (const stage of [sheet.entry, sheet.return, sheet.confirmation]) {
      prompts.add(stage.prompt);
      expect(stage.solution.length).toBeGreaterThan(90);
    }
    const keys = new Set<string>();
    const ids = zerosTransfer(row, 0)!.parts.map((p) => p.id);
    expect(new Set(ids).size).toBe(counts[i]);
    for (const seed of seeds) {
      const q = zerosTransfer(row, seed)!;
      prompts.add(q.prompt);
      keys.add(JSON.stringify(answer(row, seed)));
      expect(q.parts.map((p) => p.id)).toEqual(ids);
      for (const p of q.parts) {
        if (p.choices) {
          expect(new Set(p.choices).size).toBe(p.choices.length);
          expect(p.choices).toContain(p.answer);
        } else expect(Number.isFinite(p.answer)).toBe(true);
        const check = zerosRecovery(row, p.id)!;
        titles.add(check.title);
        expect(new Set([check.step.prompt, check.retry.prompt, check.returnTask.prompt]).size).toBe(
          3,
        );
      }
    }
    expect(keys.size).toBe(12);
    expect(zerosRecovery(row, "constructor")).toBeUndefined();
  }
  expect(prompts.size).toBe(60);
  expect(titles.has("Count each distinct real zero once")).toBe(true);
  expect(titles.size).toBe(12);
});
it("varies the hypotheses, parity and behavior", () => {
  expect(new Set(seeds.map((i) => answer(776, i)[3])).size).toBe(2);
  expect(new Set(seeds.map((i) => answer(869, i)[2])).size).toBe(3);
  for (const index of [4, 5]) expect(new Set(seeds.map((i) => answer(871, i)[index])).size).toBe(4);
});
