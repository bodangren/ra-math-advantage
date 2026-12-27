import { expect, it } from "vitest";
import { tailsTransfer } from "@/lib/precalc/practice/tails-transfer";
import { tailsRecovery } from "@/lib/precalc/practice/tails-recovery";
import written from "@/curriculum/precalc/skill-checks/tails.json";

const seeds = Array.from({ length: 12 }, (_, i) => i);
const answers = (row: number, i: number) => tailsTransfer(row, i)!.parts.map((p) => p.answer);
const end = (y: number) => (y > 0 ? "+∞" : "−∞");

it.each(seeds)("reads graph %i from both arrows independently of the intercept", (i) => {
  const q = tailsTransfer(873, i)!;
  const { coefficients, min, max, tails } = q.curve!;
  const f = (x: number) => coefficients.reduceRight((v, c) => v * x + c, 0);
  expect(q.prompt).not.toMatch(/p\(x\)\s*=/);
  expect(tails).toBe(true);
  expect(min).toBe(-max);
  for (const x of [min, max]) {
    expect(Math.abs(f(x))).toBeLessThan(12);
    expect(Math.sign(f(x) - f(0.99 * x))).toBe(Math.sign(f(100 * x)));
  }
  expect(answers(873, i)).toEqual([
    end(f(min * 100)),
    end(f(max * 100)),
    f(0) === 0 ? "Zero" : f(0) > 0 ? "Positive" : "Negative",
  ]);
});

it.each(seeds)(
  "checks the narrow and wider calculator windows against the printed function %i",
  (i) => {
    const { prompt } = tailsTransfer(875, i)!;
    const [, minus, power, k, n] = prompt.match(
      /p\(x\) = (−?)x(²?)\(x² − (\d+)\).*?widen the input window to \[−(\d+),/,
    )!;
    const f = (x: number) => (minus ? -1 : 1) * x ** (power ? 2 : 1) * (x * x - Number(k));
    const far = Number(n);
    expect(Math.sign(f(1))).not.toBe(Math.sign(f(far)));
    expect(far).toBeGreaterThan(Math.sqrt(Number(k)));
    expect(answers(875, i)).toEqual([f(1), f(far), end(f(-1000)), end(f(1000))]);
  },
);

it.each(seeds)("reconstructs the sketch and checks both zeros %i", (i) => {
  const { prompt } = tailsTransfer(876, i)!;
  const [, left, right, r] = prompt.match(
    /left end goes (up|down).*right end goes (up|down).*crosses at x = −(\d+)/,
  )!;
  const [degree, sign, contact, intercept] = answers(876, i);
  expect([2, 3]).toContain(degree);
  expect([1, -1]).toContain(sign);
  const p = (x: number) => Number(sign) * (x + Number(r)) * (x - 2) ** (Number(degree) - 1);
  expect(p(0)).toBe(intercept);
  expect(p(-100) > 0).toBe(left === "up");
  expect(p(100) > 0).toBe(right === "up");
  expect(p(1) * p(3) < 0 ? "Crosses" : "Touches and turns").toBe(contact);
});

it.each(seeds)("distinguishes the notation from endpoint signs %i", (i) => {
  const { prompt } = tailsTransfer(877, i)!;
  const [, power, c, d, side, vertical] = prompt
    .match(/p\(x\) = (\d+)x² (−|\+) (\d+)x\^(\d+).*?q goes (left|right) and (up|down)/)!
    .slice(1);
  const coeff = (power === "−" ? -1 : 1) * Number(c);
  const p = (x: number) => coeff * x ** Number(d);
  expect(answers(877, i)).toEqual([
    Number(d),
    coeff,
    end(p(-10)),
    end(p(10)),
    "lim(x→" + (side === "left" ? "−∞" : "+∞") + ") q(x) = " + (vertical === "up" ? "+∞" : "−∞"),
  ]);
});

it("gives all four end patterns, distinct variants and specific checks for every scored part", () => {
  const checks = new Set<string>();
  const prompts = new Set<string>();
  const ids = [
    "left right intercept",
    "near far left right",
    "degree sign contact intercept",
    "degree coefficient left right notation",
  ];
  expect(tailsTransfer(874, 1)).toBeUndefined();
  expect(tailsRecovery(874, "left")).toBeUndefined();
  expect(Object.values(written).map((s) => s.row)).toEqual([873, 875, 876, 877]);
  for (const [index, s] of Object.values(written).entries()) {
    for (const sheet of [s.entry, s.return, s.confirmation]) {
      expect(sheet.solution.length).toBeGreaterThan(80);
      if (s.row === 873) expect(sheet).toHaveProperty("graph.tails", true);
      if (s.row === 875) expect(sheet.prompt).toMatch(/calculator/i);
      if (s.row === 876) expect(sheet.prompt).toMatch(/sketch/i);
      prompts.add(sheet.prompt);
    }
    const tasks = seeds.map((i) => tailsTransfer(s.row, i)!);
    expect(new Set(tasks.map((q) => q.prompt)).size).toBe(12);
    expect(new Set(tasks.map((q) => JSON.stringify(q.parts.map((p) => p.answer)))).size).toBe(12);
    expect(tailsRecovery(s.row, "constructor")).toBeUndefined();
    for (const q of tasks) {
      expect(q.parts.map((p) => p.id).join(" ")).toBe(ids[index]);
      for (const part of q.parts) {
        if (typeof part.answer === "string") expect(part.choices).toContain(part.answer);
        const c = tailsRecovery(s.row, part.id)!;
        checks.add(c.title);
        expect(new Set([c.step, c.retry, c.returnTask].map((x) => x.prompt)).size).toBe(3);
        const t = c.returnTask;
        expect(Object.keys(t.choiceChecks!).sort()).toEqual(
          t.choices.filter((x) => x !== t.answer).sort(),
        );
      }
    }
  }
  expect(prompts.size).toBe(12);
  expect(checks.size).toBe(11);
});
