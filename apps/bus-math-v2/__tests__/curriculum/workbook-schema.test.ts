import { describe, it, expect } from "vitest";
import {
  validateSpreadsheetData,
  validateSubmission,
} from "@/lib/activities/spreadsheet-validation";
import { spreadsheetActivityPropsSchemas } from "@/lib/schemas/activities-spreadsheet";

const schema = spreadsheetActivityPropsSchemas["spreadsheet-evaluator"];
const props = {
  templateId: "revenue",
  instructions: "Calculate revenue.",
  teacherReview: true,
  initialData: [[{ value: 80, readOnly: true }, { value: 200, readOnly: true }, { value: "" }]],
  targetCells: [
    {
      cell: "C1",
      expectedValue: 16000,
      expectedFormula: "=A1*B1",
      inputChecks: [{ inputs: { A1: 81 }, expectedValue: 16200 }],
    },
  ],
  rubric: [{ id: "revenue", description: "Use both inputs.", cells: ["C1"], points: 2 }],
};

describe("graded workbook configuration", () => {
  it("retains input checks and the teacher rubric", () => {
    expect(schema.parse(props)).toMatchObject(props);
  });

  it("requires a usable rubric and starter for teacher review", () => {
    for (const change of [
      { rubric: [] },
      { rubric: undefined },
      { initialData: undefined },
      { rubric: [...props.rubric, ...props.rubric] },
    ]) {
      expect(schema.safeParse({ ...props, ...change }).success).toBe(false);
    }
  });
});

describe("linked workbook configuration", () => {
  const sheets = [
    { name: "Prices", rows: 1 },
    { name: "Totals", rows: 1 },
  ];
  const linked = {
    ...props,
    sheets,
    initialData: [
      props.initialData[0],
      [{ value: "=Prices!A1", readOnly: true }, { value: "" }, { value: "" }],
    ],
    targetCells: [
      {
        cell: "C2",
        expectedValue: 16000,
        inputChecks: [{ inputs: { A1: 81 }, expectedValue: 16200 }],
      },
    ],
    rubric: [{ ...props.rubric[0], cells: ["C2"] }],
  };
  it("retains the assigned sheet ranges and validates starter and submitted links", () => {
    const parsed = schema.parse(linked);
    expect(parsed.sheets).toEqual(sheets);
    const workbook = structuredClone(parsed.initialData!);
    expect(validateSpreadsheetData(workbook, parsed.sheets).isValid).toBe(true);
    workbook[1][2].value = "=A1*Prices!B1";
    expect(validateSpreadsheetData(workbook, parsed.sheets).isValid).toBe(true);
    expect(validateSubmission(workbook, parsed.targetCells, parsed.sheets).isComplete).toBe(true);
    workbook[1][2].value = "=Unknown!A1";
    expect(validateSpreadsheetData(workbook, parsed.sheets).isValid).toBe(false);
  });
  it("rejects duplicate or invalid names, missing starters and incorrect row counts", () => {
    for (const change of [
      { sheets: [] },
      { sheets: [sheets[0], { name: "prices", rows: 1 }] },
      { sheets: [{ name: "Bad Name", rows: 2 }] },
      { sheets: [{ name: "Totals", rows: 0 }] },
      { sheets: [{ name: "Totals", rows: 1.5 }] },
      { sheets: [{ name: "Totals", rows: 1 }] },
      { teacherReview: false, initialData: undefined },
    ])
      expect(schema.safeParse({ ...linked, ...change }).success).toBe(false);
  });
});
