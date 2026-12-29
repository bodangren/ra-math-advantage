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

import { RatePatternClassificationActivity } from "@math-platform/activity-components";
import type { RatePatternClassificationProps } from "@math-platform/math-content";
import { generateTopic13RatePatternClassification } from "@math-platform/math-content/knowledge-space";

import {
  PRECALCULUS_TOPIC_13_RATE_PATTERN_CLASSIFICATION_GUIDED_ACTIVITY_ID,
  PRECALCULUS_TOPIC_13_RATE_PATTERN_CLASSIFICATION_INDEPENDENT_ACTIVITY_ID,
} from "@/lib/precalc/learning-evidence/precalc-pilot";

type PracticeStatus = "idle" | "saving" | "ready" | "error";

const RATE_PATTERN_CLASSIFICATION_PRACTICE_ERROR =
  "Unable to save the Topic 1.3 rate-pattern classification practice.";

export type PrecalculusTopic13RatePatternClassificationPracticeMode =
  | "guided_practice"
  | "independent_practice";

export type PrecalculusTopic13RatePatternClassificationKnowledgeState = {
  nodeId: string;
  title: string;
  status: "not_started" | "in_progress" | "mastered" | "decaying";
  readiness: "ready" | "blocked" | "awaiting_teacher_exposure";
  practiceOnly?: boolean;
};

// The generator uses l for linear and q for quadratic. Use names that do not reveal the class.
const FUNCTION_NAMES = { a: "f", b: "g", c: "p" };
const GUIDED_STEPS = [
  "Find each input width.",
  "Divide each output change by its input width.",
  "Compare the average rates and their second divided differences.",
  "Classify each function.",
] as const;
const FIELD_HELP =
  "Compute average rates using the actual input widths. Equal first divided differences fit a line. Equal nonzero second divided differences fit a quadratic.";

function createIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `precalc-topic-1-3-rate-pattern-classification-practice-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

async function readJson(response: Response): Promise<Record<string, unknown>> {
  const value: unknown = await response.json().catch(() => null);
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(RATE_PATTERN_CLASSIFICATION_PRACTICE_ERROR);
  }
  return value as Record<string, unknown>;
}

function hasExactKeys(value: Record<string, unknown>, keys: string): boolean {
  return Object.keys(value).sort().join("|") === keys;
}

export function PrecalculusTopic13RatePatternClassificationPracticePilot({
  mode: requestedMode,
  knowledgeState,
  startOnFormB = false,
}: {
  startOnFormB?: boolean;
  mode?: PrecalculusTopic13RatePatternClassificationPracticeMode;
  knowledgeState?: PrecalculusTopic13RatePatternClassificationKnowledgeState;
}) {
  const mode = requestedMode ?? "guided_practice";
  const [attemptKey, setAttemptKey] = useState(startOnFormB ? 1 : 0);
  const alternate = mode === "independent_practice" && attemptKey % 2 === 1;
  const exerciseId = knowledgeState ? `${knowledgeState.nodeId}-${mode}` : undefined;
  const activityId =
    mode === "guided_practice"
      ? PRECALCULUS_TOPIC_13_RATE_PATTERN_CLASSIFICATION_GUIDED_ACTIVITY_ID
      : PRECALCULUS_TOPIC_13_RATE_PATTERN_CLASSIFICATION_INDEPENDENT_ACTIVITY_ID;
  const seed = practiceSeed(activityId, mode === "guided_practice" ? 1 : 2, alternate);
  const variant = generateTopic13RatePatternClassification(seed);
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
  const cases = variant.cases.map((tableCase) => ({
    id: tableCase.id,
    functionName: FUNCTION_NAMES[tableCase.id],
    xValues: [...tableCase.xValues],
    yValues: [...tableCase.yValues],
  }));

  const sharedActivityProps: RatePatternClassificationProps =
    mode === "guided_practice"
      ? {
          prompt: variant.prompt,
          cases,
          presentationMode: "guided_practice",
          guidedSteps: [...GUIDED_STEPS],
          fieldHelp: FIELD_HELP,
        }
      : {
          prompt: variant.prompt,
          cases,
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
      RATE_PATTERN_CLASSIFICATION_PRACTICE_ERROR,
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
          throw new Error(RATE_PATTERN_CLASSIFICATION_PRACTICE_ERROR);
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
        const response = await fetch(CREATE_URL, {
          method: "POST",
          headers: {
            ...lessonHeaders,
            "Idempotency-Key": createKeyRef.current,
            ...(alternate ? { "X-Practice-Form": "B" } : {}),
          },
          body: JSON.stringify(envelopeRef.current),
        });
        const body = await readJson(response);
        if (
          !response.ok ||
          !hasExactKeys(body, "attemptOrdinal|feedback|maxScore|score|submissionId") ||
          typeof body.submissionId !== "string" ||
          body.submissionId.trim().length === 0 ||
          typeof body.score !== "number" ||
          !Number.isInteger(body.score) ||
          body.score < 0 ||
          body.score > 3 ||
          body.maxScore !== 3 ||
          typeof body.attemptOrdinal !== "number" ||
          !Number.isInteger(body.attemptOrdinal) ||
          body.attemptOrdinal < 1 ||
          typeof body.feedback !== "string" ||
          body.feedback.trim().length === 0
        ) {
          throw new Error(RATE_PATTERN_CLASSIFICATION_PRACTICE_ERROR);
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
      <RatePatternClassificationActivity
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
        topic="1.3"
        index={0}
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

const CREATE_URL =
  "/api/precalc/activities/precalculus-topic-1-3-rate-pattern-classification/submissions";
