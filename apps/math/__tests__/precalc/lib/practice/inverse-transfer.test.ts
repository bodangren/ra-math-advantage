import { expect, it } from "vitest";
import { inverseTransfer } from "@/lib/precalc/practice/inverse-transfer";
import { inverseRecovery } from "@/lib/precalc/practice/inverse-recovery";
import written from "@/curriculum/precalc/skill-checks/inverse.json";
const seeds = Array.from({ length: 12 }, (_, i) => i);
// Read the printed minus sign as a keyboard sign.
const plain = (row: number, s: number): NonNullable<ReturnType<typeof inverseTransfer>> =>
  JSON.parse(JSON.stringify(inverseTransfer(row, s)).replaceAll("−", "-"));
it.each([918, 920, 921])(
  "gives row %i twelve variants with independent keys and targeted returns",
  (row) => {
    const qs = seeds.map((i) => inverseTransfer(row, i)!);
    const w = Object.values(written).find((v) => v.row === row)!;
    expect(
      new Set([...qs.map((q) => q.prompt), w.entry.prompt, w.return.prompt, w.confirmation.prompt])
        .size,
    ).toBe(15);
    expect(new Set(qs.map((q) => JSON.stringify(q.parts.map((p) => p.answer)))).size).toBe(12);
    for (const q of qs) {
      expect(q.parts.map((p) => p.id)).toEqual(qs[0].parts.map((p) => p.id));
      for (const p of q.parts) {
        if (p.choices) {
          expect(p.choices).toContain(p.answer);
          expect(new Set(p.choices).size).toBe(p.choices.length);
        } else expect(Number.isFinite(p.answer)).toBe(true);
        const r = inverseRecovery(row, p.id)!;
        const tasks = [r.step, r.retry, r.returnTask];
        expect(new Set(tasks.map((t) => t.prompt)).size).toBe(3);
        for (const t of tasks) expect(t.choices).toContain(t.answer);
        expect(Object.keys(r.returnTask.choiceChecks!).sort()).toEqual(
          r.returnTask.choices.filter((c) => c !== r.returnTask.answer).sort(),
        );
      }
    }
    expect(inverseRecovery(row, "other")).toBeUndefined();
  },
);
it("keeps existing tangent construction separate", () => {
  expect(inverseTransfer(919, 2)).toBeUndefined();
  expect(inverseRecovery(919, "slope")).toBeUndefined();
});
it.each(seeds)("checks the signed tangent transformation and both poles %i", (s) => {
  const q = inverseTransfer(918, s)!;
  expect(q.prompt).not.toMatch(/(?<!\d)1[θπ]|[+−] 0|-|\(\d+\)/);
  const one = (text: string) => Number(/\d/.test(text) ? text : text + "1");
  const [a, b, c, d] = q.prompt
    .split(". Use")[0]
    .replaceAll("−", "-")
    .match(/= (-?\d+) tan\((-?\d*)θ ([+-] \d*)π\)(?: ([+-] \d+))?$/)!
    .slice(1)
    .map((text) => (text ?? "0").replace(" ", ""))
    .map(one);
  const [h, period, l, r, direction, bend, height] = q.parts.map((p) => p.answer);
  const arg = (x: number) => Math.PI * (b * x + c);
  expect(arg(Number(h))).toBeCloseTo(0);
  expect(period).toBe(1 / Math.abs(b));
  expect(Number(r) - Number(l)).toBe(period);
  expect(Math.cos(arg(Number(l)))).toBeCloseTo(0);
  expect(Math.cos(arg(Number(r)))).toBeCloseTo(0);
  expect(direction).toBe(a * b > 0 ? "Increasing" : "Decreasing");
  expect(bend).toBe(a * b > 0 ? "Up" : "Down");
  expect(height).toBeCloseTo(a * Math.tan(arg((Number(h) + Number(r)) / 2)) + d);
});
it.each(seeds)("separates principal values, complementary coordinates, and domain %i", (s) => {
  const q = plain(920, s);
  const [interval, principal, leg, composite, valid] = q.parts.map((p) => p.answer);
  const [, kind, num] = q.prompt.match(/arc(sin|cos|tan)\(\w+\((-?\d*)π\/4\)\)/)!;
  const angle = (Number(/\d/.test(num) ? num : num + "1") * Math.PI) / 4;
  const i = ["sin", "cos", "tan"].indexOf(kind);
  const ans = [Math.asin(Math.sin(angle)), Math.acos(Math.cos(angle)), Math.atan(Math.tan(angle))][
    i
  ];
  expect(principal).toBeCloseTo(ans / Math.PI);
  expect(interval).toBe(["[-π/2, π/2]", "[0, π]", "(-π/2, π/2)"][i]);
  const [, outer, inner, n, r] = q.prompt.match(/(sin|cos|tan)\(arc(sin|cos)\((-?\d+)\/(\d+)\)\)/)!;
  expect(Number(leg) ** 2 + Number(n) ** 2).toBe(Number(r) ** 2);
  const t = inner === "sin" ? Math.asin(+n / +r) : Math.acos(+n / +r);
  const [p, b] = String(composite).split("/").map(Number);
  expect(p / b).toBeCloseTo(
    { sin: Math.sin, cos: Math.cos, tan: Math.tan }[outer as "sin" | "cos" | "tan"](t),
  );
  const value = Number(q.parts[4].label.match(/-?\d+/)![0]);
  expect(valid).toBe(kind === "tan" || Math.abs(value) <= 1 ? "Yes" : "No");
});
it.each(seeds)("checks both axes and the signed scaling in the inverse %i", (s) => {
  const q = plain(921, s);
  const [branch, rule, domain, range, point, boundary] = q.parts.map((p) => p.answer);
  const [, a, kind, side, turns, d] = q.prompt.match(
    /= (-?\d+) (sin|cos|tan)\(x ([+-]) (\d*)π\) \+ (\d+)/,
  )!;
  const h = (side === "+" ? -1 : 1) * Number(turns || 1);
  const b = kind === "cos" ? 0 : -0.5;
  const tang = kind === "tan";
  expect(branch).toBe(kind === "cos" ? "[0, π]" : tang ? "(-π/2, π/2)" : "[-π/2, π/2]");
  expect(domain).toBe(
    tang ? "All real numbers" : "[" + (+d - Math.abs(+a)) + ", " + (+d + Math.abs(+a)) + "]",
  );
  expect(range).toBe((tang ? "(" : "[") + (+h + b) + ", " + (+h + b + 1) + (tang ? ")" : "]"));
  const input = Number(q.parts[4].label.match(/-?\d+/)![0]);
  const t = (Number(point) - Number(h)) * Math.PI;
  const f = kind === "cos" ? Math.cos : tang ? Math.tan : Math.sin;
  expect(t).toBeGreaterThanOrEqual(b * Math.PI);
  expect(t).toBeLessThanOrEqual((b + 1) * Math.PI);
  expect(Number(a) * f(t) + Number(d)).toBeCloseTo(input);
  expect(q.parts[3].feedback).toContain(String(range));
  expect(q.parts[4].feedback).toContain(String(branch));
  const angle = (n: number) => (n === 0 ? "0" : (n === 1 ? "" : n === -1 ? "-" : n) + "π");
  expect(q.parts[4].feedback).toContain("f(" + angle(Number(point)) + ") = " + input);
  expect(Number(point)).not.toBe(+h);
  expect(boundary).toBe(tang ? "Horizontal asymptotes" : "Included endpoints");
  // A saved attempt stores this text.
  expect(rule).toBe(h + "π + arc" + kind + "((x - (" + d + "))/(" + a + "))");
});

it("distinguishes inverse cosine quadrants and both signs of inner coordinates", () => {
  const questions = seeds.map((s) => plain(920, s));
  const cosine = questions.filter((q) => q.prompt.includes("Evaluate arccos"));
  expect(new Set(cosine.map((q) => q.parts[1].answer)).size).toBeGreaterThan(1);
  for (const inner of ["arcsin", "arccos"]) {
    const signs = questions.flatMap((q) => {
      const n = q.prompt.match(new RegExp(inner + "\\((-?\\d+)/"));
      return n ? [Math.sign(+n[1])] : [];
    });
    expect(new Set(signs).size).toBe(2);
  }
});

it("prints inverse questions without a hyphen as a minus sign, a coefficient of 1 or extra brackets", () => {
  for (const row of [920, 921])
    for (const s of seeds) {
      const q = inverseTransfer(row, s)!;
      const text = [
        q.prompt,
        // The choices of row 921 keep the text of saved attempts.
        ...q.parts.flatMap((p) => [
          p.label,
          ...(row === 920 ? [p.feedback, ...(p.choices ?? [])] : []),
        ]),
      ].join(" ");
      expect(text).not.toMatch(/(?<![a-z])-|(?<![\d.])1π|[+−] \(−?\d+\)|\+ −|− −/);
    }
  expect(inverseTransfer(921, 1)!.prompt).toContain("f(x) = −3 cos(x + 2π) + 3.");
});
