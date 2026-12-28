/**
 * Convert A1 notation to zero-based coordinates.
 *
 * @param a1 - Cell reference in A1 notation (e.g., "B2")
 * @returns Row and column coordinates
 *
 * @example
 * ```ts
 * a1ToCoordinates('A1') // { row: 0, col: 0 }
 * a1ToCoordinates('B2') // { row: 1, col: 1 }
 * a1ToCoordinates('Z10') // { row: 9, col: 25 }
 * ```
 */
export function a1ToCoordinates(a1: string): { row: number; col: number } {
  const match = a1.match(/^([A-Z]+)([0-9]+)$/);
  if (!match) {
    throw new Error(`Invalid A1 notation: ${a1}`);
  }

  const colString = match[1];
  const rowString = match[2];

  // Convert column letters to number (A=1, B=2, ..., Z=26, AA=27, etc.)
  let col = 0;
  for (let i = 0; i < colString.length; i++) {
    col = col * 26 + (colString.charCodeAt(i) - 64);
  }
  col -= 1; // Convert to 0-based

  const row = parseInt(rowString) - 1; // Convert to 0-based

  return { row, col };
}

/**
 * Converts zero-based row and column indices to A1 notation.
 * For example, (0, 0) → "A1", (2, 25) → "Z3".
 *
 * @param row - Zero-based row index
 * @param col - Zero-based column index
 * @returns The cell reference in A1 notation
 */
export function coordinatesToA1(row: number, col: number): string {
  let colString = "";
  let colNum = col;

  while (colNum >= 0) {
    colString = String.fromCharCode(65 + (colNum % 26)) + colString;
    colNum = Math.floor(colNum / 26) - 1;
  }

  return colString + (row + 1);
}
