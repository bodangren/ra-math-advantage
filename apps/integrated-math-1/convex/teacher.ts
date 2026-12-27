import { normalizeClassCode } from "@math-platform/core-auth/class-code";
import { internalMutation, internalQuery, type QueryCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { activeAccount, activeProfile } from "./auth";
import { translationWork } from "./activities";
import {
  assignedLessons,
  assignmentCheckpoint,
  findActivity,
  membership,
  publishedLesson,
  verifiedAttempt,
} from "./student";
import { lessonPractice } from "../lib/lesson-practice";
import tasks from "../curriculum/lesson-practice.json";
import { ConvexError, type Infer, v } from "convex/values";

async function requireTeacher(ctx: QueryCtx, id: Id<"profiles">) {
  const teacher = await activeProfile(ctx, id);
  if (!teacher || teacher.role === "student") throw new ConvexError("not_allowed");
  return teacher;
}

export const resetStudentPassword = internalMutation({
  args: {
    teacherId: v.id("profiles"),
    organizationId: v.id("organizations"),
    classId: v.id("classes"),
    studentId: v.id("profiles"),
    passwordHash: v.string(),
    passwordSalt: v.string(),
    passwordHashIterations: v.number(),
  },
  returns: v.boolean(),
  handler: async (ctx, { teacherId, organizationId, classId, studentId, ...passwordFields }) => {
    const teacher = await activeProfile(ctx, teacherId);
    if (!teacher || teacher.role === "student" || teacher.organizationId !== organizationId)
      return false;
    const classroom = await ctx.db.get(classId);
    if (!classroom || classroom.archived || classroom.teacherId !== teacherId) return false;
    const [enrollment, duplicate] = await ctx.db
      .query("class_enrollments")
      .withIndex("by_class_and_student", (q) => q.eq("classId", classId).eq("studentId", studentId))
      .take(2);
    if (duplicate || enrollment?.status !== "active") return false;
    const student = await activeAccount(ctx, studentId);
    if (student?.profile.role !== "student" || student.profile.organizationId !== organizationId)
      return false;
    await ctx.db.patch(student.credentialId, { ...passwordFields, updatedAt: Date.now() });
    return true;
  },
});

export const createClass = internalMutation({
  args: { teacherId: v.id("profiles"), name: v.string(), joinCode: v.string() },
  returns: v.id("classes"),
  handler: async (ctx, { teacherId, name, joinCode }) => {
    await requireTeacher(ctx, teacherId);
    if (!name.trim() || name.length > 100 || normalizeClassCode(joinCode) !== joinCode)
      throw new ConvexError("invalid_class");
    const existing = await ctx.db
      .query("classes")
      .withIndex("by_join_code", (q) => q.eq("joinCode", joinCode))
      .first();
    if (existing) throw new ConvexError("code_in_use");
    const now = Date.now();
    return ctx.db.insert("classes", {
      teacherId,
      name: name.trim(),
      joinCode,
      archived: false,
      createdAt: now,
      updatedAt: now,
    });
  },
});

async function availableClass(ctx: QueryCtx, classId: Id<"classes">, school: Id<"organizations">) {
  const classroom = await ctx.db.get(classId);
  if (!classroom || classroom.archived) return null;
  const teacher = await activeProfile(ctx, classroom.teacherId);
  return teacher && teacher.role !== "student" && teacher.organizationId === school
    ? classroom
    : null;
}

export const joinClass = internalMutation({
  args: { studentId: v.id("profiles"), classCode: v.string() },
  returns: v.union(
    v.id("classes"),
    v.object({
      error: v.union(
        v.literal("invalid_class"),
        v.literal("enrollment_closed"),
        v.literal("limited"),
      ),
    }),
  ),
  handler: async (ctx, { studentId, classCode }) => {
    const account = await activeAccount(ctx, studentId);
    if (account?.profile.role !== "student") throw new ConvexError("not_allowed");
    const credential = await ctx.db.get(account.credentialId);
    if (!credential) throw new ConvexError("not_allowed");
    const now = Date.now();
    const previous = credential.classJoinWindow;
    const current = previous && now - previous.start < 60_000 ? previous : { start: now, count: 0 };
    if (current.count >= 10) return { error: "limited" } as const;
    await ctx.db.patch(account.credentialId, {
      classJoinWindow: { start: current.start, count: current.count + 1 },
    });
    // Return expected failures so the mutation commits the attempt counter.
    const code = normalizeClassCode(classCode);
    if (!code) return { error: "invalid_class" } as const;
    const [cls, duplicate] = await ctx.db
      .query("classes")
      .withIndex("by_join_code", (q) => q.eq("joinCode", code))
      .take(2);
    if (!cls || duplicate || !(await availableClass(ctx, cls._id, account.profile.organizationId)))
      return { error: "invalid_class" } as const;
    const classId = cls._id;
    const existing = await ctx.db
      .query("class_enrollments")
      .withIndex("by_class_and_student", (q) => q.eq("classId", classId).eq("studentId", studentId))
      .unique();
    if (existing) {
      if (existing.status !== "active") return { error: "enrollment_closed" } as const;
      return classId;
    }
    await ctx.db.insert("class_enrollments", {
      studentId,
      classId,
      status: "active",
      enrolledAt: now,
      createdAt: now,
      updatedAt: now,
    });
    return classId;
  },
});

async function publishedTask(ctx: QueryCtx, slug: string) {
  if (!Object.hasOwn(tasks, slug)) return null;
  const match = await publishedLesson(ctx, slug);
  if (!match) return null;
  const task = lessonPractice(slug, {
    title: match.published.title ?? "",
    version: match.published.version,
  });
  return task
    ? {
        lessonId: match.lesson._id,
        versionId: match.published._id,
        item: task,
        slug,
        title: task.title,
      }
    : null;
}
export const assignLesson = internalMutation({
  args: { teacherId: v.id("profiles"), classId: v.id("classes"), slug: v.string() },
  returns: v.id("class_lessons"),
  handler: async (ctx, { teacherId, classId, slug }) => {
    await requireTeacher(ctx, teacherId);
    const classroom = await ctx.db.get(classId);
    if (!classroom || classroom.teacherId !== teacherId || classroom.archived)
      throw new ConvexError("not_allowed");
    const task = await publishedTask(ctx, slug);
    if (!task) throw new ConvexError("not_available");
    const lessonId = task.lessonId;
    const existing = await ctx.db
      .query("class_lessons")
      .withIndex("by_class_and_lesson", (q) => q.eq("classId", classId).eq("lessonId", lessonId))
      .unique();
    if (existing) return existing._id;
    const now = Date.now();
    return ctx.db.insert("class_lessons", { classId, lessonId, assignedAt: now, createdAt: now });
  },
});

// One ordered list for the 93 first-edition lessons. Never return the practice keys.
async function catalog(ctx: QueryCtx) {
  const lessons = await Promise.all(Object.keys(tasks).map((slug) => publishedTask(ctx, slug)));
  return lessons.filter((task) => task !== null);
}
const paperFollowUp = v.object({
  assignment: v.id("class_lessons"),
  attemptNumber: v.number(),
  outcome: v.union(v.literal("assisted"), v.literal("retry")),
});
const workedFollowUp = v.object({
  assignment: v.id("class_lessons"),
  attemptNumber: v.number(),
  stage: v.union(v.literal("step"), v.literal("retry"), v.literal("both")),
});

async function classWork(
  ctx: QueryCtx,
  classId: Id<"classes">,
  lessons: Awaited<ReturnType<typeof catalog>>,
  roster: Map<Id<"profiles">, number>,
  now: number,
) {
  const byLesson = await assignedLessons(ctx, classId);
  const available = [];
  const assignments = [];
  const latest = new Map(roster);
  const unfinished = new Map<Id<"profiles">, Id<"class_lessons">>();
  const paper = new Map<Id<"profiles">, Infer<typeof paperFollowUp>>();
  const worked = new Map<Id<"profiles">, Infer<typeof workedFollowUp>>();
  let paperLimited = false;
  // Reserve part of the 6,000 answer reads for students outside the recent class history.
  const limit = Math.min(250, Math.floor(4000 / byLesson.size));
  let remainingLookups = 2000;
  const unknown = new Set<Id<"profiles">>();
  for (const { lessonId, slug, title, versionId, item } of lessons) {
    const target = byLesson.get(lessonId);
    if (!target) {
      available.push({ slug, title });
      continue;
    }
    if (
      !Number.isSafeInteger(target.assignedAt) ||
      target.assignedAt < 0 ||
      target.assignedAt > now
    )
      continue;
    const id = target._id;
    assignments.push({ id, slug, title });
    if (!roster.size) continue;
    if (slug === "module-1-lesson-1") {
      const work = await translationWork(ctx, roster, target.assignedAt, now);
      for (const [student, date] of work) latest.set(student, Math.max(latest.get(student)!, date));
    }
    const match = await findActivity(ctx, versionId, id);
    if (!match) {
      for (const student of roster.keys()) unknown.add(student);
      continue;
    }
    const { activity } = match;
    const rows = activity
      ? await ctx.db
          .query("activity_submissions")
          .withIndex("by_activity", (q) => q.eq("activityId", activity._id))
          .order("desc")
          .take(limit)
      : [];
    const recent = new Map<Id<"profiles">, typeof rows>();
    for (const row of rows) {
      const history = recent.get(row.userId);
      if (history) history.push(row);
      else recent.set(row.userId, [row]);
    }
    await Promise.all(
      Array.from(roster, async ([student, enrolled]) => {
        let history = recent.get(student) ?? [];
        if (!history.length && activity && rows.length === limit) {
          if (!remainingLookups) {
            unknown.add(student);
            return;
          }
          remainingLookups--;
          history = await ctx.db
            .query("activity_submissions")
            .withIndex("by_user_and_activity", (q) =>
              q.eq("userId", student).eq("activityId", activity._id),
            )
            .order("desc")
            .take(1);
        }
        const row = history[0];
        const since = Math.max(enrolled, target.assignedAt);
        if (!row || row.submittedAt < since) {
          if (!unfinished.has(student)) unfinished.set(student, id);
          return;
        }
        const attempt = row.submittedAt <= now && verifiedAttempt(item, row);
        if (!attempt) {
          unknown.add(student);
          return;
        }
        const last = attempt.parts.at(-1)!;
        const time =
          last.stage === "checkpoint" ? row.submittedAt : Date.parse(last.answeredAt ?? "");
        if (!Number.isFinite(time) || time > now) unknown.add(student);
        else latest.set(student, Math.max(latest.get(student)!, time));
        if (attempt.state.stage !== "solved" && !unfinished.has(student))
          unfinished.set(student, id);

        // Use attempt order, not the date a teacher last edited an older paper result.
        let expected = attempt.state.attemptNumber;
        let foundPaper = false;
        for (const previous of history) {
          if (
            previous.attemptOrdinal !== expected ||
            previous.submittedAt < since ||
            previous.submittedAt > now
          )
            break;
          const verified = previous === row ? attempt : verifiedAttempt(item, previous);
          if (!verified) break;
          const result = previous.paper;
          if (result) {
            if (
              !Number.isSafeInteger(result.reviewedAt) ||
              result.reviewedAt < previous.submittedAt ||
              result.reviewedAt > now
            )
              break;
            if (!foundPaper && result.outcome !== "withdrawn") {
              foundPaper = true;
              if (result.outcome !== "independent" && !paper.has(student))
                paper.set(student, {
                  assignment: id,
                  attemptNumber: expected,
                  outcome: result.outcome,
                });
            }
          }
          // A teacher can check paper before the student finishes this attempt.
          // A later solution still needs a separate check.
          const independent = result?.outcome === "independent";
          const shown = verified.parts.filter(
            (part) =>
              part.worked &&
              (!independent || !part.answeredAt || Date.parse(part.answeredAt) > result.reviewedAt),
          );
          if (shown.length && !worked.has(student)) {
            worked.set(student, {
              assignment: id,
              attemptNumber: expected,
              stage: shown.length > 1 ? "both" : shown[0].stage === "step" ? "step" : "retry",
            });
          }
          if (independent || (foundPaper && worked.has(student))) return;
          if (--expected === 0) return;
        }
        // The bounded history did not resolve all follow-ups.
        paperLimited = true;
      }),
    );
  }
  const checkIns = Array.from(latest, ([studentId, date]) => ({
    studentId,
    inactive: !unknown.has(studentId) && now - date >= 7 * 24 * 60 * 60 * 1000,
    unfinished: unfinished.get(studentId),
    paper: paper.get(studentId),
    worked: worked.get(studentId),
  })).filter((row) => row.inactive || row.unfinished || row.paper || row.worked);
  return { available, assignments, checkIns, limited: unknown.size > 0, paperLimited };
}
const classFields = { id: v.id("classes"), name: v.string() };
const lessonFields = { slug: v.string(), title: v.string() };
const assignments = v.array(v.object({ id: v.id("class_lessons"), ...lessonFields }));
export const getTeacherDashboardData = internalQuery({
  args: { teacherId: v.id("profiles"), classId: v.optional(v.string()) },
  returns: v.object({
    classes: v.array(v.object(classFields)),
    selected: v.union(
      v.null(),
      v.object({
        ...classFields,
        joinCode: v.string(),
        students: v.array(
          v.object({ id: v.id("profiles"), username: v.string(), name: v.string() }),
        ),
        available: v.array(v.object(lessonFields)),
        assignments,
        checkIns: v.array(
          v.object({
            studentId: v.id("profiles"),
            inactive: v.boolean(),
            unfinished: v.optional(v.id("class_lessons")),
            paper: v.optional(paperFollowUp),
            worked: v.optional(workedFollowUp),
          }),
        ),
        limited: v.boolean(),
        paperLimited: v.boolean(),
      }),
    ),
  }),
  handler: async (ctx, { teacherId, classId }) => {
    const teacher = await requireTeacher(ctx, teacherId);
    const owned = await ctx.db
      .query("classes")
      .withIndex("by_teacher_and_archived", (q) =>
        q.eq("teacherId", teacherId).eq("archived", false),
      )
      .order("desc")
      .take(100);
    const classes = owned.map((c) => ({ id: c._id, name: c.name }));
    const selected = classId === undefined ? owned[0] : owned.find((c) => c._id === classId);
    if (!selected) return { classes, selected: null };
    const enrollments = await ctx.db
      .query("class_enrollments")
      .withIndex("by_class_and_status", (q) => q.eq("classId", selected._id).eq("status", "active"))
      .order("desc")
      .take(200);
    const now = Date.now();
    const roster = new Map<Id<"profiles">, number>();
    const users = await Promise.all(
      enrollments.map(async ({ studentId }) => {
        const student = await activeProfile(ctx, studentId);
        if (student?.role !== "student" || student.organizationId !== teacher.organizationId)
          return null;
        const enrolled = await membership(ctx, student, selected);
        if (!enrolled || !Number.isSafeInteger(enrolled) || enrolled > now) return null;
        roster.set(studentId, enrolled);
        return {
          id: studentId,
          username: student.username,
          name: student.displayName?.trim() || student.username,
        };
      }),
    );
    const students = users
      .filter((s) => s !== null)
      .sort((a, b) => a.name.localeCompare(b.name) || a.username.localeCompare(b.username));
    const work = await classWork(ctx, selected._id, await catalog(ctx), roster, now);
    return {
      classes,
      selected: {
        id: selected._id,
        name: selected.name,
        joinCode: selected.joinCode ?? "",
        students,
        ...work,
      },
    };
  },
});

export const getAssignments = internalQuery({
  args: { studentId: v.id("profiles"), asOf: v.number() },
  returns: v.array(
    v.object({
      ...classFields,
      assignments: v.array(
        v.object({
          id: v.id("class_lessons"),
          ...lessonFields,
          checkpoint: v.union(
            v.literal("not_started"),
            v.literal("in_progress"),
            v.literal("solved"),
          ),
        }),
      ),
    }),
  ),
  handler: async (ctx, { studentId, asOf }) => {
    const student = await activeProfile(ctx, studentId);
    if (student?.role !== "student") throw new ConvexError("not_allowed");
    const enrollments = await ctx.db
      .query("class_enrollments")
      .withIndex("by_student_and_status", (q) =>
        q.eq("studentId", studentId).eq("status", "active"),
      )
      .order("desc")
      .take(100);
    if (!enrollments.length) return [];
    const lessons = await catalog(ctx);
    const classes = [];
    for (const { classId } of enrollments) {
      const classroom = await availableClass(ctx, classId, student.organizationId);
      if (!classroom) continue;
      const enrolledAt = await membership(ctx, student, classroom);
      if (enrolledAt === null || enrolledAt > asOf) continue;
      const byLesson = await assignedLessons(ctx, classId);
      const work = await Promise.all(
        lessons.map(async (task) => {
          const target = byLesson.get(task.lessonId);
          if (!target) return null;
          const checkpoint = await assignmentCheckpoint(
            ctx,
            studentId,
            task,
            target,
            enrolledAt,
            asOf,
          );
          return checkpoint
            ? { id: target._id, slug: task.slug, title: task.title, checkpoint }
            : null;
        }),
      );
      const assignments = work.filter((task) => task !== null);
      classes.push({ id: classId, name: classroom.name, assignments });
    }
    return classes;
  },
});

export const canReviewAssessments = internalQuery({
  args: {
    userId: v.id("profiles"),
    username: v.string(),
    organizationId: v.id("organizations"),
    role: v.union(v.literal("teacher"), v.literal("admin")),
  },
  returns: v.boolean(),
  handler: async (ctx, args) => {
    const profile = await activeProfile(ctx, args.userId);
    return (
      profile !== null &&
      (profile.role === "teacher" || profile.role === "admin") &&
      profile.username === args.username &&
      profile.organizationId === args.organizationId &&
      profile.role === args.role
    );
  },
});
