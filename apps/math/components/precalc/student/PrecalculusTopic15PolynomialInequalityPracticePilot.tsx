"use client";
import { useLessonHeaders } from "@/components/auth/AuthProvider";
import { PracticeProgress, PracticeRetry } from "./PracticeFeedback";
import { formBLabel, practiceSeed } from "@/lib/precalc/practice/independent-form";
import { OptionalPracticeLink } from "./OptionalPracticeLink";
import {
  canReviewScore,
  practiceFeedback,
  practiceSavedMessage,
  parseEvidenceResponse,
  postPracticeJson,
} from "@/lib/precalc/practice/submission-client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { PolynomialInequalitySignChartActivity } from "@math-platform/activity-components";
import type { PolynomialInequalitySignChartProps } from "@math-platform/math-content";
import { polynomialInequalitySignChartSchema } from "@math-platform/math-content";
import { generateTopic15PolynomialInequalityOutput } from "@math-platform/math-content/knowledge-space";

import {
  PRECALCULUS_TOPIC_15_POLYNOMIAL_INEQUALITY_GUIDED_ACTIVITY_ID,
  PRECALCULUS_TOPIC_15_POLYNOMIAL_INEQUALITY_INDEPENDENT_ACTIVITY_ID,
} from "@/lib/precalc/learning-evidence/precalc-pilot";

export type PrecalculusTopic15PolynomialInequalityPracticeMode =
  | "guided_practice"
  | "independent_practice";

export type PrecalculusTopic15PolynomialInequalityKnowledgeState = {
  nodeId: string;
  title: string;
  status: "not_started" | "in_progress" | "mastered" | "decaying";
  readiness: "ready" | "blocked" | "awaiting_teacher_exposure";
  practiceOnly?: boolean;
};

type PracticeStatus = "idle" | "saving" | "saved" | "error";

const PRACTICE_ERROR = "Unable to save the Topic 1.5 polynomial inequality practice.";
const CREATE_URL =
  "/api/precalc/activities/precalculus-topic-1-5-polynomial-inequality/submissions";
const EVIDENCE_URL = "/api/precalc/learning-evidence/precalculus-pilot";
const GUIDED_STEPS = [
  "Find and sort the distinct real roots.",
  "Test one value in each interval and record the sign.",
  "Use the inequality operator to write the interval union.",
];
const GUIDED_HELP = {
  roots: "Enter the sorted distinct real roots.",
  intervalSigns: "Enter one sign for each interval from left to right.",
  solution: "Write the solution as an interval union.",
};

function createIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `precalc-topic-1-5-polynomial-inequality-practice-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasExactKeys(value: Record<string, unknown>, keys: string): boolean {
  return Object.keys(value).sort().join("|") === keys;
}

function validateCreateResult(value: unknown): {
  submissionId: string;
  score: number;
  maxScore: 3;
  attemptOrdinal: number;
  feedback: string;
} {
  if (
    !isRecord(value) ||
    !hasExactKeys(value, "attemptOrdinal|feedback|maxScore|score|submissionId") ||
    typeof value.submissionId !== "string" ||
    value.submissionId.trim().length === 0 ||
    typeof value.score !== "number" ||
    !Number.isSafeInteger(value.score) ||
    value.score < 0 ||
    value.score > 3 ||
    value.maxScore !== 3 ||
    typeof value.attemptOrdinal !== "number" ||
    !Number.isSafeInteger(value.attemptOrdinal) ||
    value.attemptOrdinal < 1 ||
    typeof value.feedback !== "string" ||
    value.feedback.trim().length === 0
  ) {
    throw new Error(PRACTICE_ERROR);
  }
  return value as {
    submissionId: string;
    score: number;
    maxScore: 3;
    attemptOrdinal: number;
    feedback: string;
  };
}

export function PrecalculusTopic15PolynomialInequalityPracticePilot({
  mode: requestedMode,
  knowledgeState,
  startOnFormB = false,
}: {
  startOnFormB?: boolean;
  mode?: PrecalculusTopic15PolynomialInequalityPracticeMode;
  knowledgeState?: PrecalculusTopic15PolynomialInequalityKnowledgeState;
}) {
  const mode = requestedMode ?? "guided_practice";
  const [attemptKey, setAttemptKey] = useState(startOnFormB ? 1 : 0);
  const alternate = mode === "independent_practice" && attemptKey % 2 === 1;
  const exerciseId = knowledgeState ? `${knowledgeState.nodeId}-${mode}` : undefined;
  const activityId =
    mode === "guided_practice"
      ? PRECALCULUS_TOPIC_15_POLYNOMIAL_INEQUALITY_GUIDED_ACTIVITY_ID
      : PRECALCULUS_TOPIC_15_POLYNOMIAL_INEQUALITY_INDEPENDENT_ACTIVITY_ID;
  const seed = practiceSeed(activityId, mode === "guided_practice" ? 1 : 2, alternate);
  const rendererProps = polynomialInequalitySignChartSchema.parse(
    generateTopic15PolynomialInequalityOutput(seed).data.rendererProps,
  );
  const sharedActivityProps: PolynomialInequalitySignChartProps =
    mode === "guided_practice"
      ? polynomialInequalitySignChartSchema.parse({
          ...rendererProps,
          presentationMode: "guided_practice",
          guidedSteps: GUIDED_STEPS,
          fieldHelp: GUIDED_HELP,
        })
      : polynomialInequalitySignChartSchema.parse({
          ...rendererProps,
          presentationMode: "independent_practice",
        });
  const router = useRouter();
  const lessonHeaders = useLessonHeaders();
  const [status, setStatus] = useState<PracticeStatus>("idle");
  const [showReview, setShowReview] = useState(false);
  const [serverScore, setServerScore] = useState<{ score: number; maxScore: 3 } | null>(null);
  const [serverFeedback, setServerFeedback] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const envelopeBodyRef = useRef<string | null>(null);
  const createKeyRef = useRef<string | null>(null);
  const submissionIdRef = useRef<string | null>(null);
  const inFlightRef = useRef(false);

  async function deliverEvidence(submissionId: string) {
    const evidence = parseEvidenceResponse(
      await postPracticeJson(
        EVIDENCE_URL,
        JSON.stringify({ submissionId }),
        PRACTICE_ERROR,
        lessonHeaders,
      ),
      PRACTICE_ERROR,
      alternate || knowledgeState?.practiceOnly,
    );
    setFeedback(practiceSavedMessage(evidence, knowledgeState?.practiceOnly));
    setShowReview(canReviewScore(evidence));
    setStatus("saved");
    router.refresh();
  }

  async function submit(submittedEnvelope?: unknown) {
    if (status === "saving" || status === "saved" || inFlightRef.current) return;
    inFlightRef.current = true;
    setStatus("saving");
    setFeedback(null);

    try {
      if (envelopeBodyRef.current === null) {
        if (!isRecord(submittedEnvelope) || !Array.isArray(submittedEnvelope.parts)) {
          throw new Error(PRACTICE_ERROR);
        }
        envelopeBodyRef.current = JSON.stringify(submittedEnvelope);
        createKeyRef.current ??= createIdempotencyKey();
      }

      const body = envelopeBodyRef.current;
      const idempotencyKey = createKeyRef.current;
      if (body === null || idempotencyKey === null) throw new Error(PRACTICE_ERROR);

      let submissionId = submissionIdRef.current;
      if (submissionId === null) {
        const response = await fetch(CREATE_URL, {
          method: "POST",
          headers: {
            ...lessonHeaders,
            "Idempotency-Key": idempotencyKey,
            ...(alternate ? { "X-Practice-Form": "B" } : {}),
          },
          body,
        });
        if (!response.ok) throw new Error(PRACTICE_ERROR);
        const result = validateCreateResult(await response.json().catch(() => null));
        submissionId = result.submissionId;
        submissionIdRef.current = submissionId;
        setServerScore({ score: result.score, maxScore: result.maxScore });
        setServerFeedback(result.feedback);
      }
      await deliverEvidence(submissionId);
    } catch {
      setStatus("error");
    } finally {
      inFlightRef.current = false;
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
      <PolynomialInequalitySignChartActivity
        key={attemptKey}
        {...sharedActivityProps}
        activityId={activityId}
        mode={mode === "guided_practice" ? "guided" : "practice"}
        onSubmit={submit}
      />
      {serverScore && serverFeedback && (
        <p className="mt-4" role="status">
          {practiceFeedback(serverFeedback, serverScore)}
        </p>
      )}
      {status === "saved" && feedback && (
        <p className="mt-2" role="status">
          {feedback}
        </p>
      )}
      <OptionalPracticeLink
        exerciseId={exerciseId}
        topic="1.5"
        index={2}
        blocked={status === "idle" && knowledgeState?.readiness === "blocked"}
        savedScore={status === "saved" && showReview ? serverScore : null}
      />
      {status === "error" && <PracticeRetry saved={serverScore !== null} retry={submit} />}

      {status === "saved" && (
        <button
          type="button"
          className="btn-secondary mt-4"
          onClick={() => {
            envelopeBodyRef.current = null;
            createKeyRef.current = null;
            submissionIdRef.current = null;
            setShowReview(false);
            setServerScore(null);
            setServerFeedback(null);
            setFeedback(null);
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
