"use client";

import { BaseReviewSession, type StudySessionRating } from "@math-platform/study-hub-core";
import type { GlossaryTerm } from "@/lib/study/types";

interface ReviewSessionProps {
  terms: GlossaryTerm[];
  practiceOnly?: boolean;
  onRate?: (term: GlossaryTerm, rating: StudySessionRating) => Promise<void>;
  onComplete: (results: {
    itemsSeen: number;
    itemsCorrect: number;
    itemsIncorrect: number;
    durationSeconds: number;
  }) => void;
}

/**
 * Renders an SRS review session with progress tracking and due-today messaging.
 *
 * @param {ReviewSessionProps} props - Review session configuration.
 * @returns {JSX.Element} A review session.
 */
export function ReviewSession({ terms, onRate, onComplete, practiceOnly }: ReviewSessionProps) {
  const renderHeader = (currentIndex: number, total: number) => (
    <div className="flex items-center justify-between" data-testid="review-header">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">SRS Review</h1>
        <p className="text-sm text-muted-foreground">
          {practiceOnly
            ? "Practice only. These ratings will not change your review schedule."
            : "Review terms due today"}
        </p>
      </div>
      <span className="text-sm text-muted-foreground font-mono-num">
        {currentIndex} / {total}
      </span>
    </div>
  );

  return (
    <BaseReviewSession
      terms={terms}
      renderHeader={renderHeader}
      noTermsTitle="No terms due"
      noTermsMessage="No terms are due for review now."
      onRate={onRate}
      onComplete={onComplete}
    />
  );
}
