"use client";
import { useLessonHeaders } from "@/components/auth/AuthProvider";
import { outcomeText } from "@/lib/practice/outcome";
import { PracticeProgress, PracticeRetry } from "./PracticeFeedback";
import { formBLabel, practiceSeed } from "@/lib/precalc/practice/independent-form";
import {
  practiceFeedback,
  practiceSavedMessage,
  unconfirmedProgress,
  uncountedPractice,
} from "@/lib/precalc/practice/submission-client";
import { OptionalPracticeLink } from "./OptionalPracticeLink";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { IntervalClassificationActivity } from "@math-platform/activity-components";
import type { IntervalClassificationProps } from "@math-platform/math-content/schemas";

import { PRECALCULUS_PILOT_NODE_ID } from "@/lib/precalc/learning-evidence/precalc-pilot";
import { generateTopic11IntervalGraph } from "@/lib/precalc/practice/topic11-interval-graph";

type EvidenceResponse = {
  persisted: boolean;
  masteryApplied: boolean;
  kstApplied: false;
  delivery: "new" | "replay";
  decision: {
    idempotency: "new";
    exposureState: "awaiting_teacher_exposure" | "introduced";
    eligible: boolean;
    reason: "awaiting_teacher_exposure" | "ungraded_evidence" | "eligible";
    masteryBearing: boolean;
  };
};

export type PrecalculusPilotKnowledgeState = {
  nodeId: string;
  title: string;
  status: "not_started" | "in_progress" | "mastered" | "decaying";
  readiness: "ready" | "blocked" | "awaiting_teacher_exposure";
};

function createIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `precalc-pilot-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export type PrecalculusPilotMode = "guided_practice" | "independent_practice";

export type SavedPrecalculusPractice = {
  alternate?: true;
  mode: PrecalculusPilotMode;
  submissionId: string;
  attemptOrdinal: number;
  submittedAt: number;
  score: number;
  maxScore: number;
  feedback: string;
  deliveryState: "delivered" | "needs_delivery" | "delivery_unavailable" | "invalid_receipt";
};

async function readJson(response: Response): Promise<Record<string, unknown>> {
  const value: unknown = await response.json().catch(() => null);
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("The server returned an invalid response.");
  }
  return value as Record<string, unknown>;
}

function hasExactKeys(value: Record<string, unknown>, keys: string[]): boolean {
  return Object.keys(value).sort().join("|") === [...keys].sort().join("|");
}

function parseSubmissionReceipt(value: Record<string, unknown>) {
  if (
    !hasExactKeys(value, ["submissionId", "score", "maxScore", "attemptOrdinal", "feedback"]) ||
    typeof value.submissionId !== "string" ||
    value.submissionId.trim().length === 0 ||
    typeof value.score !== "number" ||
    !Number.isFinite(value.score) ||
    typeof value.maxScore !== "number" ||
    !Number.isFinite(value.maxScore) ||
    value.maxScore <= 0 ||
    value.score < 0 ||
    value.score > value.maxScore ||
    typeof value.attemptOrdinal !== "number" ||
    !Number.isInteger(value.attemptOrdinal) ||
    value.attemptOrdinal < 1 ||
    typeof value.feedback !== "string"
  )
    throw new Error("Unable to save the practice submission.");
  return value as {
    submissionId: string;
    score: number;
    maxScore: number;
    attemptOrdinal: number;
    feedback: string;
  };
}

function parseEvidenceReceipt(
  value: Record<string, unknown>,
  mode: PrecalculusPilotMode,
  alternate: boolean,
): EvidenceResponse {
  if (
    !hasExactKeys(value, ["persisted", "masteryApplied", "kstApplied", "delivery", "decision"]) ||
    typeof value.decision !== "object" ||
    value.decision === null ||
    Array.isArray(value.decision)
  )
    throw new Error("Evidence delivery failed. Please retry.");
  const decision = value.decision as Record<string, unknown>;
  if (
    !hasExactKeys(decision, [
      "idempotency",
      "exposureState",
      "eligible",
      "reason",
      "masteryBearing",
    ]) ||
    decision.idempotency !== "new" ||
    typeof decision.exposureState !== "string" ||
    !["awaiting_teacher_exposure", "introduced"].includes(decision.exposureState) ||
    typeof decision.reason !== "string" ||
    !["awaiting_teacher_exposure", "ungraded_evidence", "eligible"].includes(decision.reason) ||
    typeof decision.eligible !== "boolean" ||
    typeof decision.masteryBearing !== "boolean" ||
    typeof value.persisted !== "boolean" ||
    typeof value.masteryApplied !== "boolean" ||
    value.kstApplied !== false ||
    (value.delivery !== "new" && value.delivery !== "replay")
  )
    throw new Error("Evidence delivery failed. Please retry.");
  const awaiting = decision.reason === "awaiting_teacher_exposure";
  const independent = decision.reason === "eligible";
  if (
    !awaiting &&
    (mode === "guided_practice" || alternate) !== (decision.reason === "ungraded_evidence")
  )
    throw new Error("Evidence delivery failed. Please retry.");
  if (
    decision.eligible !== independent ||
    decision.masteryBearing !== independent ||
    (decision.exposureState === "introduced") !== !awaiting ||
    value.persisted !== !awaiting ||
    value.masteryApplied !== independent ||
    (awaiting && value.delivery !== "new")
  )
    throw new Error("Evidence delivery failed. Please retry.");
  return value as unknown as EvidenceResponse;
}

async function sendEvidence(
  lessonHeaders: HeadersInit,
  submissionId: string,
  mode: PrecalculusPilotMode,
  alternate: boolean,
) {
  const response = await fetch("/api/precalc/learning-evidence/precalculus-pilot", {
    method: "POST",
    headers: lessonHeaders,
    body: JSON.stringify({ submissionId }),
  });
  const body = await readJson(response);
  if (!response.ok) throw new Error("Evidence delivery failed. Please retry.");

  return parseEvidenceReceipt(body, mode, alternate);
}

export function SavedPrecalculusPracticeResult({
  result,
  exerciseId,
  offerReview = false,
}: {
  result: SavedPrecalculusPractice;
  exerciseId?: string;
  offerReview?: boolean;
}) {
  const router = useRouter();
  const lessonHeaders = useLessonHeaders();
  const [deliveryState, setDeliveryState] = useState(result.deliveryState);
  const [message, setMessage] = useState<string | null>(null);
  const submittingRef = useRef(false);

  async function retryDelivery() {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setMessage(null);
    try {
      const evidence = await sendEvidence(
        lessonHeaders,
        result.submissionId,
        result.mode,
        result.alternate === true,
      );
      if (!evidence.persisted) {
        setMessage("Complete this skill with your teacher. Then try again.");
        return;
      }
      setDeliveryState("delivered");
      router.refresh();
    } catch {
      setMessage(unconfirmedProgress);
    } finally {
      submittingRef.current = false;
    }
  }

  return (
    <div className="mb-4 rounded border border-subtle bg-background p-3">
      <h2>Saved {result.mode === "guided_practice" ? "guided" : "independent"} attempt</h2>
      <p>Attempt {result.attemptOrdinal}</p>
      {result.alternate && <p>{formBLabel}</p>}
      <p>{practiceFeedback(result.feedback, result)}</p>
      {deliveryState === "needs_delivery" && !message && <p>{unconfirmedProgress}</p>}
      {(deliveryState === "invalid_receipt" || deliveryState === "delivery_unavailable") && (
        <p>{uncountedPractice}</p>
      )}
      {offerReview &&
        deliveryState === "delivered" &&
        result.maxScore === 3 &&
        Number.isSafeInteger(result.score) &&
        result.score >= 0 && (
          <OptionalPracticeLink
            exerciseId={exerciseId}
            topic="1.1"
            index={0}
            blocked={false}
            savedScore={result}
          />
        )}
      {deliveryState === "needs_delivery" && (
        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            void retryDelivery();
          }}
        >
          Retry progress update
        </button>
      )}
      {message && <p role="alert">{message}</p>}
    </div>
  );
}

export function PrecalculusMasteryAdvantagePilot({
  knowledgeState,
  mode = "guided_practice",
  seed = 0,
  stableActivityId,
  activityProps,
  savedResult = null,
}: {
  knowledgeState?: PrecalculusPilotKnowledgeState;
  mode?: PrecalculusPilotMode;
  seed?: number;
  stableActivityId?: string;
  activityProps?: IntervalClassificationProps;
  savedResult?: SavedPrecalculusPractice | null;
}) {
  const exerciseId = knowledgeState ? `${knowledgeState.nodeId}-${mode}` : undefined;
  const activityId = stableActivityId ?? `${PRECALCULUS_PILOT_NODE_ID}.${mode}`;
  const [attemptKey, setAttemptKey] = useState(savedResult?.alternate ? 1 : 0);
  const alternate = mode === "independent_practice" && attemptKey % 2 === 1;
  const router = useRouter();
  const lessonHeaders = useLessonHeaders();
  const [status, setStatus] = useState<"idle" | "saving" | "ready" | "error" | "unavailable">(
    "idle",
  );
  const [feedback, setFeedback] = useState<string | null>(null);
  const [serverFeedback, setServerFeedback] = useState<string | null>(null);
  const [evidenceSaved, setEvidenceSaved] = useState(false);
  const [serverScore, setServerScore] = useState<{ score: number; maxScore: number } | null>(null);
  const [showFreshAttempt, setShowFreshAttempt] = useState(savedResult === null);
  const envelopeRef = useRef<Record<string, unknown> | null>(null);
  const createKeyRef = useRef<string | null>(null);
  const submissionIdRef = useRef<string | null>(null);
  const submittingRef = useRef(false);
  const intervalGraph = generateTopic11IntervalGraph(practiceSeed(activityId, seed, alternate));
  const generatedActivityProps: IntervalClassificationProps =
    mode === "guided_practice"
      ? {
          prompt:
            "Identify the intervals where the graph increases, decreases, and stays constant.",
          domain: [...intervalGraph.domain] as [number, number],
          changePoints: [...intervalGraph.changePoints] as [number, number],
          points: intervalGraph.points.map(({ x, y }) => ({ x, y })),
          presentationMode: "guided_practice",
          guidedSteps: [
            `Mark the domain endpoints and the change points x=${intervalGraph.changePoints[0]} and x=${intervalGraph.changePoints[1]}.`,
            "Read each graph segment from left to right and decide whether it rises, falls, or stays flat.",
            "Write each interval. Use U or ∪ between multiple intervals. Enter none when no interval exists.",
          ],
          fieldHelp: {
            increasingIntervals: "Find every segment that rises.",
            decreasingIntervals: "Find every segment that falls.",
            constantIntervals: "Check whether any segment stays flat.",
          },
        }
      : {
          prompt:
            "Identify the intervals where the graph increases, decreases, and stays constant.",
          domain: [...intervalGraph.domain] as [number, number],
          changePoints: [...intervalGraph.changePoints] as [number, number],
          points: intervalGraph.points.map(({ x, y }) => ({ x, y })),
          presentationMode: "independent_practice",
        };
  const sharedActivityProps = alternate
    ? generatedActivityProps
    : (activityProps ?? generatedActivityProps);

  async function deliverEvidence(submissionId: string) {
    const evidence = await sendEvidence(lessonHeaders, submissionId, mode, alternate);
    setFeedback(practiceSavedMessage(evidence));
    setEvidenceSaved(evidence.persisted && evidence.decision.exposureState === "introduced");
    setStatus("ready");
    router.refresh();
  }

  async function submit(submittedEnvelope?: unknown) {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setStatus("saving");
    setFeedback(null);

    try {
      if (!envelopeRef.current) {
        if (
          !submittedEnvelope ||
          typeof submittedEnvelope !== "object" ||
          Array.isArray(submittedEnvelope)
        ) {
          throw new Error("Unable to read the practice submission.");
        }
        const envelope = submittedEnvelope as Record<string, unknown>;
        if (envelope.activityId !== activityId || envelope.mode !== mode) {
          throw new Error("Unable to read the practice submission.");
        }
        const parts = Array.isArray(envelope.parts)
          ? envelope.parts.map((part) =>
              part && typeof part === "object" && !Array.isArray(part)
                ? {
                    partId: (part as Record<string, unknown>).partId,
                    rawAnswer: (part as Record<string, unknown>).rawAnswer,
                  }
                : part,
            )
          : envelope.parts;
        envelopeRef.current = { ...envelope, parts };
        createKeyRef.current ??= createIdempotencyKey();
      }

      let submissionId = submissionIdRef.current;
      if (!submissionId) {
        createKeyRef.current ??= createIdempotencyKey();
        const response = await fetch("/api/precalc/activities/precalculus-pilot/submissions", {
          method: "POST",
          headers: {
            ...lessonHeaders,
            "Idempotency-Key": createKeyRef.current,
            ...(alternate ? { "X-Practice-Form": "B" } : {}),
          },
          body: JSON.stringify(envelopeRef.current),
        });
        const body = await readJson(response);
        if (response.status === 409 && body.error === "Practice is not available") {
          setStatus("unavailable");
          return;
        }
        if (!response.ok) throw new Error("Unable to save the practice submission.");
        const receipt = parseSubmissionReceipt(body);
        submissionId = receipt.submissionId;
        submissionIdRef.current = submissionId;
        setServerScore({ score: receipt.score, maxScore: receipt.maxScore });
        setServerFeedback(receipt.feedback);
      }

      await deliverEvidence(submissionId);
    } catch {
      setStatus("error");
    } finally {
      submittingRef.current = false;
    }
  }

  return (
    <section
      id={exerciseId}
      className="mx-auto mt-10 max-w-2xl rounded-panel border border-subtle bg-surface p-6 shadow-sm"
    >
      {alternate && showFreshAttempt && <p className="mb-2 text-sm font-semibold">{formBLabel}</p>}
      {knowledgeState && (
        <div className="mt-4 rounded border border-subtle bg-background p-3">
          <p>{knowledgeState.title}</p>
          <PracticeProgress state={knowledgeState} />
        </div>
      )}
      {savedResult && (
        <SavedPrecalculusPracticeResult
          key={`${savedResult.submissionId}:${savedResult.deliveryState}`}
          result={savedResult}
          exerciseId={exerciseId}
          offerReview={!showFreshAttempt}
        />
      )}
      {showFreshAttempt && (
        <IntervalClassificationActivity
          key={attemptKey}
          {...sharedActivityProps}
          activityId={activityId}
          mode={mode === "guided_practice" ? "guided" : "practice"}
          onSubmit={submit}
        />
      )}
      {status === "error" && serverScore && (
        <p className="mt-4">{outcomeText(serverScore.score, serverScore.maxScore)}</p>
      )}
      {status !== "error" && (serverFeedback || feedback) && (
        <p className="mt-2" role="status">
          {[
            serverFeedback && serverScore ? practiceFeedback(serverFeedback, serverScore) : null,
            feedback,
          ]
            .filter((message): message is string => Boolean(message))
            .join(" ")}
        </p>
      )}
      <OptionalPracticeLink
        exerciseId={exerciseId}
        topic="1.1"
        index={0}
        blocked={showFreshAttempt && status === "idle" && knowledgeState?.readiness === "blocked"}
        savedScore={status === "ready" && evidenceSaved ? serverScore : null}
      />
      {(status === "error" || status === "unavailable") && (
        <PracticeRetry
          saved={serverScore !== null}
          retry={submit}
          unavailable={status === "unavailable"}
        />
      )}

      {(status === "ready" || !showFreshAttempt) && (
        <button
          type="button"
          className="btn-secondary mt-4"
          onClick={() => {
            envelopeRef.current = null;
            createKeyRef.current = null;
            submissionIdRef.current = null;
            setFeedback(null);
            setServerFeedback(null);
            setEvidenceSaved(false);
            setServerScore(null);
            setStatus("idle");
            setShowFreshAttempt(true);
            setAttemptKey((key) => key + 1);
          }}
        >
          Start new attempt
        </button>
      )}
    </section>
  );
}
