"use client";

import { useCallback, useRef, useState } from "react";
import type { StudySessionRating, StudySessionResult } from "@math-platform/study-hub-core";
import type { GlossaryTerm } from "@/lib/study/types";

async function save(record: object) {
  const response = await fetch("/api/study", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(record),
  });
  if (!response.ok || !(await response.json()).success) throw new Error("Progress was not saved.");
}

/** Keep one attempt ID across retries, including a lost response after a successful save. */
export function useStudySession(
  activityType: "flashcards" | "srs_review" | "matching" | "speed_round",
  moduleNumber: number | null = null,
) {
  const attempt = useRef<string>("");
  const [state, setState] = useState<"ready" | "saving" | "saved" | StudySessionResult>("ready");
  const [round, setRound] = useState(0);
  const onRate = useCallback((term: GlossaryTerm, rating: StudySessionRating) => {
    attempt.current ||= crypto.randomUUID();
    return save({ attemptId: attempt.current, termSlug: term.slug, rating });
  }, []);
  const onComplete = useCallback(
    async (results: StudySessionResult) => {
      setState("saving");
      try {
        attempt.current ||= crypto.randomUUID();
        await save({
          attemptId: attempt.current,
          activityType,
          moduleNumber: moduleNumber ?? undefined,
          results,
        });
        setState("saved");
      } catch {
        setState(results);
      }
    },
    [activityType, moduleNumber],
  );
  const restart = () => {
    attempt.current = "";
    setState("ready");
    setRound((n) => n + 1);
  };
  const status =
    state === "ready" ? null : (
      <div className="mx-auto max-w-2xl px-4 text-center" role="status">
        {state === "saving" ? (
          "Saving progress…"
        ) : state === "saved" ? (
          "Progress saved"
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
    );
  return { onRate, onComplete, status, round, restart: state === "saved" ? restart : undefined };
}
