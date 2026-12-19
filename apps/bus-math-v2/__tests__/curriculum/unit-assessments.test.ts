import { describe, expect, it } from "vitest";

import reviewedInstruction from "@/lib/curriculum/reviewed-instruction.json";
import { unitAssessments } from "@/lib/curriculum/unit-assessments";

describe("individual unit assessments", () => {
  it("gives each of the seven core lessons a distinct new question", () => {
    expect(Object.keys(unitAssessments)).toEqual(Object.keys(reviewedInstruction));
    const practice = Object.values(reviewedInstruction).flatMap((lessons) =>
      lessons.flatMap((lesson) => lesson.checks.map((check) => check.text)),
    );
    const prompts = new Set<string>();
    for (const questions of Object.values(unitAssessments)) {
      expect(questions).toHaveLength(7);
      for (const { text } of questions) {
        expect(text.trim().length).toBeGreaterThan(0);
        expect(practice.some((earlier) => text.includes(earlier))).toBe(false);
        expect(prompts.has(text)).toBe(false);
        prompts.add(text);
      }
    }
  });

  it.each([
    [2, 1, "credits to Cash", 365 + 148],
    [2, 2, "supplier balance on the report date", 18 * 32 - 180],
    [2, 3, "credit for work due next month", 2350 - 790 - 860],
    [2, 4, "closing accounts receivable", 1450 + 790 - 560 - 95],
    [2, 5, "credit column of the trial balance", 1760 + 4500 + 1390],
    [2, 6, "corrected expense total", 1960 - 360 + 630],
    [2, 7, "income from earned revenue and expenses", 2940 + 1260 - 1575 - 320],
    [3, 1, "closing equity after a monthly loss", 14500 + 5480 - 6090],
    [3, 2, "net income from selected balances", 18900 - 11250 - 3420 - 180],
    [3, 3, "retained earnings after a distribution adjustment", 6740 + 1610 - (930 - 210)],
    [3, 4, "cash from operations", 2580 + 410 + 320 - 275],
    [3, 5, "cash reconciliation difference", 4020 - (3180 + 1180 - 470)],
    [3, 6, "repaired link to revised net income", 8200 + 9800 - (12700 + 350)],
    [3, 7, "increase in receivables that explains the cash gap", 2280 + 310 - 1730],
    [4, 1, "gross pay from net pay and deductions", 742 + 98 + 36],
    [4, 2, "salary for one pay period", 51000 / 24],
    [4, 3, "deduction on regular and overtime pay", (40 * 22 + 5 * 22 * 1.5) * 0.07],
    [
      4,
      4,
      "net pay after separately rounded deductions",
      (54216 - Math.round(54216 * 0.08) - Math.round(54216 * 0.02)) / 100,
    ],
    [4, 5, "employer expense from the payroll register", 6820 + 430],
    [4, 6, "gross pay from valid time records and rates", 18 * 24 + 21 * 29],
    [4, 7, "outstanding payroll liabilities after remittance", 530 + 370 - 415],
    [5, 1, "remaining cost to allocate", 26500 - 3500 - 8250],
    [5, 2, "equipment acquisition cost", 14250 - 500 + 360 + 620],
    [5, 3, "straight-line book value", 28500 - 3 * ((28500 - 4500) / 6)],
    [5, 4, "depreciation at actual output", ((31900 - 3900) / 70000) * 6400],
    [
      5,
      5,
      "second-year excess over straight-line expense",
      Math.min(12000 * (2 / 4), 12000 - 7000) - (24000 - 7000) / 4,
    ],
    [5, 6, "corrected net equipment balance", 37800 - (9200 + 3100)],
    [5, 7, "net cash increase from operations and investing", 7050 + 1450 - 3900],
    [6, 1, "inventory units missing at the count", 84 + 46 - 73 - 53],
    [6, 2, "cost of goods sold under first-in, first-out", 9 * 14 + 4 * 19],
    [
      6,
      3,
      "gross profit difference between cost-flow methods",
      8 * 24 + 2 * 18 - (7 * 18 + 3 * 24),
    ],
    [6, 4, "job cost with overhead per machine hour", 1460 + 14 * 28 + 9 * 16],
    [
      6,
      5,
      "percentage point difference between markup and margin",
      ((80 - 50) / 50 - (80 - 50) / 80) * 100,
    ],
    [6, 6, "ending work in progress at cost", 2450 + 5370 - 3120 - 1280],
    [6, 7, "profit change at forecast demand", (61 - 33) * 150 - (56 - 33) * 170],
    [7, 1, "cash received from financing", 9500 + 4850],
    [7, 2, "share of project funding from debt", ((54000 - 18900) / 54000) * 100],
    [7, 3, "balance after two monthly payments", (3600 * 1.01 - 300) * 1.01 - 300],
    [7, 4, "return after a distribution and a fall in value", ((550 + 9235 - 9500) / 9500) * 100],
    [7, 5, "coverage ratio after loss of monthly cash", (2340 - 450) / 1800],
    [
      7,
      6,
      "two equal semiannual payments",
      Math.round(((6158.25 * 0.04) / (1 - 1.04 ** -2)) * 100) / 100,
    ],
    [7, 7, "ending debt after interest and principal are separated", 16800 + 8400 - (3750 - 610)],
    [8, 1, "dashboard revenue after a volume correction", (310 - 45) * 44],
    [8, 2, "operating profit in the selected scenario", 235 * 76 - 235 * 42 - 5680],
    [8, 3, "profit after a supplier price change", (68 - 29 * 1.1) * 250 - 6500],
    [8, 4, "cash from operations after working capital changes", 4180 + 730 - 510 + 240 - 310],
    [8, 5, "cash needed to balance the downside statement", 10750 + 13700 - 19800],
    [8, 6, "minimum whole-unit sales for the target", Math.ceil((7380 + 2200) / (91 - 54))],
    [8, 7, "net margin after interest in the downside scenario", ((4200 - 630) / 28560) * 100],
  ] as const)("Unit %i lesson %i checks %s", (unit, lesson, _operation, result) => {
    expect(unitAssessments[unit][lesson - 1].answer).toBeCloseTo(result, 8);
  });
});
