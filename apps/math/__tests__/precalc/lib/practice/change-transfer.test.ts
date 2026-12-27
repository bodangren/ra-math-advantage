import { expect, it } from "vitest";
import { changeTransfer } from "@/lib/precalc/practice/change-transfer";

const seeds = Array.from({ length: 12 }, (_, i) => i);
const numbers = (text: string) => text.match(/-?\d+/g)!.map(Number);

it("keeps each skill distinct and varies each set of answers", () => {
  expect(changeTransfer(859, 0)).toBeUndefined();
  for (const row of [856, 857, 858, 860, 861, 863]) {
    const questions = seeds.map((seed) => changeTransfer(row, seed)!);
    expect(new Set(questions.map((q) => JSON.stringify([q.prompt, q.points]))).size).toBe(12);
    expect(
      new Set(questions.map((q) => JSON.stringify(q.parts.map((p) => p.answer)))).size,
    ).toBeGreaterThanOrEqual(6);
    for (const { parts } of questions) {
      expect(new Set(parts.map((p) => p.id)).size).toBe(parts.length);
      for (const part of parts) {
        if (part.choices) {
          expect(new Set(part.choices).size).toBe(part.choices.length);
          expect(part.choices).toContain(part.answer);
        }
      }
    }
  }
});

it.each(seeds)("joins adjacent segments that move the same way for seed %i", (seed) => {
  const { points, parts } = changeTransfer(856, seed)!;
  const segments = points!
    .slice(1)
    .map(([x, y], i) => [points![i][0], x, Math.sign(y - points![i][1])]);
  expect(parts).toHaveLength(3);
  for (const [i, sign] of [1, -1, 0].entries()) {
    const matches = segments.filter((s) => s[2] === sign);
    const [start, end] = numbers(String(parts[i].answer));
    expect(start).toBe(matches[0][0]);
    expect(end).toBe(matches.at(-1)![1]);
    expect(matches.reduce((n, [a, b]) => n + b - a, 0)).toBe(end - start);
  }
});

it.each(seeds)("balances the two tank volumes for seed %i", (seed) => {
  const { prompt, parts } = changeTransfer(857, seed)!;
  const [flow, initial, lowerArea, join, upperArea, full] = numbers(prompt);
  const [lower, upper, time, finish, path] = parts.map((p) => p.answer);
  expect(lower).toBe(flow / lowerArea);
  expect(upper).toBe(flow / upperArea);
  expect(Number(time) * flow).toBe((join - initial) * lowerArea);
  expect((Number(finish) - Number(time)) * flow).toBe((full - join) * upperArea);
  const paths = parts[4].choices!.map(numbers);
  for (const p of paths) expect(p[2]).toBeLessThan(p[4]);
  for (const i of [2, 4]) {
    const values = paths.map((p) => p[i]);
    for (const v of values) expect(values.filter((x) => x === v)).toHaveLength(2);
  }
  expect(numbers(String(path))).toEqual([0, initial, time, join, finish, full]);
});

it.each(seeds)("compares signed rates and total changes separately for seed %i", (seed) => {
  const { prompt, parts } = changeTransfer(858, seed)!;
  const values = numbers(prompt);
  const changes = [0, 2, 4].map((i) => values[i + 3] - values[i + 1]);
  const rates = changes.map((v, i) => v / (values[2 * i + 2] - values[2 * i]));
  const max = (a: number[]) => a.indexOf(Math.max(...a)) + 1;
  expect(max(changes)).not.toBe(max(rates));
  expect(parts.map((p) => p.answer)).toEqual([...rates, max(rates), max(changes)]);
});

it.each(seeds)("separates displacement from distance for seed %i", (seed) => {
  const { points, parts, prompt } = changeTransfer(860, seed)!;
  const [a, b] = numbers(prompt);
  const at = (x: number) => points!.find((p) => p[0] === x)![1];
  const delta = at(b) - at(a);
  const distance = Math.abs(at(a + 2) - at(a)) + Math.abs(at(b) - at(a + 2));
  expect(distance).toBeGreaterThan(Math.abs(delta));
  expect(parts.map((p) => p.answer)).toEqual([delta, delta / (b - a), distance / (b - a)]);
});

it.each(seeds)("tests every adjacent integer interval for seed %i", (seed) => {
  const { prompt, parts } = changeTransfer(861, seed)!;
  const [a, b, lo, hi] = numbers(prompt);
  const f = (x: number) => (prompt.includes("opens up") ? 1 : -1) * (x - a) * (x - b);
  const falling = Array.from({ length: hi - lo }, (_, i) => lo + i).filter((x) => f(x) > f(x + 1));
  const left = falling[0],
    right = falling.at(-1)! + 1;
  expect(parts.map((p) => p.answer)).toEqual([
    (a + b) / 2,
    left,
    right,
    (f(right) - f(left)) / (right - left),
  ]);
});

it.each(seeds)("checks the fee, signed slope and zero balance for seed %i", (seed) => {
  const { prompt, parts } = changeTransfer(863, seed)!;
  const [credit, fee, price] = numbers(prompt);
  expect(parts.map((p) => p.answer)).toEqual([
    prompt.includes("owes") ? "Credits still owed" : "Credits left",
    credit - fee,
    -price,
    (credit - fee) / price,
  ]);
});
