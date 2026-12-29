import { useId, useRef, useState } from "react";
import {
  LESSON_REQUEST_TIMEOUT_MS,
  type LessonPracticeReceipt,
  type SharedStep,
} from "@/lib/activities/submission";
import { rationalSteps } from "@/lib/activities/rational-review";
import { WrittenReview } from "./WrittenReview";
import { LessonPracticeReview } from "./LessonPracticeReview";

export function StudentReview({
  review,
  share,
  onSharing,
}: {
  review: NonNullable<LessonPracticeReceipt["followUp"]>;
  share: LessonPracticeReceipt["share"];
  onSharing: (pending: boolean) => void;
}) {
  const prefix = useId();
  const [steps, setSteps] = useState<SharedStep[]>(share?.steps ?? []);
  const [saved, setSaved] = useState(() => share?.steps.map((item) => item.step) ?? []);
  const [pending, setPending] = useState<string>();
  const [error, setError] = useState<string>();
  const [changed, setChanged] = useState(false);
  const busy = useRef(false);

  function completed(check: SharedStep) {
    setSteps((current) =>
      current.some((item) => item.step === check.step) ? current : [...current, check],
    );
  }

  async function save(check: SharedStep) {
    if (!share || busy.current || changed || saved.includes(check.step)) return;
    busy.current = true;
    onSharing(true);
    setPending(check.step);
    setError(undefined);
    try {
      const response = await fetch("/api/activities/steps", {
        method: "POST",
        signal: AbortSignal.timeout(LESSON_REQUEST_TIMEOUT_MS),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId: share.submissionId, check }),
      });
      if (response.status === 409) setChanged(true);
      else if (!response.ok || (await response.json())?.shared !== true) setError(check.step);
      else setSaved((current) => [...current, check.step]);
    } catch {
      setError(check.step);
    } finally {
      busy.current = false;
      setPending(undefined);
      onSharing(false);
    }
  }

  const onChecked = share ? completed : undefined;
  // Worksheet 22 has only holes. Keep the written check and the original score.
  const holes = Object.entries(rationalSteps["7.4-5"]);
  const results = new Map(review.parts.map((part) => [part.partId, part.isCorrect]));
  const [first, ...others] =
    review.writtenReview && results.size === holes.length && holes.every(([id]) => results.has(id))
      ? new Set(holes.filter(([id]) => results.get(id) === false).map(([, step]) => step))
      : [];
  return (
    <>
      {review.writtenReview ? (
        <WrittenReview task={review.writtenReview} onChecked={onChecked} />
      ) : (
        review.review && (
          <LessonPracticeReview
            step={review.review}
            otherReviews={review.otherReviews}
            parts={review.parts}
            onChecked={onChecked}
          />
        )
      )}
      {first && (
        <details className="my-3">
          <summary className="cursor-pointer py-2 font-medium text-primary">
            Check holes and vertical asymptotes
          </summary>
          <LessonPracticeReview step={first} otherReviews={others} parts={review.parts} />
        </details>
      )}
      {share && steps.length > 0 && (
        <section
          aria-label="Step answers"
          className="my-3 rounded-lg border p-4 text-sm [overflow-wrap:anywhere]"
        >
          <h3 className="font-semibold">Step answers · Attempt {share.attempt}</h3>
          <p>
            Only you can see an answer until you share it with your teacher. Sharing does not change
            your saved result.
          </p>
          {steps.map((check) => (
            <div key={check.step} className="mt-3 space-y-1 border-t pt-3">
              <p id={prefix + check.step} className="font-medium">
                {check.prompt}
              </p>
              <p>First answer · {check.first.join(", ")}</p>
              {check.retry && <p>Retry · {check.retry.join(", ")}</p>}
              {saved.includes(check.step) ? (
                <p role="status">Shared with your teacher.</p>
              ) : (
                !changed && (
                  <button
                    type="button"
                    aria-describedby={prefix + check.step}
                    disabled={!!pending}
                    onClick={() => save(check)}
                    className="min-h-11 rounded-md border px-4 py-2 font-medium disabled:opacity-60"
                  >
                    {pending === check.step ? "Sharing…" : "Share this step"}
                  </button>
                )
              )}
              {error === check.step && (
                <p role="alert">The server did not confirm sharing. Try again.</p>
              )}
            </div>
          ))}
          {changed && (
            <p role="alert">
              This attempt or the saved answers changed. Reload the page to review them.
            </p>
          )}
        </section>
      )}
    </>
  );
}
