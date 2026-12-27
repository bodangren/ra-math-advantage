import { expect, it } from "vitest";
import { modelingTransfer } from "@/lib/precalc/practice/modeling-transfer";
import { modelingRecovery } from "@/lib/precalc/practice/modeling-recovery";
import checks from "@/curriculum/precalc/skill-checks/modeling.json";

const seeds = Array.from({ length: 12 }, (_, i) => i);

it("keeps separate tasks for each stage and routes each missed operation", () => {
  expect(modelingTransfer(820, 0)).toBeUndefined();
  expect(modelingRecovery(820, "constant")).toBeUndefined();
  const earlier = new Set<string>();
  const written = new Set<string>();
  expect(
    Object.values(checks)
      .map((c) => c.row)
      .sort(),
  ).toEqual([821, 890, 962]);
  for (const item of Object.values(checks)) {
    const { row } = item;
    expect(item.lesson).toBe("Topic 1.14");
    for (const stage of [item.entry, item.return, item.confirmation]) {
      written.add(stage.prompt);
      expect(stage.solution.length).toBeGreaterThan(80);
    }
    expect(modelingRecovery(row, "__proto__")).toBeUndefined();
    const tasks = seeds.map((i) => modelingTransfer(row, i)!);
    expect(new Set(tasks.map((q) => q.prompt)).size).toBe(12);
    expect(new Set(tasks.map((q) => JSON.stringify(q.parts.map((p) => p.answer)))).size).toBe(12);
    for (const q of tasks) {
      expect(q.parts.map((p) => p.id)).toEqual(tasks[0].parts.map((p) => p.id));
      for (const p of q.parts) {
        if (typeof p.answer === "string") {
          expect(p.choices).toContain(p.answer);
          expect(new Set(p.choices).size).toBe(p.choices!.length);
        }
        const r = modelingRecovery(row, p.id)!;
        earlier.add(r.title);
        expect(new Set([r.step.prompt, r.retry.prompt, r.returnTask.prompt]).size).toBe(3);
        const t = r.returnTask;
        expect(Object.keys(t.choiceChecks!).sort()).toEqual(
          t.choices.filter((v) => v !== t.answer).sort(),
        );
      }
    }
  }
  expect(written.size).toBe(9);
  expect(earlier.size).toBe(9);
});

it.each(seeds)("solves both variation statements using the printed readings %i", (i) => {
  const q = modelingTransfer(821, i)!;
  const [d, y, next, p, r, z, u, v] = q.prompt.match(/\d+/g)!.map(Number);
  const a = q.prompt.includes("inversely with d²") ? 2 : 1;
  const b = q.prompt.includes("directly with p²") ? 2 : 1;
  const c = q.prompt.includes("inversely with r²") ? 2 : 1;
  expect(q.parts.map((p) => p.answer)).toEqual([
    y * d ** a,
    y * (d / next) ** a,
    "kp" + (b === 2 ? "²" : "") + "/r" + (c === 2 ? "²" : ""),
    z * (u / p) ** b * (r / v) ** c,
  ]);
});

it.each(seeds)("recomputes the line from the six printed percentages %i", (i) => {
  const q = modelingTransfer(890, i)!;
  const [inputs, rates, target, obs] = [...q.prompt.matchAll(/= (\d+(?:, \d+)*)/g)].map((m) =>
    m[1].split(", ").map(Number),
  );
  const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;
  const m =
    inputs.reduce((s, t, j) => s + (t - mean(inputs)) * (rates[j] - mean(rates)), 0) /
    inputs.reduce((s, t) => s + (t - mean(inputs)) ** 2, 0);
  const b = mean(rates) - m * mean(inputs);
  const est = b + m * target[0];
  expect(rates.every((y) => y >= 0 && y <= 100)).toBe(true);
  expect(q.parts.map((p) => p.answer)).toEqual([
    m,
    b,
    est,
    rates[inputs.indexOf(obs[0])] - (b + m * obs[0]),
    est > 100 || est < 0
      ? "Impossible percentage"
      : target[0] > Math.max(...inputs)
        ? "Possible percentage outside the data interval"
        : "Prediction within the data interval",
  ]);
});

it.each(seeds)("tests the mixture equation on both sides of its feasible interval %i", (i) => {
  const q = modelingTransfer(962, i)!;
  const [capacity, volume, mass, rate, goal] = q.prompt.match(/\d+/g)!.map(Number);
  const x = Number(q.parts[2].answer);
  expect(volume + x).toBeGreaterThan(0);
  expect((mass + rate * x) / (volume + x)).toBe(goal);
  expect(q.parts.map((p) => p.answer)).toEqual([
    `(${mass} + ${rate}x)/(${volume} + x)`,
    capacity - volume,
    x,
    x < 0
      ? "Requires a negative addition"
      : x + volume > capacity
        ? "Exceeds the tank capacity"
        : "Feasible",
  ]);
});
