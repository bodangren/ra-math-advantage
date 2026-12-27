import { expect, it } from "vitest";
import { fitTransfer } from "@/lib/precalc/practice/fit-transfer";
import { fitRecovery } from "@/lib/precalc/practice/fit-recovery";
import written from "@/curriculum/precalc/skill-checks/fit.json";

const seeds = Array.from({ length: 12 }, (_, i) => i);
const numbers = (text: string) =>
  [...text.replaceAll("−", "-").matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));

it.each(seeds)("applies the minute model and checks a second-based factor %i", (seed) => {
  const { prompt, parts } = fitTransfer(271, seed)!;
  const [start, base, seconds] = numbers(prompt);
  const [value, meaning, factor] = parts.map((p) => p.answer);
  expect(value).toBe(start * base ** (seconds / 60));
  expect(meaning).toBe("Volume in the tank in liters");
  expect(factor).toBe(base + "^(1/60)");
  expect(base).toBeGreaterThan(0);
  expect(base).not.toBe(1);
});

it.each(seeds)("reconstructs each hidden ratio and checks distinct predictions %i", (seed) => {
  const { prompt, parts } = fitTransfer(897, seed)!;
  const [x, y, z, u, v, w, t, target] = numbers(prompt);
  const [c, b, a, output, time] = parts.map((p) => Number(p.answer));
  expect((w - u) / (u - y)).toBe(b ** (z - x));
  expect(v - z).toBe(z - x);
  expect(z - x).toBeGreaterThan(1);
  expect(u / y).not.toBe(w / u);
  const f = (s: number) => c + a * b ** s;
  expect([x, z, v, t, time].map(f)).toEqual([y, u, w, output, target]);
  expect(new Set([x, z, v, t, time]).size).toBe(5);
  expect(b).toBeGreaterThan(0);
  expect(a).toBeGreaterThan(0);
});

it.each(seeds)("recomputes signed errors, pattern, maximum error and capacity %i", (seed) => {
  const { prompt, parts } = fitTransfer(898, seed)!;
  const [cap, a, m, k, b, x, y, z, w, ...data] = numbers(prompt);
  expect([x, y, z, w]).toEqual([2, 3, 4, 5]);
  const l = (t: number) => a + m * t;
  const e = (t: number) => k * b ** t;
  const errors = (f: (t: number) => number) => data.map((value, i) => value - f(x + i));
  const left = errors(l),
    right = errors(e);
  expect(left).toHaveLength(4);
  expect(Math.max(...data)).toBeLessThan(cap);
  const max = (v: number[]) => Math.max(...v.map(Math.abs));
  expect(max(left)).not.toBe(max(right));
  const best = max(left) < max(right) ? "L" : "E";
  const named = parts[4].label.match(/model ([LE]) /)![1];
  const signs = left.every((value, i) => i === 0 || value * left[i - 1] < 0);
  const rise = left.every((value, i) => value > 0 && (i === 0 || value > left[i - 1]));
  expect(Number(signs) + Number(rise)).toBe(1);
  expect(parts.map((p) => p.answer)).toEqual([
    left[1],
    right[1],
    signs ? "Signs alternate" : "Positive and increasing",
    best,
    (named === "L" ? l : e)(6) > cap ? "Exceeds capacity" : "Within capacity",
  ]);
});

it.each(seeds)("fits both endpoints and the quadratic middle observation %i", (seed) => {
  const { prompt, parts } = fitTransfer(963, seed)!;
  const [x, a, y, mid, z, end] = numbers(prompt);
  expect([x, y, z]).toEqual([0, 1, 2]);
  const [slope, q, r, b, prediction] = parts.map((p) => Number(p.answer));
  expect(q).not.toBe(0);
  expect(b).toBeGreaterThan(0);
  expect(b).not.toBe(1);
  expect([a + slope * z, a + q * z * z + r * z, a * b ** z]).toEqual([end, end, end]);
  expect(a + q + r).toBe(mid);
  expect(a * b).toBe(prediction);
  expect(prediction).not.toBe(mid);
});

it("uses all four skill IDs with independent variants and distinct earlier questions", () => {
  const ids = new Map([
    [271, ["amount", "meaning", "seconds"]],
    [897, ["offset", "factor", "initial", "output", "time"]],
    [898, ["linear", "exponential", "pattern", "fit", "limit"]],
    [963, ["slope", "square", "first", "base", "middle"]],
  ]);
  const seen = new Set<string>();
  expect(Object.values(written).map((w) => w.row)).toEqual([...ids.keys()]);
  for (const w of Object.values(written)) {
    expect(w.lesson).toBe(w.row === 271 || w.row === 897 ? "Topic 2.5" : "Topic 2.6");
    for (const stage of [w.entry, w.return, w.confirmation]) {
      expect(seen.has(stage.prompt)).toBe(false);
      seen.add(stage.prompt);
      expect(stage.solution.length).toBeGreaterThan(80);
    }
    const answers = new Set<string>();
    for (const seed of seeds) {
      const q = fitTransfer(w.row, seed)!;
      expect(seen.has(q.prompt)).toBe(false);
      seen.add(q.prompt);
      answers.add(JSON.stringify(q.parts.map((p) => p.answer)));
      expect(q.parts.map((p) => p.id)).toEqual(ids.get(w.row));
      for (const part of q.parts) {
        if (part.choices) {
          expect(new Set(part.choices).size).toBe(part.choices.length);
          expect(part.choices).toContain(part.answer);
        }
        const step = fitRecovery(w.row, part.id)!;
        const tasks = [step.step, step.retry, step.returnTask];
        expect(new Set(tasks.map((t) => t.prompt)).size).toBe(3);
        for (const task of tasks) expect(task.choices).toContain(task.answer);
        const final = step.returnTask;
        const misses = final.choices.filter((c) => c !== final.answer);
        expect(Object.keys(final.choiceChecks!).sort()).toEqual(misses.sort());
        for (const miss of misses) expect(final.choiceChecks![miss]).toMatch(/\?$/);
      }
    }
    expect(answers.size, w.title).toBe(12);
    expect(fitRecovery(w.row, "other")).toBeUndefined();
  }
  expect(fitRecovery(890, "residual")).toBeUndefined();
  expect(fitTransfer(890, 0)).toBeUndefined();
});

it("checks either model against capacity regardless of the winner", () => {
  const pairs = seeds.map((seed) => {
    const { parts } = fitTransfer(898, seed)!;
    return [parts[3].answer, parts[4].answer].join(" ");
  });
  expect(new Set(pairs).size).toBe(4);
});

it("requires a capacity comparison even when the same model is named", () => {
  const pairs = seeds.map((seed) => {
    const part = fitTransfer(898, seed)!.parts[4];
    return [part.label, part.answer].join(" ");
  });
  expect(new Set(pairs).size).toBe(4);
});
