import { describe, expect, it } from "vitest";
import { buildPublishedCurriculumSeedPlan } from "@/lib/curriculum/published-manifest";
import { spreadsheetActivityPropsSchemas } from "@/lib/schemas/activities-spreadsheet";
import { a1ToCoordinates, validateSubmission } from "@/lib/activities/spreadsheet-validation";
import { starter } from "@/lib/curriculum/workbooks/task";
import { snapshot, validation } from "@/lib/curriculum/workbooks/unit1";

const lesson = buildPublishedCurriculumSeedPlan().lessons.find(
  (l) => l.slug === "unit-1-lesson-4",
)!;
const [guided, independent] = lesson.activities;

describe("Typed amounts in Lessons 1.5 and 1.6", () => {
  it.each([
    { task: snapshot("correct"), cell: "B8", amount: "$380" },
    { task: validation, cell: "B3", amount: "$1,930" },
  ])("credits $amount in $cell and all linked totals", ({ task, cell, amount }) => {
    const data = starter(task.rows);
    for (const target of task.targetCells) {
      const { row, col } = a1ToCoordinates(target.cell);
      data[row][col].value = target.cell === cell ? amount : target.expectedFormula ?? target.expectedValue;
    }
    if (task === validation) data[15][1].value = "- Cash increases (an asset).";
    const result = validateSubmission(data, task.targetCells);
    expect(result.feedback.filter((item) => !item.isCorrect)).toEqual([]);
    if (task === validation)
      expect(result.feedback.find((item) => item.cell === "B12")?.actualValue).toBe(8330);
  });
});

describe("Lesson 1.4 workbook", () => {
  it("uses the seven-event close for guided practice and a separate graded case", () => {
    expect(guided.props.initialData).toEqual(
      expect.arrayContaining([
        expect.arrayContaining([expect.objectContaining({ value: 6700, readOnly: true })]),
      ]),
    );
    expect(independent.componentKey).toBe("spreadsheet-evaluator");
    expect(independent.gradingConfig?.autoGrade).toBe(false);
    expect(JSON.stringify(lesson.phases)).not.toMatch(/\.xlsx|open a new Excel|workbook link/i);
  });

  it("grades classification, formulas and verification independently", () => {
    const config = spreadsheetActivityPropsSchemas["spreadsheet-evaluator"].parse(
      independent.props,
    );
    expect(config.teacherReview).toBe(true);
    expect(config.rubric?.reduce((sum, rule) => sum + rule.points, 0)).toBe(10);
    const data = structuredClone(config.initialData!);
    const classifications: Record<string, string> = {
      Cash: "CA",
      "Accounts Receivable": "CA",
      "Office Supplies": "CA",
      "Prepaid Insurance": "CA",
      "Office Equipment": "NA",
      "Accounts Payable": "CL",
      "Deferred Revenue": "CL",
      "Bank Loan": "NL",
      "Sarah's Capital": "E",
      "Retained Earnings": "E",
      "Current Net Income": "E",
    };
    for (const row of data.slice(1, 12)) row[2].value = classifications[row[0].value];
    ["CA", "NA", "CL", "NL", "E"].forEach((code, i) => {
      data[13 + i][1].value = '=SUMIF($C$2:$C$12,"' + code + '",$B$2:$B$12)';
    });
    ["=B15+B14", "=SUM(B16:B17)", "=B18+B20", "=B19-B21"].forEach((formula, i) => {
      data[18 + i][1].value = formula;
    });
    expect(
      validateSubmission(data, config.targetCells).feedback.filter((cell) => !cell.isCorrect),
    ).toEqual([]);
    data[21][1].value = "=0";
    const failed = validateSubmission(data, config.targetCells).feedback.filter(
      (cell) => !cell.isCorrect,
    );
    expect(failed.map((cell) => cell.cell)).toEqual(["B22"]);
    data[21][1].value = "=B19-B21";
    data[1][2].value = "NA";
    const followThrough = validateSubmission(data, config.targetCells);
    expect(followThrough.feedback).toContainEqual(
      expect.objectContaining({
        cell: "B14",
        actualValue: 2660,
        isCorrect: false,
        message: expect.stringContaining("passes with corrected entries"),
      }),
    );
    expect(followThrough.feedback).toContainEqual(
      expect.objectContaining({ cell: "B22", isCorrect: true }),
    );
    expect(data[1][2].value).toBe("NA");
    data[13][1].value = "=8660";
    expect(
      validateSubmission(data, config.targetCells).feedback.find((cell) => cell.cell === "B14")
        ?.message,
    ).not.toContain("passes with corrected entries");
    expect(validateSubmission(data, config.targetCells).feedback).toContainEqual(
      expect.objectContaining({ cell: "C2", isCorrect: false }),
    );
  });
});
