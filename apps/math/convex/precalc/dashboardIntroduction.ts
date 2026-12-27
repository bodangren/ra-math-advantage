import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { hasCurrentWorkedSource, sameActivityJson } from "./activities";
import graph from "../../curriculum/precalc/skill-graph/nodes.json";
import catalog from "../../curriculum/precalc/skill-graph/blueprints.json";
import projection from "../../curriculum/precalc/skill-graph/projection/practice-v1-activity-map.json";
import {
  PRECALCULUS_LEARNING_EVIDENCE_PILOT_NODE_IDS,
  PRECALCULUS_PILOT_NODE_ID,
} from "../../lib/precalc/learning-evidence/precalc-pilot";

// Topic 1.1 intervals have a separate lesson acknowledgement and publication rule.
export function dashboardSource(stableActivityId: string) {
  const nodeId = PRECALCULUS_LEARNING_EVIDENCE_PILOT_NODE_IDS.find(
    (id) => id !== PRECALCULUS_PILOT_NODE_ID && stableActivityId === `${id}.worked_example`,
  );
  if (!nodeId) return null;
  const nodes = graph.nodes.filter((n) => n.id === nodeId);
  const specs = catalog.blueprints.filter((b) => b.nodeId === nodeId);
  const rows = projection.activities.filter((r) => r.stableActivityId === stableActivityId);
  const [node] = nodes;
  const [spec] = specs;
  const [row] = rows;
  if (!node || !spec || !row || nodes.length !== 1 || specs.length !== 1 || rows.length !== 1)
    return null;
  const approved =
    node.kind === "skill" &&
    node.reviewStatus === "approved" &&
    spec.reviewStatus === "approved" &&
    row.nodeId === nodeId &&
    row.mode === "worked_example" &&
    node.rendererKey === row.rendererKey &&
    spec.rendererKey === row.rendererKey &&
    spec.rendererModeMap?.worked === row.rendererKey &&
    Boolean(spec.generatorKey) &&
    sameActivityJson(row.props, spec.workedExampleSpec?.rendererProps) &&
    sameActivityJson(row.gradingConfig, spec.gradingSpec);
  return {
    nodeId,
    topic: nodeId.split(".").slice(3, 5).join("."),
    skillTitle: node.title,
    approved,
    row,
    generatorKey: spec.generatorKey,
  };
}

export function approvedDashboardActivity(
  activity: Doc<"activities">,
  source: NonNullable<ReturnType<typeof dashboardSource>>,
  at: number,
): boolean {
  const approvedAt = activity.approval?.reviewedAt;
  return (
    source.approved &&
    activity.stableActivityId === source.row.stableActivityId &&
    activity.approval?.status === "approved" &&
    approvedAt !== undefined &&
    Number.isSafeInteger(approvedAt) &&
    approvedAt > 0 &&
    approvedAt <= at &&
    Number.isFinite(activity.updatedAt) &&
    Number.isFinite(activity.createdAt) &&
    activity.createdAt <= activity.updatedAt &&
    activity.updatedAt <= approvedAt &&
    activity.componentKey === source.row.rendererKey &&
    sameActivityJson(activity.props, source.row.props) &&
    sameActivityJson(activity.gradingConfig, { generatorKey: source.generatorKey, variantSeed: 0 })
  );
}

export function hasActiveCredential(
  profile: Record<string, unknown>,
  credential: Record<string, unknown> | null,
): boolean {
  return (
    credential?.isActive === true &&
    credential.profileId === profile._id &&
    credential.username === profile.username &&
    credential.role === profile.role &&
    credential.organizationId === profile.organizationId
  );
}

export async function activeProfile(
  ctx: QueryCtx,
  id: Id<"profiles">,
  role: "teacher" | "student",
) {
  const profile = await ctx.db.get("profiles", id);
  if (!profile || profile.role !== role) return null;
  const credentials = await ctx.db
    .query("auth_credentials")
    .withIndex("by_username", (q) => q.eq("username", profile.username))
    .take(2);
  return credentials.length === 1 && hasActiveCredential(profile, credentials[0]!) ? profile : null;
}

export async function dashboardIntroduction(
  ctx: QueryCtx,
  teacherId: Id<"profiles">,
  classes: Doc<"classes">[],
  submission: Doc<"activity_submissions">,
  now: number,
) {
  const stableId = submission.stableActivityId;
  if (!stableId?.endsWith(".worked_example")) return null;
  const source = dashboardSource(stableId);
  if (!source) return null;
  const { topic, skillTitle, nodeId } = source;
  const base = { topic, skillTitle };
  const unavailable = { ...base, status: "unavailable" as const, classChoices: [] };
  const at = submission.submittedAt;
  const data = submission.submissionData;
  const attempt = submission.attemptOrdinal;
  if (
    !Number.isSafeInteger(at) ||
    at <= 0 ||
    at > now ||
    submission.updatedAt !== at ||
    submission.createdAt !== at ||
    !attempt ||
    !Number.isSafeInteger(attempt) ||
    attempt < 1 ||
    !submission.createIdempotencyKey?.trim() ||
    submission.score !== undefined ||
    submission.maxScore !== undefined ||
    submission.gradedAt !== undefined ||
    submission.gradedBy !== undefined ||
    submission.feedback !== undefined ||
    submission.alternate !== undefined ||
    submission.masteryContractVersion !== undefined ||
    data?.contractVersion !== "practice.v1" ||
    data.activityId !== stableId ||
    data.mode !== "worked_example" ||
    data.status !== "submitted" ||
    data.attemptNumber !== attempt ||
    typeof data.submittedAt !== "string" ||
    Date.parse(data.submittedAt) !== at
  )
    return unavailable;
  if (!source.approved) return { ...base, status: "draft" as const, classChoices: [] };
  const learnerId = submission.userId;
  const [teacher, learner, activities, lessons, reviews] = await Promise.all([
    activeProfile(ctx, teacherId, "teacher"),
    activeProfile(ctx, learnerId, "student"),
    ctx.db
      .query("activities")
      .withIndex("by_stable_activity_id", (q) => q.eq("stableActivityId", stableId))
      .take(2),
    ctx.db
      .query("lessons")
      .withIndex("by_course_unit_order", (q) =>
        q
          .eq("courseKey", "precalc")
          .eq("unitNumber", 1)
          .eq("orderIndex", Number(topic.split(".")[1])),
      )
      .take(2),
    ctx.db
      .query("learning_evidence")
      .withIndex("by_learner_node_activity_origin_attempt", (q) =>
        q
          .eq("learnerId", learnerId)
          .eq("nodeId", nodeId)
          .eq("activityId", stableId)
          .eq("origin", "mastery_advantage")
          .eq("attemptOrdinal", attempt),
      )
      .take(2),
  ]);
  const [activity] = activities,
    [lesson] = lessons,
    [review] = reviews;
  if (
    !teacher ||
    !learner ||
    !teacher.organizationId ||
    teacher.organizationId !== learner.organizationId ||
    !lesson ||
    lessons.length !== 1 ||
    !activity ||
    activities.length !== 1 ||
    activity._id !== submission.activityId ||
    !approvedDashboardActivity(activity, source, at) ||
    reviews.length !== 1 ||
    !review ||
    review.mode !== "worked_example" ||
    review.occurredAt !== at ||
    !Number.isSafeInteger(review.createdAt) ||
    review.createdAt < at ||
    review.createdAt > now ||
    review.gradedEvidence !== undefined ||
    (review.submissionId !== undefined && review.submissionId !== submission._id) ||
    !review.idempotencyKey.endsWith(`:teacher-led:submission:${submission._id}`) ||
    !(await hasCurrentWorkedSource(ctx, lesson._id, activity._id, at, activity.componentKey))
  )
    return unavailable;
  const classChoices = [];
  for (const classroom of classes) {
    if (
      classroom.teacherId !== teacherId ||
      classroom.courseKey !== "precalc" ||
      classroom.archived
    )
      continue;
    const [enrollments, assignments] = await Promise.all([
      ctx.db
        .query("class_enrollments")
        .withIndex("by_class_and_student", (q) =>
          q.eq("classId", classroom._id).eq("studentId", learnerId),
        )
        .take(2),
      ctx.db
        .query("class_lessons")
        .withIndex("by_class_and_lesson", (q) =>
          q.eq("classId", classroom._id).eq("lessonId", lesson._id),
        )
        .take(2),
    ]);
    const [enrollment] = enrollments,
      [assignment] = assignments;
    if (
      enrollments.length === 1 &&
      enrollment?.status === "active" &&
      Number.isFinite(enrollment.enrolledAt) &&
      enrollment.enrolledAt <= at &&
      assignments.length === 1 &&
      assignment &&
      Number.isFinite(assignment.assignedAt) &&
      assignment.assignedAt <= at
    )
      classChoices.push({ classId: classroom._id, className: classroom.name });
  }
  if (!classChoices.length) return unavailable;
  const key = `precalc:teacher-led:submission:${submission._id}`;
  const confirmations = await ctx.db
    .query("learning_evidence")
    .withIndex("by_learner_and_idempotency_key", (q) =>
      q.eq("learnerId", learnerId).eq("idempotencyKey", key),
    )
    .take(2);
  const [confirmation] = confirmations;
  if (
    confirmation &&
    (confirmations.length !== 1 ||
      confirmation.mode !== "teaching" ||
      confirmation.origin !== "teacher_led" ||
      confirmation.activityId !== stableId ||
      confirmation.nodeId !== nodeId ||
      confirmation.attemptOrdinal !== attempt ||
      confirmation.gradedEvidence !== undefined ||
      !Number.isSafeInteger(confirmation.occurredAt) ||
      confirmation.occurredAt < review.createdAt ||
      confirmation.occurredAt > now ||
      (confirmation.submissionId !== undefined && confirmation.submissionId !== submission._id))
  )
    return unavailable;
  return {
    ...base,
    status: confirmation ? ("confirmed" as const) : ("pending" as const),
    classChoices: confirmation ? [] : classChoices,
    evidence: {
      nodeId,
      activityId: stableId,
      attemptOrdinal: attempt,
      idempotencyKey: key,
      occurredAt: new Date(confirmation?.occurredAt ?? now).toISOString(),
    },
  };
}
