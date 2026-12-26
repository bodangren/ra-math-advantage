"use client";

import { useEffect, useRef, useState } from "react";
import { z } from "zod";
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
  submissionId: z.string().min(1),
  score: z.number().int().min(0).max(2),
  maxScore: z.literal(2),
});
const receiptSchema = gradeSchema.extend({
  answers: z.object({
    "discriminant-purpose": z.string(),
    "zero-discriminant-real-solution-count": z.string(),
  }),
});

export function Lesson16Quiz({
  activityId,
  questions,
  quizSeed,
  onSaved,
}: {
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
  const pending = useRef<SubmitActivityInput | undefined>(undefined);
  useEffect(() => {
    if (!onSaved) return;
    let active = true;
    async function restore() {
      try {
        const response = await fetch(
          `/api/activities/submissions?activityId=${encodeURIComponent(activityId)}&receipt=lesson-1-6-quiz`,
        );
        if (!response.ok) throw new Error();
        const receipt = receiptSchema.nullable().parse(await response.json());
        if (!active) return;
        if (receipt) {
          setGrade(receipt);
          setAnswers(receipt.answers);
          onSaved?.(activityId);
        }
        setState("ready");
      } catch {
        if (active) setState("read-error");
      }
    }
    void restore();
    return () => {
      active = false;
    };
  }, [activityId, onSaved, readAttempt]);

  if (!parsed.success) return <p role="alert">The quiz is unavailable.</p>;
  const publicQuestions =
    quizSeed === undefined ? parsed.data : shuffleQuizOptions(parsed.data, quizSeed);
  async function submit() {
    if (!onSaved || grade || state === "saving") return;
    pending.current ??= {
      activityId,
      mode: "independent_practice",
      status: "submitted",
      attemptNumber: 1,
      idempotencyKey: `lesson-1-6-quiz:${activityId}`,
      submittedAt: new Date().toISOString(),
      answers,
      parts: publicQuestions.map(({ id }) => ({ partId: id, rawAnswer: answers[id] })),
    };
    setState("saving");
    const result = await createServerOwnedActivitySubmission(pending.current);
    const saved = result.success && gradeSchema.safeParse(result);
    if (!saved || !saved.success) {
      setState("save-error");
      return;
    }
    setGrade(saved.data);
    setState("ready");
    onSaved(activityId);
  }

  return (
    <div data-testid="comprehension-quiz" className="space-y-4">
      {publicQuestions.map(({ id, prompt, options }) => (
        <fieldset key={id} disabled={!onSaved || state !== "ready" || Boolean(grade)}>
          <legend>{prompt}</legend>
          {options.map((option) => (
            <label className="block py-1" key={option}>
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
        </fieldset>
      ))}
      {grade ? (
        <p role="status">
          Score {grade.score} of {grade.maxScore}
        </p>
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
            : "We could not save your quiz."}
        </p>
      )}
    </div>
  );
}
