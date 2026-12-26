import type { Doc, Id } from "./_generated/dataModel";
import { internalMutation, internalQuery, type QueryCtx } from "./_generated/server";
import { v } from "convex/values";
import { getAuthorizedTeacher, listAssignedStudents } from "./roster";
import { resolveLatestPublishedLessonVersion } from "../lib/progress/published-curriculum";
import { practiceSubmissionEnvelopeValidator } from "./practice_submission";
import { accountingEquationFamily } from "../lib/practice/engine/families/accounting-equation";
import {
  BM2_PILOT_PROBLEM_FAMILY_ID,
  BM2_PILOT_SOURCE_ACTIVITY_ID,
  isBm2PilotPublished,
} from "../lib/learning-evidence/bm2-pilot";
import {
  applyWorkbookStarter,
  canReviewWorkbook,
  CAPSTONE_WORKBOOK_ID,
  isCapstoneWorkbook,
  hasWorkbookTeacher,
  workbookEnrollmentStart,
  teacherWorkbookReview,
  scoreWorkbookCriteria,
  workbookSummary,
} from "./workbookReview";
import {
  spreadsheetDataValidator,
  validationResultValidator,
  workbookRubric,
  workbookCriteria,
  workbookDecision,
  defenseOutcome,
  workbookFinalCriteria,
} from "./spreadsheet_validators";
import {
  getBm2AccountingEquationEventActivity,
  isBm2AccountingEquationEventPublished,
  isBm2AccountingEquationEventStoredActivity,
} from "../lib/practice/accounting-equation-event-activities";
import { gradeAccountingEquationEventSubmission } from "../lib/practice/grading/accounting-equation-event";
import { normalizePracticeValue } from "../lib/practice/contract";

export const getSpreadsheetDraft = internalQuery({
  args: {
    userId: v.id("profiles"),
    activityId: v.id("activities"),
  },
  handler: async (ctx, args) => {
    const response = await ctx.db
      .query("student_spreadsheet_responses")
      .withIndex("by_student_and_activity", (q) =>
        q.eq("studentId", args.userId).eq("activityId", args.activityId),
      )
      .unique();

    if (!response?.draftData) {
      return { draftData: null, updatedAt: null };
    }

    return {
      draftData: response.draftData,
      updatedAt: response.updatedAt,
    };
  },
});

export const saveSpreadsheetDraft = internalMutation({
  args: {
    userId: v.id("profiles"),
    activityId: v.id("activities"),
    draftRevision: v.optional(v.number()),
    draftData: spreadsheetDataValidator,
    attemptNumber: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    const existingResponse = await ctx.db
      .query("student_spreadsheet_responses")
      .withIndex("by_student_and_activity", (q) =>
        q.eq("studentId", args.userId).eq("activityId", args.activityId),
      )
      .unique();

    const activity = await ctx.db.get(args.activityId);
    let draftData = args.draftData;
    if (
      (activity?.componentKey === "spreadsheet-evaluator" &&
        activity.props.teacherReview === true) ||
      (activity?.componentKey === "spreadsheet" && activity.props.targetCells)
    ) {
      const latest = await ctx.db
        .query("spreadsheet_submission_attempts")
        .withIndex("by_student_activity_attempt", (q) =>
          q.eq("studentId", args.userId).eq("activityId", args.activityId),
        )
        .order("desc")
        .first();
      if ((latest?.attemptNumber ?? 0) !== (args.attemptNumber ?? 0))
        throw new Error("stale_draft");
      // The last edit on page exit can reach the server before a pending autosave.
      if ((args.draftRevision ?? 0) < (existingResponse?.draftRevision ?? 0))
        throw new Error("stale_draft");
      const normalized = applyWorkbookStarter(args.draftData, activity.props.initialData);
      if (!normalized) throw new Error("invalid_workbook");
      // A retry can arrive after the save succeeds but before the browser gets a receipt.
      const saved = existingResponse?.draftData;
      if (
        saved &&
        args.draftRevision !== undefined &&
        args.draftRevision === existingResponse.draftRevision
      ) {
        if (
          saved.length !== normalized.length ||
          normalized.some(
            (row, r) =>
              saved[r].length !== row.length ||
              row.some((cell, c) => saved[r][c].value !== cell.value),
          )
        )
          throw new Error("stale_draft");
        return { success: true, updatedAt: existingResponse.updatedAt };
      }
      draftData = normalized;
    }

    if (existingResponse) {
      await ctx.db.patch(existingResponse._id, {
        draftData,
        draftRevision: args.draftRevision,
        updatedAt: now,
      });
    } else {
      await ctx.db.insert("student_spreadsheet_responses", {
        studentId: args.userId,
        activityId: args.activityId,
        spreadsheetData: draftData,
        draftData,
        draftRevision: args.draftRevision,
        isCompleted: false,
        createdAt: now,
        updatedAt: now,
      });
    }

    return { success: true, updatedAt: now };
  },
});

/** Start a new project stage from this student's last submission. Never copy a grade or a draft. */
async function previousProjectGrid(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  activityId: Id<"activities">,
) {
  const activity = await ctx.db.get(activityId);
  if (
    activity?.componentKey !== "spreadsheet-evaluator" ||
    !activity.props.teacherReview ||
    !activity.stableActivityId ||
    activity.stableActivityId !== activity.props.templateId
  )
    return null;
  const key = activity.stableActivityId;
  const capstone = key === CAPSTONE_WORKBOOK_ID;
  const stage = /^unit-([1-8])-lesson-(9|10)-project-evidence$/.exec(key);
  if (!stage && !capstone) return null;
  const previousKey = stage
    ? "unit-" + stage[1] + "-lesson-" + (Number(stage[2]) - 1) + "-project-evidence"
    : "unit-8-lesson-10-project-evidence";
  const priorActivities = ctx.db
    .query("activities")
    .withIndex("by_stable_activity_id", (q) => q.eq("stableActivityId", previousKey));
  let latest: Doc<"spreadsheet_submission_attempts"> | null = null;
  for await (const source of priorActivities) {
    if (
      source.componentKey !== "spreadsheet-evaluator" ||
      source.props.templateId !== previousKey ||
      !source.props.teacherReview
    )
      continue;
    const attempt = await ctx.db
      .query("spreadsheet_submission_attempts")
      .withIndex("by_student_and_activity", (q) =>
        q.eq("studentId", studentId).eq("activityId", source._id),
      )
      .order("desc")
      .first();
    if (attempt?.workbook && (!latest || attempt.submittedAt > latest.submittedAt))
      latest = attempt;
  }
  if (!latest?.workbook) return null;
  const starter: typeof latest.spreadsheetData = activity.props.initialData;
  const prior = latest.spreadsheetData;
  const sourceSheets = latest.workbook.sheets ?? [];
  const sheets: typeof sourceSheets = activity.props.sheets ?? [];
  const sharedRows = capstone ? 39 : prior.length;
  if (
    !starter ||
    starter.length < sharedRows ||
    prior.length < sharedRows ||
    Boolean(sourceSheets.length) !== Boolean(sheets.length)
  )
    return null;
  let offset = 0;
  for (const [i, sheet] of sourceSheets.entries()) {
    if (offset >= sharedRows) break;
    if (
      sheets[i]?.name !== sheet.name ||
      Math.min(sharedRows - offset, sheet.rows) !== Math.min(sharedRows - offset, sheets[i].rows)
    )
      return null;
    offset += sheet.rows;
  }
  return starter.map((row, r) =>
    row.map((cell, c) => {
      const saved = prior[r]?.[c];
      if (!saved || saved.readOnly || cell.readOnly || r >= sharedRows) return cell;
      if (
        capstone &&
        (r < 17 ||
          c !== 1 ||
          typeof saved.value !== "string" ||
          !saved.value.trimStart().startsWith("="))
      )
        return cell;
      return { ...cell, value: saved.value };
    }),
  );
}

export const getSpreadsheetResponse = internalQuery({
  args: {
    requesterId: v.id("profiles"),
    studentId: v.id("profiles"),
    activityId: v.id("activities"),
  },
  handler: async (ctx, args) => {
    const response = await ctx.db
      .query("student_spreadsheet_responses")
      .withIndex("by_student_and_activity", (q) =>
        q.eq("studentId", args.studentId).eq("activityId", args.activityId),
      )
      .unique();

    if (!response) {
      if (args.requesterId !== args.studentId) return null;
      const spreadsheetData = await previousProjectGrid(ctx, args.studentId, args.activityId);
      if (!spreadsheetData) return null;
      return {
        studentId: args.studentId,
        spreadsheetData,
        attempts: 0,
        attemptHistory: [],
        isCompleted: false,
      };
    }

    const attempts = await ctx.db
      .query("spreadsheet_submission_attempts")
      .withIndex("by_student_and_activity", (q) =>
        q.eq("studentId", args.studentId).eq("activityId", args.activityId),
      )
      .take(response.maxAttempts ?? 3);

    const teacher = args.requesterId !== args.studentId;
    const activity = teacher ? await ctx.db.get(args.activityId) : null;
    const reviewed =
      teacher &&
      (attempts.some((attempt) => attempt.workbook) || activity?.props.teacherReview === true);
    let visible = attempts;
    if (reviewed) {
      const start = await workbookEnrollmentStart(ctx, args.requesterId, args.studentId);
      if (start === null) return null;
      visible = attempts.filter((attempt) => attempt.workbook && attempt.submittedAt >= start);
      if (!visible.length) return null;
    }
    const snapshot = reviewed ? visible.at(-1) : undefined;

    const attemptHistory = await Promise.all(
      visible.map(async (attempt) => {
        if (!attempt.workbook) return attempt;
        const { workbook, _id, spreadsheetData, attemptNumber, submittedAt } = attempt;
        const score = workbook.decision
          ? (await ctx.db.get(workbook.submissionId))?.score
          : undefined;
        return {
          _id,
          attemptId: _id,
          spreadsheetData,
          attemptNumber,
          submittedAt,
          review: teacher
            ? teacherWorkbookReview(workbook, score, spreadsheetData, isCapstoneWorkbook(activity))
            : workbookSummary(workbook, score),
          ...(teacher ? { validationResult: attempt.validationResult } : {}),
        };
      }),
    );
    const latest = attemptHistory.at(-1);
    const review = latest && "review" in latest ? latest.review : undefined;
    return {
      studentId: response.studentId,
      spreadsheetData: snapshot?.spreadsheetData ?? response.spreadsheetData,
      draftData: reviewed ? undefined : response.draftData,
      draftRevision: reviewed ? undefined : response.draftRevision,
      isCompleted: review ? review.status === "final" : response.isCompleted,
      attempts: visible.length,
      attemptHistory,
      review,
      maxAttempts: response.maxAttempts,
      lastValidationResult:
        review && !teacher
          ? undefined
          : (snapshot?.validationResult ?? response.lastValidationResult),
      submittedAt: snapshot?.submittedAt ?? response.submittedAt,
      updatedAt: snapshot?.submittedAt ?? response.updatedAt,
    };
  },
});

export const getActivityForValidation = internalQuery({
  args: {
    activityId: v.id("activities"),
  },
  handler: async (ctx, args) => {
    const activity = await ctx.db.get(args.activityId);

    if (!activity) {
      return null;
    }

    return {
      componentKey: activity.componentKey,
      props: activity.props,
      standardId: activity.standardId,
      updatedAt: activity.updatedAt,
    };
  },
});

export const submitSpreadsheet = internalMutation({
  args: {
    userId: v.id("profiles"),
    idempotencyKey: v.optional(v.string()),
    submissionData: v.optional(practiceSubmissionEnvelopeValidator),
    rubric: v.optional(workbookRubric),
    attemptNumber: v.optional(v.number()),
    activityUpdatedAt: v.optional(v.number()),
    activityId: v.id("activities"),
    spreadsheetData: spreadsheetDataValidator,
    isCompleted: v.boolean(),
    validationResult: validationResultValidator,
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    const existingResponse = await ctx.db
      .query("student_spreadsheet_responses")
      .withIndex("by_student_and_activity", (q) =>
        q.eq("studentId", args.userId).eq("activityId", args.activityId),
      )
      .unique();

    const maxAttempts = existingResponse?.maxAttempts ?? 3;

    const existingAttempts = await ctx.db
      .query("spreadsheet_submission_attempts")
      .withIndex("by_student_and_activity", (q) =>
        q.eq("studentId", args.userId).eq("activityId", args.activityId),
      )
      .take(maxAttempts);

    const replay = args.idempotencyKey
      ? existingAttempts.find((attempt) => attempt.idempotencyKey === args.idempotencyKey)
      : undefined;
    if (replay) {
      if (JSON.stringify(replay.spreadsheetData) !== JSON.stringify(args.spreadsheetData))
        throw new Error("idempotency_conflict");
      const score = replay.workbook?.decision
        ? (await ctx.db.get(replay.workbook.submissionId))?.score
        : undefined;
      return {
        success: true,
        replayed: true,
        attemptId: replay._id,
        attemptNumber: replay.attemptNumber,
        review: replay.workbook && workbookSummary(replay.workbook, score),
      };
    }
    if (args.rubric && args.attemptNumber !== existingAttempts.length)
      throw new Error("stale_attempt");
    if (existingAttempts.length >= maxAttempts) {
      throw new Error(`Maximum attempts (${maxAttempts}) reached for this activity.`);
    }

    const activity = await ctx.db.get(args.activityId);
    if (
      !activity ||
      activity.componentKey !== "spreadsheet-evaluator" ||
      (activity.props.teacherReview === true) !== Boolean(args.rubric) ||
      (args.activityUpdatedAt !== undefined && args.activityUpdatedAt !== activity.updatedAt)
    )
      throw new Error("activity_changed");
    if (args.rubric && !(await hasWorkbookTeacher(ctx, args.userId, now)))
      throw new Error("workbook_teacher_required");
    const attemptNumber = existingAttempts.length + 1;
    const isCompleted = !args.rubric && args.isCompleted;
    const submittedAt = args.rubric || isCompleted ? now : existingResponse?.submittedAt;

    const attemptId = await ctx.db.insert("spreadsheet_submission_attempts", {
      studentId: args.userId,
      activityId: args.activityId,
      idempotencyKey: args.idempotencyKey,
      attemptNumber,
      spreadsheetData: args.spreadsheetData,
      validationResult: args.validationResult,
      submittedAt: now,
      createdAt: now,
    });

    if (existingResponse) {
      await ctx.db.patch(existingResponse._id, {
        spreadsheetData: args.spreadsheetData,
        isCompleted,
        ...(args.rubric ? { draftData: undefined, draftRevision: undefined } : {}),
        lastValidationResult: args.validationResult,
        submittedAt,
        updatedAt: now,
      });
    } else {
      await ctx.db.insert("student_spreadsheet_responses", {
        studentId: args.userId,
        activityId: args.activityId,
        spreadsheetData: args.spreadsheetData,
        isCompleted,
        lastValidationResult: args.validationResult,
        maxAttempts: 3,
        submittedAt,
        createdAt: now,
        updatedAt: now,
      });
    }

    if (args.rubric && !args.submissionData) throw new Error("workbook_submission_required");
    if (args.submissionData) {
      const submissionId = await ctx.db.insert("activity_submissions", {
        userId: args.userId,
        activityId: args.activityId,
        idempotencyKey: args.idempotencyKey,
        attemptOrdinal: attemptNumber,
        submissionData: {
          ...(args.rubric
            ? {
                contractVersion: "practice.v1" as const,
                activityId: args.activityId,
                mode: "assessment" as const,
                answers: args.submissionData.answers,
                parts: [],
              }
            : args.submissionData),
          attemptNumber,
          status: args.rubric ? "submitted" : "graded",
          submittedAt: new Date(now).toISOString(),
        },
        score: args.rubric ? undefined : args.validationResult.correctCells,
        maxScore: args.rubric ? undefined : args.validationResult.totalCells,
        submittedAt: now,
        gradedAt: args.rubric ? undefined : now,
        createdAt: now,
        updatedAt: now,
      });
      if (args.rubric) {
        const workbook = {
          submissionId,
          rubric: args.rubric,
          sheets: activity.props.sheets,
          instructions: activity.props.instructions,
        };
        await ctx.db.patch(attemptId, { workbook });
        return {
          success: true,
          attemptId,
          attemptNumber,
          review: workbookSummary(workbook),
          replayed: false,
        };
      }
      if (isCompleted && activity.standardId) {
        const existing = await ctx.db
          .query("student_competency")
          .withIndex("by_student_and_standard", (q) =>
            q.eq("studentId", args.userId).eq("standardId", activity.standardId!),
          )
          .unique();
        if (existing)
          await ctx.db.patch(existing._id, {
            masteryLevel: Math.min(existing.masteryLevel + 10, 100),
            evidenceActivityId: args.activityId,
            lastUpdated: now,
          });
        else
          await ctx.db.insert("student_competency", {
            studentId: args.userId,
            standardId: activity.standardId,
            masteryLevel: 10,
            evidenceActivityId: args.activityId,
            lastUpdated: now,
            createdAt: now,
          });
      }
    }
    return { success: true, attemptId, attemptNumber, review: undefined, replayed: false };
  },
});

export const updateCompetency = internalMutation({
  args: {
    studentId: v.id("profiles"),
    standardId: v.id("competency_standards"),
    activityId: v.id("activities"),
    masteryIncrement: v.number(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();

    const existingCompetency = await ctx.db
      .query("student_competency")
      .withIndex("by_student_and_standard", (q) =>
        q.eq("studentId", args.studentId).eq("standardId", args.standardId),
      )
      .unique();

    if (existingCompetency) {
      const newLevel = Math.min(existingCompetency.masteryLevel + args.masteryIncrement, 100);
      await ctx.db.patch(existingCompetency._id, {
        masteryLevel: newLevel,
        evidenceActivityId: args.activityId,
        lastUpdated: now,
        updatedBy: args.studentId,
      });
      return { newLevel };
    } else {
      await ctx.db.insert("student_competency", {
        studentId: args.studentId,
        standardId: args.standardId,
        masteryLevel: args.masteryIncrement,
        evidenceActivityId: args.activityId,
        lastUpdated: now,
        createdAt: now,
        updatedBy: args.studentId,
      });
      return { newLevel: args.masteryIncrement };
    }
  },
});

export const getProfileByUserId = internalQuery({
  args: {
    userId: v.id("profiles"),
  },
  handler: async (ctx, args) => {
    const profile = await ctx.db.get(args.userId);
    if (!profile) return null;

    return {
      id: profile._id,
      role: profile.role,
      organizationId: profile.organizationId,
    };
  },
});

export const getProfileByUsername = internalQuery({
  args: {
    username: v.string(),
  },
  handler: async (ctx, args) => {
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_username", (q) => q.eq("username", args.username))
      .unique();

    if (!profile) return null;

    return {
      id: profile._id,
      role: profile.role,
      organizationId: profile.organizationId,
      username: profile.username,
      displayName: profile.displayName,
    };
  },
});

export const getProfileById = internalQuery({
  args: {
    profileId: v.id("profiles"),
  },
  handler: async (ctx, args) => {
    const profile = await ctx.db.get(args.profileId);
    if (!profile) return null;

    return {
      id: profile._id,
      role: profile.role,
      organizationId: profile.organizationId,
      username: profile.username,
      displayName: profile.displayName,
    };
  },
});

/** Lesson 1.2 omits mode. Read the current phase link without changing the published activity. */
async function notebookMode(ctx: QueryCtx, activityId: Id<"activities">) {
  const lesson = await ctx.db
    .query("lessons")
    .withIndex("by_slug", (q) => q.eq("slug", "unit-1-lesson-2"))
    .unique();
  if (!lesson || lesson.unitNumber !== 1 || lesson.orderIndex !== 2) return null;
  const versions = await ctx.db
    .query("lesson_versions")
    .withIndex("by_lesson_and_version", (q) => q.eq("lessonId", lesson._id))
    .order("desc")
    .take(20);
  const version = resolveLatestPublishedLessonVersion(versions);
  if (!version) return null;
  for (const phaseNumber of [3, 4]) {
    const phase = await ctx.db
      .query("phase_versions")
      .withIndex("by_lesson_version_and_phase", (q) =>
        q.eq("lessonVersionId", version._id).eq("phaseNumber", phaseNumber),
      )
      .unique();
    if (!phase) continue;
    const sections = ctx.db
      .query("phase_sections")
      .withIndex("by_phase_version", (q) => q.eq("phaseVersionId", phase._id));
    for await (const section of sections) {
      if (
        section.sectionType === "activity" &&
        section.content.activityId === activityId &&
        section.content.required === true
      )
        return phaseNumber === 3 ? "guided_practice" : "independent_practice";
    }
  }
  return null;
}

function peerFeedback(categories: { id: string }[], answers: Record<string, unknown>) {
  const { ratings, comments, overallComments, reviewerName } = answers;
  if (
    !categories?.length ||
    !ratings ||
    typeof ratings !== "object" ||
    Array.isArray(ratings) ||
    !comments ||
    typeof comments !== "object" ||
    Array.isArray(comments) ||
    (overallComments !== undefined && typeof overallComments !== "string") ||
    (reviewerName != null && typeof reviewerName !== "string")
  )
    return;
  const scores: Record<string, number> = {};
  const notes: Record<string, string> = {};
  for (const { id } of categories) {
    const rating = (ratings as Record<string, unknown>)[id];
    const comment = (comments as Record<string, unknown>)[id];
    if (
      typeof rating !== "number" ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5 ||
      typeof comment !== "string" ||
      !comment.trim()
    )
      return;
    scores[id] = rating;
    notes[id] = comment;
  }
  return { ratings: scores, comments: notes, overallComments, reviewerName };
}

async function savedAttempt(
  ctx: QueryCtx,
  userId: Id<"profiles">,
  activityId: Id<"activities">,
  includeDraft = false,
) {
  const rows = await ctx.db
    .query("activity_submissions")
    .withIndex("by_user_and_activity_and_attempt_ordinal", (q) =>
      q.eq("userId", userId).eq("activityId", activityId),
    )
    .collect();
  const attempts = rows.filter((row) => row.submissionData.status !== "draft");
  const latest = (includeDraft ? rows : attempts).at(-1);
  if (!latest) return;
  return {
    answers: latest.submissionData.answers,
    score: latest.score,
    maxScore: latest.maxScore,
    attempts: attempts.length,
  };
}

export const getActivityById = internalQuery({
  args: {
    activityId: v.id("activities"),
    userId: v.optional(v.id("profiles")),
  },
  handler: async (ctx, args) => {
    const activity = await ctx.db.get(args.activityId);
    if (!activity) return null;

    let props = activity.props;
    if (activity.componentKey === "notebook-organizer" && props.mode === undefined) {
      const mode = await notebookMode(ctx, activity._id);
      if (!mode) return null;
      props = { ...props, mode };
    }
    const userId = args.userId;
    const event = getBm2AccountingEquationEventActivity(activity.stableActivityId ?? "");
    const latest =
      userId && event?.canCreateApplicationEvidence
        ? await ctx.db
            .query("activity_submissions")
            .withIndex("by_user_and_activity_and_attempt_ordinal", (q) =>
              q.eq("userId", userId).eq("activityId", activity._id),
            )
            .order("desc")
            .first()
        : null;
    const peer = activity.componentKey === "peer-critique-form";
    const journal = activity.componentKey === "reflection-journal";
    const saved =
      userId && (peer || journal)
        ? await savedAttempt(ctx, userId, activity._id, journal)
        : undefined;
    const eventReview =
      latest && latest.stableActivityId === activity.stableActivityId
        ? {
            feedback: latest.feedback,
            score: latest.score,
            maxScore: latest.maxScore,
            missedParts: latest.submissionData.parts
              .filter((part) => part.isCorrect === false)
              .map((part) => {
                const name = part.partId.split(".").at(-1)!.replaceAll("_", " ");
                return name.charAt(0).toUpperCase() + name.slice(1);
              }),
          }
        : undefined;
    return {
      id: activity._id,
      stableActivityId: activity.stableActivityId,
      eventReview,
      peerReview: peer && saved ? peerFeedback(props.categories, saved.answers) : undefined,
      journalReview:
        journal && saved
          ? {
              submitted: saved.attempts > 0,
              answers: Object.fromEntries(
                Object.entries(saved.answers).filter(([, value]) => typeof value === "string"),
              ),
            }
          : undefined,
      savedQuiz:
        userId &&
        activity.gradingConfig?.autoGrade &&
        (activity.componentKey === "comprehension-quiz" ||
          activity.componentKey === "tiered-assessment")
          ? await savedAttempt(ctx, userId, activity._id)
          : undefined,
      componentKey: activity.componentKey,
      displayName: activity.displayName,
      description: activity.description,
      props,
      gradingConfig: activity.gradingConfig,
      standardId: activity.standardId,
      createdAt: activity.createdAt,
      updatedAt: activity.updatedAt,
    };
  },
});

function retryAvailableAt(attempt: Doc<"spreadsheet_submission_attempts">) {
  return (attempt.workbook?.retryRequestedAt ?? attempt.submittedAt) + 30_000;
}

export const pendingWorkbooks = internalQuery({
  args: {
    teacherId: v.id("profiles"),
    attemptId: v.optional(v.string()),
    after: v.optional(v.string()),
    before: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const teacher = await getAuthorizedTeacher(ctx, args.teacherId);
    if (!teacher) return null;
    const limit = 20;
    const students = await listAssignedStudents(ctx, teacher);
    const empty = { items: [], selected: null, hasMore: false, hasPrevious: false };
    const backwards = args.before !== undefined;
    if (backwards && args.after !== undefined) return empty;
    if (backwards) students.reverse();

    async function assignedAttempt(value: string) {
      const id = ctx.db.normalizeId("spreadsheet_submission_attempts", value);
      const attempt = id ? await ctx.db.get(id) : null;
      if (!attempt?.workbook) return null;
      const student = students.find((item) => item._id === attempt.studentId);
      if (!student || student.enrolledAt > attempt.submittedAt) return null;
      return attempt;
    }

    // The boundary can still locate the page after another teacher grades that attempt.
    const cursor = args.before ?? args.after;
    const boundary = cursor === undefined ? null : await assignedAttempt(cursor);
    if (cursor !== undefined && !boundary) return empty;
    const start = boundary
      ? students.findIndex((student) => student._id === boundary.studentId)
      : 0;
    type Attempt = Doc<"spreadsheet_submission_attempts">;
    const pending: Attempt[] = [];
    const order = backwards ? "desc" : "asc";
    for (const student of students.slice(start)) {
      const pivot = boundary?.studentId === student._id ? boundary : null;
      // Convex adds creation time to this index. Include the rest of a tied millisecond first.
      if (pivot) {
        const tied = await ctx.db
          .query("spreadsheet_submission_attempts")
          .withIndex("by_student_and_decision", (q) => {
            const range = q
              .eq("studentId", student._id)
              .eq("workbook.decision", undefined)
              .eq("submittedAt", pivot.submittedAt);
            return backwards
              ? range.lt("_creationTime", pivot._creationTime)
              : range.gt("_creationTime", pivot._creationTime);
          })
          .filter((q) => q.neq(q.field("workbook"), undefined))
          .order(order)
          .take(limit + 1);
        pending.push(...tied);
        if (pending.length > limit) break;
      }
      const attempts = await ctx.db
        .query("spreadsheet_submission_attempts")
        .withIndex("by_student_and_decision", (q) => {
          const range = q.eq("studentId", student._id).eq("workbook.decision", undefined);
          if (!pivot) return range.gte("submittedAt", student.enrolledAt);
          return backwards
            ? range.gte("submittedAt", student.enrolledAt).lt("submittedAt", pivot.submittedAt)
            : range.gt("submittedAt", pivot.submittedAt);
        })
        .filter((q) => q.neq(q.field("workbook"), undefined))
        .order(order)
        .take(limit + 1 - pending.length);
      pending.push(...attempts);
      if (pending.length > limit) break;
    }
    const page = pending.slice(0, limit);
    if (backwards) page.reverse();
    async function describeAttempt(attempt: Attempt) {
      const activity = await ctx.db.get(attempt.activityId);
      const student = students.find((item) => item._id === attempt.studentId)!;
      return {
        studentName: student.displayName ?? student.username,
        attemptId: attempt._id,
        activityTitle: activity?.displayName ?? "Workbook",
        capstone: isCapstoneWorkbook(activity),
        attemptNumber: attempt.attemptNumber,
        submittedAt: new Date(attempt.submittedAt).toISOString(),
      };
    }
    const items = await Promise.all(page.map(describeAttempt));
    const index =
      args.attemptId === undefined
        ? 0
        : page.findIndex((attempt) => attempt._id === args.attemptId);
    const attempt =
      index < 0 && args.attemptId ? await assignedAttempt(args.attemptId) : page[index];
    const navigation = {
      items,
      hasMore: backwards || pending.length > limit,
      hasPrevious: backwards ? pending.length > limit : !!boundary,
    };
    if (!attempt?.workbook || attempt.workbook.decision) return { ...navigation, selected: null };
    const selected = items[index] ?? (await describeAttempt(attempt));
    return {
      ...navigation,
      selected: {
        ...selected,
        retryAvailableAt: retryAvailableAt(attempt),
        kind: "spreadsheet" as const,
        activityId: attempt.activityId,
        componentKey: "spreadsheet-evaluator",
        spreadsheetData: attempt.spreadsheetData,
        validationResult: attempt.validationResult,
        review: teacherWorkbookReview(
          attempt.workbook,
          undefined,
          attempt.spreadsheetData,
          selected.capstone,
        ),
      },
    };
  },
});

export const retryWorkbookProposal = internalMutation({
  args: { teacherId: v.id("profiles"), attemptId: v.id("spreadsheet_submission_attempts") },
  handler: async (ctx, args) => {
    const attempt = await ctx.db.get(args.attemptId);
    if (
      !attempt?.workbook ||
      !(await canReviewWorkbook(ctx, args.teacherId, attempt.studentId, attempt.submittedAt))
    )
      return { error: "forbidden" as const };
    const workbook = attempt.workbook;
    if (workbook.decision || workbook.criteria) return { error: "conflict" as const };
    const requestedAt = Date.now();
    // Cover the 15-second provider timeout and block concurrent retries.
    const remaining = retryAvailableAt(attempt) - requestedAt;
    if (remaining > 0) return { error: "busy" as const, retryAfter: Math.ceil(remaining / 1000) };
    await ctx.db.patch(attempt._id, { workbook: { ...workbook, retryRequestedAt: requestedAt } });
    return {
      requestedAt,
      input: {
        instructions: workbook.instructions ?? "",
        rubric: workbook.rubric,
        sheets: workbook.sheets,
        spreadsheetData: attempt.spreadsheetData,
        validationResult: attempt.validationResult,
      },
    };
  },
});

export const saveWorkbookProposal = internalMutation({
  args: {
    attemptId: v.id("spreadsheet_submission_attempts"),
    criteria: workbookCriteria,
    teacherId: v.optional(v.id("profiles")),
    requestedAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const attempt = await ctx.db.get(args.attemptId);
    const workbook = attempt?.workbook;
    if (
      !attempt ||
      !workbook ||
      workbook.decision ||
      workbook.criteria ||
      workbook.retryRequestedAt !== args.requestedAt
    )
      return false;
    if (
      args.requestedAt !== undefined &&
      (!args.teacherId ||
        !(await canReviewWorkbook(ctx, args.teacherId, attempt.studentId, attempt.submittedAt)))
    )
      return false;
    await ctx.db.patch(args.attemptId, { workbook: { ...workbook, criteria: args.criteria } });
    return true;
  },
});

async function submittedWorkbook(
  ctx: QueryCtx,
  attemptId: Id<"spreadsheet_submission_attempts">,
  teacherId: Id<"profiles">,
) {
  const attempt = await ctx.db.get(attemptId);
  if (
    !attempt?.workbook ||
    !(await canReviewWorkbook(ctx, teacherId, attempt.studentId, attempt.submittedAt))
  )
    return { error: "forbidden" as const };
  const workbook = attempt.workbook;
  const submission = await ctx.db.get(workbook.submissionId);
  if (
    !submission ||
    submission.userId !== attempt.studentId ||
    submission.activityId !== attempt.activityId ||
    submission.attemptOrdinal !== attempt.attemptNumber ||
    submission.submissionData.mode !== "assessment" ||
    (submission.submissionData.status !== "submitted" &&
      submission.submissionData.status !== "graded")
  )
    return { error: "conflict" as const };
  return { attempt, workbook, submission };
}

export const recordWorkbookDefense = internalMutation({
  args: {
    attemptId: v.id("spreadsheet_submission_attempts"),
    teacherId: v.id("profiles"),
    expectedRevision: v.number(),
    outcome: defenseOutcome,
    feedback: v.string(),
  },
  handler: async (ctx, args) => {
    const record = await submittedWorkbook(ctx, args.attemptId, args.teacherId);
    if (record.error) return { error: record.error };
    const { workbook, attempt } = record;
    if (!isCapstoneWorkbook(await ctx.db.get(attempt.activityId)))
      return { error: "forbidden" as const };
    const feedback = args.feedback.trim();
    if (!feedback || feedback.length > 500) return { error: "invalid_feedback" as const };
    const current = workbook.defense;
    const revision = current?.revision ?? 0;
    if (
      current?.teacherId === args.teacherId &&
      current.outcome === args.outcome &&
      current.feedback === feedback &&
      (args.expectedRevision === revision || args.expectedRevision === revision - 1)
    )
      return { success: true };
    if (args.expectedRevision !== revision) return { error: "conflict" as const };
    await ctx.db.patch(attempt._id, {
      workbook: {
        ...workbook,
        defense: {
          feedback,
          outcome: args.outcome,
          teacherId: args.teacherId,
          recordedAt: Date.now(),
          revision: revision + 1,
        },
      },
    });
    return { success: true };
  },
});

export const finalizeWorkbook = internalMutation({
  args: {
    attemptId: v.id("spreadsheet_submission_attempts"),
    teacherId: v.id("profiles"),
    decision: workbookDecision,
    score: v.optional(v.number()),
    criteria: v.optional(workbookFinalCriteria),
    expectedRevision: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const record = await submittedWorkbook(ctx, args.attemptId, args.teacherId);
    if (record.error) return { error: record.error };
    const { attempt, workbook, submission } = record;
    const review = teacherWorkbookReview(workbook, submission.score, attempt.spreadsheetData);
    const { maxScore, revision } = review;
    const approval = args.decision === "approve";
    if (approval && (args.score !== undefined || args.criteria))
      return { error: "invalid_score" as const };
    if (approval && !workbook.criteria) return { error: "no_proposal" as const };
    const criteria = approval ? workbook.criteria : args.criteria;
    const finalCriteria = criteria ? scoreWorkbookCriteria(review, criteria) : undefined;
    if (finalCriteria === null || (finalCriteria && args.score !== undefined))
      return { error: "invalid_score" as const };
    const score = finalCriteria?.reduce((total, item) => total + item.points, 0) ?? args.score;
    if (score === undefined || !Number.isFinite(score) || score < 0 || score > maxScore)
      return { error: "invalid_score" as const };

    // A correction must name the displayed grade revision. A retry can only confirm the same write.
    if (workbook.decision) {
      const sameGrade =
        workbook.decision === args.decision &&
        submission.score === score &&
        submission.gradedBy === args.teacherId &&
        workbook.finalCriteria?.length === finalCriteria?.length &&
        (!finalCriteria ||
          finalCriteria.every((item, i) => {
            const stored = workbook.finalCriteria?.[i];
            return (
              stored?.id === item.id &&
              stored.points === item.points &&
              stored.missingEvidence === item.missingEvidence
            );
          }));
      if (
        sameGrade &&
        (args.expectedRevision === revision || (args.expectedRevision ?? 0) === revision - 1)
      )
        return { success: true, review };
      if (args.expectedRevision !== revision) return { error: "conflict" as const };
    } else if (args.expectedRevision !== undefined) {
      return { error: "conflict" as const };
    }

    const now = Date.now();
    const reviewed = {
      ...workbook,
      decision: args.decision,
      revision: revision + 1,
      finalCriteria,
    };
    await ctx.db.patch(attempt._id, { workbook: reviewed });
    await ctx.db.patch(submission._id, {
      score,
      maxScore,
      gradedAt: now,
      gradedBy: args.teacherId,
      updatedAt: now,
      submissionData: { ...submission.submissionData, status: "graded" },
    });
    return {
      success: true,
      review: teacherWorkbookReview(reviewed, score, attempt.spreadsheetData),
    };
  },
});

export const updateAttemptWithAiFeedback = internalMutation({
  args: {
    attemptId: v.id("spreadsheet_submission_attempts"),
    aiFeedback: v.object({
      preliminaryScore: v.number(),
      strengths: v.array(v.string()),
      improvements: v.array(v.string()),
      nextSteps: v.array(v.string()),
      rawAiResponse: v.string(),
    }),
  },
  handler: async (ctx, args) => {
    if ((await ctx.db.get(args.attemptId))?.workbook) return { success: false };
    await ctx.db.patch(args.attemptId, {
      aiFeedback: args.aiFeedback,
    });

    return { success: true };
  },
});

export const submitAssessment = internalMutation({
  args: {
    userId: v.id("profiles"),
    activityId: v.id("activities"),
    submissionData: practiceSubmissionEnvelopeValidator,
    idempotencyKey: v.optional(v.string()),
    score: v.optional(v.number()),
    maxScore: v.optional(v.number()),
    feedback: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const activity = await ctx.db.get(args.activityId);
    if (activity?.componentKey === "accounting-equation-event")
      throw new Error("event_submission_required");
    if (activity?.componentKey === "spreadsheet-evaluator" && activity.props.teacherReview === true)
      throw new Error("workbook_submission_required");
    if (
      activity?.componentKey === "peer-critique-form" &&
      args.submissionData.status !== "draft" &&
      !peerFeedback(activity.props.categories, args.submissionData.answers)
    )
      throw new Error("required_answers_missing");
    if (
      activity?.componentKey === "reflection-journal" &&
      args.submissionData.status !== "draft" &&
      Array.isArray(activity.props.prompts) &&
      activity.props.prompts.some(
        (prompt: { id: string }) =>
          typeof args.submissionData.answers[prompt.id] !== "string" ||
          !String(args.submissionData.answers[prompt.id]).trim(),
      )
    ) {
      throw new Error("required_answers_missing");
    }
    const stableActivityId = activity?.stableActivityId;
    const idempotencyKey = args.idempotencyKey;

    if (idempotencyKey !== undefined) {
      const existing = await ctx.db
        .query("activity_submissions")
        .withIndex("by_user_and_idempotency_key", (query) =>
          query.eq("userId", args.userId).eq("idempotencyKey", idempotencyKey),
        )
        .unique();
      if (existing) {
        const existingSubmissionData = existing.submissionData;
        const sameCanonicalSubmission =
          existing.activityId === args.activityId &&
          existingSubmissionData.mode === args.submissionData.mode &&
          (existingSubmissionData.status === "draft") ===
            (args.submissionData.status === "draft") &&
          JSON.stringify(existingSubmissionData.answers) ===
            JSON.stringify(args.submissionData.answers) &&
          JSON.stringify(existingSubmissionData.artifact ?? null) ===
            JSON.stringify(args.submissionData.artifact ?? null);
        if (!sameCanonicalSubmission) {
          throw new Error("idempotency_conflict");
        }
        return {
          id: existing._id,
          attemptOrdinal: existing.attemptOrdinal,
          // A delayed retry keeps the original receipt and shows the current quiz.
          savedQuiz:
            activity?.gradingConfig?.autoGrade &&
            (activity.componentKey === "comprehension-quiz" ||
              activity.componentKey === "tiered-assessment")
              ? await savedAttempt(ctx, args.userId, activity._id)
              : undefined,
          score: existing.score,
          maxScore: existing.maxScore,
          feedback: existing.feedback,
        };
      }
    }

    if (stableActivityId === BM2_PILOT_SOURCE_ACTIVITY_ID) {
      const now = Date.now();
      const latestQuery = ctx.db
        .query("activity_submissions")
        .withIndex("by_user_and_activity_and_attempt_ordinal", (query) =>
          query.eq("userId", args.userId).eq("activityId", args.activityId),
        );
      const latest = await latestQuery.order("desc").first();
      const attemptOrdinal = (latest?.attemptOrdinal ?? 0) + 1;
      const submittedAt = new Date(now).toISOString();
      const storedParts = args.submissionData.parts.map((part) => ({
        partId: part.partId,
        rawAnswer: part.rawAnswer,
        ...(part.normalizedAnswer !== undefined ? { normalizedAnswer: part.normalizedAnswer } : {}),
      }));
      const storedSubmissionData = {
        ...args.submissionData,
        activityId: String(args.activityId),
        status: "graded" as const,
        attemptNumber: attemptOrdinal,
        submittedAt,
        parts: storedParts,
      };

      const id = await ctx.db.insert("activity_submissions", {
        userId: args.userId,
        activityId: args.activityId,
        stableActivityId: BM2_PILOT_SOURCE_ACTIVITY_ID,
        submissionData: storedSubmissionData,
        masteryContractVersion: "learning-evidence.v1",
        ...(idempotencyKey === undefined ? {} : { idempotencyKey }),
        score: args.score,
        maxScore: args.maxScore,
        feedback: args.feedback,
        attemptOrdinal,
        submittedAt: now,
        gradedAt: now,
        createdAt: now,
        updatedAt: now,
      });
      return {
        id,
        attemptOrdinal,
        score: args.score,
        maxScore: args.maxScore,
        feedback: args.feedback,
      };
    }

    const now = Date.now();
    if (!activity) throw new Error("activity_unavailable");
    const prior = await ctx.db
      .query("activity_submissions")
      .withIndex("by_user_and_activity", (q) =>
        q.eq("userId", args.userId).eq("activityId", args.activityId),
      )
      .collect();
    const attempts = prior.filter((row) => row.submissionData?.status !== "draft").length;
    const limit = activity.props.maxAttempts ?? activity.gradingConfig?.maxAttempts;
    if (args.submissionData.status !== "draft" && typeof limit === "number" && attempts >= limit)
      throw new Error("attempt_limit_reached");
    const attemptOrdinal = prior.length + 1;
    const submissionData = {
      ...args.submissionData,
      attemptNumber: attemptOrdinal,
      submittedAt: new Date(now).toISOString(),
      status:
        args.submissionData.status === "draft"
          ? ("draft" as const)
          : args.maxScore
            ? ("graded" as const)
            : ("submitted" as const),
      parts: args.submissionData.parts.map(({ partId, rawAnswer }) => ({ partId, rawAnswer })),
    };
    const id = await ctx.db.insert("activity_submissions", {
      userId: args.userId,
      activityId: args.activityId,
      submissionData,
      ...(idempotencyKey ? { idempotencyKey } : {}),
      attemptOrdinal,
      score: args.score,
      maxScore: args.maxScore,
      feedback: args.feedback,
      submittedAt: now,
      ...(args.maxScore ? { gradedAt: now } : {}),
      createdAt: now,
      updatedAt: now,
    });

    return {
      id,
      attemptOrdinal,
      attempts: attempts + (args.submissionData.status === "draft" ? 0 : 1),
      score: args.score,
      maxScore: args.maxScore,
      feedback: args.feedback,
    };
  },
});

const accountingEquationEventSubmissionResultValidator = v.union(
  v.object({
    submissionId: v.id("activity_submissions"),
    acknowledged: v.literal(true),
    attemptOrdinal: v.number(),
  }),
  v.object({
    submissionId: v.id("activity_submissions"),
    score: v.number(),
    maxScore: v.number(),
    hintsUsed: v.number(),
    manualReviewRequired: v.literal(true),
    attemptOrdinal: v.number(),
  }),
);

function sameEventSubmission(
  existing: { stableActivityId?: string; submissionData: unknown },
  stableActivityId: string,
  submissionData: unknown,
): boolean {
  if (
    existing.stableActivityId !== stableActivityId ||
    typeof existing.submissionData !== "object" ||
    existing.submissionData === null ||
    typeof submissionData !== "object" ||
    submissionData === null
  )
    return false;
  const stored = existing.submissionData as Record<string, unknown>;
  const incoming = submissionData as Record<string, unknown>;
  const canonicalParts = (value: unknown) =>
    Array.isArray(value)
      ? value.map((part) => {
          if (typeof part !== "object" || part === null) return part;
          const candidate = part as Record<string, unknown>;
          return {
            partId: candidate.partId,
            rawAnswer: candidate.rawAnswer,
            ...(candidate.hintsUsed === undefined ? {} : { hintsUsed: candidate.hintsUsed }),
            ...(candidate.revealStepsSeen === undefined
              ? {}
              : { revealStepsSeen: candidate.revealStepsSeen }),
            ...(candidate.changedCount === undefined
              ? {}
              : { changedCount: candidate.changedCount }),
          };
        })
      : value;
  return (
    stored.mode === incoming.mode &&
    normalizePracticeValue(stored.answers) === normalizePracticeValue(incoming.answers) &&
    normalizePracticeValue(canonicalParts(stored.parts)) ===
      normalizePracticeValue(canonicalParts(incoming.parts)) &&
    normalizePracticeValue(stored.artifact ?? null) ===
      normalizePracticeValue(incoming.artifact ?? null)
  );
}

/** Store one exact BM2 event response without creating learning evidence. */
export const createAccountingEquationEventSubmission = internalMutation({
  args: {
    userId: v.id("profiles"),
    activityId: v.string(),
    submissionData: practiceSubmissionEnvelopeValidator,
    idempotencyKey: v.string(),
  },
  returns: accountingEquationEventSubmissionResultValidator,
  handler: async (ctx, args) => {
    const learner = await ctx.db.get(args.userId);
    const credential = await ctx.db
      .query("auth_credentials")
      .withIndex("by_profile", (query) => query.eq("profileId", args.userId))
      .unique();
    if (learner?.role !== "student" || credential?.isActive !== true) {
      throw new Error("An active student profile is required");
    }
    if (!isBm2AccountingEquationEventPublished()) {
      throw new Error("BM2 accounting equation event is not published");
    }

    const mappedActivity = getBm2AccountingEquationEventActivity(args.activityId);
    if (
      !mappedActivity ||
      args.idempotencyKey.trim().length === 0 ||
      args.submissionData.activityId !== args.activityId ||
      args.submissionData.mode !== mappedActivity.mode ||
      args.submissionData.status !== "submitted"
    ) {
      throw new Error("Invalid BM2 accounting equation event submission");
    }
    const storedActivity = await ctx.db
      .query("activities")
      .withIndex("by_stable_activity_id", (query) =>
        query.eq("stableActivityId", mappedActivity.stableActivityId),
      )
      .unique();
    if (
      !storedActivity ||
      !isBm2AccountingEquationEventStoredActivity(mappedActivity, storedActivity)
    ) {
      throw new Error("BM2 accounting equation event activity metadata is invalid");
    }

    const isWorked = mappedActivity.mode === "worked_example";
    if (isWorked) {
      const artifact = args.submissionData.artifact;
      if (
        Object.keys(args.submissionData.answers).length !== 0 ||
        args.submissionData.parts.length !== 0 ||
        !artifact ||
        Object.keys(artifact).length !== 1 ||
        artifact.kind !== "accounting-equation-event-acknowledgement"
      ) {
        throw new Error("Invalid BM2 Worked acknowledgement");
      }
    }

    const grade = isWorked ? null : gradeAccountingEquationEventSubmission(args.submissionData);
    const existing = await ctx.db
      .query("activity_submissions")
      .withIndex("by_user_and_idempotency_key", (query) =>
        query.eq("userId", args.userId).eq("idempotencyKey", args.idempotencyKey),
      )
      .unique();
    if (existing) {
      if (!sameEventSubmission(existing, args.activityId, args.submissionData)) {
        throw new Error("idempotency_conflict");
      }
      if (isWorked) {
        return {
          submissionId: existing._id,
          acknowledged: true as const,
          attemptOrdinal: existing.attemptOrdinal ?? 1,
        };
      }
      if (!grade || existing.score === undefined || existing.maxScore === undefined) {
        throw new Error("Stored BM2 event submission is incomplete");
      }
      return {
        submissionId: existing._id,
        score: existing.score,
        maxScore: existing.maxScore,
        hintsUsed: grade.hintsUsed,
        manualReviewRequired: true as const,
        attemptOrdinal: existing.attemptOrdinal ?? 1,
      };
    }

    const latest = await ctx.db
      .query("activity_submissions")
      .withIndex("by_user_and_activity_and_attempt_ordinal", (query) =>
        query.eq("userId", args.userId).eq("activityId", storedActivity._id),
      )
      .order("desc")
      .first();
    const attemptOrdinal = (latest?.attemptOrdinal ?? 0) + 1;
    const now = Date.now();
    if (isWorked) {
      const submissionId = await ctx.db.insert("activity_submissions", {
        userId: args.userId,
        activityId: storedActivity._id,
        stableActivityId: args.activityId,
        idempotencyKey: args.idempotencyKey,
        attemptOrdinal,
        submissionData: {
          ...args.submissionData,
          attemptNumber: attemptOrdinal,
          submittedAt: new Date(now).toISOString(),
        },
        submittedAt: now,
        createdAt: now,
        updatedAt: now,
      });
      return { submissionId, acknowledged: true as const, attemptOrdinal };
    }

    if (!grade) throw new Error("BM2 event grade is unavailable");
    const submittedParts = new Map(args.submissionData.parts.map((part) => [part.partId, part]));
    const gradedParts: typeof args.submissionData.parts = grade.parts.map((part) => {
      const submitted = submittedParts.get(part.partId);
      return {
        ...part,
        ...(submitted?.hintsUsed === undefined ? {} : { hintsUsed: submitted.hintsUsed }),
        ...(submitted?.revealStepsSeen === undefined
          ? {}
          : { revealStepsSeen: submitted.revealStepsSeen }),
        ...(submitted?.changedCount === undefined ? {} : { changedCount: submitted.changedCount }),
      };
    });
    const submittedExplanation = submittedParts.get(grade.manualReview.partId);
    gradedParts.push({
      partId: grade.manualReview.partId,
      rawAnswer: grade.manualReview.rawAnswer,
      ...(submittedExplanation?.hintsUsed === undefined
        ? {}
        : { hintsUsed: submittedExplanation.hintsUsed }),
      ...(submittedExplanation?.revealStepsSeen === undefined
        ? {}
        : { revealStepsSeen: submittedExplanation.revealStepsSeen }),
      ...(submittedExplanation?.changedCount === undefined
        ? {}
        : { changedCount: submittedExplanation.changedCount }),
    });
    const submissionId = await ctx.db.insert("activity_submissions", {
      userId: args.userId,
      activityId: storedActivity._id,
      stableActivityId: args.activityId,
      idempotencyKey: args.idempotencyKey,
      attemptOrdinal,
      ...(mappedActivity.canCreateApplicationEvidence
        ? { masteryContractVersion: "learning-evidence.v1" }
        : {}),
      submissionData: {
        ...args.submissionData,
        status: "graded" as const,
        attemptNumber: attemptOrdinal,
        submittedAt: new Date(now).toISOString(),
        parts: gradedParts,
      },
      score: grade.automaticScore,
      maxScore: grade.automaticMaxScore,
      feedback: "Your work is saved for teacher review.",
      submittedAt: now,
      gradedAt: now,
      createdAt: now,
      updatedAt: now,
    });
    return {
      submissionId,
      score: grade.automaticScore,
      maxScore: grade.automaticMaxScore,
      hintsUsed: grade.hintsUsed,
      manualReviewRequired: true as const,
      attemptOrdinal,
    };
  },
});

const GENERATED_ACCOUNTING_VARIANT = /^accounting-equation-(\d+)-(assets|liabilities|equity)$/;

const bm2ServerOwnedSubmissionResultValidator = v.object({
  submissionId: v.id("activity_submissions"),
  score: v.number(),
  maxScore: v.number(),
  feedback: v.string(),
  attemptOrdinal: v.number(),
});

type AccountingEquationTermId = "assets" | "liabilities" | "equity";

function parseGeneratedAccountingVariant(activityId: string): {
  seed: number;
  hiddenTermId: AccountingEquationTermId;
} | null {
  const match = GENERATED_ACCOUNTING_VARIANT.exec(activityId);
  if (!match) return null;

  const seed = Number(match[1]);
  const hiddenTermId = match[2];
  if (hiddenTermId !== "assets" && hiddenTermId !== "liabilities" && hiddenTermId !== "equity") {
    return null;
  }
  if (!Number.isSafeInteger(seed) || seed < 0) return null;
  return { seed, hiddenTermId };
}

/**
 * Creates a server-owned BM2 submission for a generated accounting variant.
 * The server reconstructs the problem from the opaque activity identity and
 * grades the raw answer. Client grade fields never enter the stored result.
 */
export const createServerOwnedSubmission = internalMutation({
  args: {
    userId: v.id("profiles"),
    activityId: v.string(),
    submissionData: practiceSubmissionEnvelopeValidator,
    idempotencyKey: v.string(),
  },
  returns: bm2ServerOwnedSubmissionResultValidator,
  handler: async (ctx, args) => {
    if (!isBm2PilotPublished()) {
      throw new Error("BM2 accounting-equation pilot is not published");
    }
    const variant = parseGeneratedAccountingVariant(args.activityId);
    if (!variant || args.submissionData.activityId !== args.activityId) {
      throw new Error("Invalid generated BM2 accounting-equation activity");
    }
    if (
      args.submissionData.mode !== "independent_practice" ||
      args.submissionData.status !== "submitted"
    ) {
      throw new Error(
        "Generated BM2 submissions require independent_practice and submitted status",
      );
    }
    if (args.idempotencyKey.trim().length === 0) {
      throw new Error("Invalid create idempotency key");
    }

    const answers = args.submissionData.answers;
    if (Object.keys(answers).length !== 1) {
      throw new Error("Generated BM2 submissions require one hidden-term answer");
    }
    if (!Object.prototype.hasOwnProperty.call(answers, variant.hiddenTermId)) {
      throw new Error("Generated BM2 submission answer does not match the activity variant");
    }
    if (args.submissionData.parts.length !== 1) {
      throw new Error("Generated BM2 submissions require one submitted part");
    }
    const submittedPart = args.submissionData.parts[0];
    if (
      submittedPart.partId !== variant.hiddenTermId ||
      submittedPart.rawAnswer !== answers[variant.hiddenTermId]
    ) {
      throw new Error("Generated BM2 submission part does not match the answer");
    }

    const sourceActivity = await ctx.db
      .query("activities")
      .withIndex("by_stable_activity_id", (query) =>
        query.eq("stableActivityId", BM2_PILOT_SOURCE_ACTIVITY_ID),
      )
      .unique();
    if (!sourceActivity) {
      throw new Error("BM2 pilot source activity is not provisioned");
    }
    if (sourceActivity.componentKey !== "notebook-organizer") {
      throw new Error("BM2 pilot source activity metadata is invalid");
    }

    const existing = await ctx.db
      .query("activity_submissions")
      .withIndex("by_user_and_idempotency_key", (query) =>
        query.eq("userId", args.userId).eq("idempotencyKey", args.idempotencyKey),
      )
      .unique();
    if (existing) {
      const existingAnswers = existing.submissionData.answers;
      if (
        existing.stableActivityId !== args.activityId ||
        existing.submissionData.mode !== "independent_practice" ||
        existingAnswers[variant.hiddenTermId] !== answers[variant.hiddenTermId]
      ) {
        throw new Error("idempotency_conflict");
      }
      if (
        existing.score === undefined ||
        existing.maxScore === undefined ||
        existing.feedback === undefined ||
        existing.attemptOrdinal === undefined
      ) {
        throw new Error("Stored BM2 submission is incomplete");
      }
      return {
        submissionId: existing._id,
        score: existing.score,
        maxScore: existing.maxScore,
        feedback: existing.feedback,
        attemptOrdinal: existing.attemptOrdinal,
      };
    }

    const definition = accountingEquationFamily.generate(variant.seed, {
      mode: "independent_practice",
      hiddenTermId: variant.hiddenTermId,
    });
    if (definition.activityId !== args.activityId) {
      throw new Error("Generated BM2 activity identity does not reconstruct");
    }
    const grade = accountingEquationFamily.grade(definition, {
      [variant.hiddenTermId]: answers[variant.hiddenTermId],
    });
    const feedback =
      grade.feedback ??
      (grade.score === grade.maxScore
        ? "Correct equation balance."
        : "Recheck the accounting equation.");
    const storedParts = grade.parts.map((part) => {
      const rawAnswer = answers[part.partId];
      if (rawAnswer === undefined) {
        throw new Error("Generated BM2 grade is missing a submitted raw answer");
      }
      return {
        ...part,
        rawAnswer,
      };
    });

    const latest = await ctx.db
      .query("activity_submissions")
      .withIndex("by_user_and_activity_and_attempt_ordinal", (query) =>
        query.eq("userId", args.userId).eq("activityId", sourceActivity._id),
      )
      .order("desc")
      .first();
    const attemptOrdinal = (latest?.attemptOrdinal ?? 0) + 1;
    const now = Date.now();
    const storedSubmissionData: typeof args.submissionData = {
      ...args.submissionData,
      activityId: BM2_PILOT_PROBLEM_FAMILY_ID,
      mode: "independent_practice",
      status: "graded",
      attemptNumber: attemptOrdinal,
      parts: storedParts,
    };

    const submissionId = await ctx.db.insert("activity_submissions", {
      userId: args.userId,
      activityId: sourceActivity._id,
      stableActivityId: args.activityId,
      submissionData: storedSubmissionData,
      masteryContractVersion: "learning-evidence.v1",
      idempotencyKey: args.idempotencyKey,
      attemptOrdinal,
      score: grade.score,
      maxScore: grade.maxScore,
      feedback,
      submittedAt: now,
      gradedAt: now,
      createdAt: now,
      updatedAt: now,
    });

    return {
      submissionId,
      score: grade.score,
      maxScore: grade.maxScore,
      feedback,
      attemptOrdinal,
    };
  },
});
