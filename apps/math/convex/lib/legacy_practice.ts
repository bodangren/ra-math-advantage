import { canonicalCcssCode } from "../../lib/courses/ccss";
import { IM3_PROBLEM_FAMILIES } from "@math-platform/math-content/problem-families/im3";
import type { Doc } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";

export function legacyFamily(variantKey: string) {
  return IM3_PROBLEM_FAMILIES.find((f) => f.variantKey === variantKey);
}

export function ambiguousLegacyFamily(family: (typeof IM3_PROBLEM_FAMILIES)[number]) {
  return IM3_PROBLEM_FAMILIES.some(
    (other) =>
      other.variantKey !== family.variantKey &&
      other.componentKey === family.componentKey &&
      canonicalCcssCode(other.objectiveIds[0]) === canonicalCcssCode(family.objectiveIds[0]),
  );
}

// Older seeds matched activities by component alone. Check both the recorded
// standard and the current assignment before offering or scoring a review.
export async function validLegacyPractice(
  ctx: { db: Pick<QueryCtx["db"], "get" | "query"> },
  item: Doc<"practice_items">,
  activity: Doc<"activities"> | null,
  objectiveId: string,
  variant: Doc<"practice_variants"> | undefined,
) {
  const family =
    legacyFamily(item.legacyProblemFamilyId ?? item.variantKey) ?? legacyFamily(item.variantKey);
  if (!family) return true;
  const { variantKey, componentKey } = family;
  const code = canonicalCcssCode(objectiveId);
  const seedId = variantKey + ":" + item.activityId;
  if (
    !activity?.standardId ||
    activity._id !== item.activityId ||
    activity.srsEligible === false ||
    activity.componentKey !== componentKey ||
    canonicalCcssCode(family.objectiveIds[0]) !== code ||
    (item.legacyProblemFamilyId ?? variantKey) !== variantKey ||
    (item.variantKey !== variantKey &&
      !(item.variantKey === seedId && item.practiceItemId === seedId)) ||
    (item.practiceItemId === seedId && ambiguousLegacyFamily(family))
  )
    return false;
  const [standard, items] = await Promise.all([
    ctx.db.get(activity.standardId),
    ctx.db
      .query("practice_items")
      .withIndex("by_activityId", (q) => q.eq("activityId", item.activityId))
      .take(2),
  ]);
  return (
    standard?.code === code &&
    standard.isActive !== false &&
    items.length === 1 &&
    items[0]._id === item._id &&
    !!variant &&
    (variant.legacyProblemFamilyId ?? variantKey) === variantKey &&
    variant.componentKey === componentKey &&
    canonicalCcssCode(variant.objectiveIds[0]) === code
  );
}
