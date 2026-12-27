import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";

const lesson = readFileSync(
  resolve(__dirname, "../../curriculum/im3/modules/module-4-lesson-6"),
  "utf8",
);

function example(number: number) {
  const section = lesson.match(new RegExp(`^## Example ${number} —[^]*?(?=^## )`, "m"));
  expect(section).not.toBeNull();
  return section![0];
}

it("checks both sides of the original two-radical equation and rejects the candidate", () => {
  const text = example(3);
  expect(text).toContain("x ≥ 15");
  expect(text).toContain("x ≤ 9");
  expect(text).toContain("x − 15 = 9 − 6√x + x");
  const candidate = ((15 + 9) / 6) ** 2;
  const left = Math.sqrt(candidate - 15);
  const right = 3 - Math.sqrt(candidate);
  expect(text).toContain(`√(${candidate} − 15) = ${left}`);
  expect(text).toContain(`3 − √${candidate} = ${right.toString().replace("-", "−")}`);
  expect(left).not.toBe(right);
  expect(text).toMatch(/no real solution/i);
});

it("checks both fourth-root equations using the principal root", () => {
  const text = example(4);
  expect(text).toMatch(/fourth root[^.]*nonnegative|fourth root cannot be negative/i);
  const candidate = (4 ** 4 - 7) / 3;
  expect(text).toContain(`⁴√(3 · ${candidate} + 7) − 3`);
  expect((3 * candidate + 7) ** 0.25 - 3).toBe(1);
});

it("gives the domain, intersection and exact solution of the square-root graph", () => {
  const text = example(5);
  const x = (8 - 2) ** 2 + 7;
  expect(text).toContain("x ≥ 7");
  for (const bound of [42, 44]) {
    expect(text).toContain(
      `At x = ${bound}, its height is about ${(Math.sqrt(bound - 7) + 2).toFixed(2)}`,
    );
  }
  expect(text).toContain(`(${x}, ${Math.sqrt(x - 7) + 2})`);
  expect(text).toContain(`x = ${x}`);
});

it("brackets the crossing inside the common domain and checks the exact intersection", () => {
  const text = example(6);
  expect(text).toContain("k ≥ −14");
  expect(text).toContain("k ≥ 1.5");
  const left = (k: number) => 2 * Math.cbrt(2 * k - 3);
  const right = (k: number) => (k + 14) ** 0.25;
  for (const k of [1.99, 2.01]) {
    const symbol = left(k) < right(k) ? "<" : ">";
    expect(text).toContain(`k = ${k}`);
    expect(text).toContain(`${left(k).toFixed(4)} ${symbol} ${right(k).toFixed(4)}`);
  }
  expect(left(2)).toBe(right(2));
  expect(text).toContain(`(2, ${right(2)})`);
  expect(text).toContain("k = 2");
  expect(text).toContain("(u − 1)(32u³ + 31u² + 31u + 31)");
  // Five distinct values determine a polynomial of degree at most four.
  for (const u of [0, 0.5, 1, 2, 3]) {
    const k = (u ** 3 + 3) / 2;
    const difference = (2 * u) ** 4 - (k + 14);
    const factored = (u - 1) * (32 * u ** 3 + 31 * u ** 2 + 31 * u + 31);
    expect(factored).toBe(2 * difference);
  }
});

it("checks the recovered side length against the triangle and its area", () => {
  const s = 45;
  const b = s - 270 ** 2 / (s * (s - 15) * (s - 39));
  const text = example(7);
  expect(text).toContain(`b = ${b} cm`);
  expect((15 + b + 39) / 2).toBe(s);
  expect(text).toContain(`(15 + ${b} + 39)/2 = ${s}`);
  expect(Math.sqrt(s * (s - 15) * (s - b) * (s - 39))).toBe(270);
  expect(text).toContain("√72900 = 270 cm²");
});
