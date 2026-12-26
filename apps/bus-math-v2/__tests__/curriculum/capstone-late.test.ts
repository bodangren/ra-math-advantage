import { describe, expect, it } from "vitest";
import {
  a1ToCoordinates,
  validateSpreadsheetData,
  validateSubmission,
} from "@/lib/activities/spreadsheet-validation";
import { spreadsheetActivityPropsSchemas } from "@/lib/schemas/activities-spreadsheet";
import { workbookProps } from "@/lib/curriculum/workbooks/task";
import { lateCapstone } from "@/lib/curriculum/workbooks/capstone-late";
import { writingCells } from "@/components/activities/spreadsheet/SpreadsheetHelpers";

describe("Weeks 7–12 of the investor project", () => {
  it.each([7, 8, 9, 10, 11, 12])(
    "checks every number and routes each written response to the teacher in Week %i",
    (week) => {
      const task = lateCapstone[week - 7];
      const props = workbookProps("project", task);
      spreadsheetActivityPropsSchemas["spreadsheet-evaluator"].parse(props);
      const data = props.initialData;
      expect(validateSpreadsheetData(data, task.sheets).isValid).toBe(true);
      const cells = new Set(task.rubric.flatMap((rule) => rule.cells));
      const writing = writingCells(data, task.targetCells);
      for (const cell of cells) {
        const { row, col } = a1ToCoordinates(cell);
        expect(data[row][col].readOnly).toBe(false);
      }
      for (const t of task.targetCells) {
        expect(cells.has(t.cell)).toBe(true);
        const { row, col } = a1ToCoordinates(t.cell);
        expect(t.expectedFormula).toMatch(/^=/);
        expect(t.inputChecks?.length).toBeGreaterThan(0);
        data[row][col].value = t.expectedFormula!;
      }
      expect(cells.size).toBe(task.targetCells.length + writing.size);
      expect([...writing].every((id) => cells.has(id))).toBe(true);
      expect(task.rubric.find((rule) => rule.id === "reflection")).toMatchObject({ points: 1 });
      expect(task.instructions).toMatch(/150 words/);
      expect(task.rubric.find((rule) => rule.id === "peer-check")?.points).toBe(
        week === 10 ? 5 : undefined,
      );
      expect(task.rubric.reduce((n, rule) => n + rule.points, 0)).toBe(week === 10 ? 16 : 11);
      expect(validateSpreadsheetData(data, task.sheets).isValid).toBe(true);
      const checked = validateSubmission(data, task.targetCells, task.sheets);
      expect(checked.feedback.filter((t) => !t.isCorrect).slice(0, 5)).toEqual([]);
      for (const target of task.targetCells) {
        const { row, col } = a1ToCoordinates(target.cell);
        data[row][col].value = "=" + target.expectedValue;
      }
      expect(validateSubmission(data, task.targetCells, task.sheets).correctCells).toBe(0);
    },
  );

  it("detects fixed rates in a model that otherwise calculates the assigned values", () => {
    const task = lateCapstone[3];
    const data = workbookProps("project", task).initialData;
    const fixed = {
      C15: "=B2*50",
      D15: "=B2*20",
      F15: "=1200+Inputs!B6",
      H15: "=MAX(0,E2-F2-G2)*0.2",
    };
    for (const t of task.targetCells) {
      const { row, col } = a1ToCoordinates(t.cell);
      data[row][col].value = fixed[t.cell as keyof typeof fixed] ?? t.expectedFormula!;
    }
    const checks = task.targetCells.filter((t) => Object.hasOwn(fixed, t.cell));
    expect(validateSubmission(data, checks, task.sheets).correctCells).toBe(0);
  });

  it("links 12 monthly statements and reconciles year-end totals with the risk dashboard and pitch", () => {
    const model = lateCapstone[3];
    expect(model.sheets?.map((x) => x.name)).toEqual([
      "Inputs",
      "Income",
      "Cash",
      "Balance",
      "Review",
    ]);
    const lookup = (i: number, c: string) =>
      lateCapstone[i].targetCells.find((t) => t.cell === c)?.expectedValue;
    expect(lookup(3, "I26")).toBe(1728);
    expect(lookup(3, "F39")).toBe(27968);
    expect(lookup(3, "D52")).toBe(37568);
    for (let row = 41; row <= 52; row++) expect(lookup(3, "G" + row)).toBe(0);
    expect(lookup(4, "G3")).toBe(17568);
    expect(lookup(5, "B6")).toBe(17568);
    expect(
      lateCapstone[4].rows.filter(([name]) => String(name).startsWith("Chart · ")),
    ).toHaveLength(5);
    expect(lateCapstone[5].rows.filter(([name]) => String(name).startsWith("Slide "))).toHaveLength(
      10,
    );
  });
});
