import { expect, it } from "vitest";
import written from "@/curriculum/precalc/skill-checks/periodic.json";
import { periodicTransfer } from "@/lib/precalc/practice/periodic-transfer";
import { periodicRecovery } from "@/lib/precalc/practice/periodic-recovery";

const seeds = Array.from({ length: 12 }, (_, i) => i);
const values = (s: string) =>
  [...s.replaceAll("−", "-").matchAll(/-?\d+/g)].map((m) => Number(m[0]));

it.each(seeds)(
  "checks the time shift and motion against an independent circular model %i",
  (seed) => {
    const { prompt, parts } = periodicTransfer(843, seed)!;
    const [radius, zero, half] = values(prompt);
    expect(zero).toBe(0);
    const [period, equivalent, value, sign, trend, rate] = parts.map((p) => p.answer);
    const [input] = values(parts[1].label);
    expect(input).toBeLessThan(0);
    expect(values(parts[2].label)).toEqual([input]);
    expect(period).toBe(2 * half);
    expect(equivalent).toBeGreaterThanOrEqual(0);
    expect(equivalent).toBeLessThan(2 * half);
    expect((Number(equivalent) - input) % (2 * half)).toBe(0);
    const start = prompt.includes("at the top") ? radius : -radius;
    const height = (t: number) => start * Math.cos((Math.PI * t) / half);
    expect(value).toBeCloseTo(height(input), 9);
    const [a, b] = values(parts[3].label);
    expect(b - a).toBe(half / 2);
    expect(a % (half / 2)).toBe(0);
    expect(values(parts[4].label)).toEqual([a, b]);
    expect(values(parts[5].label)).toEqual([a, b]);
    const mid = height((a + b) / 2);
    expect(sign).toBe(mid > 0 ? "Positive" : "Negative");
    expect(trend).toBe(height(b) > height(a) ? "Increasing" : "Decreasing");
    expect(rate).toBe(height(b) - mid > mid - height(a) ? "Increasing" : "Decreasing");
  },
);
it.each(seeds)("checks the vertices and slope of the sketch in each cycle %i", (seed) => {
  const { prompt, parts } = periodicTransfer(910, seed)!;
  expect(prompt).toMatch(/Sketch.*two/i);
  const [start, speed, first, rest, last] = values(prompt);
  const end = start + (prompt.includes("rises") ? 1 : -1) * speed * first;
  const cycle = first + rest + last;
  expect(Math.min(start, end)).toBeGreaterThan(0);
  expect(parts.map((p) => p.answer)).toEqual([
    end,
    first + rest,
    (start - end) / last,
    cycle,
    cycle + first,
  ]);
  expect(Number.isInteger((start - end) / last)).toBe(true);
});
it("distinguishes the two skills and gives a separate earlier question for each error", () => {
  const ids = new Map([
    [843, ["period", "equivalent", "value", "sign", "trend", "rate"]],
    [910, ["turn", "pause", "slope", "period", "repeat"]],
  ]);
  const prompts = new Set<string>(),
    questions = new Set<string>();
  expect(Object.values(written).map((v) => v.row)).toEqual([...ids.keys()]);
  for (const w of Object.values(written)) {
    expect(w.lesson).toBe("Topic 3.1");
    for (const stage of [w.entry, w.return, w.confirmation]) {
      prompts.add(stage.prompt);
      expect(stage.solution.length).toBeGreaterThan(90);
      if (w.row === 910) expect(stage.prompt).toMatch(/sketch/i);
    }
    const vectors = new Set<string>();
    for (const seed of seeds) {
      const q = periodicTransfer(w.row, seed)!;
      prompts.add(q.prompt);
      vectors.add(JSON.stringify(q.parts.map((p) => p.answer)));
      expect(q.parts.map((p) => p.id)).toEqual(ids.get(w.row));
      for (const p of q.parts) {
        if (p.choices) expect(p.choices).toContain(p.answer);
        else expect(Number.isFinite(p.answer)).toBe(true);
        expect(p.feedback.length).toBeGreaterThan(25);
        const check = periodicRecovery(w.row, p.id)!;
        questions.add(check.returnTask.prompt);
        for (const task of [check.step, check.retry, check.returnTask])
          expect(task.choices).toContain(task.answer);
        expect(Object.keys(check.returnTask.choiceChecks!).sort()).toEqual(
          check.returnTask.choices.filter((x) => x !== check.returnTask.answer).sort(),
        );
      }
    }
    expect(vectors.size).toBe(12);
    expect(periodicRecovery(w.row, "bad")).toBeUndefined();
  }
  expect(prompts.size).toBe(30);
  expect(questions.size).toBe(11);
  expect(periodicTransfer(911, 0)).toBeUndefined();
  expect(periodicRecovery(911, "value")).toBeUndefined();
});
