import { expect, it } from "vitest";
import { motionTransfer } from "@/lib/precalc/practice/motion-transfer";
import { motionRecovery } from "@/lib/precalc/practice/motion-recovery";
import sheets from "@/curriculum/precalc/skill-checks/motion.json";
const seeds = Array.from({ length: 12 }, (_, s) => s);
it.each(seeds)("checks the ordered table, restricted domain and inverse substitution %i", (s) => {
  const q = motionTransfer(927, s)!;
  const [, h, sign, k, side, lo, hi] = q.prompt.match(
    /x = (\d+) ([+−]) 2t, y = (\d+) ([+−]) t².*−2 ([<≤]) t ([<≤]) 3/,
  )!;
  const x = (t: number) => +h + (sign === "+" ? 2 : -2) * t;
  const y = (t: number) => +k + (side === "+" ? 1 : -1) * t * t;
  const right = x(0) > x(-1);
  const [a, b] = right ? [x(-2), x(3)] : [x(3), x(-2)];
  const domain =
    ((right ? lo : hi) === "≤" ? "[" : "(") +
    a +
    ", " +
    b +
    ((right ? hi : lo) === "≤" ? "]" : ")");
  expect(q.parts.map((p) => p.answer)).toEqual([
    x(-1),
    y(-1),
    right ? "Right" : "Left",
    domain,
    "(x − " + h + ") / " + (right ? "2" : "(−2)"),
  ]);
});
it.each(seeds)("checks each crossing and tests simultaneous contact %i", (s) => {
  const q = motionTransfer(928, s)!;
  const [, v, b, n, z] = q.prompt.match(
    /x = (\d+)t − (\d+), y = 16t\((\d+) − t\).*at \(0, (\d+)\)/,
  )!;
  const y = (t: number) => 16 * t * (+n - t);
  const x = (t: number) => +v * t - +b;
  const times = Array.from({ length: 2 * +n + 1 }, (_, i) => i / 2);
  const t = times.find((t) => x(t) === 0)!;
  expect(q.parts.map((p) => p.answer)).toEqual([
    "x",
    t,
    y(t),
    times.find((t) => t > 0 && y(t) === 0),
    x(+n),
    Math.max(...times.map(y)),
    times.some((t) => x(t) === 0 && y(t) === +z) ? "Yes" : "No",
  ]);
});
it.each(seeds)("uses signed rates, vertical secants and two visits %i", (s) => {
  const q = motionTransfer(929, s)!;
  const [, a, b] = q.prompt.match(/x = (−?)t², y = (−?\d+)\(t³ − 4t\)/)!;
  const x = (t: number) => (a ? -t * t : t * t);
  const y = (t: number) => Number(b.replace("−", "-")) * (t * t * t - 4 * t);
  const dx = x(3) - x(1),
    dy = y(3) - y(1);
  expect(x(-1)).toBe(x(1));
  expect(y(-1)).not.toBe(y(1));
  expect([x(-2), y(-2)]).toEqual([x(2), y(2)]);
  const motion = (t: number) =>
    (x(t + 0.1) > x(t) ? "Right" : "Left") + (y(t + 0.1) > y(t) ? " and up" : " and down");
  expect(q.parts.map((p) => p.answer)).toEqual([
    dx / 2,
    dy / 2,
    dy / dx,
    "Vertical",
    motion(-2),
    motion(2),
  ]);
});
it.each(seeds)("verifies the segment and circle endpoints at the given times %i", (s) => {
  const q = motionTransfer(930, s)!;
  const [, x, y, X, Y, t] = q.prompt.match(
    /from \((-?\d+), (-?\d+)\) to \((-?\d+), (-?\d+)\) in (\d+)/,
  )!;
  const [, area, side, turn, direction, secs] = q.prompt.match(
    /² = (\d+).*at the (rightmost|leftmost) point.*(one|three) quarter turns? (clockwise|counterclockwise) in (\d+)/,
  )!;
  const [vx, vy, r, start, omega, end] = q.parts.map((p) => p.answer);
  expect([+x + Number(vx) * +t, +y + Number(vy) * +t]).toEqual([+X, +Y]);
  expect(Number(r) ** 2).toBe(+area);
  expect(start).toBe(side === "rightmost" ? "0" : "π");
  const sweep = +secs * Number(omega);
  expect(Math.sign(sweep)).toBe(direction === "clockwise" ? -1 : 1);
  expect(Math.abs(sweep)).toBe(turn === "one" ? 0.5 : 1.5);
  const dy = Math.round(Math.sin(Math.PI * ((start === "0" ? 0 : 1) + sweep))) * Number(r);
  expect(end).toBe("(" + x + ", " + (+y + dy) + ")");
});
it.each(Object.values(sheets))("checks practice and recovery for row $row", (sheet) => {
  const tasks = seeds.map((s) => motionTransfer(sheet.row, s)!);
  expect(new Set(tasks.map((q) => q.prompt)).size).toBe(12);
  expect(new Set(tasks.map((q) => JSON.stringify(q.parts.map((p) => p.answer)))).size).toBe(12);
  for (const q of tasks) {
    expect(q.parts.map((p) => p.id)).toEqual(tasks[0].parts.map((p) => p.id));
    for (const p of q.parts) {
      if (p.choices) {
        expect(p.choices).toContain(p.answer);
        expect(new Set(p.choices).size).toBe(p.choices.length);
      } else expect(Number.isInteger(Number(p.answer) * 16)).toBe(true);
      const c = motionRecovery(sheet.row, p.id)!;
      for (const t of [c.step, c.retry, c.returnTask]) expect(t.choices).toContain(t.answer);
      expect(Object.keys(c.returnTask.choiceChecks!).sort()).toEqual(
        c.returnTask.choices.filter((x) => x !== c.returnTask.answer).sort(),
      );
    }
  }
  expect(motionRecovery(sheet.row, "other")).toBeUndefined();
  expect(new Set([sheet.entry.prompt, sheet.return.prompt, sheet.confirmation.prompt]).size).toBe(
    3,
  );
});
it("rejects a different row", () => {
  expect(motionTransfer(931, 0)).toBeUndefined();
  expect(motionRecovery(931, "x")).toBeUndefined();
});
