import { expect, it } from "vitest";
import { vectorsTransfer } from "@/lib/precalc/practice/vectors-transfer";
import { vectorsRecovery } from "@/lib/precalc/practice/vectors-recovery";
import written from "@/curriculum/precalc/skill-checks/vectors.json";

const seeds = Array.from({ length: 12 }, (_, i) => i);
const pair = (x: number, y: number) => "⟨" + x + ", " + y + "⟩";
const deg = (r: number) => Math.round((r * 1800) / Math.PI) / 10;
it.each(seeds)("checks angles from both triangle and component data for %i", (s) => {
  for (const row of [934, 966]) {
    const q = vectorsTransfer(row, s)!;
    const [[a, b], [c, d]] = [...q.prompt.matchAll(/⟨(-?\d+), (-?\d+)⟩/g)].map((m) => [
      +m[1],
      +m[2],
    ]);
    const dot = a * c + b * d,
      cos = dot / (Math.hypot(a, b) * Math.hypot(c, d));
    const angle = deg(Math.acos(cos));
    expect(q.parts.map((p) => p.answer)).toEqual(
      row === 934
        ? ["Segment AB", (c - a) ** 2 + (d - b) ** 2, cos, angle]
        : [dot, angle, a + c, b + d, "√" + ((a + c) ** 2 + (b + d) ** 2)],
    );
  }
});
it.each(seeds)(
  "checks signed components, direction, operations and a positive divisor for %i",
  (s) => {
    const q = vectorsTransfer(935, s)!;
    const [[a, b], [c, d], [u, v]] = [...q.prompt.matchAll(/[⟨(](-?\d+), (-?\d+)[⟩)]/g)].map(
      (m) => [+m[1], +m[2]],
    );
    const x = c - a,
      y = d - b;
    expect(q.parts.map((p) => p.answer)).toEqual([
      pair(x, y),
      Math.hypot(x, y),
      deg((Math.atan2(y, x) + 2 * Math.PI) % (2 * Math.PI)),
      pair(x + u, y + v),
      pair(-2 * x, -2 * y),
      x * u + y * v,
    ]);
    const task = vectorsTransfer(965, s)!;
    const [, h, k, scale] = task.prompt.match(/⟨(-?\d+), (-?\d+)⟩.*w = (-?\d+)u/)!;
    const length = Math.hypot(+h, +k);
    expect(task.parts.map((p) => p.answer)).toEqual([
      length,
      +h / length,
      +k / length,
      +scale === 1
        ? "Same direction"
        : +scale === -1
          ? "Opposite direction"
          : "Length differs from one",
      "No direction",
    ]);
  },
);
it.each(seeds)("checks position, displacement, velocity, construction and speed for %i", (s) => {
  const q = vectorsTransfer(936, s)!;
  const [, a, b] = q.prompt.match(/⟨(-?\d+)t, (-?\d+)\(5 − t²\)⟩/)!;
  const x = +a,
    y = 4 * Number(b);
  expect(q.parts.map((p) => p.answer)).toEqual([
    pair(x, y),
    pair(3 * x, -y),
    pair(2 * x, -2 * y),
    pair(x, -y),
    Math.hypot(x, y),
  ]);
  const rule = vectorsTransfer(967, s)!;
  const [[p, r], [m, n]] = [...rule.prompt.matchAll(/\((-?\d+), (-?\d+)\)/g)].map((k) => [
    +k[1],
    +k[2],
  ]);
  const u = (m - p) / 3,
    v = (n - r) / 3;
  expect(rule.parts.map((p) => p.answer)).toEqual([
    pair(p - 2 * u, r - 2 * v),
    u,
    v,
    pair(m + 2 * u, n + 2 * v),
    Math.hypot(u, v),
    "√" + ((m + 2 * u) ** 2 + (n + 2 * v) ** 2),
    7 * Math.hypot(u, v),
  ]);
});
it.each(Object.values(written))("checks each variant and earlier question of $row", (sheet) => {
  const qs = seeds.map((s) => vectorsTransfer(sheet.row, s)!);
  expect(new Set(qs.map((q) => q.prompt)).size).toBe(12);
  expect(new Set(qs.map((q) => JSON.stringify(q.parts.map((p) => p.answer)))).size).toBe(12);
  for (const q of qs) {
    expect(q.parts.map((p) => p.id)).toEqual(qs[0].parts.map((p) => p.id));
    for (const p of q.parts) {
      if (p.choices) {
        expect(p.choices).toContain(p.answer);
        expect(new Set(p.choices).size).toBe(p.choices.length);
      } else expect(Number.isFinite(p.answer)).toBe(true);
      const rec = vectorsRecovery(sheet.row, p.id)!;
      for (const r of [rec.step, rec.retry, rec.returnTask]) expect(r.choices).toContain(r.answer);
      expect(Object.keys(rec.returnTask.choiceChecks!).sort()).toEqual(
        rec.returnTask.choices.filter((v) => v !== rec.returnTask.answer).sort(),
      );
    }
  }
  expect(vectorsRecovery(sheet.row, "other")).toBeUndefined();
  expect(new Set([sheet.entry.prompt, sheet.return.prompt, sheet.confirmation.prompt]).size).toBe(
    3,
  );
});
it("does not use vector questions for other skills", () => {
  expect(vectorsTransfer(919, 0)).toBeUndefined();
  expect(vectorsRecovery(919, "x")).toBeUndefined();
});
it.each(seeds)("does not give away coordinate magnitudes in choices for %i", (s) => {
  for (const row of [935, 936, 967]) {
    for (const p of vectorsTransfer(row, s)!.parts) {
      if (p.choices) {
        const magnitudes = p.choices.map((c) => c.replaceAll("-", ""));
        expect(new Set(magnitudes).size, p.id).toBeGreaterThan(1);
      }
    }
  }
  const rule = vectorsTransfer(967, s)!;
  const [[p, r], [m, n]] = [...rule.prompt.matchAll(/\((-?\d+), (-?\d+)\)/g)].map((t) => [
    +t[1],
    +t[2],
  ]);
  expect(rule.parts[0].choices).toContain(pair(p, r));
  expect(rule.parts[3].choices).toContain(pair(m, n));
});
it("checks the exact principal range and separates length from direction", () => {
  expect(vectorsRecovery(934, "angle")!.step.prompt).toMatch(/exact range/);
  expect(vectorsTransfer(965, 2)!.parts[3].label).toMatch(/length first/i);
});
it("compares distance from the origin with the full trip on each written form", () => {
  const w = Object.values(written).find((x) => x.row === 967)!;
  for (const [sheet, final, travel] of [
    [w.entry, "√370", "25"],
    [w.return, "10√2", "6√13"],
    [w.confirmation, "√53", "16"],
  ] as const) {
    expect(sheet.prompt).toMatch(/distance from the origin.*distance traveled/);
    expect(sheet.solution).toContain(final + " m");
    expect(sheet.solution).toContain(travel + " m");
  }
});
