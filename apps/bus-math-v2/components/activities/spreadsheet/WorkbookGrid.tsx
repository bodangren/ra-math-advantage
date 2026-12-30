"use client";

import {
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type Ref,
} from "react";
import { flushSync } from "react-dom";
import { ArrowDownToLine, LockKeyhole } from "lucide-react";
import {
  evaluateSheet,
  workbookNumberUnit,
  type WorkbookSheet,
} from "@/lib/activities/spreadsheet-validation";
import { Button } from "@/components/ui/button";
import {
  coordinatesToA1,
  emptyWorkbookCells,
  generateColumnLabels,
  type SpreadsheetData,
} from "./SpreadsheetHelpers";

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
  ["=COUNTIF(A2:A6,B1)", "Count the cells in A2 through A6 that match B1."],
  ["=SQRT(B2)", "Find the square root of B2."],
  [
    "=SUMIFS(C2:C6,A2:A6,E1,B2:B6,F1)",
    "Add amounts in column C where A matches E1 and B matches F1.",
  ],
  ["=IPMT(0.06/12,1,24,-1200)", "Find the interest in payment 1 of the loan above."],
  ["=PPMT(0.06/12,1,24,-1200)", "Find the principal in payment 1 of the same loan."],
];

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

function copyDown(value: string | number) {
  if (typeof value !== "string" || !value.startsWith("=")) return value;
  // Skip quoted text, sheet names, function names and references with a fixed row.
  return value.replace(
    /"(?:[^"]|"")*"|'(?:[^']|'')*'|\b([A-Z]+)([1-9]\d*)\b(?!\s*[!(])/gi,
    (token, column, row) => (column ? column + (Number(row) + 1) : token),
  );
}

type GridProps = {
  ref?: Ref<(sheet: number, address: string) => void>;
  data: SpreadsheetData;
  sheets?: WorkbookSheet[];
  writing?: ReadonlySet<string>;
  disabled: boolean;
  onChange: (next: SpreadsheetData) => void;
};

export function WorkbookGrid({ ref, data, sheets, writing, disabled, onChange }: GridProps) {
  const [index, setIndex] = useState(0);
  const [selected, select] = useState({ row: 0, col: 0 });
  const [editing, edit] = useState(false);
  const gridId = useId();
  const formula = useRef<HTMLInputElement>(null);
  const table = useRef<HTMLTableElement>(null);
  function focusCell(sheet: number, address: string) {
    flushSync(() => {
      select({ row: 0, col: 0 });
      setIndex(sheet);
    });
    const target =
      document.getElementById(gridId + "-write-" + address) ??
      table.current?.querySelector<HTMLElement>('[data-cell="' + address + '"]');
    target?.focus();
    target?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }
  useImperativeHandle(ref, () => focusCell);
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
  const charts =
    bars.length === 4 &&
    bars[0].label === "Chart · Profit before tax" &&
    bars[2].label === "Chart · Opening cash"
      ? [
          { title: "Profit before and after tax", values: bars.slice(0, 2) },
          { title: "Opening and closing cash", values: bars.slice(2) },
        ]
      : [{ title: "Linked totals in dollars", values: bars }];
  const offset = sheets?.slice(0, index).reduce((start, sheet) => start + sheet.rows, 0) ?? 0;
  const visible = data.slice(offset, offset + (sheets?.[index].rows ?? data.length));
  const current = visible[selected.row][selected.col]!;
  const address = coordinatesToA1(selected.row, selected.col);
  const isWriting = (r: number, c: number) => writing?.has(coordinatesToA1(offset + r, c));
  const activeWriting = isWriting(selected.row, selected.col);
  const emptyCells = disabled ? [] : emptyWorkbookCells(data, sheets);
  const next =
    emptyCells.find(
      ({ r, c }) => r > offset + selected.row || (r === offset + selected.row && c > selected.col),
    ) ?? emptyCells[0];

  const locked =
    activeWriting || disabled || !!current.readOnly || current.className === "category";
  const above = visible[selected.row - 1]?.[selected.col];
  let fillEnd = selected.row;
  if (!locked && String(current.value).startsWith("=")) {
    for (let row = selected.row + 1; row < visible.length; row++) {
      const cell = visible[row][selected.col];
      if (
        cell?.value !== "" ||
        cell.readOnly ||
        cell.className === "category" ||
        isWriting(row, selected.col)
      )
        break;
      fillEnd = row;
    }
  }
  const fillRange =
    fillEnd > selected.row
      ? coordinatesToA1(selected.row + 1, selected.col) +
        ":" +
        coordinatesToA1(fillEnd, selected.col)
      : "";

  function change(row: number, col: number, value: string | number, lastRow = row) {
    if (disabled) return;
    const next = data.slice();
    for (let r = row; r <= lastRow; r++) {
      const index = offset + r;
      if (data[index][col]?.readOnly) return;
      if (r > row) value = copyDown(value);
      next[index] = data[index].slice();
      next[index][col] = { ...data[index][col], value };
    }
    onChange(next);
  }
  function commitAmount(row: number, col: number) {
    const raw = visible[row][col]?.value;
    if (typeof raw !== "string" || !/[$＄,，%％()]/.test(raw) || raw.trimStart().startsWith("="))
      return;
    const value = calculated[offset + row][col]?.value;
    if (typeof value === "number") change(row, col, value);
  }
  function move(row: number, col: number) {
    if (!visible[row]?.[col]) return;
    table.current
      ?.querySelector<HTMLElement>('[data-cell="' + coordinatesToA1(row, col) + '"]')
      ?.focus();
  }

  function navigate(e: KeyboardEvent<HTMLElement>, row: number, col: number) {
    if (
      e.nativeEvent.isComposing ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      (e.shiftKey && e.key !== "Enter")
    )
      return;
    if (e.key === "F2") {
      e.preventDefault();
      if (isWriting(row, col))
        document.getElementById(gridId + "-write-" + coordinatesToA1(row, col))?.focus();
      else formula.current?.focus();
      return;
    }
    const target = e.currentTarget;
    // Keep the native keyboard controls for category choices and text selection.
    if (
      target instanceof HTMLSelectElement ||
      (target instanceof HTMLButtonElement && e.key === "Enter")
    )
      return;
    if (
      target instanceof HTMLInputElement &&
      !target.readOnly &&
      (e.key === "ArrowLeft" || e.key === "ArrowRight") &&
      (target.selectionStart !== target.selectionEnd ||
        target.selectionStart !== (e.key === "ArrowLeft" ? 0 : target.value.length))
    )
      return;
    const next = {
      Enter: [row + (e.shiftKey ? -1 : 1), col],
      ArrowUp: [row - 1, col],
      ArrowDown: [row + 1, col],
      ArrowLeft: [row, col - 1],
      ArrowRight: [row, col + 1],
    }[e.key];
    if (!next || !visible[next[0]]?.[next[1]]) return;
    e.preventDefault();
    move(next[0], next[1]);
  }
  return (
    <div className="@container overflow-hidden rounded-lg border bg-background">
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
          className="min-w-28 pointer-coarse:min-h-11 flex-1 rounded border px-2 py-1 font-mono text-sm focus-visible:outline-primary"
          ref={formula}
          aria-label={"Formula for " + address}
          aria-describedby={gridId + "-" + address + " " + gridId + "-help"}
          value={activeWriting ? "" : current.value}
          readOnly={locked}
          onChange={(e) => !locked && change(selected.row, selected.col, e.target.value)}
          onBlur={() => !locked && commitAmount(selected.row, selected.col)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.preventDefault();
              move(selected.row, selected.col);
            }
          }}
        />
        <Button
          size="sm"
          variant="outline"
          type="button"
          disabled={
            locked || !above || above.value === "" || isWriting(selected.row - 1, selected.col)
          }
          onClick={() => {
            if (!above || locked) return;
            change(selected.row, selected.col, copyDown(above.value));
            move(selected.row, selected.col);
          }}
        >
          <ArrowDownToLine aria-hidden size={15} />
          Fill down
        </Button>
        <Button
          size="sm"
          variant="outline"
          type="button"
          disabled={!fillRange}
          aria-describedby={fillRange ? gridId + "-range" : gridId + "-help"}
          onClick={() => {
            if (!fillRange) return;
            change(selected.row + 1, selected.col, copyDown(current.value), fillEnd);
            move(selected.row, selected.col);
          }}
        >
          Fill empty cells below
        </Button>
        {fillRange && (
          <span id={gridId + "-range"} className="font-mono text-sm">
            {fillRange}
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/40 p-2">
        {next && (
          <Button size="sm" type="button" onClick={() => focusCell(next.sheet, next.address)}>
            Next cell to complete
          </Button>
        )}
        {!disabled && (
          <span className="border-l-4 border-l-primary pl-2 text-sm">
            Edit cells with a thick left border. Cells without the border are locked.
          </span>
        )}
        <span className="text-sm text-muted-foreground">
          If a column is out of view, scroll sideways.
        </span>
      </div>
      <div className="max-h-[60vh] overflow-auto scroll-pt-9 scroll-pl-[calc(2.5rem+var(--label-width))] [--label-width:clamp(4rem,100cqi-10rem,5.5rem)] @sm:[--label-width:clamp(5.5rem,27cqi,13rem)] [--cell-width:clamp(6rem,100cqi-8.5rem,10rem)]">
        <table
          ref={table}
          aria-label={sheets?.[index].name ?? "Workbook"}
          className="w-full border-separate border-spacing-0 text-sm"
        >
          <thead className="sticky top-0 z-10 bg-muted text-muted-foreground">
            <tr>
              <th
                scope="col"
                className="sticky left-0 w-10 min-w-10 max-w-10 border-b border-r bg-muted p-1"
              >
                #
              </th>
              {generateColumnLabels(visible[0].length).map((label) => (
                <th
                  scope="col"
                  className={
                    "border-b border-r p-1 font-medium " +
                    (label === "A" ? "sticky left-10 bg-muted" : "")
                  }
                  key={label}
                >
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
                  className="sticky left-0 z-1 w-10 min-w-10 max-w-10 border-b border-r bg-muted px-2 font-normal tabular-nums text-muted-foreground"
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
                  const readOnly = disabled || !!cell.readOnly;
                  const category = cell.className === "category";
                  const invalidAmount =
                    !readOnly &&
                    !category &&
                    !isWriting(r, c) &&
                    !(active && editing) &&
                    typeof result === "string" &&
                    result === cell.value &&
                    /[0-9０-９]/.test(result) &&
                    /^[0-9０-９.,，．$＄%％()\s+＋−－-]+$/.test(result);
                  const label =
                    (cell.readOnly || (disabled && category)) &&
                    typeof result === "string" &&
                    !String(cell.value).startsWith("=");
                  const unit = workbookNumberUnit(data, offset + r, c);
                  const descriptionId = gridId + "-" + id;
                  const navigation = {
                    "data-cell": id,
                    "aria-describedby": invalidAmount
                      ? descriptionId + " " + descriptionId + "-error"
                      : descriptionId,
                    tabIndex: readOnly && (r !== 0 || c !== 0) ? -1 : 0,
                    onKeyDown: (e: KeyboardEvent<HTMLElement>) => navigate(e, r, c),
                  };
                  return (
                    <td
                      key={c}
                      className={
                        "border-b border-r p-0 " +
                        (c === 0 ? "sticky left-10 z-1 " : "") +
                        (readOnly ? "bg-muted" : "border-l-4 border-l-primary bg-background")
                      }
                    >
                      {isWriting(r, c) ? (
                        <button
                          {...navigation}
                          type="button"
                          onFocus={() => {
                            select({ row: r, col: c });
                            edit(false);
                          }}
                          onClick={() => document.getElementById(gridId + "-write-" + id)?.focus()}
                          className="block w-full min-w-(--cell-width) px-2 py-2 text-left font-medium text-primary underline underline-offset-4 focus:outline-2 focus:-outline-offset-2"
                        >
                          {readOnly ? "Read " : "Write in "}
                          {id}
                        </button>
                      ) : label ? (
                        <span
                          {...navigation}
                          onFocus={() => {
                            select({ row: r, col: c });
                            edit(false);
                          }}
                          className={
                            "block min-h-9 whitespace-normal break-words px-2 py-2 focus:outline-2 focus:-outline-offset-2 focus:outline-primary " +
                            (c === 0 ? "w-(--label-width)" : "min-w-(--cell-width) max-w-96")
                          }
                        >
                          {result || (category ? "No selection" : "")}
                        </span>
                      ) : category ? (
                        <select
                          {...navigation}
                          aria-label={id}
                          value={cell.value}
                          disabled={disabled}
                          required
                          className={
                            "w-full px-2 py-2 " +
                            (!cell.value
                              ? "bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-100"
                              : "bg-background")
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
                          {...navigation}
                          aria-label={id}
                          aria-invalid={invalidAmount || undefined}
                          readOnly={readOnly}
                          autoComplete="off"
                          spellCheck={false}
                          value={active && editing && !readOnly ? cell.value : display}
                          title={String(cell.value)}
                          className={
                            "block px-2 py-2 font-mono tabular-nums focus:outline-2 focus:-outline-offset-2 focus:outline-primary " +
                            (c === 0 ? "w-(--label-width) " : "w-full min-w-(--cell-width) ") +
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
                            if (!readOnly) event.currentTarget.select();
                          }}
                          onBlur={() => {
                            edit(false);
                            if (!readOnly) commitAmount(r, c);
                          }}
                        />
                      )}
                      {invalidAmount && (
                        <span
                          id={descriptionId + "-error"}
                          role="alert"
                          className="block max-w-48 px-2 pb-2 text-sm text-destructive"
                        >
                          Check {id}.{" "}
                          {unit === "sign"
                            ? "Enter 1 for a debit or -1 for a credit."
                            : unit === "dollars"
                              ? "Enter a dollar amount, such as $1,200.50."
                              : "Use a format such as $1,200.50 or 6%."}
                        </span>
                      )}
                      <span id={descriptionId} hidden>
                        {label ? id + ". " : ""}
                        {c > 0 && row[0]?.readOnly && row[0].value
                          ? String(row[0].value) + ". "
                          : ""}
                        {r > 0 && visible[0][c]?.readOnly && visible[0][c]?.value
                          ? String(visible[0][c]?.value) + ". "
                          : ""}
                        {readOnly ? "Read only. " : ""}
                        {category || (r > 0 && visible[0][c]?.value === "Category")
                          ? "A means Asset. L means Liability. E means Equity."
                          : ""}
                        {String(cell.value).startsWith("=") ? "Result " + display + "." : ""}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {visible.flatMap((row, r) =>
        row.map((cell, c) => {
          if (!cell || !isWriting(r, c)) return null;
          const id = coordinatesToA1(r, c);
          const promptId = gridId + "-prompt-" + id;
          const fieldId = gridId + "-write-" + id;
          return (
            <div key={id} className="space-y-2 border-t p-3">
              <label id={promptId} htmlFor={fieldId} className="block text-sm font-medium">
                {id} · {row[0]?.value}
              </label>
              <textarea
                id={fieldId}
                data-response={id}
                aria-label={id}
                aria-describedby={promptId}
                rows={6}
                className="block min-h-36 w-full rounded border bg-background p-3 leading-relaxed [field-sizing:content] [&:read-write]:border-l-4 [&:read-write]:border-l-primary read-only:bg-muted focus-visible:outline-2 focus-visible:outline-primary"
                value={cell.value}
                readOnly={disabled || cell.readOnly}
                onFocus={() => {
                  select({ row: r, col: c });
                  edit(false);
                }}
                onChange={(e) => change(r, c, e.currentTarget.value)}
              />
            </div>
          );
        }),
      )}
      {bars.length > 0 &&
        charts.map(({ title, values }) => (
          <figure key={title} aria-label={title} className="space-y-2 border-t p-4">
            <figcaption className="font-semibold">{title}</figcaption>
            {values.map(({ label, amount }) => (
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
        ))}
      <p id={gridId + "-help"} className="border-t px-3 py-2 text-xs text-muted-foreground">
        Use Tab to reach editable cells. Use the arrow keys to inspect nearby cells. Press F2 to
        edit a formula or a written response. Press Enter there to return to the cell. Use Fill down
        to copy the cell above. Select a formula. Use Fill empty cells below to copy it through the
        displayed range on this sheet. Press F2 and then Tab to reach the fill buttons.
      </p>
    </div>
  );
}
