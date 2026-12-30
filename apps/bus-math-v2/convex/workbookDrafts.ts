// Keep draft traffic independent of the assessment engine and authored curriculum.
import { v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import { internalMutation, internalQuery, type QueryCtx } from "./_generated/server";
import { spreadsheetDataValidator } from "./spreadsheet_validators";
import {
  applyWorkbookStarter,
  CAPSTONE_WORKBOOK_ID,
  isCapstoneWorkbook,
  workbookEnrollmentStart,
  teacherWorkbookReview,
  workbookSummary,
} from "./workbookReview";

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
        const submission = await ctx.db.get(workbook.submissionId);
        const score = submission?.score;
        return {
          _id,
          attemptId: _id,
          retestOpen: submission?.retestGranted === true,
          spreadsheetData,
          attemptNumber,
          submittedAt,
          review: teacher
            ? teacherWorkbookReview(workbook, score, spreadsheetData, isCapstoneWorkbook(activity))
            : workbookSummary(workbook, score, spreadsheetData),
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
      retestOpen: latest && "retestOpen" in latest ? latest.retestOpen : false,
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
