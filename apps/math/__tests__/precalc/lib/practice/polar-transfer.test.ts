import { expect, it } from "vitest";
import { polarTransfer } from "@/lib/precalc/practice/polar-transfer";
import { polarRecovery } from "@/lib/precalc/practice/polar-recovery";
import written from "@/curriculum/precalc/skill-checks/polar.json";

const seeds = Array.from({ length: 12 }, (_, i) => i);
const angles = ["0", "π/6", "π/4", "π/3", "π/2", "2π/3", "3π/4", "π", "4π/3", "3π/2", "5π/3", "2π"];
function angle(label: string) {
  const [, n, d] = label.match(/^(\d*)π(?:\/(\d+))?$/) ?? [];
  return label === "0" ? 0 : (Number(n || 1) * Math.PI) / Number(d || 1);
}
it.each(seeds)("checks signed plotting, the first pole and the trace for curve %i", (s) => {
  const task = polarTransfer(925, s)!;
  expect(task.prompt).not.toContain("+ −");
  const [, aa, bb, kk, mark] = task.prompt.match(
    /r = (?:(\d+) )?([+−]? ?\d+) cos\((\d?)θ\).*θ = ([^ ]+) radians/,
  )!;
  const a = Number(aa || 0),
    b = Number(bb.replace("−", "-").replace(" ", "")),
    k = Number(kk || 1);
  const r = (x: number) => a + b * Math.cos(k * x);
  const t = angle(mark);
  const [family, radius, , , , ray, pole, quad, count] = task.parts.map((p) => p.answer);
  expect(family).toEqual(
    a
      ? "Inner-loop limaçon"
      : k === 1
        ? "Circle"
        : k === 2
          ? "Four-petal rose"
          : "Three-petal rose",
  );
  expect(radius).toBeCloseTo(r(t));
  const samples = task.parts.slice(2, 5);
  expect(samples.map((p) => p.id)).toEqual(["r1", "r2", "r3"]);
  const times = samples.map((p) => angle(p.label.split("θ = ")[1]));
  expect([t, ...times].sort((a, b) => a - b)).toEqual(
    [0, 1, 2, 3].map((h) => (h * Math.PI) / (2 * k)),
  );
  samples.forEach((sample, i) => expect(sample.answer).toBeCloseTo(r(times[i])));
  expect(angles).toContain(ray);
  expect(angles).toContain(pole);
  expect(Math.abs(r(t)) * Math.cos(angle(String(ray)))).toBeCloseTo(r(t) * Math.cos(t));
  expect(Math.abs(r(t)) * Math.sin(angle(String(ray)))).toBeCloseTo(r(t) * Math.sin(t));
  const end = angle(String(pole));
  expect(end).toBeGreaterThan(t);
  expect(r(end)).toBeCloseTo(0);
  for (let j = 1; j < 100; j++)
    expect(Math.sign(r(t + (j * (end - t)) / 100))).toBe(Math.sign(r(t)));
  const u = t + 0.00001;
  const x = r(u) * Math.cos(u),
    y = r(u) * Math.sin(u);
  expect(quad).toBe(x > 0 ? (y > 0 ? "I" : "IV") : y > 0 ? "II" : "III");
  expect(count).toBe(Math.abs(r(0.21) + r(0.21 + Math.PI)) < 1e-8 ? 2 : 1);
});
it.each(seeds)(
  "separates signed radius from distance and estimates with the secant for %i",
  (s) => {
    const task = polarTransfer(926, s)!;
    const [, table, t] = task.prompt
      .replaceAll("−", "-")
      .match(/are (.*)\. The radius.*θ = (\d+(?:\.\d+)?)/)!;
    const [a, b, c] = [...table.matchAll(/\((\d+), (-?\d+)\)/g)].map((m) => [
      Number(m[1]),
      Number(m[2]),
    ]);
    expect(a[0]).toBeLessThan(+t);
    expect(+t).toBeLessThan(b[0]);
    expect(a[1] * b[1]).toBeGreaterThan(0);
    const abs = (p: number[]) => Math.abs(p[1]);
    const far = [a, b, c].sort((p, q) => abs(q) - abs(p));
    expect(abs(far[0])).toBeGreaterThan(abs(far[1]));
    expect(task.parts.map((p) => p.answer)).toEqual([
      abs(b) > abs(a) ? "Increasing" : "Decreasing",
      (c[1] - a[1]) / (c[0] - a[0]),
      (abs(c) - abs(a)) / (c[0] - a[0]),
      a[1] + ((+t - a[0]) * (b[1] - a[1])) / (b[0] - a[0]),
      far[0][0],
    ]);
  },
);
it.each(Object.values(written))("keeps the $row questions and checks distinct", (sheet) => {
  const tasks = seeds.map((s) => polarTransfer(sheet.row, s)!);
  expect(new Set(tasks.map((q) => q.prompt)).size).toBe(12);
  expect(new Set(tasks.map((q) => JSON.stringify(q.parts.map((p) => p.answer)))).size).toBe(12);
  for (const q of tasks) {
    expect(q.parts.map((p) => p.id)).toEqual(tasks[0].parts.map((p) => p.id));
    for (const part of q.parts) {
      if (part.choices) {
        expect(part.choices).toContain(part.answer);
        expect(new Set(part.choices).size).toBe(part.choices.length);
      } else expect(Number.isInteger(Number(part.answer) * 16)).toBe(true);
      const r = polarRecovery(sheet.row, part.id)!;
      for (const task of [r.step, r.retry, r.returnTask])
        expect(task.choices).toContain(task.answer);
      expect(Object.keys(r.returnTask.choiceChecks!).sort()).toEqual(
        r.returnTask.choices.filter((c) => c !== r.returnTask.answer).sort(),
      );
    }
  }
  expect(polarRecovery(sheet.row, "other")).toBeUndefined();
  expect(new Set([sheet.entry.prompt, sheet.return.prompt, sheet.confirmation.prompt]).size).toBe(
    3,
  );
});
it("rejects unrelated skills", () => {
  expect(polarTransfer(912, 0)).toBeUndefined();
  expect(polarRecovery(912, "radius")).toBeUndefined();
});

it("prints negative numbers with one sign and no extra brackets", () => {
  for (const row of [925, 926])
    for (const s of seeds) {
      const q = polarTransfer(row, s)!;
      expect([q.prompt, ...q.parts.map((p) => p.feedback)].join(" ")).not.toMatch(/-\d|− \(\d/);
    }
});
