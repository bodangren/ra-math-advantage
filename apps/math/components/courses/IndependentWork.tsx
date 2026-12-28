"use client";
import { lazy, Suspense, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { PracticeSubmissionEnvelope } from "@math-platform/practice-core/contract";
import { ActivityRenderer } from "@/components/lesson/ActivityRenderer";
import { LESSON11_COMPONENT, type Lesson11PublicProps } from "@/lib/activities/lesson-1-1-practice";
import {
  submitActivity,
  LESSON_ANSWER_CHANGED,
  LESSON_PRACTICE_CHANGED,
  LESSON_SIGN_IN_REQUIRED,
} from "@/lib/activities/submission";

export type IndependentWorkData = {
  activityId: string;
  props: Lesson11PublicProps;
  feedback: { id: string; correct: boolean; hint: string; explanation: string }[];
};
// A closed course shows the saved answers. Without onSubmit the exercise offers no correction.
const SavedExercise = lazy(() =>
  import("@/components/activities/lesson-1-1/Lesson11PracticeActivity").then((m) => ({
    default: m.Lesson11PracticeActivity,
  })),
);
const shownByExercise = [LESSON_ANSWER_CHANGED, LESSON_PRACTICE_CHANGED, LESSON_SIGN_IN_REQUIRED];

export function IndependentWork({
  work,
  profileId,
  canSave,
}: {
  work: IndependentWorkData;
  profileId: string;
  canSave: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const pending = useRef<{ time?: string; key: string }>(undefined);
  async function submit(payload: unknown) {
    const { answers, attemptNumber, submittedAt, timing } = payload as PracticeSubmissionEnvelope;
    // A retry sends the same time. Use the same key, so that the server saves one attempt.
    if (pending.current?.time !== submittedAt)
      pending.current = { time: submittedAt, key: crypto.randomUUID() };
    setError("");
    const result = await submitActivity({
      activityId: work.activityId,
      lessonUser: profileId,
      mode: "independent_practice",
      answers,
      attemptNumber,
      submittedAt,
      timing,
      idempotencyKey: pending.current?.key,
    });
    if (!result.success) {
      if (!shownByExercise.includes(result.error)) setError(result.error);
      throw new Error(result.error);
    }
    // Load the hints and worked solutions for this attempt.
    router.refresh();
    return result.receipt;
  }
  const { feedback, activityId, props } = work;
  return (
    <>
      {canSave ? (
        <ActivityRenderer
          componentKey={LESSON11_COMPONENT}
          activityId={activityId}
          mode="practice"
          activityProps={{ ...props, lessonUser: profileId }}
          onSubmit={submit}
          onSubmissionRestored={() => {}}
        />
      ) : (
        <Suspense fallback={<p>Loading activity…</p>}>
          <SavedExercise
            {...props}
            activityId={activityId}
            mode="practice"
            lessonUser={profileId}
            onSubmissionRestored={() => {}}
          />
        </Suspense>
      )}
      {error && <p role="alert">{error}</p>}
      {feedback.length > 0 && (
        <section aria-label="Feedback" className="space-y-3">
          <h3 className="text-lg font-semibold">Feedback on your latest answers</h3>
          <ol className="space-y-3">
            {feedback.map(({ id, correct, hint, explanation }, index) => (
              <li key={id} className="rounded-lg border border-border p-3">
                <p className="font-semibold">
                  Question {index + 1} · {correct ? "Correct" : "Not correct"}
                </p>
                {!correct && <p>Hint: {hint}</p>}
                <details>
                  <summary className="cursor-pointer py-2 font-medium text-primary">
                    Show the worked solution
                  </summary>
                  <p>{explanation}</p>
                </details>
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  );
}
