import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import {
  internalMutation,
  internalQuery,
  type MutationCtx,
  type QueryCtx,
} from "./_generated/server";

// Operator only. Keep reads and writes in one transaction. Reject a partial record.
async function readStudent(ctx: QueryCtx, studentId: Id<"profiles">, confirmation?: string) {
  const { db } = ctx;
  const profile = await db.get("profiles", studentId);
  if (!profile || profile.role !== "student") throw new Error("Student not found.");
  if (confirmation !== undefined && (!confirmation || confirmation !== profile.username))
    throw new Error("The username does not match this student.");

  // Convex reads 32,000 rows and writes 16,000 rows in one transaction.
  let remaining = confirmation === undefined ? 30_000 : 15_000;
  async function bounded<T>(query: { take: (count: number) => Promise<T[]> }) {
    const rows = await query.take(remaining + 1);
    remaining -= rows.length;
    if (remaining < 0) throw new Error("The student data exceeds the transaction limit.");
    return rows;
  }
  const byStudent = (
    table:
      | "class_enrollments"
      | "parent_links"
      | "student_competency"
      | "precalc_teacher_ratings"
      | "student_spreadsheet_responses"
      | "activity_completions"
      | "srs_cards"
      | "srs_review_log"
      | "srs_sessions"
      | "skill_answers"
      | "placement_results",
  ) => bounded(db.query(table).withIndex("by_student", (q) => q.eq("studentId", studentId)));
  const byUser = (
    table:
      | "student_progress"
      | "activity_submissions"
      | "study_sessions"
      | "im3_skill_attempts"
      | "practice_test_results"
      | "term_mastery"
      | "due_reviews"
      | "study_preferences"
      | "chatbot_rate_limits",
  ) => bounded(db.query(table).withIndex("by_user", (q) => q.eq("userId", studentId)));

  const records = {
    class_enrollments: await byStudent("class_enrollments"),
    parent_links: await byStudent("parent_links"),
    student_competency: await byStudent("student_competency"),
    precalc_teacher_ratings: await byStudent("precalc_teacher_ratings"),
    lesson_responses: await bounded(
      db.query("lesson_responses").withIndex("by_learner", (q) => q.eq("learnerId", studentId)),
    ),
    student_progress: await byUser("student_progress"),
    activity_submissions: await byUser("activity_submissions"),
    learning_evidence: await bounded(
      db.query("learning_evidence").withIndex("by_learner", (q) => q.eq("learnerId", studentId)),
    ),
    learning_evidence_receipts: await bounded(
      db
        .query("learning_evidence_receipts")
        .withIndex("by_learner_and_submission_id", (q) => q.eq("learnerId", studentId)),
    ),
    student_spreadsheet_responses: await byStudent("student_spreadsheet_responses"),
    activity_completions: await byStudent("activity_completions"),
    srs_cards: await byStudent("srs_cards"),
    srs_review_log: await byStudent("srs_review_log"),
    srs_sessions: await byStudent("srs_sessions"),
    skill_answers: await byStudent("skill_answers"),
    study_sessions: await byUser("study_sessions"),
    im3_skill_attempts: await byUser("im3_skill_attempts"),
    prerequisite_attempts: await bounded(
      db
        .query("prerequisite_attempts")
        .withIndex("by_user_and_course", (q) => q.eq("userId", studentId)),
    ),
    practice_test_results: await byUser("practice_test_results"),
    term_mastery: await byUser("term_mastery"),
    due_reviews: await byUser("due_reviews"),
    study_preferences: await byUser("study_preferences"),
    placement_results: await byStudent("placement_results"),
    chatbot_rate_limits: await byUser("chatbot_rate_limits"),
    student_misconception_state: await bounded(
      db
        .query("student_misconception_state")
        .withIndex("by_student_status", (q) => q.eq("studentId", studentId)),
    ),
  };
  // This shared array has no student index. Check even imports from former classes.
  const imports = await bounded(db.query("roster_imports").withIndex("by_creation_time"));
  const rosterImports = imports.filter((row) => row.createdStudentIds.includes(studentId));
  return { profile, records, rosterImports };
}

// Some submission and preference fields contain arbitrary nested values.
function exportValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(exportValue);
  if (!value || typeof value !== "object" || value instanceof ArrayBuffer) return value;
  return exportRow(value);
}

function exportRow(row: object): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(row)
      .filter(
        ([key]) =>
          !/^[$_]|password|passcode|passphrase|salt|secret|token|credential|api[_-]?key|private[_-]?key|authorization|cookie|metadata|idempotencyKey|resetCode|inviteCode|classCode/i.test(
            key,
          ),
      )
      .map(([key, value]) => [key, exportValue(value)]),
  );
}

export async function exportStudentHandler(
  ctx: QueryCtx,
  { studentId }: { studentId: Id<"profiles"> },
) {
  const { profile, records, rosterImports } = await readStudent(ctx, studentId);
  const { username, organizationId, displayName, createdAt, updatedAt } = profile;
  return {
    profile: {
      studentId,
      username,
      role: "student" as const,
      organizationId,
      displayName,
      createdAt,
      updatedAt,
    },
    records: Object.fromEntries(
      Object.entries(records).map(([table, rows]) => [
        table,
        rows.map((row): Record<string, unknown> => ({
          ...exportRow(row),
          recordId: row._id,
          recordCreatedAt: row._creationTime,
        })),
      ]),
    ),
    rosterImports: rosterImports.map(({ classId, importedAt }) => ({ classId, importedAt })),
  };
}

export const exportStudent = internalQuery({
  args: { studentId: v.id("profiles") },
  returns: v.object({
    profile: v.object({
      studentId: v.id("profiles"),
      username: v.string(),
      role: v.literal("student"),
      organizationId: v.id("organizations"),
      displayName: v.optional(v.string()),
      createdAt: v.number(),
      updatedAt: v.number(),
    }),
    records: v.record(v.string(), v.array(v.record(v.string(), v.any()))),
    rosterImports: v.array(v.object({ classId: v.id("classes"), importedAt: v.number() })),
  }),
  handler: exportStudentHandler,
});

export async function deleteStudentHandler(
  ctx: MutationCtx,
  { studentId, confirmUsername }: { studentId: Id<"profiles">; confirmUsername: string },
) {
  if (!confirmUsername) throw new Error("Confirm the student's username.");
  const { profile, records, rosterImports } = await readStudent(ctx, studentId, confirmUsername);
  // The sign-in counter belongs to the username. Refuse ambiguous names before writing.
  const owners = await ctx.db
    .query("profiles")
    .withIndex("by_username", (q) => q.eq("username", profile.username))
    .take(2);
  const credentials = await ctx.db
    .query("auth_credentials")
    .withIndex("by_profile", (q) => q.eq("profileId", studentId))
    .take(2);
  const byName = await ctx.db
    .query("auth_credentials")
    .withIndex("by_username", (q) => q.eq("username", profile.username))
    .take(2);
  if (
    owners.length !== 1 ||
    owners[0]._id !== studentId ||
    credentials.length > 1 ||
    byName.length !== credentials.length ||
    byName[0]?._id !== credentials[0]?._id ||
    credentials.some(
      (row) => row.role !== "student" || row.organizationId !== profile.organizationId,
    )
  )
    throw new Error("Resolve the account conflict before deletion.");
  const attempts = await ctx.db
    .query("login_attempts")
    .withIndex("by_username", (q) => q.eq("username", profile.username))
    .unique();
  for (const row of rosterImports) {
    await ctx.db.patch("roster_imports", row._id, {
      createdStudentIds: row.createdStudentIds.filter((id) => id !== studentId),
    });
  }
  for (const table of Object.keys(records) as (keyof typeof records)[]) {
    for (const row of records[table]) await ctx.db.delete(table, row._id);
  }
  if (attempts) await ctx.db.delete("login_attempts", attempts._id);
  if (credentials[0]) await ctx.db.delete("auth_credentials", credentials[0]._id);
  await ctx.db.delete("profiles", studentId);
  return null;
}

export const deleteStudent = internalMutation({
  args: { studentId: v.id("profiles"), confirmUsername: v.string() },
  returns: v.null(),
  handler: deleteStudentHandler,
});
