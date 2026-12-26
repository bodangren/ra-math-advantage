"use client";

import React, { useState } from "react";
import { MathInputField } from "../algebraic/MathInputField";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core/contract";

export type QuestionType = "multiple_choice" | "true_false" | "short_answer" | "select_all";

export interface Question {
  id: string;
  type: QuestionType;
  prompt: string;
  options?: string[];
  correctAnswer: string | string[];
  explanation?: string;
}

export interface ComprehensionQuizProps {
  activityId: string;
  mode: "teaching" | "guided" | "practice";
  questions: Question[];
  /** Format authored text for display only. Keep the original choices for grading. */
  renderText?: (text: string) => React.ReactNode;
  /** Opt in to review after submission. A queue can also confirm its own save retry. */
  practiceReview?: "on-submit" | "saved";
  onSubmit?: (payload: unknown) => unknown;
  onComplete?: () => void;
}

interface QuizState {
  answers: Record<string, string | string[]>;
  retryCounts: Record<string, number>;
  currentQuestionIndex: number;
  feedbackShown: Record<string, boolean>;
  saving: boolean;
}

/**
 * Render a comprehension quiz with multiple question types.
 * @param {ComprehensionQuizProps} props - The quiz configuration including activity ID, mode, and questions
 * @returns {React.JSX.Element | null} The quiz component JSX
 */
export function ComprehensionQuiz({
  activityId,
  mode,
  questions,
  renderText,
  practiceReview,
  onSubmit,
  onComplete,
}: ComprehensionQuizProps) {
  const [state, setState] = useState<QuizState>({
    answers: {},
    retryCounts: {},
    currentQuestionIndex: 0,
    feedbackShown: {},
    saving: false,
  });
  const [submitFeedback, setSubmitFeedback] = useState("");
  const [saveFailure, setSaveFailure] = useState<"lesson" | "queue" | null>(null);
  const [practiceOnly, setPracticeOnly] = useState(false);
  const reviewing =
    mode === "practice" &&
    !!practiceReview &&
    (!!submitFeedback || (practiceReview === "saved" && saveFailure === "queue"));
  const currentQuestion = questions[state.currentQuestionIndex];
  const needsCheck =
    mode === "guided" &&
    (currentQuestion?.type === "short_answer" || currentQuestion?.type === "select_all");
  const disabled =
    mode === "teaching" ||
    state.saving ||
    reviewing ||
    (!!practiceReview && !!saveFailure) ||
    (needsCheck && !!state.feedbackShown[currentQuestion.id]);
  const submitDisabled =
    state.saving || (!!practiceReview && (!onSubmit || saveFailure === "queue"));

  const MAX_RETRIES = 1;

  const isCurrentAnswerCorrect = (question: Question, answer: string | string[]): boolean => {
    if (Array.isArray(question.correctAnswer)) {
      if (!Array.isArray(answer)) return false;
      return (
        question.correctAnswer.length === answer.length &&
        question.correctAnswer.every((expected) => answer.includes(expected))
      );
    }
    if (Array.isArray(answer)) return false;
    return answer.toLowerCase().trim() === String(question.correctAnswer).toLowerCase().trim();
  };

  const handleAnswer = (questionId: string, answer: string | string[]) => {
    if (disabled) return;
    setSubmitFeedback("");
    if (mode === "guided" && !needsCheck) {
      setState((prev) => ({
        ...prev,
        answers: { ...prev.answers, [questionId]: answer },
        feedbackShown: { ...prev.feedbackShown, [questionId]: true },
      }));
    } else {
      setState((prev) => ({
        ...prev,
        answers: { ...prev.answers, [questionId]: answer },
      }));
    }
  };

  const handleNext = () => {
    if (state.currentQuestionIndex < questions.length - 1) {
      setState((prev) => ({
        ...prev,
        currentQuestionIndex: prev.currentQuestionIndex + 1,
      }));
    }
  };

  const handlePracticeSubmit = async () => {
    if (submitDisabled || reviewing) return;
    const answers: Record<string, unknown> = {};
    const parts = questions.map((q) => {
      const answer = state.answers[q.id];
      const correct = isCurrentAnswerCorrect(q, answer || "");
      answers[q.id] = { answer, isCorrect: correct };
      return {
        partId: q.id,
        rawAnswer: answer,
        isCorrect: correct,
        score: correct ? 1 : 0,
        maxScore: 1,
      };
    });

    const correctCount = parts.filter((p) => p.isCorrect).length;
    const score = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
    const feedback =
      correctCount === questions.length
        ? `Correct! All ${questions.length} answers are right (${score}%).`
        : `Incorrect — ${correctCount} of ${questions.length} correct (${score}%).`;
    if (practiceOnly) {
      setSubmitFeedback(feedback);
      return;
    }

    const envelope = buildPracticeSubmissionEnvelope({
      activityId,
      mode:
        mode === "practice" ? "independent_practice" : mode === "guided" ? "guided_practice" : mode,
      status: "submitted",
      attemptNumber: 1,
      answers,
      parts,
      analytics: { score, totalQuestions: questions.length, correctCount },
    });

    setSaveFailure(null);
    setSubmitFeedback("");
    setState((prev) => ({ ...prev, saving: true }));
    try {
      const result = await onSubmit?.(envelope);
      // The daily practice queue owns retries for an unconfirmed save.
      if (result === "retry") {
        setSaveFailure("queue");
        return;
      }
    } catch {
      setSaveFailure("lesson");
      return;
    } finally {
      setState((prev) => ({ ...prev, saving: false }));
    }
    setSubmitFeedback(feedback);
    onComplete?.();
  };

  const format = renderText ?? ((text: string) => text);
  const explanation = (question: Question) =>
    renderText && question.explanation ? (
      <p className="mt-2 text-sm">{renderText(question.explanation)}</p>
    ) : null;

  const renderQuestion = (question: Question) => {
    switch (question.type) {
      case "multiple_choice":
        return (
          <MultipleChoiceQuestion
            key={question.id}
            question={question}
            renderText={renderText}
            selectedAnswer={state.answers[question.id] as string | undefined}
            onAnswer={(answer) => handleAnswer(question.id, answer)}
            disabled={disabled}
            showCorrect={mode === "teaching"}
            feedbackShown={state.feedbackShown[question.id]}
          />
        );

      case "true_false":
        return (
          <TrueFalseQuestion
            key={question.id}
            question={question}
            renderText={renderText}
            selectedAnswer={state.answers[question.id] as string | undefined}
            onAnswer={(answer) => handleAnswer(question.id, answer)}
            disabled={disabled}
            showCorrect={mode === "teaching"}
            feedbackShown={state.feedbackShown[question.id]}
          />
        );

      case "short_answer":
        return (
          <ShortAnswerQuestion
            key={question.id}
            question={question}
            renderText={renderText}
            value={(state.answers[question.id] as string) || ""}
            onChange={(value) => handleAnswer(question.id, value)}
            disabled={disabled}
            showCorrect={mode === "teaching"}
            feedbackShown={state.feedbackShown[question.id]}
          />
        );

      case "select_all":
        return (
          <SelectAllQuestion
            key={question.id}
            question={question}
            renderText={renderText}
            selectedAnswers={(state.answers[question.id] as string[]) || []}
            onAnswer={(answers) => handleAnswer(question.id, answers)}
            disabled={disabled}
            showCorrect={mode === "teaching"}
            feedbackShown={state.feedbackShown[question.id]}
          />
        );

      default:
        return null;
    }
  };

  if (mode === "teaching") {
    return (
      <div className="space-y-8 p-4">
        <h2 className="text-xl font-bold">Comprehension Quiz</h2>
        <div className="space-y-6">
          {questions.map((q) => (
            <React.Fragment key={q.id}>
              {renderQuestion(q)}
              {explanation(q)}
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  }

  if (mode === "guided") {
    const currentAnswer = state.answers[currentQuestion?.id];
    const retryCount = state.retryCounts[currentQuestion?.id] || 0;
    const feedbackShown = state.feedbackShown[currentQuestion?.id];
    const correct = feedbackShown && isCurrentAnswerCorrect(currentQuestion, currentAnswer || "");
    const hasAnswer = Array.isArray(currentAnswer)
      ? currentAnswer.length > 0
      : !!currentAnswer?.trim();

    return (
      <div className="space-y-6 p-4">
        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">
            Question {state.currentQuestionIndex + 1} of {questions.length}
          </span>
        </div>

        <div className="space-y-4">{renderQuestion(currentQuestion)}</div>
        {feedbackShown && (correct || retryCount >= MAX_RETRIES) && explanation(currentQuestion)}

        <div className="flex flex-wrap gap-4">
          {needsCheck && !feedbackShown && (
            <button
              type="button"
              disabled={!hasAnswer || disabled}
              onClick={() =>
                setState((prev) => ({
                  ...prev,
                  feedbackShown: { ...prev.feedbackShown, [currentQuestion.id]: true },
                }))
              }
              className="min-h-11 rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
            >
              Check
            </button>
          )}
          {feedbackShown && correct && (
            <div className="flex gap-4 items-center">
              <span role="status" className="text-green-800 dark:text-green-300 font-medium">
                Correct!
              </span>
              {state.currentQuestionIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="min-h-11 px-4 py-2 bg-primary text-primary-foreground rounded-md"
                >
                  Next
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onComplete?.()}
                  className="min-h-11 px-4 py-2 bg-primary text-primary-foreground rounded-md"
                >
                  Finish
                </button>
              )}
            </div>
          )}

          {feedbackShown && !correct && retryCount >= MAX_RETRIES && (
            <div className="space-y-2">
              <span role="status" className="text-red-800 dark:text-red-300 font-medium">
                Correct answer:{" "}
                {format(
                  Array.isArray(currentQuestion.correctAnswer)
                    ? currentQuestion.correctAnswer.join(", ")
                    : currentQuestion.correctAnswer,
                )}
              </span>
              {state.currentQuestionIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="min-h-11 px-4 py-2 bg-primary text-primary-foreground rounded-md"
                >
                  Next
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onComplete?.()}
                  className="min-h-11 px-4 py-2 bg-primary text-primary-foreground rounded-md"
                >
                  Finish
                </button>
              )}
            </div>
          )}

          {feedbackShown && !correct && retryCount < MAX_RETRIES && (
            <div className="flex gap-4 items-center">
              <span role="status" className="text-red-800 dark:text-red-300">
                Incorrect. Try again!
              </span>
              <button
                type="button"
                onClick={() => {
                  const resetValue = Array.isArray(currentQuestion.correctAnswer) ? [] : "";
                  setState((prev) => ({
                    ...prev,
                    answers: { ...prev.answers, [currentQuestion.id]: resetValue },
                    feedbackShown: { ...prev.feedbackShown, [currentQuestion.id]: false },
                    retryCounts: { ...prev.retryCounts, [currentQuestion.id]: retryCount + 1 },
                  }));
                }}
                className="min-h-11 px-4 py-2 bg-secondary text-secondary-foreground rounded-md"
              >
                Try Again
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (mode === "practice") {
    const allAnswered = questions.every((q) => {
      const answer = state.answers[q.id];
      return practiceReview
        ? Array.isArray(answer)
          ? answer.length > 0
          : !!answer?.trim()
        : answer !== undefined;
    });

    return (
      <div className="space-y-8 p-4">
        <h2 className="text-xl font-bold">Comprehension Quiz</h2>
        {practiceOnly && <p>Practice only. Your saved score will not change.</p>}
        {/* Always-present polite live region for submit feedback (a11y) */}
        <div role="status" aria-live="polite">
          {state.saving ? "Saving answers…" : submitFeedback}
        </div>
        {saveFailure === "lesson" && (
          <p role="alert">The quiz could not confirm the save. Try again.</p>
        )}
        <div className="space-y-6">
          {questions.map((q, i) => (
            <div key={q.id} className="border rounded-lg p-4">
              <div className="flex gap-2 mb-2">
                <span className="font-medium">Q{i + 1}.</span>
                {renderQuestion(q)}
              </div>
              {reviewing && (
                <p className="font-semibold">
                  {isCurrentAnswerCorrect(q, state.answers[q.id] ?? "") ? "Correct" : "Not correct"}
                </p>
              )}
              {(reviewing || (submitFeedback && onSubmit)) && explanation(q)}
            </div>
          ))}
        </div>
        {reviewing ? (
          <button
            type="button"
            className="min-h-[44px] rounded-md bg-primary px-6 py-2 text-primary-foreground"
            onClick={() => {
              setPracticeOnly(true);
              setSaveFailure(null);
              setSubmitFeedback("");
              setState((prev) => ({ ...prev, answers: {} }));
            }}
          >
            Try again
          </button>
        ) : (
          <button
            type="submit"
            onClick={handlePracticeSubmit}
            disabled={!allAnswered || submitDisabled}
            className="px-6 py-2 min-h-[44px] min-w-[44px] bg-primary text-primary-foreground rounded-md disabled:opacity-50"
          >
            {practiceOnly ? "Check answers" : "Submit All Answers"}
          </button>
        )}
      </div>
    );
  }

  return null;
}

interface QuestionProps {
  renderText?: ComprehensionQuizProps["renderText"];
  question: Question;
  selectedAnswer?: string | string[];
  onAnswer: (answer: string | string[]) => void;
  disabled?: boolean;
  showCorrect?: boolean;
  feedbackShown?: boolean;
}

/**
 * Render a multiple choice question with selectable options.
 * @param {QuestionProps} props - The question data and interaction handlers
 * @returns {React.JSX.Element} The multiple choice question component JSX
 */
function MultipleChoiceQuestion({
  question,
  renderText,
  selectedAnswer,
  onAnswer,
  disabled,
  showCorrect,
}: QuestionProps) {
  const promptId = `mcq-prompt-${question.id}`;
  return (
    <div
      className="space-y-3"
      role="radiogroup"
      aria-label={renderText ? question.prompt : undefined}
      aria-labelledby={renderText ? undefined : promptId}
    >
      <p id={promptId} className="font-medium">
        {renderText ? renderText(question.prompt) : question.prompt}
      </p>
      <div className="space-y-2">
        {question.options?.map((option, i) => {
          const isCorrect = option === question.correctAnswer;
          const isSelected = selectedAnswer === option;
          let className = "w-full p-3 text-left rounded-md border transition-colors ";

          if (disabled && (showCorrect || !renderText)) {
            className += isCorrect
              ? "bg-green-100 border-green-500 "
              : "bg-gray-50 border-gray-200 ";
          } else {
            className += isSelected
              ? "bg-blue-100 border-blue-500 "
              : "bg-white border-border hover:bg-gray-50 ";
          }

          const labelText = showCorrect && isCorrect ? `${option} (Correct)` : option;

          return (
            <div
              key={i}
              role="radio"
              tabIndex={disabled ? -1 : 0}
              aria-checked={isSelected}
              aria-disabled={disabled || undefined}
              aria-label={labelText}
              onClick={() => !disabled && onAnswer(option)}
              onKeyDown={(e) => {
                if (disabled) return;
                if (e.key === " " || e.key === "Enter") {
                  e.preventDefault();
                  onAnswer(option);
                }
              }}
              className={className}
            >
              <span className="mr-2">{renderText ? renderText(option) : option}</span>
              {showCorrect && isCorrect && (
                <span className="text-green-600 text-sm">(Correct)</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Render a true/false question with two options.
 * @param {QuestionProps} props - The question data and interaction handlers
 * @returns {React.JSX.Element} The true/false question component JSX
 */
function TrueFalseQuestion({
  question,
  renderText,
  selectedAnswer,
  onAnswer,
  disabled,
  showCorrect,
}: QuestionProps) {
  const promptId = `tf-prompt-${question.id}`;
  return (
    <div
      className="space-y-3"
      role="radiogroup"
      aria-label={renderText ? question.prompt : undefined}
      aria-labelledby={renderText ? undefined : promptId}
    >
      <p id={promptId} className="font-medium">
        {renderText ? renderText(question.prompt) : question.prompt}
      </p>
      <div className="flex gap-4">
        {question.options?.map((option, i) => {
          const isCorrect = option === question.correctAnswer;
          const isSelected = selectedAnswer === option;
          let className = "px-6 py-3 rounded-md border transition-colors ";

          if (disabled && (showCorrect || !renderText)) {
            className += isCorrect
              ? "bg-green-100 border-green-500 "
              : "bg-gray-50 border-gray-200 ";
          } else {
            className += isSelected
              ? "bg-blue-100 border-blue-500 "
              : "bg-white border-border hover:bg-gray-50 ";
          }

          const labelText = showCorrect && isCorrect ? `${option} (Correct)` : option;

          return (
            <div
              key={i}
              role="radio"
              tabIndex={disabled ? -1 : 0}
              aria-checked={isSelected}
              aria-disabled={disabled || undefined}
              aria-label={labelText}
              onClick={() => !disabled && onAnswer(option)}
              onKeyDown={(e) => {
                if (disabled) return;
                if (e.key === " " || e.key === "Enter") {
                  e.preventDefault();
                  onAnswer(option);
                }
              }}
              className={className}
            >
              {renderText ? renderText(option) : option}
              {showCorrect && isCorrect && (
                <span className="text-green-600 text-sm ml-2">(Correct)</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Render a short answer question with a text input field.
 * @param {Omit<QuestionProps, 'onAnswer'> & { value: string; onChange: (value: string) => void }} props - The question data, current value, and change handler
 * @returns {React.JSX.Element} The short answer question component JSX
 */
function ShortAnswerQuestion({
  question,
  renderText,
  value,
  onChange,
  disabled,
  showCorrect,
}: Omit<QuestionProps, "onAnswer"> & { value: string; onChange: (value: string) => void }) {
  return (
    <div className="space-y-3">
      <p className="font-medium">{renderText ? renderText(question.prompt) : question.prompt}</p>
      <MathInputField
        value={value}
        onChange={onChange}
        label="Your answer"
        correctAnswer={question.correctAnswer as string}
        disabled={disabled}
        showValidation={showCorrect}
      />
      {showCorrect && (
        <p className="text-sm text-green-600">
          Correct answer:{" "}
          {renderText ? renderText(String(question.correctAnswer)) : question.correctAnswer}
        </p>
      )}
    </div>
  );
}

/**
 * Render a select-all-that-apply question with checkboxes.
 * @param {QuestionProps & { selectedAnswers: string[] }} props - The question data, selected answers, and interaction handlers
 * @returns {React.JSX.Element} The select-all question component JSX
 */
function SelectAllQuestion({
  question,
  renderText,
  selectedAnswers,
  onAnswer,
  disabled,
  showCorrect,
}: QuestionProps & { selectedAnswers: string[] }) {
  const toggleAnswer = (option: string) => {
    if (selectedAnswers.includes(option)) {
      onAnswer(selectedAnswers.filter((a) => a !== option));
    } else {
      onAnswer([...selectedAnswers, option]);
    }
  };

  return (
    <div className="space-y-3">
      <p className="font-medium">{renderText ? renderText(question.prompt) : question.prompt}</p>
      <p className="text-sm text-muted-foreground">Select all that apply</p>
      <div className="space-y-2">
        {question.options?.map((option, i) => {
          const isSelected = selectedAnswers.includes(option);
          const isCorrect =
            Array.isArray(question.correctAnswer) && question.correctAnswer.includes(option);

          let className =
            "w-full min-h-11 text-slate-900 p-3 text-left rounded-md border transition-colors ";

          if (showCorrect) {
            className += isCorrect
              ? "bg-green-100 border-green-500 "
              : "bg-gray-50 border-gray-200 ";
          } else {
            className += isSelected
              ? "bg-blue-100 border-blue-500 "
              : "bg-white border-border hover:bg-gray-50 ";
          }

          return (
            <button
              type="button"
              aria-pressed={isSelected}
              key={i}
              aria-label={
                renderText
                  ? `${isSelected ? "☑" : "☐"} ${option}${showCorrect && isCorrect ? " (Correct)" : ""}`
                  : undefined
              }
              onClick={() => toggleAnswer(option)}
              disabled={disabled}
              className={className}
            >
              <span className="mr-2">{isSelected ? "☑" : "☐"}</span>
              {renderText ? renderText(option) : option}
              {showCorrect && isCorrect && (
                <span className="text-green-600 text-sm ml-2">(Correct)</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
