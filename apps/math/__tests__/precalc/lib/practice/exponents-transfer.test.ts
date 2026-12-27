import { expect, it } from "vitest";
import { exponentsTransfer } from "@/lib/precalc/practice/exponents-transfer";
import { exponentsRecovery } from "@/lib/precalc/practice/exponents-recovery";
import written from "@/curriculum/precalc/skill-checks/exponents.json";

const seeds = Array.from({ length: 12 }, (_, i) => i);

it.each(seeds)(
  "checks the signs, slopes and both limits of an unshifted exponential %i",
  (seed) => {
    const { prompt, parts } = exponentsTransfer(895, seed)!;
    const [, scale, base] = prompt.replaceAll("−", "-").match(/f\(x\) = (-?\d+)·([\d.]+)\^x/)!;
    const a = Number(scale),
      b = Number(base);
    expect(b).toBeGreaterThan(0);
    expect(b).not.toBe(1);
    expect(a).not.toBe(0);
    const sample = (x: number) => a * b ** x;
    const slope = sample(1) - sample(0);
    const previous = sample(0) - sample(-1);
    const limit = (x: number) =>
      Math.abs(sample(x)) < 0.00001 ? "0" : sample(x) > 0 ? "+∞" : "−∞";
    expect(parts.map((p) => p.id)).toEqual([
      "initial",
      "magnitude",
      "direction",
      "curve",
      "range",
      "left",
      "right",
    ]);
    expect(parts.map((p) => p.answer)).toEqual([
      sample(0),
      Math.abs(sample(1)) > Math.abs(sample(0)) ? "Growth" : "Decay",
      slope > 0 ? "Increasing" : "Decreasing",
      slope > previous ? "Concave up" : "Concave down",
      sample(1) > 0 ? "(0, +∞)" : "(−∞, 0)",
      limit(-100),
      limit(100),
    ]);
  },
);

it.each(seeds)(
  "verifies the equivalent rule and output factors from the original expression %i",
  (seed) => {
    const { prompt, parts } = exponentsTransfer(896, seed)!;
    const [, scale, base, rate, offset] = prompt
      .replaceAll("−", "-")
      .match(/g\(x\) = (-?\d+)·(\d+)\^\((-?[\d.]+)x ([+-] \d+)\)/)!;
    const sample = (x: number) =>
      Number(scale) * Number(base) ** (Number(rate) * x + Number(offset.replace(" ", "")));
    const a = sample(0),
      b = sample(1) / a;
    expect(parts.map((p) => p.id)).toEqual(["coefficient", "base", "half", "double"]);
    expect(parts.map((p) => p.answer)).toEqual([a, b, sample(0.5) / a, sample(2) / a]);
    expect(b).toBeGreaterThan(0);
    expect(b).not.toBe(1);
    for (const x of [-2, -0.25, 1.5, 3]) expect(a * b ** x).toBeCloseTo(sample(x), 7);
    for (const p of parts) expect(String(p.answer)).not.toMatch(/e|NaN|Infinity/);
  },
);

it("varies growth, decay, sign and changes to the exponent", () => {
  const behaviors = new Set<string>();
  const bases = new Set<number>();
  for (const seed of seeds) {
    const p = exponentsTransfer(895, seed)!.parts;
    behaviors.add(String(p[1].answer) + p[2].answer);
    bases.add(Number(exponentsTransfer(896, seed)!.parts[1].answer));
  }
  expect(behaviors.size).toBe(4);
  expect(Math.min(...bases)).toBeLessThan(1);
  expect(Math.max(...bases)).toBeGreaterThan(1);
});

it("gives a specific earlier question and three distinct written tasks per skill", () => {
  expect(Object.values(written).map((w) => [w.row, w.lesson])).toEqual([
    [895, "Topic 2.3"],
    [896, "Topic 2.4"],
  ]);
  const prompts = new Set<string>();
  for (const w of Object.values(written)) {
    for (const t of [w.entry, w.return, w.confirmation]) {
      expect(t.solution.length).toBeGreaterThan(80);
      prompts.add(t.prompt);
    }
    const answers = new Set<string>();
    for (const seed of seeds) {
      const q = exponentsTransfer(w.row, seed)!;
      prompts.add(q.prompt);
      answers.add(JSON.stringify(q.parts.map((p) => p.answer)));
      for (const p of q.parts) {
        expect(p.feedback.length).toBeGreaterThan(20);
        if (p.choices) expect(p.choices).toContain(p.answer);
        const c = exponentsRecovery(w.row, p.id)!;
        const steps = [c.step, c.retry, c.returnTask];
        expect(new Set(steps.map((t) => t.prompt)).size).toBe(3);
        for (const t of steps) {
          expect(t.choices).toContain(t.answer);
          expect(new Set(t.choices).size).toBe(t.choices.length);
        }
        const t = c.returnTask;
        expect(Object.keys(t.choiceChecks!).sort()).toEqual(
          t.choices.filter((v) => v !== t.answer).sort(),
        );
      }
    }
    expect(answers.size).toBe(12);
    expect(exponentsRecovery(w.row, "unknown")).toBeUndefined();
  }
  expect(prompts.size).toBe(30);
  expect(exponentsTransfer(897, 0)).toBeUndefined();
  expect(exponentsRecovery(897, "initial")).toBeUndefined();
});
