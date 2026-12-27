import type { SemiLogData } from "@math-platform/app-shell/components";
import { expect, it } from "vitest";
import { semilogTransfer } from "@/lib/precalc/practice/semilog-transfer";
import { semilogRecovery } from "@/lib/precalc/practice/semilog-recovery";
import written from "@/curriculum/precalc/skill-checks/semilog.json";
const seeds = Array.from({ length: 12 }, (_, i) => i);
it.each(seeds)("distinguishes a line, a bend and constant outputs on semi-log axes %i", (seed) => {
  const question = semilogTransfer(908, seed)!;
  const { points, logBase } = question.semiLog!;
  const values = points.map(([x, y], i) => {
    expect(x).toBe(i * points[1][0]);
    expect(y).toBeGreaterThan(0);
    return y;
  });
  const ratios = values.slice(1).map((v, i) => v / values[i]);
  const line = new Set(ratios).size === 1;
  const fit = line && ratios[0] !== 1;
  const shape = !line
    ? "Bends"
    : ratios[0] === 1
      ? "Horizontal"
      : ratios[0] > 1
        ? "Rises in a straight line"
        : "Falls in a straight line";
  expect(question.parts.map((p) => p.answer)).toEqual([
    logBase,
    values[2],
    shape,
    fit ? "Yes" : "No",
  ]);
  expect(question.parts[1].label).toContain("x = " + points[2][0]);
});
it.each(seeds)("checks the transformed line and the original model at every input %i", (seed) => {
  const q = semilogTransfer(909, seed)!;
  const [base, y1, y2, y3] = Array.from(q.prompt.matchAll(/(?:base |, )([\d.]+)/g), (m) =>
    Number(m[1]),
  );
  const [log, slope, c, a, b] = q.parts.map((p) => Number(p.answer));
  expect(Math.abs(slope)).toBe(0.5);
  expect(log).toBeCloseTo(Math.log(y1) / Math.log(base));
  for (const [x, y] of [
    [2, y1],
    [4, y2],
    [6, y3],
  ]) {
    expect(c + slope * x).toBeCloseTo(Math.log(y) / Math.log(base));
    expect(a * b ** x).toBe(y);
  }
});
it("uses original positive values on each written plot and reserves construction for paper", () => {
  for (const item of Object.values(written)) {
    const stages: { prompt: string; solution: string; graph?: SemiLogData }[] = [
      item.entry,
      item.return,
      item.confirmation,
    ];
    for (const part of stages) {
      if (part.graph) {
        expect(item.row).toBe(908);
        const { points, logBase } = part.graph;
        expect(points.length).toBeGreaterThanOrEqual(4);
        const ratios = points.slice(1).map(([, v], i) => v / points[i][1]);
        expect(part.solution.startsWith("Yes.")).toBe(
          new Set(ratios).size === 1 && ratios[0] !== 1,
        );
        for (const [, y] of points)
          expect(y).toBe(logBase ** Math.round(Math.log(y) / Math.log(logBase)));
      } else {
        expect(item.row).toBe(909);
        expect(part.prompt).toMatch(/plot/i);
      }
    }
  }
  expect(semilogTransfer(907, 0)).toBeUndefined();
  expect(semilogRecovery(907, "base")).toBeUndefined();
});
