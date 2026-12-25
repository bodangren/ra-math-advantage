import { describe, expect, it } from "vitest";
import { nodes } from "../../../curriculum/skill-graph/nodes.json";
import { buildSkillReview } from "@/lib/practice/skill-review";

const skills = nodes.filter((node) => node.kind === "skill");

// Separate answer key for the first example in each published lesson.
const answers = [
  [
    "Assets and liabilities",
    "Asset",
    "Cash decreases. Equipment increases.",
    "$5500",
    "$2000",
    "Both checks pass.",
    "$5700",
  ],
  [
    "Debit Rent Expense. Credit Cash.",
    "$5100",
    "Service Revenue",
    "$5500",
    "$5400",
    "$5500",
    "$5500",
  ],
  ["$5000", "$4900", "$5400", "$5300", "$200", "$5500", "$5600"],
  ["$5000", "$1000.00", "$855", "$875.04", "$5600", "$100", "$300"],
  ["$4900", "$5300", "$5300", "$10800", "$2000", "$5500", "$5800"],
  ["100 units", "$21400", "$200", "$7400", "20%", "$5500", "$27500"],
  ["$3000", "60%", "$100", "$3000", "1.20", "$1000", "$5800"],
  ["$26000", "$36300", "$600", "$5600", "$5400", "815 units", "5 percentage points"],
];

describe("Business Math skill review", () => {
  it("checks the example answer for each reviewed skill", () => {
    expect(skills).toHaveLength(56);
    for (const { id, metadata, reviewStatus } of skills) {
      expect(reviewStatus).toBe("reviewed");
      const item = buildSkillReview(id, 0);
      expect(item.choices[item.correctIndex], item.prompt).toBe(
        answers[Number(metadata.module) - 1][Number(metadata.lesson) - 1],
      );
    }
  });

  it("changes the givens and answer positions without changing a saved variant", () => {
    const prompts = new Set<string>();
    for (const { id } of skills) {
      const positions = new Set<number>();
      const keys = new Set<string>();
      for (const variant of [
        0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 42, 999, 24999, 777777, 999999, 1000000,
      ]) {
        const item = buildSkillReview(id, variant);
        expect(item).toEqual(buildSkillReview(id, variant));
        expect(prompts.has(item.prompt), item.prompt).toBe(false);
        prompts.add(item.prompt);
        expect(item.choices).toHaveLength(4);
        expect(new Set(item.choices).size, item.prompt).toBe(4);
        expect(item.choices[item.correctIndex]).toBeTruthy();
        expect(item.explanation.length).toBeGreaterThan(20);
        expect(item.explanation, item.prompt).toContain(item.choices[item.correctIndex]);
        expect(JSON.stringify(item)).not.toMatch(/NaN|undefined|Infinity|\$-/);
        positions.add(item.correctIndex);
        keys.add(item.choices[item.correctIndex]);
      }
      expect(positions.size, id).toBe(4);
      expect(keys.size, id).toBeGreaterThan(1);
    }
  });

  it("keeps the account rule and the rounded money answer correct when inputs change", () => {
    const cases: [string, number, string][] = [
      ["1.2", 1, "Liability"],
      ["1.2", 2, "Equity"],
      ["1.6", 1, "Only the sign passes."],
      ["1.6", 2, "Only the code passes."],
      ["1.6", 3, "Both checks fail."],
      ["2.3", 1, "Deferred Revenue"],
      // Gross pay is $1191.08. One eighth is $148.885. Round the deduction up before subtraction.
      ["4.4", 7, "$1042.19"],
    ];
    for (const [id, variant, answer] of cases) {
      const item = buildSkillReview("math.bm2.skill." + id, variant);
      expect(item.choices[item.correctIndex], item.prompt).toBe(answer);
    }
  });

  it("uses three distinct decisions for the first three conceptual checks", () => {
    for (const [lesson, third] of [
      ["1.1.apply-accounting-equation", "No totals change."],
      ["1.2", "Asset"],
      ["1.3", "Equipment increases. Accounts Payable increases."],
      ["1.6", "Both checks fail."],
      ["2.1", "Debit Rent Payable. Credit Cash."],
      ["2.3", "Accounts Receivable"],
    ]) {
      const checks = [1, 2, 3].map((variant) =>
        buildSkillReview("math.bm2.skill." + lesson, variant),
      );
      expect(new Set(checks.map((q) => q.prompt.replace(/\d+/g, "#"))).size, lesson).toBe(3);
      expect(checks[2].choices[checks[2].correctIndex]).toBe(third);
      for (const q of checks) expect(q.explanation, q.prompt).toContain(q.choices[q.correctIndex]);
    }
  });
  it("checks commission, hourly wages and salary in each three-paycheck sequence", () => {
    const pay = [1, 2, 3].map((v) => buildSkillReview("math.bm2.skill.4.2", v));
    expect(pay.map((q) => q.choices[q.correctIndex])).toEqual(["$4474.80", "$1391.60", "$1081.87"]);
    expect(pay[0].prompt).toContain("commission");
    expect(pay[1].prompt).toContain("$69.58 per hour");
    expect(pay[1].prompt).toContain("20 hours");
    expect(pay[2].prompt).toContain("$25964.88");
    expect(pay[2].prompt).toContain("24 equal payments");
  });

  it("includes overtime and the bonus in the deduction and net pay", () => {
    const pay = [1, 2, 3].map((v) => buildSkillReview("math.bm2.skill.4.3", v));
    // Gross pay is $1210, $1254 and $1286. Deduct 10% for the last two cases.
    expect(pay.map((q) => q.choices[q.correctIndex])).toEqual(["$1210", "$125.40", "$1157.40"]);
    expect(pay[1].prompt).toContain("10%");
    expect(pay[1].prompt).toContain("deduction");
    expect(pay[2].prompt).toContain("net pay");
    expect(pay[1].choices).toContain("$121.20");
  });

  it("distinguishes labor hours from machine hours when assigning overhead", () => {
    const machine = buildSkillReview("math.bm2.skill.6.4", 1);
    // $9035 + 102 × $12 + 82 × $8. Using labor hours twice adds $160.
    expect(machine.prompt).toContain("82 machine hours");
    expect(machine.prompt).toContain("per machine hour");
    expect(machine.choices[machine.correctIndex]).toBe("$10915");
    expect(machine.choices).toContain("$11075");
    const labor = buildSkillReview("math.bm2.skill.6.4", 2);
    expect(labor.prompt).toContain("per labor hour");
    expect(labor.choices[labor.correctIndex]).toBe("$9765");
    expect(labor.choices).toContain("$9605");
  });

  it("never gives credit for deducting interest in place of principal", () => {
    for (const v of [0, 1, 2, 3, 99, 1_000_000]) {
      const q = buildSkillReview("math.bm2.skill.7.7", v);
      const [start, borrowed, principal, interest] = Array.from(
        q.prompt.matchAll(/\$(\d+)/g),
        (match) => Number(match[1]),
      );
      expect(interest).toBeGreaterThan(0);
      expect(interest).not.toBe(principal);
      expect(q.choices[q.correctIndex]).toBe("$" + (start + borrowed - principal));
      expect(q.choices).toContain("$" + (start + borrowed - interest));
    }
  });

  it("asks students to separate financing receipts from sales without giving the answer", () => {
    for (const variant of [0, 1, 2, 3]) {
      const q = buildSkillReview("math.bm2.skill.7.1", variant);
      const answer = q.choices[q.correctIndex];
      expect(q.prompt).not.toContain(answer);
      expect(q.explanation).toContain(answer);
    }
  });

  it("identifies the appropriate denominator for margin and markup", () => {
    const margin = buildSkillReview("math.bm2.skill.6.5", 1);
    expect(margin.choices[margin.correctIndex]).toBe("25%");
    expect(margin.explanation).toContain("by sales");
    const markup = buildSkillReview("math.bm2.skill.6.5", 3);
    expect(markup.prompt).toContain("markup");
    expect(markup.choices[markup.correctIndex]).toBe("35%");
    expect(markup.explanation).toContain("by cost");
  });

  it("rejects invalid variants, task IDs and aliases", () => {
    for (const variant of [-1, 1.5, 1_000_001, Infinity, NaN]) {
      expect(() => buildSkillReview(skills[0].id, variant)).toThrow();
    }
    for (const id of [
      "",
      "1.2",
      "math.bm2.skill.1.1",
      "math.bm2.skill.2.01",
      "math.bm2.skill.8.7 ",
      ...nodes.filter((node) => node.kind !== "skill").map((node) => node.id),
    ]) {
      expect(() => buildSkillReview(id, 0)).toThrow();
    }
  });
});
