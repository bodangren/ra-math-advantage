"use client";
import { outcomeText } from "@/lib/practice/outcome";
import { coursePath } from "@/lib/courses/paths";

import { PracticeTestText } from "./PracticeTestText";
import { useCallback, useEffect, useState, useRef } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import type { StudentPracticeTestConfig } from "@/lib/practice-tests/types";
import {
  filterQuestionsByLessonIds,
  drawRandomQuestions,
} from "@/lib/practice-tests/question-banks";

interface CheckedAnswer {
  questionId: string;
  answer: string;
  correct: boolean;
  correctAnswer: string;
  explanation: string;
  review?: { skill: string; prompt: string; choices: string[] };
}

interface PracticeTestEngineProps {
  moduleConfig: StudentPracticeTestConfig;
  draftKey?: string;
  onComplete?: (result: {
    attemptId: string;
    answers: Array<{ questionId: string; answer: string }>;
    durationSeconds: number;
    moduleNumber: number;
    lessonsTested: string[];
    questionCount: number;
    score: number;
    perLessonBreakdown: Array<{
      lessonId: string;
      lessonTitle: string;
      correct: number;
      total: number;
    }>;
  }) => void;
}

type Phase = "introduction" | "assessment" | "closing" | "restoring";
type Questions = StudentPracticeTestConfig["questions"];
type Draft = {
  attemptId: string;
  startedAt: number;
  durationSeconds?: number;
  questions: Questions;
  index: number;
  answers: number[];
  choice?: number;
};

function readDraft(key: string | undefined, config: StudentPracticeTestConfig): Draft | undefined {
  if (!key) return;
  try {
    const draft: Draft = JSON.parse(sessionStorage.getItem(key) ?? "null");
    if (!draft) return;
    const { attemptId, startedAt, questions, index, answers, choice, durationSeconds } = draft;
    if (
      typeof attemptId !== "string" ||
      !attemptId ||
      attemptId.length > 100 ||
      !Number.isSafeInteger(startedAt) ||
      startedAt > Date.now() ||
      Date.now() - startedAt > 86_400_000 ||
      !Array.isArray(questions) ||
      questions.length > config.questions.length ||
      !Number.isInteger(index) ||
      !questions[index] ||
      !Array.isArray(answers) ||
      (answers.length !== index && answers.length !== index + 1) ||
      (durationSeconds !== undefined &&
        (answers.length !== questions.length ||
          !Number.isInteger(durationSeconds) ||
          durationSeconds < 0 ||
          durationSeconds * 1000 > Date.now() - startedAt)) ||
      new Set(questions.map((q) => q.id)).size !== questions.length
    )
      return;
    for (const q of questions) {
      const current = config.questions.find((item) => item.id === q.id);
      if (
        !current ||
        current.lessonId !== q.lessonId ||
        current.prompt !== q.prompt ||
        !Array.isArray(q.choices) ||
        q.choices.length !== current.choices.length ||
        !current.choices.every((option) => q.choices.includes(option))
      )
        return;
    }
    if (answers.some((n, i) => !Number.isInteger(n) || questions[i].choices[n] === undefined))
      return;
    if (
      choice !== undefined &&
      (!Number.isInteger(choice) || questions[index].choices[choice] === undefined)
    )
      return;
    return draft;
  } catch {
    // Ignore a damaged draft or blocked tab storage.
    return;
  }
}

async function checkAnswer(
  moduleNumber: number,
  question: Questions[number],
  answer: string,
): Promise<CheckedAnswer> {
  const questionId = question.id;
  const response = await fetch("/api/practice-tests/check", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ moduleNumber, questionId, answer }),
  });
  if (!response.ok) throw new Error("Answer check failed");
  const { correct, correctAnswer, explanation, review } = await response.json();
  if (
    !question.choices.includes(correctAnswer) ||
    correct !== (correctAnswer === answer) ||
    typeof explanation !== "string"
  )
    throw new Error("Invalid practice feedback");
  return { questionId, answer, correct, correctAnswer, explanation, review };
}

/**
 * Implements a three-phase practice test engine with lesson selection and scoring.
 *
 * @param {PracticeTestEngineProps} props - Practice test engine configuration.
 * @returns {JSX.Element} A practice test with introduction, assessment, and closing phases.
 */
export default function PracticeTestEngine({
  moduleConfig,
  onComplete,
  draftKey,
}: PracticeTestEngineProps) {
  const [draft] = useState(() => readDraft(draftKey, moduleConfig));
  const [currentPhase, setCurrentPhase] = useState<Phase>(
    draft ? (draft.answers.length ? "restoring" : "assessment") : "introduction",
  );
  const [selectedLessonIds, setSelectedLessonIds] = useState<string[]>(
    moduleConfig.lessons.map((l) => l.lessonId),
  );
  const [questionCount, setQuestionCount] = useState<number>(
    Math.min(10, moduleConfig.questions.length),
  );
  const [testQuestions, setTestQuestions] = useState<Questions>(draft?.questions ?? []);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(draft?.index ?? 0);
  const [answers, setAnswers] = useState<CheckedAnswer[]>([]);
  const [choice, setChoice] = useState<string | undefined>(
    draft?.choice === undefined
      ? undefined
      : testQuestions[currentQuestionIndex].choices[draft.choice],
  );
  const [checking, setChecking] = useState(false);
  const [checkFailed, setCheckFailed] = useState(false);
  const [retry, setRetry] = useState<"ready" | { answer: string } | null>(null);
  const current = testQuestions[currentQuestionIndex];
  const feedback = answers[currentQuestionIndex];
  const answering = !feedback || retry === "ready";
  const selected = answering ? choice : (retry ?? feedback)?.answer;
  const score = answers.filter((answer) => answer.correct).length;
  const perLessonBreakdown = moduleConfig.lessons.flatMap(({ lessonId, title }) => {
    const sampled = answers.filter((_, index) => testQuestions[index].lessonId === lessonId);
    if (sampled.length === 0) return [];
    return [
      {
        lessonId,
        lessonTitle: title,
        correct: sampled.filter((answer) => answer.correct).length,
        total: sampled.length,
      },
    ];
  });

  const hasCalledOnCompleteRef = useRef(false);

  const handleToggleLesson = (lessonId: string) => {
    setSelectedLessonIds((prev) =>
      prev.includes(lessonId) ? prev.filter((id) => id !== lessonId) : [...prev, lessonId],
    );
  };

  const handleSelectAllLessons = () => {
    setSelectedLessonIds(moduleConfig.lessons.map((l) => l.lessonId));
  };

  const handleClearAllLessons = () => {
    setSelectedLessonIds([]);
  };

  const attemptId = useRef(draft?.attemptId ?? "");
  const startedAt = useRef(draft?.startedAt ?? 0);
  const durationSeconds = useRef(draft?.durationSeconds);
  useEffect(() => {
    if (!draft || currentPhase !== "restoring" || checkFailed) return;
    // The check route returns feedback without recording an attempt.
    let active = true;
    Promise.all(
      draft.answers.map((n, i) =>
        checkAnswer(moduleConfig.moduleNumber, draft.questions[i], draft.questions[i].choices[n]),
      ),
    )
      .then((checked) => {
        if (!active) return;
        setAnswers(checked);
        setCurrentPhase("assessment");
      })
      .catch(() => {
        if (active) setCheckFailed(true);
      });
    return () => {
      active = false;
    };
  }, [draft, currentPhase, checkFailed, moduleConfig.moduleNumber]);
  const saveDraft = useCallback(() => {
    if (!draftKey) return true;
    const saved: Draft = {
      attemptId: attemptId.current,
      startedAt: startedAt.current,
      durationSeconds: durationSeconds.current,
      questions: testQuestions,
      index: currentQuestionIndex,
      answers: answers.map(({ answer }, i) => testQuestions[i].choices.indexOf(answer)),
      choice: choice === undefined || feedback ? undefined : current.choices.indexOf(choice),
    };
    try {
      sessionStorage.setItem(draftKey, JSON.stringify(saved));
      return true;
    } catch {
      return false;
    }
  }, [draftKey, testQuestions, currentQuestionIndex, current, answers, choice, feedback]);
  useEffect(() => {
    if (currentPhase !== "assessment" || saveDraft()) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [currentPhase, saveDraft]);
  if (currentPhase === "restoring") {
    return checkFailed ? (
      <div role="alert">
        We could not check your saved answers.{" "}
        <Button onClick={() => setCheckFailed(false)}>Try again</Button>
        <Button variant="secondary" onClick={() => setCurrentPhase("introduction")}>
          Start over
        </Button>
      </div>
    ) : (
      <p role="status">Checking your saved answers…</p>
    );
  }
  const filteredQuestions = filterQuestionsByLessonIds(moduleConfig.questions, selectedLessonIds);
  const availableQuestions = filteredQuestions.length;
  const handleStartTest = () => {
    attemptId.current = crypto.randomUUID();
    startedAt.current = Date.now();
    durationSeconds.current = undefined;
    hasCalledOnCompleteRef.current = false;
    const sample = drawRandomQuestions(filteredQuestions, questionCount);
    setTestQuestions(
      sample.map((q) => ({
        ...q,
        choices: drawRandomQuestions(q.choices, q.choices.length),
      })),
    );
    setAnswers([]);
    setChoice(undefined);
    setRetry(null);
    setCheckFailed(false);
    setCurrentQuestionIndex(0);
    setCurrentPhase("assessment");
  };

  const handleAnswerQuestion = async (answer: string) => {
    if (!current || feedback || checking) return;
    setChecking(true);
    setCheckFailed(false);
    try {
      const checked = await checkAnswer(moduleConfig.moduleNumber, current, answer);
      setChoice(undefined);
      setAnswers([...answers, checked]);
    } catch {
      setCheckFailed(true);
    } finally {
      setChecking(false);
    }
  };

  const handleContinueQuestion = () => {
    if (!feedback) return;
    setRetry(null);
    if (currentQuestionIndex < testQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setCurrentPhase("closing");
      if (onComplete && !hasCalledOnCompleteRef.current) {
        hasCalledOnCompleteRef.current = true;
        // Keep the first finish time when a failed save needs a retry after a reload.
        durationSeconds.current ??= Math.min(
          86400,
          Math.max(0, Math.floor((Date.now() - startedAt.current) / 1000)),
        );
        saveDraft();
        onComplete({
          attemptId: attemptId.current,
          answers: answers.map(({ questionId, answer }) => ({ questionId, answer })),
          durationSeconds: durationSeconds.current,
          moduleNumber: moduleConfig.moduleNumber,
          lessonsTested: perLessonBreakdown.map(({ lessonId }) => lessonId),
          questionCount: testQuestions.length,
          score,
          perLessonBreakdown,
        });
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-2 py-6 sm:px-6 [overflow-wrap:anywhere]">
      <Card>
        <CardHeader>
          <CardTitle>
            {currentPhase === "introduction"
              ? moduleConfig.phaseContent.introduction.heading
              : `Module ${moduleConfig.moduleNumber} Practice Test`}
          </CardTitle>
        </CardHeader>
        <CardContent className="px-3 sm:px-6">
          {currentPhase === "introduction" && (
            <div>
              <p className="mb-2">This test is for practice only.</p>
              <p className="text-lg mb-6">{moduleConfig.phaseContent.introduction.body}</p>

              <div className="mb-6">
                <h3 className="text-md font-semibold mb-3">
                  {moduleConfig.messaging.selectLessons}
                </h3>
                <div className="flex gap-2 mb-3">
                  <Button variant="secondary" className="min-h-11" onClick={handleSelectAllLessons}>
                    Select All
                  </Button>
                  <Button variant="secondary" className="min-h-11" onClick={handleClearAllLessons}>
                    Clear All
                  </Button>
                </div>
                <div>
                  {moduleConfig.lessons.map((lesson) => (
                    <div key={lesson.lessonId} className="flex items-center gap-2">
                      <Checkbox
                        id={lesson.lessonId}
                        checked={selectedLessonIds.includes(lesson.lessonId)}
                        onCheckedChange={() => handleToggleLesson(lesson.lessonId)}
                      />
                      <Label
                        htmlFor={lesson.lessonId}
                        className="flex min-h-11 flex-1 cursor-pointer items-center"
                      >
                        {lesson.title}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <Label htmlFor="question-count">{moduleConfig.messaging.questionCountLabel}</Label>
                <Input
                  id="question-count"
                  type="number"
                  min={availableQuestions > 0 ? 1 : 0}
                  max={availableQuestions}
                  disabled={availableQuestions === 0}
                  value={questionCount === 0 ? "" : Math.min(questionCount, availableQuestions)}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setQuestionCount(
                      e.target.value === ""
                        ? 0
                        : Math.max(
                            1,
                            Math.min(Math.trunc(e.target.valueAsNumber), availableQuestions),
                          ),
                    )
                  }
                />
              </div>

              <div className="flex justify-end">
                <Button
                  className="min-h-11"
                  onClick={handleStartTest}
                  disabled={availableQuestions === 0 || questionCount === 0}
                >
                  {moduleConfig.messaging.startTest}
                </Button>
              </div>
            </div>
          )}

          {currentPhase === "assessment" && current && (
            <div>
              <div className="mb-6">
                <Badge variant="secondary">
                  {moduleConfig.phaseContent.assessment.questionNumberLabel
                    .replace("{current}", String(currentQuestionIndex + 1))
                    .replace("{total}", String(testQuestions.length))}
                </Badge>
              </div>
              <h3 className="text-lg font-semibold mb-4">
                <PracticeTestText text={current.prompt} />
              </h3>
              <div className="space-y-3 mb-6">
                {current.choices.map((option) => (
                  <AnswerChoice
                    key={option}
                    option={option}
                    selected={option === selected}
                    checked={!answering}
                    correct={!answering && option === feedback?.correctAnswer}
                    onClick={() => setChoice(option)}
                    disabled={checking || !answering}
                  />
                ))}
              </div>
              {answering && (
                <Button
                  className="mb-4 min-h-11"
                  disabled={checking || choice === undefined}
                  onClick={() => {
                    if (choice === undefined) return;
                    if (feedback) {
                      setRetry({ answer: choice });
                      setChoice(undefined);
                    } else void handleAnswerQuestion(choice);
                  }}
                >
                  Check answer
                </Button>
              )}
              {checking && <p role="status">Checking your answer…</p>}
              {checkFailed && <p role="alert">We could not check your answer. Try again.</p>}
              {retry === "ready" && <p role="status">Try again. Your first answer still counts.</p>}
              {feedback && retry !== "ready" && (
                <div className="mb-4">
                  <div role="status" className="mb-4">
                    <p className="text-lg font-semibold mb-2">
                      {retry
                        ? retry.answer === feedback.correctAnswer
                          ? "Correct on retry."
                          : "Check the explanation again."
                        : feedback.correct
                          ? moduleConfig.phaseContent.assessment.correctFeedback
                          : moduleConfig.phaseContent.assessment.incorrectFeedback}
                    </p>
                    {!feedback.correct && (
                      <p>
                        The correct answer is{" "}
                        <PracticeTestText text={feedback.correctAnswer} answer />.
                      </p>
                    )}
                    <p className="text-sm text-muted-foreground">
                      <PracticeTestText text={feedback.explanation} />
                    </p>
                  </div>
                  {!feedback.correct && feedback.review && !retry && (
                    <PracticeStep
                      key={current.id}
                      moduleNumber={moduleConfig.moduleNumber}
                      feedback={feedback}
                      review={feedback.review}
                      retry={() => setRetry("ready")}
                    />
                  )}
                  <Button className="min-h-11" onClick={handleContinueQuestion}>
                    {moduleConfig.phaseContent.assessment.continueButton}
                  </Button>
                </div>
              )}
            </div>
          )}

          {currentPhase === "closing" && (
            <div>
              <p className="text-lg mb-6">{moduleConfig.phaseContent.closing.heading}</p>
              <div className="mb-6">
                <h3 className="text-md font-semibold mb-3">Your answers</h3>
                <ol className="space-y-2">
                  {answers.map((answer, index) => (
                    <li key={answer.questionId}>
                      Question {index + 1} · {outcomeText(Number(answer.correct), 1)}
                    </li>
                  ))}
                </ol>
              </div>
              <div className="mb-6">
                <h3 className="text-md font-semibold mb-3">
                  {moduleConfig.phaseContent.closing.perLessonBreakdownLabel}
                </h3>
                <div className="space-y-2">
                  {perLessonBreakdown.map((data) => (
                    <div key={data.lessonId} className="flex justify-between">
                      <span>{data.lessonTitle}</span>
                      <span>{outcomeText(data.correct, data.total)}</span>
                    </div>
                  ))}
                </div>
              </div>
              {score < answers.length && (
                <details className="mb-6">
                  <summary className="cursor-pointer font-semibold">
                    Review missed questions
                  </summary>
                  <p className="mt-2">
                    This review shows your first answer to each missed question.
                  </p>
                  {answers.map((answer, index) =>
                    answer.correct ? null : (
                      <section
                        key={answer.questionId}
                        className="mt-3 space-y-2 rounded-lg border p-4"
                      >
                        <h4 className="font-semibold">
                          {index + 1}. <PracticeTestText text={testQuestions[index].prompt} />
                        </h4>
                        <p>
                          <strong>Your answer</strong>{" "}
                          <PracticeTestText text={answer.answer} answer />
                        </p>
                        <p>
                          <strong>Correct answer</strong>{" "}
                          <PracticeTestText text={answer.correctAnswer} answer />
                        </p>
                        <p>
                          <PracticeTestText text={answer.explanation} />
                        </p>
                      </section>
                    ),
                  )}
                </details>
              )}
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" onClick={() => setCurrentPhase("introduction")}>
                  {moduleConfig.phaseContent.closing.retryButton}
                </Button>
                <Button variant="secondary" asChild>
                  <Link href={coursePath("student", "im3", "study")}>Back to Study Hub</Link>
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function AnswerChoice({
  option,
  selected,
  checked = true,
  correct,
  disabled,
  onClick,
}: {
  option: string;
  selected: boolean;
  checked?: boolean;
  correct: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      variant="secondary"
      value={option}
      aria-pressed={selected}
      className={`h-auto min-h-11 min-w-0 w-full flex-wrap [&_.katex_svg]:[width:revert-layer] [&_.katex_svg]:[height:revert-layer] whitespace-normal justify-start text-left disabled:opacity-100 ${
        correct
          ? "border-2 border-green-600"
          : selected
            ? checked
              ? "border-2 border-red-600"
              : "border-2 border-primary"
            : ""
      }`}
      onClick={onClick}
      disabled={disabled}
    >
      <span className="min-w-0 max-w-full">
        <PracticeTestText text={option} answer />
      </span>
      {checked && selected && " "}
      {checked && selected && <strong>Your answer</strong>}
      {correct && " "}
      {correct && <strong>Correct answer</strong>}
    </Button>
  );
}

function PracticeStep({
  moduleNumber,
  feedback,
  review,
  retry,
}: {
  moduleNumber: number;
  feedback: CheckedAnswer;
  review: NonNullable<CheckedAnswer["review"]>;
  retry: () => void;
}) {
  const [result, setResult] = useState<{
    answer: string;
    correct: boolean;
    explanation: string;
  } | null>(null);
  const [status, setStatus] = useState<"ready" | "checking" | "error">("ready");
  async function check(reviewAnswer: string) {
    if (status === "checking" || result) return;
    setStatus("checking");
    try {
      const response = await fetch("/api/practice-tests/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          moduleNumber,
          questionId: feedback.questionId,
          answer: feedback.answer,
          reviewAnswer,
        }),
      });
      if (!response.ok) throw Error("Check failed");
      const { correct, explanation } = await response.json();
      if (typeof correct !== "boolean" || typeof explanation !== "string")
        throw Error("Invalid feedback");
      setResult({ answer: reviewAnswer, correct, explanation });
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }
  return (
    <section
      aria-label="Check one step"
      className="mb-4 space-y-3 rounded-lg border p-4 [overflow-wrap:anywhere]"
    >
      <h4 className="font-semibold">Check one step · {review.skill}</h4>
      <p>
        Check this step before you continue. This check and the retry do not change your result.
      </p>
      <p>
        <PracticeTestText text={review.prompt} />
      </p>
      {review.choices.map((choice) => (
        <AnswerChoice
          key={choice}
          option={choice}
          selected={result?.answer === choice}
          correct={
            !!result &&
            (result.correct
              ? result.answer === choice
              : review.choices.length === 2 && result.answer !== choice)
          }
          disabled={status === "checking" || !!result}
          onClick={() => void check(choice)}
        />
      ))}
      {status === "checking" && <p role="status">Checking your answer…</p>}
      {status === "error" && <p role="alert">We could not check this step. Try again.</p>}
      {result && (
        <>
          <div role="status" className="space-y-2">
            <p className="font-semibold">
              {result.correct ? "This step is correct." : "Review this step."}
            </p>
            <p>
              <PracticeTestText text={result.explanation} />
            </p>
          </div>
          <Button
            className="h-auto max-w-full whitespace-normal"
            variant="secondary"
            onClick={retry}
          >
            Try the original question again
          </Button>
        </>
      )}
    </section>
  );
}
