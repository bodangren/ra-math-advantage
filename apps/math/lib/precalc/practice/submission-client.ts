import { outcomeText } from "@/lib/practice/outcome";
import { z } from "zod";

const delivery = z.enum(["new", "replay"]);
const evidenceResponseSchema = z
  .object({
    persisted: z.boolean(),
    masteryApplied: z.boolean(),
    kstApplied: z.boolean(),
    delivery,
    decision: z
      .object({
        idempotency: delivery,
        exposureState: z.enum(["awaiting_teacher_exposure", "introduced"]),
        eligible: z.boolean(),
        masteryBearing: z.boolean(),
        reason: z.enum([
          "node_not_enabled",
          "idempotency_conflict",
          "teacher_led",
          "awaiting_teacher_exposure",
          "ungraded_evidence",
          "eligible",
        ]),
      })
      .strict(),
  })
  .strict();

export function practiceReadiness(
  state: { readiness: "ready" | "blocked" | "awaiting_teacher_exposure"; practiceOnly?: boolean },
  blockedMessage = "You can try this problem. The app cannot confirm the earlier skill.",
) {
  if (state.practiceOnly)
    return state.readiness === "blocked" ? "Practice only. " + blockedMessage : "Practice only";
  if (state.readiness === "blocked") return blockedMessage;
  if (state.readiness === "ready") return "You can try this problem.";
  return "Complete the classroom introduction";
}

export const unconfirmedProgress = "Your work is saved. We could not confirm your progress.";
export const uncountedPractice = "Your work is saved but not counted. Tell your teacher.";

// Earlier and current attempts store a rubric summary. Show the outcome and any specific feedback.
export function practiceFeedback(feedback: string, grade: { score: number; maxScore: number }) {
  const outcome = outcomeText(grade.score, grade.maxScore) + ".";
  return /^\d+\/\d+ [a-z -]+ matched the server rubric\.$/i.test(feedback)
    ? outcome
    : `${outcome} ${feedback}`;
}

export function practiceSavedMessage(
  { decision, masteryApplied }: ReturnType<typeof parseEvidenceResponse>,
  practiceOnly = false,
) {
  if (
    decision.reason === "awaiting_teacher_exposure" ||
    decision.exposureState === "awaiting_teacher_exposure"
  ) {
    return practiceOnly
      ? "Practice only. This work does not count toward mastery."
      : "Saved. Complete this skill with your teacher before it can count toward mastery.";
  }
  if (decision.reason === "node_not_enabled")
    return "Saved. This work does not count toward mastery.";
  return masteryApplied ? "Saved. We updated your progress." : "Saved.";
}

export function parseEvidenceResponse(value: unknown, message: string, practiceOnly = false) {
  const result = evidenceResponseSchema.safeParse(value);
  if (!result.success) throw new Error(message);
  if (practiceOnly && (!canReviewScore(result.data) || result.data.masteryApplied))
    throw new Error(message);
  return result.data;
}

// The submission already has a server score. A pending introduction prevents
// mastery evidence from being saved, but the student can still review a miss.
export function canReviewScore(evidence: ReturnType<typeof parseEvidenceResponse>) {
  const { decision, persisted, delivery, masteryApplied, kstApplied } = evidence;
  if (decision.idempotency !== "new" || kstApplied || decision.masteryBearing !== masteryApplied)
    return false;
  if (decision.exposureState === "awaiting_teacher_exposure") {
    return (
      decision.reason === "awaiting_teacher_exposure" &&
      delivery === "new" &&
      !persisted &&
      !decision.eligible &&
      !masteryApplied
    );
  }
  return (
    persisted &&
    (decision.eligible
      ? decision.reason === "eligible" && masteryApplied
      : decision.reason === "ungraded_evidence" && !masteryApplied)
  );
}

/** Retries receive the same serialized body and creation key from the caller. */
export async function postPracticeJson(
  url: string,
  body: string,
  message: string,
  idempotencyKey?: string,
): Promise<unknown> {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
    },
    body,
  });
  if (!response.ok) throw new Error(message);
  return response.json().catch(() => null);
}
