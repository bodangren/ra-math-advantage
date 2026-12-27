"use client";

import { FillInTheBlank } from "@math-platform/activity-components/blanks";

export interface FillInTheBlankActivityProps {
  activityId: string;
  mode: "teaching" | "guided" | "practice";
  onSubmit?: (payload: unknown) => void | Promise<void | "retry">;
  onComplete?: () => void;
  template: string;
  blanks: Array<{
    id: string;
    correctAnswer: string;
    isMath?: boolean;
  }>;
  wordBank?: Array<{
    id: string;
    text: string;
  }>;
}

/**
 * Renders a fill-in-the-blank activity with a template, blanks, and optional word bank.
 *
 * @param {FillInTheBlankActivityProps} props - Activity configuration with template and blank definitions.
 * @returns {JSX.Element} A fill-in-the-blank activity.
 */
export function FillInTheBlankActivity({
  activityId,
  mode,
  template,
  blanks,
  wordBank,
  onSubmit,
  onComplete,
}: FillInTheBlankActivityProps) {
  return (
    <div data-testid="fill-in-the-blank">
      <FillInTheBlank
        key={activityId}
        activityId={activityId}
        mode={mode}
        template={template}
        blanks={blanks}
        wordBank={wordBank}
        guidedSupport={
          mode === "guided"
            ? { feedback: "on_check", hints: [], revealAfterAttempts: 2, keepAnswerOnReveal: true }
            : undefined
        }
        onSubmit={onSubmit}
        onComplete={onComplete}
      />
    </div>
  );
}
