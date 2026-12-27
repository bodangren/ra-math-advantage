import type { Doc } from "../../_generated/dataModel";
import type { MutationCtx } from "../../_generated/server";
import { sameActivityJson } from "../../precalc/activities";
import { approvedDashboardActivity, dashboardSource } from "../../precalc/dashboardIntroduction";
import type { Attachment } from "./lesson_phases";

// A fixed position keeps the original link and review date when another skill is approved later.
export async function seedDashboardWorked(
  ctx: MutationCtx,
  fields: Pick<
    Doc<"activities">,
    "componentKey" | "displayName" | "description" | "props" | "gradingConfig" | "updatedAt"
  > & { stableActivityId: string },
  links: Attachment[],
  topic: string,
  sequenceOrder: number,
) {
  const existing = await ctx.db
    .query("activities")
    .withIndex("by_stable_activity_id", (q) => q.eq("stableActivityId", fields.stableActivityId))
    .unique();
  if (!existing) {
    await ctx.db.insert("activities", { ...fields, createdAt: fields.updatedAt });
    return 1;
  }
  const unchanged =
    existing.componentKey === fields.componentKey &&
    existing.displayName === fields.displayName &&
    existing.description === fields.description &&
    sameActivityJson(existing.props, fields.props) &&
    sameActivityJson(existing.gradingConfig, fields.gradingConfig);
  await ctx.db.patch(existing._id, {
    ...fields,
    updatedAt: unchanged ? existing.updatedAt : fields.updatedAt,
    ...(!unchanged && existing.approval ? { approval: { status: "unreviewed" as const } } : {}),
  });
  if (unchanged && existing.approval?.status === "approved") {
    const source = dashboardSource(fields.stableActivityId);
    if (source?.topic === topic && approvedDashboardActivity(existing, source, fields.updatedAt))
      links.push({
        phaseType: "worked_example",
        sequenceOrder,
        componentKey: fields.componentKey,
        activityId: existing._id,
      });
  }
  return 0;
}
