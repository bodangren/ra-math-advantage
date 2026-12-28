import { expect, it } from "vitest";
import { wavesTransfer } from "@/lib/precalc/practice/waves-transfer";
import { tangentTransfer } from "@/lib/precalc/practice/tangent-transfer";
import { wavesRecovery } from "@/lib/precalc/practice/waves-recovery";
import sheets from "@/curriculum/precalc/skill-checks/waves.json";
const seeds = Array.from({ length: 12 }, (_, i) => i);
const rows = [914, 915, 850, 916, 917];
it.each(rows)("separates twelve tasks, written work and earlier checks for %i", (row) => {
  const answers = new Set(),
    prompts = new Set();
  for (const seed of seeds) {
    const q = wavesTransfer(row, seed)!;
    answers.add(JSON.stringify(q.parts.map((p) => p.answer)));
    prompts.add(q.prompt);
    for (const p of q.parts) {
      if (p.choices) expect(p.choices).toContain(p.answer);
      const r = wavesRecovery(row, p.id)!;
      expect(r.step.prompt).not.toBe(r.retry.prompt);
      expect(r.returnTask.prompt).not.toBe(r.retry.prompt);
      for (const t of [r.step, r.retry, r.returnTask]) expect(t.choices).toContain(t.answer);
    }
    expect(wavesRecovery(row, "none")).toBeUndefined();
  }
  expect(answers.size).toBe(12);
  expect(prompts.size).toBe(12);
  const sheet = Object.values(sheets).find((s) => s.row === row)!;
  const stages: { prompt: string; solution: string; wave?: { points: number[][]; pi: boolean } }[] =
    [sheet.entry, sheet.return, sheet.confirmation];
  for (const s of stages) {
    expect(s.solution.length).toBeGreaterThan(50);
    if (s.wave) {
      expect([915, 850]).toContain(row);
      expect(s.wave.points).toHaveLength(5);
      const pts = s.wave.points;
      for (const [i, [x, y]] of pts.entries()) {
        expect(x).toBe(pts[0][0] + i * (pts[1][0] - pts[0][0]));
        expect(y).toBeCloseTo(
          (pts[0][1] + pts[2][1]) / 2 +
            ((pts[0][1] - pts[2][1]) / 2) * Math.cos((i * Math.PI) / 2) +
            ((pts[1][1] - pts[3][1]) / 2) * Math.sin((i * Math.PI) / 2),
        );
      }
    } else expect([915, 850]).not.toContain(row);
  }
});
it.each(seeds)("maps the correct unit circle coordinate at every quarter turn %i", (s) => {
  const q = wavesTransfer(914, s)!;
  const [coord, a, b, c, m, sym] = q.parts.map((p) => p.answer);
  const sin = q.prompt.includes("sin θ");
  const fn = sin ? Math.sin : Math.cos;
  const start = s / 2 - 3;
  expect(coord).toEqual(sin ? "Vertical" : "Horizontal");
  [a, b, c].forEach((y, i) => expect(y).toBeCloseTo(fn((start + i / 2) * Math.PI)));
  expect(fn(Number(m) * Math.PI)).toBeCloseTo(1);
  expect(Number(m)).toBeGreaterThanOrEqual(start);
  expect(Number(m)).toBeLessThan(start + 2);
  expect(sym).toBe(sin ? "Odd" : "Even");
});
it.each(seeds)("reads the plotted quarter cycles and reconstructs all five points %i", (s) => {
  const g = wavesTransfer(915, s)!;
  const pts = g.wave!.points;
  const ys = pts.map((p) => p[1]);
  const low = Math.min(...ys),
    high = Math.max(...ys);
  const t = pts[4][0] - pts[0][0];
  expect(g.parts.map((p) => p.answer)).toEqual([
    (high - low) / 2,
    (high + low) / 2,
    t,
    1 / t,
    ys[1] > ys[0] ? "Increasing" : "Decreasing",
    ys[0] + ys[1] > high + low ? "Down" : "Up",
  ]);
  const q = wavesTransfer(850, s)!;
  const [basis, a, b, h, d] = q.parts.map((p) => p.answer);
  const f = basis === "Sine" ? Math.sin : Math.cos;
  expect(h).toBe(q.wave!.points[0][0]);
  for (const [x, y] of q.wave!.points)
    expect(Number(a) * f(Number(b) * (x - Number(h)) * Math.PI) + Number(d)).toBeCloseTo(y);
  expect(Number(b) * (q.wave!.points[4][0] - Number(h))).toBe(2);
});
it.each(seeds)("transforms a signed argument and a signed output %i", (s) => {
  const q = wavesTransfer(916, s)!;
  expect(q.prompt).not.toMatch(/(?<!\d)1[xπ]|[+−] 0|-\d/);
  const [, a, fn, slope, shift, d = "0"] = q.prompt
    .split(". Mark")[0]
    .replaceAll("−", "-")
    .match(/= (-?\d+) (sin|cos)\((-?\d*)x ([+-] \d*)π\)(?: ([+-] \d+))?$/)!;
  const b = slope === "" || slope === "-" ? slope + "1" : slope;
  const c = /\d/.test(shift) ? shift : shift + "1";
  const h = -Number(c.replace(" ", "")) / Number(b);
  const P = 2 / Math.abs(+b);
  const f = (x: number) =>
    +a *
      (fn === "sin" ? Math.sin : Math.cos)((Number(b) * x + Number(c.replace(" ", ""))) * Math.PI) +
    Number(d.replace(" ", ""));
  expect(q.parts.map((p) => p.answer)).toEqual([
    Math.abs(+a),
    Number(d.replace(" ", "")),
    P,
    h,
    Math.round(f(h)),
    Math.round(f(h + P / 4)),
  ]);
});
it.each(seeds)("checks the data, direction and residual for a physical model %i", (s) => {
  const q = wavesTransfer(917, s)!;
  const [a, d, t, b, p, r] = q.parts.map((p) => Number(p.answer));
  const [lo, hi, start, next, target, measured] = [...q.prompt.matchAll(/\d+/g)].map((m) => +m[0]);
  expect(d - Math.abs(a)).toBe(lo);
  expect(d + Math.abs(a)).toBe(hi);
  expect(a > 0).toBe(q.prompt.includes("rising"));
  expect(t).toBe(next - start);
  expect(t * b).toBe(2);
  expect(p).toBeCloseTo(a * Math.sin(b * Math.PI * (target - start)) + d);
  expect(r).toBe(measured - p);
});
it.each(seeds)("writes angles and signs in standard form %i", (s) => {
  const texts = [...rows.map((row) => wavesTransfer(row, s)!), tangentTransfer(919, s)!].flatMap(
    (q) => [q.prompt, ...q.parts.flatMap((p) => [p.label, p.feedback])],
  );
  for (const text of texts) expect(text).not.toMatch(/(?<![\d./])[01]π|-\d/);
  expect(wavesTransfer(914, 4)!.prompt).toContain("from θ = −π through θ = π.");
  expect(wavesTransfer(850, 6)!.prompt).toContain("from x = 0 to");
  expect(wavesTransfer(915, s)!.parts[3].label).toContain("exact fraction or decimal");
});
it("leaves unrelated rows alone", () => {
  expect(wavesTransfer(918, 1)).toBeUndefined();
  expect(wavesRecovery(918, "a")).toBeUndefined();
});

it("verifies the written cosine and sine models at every plotted coordinate", () => {
  const sheet = sheets["math.us-hs.skill.write-a-sinusoidal-function-from-its-graph"];
  const { entry: e, return: r, confirmation: c } = sheet;
  for (const [task, formula, f] of [
    [e, "8 cos((x − π)/4) + 5", (x: number) => 8 * Math.cos((x - Math.PI) / 4) + 5],
    [r, "−7 sin(π(x + 4)/6) + 2", (x: number) => -7 * Math.sin((Math.PI * (x + 4)) / 6) + 2],
    [c, "−6 cos((x + π)/2) − 3", (x: number) => -6 * Math.cos((x + Math.PI) / 2) - 3],
    [c, "−6 sin((x − 2π)/2) − 3", (x: number) => -6 * Math.sin((x - 2 * Math.PI) / 2) - 3],
  ] as const) {
    expect(task.solution).toContain(formula);
    for (const [x, y] of task.wave.points)
      expect(f(x * (task.wave.pi ? Math.PI : 1))).toBeCloseTo(y);
  }
});
it("uses correct time units and signed residuals in each written model", () => {
  const sheet = sheets["math.us-hs.skill.model-periodic-contexts-with-sinusoidal-functions"];
  for (const [task, model, expected, observed, residual] of [
    [sheet.entry, 10 - 8 * Math.cos((Math.PI * (21 - 3)) / 12), 10, 9.8, "−0.2"],
    [sheet.return, 4 + 3 * Math.sin((Math.PI * (27 - 6)) / 6), 1, 1.4, "0.4"],
    [sheet.confirmation, 8 - 5 * Math.sin(4 * Math.PI * 0.25), 8, 7.9, "−0.1"],
  ] as const) {
    expect(model).toBeCloseTo(expected);
    expect(observed - model).toBeCloseTo(Number(residual.replace("−", "-")));
    expect(task.solution).toContain("residual is " + residual);
  }
});
it("uses the singular time unit for the first crossing", () => {
  expect(wavesTransfer(917, 0)!.prompt).not.toContain("t = 1 seconds");
});

it("accepts a downward crossing written with either sign of the angular coefficient", () => {
  const { return: task } = Object.values(sheets).find((v) => v.row === 850)!;
  expect(task.solution).toContain("7 sin(−π(x + 4)/6) + 2");
  expect(task.solution).toContain("−7 sin(π(x + 4)/6) + 2");
  if (!("wave" in task)) throw Error("Missing cycle");
  for (const [x, y] of (task.wave as { points: number[][] }).points) {
    for (const sign of [1, -1])
      expect(-7 * sign * Math.sin((sign * Math.PI * (x + 4)) / 6) + 2).toBeCloseTo(y);
  }
});
