"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { WorkbookGradeReview } from "@/components/teacher/WorkbookGradeReview";
import type { SpreadsheetEvidence, WorkbookReview } from "@/lib/teacher/submission-detail";

export function PendingWorkbookReview({
  evidence,
}: {
  evidence: SpreadsheetEvidence & {
    attemptId: string;
    review: WorkbookReview;
    retryAvailableAt?: number;
  };
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [graded, setGraded] = useState(false);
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
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/teacher/workbook-grades/retry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId: evidence.attemptId }),
      });
      if (response.status === 429 || response.status === 503) {
        const delay = Number(response.headers.get("Retry-After") ?? 30);
        setRetryAt(Date.now() + delay * 1000);
      }
      const result = await response.json();
      if (!response.ok || !result.success) setError(result.error ?? "Reload the review.");
      else router.refresh();
    } catch {
      setRetryAt(Date.now() + 30_000);
      setError("The request failed. Enter a grade or try again later.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      {!graded && !evidence.review.preliminary && (
        <div className="space-y-2">
          <p id={costNote} className="text-sm">
            The previous request may have incurred a charge even if no grade appeared. Another
            request may cost money. You can enter a grade manually.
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
      <WorkbookGradeReview
        attemptId={evidence.attemptId}
        evidence={evidence}
        review={evidence.review}
        onGradeSaved={() => {
          setGraded(true);
          router.refresh();
        }}
        onReload={() => router.refresh()}
      />
    </>
  );
}
