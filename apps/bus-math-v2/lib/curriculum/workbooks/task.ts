import type { TargetCell, WorkbookSheet } from "../../activities/spreadsheet-validation";

export type WorkbookTask = {
  instructions: string;
  /** An empty input is null. The app locks all supplied values. */
  rows: (string | number | null)[][];
  sheets?: WorkbookSheet[];
  targetCells: TargetCell[];
  rubric: { id: string; description: string; cells: string[]; points: number }[];
  workedExample: string;
  check: { text: string; answer: number };
};

export function starter(rows: WorkbookTask["rows"]) {
  const categories = rows[0]?.[2] === "Category" || rows[0]?.[2] === "Code";
  const money = categories || rows[0]?.[1] === "Balance in dollars";
  return rows.map((row) =>
    row.map((value, column) => {
      const chart = [
        "Chart assets",
        "Chart liabilities",
        "Dashboard cash",
        "Downside cash",
      ].includes(String(row[0])) || String(row[0]).startsWith("Chart · ");
      const className =
        column === 2 && categories && value === null
          ? "category"
          : column === 1 && chart
            ? "chart-dollar"
            : column === 1 && money && row[0] !== "Payable sign check"
              ? "dollar"
              : undefined;
      return { value: value ?? "", readOnly: value !== null, ...(className && { className }) };
    }),
  );
}

export function workbookProps(
  templateId: string,
  task: Omit<WorkbookTask, "workedExample" | "check">,
) {
  const { instructions, rows, sheets, targetCells, rubric } = task;
  return {
    templateId,
    instructions,
    initialData: starter(rows),
    ...(sheets && { sheets }),
    targetCells,
    rubric,
    teacherReview: true,
  };
}
