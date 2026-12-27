import { expect, it } from "vitest";
import { ratesTransfer } from "@/lib/precalc/practice/rates-transfer";

const seeds = Array.from({ length: 12 }, (_, i) => i);

function slopes(points: [number, number][]) {
  return points.slice(1).map(([x, y], i) => {
    const [x0, y0] = points[i];
    expect(x).toBeGreaterThan(x0);
    return (y - y0) / (x - x0);
  });
}

it("leaves other skills to their own generators", () => {
  expect(ratesTransfer(856, 2)).toBeUndefined();
});

it.each([859, 862, 864, 865, 866, 640])("varies the data and responses for skill %i", (row) => {
  const variants = seeds.map((seed) => ratesTransfer(row, seed)!);
  expect(new Set(variants.map(({ prompt, points }) => JSON.stringify([prompt, points]))).size).toBe(
    12,
  );
  expect(
    new Set(variants.map(({ parts }) => JSON.stringify(parts.map((p) => p.answer)))).size,
  ).toBe(12);
  for (const { parts } of variants) {
    expect(new Set(parts.map((p) => p.id)).size).toBe(parts.length);
    for (const part of parts) {
      expect(part.feedback.length).toBeGreaterThan(12);
      if (part.choices) {
        expect(new Set(part.choices).size).toBe(part.choices.length);
        expect(part.choices.length).toBeGreaterThanOrEqual(3);
        expect(part.choices).toContain(part.answer);
      } else expect(Number.isFinite(part.answer)).toBe(true);
    }
  }
});

it.each(seeds)("orders signed rates inside the segments for variant %i", (seed) => {
  for (const row of [859, 862]) {
    const { points, parts } = ratesTransfer(row, seed)!;
    const rates = slopes(points!);
    const inputs = rates.map((_, i) => {
      const x = Number(parts[i].label.split(" = ")[1]);
      expect(x).toBeGreaterThan(points![i][0]);
      expect(x).toBeLessThan(points![i + 1][0]);
      return x;
    });
    expect(new Set(rates).size).toBe(rates.length);
    const order = inputs
      .slice()
      .sort((a, b) => rates[inputs.indexOf(a)] - rates[inputs.indexOf(b)]);
    expect(parts.map((p) => p.answer)).toEqual([
      ...rates,
      row === 859 ? order.join(", ") : order[0],
    ]);
  }
});

function sampleRates(row: number, seed: number) {
  const { prompt, parts } = ratesTransfer(row, seed)!;
  const data = prompt.match(/x = ([\d, ]+) are ([\d, −-]+)\./)!;
  const parse = (s: string) => s.replaceAll("−", "-").split(", ").map(Number);
  const x = parse(data[1]),
    y = parse(data[2]);
  expect(x).toHaveLength(5);
  expect(y).toHaveLength(5);
  expect(new Set(x.slice(1).map((v, i) => v - x[i])).size).toBe(1);
  return { x, y, rates: slopes(x.map((v, i) => [v, y[i]])), answers: parts.map((p) => p.answer) };
}

it.each(seeds)(
  "uses finite differences to verify a predicted value and test both models for variant %i",
  (seed) => {
    const { x, y, rates, answers } = sampleRates(864, seed);
    expect(y).not.toEqual(sampleRates(865, seed).y);
    expect(ratesTransfer(864, seed)!.parts[3].label).toBe(
      "Predicted output at x = " + (2 * x[0] - x[1]),
    );
    const diffs = y.slice(2).map((v, i) => v - 2 * y[i + 1] + y[i]);
    expect(diffs[1]).toBe(diffs[0]);
    const model = diffs[2] !== diffs[0] ? "Neither" : diffs[0] === 0 ? "Linear" : "Quadratic";
    expect(answers).toEqual([
      rates[0],
      rates[1],
      rates[2],
      2 * y[0] - y[1] + diffs[0],
      rates[3],
      model,
    ]);
  },
);

it.each(seeds)("checks the curvature of the stipulated model for variant %i", (seed) => {
  const { y, rates, answers } = sampleRates(865, seed);
  const second = y[2] - 2 * y[1] + y[0];
  expect(second).not.toBe(0);
  const last = y[4] - 2 * y[3] + y[2];
  expect(answers).toEqual([
    ...rates,
    second !== last ? "No quadratic fits" : second > 0 ? "Concave up" : "Concave down",
  ]);
});

it.each(seeds)("distinguishes velocity from speed for variant %i", (seed) => {
  const { points, parts } = ratesTransfer(866, seed)!;
  const rates = slopes(points!);
  const changes = rates.slice(1).map((v, i) => v - rates[i]);
  expect(new Set(rates.map(Math.sign)).size).toBe(1);
  expect(new Set(changes.map(Math.sign)).size).toBe(1);
  expect(parts.map((p) => p.answer)).toEqual([
    ...rates,
    rates[0] > 0 ? "Positive" : "Negative",
    changes[0] > 0 ? "Increasing" : "Decreasing",
    Math.abs(rates[2]) > Math.abs(rates[0]) ? "Increasing" : "Decreasing",
  ]);
});

it.each(seeds)(
  "checks local turns and all tied endpoints on the indicated subinterval for variant %i",
  (seed) => {
    const { prompt, points, parts } = ratesTransfer(640, seed)!;
    const [, a, b] = prompt.match(/\[(\d+), (\d+)\]/)!;
    const included = points!.filter(([x]) => x >= Number(a) && x <= Number(b));
    expect(included).toHaveLength(4);
    const values = included.map((p) => p[1]);
    const answers = [Math.max, Math.min].flatMap((fn) => {
      const local = included.filter(
        ([, y], i) => i > 0 && i < 3 && fn(values[i - 1], values[i + 1], y) === y,
      );
      expect(local).toHaveLength(1);
      const absolute = included.filter(([, y]) => y === fn(...values));
      return [local[0][0], absolute.map(([x, y]) => `(${x}, ${y})`).join(" and ")];
    });
    expect(parts.map((p) => p.answer)).toEqual(answers);
  },
);

it("varies the fit independently of input spacing and tests all three curvature decisions", () => {
  for (const width of [2, 3, 4]) {
    const fits = seeds
      .map((seed) => sampleRates(864, seed))
      .filter(({ x }) => x[1] - x[0] === width)
      .map(({ answers }) => answers.at(-1));
    expect(new Set(fits).size).toBe(3);
  }
  expect(new Set(seeds.map((seed) => sampleRates(865, seed).answers.at(-1))).size).toBe(3);
});
