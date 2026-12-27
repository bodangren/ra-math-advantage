import {
  internalMutation,
  internalQuery,
  type MutationCtx,
  type QueryCtx,
} from "./_generated/server";
import { activeProfile } from "./auth";
import { membership } from "./student";
import { ConvexError, v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import {
  generateIM1VerbalToNumericalOutput,
  gradeIM1VerbalToNumerical,
  projectIM1VerbalToNumerical,
} from "@math-platform/math-content/knowledge-space";
import {
  LEARNING_EVIDENCE_CONTRACT_VERSION,
  learningEvidenceV1Schema,
  evaluateLearningEvidenceV1,
  toConvexActivityId,
} from "@math-platform/practice-core";
import { processReview } from "@math-platform/srs-engine";
import nodesDocument from "../curriculum/skill-graph/nodes.json";
import blueprintsDocument from "../curriculum/skill-graph/blueprints.json";

export const IM1_TRANSLATION_NODE_ID =
  "math.im1.skill.1.1.translate-verbal-descriptions-into-correct-numerical-express";

type PilotPublication = {
  nodes: ReadonlyArray<{
    id: string;
    kind?: string;
    reviewStatus?: string;
    independentPracticeReady?: boolean;
  }>;
  blueprints: ReadonlyArray<{ nodeId: string; reviewStatus?: string }>;
};

const currentPilotPublication: PilotPublication = {
  nodes: nodesDocument.nodes,
  blueprints: blueprintsDocument.blueprints,
};

export function isTranslationPilotPublished(
  publication: PilotPublication = currentPilotPublication,
) {
  const node = publication.nodes.find((row) => row.id === IM1_TRANSLATION_NODE_ID);
  const blueprint = publication.blueprints.find((row) => row.nodeId === IM1_TRANSLATION_NODE_ID);
  return (
    node?.kind === "skill" &&
    node.reviewStatus === "approved" &&
    blueprint?.reviewStatus === "approved"
  );
}

export function isTranslationPilotReady(publication: PilotPublication = currentPilotPublication) {
  return (
    isTranslationPilotPublished(publication) &&
    publication.nodes.find((node) => node.id === IM1_TRANSLATION_NODE_ID)
      ?.independentPracticeReady === true
  );
}

export const getProfileByUsername = internalQuery({
  args: { username: v.string() },
  handler: async (ctx, args) => {
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_username", (q) => q.eq("username", args.username))
      .unique();
    return profile;
  },
});

export const getApprovedTranslationPilot = internalQuery({
  returns: v.array(
    v.object({
      activityId: v.string(),
      stableActivityId: v.string(),
      masteryNodeId: v.string(),
      mode: v.union(
        v.literal("worked_example"),
        v.literal("guided_practice"),
        v.literal("independent_practice"),
      ),
      componentKey: v.string(),
      props: v.any(),
      attemptNumber: v.optional(v.number()),
      lastQuestion: v.optional(v.boolean()),
    }),
  ),
  args: { studentId: v.id("profiles") },
  handler: (ctx, args) => getApprovedTranslationPilotHandler(ctx, args),
});

function validAssistanceCount(count: number) {
  return Number.isSafeInteger(count) && count >= 0;
}

// This tested range contains 96 distinct grouped products after excluding the help example.
const firstSeed = 1103;
const lastSeed = 1846;
function groupedProduct(seed: number) {
  if (!Number.isSafeInteger(seed) || seed < firstSeed || seed > lastSeed) return false;
  const { expression } = generateIM1VerbalToNumericalOutput({
    nodeId: IM1_TRANSLATION_NODE_ID,
    seed,
    difficulty: 1,
  }).data;
  return (
    typeof expression === "string" &&
    expression !== "3 * (11 - 4)" &&
    /^\d+ \* \(\d+ - \d+\)$/.test(expression)
  );
}

function validIndependentVariant(submission: Doc<"activity_submissions">) {
  const data = submission.submissionData;
  // Before variant selection, the server stored only the fixed seed.
  return (
    data?.mode === "independent_practice" &&
    (data.difficulty === undefined
      ? data.seed === firstSeed
      : data.difficulty === 1 && groupedProduct(data.seed))
  );
}

type TranslationContext = { db: Pick<QueryCtx["db"], "query" | "get"> };
function lastAttempt(
  ctx: TranslationContext,
  studentId: Id<"profiles">,
  activityId: Id<"activities">,
) {
  return ctx.db
    .query("activity_submissions")
    .withIndex("by_user_activity_attempt_ordinal", (q) =>
      q.eq("userId", studentId).eq("activityId", activityId),
    )
    .order("desc")
    .first();
}

function followingQuestion(
  activity: Doc<"activities">,
  latest: Doc<"activity_submissions"> | null,
) {
  if (
    activity.generatorSeed !== firstSeed ||
    activity.generatorDifficulty !== 1 ||
    activity.learningEvidenceMode !== "independent_practice" ||
    (latest &&
      (!Number.isSafeInteger(latest.attemptOrdinal) ||
        (latest.attemptOrdinal ?? 0) < 1 ||
        !validIndependentVariant(latest)))
  )
    return null;
  const attemptNumber = (latest?.attemptOrdinal ?? 0) + 1;
  if (!Number.isSafeInteger(attemptNumber) || attemptNumber < 1) return null;
  const start: number = latest ? latest.submissionData.seed + 1 : firstSeed;
  for (let seed = start; seed <= lastSeed; seed++) {
    if (groupedProduct(seed))
      return { seed, attemptNumber, ...(seed === lastSeed && { lastQuestion: true }) };
  }
  return null;
}

export async function nextTranslationQuestion(
  ctx: TranslationContext,
  studentId: Id<"profiles">,
  activity: Doc<"activities">,
) {
  return followingQuestion(activity, await lastAttempt(ctx, studentId, activity._id));
}

function verifiedPilotGrade(submission: Doc<"activity_submissions">, activity: Doc<"activities">) {
  const data = submission.submissionData;
  if (
    submission.masteryContractVersion !== LEARNING_EVIDENCE_CONTRACT_VERSION ||
    !submission.idempotencyKey?.trim() ||
    !Number.isSafeInteger(submission.attemptOrdinal) ||
    (submission.attemptOrdinal ?? 0) < 1 ||
    !Number.isSafeInteger(submission.gradedAt) ||
    submission.gradedAt !== submission.submittedAt ||
    submission.submittedAt < 0 ||
    activity.generatorSeed === undefined ||
    activity.generatorDifficulty === undefined ||
    data?.mode !== activity.learningEvidenceMode ||
    (data.difficulty !== undefined && data.difficulty !== activity.generatorDifficulty) ||
    (data.mode === "independent_practice"
      ? activity.generatorSeed !== firstSeed ||
        activity.generatorDifficulty !== 1 ||
        !validIndependentVariant(submission)
      : data.seed !== activity.generatorSeed) ||
    typeof data.rawResponse !== "string" ||
    !data.rawResponse.trim() ||
    !validAssistanceCount(data.hintsUsed) ||
    !validAssistanceCount(data.revealStepsSeen)
  )
    return null;
  const grade = gradeIM1VerbalToNumerical(
    {
      nodeId: IM1_TRANSLATION_NODE_ID,
      seed: data.seed,
      difficulty: activity.generatorDifficulty,
    },
    { expression: data.rawResponse },
    // The original fixed questions did not store difficulty or accept implied products.
    {
      allowImplicitMultiplication: data.difficulty !== undefined,
      // Earlier grades treated either multiplication dot as an incorrect answer.
      allowMultiplicationDots: data.allowMultiplicationDots === true,
      allowReordering: data.allowReordering === true,
      allowFullWidth: data.allowFullWidth === true,
      allowParenthesizedFactor: data.allowParenthesizedFactor === true,
    },
  );
  return submission.score === grade.score && submission.maxScore === grade.maxScore ? grade : null;
}

async function evidenceForKey(ctx: QueryCtx, learnerId: Id<"profiles">, key: string) {
  const rows = await ctx.db
    .query("learning_evidence")
    .withIndex("by_learner_and_idempotency_key", (q) =>
      q.eq("learnerId", learnerId).eq("idempotencyKey", key),
    )
    .take(2);
  if (rows.length > 1) throw new ConvexError("idempotency_conflict");
  return rows[0];
}

async function matchingPilotEvidence(
  ctx: QueryCtx,
  submission: Doc<"activity_submissions">,
  activity: Doc<"activities">,
) {
  const rows = ctx.db
    .query("learning_evidence")
    .withIndex("by_learner_and_submission_id", (q) =>
      q.eq("learnerId", submission.userId).eq("submissionId", submission._id),
    );
  let receipt: Doc<"learning_evidence"> | undefined;
  let confirmation: Doc<"learning_evidence"> | undefined;
  for await (const row of rows) {
    if (row.origin === "mastery_advantage") {
      if (receipt) return null;
      receipt = row;
    } else if (
      activity.learningEvidenceMode === "guided_practice" &&
      row.origin === "teacher_led" &&
      row.mode === "guided_practice" &&
      row.nodeId === IM1_TRANSLATION_NODE_ID &&
      row.activityId === activity.stableActivityId &&
      row.attemptOrdinal === submission.attemptOrdinal &&
      row.masteryBearing === false &&
      row.gradedEvidence === undefined &&
      row.idempotencyKey.trim() &&
      Date.parse(row.occurredAt) === row.createdAt &&
      row.occurredAt === new Date(row.createdAt).toISOString() &&
      submission.submittedAt <= row.createdAt &&
      row.createdAt <= row._creationTime
    ) {
      confirmation ??= row;
    }
  }
  if (
    !receipt ||
    receipt.nodeId !== activity.masteryNodeId ||
    receipt.activityId !== activity.stableActivityId ||
    receipt.mode !== activity.learningEvidenceMode ||
    receipt.attemptOrdinal !== submission.attemptOrdinal ||
    receipt.idempotencyKey !== submission.idempotencyKey ||
    Date.parse(receipt.occurredAt) !== submission.gradedAt ||
    receipt.gradedEvidence?.score !== submission.score ||
    receipt.gradedEvidence?.maxScore !== submission.maxScore ||
    receipt.gradedEvidence?.isCorrect !== (submission.score === submission.maxScore)
  )
    return null;
  return { receipt, confirmation };
}

async function firstGuidedConfirmation(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  asOf: number,
  guided?: Doc<"activities">,
) {
  const activity = guided ?? (await approvedPractice(ctx, "guided_practice"));
  if (!activity) return null;
  const history = ctx.db
    .query("learning_evidence")
    .withIndex("by_learner_and_node", (q) =>
      q.eq("learnerId", studentId).eq("nodeId", IM1_TRANSLATION_NODE_ID),
    )
    .order("asc");
  for await (const row of history) {
    if (row.origin !== "teacher_led" || row.mode !== "guided_practice" || row.createdAt > asOf)
      continue;
    const source = await ctx.db.get(row.submissionId);
    if (
      source?.userId === studentId &&
      source.activityId === activity._id &&
      verifiedPilotGrade(source, activity) &&
      (await matchingPilotEvidence(ctx, source, activity))?.confirmation?._id === row._id
    )
      return row;
  }
  return null;
}

function acknowledgedWorked(row: Doc<"activity_submissions"> | null, activity: Doc<"activities">) {
  const data = row?.submissionData;
  return (
    activity.srsEligible === false &&
    row?.idempotencyKey?.trim() &&
    Number.isSafeInteger(row.attemptOrdinal) &&
    (row.attemptOrdinal ?? 0) > 0 &&
    row.score === undefined &&
    row.maxScore === undefined &&
    row.gradedAt === undefined &&
    data?.mode === "worked_example" &&
    data.seed === activity.generatorSeed &&
    data.difficulty === activity.generatorDifficulty &&
    data.rawResponse === "" &&
    data.hintsUsed === 0 &&
    data.revealStepsSeen === 0
  );
}

export async function getApprovedTranslationPilotHandler(
  ctx: QueryCtx,
  args: { studentId: Id<"profiles"> },
  publication: PilotPublication = currentPilotPublication,
) {
  if (!isTranslationPilotPublished(publication)) return [];
  const [profile, credential] = await Promise.all([
    ctx.db.get(args.studentId),
    ctx.db
      .query("auth_credentials")
      .withIndex("by_profile", (q) => q.eq("profileId", args.studentId))
      .unique(),
  ]);
  if (!profile || profile.role !== "student" || !credential?.isActive) return [];
  const rows = await Promise.all(
    ["worked_example", "guided_practice", "independent_practice"].map((mode) =>
      ctx.db
        .query("activities")
        .withIndex("by_stable_activity_id", (q) =>
          q.eq("stableActivityId", `${IM1_TRANSLATION_NODE_ID}.${mode}`),
        )
        .unique(),
    ),
  );
  if (
    rows.some(
      (row, index) =>
        !row ||
        row.approval?.status !== "approved" ||
        row.masteryNodeId !== IM1_TRANSLATION_NODE_ID ||
        row.learningEvidenceMode !==
          ["worked_example", "guided_practice", "independent_practice"][index] ||
        row.componentKey !== "fill-in-the-blank" ||
        row.generatorSeed === undefined ||
        row.generatorDifficulty === undefined,
    )
  )
    return [];
  const independent = rows[2]!;
  const next = await nextTranslationQuestion(ctx, args.studentId, independent);
  if (!next) return [];
  // After the first eligible review, the daily queue owns the schedule, including misses.
  const card = await ctx.db
    .query("srs_cards")
    .withIndex("by_student_and_objective", (q) =>
      q.eq("studentId", args.studentId).eq("objectiveId", IM1_TRANSLATION_NODE_ID),
    )
    .first();
  if (card) return [];
  const submissions = ctx.db
    .query("activity_submissions")
    .withIndex("by_user_and_activity", (q) =>
      q.eq("userId", args.studentId).eq("activityId", independent._id),
    )
    .order("desc");
  let latestCreditAt: number | undefined;
  let finished = false;
  for await (const submission of submissions) {
    if (
      submission.score !== 1 ||
      submission.submissionData?.correction === true ||
      submission.submissionData?.hintsUsed !== 0 ||
      submission.submissionData.revealStepsSeen !== 0 ||
      verifiedPilotGrade(submission, independent)?.score !== 1
    )
      continue;
    const evidence = await matchingPilotEvidence(ctx, submission, independent);
    if (!evidence) continue;
    finished = true;
    if (evidence.receipt.masteryBearing) {
      latestCreditAt = Math.max(latestCreditAt ?? 0, submission.submittedAt);
    }
  }
  let remaining = rows;
  if (finished) {
    if (!isTranslationPilotReady(publication) || independent.srsEligible !== true) return [];
    const confirmation = await firstGuidedConfirmation(ctx, args.studentId, Infinity, rows[1]!);
    if (!confirmation || (latestCreditAt !== undefined && confirmation.createdAt <= latestCreditAt))
      return [];
    remaining = [independent];
  } else if (acknowledgedWorked(await lastAttempt(ctx, args.studentId, rows[0]!._id), rows[0]!)) {
    const guided = rows[1]!;
    const attempt = await lastAttempt(ctx, args.studentId, guided._id);
    const complete =
      attempt &&
      verifiedPilotGrade(attempt, guided)?.score === 1 &&
      (await matchingPilotEvidence(ctx, attempt, guided));
    remaining = complete ? [independent] : [guided, independent];
  }
  return remaining.map((row) => {
    const projection = projectIM1VerbalToNumerical(
      {
        nodeId: IM1_TRANSLATION_NODE_ID,
        seed: row === independent ? next.seed : row!.generatorSeed!,
        difficulty: row!.generatorDifficulty!,
      },
      row!.learningEvidenceMode!,
      row!.stableActivityId!,
    );
    return {
      activityId: String(row!._id),
      stableActivityId: row!.stableActivityId!,
      masteryNodeId: row!.masteryNodeId!,
      mode: row!.learningEvidenceMode!,
      ...(row === independent && {
        attemptNumber: next.attemptNumber,
        ...(next.lastQuestion && { lastQuestion: true }),
      }),
      componentKey: projection.componentKey,
      props: projection.props,
    };
  });
}

type PilotSubmissionArgs = {
  userId: Id<"profiles">;
  activityId: Id<"activities">;
  idempotencyKey: string;
  rawResponse: string;
  attemptNumber?: number;
  prompt?: string;
  hintsUsed: number;
  revealStepsSeen: number;
};

export async function recordTeacherTranslationExposureHandler(
  ctx: MutationCtx,
  args: {
    teacherId: Id<"profiles">;
    studentId: Id<"profiles">;
    classId: Id<"classes">;
    submissionId: Id<"activity_submissions">;
    idempotencyKey: string;
  },
  publication: PilotPublication = currentPilotPublication,
) {
  const key = args.idempotencyKey.trim();
  if (!key) throw new Error("invalid_exposure");
  const [teacher, student, classRow, enrollment, submission] = await Promise.all([
    ctx.db.get(args.teacherId),
    ctx.db.get(args.studentId),
    ctx.db.get(args.classId),
    ctx.db
      .query("class_enrollments")
      .withIndex("by_class_and_student", (q) =>
        q.eq("classId", args.classId).eq("studentId", args.studentId),
      )
      .unique(),
    ctx.db.get(args.submissionId),
  ]);
  if (!isTranslationPilotPublished(publication)) throw new Error("unpublished_curriculum");
  if (
    !teacher ||
    teacher.role !== "teacher" ||
    !student ||
    student.role !== "student" ||
    !classRow ||
    classRow.teacherId !== args.teacherId ||
    classRow.archived ||
    enrollment?.status !== "active"
  )
    throw new Error("unauthorized_exposure");
  if (!submission || submission.userId !== args.studentId)
    throw new Error("invalid_source_submission");
  const activity = await approvedPractice(ctx, "guided_practice");
  if (
    !activity ||
    activity._id !== submission.activityId ||
    !verifiedPilotGrade(submission, activity)
  )
    throw new Error("invalid_source_submission");
  const lesson = await ctx.db
    .query("lessons")
    .withIndex("by_slug", (q) => q.eq("slug", "module-1-lesson-1"))
    .unique();
  const assignment = lesson
    ? await ctx.db
        .query("class_lessons")
        .withIndex("by_class_and_lesson", (q) =>
          q.eq("classId", args.classId).eq("lessonId", lesson._id),
        )
        .unique()
    : null;
  if (
    !assignment ||
    submission.submittedAt < Math.max(enrollment.enrolledAt, assignment.assignedAt)
  )
    throw new Error("invalid_source_assignment");
  const evidence = await matchingPilotEvidence(ctx, submission, activity);
  if (!evidence) throw new Error("invalid_source_submission");
  const existing = await evidenceForKey(ctx, args.studentId, key);
  if (existing && existing._id !== evidence.confirmation?._id)
    throw new Error("idempotency_conflict");
  if (evidence.confirmation) {
    return { evidenceId: evidence.confirmation._id, replay: true };
  }
  const occurredAt = new Date().toISOString();
  const evidenceId = await ctx.db.insert("learning_evidence", {
    learnerId: args.studentId,
    nodeId: IM1_TRANSLATION_NODE_ID,
    submissionId: args.submissionId,
    activityId: evidence.receipt.activityId,
    attemptOrdinal: evidence.receipt.attemptOrdinal,
    origin: "teacher_led",
    mode: "guided_practice",
    occurredAt,
    idempotencyKey: key,
    masteryBearing: false,
    createdAt: Date.parse(occurredAt),
  });
  return { evidenceId, replay: false };
}

export const recordTeacherTranslationExposure = internalMutation({
  args: {
    teacherId: v.id("profiles"),
    studentId: v.id("profiles"),
    classId: v.id("classes"),
    submissionId: v.id("activity_submissions"),
    idempotencyKey: v.string(),
  },
  returns: v.object({ evidenceId: v.id("learning_evidence"), replay: v.boolean() }),
  handler: recordTeacherTranslationExposureHandler,
});

async function approvedPractice(ctx: QueryCtx, mode: "guided_practice" | "independent_practice") {
  const [activity, duplicate] = await ctx.db
    .query("activities")
    .withIndex("by_stable_activity_id", (q) =>
      q.eq("stableActivityId", IM1_TRANSLATION_NODE_ID + "." + mode),
    )
    .take(2);
  return !duplicate &&
    activity?.approval?.status === "approved" &&
    activity.masteryNodeId === IM1_TRANSLATION_NODE_ID &&
    activity.learningEvidenceMode === mode &&
    activity.componentKey === "fill-in-the-blank"
    ? activity
    : null;
}

// Pilot submissions have no class ID. Use the same membership and assignment dates as confirmations.
export async function translationWork(
  ctx: QueryCtx,
  roster: Map<Id<"profiles">, number>,
  assignedAt: number,
  now: number,
) {
  const dates = new Map<Id<"profiles">, number>();
  if (!isTranslationPilotPublished()) return dates;
  for (const mode of ["guided_practice", "independent_practice"] as const) {
    const activity = await approvedPractice(ctx, mode);
    if (!activity) continue;
    await Promise.all(
      Array.from(roster, async ([id, enrolled]) => {
        const row = await lastAttempt(ctx, id, activity._id);
        if (
          row &&
          row.submittedAt >= Math.max(assignedAt, enrolled) &&
          row.submittedAt <= now &&
          verifiedPilotGrade(row, activity) &&
          (await matchingPilotEvidence(ctx, row, activity))
        ) {
          dates.set(id, Math.max(dates.get(id) ?? 0, row.submittedAt));
        }
      }),
    );
  }
  return dates;
}

export const getTeacherTranslationExposureCandidates = internalQuery({
  args: { teacherId: v.id("profiles"), classId: v.id("classes") },
  returns: v.array(
    v.object({
      classId: v.id("classes"),
      studentId: v.id("profiles"),
      submissionId: v.id("activity_submissions"),
      className: v.string(),
      studentName: v.string(),
      lessonTitle: v.string(),
      answer: v.string(),
      score: v.number(),
      maxScore: v.number(),
      submittedAt: v.number(),
    }),
  ),
  handler: async (ctx, args) => {
    if (!isTranslationPilotPublished()) return [];
    const teacher = await activeProfile(ctx, args.teacherId);
    if (teacher?.role !== "teacher") return [];
    const classroom = await ctx.db.get(args.classId);
    if (!classroom || classroom.teacherId !== teacher._id || classroom.archived) return [];
    const now = Date.now();
    const lesson = await ctx.db
      .query("lessons")
      .withIndex("by_slug", (q) => q.eq("slug", "module-1-lesson-1"))
      .unique();
    if (!lesson) return [];
    const guided = await approvedPractice(ctx, "guided_practice");
    if (!guided) return [];
    const result = [];

    const assignment = await ctx.db
      .query("class_lessons")
      .withIndex("by_class_and_lesson", (q) =>
        q.eq("classId", classroom._id).eq("lessonId", lesson._id),
      )
      .unique();
    if (
      !assignment ||
      !Number.isSafeInteger(assignment.assignedAt) ||
      assignment.assignedAt < 0 ||
      assignment.assignedAt > now
    )
      return [];
    const enrollments = await ctx.db
      .query("class_enrollments")
      .withIndex("by_class_and_status", (q) =>
        q.eq("classId", classroom._id).eq("status", "active"),
      )
      .order("desc")
      .take(200);
    for (const enrollment of enrollments) {
      const student = await activeProfile(ctx, enrollment.studentId);
      if (student?.role !== "student" || student.organizationId !== teacher.organizationId)
        continue;
      const since = await membership(ctx, student, classroom, assignment.assignedAt);
      if (since === null || !Number.isSafeInteger(since) || since > now) continue;
      const submissions = await ctx.db
        .query("activity_submissions")
        .withIndex("by_user_and_activity", (q) =>
          q.eq("userId", enrollment.studentId).eq("activityId", guided._id),
        )
        .collect();
      for (const submission of submissions.filter(
        (row) =>
          row.submittedAt >= since && row.submittedAt <= now && verifiedPilotGrade(row, guided),
      )) {
        const evidence = await matchingPilotEvidence(ctx, submission, guided);
        if (!evidence || evidence.confirmation) continue;
        const data = submission.submissionData as { rawResponse?: unknown };
        result.push({
          classId: classroom._id,
          studentId: enrollment.studentId,
          submissionId: submission._id,
          className: classroom.name,
          studentName:
            student.displayName?.trim() && student.displayName !== student.username
              ? student.displayName.trim() + " (@" + student.username + ")"
              : student.username,
          lessonTitle: lesson.title,
          answer: typeof data.rawResponse === "string" ? data.rawResponse : "",
          score: submission.score ?? 0,
          maxScore: submission.maxScore ?? 1,
          submittedAt: submission.submittedAt,
        });
      }
    }
    return result;
  },
});

export async function submitTranslationPilotHandler(
  ctx: MutationCtx,
  args: PilotSubmissionArgs,
  publication: PilotPublication = currentPilotPublication,
) {
  const idempotencyKey = args.idempotencyKey.trim();
  if (
    !idempotencyKey ||
    !validAssistanceCount(args.hintsUsed) ||
    !validAssistanceCount(args.revealStepsSeen)
  )
    throw new Error("invalid_submission");
  const [profile, activity, credential] = await Promise.all([
    ctx.db.get(args.userId),
    ctx.db.get(args.activityId),
    ctx.db
      .query("auth_credentials")
      .withIndex("by_profile", (q) => q.eq("profileId", args.userId))
      .unique(),
  ]);
  if (!profile || profile.role !== "student" || !credential?.isActive)
    throw new Error("inactive_student");
  if (!isTranslationPilotPublished(publication)) throw new Error("unpublished_curriculum");
  if (
    !activity ||
    activity.masteryNodeId !== IM1_TRANSLATION_NODE_ID ||
    activity.stableActivityId !== `${IM1_TRANSLATION_NODE_ID}.${activity.learningEvidenceMode}` ||
    activity.componentKey !== "fill-in-the-blank" ||
    activity.generatorSeed === undefined ||
    activity.generatorDifficulty === undefined ||
    !activity.learningEvidenceMode
  )
    throw new Error("unsupported_activity");
  if (activity.approval?.status !== "approved") throw new Error("unapproved_activity");
  if (activity.learningEvidenceMode === "worked_example" && activity.srsEligible !== false)
    throw new Error("invalid_mode_policy");
  if (activity.learningEvidenceMode !== "worked_example" && !args.rawResponse.trim())
    throw new Error("invalid_submission");
  const independent = activity.learningEvidenceMode === "independent_practice";
  if (!independent && (args.attemptNumber !== undefined || args.prompt !== undefined))
    throw new Error("invalid_submission");
  const template = (seed: number) =>
    projectIM1VerbalToNumerical(
      { nodeId: IM1_TRANSLATION_NODE_ID, seed, difficulty: 1 },
      "independent_practice",
      activity.stableActivityId!,
    ).props.template;
  const existing = await ctx.db
    .query("activity_submissions")
    .withIndex("by_user_activity_idempotency_key", (q) =>
      q
        .eq("userId", args.userId)
        .eq("activityId", args.activityId)
        .eq("idempotencyKey", idempotencyKey),
    )
    .unique();
  if (existing) {
    const stored = existing.submissionData;
    if (
      stored?.mode !== activity.learningEvidenceMode ||
      (!independent && stored.seed !== activity.generatorSeed) ||
      stored.rawResponse !== args.rawResponse ||
      stored.hintsUsed !== args.hintsUsed ||
      stored.revealStepsSeen !== args.revealStepsSeen
    )
      throw new ConvexError("idempotency_conflict");
    if (activity.learningEvidenceMode === "worked_example")
      return {
        kind: "acknowledged" as const,
        submissionId: existing._id,
        evidencePersisted: false as const,
      };
    const grade = verifiedPilotGrade(existing, activity);
    if (
      !grade ||
      (independent && stored.difficulty !== undefined
        ? args.attemptNumber !== existing.attemptOrdinal || args.prompt !== template(stored.seed)
        : args.attemptNumber !== undefined || args.prompt !== undefined)
    )
      throw new ConvexError("idempotency_conflict");
    const evidence = await matchingPilotEvidence(ctx, existing, activity);
    return {
      kind: "graded" as const,
      submissionId: existing._id,
      score: grade.score,
      maxScore: grade.maxScore,
      evidencePersisted: evidence !== null,
      masteryBearing:
        evidence?.receipt.masteryBearing === true &&
        activity.learningEvidenceMode === "independent_practice" &&
        stored.correction !== true &&
        args.hintsUsed === 0 &&
        args.revealStepsSeen === 0 &&
        !!(await firstGuidedConfirmation(ctx, args.userId, existing.submittedAt)),
    };
  }
  const latest = await lastAttempt(ctx, args.userId, args.activityId);
  const attemptOrdinal = (latest?.attemptOrdinal ?? 0) + 1;
  let seed = activity.generatorSeed;
  let correction = false;
  if (independent) {
    if (activity.generatorSeed !== firstSeed || activity.generatorDifficulty !== 1)
      throw new Error("unsupported_activity");
    if (
      !Number.isSafeInteger(attemptOrdinal) ||
      attemptOrdinal < 1 ||
      args.attemptNumber !== attemptOrdinal
    )
      throw new ConvexError("stale_question");
    const fresh = followingQuestion(activity, latest);
    if (fresh && args.prompt === template(fresh.seed)) {
      seed = fresh.seed;
    } else if (
      latest?.score === 0 &&
      verifiedPilotGrade(latest, activity)?.score === 0 &&
      args.prompt === template(latest.submissionData.seed)
    ) {
      // A correction remains available even after the last fresh question.
      correction = true;
      seed = latest.submissionData.seed;
    } else throw new ConvexError("stale_question");
  }
  const now = Date.now(),
    occurredAt = new Date(now).toISOString();
  const submissionData = {
    rawResponse: args.rawResponse,
    hintsUsed: args.hintsUsed,
    revealStepsSeen: args.revealStepsSeen,
    seed,
    difficulty: activity.generatorDifficulty,
    ...(correction && { correction: true }),
    mode: activity.learningEvidenceMode,
  };
  if (activity.learningEvidenceMode === "worked_example") {
    const submissionId = await ctx.db.insert("activity_submissions", {
      userId: args.userId,
      activityId: args.activityId,
      submissionData,
      submittedAt: now,
      createdAt: now,
      updatedAt: now,
      attemptOrdinal,
      idempotencyKey,
    });
    return { kind: "acknowledged" as const, submissionId, evidencePersisted: false as const };
  }
  if (await evidenceForKey(ctx, args.userId, idempotencyKey))
    throw new ConvexError("idempotency_conflict");
  const grade = gradeIM1VerbalToNumerical(
    {
      nodeId: IM1_TRANSLATION_NODE_ID,
      seed,
      difficulty: activity.generatorDifficulty,
    },
    { expression: args.rawResponse },
  );
  const submissionId = await ctx.db.insert("activity_submissions", {
    userId: args.userId,
    activityId: args.activityId,
    submissionData: {
      ...submissionData,
      allowMultiplicationDots: true,
      allowReordering: true,
      allowFullWidth: true,
      allowParenthesizedFactor: true,
    },
    score: grade.score,
    maxScore: grade.maxScore,
    submittedAt: now,
    gradedAt: now,
    createdAt: now,
    updatedAt: now,
    attemptOrdinal,
    idempotencyKey,
    masteryContractVersion: LEARNING_EVIDENCE_CONTRACT_VERSION,
  });
  const evidence = learningEvidenceV1Schema.parse({
    contractVersion: LEARNING_EVIDENCE_CONTRACT_VERSION,
    nodeId: activity.masteryNodeId,
    activityId: activity.stableActivityId,
    attemptOrdinal,
    origin: "mastery_advantage",
    mode: activity.learningEvidenceMode,
    occurredAt,
    gradedEvidence: {
      isCorrect: grade.score === grade.maxScore,
      score: grade.score,
      maxScore: grade.maxScore,
    },
    idempotencyKey,
  });
  const acceptedEvidence = [];
  const confirmation = independent ? await firstGuidedConfirmation(ctx, args.userId, now) : null;
  if (confirmation) {
    acceptedEvidence.push({
      contractVersion: LEARNING_EVIDENCE_CONTRACT_VERSION,
      nodeId: confirmation.nodeId,
      activityId: confirmation.activityId,
      attemptOrdinal: confirmation.attemptOrdinal,
      origin: confirmation.origin,
      mode: confirmation.mode,
      occurredAt: confirmation.occurredAt,
      idempotencyKey: confirmation.idempotencyKey,
    });
  }
  const decision = evaluateLearningEvidenceV1({
    evidence,
    acceptedEvidence,
    enabledNodeIds:
      isTranslationPilotReady(publication) && activity.srsEligible === true
        ? [IM1_TRANSLATION_NODE_ID]
        : [],
  });
  const masteryBearing =
    !correction &&
    decision.masteryBearing &&
    activity.learningEvidenceMode === "independent_practice" &&
    args.hintsUsed === 0 &&
    args.revealStepsSeen === 0;
  await ctx.db.insert("learning_evidence", {
    learnerId: args.userId,
    nodeId: evidence.nodeId,
    submissionId,
    activityId: evidence.activityId,
    attemptOrdinal,
    origin: evidence.origin,
    mode: evidence.mode,
    occurredAt,
    gradedEvidence: evidence.gradedEvidence,
    idempotencyKey,
    masteryBearing,
    createdAt: now,
  });
  if (masteryBearing) {
    const existingCard = await ctx.db
      .query("srs_cards")
      .withIndex("by_student_and_objective", (q) =>
        q.eq("studentId", args.userId).eq("objectiveId", IM1_TRANSLATION_NODE_ID),
      )
      .unique();
    const createdAt = existingCard ? new Date(existingCard.createdAt).toISOString() : occurredAt;
    const card = {
      cardId: existingCard ? String(existingCard._id) : `pending:${submissionId}`,
      studentId: String(args.userId),
      objectiveId: IM1_TRANSLATION_NODE_ID,
      variantKey: existingCard?.problemFamilyId ?? activity.stableActivityId,
      stability: existingCard?.stability ?? 0,
      difficulty: existingCard?.difficulty ?? 0,
      state: existingCard?.state ?? ("new" as const),
      dueDate: existingCard?.dueDate ?? occurredAt,
      elapsedDays: existingCard?.elapsedDays ?? 0,
      scheduledDays: existingCard?.scheduledDays ?? 0,
      reps: existingCard?.reps ?? 0,
      lapses: existingCard?.lapses ?? 0,
      lastReview: existingCard?.lastReview ?? null,
      createdAt,
      updatedAt: existingCard ? new Date(existingCard.updatedAt).toISOString() : occurredAt,
    };
    const review = processReview({
      card,
      submission: {
        contractVersion: "practice.v1",
        activityId: toConvexActivityId(activity.stableActivityId),
        mode: activity.learningEvidenceMode,
        status: "graded",
        submittedAt: occurredAt,
        attemptNumber: attemptOrdinal,
        answers: { expression: args.rawResponse },
        parts: [
          {
            partId: "expression",
            rawAnswer: args.rawResponse,
            isCorrect: grade.score === grade.maxScore,
            score: grade.score,
            maxScore: grade.maxScore,
            hintsUsed: args.hintsUsed,
            revealStepsSeen: args.revealStepsSeen,
          },
        ],
      },
      now: occurredAt,
    });
    const next = review.updatedCard;
    const cardId =
      existingCard?._id ??
      (await ctx.db.insert("srs_cards", {
        studentId: args.userId,
        objectiveId: IM1_TRANSLATION_NODE_ID,
        problemFamilyId: next.variantKey,
        stability: next.stability,
        difficulty: next.difficulty,
        state: next.state,
        dueDate: next.dueDate,
        elapsedDays: next.elapsedDays,
        scheduledDays: next.scheduledDays,
        reps: next.reps,
        lapses: next.lapses,
        lastReview: next.lastReview ?? undefined,
        createdAt: now,
        updatedAt: now,
      }));
    if (existingCard)
      await ctx.db.patch(existingCard._id, {
        stability: next.stability,
        difficulty: next.difficulty,
        state: next.state,
        dueDate: next.dueDate,
        elapsedDays: next.elapsedDays,
        scheduledDays: next.scheduledDays,
        reps: next.reps,
        lapses: next.lapses,
        lastReview: next.lastReview ?? undefined,
        updatedAt: now,
      });
    await ctx.db.insert("srs_review_log", {
      cardId,
      studentId: args.userId,
      rating: review.rating,
      reviewId: review.reviewLog.reviewId,
      submissionId: String(submissionId),
      evidence: review.reviewLog.evidence,
      stateBefore: review.reviewLog.stateBefore,
      stateAfter: review.reviewLog.stateAfter,
      reviewedAt: now,
    });
  }
  return {
    kind: "graded" as const,
    submissionId,
    score: grade.score,
    maxScore: grade.maxScore,
    evidencePersisted: true,
    masteryBearing,
  };
}

export const submitTranslationPilot = internalMutation({
  returns: v.union(
    v.object({
      kind: v.literal("acknowledged"),
      submissionId: v.id("activity_submissions"),
      evidencePersisted: v.literal(false),
    }),
    v.object({
      kind: v.literal("graded"),
      submissionId: v.id("activity_submissions"),
      score: v.number(),
      maxScore: v.number(),
      evidencePersisted: v.boolean(),
      masteryBearing: v.boolean(),
    }),
  ),
  args: {
    userId: v.id("profiles"),
    activityId: v.id("activities"),
    idempotencyKey: v.string(),
    rawResponse: v.string(),
    attemptNumber: v.optional(v.number()),
    prompt: v.optional(v.string()),
    hintsUsed: v.number(),
    revealStepsSeen: v.number(),
  },
  handler: submitTranslationPilotHandler,
});
