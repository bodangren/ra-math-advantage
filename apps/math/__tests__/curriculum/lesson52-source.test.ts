import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const lesson = readFileSync("curriculum/im3/modules/module-5-lesson-2", "utf8");

it("finishes the common-base equation and checks the powers of 5", () => {
  expect(lesson).toContain("5^(9x-12) = 5^(8x+4)");
  expect(lesson).toContain("x = 16");
  expect(3 * (3 * 16 - 4)).toBe(2 * (4 * 16 + 2));
});

it("uses the time unit and distinguishes a model crossing from a full year", () => {
  for (const [initial, factor, target] of [
    [5000, 1.05, 25000],
    [6071675206, 1.012, 8000000000],
    [23, 0.995, 15],
    [8, 0.7, 2],
  ]) {
    const years = Math.log(target / initial) / Math.log(factor);
    expect(lesson).toContain(`≈ ${years.toFixed(2)}] years`);
  }
  expect(lesson).toContain("end of year 33");
  expect(lesson).toContain("2023");
});

it("compounds for each period before rounding to cents", () => {
  for (const [principal, rate, periods, years] of [
    [1200, 0.052, 12, 4],
    [2500, 0.061, 4, 10],
    [5000, 0.0075, 12, 8],
    [60000, 0.025, 4, 20],
  ]) {
    let balance = principal;
    for (let i = 0; i < periods * years; i++) balance += (balance * rate) / periods;
    expect(lesson.replaceAll(",", "")).toContain(`≈ $${balance.toFixed(2)}]`);
  }
});

it("compares the powers at and on both sides of each inequality boundary", () => {
  const example = lesson.split("## Example 4")[1].split("## Mixed Exercises")[0];
  const keys = [...example.matchAll(/\[x ([<>≤≥]) (-?\d+)\]/g)];
  const powers = [
    [1 / 36, 6, -3, 6, 3, -9, ">"],
    [64, 4, -8, 256, 2, 6, "<"],
    [1 / 27, 3, 13, 9, 5, -0.5, "≤"],
    [1 / 9, 2, 7, 27, 6, -12, "≤"],
    [1 / 8, -2, -6, 1 / 32, -1, 11, ">"],
    [9, 9, 1, 1 / 243, -3, 5, "<"],
  ] as const;
  expect(keys).toHaveLength(powers.length);
  powers.forEach(([a, m, b, c, n, d, sign], i) => {
    const [, direction, value] = keys[i];
    const boundary = Number(value);
    const difference = (x: number) => (m * x + b) * Math.log(a) - (n * x + d) * Math.log(c);
    expect(difference(boundary)).toBeCloseTo(0, 10);
    expect(["≤", "≥"].includes(direction)).toBe(sign === "≤");
    for (const delta of [-1, 1]) {
      const satisfies =
        sign === ">" ? difference(boundary + delta) > 0 : difference(boundary + delta) < 0;
      expect(satisfies).toBe(["<", "≤"].includes(direction) ? delta < 0 : delta > 0);
    }
  });
});

it("uses unrounded growth factors for the 2015 employee estimates", () => {
  for (const [start, final, years] of [
    [2, 50, 3],
    [32, 310, 7],
  ]) {
    const factor = (final / start) ** (1 / years);
    expect(lesson).toContain(`≈ ${factor.toFixed(4)}`);
    expect(lesson).toContain(`≈ ${Math.round(start * factor ** 5)}] employees`);
  }
});

it("uses a positive base that fits both points", () => {
  const models = lesson.split("**Write an exponential function passing through given points:**")[1];
  for (const [initial, x, value] of [
    [1, 6, 4096],
    [-2, -1, -4],
  ]) {
    const base = (value / initial) ** (1 / x);
    const expression = initial === 1 ? "4^x" : "-2 · (1/2)^x";
    expect(base).toBeCloseTo(initial === 1 ? 4 : 0.5);
    expect(models).toContain(`[(0, ${initial}) and (${x}, ${value})] → [f(x) = ${expression}]`);
  }
});

it("checks the five-hour model, the crossing and the decreasing-base example", () => {
  const concentration = 3 * 0.5 ** (5 / 2);
  expect(lesson).toContain(`≈ ${concentration.toFixed(2)}] mg/mL`);
  const crossing = Math.log(5) / Math.log(1.5 / 1.25);
  expect(lesson).toContain(`≈ ${crossing.toFixed(2)}`);
  expect(lesson).toContain("[(1/2)^x ≥ 1/4]");
  expect(lesson).not.toContain("[(1/2)^x ≥ 4]");
  expect(lesson).toContain("[x > 1/3]");
});
