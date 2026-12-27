import { expect, it } from "vitest";
import { polynomialsTransfer } from "@/lib/precalc/practice/polynomials-transfer";

const seeds = Array.from({ length: 12 }, (_, i) => i);
function task(row: number, seed: number) {
  const q = polynomialsTransfer(row, seed)!;
  return { prompt: q.prompt, key: q.parts.map((part) => part.answer) };
}

it("keeps the six polynomial tasks separate and supplies distinct versions", () => {
  expect(polynomialsTransfer(866, 0)).toBeUndefined();
  for (const row of [867, 868, 872, 870, 760, 874]) {
    const questions = seeds.map((seed) => polynomialsTransfer(row, seed)!);
    expect(new Set(questions.map((q) => q.prompt)).size).toBe(12);
    expect(new Set(questions.map((q) => JSON.stringify(q.parts.map((p) => p.answer)))).size).toBe(
      12,
    );
    for (const q of questions) {
      expect(new Set(q.parts.map((part) => part.id)).size).toBe(q.parts.length);
      for (const part of q.parts) {
        expect(part.feedback.length).toBeGreaterThan(15);
        if (typeof part.answer === "string") {
          expect(part.choices).toContain(part.answer);
          expect(new Set(part.choices).size).toBe(part.choices!.length);
          expect(part.choices!.length).toBeGreaterThanOrEqual(3);
        }
      }
    }
  }
});

// Recover the leading term from finite differences, independent of expansion.
function leadingTerm(value: (x: number) => number) {
  let values = Array.from({ length: 10 }, (_, i) => value(i));
  let degree = 0;
  let factorial = 1;
  while (values.some((v) => v !== values[0])) {
    values = values.slice(1).map((v, i) => v - values[i]);
    factorial *= ++degree;
  }
  return [degree, values[0] / factorial];
}
function end(y: number) {
  return y > 0 ? "+∞" : "−∞";
}

it.each(seeds)("checks the reflected leading term and both ends for version %i", (seed) => {
  const { prompt, key } = task(867, seed);
  const [, a, d] = prompt.match(/(-?\d+)x\^(\d+)/)!.map(Number);
  expect(prompt).toContain("q(x) = p(−x) + 87x");
  const q = (x: number) => a * (-x) ** d + 87 * x;
  expect(key).toEqual([leadingTerm(q)[1], end(q(-100)), end(q(100))]);
});
it.each(seeds)("checks cancellations in the product for version %i", (seed) => {
  const { prompt, key } = task(868, seed);
  const [, n, a, b, d, c, e] = prompt
    .match(/x\^(\d+)\(x − (\d+)\)\(x − (\d+)\) − x\^(\d+) \+ (\d+)x\^(\d+)/)!
    .map(Number);
  const p = (x: number) => x ** n * (x - a) * (x - b) - x ** d + c * x ** e + 6;
  expect(key).toEqual(leadingTerm(p));
});
it.each(seeds)(
  "counts each real factor and checks crossing at each root for version %i",
  (seed) => {
    const { prompt, key } = task(872, seed);
    const [, square, m, sign, k, n] = prompt.match(
      /\(x² − (\d+)\)\^(\d+)\(2x (−|\+) (\d+)\)\^(\d+)/,
    )!;
    const r = Math.sqrt(+square);
    const extra = sign === "+" ? +k : -k;
    const p = (x: number) => (x * x - Number(square)) ** Number(m) * (2 * x + extra) ** Number(n);
    const factors = [...Array(+m).fill(-r), ...Array(+m).fill(r), ...Array(+n).fill(-extra / 2)];
    const multiplicity = (x: number) => factors.filter((v) => v === x).length;
    const crosses = (x: number) => p(x - 0.1) * p(x + 0.1) < 0;
    const crossing = crosses(-r)
      ? crosses(r)
        ? "Both zeros"
        : "Smaller zero only"
      : crosses(r)
        ? "Larger zero only"
        : "Neither zero";
    expect(key).toEqual([-r, multiplicity(-r), r, multiplicity(r), crossing]);
  },
);
it.each(seeds)(
  "reconstructs the monic conjugate factor and minimum degree for version %i",
  (seed) => {
    const { prompt, key } = task(870, seed);
    const [, re, sign, im, m, t] = prompt.match(
      /(-?\d+) (\+|−) (\d+)i with multiplicity (\d+).*real zero .* with multiplicity (\d+)/,
    )!;
    const a = +re,
      b = sign === "+" ? +im : -im;
    const [imaginary, multiplicity, linear, constant, degree] = key.map(Number);
    expect(imaginary).toBe(-b);
    expect(multiplicity).toBe(+m);
    expect(a * a - b * b + linear * a + constant).toBe(0);
    expect(2 * a * b + linear * b).toBe(0);
    expect(degree).toBe(+t + 2 * Number(m));
  },
);
it.each(seeds)(
  "tests the full inequality solution on and between all roots for version %i",
  (seed) => {
    const { prompt, key } = task(760, seed);
    const [, k, s1, u, s2, op] = prompt.match(/\((\d+) − x\)(²?)\(x \+ (\d+)\)(²?) ([<>≥≤]) 0/)!;
    const p = (x: number) =>
      (prompt.startsWith("Solve −") ? -1 : 1) *
      (+k - x) ** (s1 ? 2 : 1) *
      (x + Number(u)) ** (s2 ? 2 : 1);
    const signs = [-u - 1, 0, +k + 1].map((x) => (p(x) > 0 ? "+" : "−")).join(", ");
    expect(key.slice(0, 3)).toEqual([-u, +k, signs]);
    const matches = (x: number) =>
      op === ">" ? p(x) > 0 : op === "<" ? p(x) < 0 : op === "≥" ? p(x) >= 0 : p(x) <= 0;
    const intervals = String(key[3]).split(" ∪ ");
    for (const x of [-u - 1, -u, 0, +k, +k + 1]) {
      expect(
        intervals.some((term) => {
          if (term.startsWith("{")) return term === "{" + x + "}";
          const [a, b] = term
            .slice(1, -1)
            .replace("−∞", "-Infinity")
            .replace("+∞", "Infinity")
            .split(", ")
            .map(Number);
          return (
            (x > a || (x === a && term.startsWith("["))) &&
            (x < b || (x === b && term.endsWith("]")))
          );
        }),
      ).toBe(matches(x));
    }
  },
);
it.each(seeds)("checks leading term and limits after subtraction for version %i", (seed) => {
  const { prompt, key } = task(874, seed);
  const [, sign, k, m, d] = prompt.match(/\(x (−|\+) (\d+)\)\^(\d+) − x\^(\d+) \+ 1/)!;
  const p = (x: number) => (x + (sign === "+" ? +k : -k)) ** Number(m) - x ** Number(d) + 1;
  expect(key).toEqual([...leadingTerm(p), end(p(-100)), end(p(100))]);
});

it("varies the sign charts and solution positions across all twelve inequalities", () => {
  const questions = seeds.map((seed) => polynomialsTransfer(760, seed)!);
  expect(new Set(questions.map((q) => q.parts[2].answer)).size).toBe(4);
  const positions = questions.map((q) => q.parts[3].choices!.indexOf(String(q.parts[3].answer)));
  for (const slot of [0, 1, 2, 3]) expect(positions.filter((i) => i === slot)).toHaveLength(3);
  for (const i of seeds.slice(1)) expect(positions[i]).not.toBe(positions[i - 1]);
});
