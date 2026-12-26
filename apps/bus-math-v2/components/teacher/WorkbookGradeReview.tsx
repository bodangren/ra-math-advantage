"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import {
  a1ToCoordinates,
  coordinatesToA1,
} from "@/components/activities/spreadsheet/SpreadsheetHelpers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { SpreadsheetEvidence, WorkbookReview } from "@/lib/teacher/submission-detail";

interface Props {
  evidence: SpreadsheetEvidence;
  attemptId: string;
  review: WorkbookReview;
  onGradeSaved: (review: WorkbookReview) => void;
  onGradeSavingChange?: (saving: boolean) => void;
  onDefenseSaved?: (defense: NonNullable<WorkbookReview["defense"]>) => void;
  onReload: () => void;
}

export function WorkbookGradeReview({
  evidence,
  attemptId,
  review,
  onGradeSaved,
  onGradeSavingChange,
  onDefenseSaved,
  onReload,
}: Props) {
  const inputId = useId();
  const [totalOnly, setTotalOnly] = useState(false);
  const [showWorkbook, setShowWorkbook] = useState(false);
  const [showPassed, setShowPassed] = useState<Record<string, boolean>>({});
  const [scoreInput, setScoreInput] = useState("");
  const [feedback, setFeedback] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<WorkbookReview>();
  const [correctingRevision, setCorrectingRevision] = useState<number>();
  const [edits, setEdits] = useState<
    Record<string, { points?: string; missingEvidence?: boolean }>
  >({});
  const decision =
    review.status === "final" && (review.revision ?? 0) >= (saved?.revision ?? 0) ? review : saved;
  const correcting = correctingRevision !== undefined;
  const editing = !decision || correcting;
  const wasEditing = useRef(editing);
  const firstScore = useRef<HTMLInputElement>(null);
  const totalButton = useRef<HTMLButtonElement>(null);
  const correctButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (wasEditing.current === editing) return;
    wasEditing.current = editing;
    if (editing) (firstScore.current ?? totalButton.current)?.focus();
    else if (document.activeElement === document.body) correctButton.current?.focus();
  }, [editing]);

  const checks = new Map(evidence.validationResult?.feedback.map((check) => [check.cell, check]));
  const entries = review.rubric.map((rule) => {
    const proposed = review.preliminary?.criteria.find((item) => item.id === rule.id);
    const final = decision?.finalCriteria?.find((item) => item.id === rule.id);
    const blanks = rule.cells.filter((cell) => review.missingCells?.includes(cell));
    let conflict = "";
    if (proposed?.points === rule.points) {
      if (blanks.length) conflict = "A required cell is blank.";
      else if (rule.cells.some((cell) => checks.get(cell)?.isCorrect === false))
        conflict = "A cell failed a check.";
      else if (proposed.missingEvidence) conflict = "AI marked evidence as missing.";
    }
    const initial = decision ? final : proposed;
    const points = edits[rule.id]?.points ?? String(initial?.points ?? "");
    const missingEvidence =
      blanks.length > 0 || (edits[rule.id]?.missingEvidence ?? initial?.missingEvidence ?? false);
    const valid =
      points !== "" &&
      Number.isFinite(Number(points)) &&
      Number(points) >= 0 &&
      Number(points) <= rule.points;
    return { rule, proposed, final, blanks, points, missingEvidence, valid, conflict };
  });
  const showReminder =
    !totalOnly &&
    entries.some(({ conflict, points, rule }) => conflict && Number(points) === rule.points);
  const pitchDraft = ["slides", "backup", "reflection"].every((id) =>
    review.rubric.some((rule) => rule.id === id),
  );
  const validCriteria = entries.length > 0 && entries.every((item) => item.valid);
  const approve =
    review.preliminary &&
    (!correcting || decision?.decision === "approve") &&
    validCriteria &&
    entries.every(
      ({ proposed, points, missingEvidence }) =>
        proposed &&
        Number(points) === proposed.points &&
        missingEvidence === proposed.missingEvidence,
    );
  const action = totalOnly ? "override" : approve ? "approve" : "criteria";
  const score = Number(scoreInput);
  const validScore =
    scoreInput.trim() !== "" && Number.isFinite(score) && score >= 0 && score <= review.maxScore;
  const canSave = editing && !saving && (totalOnly ? validScore : validCriteria);
  const submittedCells = new Map<string, string | number>();
  evidence.spreadsheetData.forEach((row, r) =>
    row.forEach((cell, c) => {
      if (cell?.value !== undefined && String(cell.value).trim() !== "")
        submittedCells.set(coordinatesToA1(r, c), cell.value);
    }),
  );

  function displayAddress(address: string) {
    if (!review.sheets) return address;
    const { row, col } = a1ToCoordinates(address);
    let offset = 0;
    for (const sheet of review.sheets) {
      if (row < offset + sheet.rows) {
        return `${sheet.name}!${coordinatesToA1(row - offset, col)}`;
      }
      offset += sheet.rows;
    }
    return address;
  }

  function cellEvidence(cells: string[], label: string, cited: string[] = []) {
    const ordered = [...new Set(cells)].sort((a, b) => {
      const failed =
        Number(checks.get(b)?.isCorrect === false) - Number(checks.get(a)?.isCorrect === false);
      const left = a1ToCoordinates(a);
      const right = a1ToCoordinates(b);
      return failed || left.row - right.row || left.col - right.col;
    });
    return (
      <table className="w-full table-fixed text-left text-sm [overflow-wrap:anywhere]">
        <caption className="sr-only">{label}</caption>
        <tbody className="divide-y">
          {ordered.map((address) => {
            const { row, col } = a1ToCoordinates(address);
            const rowLabel = col > 0 ? evidence.spreadsheetData[row]?.[0]?.value : undefined;
            const check = checks.get(address);
            const value = submittedCells.get(address);
            return (
              <tr key={address} className="align-top">
                <th scope="row" className="w-1/3 py-2 pr-2 font-medium">
                  <span className="font-mono">{displayAddress(address)}</span>
                  {typeof rowLabel === "string" && !rowLabel.startsWith("=") && (
                    <span className="block font-normal">{rowLabel}</span>
                  )}
                  {cited.includes(address) && <span className="block text-xs">Cited by AI</span>}
                </th>
                <td className="py-2">
                  {value === undefined ? (
                    <p>
                      {check?.expectedValue !== undefined
                        ? `Blank. Expected ${check.expectedValue}`
                        : "Blank"}
                    </p>
                  ) : (
                    <>
                      <p className="whitespace-pre-wrap font-mono">{value}</p>
                      {check?.actualValue !== undefined && <p>Checked value {check.actualValue}</p>}
                      {check?.expectedValue !== undefined && <p>Expected {check.expectedValue}</p>}
                    </>
                  )}
                  {check && (
                    <p
                      className={
                        check.isCorrect ? "text-primary" : "font-semibold text-destructive"
                      }
                    >
                      {check.isCorrect ? "Passed" : "Failed"}
                    </p>
                  )}
                  {check?.message &&
                    check.message !==
                      `Expected "${check.expectedValue}", got "${check.actualValue}"` && (
                      <p>{check.message}</p>
                    )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    );
  }

  function criterionEvidence(rule: WorkbookReview["rubric"][number], cited: string[] = []) {
    const cells = [...new Set([...rule.cells, ...cited])];
    const label = "Cells for " + rule.description;
    const passed = new Set(
      cells.filter(
        (address) =>
          checks.get(address)?.isCorrect &&
          submittedCells.has(address) &&
          !review.missingCells?.includes(address),
      ),
    );
    // Keep up to one year of monthly results inline. Longer tables separate the passed checks.
    if (passed.size <= 12) return cellEvidence(cells, label, cited);
    const visible = cells.filter((address) => !passed.has(address));
    const citedCount = [...passed].filter((address) => cited.includes(address)).length;
    const expanded = showPassed[rule.id] === true;
    return (
      <>
        {visible.length > 0 && cellEvidence(visible, label, cited)}
        <Button
          type="button"
          variant="outline"
          className="h-auto min-h-11 max-w-full flex-wrap whitespace-normal text-left"
          aria-describedby={`${inputId}-rule-${rule.id}`}
          aria-expanded={expanded}
          onClick={() => setShowPassed((current) => ({ ...current, [rule.id]: !expanded }))}
        >
          <ChevronDown aria-hidden className={expanded ? "rotate-180" : undefined} />
          {expanded ? "Hide" : "Show"} {passed.size} passed checks
          {citedCount > 0 && <span>· AI cited {citedCount}</span>}
        </Button>
        {expanded && cellEvidence([...passed], "Passed checks for " + rule.description, cited)}
      </>
    );
  }

  function closeEditor() {
    setTotalOnly(false);
    setCorrectingRevision(undefined);
    setEdits({});
    setScoreInput("");
    setFeedback("");
    setError("");
  }

  async function save() {
    if (!canSave) return;
    onGradeSavingChange?.(true);
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/teacher/workbook-grades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attemptId,
          decision: action === "approve" ? "approve" : "override",
          expectedRevision: correctingRevision,
          studentFeedback: feedback.trim() || (decision?.studentFeedback ? "" : undefined),
          score: action === "override" ? score : undefined,
          criteria:
            action === "criteria"
              ? entries.map(({ rule, points, missingEvidence }) => ({
                  id: rule.id,
                  points: Number(points),
                  missingEvidence,
                }))
              : undefined,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success || result.review?.status !== "final") {
        throw new Error(result.error ?? "The app could not confirm this grade.");
      }
      setSaved(result.review);
      closeEditor();
      onGradeSaved(result.review);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The app could not confirm this grade.");
    } finally {
      setSaving(false);
      onGradeSavingChange?.(false);
    }
  }

  return (
    <section
      className="space-y-4"
      aria-label={`Workbook review for attempt ${evidence.attemptNumber ?? 1}`}
    >
      <div className="space-y-2">
        <h4 className="font-semibold">Submitted workbook</h4>
        <div className="space-y-1 text-sm">
          <h5 className="font-semibold">Assignment instructions</h5>
          <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">
            {review.instructions?.trim() || "This attempt has no saved instructions."}
          </p>
        </div>
        {review.preliminary && <p>Artificial intelligence (AI) proposed these scores.</p>}
        <p>
          {review.preliminary
            ? `Preliminary grade ${review.preliminary.score} / ${review.maxScore}`
            : "No preliminary grade is available."}
        </p>
        {decision && !correcting && (
          <Button
            id={`correct-${attemptId}`}
            ref={correctButton}
            variant="outline"
            onClick={() => {
              setFeedback(decision.studentFeedback ?? "");
              if (!decision.finalCriteria) setScoreInput(String(decision.score ?? ""));
              setCorrectingRevision(decision.revision ?? 0);
            }}
          >
            Correct grade
          </Button>
        )}
        <ul aria-label="Grading rubric" className="divide-y rounded-md border">
          {entries.map((entry) => {
            const {
              rule,
              proposed: criterion,
              final,
              blanks,
              points,
              missingEvidence,
              conflict,
            } = entry;
            const conflictId = conflict ? `${inputId}-conflict-${rule.id}` : undefined;
            return (
              <li key={rule.id} className="space-y-1 p-3 text-sm [overflow-wrap:anywhere]">
                <p id={`${inputId}-rule-${rule.id}`} className="font-medium">
                  {rule.description}
                </p>
                <p>
                  {criterion
                    ? `Proposed points ${criterion.points} / ${rule.points}`
                    : `Available points ${rule.points}`}
                </p>
                {conflict && (
                  <p id={conflictId} className="font-semibold text-destructive">
                    AI proposed full credit. {conflict}
                  </p>
                )}
                {criterionEvidence(rule, criterion?.cells)}
                {criterion && (
                  <>
                    <p>{criterion.explanation}</p>
                    {criterion.missingEvidence && (
                      <p className="font-semibold text-destructive">Missing evidence</p>
                    )}
                  </>
                )}
                {blanks.length > 0 && (
                  <p className="font-semibold text-destructive">
                    Blank cells {blanks.map(displayAddress).join(", ")}
                  </p>
                )}
                {final && (
                  <>
                    <p className="font-semibold">
                      Final points {final.points} / {rule.points}
                    </p>
                    {final.missingEvidence && (
                      <p className="text-destructive">
                        The teacher marked the evidence as missing.
                      </p>
                    )}
                  </>
                )}
                {editing && (
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <label className="flex items-center gap-2">
                      Points <span className="sr-only">for {rule.description}</span>
                      <Input
                        ref={rule === review.rubric[0] ? firstScore : undefined}
                        aria-describedby={conflictId}
                        type="number"
                        className="w-24 font-mono"
                        min={0}
                        max={rule.points}
                        step="any"
                        value={points}
                        disabled={saving || totalOnly}
                        onChange={(event) =>
                          setEdits({
                            ...edits,
                            [rule.id]: { ...edits[rule.id], points: event.target.value },
                          })
                        }
                      />
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={missingEvidence}
                        disabled={saving || totalOnly || blanks.length > 0}
                        onChange={(event) =>
                          setEdits({
                            ...edits,
                            [rule.id]: { ...edits[rule.id], missingEvidence: event.target.checked },
                          })
                        }
                      />
                      Mark missing evidence <span className="sr-only">for {rule.description}</span>
                    </label>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <Button
        variant="outline"
        className="h-auto whitespace-normal"
        aria-expanded={showWorkbook}
        onClick={() => setShowWorkbook(!showWorkbook)}
      >
        <ChevronDown aria-hidden className={showWorkbook ? "rotate-180" : undefined} />
        {showWorkbook ? "Hide the full workbook" : "Show the full workbook"}
      </Button>
      {showWorkbook &&
        cellEvidence(
          [
            ...submittedCells.keys(),
            ...checks.keys(),
            ...review.rubric.flatMap((rule) => rule.cells),
            ...(review.preliminary?.criteria.flatMap((item) => item.cells) ?? []),
          ],
          "Submitted cells and server checks",
        )}
      <div className="space-y-3 rounded-md border border-primary/40 p-3">
        {decision && (
          <div role="status">
            <p className="font-semibold">
              Final grade {decision.score} / {review.maxScore}
            </p>
            <p className="text-sm">
              {decision.decision === "approve"
                ? "Teacher approved the preliminary grade."
                : "Teacher entered the final grade."}
            </p>
            {decision.studentFeedback && !editing && (
              <>
                <p className="mt-2 text-sm font-medium">Grade feedback for the student</p>
                <p className="whitespace-pre-wrap text-sm [overflow-wrap:anywhere]">
                  {decision.studentFeedback}
                </p>
              </>
            )}
          </div>
        )}
        {editing && (
          <>
            <p className="font-semibold">
              {correcting ? "Correct this grade" : "Pending teacher review"}
            </p>
            <Button
              ref={totalButton}
              className="h-auto whitespace-normal"
              variant="outline"
              aria-expanded={totalOnly}
              disabled={saving}
              onClick={() => setTotalOnly(!totalOnly)}
            >
              <ChevronDown aria-hidden className={totalOnly ? "rotate-180" : undefined} />
              Enter a total only
            </Button>
            {totalOnly && (
              <div className="space-y-2">
                <p id={`${inputId}-warning`} className="text-sm">
                  A total alone removes all criterion scores and gives no skill credit.
                  {pitchDraft && (
                    <span className="block font-medium">
                      The final grade stays pending until you score the Week 12 journal separately.
                      Only the journal counts toward the final grade.
                    </span>
                  )}
                </p>
                <label className="block text-sm font-medium" htmlFor={inputId}>
                  Teacher score
                </label>
                <p id={`${inputId}-range`} className="text-xs text-muted-foreground">
                  Enter 0 to {review.maxScore} points.
                </p>
                <Input
                  id={inputId}
                  aria-describedby={`${inputId}-range ${inputId}-warning`}
                  className="mt-1 w-24 font-mono"
                  type="number"
                  min={0}
                  max={review.maxScore}
                  step="any"
                  value={scoreInput}
                  onChange={(event) => setScoreInput(event.target.value)}
                  disabled={saving}
                />
              </div>
            )}
            <div className="space-y-1 text-sm">
              <label className="block font-medium" htmlFor={`${inputId}-feedback`}>
                Grade feedback for the student
              </label>
              <p id={`${inputId}-feedback-help`} className="text-muted-foreground">
                Optional. Use up to 500 characters. The student can read this with the final grade.
              </p>
              <textarea
                id={`${inputId}-feedback`}
                aria-describedby={`${inputId}-feedback-help`}
                className="block w-full rounded-md border bg-background p-2"
                rows={3}
                maxLength={500}
                disabled={saving}
                value={feedback}
                onChange={(event) => setFeedback(event.target.value)}
              />
            </div>
            {showReminder && (
              <p
                id={`${inputId}-reminder`}
                role="status"
                className="text-sm font-semibold text-destructive"
              >
                Review the flagged evidence before you give full credit.
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <Button
                aria-describedby={showReminder ? `${inputId}-reminder` : undefined}
                disabled={!canSave}
                onClick={() => void save()}
              >
                {action === "approve" && !correcting ? "Approve" : "Save grade"}
              </Button>
              {!totalOnly && (
                <span className="text-sm" aria-live="polite">
                  {validCriteria
                    ? `Total ${entries.reduce((total, item) => total + Number(item.points), 0)} / ${review.maxScore}`
                    : "Enter a valid score for each criterion."}
                </span>
              )}
            </div>
            {correcting && (
              <Button variant="outline" disabled={saving} onClick={closeEditor}>
                Cancel correction
              </Button>
            )}
            {saving && <p role="status">Saving grade…</p>}
            {error && (
              <div>
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    closeEditor();
                    onReload();
                  }}
                >
                  Reload review
                </Button>
              </div>
            )}
          </>
        )}
      </div>
      {review.defenseRevision !== undefined && (
        <LiveDefense
          key={review.defenseRevision}
          review={review}
          attemptId={attemptId}
          onReload={onReload}
          onDefenseSaved={onDefenseSaved}
        />
      )}
    </section>
  );
}

function LiveDefense({
  review,
  attemptId,
  onReload,
  onDefenseSaved,
}: Pick<Props, "review" | "attemptId" | "onReload" | "onDefenseSaved">) {
  const [outcome, setOutcome] = useState<string>(review.defense?.outcome ?? "");
  const [feedback, setFeedback] = useState(review.defense?.feedback ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function save() {
    if (outcome !== "met" && outcome !== "revise") return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/teacher/workbook-grades/defense", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attemptId,
          expectedRevision: review.defenseRevision,
          outcome,
          feedback: feedback.trim(),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) setError(result.error ?? "Reload the review.");
      else if (onDefenseSaved) onDefenseSaved({ outcome, feedback: feedback.trim() });
      else onReload();
    } catch {
      setError("The app could not save the defense.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <fieldset
      id={`defense-${attemptId}`}
      tabIndex={-1}
      className="space-y-3 rounded-md border p-3 text-sm"
      disabled={saving}
    >
      <legend className="font-semibold">Live capstone defense</legend>
      <p>
        Record what you observed during the presentation. Check how the student traced a changed
        input and explained the risk. This decision does not change the workbook grade.
      </p>
      <label className="block">
        Observed outcome
        <select
          className="mt-1 block rounded-md border bg-background p-2"
          value={outcome}
          onChange={(event) => setOutcome(event.target.value)}
        >
          <option value="">Select an outcome</option>
          <option value="met">Meets expectations</option>
          <option value="revise">Try again</option>
        </select>
      </label>
      <label className="block">
        Defense feedback for the student
        <textarea
          className="mt-1 block w-full rounded-md border bg-background p-2"
          rows={3}
          maxLength={500}
          value={feedback}
          onChange={(event) => setFeedback(event.target.value)}
        />
      </label>
      <Button
        type="button"
        variant="outline"
        disabled={
          !outcome ||
          !feedback.trim() ||
          (outcome === review.defense?.outcome && feedback.trim() === review.defense.feedback)
        }
        onClick={() => void save()}
      >
        {review.defense ? "Save defense correction" : "Save observed defense"}
      </Button>
      {review.defense && <p role="status">The student can see the saved outcome and feedback.</p>}
      {error && (
        <div>
          <p role="alert" className="text-destructive">
            {error}
          </p>
          <Button variant="outline" onClick={onReload}>
            Reload review
          </Button>
        </div>
      )}
    </fieldset>
  );
}
