import { expect, it } from "vitest";
import { sequencesTransfer } from "@/lib/precalc/practice/sequences-transfer";
import { sequencesRecovery } from "@/lib/precalc/practice/sequences-recovery";
import written from "@/curriculum/precalc/skill-checks/sequences.json";

const seeds = Array.from({ length: 12 }, (_, i) => i);
const numbers = (s: string) =>
  [...s.replaceAll("−", "-").matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
const yes = (b: boolean) => (b ? "Yes" : "No");
it.each(seeds)(
  "matches both nonconsecutive terms for each rule and restricts the domain %i",
  (seed) => {
    const { prompt, parts } = sequencesTransfer(891, seed)!;
    const [i, a, g, j, b, h, zero, end] = numbers(prompt);
    expect(j - i).toBeGreaterThan(1);
    expect(zero).toBe(0);
    expect(end).toBeGreaterThanOrEqual(j);
    const [d, start, r, initial] = parts.map((p) => Number(p.answer));
    expect(start + d * i).toBe(a);
    expect(start + d * j).toBe(b);
    expect(r).toBeGreaterThan(0);
    expect(initial * r ** i).toBe(g);
    expect(initial * r ** j).toBe(h);
    const [day] = numbers(parts[4].label);
    expect(parts[4].answer).toBe(yes(Number.isInteger(day) && day >= 0 && day <= end));
  },
);
it.each(seeds)("checks every consecutive pair before classification %i", (seed) => {
  const { prompt, parts } = sequencesTransfer(892, seed)!;
  const list = numbers(prompt);
  expect(list).toHaveLength(4);
  const d = list.slice(1).map((x, i) => x - list[i]);
  const r = list.slice(1).map((x, i) => x / list[i]);
  expect(r.every(Number.isFinite)).toBe(true);
  const arithmetic = new Set(d).size === 1;
  const geometric = new Set(r).size === 1;
  expect(arithmetic && geometric).toBe(false);
  expect(parts.map((p) => p.answer)).toEqual([
    d[0],
    r[0],
    yes(arithmetic),
    yes(geometric),
    arithmetic ? "Arithmetic" : geometric ? "Geometric" : "Neither",
  ]);
});
it.each(seeds)("separates interval changes from unit changes in both tables %i", (seed) => {
  const { prompt, parts } = sequencesTransfer(893, seed)!;
  const data = numbers(prompt);
  expect(data).toHaveLength(12);
  const [x, x2, x3, x4] = data;
  const gap = x2 - x;
  expect(gap).toBeGreaterThan(1);
  expect(x3 - x2).toBe(gap);
  expect(x4 - x3).toBe(gap);
  const [f, g] = [data.slice(4, 8), data.slice(8)];
  const linear = parts[0].answer;
  expect(["F", "G"]).toContain(linear);
  const [l, e] = linear === "F" ? [f, g] : [g, f];
  const [, change, factor, rate, base] = parts.map((p) => Number(p.answer));
  expect(rate).not.toBe(0);
  expect(base).toBeGreaterThan(0);
  expect(base).not.toBe(1);
  expect(change).toBe(rate * gap);
  expect(factor).toBe(base ** gap);
  for (let k = 1; k < 4; k++) {
    expect(l[k] - l[k - 1]).toBe(change);
    expect(e[k] / e[k - 1]).toBe(factor);
  }
});
it.each(seeds)("matches the indexed values and both real extensions at a half step %i", (seed) => {
  const { prompt, parts } = sequencesTransfer(894, seed)!;
  const [i, a, g, j, b, h] = numbers(prompt);
  const [m, c, r, z, linear, exp] = parts.map((p) => Number(p.answer));
  expect(j).toBe(i + 1);
  expect(c + m * i).toBe(a);
  expect(c + m * j).toBe(b);
  expect(r).toBeGreaterThan(0);
  expect(z * r ** i).toBe(g);
  expect(z * r ** j).toBe(h);
  expect(numbers(parts[4].label)).toEqual([i + 0.5]);
  expect(numbers(parts[5].label)).toEqual([i + 0.5]);
  expect(linear).toBe((a + b) / 2);
  expect(exp).toBe(Math.sqrt(g * h));
});
it("varies growth, decay, domain and classification cases", () => {
  const answers = (row: number, part: number) =>
    seeds.map((seed) => sequencesTransfer(row, seed)!.parts[part].answer);
  for (const [row, part] of [
    [891, 2],
    [893, 4],
    [894, 2],
  ]) {
    const values = answers(row, part).map(Number);
    expect(Math.min(...values)).toBeLessThan(1);
    expect(Math.max(...values)).toBeGreaterThan(1);
  }
  expect(new Set(answers(891, 4))).toEqual(new Set(["Yes", "No"]));
  expect(new Set(answers(892, 4))).toEqual(new Set(["Geometric", "Arithmetic", "Neither"]));
  expect(new Set(answers(893, 0))).toEqual(new Set(["F", "G"]));
});
it("uses fresh written questions and maps every part to an earlier check, retry and return", () => {
  const ids = new Map([
    [891, ["difference", "initialA", "ratio", "initialG", "domain"]],
    [892, ["firstDiff", "firstRatio", "sameDiff", "sameRatio", "kind"]],
    [893, ["linear", "change", "factor", "unitRate", "unitFactor"]],
    [894, ["slope", "intercept", "base", "multiplier", "linearHalf", "expHalf"]],
  ]);
  const prompts = new Set<string>();
  const checks = new Set<string>();
  expect(Object.values(written).map((w) => w.row)).toEqual([...ids.keys()]);
  for (const w of Object.values(written)) {
    expect(w.lesson).toBe(w.row === 891 ? "Topic 2.1" : "Topic 2.2");
    for (const stage of [w.entry, w.return, w.confirmation]) {
      prompts.add(stage.prompt);
      expect(stage.solution.length).toBeGreaterThan(80);
    }
    const answers = new Set<string>();
    for (const seed of seeds) {
      const q = sequencesTransfer(w.row, seed)!;
      prompts.add(q.prompt);
      answers.add(JSON.stringify(q.parts.map((p) => p.answer)));
      expect(q.parts.map((p) => p.id)).toEqual(ids.get(w.row));
      for (const p of q.parts) {
        expect(p.feedback.length).toBeGreaterThan(20);
        if (p.choices) expect(p.choices).toContain(p.answer);
        const c = sequencesRecovery(w.row, p.id)!;
        checks.add(c.title);
        for (const t of [c.step, c.retry, c.returnTask]) expect(t.choices).toContain(t.answer);
        expect(Object.keys(c.returnTask.choiceChecks!).sort()).toEqual(
          c.returnTask.choices.filter((x) => x !== c.returnTask.answer).sort(),
        );
      }
    }
    expect(answers.size).toBe(12);
    expect(sequencesRecovery(w.row, "unknown")).toBeUndefined();
  }
  expect(prompts.size).toBe(60);
  expect(checks.size).toBe(15);
  expect(sequencesRecovery(895, "domain")).toBeUndefined();
  expect(sequencesTransfer(895, 1)).toBeUndefined();
});
