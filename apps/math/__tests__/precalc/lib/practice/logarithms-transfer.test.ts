import { expect, it } from "vitest";
import { logarithmsTransfer } from "@/lib/precalc/practice/logarithms-transfer";
import { logarithmsRecovery } from "@/lib/precalc/practice/logarithms-recovery";
import written from "@/curriculum/precalc/skill-checks/logarithms.json";

const seeds = Array.from({ length: 12 }, (_, i) => i);
const values = (s: string) =>
  [...s.replaceAll("−", "-").matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));

it.each(seeds)("converts in both directions and verifies exact powers %i", (seed) => {
  const { parts, prompt } = logarithmsTransfer(805, seed)!;
  const [b] = values(prompt);
  expect(parts[0].answer).toBe(b + "^p = q");
  expect(parts[1].answer).toBe("log_" + b + "(v) = u");
  const [one, denom, z] = values(parts[2].label);
  expect((one / denom) ** Number(parts[2].answer)).toBeCloseTo(z, 8);
  const [base, argument] = values(parts[3].label);
  expect(base ** Number(parts[3].answer)).toBeCloseTo(argument, 8);
  const [a, c] = values(parts[4].label);
  expect(parts[4].answer).toBe("ln(" + c + ") / ln(" + a + ")");
  expect(a ** (Math.log(c) / Math.log(a))).toBeCloseTo(c, 8);
});
it.each(seeds)("reflects a growing or decreasing exponential and its asymptote %i", (seed) => {
  const { parts, prompt } = logarithmsTransfer(902, seed)!;
  expect(prompt).toMatch(/on paper/);
  const numbers = values(prompt.split("^x")[0]);
  const b = numbers.length === 1 ? numbers[0] : numbers[0] / numbers[1];
  const [y] = values(parts[1].label);
  expect(b ** y).toBeCloseTo(Number(parts[1].answer), 10);
  expect(parts.map((p) => p.answer)).toEqual(["y = x", parts[1].answer, 1, "x = 0", "x > 0"]);
});
it.each(seeds)("matches the table rows, verifies the base, tests a separate value %i", (seed) => {
  const { parts, prompt } = logarithmsTransfer(903, seed)!;
  const [i, one, p, zero, anchor, j, q] = values(prompt);
  expect([one, zero, anchor, q]).toEqual([1, 0, 1, p]);
  expect(i).toBe(-j);
  const base = p ** (1 / j);
  const [x] = values(parts[3].label);
  expect(parts[0].answer).toBe(j);
  expect(parts[1].answer).toBe("1/" + p);
  const [num, den = 1] = values(String(parts[2].answer));
  expect(num / den).toBeCloseTo(base, 10);
  expect(base ** Number(parts[3].answer)).toBeCloseTo(x, 8);
});
it.each(seeds)("accounts for the input shift, base and signed multiplier %i", (seed) => {
  const { prompt, parts } = logarithmsTransfer(801, seed)!;
  const [a, b, d] = values(prompt);
  const increasing = a * Math.log(b) > 0;
  expect(parts.map((p) => p.answer)).toEqual([
    d,
    "All real numbers",
    increasing ? "Increasing" : "Decreasing",
    increasing ? "Concave down" : "Concave up",
    increasing ? "−∞" : "+∞",
    increasing ? "+∞" : "−∞",
  ]);
  expect(parts[4].label).toContain("right");
  expect(parts[4].label).not.toContain(String(d));
});
it.each(seeds)("preserves quotient signs and the original independent restrictions %i", (seed) => {
  const { parts, prompt } = logarithmsTransfer(803, seed)!;
  const [m, n, r, b] = values(prompt);
  expect(parts.map((p) => p.answer)).toEqual([
    m,
    -n,
    "u^" + r + "·v/w",
    "u > 0, v > 0, w > 0",
    "ln(x) / ln(" + b + ")",
  ]);
  const x = 3,
    y = 4;
  expect(Math.log(x ** m / y ** n)).toBeCloseTo(
    Number(parts[0].answer) * Math.log(x) + Number(parts[1].answer) * Math.log(y),
  );
  expect(Math.log((2 ** r * 3) / 5)).toBeCloseTo(r * Math.log(2) + Math.log(3) - Math.log(5));
});
it("keeps the answer vectors, prompts and written checks independent", () => {
  const ids: Record<number, string[]> = {
    805: ["power", "log", "reciprocal", "root", "calculator"],
    902: ["reflection", "point", "anchor", "asymptote", "domain"],
    903: ["output", "input", "rule", "check"],
    801: ["boundary", "range", "direction", "curve", "near", "far"],
    803: ["power", "denominator", "product", "domain", "base"],
  };
  const writtenPrompts = new Set<string>();
  expect(Object.keys(written)).toHaveLength(5);
  for (const item of Object.values(written)) {
    const prompts = new Set<string>(),
      answers = new Set<string>();
    for (const seed of seeds) {
      const task = logarithmsTransfer(item.row, seed)!;
      expect(task.parts.map((p) => p.id)).toEqual(ids[item.row]);
      prompts.add(task.prompt);
      answers.add(JSON.stringify(task.parts.map((p) => p.answer)));
      for (const part of task.parts) {
        if (part.choices) {
          expect(part.choices).toContain(part.answer);
          expect(new Set(part.choices).size).toBe(part.choices.length);
        } else expect(Number.isFinite(part.answer)).toBe(true);
        expect(part.feedback.length).toBeGreaterThan(15);
        const check = logarithmsRecovery(item.row, part.id)!;
        const stages = [check.step, check.retry, check.returnTask];
        expect(new Set(stages.map((s) => s.prompt)).size).toBe(3);
        for (const stage of stages) expect(stage.choices).toContain(stage.answer);
        for (const wrong of check.returnTask.choices.filter((s) => s !== check.returnTask.answer))
          expect(check.returnTask.choiceChecks?.[wrong]).toMatch(/\?$/);
      }
    }
    expect(prompts.size).toBe(12);
    expect(answers.size).toBe(12);
    for (const work of [item.entry, item.return, item.confirmation]) {
      expect(work.solution.length).toBeGreaterThan(55);
      expect(prompts.has(work.prompt)).toBe(false);
      writtenPrompts.add(work.prompt);
    }
    expect(logarithmsRecovery(item.row, "other")).toBeUndefined();
  }
  expect(writtenPrompts.size).toBe(15);
  expect(logarithmsTransfer(0, 1)).toBeUndefined();
  expect(logarithmsRecovery(0, "power")).toBeUndefined();
});

it("varies correct choice positions between attempts", () => {
  for (const { row } of Object.values(written)) {
    const tasks = seeds.map((seed) => logarithmsTransfer(row, seed)!);
    for (const [i, p] of tasks[0].parts.entries()) {
      if (!p.choices) continue;
      const positions = tasks.map((t) => t.parts[i].choices!.indexOf(String(t.parts[i].answer)));
      expect(new Set(positions).size, p.id).toBeGreaterThan(1);
    }
  }
});
