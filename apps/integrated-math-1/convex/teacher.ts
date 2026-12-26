import { internalMutation, internalQuery, type QueryCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { activeAccount, activeProfile } from "./auth";
import { assignedLessons, assignmentCheckpoint, membership, publishedLesson } from "./student";
import { lessonPractice } from "../lib/lesson-practice";
import tasks from "../curriculum/lesson-practice.json";
import { ConvexError, v } from "convex/values";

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
    if (
      !name.trim() ||
      name.length > 100 ||
      joinCode.length < 12 ||
      joinCode.length > 80 ||
      joinCode.trim() !== joinCode
    )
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
  returns: v.id("classes"),
  handler: async (ctx, { studentId, classCode }) => {
    const student = await activeProfile(ctx, studentId);
    if (student?.role !== "student") throw new ConvexError("not_allowed");
    const code = classCode.trim();
    if (code.length < 12 || code.length > 80) throw new ConvexError("invalid_class");
    const [cls, duplicate] = await ctx.db
      .query("classes")
      .withIndex("by_join_code", (q) => q.eq("joinCode", code))
      .take(2);
    if (!cls || duplicate || !(await availableClass(ctx, cls._id, student.organizationId)))
      throw new ConvexError("invalid_class");
    const classId = cls._id;
    const existing = await ctx.db
      .query("class_enrollments")
      .withIndex("by_class_and_student", (q) => q.eq("classId", classId).eq("studentId", studentId))
      .unique();
    if (existing) {
      if (existing.status !== "active") throw new ConvexError("enrollment_closed");
      return classId;
    }
    const now = Date.now();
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
async function classWork(
  ctx: QueryCtx,
  classId: Id<"classes">,
  lessons: Awaited<ReturnType<typeof catalog>>,
) {
  const byLesson = await assignedLessons(ctx, classId);
  const available = [];
  const assignments = [];
  for (const { lessonId, slug, title } of lessons) {
    const id = byLesson.get(lessonId)?._id;
    if (id) assignments.push({ id, slug, title });
    else available.push({ slug, title });
  }
  return { available, assignments };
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
    const selected = owned.find((c) => c._id === classId);
    if (!selected) return { classes, selected: null };
    const enrollments = await ctx.db
      .query("class_enrollments")
      .withIndex("by_class_and_status", (q) => q.eq("classId", selected._id).eq("status", "active"))
      .order("desc")
      .take(200);
    const users = await Promise.all(enrollments.map((e) => activeProfile(ctx, e.studentId)));
    const students = users
      .flatMap((s) =>
        s?.role === "student" && s.organizationId === teacher.organizationId
          ? [{ id: s._id, username: s.username, name: s.displayName ?? s.username }]
          : [],
      )
      .sort((a, b) => a.name.localeCompare(b.name) || a.username.localeCompare(b.username));
    const work = await classWork(ctx, selected._id, await catalog(ctx));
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
