"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { WorkedAcknowledgementSchema } from "@math-platform/practice-core/submission-schema";
import { FillInTheBlank, type FillInTheBlankProps } from "@math-platform/activity-components";

import type { SrsSession } from "@math-platform/srs-engine/contract";
import type { ResolvedQueueItem } from "@/convex/queue/queue";

interface PracticeItem {
  activityId?: string;
  mode?: "worked_example" | "guided_practice" | "independent_practice";
  componentKey: string;
  props: Record<string, unknown>;
  attemptNumber?: number;
  lastQuestion?: boolean;
}

interface PracticeSessionProviderProps {
  session: SrsSession;
  queue: ResolvedQueueItem[];
  studentId: string;
  pilotActivities?: PracticeItem[];
}

export function PracticeSessionProvider({
  queue,
  studentId,
  pilotActivities = [],
}: PracticeSessionProviderProps) {
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const pilotIds = new Set(pilotActivities.map((activity) => activity.activityId));
  const activeItems =
    (pilotActivities.length === 3 &&
      pilotActivities[0].mode === "worked_example" &&
      pilotActivities[1].mode === "guided_practice" &&
      pilotActivities[2].mode === "independent_practice") ||
    (pilotActivities.length === 2 &&
      pilotActivities[0].mode === "guided_practice" &&
      pilotActivities[1].mode === "independent_practice") ||
    (pilotActivities.length === 1 && pilotActivities[0].mode === "independent_practice")
      ? [
          ...pilotActivities,
          ...queue.filter(
            (queueItem) => !queueItem.activityId || !pilotIds.has(queueItem.activityId),
          ),
        ]
      : queue;
  const remaining = activeItems.filter(
    (entry) => !entry.activityId || !completedIds.includes(entry.activityId),
  );
  const item = remaining[0];
  const complete = activeItems.length > 0 && !item;
  return (
    <div
      data-testid="practice-session-provider"
      data-student-id={studentId}
      data-queue-length={queue.length}
    >
      {item?.componentKey === "fill-in-the-blank" && item.activityId ? (
        <PracticeActivity
          key={JSON.stringify([item.activityId, item.attemptNumber ?? 1, item.props.template])}
          item={item}
          studentId={studentId}
          hasNext={remaining.length > 1}
          onComplete={() => setCompletedIds((ids) => [...ids, item.activityId!])}
        />
      ) : (
        <div className="mx-auto max-w-3xl p-6">
          <h1 className="font-display text-2xl font-semibold mb-4">Daily practice</h1>
          <p role="status">
            {complete
              ? "Practice complete."
              : item
                ? "This activity is unavailable. Ask your teacher for help."
                : "No practice is due now."}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            {activeItems.length === 0 && (
              <Link href="/curriculum" className="btn-primary">
                Choose a lesson
              </Link>
            )}
            <Link href="/student/dashboard" className="py-3 underline">
              Return to dashboard
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function shuffle(...choices: string[]) {
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  return choices;
}

function PracticeActivity({
  item,
  studentId,
  hasNext,
  onComplete,
}: {
  item: PracticeItem;
  studentId: string;
  hasNext: boolean;
  onComplete: () => void;
}) {
  const router = useRouter();
  const independent = item.mode === "independent_practice";
  const [attemptNumber, setAttemptNumber] = useState(item.attemptNumber ?? 1);
  const [missed, setMissed] = useState(false);
  const [needsSignIn, setNeedsSignIn] = useState(false);
  const [stale, setStale] = useState(false);
  const [serverResult, setServerResult] = useState<{ score: number; assisted: boolean } | null>(
    null,
  );
  const [support, setSupport] = useState<
    "none" | "done" | { stage: "operation" | "grouping"; operation: string[]; grouping: string[] }
  >("none");
  const [feedback, setFeedback] = useState("");
  const activity = useRef<HTMLDivElement>(null);
  const [workedPending, setWorkedPending] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const pending = useRef<{ key: string; body: string } | null>(null);
  const save = async (payload: unknown, signal: AbortSignal) => {
    if (!item?.activityId || !payload || typeof payload !== "object")
      throw new Error("Invalid practice submission");
    const parts = (
      payload as {
        parts?: Array<{ rawAnswer?: unknown; hintsUsed?: number; revealStepsSeen?: number }>;
      }
    ).parts;
    const rawResponse = parts?.[0]?.rawAnswer;
    const hintsUsed = (parts?.[0]?.hintsUsed ?? 0) + (support === "none" ? 0 : 1);
    const revealStepsSeen = parts?.[0]?.revealStepsSeen ?? 0;
    if (typeof rawResponse !== "string") throw new Error("Invalid practice response");
    const body = JSON.stringify({
      rawResponse,
      hintsUsed,
      revealStepsSeen,
      ...(independent && { attemptNumber, prompt: item.props.template }),
    });
    if (pending.current?.body !== body) pending.current = { key: crypto.randomUUID(), body };
    const { key } = pending.current;
    setServerResult(null);
    const response = await fetch(
      `/api/activities/${encodeURIComponent(item.activityId)}/submissions`,
      {
        method: "POST",
        signal,
        headers: {
          "content-type": "application/json",
          "Idempotency-Key": key,
          "x-lesson-user": studentId,
        },
        body,
      },
    );
    setNeedsSignIn(response.status === 401);
    if (independent && response.status === 409) {
      setStale(true);
      return "retry" as const;
    }
    if (!response.ok) throw new Error("Unable to save the practice response");
    const result = (await response.json()) as {
      kind?: unknown;
      score?: unknown;
      maxScore?: unknown;
      evidencePersisted?: unknown;
      masteryBearing?: unknown;
    };
    if (item.mode === "worked_example") {
      if (!WorkedAcknowledgementSchema.safeParse(result).success)
        throw new Error("Invalid server acknowledgement");
      pending.current = null;
      return;
    }
    if (
      result.kind !== "graded" ||
      result.evidencePersisted !== true ||
      result.maxScore !== 1 ||
      (result.score !== 0 && result.score !== 1)
    )
      throw new Error("Invalid server grade");
    const assisted = hintsUsed > 0 || revealStepsSeen > 0;
    setServerResult({ score: result.score, assisted });
    if (independent) {
      setAttemptNumber((value) => value + 1);
      if (result.score === 0) setMissed(true);
    }
    pending.current = null;
    if (
      result.score === 0 ||
      (independent && (missed || assisted || result.masteryBearing !== true))
    )
      return "retry" as const;
  };

  const submit = async (payload: unknown) => {
    setSaveError(null);
    const signal = AbortSignal.timeout(30_000);
    try {
      return await save(payload, signal);
    } catch (error) {
      if (!signal.aborted) throw error;
      setSaveError("We could not confirm the save in 30 seconds. Try again.");
      return "retry" as const;
    }
  };

  const acknowledgeWorked = async () => {
    if (workedPending) return;
    setWorkedPending(true);
    try {
      const result = await submit({ parts: [{ rawAnswer: "", hintsUsed: 0, revealStepsSeen: 0 }] });
      if (result === "retry") return;
      setServerResult(null);
      onComplete();
    } catch {
      setSaveError("Unable to save the practice response. Try again.");
    } finally {
      setWorkedPending(false);
    }
  };
  return (
    <div ref={activity} className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl font-semibold mb-4">Daily practice</h1>
      <fieldset
        aria-label="Practice question"
        disabled={stale || (independent && serverResult?.score === 1)}
      >
        <FillInTheBlank
          {...(item.props as unknown as FillInTheBlankProps)}
          hideHeading
          label="Your expression"
          activityId={item.activityId!}
          mode={
            item.mode === "worked_example"
              ? "teaching"
              : item.mode === "guided_practice"
                ? "guided"
                : "practice"
          }
          onSubmit={submit}
          onComplete={onComplete}
        />
      </fieldset>
      {item.mode === "worked_example" && (
        <button type="button" disabled={workedPending} onClick={() => void acknowledgeWorked()}>
          Continue to guided practice
        </button>
      )}
      {needsSignIn && (
        <p role="alert">
          Keep this page open.{" "}
          <a
            className="font-semibold underline"
            href="/auth/login"
            target="_blank"
            rel="noreferrer"
          >
            Sign in again
          </a>{" "}
          in a new tab. Use the same account. Return here and try again.
        </p>
      )}
      {saveError && <p role="alert">{saveError}</p>}
      {serverResult?.score === 0 && (
        <p role="alert">Your answer was saved. Check the expression and try again.</p>
      )}
      {independent && (stale || serverResult) && (
        <div className="space-y-2">
          {stale ? (
            <p role="alert">
              This question has changed. Refresh your practice to get the current question.
            </p>
          ) : (
            <p role="status">
              {serverResult?.score === 0
                ? "You can correct this expression for practice. A correction cannot earn mastery credit."
                : serverResult?.assisted
                  ? "Your answer is correct with help. This answer is for practice only."
                  : missed
                    ? "You corrected this expression. This answer is for practice only."
                    : "Your correct answer was recorded for practice only."}
            </p>
          )}
          {item.lastQuestion && !stale ? (
            <p>No new translation question is available.</p>
          ) : (
            <>
              {!stale && <p>Check for due work now or return later.</p>}
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  if (stale) {
                    setStale(false);
                    pending.current = null;
                  }
                  router.refresh();
                }}
              >
                {stale ? "Refresh current question" : "Check for due work"}
              </button>
            </>
          )}
          {hasNext && !stale && (
            <button type="button" className="btn-secondary" onClick={onComplete}>
              Continue to next activity
            </button>
          )}
          <Link href="/student/dashboard" className="block underline">
            Return to dashboard
          </Link>
        </div>
      )}
      {missed && !stale && serverResult?.score !== 1 && (
        <section
          className="rounded-panel border border-subtle mt-5 p-5"
          aria-label="Translation review"
        >
          {support === "none" ? (
            <>
              <p className="mb-3">
                Practice with a different example. If you open this check, each retry in this visit
                counts as work with help.
              </p>
              <button
                className="btn-secondary"
                type="button"
                onClick={() =>
                  setSupport({
                    stage: "operation",
                    operation: shuffle("Addition", "Subtraction", "Multiplication", "Division"),
                    grouping: shuffle("3 × 11 − 4", "3 × (11 − 4)", "3 + (11 − 4)"),
                  })
                }
              >
                Check operations and grouping
              </button>
            </>
          ) : support === "done" ? (
            <p role="status">
              Try the original expression again. Identify the operation and the numbers it acts on.
            </p>
          ) : (
            <>
              <p>Write the product of 3 and the difference between 11 and 4.</p>
              <fieldset className="mt-3">
                <legend>
                  {support.stage === "operation"
                    ? "Which operation gives a product?"
                    : "Which expression multiplies the entire difference by 3?"}
                </legend>
                <div className="flex flex-wrap gap-3 my-3">
                  {support[support.stage].map((choice) => (
                    <button
                      type="button"
                      key={choice}
                      className="btn-secondary"
                      onClick={() => {
                        if (support.stage === "operation") {
                          if (choice !== "Multiplication") {
                            setFeedback(
                              "Product means multiplication. Choose the operation again.",
                            );
                            return;
                          }
                          setSupport({ ...support, stage: "grouping" });
                        } else {
                          if (choice !== "3 × (11 − 4)") {
                            setFeedback(
                              "Put the difference in parentheses. Multiply both terms by 3.",
                            );
                            return;
                          }
                          setSupport("done");
                          activity.current?.querySelector<HTMLInputElement>("input")?.focus();
                        }
                        setFeedback("");
                      }}
                    >
                      {choice}
                    </button>
                  ))}
                </div>
              </fieldset>
              <p role="status">{feedback}</p>
            </>
          )}
        </section>
      )}
    </div>
  );
}
