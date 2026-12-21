"use client";

import { useEffect, useId, useRef, useState } from "react";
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
  onGradeSaved: () => void;
  onReload: () => void;
}

export function WorkbookGradeReview({
  evidence,
  attemptId,
  review,
  onGradeSaved,
  onReload,
}: Props) {
  const inputId = useId();
  const [scoreInput, setScoreInput] = useState("");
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
  const correctButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (wasEditing.current === editing) return;
    wasEditing.current = editing;
    if (editing) firstScore.current?.focus();
    else if (document.activeElement === document.body) correctButton.current?.focus();
  }, [editing]);

  const entries = review.rubric.map((rule) => {
    const proposed = review.preliminary?.criteria.find((item) => item.id === rule.id);
    const final = decision?.finalCriteria?.find((item) => item.id === rule.id);
    const blanks = rule.cells.filter((cell) => review.missingCells?.includes(cell));
    const initial = decision ? final : proposed;
    const points = edits[rule.id]?.points ?? String(initial?.points ?? "");
    const missingEvidence =
      blanks.length > 0 || (edits[rule.id]?.missingEvidence ?? initial?.missingEvidence ?? false);
    const valid =
      points !== "" &&
      Number.isFinite(Number(points)) &&
      Number(points) >= 0 &&
      Number(points) <= rule.points;
    return { rule, proposed, final, blanks, points, missingEvidence, valid };
  });
  const validCriteria = entries.length > 0 && entries.every((item) => item.valid);
  const score = Number(scoreInput);
  const validScore =
    scoreInput.trim() !== "" && Number.isFinite(score) && score >= 0 && score <= review.maxScore;
  const submittedCells = new Map<string, string | number>();
  evidence.spreadsheetData.forEach((row, r) =>
    row.forEach((cell, c) => {
      if (cell?.value !== undefined && cell.value !== "")
        submittedCells.set(coordinatesToA1(r, c), cell.value);
    }),
  );
  const checks = new Map(evidence.validationResult?.feedback.map((check) => [check.cell, check]));
  const addresses = new Set([
    ...submittedCells.keys(),
    ...checks.keys(),
    ...review.rubric.flatMap((rule) => rule.cells),
  ]);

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

  function closeEditor() {
    setCorrectingRevision(undefined);
    setEdits({});
    setScoreInput("");
    setError("");
  }

  async function save(action: "approve" | "override" | "criteria") {
    if (
      saving ||
      !editing ||
      (action === "override" && !validScore) ||
      (action === "criteria" && !validCriteria)
    )
      return;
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
      onGradeSaved();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The app could not confirm this grade.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section
      className="space-y-4"
      aria-label={`Workbook review for attempt ${evidence.attemptNumber ?? 1}`}
    >
      <h4 className="font-semibold">Submitted workbook</h4>
      <div className="overflow-x-auto rounded-md border">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Submitted cells and server checks</caption>
          <thead className="bg-muted">
            <tr>
              {[
                "Cell",
                "Submitted entry",
                "Checked value",
                "Expected value",
                "Check result",
                "Row label",
              ].map((label) => (
                <th key={label} scope="col" className="p-2">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {Array.from(addresses, (address) => {
              const check = checks.get(address);
              const { row, col } = a1ToCoordinates(address);
              const rowLabel = col > 0 ? evidence.spreadsheetData[row]?.[0]?.value : undefined;
              return (
                <tr key={address}>
                  <th scope="row" className="p-2 font-mono">
                    {displayAddress(address)}
                  </th>
                  <td className="p-2 font-mono whitespace-pre-wrap">
                    {submittedCells.get(address) ?? "Blank"}
                  </td>
                  <td className="p-2 font-mono">{check?.actualValue ?? "—"}</td>
                  <td className="p-2 font-mono">{check?.expectedValue ?? "—"}</td>
                  <td className="p-2">
                    {check ? (check.isCorrect ? "Passed" : "Failed") : "—"}
                    {check?.message && <p>{check.message}</p>}
                  </td>
                  <td className="p-2">{rowLabel ?? "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="space-y-2">
        <h4 className="font-semibold">Grading rubric</h4>
        {review.preliminary && <p>Artificial intelligence (AI) proposed these scores.</p>}
        <p>
          {review.preliminary
            ? `Preliminary grade ${review.preliminary.score} / ${review.maxScore}`
            : "No preliminary grade is available."}
        </p>
        {decision && !correcting && (
          <Button
            ref={correctButton}
            variant="outline"
            onClick={() => setCorrectingRevision(decision.revision ?? 0)}
          >
            Correct grade
          </Button>
        )}
        <ul className="divide-y rounded-md border">
          {entries.map(({ rule, proposed: criterion, final, blanks, points, missingEvidence }) => {
            return (
              <li key={rule.id} className="space-y-1 p-3 text-sm">
                <p className="font-medium">{rule.description}</p>
                <p>
                  {criterion
                    ? `Proposed points ${criterion.points} / ${rule.points}`
                    : `Available points ${rule.points}`}
                </p>
                <p>Required cells {rule.cells.map(displayAddress).join(", ")}</p>
                {criterion && (
                  <>
                    <p>{criterion.explanation}</p>
                    <p>Cited cells {criterion.cells.map(displayAddress).join(", ")}</p>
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
                        type="number"
                        className="w-24 font-mono"
                        min={0}
                        max={rule.points}
                        step="any"
                        value={points}
                        disabled={saving}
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
                        disabled={saving || blanks.length > 0}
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
      {review.defenseRevision !== undefined && (
        <LiveDefense
          key={review.defenseRevision}
          review={review}
          attemptId={attemptId}
          onReload={onReload}
        />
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
          </div>
        )}
        {editing && (
          <>
            <p className="font-semibold">
              {correcting ? "Correct this grade" : "Pending teacher review"}
            </p>
            {review.preliminary && !correcting && (
              <Button
                disabled={saving || Object.keys(edits).length > 0}
                onClick={() => void save("approve")}
              >
                Approve preliminary grade
              </Button>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <Button disabled={saving || !validCriteria} onClick={() => void save("criteria")}>
                Save criterion scores
              </Button>
              <span className="text-sm" aria-live="polite">
                {validCriteria
                  ? `Total ${entries.reduce((total, item) => total + Number(item.points), 0)} / ${review.maxScore}`
                  : "Enter a valid score for each criterion."}
              </span>
            </div>
            <p className="text-sm">
              You can also save only a total. This removes any final criterion scores. A total gives
              no skill credit.
            </p>
            <div className="flex flex-wrap items-end gap-2">
              <div>
                <label className="block text-sm font-medium" htmlFor={inputId}>
                  Teacher score
                </label>
                <p id={`${inputId}-range`} className="text-xs text-muted-foreground">
                  Enter 0 to {review.maxScore} points.
                </p>
                <Input
                  ref={entries.length === 0 ? firstScore : undefined}
                  id={inputId}
                  aria-describedby={`${inputId}-range`}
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
              <Button
                variant="outline"
                disabled={saving || !validScore}
                onClick={() => void save("override")}
              >
                Save teacher grade
              </Button>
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
    </section>
  );
}

function LiveDefense({
  review,
  attemptId,
  onReload,
}: Pick<Props, "review" | "attemptId" | "onReload">) {
  const [outcome, setOutcome] = useState<string>(review.defense?.outcome ?? "");
  const [feedback, setFeedback] = useState(review.defense?.feedback ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function save() {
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
      else onReload();
    } catch {
      setError("The app could not save the defense.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <fieldset className="space-y-3 rounded-md border p-3 text-sm" disabled={saving}>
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
