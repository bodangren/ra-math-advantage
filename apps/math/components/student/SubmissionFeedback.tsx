"use client";

import { outcomeText } from "@/lib/practice/outcome";
import type { PracticeSubmissionEnvelope } from "@math-platform/practice-core/contract";

export interface SubmissionFeedbackProps {
  isCorrect: boolean | null;
  score?: number;
  maxScore?: number;
  blanks?: unknown;
  parts?: PracticeSubmissionEnvelope["parts"];
  explanation?: unknown;
}

/**
 * Shows the saved result and any supplied corrections.
 *
 * @param {SubmissionFeedbackProps} props - Submission feedback configuration.
 * @returns {JSX.Element} A styled feedback banner.
 */
export function SubmissionFeedback({
  isCorrect,
  score,
  maxScore,
  blanks,
  parts,
  explanation,
}: SubmissionFeedbackProps) {
  const answers =
    isCorrect === false && Array.isArray(blanks)
      ? blanks.map((blank, i) => {
          if (typeof blank?.correctAnswer !== "string" || !blank.correctAnswer.trim()) return null;
          const answer = parts?.find((part) => part.partId === blank.id)?.rawAnswer;
          return (
            <li key={i} className="flex flex-wrap justify-center gap-x-4 break-words">
              <span className="font-medium">Blank {i + 1}</span>
              {typeof answer === "string" && <span>Your answer {answer}</span>}
              <span>Correct answer {blank.correctAnswer}</span>
            </li>
          );
        })
      : [];
  return (
    <div
      className={`rounded-xl border p-4 text-center ${
        isCorrect === null
          ? "border-border bg-card text-foreground"
          : isCorrect
            ? "border-green-200 bg-green-50 text-green-800"
            : "border-amber-200 bg-amber-50 text-amber-800"
      }`}
      data-testid="submission-feedback"
      role="status"
      aria-live="polite"
    >
      <p className="text-lg font-medium">
        {isCorrect === null
          ? "Answer saved."
          : score !== undefined && maxScore !== undefined
            ? outcomeText(score, maxScore)
            : outcomeText(Number(isCorrect), 1)}
      </p>
      {answers.some(Boolean) && <ul className="mt-3 space-y-1">{answers}</ul>}
      {isCorrect === false && typeof explanation === "string" && explanation.trim() && (
        <p className="mt-2">{explanation}</p>
      )}
    </div>
  );
}
