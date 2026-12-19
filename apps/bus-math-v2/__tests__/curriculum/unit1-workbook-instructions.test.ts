import { describe, expect, it } from "vitest";
import {
  a1ToCoordinates,
  evaluateSheet,
  getCellValue,
} from "@/lib/activities/spreadsheet-validation";
import { AUTHORED_UNIT_1_LESSONS } from "@/lib/curriculum/generated/unit1-authored";
import { buildPublishedCurriculumSeedPlan } from "@/lib/curriculum/published-manifest";
import { starter } from "@/lib/curriculum/workbooks/task";
import { snapshot } from "@/lib/curriculum/workbooks/unit1";

const ledgerLessons = AUTHORED_UNIT_1_LESSONS.slice(4, 7);

describe("Unit 1 in-app ledger directions", () => {
  it("removes desktop-only operations from the instructions and quiz choices", () => {
    expect(JSON.stringify(ledgerLessons)).not.toMatch(
      /\bExcel\b|page layout|print setting|error alert|\bISBLANK\b|\bISNUMBER\b|insert a bar chart|turns red|apply the three rules/i,
    );
  });

  it("explains the amber category marker and distinguishes a missing side from an omitted event", () => {
    const lesson = AUTHORED_UNIT_1_LESSONS[4];
    expect(JSON.stringify(lesson.phases)).toContain("Omitting both sides");
    expect(JSON.stringify(lesson.activities)).toMatch(/amber.*required category/i);
    expect(starter(snapshot("correct").rows)[3][2].className).toBe("category");
  });

  it("grades a numeric sign flag that the workbook can calculate", () => {
    const quiz = AUTHORED_UNIT_1_LESSONS[4].activities[1].props.questions[3];
    expect(quiz.options).toContain(quiz.correctAnswer);
    const checks = [
      [-30, "A"],
      [-30, "L"],
      [30, "A"],
    ] as const;
    const flags = checks.map(
      ([amount, category]) =>
        evaluateSheet([
          [{ value: "Account" }],
          [{ value: "" }, { value: amount }, { value: category }, { value: quiz.correctAnswer }],
        ])[1][3]?.value,
    );
    expect(flags).toEqual([1, 0, 0]);
  });

  it("teaches a supported formula that distinguishes blank balances and the negative exception", () => {
    const instruction = JSON.stringify(AUTHORED_UNIT_1_LESSONS[5].phases);
    const formula = instruction.match(/`(=IF\(AND\(COUNT[^\x60]+)`/)?.[1].replace(/\\"/g, '"');
    expect(formula).toBeDefined();
    expect(instruction).toContain("=IF(B8>0,1,0)");
    const results = [
      ["Cash", -300, "A"],
      ["Cash", "", "A"],
      ["Cash", "pending", "A"],
      ["Cash", 0, "A"],
      ["Accumulated Depreciation", -300, "A"],
      ["Accumulated Depreciation", -300, "L"],
    ].map(
      (row) =>
        evaluateSheet([
          [{ value: "Account" }],
          [...row, formula!].map((value) => ({ value })),
        ])[1][3]?.value,
    );
    expect(results).toEqual([0, 0, 0, 1, 1, 0]);
  });

  it("uses the published guided formula and links the class snapshot to the automatic chart", () => {
    const published = buildPublishedCurriculumSeedPlan().lessons.find(
      ({ slug }) => slug === "unit-1-lesson-7",
    )!;
    const guided = published.activities.find(({ componentKey }) => componentKey === "spreadsheet")!;
    expect(guided.props.initialData).toHaveProperty("14.1.value", "=SUMIF(C2:C14,C15,B2:B14)");
    const lesson = AUTHORED_UNIT_1_LESSONS[6];
    expect(JSON.stringify(lesson.phases)).toContain("Test a change");
    expect(JSON.stringify(lesson.phases)).toContain("Restore workbook");
    expect(JSON.stringify(lesson.phases)).toMatch(/B19.*B20/);
    const model = snapshot("class");
    const workbook = starter(model.rows);
    for (const target of model.targetCells) {
      const { row, col } = a1ToCoordinates(target.cell);
      workbook[row][col].value = target.expectedFormula ?? target.expectedValue;
    }
    const balances = ["B15", "B16", "B17", "B18", "B19", "B20"];
    const expected = [11020, 5230, 5790, 0, 11020, 5230];
    const values = (data: typeof workbook) => {
      const calculated = evaluateSheet(data);
      return balances.map((cell) => getCellValue(calculated, cell));
    };
    expect(values(workbook)).toEqual(expected);
    expect(workbook[18][1].className).toBe("chart-dollar");
    expect(workbook[19][1].className).toBe("chart-dollar");
    workbook[1][1].value = 5200;
    workbook[2][1].value = 1700;
    expect(values(workbook)).toEqual(expected);
  });
});
