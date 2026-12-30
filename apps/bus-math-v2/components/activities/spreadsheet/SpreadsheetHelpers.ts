import { coordinatesToA1 } from "@/lib/activities/cell-address";
import { sanitizeFormula, type WorkbookSheet } from "@/lib/activities/spreadsheet-validation";
import type { SpreadsheetData, SpreadsheetCell } from "./SpreadsheetWrapper";
export type { SpreadsheetData, SpreadsheetCell } from "./SpreadsheetWrapper";

/** Keep the next field and the submission warning in the same sheet order. */
export function emptyWorkbookCells(data: SpreadsheetData, sheets?: WorkbookSheet[]) {
  let sheet = 0;
  let offset = 0;
  return data.flatMap((row, r) => {
    while (sheets?.[sheet] && r >= offset + sheets[sheet].rows) {
      offset += sheets[sheet].rows;
      sheet++;
    }
    return row.flatMap((cell, c) =>
      cell && !cell.readOnly && String(cell.value ?? "").trim() === ""
        ? [{ r, c, sheet, address: coordinatesToA1(r - offset, c) }]
        : [],
    );
  });
}

// Formula validation helper

/**
 * Validates a spreadsheet formula string against allowed functions
 * and balanced parentheses.
 *
 * @param formula - The formula string to validate (must start with "=")
 * @returns An object with `isValid` flag and optional `error` message
 */
export function validateFormula(formula: string): { isValid: boolean; error?: string } {
  if (!formula.startsWith("=")) {
    return { isValid: false, error: "Formula must start with =" };
  }

  const sanitized = sanitizeFormula(formula);
  if (!sanitized.isValid) return sanitized;

  // Check for balanced parentheses
  let openParens = 0;
  for (const char of formula) {
    if (char === "(") openParens++;
    if (char === ")") openParens--;
    if (openParens < 0) {
      return { isValid: false, error: "Unbalanced parentheses" };
    }
  }

  if (openParens !== 0) {
    return { isValid: false, error: "Unbalanced parentheses" };
  }

  return { isValid: true };
}

// Cell reference validation

/**
 * Checks whether a string is a valid cell reference or cell range
 * in A1 notation (e.g. "A1", "B2", "A1:C5").
 *
 * @param reference - The cell reference string to validate
 * @returns `true` if the reference matches A1 or range notation
 */
export function validateCellReference(reference: string): boolean {
  const cellPattern = /^[A-Z]+[0-9]+$/;
  const rangePattern = /^[A-Z]+[0-9]+:[A-Z]+[0-9]+$/;

  return cellPattern.test(reference) || rangePattern.test(reference);
}

export { a1ToCoordinates, coordinatesToA1 } from "@/lib/activities/cell-address";

// Create empty spreadsheet data

/**
 * Creates an empty spreadsheet grid with the specified dimensions.
 * Each cell is initialized with an empty string value.
 *
 * @param rows - Number of rows in the spreadsheet
 * @param cols - Number of columns in the spreadsheet
 * @returns A new {@link SpreadsheetData} grid
 */
export function createEmptySpreadsheet(rows: number, cols: number): SpreadsheetData {
  const data: SpreadsheetData = [];

  for (let r = 0; r < rows; r++) {
    const row: SpreadsheetCell[] = [];
    for (let c = 0; c < cols; c++) {
      row.push({ value: "" });
    }
    data.push(row);
  }

  return data;
}

// Set cell value at specific coordinates

/**
 * Returns a new spreadsheet with the value set at the specified
 * coordinates. Rows and columns are expanded as needed.
 *
 * @param data - The current spreadsheet data
 * @param row - Zero-based row index
 * @param col - Zero-based column index
 * @param value - The value to set (string or number)
 * @param readOnly - Whether the cell should be read-only
 * @returns A new {@link SpreadsheetData} with the updated cell
 */
export function setCellValue(
  data: SpreadsheetData,
  row: number,
  col: number,
  value: string | number,
  readOnly = false,
): SpreadsheetData {
  const newData = [...data];

  // Ensure the row exists
  while (newData.length <= row) {
    newData.push([]);
  }

  // Ensure the column exists in this row
  while (newData[row].length <= col) {
    newData[row].push({ value: "" });
  }

  newData[row][col] = { value, readOnly };

  return newData;
}

// Get cell value at specific coordinates

/**
 * Retrieves the value of a cell at the specified coordinates.
 *
 * @param data - The spreadsheet data to read from
 * @param row - Zero-based row index
 * @param col - Zero-based column index
 * @returns The cell value, or `undefined` if out of bounds
 */
export function getCellValue(
  data: SpreadsheetData,
  row: number,
  col: number,
): string | number | undefined {
  if (row >= data.length || row < 0) return undefined;
  if (col >= data[row].length || col < 0) return undefined;

  return data[row][col]?.value;
}

// Extract numeric value from cell (handles formulas)

/**
 * Extracts a numeric value from a cell, parsing string values as
 * numbers. Returns 0 for non-numeric or missing values.
 *
 * @param data - The spreadsheet data to read from
 * @param row - Zero-based row index
 * @param col - Zero-based column index
 * @returns The numeric value of the cell, or 0 if not numeric
 */
export function getNumericValue(data: SpreadsheetData, row: number, col: number): number {
  const value = getCellValue(data, row, col);

  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const num = parseFloat(value);
    return isNaN(num) ? 0 : num;
  }

  return 0;
}

// Validate spreadsheet data structure

/**
 * Validates the structure of spreadsheet data, checking that rows
 * and cells are correctly typed and formulas are valid.
 *
 * @param data - The spreadsheet data to validate
 * @returns An object with `isValid` flag and an array of `errors`
 */
export function validateSpreadsheetData(data: SpreadsheetData): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!Array.isArray(data)) {
    errors.push("Data must be an array");
    return { isValid: false, errors };
  }

  for (let rowIndex = 0; rowIndex < data.length; rowIndex++) {
    const row = data[rowIndex];

    if (!Array.isArray(row)) {
      errors.push(`Row ${rowIndex} must be an array`);
      continue;
    }

    for (let colIndex = 0; colIndex < row.length; colIndex++) {
      const cell = row[colIndex];

      if (!cell || typeof cell !== "object") {
        errors.push(`Cell at row ${rowIndex}, col ${colIndex} must be an object`);
        continue;
      }

      if (
        cell.value !== undefined &&
        typeof cell.value !== "string" &&
        typeof cell.value !== "number"
      ) {
        errors.push(`Cell value at row ${rowIndex}, col ${colIndex} must be string or number`);
      }

      // Validate formulas if present
      if (typeof cell.value === "string" && cell.value.startsWith("=")) {
        const validation = validateFormula(cell.value);
        if (!validation.isValid) {
          errors.push(`Invalid formula at row ${rowIndex}, col ${colIndex}: ${validation.error}`);
        }
      }
    }
  }

  return { isValid: errors.length === 0, errors };
}

// Export spreadsheet data to CSV

/**
 * Converts spreadsheet data to a CSV-formatted string. Commas
 * and double quotes in values are properly escaped.
 *
 * @param data - The spreadsheet data to export
 * @returns A CSV-formatted string
 */
export function exportToCSV(data: SpreadsheetData): string {
  return data
    .map((row) =>
      row
        .map((cell) => {
          const value = cell?.value || "";
          // Escape commas and quotes in CSV
          if (typeof value === "string" && (value.includes(",") || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return value;
        })
        .join(","),
    )
    .join("\n");
}

// Import CSV data to spreadsheet format

/**
 * Parses a CSV-formatted string into spreadsheet data. Handles
 * quoted fields, escaped quotes, and automatic number parsing.
 *
 * @param csvString - The raw CSV string to parse
 * @returns A {@link SpreadsheetData} grid populated from the CSV
 */
export function importFromCSV(csvString: string): SpreadsheetData {
  const lines = csvString.split("\n");
  const data: SpreadsheetData = [];

  for (const line of lines) {
    if (line.trim() === "") continue;

    const cells: SpreadsheetCell[] = [];
    const values: string[] = [];
    let currentValue = "";
    let inQuotes = false;

    // Parse CSV with proper quote handling
    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"') {
        if (inQuotes && i + 1 < line.length && line[i + 1] === '"') {
          // Escaped quote
          currentValue += '"';
          i++; // Skip next quote
        } else {
          // Toggle quote mode
          inQuotes = !inQuotes;
        }
      } else if (char === "," && !inQuotes) {
        // End of field
        values.push(currentValue);
        currentValue = "";
      } else {
        currentValue += char;
      }
    }

    // Add last value
    values.push(currentValue);

    for (const value of values) {
      let cleanValue: string | number = value.trim();

      // Remove surrounding quotes if present
      if (cleanValue.startsWith('"') && cleanValue.endsWith('"')) {
        cleanValue = cleanValue.slice(1, -1).replace(/""/g, '"');
      }

      // Try to convert to number
      const numValue = parseFloat(cleanValue);
      if (!isNaN(numValue) && cleanValue !== "") {
        cleanValue = numValue;
      }

      cells.push({ value: cleanValue });
    }

    data.push(cells);
  }

  return data;
}

// Create column labels (A, B, C, ... AA, AB, etc.)

/**
 * Generates an array of column labels in spreadsheet order
 * (A, B, ..., Z, AA, AB, ...).
 *
 * @param count - The number of column labels to generate
 * @returns An array of column label strings
 */
export function generateColumnLabels(count: number): string[] {
  const labels: string[] = [];

  for (let i = 0; i < count; i++) {
    let colString = "";
    let colNum = i;

    while (colNum >= 0) {
      colString = String.fromCharCode(65 + (colNum % 26)) + colString;
      colNum = Math.floor(colNum / 26) - 1;
      if (colNum < 0) break;
    }

    labels.push(colString);
  }

  return labels;
}

// Create row labels (1, 2, 3, ...)

/**
 * Generates an array of sequential row labels starting from 1.
 *
 * @param count - The number of row labels to generate
 * @returns An array of row label strings ("1", "2", ...)
 */
export function generateRowLabels(count: number): string[] {
  const labels: string[] = [];

  for (let i = 0; i < count; i++) {
    labels.push((i + 1).toString());
  }

  return labels;
}

// Targets use workbook row numbers, even when the sheet starts at a later row.
export function writingCells(starter: SpreadsheetData | undefined, targets?: { cell: string }[]) {
  const result = new Set<string>();
  if (!starter || !targets?.length) return result;
  const calculations = new Set(targets.map((t) => t.cell));
  starter.forEach((row, r) =>
    row.forEach((cell, c) => {
      if (!cell || cell.readOnly || cell.className === "category") return;
      const id = coordinatesToA1(r, c);
      if (!calculations.has(id)) result.add(id);
    }),
  );
  return result;
}
