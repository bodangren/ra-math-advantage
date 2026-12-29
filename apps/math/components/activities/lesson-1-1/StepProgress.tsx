"use client";

import { stepLeftText } from "@/lib/practice/outcome";
import { normalizeMathInput } from "@math-platform/practice-core";
import { useEffect, useId, useRef, useState } from "react";
import { normalizeFraction } from "@/lib/activities/lesson-1-1-practice";
import { LESSON_REQUEST_TIMEOUT_MS, type LessonPracticeReceipt } from "@/lib/activities/submission";

type Step = NonNullable<LessonPracticeReceipt["stepProgress"]>[number];
type View = { student?: boolean; onChecking?: (busy: boolean) => void };

function StepItem({ step, student, onChecking }: View & { step: Step }) {
  const [updated, setUpdated] = useState<Step>();
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState<"ready" | "saving" | "retry" | "stale">("ready");
  const busy = useRef(false);
  const prompt = useId();
  const feedback = useRef<HTMLDivElement>(null);
  const { title, lesson, example, correct, nextExample, nextCheck, lastCheck } = updated ?? step;
  const skipsQuestions = ["1.4", "1.5", "2.4", "7.4"].includes(lesson);
  // Send the same notation that the server will return. Keep saved responses unchanged.
  const input = normalizeMathInput(answer.trim()).replace(/[ｘｙＸＹ＝！]/g, (character) =>
    String.fromCharCode(character.charCodeAt(0) - 0xfee0),
  );
  const value = input.replace(
    /^([xy]\s*(?:!=|≠|=)\s*)?([+-]?\d+\s*\/\s*[+-]\d+)$/i,
    (raw, prefix = "", fraction: string) => {
      const normalized = normalizeFraction(fraction.replace(/\s/g, ""));
      return normalized ? prefix + normalized : raw;
    },
  );
  const locked = status === "saving" || status === "stale";
  const canCheck = !locked && value.length > 0 && value.length <= 100;

  useEffect(() => {
    if (updated) feedback.current?.focus();
  }, [updated]);

  async function check() {
    if (!student || !nextCheck || !canCheck || busy.current) return;
    busy.current = true;
    onChecking?.(true);
    setStatus("saving");
    try {
      const { submissionId, number } = nextCheck;
      const response = await fetch("/api/activities/step-practice", {
        method: "POST",
        signal: AbortSignal.timeout(LESSON_REQUEST_TIMEOUT_MS),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId, number, answer: value }),
      });
      if (response.status === 409) {
        setStatus("stale");
        return;
      }
      if (!response.ok) throw new Error();
      const { step: saved }: { step?: Step } = await response.json();
      if (
        saved?.lesson !== lesson ||
        saved.title !== title ||
        saved.lastCheck?.number !== number ||
        saved.lastCheck.answer !== value ||
        saved.lastCheck.prompt !== nextCheck.prompt ||
        typeof saved.lastCheck.correct !== "boolean" ||
        !saved.lastCheck.explain ||
        !Number.isInteger(saved.correct) ||
        saved.correct < 0 ||
        saved.correct > 3
      )
        throw new Error();
      setUpdated(saved);
      setAnswer("");
      setStatus("ready");
    } catch {
      setStatus("retry");
    } finally {
      busy.current = false;
      onChecking?.(false);
    }
  }

  return (
    <li className="space-y-2 py-2 last:pb-0">
      <strong>{title}</strong>
      <p>
        Missed in Lesson {lesson} · Example {example}
      </p>
      <div ref={feedback} tabIndex={-1} role="status" aria-atomic="true">
        <p>{stepLeftText(correct)}</p>
        {lastCheck && (
          <div className="my-2 rounded-md bg-secondary p-3 text-secondary-foreground">
            <p className="font-semibold">Saved answer · Question {lastCheck.number}</p>
            <p>{lastCheck.prompt}</p>
            <p>Answer · {lastCheck.answer}</p>
            <p className="font-semibold">{lastCheck.correct ? "Correct." : "Not correct."}</p>
            <p>{lastCheck.explain}</p>
          </div>
        )}
        {correct === 3 ? (
          <p className="font-semibold">Practice goal met</p>
        ) : nextExample !== undefined ? (
          <p>
            Try Example {nextExample} in Lesson {lesson}.
          </p>
        ) : (
          student && !nextCheck && <p>Ask your teacher for help with this step.</p>
        )}
      </div>
      {student && correct < 3 && nextExample === undefined && nextCheck && (
        <fieldset className="min-w-0 space-y-2 border-t pt-2">
          <legend className="font-semibold">
            Extra practice · Question {nextCheck.number}
            {!skipsQuestions && " of 24"}
          </legend>
          {skipsQuestions && <p>We skip some numbers to avoid repeated questions.</p>}
          <p>Your teacher can see your answer. It affects only your practice count.</p>
          <p id={prompt}>{nextCheck.prompt}</p>
          <label className="block">
            Answer to question {nextCheck.number}
            <input
              aria-describedby={prompt}
              className="mt-1 block min-h-11 w-full max-w-sm rounded-md border bg-background p-2"
              autoComplete="off"
              spellCheck={false}
              maxLength={100}
              value={answer}
              disabled={locked}
              onChange={(event) => {
                setAnswer(event.target.value);
                if (status === "retry") setStatus("ready");
              }}
              onKeyDown={(event) => {
                if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
                event.preventDefault();
                if (!event.repeat) void check();
              }}
            />
          </label>
          {status === "stale" ? (
            <p role="alert">This question has changed. Reload this page to continue.</p>
          ) : (
            <>
              {status === "retry" && (
                <p role="alert">We could not confirm your answer. Try again.</p>
              )}
              <button
                type="button"
                disabled={!canCheck}
                onClick={check}
                className="min-h-11 rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground disabled:opacity-60"
              >
                {status === "saving"
                  ? "Checking…"
                  : status === "retry"
                    ? "Retry answer"
                    : "Check answer"}
              </button>
            </>
          )}
        </fieldset>
      )}
    </li>
  );
}

export function StepProgress({
  steps,
  student,
  onChecking,
}: View & { steps?: LessonPracticeReceipt["stepProgress"] }) {
  if (!steps?.length) return null;
  return (
    <section
      aria-label="Progress on earlier steps"
      className="min-w-0 space-y-2 rounded-lg border p-3 text-sm [overflow-wrap:anywhere]"
    >
      <h3 className="font-semibold">Progress on earlier steps</h3>
      <p>
        Only first attempts without help count. Corrections do not count. This practice gives no
        mastery credit.
      </p>
      <ul className="divide-y">
        {steps.map((step) => (
          <StepItem
            key={[
              student,
              step.lesson,
              step.title,
              step.example,
              step.nextCheck?.submissionId,
              step.nextCheck?.number,
            ].join(":")}
            step={step}
            student={student}
            onChecking={onChecking}
          />
        ))}
      </ul>
    </section>
  );
}
