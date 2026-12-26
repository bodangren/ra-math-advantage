import { normalizeClassCode } from "@math-platform/core-auth/class-code";
import { v, ConvexError } from "convex/values";
import { internalMutation, internalQuery } from "./_generated/server";
import type { QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { activeAccount, consumeAttempt, hasActiveCredential } from "./auth";
import { independentText, originalSection } from "./seed/lesson_content";
import lessons from "../curriculum/lessons.json";
import paper from "../curriculum/independent-paper.json";

export async function teacherAccount(ctx: Pick<QueryCtx, "db">, teacherId: Id<"profiles">) {
  const teacher = await activeAccount(ctx, teacherId);
  if (!teacher || teacher.role === "student") throw new ConvexError("not_allowed");
  return teacher;
}
export async function teacherClass(
  ctx: Pick<QueryCtx, "db">,
  teacherId: Id<"profiles">,
  classId: Id<"classes">,
) {
  await teacherAccount(ctx, teacherId);
  const classroom = await ctx.db.get(classId);
  if (!classroom || classroom.teacherId !== teacherId || classroom.archived)
    throw new ConvexError("not_allowed");
  return classroom;
}
export const createClass = internalMutation({
  args: { teacherId: v.id("profiles"), name: v.string(), joinCode: v.string() },
  returns: v.id("classes"),
  handler: async (ctx, args) => {
    await teacherAccount(ctx, args.teacherId);
    if (
      !args.name.trim() ||
      args.name.length > 100 ||
      normalizeClassCode(args.joinCode) !== args.joinCode
    )
      throw new ConvexError("invalid_class");
    if (
      await ctx.db
        .query("classes")
        .withIndex("by_join_code", (q) => q.eq("joinCode", args.joinCode))
        .first()
    )
      throw new ConvexError("code_in_use");
    const now = Date.now();
    return ctx.db.insert("classes", {
      teacherId: args.teacherId,
      name: args.name.trim(),
      joinCode: args.joinCode,
      archived: false,
      createdAt: now,
      updatedAt: now,
    });
  },
});
export const assignLesson = internalMutation({
  args: {
    teacherId: v.id("profiles"),
    classId: v.id("classes"),
    lessonId: v.id("lessons"),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await teacherClass(ctx, args.teacherId, args.classId);
    const published = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson_status_version", (q) =>
        q.eq("lessonId", args.lessonId).eq("status", "published"),
      )
      .order("desc")
      .first();
    if (!published) throw new ConvexError("not_available");
    const existing = await ctx.db
      .query("class_lessons")
      .withIndex("by_class_and_lesson", (q) =>
        q.eq("classId", args.classId).eq("lessonId", args.lessonId),
      )
      .unique();
    if (!existing) {
      const now = Date.now();
      await ctx.db.insert("class_lessons", {
        classId: args.classId,
        lessonId: args.lessonId,
        assignedAt: now,
        createdAt: now,
      });
    }
    return null;
  },
});
// A lesson ID survives changes to its student prompt. Match the published text before showing a key.
async function assignedPaper(ctx: QueryCtx, lessonId: Id<"lessons">) {
  const lesson = await ctx.db.get(lessonId);
  if (!lesson || !Object.hasOwn(paper, lesson.slug)) return null;
  const task = paper[lesson.slug as keyof typeof paper];
  const source = lessons
    .find((row) => row.slug === lesson.slug)
    ?.phases.find((p) => p.phaseType === "independent_practice");
  if (!source) return null;
  const [version, duplicate] = await ctx.db
    .query("lesson_versions")
    .withIndex("by_lesson_status_version", (q) =>
      q.eq("lessonId", lessonId).eq("status", "published"),
    )
    .take(2);
  if (!version || duplicate) return null;
  const [phase, extra] = await ctx.db
    .query("phase_versions")
    .withIndex("by_lesson_version_and_phase", (q) =>
      q.eq("lessonVersionId", version._id).eq("phaseNumber", source.phaseNumber),
    )
    .take(2);
  if (phase?.phaseType !== "independent_practice" || extra) return null;
  const [section, more] = await ctx.db
    .query("phase_sections")
    .withIndex("by_phase_version", (q) => q.eq("phaseVersionId", phase._id))
    .take(2);
  if (
    more ||
    section?.sectionType !== "text" ||
    (section.content?.markdown !== independentText(task.prompt, source.markdown) &&
      !originalSection(lesson, version, phase, [section]))
  )
    return null;
  return { lessonId, ...task };
}

export function studentLabel({
  displayName,
  username,
}: Pick<Doc<"profiles">, "displayName" | "username">) {
  const name = displayName?.trim();
  return name && name !== username ? `${name} (@${username})` : username;
}

// Enrollment keeps the teacher's access to saved work when sign-in is unavailable.
export async function rosterStudent(ctx: QueryCtx, student: Doc<"profiles">) {
  return {
    id: student._id,
    name: studentLabel(student),
    ...((await hasActiveCredential(ctx, student)) ? {} : { signInUnavailable: true as const }),
  };
}

export const getClass = internalQuery({
  args: {
    teacherId: v.id("profiles"),
    classId: v.id("classes"),
    cursor: v.optional(v.string()),
  },
  returns: v.object({
    id: v.id("classes"),
    name: v.string(),
    joinCode: v.string(),
    nextCursor: v.union(v.null(), v.string()),
    students: v.array(
      v.object({
        id: v.id("profiles"),
        name: v.string(),
        signInUnavailable: v.optional(v.literal(true)),
      }),
    ),
    assignedLessonIds: v.array(v.id("lessons")),
    paperTasks: v.array(
      v.object({
        lessonId: v.id("lessons"),
        prompt: v.string(),
        solution: v.string(),
        criteria: v.string(),
      }),
    ),
  }),
  handler: async (ctx, args) => {
    const classroom = await teacherClass(ctx, args.teacherId, args.classId);
    const teacher = await teacherAccount(ctx, args.teacherId);
    const page = await ctx.db
      .query("class_enrollments")
      .withIndex("by_class", (q) => q.eq("classId", args.classId))
      .paginate({ numItems: 50, cursor: args.cursor ?? null });
    const enrollments = page.page;
    const users = await Promise.all(
      enrollments.filter((e) => e.status === "active").map((e) => ctx.db.get(e.studentId)),
    );
    const assignments = await ctx.db
      .query("class_lessons")
      .withIndex("by_class_and_lesson", (q) => q.eq("classId", args.classId))
      .take(200);
    return {
      nextCursor: page.isDone ? null : page.continueCursor,
      id: classroom._id,
      name: classroom.name,
      joinCode: classroom.joinCode ?? "",
      students: await Promise.all(
        users
          .filter(
            (u): u is NonNullable<typeof u> =>
              u !== null && u.role === "student" && u.organizationId === teacher.organizationId,
          )
          .map((u) => rosterStudent(ctx, u)),
      ),
      assignedLessonIds: assignments.map((a) => a.lessonId),
      paperTasks: (
        await Promise.all(assignments.map((a) => assignedPaper(ctx, a.lessonId)))
      ).filter((task) => task !== null),
    };
  },
});

export const joinClass = internalMutation({
  args: { studentId: v.id("profiles"), classCode: v.string() },
  returns: v.union(
    v.null(),
    v.object({
      error: v.union(
        v.literal("invalid_class"),
        v.literal("enrollment_closed"),
        v.literal("limited"),
      ),
    }),
  ),
  handler: async (ctx, args) => {
    const student = await activeAccount(ctx, args.studentId);
    if (!student || student.role !== "student") throw new ConvexError("not_allowed");
    // Return expected failures so the mutation commits the attempt counters.
    const attempt = await consumeAttempt(ctx, { username: student._id, operation: "join" });
    if (!attempt.allowed) return { error: "limited" } as const;
    const classCode = normalizeClassCode(args.classCode);
    if (!classCode) return { error: "invalid_class" } as const;
    const [classroom, duplicate] = await ctx.db
      .query("classes")
      .withIndex("by_join_code", (q) => q.eq("joinCode", classCode))
      .take(2);
    const teacher =
      classroom && !classroom.archived ? await activeAccount(ctx, classroom.teacherId) : null;
    if (
      duplicate ||
      !classroom ||
      !teacher ||
      teacher.role === "student" ||
      teacher.organizationId !== student.organizationId
    )
      return { error: "invalid_class" } as const;
    const existing = await ctx.db
      .query("class_enrollments")
      .withIndex("by_class_and_student", (q) =>
        q.eq("classId", classroom._id).eq("studentId", student._id),
      )
      .unique();
    if (existing) {
      if (existing.status !== "active") return { error: "enrollment_closed" } as const;
      return null;
    }
    const now = Date.now();
    await ctx.db.insert("class_enrollments", {
      classId: classroom._id,
      studentId: student._id,
      status: "active",
      enrolledAt: now,
      createdAt: now,
      updatedAt: now,
    });
    return null;
  },
});
