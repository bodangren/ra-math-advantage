"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { CheckCircle2, RefreshCw, XCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { QuizReview } from "@/lib/assessments/scoring";
import {
  isCorrectAnswer,
  isPercentageQuestion,
  parseQuizNumber,
} from "@/lib/assessments/numeric-answer";
import { type ComprehensionQuizActivityProps } from "@/types/activities";
import { type Activity } from "@/lib/schemas/validators";
import {
  buildPracticeSubmissionEnvelope,
  buildPracticeSubmissionParts,
  type PracticeSubmissionCallbackPayload,
} from "@math-platform/practice-core/contract";

export type ComprehensionCheckActivity = Omit<Activity, "componentKey" | "props"> & {
  componentKey: "comprehension-quiz";
  quizReview?: QuizReview;
  props: ComprehensionQuizActivityProps;
};

export const COMPREHENSION_CHECK_SUPPORTED_MODES = [
  "guided_practice",
  "independent_practice",
  "assessment",
] as const;
const COMPREHENSION_CHECK_DEFAULT_MODE = "assessment" as const;

interface ComprehensionCheckProps {
  activity: ComprehensionCheckActivity;
  onSubmit?: (payload: PracticeSubmissionCallbackPayload) => void;
}

type Question = ComprehensionQuizActivityProps["questions"][number];

type ShuffledQuestion = Question & { options: string[] };

function isNumeric(question: Question) {
  return (
    question.type === "numeric-entry" ||
    question.type === "equation-solver" ||
    (question.type === "short-answer" && typeof question.correctAnswer === "number")
  );
}

/**
 * Compute a stable unsigned 32-bit hash of a string value.
 *
 * @param value - The string to hash.
 * @returns A non-negative integer hash.
 */
function stableHash(value: string) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash;
}

/**
 * Sort multiple-choice options in a deterministic order based on a question
 * identifier hash.
 *
 * @param questionId - The question identifier used as a seed.
 * @param options - The options to sort.
 * @returns A new array of options in deterministic order.
 */
function sortOptionsDeterministically(questionId: string, options: string[]) {
  return [...options]
    .map((option, index) => ({
      option,
      index,
      weight: stableHash(`${questionId}:${option}`),
    }))
    .sort((a, b) => {
      if (a.weight !== b.weight) {
        return a.weight - b.weight;
      }
      return a.index - b.index;
    })
    .map((entry) => entry.option);
}

/** Both quiz types mount again when the server returns a saved review. */
export function useQuizAttempt({
  props,
  quizReview,
}: {
  props: ComprehensionQuizActivityProps;
  quizReview?: QuizReview;
}) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>(
    quizReview?.answers ?? {},
  );
  const [submitted, setSubmitted] = useState(Boolean(quizReview));
  const [attemptNumber, setAttemptNumber] = useState(quizReview?.attempts ?? 1);
  const [startedRetest, setStartedRetest] = useState(false);
  const maxAttempts = quizReview?.maxAttempts ?? props.maxAttempts;
  const attemptLabel = maxAttempts
    ? `Attempt ${attemptNumber} of ${maxAttempts}`
    : `Attempt ${attemptNumber}`;
  // A pending retry must never show the previous attempt's marks.
  const review = quizReview?.attempts === attemptNumber ? quizReview : undefined;
  const hasAnswerKeys =
    !quizReview && props.questions.every((question) => question.correctAnswer !== undefined);
  const exhausted = maxAttempts !== undefined && attemptNumber >= maxAttempts;
  const canRetry =
    submitted &&
    !review?.retestOpen &&
    (review || hasAnswerKeys) &&
    (maxAttempts ? !exhausted : props.allowRetry);

  const correct: Record<string, boolean> = { ...review?.correct };
  const invalidNumbers = new Set<string>();
  for (const question of props.questions) {
    const answer = selectedAnswers[question.id];
    if (
      (!submitted || review?.correct[question.id] === false) &&
      !question.options?.length &&
      isNumeric(question) &&
      answer?.trim() &&
      parseQuizNumber(answer, question.text) === undefined
    )
      invalidNumbers.add(question.id);
    if (hasAnswerKeys) {
      correct[question.id] =
        Boolean(answer) && isCorrectAnswer(question.correctAnswer, answer, question.text);
    }
  }
  const questionScore = props.questions.filter((question) => correct[question.id]).length;

  function recordResponse(id: string, answer: string) {
    if (!submitted) setSelectedAnswers((previous) => ({ ...previous, [id]: answer }));
  }

  function startRetest() {
    if (!quizReview?.retestOpen) return;
    if (
      !submitted &&
      Object.keys(selectedAnswers).length &&
      !window.confirm("Clear your current answers and start a blank retest?")
    )
      return;
    setSelectedAnswers({});
    setAttemptNumber(quizReview.attempts + 1);
    setSubmitted(false);
    setStartedRetest(true);
  }

  function resetQuiz() {
    setSelectedAnswers(
      review
        ? Object.fromEntries(Object.entries(review.answers).filter(([id]) => review.correct[id]))
        : {},
    );
    setAttemptNumber(attemptNumber + 1);
    setSubmitted(false);
  }

  return {
    correct,
    invalidNumbers,
    questionScore,
    selectedAnswers,
    submitted,
    setSubmitted,
    recordResponse,
    resetQuiz,
    startRetest,
    startedRetest,
    offerRetest: quizReview?.retestOpen && !startedRetest && (!submitted || review),
    history: quizReview?.history,
    hasAnswerKeys,
    review,
    attemptNumber,
    attemptLabel,
    canRetry,
    exhausted,
  };
}

/** Give a correction step without disclosing the answer key. */
function QuizFeedback({
  correct,
  numeric,
  choice,
}: {
  correct: boolean;
  numeric: boolean;
  choice: boolean;
}) {
  return (
    <p className="text-sm">
      <strong className={correct ? "text-primary" : "text-destructive"}>
        {correct ? "Correct" : "Incorrect"}
      </strong>
      {!correct && (
        <span className="ml-2">
          {numeric
            ? "Check the signs and units in your calculation."
            : choice
              ? "Compare each choice with the facts in the question."
              : "Check the term or amount in the lesson example."}
        </span>
      )}
    </p>
  );
}

/** Keep saved marks and keyboard behavior consistent across the two quiz formats. */
export function QuizQuestions({
  questions,
  showExplanations,
  attempt,
}: {
  questions: Question[];
  showExplanations: boolean;
  attempt: ReturnType<typeof useQuizAttempt>;
}) {
  const { selectedAnswers, submitted, review, hasAnswerKeys, recordResponse, attemptNumber } =
    attempt;
  const firstInput = useRef<HTMLDivElement>(null);
  const quizId = useId();
  const firstUnanswered = questions.findIndex((question) => !selectedAnswers[question.id]?.trim());
  useEffect(() => {
    if (attemptNumber > 1) firstInput.current?.querySelector<HTMLElement>("button, input")?.focus();
  }, [attemptNumber, attempt.startedRetest]);

  const preparedQuestions = useMemo<ShuffledQuestion[]>(() => {
    return questions.map((question) => {
      let baseOptions = question.options;
      if (!baseOptions && question.type === "true-false") {
        baseOptions = ["True", "False"];
      }

      if (baseOptions) {
        return {
          ...question,
          options: sortOptionsDeterministically(question.id, baseOptions),
        };
      }

      return {
        ...question,
        options: [],
      };
    });
  }, [questions]);

  return (
    <>
      {review &&
        !review.passed &&
        (review.hasPassed ? (
          <p>You passed this part earlier. Your progress is saved. Your latest score counts.</p>
        ) : (
          attempt.exhausted && <p>No attempts left. Ask your teacher.</p>
        ))}
      {attempt.offerRetest && (
        <div className="space-y-2">
          <p role="status">
            Your teacher opened a retest.{" "}
            {submitted
              ? "Start with blank answers. Your latest score counts until you submit."
              : "Your next submission will use the retest. Keep your answers or start with a blank test."}
          </p>
          <Button onClick={attempt.startRetest}>Start retest</Button>
        </div>
      )}
      {attempt.history?.length ? (
        <details className="space-y-3 text-sm [overflow-wrap:anywhere]">
          <summary className="cursor-pointer py-3 font-semibold">Attempt history</summary>
          {attempt.history.map(({ attempts, answers, score, maxScore }) => (
            <div key={attempts}>
              <p className="font-semibold">
                Attempt {attempts} ·{" "}
                {score !== undefined && maxScore ? score + "/" + maxScore : "No score"}
              </p>
              <ol className="list-decimal pl-6">
                {questions.map(({ id, text }) => (
                  <li key={id}>
                    {text} <span>Your answer was {answers[id] || "blank"}.</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </details>
      ) : null}
      {review?.savedTotal && (
        <p>
          Saved score {review.savedTotal.score}/{review.savedTotal.maxScore}. Ask your teacher to
          review the individual answers.
        </p>
      )}
      {preparedQuestions.map((question, questionIndex) => {
        const selected = selectedAnswers[question.id];
        const numeric = isNumeric(question);
        const percentage = numeric && isPercentageQuestion(question.text);
        const invalid = attempt.invalidNumbers.has(question.id);
        const errorId = quizId + "-error-" + questionIndex;

        return (
          <div
            key={question.id}
            ref={questionIndex === firstUnanswered ? firstInput : undefined}
            className="space-y-3"
            role="group"
            aria-label={`Question ${questionIndex + 1}`}
          >
            <p className="text-lg font-semibold">
              {questionIndex + 1}. {question.text}
            </p>

            {question.options.length > 0 ? (
              <div className="grid gap-2">
                {question.options.map((option, optionIndex) => {
                  const isSelected = selected === option;
                  const showCorrect =
                    submitted && isSelected && typeof attempt.correct[question.id] === "boolean";
                  const optionIsCorrect = attempt.correct[question.id];

                  return (
                    <Button
                      key={`${question.id}-${option}-${optionIndex}`}
                      variant={isSelected ? "secondary" : "outline"}
                      className="justify-start whitespace-normal text-left h-auto p-4 disabled:opacity-100 aria-pressed:ring-2 aria-pressed:ring-primary"
                      onClick={() => recordResponse(question.id, option)}
                      aria-pressed={isSelected}
                      disabled={submitted}
                    >
                      <span className="flex-1">{option}</span>
                      {showCorrect && optionIsCorrect && (
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                      )}
                      {showCorrect && !optionIsCorrect && (
                        <XCircle className="h-4 w-4 text-destructive" />
                      )}
                    </Button>
                  );
                })}
              </div>
            ) : (
              <Input
                className="disabled:opacity-100"
                value={selected ?? ""}
                onChange={(event) => recordResponse(question.id, event.target.value)}
                aria-label={question.text}
                aria-invalid={invalid}
                aria-describedby={invalid ? errorId : undefined}
                inputMode={numeric ? "decimal" : "text"}
                placeholder={
                  percentage
                    ? "For example, 18.5 or 18.5%"
                    : numeric
                      ? "Number, for example 1250"
                      : "Type your answer"
                }
                disabled={submitted}
              />
            )}
            {invalid && (
              <p
                id={errorId}
                role={submitted ? undefined : "alert"}
                className="text-sm text-destructive"
              >
                {percentage
                  ? "Enter a percentage, for example 18.5 or 18.5%."
                  : "Enter only a number, for example 1250."}
              </p>
            )}

            {review && typeof review.correct[question.id] === "boolean" && (
              <QuizFeedback
                correct={review.correct[question.id]}
                numeric={numeric}
                choice={question.options.length > 0}
              />
            )}
            {submitted && hasAnswerKeys && showExplanations && question.explanation && (
              <p className="text-sm text-muted-foreground">
                <strong>Explanation:</strong> {question.explanation}
              </p>
            )}
          </div>
        );
      })}
    </>
  );
}

/**
 * Comprehension quiz activity with shuffled options, score tracking, and
 * submission via the practice contract.
 *
 * @param props - Activity configuration and optional submit callback.
 * @returns A Card containing multiple-choice and free-response questions.
 */
export function ComprehensionCheck({ activity, onSubmit }: ComprehensionCheckProps) {
  const attempt = useQuizAttempt(activity);
  const {
    selectedAnswers,
    submitted,
    setSubmitted,
    resetQuiz,
    hasAnswerKeys,
    review,
    attemptNumber,
    attemptLabel,
    canRetry,
  } = attempt;
  const questions = activity.props.questions;

  const totalQuestions = questions.length;
  const score = attempt.questionScore;

  const percentage = totalQuestions === 0 ? 0 : Math.round((score / totalQuestions) * 100);

  const answeredCount = questions.filter((question) => selectedAnswers[question.id]?.trim()).length;

  /**
   * Submit the quiz, building the practice submission envelope with scored
   * parts and analytics.
   */
  const handleSubmit = () => {
    const parts = hasAnswerKeys
      ? buildPracticeSubmissionParts(selectedAnswers).map((part) => {
          const isCorrect = attempt.correct[part.partId];
          return {
            ...part,
            isCorrect,
            score: isCorrect ? 1 : 0,
            maxScore: 1,
          };
        })
      : undefined;

    try {
      setSubmitted(true);
      onSubmit?.(
        buildPracticeSubmissionEnvelope({
          activityId: activity.id,
          mode: activity.props.mode ?? COMPREHENSION_CHECK_DEFAULT_MODE,
          status: "submitted",
          attemptNumber,
          submittedAt: new Date(),
          answers: selectedAnswers,
          parts,
          analytics: hasAnswerKeys
            ? {
                totalQuestions,
                score,
                percentage,
              }
            : undefined,
        }),
      );
    } catch (err) {
      console.error("ComprehensionCheck submission failed:", err);
      setSubmitted(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-3 text-2xl">
          {activity.props.title}
          {submitted && (hasAnswerKeys || review) && !review?.savedTotal && (
            <Badge variant={(review?.passed ?? percentage >= 70) ? "default" : "destructive"}>
              {score}/{totalQuestions} correct ({percentage}%)
            </Badge>
          )}
        </CardTitle>
        <CardDescription>{activity.props.description ?? activity.description}</CardDescription>
        <p role="status" className="font-medium">
          {attemptLabel}
          {review && (
            <span className="ml-2">{review.passed ? "Passed." : "Below the passing score."}</span>
          )}
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <QuizQuestions
          questions={questions}
          showExplanations={activity.props.showExplanations}
          attempt={attempt}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-sm text-muted-foreground">
          <span>
            {answeredCount} of {totalQuestions} answered
          </span>
          <div className="flex gap-2">
            {canRetry && (
              <Button onClick={resetQuiz} variant="outline" className="gap-2">
                <RefreshCw className="h-4 w-4" /> Try again
              </Button>
            )}
            {!submitted && (
              <Button
                onClick={handleSubmit}
                disabled={answeredCount !== totalQuestions || attempt.invalidNumbers.size > 0}
              >
                Submit answers
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
