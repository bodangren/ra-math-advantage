/**
 * Spreadsheet Validation Utilities
 *
 * Server-side validation and sanitization for spreadsheet activities.
 * This module provides secure formula validation, answer checking, and
 * value normalization for spreadsheet-based assessments.
 *
 * SECURITY NOTE: Never trust client-side validation. All submissions
 * must be validated on the server using these utilities.
 */

import { a1ToCoordinates, coordinatesToA1 } from "./cell-address";
import { parseAmount } from "../assessments/numeric-answer";
export { a1ToCoordinates };
import FormulaParser from "fast-formula-parser";
import { COURSE_FORMULA_FUNCTIONS } from "./spreadsheet-functions";
import type { SpreadsheetData } from "@/components/activities/spreadsheet";

/**
 * Whitelist of allowed spreadsheet formula functions.
 * Only these functions can be used in student submissions.
 */
export const ALLOWED_FORMULA_FUNCTIONS = [
  "SUM",
  "AVERAGE",
  "COUNT",
  "IF",
  "MIN",
  "MAX",
  "ROUND",
  "ABS",
  "SQRT",
  "POWER",
  "SUMIF",
  "SUMIFS",
  "COUNTIF",
  "COUNTIFS",
  "IFERROR",
  "AND",
  "OR",
  "INDEX",
  "MATCH",
  "IPMT",
  "PPMT",
  "CHOOSE",
  "SWITCH",
  "SLN",
  "DDB",
  "PMT",
  "PV",
  "FV",
  "NPV",
  "IRR",
  "VLOOKUP",
  "XLOOKUP",
  "ROUNDUP",
  "ROUNDDOWN",
  "LOG",
  "EXP",
] as const;

/**
 * Target cell definition for validation
 */
export interface TargetCell {
  cell: string; // A1 notation (e.g., "B2")
  expectedValue: string | number;
  expectedFormula?: string;
  /** Private input changes and expected results for the server check. */
  inputChecks?: Array<{ inputs: Record<string, number>; expectedValue: number }>;
}

/** The name and row count of a sheet in the stored workbook. */
export type WorkbookSheet = { name: string; rows: number };
type PositionedSheet = WorkbookSheet & { offset: number };

/**
 * Validation result for a single cell
 */
export interface CellFeedback {
  cell: string;
  isCorrect: boolean;
  message?: string;
  expectedValue?: string | number;
  actualValue?: string | number;
}

/**
 * Overall validation result
 */
export interface ValidationResult {
  isComplete: boolean;
  totalCells: number;
  correctCells: number;
  feedback: CellFeedback[];
  timestamp: string;
}

/**
 * Sanitization result
 */
export interface SanitizationResult {
  isValid: boolean;
  error?: string;
  invalidCell?: { sheet: number; address: string };
}

/**
 * Sanitize a formula to prevent injection attacks.
 *
 * This function validates that formulas:
 * 1. Only contain whitelisted functions
 * 2. Don't contain dangerous patterns (eval, script, etc.)
 * 3. Don't attempt to execute code or access external resources
 *
 * @param formula - The formula string to sanitize
 * @returns Sanitization result with validity status
 *
 * @example
 * ```ts
 * sanitizeFormula('=SUM(A1:A10)') // { isValid: true }
 * sanitizeFormula('=HYPERLINK("javascript:alert(1)")') // { isValid: false, error: '...' }
 * ```
 */
export function sanitizeFormula(formula: string, allowSheetReferences = false): SanitizationResult {
  formula = formula.trimStart();
  // Check if this looks like a formula (starts with =, @, +, -, etc.)
  if (!formula.match(/^[=@+\-]/)) {
    return { isValid: true }; // Not a formula
  }

  // Check for dangerous patterns that could lead to code execution
  const dangerousPatterns = [
    /eval/i,
    /script/i,
    /javascript:/i,
    /document\./i,
    /window\./i,
    /<script/i,
    /onerror/i,
    /onclick/i,
    /onload/i,
    /href=/i,
    /src=/i,
    /cmd\|/i, // CSV injection: cmd|
    /file:\/\//i, // File protocol access
    /\bexec\s*\(/i, // EXEC function
    /\bdde\s*\(/i, // DDE function
  ];

  for (const pattern of dangerousPatterns) {
    if (pattern.test(formula)) {
      return {
        isValid: false,
        error: "Formula contains potentially dangerous content",
      };
    }
  }

  const unquoted = formula.replace(/"(?:[^"]|"")*"/g, '""');
  if (!allowSheetReferences && formula.startsWith("=") && /!\s*[$A-Z0-9_]/i.test(unquoted)) {
    return { isValid: false, error: "Use cell references on this sheet." };
  }

  // Validate formula functions against whitelist
  const functionPattern = /([A-Z_][A-Z0-9_.]*)\s*\(/gi;
  const matches = unquoted.match(functionPattern);

  if (matches) {
    for (const match of matches) {
      const functionName = match.slice(0, -1).trim().toUpperCase();
      if (
        !ALLOWED_FORMULA_FUNCTIONS.includes(
          functionName as (typeof ALLOWED_FORMULA_FUNCTIONS)[number],
        )
      ) {
        return {
          isValid: false,
          error: `Formula function "${functionName}" is not allowed`,
        };
      }
    }
  }

  return { isValid: true };
}

function positionSheets(
  data: SpreadsheetData,
  sheets?: WorkbookSheet[],
): PositionedSheet[] | null | undefined {
  if (sheets === undefined) return;
  const layout: PositionedSheet[] = [];
  const names = new Set<string>();
  let offset = 0;
  for (const { name, rows } of sheets) {
    if (!/^[A-Z_][A-Z0-9_]*$/i.test(name) || !Number.isSafeInteger(rows) || rows <= 0) {
      return null;
    }
    const key = name.toUpperCase();
    if (names.has(key)) return null;
    names.add(key);
    layout.push({ name, rows, offset });
    offset += rows;
  }
  return layout.length && offset === data.length ? layout : null;
}

// Match quoted text, formula errors, and A1 references. Reject reserved punctuation
// outside these tokens so the parser cannot read an unsupported range.
const workbookFormulaToken =
  /"(?:[^"]|"")*"|#(?:NULL!|DIV\/0!|VALUE!|REF!|NUM!|NAME\?|N\/A)|(^|[^A-Z0-9_.$!:[\]'"])(?:([A-Z_][A-Z0-9_]*)!)?(\$?[A-Z]{1,3}\$?[1-9]\d*)(?:\s*:\s*(\$?[A-Z]{1,3}\$?[1-9]\d*))?(?![A-Z0-9_.$!])|[!:[\]'"]/gi;

function referenceInWorkbook(reference: string, sheet: PositionedSheet): string {
  const { row, col } = a1ToCoordinates(reference.replace(/\$/g, "").toUpperCase());
  if (row >= sheet.rows || col >= 16384) throw new Error("Use a cell within the sheet.");
  return reference.replace(/\d+$/, String(sheet.offset + row + 1)).toUpperCase();
}

function prepareFormula(
  value: string,
  row: number,
  layout?: PositionedSheet[],
): string | undefined {
  const trimmed = value.trim();
  if (!trimmed.startsWith("=")) return;
  const sanitized = sanitizeFormula(trimmed, layout !== undefined);
  if (!sanitized.isValid) throw new Error(sanitized.error);
  const formula = trimmed.slice(1);
  if (!layout) return formula;

  const current = layout.find((sheet) => row <= sheet.offset + sheet.rows)!;
  return formula.replace(
    workbookFormulaToken,
    (token, prefix: string, name: string | undefined, start?: string, end?: string) => {
      if (!start) {
        if (token.length > 1 && (token.startsWith('"') || token.startsWith("#"))) return token;
        throw new Error("Use a cell address or a range of cell addresses.");
      }
      const sheet = name
        ? layout.find((sheet) => sheet.name.toUpperCase() === name.toUpperCase())
        : current;
      if (!sheet) throw new Error("Use the name of a sheet in this workbook.");
      const first = referenceInWorkbook(start, sheet);
      return end ? `${prefix}${first}:${referenceInWorkbook(end, sheet)}` : `${prefix}${first}`;
    },
  );
}

/**
 * Validate entire spreadsheet data for security.
 *
 * Scans all cells in the spreadsheet to ensure they don't contain
 * malicious formulas or dangerous content.
 *
 * @param data - The spreadsheet data to validate
 * @returns Validation result
 */
function validateCells(
  data: SpreadsheetData,
  layout: PositionedSheet[] | null | undefined,
): SanitizationResult {
  if (layout === null) return { isValid: false, error: "Check the workbook sheet definitions." };
  for (let row = 0; row < data.length; row++) {
    for (let col = 0; col < data[row].length; col++) {
      const cell = data[row][col];
      if (!cell) continue;

      if (typeof cell.value === "string") {
        try {
          prepareFormula(cell.value, row + 1, layout);
        } catch (error) {
          const sheet = layout?.findIndex((item) => row < item.offset + item.rows) ?? 0;
          const page = layout?.[sheet];
          const address = coordinatesToA1(row - (page?.offset ?? 0), col);
          return {
            isValid: false,
            error: `${page ? page.name + "!" : ""}${address}. ${(error as Error).message}`,
            invalidCell: { sheet, address },
          };
        }
      }
    }
  }

  return { isValid: true };
}

export function validateSpreadsheetData(
  data: SpreadsheetData,
  sheets?: WorkbookSheet[],
): SanitizationResult {
  return validateCells(data, positionSheets(data, sheets));
}

/**
 * Get cell value from spreadsheet data safely.
 *
 * @param data - The spreadsheet data
 * @param cellRef - Cell reference in A1 notation
 * @returns Cell value or empty string if not found
 */
export function getCellValue(data: SpreadsheetData, cellRef: string): string | number {
  try {
    const { row, col } = a1ToCoordinates(cellRef);
    const cell = data[row]?.[col];
    return cell?.value ?? "";
  } catch {
    return "";
  }
}

/**
 * Normalize value for comparison.
 *
 * Converts values to lowercase trimmed strings for case-insensitive
 * comparison. Numbers are converted to strings.
 *
 * @param value - The value to normalize
 * @returns Normalized string
 *
 * @example
 * ```ts
 * normalizeValue('  Hello  ') // 'hello'
 * normalizeValue(123) // '123'
 * normalizeValue('ABC') // 'abc'
 * ```
 */
export function normalizeValue(value: string | number): string {
  if (typeof value === "number") {
    return value.toString().toLowerCase().trim();
  }
  return value.toString().toLowerCase().trim();
}

type CourseParser = FormulaParser & {
  functions: Record<string, (...args: unknown[]) => unknown>;
  retrieveRef: (argument: unknown) => unknown;
};

const aggregateHelpers = (
  FormulaParser as typeof FormulaParser & {
    FormulaHelpers: {
      flattenParams: (
        args: unknown[],
        valueType: null,
        allowUnion: boolean,
        check: (value: unknown) => void,
      ) => void;
    };
  }
).FormulaHelpers;

function preserveAggregateErrors(parser: CourseParser) {
  for (const name of ["SUM", "AVERAGE"]) {
    const calculate = parser.functions[name];
    parser.functions[name] = (...args) => {
      aggregateHelpers.flattenParams(args, null, true, (value) => {
        if (value instanceof Error) throw value;
      });
      return calculate(...args);
    };
  }
}

function keepIndexInRange(parser: CourseParser) {
  const index = parser.functions.INDEX;
  parser.functions.INDEX = (context, range, row, col, area) => {
    // The installed INDEX checks the upper bound only.
    for (const argument of [row, col, area]) {
      if (argument == null) continue;
      const value = parser.retrieveRef(argument);
      const scalar = Array.isArray(value) ? value[0]?.[0] : value;
      if (
        (typeof scalar === "number" || typeof scalar === "string") &&
        Math.trunc(Number(scalar)) < 0
      ) {
        throw FormulaParser.FormulaError.REF;
      }
    }
    return index(context, range, row, col, area);
  };
}

/** A workbook stores a percentage as a fraction and an accounting loss as a negative amount. */
export function parseWorkbookAmount(raw: string): number | undefined {
  let text = raw.trim();
  const negative = text.startsWith("(") && text.endsWith(")");
  if (negative) {
    text = text.slice(1, -1).trim();
    if (/[+＋−－-]/.test(text)) return;
  }
  const rate = text.endsWith("%") || text.endsWith("％");
  if (rate && /[$＄]/.test(text)) return;
  const amount = parseAmount(rate ? text.slice(0, -1) : text);
  if (amount === undefined) return;
  const value = negative ? -amount : amount;
  return rate ? value / 100 : value;
}

/** Locked starter labels identify the trial balance signs. Older workbooks use the same labels. */
export function workbookNumberUnit(data: SpreadsheetData, row: number, col: number) {
  if (data[0]?.[col]?.value === "Side") return "sign";
  if (data[row]?.[col]?.className?.endsWith("dollar")) return "dollars";
  return "number";
}

function createSheetReader(
  data: SpreadsheetData,
  layout?: PositionedSheet[],
  inputs?: ReadonlyMap<string, number>,
) {
  const values = new Map<string, string | number | Error>();
  const visiting = new Set<string>();
  const parsers: FormulaParser[] = [];
  let depth = 0;
  const columns = data.reduce((max, row) => Math.max(max, row.length), 0);
  const read = (row: number, col: number): string | number | Error => {
    const key = `${row}:${col}`;
    const input = inputs?.get(key);
    if (input !== undefined) return input;
    if (values.has(key)) return values.get(key)!;
    if (visiting.has(key)) throw new Error("circular_reference");
    const raw = data[row - 1]?.[col - 1]?.value ?? "";
    if (typeof raw !== "string") return raw;
    if (!raw.trimStart().startsWith("=")) {
      if (data[row - 1]?.[col - 1]?.className === "category") return raw;
      const unit = workbookNumberUnit(data, row - 1, col - 1);
      if (unit !== "number" && /[%％]/.test(raw)) return raw;
      if (unit === "sign" && /[$＄]/.test(raw)) return raw;
      return parseWorkbookAmount(raw) ?? raw;
    }
    const formula = prepareFormula(raw, row, layout)!;
    visiting.add(key);
    const slot = depth++;
    try {
      // A parser owns mutable parse state. Dependencies use the next slot.
      if (!parsers[slot]) {
        const parser = new FormulaParser({
          functions: COURSE_FORMULA_FUNCTIONS,
          onCell: (ref) => {
            if (ref.sheet) throw new Error("external_sheet_reference");
            return read(ref.row, ref.col);
          },
          onRange: (ref) => {
            if (ref.sheet) throw new Error("external_sheet_reference");
            if (layout) {
              const first = Math.min(ref.from.row, ref.to.row);
              const last = Math.max(ref.from.row, ref.to.row);
              if (
                !layout.some((sheet) => first > sheet.offset && last <= sheet.offset + sheet.rows)
              ) {
                throw FormulaParser.FormulaError.REF;
              }
            }
            const result: unknown[][] = [];
            for (let r = ref.from.row; r <= Math.min(ref.to.row, data.length); r++) {
              const cells: unknown[] = [];
              for (let c = ref.from.col; c <= Math.min(ref.to.col, columns); c++)
                cells.push(read(r, c));
              result.push(cells);
            }
            return result;
          },
        });
        const courseParser = parser as CourseParser;
        if (layout) keepIndexInRange(courseParser);
        preserveAggregateErrors(courseParser);
        parsers[slot] = parser;
      }
      const output = parsers[slot].parse(formula, { row, col });
      const value =
        typeof output === "number" || typeof output === "string" || output instanceof Error
          ? output
          : FormulaParser.FormulaError.VALUE;
      values.set(key, value);
      return value;
    } finally {
      depth--;
      visiting.delete(key);
    }
  };
  return read;
}

function evaluateCells(
  data: SpreadsheetData,
  layout: PositionedSheet[] | null | undefined,
): SpreadsheetData {
  const read = layout === null ? undefined : createSheetReader(data, layout);
  return data.map((row, r) =>
    row.map((cell, c) => {
      if (!cell) return cell;
      if (!read) {
        return typeof cell.value === "string" && cell.value.trimStart().startsWith("=")
          ? { ...cell, value: "#VALUE!" }
          : cell;
      }
      try {
        const value = read(r + 1, c + 1);
        return { ...cell, value: value instanceof Error ? value.name : value };
      } catch {
        return { ...cell, value: "#VALUE!" };
      }
    }),
  );
}

/** Calculate cell values and keep the original workbook intact. */
export function evaluateSheet(data: SpreadsheetData, sheets?: WorkbookSheet[]): SpreadsheetData {
  return evaluateCells(data, positionSheets(data, sheets));
}

function matchesExpectedValue(actual: string | number, expected: string | number): boolean {
  if (typeof expected === "string") return normalizeValue(actual) === normalizeValue(expected);
  // The sheet reader has already checked units. Never convert a rejected entry a second time.
  return typeof actual === "number" && Math.abs(actual - expected) <= 0.000001;
}

function passesInputChecks(
  data: SpreadsheetData,
  target: TargetCell,
  readers: Map<string, ReturnType<typeof createSheetReader>>,
  layout?: PositionedSheet[],
): boolean {
  if (!target.inputChecks?.length) return true;
  try {
    const targetPosition = a1ToCoordinates(target.cell);
    return target.inputChecks.every(({ inputs, expectedValue }) => {
      const overrides = new Map<string, number>();
      for (const [cell, value] of Object.entries(inputs)) {
        const { row, col } = a1ToCoordinates(cell);
        if (
          !Number.isFinite(value) ||
          col >= (data[row]?.length ?? 0) ||
          (row === targetPosition.row && col === targetPosition.col)
        ) {
          return false;
        }
        overrides.set(`${row + 1}:${col + 1}`, value);
      }
      if (!overrides.size) return false;

      const key = JSON.stringify(
        [...overrides].sort(([left], [right]) => left.localeCompare(right)),
      );
      let read = readers.get(key);
      if (!read) {
        read = createSheetReader(data, layout, overrides);
        readers.set(key, read);
      }
      const value = read(targetPosition.row + 1, targetPosition.col + 1);
      return !(value instanceof Error) && matchesExpectedValue(value, expectedValue);
    });
  } catch {
    return false;
  }
}

/**
 * Validate student submission against target cells.
 *
 * Compares actual cell values with expected values and provides
 * detailed feedback for each cell.
 *
 * @param data - The spreadsheet data submitted by student
 * @param targetCells - Array of expected cell values
 * @returns Validation result with feedback
 */
export function validateSubmission(
  data: SpreadsheetData,
  targetCells: TargetCell[],
  sheets?: WorkbookSheet[],
): ValidationResult {
  const feedback: CellFeedback[] = [];
  const layout = positionSheets(data, sheets);
  const sanitized = validateCells(data, layout);
  const evaluated = sanitized.isValid ? evaluateCells(data, layout) : [];
  const readers = new Map<string, ReturnType<typeof createSheetReader>>();

  for (const target of targetCells) {
    const rawValue = getCellValue(data, target.cell);
    const actualValue = getCellValue(evaluated, target.cell);
    const hasFormula = typeof rawValue === "string" && rawValue.trim().startsWith("=");
    const valueMatches =
      sanitized.isValid && matchesExpectedValue(actualValue, target.expectedValue);
    let message: string | undefined;
    if (!valueMatches) {
      message = `Expected "${target.expectedValue}", got "${actualValue}"`;
    } else if (
      target.inputChecks?.length &&
      (!hasFormula || !passesInputChecks(data, target, readers, layout ?? undefined))
    ) {
      message = "Check the formula links to its input cells.";
    } else if (target.expectedFormula !== undefined && !hasFormula) {
      message = `Expected "${target.expectedValue}", got "${actualValue}"`;
    }

    feedback.push({
      cell: target.cell,
      isCorrect: message === undefined,
      message,
      expectedValue: target.expectedValue,
      actualValue,
    });
  }

  // Keep the student's values and flags. Isolate formula evidence from a wrong account code.
  const wrongEntries = feedback.filter(
    (item) => !item.isCorrect && typeof item.expectedValue === "string",
  );
  if (sanitized.isValid && wrongEntries.length) {
    const corrected = structuredClone(data);
    for (const entry of wrongEntries) {
      const { row, col } = a1ToCoordinates(entry.cell);
      const cell = corrected[row]?.[col];
      if (cell && !cell.readOnly) cell.value = entry.expectedValue!;
    }
    const results = evaluateCells(corrected, layout);
    readers.clear();
    for (const [i, target] of targetCells.entries()) {
      if (feedback[i].isCorrect || !target.inputChecks?.length) continue;
      if (
        String(getCellValue(data, target.cell)).trim().startsWith("=") &&
        matchesExpectedValue(getCellValue(results, target.cell), target.expectedValue) &&
        passesInputChecks(corrected, target, readers, layout ?? undefined)
      ) {
        feedback[i].message =
          "The formula passes with corrected entries. Review the account codes separately.";
      }
    }
  }
  const correctCells = feedback.filter((fb) => fb.isCorrect).length;

  return {
    isComplete: correctCells === targetCells.length,
    totalCells: targetCells.length,
    correctCells,
    feedback,
    timestamp: new Date().toISOString(),
  };
}
