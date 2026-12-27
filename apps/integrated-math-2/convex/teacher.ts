import {
  checkpoint,
  checkpointPractice,
  currentVersion,
  isCheckpointActivity,
  lessonStandardList,
  lessonStandards,
  recordedCheckpoint,
} from "./learning";
import { internalMutation, internalQuery, type QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { v, ConvexError, type Infer } from "convex/values";
import { generatePerpendicularBisector, nodeId } from "../lib/practice/perpendicular-bisector";
import {
  hasPilotReceipt,
  isCanonicalTeacherReceipt,
  isPilotPublished,
  pilotEvidence,
  resolveTeacherExposureSource,
  trianglePublished,
} from "./activities";
import { completedCounts, completedForLesson, publishedLesson } from "./student";
import { rosterStudent, studentLabel, teacherAccount, teacherClass } from "./classes";
import { activeAccount, hasActiveCredential } from "./auth";
import { checkpointPaper } from "./schema";
export const getTeacherDashboardData = internalQuery({
  args: { teacherId: v.id("profiles") },
  returns: v.object({
    classes: v.array(v.object({ id: v.id("classes"), name: v.string(), joinCode: v.string() })),
  }),
  handler: async (ctx, args) => {
    await teacherAccount(ctx, args.teacherId);
    const rows = await ctx.db
      .query("classes")
      .withIndex("by_teacher", (q) => q.eq("teacherId", args.teacherId))
      .take(101);
    if (rows.length > 100) throw new ConvexError("classes_require_pagination");
    return {
      classes: rows
        .filter((row) => !row.archived)
        .map((row) => ({
          id: row._id,
          name: row.name,
          joinCode: row.joinCode ?? "",
        })),
    };
  },
});

function ungraded(row: Doc<"activity_submissions">) {
  return row.assignmentId !== undefined && row.score === undefined && row.gradedAt === undefined;
}

const followUp = v.object({ lessonSlug: v.string(), attemptNumber: v.number() });
const priority = v.object({
  id: v.id("profiles"),
  name: v.string(),
  review: v.optional(v.union(v.literal("ungraded"), v.literal("missed"))),
  missedCheckpoint: v.optional(followUp),
  paperFollowUp: v.optional(followUp),
  practiceFollowUp: v.optional(followUp),
  unfinished: v.number(),
  inactiveSince: v.optional(v.number()),
  noWork: v.optional(v.boolean()),
  limited: v.optional(v.boolean()),
});

export const getClassPriorities = internalQuery({
  args: {
    teacherId: v.id("profiles"),
    classId: v.id("classes"),
    now: v.number(),
    cursor: v.optional(v.string()),
  },
  returns: v.object({
    students: v.array(priority),
    nextCursor: v.union(v.string(), v.null()),
  }),
  handler: async (ctx, { teacherId, classId, now, cursor }) => {
    await teacherClass(ctx, teacherId, classId);
    if (!Number.isSafeInteger(now) || now < 0 || new Date(now).getUTCFullYear() > 9999)
      throw new ConvexError("invalid_date");
    const teacher = await ctx.db.get(teacherId);
    const assigned = await ctx.db
      .query("class_lessons")
      .withIndex("by_class_and_lesson", (q) => q.eq("classId", classId))
      .take(200);
    const lessons = new Map<
      Id<"class_lessons">,
      { id: Id<"lessons">; slug: string; assignedAt: number; phases: Set<Id<"phase_versions">> }
    >();
    for (const assignment of assigned) {
      if (
        !Number.isSafeInteger(assignment.assignedAt) ||
        assignment.assignedAt < 0 ||
        assignment.assignedAt > now
      )
        continue;
      const lesson = await publishedLesson(ctx, assignment.lessonId);
      if (lesson?.total)
        lessons.set(assignment._id, {
          id: lesson.id,
          slug: lesson.slug,
          assignedAt: assignment.assignedAt,
          phases: new Set(lesson.phaseIds),
        });
    }
    // Leave room to verify paper results in addition to the 978 phases per student.
    const page = await ctx.db
      .query("class_enrollments")
      .withIndex("by_class", (q) => q.eq("classId", classId))
      .paginate({ numItems: 6, cursor: cursor ?? null });
    const students: Infer<typeof priority>[] = [];
    for (const { studentId, status, enrolledAt } of page.page) {
      if (
        status !== "active" ||
        !Number.isSafeInteger(enrolledAt) ||
        enrolledAt < 0 ||
        enrolledAt > now
      )
        continue;
      const student = await activeAccount(ctx, studentId);
      if (student?.role !== "student" || student.organizationId !== teacher?.organizationId)
        continue;
      const identity = { id: studentId, name: studentLabel(student) };
      const [progress, answers] = lessons.size
        ? await Promise.all([
            ctx.db
              .query("student_progress")
              .withIndex("by_user", (q) => q.eq("userId", studentId))
              .take(1001),
            ctx.db
              .query("activity_submissions")
              .withIndex("by_user", (q) => q.eq("userId", studentId))
              .order("desc")
              .take(401),
          ])
        : [[], []];
      if (progress.length > 1000 || answers.length > 400) {
        students.push({ ...identity, limited: true, unfinished: 0 });
        continue;
      }
      let last: number | undefined;
      const completed = new Set<Id<"phase_versions">>();
      for (const row of progress) {
        const lesson = row.assignmentId && lessons.get(row.assignmentId);
        if (
          !lesson ||
          !lesson.phases.has(row.phaseId) ||
          (row.lessonId && row.lessonId !== lesson.id)
        )
          continue;
        const start = Math.max(enrolledAt, lesson.assignedAt);
        if (
          row.completedAt !== undefined &&
          row.completedAt <= now &&
          completedForLesson(row, lesson.id, start)
        ) {
          completed.add(row.phaseId);
          last = Math.max(last ?? start, row.completedAt);
        } else if (
          row.status === "in_progress" &&
          row.startedAt !== undefined &&
          row.startedAt >= start &&
          row.startedAt <= now
        ) {
          last = Math.max(last ?? start, row.startedAt);
        }
      }
      const checkpoints = new Map<string, Doc<"activity_submissions">[]>();
      // Only verify paper results for phases that could need a follow-up.
      const paperPhases = new Set(
        answers.flatMap((row) =>
          row.phaseId && (row.paper?.outcome === "retry" || row.paper?.outcome === "assisted")
            ? [row.phaseId]
            : [],
        ),
      );
      // A worked solution requires two misses on the same question. Verify them below.
      const practicePhases = new Set(
        answers.flatMap((row) =>
          row.phaseId &&
          row.checkpointPractice?.some(
            (answer, i, steps) =>
              !answer.correct &&
              steps[i - 1]?.correct === false &&
              steps[i - 1].prompt === answer.prompt,
          )
            ? [row.phaseId]
            : [],
        ),
      );
      let paperFollowUp: Infer<typeof followUp> | undefined;
      let practiceFollowUp: Infer<typeof followUp> | undefined;
      let review: "ungraded" | "missed" | undefined;
      for (const row of answers) {
        const lesson = row.assignmentId && lessons.get(row.assignmentId);
        if (
          !lesson ||
          row.lessonId !== lesson.id ||
          !row.phaseId ||
          !lesson.phases.has(row.phaseId) ||
          !Number.isFinite(row.submittedAt) ||
          row.submittedAt < Math.max(enrolledAt, lesson.assignedAt) ||
          row.submittedAt > now
        )
          continue;
        last = Math.max(last ?? row.submittedAt, row.submittedAt);
        let previous = row.submittedAt;
        let ordered = true;
        for (const { submittedAt } of row.checkpointPractice ?? []) {
          if (submittedAt === undefined) continue;
          if (!Number.isSafeInteger(submittedAt) || submittedAt < previous || submittedAt > now)
            ordered = false;
          if (submittedAt >= row.submittedAt && submittedAt <= now)
            last = Math.max(last, submittedAt);
          previous = submittedAt;
        }
        if (ungraded(row)) review = "ungraded";
        if (row.submissionData?.mode === "assessment" && !completed.has(row.phaseId)) {
          const key = row.phaseId + ":" + row.activityId;
          const attempts = checkpoints.get(key);
          if (attempts) attempts.push(row);
          else checkpoints.set(key, [row]);
        }
        // Attempts are newest first. A later edit to older work does not change that order.
        const paper =
          row.paper &&
          row.paper.outcome !== "withdrawn" &&
          Number.isSafeInteger(row.paper.reviewedAt) &&
          row.paper.reviewedAt >= row.submittedAt &&
          row.paper.reviewedAt <= now
            ? row.paper
            : undefined;
        const checkPaper = !paperFollowUp && paperPhases.has(row.phaseId) && paper;
        const checkPractice =
          !practiceFollowUp &&
          practicePhases.has(row.phaseId) &&
          (row.checkpointPractice?.length || paper?.outcome === "independent");
        if (checkPaper || checkPractice) {
          const record = await checkpointRecord(ctx, row, await ctx.db.get(row.activityId));
          if (!record?.review) continue;
          const request = {
            lessonSlug: record.review.lessonSlug,
            attemptNumber: row.submissionData.attemptNumber,
          };
          if (checkPaper) {
            paperPhases.delete(row.phaseId);
            if (checkPaper.outcome !== "independent") paperFollowUp = request;
          }
          if (checkPractice) {
            const replay = ordered ? checkpointPractice(record.review.base, row) : undefined;
            const checkedAt = paper?.outcome === "independent" ? paper.reviewedAt : undefined;
            if (
              replay?.results.some(
                ({ outcome, answerTimes }) =>
                  outcome === "worked" &&
                  (checkedAt === undefined ||
                    answerTimes[1] === null ||
                    answerTimes[1] > checkedAt),
              )
            )
              practiceFollowUp = request;
            if (checkedAt !== undefined) practicePhases.delete(row.phaseId);
          }
        }
      }
      // An ungraded answer can coexist with a missed checkpoint.
      let missedCheckpoint: Infer<typeof followUp> | undefined;
      for (const attempts of checkpoints.values()) {
        if (!attempts.some((row) => row.score === 0)) continue;
        const activity = await ctx.db.get(attempts[0].activityId);
        const latest = attempts.find(
          (row) => row.lessonId && recordedCheckpoint(row, row.lessonId, activity),
        );
        const lesson = latest?.assignmentId && lessons.get(latest.assignmentId);
        if (lesson && latest?.score === 0) {
          review ??= "missed";
          missedCheckpoint = {
            lessonSlug: lesson.slug,
            attemptNumber: latest.submissionData.attemptNumber,
          };
          break;
        }
      }
      const unfinished = [...lessons.values()].filter((lesson) =>
        [...lesson.phases].some((id) => !completed.has(id)),
      ).length;
      const since = last ?? enrolledAt;
      const inactive = now - since >= 7 * 24 * 60 * 60 * 1000;
      if (unfinished || inactive || review || paperFollowUp || practiceFollowUp)
        students.push({
          ...identity,
          unfinished,
          ...(review ? { review } : {}),
          ...(missedCheckpoint ? { missedCheckpoint } : {}),
          ...(paperFollowUp ? { paperFollowUp } : {}),
          ...(practiceFollowUp ? { practiceFollowUp } : {}),
          ...(inactive ? { inactiveSince: since, noWork: last === undefined } : {}),
        });
    }
    return { students, nextCursor: page.isDone ? null : page.continueCursor };
  },
});

async function enrolledStudent(
  ctx: Pick<QueryCtx, "db">,
  args: { teacherId: Id<"profiles">; classId: Id<"classes">; studentId: Id<"profiles"> },
) {
  const classroom = await teacherClass(ctx, args.teacherId, args.classId);
  const enrollment = await ctx.db
    .query("class_enrollments")
    .withIndex("by_class_and_student", (q) =>
      q.eq("classId", args.classId).eq("studentId", args.studentId),
    )
    .unique();
  const student = await ctx.db.get(args.studentId);
  const teacher = await ctx.db.get(args.teacherId);
  if (
    student?.role !== "student" ||
    enrollment?.status !== "active" ||
    student.organizationId !== teacher?.organizationId
  )
    throw new ConvexError("not_allowed");
  return { classroom, enrollment, student };
}

export const resetStudentPassword = internalMutation({
  args: {
    teacherId: v.id("profiles"),
    classId: v.string(),
    studentId: v.string(),
    passwordHash: v.string(),
    passwordSalt: v.string(),
    passwordHashIterations: v.number(),
  },
  returns: v.boolean(),
  handler: async (ctx, args) => {
    const classId = ctx.db.normalizeId("classes", args.classId);
    const studentId = ctx.db.normalizeId("profiles", args.studentId);
    if (!classId || !studentId) return false;
    try {
      await enrolledStudent(ctx, { teacherId: args.teacherId, classId, studentId });
    } catch (error) {
      if (error instanceof ConvexError && error.data === "not_allowed") return false;
      throw error;
    }
    const student = await activeAccount(ctx, studentId);
    if (!student) return false;
    const credential = await ctx.db
      .query("auth_credentials")
      .withIndex("by_username", (q) => q.eq("username", student.username))
      .unique();
    if (credential?.profileId !== studentId) return false;
    await ctx.db.patch(credential._id, {
      passwordHash: args.passwordHash,
      passwordSalt: args.passwordSalt,
      passwordHashIterations: args.passwordHashIterations,
      updatedAt: Date.now(),
    });
    return true;
  },
});

function inEnrollment(submittedAt: number, enrolledAt: number, assignedAt: number | undefined) {
  return (
    typeof assignedAt === "number" &&
    Number.isFinite(assignedAt) &&
    Number.isFinite(enrolledAt) &&
    Number.isFinite(submittedAt) &&
    submittedAt >= Math.max(assignedAt, enrolledAt)
  );
}

// Keep original grades visible, but use a review guide only for a verified current edition.
async function checkpointRecord(
  ctx: Pick<QueryCtx, "db">,
  row: Doc<"activity_submissions">,
  activity: Doc<"activities"> | null,
) {
  if (row.submissionData?.mode !== "assessment" || !row.phaseId || !row.lessonId || !activity)
    return;
  const phase = await ctx.db.get(row.phaseId);
  const version = phase && (await ctx.db.get(phase.lessonVersionId));
  if (
    !phase ||
    version?.lessonId !== row.lessonId ||
    (version.status !== "published" && version.status !== "archived")
  )
    return;
  const current =
    version.status === "published" &&
    (await currentVersion(ctx, row.lessonId))?._id === version._id;
  const sections = await ctx.db
    .query("phase_sections")
    .withIndex("by_phase_version_and_sequence", (q) => q.eq("phaseVersionId", phase._id))
    .take(2);
  const validGrade =
    isCheckpointActivity(phase, sections, activity) &&
    recordedCheckpoint(row, row.lessonId, activity);
  const lesson = current && validGrade ? await ctx.db.get(row.lessonId) : null;
  const base = lesson && checkpoint(lesson.slug, phase, sections, activity);
  return {
    validGrade,
    earlierRevision: current ? undefined : version.version,
    review: base ? { base, lessonSlug: lesson.slug, versionId: version._id } : undefined,
  };
}

export const reviewCheckpointPaper = internalMutation({
  args: {
    teacherId: v.id("profiles"),
    classId: v.id("classes"),
    submissionId: v.id("activity_submissions"),
    expectedAt: v.union(v.number(), v.null()),
    outcome: checkpointPaper.fields.outcome,
  },
  returns: v.boolean(),
  handler: async (ctx, { teacherId, classId, submissionId, expectedAt, outcome }) => {
    const row = await ctx.db.get(submissionId);
    const now = Date.now();
    if (!row?.assignmentId || !row.lessonId || row.submittedAt > now) return false;
    const assignment = await ctx.db.get(row.assignmentId);
    if (assignment?.classId !== classId || assignment.lessonId !== row.lessonId) return false;
    try {
      const { enrollment } = await enrolledStudent(ctx, {
        teacherId,
        classId,
        studentId: row.userId,
      });
      if (!inEnrollment(row.submittedAt, enrollment.enrolledAt, assignment.assignedAt))
        return false;
    } catch (error) {
      if (error instanceof ConvexError && error.data === "not_allowed") return false;
      throw error;
    }
    const record = await checkpointRecord(ctx, row, await ctx.db.get(row.activityId));
    if (!record?.review) return false;
    const previous = row.paper;
    if (previous?.outcome === outcome) return true;
    if ((previous?.reviewedAt ?? null) !== expectedAt) return false;
    // Keep the comparison token distinct even for two writes in the same millisecond.
    const reviewedAt = Math.max(now, (expectedAt ?? 0) + 1);
    await ctx.db.patch(submissionId, { paper: { outcome, reviewedAt } });
    return true;
  },
});

export const getStudentEvidence = internalQuery({
  args: {
    teacherId: v.id("profiles"),
    classId: v.id("classes"),
    studentId: v.id("profiles"),
    cursor: v.optional(v.string()),
  },
  returns: v.object({
    name: v.string(),
    username: v.string(),
    signInUnavailable: v.optional(v.literal(true)),
    className: v.string(),
    nextCursor: v.union(v.null(), v.string()),
    submissions: v.array(
      v.object({
        id: v.id("activity_submissions"),
        activity: v.string(),
        prompt: v.optional(v.string()),
        earlierWork: v.optional(v.literal(true)),
        earlierRevision: v.optional(v.number()),
        unverifiedCheckpoint: v.optional(v.literal(true)),
        ungraded: v.optional(v.literal(true)),
        checkpoint: v.optional(
          v.object({
            lessonSlug: v.string(),
            attemptNumber: v.number(),
            standards: lessonStandardList,
            retry: v.boolean(),
            paper: v.optional(checkpointPaper),
            guidance: v.optional(v.string()),
            practice: v.optional(
              v.array(
                v.object({
                  prompt: v.string(),
                  answers: v.array(v.string()),
                  answerTimes: v.array(v.union(v.number(), v.null())),
                  outcome: v.union(
                    v.literal("hint"),
                    v.literal("correct"),
                    v.literal("correct_after_hint"),
                    v.literal("worked"),
                  ),
                }),
              ),
            ),
            check: v.optional(
              v.object({
                source: v.string(),
                skillId: v.optional(v.string()),
                prompt: v.string(),
                explanation: v.string(),
              }),
            ),
          }),
        ),
        independent: v.optional(
          v.object({ credited: v.boolean(), usedHelp: v.boolean(), correction: v.boolean() }),
        ),
        answer: v.string(),
        score: v.number(),
        maxScore: v.number(),
        feedback: v.string(),
        submittedAt: v.number(),
        canRecordExposure: v.boolean(),
      }),
    ),
  }),
  handler: async (ctx, args) => {
    const { classroom, enrollment, student } = await enrolledStudent(ctx, args);
    const canSignIn = await hasActiveCredential(ctx, student);
    const page = await ctx.db
      .query("activity_submissions")
      .withIndex("by_user", (q) => q.eq("userId", args.studentId))
      .order("desc")
      .paginate({ numItems: 20, cursor: args.cursor ?? null });
    const assigned = await ctx.db
      .query("class_lessons")
      .withIndex("by_class_and_lesson", (q) => q.eq("classId", args.classId))
      .take(200);
    const byLesson = new Map(assigned.map((a) => [a.lessonId, a]));
    const rows = page.page.filter((row) => {
      const current = row.lessonId && byLesson.get(row.lessonId);
      // Separate practice pilots have no lesson phase. Never infer a classroom from a date.
      return (
        current &&
        (row.assignmentId !== undefined
          ? row.assignmentId === current._id
          : row.phaseId === undefined && row.submissionKey === undefined)
      );
    });
    const correctIndependent = (row: (typeof rows)[number]) =>
      row.submissionData?.mode === "independent_practice" && row.score === 1 && row.maxScore === 1;
    const introducedAt = rows.some(correctIndependent)
      ? (await pilotEvidence(ctx, args.studentId)).introduction?.createdAt
      : undefined;
    const submissions = await Promise.all(
      rows.map(async (row) => {
        const start = row.lessonId && byLesson.get(row.lessonId)?.assignedAt;
        const inClass = inEnrollment(row.submittedAt, enrollment.enrolledAt, start);
        const activity = await ctx.db.get(row.activityId);
        const source = await resolveTeacherExposureSource(ctx, args.studentId, row._id);
        const { mode, seed, difficulty, hintsUsed, revealStepsSeen, correction } =
          row.submissionData ?? {};
        const pilot =
          activity?.masteryNodeId === nodeId &&
          activity.componentKey === "im2-question" &&
          (mode === "guided_practice" || mode === "independent_practice") &&
          activity.learningEvidenceMode === mode &&
          activity.stableActivityId === `${nodeId}.${mode}`;
        let prompt =
          pilot &&
          Number.isSafeInteger(seed) &&
          seed >= 0 &&
          seed < 960 &&
          Number.isFinite(difficulty) &&
          difficulty >= 0 &&
          difficulty <= 1
            ? generatePerpendicularBisector({ nodeId, seed, difficulty }).prompt
            : undefined;
        let detail;
        const record = await checkpointRecord(ctx, row, activity);
        const { earlierRevision, validGrade, review } = record ?? {};
        if (validGrade && activity) prompt = activity.props.prompt;
        if (review) {
          const { base, lessonSlug, versionId } = review;
          const replay = inClass && row.score === 0 ? checkpointPractice(base, row) : undefined;
          const guide = replay?.guide;
          const practice = replay?.results;
          detail = {
            lessonSlug,
            ...(inClass && row.paper ? { paper: row.paper } : {}),
            attemptNumber: row.submissionData.attemptNumber,
            standards: await lessonStandards(ctx, versionId, lessonSlug),
            retry: row.submissionData.attemptNumber > 1,
            ...(guide
              ? {
                  guidance: guide.teacher,
                  ...(practice?.length ? { practice } : {}),
                  check: {
                    source: guide.source,
                    ...("skillId" in guide && typeof guide.skillId === "string"
                      ? { skillId: guide.skillId }
                      : {}),
                    prompt: guide.step.prompt,
                    explanation: guide.step.explanation,
                  },
                }
              : {}),
          };
        }
        const usedHelp =
          (Number.isSafeInteger(hintsUsed) && hintsUsed > 0) ||
          (Number.isSafeInteger(revealStepsSeen) && revealStepsSeen > 0);
        let canRecordExposure =
          canSignIn &&
          source !== null &&
          (source.nodeId === nodeId ? isPilotPublished() : trianglePublished(source.nodeId)) &&
          row.lessonId === source.lesson._id &&
          inClass &&
          activity?._id === source.activity._id;
        const submissionEvidence = () =>
          ctx.db
            .query("learning_evidence")
            .withIndex("by_learner_and_submission_id", (q) =>
              q.eq("learnerId", args.studentId).eq("submissionId", row._id),
            );
        if (canRecordExposure && source) {
          for await (const receipt of submissionEvidence()) {
            if (
              source.nodeId === nodeId
                ? isCanonicalTeacherReceipt(receipt, source)
                : receipt.origin === "teacher_led"
            ) {
              canRecordExposure = false;
              break;
            }
          }
        }
        const receipts = pilot && correctIndependent(row) ? await submissionEvidence().take(2) : [];
        const independent =
          pilot && correctIndependent(row)
            ? {
                credited: receipts.some((receipt) => hasPilotReceipt(receipt, row, introducedAt)),
                usedHelp,
                correction: correction === true,
              }
            : undefined;
        return {
          id: row._id,
          activity: activity?.displayName ?? "Practice",
          ...(prompt ? { prompt } : {}),
          ...(!inClass ? { earlierWork: true as const } : {}),
          ...(earlierRevision !== undefined ? { earlierRevision } : {}),
          ...(detail ? { checkpoint: detail } : {}),
          ...(ungraded(row) ? { ungraded: true as const } : {}),
          ...(mode === "assessment" && !validGrade && !ungraded(row)
            ? { unverifiedCheckpoint: true as const }
            : {}),
          ...(independent ? { independent } : {}),
          answer: (() => {
            if (typeof row.submissionData?.rawResponse === "string")
              return row.submissionData.rawResponse;
            if (typeof row.submissionData?.answers?.response === "string")
              return row.submissionData.answers.response;
            const parts = Array.isArray(row.submissionData?.parts) ? row.submissionData.parts : [];
            const currentPartId = row.submissionData?.artifact?.currentPartId;
            const currentPart = parts.find(
              (part: { partId?: unknown; rawAnswer?: unknown }) => part?.partId === currentPartId,
            );
            return typeof currentPart?.rawAnswer === "string"
              ? `${currentPart.partId}: ${currentPart.rawAnswer}`
              : "";
          })(),
          score: (() => {
            const parts = Array.isArray(row.submissionData?.parts) ? row.submissionData.parts : [];
            const complete =
              row.submissionData?.artifact?.finalPart === true &&
              parts.every((part: { isCorrect?: unknown }) => part?.isCorrect === true);
            const current = parts.find(
              (part: { partId?: unknown; score?: unknown; maxScore?: unknown }) =>
                part?.partId === row.submissionData?.artifact?.currentPartId,
            );
            return complete
              ? (row.score ?? 0)
              : typeof current?.score === "number"
                ? current.score
                : (row.score ?? 0);
          })(),
          maxScore: (() => {
            const parts = Array.isArray(row.submissionData?.parts) ? row.submissionData.parts : [];
            const complete =
              row.submissionData?.artifact?.finalPart === true &&
              parts.every((part: { isCorrect?: unknown }) => part?.isCorrect === true);
            const current = parts.find(
              (part: { partId?: unknown; score?: unknown; maxScore?: unknown }) =>
                part?.partId === row.submissionData?.artifact?.currentPartId,
            );
            return complete
              ? (row.maxScore ?? 1)
              : typeof current?.maxScore === "number"
                ? current.maxScore
                : (row.maxScore ?? 1);
          })(),
          feedback: row.feedback ?? "",
          submittedAt: row.submittedAt,
          canRecordExposure,
        };
      }),
    );
    return {
      name: studentLabel(student),
      username: student.username,
      ...(canSignIn ? {} : { signInUnavailable: true as const }),
      className: classroom.name,
      submissions,
      nextCursor: page.isDone ? null : page.continueCursor,
    };
  },
});

export const getGradebook = internalQuery({
  args: {
    teacherId: v.id("profiles"),
    classId: v.id("classes"),
    unitNumber: v.number(),
    cursor: v.optional(v.string()),
  },
  returns: v.object({
    className: v.string(),
    nextCursor: v.union(v.null(), v.string()),
    lessons: v.array(v.object({ id: v.id("lessons"), title: v.string(), total: v.number() })),
    students: v.array(
      v.object({
        id: v.id("profiles"),
        name: v.string(),
        signInUnavailable: v.optional(v.literal(true)),
        completed: v.array(v.number()),
      }),
    ),
  }),
  handler: async (ctx, args) => {
    const classroom = await teacherClass(ctx, args.teacherId, args.classId);
    if (!Number.isInteger(args.unitNumber) || args.unitNumber < 1 || args.unitNumber > 13)
      throw new ConvexError("invalid_unit");
    const assigned = await ctx.db
      .query("class_lessons")
      .withIndex("by_class_and_lesson", (q) => q.eq("classId", args.classId))
      .take(200);
    const rows = await ctx.db
      .query("lessons")
      .withIndex("by_unit_and_order", (q) => q.eq("unitNumber", args.unitNumber))
      .take(30);
    const lessons: Array<{ id: Id<"lessons">; title: string; total: number }> = [];
    const groups = [];
    for (const lesson of rows) {
      const assignment = assigned.find((a) => a.lessonId === lesson._id);
      if (!assignment) continue;
      const version = await ctx.db
        .query("lesson_versions")
        .withIndex("by_lesson_status_version", (q) =>
          q.eq("lessonId", lesson._id).eq("status", "published"),
        )
        .order("desc")
        .first();
      if (!version) continue;
      const phases = await ctx.db
        .query("phase_versions")
        .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", version._id))
        .take(100);
      lessons.push({
        id: lesson._id,
        title: version.title ?? lesson.title,
        total: phases.length,
      });
      groups.push({
        id: lesson._id,
        assignmentId: assignment._id,
        assignedAt: assignment.assignedAt,
        phaseIds: phases.map((p) => p._id),
      });
    }
    const page = await ctx.db
      .query("class_enrollments")
      .withIndex("by_class", (q) => q.eq("classId", args.classId))
      .paginate({ numItems: 20, cursor: args.cursor ?? null });
    const students = [];
    const teacher = await ctx.db.get(args.teacherId);
    for (const enrollment of page.page) {
      const student = await ctx.db.get(enrollment.studentId);
      if (
        enrollment.status !== "active" ||
        student?.role !== "student" ||
        student.organizationId !== teacher?.organizationId
      )
        continue;
      const [identity, completed] = await Promise.all([
        rosterStudent(ctx, student),
        completedCounts(ctx, student._id, groups, enrollment.enrolledAt),
      ]);
      students.push({ ...identity, completed });
    }
    return {
      className: classroom.name,
      lessons,
      students,
      nextCursor: page.isDone ? null : page.continueCursor,
    };
  },
});
