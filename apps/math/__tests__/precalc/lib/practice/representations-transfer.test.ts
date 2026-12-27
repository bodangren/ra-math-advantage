import { expect, it } from "vitest";
import { representationsTransfer } from "@/lib/precalc/practice/representations-transfer";
import { representationsRecovery } from "@/lib/precalc/practice/representations-recovery";

const rows = [818, 883, 767, 884, 885];
const factors = (t: string) =>
  Array.from(t.matchAll(/\(x ([−+]) (\d+)\)/g), (m) => (m[1] === "−" ? 1 : -1) * Number(m[2]));
const integers = (t: string) =>
  t
    .replaceAll("−", "-")
    .replace(/([+-]) /g, "$1")
    .match(/[+-]?\d+/g)!
    .map(Number);
it.each(rows)("checks the math and recovery of all twelve problems for %i", (row) => {
  const prompts = new Set<string>();
  const sets = new Set<string>();
  let ids: string[] | undefined;
  for (let seed = 0; seed < 12; seed++) {
    const { prompt, parts } = representationsTransfer(row, seed)!;
    prompts.add(prompt);
    expect(prompt).toMatch(/on paper/i);
    const answers = parts.map((p) => p.answer);
    sets.add(JSON.stringify(answers));
    ids ??= parts.map((p) => p.id);
    expect(parts.map((p) => p.id)).toEqual(ids);
    expect(new Set(ids).size).toBe(parts.length);
    for (const p of parts) {
      if (typeof p.answer === "number") expect(Number.isInteger(p.answer * 2)).toBe(true);
      else expect(p.choices).toContain(p.answer);
      const check = representationsRecovery(row, p.id)!;
      expect(check.earlierLesson).toMatch(/^Integrated Math [23], Lesson /);
      const tasks = [check.step, check.retry, check.returnTask];
      expect(new Set(tasks.map((t) => t.prompt)).size).toBe(3);
      for (const t of tasks) {
        expect(t.choices).toContain(t.answer);
        expect(t.explanation.length).toBeGreaterThan(10);
      }
      const t = check.returnTask;
      const wrong = t.choices.filter((v) => v !== t.answer);
      expect(Object.keys(t.choiceChecks!).sort()).toEqual(wrong.sort());
      for (const v of wrong) expect(t.choiceChecks![v]).toMatch(/\?$/);
    }
    const [a, b, c, d] = answers.map(Number);
    if (row === 818) {
      const roots = factors(prompt);
      const [u, v] = roots.slice(2);
      const h = roots.slice(0, 2).find((x) => x === u || x === v)!;
      const z = roots.slice(0, 2).find((x) => x !== h)!;
      expect([u, v]).toContain(h);
      expect(a).toBe(h);
      expect(b).toBe(u === h ? v : u);
      expect(a).not.toBe(b);
      expect(z).not.toBe(b);
      expect(c * (a - b)).toBe(a - z);
    }
    if (row === 883) {
      const [u, v, z, p] = integers(prompt.split("Use")[0]);
      expect(u * u + a * u + b).toBe(0);
      expect(v * v + a * v + b).toBe(0);
      expect(c + z).toBe(0);
      expect(d + p).toBe(0);
      expect(new Set([u, v, z, p]).size).toBe(4);
    }
    if (row === 767) {
      const [lead, linear, end] = integers(prompt);
      const [root] = factors(prompt);
      expect(a).toBe(lead);
      expect(b).toBe(root * a);
      for (const x of [-3, -1, 0, 2, 4])
        expect((x - root) * (a * x * x + b * x + c) + d).toBe(lead * x ** 3 + linear * x + end);
      expect(d).not.toBe(0);
    }
    if (row === 884) {
      expect(prompt).not.toContain("x^1");
      const [scale, shift, n, k = 1] = integers(prompt);
      let coefficients = [1],
        pascal = [1];
      for (let i = 0; i < n; i++) {
        const expand = (v: number[], s: number, t: number) =>
          Array.from({ length: v.length + 1 }, (_, j) => s * (v[j - 1] ?? 0) + t * (v[j] ?? 0));
        coefficients = expand(coefficients, scale, shift);
        pascal = expand(pascal, 1, 1);
      }
      expect(a).toBe(pascal[k]);
      expect(b).toBe(coefficients[k]);
      const x = prompt.includes(
        "Add the signed coefficients of even powers and subtract those of odd powers",
      )
        ? -1
        : 1;
      if (x === 1) expect(prompt).toContain("Add all coefficients");
      expect(answers[2]).toBe(x < 0 ? "x = −1" : "x = 1");
      expect(coefficients.reduce((sum, v, i) => sum + v * x ** i, 0)).toBe(
        (scale * x + shift) ** n,
      );
    }
    if (row === 885) {
      expect(prompt).toContain("vertical and horizontal asymptotes");
      expect(prompt).toContain("label the hole");
      const [m, n, r, s] = integers(prompt);
      const top = (x: number) => x * x + m * x + n;
      const bottom = (x: number) => x * x + r * x + s;
      expect(new Set([a, b, c]).size).toBe(3);
      expect([top(a), bottom(a), top(c), bottom(b)]).toEqual([0, 0, 0, 0]);
      for (const x of [-4, 0, 4, 9]) expect(top(x)).toBe(bottom(x) + d * (x - a));
    }
  }
  expect(prompts.size).toBe(12);
  expect(sets.size).toBe(12);
  expect(representationsRecovery(row, "other")).toBeUndefined();
});
it("does not capture another family", () => {
  expect(representationsTransfer(872, 0)).toBeUndefined();
  expect(representationsRecovery(872, "hole")).toBeUndefined();
});
