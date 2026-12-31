"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRetest } from "@/hooks/useRetest";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { workbookEntryError } from "@/lib/activities/spreadsheet-practice";
import { validateSpreadsheetData } from "@/lib/activities/spreadsheet-validation";
import type { SpreadsheetEvaluatorActivity } from "./SpreadsheetEvaluator";
import { emptyWorkbookCells, writingCells, type SpreadsheetData } from "./SpreadsheetHelpers";
import { WorkbookGrid } from "./WorkbookGrid";

type Review = {
  status: "pending" | "final";
  score?: number;
  maxScore: number;
  studentFeedback?: string;
  marks?: { description: string; points: number; maxPoints: number; missingEvidence: boolean }[];
  defense?: { outcome: "met" | "revise"; feedback: string };
};
type HistoryEntry = { attemptNumber: number; spreadsheetData: SpreadsheetData; review: Review };
type Props = {
  studentId?: string;
  activity: Pick<SpreadsheetEvaluatorActivity, "id" | "displayName"> & {
    props: Pick<
      SpreadsheetEvaluatorActivity["props"],
      "instructions" | "initialData" | "sheets" | "gradingGuide"
    > & { templateId?: string; targetCells?: { cell: string }[] };
  };
  onComplete?: () => void | Promise<void>;
  onRestored?: (id: string) => void;
  onCheck?: (work: { spreadsheetData: SpreadsheetData }) => Promise<void>;
};

export function ReviewedWorkbook({ studentId, activity, onComplete, onCheck, onRestored }: Props) {
  const { instructions, initialData, sheets, targetCells, gradingGuide } = activity.props;
  const writing = useMemo(() => writingCells(initialData, targetCells), [initialData, targetCells]);
  const steps = useMemo(
    () =>
      Array.from(
        new Intl.Segmenter("en", { granularity: "sentence" }).segment(instructions),
        (item) => item.segment.trim(),
      ),
    [instructions],
  );
  const studentHeaders = useMemo(
    () => (studentId ? { "X-Activity-Student": studentId } : undefined),
    [studentId],
  );
  const base = "/api/activities/spreadsheet/" + encodeURIComponent(activity.id);
  const [data, setData] = useState<SpreadsheetData>();
  const [scenario, setScenario] = useState<SpreadsheetData>();
  const [attempt, setAttempt] = useState(0);
  const [retest, setRetest] = useState<"open" | "started">();
  const retestOpen = retest === "open";
  const [limit, setLimit] = useState(3);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [view, setView] = useState("");
  const previous = history.find((item) => String(item.attemptNumber) === view);
  const [review, setReview] = useState<Review>();
  const [conflict, setConflict] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const status = useRef<HTMLSpanElement>(null);
  const focusCell = useRef<(sheet: number, address: string) => void>(null);
  const [reload, setReload] = useState({ attempt: 0 });
  const key = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const revision = useRef(0);
  const dirty = useRef<SpreadsheetData | null>(null);
  const saving = useRef<Promise<void | "conflict">>(Promise.resolve());

  useEffect(() => {
    let live = true;
    async function load() {
      try {
        const result = await fetch(base + "/submit", {
          cache: "no-store",
          headers: studentHeaders,
          signal: AbortSignal.timeout(20_000),
        });
        if (!result.ok && result.status !== 404) throw new Error();
        const saved = result.ok ? await result.json() : {};
        if (!live) return;
        // A missing or older response cannot replace an attempt already on screen.
        if ((saved.attempts ?? 0) < reload.attempt) throw new Error();
        revision.current = saved.draftRevision ?? 0;
        setData(saved.draftData ?? saved.spreadsheetData ?? initialData);
        setHistory(saved.attemptHistory ?? []);
        setAttempt(saved.attempts ?? 0);
        if (saved.attempts > 0) onRestored?.(activity.id);
        setLimit(saved.maxAttempts ?? 3);
        setRetest(saved.retestOpen ? "open" : undefined);
        setReview(saved.draftData ? undefined : saved.review);
        setMessage(saved.draftData ? "Draft restored" : "");
        setError("");
      } catch {
        if (live) setError("Could not load your workbook. Try again.");
      } finally {
        if (live) setBusy(false);
      }
    }
    void load();
    return () => {
      live = false;
    };
  }, [base, initialData, reload, activity.id, onRestored, studentHeaders]);

  const unitTest = /^unit-[1-8]-lesson-11-(application-evidence|model-proof)$/.test(
    activity.props.templateId ?? "",
  );
  useRetest<{ maxAttempts: number; attemptHistory: HistoryEntry[]; review: Review }>(
    base + "/submit",
    studentId,
    unitTest && !busy && !retest ? attempt : 0,
    (saved) => {
      setRetest("open");
      setLimit(saved.maxAttempts);
      setHistory(saved.attemptHistory);
      if (review) setReview(saved.review);
    },
  );

  function reloadWorkbook() {
    setBusy(true);
    setError("");
    setReload({ attempt });
  }

  function save() {
    clearTimeout(timer.current);
    const draftData = dirty.current;
    const draftRevision = revision.current;
    if (!draftData) return;
    setMessage("Saving draft…");
    saving.current = saving.current.then(async (previousSave) => {
      if (previousSave === "conflict") return previousSave;
      if (draftData !== dirty.current) return;
      try {
        const result = await fetch(base + "/draft", {
          method: "POST",
          keepalive: true,
          headers: { ...studentHeaders, "Content-Type": "application/json" },
          body: JSON.stringify({ draftData, draftRevision, attemptNumber: attempt }),
        });
        if (result.status === 409) {
          clearTimeout(timer.current);
          dirty.current = null;
          setScenario(undefined);
          setView("");
          setConflict(true);
          setMessage("");
          setError(
            "A different draft or submission is on file. Note your changes. Reload to see the saved workbook.",
          );
          return "conflict" as const;
        }
        if (!result.ok) throw new Error();
        if (draftData === dirty.current) {
          dirty.current = null;
          setMessage("Draft saved");
          setError("");
        }
      } catch {
        if (draftData === dirty.current) {
          setMessage("");
          setError(
            "Could not save the draft. Keep this page open. Select Save draft to try again.",
          );
        }
      }
    });
  }
  // Send the last edit when the student navigates away before the delay ends.
  useEffect(() => {
    function flush() {
      clearTimeout(timer.current);
      if (!dirty.current) return;
      void fetch(base + "/draft", {
        method: "POST",
        keepalive: true,
        headers: { ...studentHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({
          draftData: dirty.current,
          draftRevision: revision.current,
          attemptNumber: attempt,
        }),
      }).catch(() => {});
    }
    // A pagehide save is too late after the session cookie has been cleared.
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty.current) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("beforeunload", warn);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [base, attempt, studentHeaders]);

  function change(next: SpreadsheetData) {
    key.current = null;
    revision.current++;
    dirty.current = next;
    setData(next);
    setError("");
    setMessage("Unsaved changes");
    clearTimeout(timer.current);
    timer.current = setTimeout(save, 900);
  }

  async function submit() {
    if (busy || !data) return;
    if (
      data.some((row) =>
        row.some(
          (cell) => cell?.className === "category" && !["A", "L", "E"].includes(String(cell.value)),
        ),
      )
    ) {
      setError("Choose a category for every highlighted account.");
      return;
    }
    const entryError = onCheck ? null : workbookEntryError(data, initialData);
    if (entryError) {
      setError(entryError);
      return;
    }
    const check = validateSpreadsheetData(data, sheets);
    if (!check.isValid) {
      setError(check.error ?? "Check your formulas.");
      if (check.invalidCell)
        focusCell.current?.(check.invalidCell.sheet, check.invalidCell.address);
      return;
    }
    if (!onCheck && !key.current) {
      const empty = emptyWorkbookCells(data, sheets);
      if (empty.length) {
        const missing = empty.map(({ sheet, address }) =>
          sheets?.[sheet] ? `${sheets[sheet].name}!${address}` : address,
        );
        if (
          !window.confirm(
            `Submit with ${empty.length} empty ${empty.length === 1 ? "cell" : "cells"}?\nAttempt ${attempt + 1} of ${limit}.\n${missing.join(", ")}`,
          )
        ) {
          focusCell.current?.(empty[0].sheet, empty[0].address);
          return;
        }
      }
    }
    setBusy(true);
    setError("");
    clearTimeout(timer.current);
    if (onCheck) {
      save();
      try {
        if ((await saving.current) === "conflict") return;
        await onCheck({ spreadsheetData: data });
      } finally {
        setBusy(false);
      }
      return;
    }
    key.current ??= crypto.randomUUID();
    try {
      if ((await saving.current) === "conflict") {
        setBusy(false);
        return;
      }
      const response = await fetch(base + "/submit", {
        method: "POST",
        headers: {
          ...studentHeaders,
          "Content-Type": "application/json",
          "Idempotency-Key": key.current,
        },
        body: JSON.stringify({ spreadsheetData: data, attemptNumber: attempt }),
      });
      if (response.status === 422) {
        const problem = await response.json();
        setError(problem.error);
        setBusy(false);
        return;
      }
      if (response.status === 409) {
        setError("Another tab submitted this workbook. Reload to check the latest attempt.");
        setBusy(false);
        return;
      }
      const result = await response.json();
      if (!response.ok || !result.success || !result.review) throw new Error();
      dirty.current = null;
      key.current = null;
      setMessage("");
      setError("");
      setHistory((items) => [
        ...items,
        { attemptNumber: result.attemptNumber, spreadsheetData: data, review: result.review },
      ]);
      setRetest(undefined);
      setAttempt(result.attemptNumber);
      flushSync(() => setReview(result.review));
      status.current?.focus();
    } catch {
      setError("Could not confirm submission. Submit the same workbook again to retry.");
      setBusy(false);
      return;
    }
    setBusy(false);
    try {
      await onComplete?.();
    } catch {
      setError("Workbook submitted. Reload the lesson to update your progress.");
    }
  }

  if (!data || !initialData)
    return error ? (
      <div role="alert">
        {error}{" "}
        <Button onClick={reloadWorkbook} disabled={busy}>
          Retry
        </Button>
      </div>
    ) : (
      <p role="status">Loading workbook…</p>
    );
  const visible = previous?.spreadsheetData ?? data;
  const grade = previous?.review ?? review;
  const pitchDraft = activity.props.templateId === "capstone-week-12-project-evidence";
  const startButton = (
    <Button
      variant="outline"
      disabled={busy || conflict}
      onClick={(event) => {
        if (
          retestOpen &&
          !review &&
          !window.confirm(
            "Replace your current draft with a blank workbook? Earlier submissions will stay in your history.",
          )
        )
          return;
        const workbook = event.currentTarget.closest("section");
        // Enable the cells before moving focus off the button that becomes Submit.
        flushSync(() => {
          if (retestOpen) {
            setRetest("started");
            change(initialData);
          }
          setReview(undefined);
        });
        const target =
          workbook?.querySelector<HTMLElement>(
            "input[data-cell]:not([readonly]), select[data-cell]:enabled, textarea[data-response]:not([readonly])",
          ) ?? workbook?.querySelector<HTMLElement>('button[aria-pressed="true"], [data-cell]');
        target?.focus();
      }}
    >
      {retestOpen ? "Start workbook retest" : "Revise workbook"}
    </Button>
  );
  return (
    <section className="space-y-3" aria-label={activity.displayName}>
      {steps.length > 2 ? (
        <ol
          aria-label="Workbook instructions"
          className="list-decimal space-y-1 pl-6 text-sm leading-relaxed"
        >
          {steps.map((step, index) => (
            <li key={index}>{step}</li>
          ))}
        </ol>
      ) : (
        <p className="text-sm leading-relaxed">{instructions}</p>
      )}
      {history.length > 0 && (
        <label className="flex flex-wrap items-center gap-2 text-sm">
          Saved submissions
          <select
            className="rounded border bg-background p-1"
            aria-label="Saved submissions"
            disabled={busy || conflict || !!scenario}
            value={view}
            onChange={(e) => setView(e.target.value)}
          >
            <option value="">{review ? "Latest submission" : "Current draft"}</option>
            {history.map((item) => (
              <option key={item.attemptNumber} value={item.attemptNumber}>
                Attempt {item.attemptNumber} ·{" "}
                {item.review?.status === "final" ? "Graded" : "Pending"}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {scenario
            ? "Test values are temporary. Restore the workbook to resume your work."
            : "Test a different value without changing your work."}
        </p>
        <Button
          type="button"
          variant="outline"
          disabled={busy || conflict}
          onClick={() =>
            setScenario(
              scenario
                ? undefined
                : visible.map((row) =>
                    row.map(
                      (cell) =>
                        cell && {
                          ...cell,
                          readOnly: !(cell.readOnly && typeof cell.value === "number"),
                        },
                    ),
                  ),
            )
          }
        >
          {scenario ? "Restore workbook" : "Test a change"}
        </Button>
      </div>
      <div className="max-sm:-mx-4">
        <WorkbookGrid
          ref={focusCell}
          writing={writing}
          data={scenario ?? visible}
          sheets={sheets}
          onChange={scenario ? setScenario : change}
          disabled={conflict || (!scenario && (busy || !!review || !!previous))}
        />
      </div>
      {pitchDraft && (
        <p className="text-sm">
          The 10 draft points give feedback only. Only the 1-point journal counts toward your
          capstone grade.
          {grade?.status === "final" &&
            !grade.marks?.length &&
            " Your teacher must score the journal separately."}
        </p>
      )}
      {grade?.status === "final" && (
        <section aria-label="Teacher feedback" className="space-y-2 rounded-md border p-3 text-sm">
          <h4 className="font-semibold">Teacher feedback</h4>
          {grade.studentFeedback && (
            <p className="whitespace-pre-wrap break-words">{grade.studentFeedback}</p>
          )}
          {grade.marks?.length ? (
            <ul className="divide-y">
              {grade.marks.map(({ description, points, maxPoints, missingEvidence }) => (
                <li key={description} className="flex flex-wrap justify-between gap-2 py-2">
                  <span>{description}</span>
                  {missingEvidence && <strong>Evidence missing</strong>}
                  <span className="font-medium tabular-nums">
                    {points} / {maxPoints} {maxPoints === 1 ? "point" : "points"}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p>Your teacher recorded a total score only.</p>
          )}
        </section>
      )}
      {!!gradingGuide?.length && !grade?.marks?.length && (
        <section aria-label="Grading criteria" className="rounded-md border p-3 text-sm">
          <h4 className="font-semibold">Grading criteria</h4>
          <ul className="divide-y">
            {gradingGuide.map(({ description, points }) => (
              <li key={description} className="flex flex-wrap justify-between gap-2 py-2">
                <span>{description}</span>
                <span className="font-medium tabular-nums">
                  {points} {points === 1 ? "point" : "points"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {grade?.defense && (
        <div className="space-y-1 rounded-md border p-3 text-sm">
          <h4 className="font-semibold">
            Live defense · {grade.defense.outcome === "met" ? "Meets expectations" : "Try again"}
          </h4>
          <p className="whitespace-pre-wrap break-words">{grade.defense.feedback}</p>
        </div>
      )}
      {retestOpen && (
        <p role="status">
          Your teacher opened a workbook retest. Start with a blank workbook.
          {!review && " You can also continue your current draft. Submitting it uses the retest."}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <span ref={status} role="status" tabIndex={-1} className="mr-auto text-sm font-medium">
          {grade
            ? grade.status === "pending"
              ? "Waiting for teacher review · Attempt " + (previous?.attemptNumber ?? attempt)
              : (pitchDraft ? "Workbook total · " : "Teacher grade · ") +
                grade.score +
                " / " +
                grade.maxScore
            : message}
        </span>
        {!scenario &&
          !previous &&
          (review ? (
            <>
              {review.status === "pending" && (
                <Button variant="outline" onClick={reloadWorkbook} disabled={busy}>
                  {busy ? "Checking review…" : "Check review"}
                </Button>
              )}
              {attempt < limit ? (
                startButton
              ) : (
                <p className="text-sm">
                  Attempts used · {attempt} of {limit}. No attempts remain. Ask your teacher how to
                  correct your work.
                </p>
              )}
            </>
          ) : (
            <>
              {retestOpen && startButton}
              <Button variant="outline" disabled={busy || conflict} onClick={save}>
                Save draft
              </Button>
              {!onCheck && (
                <span className="text-sm font-medium">
                  Attempt {attempt + 1} of {limit}
                </span>
              )}
              <Button disabled={busy || conflict} onClick={submit}>
                {busy ? "Submitting…" : onCheck ? "Check my work" : "Submit for review"}
              </Button>
            </>
          ))}
      </div>
    </section>
  );
}
