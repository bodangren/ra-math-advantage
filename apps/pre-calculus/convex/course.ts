import {
  transferReview,
  verifiedTransfer,
  transferProgress,
  saveTransfer,
  studentTask,
  transferState,
  transferLinks,
} from "./transferPractice";
import { activeProfile, dashboardIntroduction, hasActiveCredential } from "./dashboardIntroduction";
import {
  paginationOptsValidator,
  paginationResultValidator,
  type PaginationOptions,
} from "convex/server";
import { v } from "convex/values";
import {
  internalQuery,
  internalMutation,
  type QueryCtx,
  type MutationCtx,
} from "./_generated/server";
import { matchesWrittenPrompt, phaseTitleFor, writtenChecks } from "../lib/written-checks";
import type { Doc, Id } from "./_generated/dataModel";
import { rationalReview, sharedStep } from "./schema";
import { sameActivityJson } from "./activities";
import { recoveryChecks } from "../lib/practice/transfer-recovery";
import type { SharedStep } from "../lib/practice/transfer-question";
import { lesson1_8Version, topic18IndependentMarkdown } from "./seed/seed_lesson_1_8";
import {
  getApprovedTopic11WorkedSourceHandler,
  hasCurrentTopic11Source,
  isStoredTopic11Acknowledgement,
  isTopic11TeacherConfirmationForSubmission,
  type SelectedPilotPublication,
} from "./activities";
import nodesDocument from "../curriculum/skill-graph/nodes.json";
import blueprintsDocument from "../curriculum/skill-graph/blueprints.json";

const topic11TeacherCandidateValidator = v.object({
  learnerId: v.id("profiles"),
  learnerName: v.string(),
  submissionId: v.id("activity_submissions"),
  acknowledgedAt: v.number(),
  lessonLabel: v.string(),
  classChoices: v.array(v.object({ classId: v.id("classes"), className: v.string() })),
});

const topic11Publication: SelectedPilotPublication = {
  nodes: nodesDocument.nodes,
  blueprints: blueprintsDocument.blueprints,
};

async function hasTopic11TeacherConfirmation(
  ctx: QueryCtx,
  submission: Doc<"activity_submissions">,
) {
  // Teacher confirmations store the acknowledgement ID in the request key.
  const confirmation = await ctx.db
    .query("learning_evidence")
    .withIndex("by_learner_and_idempotency_key", (query) =>
      query
        .eq("learnerId", submission.userId)
        .eq("idempotencyKey", `precalc:teacher-led:submission:${String(submission._id)}`),
    )
    .unique();
  return (
    confirmation !== null &&
    (confirmation.submissionId === undefined || confirmation.submissionId === submission._id) &&
    isTopic11TeacherConfirmationForSubmission(confirmation, submission)
  );
}

/** Derives exact Topic 1.1 acknowledgement candidates for one teacher. */
export async function getTopic11TeacherCandidatesHandler(
  ctx: QueryCtx,
  args: { teacherId: Id<"profiles"> },
  publication: SelectedPilotPublication = topic11Publication,
) {
  const teacher = await ctx.db.get("profiles", args.teacherId);
  const teacherCredential = teacher
    ? await ctx.db
        .query("auth_credentials")
        .withIndex("by_username", (query) => query.eq("username", teacher.username))
        .unique()
    : null;
  if (!teacher || teacher.role !== "teacher" || !hasActiveCredential(teacher, teacherCredential)) {
    throw new Error("Forbidden");
  }
  const source = await getApprovedTopic11WorkedSourceHandler(ctx, publication);
  if (!source) return [];
  const [activity, lessons, classes] = await Promise.all([
    ctx.db.get("activities", source.activityId),
    ctx.db
      .query("lessons")
      .withIndex("by_unit_and_order", (query) => query.eq("unitNumber", 1).eq("orderIndex", 1))
      .collect(),
    ctx.db
      .query("classes")
      .withIndex("by_teacher", (query) => query.eq("teacherId", args.teacherId))
      .collect(),
  ]);
  if (!activity || lessons.length !== 1) return [];
  const lesson = lessons[0]!;
  const publishedVersions = (
    await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson", (query) => query.eq("lessonId", lesson._id))
      .collect()
  )
    .filter((version) => version.status === "published")
    .sort((left, right) => right.version - left.version);
  if (
    publishedVersions.length === 0 ||
    publishedVersions[1]?.version === publishedVersions[0]!.version
  )
    return [];
  const lessonLabel = publishedVersions[0]!.title ?? lesson.title;
  const now = Date.now();
  const classContexts = await Promise.all(
    classes
      .filter((classroom) => !classroom.archived)
      .map(async (classroom) => ({
        classroom,
        enrollments: await ctx.db
          .query("class_enrollments")
          .withIndex("by_class", (query) => query.eq("classId", classroom._id))
          .collect(),
        assignments: await ctx.db
          .query("class_lessons")
          .withIndex("by_class_and_lesson", (query) =>
            query.eq("classId", classroom._id).eq("lessonId", lesson._id),
          )
          .collect(),
      })),
  );
  const learnerIds = [
    ...new Set(
      classContexts.flatMap(({ enrollments }) =>
        enrollments
          .filter((enrollment) => enrollment.status === "active")
          .map((enrollment) => enrollment.studentId),
      ),
    ),
  ];
  const candidates = [];
  for (const learnerId of learnerIds) {
    const learner = await ctx.db.get("profiles", learnerId);
    const credential = learner
      ? await ctx.db
          .query("auth_credentials")
          .withIndex("by_username", (query) => query.eq("username", learner.username))
          .unique()
      : null;
    if (
      !learner ||
      learner.role !== "student" ||
      learner.organizationId !== teacher.organizationId ||
      !hasActiveCredential(learner, credential)
    )
      continue;
    const submissions = await ctx.db
      .query("activity_submissions")
      .withIndex("by_user_and_activity", (query) =>
        query.eq("userId", learnerId).eq("activityId", source.activityId),
      )
      .collect();
    for (const submission of submissions) {
      const reviewedAt = activity.approval?.reviewedAt;
      if (
        !isStoredTopic11Acknowledgement(submission, learnerId, source.activityId, now) ||
        !Number.isFinite(activity.createdAt) ||
        activity.createdAt > submission.submittedAt ||
        !Number.isFinite(reviewedAt) ||
        Number(reviewedAt) > submission.submittedAt ||
        !(await hasCurrentTopic11Source(ctx, lesson._id, source.activityId, submission.submittedAt))
      )
        continue;
      if (await hasTopic11TeacherConfirmation(ctx, submission)) continue;
      const classChoices = classContexts.flatMap(({ classroom, enrollments, assignments }) => {
        const enrollment = enrollments.filter((row) => row.studentId === learnerId);
        return enrollment.length === 1 &&
          enrollment[0]!.status === "active" &&
          enrollment[0]!.enrolledAt <= submission.submittedAt &&
          assignments.length === 1 &&
          assignments[0]!.assignedAt <= submission.submittedAt
          ? [{ classId: classroom._id, className: classroom.name }]
          : [];
      });
      if (classChoices.length > 0)
        candidates.push({
          learnerId,
          learnerName: learner.displayName ?? learner.username,
          submissionId: submission._id,
          acknowledgedAt: submission.submittedAt,
          lessonLabel,
          classChoices,
        });
    }
  }
  return candidates;
}

export const getTopic11TeacherCandidates = internalQuery({
  args: { teacherId: v.id("profiles") },
  returns: v.array(topic11TeacherCandidateValidator),
  handler: (ctx, args) => getTopic11TeacherCandidatesHandler(ctx, args),
});

async function requireRole(
  ctx: QueryCtx | MutationCtx,
  id: Id<"profiles">,
  role: "student" | "teacher",
) {
  const profile = await ctx.db.get(id);
  if (!profile || (profile.role !== role && !(role === "teacher" && profile.role === "admin")))
    throw new Error("Forbidden");
  return profile;
}
function teacherClasses(ctx: QueryCtx | MutationCtx, teacherId: Id<"profiles">) {
  return ctx.db
    .query("classes")
    .withIndex("by_teacher_and_archived", (q) => q.eq("teacherId", teacherId).eq("archived", false))
    .take(100);
}
async function roster(ctx: QueryCtx | MutationCtx, teacherId: Id<"profiles">) {
  const teacher = await requireTeacherProfile(ctx, teacherId);
  const classes = await teacherClasses(ctx, teacherId);
  const enrollments = (
    await Promise.all(
      classes.map((c) =>
        ctx.db
          .query("class_enrollments")
          .withIndex("by_class_and_status", (q) => q.eq("classId", c._id).eq("status", "active"))
          .take(200),
      ),
    )
  ).flat();
  // A student may have changed schools while an old enrollment remains active.
  const ids = [...new Set(enrollments.map((e) => e.studentId))];
  const profiles = (await Promise.all(ids.map((id) => ctx.db.get(id)))).filter(
    (p): p is Doc<"profiles"> =>
      p?.role === "student" && p.organizationId === teacher.organizationId,
  );
  const current = new Set(profiles.map((p) => p._id));
  return { classes, profiles, enrollments: enrollments.filter((e) => current.has(e.studentId)) };
}
export async function publishedVersion(ctx: QueryCtx | MutationCtx, lessonId: Id<"lessons">) {
  const versions = await ctx.db
    .query("lesson_versions")
    .withIndex("by_lesson_and_version", (q) => q.eq("lessonId", lessonId))
    .order("desc")
    .take(20);
  const current = versions.find((version) => version.status === "published");
  if (
    current &&
    ((versions.length === 20 && versions.at(-1)?.version === current.version) ||
      versions.some(
        (v) => v.status === "published" && v.version === current.version && v._id !== current._id,
      ))
  )
    return null;
  return current ?? null;
}

// A written response covers the whole phase. Check the exact source that contains Problem 2.
async function currentRationalPhase(ctx: QueryCtx | MutationCtx) {
  const lessons = await ctx.db
    .query("lessons")
    .withIndex("by_unit_and_order", (q) => q.eq("unitNumber", 1).eq("orderIndex", 8))
    .take(2);
  const [lesson] = lessons;
  if (lessons.length !== 1 || lesson?.slug !== "1-8-rational-functions-zeros") return null;
  const version = await publishedVersion(ctx, lesson._id);
  if (
    !version ||
    (version.version !== 2 && version.version !== lesson1_8Version) ||
    version.title !== "Rational Functions and Zeros"
  )
    return null;
  const phases = await ctx.db
    .query("phase_versions")
    .withIndex("by_lesson_version_and_phase", (q) =>
      q.eq("lessonVersionId", version._id).eq("phaseNumber", 6),
    )
    .take(2);
  const [phase] = phases;
  if (
    phases.length !== 1 ||
    phase?.phaseType !== "independent_practice" ||
    phase.title !== "Independent Practice"
  )
    return null;
  const sections = await ctx.db
    .query("phase_sections")
    .withIndex("by_phase_version_and_sequence", (q) => q.eq("phaseVersionId", phase._id))
    .take(2);
  const [section] = sections;
  return sections.length === 1 &&
    section?.sectionType === "text" &&
    section.sequenceOrder === 1 &&
    section.content?.markdown === topic18IndependentMarkdown
    ? phase._id
    : null;
}

async function currentWrittenWork(
  ctx: QueryCtx | MutationCtx,
  row: Doc<"lesson_responses">,
  phase: Doc<"phase_versions"> | null,
  version: Doc<"lesson_versions"> | null,
  lesson: Doc<"lessons"> | null,
  sections: Doc<"phase_sections">[],
) {
  if (!phase || !version || !lesson || !validWrittenResponse(row.response)) return null;
  const topic = `${lesson.unitNumber}.${lesson.orderIndex}`;
  const check = writtenChecks[topic];
  if (!check || check.version !== version.version || phase.title !== phaseTitleFor(check.target))
    return null;
  const number =
    phase.title === "Guided Practice" ? 5 : phase.title === "Independent Practice" ? 6 : 7;
  const [section] = sections;
  if (
    phase.phaseNumber !== number ||
    phase.phaseType !== phase.title.toLowerCase().replace(" ", "_") ||
    sections.length !== 1 ||
    section.sectionType !== "text" ||
    section.sequenceOrder !== 1 ||
    typeof section.content?.markdown !== "string" ||
    !section.content.markdown.trim()
  )
    return null;
  const current = await publishedVersion(ctx, lesson._id);
  if (current?._id !== version._id) return null;
  const matching = await ctx.db
    .query("phase_versions")
    .withIndex("by_lesson_version_and_phase", (q) => q.eq("lessonVersionId", version._id))
    .take(20);
  if (
    matching.length === 20 ||
    matching.some(
      (p) => p._id !== phase._id && (p.title === phase.title || p.phaseNumber === number),
    )
  )
    return null;
  const latest = await ctx.db
    .query("lesson_responses")
    .withIndex("by_learner_and_phase", (q) =>
      q.eq("learnerId", row.learnerId).eq("phaseId", row.phaseId),
    )
    .order("desc")
    .first();
  return latest?._id === row._id
    ? { topic, title: check.title, prompt: section.content.markdown as string }
    : null;
}

async function publishedTopics(ctx: QueryCtx) {
  const [lessons, versions] = await Promise.all([
    ctx.db.query("lessons").withIndex("by_unit_and_order").take(121),
    ctx.db.query("lesson_versions").withIndex("by_lesson_and_version").order("desc").take(500),
  ]);
  const available = [];
  for (const lesson of lessons.slice(0, 120)) {
    const topic = `${lesson.unitNumber}.${lesson.orderIndex}`;
    if (
      !/^[1-4]\.[1-9]\d?$/.test(topic) ||
      lessons.some(
        (other) =>
          other._id !== lesson._id &&
          other.unitNumber === lesson.unitNumber &&
          other.orderIndex === lesson.orderIndex,
      )
    )
      continue;
    const history = versions.filter((v) => v.lessonId === lesson._id);
    const [current, other] = history.filter((v) => v.status === "published");
    // Let the lesson reader resolve long or incomplete version histories.
    const version =
      versions.length === 500 || history.length >= 20
        ? await publishedVersion(ctx, lesson._id)
        : current?.version === other?.version
          ? null
          : current;
    if (!version) continue;
    available.push({
      id: lesson._id,
      topic,
      title: version.title ?? lesson.title,
      versionId: version._id,
    });
  }
  return available;
}

async function currentReflection(
  ctx: QueryCtx,
  versionId: Id<"lesson_versions">,
  phases?: Doc<"phase_versions">[],
) {
  const [reflection, duplicate] =
    !phases || phases.length === 1500
      ? await ctx.db
          .query("phase_versions")
          .withIndex("by_lesson_version_and_phase", (q) =>
            q.eq("lessonVersionId", versionId).eq("phaseNumber", 7),
          )
          .take(2)
      : phases.filter((p) => p.lessonVersionId === versionId && p.phaseNumber === 7);
  return reflection?.phaseType === "reflection" && !duplicate ? reflection : null;
}

function latestResponse(ctx: QueryCtx, learnerId: Id<"profiles">, phaseId: Id<"phase_versions">) {
  return ctx.db
    .query("lesson_responses")
    .withIndex("by_learner_and_phase", (q) => q.eq("learnerId", learnerId).eq("phaseId", phaseId))
    .order("desc")
    .first();
}

function validDate(at: number, asOf: number) {
  return Number.isSafeInteger(at) && at > 0 && at <= asOf;
}

function currentEnrollment(row: Doc<"class_enrollments">, asOf: number) {
  return (
    row.status === "active" && validDate(row.enrolledAt, asOf) && validDate(row.updatedAt, asOf)
  );
}

// Reactivation updates the membership date. Grading does not change the submission date.
function assignmentStart(row: Doc<"class_enrollments">, assignedAt: number) {
  return Math.max(row.enrolledAt, row.updatedAt, assignedAt);
}

function validReflection(work: Doc<"lesson_responses"> | null, asOf: number) {
  return work !== null && validDate(work.createdAt, asOf) && validWrittenResponse(work.response);
}

export async function learnerLessons(ctx: QueryCtx, userId: Id<"profiles">, asOf: number) {
  const [published, enrollments, responses] = await Promise.all([
    publishedTopics(ctx),
    ctx.db
      .query("class_enrollments")
      .withIndex("by_student", (q) => q.eq("studentId", userId))
      .take(100),
    ctx.db
      .query("lesson_responses")
      .withIndex("by_learner", (q) => q.eq("learnerId", userId))
      .order("desc")
      .take(250),
  ]);
  const phases = responses.length
    ? await ctx.db.query("phase_versions").withIndex("by_lesson_version_and_phase").take(1500)
    : [];
  const lessons = [];
  const reflectionDates = new Map<Id<"lessons">, number>();
  for (const { versionId, ...lesson } of published) {
    const reflection = await currentReflection(ctx, versionId, phases);
    let status: "Not started" | "Submitted" | "Reviewed" = "Not started";
    if (reflection) {
      // Responses are revisions. A learner with a long history can have an older reflection.
      const response =
        responses.find((r) => r.phaseId === reflection._id) ??
        (responses.length === 250 ? await latestResponse(ctx, userId, reflection._id) : null);
      if (response && validReflection(response, asOf)) {
        reflectionDates.set(lesson.id, response.createdAt);
        const { score, maxScore } = response;
        status =
          score !== undefined &&
          maxScore !== undefined &&
          Number.isFinite(score) &&
          Number.isFinite(maxScore) &&
          maxScore > 0 &&
          score >= 0 &&
          score <= maxScore
            ? "Reviewed"
            : "Submitted";
      }
    }
    lessons.push({ ...lesson, reflection: status });
  }
  const assignments = [];
  for (const enrollment of enrollments.filter((e) => currentEnrollment(e, asOf))) {
    const classroom = await ctx.db.get(enrollment.classId);
    if (!classroom || classroom.archived) continue;
    const rows = await ctx.db
      .query("class_lessons")
      .withIndex("by_class_and_lesson", (q) => q.eq("classId", enrollment.classId))
      .take(100);
    for (const row of rows) {
      const lesson = lessons.find((l) => l.id === row.lessonId);
      if (!lesson || !validDate(row.assignedAt, asOf)) continue;
      const at = reflectionDates.get(lesson.id);
      const hasReflection = at !== undefined && at >= assignmentStart(enrollment, row.assignedAt);
      assignments.push({
        id: row._id,
        className: classroom.name,
        title: lesson.title,
        topic: lesson.topic,
        hasReflection,
        ...(at !== undefined && !hasReflection && { earlierReflection: true }),
      });
    }
  }
  const next = lessons.find((lesson) => lesson.reflection === "Not started");
  return { lessons, assignments, next };
}

export const getLessons = internalQuery({
  args: { learnerId: v.id("profiles"), asOf: v.number() },
  returns: v.array(
    v.object({
      id: v.id("lessons"),
      topic: v.string(),
      title: v.string(),
      reflection: v.union(v.literal("Reviewed"), v.literal("Submitted"), v.literal("Not started")),
      resume: v.boolean(),
    }),
  ),
  handler: async (ctx, { learnerId, asOf }) => {
    await requireRole(ctx, learnerId, "student");
    const { lessons, assignments, next } = await learnerLessons(ctx, learnerId, asOf);
    const resume = assignments.find((item) => !item.hasReflection)?.topic ?? next?.topic;
    return lessons.map((lesson) => ({ ...lesson, resume: lesson.topic === resume }));
  },
});

export const getLesson = internalQuery({
  args: { learnerId: v.id("profiles"), unit: v.number(), topic: v.number() },
  returns: v.any(),
  handler: async (ctx, { learnerId, unit, topic }) => {
    await requireRole(ctx, learnerId, "student");
    const [lesson, duplicate] = await ctx.db
      .query("lessons")
      .withIndex("by_unit_and_order", (q) => q.eq("unitNumber", unit).eq("orderIndex", topic))
      .take(2);
    if (!lesson || duplicate) return null;
    const version = await publishedVersion(ctx, lesson._id);
    if (!version) return null;
    const phases = await ctx.db
      .query("phase_versions")
      .withIndex("by_lesson_version_and_phase", (q) => q.eq("lessonVersionId", version._id))
      .take(20);
    const topics = await publishedTopics(ctx);
    const position = topics.findIndex((item) => item.id === lesson._id);
    const reviewPhase = unit === 1 && topic === 8 ? await currentRationalPhase(ctx) : null;
    // Keep the published conversion task and its attempt history in Topic 3.3.
    const coordinates =
      unit === 3 && topic === 13 ? await currentTransfer(ctx, learnerId, 912) : null;
    return {
      title: version.title ?? lesson.title,
      topic: `${unit}.${topic}`,
      previousTopic: topics[position - 1]?.topic ?? null,
      nextTopic: position < 0 ? null : (topics[position + 1]?.topic ?? null),
      version: version.version,
      transferChecks: coordinates
        ? [
            {
              row: coordinates.skill.row,
              title: coordinates.skill.title,
              sourceTopic: coordinates.skill.topic,
            },
          ]
        : await transferLinks(ctx, `${unit}.${topic}`),
      phases: await Promise.all(
        phases.map(async (phase) => ({
          ...phase,
          ...(phase._id === reviewPhase && { canReviewRationalZeros: true }),
          sections: await ctx.db
            .query("phase_sections")
            .withIndex("by_phase_version_and_sequence", (q) => q.eq("phaseVersionId", phase._id))
            .take(50),
          responses: await ctx.db
            .query("lesson_responses")
            .withIndex("by_learner_and_phase", (q) =>
              q.eq("learnerId", learnerId).eq("phaseId", phase._id),
            )
            .order("desc")
            .take(10),
        })),
      ),
    };
  },
});

function validWrittenResponse(response: string) {
  return response.length <= 10000 && response.trim().length > 0;
}

export const saveResponse = internalMutation({
  args: {
    learnerId: v.id("profiles"),
    phaseId: v.id("phase_versions"),
    response: v.string(),
    idempotencyKey: v.optional(v.string()),
  },
  returns: v.union(v.id("lesson_responses"), v.null(), v.literal("idempotency_conflict")),
  handler: async (ctx, { learnerId, phaseId, response, idempotencyKey }) => {
    await requireRole(ctx, learnerId, "student");
    if (!validWrittenResponse(response)) throw new Error("Write 1 to 10000 characters");
    const phase = await ctx.db.get("phase_versions", phaseId);
    if (!phase) return null;
    const version = await ctx.db.get("lesson_versions", phase.lessonVersionId);
    if (
      version?.status !== "published" ||
      !(await ctx.db.get("lessons", version.lessonId)) ||
      (await publishedVersion(ctx, version.lessonId))?._id !== version._id
    )
      return null;
    const phases = await ctx.db
      .query("phase_versions")
      .withIndex("by_lesson_version_and_phase", (q) =>
        q.eq("lessonVersionId", version._id).eq("phaseNumber", phase.phaseNumber),
      )
      .take(2);
    if (phases.length !== 1 || phases[0]?._id !== phaseId) return null;
    const work = response.trim();
    if (idempotencyKey !== undefined) {
      if (!idempotencyKey.trim() || idempotencyKey.length > 128)
        throw new Error("Invalid request key");
      const saved = await ctx.db
        .query("lesson_responses")
        .withIndex("by_learner_and_idempotency_key", (q) =>
          q.eq("learnerId", learnerId).eq("idempotencyKey", idempotencyKey),
        )
        .unique();
      if (saved)
        return saved.phaseId === phaseId && saved.response === work
          ? saved._id
          : "idempotency_conflict";
    }
    const now = Date.now();
    const id = await ctx.db.insert("lesson_responses", {
      learnerId,
      phaseId,
      response: work,
      ...(idempotencyKey && { idempotencyKey }),
      createdAt: now,
    });
    const progress = await ctx.db
      .query("student_progress")
      .withIndex("by_user_and_phase", (q) => q.eq("userId", learnerId).eq("phaseId", phaseId))
      .unique();
    if (progress?.status === "not_started")
      await ctx.db.patch("student_progress", progress._id, {
        status: "in_progress",
        startedAt: progress.startedAt ?? now,
        updatedAt: now,
      });
    else if (!progress)
      await ctx.db.insert("student_progress", {
        userId: learnerId,
        phaseId,
        status: "in_progress",
        startedAt: now,
        createdAt: now,
        updatedAt: now,
      });
    return id;
  },
});

async function requireTeacherProfile(ctx: QueryCtx | MutationCtx, teacherId: Id<"profiles">) {
  const teacher = await requireRole(ctx, teacherId, "teacher");
  const credential = await ctx.db
    .query("auth_credentials")
    .withIndex("by_profile", (q) => q.eq("profileId", teacherId))
    .unique();
  if (!hasActiveCredential(teacher, credential)) throw new Error("Forbidden");
  return teacher;
}

async function requireResponseAccess(
  ctx: QueryCtx | MutationCtx,
  teacherId: Id<"profiles">,
  learnerId: Id<"profiles">,
) {
  const teacher = await requireTeacherProfile(ctx, teacherId);
  const learner = await requireRole(ctx, learnerId, "student");
  if (learner.organizationId !== teacher.organizationId) throw new Error("Forbidden");
  for (const classroom of await teacherClasses(ctx, teacherId)) {
    const enrollment = await ctx.db
      .query("class_enrollments")
      .withIndex("by_class_and_student", (q) =>
        q.eq("classId", classroom._id).eq("studentId", learnerId),
      )
      .unique();
    if (enrollment?.status === "active") return learner;
  }
  throw new Error("Forbidden");
}

const writtenResponse = v.object({
  _id: v.id("lesson_responses"),
  createdAt: v.number(),
  gradedAt: v.optional(v.number()),
  response: v.string(),
  lessonTitle: v.string(),
  topic: v.union(v.string(), v.null()),
  phaseTitle: v.string(),
  version: v.union(v.number(), v.null()),
  prompts: v.array(v.string()),
  score: v.optional(v.number()),
  maxScore: v.optional(v.number()),
  feedback: v.optional(v.string()),
});

function checkPageSize(paginationOpts: PaginationOptions, limit: number) {
  if (
    !Number.isInteger(paginationOpts.numItems) ||
    paginationOpts.numItems < 1 ||
    paginationOpts.numItems > limit ||
    paginationOpts.endCursor != null
  )
    throw new Error("Invalid page");
}

async function responsePage(
  ctx: QueryCtx,
  learnerId: Id<"profiles">,
  paginationOpts: PaginationOptions,
) {
  checkPageSize(paginationOpts, 10);
  return ctx.db
    .query("lesson_responses")
    .withIndex("by_learner", (q) => q.eq("learnerId", learnerId))
    .order("desc")
    .paginate(paginationOpts);
}

// The phase ID belongs to the submitted edition. Never substitute the latest question.
async function responseSource(ctx: QueryCtx, row: Doc<"lesson_responses">) {
  const phase = await ctx.db.get("phase_versions", row.phaseId);
  const version = phase ? await ctx.db.get("lesson_versions", phase.lessonVersionId) : null;
  const lesson = version ? await ctx.db.get("lessons", version.lessonId) : null;
  const sections = await ctx.db
    .query("phase_sections")
    .withIndex("by_phase_version_and_sequence", (q) => q.eq("phaseVersionId", row.phaseId))
    .take(50);
  return {
    phase,
    version,
    lesson,
    sections,
    work: {
      _id: row._id,
      createdAt: row.createdAt,
      gradedAt: row.gradedAt,
      response: row.response,
      lessonTitle: version?.title ?? "Lesson",
      topic: lesson ? `${lesson.unitNumber}.${lesson.orderIndex}` : null,
      phaseTitle: phase?.title ?? "Lesson phase",
      version: version?.version ?? null,
      prompts: sections.flatMap((section) =>
        section.sectionType === "text" &&
        typeof section.content?.markdown === "string" &&
        section.content.markdown.trim()
          ? [section.content.markdown as string]
          : [],
      ),
      score: row.score,
      maxScore: row.maxScore,
      feedback: row.feedback,
    },
  };
}

export const getStudentResponses = internalQuery({
  args: { learnerId: v.id("profiles"), paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(writtenResponse.extend({ current: v.boolean() })),
  handler: async (ctx, { learnerId, paginationOpts }) => {
    const learner = await requireRole(ctx, learnerId, "student");
    const credential = await ctx.db
      .query("auth_credentials")
      .withIndex("by_profile", (q) => q.eq("profileId", learnerId))
      .unique();
    if (!hasActiveCredential(learner, credential)) throw new Error("Forbidden");
    const result = await responsePage(ctx, learnerId, paginationOpts);
    return {
      ...result,
      page: await Promise.all(
        result.page.map(async (row) => {
          const { version, lesson, work } = await responseSource(ctx, row);
          if (
            !lesson ||
            !version ||
            (version.status !== "published" && version.status !== "archived")
          )
            return {
              ...work,
              topic: null,
              lessonTitle: "Lesson",
              phaseTitle: "Lesson phase",
              version: null,
              prompts: [],
              current: false,
            };
          const current =
            version.status === "published" &&
            (await publishedVersion(ctx, lesson._id))?._id === version._id;
          return { ...work, current };
        }),
      ),
    };
  },
});

const teacherHistoryArgs = {
  teacherId: v.id("profiles"),
  learnerId: v.id("profiles"),
  paginationOpts: paginationOptsValidator,
};

export const getTeacherPractice = internalQuery({
  args: teacherHistoryArgs,
  returns: paginationResultValidator(
    v.object({
      row: v.number(),
      title: v.string(),
      attempt: v.number(),
      submittedAt: v.number(),
      score: v.number(),
      maxScore: v.number(),
      missed: v.array(v.string()),
      stepProgress: v.optional(
        v.array(
          v.object({
            title: v.string(),
            earlierLesson: v.string(),
            partId: v.string(),
            missedAt: v.number(),
            correct: v.number(),
          }),
        ),
      ),
      sharedSteps: v.optional(v.array(sharedStep)),
    }),
  ).extend({ name: v.string(), username: v.string(), invalid: v.number() }),
  handler: async (ctx, { teacherId, learnerId, paginationOpts }) => {
    const learner = await requireResponseAccess(ctx, teacherId, learnerId);
    checkPageSize(paginationOpts, 50);
    // Keep the cursor even when every submission on this page is for another activity.
    const { page, continueCursor, isDone } = await ctx.db
      .query("activity_submissions")
      .withIndex("by_user", (q) => q.eq("userId", learnerId))
      .order("desc")
      .paginate(paginationOpts);
    const seen = new Set<string>();
    const attempts = await Promise.all(
      page
        .filter(
          (s) =>
            s.stableActivityId?.endsWith(".transfer.v1") ||
            (typeof s.submissionData?.activityId === "string" &&
              s.submissionData.activityId.endsWith(".transfer.v1")),
        )
        .map(async (s) => {
          const firstOnPage = !seen.has(s.activityId);
          seen.add(s.activityId);
          const attempt = await verifiedTransfer(ctx, s);
          if (!attempt) return null;
          // A skill's latest attempt can follow a full page of other skills.
          const newest =
            firstOnPage &&
            attempt.attempt >= 2 &&
            (paginationOpts.cursor === null ||
              (await transferState(ctx, learnerId, attempt.row))?.last?._id === s._id);
          const progress = newest
            ? await transferProgress(ctx, learnerId, s.activityId, attempt.row, attempt.attempt)
            : {};
          return { ...attempt, ...progress, ...(s.sharedSteps && { sharedSteps: s.sharedSteps }) };
        }),
    );
    const verified = attempts.filter((row) => row !== null);

    return {
      name: learner.displayName ?? learner.username,
      username: learner.username,
      continueCursor,
      isDone,
      invalid: attempts.length - verified.length,
      page: verified,
    };
  },
});

export const getTeacherResponses = internalQuery({
  args: { ...teacherHistoryArgs, responseId: v.optional(v.id("lesson_responses")) },
  returns: v.object({
    name: v.string(),
    username: v.string(),
    isDone: v.boolean(),
    continueCursor: v.string(),
    page: v.array(
      writtenResponse.extend({
        canReviewRationalZeros: v.optional(v.boolean()),
        canReviewWritten: v.optional(v.boolean()),
        writtenReview: v.optional(v.string()),
        rationalReview,
      }),
    ),
  }),
  handler: async (ctx, { teacherId, learnerId, paginationOpts, responseId }) => {
    const learner = await requireResponseAccess(ctx, teacherId, learnerId);
    const selected = responseId ? await ctx.db.get("lesson_responses", responseId) : null;
    if (responseId && selected?.learnerId !== learnerId) throw new Error("Response unavailable");
    const { page, continueCursor, isDone } = selected
      ? { page: [selected], continueCursor: "", isDone: true }
      : await responsePage(ctx, learnerId, paginationOpts);
    const reviewPhase = await currentRationalPhase(ctx);
    // The newest response for this phase can be on a different page.
    const newestReview =
      reviewPhase && page.some((row) => row.phaseId === reviewPhase)
        ? await ctx.db
            .query("lesson_responses")
            .withIndex("by_learner_and_phase", (q) =>
              q.eq("learnerId", learnerId).eq("phaseId", reviewPhase),
            )
            .order("desc")
            .first()
        : null;
    return {
      name: learner.displayName ?? learner.username,
      username: learner.username,
      continueCursor,
      isDone,
      page: await Promise.all(
        page.map(async (row) => {
          const { phase, version, lesson, sections, work } = await responseSource(ctx, row);
          return {
            ...work,
            ...((await currentWrittenWork(ctx, row, phase, version, lesson, sections)) && {
              canReviewWritten: true,
              writtenReview: row.writtenReview,
            }),
            ...(row._id === newestReview?._id &&
              validWrittenResponse(row.response) && {
                canReviewRationalZeros: true,
                rationalReview: row.rationalReview,
              }),
          };
        }),
      ),
    };
  },
});

function pendingWork(ctx: QueryCtx, learnerId: Id<"profiles">) {
  return ctx.db
    .query("lesson_responses")
    .withIndex("by_learner_and_score", (q) => q.eq("learnerId", learnerId).eq("score", undefined));
}

function pendingLink(row: Doc<"lesson_responses">) {
  return { id: row._id, createdAt: row.createdAt };
}

export const getPendingResponses = internalQuery({
  args: teacherHistoryArgs,
  returns: paginationResultValidator(
    v.object({ id: v.id("lesson_responses"), createdAt: v.number() }),
  ),
  handler: async (ctx, { teacherId, learnerId, paginationOpts }) => {
    await requireResponseAccess(ctx, teacherId, learnerId);
    checkPageSize(paginationOpts, 50);
    const results = await pendingWork(ctx, learnerId).paginate(paginationOpts);
    return { ...results, page: results.page.map(pendingLink) };
  },
});

const skillTitles = new Map(
  nodesDocument.nodes.filter((node) => node.kind === "skill").map((node) => [node.id, node.title]),
);

// The student lesson list and the teacher dashboard use the same published reflection.
// A submission can still need grading. It does not establish mastery.
async function assignedReflections(ctx: QueryCtx, rows: Doc<"class_lessons">[], now: number) {
  const current = rows.filter((row) => validDate(row.assignedAt, now));
  if (!current.length) return [];
  const assigned = (await publishedTopics(ctx)).filter((lesson) =>
    current.some((row) => row.lessonId === lesson.id),
  );
  return Promise.all(
    assigned.map(async (lesson) => ({
      topic: lesson.topic,
      phase: await currentReflection(ctx, lesson.versionId),
      assignments: current.filter((row) => row.lessonId === lesson.id),
    })),
  );
}

async function studentCheckIns(
  ctx: QueryCtx,
  id: Id<"profiles">,
  enrollments: Doc<"class_enrollments">[],
  lessons: Awaited<ReturnType<typeof assignedReflections>>,
  submissions: Doc<"activity_submissions">[],
  now: number,
) {
  const memberships = enrollments.filter(
    (row) => row.studentId === id && currentEnrollment(row, now),
  );
  const lastAnswer = await ctx.db
    .query("lesson_responses")
    .withIndex("by_learner", (q) => q.eq("learnerId", id))
    .order("desc")
    .first();
  const dates = submissions.map((s) => s.submittedAt);
  if (lastAnswer) dates.push(lastAnswer.createdAt);
  const cutoff = now - 7 * 86400000;
  const quiet = dates.every((at) => Number.isSafeInteger(at) && at > 0 && at <= cutoff);
  const reflections = await Promise.all(
    lessons.map(async (lesson) => {
      const assignments = lesson.assignments.filter((a) =>
        memberships.some((m) => m.classId === a.classId),
      );
      if (!lesson.phase || !assignments.length) return null;
      const work = await latestResponse(ctx, id, lesson.phase._id);
      return {
        topic: lesson.topic,
        assignments,
        at: work && validReflection(work, now) ? work.createdAt : null,
      };
    }),
  );
  return memberships.flatMap((membership) => {
    const { classId, enrolledAt, updatedAt } = membership;
    const inactive = quiet && Math.max(enrolledAt, updatedAt) <= cutoff;
    const remaining: string[] = [];
    const earlier: string[] = [];
    for (const reflection of reflections) {
      if (!reflection) continue;
      const assignment = reflection.assignments.find((a) => a.classId === classId);
      if (!assignment) continue;
      if (reflection.at === null) remaining.push(reflection.topic);
      else if (reflection.at < assignmentStart(membership, assignment.assignedAt))
        earlier.push(reflection.topic);
    }
    return inactive || remaining.length || earlier.length
      ? [{ classId, remaining, inactive, ...(earlier.length && { earlier }) }]
      : [];
  });
}

export const getTeacherData = internalQuery({
  args: {
    teacherId: v.id("profiles"),
    asOf: v.optional(v.number()),
    view: v.optional(v.union(v.literal("review"), v.literal("classes"))),
    studentId: v.optional(v.id("profiles")),
    reviewIds: v.optional(v.array(v.id("profiles"))),
  },
  returns: v.any(),
  handler: async (ctx, { teacherId, view, studentId, asOf, reviewIds }) => {
    const { classes, enrollments, profiles } = await roster(ctx, teacherId);
    if (studentId && !profiles.some((profile) => profile._id === studentId))
      throw new Error("Forbidden");
    if (reviewIds && (view !== "review" || studentId || reviewIds.length > 2))
      throw new Error("Invalid review group");
    const selected =
      view === "classes"
        ? []
        : profiles.filter(({ _id }) =>
            reviewIds ? reviewIds.includes(_id) : !studentId || _id === studentId,
          );
    if (reviewIds && selected.length !== reviewIds.length)
      throw new Error("Check the class roster.");
    const now = asOf ?? Date.now();
    const assignments =
      studentId || reviewIds?.length === 0
        ? []
        : (
            await Promise.all(
              classes.map((c) =>
                ctx.db
                  .query("class_lessons")
                  .withIndex("by_class_and_lesson", (q) => q.eq("classId", c._id))
                  .take(100),
              ),
            )
          ).flat();
    const reflections = view === "review" ? await assignedReflections(ctx, assignments, now) : [];
    const students = await Promise.all(
      selected.map(async (profile) => {
        const id = profile._id;
        const submissions = studentId
          ? []
          : await ctx.db
              .query("activity_submissions")
              .withIndex("by_user", (q) => q.eq("userId", id))
              .order("desc")
              .take(100);
        const competencies =
          view === "review"
            ? []
            : await ctx.db
                .query("student_competency")
                .withIndex("by_student", (q) => q.eq("studentId", id))
                .take(100);
        // A two-student group can include one pending reflection for each of the 58 topics.
        const pendingLimit = reviewIds ? 58 : 10;
        const pending = view === "review" ? await pendingWork(ctx, id).take(pendingLimit + 1) : [];
        const submissionsWithTeacherState = await Promise.all(
          submissions.map(async (submission) => {
            const introduction = await dashboardIntroduction(
              ctx,
              teacherId,
              classes,
              submission,
              now,
            );
            const review = transferReview(submission);
            const skill = submission.stableActivityId?.match(
              /^(.+)\.(?:guided_practice|independent_practice|worked_example)$/,
            )?.[1];
            const skillTitle = skill && skillTitles.get(skill);
            const { sharedSteps: _sharedSteps, ...attempt } = submission;
            return {
              ...attempt,
              ...(skillTitle && { skillTitle }),
              ...(review ? { transferReview: review } : {}),
              ...(introduction
                ? {
                    dashboardIntroduction: {
                      topic: introduction.topic,
                      skillTitle: introduction.skillTitle,
                      status: introduction.status,
                      classChoices: introduction.classChoices,
                    },
                  }
                : {}),
              topic11TeacherConfirmed:
                isStoredTopic11Acknowledgement(submission, id, submission.activityId, now) &&
                (await hasTopic11TeacherConfirmation(ctx, submission)),
            };
          }),
        );
        return {
          id,
          username: profile.username,
          name: profile.displayName ?? profile.username,
          submissions: submissionsWithTeacherState,
          ...(view === "review" && {
            pending: pending.length > pendingLimit ? null : pending.map(pendingLink),
            checkIns: await studentCheckIns(ctx, id, enrollments, reflections, submissions, now),
          }),
          competencies,
        };
      }),
    );
    const lessons =
      view === "review" || studentId
        ? []
        : (
            await Promise.all(
              [1, 2, 3, 4].map((unit) =>
                ctx.db
                  .query("lessons")
                  .withIndex("by_unit_and_order", (q) => q.eq("unitNumber", unit))
                  .take(30),
              ),
            )
          ).flat();
    const standards = view
      ? []
      : await ctx.db.query("competency_standards").withIndex("by_code").take(100);
    return {
      classes,
      enrollments:
        view === "classes"
          ? []
          : enrollments.filter((e) => !studentId || e.studentId === studentId),
      students,
      assignments: view === "review" ? [] : assignments,
      lessons,
      standards: standards.filter((s) => s.isActive),
    };
  },
});
export const resetStudentPassword = internalMutation({
  args: {
    teacherId: v.id("profiles"),
    studentId: v.id("profiles"),
    classId: v.id("classes"),
    passwordHash: v.string(),
    passwordSalt: v.string(),
    passwordHashIterations: v.number(),
  },
  returns: v.boolean(),
  handler: async (ctx, { teacherId, studentId, classId, ...passwordFields }) => {
    const [teacher, student, classroom] = await Promise.all([
      activeProfile(ctx, teacherId, "teacher"),
      activeProfile(ctx, studentId, "student"),
      ctx.db.get("classes", classId),
    ]);
    if (
      !teacher ||
      !student ||
      teacher.organizationId !== student.organizationId ||
      !classroom ||
      classroom.archived ||
      classroom.teacherId !== teacherId
    )
      return false;
    const [enrollment, duplicate] = await ctx.db
      .query("class_enrollments")
      .withIndex("by_class_and_student", (q) => q.eq("classId", classId).eq("studentId", studentId))
      .take(2);
    const now = Date.now();
    if (
      !enrollment ||
      duplicate ||
      enrollment.status !== "active" ||
      !Number.isSafeInteger(enrollment.enrolledAt) ||
      enrollment.enrolledAt <= 0 ||
      enrollment.enrolledAt > now
    )
      return false;
    const [credential, extra] = await ctx.db
      .query("auth_credentials")
      .withIndex("by_profile", (q) => q.eq("profileId", studentId))
      .take(2);
    if (!credential || extra || !hasActiveCredential(student, credential)) return false;
    await ctx.db.patch("auth_credentials", credential._id, { ...passwordFields, updatedAt: now });
    return true;
  },
});

export const createClass = internalMutation({
  args: { teacherId: v.id("profiles"), name: v.string() },
  returns: v.id("classes"),
  handler: async (ctx, { teacherId, name }) => {
    await requireRole(ctx, teacherId, "teacher");
    if (!name.trim() || name.length > 100)
      throw new Error("Enter a class name of 1 to 100 characters");
    const now = Date.now();
    return ctx.db.insert("classes", {
      teacherId,
      name: name.trim(),
      archived: false,
      createdAt: now,
      updatedAt: now,
    });
  },
});
export const enrollStudent = internalMutation({
  args: { teacherId: v.id("profiles"), classId: v.id("classes"), username: v.string() },
  returns: v.union(v.null(), v.literal("student_not_found")),
  handler: async (ctx, { teacherId, classId, username }) => {
    const teacher = await requireRole(ctx, teacherId, "teacher");
    const classroom = await ctx.db.get(classId);
    if (!classroom || classroom.teacherId !== teacherId || classroom.archived)
      throw new Error("Class not found");
    const student = await ctx.db
      .query("profiles")
      .withIndex("by_username", (q) => q.eq("username", username.trim()))
      .unique();
    if (!student || student.role !== "student" || student.organizationId !== teacher.organizationId)
      return "student_not_found" as const;
    const existing = await ctx.db
      .query("class_enrollments")
      .withIndex("by_class_and_student", (q) =>
        q.eq("classId", classId).eq("studentId", student._id),
      )
      .unique();
    const now = Date.now();
    if (existing?.status === "active") return null;
    if (existing) await ctx.db.patch(existing._id, { status: "active", updatedAt: now });
    else
      await ctx.db.insert("class_enrollments", {
        classId,
        studentId: student._id,
        enrolledAt: now,
        status: "active",
        createdAt: now,
        updatedAt: now,
      });
    return null;
  },
});
export const assignLesson = internalMutation({
  args: { teacherId: v.id("profiles"), classId: v.id("classes"), lessonId: v.id("lessons") },
  returns: v.null(),
  handler: async (ctx, { teacherId, classId, lessonId }) => {
    await requireRole(ctx, teacherId, "teacher");
    const classroom = await ctx.db.get(classId);
    if (!classroom || classroom.teacherId !== teacherId || classroom.archived)
      throw new Error("Class not found");
    if (!(await publishedVersion(ctx, lessonId))) throw new Error("Lesson is not published");
    const existing = await ctx.db
      .query("class_lessons")
      .withIndex("by_class_and_lesson", (q) => q.eq("classId", classId).eq("lessonId", lessonId))
      .unique();
    if (!existing)
      await ctx.db.insert("class_lessons", {
        classId,
        lessonId,
        assignedAt: Date.now(),
        createdAt: Date.now(),
      });
    return null;
  },
});
export const gradeResponse = internalMutation({
  args: {
    teacherId: v.id("profiles"),
    responseId: v.id("lesson_responses"),
    score: v.number(),
    maxScore: v.number(),
    feedback: v.string(),
    writtenReview: v.optional(v.object({ topic: v.string(), prompt: v.string() })),
    rationalReview,
  },
  returns: v.null(),
  handler: async (
    ctx,
    { teacherId, responseId, score, maxScore, feedback, rationalReview, writtenReview },
  ) => {
    const response = await ctx.db.get("lesson_responses", responseId);
    if (!response) throw new Error("Response not found");
    await requireResponseAccess(ctx, teacherId, response.learnerId);
    if (
      !Number.isFinite(score) ||
      !Number.isFinite(maxScore) ||
      maxScore <= 0 ||
      score < 0 ||
      score > maxScore ||
      feedback.length > 5000
    )
      throw new Error("Invalid grade");
    let suggestion: string | undefined;
    if (writtenReview !== undefined) {
      if (score === maxScore || rationalReview !== undefined) throw new Error("Invalid review");
      const phase = await ctx.db.get("phase_versions", response.phaseId);
      const version = phase ? await ctx.db.get("lesson_versions", phase.lessonVersionId) : null;
      const lesson = version ? await ctx.db.get("lessons", version.lessonId) : null;
      const sections = await ctx.db
        .query("phase_sections")
        .withIndex("by_phase_version_and_sequence", (q) => q.eq("phaseVersionId", response.phaseId))
        .take(2);
      const source = await currentWrittenWork(ctx, response, phase, version, lesson, sections);
      if (
        !phase?.title ||
        !source ||
        source.topic !== writtenReview.topic ||
        !matchesWrittenPrompt(source.topic, phase.title, source.prompt, writtenReview.prompt)
      )
        throw new Error("Invalid review");
      suggestion = source.title;
    }
    if (rationalReview !== undefined) {
      if (
        score === maxScore ||
        !validWrittenResponse(response.response) ||
        response.phaseId !== (await currentRationalPhase(ctx))
      )
        throw new Error("Invalid review");
      const newest = await ctx.db
        .query("lesson_responses")
        .withIndex("by_learner_and_phase", (q) =>
          q.eq("learnerId", response.learnerId).eq("phaseId", response.phaseId),
        )
        .order("desc")
        .first();
      if (newest?._id !== responseId) throw new Error("Review the latest response");
    }
    await ctx.db.patch(responseId, {
      writtenReview: suggestion,
      rationalReview,
      score,
      maxScore,
      feedback: feedback.trim(),
      gradedBy: teacherId,
      gradedAt: Date.now(),
    });
    return null;
  },
});

export const setEnrollmentStatus = internalMutation({
  args: {
    teacherId: v.id("profiles"),
    enrollmentId: v.id("class_enrollments"),
    status: v.union(v.literal("active"), v.literal("withdrawn")),
  },
  returns: v.null(),
  handler: async (ctx, { teacherId, enrollmentId, status }) => {
    await requireRole(ctx, teacherId, "teacher");
    const enrollment = await ctx.db.get(enrollmentId);
    const classroom = enrollment ? await ctx.db.get(enrollment.classId) : null;
    if (!classroom || classroom.teacherId !== teacherId) throw new Error("Forbidden");
    if (enrollment?.status === status) return null;
    await ctx.db.patch(enrollmentId, { status, updatedAt: Date.now() });
    return null;
  },
});
export const recordCompetency = internalMutation({
  args: {
    teacherId: v.id("profiles"),
    studentId: v.id("profiles"),
    standardId: v.id("competency_standards"),
    masteryLevel: v.number(),
  },
  returns: v.null(),
  handler: async (ctx, { teacherId, studentId, standardId, masteryLevel }) => {
    await requireResponseAccess(ctx, teacherId, studentId);
    const standard = await ctx.db.get(standardId);
    if (
      !standard?.isActive ||
      !Number.isInteger(masteryLevel) ||
      masteryLevel < 0 ||
      masteryLevel > 4
    )
      throw new Error("Invalid competency level");
    const previous = await ctx.db
      .query("student_competency")
      .withIndex("by_student_and_standard", (q) =>
        q.eq("studentId", studentId).eq("standardId", standardId),
      )
      .unique();
    const now = Date.now();
    if (previous)
      await ctx.db.patch(previous._id, { masteryLevel, updatedBy: teacherId, lastUpdated: now });
    else
      await ctx.db.insert("student_competency", {
        studentId,
        standardId,
        masteryLevel,
        updatedBy: teacherId,
        createdAt: now,
        lastUpdated: now,
      });
    return null;
  },
});

async function currentTransfer(ctx: QueryCtx, learnerId: Id<"profiles">, row: number) {
  if (!(await activeProfile(ctx, learnerId, "student"))) return null;
  const state = await transferState(ctx, learnerId, row);
  if (!state) return null;
  const [unit, topic] = state.skill.topic.split(".").map(Number);
  const lesson = await ctx.db
    .query("lessons")
    .withIndex("by_unit_and_order", (q) => q.eq("unitNumber", unit).eq("orderIndex", topic))
    .unique();
  return lesson && (await publishedVersion(ctx, lesson._id)) ? state : null;
}
const transferArgs = { learnerId: v.id("profiles"), row: v.number() };
export const getTransferPractice = internalQuery({
  args: transferArgs,
  handler: async (ctx, { learnerId, row }) => {
    const state = await currentTransfer(ctx, learnerId, row);
    if (!state) return null;
    const task = studentTask(state);
    if (task.last)
      Object.assign(
        task.last,
        await transferProgress(ctx, learnerId, state.item._id, row, task.last.attempt),
      );
    return task;
  },
});
export const submitTransferPractice = internalMutation({
  args: { ...transferArgs, attempt: v.number(), answers: v.record(v.string(), v.string()) },
  handler: async (ctx, { learnerId, row, attempt, answers }) => {
    const state = await currentTransfer(ctx, learnerId, row);
    if (!state) return null;
    const saved = await saveTransfer(ctx, state, learnerId, attempt, answers);
    if (saved)
      Object.assign(saved, await transferProgress(ctx, learnerId, state.item._id, row, attempt));
    return saved;
  },
});

// A student can share one completed check per missed operation.
// This leaves the original practice envelope, grade and timestamps intact.
export const shareTransferSteps = internalMutation({
  args: {
    ...transferArgs,
    attempt: v.number(),
    submissionId: v.id("activity_submissions"),
    title: v.string(),
    responses: v.array(v.object({ prompt: v.string(), choice: v.string() })),
  },
  returns: v.union(v.null(), sharedStep),
  handler: async (ctx, { learnerId, row, attempt, submissionId, title, responses }) => {
    const state = await currentTransfer(ctx, learnerId, row);
    const last = state?.last;
    if (
      !last ||
      last._id !== submissionId ||
      last.attemptOrdinal !== attempt ||
      last.userId !== learnerId
    )
      return null;
    const verified = await verifiedTransfer(ctx, last);
    if (!verified || verified.row !== row) return null;
    const check = recoveryChecks(row, verified.missed, attempt).find((c) => c.title === title);
    if (!check) return null;
    const step: SharedStep = { title, earlierLesson: check.earlierLesson, responses: [] };
    const record = (
      stage: SharedStep["responses"][number]["stage"],
      question: typeof check.step,
      earlierLesson?: string,
    ) => {
      const input = responses[step.responses.length];
      if (input?.prompt !== question.prompt || !question.choices.includes(input.choice))
        return null;
      const answer = {
        stage,
        prompt: question.prompt,
        choice: input.choice,
        correct: input.choice === question.answer,
        ...(earlierLesson && { earlierLesson }),
      };
      step.responses.push(answer);
      return answer;
    };
    const first = record("step", check.step);
    if (!first || (!first.correct && !record("retry", check.retry))) return null;
    const target = record("returnTask", check.returnTask);
    if (!target) return null;
    // A wrong return can select a different earlier operation in LessonCheckPanel.
    const extra = check.returnTask.choicePractice?.[target.choice];
    if (!target.correct && extra && extra.step.prompt !== check.step.prompt) {
      const next = record("step", extra.step, extra.earlierLesson);
      if (!next || (!next.correct && !record("retry", extra.retry))) return null;
    }
    if (responses.length !== step.responses.length) return null;
    const saved = last.sharedSteps ?? [];
    const existing = saved.find((s) => s.title === title);
    if (existing) return sameActivityJson(existing, step) ? existing : null;
    await ctx.db.patch(last._id, { sharedSteps: [...saved, step] });
    return step;
  },
});
