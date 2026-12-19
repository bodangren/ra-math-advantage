"use client";

import { useState, useRef } from "react";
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

type Phase = "introduction" | "assessment" | "closing";

/**
 * Implements a three-phase practice test engine with lesson selection and scoring.
 *
 * @param {PracticeTestEngineProps} props - Practice test engine configuration.
 * @returns {JSX.Element} A practice test with introduction, assessment, and closing phases.
 */
export default function PracticeTestEngine({ moduleConfig, onComplete }: PracticeTestEngineProps) {
  const [currentPhase, setCurrentPhase] = useState<Phase>("introduction");
  const [selectedLessonIds, setSelectedLessonIds] = useState<string[]>(
    moduleConfig.lessons.map((l) => l.lessonId),
  );
  const [questionCount, setQuestionCount] = useState<number>(
    Math.min(10, moduleConfig.questions.length),
  );
  const [testQuestions, setTestQuestions] = useState<StudentPracticeTestConfig["questions"]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<CheckedAnswer[]>([]);
  const [checking, setChecking] = useState(false);
  const [checkFailed, setCheckFailed] = useState(false);
  const [retry, setRetry] = useState<"ready" | "right" | "wrong" | null>(null);
  const current = testQuestions[currentQuestionIndex];
  const feedback = answers[currentQuestionIndex];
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

  const attemptId = useRef("");
  const startedAt = useRef(0);
  const filteredQuestions = filterQuestionsByLessonIds(moduleConfig.questions, selectedLessonIds);
  const availableQuestions = filteredQuestions.length;
  const handleStartTest = (event: React.MouseEvent<HTMLButtonElement>) => {
    attemptId.current = crypto.randomUUID();
    startedAt.current = event.timeStamp;
    hasCalledOnCompleteRef.current = false;
    const sample = drawRandomQuestions(filteredQuestions, questionCount);
    setTestQuestions(
      sample.map((q) => ({
        ...q,
        choices: drawRandomQuestions(q.choices, q.choices.length),
      })),
    );
    setAnswers([]);
    setCurrentQuestionIndex(0);
    setCurrentPhase("assessment");
  };

  const handleAnswerQuestion = async (answer: string) => {
    if (!current || feedback || checking) return;
    setChecking(true);
    setCheckFailed(false);
    const submitted = { questionId: current.id, answer };
    try {
      const response = await fetch("/api/practice-tests/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moduleNumber: moduleConfig.moduleNumber, ...submitted }),
      });
      if (!response.ok) throw new Error("Answer check failed");
      const { correct, correctAnswer, explanation, review } = await response.json();
      if (
        !current.choices.includes(correctAnswer) ||
        correct !== (correctAnswer === answer) ||
        typeof explanation !== "string"
      )
        throw new Error("Invalid practice feedback");
      setAnswers([...answers, { ...submitted, correct, correctAnswer, explanation, review }]);
    } catch {
      setCheckFailed(true);
    } finally {
      setChecking(false);
    }
  };

  const handleContinueQuestion = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (!feedback) return;
    setRetry(null);
    if (currentQuestionIndex < testQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setCurrentPhase("closing");
      if (onComplete && !hasCalledOnCompleteRef.current) {
        hasCalledOnCompleteRef.current = true;
        onComplete({
          attemptId: attemptId.current,
          answers: answers.map(({ questionId, answer }) => ({ questionId, answer })),
          durationSeconds: Math.floor((event.timeStamp - startedAt.current) / 1000),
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
    <div className="max-w-4xl mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle>
            {currentPhase === "introduction"
              ? moduleConfig.phaseContent.introduction.heading
              : `Module ${moduleConfig.moduleNumber} Practice Test`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {currentPhase === "introduction" && (
            <div>
              <p className="mb-2">This practice test is ungraded.</p>
              <p className="text-lg mb-6">{moduleConfig.phaseContent.introduction.body}</p>

              <div className="mb-6">
                <h3 className="text-md font-semibold mb-3">
                  {moduleConfig.messaging.selectLessons}
                </h3>
                <div className="flex gap-2 mb-3">
                  <Button variant="secondary" size="sm" onClick={handleSelectAllLessons}>
                    Select All
                  </Button>
                  <Button variant="secondary" size="sm" onClick={handleClearAllLessons}>
                    Clear All
                  </Button>
                </div>
                <div className="space-y-2">
                  {moduleConfig.lessons.map((lesson) => (
                    <div key={lesson.lessonId} className="flex items-center gap-2">
                      <Checkbox
                        id={lesson.lessonId}
                        checked={selectedLessonIds.includes(lesson.lessonId)}
                        onCheckedChange={() => handleToggleLesson(lesson.lessonId)}
                      />
                      <Label htmlFor={lesson.lessonId}>{lesson.title}</Label>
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
              <h3 className="text-lg font-semibold mb-4">{current.prompt}</h3>
              <div className="space-y-3 mb-6">
                {current.choices.map((option) => (
                  <Button
                    key={option}
                    variant="secondary"
                    className={`h-auto w-full whitespace-normal justify-start text-left ${
                      retry !== "ready" && feedback?.correctAnswer === option
                        ? "border-2 border-green-600"
                        : ""
                    }`}
                    onClick={() => {
                      if (retry === "ready" && feedback)
                        setRetry(option === feedback.correctAnswer ? "right" : "wrong");
                      else void handleAnswerQuestion(option);
                    }}
                    disabled={checking || (!!feedback && retry !== "ready")}
                  >
                    {option}
                  </Button>
                ))}
              </div>
              {checking && <p role="status">Checking your answer…</p>}
              {checkFailed && <p role="alert">We could not check your answer. Try again.</p>}
              {retry === "ready" && <p role="status">Try again. Your first answer still counts.</p>}
              {feedback && retry !== "ready" && (
                <div className="mb-4">
                  <div role="status" className="mb-4">
                    <p className="text-lg font-semibold mb-2">
                      {retry === "right"
                        ? "Correct on retry."
                        : retry === "wrong"
                          ? "Check the explanation again."
                          : feedback.correct
                            ? moduleConfig.phaseContent.assessment.correctFeedback
                            : moduleConfig.phaseContent.assessment.incorrectFeedback}
                    </p>
                    {!feedback.correct && <p>The correct answer is {feedback.correctAnswer}.</p>}
                    <p className="text-sm text-muted-foreground">{feedback.explanation}</p>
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
                  <Button onClick={handleContinueQuestion}>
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
                <h3 className="text-md font-semibold mb-3">
                  {moduleConfig.phaseContent.closing.scoreLabel}
                </h3>
                <div className="text-4xl font-bold mb-2">
                  {score}/{testQuestions.length}
                </div>
                <div className="text-lg text-gray-600">
                  {testQuestions.length > 0 ? Math.round((score / testQuestions.length) * 100) : 0}%
                </div>
              </div>
              <div className="mb-6">
                <h3 className="text-md font-semibold mb-3">
                  {moduleConfig.phaseContent.closing.perLessonBreakdownLabel}
                </h3>
                <div className="space-y-2">
                  {perLessonBreakdown.map((data) => (
                    <div key={data.lessonId} className="flex justify-between">
                      <span>{data.lessonTitle}</span>
                      <span>
                        {data.correct}/{data.total}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => setCurrentPhase("introduction")}>
                  {moduleConfig.phaseContent.closing.retryButton}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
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
  const [result, setResult] = useState<{ correct: boolean; explanation: string } | null>(null);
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
      setResult({ correct, explanation });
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
      <p>Check this step before you continue. This check and the retry do not change your score.</p>
      <p>{review.prompt}</p>
      {review.choices.map((choice) => (
        <Button
          key={choice}
          className="h-auto w-full whitespace-normal text-left justify-start"
          variant="secondary"
          disabled={status === "checking" || !!result}
          onClick={() => void check(choice)}
        >
          {choice}
        </Button>
      ))}
      {status === "checking" && <p role="status">Checking your answer…</p>}
      {status === "error" && <p role="alert">We could not check this step. Try again.</p>}
      {result && (
        <>
          <div role="status" className="space-y-2">
            <p className="font-semibold">
              {result.correct ? "This step is correct." : "Review this step."}
            </p>
            <p>{result.explanation}</p>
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
