"use client";

import { outcomeText } from "@/lib/practice/outcome";
import { useEffect, useRef, useState, useMemo } from "react";
import { z } from "zod";
import { FieldVerdict } from "@/components/activities/lesson-1-1/FieldVerdict";
import { shuffleQuizOptions } from "@/lib/activities/quiz-order";
import {
  createServerOwnedActivitySubmission,
  type SubmitActivityInput,
} from "@/lib/activities/submission";

const question = z
  .object({
    id: z.string(),
    prompt: z.string(),
    type: z.literal("multiple_choice"),
    options: z.array(z.string()),
  })
  .strict();
const questionsSchema = z.tuple([
  question.extend({ id: z.literal("discriminant-purpose") }),
  question.extend({ id: z.literal("zero-discriminant-real-solution-count") }),
]);
const gradeSchema = z.object({
  submissionId: z.string().trim().min(1),
  score: z.number().int().min(0).max(2),
  maxScore: z.literal(2),
});
const receiptSchema = gradeSchema
  .extend({
    answers: z.strictObject({
      "discriminant-purpose": z.string(),
      "zero-discriminant-real-solution-count": z.string(),
    }),
  })
  .strict();

const mark = z.strictObject({ correct: z.boolean(), explanation: z.string().trim().min(1) });
const feedbackSchema = z.strictObject({
  "discriminant-purpose": mark,
  "zero-discriminant-real-solution-count": mark,
});

type QuizInput = SubmitActivityInput & { answers: Record<string, string> };

// The lesson owns the request so a reopened phase can wait for the same response.
export function useLesson16Submission() {
  const pending = useRef<
    | { input: QuizInput; request?: ReturnType<typeof createServerOwnedActivitySubmission> }
    | undefined
  >(undefined);
  return useMemo(
    () => ({
      answers(activityId: string) {
        return pending.current?.input.activityId === activityId
          ? pending.current.input.answers
          : undefined;
      },
      clear(activityId: string) {
        if (pending.current?.input.activityId === activityId) pending.current = undefined;
      },
      async save(input: QuizInput) {
        if (pending.current?.input.activityId !== input.activityId) pending.current = { input };
        const entry = pending.current;
        entry.request ??= createServerOwnedActivitySubmission(entry.input);
        const result = await entry.request;
        const saved = result.success && gradeSchema.safeParse(result);
        if (!saved || !saved.success) {
          entry.request = undefined;
          return null;
        }
        return saved.data;
      },
    }),
    [],
  );
}

export function Lesson16Quiz({
  submission,
  activityId,
  questions,
  quizSeed,
  onSaved,
}: {
  submission?: ReturnType<typeof useLesson16Submission>;
  activityId: string;
  questions: unknown;
  quizSeed?: number;
  onSaved?: (activityId: string) => void;
}) {
  const parsed = questionsSchema.safeParse(questions);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [grade, setGrade] = useState<z.infer<typeof gradeSchema>>();
  const [state, setState] = useState<"loading" | "ready" | "saving" | "read-error" | "save-error">(
    "loading",
  );
  const [readAttempt, setReadAttempt] = useState(0);
  const [review, setReview] = useState<
    "editing" | "checking" | "failed" | z.infer<typeof feedbackSchema>
  >("checking");
  const feedback = typeof review === "object" ? review : undefined;
  const [practice, setPractice] = useState(false);
  const activeRequest = useRef<AbortController | null>(null);
  const local = useLesson16Submission();
  const pending = submission ?? local;
  useEffect(() => {
    if (!onSaved) return;
    const request = new AbortController();
    activeRequest.current = request;
    async function restore() {
      try {
        const response = await fetch(
          `/api/activities/submissions?activityId=${encodeURIComponent(activityId)}&receipt=lesson-1-6-quiz`,
          { signal: request.signal },
        );
        if (!response.ok) throw new Error();
        const receipt = receiptSchema.nullable().parse(await response.json());
        if (request.signal.aborted) return;
        if (receipt) {
          const quiz = questionsSchema.parse(questions);
          if (!quiz.every(({ id, options }) => options.includes(receipt.answers[id])))
            throw new Error();
          pending.clear(activityId);
          setGrade(receipt);
          setAnswers(receipt.answers);
          onSaved?.(activityId);
        } else {
          const frozen = pending.answers(activityId);
          if (frozen) {
            setAnswers(frozen);
            setState("save-error");
            return;
          }
        }
        setState("ready");
      } catch {
        if (!request.signal.aborted) setState("read-error");
      }
    }
    void restore();
    return () => request.abort();
  }, [activityId, onSaved, pending, questions, readAttempt]);

  // A failed review can only repeat this read. It never replays the graded submission.
  useEffect(() => {
    if (!grade || review !== "checking") return;
    let active = true;
    async function readFeedback(saved: z.infer<typeof gradeSchema>) {
      try {
        const response = await fetch("/api/activities/submissions/lesson-1-6-review", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            activityId,
            submissionId: saved.submissionId,
            answers: practice ? answers : undefined,
          }),
        });
        if (!response.ok) throw new Error();
        const result = feedbackSchema.parse(await response.json());
        if (
          !practice &&
          Object.values(result).filter((mark) => mark.correct).length !== saved.score
        )
          throw new Error();
        if (active) setReview(result);
      } catch {
        if (active) setReview("failed");
      }
    }
    void readFeedback(grade);
    return () => {
      active = false;
    };
  }, [activityId, grade, practice, answers, review]);

  if (!parsed.success) return <p role="alert">The quiz is unavailable.</p>;
  const publicQuestions =
    quizSeed === undefined ? parsed.data : shuffleQuizOptions(parsed.data, quizSeed);
  async function submit() {
    if (!onSaved || grade || state === "saving") return;
    setState("saving");
    const active = activeRequest.current;
    const saved = await pending.save({
      activityId,
      mode: "independent_practice",
      status: "submitted",
      attemptNumber: 1,
      idempotencyKey: `lesson-1-6-quiz:${activityId}`,
      submittedAt: new Date().toISOString(),
      answers,
      parts: publicQuestions.map(({ id }) => ({ partId: id, rawAnswer: answers[id] })),
    });
    if (active?.signal.aborted) return;
    if (!saved) {
      setState("save-error");
      return;
    }
    pending.clear(activityId);
    setGrade(saved);
    setState("ready");
    onSaved(activityId);
  }

  return (
    <div data-testid="comprehension-quiz" className="space-y-4">
      {grade && <p role="status">Result · {outcomeText(grade.score, grade.maxScore)}</p>}
      {practice && <p>Practice only. Your saved result will not change.</p>}
      {publicQuestions.map(({ id, prompt, options }) => (
        <fieldset
          key={id}
          disabled={!onSaved || state !== "ready" || (!!grade && review !== "editing")}
        >
          <legend>{prompt}</legend>
          {options.map((option) => (
            <label className="flex min-h-11 items-center gap-2" key={option}>
              <input
                type="radio"
                name={id}
                value={option}
                checked={answers[id] === option}
                onChange={() => setAnswers((previous) => ({ ...previous, [id]: option }))}
              />{" "}
              {option}
            </label>
          ))}
          {feedback && (
            <div className="mt-2">
              <FieldVerdict id={id + "-verdict"} correct={feedback[id].correct} />
              <p>{feedback[id].explanation}</p>
            </div>
          )}
        </fieldset>
      ))}
      {grade ? (
        <div aria-live="polite">
          {review === "checking" && <p>Checking answers…</p>}
          {review === "failed" && (
            <>
              <p role="alert">We could not load your feedback. Your answers are saved.</p>
              <button className="underline" type="button" onClick={() => setReview("checking")}>
                Load feedback again
              </button>
            </>
          )}
          {feedback && (
            <button
              type="button"
              className="rounded-md bg-primary px-4 py-2 text-primary-foreground"
              onClick={() => {
                setAnswers({});
                setReview("editing");
                setPractice(true);
              }}
            >
              Try again
            </button>
          )}
          {review === "editing" && (
            <button
              type="button"
              className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
              disabled={publicQuestions.some(({ id }) => !answers[id])}
              onClick={() => setReview("checking")}
            >
              Check answers
            </button>
          )}
        </div>
      ) : (
        onSaved &&
        (state === "read-error" ? (
          <button
            type="button"
            onClick={() => {
              setState("loading");
              setReadAttempt((n) => n + 1);
            }}
          >
            Load saved quiz again
          </button>
        ) : (
          <button
            type="button"
            className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
            disabled={
              state === "loading" ||
              state === "saving" ||
              publicQuestions.some(({ id }) => !answers[id])
            }
            onClick={() => void submit()}
          >
            {state === "save-error" ? "Try again" : "Submit quiz"}
          </button>
        ))
      )}
      {(state === "save-error" || state === "read-error") && (
        <p role="alert">
          {state === "read-error"
            ? "We could not load your saved quiz."
            : "We could not confirm the save. Try again with the same answers."}
        </p>
      )}
    </div>
  );
}
