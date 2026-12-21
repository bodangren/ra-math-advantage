import { z } from "zod";

const delivery = z.enum(["new", "replay"]);

// A student can acknowledge a Worked example. Only a teacher can introduce it.
export const workedReceipt = z
  .strictObject({
    persisted: z.boolean(),
    delivery,
    masteryApplied: z.literal(false),
    kstApplied: z.literal(false),
    decision: z.strictObject({
      idempotency: delivery,
      eligible: z.literal(false),
      masteryBearing: z.literal(false),
      exposureState: z.enum(["awaiting_teacher_exposure", "introduced"]),
      reason: z.enum(["awaiting_teacher_exposure", "ungraded_evidence"]),
    }),
  })
  .refine(
    (receipt) =>
      receipt.persisted === (receipt.delivery === "new") &&
      receipt.delivery === receipt.decision.idempotency &&
      receipt.decision.reason ===
        (receipt.decision.exposureState === "introduced"
          ? "ungraded_evidence"
          : "awaiting_teacher_exposure"),
  );
