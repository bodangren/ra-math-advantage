"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { WorkbookGradeReview } from "@/components/teacher/WorkbookGradeReview";
import type { SpreadsheetEvidence, WorkbookReview } from "@/lib/teacher/submission-detail";

export function PendingWorkbookReview({
  evidence,
}: {
  evidence: SpreadsheetEvidence & { attemptId: string; review: WorkbookReview };
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [graded, setGraded] = useState(false);
  async function retry() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/teacher/workbook-grades/retry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId: evidence.attemptId }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) setError(result.error ?? "Reload the review.");
      else router.refresh();
    } catch {
      setError("The request failed. Enter a grade or try again later.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      {!graded && !evidence.review.preliminary && (
        <div className="space-y-2">
          <Button disabled={busy} variant="outline" onClick={() => void retry()}>
            {busy ? "Requesting a grade…" : "Retry preliminary grade"}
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
