import { expect, it } from "vitest";
import { zerosTransfer } from "@/lib/practice/zeros-transfer";
import { zerosRecovery } from "@/lib/practice/zeros-recovery";
import written from "@/curriculum/skill-checks/zeros.json";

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
  expect(titles.size).toBe(10);
});
it("varies the hypotheses, parity and behavior", () => {
  expect(new Set(seeds.map((i) => answer(776, i)[3])).size).toBe(2);
  expect(new Set(seeds.map((i) => answer(869, i)[2])).size).toBe(3);
  for (const index of [4, 5]) expect(new Set(seeds.map((i) => answer(871, i)[index])).size).toBe(4);
});
