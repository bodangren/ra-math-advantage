"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { studentLessonPath } from "@/lib/student/navigation";
import type { PracticeTestQuestion, PracticeTestUnitConfig } from "@/lib/practice-tests/types";
import {
  filterQuestionsByLessonIds,
  drawRandomQuestions,
  shuffleAnswers,
} from "@/lib/practice-tests/question-banks";

interface TestResult {
  unitNumber: number;
  lessonsTested: string[];
  questionCount: number;
  score: number;
  perLessonBreakdown: Array<{ lessonId: string; correct: number; total: number }>;
}

interface PracticeTestEngineProps {
  unitConfig: PracticeTestUnitConfig;
  onStart?: () => void;
  onComplete?: (result: TestResult) => void | Promise<void>;
}

type Question = PracticeTestQuestion & ReturnType<typeof shuffleAnswers>;

export default function PracticeTestEngine({
  unitConfig,
  onStart,
  onComplete,
}: PracticeTestEngineProps) {
  const { lessons, unitNumber, unitTitle } = unitConfig;
  const allIds = lessons.map((lesson) => lesson.id);
  const [selected, setSelected] = useState(allIds);
  const available = filterQuestionsByLessonIds(unitConfig.questions, selected);
  const [requested, setRequested] = useState<number | "">(10);
  const count =
    requested === "" && available.length ? "" : Math.min(Number(requested), available.length);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<TestResult>();
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const current = questions[index];
  const choice = answers[index];
  const answered = choice !== undefined;
  const heading = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    (feedback.current ?? heading.current)?.focus();
  }, [current, choice, result]);

  function start() {
    if (!count) return;
    const drawn = drawRandomQuestions(available, count);
    setQuestions(drawn.map((question) => ({ ...question, ...shuffleAnswers(question) })));
    onStart?.();
  }

  async function advance() {
    if (!answered || result) return;
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      return;
    }

    const perLessonBreakdown = lessons.flatMap(({ id }) => {
      let total = 0;
      let correct = 0;
      questions.forEach((question, i) => {
        if (question.lessonId !== id) return;
        total++;
        if (answers[i] === question.correctIndex) correct++;
      });
      return total ? [{ lessonId: id, correct, total }] : [];
    });
    const completed = {
      unitNumber,
      lessonsTested: perLessonBreakdown.map(({ lessonId }) => lessonId),
      questionCount: questions.length,
      score: perLessonBreakdown.reduce((sum, lesson) => sum + lesson.correct, 0),
      perLessonBreakdown,
    };
    setResult(completed);
    if (!onComplete) return;
    setSaveState("saving");
    try {
      await onComplete(completed);
      setSaveState("saved");
    } catch {
      setSaveState("failed");
    }
  }

  function retry() {
    setQuestions([]);
    setIndex(0);
    setAnswers([]);
    setResult(undefined);
    setSaveState("idle");
  }

  return (
    <div className="mx-auto max-w-3xl px-3 sm:px-6">
      <Card>
        <CardHeader className="p-4 sm:p-6">
          <p className="text-sm text-muted-foreground">Unit {unitNumber} practice test</p>
          <h1 className="text-xl font-semibold">{unitTitle}</h1>
        </CardHeader>
        <CardContent className="space-y-5 px-4 sm:px-6">
          {result ? (
            <>
              <h2 tabIndex={-1} ref={heading} className="text-2xl font-bold">
                Score {result.score} of {result.questionCount} (
                {Math.round((100 * result.score) / result.questionCount)}%)
              </h2>
              {saveState === "saving" && <p role="status">Saving results…</p>}
              {saveState === "saved" && <p role="status">Results saved.</p>}
              {saveState === "failed" && (
                <p role="alert">
                  The app could not confirm the save. Keep this page open to review your score.
                </p>
              )}
              <ul className="divide-y">
                {result.perLessonBreakdown.map(({ lessonId, correct, total }) => {
                  const title = lessons.find((lesson) => lesson.id === lessonId)?.title;
                  return (
                    <li
                      key={lessonId}
                      className="flex flex-wrap items-baseline justify-between gap-2 py-3"
                    >
                      {correct < total ? (
                        <Link
                          className="font-medium text-primary underline underline-offset-4"
                          href={studentLessonPath(lessonId)}
                        >
                          Review {title}
                        </Link>
                      ) : (
                        <span>{title}</span>
                      )}
                      <span className="tabular-nums">
                        {correct} of {total} correct
                      </span>
                    </li>
                  );
                })}
              </ul>
              <Button onClick={retry} disabled={saveState === "saving"}>
                Retry Test
              </Button>
            </>
          ) : current ? (
            <>
              <p id="question-number" className="text-sm text-muted-foreground">
                Question {index + 1} of {questions.length}
              </p>
              <h2
                tabIndex={-1}
                ref={heading}
                aria-describedby="question-number"
                className="text-lg font-semibold"
              >
                {current.prompt}
              </h2>
              <div className="space-y-3">
                {current.choices.map((option, i) => {
                  const correct = answered && i === current.correctIndex;
                  const wrong = choice === i && !correct;
                  return (
                    <Button
                      key={i}
                      id={correct ? "correct-choice" : undefined}
                      variant="outline"
                      className={`h-auto min-h-12 w-full flex-wrap justify-start whitespace-normal px-3 py-2 text-left [overflow-wrap:anywhere] disabled:opacity-100 ${wrong ? "border-2 border-red-600" : correct ? "border-2 border-green-600" : ""}`}
                      disabled={answered}
                      onClick={() => setAnswers([...answers, i])}
                    >
                      <span>{option}</span>
                      {wrong && (
                        <span className="flex items-center gap-1 font-semibold">
                          <X aria-hidden="true" />
                          Your answer was incorrect
                        </span>
                      )}
                      {correct && (
                        <span className="flex items-center gap-1 font-semibold">
                          <Check aria-hidden="true" />
                          Correct answer
                        </span>
                      )}
                    </Button>
                  );
                })}
              </div>
              {answered && (
                <div className="space-y-3">
                  <p
                    ref={feedback}
                    tabIndex={-1}
                    aria-describedby="correct-choice answer-explanation"
                    className="font-semibold"
                  >
                    {choice === current.correctIndex ? "Correct." : "Incorrect."}
                  </p>
                  <p id="answer-explanation">{current.explanation}</p>
                  <Button onClick={() => void advance()}>
                    {index + 1 === questions.length ? "Show results" : "Continue"}
                  </Button>
                </div>
              )}
            </>
          ) : (
            <>
              <h2 id="lessons" tabIndex={-1} ref={heading} className="text-lg font-semibold">
                Select lessons
              </h2>
              <fieldset aria-labelledby="lessons" className="min-w-0">
                <div className="mb-2 flex flex-wrap gap-2">
                  <Button variant="secondary" onClick={() => setSelected(allIds)}>
                    Select All
                  </Button>
                  <Button variant="secondary" onClick={() => setSelected([])}>
                    Clear All
                  </Button>
                </div>
                <div className="grid gap-x-4 sm:grid-cols-2">
                  {lessons.map(({ id, title }) => (
                    <div key={id} className="flex items-center gap-3">
                      <Checkbox
                        id={id}
                        checked={selected.includes(id)}
                        onCheckedChange={(checked) =>
                          setSelected(
                            checked ? [...selected, id] : selected.filter((item) => item !== id),
                          )
                        }
                      />
                      <Label
                        className="flex min-h-11 flex-1 cursor-pointer items-center py-2 leading-snug"
                        htmlFor={id}
                      >
                        {title}
                      </Label>
                    </div>
                  ))}
                </div>
              </fieldset>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="space-y-2">
                  <Label htmlFor="question-count">Number of questions</Label>
                  <Input
                    id="question-count"
                    className="w-24"
                    type="number"
                    min={available.length ? 1 : 0}
                    max={available.length}
                    disabled={!available.length}
                    aria-describedby="question-limit"
                    value={count}
                    onChange={(event) =>
                      setRequested(
                        event.target.value === ""
                          ? ""
                          : Math.min(
                              available.length,
                              Math.max(1, Math.floor(event.target.valueAsNumber)),
                            ),
                      )
                    }
                  />
                  <p id="question-limit" className="text-sm text-muted-foreground" role="status">
                    {!selected.length
                      ? "Select at least one lesson."
                      : !available.length
                        ? "These lessons have no practice questions."
                        : `${available.length} ${available.length === 1 ? "question" : "questions"} available.`}
                  </p>
                </div>
                <Button disabled={!count} onClick={start}>
                  Start Test
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
