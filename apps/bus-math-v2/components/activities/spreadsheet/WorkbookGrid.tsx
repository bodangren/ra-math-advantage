"use client";

import { useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ArrowDownToLine, LockKeyhole } from "lucide-react";
import { evaluateSheet, type WorkbookSheet } from "@/lib/activities/spreadsheet-validation";
import { Button } from "@/components/ui/button";
import { coordinatesToA1, generateColumnLabels, type SpreadsheetData } from "./SpreadsheetHelpers";

const examples = [
  ["=C2*$B$1", "Multiply C2 by a fixed rate. Fill down changes C2 to C3 and keeps $B$1 fixed."],
  ["=Costs!B3", "Read cell B3 on the Costs sheet."],
  ["=SUM(C3:C7)", "Add the amounts from C3 through C7."],
  ['=SUMIF(A2:A6,"Cash",D2:D6)', "Add amounts in column D only for rows with Cash in column A."],
  ["=IF(B3>40,B3-40,0)", "Return hours above 40. Return zero for 40 hours or less."],
  ["=MIN(B2,C2)", "Use the smaller amount."],
  ["=MAX(0,B2-C2)", "Use the difference or zero, whichever is greater."],
  ["=ROUND(B4,2)", "Round to the nearest cent."],
  ["=ROUNDUP(B5,0)", "Round a positive quantity up to a whole unit."],
  [
    "=XLOOKUP(D2,A2:A5,B2:B5)",
    "Find the code in D2 in column A. Return the corresponding value from column B.",
  ],
  [
    "=SLN(900,100,4)",
    "With a cost of $900 and a salvage value of $100, divide $800 by four years.",
  ],
  [
    "=DDB(900,100,4,2)",
    "Calculate year two depreciation for the same asset with the double declining balance method.",
  ],
  [
    "=PMT(0.06/12,24,-1200)",
    "Calculate 24 monthly payments on a $1,200 loan. Divide the annual rate by 12. Enter the principal as negative to show a positive payment.",
  ],
];

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

function copyDown(value: string | number) {
  if (typeof value !== "string" || !value.startsWith("=")) return value;
  return value.replace(/"(?:[^"]|"")*"|\b([A-Z]+)([1-9]\d*)\b(?!\s*[!(])/gi, (token, column, row) =>
    column ? column + (Number(row) + 1) : token,
  );
}

type GridProps = {
  data: SpreadsheetData;
  sheets?: WorkbookSheet[];
  disabled: boolean;
  onChange: (next: SpreadsheetData) => void;
};

export function WorkbookGrid({ data, sheets, disabled, onChange }: GridProps) {
  const [index, setIndex] = useState(0);
  const [selected, select] = useState({ row: 0, col: 0 });
  const [editing, edit] = useState(false);
  const table = useRef<HTMLTableElement>(null);
  const calculated = useMemo(() => evaluateSheet(data, sheets), [data, sheets]);
  const bars = calculated.flatMap((row) =>
    row
      .filter((cell) => cell?.className === "chart-dollar")
      .map((cell) => ({
        label: String(row[0]?.value),
        amount: typeof cell?.value === "number" ? cell.value : null,
      })),
  );
  const scale = Math.max(1, ...bars.map((bar) => Math.abs(bar.amount ?? 0)));
  const offset = sheets?.slice(0, index).reduce((start, sheet) => start + sheet.rows, 0) ?? 0;
  const visible = data.slice(offset, offset + (sheets?.[index].rows ?? data.length));
  const current = visible[selected.row][selected.col]!;
  const address = coordinatesToA1(selected.row, selected.col);
  const locked = disabled || !!current.readOnly || current.className === "category";
  const above = visible[selected.row - 1]?.[selected.col];
  function change(row: number, col: number, value: string | number) {
    if (disabled || data[offset + row][col]?.readOnly) return;
    const next = data.slice();
    next[offset + row] = next[offset + row].slice();
    next[offset + row][col] = { ...next[offset + row][col], value };
    onChange(next);
  }
  function move(row: number, col: number) {
    if (!visible[row]?.[col]) return;
    table.current
      ?.querySelector<HTMLInputElement | HTMLSelectElement>(
        '[aria-label="' + coordinatesToA1(row, col) + '"]',
      )
      ?.focus();
  }
  return (
    <div className="overflow-hidden rounded-lg border bg-background">
      <details className="border-b px-3 py-2 text-sm">
        <summary className="cursor-pointer font-medium">Formula examples</summary>
        <p className="mt-2">These examples use sample values. Use the cells from your workbook.</p>
        <dl className="mt-3 grid gap-x-4 gap-y-2 md:grid-cols-[auto_1fr]">
          {examples.map(([formula, meaning]) => (
            <div key={formula} className="contents">
              <dt className="break-all font-mono">{formula}</dt>
              <dd>{meaning}</dd>
            </div>
          ))}
        </dl>
      </details>
      {sheets && (
        <div className="flex flex-wrap gap-2 border-b bg-muted/40 p-2">
          {sheets.map((sheet, i) => (
            <Button
              key={sheet.name}
              type="button"
              size="sm"
              aria-pressed={i === index}
              variant={i === index ? "default" : "ghost"}
              onClick={() => {
                select({ row: 0, col: 0 });
                edit(false);
                setIndex(i);
              }}
            >
              {sheet.name}
            </Button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2 border-b p-2">
        <span className="flex items-center gap-1 rounded bg-muted px-2 py-1 font-mono text-sm">
          {locked && <LockKeyhole size={14} aria-hidden />}
          {address}
        </span>
        <span className="font-serif italic" aria-hidden>
          ƒx
        </span>
        <input
          className="min-w-28 flex-1 rounded border px-2 py-1 font-mono text-sm focus-visible:outline-primary"
          aria-label={"Formula for " + address}
          value={current.value}
          readOnly={locked}
          onChange={(e) => change(selected.row, selected.col, e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              move(selected.row, selected.col);
            }
          }}
        />
        <Button
          size="sm"
          variant="outline"
          type="button"
          disabled={locked || !above || above.value === ""}
          onClick={() => above && change(selected.row, selected.col, copyDown(above.value))}
        >
          <ArrowDownToLine aria-hidden size={15} />
          Fill down
        </Button>
      </div>
      <div className="max-h-[60vh] overflow-auto">
        <table
          ref={table}
          aria-label={sheets?.[index].name ?? "Workbook"}
          className="w-full border-separate border-spacing-0 text-sm"
        >
          <thead className="sticky top-0 z-10 bg-muted text-muted-foreground">
            <tr>
              <th scope="col" className="border-b border-r p-1">
                #
              </th>
              {generateColumnLabels(visible[0].length).map((label) => (
                <th scope="col" className="border-b border-r p-1 font-medium" key={label}>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row, r) => (
              <tr key={r}>
                <th
                  scope="row"
                  className="sticky left-0 border-b border-r bg-muted px-2 font-normal tabular-nums text-muted-foreground"
                >
                  {r + 1}
                </th>
                {row.map((cell, c) => {
                  if (!cell) return <td key={c} />;
                  const active = selected.row === r && selected.col === c;
                  const result = calculated[offset + r][c]?.value ?? "";
                  const id = coordinatesToA1(r, c);
                  const display =
                    typeof result === "number" && cell.className?.endsWith("dollar")
                      ? dollars.format(result)
                      : result;
                  const label =
                    cell.readOnly &&
                    typeof result === "string" &&
                    !String(cell.value).startsWith("=");
                  return (
                    <td
                      key={c}
                      className={
                        "border-b border-r p-0 " + (cell.readOnly ? "bg-muted/40" : "bg-background")
                      }
                    >
                      {label ? (
                        <span className="block min-w-40 max-w-96 whitespace-normal px-2 py-2">
                          {result}
                        </span>
                      ) : cell.className === "category" ? (
                        <select
                          aria-label={id}
                          value={cell.value}
                          disabled={disabled}
                          required
                          className={
                            "w-full px-2 py-2 " +
                            (!cell.value ? "bg-amber-50 text-amber-900" : "bg-background")
                          }
                          onFocus={() => {
                            select({ row: r, col: c });
                            edit(false);
                          }}
                          onChange={(e) => change(r, c, e.target.value)}
                        >
                          <option value="">Choose</option>
                          {["A", "L", "E"].map((code) => (
                            <option key={code}>{code}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          aria-label={id}
                          readOnly={disabled || cell.readOnly}
                          autoComplete="off"
                          spellCheck={false}
                          value={active && editing ? cell.value : display}
                          title={String(cell.value)}
                          className={
                            "block w-full min-w-36 px-2 py-2 font-mono tabular-nums focus:outline-2 focus:-outline-offset-2 focus:outline-primary " +
                            (typeof result === "number" ? "text-right " : "") +
                            (active ? "bg-primary/10 " : "") +
                            (String(result).startsWith("#") ? "text-destructive" : "")
                          }
                          onChange={(e) => change(r, c, e.target.value)}
                          onFocus={(event) => {
                            // Switch from the formatted result before selecting the editable text.
                            flushSync(() => {
                              select({ row: r, col: c });
                              edit(true);
                            });
                            event.currentTarget.select();
                          }}
                          onBlur={() => edit(false)}
                          onKeyDown={(e) => {
                            const next = {
                              Enter: [r + (e.shiftKey ? -1 : 1), c],
                              ArrowUp: [r - 1, c],
                              ArrowDown: [r + 1, c],
                              ArrowLeft: [r, c - 1],
                              ArrowRight: [r, c + 1],
                            }[e.key];
                            if (
                              !next ||
                              (e.key === "ArrowLeft" && e.currentTarget.selectionStart !== 0) ||
                              (e.key === "ArrowRight" &&
                                e.currentTarget.selectionEnd !== e.currentTarget.value.length)
                            )
                              return;
                            e.preventDefault();
                            move(next[0], next[1]);
                          }}
                        />
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {bars.length > 0 && (
        <figure className="space-y-2 border-t p-4">
          <figcaption className="font-semibold">Linked totals in dollars</figcaption>
          {bars.map(({ label, amount }) => (
            <div key={label} className="space-y-1">
              <div className="flex justify-between gap-2 text-sm">
                <span>{label}</span>
                <span className="font-mono">
                  {amount === null ? "Enter a formula" : dollars.format(amount)}
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded-sm bg-muted">
                <div
                  aria-hidden
                  className={"h-full " + ((amount ?? 0) < 0 ? "bg-destructive" : "bg-primary")}
                  style={{ width: (Math.abs(amount ?? 0) / scale) * 100 + "%" }}
                />
              </div>
            </div>
          ))}
        </figure>
      )}
      <p className="border-t px-3 py-2 text-xs text-muted-foreground">
        Shaded cells contain assigned data. Select a cell to see its formula. Use Fill down to copy
        the cell above.
      </p>
    </div>
  );
}
