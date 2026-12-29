"use client";
import { useLessonHeaders } from "@/components/auth/AuthProvider";
import { outcomeText } from "@/lib/practice/outcome";
import { PracticeProgress, PracticeRetry } from "./PracticeFeedback";
import { formBLabel, practiceSeed } from "@/lib/precalc/practice/independent-form";
import { OptionalPracticeLink } from "./OptionalPracticeLink";
import {
  canReviewScore,
  practiceFeedback,
  practiceSavedMessage,
  parseEvidenceResponse,
} from "@/lib/precalc/practice/submission-client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { QuadraticNegativeRateIntervalChoiceActivity } from "@math-platform/activity-components";
import type { QuadraticNegativeRateIntervalChoiceProps } from "@math-platform/math-content";
import { generateTopic12QuadraticNegativeRateIntervalChoice } from "@math-platform/math-content/knowledge-space";

import {
  PRECALCULUS_TOPIC_12_QUADRATIC_NEGATIVE_RATE_INTERVAL_GUIDED_ACTIVITY_ID,
  PRECALCULUS_TOPIC_12_QUADRATIC_NEGATIVE_RATE_INTERVAL_INDEPENDENT_ACTIVITY_ID,
} from "@/lib/precalc/learning-evidence/precalc-pilot";

type PracticeStatus = "idle" | "saving" | "ready" | "error";

const QUADRATIC_NEGATIVE_RATE_INTERVAL_PRACTICE_ERROR =
  "Unable to save the Topic 1.2 quadratic negative-rate interval practice.";

export type PrecalculusTopic12QuadraticNegativeRateIntervalPracticeMode =
  | "guided_practice"
  | "independent_practice";

export type PrecalculusTopic12QuadraticNegativeRateIntervalKnowledgeState = {
  nodeId: string;
  title: string;
  status: "not_started" | "in_progress" | "mastered" | "decaying";
  readiness: "ready" | "blocked" | "awaiting_teacher_exposure";
  practiceOnly?: boolean;
};

const GUIDED_STEPS = [
  "Identify that the negative quadratic coefficient makes the parabola open downward.",
  "Find the vertex with x = -b/(2a).",
  "Use the right side of the vertex as the negative-rate interval.",
  "Select the one true statement.",
] as const;
const FIELD_HELP =
  "A downward-opening quadratic has a negative rate of change to the right of its vertex.";

function createIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `precalc-topic-1-2-quadratic-negative-rate-interval-practice-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

async function readJson(response: Response): Promise<Record<string, unknown>> {
  const value: unknown = await response.json().catch(() => null);
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(QUADRATIC_NEGATIVE_RATE_INTERVAL_PRACTICE_ERROR);
  }
  return value as Record<string, unknown>;
}

export function PrecalculusTopic12QuadraticNegativeRateIntervalPracticePilot({
  mode: requestedMode,
  knowledgeState,
  startOnFormB = false,
}: {
  startOnFormB?: boolean;
  mode?: PrecalculusTopic12QuadraticNegativeRateIntervalPracticeMode;
  knowledgeState?: PrecalculusTopic12QuadraticNegativeRateIntervalKnowledgeState;
}) {
  const mode = requestedMode ?? "guided_practice";
  const [attemptKey, setAttemptKey] = useState(startOnFormB ? 1 : 0);
  const alternate = mode === "independent_practice" && attemptKey % 2 === 1;
  const exerciseId = knowledgeState ? `${knowledgeState.nodeId}-${mode}` : undefined;
  const activityId =
    mode === "guided_practice"
      ? PRECALCULUS_TOPIC_12_QUADRATIC_NEGATIVE_RATE_INTERVAL_GUIDED_ACTIVITY_ID
      : PRECALCULUS_TOPIC_12_QUADRATIC_NEGATIVE_RATE_INTERVAL_INDEPENDENT_ACTIVITY_ID;
  const seed = practiceSeed(activityId, mode === "guided_practice" ? 1 : 2, alternate);
  const variant = generateTopic12QuadraticNegativeRateIntervalChoice(seed);
  const router = useRouter();
  const lessonHeaders = useLessonHeaders();
  const [status, setStatus] = useState<PracticeStatus>("idle");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [serverFeedback, setServerFeedback] = useState<string | null>(null);
  const [showReview, setShowReview] = useState(false);
  const [serverScore, setServerScore] = useState<{ score: number; maxScore: number } | null>(null);
  const envelopeRef = useRef<Record<string, unknown> | null>(null);
  const createKeyRef = useRef<string | null>(null);
  const submissionIdRef = useRef<string | null>(null);

  const sharedBaseProps = {
    prompt: variant.prompt,
    functionName: variant.functionName,
    constantTerm: variant.constantTerm,
    linearCoefficient: variant.linearCoefficient,
    quadraticCoefficient: variant.quadraticCoefficient,
    domain: [...variant.domain] as [number, number],
    options: variant.options.map((option) => ({
      id: option.id as "A" | "B" | "C" | "D",
      label: option.label as "A" | "B" | "C" | "D",
      rateSign: option.rateSign,
      startInput: option.startInput,
      endInput: option.endInput,
    })),
  };
  const sharedActivityProps: QuadraticNegativeRateIntervalChoiceProps =
    mode === "guided_practice"
      ? {
          ...sharedBaseProps,
          presentationMode: "guided_practice",
          guidedSteps: [...GUIDED_STEPS],
          fieldHelp: FIELD_HELP,
        }
      : {
          ...sharedBaseProps,
          presentationMode: "independent_practice",
        };

  async function deliverEvidence(submissionId: string) {
    const response = await fetch("/api/precalc/learning-evidence/precalculus-pilot", {
      method: "POST",
      headers: lessonHeaders,
      body: JSON.stringify({ submissionId }),
    });
    const body = await readJson(response);
    if (!response.ok) throw new Error("Evidence delivery failed.");

    const evidence = parseEvidenceResponse(
      body,
      QUADRATIC_NEGATIVE_RATE_INTERVAL_PRACTICE_ERROR,
      alternate || knowledgeState?.practiceOnly,
    );
    setFeedback(practiceSavedMessage(evidence, knowledgeState?.practiceOnly));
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
          throw new Error(QUADRATIC_NEGATIVE_RATE_INTERVAL_PRACTICE_ERROR);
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
          "/api/precalc/activities/precalculus-topic-1-2-quadratic-negative-rate-interval/submissions",
          {
            method: "POST",
            headers: {
              ...lessonHeaders,
              "Idempotency-Key": createKeyRef.current,
              ...(alternate ? { "X-Practice-Form": "B" } : {}),
            },
            body: JSON.stringify(envelopeRef.current),
          },
        );
        const body = await readJson(response);
        if (
          !response.ok ||
          Object.keys(body).sort().join("|") !==
            "attemptOrdinal|feedback|maxScore|score|submissionId" ||
          typeof body.submissionId !== "string" ||
          body.submissionId.trim().length === 0 ||
          (body.score !== 0 && body.score !== 1) ||
          body.maxScore !== 1 ||
          typeof body.attemptOrdinal !== "number" ||
          !Number.isInteger(body.attemptOrdinal) ||
          body.attemptOrdinal < 1 ||
          typeof body.feedback !== "string" ||
          body.feedback.trim().length === 0
        ) {
          throw new Error(QUADRATIC_NEGATIVE_RATE_INTERVAL_PRACTICE_ERROR);
        }
        submissionId = body.submissionId;
        submissionIdRef.current = submissionId;
        setServerScore({ score: body.score, maxScore: body.maxScore });
        setServerFeedback(body.feedback);
      }

      await deliverEvidence(submissionId);
    } catch {
      setStatus("error");
    }
  }

  return (
    <section
      id={exerciseId}
      className="mx-auto mt-10 max-w-2xl rounded-panel border border-subtle bg-surface p-6 shadow-sm"
    >
      {alternate && <p className="mb-2 text-sm font-semibold">{formBLabel}</p>}
      {knowledgeState && (
        <div className="mt-4 rounded border border-subtle bg-background p-3">
          <p>{knowledgeState.title}</p>
          <PracticeProgress state={knowledgeState} />
        </div>
      )}
      <QuadraticNegativeRateIntervalChoiceActivity
        key={attemptKey}
        {...sharedActivityProps}
        activityId={activityId}
        mode={mode === "guided_practice" ? "guided" : "practice"}
        onSubmit={submit}
      />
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
        topic="1.2"
        index={3}
        blocked={status === "idle" && knowledgeState?.readiness === "blocked"}
        savedScore={status === "ready" && showReview ? serverScore : null}
      />
      {status === "error" && <PracticeRetry saved={serverScore !== null} retry={submit} />}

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
