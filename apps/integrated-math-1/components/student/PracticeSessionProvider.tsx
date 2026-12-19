"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { FillInTheBlank, type FillInTheBlankProps } from "@math-platform/activity-components";

import type { SrsSession } from "@math-platform/srs-engine/contract";
import type { ResolvedQueueItem } from "@/convex/queue/queue";

interface PracticeSessionProviderProps {
  session: SrsSession;
  queue: ResolvedQueueItem[];
  studentId: string;
  pilotActivities?: Array<{
    activityId: string;
    mode: "worked_example" | "guided_practice" | "independent_practice";
    componentKey: string;
    props: Record<string, unknown>;
  }>;
}

export function PracticeSessionProvider({
  queue,
  studentId,
  pilotActivities = [],
}: PracticeSessionProviderProps) {
  const [itemIndex, setItemIndex] = useState(0);
  const [serverResult, setServerResult] = useState<{ score: number; maxScore: number } | null>(
    null,
  );
  const [support, setSupport] = useState<"none" | "operation" | "grouping" | "done">("none");
  const [feedback, setFeedback] = useState("");
  const activity = useRef<HTMLDivElement>(null);
  const [workedPending, setWorkedPending] = useState(false);
  const [workedError, setWorkedError] = useState<string | null>(null);
  const pending = useRef<{ activityId: string; key: string; body: string } | null>(null);
  const pilotIds = new Set(pilotActivities.map((activity) => activity.activityId));
  const activeItems =
    (pilotActivities.length === 3 &&
      pilotActivities[0].mode === "worked_example" &&
      pilotActivities[1].mode === "guided_practice" &&
      pilotActivities[2].mode === "independent_practice") ||
    (pilotActivities.length === 1 && pilotActivities[0].mode === "independent_practice")
      ? [
          ...pilotActivities,
          ...queue.filter(
            (queueItem) => !queueItem.activityId || !pilotIds.has(queueItem.activityId),
          ),
        ]
      : queue;
  const item = activeItems[itemIndex];

  const submit = async (payload: unknown) => {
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
    const body = JSON.stringify({ rawResponse, hintsUsed, revealStepsSeen });
    if (pending.current?.activityId !== item.activityId || pending.current.body !== body)
      pending.current = { activityId: item.activityId, key: crypto.randomUUID(), body };
    const { key } = pending.current;
    setServerResult(null);
    const response = await fetch(
      `/api/activities/${encodeURIComponent(item.activityId)}/submissions`,
      {
        method: "POST",
        headers: { "content-type": "application/json", "Idempotency-Key": key },
        body,
      },
    );
    if (!response.ok) throw new Error("Unable to save the practice response");
    const result = (await response.json()) as {
      kind?: unknown;
      score?: unknown;
      maxScore?: unknown;
      evidencePersisted?: unknown;
    };
    if (item.mode === "worked_example") {
      if (result.kind !== "acknowledged") throw new Error("Invalid server acknowledgement");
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
    setServerResult({ score: result.score, maxScore: result.maxScore });
    pending.current = null;
    if (
      result.score === 0 ||
      (item.mode === "independent_practice" && (hintsUsed > 0 || revealStepsSeen > 0))
    )
      return "retry" as const;
  };

  if (activeItems.length > 0 && itemIndex >= activeItems.length) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <p role="status">Practice complete.</p>
        <Link className="underline" href="/student/dashboard">
          Return to dashboard
        </Link>
      </div>
    );
  }

  if (item?.componentKey === "fill-in-the-blank" && item.activityId) {
    const acknowledgeWorked = async () => {
      if (workedPending) return;
      setWorkedPending(true);
      setWorkedError(null);
      try {
        await submit({ parts: [{ rawAnswer: "", hintsUsed: 0, revealStepsSeen: 0 }] });
        setServerResult(null);
        setItemIndex((index) => index + 1);
      } catch {
        setWorkedError("Unable to save the practice response. Try again.");
      } finally {
        setWorkedPending(false);
      }
    };
    return (
      <div
        ref={activity}
        className="max-w-3xl mx-auto px-4 py-8"
        data-testid="practice-session-provider"
        data-student-id={studentId}
        data-queue-length={queue.length}
      >
        <h1 className="font-display text-2xl font-semibold mb-4">Daily practice</h1>
        <FillInTheBlank
          key={item.activityId}
          {...(item.props as unknown as FillInTheBlankProps)}
          activityId={item.activityId}
          mode={
            item.mode === "worked_example"
              ? "teaching"
              : item.mode === "guided_practice"
                ? "guided"
                : "practice"
          }
          onSubmit={submit}
          onComplete={() => {
            setServerResult(null);
            setSupport("none");
            setFeedback("");
            setItemIndex((index) => index + 1);
          }}
        />
        {item.mode === "worked_example" && (
          <button type="button" disabled={workedPending} onClick={() => void acknowledgeWorked()}>
            Continue to guided practice
          </button>
        )}
        {workedError && <p role="alert">{workedError}</p>}
        {serverResult?.score === 0 && (
          <p role="alert">Your answer was saved. Check the expression and try again.</p>
        )}
        {serverResult?.score === 1 && item.mode === "independent_practice" && (
          <p role="status">
            Your answer is correct with help.{" "}
            <Link href="/student/dashboard" className="underline">
              Return to your dashboard
            </Link>
            . Open daily practice later to try this exercise again without help.
          </p>
        )}
        {serverResult?.score === 0 && item.mode === "independent_practice" && (
          <section
            className="rounded-panel border border-subtle mt-5 p-5"
            aria-label="Translation review"
          >
            {support === "none" ? (
              <>
                <p className="mb-3">
                  Practice with a different example. If you open this check, each retry in this
                  visit counts as work with help.
                </p>
                <button
                  className="btn-secondary"
                  type="button"
                  onClick={() => setSupport("operation")}
                >
                  Check operations and grouping
                </button>
              </>
            ) : support === "done" ? (
              <p role="status">
                Try the original expression again. Identify the operation and the numbers it acts
                on.
              </p>
            ) : (
              <>
                <p>Write the product of 3 and the difference between 11 and 4.</p>
                <fieldset className="mt-3">
                  <legend>
                    {support === "operation"
                      ? "Which operation gives a product?"
                      : "Which expression multiplies the entire difference by 3?"}
                  </legend>
                  <div className="flex flex-wrap gap-3 my-3">
                    {(support === "operation"
                      ? ["Addition", "Subtraction", "Multiplication", "Division"]
                      : ["3 × 11 − 4", "3 × (11 − 4)", "3 + (11 − 4)"]
                    ).map((choice) => (
                      <button
                        type="button"
                        key={choice}
                        className="btn-secondary"
                        onClick={() => {
                          if (support === "operation") {
                            if (choice !== "Multiplication") {
                              setFeedback(
                                "Product means multiplication. Choose the operation again.",
                              );
                              return;
                            }
                            setSupport("grouping");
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
  return (
    <div
      data-testid="practice-session-provider"
      data-student-id={studentId}
      data-queue-length={queue.length}
    >
      <h1 className="font-display text-2xl font-semibold mb-4">Daily practice</h1>
      <p role="status">
        {item
          ? "This activity is unavailable. Ask your teacher for help."
          : "No practice is due now."}
      </p>
      <Link href="/student/dashboard" className="underline">
        Return to dashboard
      </Link>
    </div>
  );
}
