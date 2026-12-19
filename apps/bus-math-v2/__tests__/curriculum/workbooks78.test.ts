import { describe, expect, it } from "vitest";
import {
  a1ToCoordinates,
  getCellValue,
  validateSpreadsheetData,
  validateSubmission,
} from "@/lib/activities/spreadsheet-validation";
import { spreadsheetActivityPropsSchemas } from "@/lib/schemas/activities-spreadsheet";
import { starter, workbookProps, type WorkbookTask } from "@/lib/curriculum/workbooks/task";
import { units78, capstone } from "@/lib/curriculum/workbooks/units78";
import guided from "@/lib/curriculum/reviewed-instruction.json";

function solve(task: WorkbookTask) {
  const data = starter(task.rows);
  for (const target of task.targetCells) {
    const { row, col } = a1ToCoordinates(target.cell);
    expect(data[row][col].readOnly).toBe(false);
    if (typeof target.expectedValue === "number") {
      expect(target.expectedFormula).toMatch(/^=/);
      expect(target.inputChecks?.length).toBeGreaterThan(0);
    }
    data[row][col].value = target.expectedFormula ?? target.expectedValue;
  }
  return data;
}

describe("financing and operating workbooks", () => {
  for (const unit of [7, 8] as const) {
    it(`uses fresh individual checks in Unit ${unit}`, () => {
      expect(units78[unit]).toHaveLength(9);
      for (const [i, task] of units78[unit].slice(0, 7).entries()) {
        expect(task.workedExample).toMatch(/\d/);
        expect(task.check.text).toContain("?");
        expect(guided[unit][i].checks).not.toContainEqual(task.check);
      }
    });
  }
  const all = [...units78[7], ...units78[8], capstone];
  for (const [index, task] of all.entries()) {
    it(`solves workbook ${index + 1} with changed inputs and no unscored blanks`, () => {
      const props = workbookProps("case", task);
      spreadsheetActivityPropsSchemas["spreadsheet-evaluator"].parse(props);
      expect(validateSpreadsheetData(props.initialData, task.sheets).isValid).toBe(true);
      const data = solve(task);
      const result = validateSubmission(data, task.targetCells, task.sheets);
      expect(result.feedback.filter((entry) => !entry.isCorrect)).toEqual([]);
      const cells = task.rubric.flatMap((rule) => rule.cells);
      for (const [r, row] of task.rows.entries()) {
        for (const [c, value] of row.entries())
          if (value === null) expect(cells).toContain(String.fromCharCode(65 + c) + (r + 1));
      }
      for (const cell of cells) {
        const { row, col } = a1ToCoordinates(cell);
        expect(task.rows[row][col]).toBeDefined();
      }
      const numeric = task.targetCells.find(
        (target) =>
          typeof target.expectedValue === "number" &&
          target.inputChecks?.some((check) => check.expectedValue !== target.expectedValue),
      )!;
      const { row, col } = a1ToCoordinates(numeric.cell);
      data[row][col].value = "=" + numeric.expectedValue;
      expect(validateSubmission(data, [numeric], task.sheets).isComplete).toBe(false);
    });
  }

  it("includes a full year of equal monthly payments and zero-rate checks", () => {
    const task = units78[7][7];
    expect(task.rows.flat()).toEqual(expect.arrayContaining([15750, 5250, 0.12, 12, 1, 1260]));
    expect(task.targetCells.filter((t) => t.cell.startsWith("E"))).toHaveLength(12);
    expect(
      task.targetCells.filter((t) => t.cell.startsWith("E")).at(-1)?.expectedValue,
    ).toBeCloseTo(0);
    expect(
      task.targetCells.some((t) => t.inputChecks?.some((c) => Object.values(c.inputs).includes(0))),
    ).toBe(true);
  });

  it("carries forward project formulas and recalculates net income and cash after interest", () => {
    const project = units78[8][7];
    const saved = solve(project);
    const next = starter(capstone.rows);
    for (let r = 17; r <= 38; r++) {
      expect(next[r][1].readOnly).toBe(false);
      next[r][1].value = saved[r][1].value;
    }
    expect(
      validateSubmission(
        next,
        capstone.targetCells.filter((t) => Number(t.cell.slice(1)) <= 39),
        capstone.sheets,
      ).isComplete,
    ).toBe(true);
    expect(getCellValue(saved, "B16")).toBe(0);
    expect(getCellValue(next, "B16")).toBe(20);
    for (const task of [project, capstone]) {
      const expected = (cell: string) =>
        task.targetCells.find((t) => t.cell === cell)?.expectedValue;
      expect(expected("B20")).toBe(1575);
      expect(expected("B21")).toBe(task === project ? 1575 : 1555);
      expect(expected("B26")).toBe(task === project ? 3465 : 3445);
      expect(expected("B32")).toBe(0);
    }
  });

  it.each([
    ["project", units78[8][7]],
    ["capstone", capstone],
  ])("checks the volume and interest links in the %s net margin", (_name, task) => {
    const data = solve(task);
    const margin = task.targetCells.filter(({ cell }) => cell === "B35");
    data[34][1].value = "=Income!B4/Income!B1*100";
    expect(validateSubmission(data, margin, task.sheets).isComplete).toBe(true);

    data[34][1].value = "=100*(1575-Inputs!B16)/16800";
    expect(validateSubmission(data, margin, task.sheets).isComplete).toBe(false);
    data[34][1].value = "=100*(Income!B3-" + getCellValue(data, "B16") + ")/Income!B1";
    expect(validateSubmission(data, margin, task.sheets).isComplete).toBe(false);
  });
});
