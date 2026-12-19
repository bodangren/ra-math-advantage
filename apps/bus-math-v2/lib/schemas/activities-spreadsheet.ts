import { z } from "zod";

const spreadsheetCellSchema = z.object({
  value: z.union([z.string(), z.number()]),
  readOnly: z.boolean().default(false),
  className: z.string().optional(),
});

const spreadsheetDataSchema = z.array(z.array(spreadsheetCellSchema));

const spreadsheetTemplateSchema = z.object({
  name: z.string(),
  description: z.string(),
  data: spreadsheetDataSchema,
});

const spreadsheetActivitySchema = z.object({
  title: z.string().default("Spreadsheet Exercise"),
  description: z.string().default("Complete the spreadsheet exercise using the provided template."),
  template: z.enum([
    "t-account",
    "trial-balance",
    "income-statement",
    "statistical-analysis",
    "payroll",
    "break-even",
    "balance-sheet",
    "transaction-log",
    "custom",
  ]),
  customTemplate: spreadsheetTemplateSchema.optional(),
  initialData: spreadsheetDataSchema.optional(),
  allowFormulaEntry: z.boolean().default(true),
  showColumnLabels: z.boolean().default(true),
  showRowLabels: z.boolean().default(true),
  readOnly: z.boolean().default(false),
  validateFormulas: z.boolean().default(true),
});

const cellAddress = z.string().regex(/^[A-Z]+[1-9][0-9]*$/);
const rubricCriterion = z.object({
  id: z.string().trim().min(1),
  description: z.string().trim().min(1),
  cells: z.array(cellAddress).min(1),
  points: z.number().positive(),
});

export const spreadsheetActivityPropsSchemas = {
  spreadsheet: spreadsheetActivitySchema,
  "spreadsheet-evaluator": z
    .object({
      templateId: z.string(),
      instructions: z.string(),
      targetCells: z
        .array(
          z.object({
            cell: cellAddress,
            expectedValue: z.union([z.string(), z.number()]),
            expectedFormula: z.string().optional(),
            inputChecks: z
              .array(
                z.object({
                  inputs: z
                    .record(cellAddress, z.number())
                    .refine((input) => Object.keys(input).length > 0),
                  expectedValue: z.number(),
                }),
              )
              .min(1)
              .optional(),
          }),
        )
        .min(1),
      initialData: z.array(z.array(z.any())).optional(),
      sheets: z
        .array(
          z.object({
            name: z.string().regex(/^[A-Z_][A-Z0-9_]*$/i),
            rows: z.number().int().positive(),
          }),
        )
        .min(1)
        .optional(),
      teacherReview: z.boolean().optional(),
      rubric: z.array(rubricCriterion).min(1).optional(),
    })
    .refine(
      ({ teacherReview, rubric }) =>
        !teacherReview || (rubric && new Set(rubric.map((rule) => rule.id)).size === rubric.length),
      "Each graded workbook needs distinct rubric criteria.",
    )
    .refine(
      ({ sheets, initialData }) =>
        !sheets ||
        (new Set(sheets.map((sheet) => sheet.name.toUpperCase())).size === sheets.length &&
          sheets.reduce((sum, sheet) => sum + sheet.rows, 0) === initialData?.length),
      "Use distinct sheet names. Assign every starter row to a sheet.",
    )
    .refine(({ teacherReview, sheets, initialData }) => {
      if (!teacherReview && !sheets) return true;
      return Boolean(
        initialData?.[0]?.length &&
        spreadsheetDataSchema.safeParse(initialData).success &&
        initialData.every((row) => row.length === initialData[0].length),
      );
    }, "Use a rectangular starter for this workbook."),
} as const;
