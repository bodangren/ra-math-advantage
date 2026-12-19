import { describe, expect, it } from "vitest";
import { a1ToCoordinates, validateSubmission } from "@/lib/activities/spreadsheet-validation";
import { starter } from "@/lib/curriculum/workbooks/task";
import { units23 } from "@/lib/curriculum/workbooks/units23";

const checks = [
  [2, [724, 780 - 260, 1750, 2350 + 825 - 340, 1600 + 2450, 374 - 347, 6900 - 1450 - 3100]],
  [
    3,
    [
      5750 - 3600,
      8400 - 4600 - 1950,
      3400 + 1150 - 380,
      2950 - 230 + 210 - 310 + 120,
      2975 - 2890,
      7320 - 4850,
      2950 - 540 + 125,
    ],
  ],
] as const;

describe.each(checks)("Unit %i workbooks", (unit, answers) => {
  it("has seven distinct lessons, a project, and an individual assessment", () => {
    const tasks = units23[unit];
    expect(tasks).toHaveLength(9);
    expect(new Set(tasks.map(({ rows }) => JSON.stringify(rows))).size).toBe(9);
    expect(tasks.slice(0, 7).map(({ check }) => check.answer)).toEqual(answers);
    expect(tasks[7].sheets?.length).toBeGreaterThanOrEqual(3);
  });

  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9])("validates task %i with the server calculator", (index) => {
    const task = units23[unit][index - 1];
    const data = starter(task.rows);
    expect(task.workedExample.length).toBeGreaterThan(30);
    expect(task.rows.every((row) => row.length === task.rows[0].length)).toBe(true);
    if (task.sheets) {
      expect(task.sheets.reduce((sum, { rows }) => sum + rows, 0)).toBe(data.length);
    }

    for (const target of task.targetCells) {
      const { row, col } = a1ToCoordinates(target.cell);
      expect(task.rows[row][col]).toBeNull();
      expect(task.rubric.some(({ cells }) => cells.includes(target.cell))).toBe(true);
      if (target.expectedFormula) {
        expect(
          target.inputChecks?.some(({ expectedValue }) => expectedValue !== target.expectedValue),
        ).toBe(true);
      }
      data[row][col].value = target.expectedFormula ?? target.expectedValue;
    }
    const solved = validateSubmission(data, task.targetCells, task.sheets);
    expect(solved.feedback.filter(({ isCorrect }) => !isCorrect)).toEqual([]);

    const calculated = task.targetCells.filter(({ expectedFormula }) => expectedFormula);
    expect(calculated.length).toBeGreaterThan(0);
    for (const { cell, expectedValue } of calculated) {
      const { row, col } = a1ToCoordinates(cell);
      data[row][col].value = `=${expectedValue}`;
    }
    expect(
      validateSubmission(data, calculated, task.sheets).feedback.every(
        ({ isCorrect }) => !isCorrect,
      ),
    ).toBe(true);
  });
});

it.each([
  [2, [2100, 3675, 945, 1260, 630, 183.75]],
  [3, [2100, 6300, 5775, 3150, 525, 1050, 735, 210, 5250]],
] as const)("keeps the Unit %i group 01 source figures", (unit, amounts) => {
  expect(units23[unit][7].rows.flat()).toEqual(expect.arrayContaining([...amounts]));
});
