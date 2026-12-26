"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { WorkbookGradeReview } from "@/components/teacher/WorkbookGradeReview";
import type { SpreadsheetEvidence, WorkbookReview } from "@/lib/teacher/submission-detail";

export function PendingWorkbookReview({
  evidence,
}: {
  evidence: SpreadsheetEvidence & {
    studentName: string;
    attemptNumber: number;
    attemptId: string;
    review: WorkbookReview;
    retryAvailableAt?: number;
  };
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [graded, setGraded] = useState<WorkbookReview>();
  const confirmation = useRef<HTMLParagraphElement>(null);
  const proposal = useRef<AbortController | null>(null);
  useEffect(() => () => proposal.current?.abort(), []);
  useEffect(() => {
    confirmation.current?.focus();
  }, [graded?.revision]);
  const costNote = useId();
  const [retryAt, setRetryAt] = useState(
    () =>
      evidence.retryAvailableAt ??
      (evidence.submittedAt ? Date.parse(evidence.submittedAt) + 30_000 : 0),
  );
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!retryAt || graded || evidence.review.preliminary) return;
    const deadline = Math.min(retryAt, Date.now() + 30_000);
    let timer: ReturnType<typeof setTimeout>;
    function tick() {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSeconds(left);
      if (left > 0) timer = setTimeout(tick, 1000);
    }
    tick();
    return () => clearTimeout(timer);
  }, [retryAt, graded, evidence.review.preliminary]);

  async function retry() {
    const controller = new AbortController();
    proposal.current = controller;
    const timer = setTimeout(() => controller.abort(), 30_000);
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/teacher/workbook-grades/retry", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId: evidence.attemptId }),
      });
      if (response.status === 429 || response.status === 503) {
        const delay = Number(response.headers.get("Retry-After") ?? 30);
        setRetryAt(Date.now() + delay * 1000);
      }
      const result = await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok || !result.success) setError(result.error ?? "Reload the review.");
      else router.refresh();
    } catch {
      setRetryAt(Date.now() + 30_000);
      setError("The request failed. Enter a grade or try again later.");
    } finally {
      clearTimeout(timer);
      proposal.current = null;
      setBusy(false);
    }
  }
  return (
    <>
      {!graded && !evidence.review.preliminary && (
        <div className="space-y-2">
          <p id={costNote} className="text-sm">
            Ask for an AI grade again. This can cost money.
          </p>
          <Button
            aria-describedby={costNote}
            disabled={busy || seconds > 0}
            variant="outline"
            onClick={() => void retry()}
          >
            {busy
              ? "Requesting a grade…"
              : seconds > 0
                ? `Retry in ${seconds} ${seconds === 1 ? "second" : "seconds"}`
                : "Retry preliminary grade"}
          </Button>
          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}
        </div>
      )}
      {graded && (
        <div className="space-y-3 rounded-md border p-4">
          <p ref={confirmation} tabIndex={-1} role="status" className="font-semibold">
            Saved grade for {evidence.studentName}. Attempt {evidence.attemptNumber}. Score{" "}
            {graded.score} of {graded.maxScore}.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            {graded.defenseRevision !== undefined && (
              <a className="underline" href={`#defense-${evidence.attemptId}`}>
                Live capstone defense
              </a>
            )}
            <Button onClick={() => router.refresh()}>Next workbook</Button>
            <a className="underline" href={`#correct-${evidence.attemptId}`}>
              Review saved grade
            </a>
          </div>
        </div>
      )}
      <WorkbookGradeReview
        attemptId={evidence.attemptId}
        evidence={evidence}
        review={graded ?? evidence.review}
        onGradeSaved={(review) => {
          proposal.current?.abort();
          // The grade response omits the separate capstone defense revision.
          setGraded((previous) => ({
            ...review,
            defense: previous?.defense ?? review.defense,
            defenseRevision: previous?.defenseRevision ?? evidence.review.defenseRevision,
          }));
        }}
        onDefenseSaved={
          graded
            ? (defense) => {
                setGraded((previous) => ({
                  ...(previous ?? graded),
                  defense,
                  defenseRevision: (graded.defenseRevision ?? 0) + 1,
                }));
              }
            : undefined
        }
        onReload={() => router.refresh()}
      />
    </>
  );
}
