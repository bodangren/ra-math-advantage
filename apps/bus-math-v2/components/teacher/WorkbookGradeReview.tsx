"use client";

import { useId, useState } from "react";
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
  const [saved, setSaved] = useState<Pick<WorkbookReview, "status" | "score" | "decision">>();
  const decision = review.status === "final" ? review : saved;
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

  async function save(action: "approve" | "override") {
    if (saving || decision || (action === "override" && !validScore)) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/teacher/workbook-grades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attemptId,
          decision: action,
          ...(action === "override" ? { score } : {}),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success || result.review?.status !== "final") {
        throw new Error(result.error ?? "The app could not confirm this grade.");
      }
      setSaved(result.review);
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
        <ul className="divide-y rounded-md border">
          {review.rubric.map((rule) => {
            const criterion = review.preliminary?.criteria.find((item) => item.id === rule.id);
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
              </li>
            );
          })}
        </ul>
      </div>
      <div className="space-y-3 rounded-md border border-primary/40 p-3">
        {decision ? (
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
        ) : (
          <>
            <p className="font-semibold">Pending teacher review</p>
            {review.preliminary && (
              <Button disabled={saving} onClick={() => void save("approve")}>
                Approve preliminary grade
              </Button>
            )}
            <div className="flex flex-wrap items-end gap-2">
              <div>
                <label className="block text-sm font-medium" htmlFor={inputId}>
                  Teacher score
                </label>
                <p id={`${inputId}-range`} className="text-xs text-muted-foreground">
                  Enter 0 to {review.maxScore} points.
                </p>
                <Input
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
            {saving && <p role="status">Saving grade…</p>}
            {error && (
              <div>
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
                <Button variant="outline" onClick={onReload}>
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
