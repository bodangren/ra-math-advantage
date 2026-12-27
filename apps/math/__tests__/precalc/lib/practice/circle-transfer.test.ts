import { expect, it } from "vitest";
import { circleTransfer } from "@/lib/precalc/practice/circle-transfer";
import { circleRecovery } from "@/lib/precalc/practice/circle-recovery";
import written from "@/curriculum/precalc/skill-checks/circle.json";
const seeds = Array.from({ length: 12 }, (_, i) => i);
function value(t: string | number) {
  const [n, d = 1] = String(t).replace("−", "-").split("/");
  const [m, r] = n.split("√");
  const factor = m === "-" ? -1 : Number(m || 1);
  return (factor * Math.sqrt(Number(r || 1))) / Number(d);
}
function angle(t: string | number) {
  return (
    value(
      String(t)
        .replace(/(?<!\d)π/, "1π")
        .replace("π", ""),
    ) * Math.PI
  );
}
function task(row: number, seed: number) {
  const { prompt, parts } = circleTransfer(row, seed)!;
  return { prompt: prompt.replaceAll("−", "-"), ans: parts.map((p) => p.answer) };
}
it.each(seeds)("normalizes each signed component and uses directed arc length %i", (s) => {
  const {
    prompt,
    ans: [r, sin, cos, tan, axis, radians],
  } = task(911, s);
  const [x, y, u, v, length, radius] = prompt.match(/-?\d+/g)!.map(Number);
  expect(r).toBe(Math.hypot(x, y));
  const parts = circleTransfer(911, s)!.parts;
  for (const part of parts.slice(1, 3)) {
    expect(new Set(part.choices!.map((c) => c.split("/")[1])).size).toBeGreaterThan(1);
  }
  expect(value(sin)).toBeCloseTo(y / Number(r));
  expect(value(cos)).toBeCloseTo(x / Number(r));
  expect(value(tan)).toBeCloseTo(y / x);
  expect([sin, cos, tan].every((a) => typeof a === "string")).toBe(true);
  expect(axis).toBe(u === 0 ? "Undefined" : "0");
  expect(Math.abs(u * v)).toBe(0);
  expect(Number(radians)).toBeCloseTo(length / radius);
});
it.each(seeds)("checks reflected slope, axis and whether a ray exists %i", (s) => {
  const {
    prompt,
    ans: [m, reflected, axes, point],
  } = task(942, s);
  const [x, y, u, v, a, b] = prompt.match(/-?\d+/g)!.map(Number);
  expect(typeof m).toBe("string");
  expect(typeof reflected).toBe("string");
  expect(value(m)).toBe(y / x);
  expect(value(reflected)).toBe(-y / x);
  expect(axes).toBe(u === 0 ? "Undefined" : "0");
  expect(Math.abs(u * v)).toBe(0);
  expect(point).toBe(a || b ? "Yes" : "No");
});
it.each(seeds)("checks both coordinate conversions against the angles %i", (s) => {
  const {
    prompt,
    ans: [x, y, r, theta],
  } = task(912, s);
  const [, radius, a, u, v] = prompt.match(
    /radius (\d+) at angle ([^ ]+) .*Q = \(([^,]+), ([^)]+)\)/,
  )!;
  expect(value(x)).toBeCloseTo(Number(radius) * Math.cos(angle(a)));
  expect(value(y)).toBeCloseTo(Number(radius) * Math.sin(angle(a)));
  expect(Number(r)).toBeGreaterThan(0);
  expect(angle(theta)).toBeGreaterThanOrEqual(0);
  expect(angle(theta)).toBeLessThan(2 * Math.PI);
  expect(Number(r) * Math.cos(angle(theta))).toBeCloseTo(value(u));
  expect(Number(r) * Math.sin(angle(theta))).toBeCloseTo(value(v));
});
it.each(seeds)("derives values in all quadrants from a special triangle %i", (s) => {
  const {
    prompt,
    ans: [reference, leg, sin, cos, tan],
  } = task(913, s);
  const t = angle(prompt.match(/θ = ([^ ]+) /)![1]);
  expect(angle(reference)).toBeCloseTo(Math.asin(Math.abs(Math.sin(t))));
  expect(value(leg)).toBeCloseTo(Math.abs(Math.sin(t)) * 2);
  expect(value(sin)).toBeCloseTo(Math.sin(t));
  expect(value(cos)).toBeCloseTo(Math.cos(t));
  expect(value(tan)).toBeCloseTo(Math.tan(t));
});
it.each(Object.values(written))("varies $row over the cycle and checks each part", (entry) => {
  const qs = seeds.map((i) => circleTransfer(entry.row, i)!);
  expect(new Set(qs.map((q) => q.prompt)).size).toBe(12);
  expect(new Set(qs.map((q) => JSON.stringify(q.parts.map((p) => p.answer)))).size).toBe(12);
  for (const q of qs) {
    expect(q.parts.map((p) => p.id)).toEqual(qs[0].parts.map((p) => p.id));
    for (const p of q.parts) {
      if (p.choices) {
        expect(p.choices).toContain(p.answer);
        expect(new Set(p.choices).size).toBe(p.choices.length);
        if (typeof p.answer === "string" && p.answer.includes("/") && !p.answer.includes("π")) {
          expect(p.choices.filter((c) => value(c) === value(p.answer))).toHaveLength(1);
        }
      }
      const c = circleRecovery(entry.row, p.id)!;
      expect(c.step.choices).toContain(c.step.answer);
      expect(c.retry.choices).toContain(c.retry.answer);
      expect(Object.keys(c.returnTask.choiceChecks!).sort()).toEqual(
        c.returnTask.choices.filter((a) => a !== c.returnTask.answer).sort(),
      );
    }
  }
  expect(new Set([entry.entry.prompt, entry.return.prompt, entry.confirmation.prompt]).size).toBe(
    3,
  );
  expect(circleRecovery(entry.row, "bogus")).toBeUndefined();
});
it("rejects unrelated targets", () => {
  expect(circleTransfer(919, 0)).toBeUndefined();
  expect(circleRecovery(919, "slope")).toBeUndefined();
});
