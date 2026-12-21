"use client";
import { OptionalPracticeLink } from "./OptionalPracticeLink";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { PhysicalContextGraphChoiceActivity } from "@math-platform/activity-components";
import type { PhysicalContextGraphChoiceProps } from "@math-platform/math-content";
import { generateTopic11PhysicalContextGraphChoice } from "@math-platform/math-content/knowledge-space";

import {
  PRECALCULUS_PHYSICAL_CONTEXT_GUIDED_ACTIVITY_ID,
  PRECALCULUS_PHYSICAL_CONTEXT_INDEPENDENT_ACTIVITY_ID,
} from "@/lib/learning-evidence/precalc-pilot";
import { parseEvidenceResponse } from "@/lib/practice/submission-client";

export type PrecalculusPhysicalContextPracticeMode = "guided_practice" | "independent_practice";

export type PrecalculusPhysicalContextKnowledgeState = {
  nodeId: string;
  title: string;
  status: "not_started" | "in_progress" | "mastered" | "decaying";
  readiness: "ready" | "blocked" | "awaiting_teacher_exposure";
};

function createIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `precalc-physical-context-practice-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

async function readJson(response: Response): Promise<Record<string, unknown>> {
  const value: unknown = await response.json().catch(() => null);
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("The server returned an invalid response.");
  }
  return value as Record<string, unknown>;
}

export function PrecalculusPhysicalContextPracticePilot({
  mode: requestedMode,
  knowledgeState,
}: {
  mode?: PrecalculusPhysicalContextPracticeMode;
  knowledgeState?: PrecalculusPhysicalContextKnowledgeState;
}) {
  const mode = requestedMode ?? "guided_practice";
  const seed = mode === "guided_practice" ? 1 : 2;
  const activityId =
    mode === "guided_practice"
      ? PRECALCULUS_PHYSICAL_CONTEXT_GUIDED_ACTIVITY_ID
      : PRECALCULUS_PHYSICAL_CONTEXT_INDEPENDENT_ACTIVITY_ID;
  const [attemptKey, setAttemptKey] = useState(0);
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "saving" | "ready" | "error">("idle");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [serverFeedback, setServerFeedback] = useState<string | null>(null);
  const [evidenceSaved, setEvidenceSaved] = useState(false);
  const [serverScore, setServerScore] = useState<{ score: number; maxScore: number } | null>(null);
  const [hasOpaqueSubmission, setHasOpaqueSubmission] = useState(false);
  const envelopeRef = useRef<Record<string, unknown> | null>(null);
  const createKeyRef = useRef<string | null>(null);
  const submissionIdRef = useRef<string | null>(null);
  const variant = generateTopic11PhysicalContextGraphChoice(seed);

  const sharedBaseProps = {
    prompt: variant.prompt,
    contextDescription: variant.contextDescription,
    xLabel: variant.xLabel,
    yLabel: variant.yLabel,
    containerProfile: variant.containerProfile,
    options: variant.options.map((option) => ({ ...option })),
  };
  const sharedActivityProps: PhysicalContextGraphChoiceProps =
    mode === "guided_practice"
      ? {
          ...sharedBaseProps,
          presentationMode: "guided_practice",
          guidedSteps: [
            "Identify the independent and dependent variables.",
            "Compare how the vessel width affects the water-height rate.",
            "Select the graph whose height increases with the matching rate changes.",
          ],
          fieldHelp: "Use the vessel width and the water-flow rate to compare the graph shapes.",
        }
      : {
          ...sharedBaseProps,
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

    const evidence = parseEvidenceResponse(body, "Evidence delivery failed. Please retry.");
    const reason = evidence.decision.reason;
    if (
      reason === "awaiting_teacher_exposure" ||
      evidence.decision.exposureState === "awaiting_teacher_exposure"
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
          throw new Error("Unable to read the practice submission.");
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
        const response = await fetch("/api/activities/precalculus-physical-context/submissions", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "Idempotency-Key": createKeyRef.current,
          },
          body: JSON.stringify(envelopeRef.current),
        });
        const body = await readJson(response);
        if (
          !response.ok ||
          typeof body.submissionId !== "string" ||
          body.submissionId.trim().length === 0 ||
          (body.score !== 0 && body.score !== 1) ||
          body.maxScore !== 1 ||
          typeof body.attemptOrdinal !== "number" ||
          !Number.isInteger(body.attemptOrdinal) ||
          body.attemptOrdinal < 1 ||
          typeof body.feedback !== "string"
        ) {
          throw new Error("Unable to save the physical-context practice.");
        }
        submissionId = body.submissionId;
        submissionIdRef.current = submissionId;
        setHasOpaqueSubmission(true);
        setServerScore({ score: body.score, maxScore: body.maxScore });
        setServerFeedback(body.feedback);
      }

      await deliverEvidence(submissionId);
    } catch (error) {
      setStatus("error");
      setFeedback(
        error instanceof Error ? error.message : "Unable to save the physical-context practice.",
      );
    }
  }

  return (
    <section
      id={knowledgeState ? `${knowledgeState.nodeId}-${mode}` : undefined}
      className="mx-auto mt-10 max-w-2xl rounded-panel border border-subtle bg-surface p-6 shadow-sm"
    >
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
      <PhysicalContextGraphChoiceActivity
        key={attemptKey}
        {...sharedActivityProps}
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
        topic="1.1"
        index={1}
        blocked={status === "idle" && knowledgeState?.readiness === "blocked"}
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
            setEvidenceSaved(false);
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
