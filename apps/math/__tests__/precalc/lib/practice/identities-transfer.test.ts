import { it, expect } from "vitest";
import { identitiesTransfer } from "@/lib/precalc/practice/identities-transfer";
import { identitiesRecovery } from "@/lib/precalc/practice/identities-recovery";
import sheets from "@/curriculum/precalc/skill-checks/identities.json";
const numbers = (text: string) =>
  [...text.replaceAll("−", "-").matchAll(/-?\d+/g)].map((n) => +n[0]);
const seeds = Array.from({ length: 12 }, (_, s) => s);
const values = (row: number, s: number) => identitiesTransfer(row, s)!.parts.map((p) => p.answer);
it.each(Object.values(sheets))("separates all variants and prior checks for $row", (sheet) => {
  const tasks = seeds.map((s) => identitiesTransfer(sheet.row, s)!);
  expect(new Set(tasks.map((t) => t.prompt)).size).toBe(12);
  expect(new Set(tasks.map((t) => JSON.stringify(t.parts.map((p) => p.answer)))).size).toBe(12);
  for (const q of tasks) {
    expect(q.parts.map((p) => p.id)).toEqual(tasks[0].parts.map((p) => p.id));
    for (const p of q.parts) {
      if (p.choices) {
        expect(p.choices).toContain(p.answer);
        expect(new Set(p.choices).size).toBe(p.choices.length);
      } else expect(Number.isFinite(p.answer)).toBe(true);
      const r = identitiesRecovery(sheet.row, p.id)!;
      expect(new Set([r.step.prompt, r.retry.prompt, r.returnTask.prompt]).size).toBe(3);
      for (const t of [r.step, r.retry, r.returnTask]) expect(t.choices).toContain(t.answer);
      expect(Object.keys(r.returnTask.choiceChecks!).sort()).toEqual(
        r.returnTask.choices.filter((a) => a !== r.returnTask.answer).sort(),
      );
    }
  }
  expect(identitiesRecovery(sheet.row, "other")).toBeUndefined();
  expect(new Set([sheet.entry, sheet.return, sheet.confirmation].map((t) => t.prompt)).size).toBe(
    3,
  );
});
it.each(seeds)("checks symmetry and strictness on a shifted cycle %i", (s) => {
  const q = identitiesTransfer(852, s)!;
  const [k, m, , target] = numbers(q.prompt);
  const [h, alpha, first, last, region, boundary] = values(852, s);
  expect(h).toBe(target / 2);
  expect((Number(alpha) * Math.PI) / 6).toBeCloseTo(Math.asin(Number(h)));
  const roots = Array.from({ length: 12 }, (_, i) => k * 6 + i).filter(
    (i) => Math.abs(Math.sin((i * Math.PI) / 6) - Number(h)) < 1e-7,
  );
  expect([first, last]).toEqual(roots);
  expect(m - k).toBe(2);
  const middle = Math.sin(((Number(first) + Number(last)) * Math.PI) / 12);
  expect(region === "Between").toBe(
    /[>≥]/.test(q.prompt) ? middle > Number(h) : middle < Number(h),
  );
  expect(boundary === "Both").toBe(/[≥≤]/.test(q.prompt));
});
it.each(seeds)("checks the original quotients, zeros and ranges %i", (s) => {
  const q = identitiesTransfer(922, s)!;
  const [x, y, k, d] = numbers(q.prompt);
  const [sec, csc, cot, pole, zero, range] = values(922, s);
  for (const [i, value] of [sec, csc, cot].entries()) {
    const [a, b] = String(value).replace("−", "-").split("/").map(Number);
    expect(a / b).toBeCloseTo([Math.hypot(x, y) / x, Math.hypot(x, y) / y, x / y][i]);
  }
  expect(pole).toBe(k + 1);
  expect(zero).toBe(k + 0.5);
  expect(range).toBe(d - 2);
});
it.each(seeds)("checks both identities with signed coordinates %i", (s) => {
  const q = identitiesTransfer(923, s)!;
  const [a, r, b, , c, t] = numbers(q.prompt);
  const [y, square, double, sum, difference, domain] = values(923, s);
  const alpha = Math.acos(a / r) * (q.prompt.includes("below") ? -1 : 1),
    beta = Math.atan2(c, b);
  expect(y).toBeCloseTo(Math.sin(alpha) * r);
  expect(square).toBe(q.prompt.includes(" tan²") ? "sec² α" : "csc² α");
  expect(double).toBeCloseTo(Math.sin(2 * alpha) * r * r);
  expect(sum).toBeCloseTo(Math.sin(alpha + beta) * r * t);
  expect(difference).toBeCloseTo(Math.cos(alpha - beta) * r * t);
  expect(domain).toBe(q.prompt.includes(" tan²") ? "cos α ≠ 0" : "sin α ≠ 0");
});
it.each(seeds)(
  "keeps all solutions of the numerator and applies the original restriction %i",
  (s) => {
    const q = identitiesTransfer(924, s)!;
    const [k, m] = numbers(q.prompt);
    const [rewrite, factor, extreme, allowed, count] = values(924, s);
    const direction = q.prompt.includes("−cos(2x)") ? -1 : 1;
    expect(rewrite).toBe(direction > 0 ? "1 − 2u²" : "2u² − 1");
    const f = (x: number) =>
      direction * Math.cos(2 * x) + (q.prompt.includes("+ sin") ? 1 : -1) * Math.sin(x);
    expect(f(Math.asin(Number(factor)))).toBeCloseTo(0);
    expect(Math.abs(Number(factor))).toBe(0.5);
    expect(f((Number(extreme) * Math.PI) / 2)).toBeCloseTo(0);
    expect(Number(extreme) / 2).toBeGreaterThanOrEqual(k);
    expect(Number(extreme) / 2).toBeLessThan(m);
    const all = Array.from({ length: 12 }, (_, i) => (k + i / 6) * Math.PI).filter(
      (x) => Math.abs(f(x)) < 1e-7,
    );
    const ok = all.filter(
      (x) => Math.abs(q.prompt.includes("/ cos") ? Math.cos(x) : Math.sin(x)) > 1e-7,
    );
    expect(count).toBe(ok.length);
    expect(allowed === "Yes").toBe(ok.length === 3);
  },
);
it("returns no activity for an unrelated skill", () => {
  expect(identitiesTransfer(1, 0)).toBeUndefined();
  expect(identitiesRecovery(1, "x")).toBeUndefined();
});
it("varies ratio and identity choice positions across the practice cycle", () => {
  for (const [row, id] of [
    [922, "sec"],
    [922, "csc"],
    [922, "cot"],
    [924, "rewrite"],
  ] as const) {
    const positions = seeds.map((s) => {
      const p = identitiesTransfer(row, s)!.parts.find((p) => p.id === id)!;
      return p.choices!.indexOf(String(p.answer));
    });
    expect(new Set(positions).size).toBeGreaterThanOrEqual(2);
  }
});

it("keeps the keys of saved attempts and prints angles in plain form", () => {
  // A saved attempt stores no seed or version. A new order would give it a different question.
  expect(seeds.map((s) => values(852, s)[2])).toEqual([
    -35, -29, -23, -17, -11, -5, 1, 7, 13, 19, 25, 31,
  ]);
  for (const row of [852, 922, 923, 924])
    for (const s of seeds) {
      const q = identitiesTransfer(row, s)!;
      expect(JSON.stringify([q.prompt, q.parts.map((p) => p.feedback)])).not.toMatch(/-\d|\b0π/);
    }
});
