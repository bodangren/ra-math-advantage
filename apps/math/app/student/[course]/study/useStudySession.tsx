"use client";
import { coursePath } from "@/lib/courses/paths";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import type { StudySessionRating, StudySessionResult } from "@math-platform/study-hub-core";
import type { GlossaryTerm } from "@/lib/study/types";

async function save(userId: string, record: object) {
  const response = await fetch("/api/study", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-lesson-user": userId },
    body: JSON.stringify(record),
  });
  if (!response.ok || (await response.json()).success !== true)
    throw new Error("Progress was not saved.");
}

/** Keep one attempt ID across retries, including a lost response after a successful save. */
export function useStudySession(
  activityType: "flashcards" | "srs_review" | "matching" | "speed_round",
  userId: string,
  moduleNumber: number | null = null,
) {
  const attempt = useRef<string>("");
  const [state, setState] = useState<
    "ready" | "rating" | "ratingFailed" | "saving" | "complete" | StudySessionResult
  >("ready");
  const [round, setRound] = useState(0);
  // Replaying a completed due list must not reschedule the same reviews.
  const practiceOnly = activityType === "srs_review" && round > 0;
  const onRate = useCallback(
    async (term: GlossaryTerm, rating: StudySessionRating) => {
      setState("rating");
      try {
        attempt.current ||= crypto.randomUUID();
        await save(userId, { attemptId: attempt.current, termSlug: term.slug, rating });
        setState("ready");
      } catch (error) {
        setState("ratingFailed");
        throw error;
      }
    },
    [userId],
  );
  const onComplete = useCallback(
    async (results: StudySessionResult) => {
      if (practiceOnly) {
        setState("complete");
        return;
      }
      setState("saving");
      try {
        attempt.current ||= crypto.randomUUID();
        await save(userId, {
          attemptId: attempt.current,
          activityType,
          moduleNumber: moduleNumber ?? undefined,
          // A sleeping device or a clock correction can put elapsed time outside the API range.
          results: {
            ...results,
            durationSeconds: Math.min(86400, Math.max(0, results.durationSeconds)),
          },
        });
        setState("complete");
      } catch {
        setState(results);
      }
    },
    [activityType, moduleNumber, practiceOnly, userId],
  );
  const restart = () => {
    attempt.current = "";
    setState("ready");
    setRound((n) => n + 1);
  };
  const leaveWithoutSaving = (
    <p className="mt-4 text-center">
      If you leave, you cannot retry this save.{" "}
      <Link
        href={coursePath("student", "im3", "study")}
        className="inline-block py-3 text-primary underline"
      >
        Leave without saving
      </Link>
    </p>
  );
  const status =
    state === "ready" || state === "rating" ? null : state === "ratingFailed" ? (
      leaveWithoutSaving
    ) : (
      <div className="mx-auto max-w-2xl px-4 text-center">
        <div role="status">
          {state === "saving" ? (
            "Saving progress…"
          ) : state === "complete" ? (
            practiceOnly ? (
              "Practice complete"
            ) : (
              "Progress saved"
            )
          ) : (
            <>
              Not saved.{" "}
              <button
                className="rounded border border-border px-4 py-2 font-medium"
                onClick={() => void onComplete(state)}
              >
                Retry
              </button>
            </>
          )}
        </div>
        {typeof state === "object" && leaveWithoutSaving}
        {state === "complete" && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={restart}
              className="rounded-lg bg-primary px-5 py-3 font-medium text-primary-foreground"
            >
              {activityType === "speed_round" || activityType === "matching"
                ? "Play again"
                : "Study again"}
            </button>
            <Link
              href={coursePath("student", "im3", "study")}
              className="py-3 text-primary underline"
            >
              Back to Study Hub
            </Link>
          </div>
        )}
      </div>
    );
  return {
    onRate: practiceOnly ? undefined : onRate,
    onComplete,
    status,
    round,
    practiceOnly,
    canLeave: state === "ready",
  };
}
