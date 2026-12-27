import {
  STUDENT_ALIAS,
  MAX_ALIASES,
  ROSTER_COLUMNS,
  REQUIRED_COLUMNS,
  IDENTIFIER_PRECEDENCE,
  type RosterColumn,
  type RosterRow,
  type RosterImportError,
  type RosterParseResult,
} from "./csv-contract";

function stripBom(text: string): string {
  if (text.charCodeAt(0) === 0xfeff) {
    return text.slice(1);
  }
  return text;
}

function normalizeLineEndings(text: string): string {
  return text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let i = 0;
  while (i < line.length) {
    if (line[i] === '"') {
      i++;
      let cell = "";
      while (i < line.length) {
        if (line[i] === '"') {
          if (i + 1 < line.length && line[i + 1] === '"') {
            cell += '"';
            i += 2;
          } else {
            i++;
            break;
          }
        } else {
          cell += line[i];
          i++;
        }
      }
      cells.push(cell);
      if (i < line.length && line[i] === ",") i++;
    } else {
      let cell = "";
      while (i < line.length && line[i] !== ",") {
        cell += line[i];
        i++;
      }
      cells.push(cell);
      if (i < line.length && line[i] === ",") i++;
    }
  }
  return cells;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateEmail(email: string): boolean {
  return EMAIL_RE.test(email);
}

function resolveIdentifier(row: { email?: string; sisId?: string }): string | null {
  for (const field of IDENTIFIER_PRECEDENCE) {
    if (field === "email" && row.email && row.email.trim() !== "") {
      return row.email.trim().toLowerCase();
    }
    if (field === "sisId" && row.sisId && row.sisId.trim() !== "") {
      return row.sisId.trim();
    }
  }
  return null;
}

export function parseRoster(csv: string): RosterParseResult {
  const rows: RosterRow[] = [];
  const errors: RosterImportError[] = [];

  const text = normalizeLineEndings(stripBom(csv));

  const lines = text.split("\n");

  // Trim trailing empty line if present (common in CSV files)
  if (lines.length > 0 && lines[lines.length - 1] === "") {
    lines.pop();
  }

  if (lines.length === 0) {
    return { rows: [], errors: [] };
  }

  const headerCells = parseCsvLine(lines[0]!);
  const header = headerCells.map((h) => h.trim());
  const columnIndex: Partial<Record<RosterColumn, number>> = {};
  for (let i = 0; i < header.length; i++) {
    const col = header[i];
    const match = (ROSTER_COLUMNS as readonly string[]).find(
      (c) => c.toLowerCase() === col.toLowerCase(),
    );
    if (match) {
      columnIndex[match as RosterColumn] = i;
    }
  }

  // Check required columns
  for (const required of REQUIRED_COLUMNS) {
    if (columnIndex[required] === undefined) {
      errors.push({
        rowIndex: 0,
        column: required,
        code: "missing_required",
        message: `Missing required column: ${required}`,
      });
    }
  }

  if (lines.length === 1) {
    return { rows, errors };
  }

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i]!;
    if (line.trim() === "") continue;
    const rowIndex = i;

    const cells = parseCsvLine(line);

    function getCell(col: RosterColumn): string | undefined {
      const idx = columnIndex[col];
      if (idx === undefined || idx >= cells.length) return undefined;
      return cells[idx];
    }

    const nameVal = getCell("name")?.trim() ?? "";
    const emailVal = getCell("email")?.trim() ?? "";
    const sisIdVal = getCell("sisId")?.trim() ?? "";
    const sectionVal = getCell("section")?.trim() ?? "";

    const rowData: RosterRow = {
      rowIndex,
      name: nameVal,
      email: emailVal || undefined,
      sisId: sisIdVal || undefined,
      section: sectionVal || undefined,
    };

    // Validate name (required per row)
    if (!nameVal) {
      errors.push({
        rowIndex,
        column: "name",
        code: "missing_required",
        message: "Missing required column",
      });
    } else {
      rowData.name = nameVal;
    }

    // Validate email format (if present)
    if (emailVal) {
      rowData.email = emailVal;
      if (!validateEmail(emailVal)) {
        errors.push({
          rowIndex,
          column: "email",
          code: "invalid_email",
          message: "Malformed email",
        });
      }
    }

    // Per-row identifier check: at least one of email or sisId must
    // be present so the row can be linked to a student account in
    // Phase 2 (FR2: "name, email/identifier, section"). Without
    // this check, a row with name only would silently slip into the
    // dry-run "created" count and then fail to enroll at the
    // mutation step — surfacing it here gives the teacher a
    // row-level error to fix.
    if (!rowData.email && !rowData.sisId) {
      errors.push({
        rowIndex,
        column: "email",
        code: "missing_required",
        message: "Missing required column",
      });
    }

    if (sisIdVal) {
      rowData.sisId = sisIdVal;
    }

    if (sectionVal) {
      rowData.section = sectionVal;
    }

    rows.push(rowData);
  }

  // Duplicate identifier detection (post-parse, across all rows)
  const firstIdxByKey = new Map<string, number>();
  const seenKeys = new Set<string>();

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]!;
    const id = resolveIdentifier(row);
    if (id === null) continue;

    const existingRowIdx = firstIdxByKey.get(id);
    if (existingRowIdx !== undefined) {
      // This row is a duplicate
      if (!seenKeys.has(id)) {
        // First duplicate for this key — also flag the later-occurring first duplicate
        seenKeys.add(id);
      }
      errors.push({
        rowIndex: row.rowIndex,
        code: "duplicate_identifier",
        message: "Duplicate identifier within file",
      });
    } else {
      firstIdxByKey.set(id, row.rowIndex);
    }
  }

  return { rows, errors };
}

// This import needs only a sign-in alias. The general roster contract also requires personal data.
export function parseStudentAliases(input: string, format: "lines" | "csv") {
  const lines = normalizeLineEndings(stripBom(input)).split("\n");
  const aliases = new Set<string>();
  for (const [index, raw] of lines.entries()) {
    const line = raw.trim();
    if (format === "lines" && !line) continue;
    if (format === "csv" && index > 0 && !line) continue;
    const cells = format === "csv" ? parseCsvLine(line) : [line];
    const first = cells[0];
    if (cells.length !== 1 || !first || (line !== first && line !== '"' + first + '"'))
      return {
        ok: false as const,
        error: "Use one alias per row. Check line " + (index + 1) + ".",
      };
    const alias = first.trim().toLowerCase();
    if (format === "csv" && index === 0) {
      if (!["alias", "username", "code", "student code", "studentcode", "sisid"].includes(alias))
        return {
          ok: false as const,
          error: "Use a CSV file with one column. Enter alias in the first row.",
        };
      continue;
    }
    if (alias.length > 24 || !STUDENT_ALIAS.test(alias))
      return { ok: false as const, error: "Check the alias on line " + (index + 1) + "." };
    if (aliases.has(alias))
      return {
        ok: false as const,
        error: "Line " + (index + 1) + " repeats an alias. Use a different alias.",
      };
    aliases.add(alias);
  }
  if (aliases.size < 1 || aliases.size > MAX_ALIASES)
    return { ok: false as const, error: "Enter 1 to 100 aliases." };
  return { ok: true as const, usernames: [...aliases] };
}
