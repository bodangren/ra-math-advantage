"use client";
import { formBLabel, practiceSeed } from "@/lib/practice/independent-form";
import { OptionalPracticeLink } from "./OptionalPracticeLink";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { IntervalClassificationActivity } from "@math-platform/activity-components";
import type { IntervalClassificationProps } from "@math-platform/math-content/schemas";

import { PRECALCULUS_PILOT_NODE_ID } from "@/lib/learning-evidence/precalc-pilot";
import { generateTopic11IntervalGraph } from "@/lib/practice/topic11-interval-graph";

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

async function sendEvidence(submissionId: string, mode: PrecalculusPilotMode, alternate: boolean) {
  const response = await fetch("/api/learning-evidence/precalculus-pilot", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ submissionId }),
  });
  const body = await readJson(response);
  if (!response.ok) throw new Error("Evidence delivery failed. Please retry.");

  return parseEvidenceReceipt(body, mode, alternate);
}

export function SavedPrecalculusPracticeResult({
  result,
  offerReview = false,
}: {
  result: SavedPrecalculusPractice;
  offerReview?: boolean;
}) {
  const router = useRouter();
  const [deliveryState, setDeliveryState] = useState(result.deliveryState);
  const [message, setMessage] = useState<string | null>(null);
  const submittingRef = useRef(false);

  async function retryDelivery() {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setMessage(null);
    try {
      const evidence = await sendEvidence(
        result.submissionId,
        result.mode,
        result.alternate === true,
      );
      if (!evidence.persisted) {
        setMessage("Complete this skill with your teacher before you retry evidence delivery.");
        return;
      }
      setDeliveryState("delivered");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Evidence delivery failed. Please retry.",
      );
    } finally {
      submittingRef.current = false;
    }
  }

  return (
    <div className="mb-4 rounded border border-subtle bg-background p-3">
      <h2>Saved {result.mode === "guided_practice" ? "guided" : "independent"} attempt</h2>
      <p>Attempt {result.attemptOrdinal}</p>
      {result.alternate && <p>{formBLabel}</p>}
      <p>
        Saved score: {result.score}/{result.maxScore}
      </p>
      <p>{result.feedback}</p>
      <p>
        {deliveryState === "delivered"
          ? "Evidence delivered."
          : deliveryState === "needs_delivery"
            ? "Evidence delivery is required."
            : deliveryState === "delivery_unavailable"
              ? "Evidence delivery is unavailable for this saved attempt."
              : "The saved evidence receipt is invalid."}
      </p>
      {offerReview &&
        deliveryState === "delivered" &&
        result.maxScore === 3 &&
        Number.isSafeInteger(result.score) &&
        result.score >= 0 && (
          <OptionalPracticeLink topic="1.1" index={0} blocked={false} savedScore={result} />
        )}
      {deliveryState === "needs_delivery" && (
        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            void retryDelivery();
          }}
        >
          Retry evidence delivery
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
  const activityId = stableActivityId ?? `${PRECALCULUS_PILOT_NODE_ID}.${mode}`;
  const [attemptKey, setAttemptKey] = useState(savedResult?.alternate ? 1 : 0);
  const alternate = mode === "independent_practice" && attemptKey % 2 === 1;
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "saving" | "ready" | "error">("idle");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [serverFeedback, setServerFeedback] = useState<string | null>(null);
  const [evidenceSaved, setEvidenceSaved] = useState(false);
  const [serverScore, setServerScore] = useState<{ score: number; maxScore: number } | null>(null);
  const [hasOpaqueSubmission, setHasOpaqueSubmission] = useState(false);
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
    const evidence = await sendEvidence(submissionId, mode, alternate);
    const reason = evidence.decision?.reason;
    if (
      reason === "awaiting_teacher_exposure" ||
      evidence.decision?.exposureState === "awaiting_teacher_exposure"
    ) {
      setFeedback("Complete this skill with your teacher before using Mastery Advantage.");
    } else if (evidence.masteryApplied === true) {
      setFeedback("Mastery Advantage updated your practice record.");
    } else {
      setFeedback("Your practice was saved.");
    }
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
        const response = await fetch("/api/activities/precalculus-pilot/submissions", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "Idempotency-Key": createKeyRef.current,
            ...(alternate ? { "X-Practice-Form": "B" } : {}),
          },
          body: JSON.stringify(envelopeRef.current),
        });
        const body = await readJson(response);
        if (!response.ok) throw new Error("Unable to save the practice submission.");
        const receipt = parseSubmissionReceipt(body);
        submissionId = receipt.submissionId;
        submissionIdRef.current = submissionId;
        setHasOpaqueSubmission(true);
        setServerScore({ score: receipt.score, maxScore: receipt.maxScore });
        setServerFeedback(receipt.feedback);
      }

      await deliverEvidence(submissionId);
    } catch (error) {
      setStatus("error");
      setFeedback(error instanceof Error ? error.message : "Unable to save the practice.");
    } finally {
      submittingRef.current = false;
    }
  }

  return (
    <section
      id={knowledgeState ? `${knowledgeState.nodeId}-${mode}` : undefined}
      className="mx-auto mt-10 max-w-2xl rounded-panel border border-subtle bg-surface p-6 shadow-sm"
    >
      {alternate && showFreshAttempt && <p className="mb-2 text-sm font-semibold">{formBLabel}</p>}
      {knowledgeState && (
        <div className="mt-4 rounded border border-subtle bg-background p-3">
          <p>{knowledgeState.title}</p>
          <p>Mastery state: {knowledgeState.status.replace("_", " ")}</p>
          <p>
            Readiness:{" "}
            {knowledgeState.readiness === "blocked"
              ? "Review prerequisite skills"
              : knowledgeState.readiness === "awaiting_teacher_exposure"
                ? "Complete the classroom introduction"
                : "Ready"}
          </p>
        </div>
      )}
      {savedResult && (
        <SavedPrecalculusPracticeResult
          key={`${savedResult.submissionId}:${savedResult.deliveryState}`}
          result={savedResult}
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
      {serverScore && (
        <p className="mt-4">{`Server score: ${serverScore.score}/${serverScore.maxScore}`}</p>
      )}
      {status !== "error" && (serverFeedback || feedback) && (
        <p className="mt-2" role="status">
          {[serverFeedback, feedback]
            .filter((message): message is string => Boolean(message))
            .join(" ")}
        </p>
      )}
      <OptionalPracticeLink
        topic="1.1"
        index={0}
        blocked={showFreshAttempt && status === "idle" && knowledgeState?.readiness === "blocked"}
        savedScore={status === "ready" && evidenceSaved ? serverScore : null}
      />
      {status === "error" && feedback && (
        <div className="mt-4 grid gap-3" role="alert">
          <p>{feedback}</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              void submit();
            }}
          >
            {hasOpaqueSubmission ? "Retry evidence delivery" : "Retry submission"}
          </button>
        </div>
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
            setHasOpaqueSubmission(false);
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
