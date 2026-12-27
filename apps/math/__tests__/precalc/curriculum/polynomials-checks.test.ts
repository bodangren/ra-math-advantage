import { expect, it } from "vitest";
import checks from "@/curriculum/precalc/skill-checks/polynomials.json";
import {
  PRECALCULUS_TOPIC_14_POLYNOMIAL_END_BEHAVIOR_NODE_ID as leading,
  PRECALCULUS_TOPIC_14_POLYNOMIAL_DEGREE_LEADING_COEFFICIENT_NODE_ID as degree,
  PRECALCULUS_TOPIC_15_REAL_ZEROS_AND_MULTIPLICITIES_NODE_ID as zeros,
  PRECALCULUS_TOPIC_15_LEAST_POLYNOMIAL_DEGREE_NODE_ID as minimum,
  PRECALCULUS_TOPIC_15_POLYNOMIAL_INEQUALITY_NODE_ID as chart,
  PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_NODE_ID as equation,
} from "@/lib/precalc/learning-evidence/precalc-pilot";

const stages = ["entry", "return", "confirmation"] as const;
const signed = (n: number) => String(n).replace("-", "−");

it("keeps all six polynomial skills separate across three occasions", () => {
  const rows = {
    [leading]: 867,
    [degree]: 868,
    [zeros]: 872,
    [minimum]: 870,
    [chart]: 760,
    [equation]: 874,
  };
  expect(Object.keys(checks).sort()).toEqual(Object.keys(rows).sort());
  const prompts = new Set<string>();
  for (const id of Object.keys(checks) as (keyof typeof checks)[]) {
    expect(checks[id].row).toBe(rows[id]);
    expect(checks[id].lesson).toBe("Topic " + id.split(".").slice(3, 5).join("."));
    for (const stage of stages) prompts.add(checks[id][stage].prompt);
  }
  expect(prompts.size).toBe(18);
});

it("checks both ends from the given term and separately from the complete equation", () => {
  const cases = [
    ["−3x⁹", (x: number) => -3 * x ** 9],
    ["5x⁸", (x: number) => 5 * x ** 8],
    ["−7x⁶", (x: number) => -7 * x ** 6],
    ["(2 − 3x)(x² + 1)² + 9x⁴", (x: number) => (2 - 3 * x) * (x * x + 1) ** 2 + 9 * x ** 4],
    ["−2(1 − x)³(3x − 4) + x³", (x: number) => -2 * (1 - x) ** 3 * (3 * x - 4) + x ** 3],
    ["(x − 5)²(2x + 3)³ − 8x⁵", (x: number) => (x - 5) ** 2 * (2 * x + 3) ** 3 - 8 * x ** 5],
  ] as const;
  const limit = (n: number) => (n > 0 ? "+∞" : "−∞");
  cases.forEach(([expression, evaluate], i) => {
    const q = checks[i < 3 ? leading : equation][stages[i % 3]!];
    expect(q.prompt).toContain(expression);
    expect(q.solution).toContain("x → −∞, p(x) → " + limit(evaluate(-1000)));
    expect(q.solution).toContain("x → +∞, p(x) → " + limit(evaluate(1000)));
  });
});

it("checks cancellation by finite differences, including the constant case", () => {
  const examples = [
    ["(2x − 3)(4x² + x) − 8x³ + 6", (x: number) => (2 * x - 3) * (4 * x * x + x) - 8 * x ** 3 + 6],
    ["(x + 5)(x − 5) − x² + 8", (x: number) => (x + 5) * (x - 5) - x * x + 8],
    ["3x²(2 − x)² − 3x⁴ + 5x³", (x: number) => 3 * x * x * (2 - x) ** 2 - 3 * x ** 4 + 5 * x ** 3],
  ] as const;
  examples.forEach(([expression, evaluate], i) => {
    const q = checks[degree][stages[i]!];
    let values = [0, 1, 2, 3, 4, 5].map(evaluate);
    let d = 0,
      factorial = 1;
    while (values.some((v) => v !== values[0])) {
      values = values.slice(1).map((v, j) => v - values[j]!);
      factorial *= ++d;
    }
    expect(q.prompt).toContain(expression);
    expect(q.solution).toContain(
      "degree " + d + " and leading coefficient " + signed(values[0]! / factorial),
    );
  });
});

it("counts each real linear factor and checks crossing or touching by parity", () => {
  const cases = [
    ["−2(2x − 1)²(x + 3)³(x² + 4)", ["1/2", "1/2", "−3", "−3", "−3"]],
    ["(x − 2)²(2x − 4)(3x + 2)⁴", ["2", "2", "2", "−2/3", "−2/3", "−2/3", "−2/3"]],
    ["(x² − 16)(x + 4)²(x − 4)(2x − 5)²", ["−4", "4", "−4", "−4", "4", "5/2", "5/2"]],
  ] as const;
  cases.forEach(([expression, roots], i) => {
    const q = checks[zeros][stages[i]!];
    expect(q.prompt).toContain(expression);
    for (const value of new Set(roots)) {
      const m = roots.filter((v) => v === value).length;
      expect(q.solution).toContain("x = " + value + " has multiplicity " + m);
      expect(q.solution).toContain(
        "x = " +
          value +
          " has multiplicity " +
          m +
          ". The graph " +
          (m % 2 ? "crosses" : "touches"),
      );
    }
  });
});

it("requires conjugates at the same multiplicity and a real construction at the lower bound", () => {
  const cases = [
    ["1 + 3i", "1 − 3i", 1, [2], "[(x − 1)² + 9]²(x + 5)"],
    ["−3 − 2i", "−3 + 2i", 2, [1, 1], "[(x + 3)² + 4](x² + 16)(x − 4)²"],
    ["−2 + i", "−2 − i", 1, [2, 1], "x[(x + 2)² + 1]²(x² + 4)"],
  ] as const;
  cases.forEach(([given, conjugate, real, pairs, product], i) => {
    const q = checks[minimum][stages[i]!];
    expect(q.prompt).toContain(given);
    expect(q.solution).toContain(conjugate);
    expect(q.solution).toContain(
      "least degree is " + (real + 2 * pairs.reduce<number>((a, b) => a + b, 0)),
    );
    expect(q.solution).toContain(product);
  });
});

it("tests each open interval and each root against the written solution", () => {
  const cases = [
    [
      "(x + 4)²(x − 1)(x − 7) ≤ 0",
      [-4, 1, 7],
      (x: number) => (x + 4) ** 2 * (x - 1) * (x - 7),
      (y: number) => y <= 0,
      "{−4} ∪ [1, 7]",
      (x: number) => x === -4 || (x >= 1 && x <= 7),
    ],
    [
      "−(x + 2)(x − 3)²(x − 6) > 0",
      [-2, 3, 6],
      (x: number) => -(x + 2) * (x - 3) ** 2 * (x - 6),
      (y: number) => y > 0,
      "(−2, 3) ∪ (3, 6)",
      (x: number) => x > -2 && x < 6 && x !== 3,
    ],
    [
      "−(x + 5)(x + 1)(4 − x)² ≥ 0",
      [-5, -1, 4],
      (x: number) => -(x + 5) * (x + 1) * (4 - x) ** 2,
      (y: number) => y >= 0,
      "[−5, −1] ∪ {4}",
      (x: number) => x === 4 || (x >= -5 && x <= -1),
    ],
  ] as const;
  cases.forEach(([expression, roots, evaluate, accept, solution, contains], i) => {
    const q = checks[chart][stages[i]!];
    expect(q.prompt).toContain(expression);
    const [a, b, c] = roots;
    const interior = [a - 1, (a + b) / 2, (b + c) / 2, c + 1];
    expect(q.solution).toContain(interior.map((x) => (evaluate(x) > 0 ? "+" : "−")).join(", "));
    expect(q.solution).toContain(solution);
    for (const x of [...roots, ...interior]) expect(contains(x)).toBe(accept(evaluate(x)));
  });
});

it("keeps extra notation and graph evidence separate from the assessed operation", () => {
  expect(checks[zeros].criteria).toContain("separately");
  expect(checks[zeros].confirmation.prompt).toContain("touches without crossing");
  expect(checks[equation].criteria).toContain("limit notation separately");
  const ends = [
    "The left end rises and the right end falls.",
    "Both ends rise.",
    "Both ends fall.",
  ];
  stages.forEach((stage, index) => {
    expect(checks[equation][stage].prompt).toContain("in words");
    expect(checks[equation][stage].solution).toContain(ends[index]);
  });
});
it("compares positive odd and positive even degrees at both ends", () => {
  const q = checks[leading].return;
  expect(q.prompt).toContain("5x⁷");
  expect(q.solution).toContain("As x → −∞, q(x) → −∞.");
  expect(q.solution).toContain("As x → +∞, q(x) → +∞.");
});
