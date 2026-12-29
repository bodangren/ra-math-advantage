import { it, expect } from "vitest";
import { matricesTransfer } from "@/lib/precalc/practice/matrices-transfer";
import { matricesRecovery } from "@/lib/precalc/practice/matrices-recovery";
import sheets from "@/curriculum/precalc/skill-checks/matrices.json";
function product(a: number[][], b: number[][]) {
  return a.map((row) => b[0].map((_, j) => row.reduce((s, x, i) => s + x * b[i][j], 0)));
}
const seeds = Array.from({ length: 12 }, (_, i) => i);
it.each(seeds)("checks entries and inverse products on both sides for seed %i", (seed) => {
  const n = seed + 2,
    k = seed % 2 ? -1 : 1;
  const answers = (r: number) => matricesTransfer(r, seed)!.parts.map((p) => p.answer);
  expect(answers(937)).toEqual([
    "2 × 2",
    "3 × 3",
    ...product(
      [
        [n, 1, -2],
        [2, -n, 1],
      ],
      [
        [1, 2],
        [3, -1],
        [2, 3],
      ],
    ).flat(),
  ]);
  const [det, area, a, b, c, d, singular] = answers(938);
  const prompt = matricesTransfer(938, seed)!.prompt;
  const [p, q, r, s, newLeft, newRight] = prompt.match(/-?\d+/g)!.map(Number);
  expect(det).toBe(p * s - q * r);
  expect(area).toBe(Math.abs(+det));
  expect(singular).toBe(p * newRight === q * newLeft ? "Dependent" : "Independent");
  const m = [
      [p, q],
      [r, s],
    ],
    inv = [
      [+a, +b],
      [+c, +d],
    ];
  for (const ab of [product(m, inv), product(inv, m)])
    ab.flat().forEach((entry, index) => expect(entry).toBeCloseTo(index % 3 === 0 ? 1 : 0, 12));
  const [[x], [y]] = product(
    [
      [0, -1],
      [n, 1],
    ],
    [[2], [-n - 1]],
  );
  expect(matricesTransfer(939, seed, true)!.parts.map((p) => p.answer)).toEqual([
    "(−1, 1)",
    x,
    y,
    "(0, 0)",
    "No",
  ]);
  const S = [
      [k * n, 0],
      [0, 1],
    ],
    R = [
      [0, -1],
      [1, 0],
    ],
    v = [[2], [-3]];
  const composite = product(R, S);
  const [column, order, image, reversed, scale, undo] = answers(940);
  expect([column, order, image, reversed, scale]).toEqual([
    composite[1][0],
    "RS",
    product(composite, v)[1][0],
    product(product(S, R), v)[0][0],
    n,
  ]);
  expect(product(composite, [[+undo], [-6]])).toEqual([[6], [3 * n]]);
});
it("varies the determinant calculation separately from the inverse in check 938", () => {
  const answers = seeds.map((seed) => matricesTransfer(938, seed)!.parts);
  expect(new Set(answers.map((parts) => parts[0].answer)).size).toBe(12);
  expect(new Set(answers.map((parts) => parts[1].answer)).size).toBe(12);
  expect(new Set(answers.map((parts) => parts[6].answer))).toEqual(
    new Set(["Dependent", "Independent"]),
  );
});
it.each(seeds)(
  "conserves both states, verifies each time step and checks past feasibility for seed %i",
  (seed) => {
    const n = seed + 2;
    const [a, b, c, d, steady] = matricesTransfer(941, seed)!.parts.map((p) => +p.answer);
    expect([a + c, b + d, c, b]).toEqual([100, 100, n, 2 * n]);
    expect(
      product(
        [
          [a, b],
          [c, d],
        ],
        [[steady], [300 - steady]],
      ),
    ).toEqual([[100 * steady], [100 * (300 - steady)]]);
    const step = (x: number) =>
      product(
        [
          [0.75, 0.25],
          [0.25, 0.75],
        ],
        [[x], [160 - x]],
      )[0][0];
    const [first, next, past, total, feasible, unique] = matricesTransfer(968, seed)!.parts.map(
      (p) => p.answer,
    );
    expect([first, next, total]).toEqual([step(8 * n), step(step(8 * n)), 160]);
    expect(step(step(+past))).toBe(60 + 2 * (n + 3));
    expect(+past).toBeGreaterThanOrEqual(0);
    expect(+past).toBeLessThanOrEqual(160);
    expect([feasible, unique]).toEqual([seed % 2 ? "Yes" : "No", "More than one"]);
  },
);
it("requires both basis images, another vector and the zero test on all 12 forms", () => {
  const forms = seeds.map((seed) => matricesTransfer(939, seed)!);
  for (const { prompt, parts } of forms) {
    const [row1, row2, e1, e2, input, zero] = Array.from(
      prompt.matchAll(/\((-?\d+), (-?\d+)\)/g),
      ([, x, y]) => [Number(x), Number(y)],
    );
    expect([e1, e2, zero]).toEqual([
      [1, 0],
      [0, 1],
      [0, 0],
    ]);
    const image = (v: number[]) =>
      product(
        [row1, row2],
        v.map((x) => [x]),
      ).flat();
    const linear = prompt.includes("T(x, y) + (x, y)");
    const shift = `(${input.join(", ")})`;
    if (!linear) expect(prompt).toContain("T(x, y) + " + shift);
    expect(parts.slice(0, 6).every((p) => !p.choices)).toBe(true);
    expect(parts.map((p) => p.answer)).toEqual([
      ...image(e1),
      ...image(e2),
      ...image(input),
      "(0, 0) and " + (linear ? "(0, 0)" : shift),
      linear ? "Yes" : "No",
    ]);
  }
  for (const offset of [0, 2, 4]) {
    expect(
      new Set(
        forms.map(({ parts }) =>
          parts
            .slice(offset, offset + 2)
            .map((p) => p.answer)
            .join(","),
        ),
      ).size,
    ).toBe(12);
  }
  expect(new Set(forms.map(({ parts }) => parts.at(-1)!.answer))).toEqual(new Set(["Yes", "No"]));
});

it.each(Object.values(sheets))(
  "keeps prompts and correct responses distinct and routes each part for $row",
  ({ row }) => {
    const qs = seeds.map((s) => matricesTransfer(row, s)!);
    expect(new Set(qs.map((q) => q.prompt)).size).toBe(12);
    expect(new Set(qs.map((q) => JSON.stringify(q.parts.map((p) => p.answer)))).size).toBe(12);
    for (const q of qs)
      for (const p of q.parts) {
        if (p.choices) expect(p.choices).toContain(p.answer);
        const help = matricesRecovery(row, p.id)!;
        expect(help.title.length).toBeGreaterThan(10);
        for (const t of [help.step, help.retry, help.returnTask]) {
          expect(t.choices).toContain(t.answer);
          expect(new Set(t.choices).size).toBe(t.choices.length);
        }
      }
    expect(matricesRecovery(row, "other")).toBeUndefined();
  },
);
it("ignores other skills", () => {
  expect(matricesTransfer(936, 0)).toBeUndefined();
  expect(matricesRecovery(936, "first")).toBeUndefined();
});
it("distinguishes a known starting volume from the existence of any possible starting state", () => {
  expect(matricesTransfer(968, 1)!.parts[4].label).toMatch(/starting split of 160/);
  expect(matricesRecovery(968, "past")!.returnTask.prompt).toMatch(/two minutes earlier/);
  expect(matricesRecovery(941, "steady")!.step.prompt).toMatch(/first output/);
});
