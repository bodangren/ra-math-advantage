"use client";

import { useId, useMemo, useRef, useState, type ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { PracticeMode } from "@/lib/practice/engine/types";
import { cn } from "@/lib/utils";

import { TeachingModePanel } from "./TeachingModePanel";

type SelectionMode = "single" | "multiple";

export interface SelectionMatrixColumn {
  id: string;
  label: string;
  description?: string;
}

export interface SelectionMatrixRow {
  id: string;
  label: string;
  description?: string;
  selectionMode?: SelectionMode;
  hint?: string;
}

export interface SelectionMatrixRowFeedback {
  status: "correct" | "incorrect" | "partial";
  scoreLabel?: string;
  misconceptionTags?: string[];
  selectedLabel?: string;
  expectedLabel?: string;
  message?: string;
}

export interface SelectionMatrixReviewSummary {
  scoreLabel?: string;
  attempts?: number;
  submittedAt?: string;
  misconceptionCount?: number;
}

export interface SelectionMatrixProps {
  title: string;
  description?: string;
  rows: SelectionMatrixRow[];
  columns: SelectionMatrixColumn[];
  scenarioPanel?: ReactNode;
  mode?: PracticeMode;
  defaultValue?: Record<string, string | string[]>;
  value?: Record<string, string | string[]>;
  onValueChange?: (value: Record<string, string | string[]>) => void;
  readOnly?: boolean;
  teacherView?: boolean;
  rowFeedback?: Record<string, SelectionMatrixRowFeedback>;
  submissionSummary?: SelectionMatrixReviewSummary;
}

/**
 * Normalize a selection entry into its expected shape based on selection mode.
 *
 * @param entry - The raw selection value.
 * @param selectionMode - Whether the row allows single or multiple selections.
 * @returns A string for single mode, or an array for multiple mode.
 */
function getSelectedValues(entry: string | string[] | undefined, selectionMode: SelectionMode) {
  if (selectionMode === "multiple") {
    return Array.isArray(entry) ? entry : entry ? [entry] : [];
  }

  return typeof entry === "string" ? entry : undefined;
}

/**
 * Toggle a column selection for a row, supporting both single and multiple
 * selection modes.
 *
 * @param current - The current selections record.
 * @param row - The matrix row being toggled.
 * @param columnId - The column identifier to toggle.
 * @returns A new selections record with the toggle applied.
 */
function toggleSelectedValue(
  current: Record<string, string | string[]>,
  row: SelectionMatrixRow,
  columnId: string,
) {
  const selectionMode = row.selectionMode ?? "single";
  const existing = getSelectedValues(current[row.id], selectionMode);

  if (selectionMode === "multiple") {
    const next = new Set(existing ?? []);
    if (next.has(columnId)) {
      next.delete(columnId);
    } else {
      next.add(columnId);
    }

    return {
      ...current,
      [row.id]: Array.from(next),
    };
  }

  return {
    ...current,
    [row.id]: columnId,
  };
}

/**
 * Selection matrix for classifying rows against columns with single or
 * multiple selection, keyboard navigation, and teacher feedback.
 *
 * @param props - Title, rows, columns, mode, and feedback configuration.
 * @returns A Card containing the matrix grid with accessible radio/checkbox
 *   controls.
 */
export function SelectionMatrix({
  title,
  description,
  rows,
  columns,
  scenarioPanel,
  mode = "guided_practice",
  defaultValue,
  value,
  onValueChange,
  readOnly = false,
  teacherView = false,
  rowFeedback = {},
  submissionSummary,
}: SelectionMatrixProps) {
  const [internalValue, setInternalValue] = useState<Record<string, string | string[]>>(
    defaultValue ?? {},
  );
  const [announcement, setAnnouncement] = useState("");
  const selectedValues = value ?? internalValue;
  const cellRefs = useRef(new Map<string, HTMLButtonElement>());
  const lastInteractionRef = useRef<"keyboard" | "pointer" | "touch" | null>(null);
  const matrixId = useId();

  const rowIndexes = useMemo(() => new Map(rows.map((row, index) => [row.id, index])), [rows]);
  const columnIndexes = useMemo(
    () => new Map(columns.map((column, index) => [column.id, index])),
    [columns],
  );
  const columnLabels = useMemo(
    () => new Map(columns.map((column) => [column.id, column.label])),
    [columns],
  );
  const summaryScoreLabel =
    submissionSummary?.scoreLabel ??
    `${Object.values(rowFeedback).filter((feedback) => feedback.status === "correct").length}/${rows.length} correct`;
  const summaryMisconceptionCount =
    submissionSummary?.misconceptionCount ??
    new Set(Object.values(rowFeedback).flatMap((feedback) => feedback.misconceptionTags ?? []))
      .size;
  const teachingSteps = useMemo(
    () => [
      "Read each row label and any short hint before choosing.",
      "Compare the row to the column labels and pick the best match.",
      "Review the misconception tags to see why the choice matters.",
    ],
    [],
  );

  /**
   * Update the selection values and propagate to controlled state.
   *
   * @param nextValue - The new selections record.
   */
  const updateValue = (nextValue: Record<string, string | string[]>) => {
    if (value === undefined) {
      setInternalValue(nextValue);
    }
    onValueChange?.(nextValue);
  };

  /**
   * Move keyboard focus to an adjacent cell in the matrix.
   *
   * @param rowId - The current row identifier.
   * @param columnId - The current column identifier.
   * @param direction - The arrow key direction.
   */
  const moveFocus = (
    rowId: string,
    columnId: string,
    direction: "up" | "down" | "left" | "right",
  ) => {
    const rowIndex = rowIndexes.get(rowId);
    const columnIndex = columnIndexes.get(columnId);
    if (rowIndex === undefined || columnIndex === undefined) {
      return;
    }

    const nextRowIndex =
      direction === "up" ? rowIndex - 1 : direction === "down" ? rowIndex + 1 : rowIndex;
    const nextColumnIndex =
      direction === "left"
        ? columnIndex - 1
        : direction === "right"
          ? columnIndex + 1
          : columnIndex;
    const nextRow = rows[nextRowIndex];
    const nextColumn = columns[nextColumnIndex];
    if (!nextRow || !nextColumn) {
      return;
    }

    const nextCell = cellRefs.current.get(`${nextRow.id}:${nextColumn.id}`);
    nextCell?.focus();
  };

  /**
   * Move focus to the first cell in the next row after a single selection.
   *
   * @param rowId - The current row identifier.
   */
  const moveToFirstCellInNextRow = (rowId: string) => {
    const rowIndex = rowIndexes.get(rowId);
    const firstColumn = columns[0];
    const nextRow = rowIndex === undefined ? undefined : rows[rowIndex + 1];

    if (!firstColumn || !nextRow) {
      return;
    }

    cellRefs.current.get(`${nextRow.id}:${firstColumn.id}`)?.focus();
  };

  /**
   * Render a single cell button in the selection matrix.
   *
   * @param row - The matrix row.
   * @param column - The matrix column.
   * @returns A button element for the cell.
   */
  const renderCell = (row: SelectionMatrixRow, column: SelectionMatrixColumn) => {
    const selectionMode = row.selectionMode ?? "single";
    const rowValue = selectedValues[row.id];
    const isSelected =
      selectionMode === "multiple"
        ? Array.isArray(rowValue) && rowValue.includes(column.id)
        : rowValue === column.id;
    const feedback = rowFeedback[row.id];

    return (
      <button
        key={column.id}
        ref={(element) => {
          const key = `${row.id}:${column.id}`;
          if (element) {
            cellRefs.current.set(key, element);
          } else {
            cellRefs.current.delete(key);
          }
        }}
        type="button"
        role={selectionMode === "multiple" ? "checkbox" : "radio"}
        aria-checked={isSelected}
        aria-label={`${row.label}: ${column.label}`}
        aria-describedby={row.description ? `${matrixId}-${row.id}-description` : undefined}
        disabled={readOnly}
        onPointerDown={(event) => {
          lastInteractionRef.current = event.pointerType === "touch" ? "touch" : "pointer";
        }}
        onClick={() => {
          if (readOnly || lastInteractionRef.current === "keyboard") return;
          updateValue(toggleSelectedValue(selectedValues, row, column.id));
          setAnnouncement(`${row.label} set to ${column.label}`);
          if (selectionMode === "single" && lastInteractionRef.current !== "touch") {
            moveToFirstCellInNextRow(row.id);
          }
        }}
        onKeyDown={(event) => {
          if (readOnly) return;
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            lastInteractionRef.current = "keyboard";
            updateValue(toggleSelectedValue(selectedValues, row, column.id));
            setAnnouncement(`${row.label} set to ${column.label}`);
            if (selectionMode === "single") {
              moveToFirstCellInNextRow(row.id);
            }
            return;
          }

          if (event.key === "ArrowLeft") {
            event.preventDefault();
            lastInteractionRef.current = "keyboard";
            moveFocus(row.id, column.id, "left");
          } else if (event.key === "ArrowRight") {
            event.preventDefault();
            lastInteractionRef.current = "keyboard";
            moveFocus(row.id, column.id, "right");
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            lastInteractionRef.current = "keyboard";
            moveFocus(row.id, column.id, "up");
          } else if (event.key === "ArrowDown") {
            event.preventDefault();
            lastInteractionRef.current = "keyboard";
            moveFocus(row.id, column.id, "down");
          }
        }}
        className={cn(
          "flex min-h-11 min-w-0 w-full flex-col items-center justify-center rounded-md border px-3 py-2 text-sm transition focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
          isSelected
            ? "border-primary bg-primary/10 text-foreground"
            : "border-border bg-background hover:bg-accent/40",
          teacherView && feedback?.status === "correct" && "border-emerald-500 bg-emerald-50",
          teacherView && feedback?.status === "incorrect" && "border-destructive bg-destructive/10",
          teacherView && feedback?.status === "partial" && "border-amber-500 bg-amber-50",
        )}
      >
        <span className="sr-only">
          {selectionMode === "multiple" ? "Toggle" : "Select"} {column.label}
        </span>
        <span aria-hidden="true" className="font-medium leading-none">
          {isSelected ? "●" : "○"}
        </span>
        <span aria-hidden="true" className="text-sm font-semibold [overflow-wrap:anywhere]">
          {column.label}
        </span>
      </button>
    );
  };

  return (
    <Card className="w-full">
      <CardHeader className="space-y-4">
        <div className="space-y-1">
          <CardTitle className="text-2xl">{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </div>
        {scenarioPanel && <div className="space-y-3">{scenarioPanel}</div>}
        {mode === "teaching" && (
          <TeachingModePanel
            title="Classification walkthrough"
            summary="Guide the class from the row label to the correct column choice."
            steps={teachingSteps}
          />
        )}
        {teacherView && (
          <div className="grid gap-3 rounded-xl border bg-muted/20 p-4 sm:grid-cols-2 xl:grid-cols-4">
            <Badge variant="secondary" className="justify-start gap-2">
              Score: {summaryScoreLabel}
            </Badge>
            <Badge variant="outline" className="justify-start gap-2">
              Attempts: {submissionSummary?.attempts ?? "—"}
            </Badge>
            <Badge variant="outline" className="justify-start gap-2">
              Submitted: {submissionSummary?.submittedAt ?? "—"}
            </Badge>
            <Badge variant="secondary" className="justify-start gap-2">
              Misconceptions: {summaryMisconceptionCount}
            </Badge>
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </div>
        <div className="space-y-3">
          {rows.map((row) => {
            const feedback = rowFeedback[row.id];
            const selectedValue = selectedValues[row.id];
            const selectedLabel =
              feedback?.selectedLabel ??
              (typeof selectedValue === "string" ? columnLabels.get(selectedValue) : undefined) ??
              "Not selected";
            const expectedLabel =
              feedback?.expectedLabel ??
              (feedback?.status === "correct" ? selectedLabel : undefined);

            return (
              <div
                key={row.id}
                className={cn(
                  "rounded-xl border bg-background p-4",
                  teacherView &&
                    feedback?.status === "correct" &&
                    "border-emerald-500/50 bg-emerald-50/50",
                  teacherView &&
                    feedback?.status === "incorrect" &&
                    "border-destructive/60 bg-destructive/10",
                  teacherView &&
                    feedback?.status === "partial" &&
                    "border-amber-500/60 bg-amber-50/70",
                )}
              >
                <div className="grid gap-3 md:grid-cols-[minmax(220px,1.2fr)_minmax(0,1fr)]">
                  <div className="space-y-1">
                    <div className="font-medium [overflow-wrap:anywhere]">{row.label}</div>
                    {row.description && (
                      <div
                        id={`${matrixId}-${row.id}-description`}
                        className="text-sm text-muted-foreground"
                      >
                        {row.description}
                      </div>
                    )}
                    {row.hint && !readOnly && (
                      <div className="text-xs text-muted-foreground/80">{row.hint}</div>
                    )}
                  </div>
                  <div
                    role={row.selectionMode === "multiple" ? "group" : "radiogroup"}
                    aria-label={`${row.label} — ${title}`}
                    className="grid grid-cols-1 gap-2 sm:grid-cols-[repeat(auto-fit,minmax(min(100%,6.25rem),1fr))]"
                  >
                    {columns.map((column) => renderCell(row, column))}
                  </div>
                </div>
                {teacherView && feedback && (
                  <div className="mt-3 space-y-2 rounded-lg border bg-muted/20 p-3">
                    <p className="text-sm font-medium text-foreground">
                      Your answer: {selectedLabel}.
                      {expectedLabel ? ` Expected: ${expectedLabel}.` : ""}
                    </p>
                    {feedback.message && (
                      <p className="text-xs text-muted-foreground">{feedback.message}</p>
                    )}
                    {feedback.scoreLabel && (
                      <p className="text-xs text-muted-foreground">{feedback.scoreLabel}</p>
                    )}
                    {feedback.misconceptionTags?.length ? (
                      <div className="flex flex-wrap gap-2">
                        {feedback.misconceptionTags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    ) : null}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
