import { describe, expect, it } from "vitest";
import {
  a1ToCoordinates,
  evaluateSheet,
  getCellValue,
  validateSubmission,
} from "@/lib/activities/spreadsheet-validation";
import { starter, workbookProps } from "@/lib/curriculum/workbooks/task";
import { spreadsheetActivityPropsSchemas } from "@/lib/schemas/activities-spreadsheet";
import { units456 } from "@/lib/curriculum/workbooks/units456";

const checkAnswers = [
  [
    4,
    [
      680 - 84 - 32,
      50400 / 24,
      40 * 18 + 6 * 27,
      (47524 - Math.round(47524 * 0.08) - Math.round(47524 * 0.03)) / 100,
      4320 + 270,
      27 * 21 + 18 * 24,
      220 + 174 - 120,
    ],
  ],
  [
    5,
    [
      16000 - 2200,
      10600 + 300 + 650,
      (15200 - 3200) / 6,
      ((18400 - 2400) / 40000) * 5200,
      16000 * 0.4 - (16000 - 4000) / 5,
      28700 - 5800 - 1700,
      6400 + 950 - 2100,
    ],
  ],
  [
    6,
    [
      48 + 35 - 54,
      4 * 12 + 3 * 16,
      6 * 15 - (4 * 11 + 2 * 15),
      630 + 9 * 23 + 6 * 17,
      ((90 - 54) / 90) * 100,
      1370 + 4250 - 2840,
      Math.ceil(2380 / (53 - 34)),
    ],
  ],
] as const;

describe.each(checkAnswers)("Unit %i workbooks", (unit, independentAnswers) => {
  it("includes seven independent lessons, a project and a separate assessment", () => {
    const tasks = units456[unit];
    expect(tasks).toHaveLength(9);
    expect(new Set(tasks.map((task) => JSON.stringify(task.rows))).size).toBe(9);
    expect(tasks.slice(0, 7).map((task) => task.check.answer)).toEqual(independentAnswers);
  });

  it.each(Array.from({ length: 9 }, (_, i) => i + 1))(
    "solves task %i and rejects a fixed formula for each required result",
    (index) => {
      const task = units456[unit][index - 1];
      expect(task.workedExample.length).toBeGreaterThan(30);
      expect(task.rubric.length).toBeGreaterThan(0);
      expect(task.rows.every((row) => row.length === task.rows[0].length)).toBe(true);
      if (task.sheets)
        expect(task.sheets.reduce((total, sheet) => total + sheet.rows, 0)).toBe(task.rows.length);
      expect(
        spreadsheetActivityPropsSchemas["spreadsheet-evaluator"].safeParse(
          workbookProps("unit-workbook", task),
        ).success,
      ).toBe(true);
      const data = starter(task.rows);
      for (const target of task.targetCells) {
        const { row, col } = a1ToCoordinates(target.cell);
        expect(task.rows[row][col]).toBeNull();
        expect(task.rubric.some((rule) => rule.cells.includes(target.cell))).toBe(true);
        expect(
          target.inputChecks?.some((change) => change.expectedValue !== target.expectedValue),
        ).toBe(true);
        expect(target.expectedFormula).toMatch(/^=/);
        data[row][col].value = target.expectedFormula!;
      }
      const evaluated = evaluateSheet(data, task.sheets);
      const correct = validateSubmission(data, task.targetCells, task.sheets);
      expect(correct.feedback.filter((item) => !item.isCorrect)).toEqual([]);
      for (const target of task.targetCells) {
        expect(Number(getCellValue(evaluated, target.cell))).toBeCloseTo(
          Number(target.expectedValue),
          6,
        );
        const { row, col } = a1ToCoordinates(target.cell);
        data[row][col].value = `=${target.expectedValue}`;
        expect(validateSubmission(data, [target], task.sheets).isComplete).toBe(false);
        data[row][col].value = target.expectedFormula!;
      }
    },
  );
});

it("reconciles each assigned group case to the supplied inputs", () => {
  const cases = [
    { unit: 4, figures: { B13: 2750, B14: 2407.5, B15: 2970, B16: 562.5 } },
    {
      unit: 5,
      figures: {
        B9: 11550,
        B10: 2100,
        B11: 4620,
        B12: 2772,
        B13: 1680,
        B17: 4700,
        B18: 9450,
        B19: 6800,
        B21: 1800,
      },
    },
    {
      unit: 6,
      figures: {
        B6: 798,
        B7: 861,
        B8: 378,
        B9: 315,
        B17: 1533,
        B18: 1843,
        B21: 672,
        B22: 609,
        B23: 27,
        B27: 59,
      },
    },
  ];
  for (const { unit, figures } of cases) {
    const keys = Object.fromEntries(
      units456[unit][7].targetCells.map((result) => [result.cell, result.expectedValue]),
    );
    for (const [cell, amount] of Object.entries(figures)) {
      expect(Number(keys[cell]), `Unit ${unit} group case, ${cell}`).toBeCloseTo(amount, 6);
    }
  }
});

it("asks for every pay type that stays fixed when sales fall and hours stay fixed", () => {
  const task = units456[4][1];
  expect(task.rubric.at(-1)?.description).toMatch(/every employee.*sales fall.*hours stay fixed/);
  const pay = task.targetCells;
  const data = starter(task.rows);
  for (const result of pay) {
    const { row, col } = a1ToCoordinates(result.cell);
    data[row][col].value = result.expectedFormula!;
  }
  const before = evaluateSheet(data);
  data[5][1].value = 6400;
  const after = evaluateSheet(data);
  expect(getCellValue(after, "B8")).toBe(getCellValue(before, "B8"));
  expect(getCellValue(after, "B9")).toBe(getCellValue(before, "B9"));
  expect(Number(getCellValue(after, "B10"))).toBeLessThan(Number(getCellValue(before, "B10")));
});

it.each([7, 8])("checks the net income and depreciation links in Unit 5 workbook %i", (index) => {
  const task = units456[5][index];
  const data = starter(task.rows);
  for (const result of task.targetCells) {
    const { row, col } = a1ToCoordinates(result.cell);
    data[row][col].value = result.expectedFormula!;
  }
  const operatingCash = task.targetCells.filter(({ cell }) => cell === "B19");
  data[18][1].value = "=SUM(B3,Schedule!B3)";
  expect(validateSubmission(data, operatingCash, task.sheets).isComplete).toBe(true);

  data[18][1].value = "=B2";
  expect(validateSubmission(data, operatingCash, task.sheets).isComplete).toBe(false);
  const depreciation = task.targetCells.find(({ cell }) => cell === "B10")!.expectedValue;
  data[18][1].value = "=B3+" + depreciation;
  expect(validateSubmission(data, operatingCash, task.sheets).isComplete).toBe(false);
});
