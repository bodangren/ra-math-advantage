import { IM3_LEARNING_EVIDENCE_PILOT_NODE_IDS } from "../../lib/practice/learning-evidence-pilot";
import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";

/** A student acknowledgement can also have the older teacher_led origin. */
function teacherConfirmation(
  ctx: { db: Pick<QueryCtx["db"], "query"> },
  learnerId: Id<"profiles">,
  nodeId: string,
  asOf: number,
  order: "asc" | "desc",
): Promise<Doc<"learning_evidence"> | null> {
  return ctx.db
    .query("learning_evidence")
    .withIndex("by_learner_node_origin_occurred_at", (q) =>
      q
        .eq("learnerId", learnerId)
        .eq("nodeId", nodeId)
        .eq("origin", "teacher_led")
        .lte("occurredAt", asOf),
    )
    .order(order)
    .filter((q) => q.eq(q.field("mode"), "teaching"))
    .first();
}

export function latestTeacherConfirmation(
  ctx: { db: Pick<QueryCtx["db"], "query"> },
  learnerId: Id<"profiles">,
  nodeId: string,
  asOf: number,
) {
  return teacherConfirmation(ctx, learnerId, nodeId, asOf, "desc");
}

// Look up each pilot skill once per learner. Regular lesson cards keep their own assignment rules.
export async function firstTeacherConfirmations(
  ctx: { db: Pick<QueryCtx["db"], "query"> },
  studentId: Id<"profiles">,
  cards: readonly { objectiveId: string }[],
  asOf: number,
) {
  const nodes = new Set(
    cards
      .map((card) => card.objectiveId)
      .filter((id) => IM3_LEARNING_EVIDENCE_PILOT_NODE_IDS.some((node) => node === id)),
  );
  const confirmedAt = new Map<string, number>();
  await Promise.all(
    [...nodes].map(async (node) => {
      const record = await teacherConfirmation(ctx, studentId, node, asOf, "asc");
      confirmedAt.set(node, record?.occurredAt ?? Infinity);
    }),
  );
  return confirmedAt;
}

export async function confirmedReviewCards<T extends { objectiveId: string }>(
  ctx: { db: Pick<QueryCtx["db"], "query"> },
  studentId: Id<"profiles">,
  cards: readonly T[],
  asOf: number,
  evidenceTime?: (card: T) => number,
): Promise<T[]> {
  const confirmedAt = await firstTeacherConfirmations(ctx, studentId, cards, asOf);
  return cards.filter((card) => {
    const first = confirmedAt.get(card.objectiveId);
    if (first === undefined) return true;
    // A new confirmation can unlock practice. It cannot authorize an earlier grade.
    const at = evidenceTime ? evidenceTime(card) : asOf;
    return first <= at && at <= asOf;
  });
}
