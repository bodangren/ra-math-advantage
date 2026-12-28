"use client";

import { useMemo } from "react";
import { RefreshCw } from "lucide-react";

import { QuizQuestions, useQuizAttempt } from "./ComprehensionCheck";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { QuizReview } from "@/lib/assessments/scoring";
import { matchesNumericAnswer } from "@/lib/assessments/numeric-answer";
import { generateProblemInstance } from "@/lib/curriculum/problem-generator";
import { type Activity } from "@/lib/schemas/validators";
import { type TieredAssessmentActivityProps } from "@/types/activities";
import {
  buildPracticeSubmissionEnvelope,
  buildPracticeSubmissionParts,
  type PracticeSubmissionCallbackPayload,
} from "@math-platform/practice-core/contract";

export type TieredAssessmentActivity = Omit<Activity, "componentKey" | "props"> & {
  componentKey: "tiered-assessment";
  quizReview?: QuizReview;
  props: TieredAssessmentActivityProps;
};

export const TIERED_ASSESSMENT_SUPPORTED_MODES = ["assessment"] as const;
const TIERED_ASSESSMENT_DEFAULT_MODE = "assessment" as const;

interface TieredAssessmentProps {
  activity: TieredAssessmentActivity;
  onSubmit?: (payload: PracticeSubmissionCallbackPayload) => void;
}

type ApplicationProblem = NonNullable<TieredAssessmentActivityProps["applicationProblems"]>[number];
type PreparedApplicationProblem = ApplicationProblem & {
  questionText: string;
  correctAnswer: number;
  tolerance: number;
};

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
 * Tiered assessment activity with shuffled options and application problems
 * that generate from templates.
 *
 * @param props - Activity configuration and optional submit callback.
 * @returns A Card with questions, application problems, scoring, and retry
 *   support.
 */
export function TieredAssessment({ activity, onSubmit }: TieredAssessmentProps) {
  const attempt = useQuizAttempt(activity);
  const {
    selectedAnswers,
    questionScore,
    submitted,
    setSubmitted,
    recordResponse,
    resetQuiz,
    hasAnswerKeys,
    review,
    attemptNumber,
    attemptLabel,
    canRetry,
    exhausted,
  } = attempt;
  const questions = activity.props.questions;

  const preparedApplicationProblems = useMemo<PreparedApplicationProblem[]>(() => {
    const problems = activity.props.applicationProblems ?? [];
    return problems.map((problem) => {
      const generated = generateProblemInstance(
        problem.problemTemplate,
        stableHash(`${activity.id}:${problem.id}`),
      );

      return {
        ...problem,
        questionText: generated.questionText,
        correctAnswer: generated.correctAnswer,
        tolerance: problem.problemTemplate.tolerance ?? 1,
      };
    });
  }, [activity.id, activity.props.applicationProblems]);

  const applicationScore = preparedApplicationProblems.reduce((count, problem) => {
    const response = selectedAnswers[problem.id];
    return (
      count +
      (matchesNumericAnswer(
        problem.correctAnswer,
        response,
        problem.tolerance,
        problem.questionText,
      )
        ? 1
        : 0)
    );
  }, 0);

  const score = questionScore + applicationScore;
  const totalQuestions = questions.length + preparedApplicationProblems.length;
  const percentage = totalQuestions === 0 ? 0 : Math.round((score / totalQuestions) * 100);

  const requiredIds = [
    ...questions.map((question) => question.id),
    ...preparedApplicationProblems.map((problem) => problem.id),
  ];

  const answeredCount = requiredIds.reduce((count, itemId) => {
    const value = selectedAnswers[itemId];
    if (typeof value !== "string" || value.trim() === "") {
      return count;
    }
    return count + 1;
  }, 0);

  /**
   * Submit the assessment, building the practice submission envelope with
   * scored question and application parts.
   */
  const handleSubmit = () => {
    const parts = hasAnswerKeys
      ? buildPracticeSubmissionParts(selectedAnswers).map((part) => {
          const problem = preparedApplicationProblems.find((entry) => entry.id === part.partId);
          const isCorrect = problem
            ? matchesNumericAnswer(
                problem.correctAnswer,
                part.rawAnswer,
                problem.tolerance,
                problem.questionText,
              )
            : attempt.correct[part.partId];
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
          mode: TIERED_ASSESSMENT_DEFAULT_MODE,
          status: "submitted",
          attemptNumber,
          submittedAt: new Date(),
          answers: selectedAnswers,
          parts,
          analytics: hasAnswerKeys
            ? {
                questionScore,
                applicationScore,
                totalQuestions,
                percentage,
              }
            : undefined,
        }),
      );
    } catch (err) {
      console.error("TieredAssessment submission failed:", err);
      setSubmitted(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-3 text-2xl">
          {activity.props.title}
          <Badge variant="outline" className="uppercase">
            {TIERED_ASSESSMENT_DEFAULT_MODE.replace("_", " ")}
          </Badge>
          <Badge variant="secondary" className="uppercase">
            {activity.props.tier}
          </Badge>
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
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground border-t pt-4">
          <div className="flex items-center gap-2">
            <span className="font-medium">Purpose:</span>
            <span>Demonstrate mastery with tiered items and applied problems</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-medium">Save Progress:</span>
            <span>Recorded when you submit</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <QuizQuestions
          questions={questions}
          showExplanations={activity.props.showExplanations}
          attempt={attempt}
        />

        {preparedApplicationProblems.length > 0 && (
          <section className="space-y-4 border-t pt-6">
            <h3 className="text-lg font-semibold">Application Problems</h3>
            {preparedApplicationProblems.map((problem, problemIndex) => {
              const selected = selectedAnswers[problem.id] ?? "";
              const isCorrect = matchesNumericAnswer(
                problem.correctAnswer,
                selected,
                problem.tolerance,
                problem.questionText,
              );

              return (
                <div key={problem.id} className="space-y-2">
                  <p className="font-medium">
                    {questions.length + problemIndex + 1}. {problem.prompt}
                  </p>
                  <p className="text-sm text-muted-foreground">{problem.questionText}</p>
                  <Input
                    value={selected}
                    aria-label={problem.questionText}
                    onChange={(event) => recordResponse(problem.id, event.target.value)}
                    placeholder="Enter your numeric answer"
                    inputMode="decimal"
                    disabled={submitted}
                  />
                  {submitted && hasAnswerKeys && (
                    <p className={`text-sm ${isCorrect ? "text-green-700" : "text-destructive"}`}>
                      {isCorrect
                        ? "Correct"
                        : activity.props.showExplanations
                          ? `Expected answer: ${problem.correctAnswer}`
                          : "Incorrect"}
                    </p>
                  )}
                </div>
              );
            })}
          </section>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-sm text-muted-foreground">
          <span>
            {answeredCount} of {totalQuestions} answered
          </span>
          <div className="flex gap-2">
            {exhausted && review && !review.passed && <p>No attempts left. Ask your teacher.</p>}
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
