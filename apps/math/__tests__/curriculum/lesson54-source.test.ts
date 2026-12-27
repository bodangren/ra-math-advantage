import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";

const lesson = readFileSync(
  resolve(__dirname, "../../curriculum/im3/modules/module-5-lesson-4"),
  "utf8",
);

it("separates the finite sum derivation from applying the formula", () => {
  expect(lesson).toContain("IM3-M05-O07");
  expect(lesson).toContain("rS_n = a_1r +");
  expect(lesson).toContain("(1 - r)S_n = a_1 - a_1r^n");
  expect(lesson).toContain("S_n = na_1");
  expect(lesson).toMatch(/Local practice[\s\S]*cancel[\s\S]*q = 1/);
  expect(lesson).toMatch(/Teacher criteria[\s\S]*calculation alone/i);
});

it("checks the worked totals by adding the terms before rounding", () => {
  for (const [first, ratio, count, digits] of [
    [4, -3, 7, 0],
    [1000, 1.01, 60, 2],
    [36, 1 / 3, 8, 4],
    [16, 1 / 2, 9, 4],
    [240, 3 / 4, 7, 4],
    [360, 4 / 3, 8, 4],
    [20, 1.1, 10, 2],
    [4, 3 / 4, 6, 2],
  ]) {
    const terms = Array.from({ length: count }, (_, i) => first * ratio ** i);
    const total = terms.reduce((sum, value) => sum + value, 0).toFixed(digits);
    expect(lesson.replaceAll(",", "")).toMatch(
      new RegExp(`S_${count} (?:=|≈) ${total.replace(".", "\\.")}\\b`),
    );
  }
});

it("keeps the endpoint and generation indices consistent", () => {
  expect(lesson).toContain("a_5 = 2^5 = 32");
  expect(lesson).toContain("1875, 750, 300, 120");
  expect(lesson).toContain("729/64, 243/16, 81/4, 27, 36");
  expect(lesson).toContain("729/64, -243/16, 81/4, -27, 36");
});
