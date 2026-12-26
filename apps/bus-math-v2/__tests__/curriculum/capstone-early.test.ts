import { describe, expect, it } from "vitest";
import {
  a1ToCoordinates,
  getCellValue,
  evaluateSheet,
  validateSubmission,
  validateSpreadsheetData,
} from "@/lib/activities/spreadsheet-validation";
import { workbookEntryError } from "@/lib/activities/spreadsheet-practice";
import { writingCells } from "@/components/activities/spreadsheet/SpreadsheetHelpers";
import { earlyCapstone } from "@/lib/curriculum/workbooks/capstone-early";
import { starter, workbookProps, type WorkbookTask } from "@/lib/curriculum/workbooks/task";
import { spreadsheetActivityPropsSchemas } from "@/lib/schemas/activities-spreadsheet";

function solve(task: WorkbookTask) {
  const data = starter(task.rows);
  for (const target of task.targetCells) {
    const { row, col } = a1ToCoordinates(target.cell);
    data[row][col].value = target.expectedFormula ?? target.expectedValue;
  }
  return data;
}

describe("first six capstone weeks", () => {
  it("publishes the proposal, market, revenue, budget, funding and pricing tasks in order", () => {
    expect(earlyCapstone.map((task) => task.rubric[0].id)).toEqual([
      "proposal",
      "market-statistics",
      "contribution",
      "expense-log",
      "ownership",
      "price-grid",
    ]);
  });

  for (const [i, task] of earlyCapstone.entries()) {
    it(
      "checks Week " + (i + 1) + " with the same server rules and evidence as the live app",
      () => {
        const props = workbookProps("week-" + (i + 1), task);
        spreadsheetActivityPropsSchemas["spreadsheet-evaluator"].parse(props);
        const written = writingCells(props.initialData, task.targetCells);
        const bars = props.initialData.flat().filter((cell) => cell.className === "chart-dollar");
        expect(bars).toHaveLength(i === 1 ? 3 : i === 5 ? 9 : 0);
        const peer = task.rubric.find((rule) => rule.id === "peer-check");
        const journal = task.rubric.find((rule) => rule.id === "reflection")!;
        expect(written.has(journal.cells[0])).toBe(true);
        expect(journal.points).toBe(1);
        expect(task.instructions).toContain("150");
        expect(peer?.points).toBe(i % 2 === 1 ? 5 : undefined);
        if (peer) expect(peer.cells.every((cell) => written.has(cell))).toBe(true);
        expect(
          task.rubric
            .filter((rule) => rule !== journal && rule !== peer)
            .reduce((s, r) => s + r.points, 0),
        ).toBe(10);
        const cells = task.rubric.flatMap((rule) => rule.cells);
        const targets = task.targetCells.map((t) => t.cell);
        expect([...cells].sort()).toEqual([...targets, ...written].sort());
        expect(new Set(cells).size).toBe(cells.length);
        for (const cell of cells) {
          const { row, col } = a1ToCoordinates(cell);
          expect(task.rows[row][col], cell).toBeNull();
        }
        expect(workbookEntryError(props.initialData, props.initialData)).toMatch(
          /enter your work/i,
        );
        const data = solve(task);
        expect(workbookEntryError(data, props.initialData)).toBeNull();
        expect(validateSpreadsheetData(data, task.sheets)).toEqual({ isValid: true });
        expect(
          validateSubmission(data, task.targetCells, task.sheets).feedback.filter(
            (x) => !x.isCorrect,
          ),
        ).toEqual([]);
        const incomplete = solve(task);
        const first = task.targetCells[0];
        const location = a1ToCoordinates(first.cell);
        incomplete[location.row][location.col].value = "";
        expect(validateSubmission(incomplete, [first], task.sheets).isComplete).toBe(false);
        const hardCoded = solve(task);
        const numeric = task.targetCells.filter((t) => typeof t.expectedValue === "number");
        expect(numeric.length).toBeGreaterThan(4);
        for (const t of numeric) {
          expect(t.expectedFormula).toMatch(/^=/);
          expect(
            t.inputChecks?.some((c) => Math.abs(c.expectedValue - Number(t.expectedValue)) > 0.001),
            t.cell,
          ).toBe(true);
          const { row, col } = a1ToCoordinates(t.cell);
          hardCoded[row][col].value = "=" + t.expectedValue;
        }
        expect(validateSubmission(hardCoded, numeric, task.sheets).correctCells).toBe(0);
      },
    );
  }

  it("recomputes the median and flag when the cheapest quote becomes the most expensive", () => {
    const task = earlyCapstone[1];
    const data = solve(task);
    data[1][1].value = 100;
    const calculated = evaluateSheet(data);
    expect(getCellValue(calculated, "B6")).toBe(60);
    expect(getCellValue(calculated, "C2")).toBe(1);
    expect(getCellValue(calculated, "C4")).toBe(0);
  });

  it("keeps a cost with a missing code out of the totals and flags the row", () => {
    const task = earlyCapstone[3];
    const data = solve(task);
    data[1][3].value = "";
    const sheet = evaluateSheet(data);
    expect(getCellValue(sheet, "E2")).toBe(1);
    expect(getCellValue(sheet, "B9")).toBe(1450);
    expect(getCellValue(sheet, "B11")).toBe(3100);
  });

  it("reconciles the original twelve payments and the interest-free alternative", () => {
    const task = earlyCapstone[4];
    const data = solve(task);
    expect(getCellValue(evaluateSheet(data, task.sheets), "C21")).toBeCloseTo(60);
    data[16][1].value = 0;
    const sheet = evaluateSheet(data, task.sheets);
    expect(getCellValue(sheet, "C21")).toBe(0);
    expect(getCellValue(sheet, "D21")).toBe(500);
    expect(getCellValue(sheet, "E32")).toBeCloseTo(0);
  });

  it("ties the displayed profit to the central price and volume", () => {
    const task = earlyCapstone[5];
    const data = solve(task);
    data[0][1].value = 50;
    const calculated = evaluateSheet(data);
    expect(getCellValue(calculated, "C10")).toBe(470);
    expect(getCellValue(calculated, "B14")).toBe(470);
  });
});
