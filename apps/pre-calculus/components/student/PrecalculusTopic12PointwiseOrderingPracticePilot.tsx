"use client";
import { formBLabel, practiceSeed } from "@/lib/practice/independent-form";
import { TangentDirections } from "./TangentDirections";
import { OptionalPracticeLink } from "./OptionalPracticeLink";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { PointwiseRateOrderingActivity } from "@math-platform/activity-components";
import type { PointwiseRateOrderingProps } from "@math-platform/math-content";
import { generateTopic12PointwiseRateOrdering } from "@math-platform/math-content/knowledge-space";

import {
  PRECALCULUS_TOPIC_12_POINTWISE_RATE_ORDERING_GUIDED_ACTIVITY_ID,
  PRECALCULUS_TOPIC_12_POINTWISE_RATE_ORDERING_INDEPENDENT_ACTIVITY_ID,
} from "@/lib/learning-evidence/precalc-pilot";
import {
  canReviewScore,
  practiceReadiness,
  pendingPracticeMessage,
  parseEvidenceResponse,
} from "@/lib/practice/submission-client";

export type PrecalculusTopic12PointwiseOrderingPracticeMode =
  | "guided_practice"
  | "independent_practice";

export type PrecalculusTopic12PointwiseOrderingKnowledgeState = {
  nodeId: string;
  title: string;
  status: "not_started" | "in_progress" | "mastered" | "decaying";
  readiness: "ready" | "blocked" | "awaiting_teacher_exposure";
  practiceOnly?: boolean;
};

const ORDERING_PRACTICE_ERROR = "Unable to save the Topic 1.2 pointwise ordering practice.";

function createIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `precalc-topic-1-2-pointwise-ordering-practice-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

async function readJson(response: Response): Promise<Record<string, unknown>> {
  const value: unknown = await response.json().catch(() => null);
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(ORDERING_PRACTICE_ERROR);
  }
  return value as Record<string, unknown>;
}

function hasExactCreateResult(body: Record<string, unknown>): boolean {
  return (
    Object.keys(body).sort().join("|") === "attemptOrdinal|feedback|maxScore|score|submissionId" &&
    typeof body.submissionId === "string" &&
    body.submissionId.trim().length > 0 &&
    (body.score === 0 || body.score === 1) &&
    body.maxScore === 1 &&
    typeof body.attemptOrdinal === "number" &&
    Number.isInteger(body.attemptOrdinal) &&
    body.attemptOrdinal >= 1 &&
    typeof body.feedback === "string"
  );
}

export function PrecalculusTopic12PointwiseOrderingPracticePilot({
  mode: requestedMode,
  knowledgeState,
  startOnFormB = false,
}: {
  startOnFormB?: boolean;
  mode?: PrecalculusTopic12PointwiseOrderingPracticeMode;
  knowledgeState?: PrecalculusTopic12PointwiseOrderingKnowledgeState;
}) {
  const mode = requestedMode ?? "guided_practice";
  const [attemptKey, setAttemptKey] = useState(startOnFormB ? 1 : 0);
  const alternate = mode === "independent_practice" && attemptKey % 2 === 1;
  const activityId =
    mode === "guided_practice"
      ? PRECALCULUS_TOPIC_12_POINTWISE_RATE_ORDERING_GUIDED_ACTIVITY_ID
      : PRECALCULUS_TOPIC_12_POINTWISE_RATE_ORDERING_INDEPENDENT_ACTIVITY_ID;
  const seed = practiceSeed(activityId, mode === "guided_practice" ? 1 : 2, alternate);
  const variant = generateTopic12PointwiseRateOrdering(seed);
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "saving" | "ready" | "error">("idle");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [serverFeedback, setServerFeedback] = useState<string | null>(null);
  const [showReview, setShowReview] = useState(false);
  const [serverScore, setServerScore] = useState<{ score: number; maxScore: number } | null>(null);
  const [hasOpaqueSubmission, setHasOpaqueSubmission] = useState(false);
  const envelopeRef = useRef<Record<string, unknown> | null>(null);
  const createKeyRef = useRef<string | null>(null);
  const submissionIdRef = useRef<string | null>(null);

  const sharedProps = {
    prompt: variant.prompt,
    domain: [...variant.domain] as [number, number],
    range: [...variant.range] as [number, number],
    xLabel: variant.xLabel,
    yLabel: variant.yLabel,
    graphPoints: variant.graphPoints.map((point) => ({ ...point })),
    labeledPoints: variant.labeledPoints.map((point) => ({
      ...point,
      id: point.id as "A" | "B" | "C",
      label: point.label as "A" | "B" | "C",
    })),
  };
  const activityProps: PointwiseRateOrderingProps =
    mode === "guided_practice"
      ? {
          ...sharedProps,
          presentationMode: "guided_practice",
          guidedSteps: [
            "Compare local direction and steepness at each labeled point.",
            "Order the rates from least to greatest.",
          ],
          fieldHelp: "A steeper downward graph has a smaller rate of change.",
        }
      : {
          ...sharedProps,
          presentationMode: "independent_practice",
        };

  async function deliverEvidence(submissionId: string) {
    const response = await fetch("/api/learning-evidence/precalculus-pilot", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ submissionId }),
    });
    const body = await readJson(response);
    if (!response.ok) throw new Error("Evidence delivery failed. Please retry.");

    const evidence = parseEvidenceResponse(
      body,
      "Evidence delivery failed. Please retry.",
      alternate || knowledgeState?.practiceOnly,
    );
    const reason = evidence.decision.reason;
    if (
      reason === "awaiting_teacher_exposure" ||
      evidence.decision.exposureState === "awaiting_teacher_exposure"
    ) {
      setFeedback(pendingPracticeMessage(knowledgeState?.practiceOnly));
    } else if (evidence.masteryApplied === true) {
      setFeedback("Mastery Advantage updated your practice record.");
    } else {
      setFeedback("Your practice was saved.");
    }
    setShowReview(canReviewScore(evidence));
    setStatus("ready");
    router.refresh();
  }

  async function submit(submittedEnvelope?: unknown) {
    if (status === "saving") return;
    setStatus("saving");
    setFeedback(null);

    try {
      if (!envelopeRef.current) {
        if (
          !submittedEnvelope ||
          typeof submittedEnvelope !== "object" ||
          Array.isArray(submittedEnvelope)
        ) {
          throw new Error(ORDERING_PRACTICE_ERROR);
        }
        const envelope = submittedEnvelope as Record<string, unknown>;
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
        const response = await fetch(
          "/api/activities/precalculus-topic-1-2-pointwise-ordering/submissions",
          {
            method: "POST",
            headers: {
              "content-type": "application/json",
              "Idempotency-Key": createKeyRef.current,
              ...(alternate ? { "X-Practice-Form": "B" } : {}),
            },
            body: JSON.stringify(envelopeRef.current),
          },
        );
        const body = await readJson(response);
        if (!response.ok || !hasExactCreateResult(body)) {
          throw new Error(ORDERING_PRACTICE_ERROR);
        }
        submissionId = body.submissionId as string;
        submissionIdRef.current = submissionId;
        setHasOpaqueSubmission(true);
        setServerScore({ score: body.score as number, maxScore: body.maxScore as number });
        setServerFeedback(body.feedback as string);
      }

      await deliverEvidence(submissionId);
    } catch {
      setStatus("error");
      setFeedback(ORDERING_PRACTICE_ERROR);
    }
  }

  return (
    <section
      id={knowledgeState ? `${knowledgeState.nodeId}-${mode}` : undefined}
      className="mx-auto mt-10 max-w-2xl rounded-panel border border-subtle bg-surface p-6 shadow-sm"
    >
      {alternate && <p className="mb-2 text-sm font-semibold">{formBLabel}</p>}
      {knowledgeState && (
        <div className="mt-4 rounded border border-subtle bg-background p-3">
          <p>{knowledgeState.title}</p>
          <p>Mastery state: {knowledgeState.status.replace("_", " ")}</p>
          <p>Readiness: {practiceReadiness(knowledgeState)}</p>
        </div>
      )}
      {mode === "independent_practice" && !alternate && <TangentDirections graph={variant} />}
      <PointwiseRateOrderingActivity
        key={attemptKey}
        {...activityProps}
        activityId={activityId}
        mode={mode === "guided_practice" ? "guided" : "practice"}
        onSubmit={submit}
      />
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
        topic="1.2"
        index={2}
        blocked={status === "idle" && knowledgeState?.readiness === "blocked"}
        savedScore={status === "ready" && showReview ? serverScore : null}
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

      {status === "ready" && (
        <button
          type="button"
          className="btn-secondary mt-4"
          onClick={() => {
            envelopeRef.current = null;
            createKeyRef.current = null;
            submissionIdRef.current = null;
            setFeedback(null);
            setServerFeedback(null);
            setShowReview(false);
            setServerScore(null);
            setHasOpaqueSubmission(false);
            setStatus("idle");
            setAttemptKey((key) => key + 1);
          }}
        >
          Start new attempt
        </button>
      )}
    </section>
  );
}
