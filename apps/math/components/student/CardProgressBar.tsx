"use client";

export interface CardProgressBarProps {
  currentIndex: number;
  totalCount: number;
}

/**
 * Renders an accessible progress bar showing current card position in a practice session.
 *
 * @param {CardProgressBarProps} props - Progress bar configuration.
 * @returns {JSX.Element} A styled progress bar.
 */
export function CardProgressBar({ currentIndex, totalCount }: CardProgressBarProps) {
  const currentCard = currentIndex + 1;
  const percentage = totalCount > 0 ? (currentCard / totalCount) * 100 : 0;

  return (
    <div className="space-y-2">
      <div
        className="h-2 w-full rounded-full bg-muted overflow-hidden"
        data-testid="card-progress-bar"
        role="progressbar"
        aria-valuenow={currentCard}
        aria-valuemin={1}
        aria-valuemax={totalCount}
        aria-label={`Question ${currentCard} of ${totalCount}`}
      >
        <div
          className="h-full bg-primary transition-all duration-300 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <p
        className="text-sm text-muted-foreground font-mono-num"
        data-testid="card-progress-counter"
      >
        Question {currentCard} of {totalCount}
      </p>
    </div>
  );
}
