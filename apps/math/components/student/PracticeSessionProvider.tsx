"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import type { SrsSession } from "@math-platform/srs-engine/contract";
import type { ResolvedQueueItem } from "@/convex/queue/queue";
import type { PracticeSubmissionEnvelope } from "@math-platform/practice-core/contract";
import { quizOrderSeed } from "@/lib/activities/quiz-order";
import {
  LESSON_REQUEST_TIMEOUT_MS,
  submitActivity,
  submitIm3PilotActivity,
  type SubmitActivityInput,
} from "@/lib/activities/submission";
import {
  IM3_DOMAIN_RANGE_GUIDED_ACTIVITY_ID,
  IM3_DOMAIN_RANGE_GUIDED_SEED_2_ACTIVITY_ID,
  IM3_DOMAIN_RANGE_INDEPENDENT_ACTIVITY_ID,
  IM3_DOMAIN_RANGE_INDEPENDENT_SEED_2_ACTIVITY_ID,
  IM3_DOMAIN_RANGE_NODE,
  IM3_EQUATION_RATE_GUIDED_ACTIVITY_ID,
  IM3_EQUATION_RATE_INDEPENDENT_ACTIVITY_ID,
  IM3_EQUATION_RATE_NODE,
  IM3_GUIDED_PRACTICE_ACTIVITY_ID,
  IM3_GRAPH_GUIDED_SEED_2_ACTIVITY_ID,
  IM3_GRAPH_INDEPENDENT_SEED_2_ACTIVITY_ID,
  IM3_MASTERY_ADVANTAGE_ACTIVITY_ID,
  IM3_PILOT_NODE,
  IM3_PROFIT_MAXIMUM_GUIDED_ACTIVITY_ID,
  IM3_PROFIT_MAXIMUM_INDEPENDENT_ACTIVITY_ID,
  IM3_PROFIT_MAXIMUM_NODE,
  IM3_PROFIT_MODEL_GUIDED_ACTIVITY_ID,
  IM3_PROFIT_MODEL_INDEPENDENT_ACTIVITY_ID,
  IM3_PROFIT_MODEL_NODE,
  IM3_MAXIMUM_READING_GUIDED_ACTIVITY_ID,
  IM3_MAXIMUM_READING_INDEPENDENT_ACTIVITY_ID,
  IM3_MAXIMUM_READING_NODE,
  IM3_ONE_REAL_SOLUTION_GUIDED_ACTIVITY_ID,
  IM3_ONE_REAL_SOLUTION_INDEPENDENT_ACTIVITY_ID,
  IM3_ONE_REAL_SOLUTION_NODE,
  IM3_TWO_REAL_SOLUTIONS_GUIDED_ACTIVITY_ID,
  IM3_TWO_REAL_SOLUTIONS_INDEPENDENT_ACTIVITY_ID,
  IM3_TWO_REAL_SOLUTIONS_NODE,
  IM3_COMPARE_MAXIMUM_GUIDED_ACTIVITY_ID,
  IM3_COMPARE_MAXIMUM_INDEPENDENT_ACTIVITY_ID,
  IM3_COMPARE_MAXIMUM_NODE,
  IM3_SYMMETRY_GUIDED_ACTIVITY_ID,
  IM3_SYMMETRY_INDEPENDENT_ACTIVITY_ID,
  IM3_SYMMETRY_NODE,
} from "@/lib/practice/learning-evidence-pilot";
import { PracticeCardRenderer } from "./PracticeCardRenderer";
import { SubmissionFeedback, type SubmissionFeedbackProps } from "./SubmissionFeedback";
import { CompletionScreen } from "./CompletionScreen";
import { EmptyPracticeState } from "./EmptyPracticeState";

interface PracticeSessionProviderProps {
  courseKey?: string;
  session: SrsSession;
  queue: ResolvedQueueItem[];
  studentId: string;
}

interface RetrySubmission {
  submissionId?: string;
  envelope?: PracticeSubmissionEnvelope;
  score?: number;
  maxScore?: number;
  idempotencyKey: string;
}

type SubmissionAttempt =
  | { envelope: PracticeSubmissionEnvelope; retry?: never }
  | { envelope?: never; retry: RetrySubmission };

function createIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `im3-practice-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function hasAuthoritativeGrade(result: { score?: number; maxScore?: number }): boolean {
  return (
    Number.isFinite(result.score) &&
    Number.isFinite(result.maxScore) &&
    (result.maxScore ?? 0) > 0 &&
    (result.score ?? -1) >= 0 &&
    (result.score ?? Number.POSITIVE_INFINITY) <= (result.maxScore ?? 0)
  );
}

function isSelectedQuadraticCard(card: ResolvedQueueItem | undefined): boolean {
  if (!card) return false;
  return (
    (card.props.stableActivityId === IM3_GUIDED_PRACTICE_ACTIVITY_ID ||
      card.props.stableActivityId === IM3_MASTERY_ADVANTAGE_ACTIVITY_ID) &&
    card.props.masteryNodeId === IM3_PILOT_NODE &&
    card.componentKey === "graphing-explorer" &&
    card.props.srsEligible === true
  );
}

/**
 * Manages the daily practice session lifecycle with queue advancement and feedback.
 *
 * @param {PracticeSessionProviderProps} props - Practice session provider configuration.
 * @returns {JSX.Element} A practice session with card navigation and submission.
 */
export function PracticeSessionProvider({
  courseKey,
  session: initialSession,
  queue,
  studentId,
}: PracticeSessionProviderProps) {
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [feedback, setFeedback] = useState<SubmissionFeedbackProps | null>(null);
  const [blankParts, setBlankParts] = useState<PracticeSubmissionEnvelope["parts"]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState<"save" | "grade" | null>(null);
  const [retrySubmission, setRetrySubmission] = useState<RetrySubmission | null>(null);
  const [submissionKey, setSubmissionKey] = useState<string | null>(null);
  const [completionState, setCompletionState] = useState<"idle" | "saving" | "failed" | "saved">(
    "idle",
  );
  const [completedCount, setCompletedCount] = useState(initialSession.completedCards);
  const hasSubmittedRef = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const retryButton = useRef<HTMLButtonElement>(null);
  const currentCard = queue[currentCardIndex];
  const isQuiz = currentCard?.componentKey === "comprehension-quiz";
  // A saved quiz handles further practice locally. Only the queue advances the card.
  const locked = isSubmitting || (feedback !== null && !isQuiz) || retrySubmission !== null;
  const isSelectedPilot = isSelectedQuadraticCard(currentCard);
  const requiresGraphGrade =
    currentCard?.componentKey === "graphing-explorer" &&
    currentCard.props.responseVariant === undefined;

  useEffect(() => {
    if (feedback) next.current?.focus();
    else if (submissionError) retryButton.current?.focus();
  }, [feedback, submissionError]);

  useEffect(() => {
    if (currentCardIndex > 0) heading.current?.focus();
  }, [currentCardIndex]);

  const handleCompleteSession = useCallback(async () => {
    setCompletionState("saving");
    try {
      const response = await fetch("/api/practice/complete", {
        signal: AbortSignal.timeout(LESSON_REQUEST_TIMEOUT_MS),
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: initialSession.sessionId }),
      });
      if (!response.ok) throw new Error("Completion save failed");
      const saved = await response.json();
      if (saved?.success !== true || saved.sessionId !== initialSession.sessionId)
        throw new Error("Session completion was not confirmed");
      setCompletionState("saved");
    } catch (err) {
      console.error("Failed to complete session:", err);
      setCompletionState("failed");
    }
  }, [initialSession.sessionId]);

  const advanceCard = useCallback(() => {
    setCompletedCount((c) => c + 1);
    const nextIndex = currentCardIndex + 1;
    setCurrentCardIndex(nextIndex);
    if (nextIndex >= queue.length) void handleCompleteSession();
    setFeedback(null);
    setBlankParts([]);
    setSubmissionError(null);
    setRetrySubmission(null);
    setSubmissionKey(null);
    setIsSubmitting(false);
    hasSubmittedRef.current = false;
  }, [currentCardIndex, queue.length, handleCompleteSession]);

  const submitAttempt = useCallback(
    async (attempt: SubmissionAttempt) => {
      if (isSubmitting || (hasSubmittedRef.current && !attempt.retry)) return;
      setIsSubmitting(true);
      setSubmissionError(null);

      hasSubmittedRef.current = true;
      const retry = attempt.retry;
      const envelope = attempt.envelope ?? retry?.envelope;
      if (currentCard?.componentKey === "fill-in-the-blank" && attempt.envelope)
        setBlankParts(attempt.envelope.parts);
      const idempotencyKey = retry?.idempotencyKey ?? submissionKey ?? createIdempotencyKey();
      setSubmissionKey(idempotencyKey);
      const isServerOwnedPilot =
        (((currentCard?.props.stableActivityId === IM3_MASTERY_ADVANTAGE_ACTIVITY_ID ||
          currentCard?.props.stableActivityId === IM3_GUIDED_PRACTICE_ACTIVITY_ID ||
          currentCard?.props.stableActivityId === IM3_GRAPH_GUIDED_SEED_2_ACTIVITY_ID ||
          currentCard?.props.stableActivityId === IM3_GRAPH_INDEPENDENT_SEED_2_ACTIVITY_ID) &&
          currentCard.props.masteryNodeId === IM3_PILOT_NODE &&
          currentCard.componentKey === "graphing-explorer") ||
          ((currentCard?.props.stableActivityId === IM3_EQUATION_RATE_GUIDED_ACTIVITY_ID ||
            currentCard?.props.stableActivityId === IM3_EQUATION_RATE_INDEPENDENT_ACTIVITY_ID) &&
            currentCard.props.masteryNodeId === IM3_EQUATION_RATE_NODE &&
            currentCard.componentKey === "rate-of-change-calculator") ||
          ((currentCard?.props.stableActivityId === IM3_DOMAIN_RANGE_GUIDED_ACTIVITY_ID ||
            currentCard?.props.stableActivityId === IM3_DOMAIN_RANGE_GUIDED_SEED_2_ACTIVITY_ID ||
            currentCard?.props.stableActivityId === IM3_DOMAIN_RANGE_INDEPENDENT_ACTIVITY_ID ||
            currentCard?.props.stableActivityId ===
              IM3_DOMAIN_RANGE_INDEPENDENT_SEED_2_ACTIVITY_ID) &&
            currentCard.props.masteryNodeId === IM3_DOMAIN_RANGE_NODE &&
            currentCard.componentKey === "graphing-explorer") ||
          ((currentCard?.props.stableActivityId === IM3_MAXIMUM_READING_GUIDED_ACTIVITY_ID ||
            currentCard?.props.stableActivityId === IM3_MAXIMUM_READING_INDEPENDENT_ACTIVITY_ID) &&
            currentCard.props.masteryNodeId === IM3_MAXIMUM_READING_NODE &&
            currentCard.componentKey === "graphing-explorer") ||
          (currentCard?.props.stableActivityId === IM3_ONE_REAL_SOLUTION_GUIDED_ACTIVITY_ID &&
            currentCard.props.masteryNodeId === IM3_ONE_REAL_SOLUTION_NODE &&
            currentCard.componentKey === "graphing-explorer") ||
          (currentCard?.props.stableActivityId === IM3_ONE_REAL_SOLUTION_INDEPENDENT_ACTIVITY_ID &&
            currentCard.props.masteryNodeId === IM3_ONE_REAL_SOLUTION_NODE &&
            currentCard.componentKey === "graphing-explorer") ||
          ((currentCard?.props.stableActivityId === IM3_TWO_REAL_SOLUTIONS_GUIDED_ACTIVITY_ID ||
            currentCard?.props.stableActivityId ===
              IM3_TWO_REAL_SOLUTIONS_INDEPENDENT_ACTIVITY_ID) &&
            currentCard.props.masteryNodeId === IM3_TWO_REAL_SOLUTIONS_NODE &&
            currentCard.componentKey === "graphing-explorer") ||
          ((currentCard?.props.stableActivityId === IM3_SYMMETRY_GUIDED_ACTIVITY_ID ||
            currentCard?.props.stableActivityId === IM3_SYMMETRY_INDEPENDENT_ACTIVITY_ID) &&
            currentCard.props.masteryNodeId === IM3_SYMMETRY_NODE &&
            currentCard.componentKey === "graphing-explorer") ||
          ((currentCard?.props.stableActivityId === IM3_COMPARE_MAXIMUM_GUIDED_ACTIVITY_ID ||
            currentCard?.props.stableActivityId === IM3_COMPARE_MAXIMUM_INDEPENDENT_ACTIVITY_ID) &&
            currentCard.props.masteryNodeId === IM3_COMPARE_MAXIMUM_NODE &&
            currentCard.componentKey === "graphing-explorer") ||
          ((currentCard?.props.stableActivityId === IM3_PROFIT_MODEL_GUIDED_ACTIVITY_ID ||
            currentCard?.props.stableActivityId === IM3_PROFIT_MODEL_INDEPENDENT_ACTIVITY_ID) &&
            currentCard.props.masteryNodeId === IM3_PROFIT_MODEL_NODE &&
            currentCard.componentKey === "fill-in-the-blank") ||
          ((currentCard?.props.stableActivityId === IM3_PROFIT_MAXIMUM_GUIDED_ACTIVITY_ID ||
            currentCard?.props.stableActivityId === IM3_PROFIT_MAXIMUM_INDEPENDENT_ACTIVITY_ID) &&
            currentCard.props.masteryNodeId === IM3_PROFIT_MAXIMUM_NODE &&
            currentCard.componentKey === "fill-in-the-blank")) &&
        currentCard.props.srsEligible === true;

      if (isServerOwnedPilot && !retry && retrySubmission) {
        setIsSubmitting(false);
        return;
      }

      try {
        let input: SubmitActivityInput;
        if (retry?.submissionId) {
          input = {
            submissionId: retry.submissionId,
            knownScore: retry.score,
            knownMaxScore: retry.maxScore,
            idempotencyKey,
          } as SubmitActivityInput;
        } else {
          if (!envelope) {
            setIsSubmitting(false);
            hasSubmittedRef.current = false;
            return;
          }
          input = {
            activityId: envelope.activityId,
            mode: envelope.mode,
            answers: envelope.answers,
            attemptNumber: envelope.attemptNumber,
            submittedAt: envelope.submittedAt,
            status: envelope.status,
            parts: envelope.parts,
            artifact: envelope.artifact,
            interactionHistory: envelope.interactionHistory,
            analytics: envelope.analytics,
            studentFeedback: envelope.studentFeedback,
            teacherSummary: envelope.teacherSummary,
            timing: envelope.timing,
            idempotencyKey,
          };
        }
        const result = await (isServerOwnedPilot ? submitIm3PilotActivity : submitActivity)(input);

        if (!result.success) {
          setFeedback(null);
          setSubmissionError("save");
          setRetrySubmission(
            isServerOwnedPilot && result.submissionId
              ? {
                  submissionId: result.submissionId,
                  score: result.score ?? retry?.score,
                  maxScore: result.maxScore ?? retry?.maxScore,
                  idempotencyKey,
                }
              : envelope && (result.idempotencyKey ?? idempotencyKey)
                ? {
                    envelope,
                    idempotencyKey: result.idempotencyKey ?? idempotencyKey,
                  }
                : null,
          );
          setIsSubmitting(false);
          return;
        }

        const hasServerGrade = hasAuthoritativeGrade(result);
        if (hasServerGrade) {
          setFeedback({
            isCorrect: result.score === result.maxScore,
            score: result.score,
            maxScore: result.maxScore,
          });
        } else if (!isServerOwnedPilot && !requiresGraphGrade) {
          setFeedback({ isCorrect: null });
        } else {
          // Only the pilot route accepts a submission ID for a retry.
          setFeedback(null);
          setSubmissionError("grade");
          setRetrySubmission(
            isServerOwnedPilot && result.submissionId
              ? {
                  submissionId: result.submissionId,
                  score: result.score,
                  maxScore: result.maxScore,
                  idempotencyKey,
                }
              : envelope && (result.idempotencyKey ?? idempotencyKey)
                ? {
                    envelope,
                    idempotencyKey: result.idempotencyKey ?? idempotencyKey,
                  }
                : null,
          );
          setIsSubmitting(false);
          return;
        }
        setSubmissionError(null);
        setRetrySubmission(null);
      } catch (err) {
        console.error("Submission failed:", err);
        setFeedback(null);
        setSubmissionError("save");
        setRetrySubmission(retry ?? (envelope ? { envelope, idempotencyKey } : null));
        setIsSubmitting(false);
        return;
      }

      setIsSubmitting(false);
      return true;
    },
    [isSubmitting, currentCard, submissionKey, retrySubmission, requiresGraphGrade],
  );

  const handleSubmit = useCallback(
    async (envelope: PracticeSubmissionEnvelope) => {
      const saved = await submitAttempt({ envelope });
      if (!saved && (requiresGraphGrade || currentCard?.componentKey === "comprehension-quiz"))
        return "retry" as const;
      // A failed save must keep the rate problem open for a retry.
      if (!saved && currentCard?.componentKey === "rate-of-change-calculator") {
        throw new Error("The rate submission is not confirmed.");
      }
    },
    [submitAttempt, requiresGraphGrade, currentCard?.componentKey],
  );

  const handleRetry = useCallback(() => {
    if (!retrySubmission) return;
    void submitAttempt({ retry: retrySubmission });
  }, [retrySubmission, submitAttempt]);

  if (queue.length === 0) {
    return <EmptyPracticeState courseKey={courseKey} />;
  }

  const isComplete = currentCardIndex >= queue.length;

  if (isComplete && completionState !== "saved") {
    return completionState === "failed" ? (
      <div role="alert">
        We could not confirm the session save.{" "}
        <button type="button" onClick={() => void handleCompleteSession()}>
          Retry save
        </button>
      </div>
    ) : (
      <p role="status">Saving session...</p>
    );
  }
  if (isComplete) {
    return (
      <CompletionScreen
        courseKey={courseKey}
        completedCount={completedCount}
        totalCount={queue.length}
      />
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <div className="space-y-6">
        <h1 ref={heading} tabIndex={-1} className="text-2xl font-display font-bold text-foreground">
          Daily Practice
        </h1>
        <fieldset
          disabled={locked}
          className="min-w-0 disabled:pointer-events-none"
          onKeyDownCapture={locked ? (event) => event.stopPropagation() : undefined}
        >
          <PracticeCardRenderer
            key={currentCardIndex}
            queueItem={
              isQuiz
                ? {
                    ...currentCard,
                    props: {
                      ...currentCard.props,
                      quizSeed: quizOrderSeed(studentId, String(currentCard.props.activityId)),
                      quizSaved: feedback !== null,
                    },
                  }
                : currentCard.componentKey === "rate-of-change-calculator"
                  ? {
                      ...currentCard,
                      props: { ...currentCard.props, rateSaved: feedback !== null },
                    }
                  : currentCard
            }
            currentIndex={currentCardIndex}
            totalCount={queue.length}
            onSubmit={handleSubmit}
            onComplete={() => {
              if (!isSelectedPilot && !hasSubmittedRef.current) advanceCard();
            }}
          />
        </fieldset>

        {isSubmitting && <p role="status">Saving…</p>}

        {submissionError && (
          <div
            className="rounded-xl border border-destructive/30 bg-destructive/10 p-6 text-center text-destructive"
            role="alert"
            aria-live="assertive"
          >
            <p className="font-medium">
              {submissionError === "grade"
                ? "Your result is not available. Select Retry."
                : retrySubmission?.submissionId
                  ? "Your answer is saved. Select Retry to update your progress."
                  : "We could not confirm the save. Select Retry."}
            </p>
            <button
              ref={retryButton}
              type="button"
              className="mt-4 inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
              onClick={handleRetry}
              disabled={isSubmitting || retrySubmission === null}
            >
              Retry
            </button>
          </div>
        )}

        {feedback && (
          <div className="space-y-4">
            <SubmissionFeedback
              {...feedback}
              parts={blankParts}
              blanks={
                currentCard.componentKey === "fill-in-the-blank"
                  ? currentCard.props.blanks
                  : undefined
              }
              explanation={currentCard.props.explanation}
            />
            <button
              ref={next}
              type="button"
              className="w-full rounded-lg bg-primary px-4 py-3 font-medium text-primary-foreground hover:bg-primary/90"
              onClick={advanceCard}
            >
              {currentCardIndex + 1 < queue.length ? "Next question" : "Finish practice"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
