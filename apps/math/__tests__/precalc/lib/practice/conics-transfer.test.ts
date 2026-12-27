import { it, expect } from "vitest";
import { conicsTransfer } from "@/lib/precalc/practice/conics-transfer";
import { conicsRecovery } from "@/lib/precalc/practice/conics-recovery";
import written from "@/curriculum/precalc/skill-checks/conics.json";

const seeds = Array.from({ length: 12 }, (_, i) => i);
it.each(Object.values(written))("checks every prompt, missed part and return for $row", (w) => {
  const tasks = seeds.map((s) => conicsTransfer(w.row, s)!);
  expect(new Set(tasks.map((q) => q.prompt)).size).toEqual(12);
  expect(new Set(tasks.map((q) => JSON.stringify(q.parts.map((p) => p.answer)))).size).toEqual(12);
  for (const q of tasks) {
    expect(q.parts.map((p) => p.id)).toEqual(tasks[0].parts.map((p) => p.id));
    for (const p of q.parts) {
      if (p.choices) {
        expect(p.choices).toContain(p.answer);
        expect(new Set(p.choices).size).toBe(p.choices.length);
      } else expect(Number.isInteger(Number(p.answer) * 16)).toBe(true);
      const c = conicsRecovery(w.row, p.id)!;
      for (const t of [c.step, c.retry, c.returnTask]) expect(t.choices).toContain(t.answer);
      expect(Object.keys(c.returnTask.choiceChecks!).sort()).toEqual(
        c.returnTask.choices.filter((x) => x !== c.returnTask.answer).sort(),
      );
    }
  }
  expect(new Set([w.entry.prompt, w.return.prompt, w.confirmation.prompt]).size).toBe(3);
  expect(conicsRecovery(w.row, "otherPart")).toBeUndefined();
});
it("ignores unrelated rows", () => {
  expect(conicsTransfer(930, 0)).toBeUndefined();
  expect(conicsRecovery(930, "point")).toBeUndefined();
});
it.each(seeds)("uses both implicit branches and two points on one branch for %i", (s) => {
  const { prompt, parts } = conicsTransfer(931, s)!;
  const [, c, r, px, py, a, b, branch] = prompt.match(
    /x² \+ (\d*)y² = (\d+).*P = \((-?\d+), (-?\d+)\).*x = (-?\d+) to x = (-?\d+) on the (upper|lower)/,
  )!;
  const d = Number(c || 1);
  const y = (x: number) => Math.sqrt((+r - x * x) / d);
  const sign = branch === "upper" ? 1 : -1;
  const slope = (sign * (y(+b) - y(+a))) / (+b - +a);
  expect(parts.map((p) => p.answer)).toEqual([
    +px * +px + d * +py * +py === +r ? "Yes" : "No",
    y(+a),
    -y(+a),
    "No",
    Math.sqrt(+r),
    slope > 0 ? "Increasing" : "Decreasing",
    slope,
  ]);
});
it.each(seeds)("checks the expanded equation at its center or vertex for %i", (s) => {
  const { prompt, parts } = conicsTransfer(932, s)!;
  const [, B, C, D, M] = prompt.match(/x²( [−+] \d*y²)?( [−+] \d*x)( [−+] \d*y) = (-?\d+)/)!;
  function coeff(x: string) {
    return (x.includes("−") ? -1 : 1) * Number(x.match(/\d+/)?.[0] ?? 1);
  }
  const b = B ? coeff(B) : 0,
    c = coeff(C),
    d = coeff(D);
  const [family, h, k, square, zero] = parts.map((p) => p.answer);
  expect(c + 2 * +h).toBe(0);
  if (b) expect(2 * b * +k + d).toBe(0);
  const value = +h * +h + b * +k * +k + c * +h + d * +k;
  expect(+M - value).toBe(b ? 36 : 0);
  expect(square).toBe(+h * +h);
  expect(family).toBe(b < 0 ? "Hyperbola" : b === 0 ? "Parabola" : b === 1 ? "Circle" : "Ellipse");
  expect(zero).toBe(b < 0 ? "Two lines" : b === 0 ? "One line" : "One point");
});
it.each(seeds)("keeps the vertex, orientation and point in the constructed rule for %i", (s) => {
  const { prompt, parts } = conicsTransfer(964, s)!;
  const [v, p, q] = [...prompt.matchAll(/\((-?\d+), (-?\d+)\)/g)].map((m) => [+m[1], +m[2]]);
  const i = prompt.includes("horizontal") ? 1 : 0;
  const u = p[i] - v[i];
  const a = (p[1 - i] - v[1 - i]) / (u * u);
  expect(parts.map((p) => p.answer)).toEqual([
    i ? "y" : "x",
    u,
    u * u,
    a,
    q[1 - i] - v[1 - i] === a * (q[i] - v[i]) ** 2 ? "Yes" : "No",
  ]);
});
it.each(seeds)(
  "substitutes a common parameter and checks interval, branch and inverse for %i",
  (s) => {
    const { prompt, parts } = conicsTransfer(933, s)!;
    const [, A, op, B] = prompt.match(/²\/(\d+) ([+−]) .*²\/(\d+) = 1/)!;
    const [a, b, identity, interval, other, inverse] = parts.map((p) => p.answer);
    expect(+a * +a).toBe(+A);
    expect(+b * +b).toBe(+B);
    expect(prompt).toContain("interval containing t = 0");
    expect(+a < 0).toBe(prompt.includes("left branch"));
    expect(+b).toBeGreaterThan(0);
    const hyp = op === "−";
    for (const t of [-1.1, 0, 0.8]) {
      const x = +a * (hyp ? 1 / Math.cos(t) : Math.cos(t));
      const y = +b * (hyp ? Math.tan(t) : Math.sin(t));
      expect((x * x) / +A + ((hyp ? -1 : 1) * y * y) / +B).toBeCloseTo(1);
    }
    expect(identity).toBe(hyp ? "sec² t − tan² t = 1" : "cos² t + sin² t = 1");
    expect(interval).toBe(hyp ? "(−π/2, π/2)" : "[0, 2π)");
    expect(other).toBe(hyp ? "A" : "B");
    const [, m, t] = prompt.match(/y = x² \+ (\d+).*x = (\d+)\./)!;
    expect(inverse).toBe(+t * +t + +m);
  },
);
it("checks a vertical tangent separately and labels the coefficient of each square", () => {
  expect(conicsTransfer(932, 3)!.parts[0].feedback).toMatch(/coefficients of x² and y²/);
  const { confirmation } = Object.values(written).find((x) => x.row === 931)!;
  expect(confirmation.prompt).toContain("Δx/Δy");
  expect(confirmation.solution).toMatch(/vertical.*0\/6/);
});
