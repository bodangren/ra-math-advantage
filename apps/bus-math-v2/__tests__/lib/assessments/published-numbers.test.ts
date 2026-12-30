import { expect, it } from "vitest";
import { buildPublishedCurriculumSeedPlan } from "@/lib/curriculum/published-manifest";
import { a1ToCoordinates, validateSubmission } from "@/lib/activities/spreadsheet-validation";
import { spreadsheetActivityPropsSchemas } from "@/lib/schemas/activities-spreadsheet";

const activities = buildPublishedCurriculumSeedPlan().lessons.flatMap(
  (lesson) => lesson.activities,
);

it("checks the units of every typed workbook target and recalculates each dependent formula", () => {
  let checked = 0;
  for (const activity of activities) {
    if (
      activity.componentKey !== "spreadsheet-evaluator" &&
      activity.componentKey !== "spreadsheet"
    )
      continue;
    const { targetCells, initialData } = spreadsheetActivityPropsSchemas[
      activity.componentKey
    ].parse(activity.props);
    if (!targetCells || !initialData) continue;
    const data = structuredClone(initialData);
    const typed = targetCells.filter(
      (t) => typeof t.expectedValue === "number" && !t.expectedFormula,
    );
    if (!typed.length) continue;
    for (const target of targetCells) {
      const { row, col } = a1ToCoordinates(target.cell);
      data[row][col].value = target.expectedFormula ?? target.expectedValue;
    }
    for (const { cell, expectedValue } of typed) {
      const { row, col } = a1ToCoordinates(cell);
      const amount = Number(expectedValue);
      const money = activity.key !== "unit-2-lesson-5-workbook";
      const grouped = amount.toLocaleString("en-US");
      const valid = [
        amount,
        String(amount),
        grouped,
        ...(money ? ["$" + grouped, "$" + amount + ".00"] : [amount === 1 ? "+1" : "(1)"]),
      ];
      const invalid = [
        amount + 1,
        amount + "%",
        amount * 100 + "%",
        amount * 100 + "％",
        "1,93",
        "€" + amount,
        ...(money ? [] : ["$" + amount]),
      ];
      for (const value of valid) {
        data[row][col].value = value;
        const result = validateSubmission(data, targetCells);
        expect(
          result.feedback.filter((t) => !t.isCorrect),
          activity.key + " " + cell + " " + value,
        ).toEqual([]);
      }
      for (const value of invalid) {
        data[row][col].value = value;
        const result = validateSubmission(data, targetCells);
        expect
          .soft(
            result.feedback.find((t) => t.cell === cell)?.isCorrect,
            activity.key + " " + cell + " " + value,
          )
          .toBe(false);
      }
      data[row][col].value = amount;
      checked++;
    }
  }
  expect(checked).toBe(9);
});
