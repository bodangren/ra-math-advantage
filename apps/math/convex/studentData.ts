import { v } from "convex/values";
import type { OrderedQuery } from "convex/server";
import type { DataModel, Id, TableNames } from "./_generated/dataModel";
import {
  internalMutation,
  internalQuery,
  type MutationCtx,
  type QueryCtx,
} from "./_generated/server";

/** Convex reads 32,000 rows and writes 16,000 rows in one transaction. */
const EXPORT_ROWS = 1_000;
const DELETE_ROWS = 14_000;

/** All work of one student. Each entry is one table and its index on the student. */
const tables = {
  class_enrollments: ["by_student", "studentId"],
  parent_links: ["by_student", "studentId"],
  student_competency: ["by_student", "studentId"],
  precalc_teacher_ratings: ["by_student", "studentId"],
  lesson_responses: ["by_learner", "learnerId"],
  student_progress: ["by_user", "userId"],
  activity_submissions: ["by_user", "userId"],
  learning_evidence: ["by_learner", "learnerId"],
  learning_evidence_receipts: ["by_learner_and_submission_id", "learnerId"],
  student_spreadsheet_responses: ["by_student", "studentId"],
  activity_completions: ["by_student", "studentId"],
  srs_cards: ["by_student", "studentId"],
  srs_review_log: ["by_student", "studentId"],
  srs_sessions: ["by_student", "studentId"],
  skill_answers: ["by_student", "studentId"],
  study_sessions: ["by_user", "userId"],
  im3_skill_attempts: ["by_user", "userId"],
  prerequisite_attempts: ["by_user_and_course", "userId"],
  practice_test_results: ["by_user", "userId"],
  term_mastery: ["by_user", "userId"],
  due_reviews: ["by_user", "userId"],
  study_preferences: ["by_user", "userId"],
  placement_results: ["by_student", "studentId"],
  chatbot_rate_limits: ["by_user", "userId"],
  student_misconception_state: ["by_student_status", "studentId"],
} as const satisfies Partial<Record<TableNames, readonly [string, string]>>;
type Table = keyof typeof tables;
const tableNames = Object.keys(tables) as Table[];

function rowsOf(ctx: QueryCtx, table: Table, studentId: Id<"profiles">) {
  const [index, field] = tables[table];
  // The table list names each index. The type of a query over several tables is too wide for this.
  const query = ctx.db.query(table) as unknown as {
    withIndex: (
      name: string,
      range: (q: { eq: (field: string, value: string) => unknown }) => unknown,
    ) => OrderedQuery<DataModel[Table]>;
  };
  return query.withIndex(index, (q) => q.eq(field, studentId));
}

// Operator only.
async function readStudent(ctx: QueryCtx, studentId: Id<"profiles">) {
  const profile = await ctx.db.get("profiles", studentId);
  if (!profile || profile.role !== "student") throw new Error("Student not found.");
  // This shared array has no student index. Check even imports from former classes.
  const imports = await ctx.db.query("roster_imports").withIndex("by_creation_time").take(1_001);
  if (imports.length > 1_000) throw new Error("The roster imports exceed the transaction limit.");
  return {
    profile,
    rosterImports: imports.filter((row) => row.createdStudentIds.includes(studentId)),
  };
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

const exportRecord = (row: { _id: string; _creationTime: number }): Record<string, unknown> => ({
  ...exportRow(row),
  recordId: row._id,
  recordCreatedAt: row._creationTime,
});

export async function exportStudentHandler(
  ctx: QueryCtx,
  { studentId }: { studentId: Id<"profiles"> },
) {
  const { profile, rosterImports } = await readStudent(ctx, studentId);
  const records: Record<string, Record<string, unknown>[]> = {};
  const more: Table[] = [];
  for (const table of tableNames) {
    const rows = await rowsOf(ctx, table, studentId).take(EXPORT_ROWS + 1);
    if (rows.length > EXPORT_ROWS) more.push(table);
    else records[table] = rows.map(exportRecord);
  }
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
    records,
    // These tables have too many rows for one transaction. exportRecords reads them in pages.
    more,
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
    more: v.array(v.string()),
    rosterImports: v.array(v.object({ classId: v.id("classes"), importedAt: v.number() })),
  }),
  handler: exportStudentHandler,
});

export async function exportRecordsHandler(
  ctx: QueryCtx,
  { studentId, table, cursor }: { studentId: Id<"profiles">; table: string; cursor: string | null },
) {
  if (!(table in tables)) throw new Error("Unknown table.");
  const { page, isDone, continueCursor } = await rowsOf(ctx, table as Table, studentId).paginate({
    cursor,
    numItems: EXPORT_ROWS,
  });
  return { rows: page.map(exportRecord), cursor: isDone ? null : continueCursor };
}

/** One page of a table that is too large for exportStudent. */
export const exportRecords = internalQuery({
  args: {
    studentId: v.id("profiles"),
    table: v.string(),
    cursor: v.union(v.string(), v.null()),
  },
  returns: v.object({
    rows: v.array(v.record(v.string(), v.any())),
    cursor: v.union(v.string(), v.null()),
  }),
  handler: exportRecordsHandler,
});

/**
 * Deletes the account and all work of one student. A student with more than 14,000 rows needs more
 * than one call. The first call closes the account. Repeat the call until the result is "deleted".
 */
export async function deleteStudentHandler(
  ctx: MutationCtx,
  { studentId, confirmUsername }: { studentId: Id<"profiles">; confirmUsername: string },
) {
  if (!confirmUsername) throw new Error("Confirm the student's username.");
  const { profile, rosterImports } = await readStudent(ctx, studentId);
  if (confirmUsername !== profile.username)
    throw new Error("The username does not match this student.");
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
  if (attempts) await ctx.db.delete("login_attempts", attempts._id);
  if (credentials[0]) await ctx.db.delete("auth_credentials", credentials[0]._id);
  let remaining = DELETE_ROWS;
  for (const table of tableNames) {
    const rows = await rowsOf(ctx, table, studentId).take(remaining + 1);
    for (const row of rows.slice(0, remaining)) await ctx.db.delete(table, row._id);
    if (rows.length > remaining) return "repeat" as const;
    remaining -= rows.length;
  }
  await ctx.db.delete("profiles", studentId);
  return "deleted" as const;
}

export const deleteStudent = internalMutation({
  args: { studentId: v.id("profiles"), confirmUsername: v.string() },
  returns: v.union(v.literal("deleted"), v.literal("repeat")),
  handler: deleteStudentHandler,
});
