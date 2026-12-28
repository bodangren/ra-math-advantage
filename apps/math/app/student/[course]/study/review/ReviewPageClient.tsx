"use client";
import { coursePath } from "@/lib/courses/paths";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ReviewSession } from "@/components/student/ReviewSession";
import type { GlossaryTerm } from "@/lib/study/types";
import { getGlossaryTermBySlug } from "@/lib/study/glossary";
import { useStudySession } from "../useStudySession";

async function loadReviews(userId: string, signal: AbortSignal) {
  const response = await fetch("/api/study", {
    signal,
    cache: "no-store",
    headers: { "x-lesson-user": userId },
  });
  if (!response.ok) throw new Error("Unavailable");
  const slugs: unknown = await response.json();
  if (!Array.isArray(slugs)) throw new Error("Invalid review list");
  return slugs.map((slug) => {
    const term = typeof slug === "string" && getGlossaryTermBySlug(slug);
    if (!term) throw new Error("Unknown term");
    return term;
  });
}

export function ReviewPageClient({ userId }: { userId: string }) {
  const [reviews, setReviews] = useState<GlossaryTerm[] | "loading" | "failed">("loading");
  const [showPlayer, setShowPlayer] = useState(false);
  const [request, setRequest] = useState(0);
  const { onComplete, onRate, status, round, practiceOnly, canLeave } = useStudySession(
    "srs_review",
    userId,
  );
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    void loadReviews(userId, signal)
      .then((terms) => {
        if (!signal.aborted) setReviews(terms);
      })
      .catch(() => {
        if (!signal.aborted) setReviews("failed");
      });
    return () => controller.abort();
  }, [request, userId]);
  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8">
      {canLeave && (
        <Link
          href={coursePath("student", "im3", "study")}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Back to Study Hub
        </Link>
      )}
      {showPlayer && Array.isArray(reviews) ? (
        <>
          <ReviewSession
            key={round}
            terms={reviews}
            onRate={onRate}
            onComplete={onComplete}
            practiceOnly={practiceOnly}
          />
          {status}
        </>
      ) : (
        <>
          <h1 className="text-3xl font-display font-bold text-foreground">
            Review scheduled terms
          </h1>
          {reviews === "loading" ? (
            <p role="status">Loading reviews…</p>
          ) : reviews === "failed" ? (
            <div role="alert">
              <p>We could not load your reviews.</p>
              <button
                className="mt-4 rounded-lg border border-border px-4 py-2"
                onClick={() => {
                  setReviews("loading");
                  setRequest((n) => n + 1);
                }}
              >
                Retry
              </button>
            </div>
          ) : reviews.length === 0 ? (
            <div className="rounded-xl border border-border bg-card p-6">
              <p>No terms are due for review now.</p>
              <p className="mt-2">
                <Link className="underline" href={coursePath("student", "im3", "study/flashcards")}>
                  Open Flashcards
                </Link>{" "}
                and rate a term to schedule a review.
              </p>
            </div>
          ) : (
            <button
              onClick={() => setShowPlayer(true)}
              className="w-full rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Start Review ({reviews.length} {reviews.length === 1 ? "card" : "cards"})
            </button>
          )}
        </>
      )}
    </div>
  );
}
