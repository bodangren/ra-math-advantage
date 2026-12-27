import { lessonChecks } from "@/lib/precalc/lesson-checks";
import { expect, it } from "vitest";
import { selectionTransfer } from "@/lib/precalc/practice/selection-transfer";
import { selectionRecovery } from "@/lib/precalc/practice/selection-recovery";
import written from "@/curriculum/precalc/skill-checks/selection.json";

const seeds = Array.from({ length: 12 }, (_, i) => i);
const numbers = (s: string) => s.replaceAll("−", "-").split(", ").map(Number);

it.each(seeds)(
  "separates the observed time interval from the pump's operating interval %i",
  (seed) => {
    const { prompt, parts } = selectionTransfer(888, seed)!;
    const [stop, a, b, c, d, initial, rate, t] = [...prompt.matchAll(/\d+/g)].map((m) =>
      Number(m[0]),
    );
    expect([a, b, c, d]).not.toContain(t);
    expect(a).toBeLessThan(b);
    expect(b).toBeLessThan(c);
    expect(c).toBeLessThan(d);
    expect(d).toBeLessThanOrEqual(stop);
    expect(parts.map((p) => p.answer)).toEqual([
      initial + rate * t,
      t < a || t > d ? "Extrapolation" : "Interpolation",
      t > stop ? "After shutdown" : "During operation",
    ]);
  },
);

it.each(seeds)(
  "checks the model against all five printed data pairs and the separate prediction %i",
  (seed) => {
    const { prompt, parts } = selectionTransfer(889, seed)!;
    const [, inputs, outputs, prediction, x] = prompt.match(
      /Inputs are (.+?)\. Outputs are (.+?)\. A separate model predicts (−?\d+) at x = (\d+)\./,
    )!;
    const xs = numbers(inputs);
    const ys = numbers(outputs);
    expect(xs).toHaveLength(5);
    expect(ys).toHaveLength(5);
    const gaps = xs.slice(1).map((v, i) => v - xs[i]);
    const spacing =
      new Set(gaps).size === 1 ? "All five" : gaps[0] === gaps[1] ? "First four" : "Last four";
    // Divided differences work on the entire table, even when spacing changes.
    let row = ys;
    let degree = 0;
    while (new Set(row).size > 1) {
      degree++;
      row = row.slice(1).map((v, i) => (v - row[i]) / (xs[i + degree] - xs[i]));
    }
    expect(degree).toBeLessThanOrEqual(3);
    expect(parts.map((p) => p.answer)).toEqual([
      (ys[1] - ys[0]) / gaps[0],
      spacing,
      ["Constant", "Linear", "Quadratic", "Cubic"][degree],
      ys[xs.indexOf(Number(x))] - Number(prediction.replace("−", "-")),
    ]);
  },
);

it("varies prompts and keys, routes all seven operations and provides separate written checks", () => {
  const checks = new Set<string>();
  const prompts = new Set<string>();
  expect(selectionTransfer(890, 0)).toBeUndefined();
  expect(selectionRecovery(890, "rate")).toBeUndefined();
  expect(Object.values(written).map((s) => s.row)).toEqual([888, 889]);
  for (const sheet of Object.values(written)) {
    for (const q of [sheet.entry, sheet.return, sheet.confirmation]) {
      expect(q.solution.length).toBeGreaterThan(60);
      prompts.add(q.prompt);
    }
    const tasks = seeds.map((i) => selectionTransfer(sheet.row, i)!);
    expect(new Set(tasks.map((t) => t.prompt)).size).toBe(12);
    expect(new Set(tasks.map((t) => JSON.stringify(t.parts.map((p) => p.answer)))).size).toBe(12);
    expect(selectionRecovery(sheet.row, "constructor")).toBeUndefined();
    for (const t of tasks) {
      expect(t.parts.map((p) => p.id)).toEqual(
        sheet.row === 888
          ? ["prediction", "location", "validity"]
          : ["rate", "spacing", "family", "residual"],
      );
      for (const p of t.parts) {
        if (typeof p.answer === "string") expect(p.choices).toContain(p.answer);
        const check = selectionRecovery(sheet.row, p.id)!;
        checks.add(check.title);
        expect(new Set([check.step, check.retry, check.returnTask].map((q) => q.prompt)).size).toBe(
          3,
        );
        const q = check.returnTask;
        expect(Object.keys(q.choiceChecks!).sort()).toEqual(
          q.choices.filter((c) => c !== q.answer).sort(),
        );
      }
    }
  }
  expect(checks.size).toBe(7);
  expect(prompts.size).toBe(6);
});

it("uses all three degrees for each set of inputs", () => {
  const models = new Map<string, Set<string>>();
  for (const i of seeds) {
    const q = selectionTransfer(889, i)!;
    const inputs = q.prompt.split(".")[0];
    const families = models.get(inputs) ?? new Set<string>();
    families.add(String(q.parts[2].answer));
    models.set(inputs, families);
  }
  for (const families of models.values())
    expect(families).toEqual(new Set(["Linear", "Quadratic", "Cubic"]));
});

it("keeps the Topic 1.3 confirmation available as independent work", () => {
  const q = selectionRecovery(889, "family")!;
  for (const task of [q.step, q.retry, q.returnTask])
    expect(task.prompt).not.toBe(lessonChecks["1.3"][0].confirmation?.prompt);
});
