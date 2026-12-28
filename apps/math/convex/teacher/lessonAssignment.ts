import {
  internalMutation,
  internalQuery,
  type MutationCtx,
  type QueryCtx,
} from "../_generated/server";
import { courseOf, courseLessons } from "../lib/courses";
import { isCourseKey } from "../../lib/courses/registry";
import type { MathCourse } from "@math-platform/math-content/knowledge-space";
import { v } from "convex/values";
import { Id, type Doc } from "../_generated/dataModel";

/**
 * Retrieves an authorized teacher profile for a user.
 * @param {QueryCtx | MutationCtx} ctx - The query or mutation context
 * @param {Id<"profiles">} userId - The profile ID to check
 * @returns {Promise<Doc<"profiles"> | null>} The teacher/admin profile, or null if not authorized
 */
async function getAuthorizedTeacher(
  ctx: QueryCtx | MutationCtx,
  userId: Id<"profiles">,
): Promise<Doc<"profiles"> | null> {
  const teacher = await ctx.db.get("profiles", userId);
  if (
    !teacher ||
    teacher.metadata?.isDeactivated ||
    (teacher.role !== "teacher" && teacher.role !== "admin")
  ) {
    return null;
  }
  return teacher;
}

async function assignmentLesson(
  ctx: MutationCtx,
  args: {
    userId: Id<"profiles">;
    classId: Id<"classes">;
    lessonId: Id<"lessons">;
    courseKey?: string;
  },
) {
  const courseKey = courseOf(args);
  const teacher = await getAuthorizedTeacher(ctx, args.userId);
  const classroom = teacher && (await ctx.db.get("classes", args.classId));
  if (
    !isCourseKey(courseKey) ||
    !classroom ||
    classroom.archived ||
    classroom.teacherId !== args.userId ||
    courseOf(classroom) !== courseKey
  ) {
    throw new Error("Unauthorized: teacher does not own this class");
  }
  const lesson = await ctx.db.get("lessons", args.lessonId);
  if (lesson && courseOf(lesson) !== courseKey)
    throw new Error("This lesson is not available for assignment.");
  return lesson;
}

export interface ClassWithLessons {
  courseKey: MathCourse;
  classId: string;
  className: string;
  startUnit?: number;
  assignedLessonIds: string[];
  assignedLessonTitles?: Record<string, string>;
}

/**
 * Retrieves classes owned by a teacher with their assigned lesson IDs.
 * @param {QueryCtx} ctx - The query context
 * @param {{ userId: Id<"profiles"> }} args - The teacher user ID
 * @returns {Promise<ClassWithLessons[]>} Array of classes with their assigned lesson IDs
 */
export async function getTeacherClassesWithLessonsHandler(
  ctx: QueryCtx,
  args: {
    userId: Id<"profiles">;
    courseKey?: string;
    allCourses?: boolean;
    titlesForClassId?: string | null;
  },
): Promise<ClassWithLessons[]> {
  const teacher = await getAuthorizedTeacher(ctx, args.userId);
  if (!teacher) {
    return [];
  }

  const classes = await ctx.db
    .query("classes")
    .withIndex("by_teacher", (q) => q.eq("teacherId", teacher._id))
    .collect();

  const allCourses = args.allCourses && args.courseKey === undefined;
  const activeClasses = classes.filter(
    (c) => !c.archived && (allCourses || courseOf(c) === courseOf(args)),
  );

  const result: ClassWithLessons[] = [];

  for (const cls of activeClasses) {
    const courseKey = courseOf(cls);
    if (!isCourseKey(courseKey)) continue;
    const classLessons = await ctx.db
      .query("class_lessons")
      .withIndex("by_class_and_lesson", (q) => q.eq("classId", cls._id))
      .collect();

    const lessons = await Promise.all(
      classLessons.map(({ lessonId }) => ctx.db.get("lessons", lessonId)),
    );
    const row: ClassWithLessons = {
      courseKey,
      classId: cls._id,
      className: cls.name,
      ...(cls.startUnit !== undefined && { startUnit: cls.startUnit }),
      // Retain missing lessons so the teacher can remove the obsolete assignment.
      assignedLessonIds: classLessons.flatMap(({ lessonId }, i) =>
        !lessons[i] || courseOf(lessons[i]) === courseKey ? [lessonId] : [],
      ),
    };
    // The assignment page selects the first active class when the URL omits the class.
    if (
      args.titlesForClassId === cls._id ||
      (args.titlesForClassId === null && result.length === 0)
    ) {
      const titles: Record<string, string> = {};
      for (const lesson of lessons) {
        if (!lesson || courseOf(lesson) !== courseKey) continue;
        const author = lesson.metadata?.authoringTeacherId;
        if (author === undefined || author === teacher._id) titles[lesson._id] = lesson.title;
      }
      row.assignedLessonTitles = titles;
    }
    result.push(row);
  }

  return result;
}

/**
 * Retrieves classes owned by a teacher with their assigned lesson IDs.
 * @param {QueryCtx} ctx - The query context
 * @param {{ userId: Id<"profiles"> }} args - The teacher user ID
 * @returns {Promise<ClassWithLessons[]>} Array of classes with their assigned lesson IDs
 */
export const getTeacherClassesWithLessons = internalQuery({
  args: {
    userId: v.id("profiles"),
    courseKey: v.optional(v.string()),
    allCourses: v.optional(v.boolean()),
    titlesForClassId: v.optional(v.union(v.string(), v.null())),
  },
  handler: getTeacherClassesWithLessonsHandler,
});

export interface LessonInfo {
  lessonId: string;
  title: string;
  slug: string;
  unitNumber: number;
  orderIndex: number;
}

/** Shared lessons keep their published version while a revision is in draft. */
export async function getAssignableVersion(
  ctx: QueryCtx | MutationCtx,
  lesson: Doc<"lessons">,
  userId: Id<"profiles">,
) {
  const author = lesson.metadata?.authoringTeacherId;
  if (author !== undefined) {
    // Match the owner and current edition checks in assignAuthoredLessonHandler.
    if (author !== userId) return null;
    const latest = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson", (q) => q.eq("lessonId", lesson._id))
      .order("desc")
      .first();
    return latest?.status === "published" ? latest : null;
  }

  return ctx.db
    .query("lesson_versions")
    .withIndex("by_lesson_and_version", (q) => q.eq("lessonId", lesson._id))
    .order("desc")
    .filter((q) => q.eq(q.field("status"), "published"))
    .first();
}

/** Call after checking the active teacher. The index keeps lessons in curriculum order. */
export async function getModuleEditions(
  ctx: QueryCtx,
  userId: Id<"profiles">,
  unitNumber?: number,
  courseKey = "im3",
) {
  const lessons = (await courseLessons(ctx, courseKey)).filter(
    (lesson) => unitNumber === undefined || lesson.unitNumber === unitNumber,
  );
  const editions = await Promise.all(
    lessons.map(async (lesson) => {
      const version = await getAssignableVersion(ctx, lesson, userId);
      return version ? { lesson, version } : null;
    }),
  );
  return editions.filter((edition) => edition !== null);
}

/** Lists the published lessons this teacher can assign, in curriculum order. */
export async function getAvailableLessonsHandler(
  ctx: QueryCtx,
  args: { userId: Id<"profiles">; courseKey?: string },
): Promise<LessonInfo[]> {
  if (!(await getAuthorizedTeacher(ctx, args.userId))) return [];
  const editions = await getModuleEditions(ctx, args.userId, undefined, args.courseKey);
  return editions.map(({ lesson, version }) => ({
    lessonId: lesson._id,
    title: version.title ?? lesson.title,
    slug: lesson.slug,
    unitNumber: lesson.unitNumber,
    orderIndex: lesson.orderIndex,
  }));
}

export const getAvailableLessons = internalQuery({
  args: { userId: v.id("profiles"), courseKey: v.optional(v.string()) },
  handler: getAvailableLessonsHandler,
});

export interface AssignLessonResult {
  success: boolean;
  alreadyExists?: boolean;
}

/**
 * Assigns a lesson to a class owned by the teacher.
 * @param {MutationCtx} ctx - The mutation context
 * @param {{ userId: Id<"profiles">; classId: Id<"classes">; lessonId: Id<"lessons"> }} args - The teacher user ID, class ID, and lesson ID
 * @returns {Promise<AssignLessonResult>} Result indicating success and whether the assignment already existed
 * @throws Error if the teacher does not own the class
 */
export async function assignLessonToClassHandler(
  ctx: MutationCtx,
  args: {
    userId: Id<"profiles">;
    classId: Id<"classes">;
    lessonId: Id<"lessons">;
    courseKey?: string;
  },
): Promise<AssignLessonResult> {
  const lesson = await assignmentLesson(ctx, args);

  const existing = await ctx.db
    .query("class_lessons")
    .withIndex("by_class_and_lesson", (q) =>
      q.eq("classId", args.classId).eq("lessonId", args.lessonId),
    )
    .first();

  if (existing) {
    return { success: true, alreadyExists: true };
  }

  if (!lesson || !(await getAssignableVersion(ctx, lesson, args.userId))) {
    throw new Error("This lesson is not available for assignment.");
  }

  const now = Date.now();
  await ctx.db.insert("class_lessons", {
    classId: args.classId,
    lessonId: args.lessonId,
    assignedAt: now,
    createdAt: now,
  });

  return { success: true, alreadyExists: false };
}

/**
 * Assigns a lesson to a class owned by the teacher.
 * @param {MutationCtx} ctx - The mutation context
 * @param {{ userId: Id<"profiles">; classId: Id<"classes">; lessonId: Id<"lessons"> }} args - The teacher user ID, class ID, and lesson ID
 * @returns {Promise<AssignLessonResult>} Result indicating success and whether the assignment already existed
 * @throws Error if the teacher does not own the class
 */
export const assignLessonToClass = internalMutation({
  args: {
    userId: v.id("profiles"),
    classId: v.id("classes"),
    lessonId: v.id("lessons"),
    courseKey: v.optional(v.string()),
  },
  handler: assignLessonToClassHandler,
});

/** Assigns each published lesson of one module in one transaction. Earlier assignments stay. */
export async function assignModuleToClassHandler(
  ctx: MutationCtx,
  args: {
    userId: Id<"profiles">;
    classId: Id<"classes">;
    unitNumber: number;
    courseKey?: string;
  },
) {
  const { unitNumber, ...assignment } = args;
  const editions = (await getAuthorizedTeacher(ctx, args.userId))
    ? await getModuleEditions(ctx, args.userId, unitNumber, args.courseKey)
    : [];
  if (!editions.length) throw new Error("This module is not available for assignment.");
  let added = 0;
  for (const { lesson } of editions) {
    const result = await assignLessonToClassHandler(ctx, { ...assignment, lessonId: lesson._id });
    if (!result.alreadyExists) added += 1;
  }
  return { success: true, added };
}

export const assignModuleToClass = internalMutation({
  args: {
    userId: v.id("profiles"),
    classId: v.id("classes"),
    unitNumber: v.number(),
    courseKey: v.optional(v.string()),
  },
  handler: assignModuleToClassHandler,
});

export interface UnassignLessonResult {
  success: boolean;
  wasDeleted?: boolean;
}

/**
 * Unassigns a lesson from a class owned by the teacher.
 * @param {MutationCtx} ctx - The mutation context
 * @param {{ userId: Id<"profiles">; classId: Id<"classes">; lessonId: Id<"lessons"> }} args - The teacher user ID, class ID, and lesson ID
 * @returns {Promise<UnassignLessonResult>} Result indicating success and whether the assignment was deleted
 * @throws Error if the teacher does not own the class
 */
export async function unassignLessonFromClassHandler(
  ctx: MutationCtx,
  args: {
    userId: Id<"profiles">;
    classId: Id<"classes">;
    lessonId: Id<"lessons">;
    courseKey?: string;
  },
): Promise<UnassignLessonResult> {
  await assignmentLesson(ctx, args);

  const entry = await ctx.db
    .query("class_lessons")
    .withIndex("by_class_and_lesson", (q) =>
      q.eq("classId", args.classId).eq("lessonId", args.lessonId),
    )
    .first();

  if (!entry) {
    return { success: true, wasDeleted: false };
  }

  await ctx.db.delete(entry._id);
  return { success: true, wasDeleted: true };
}

/**
 * Unassigns a lesson from a class owned by the teacher.
 * @param {MutationCtx} ctx - The mutation context
 * @param {{ userId: Id<"profiles">; classId: Id<"classes">; lessonId: Id<"lessons"> }} args - The teacher user ID, class ID, and lesson ID
 * @returns {Promise<UnassignLessonResult>} Result indicating success and whether the assignment was deleted
 * @throws Error if the teacher does not own the class
 */
export const unassignLessonFromClass = internalMutation({
  args: {
    userId: v.id("profiles"),
    classId: v.id("classes"),
    lessonId: v.id("lessons"),
    courseKey: v.optional(v.string()),
  },
  handler: unassignLessonFromClassHandler,
});
