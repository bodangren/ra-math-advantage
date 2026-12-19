import type { Id } from "./_generated/dataModel";
import type { MutationCtx } from "./_generated/server";

export async function profileByUsername(ctx: MutationCtx, username: string) {
  return ctx.db
    .query("profiles")
    .withIndex("by_username", (q) => q.eq("username", username))
    .unique();
}

export async function assignRoster(
  ctx: MutationCtx,
  organizationId: Id<"organizations">,
  teacherUsername: string,
  studentUsernames: string[],
) {
  const teacher = await profileByUsername(ctx, teacherUsername);
  if (teacher?.role !== "teacher" || teacher.organizationId !== organizationId)
    throw new Error("Invalid teacher");
  if (!studentUsernames.length) throw new Error("Select a student.");
  const studentIds: Id<"profiles">[] = [];
  for (const username of new Set(studentUsernames)) {
    const student = await profileByUsername(ctx, username);
    if (student?.role !== "student" || student.organizationId !== organizationId)
      throw new Error("Invalid student");
    studentIds.push(student._id);
  }
  const name = "Business Math";
  const now = Date.now();
  let classId: Id<"classes"> | undefined;
  const courses = ctx.db
    .query("classes")
    .withIndex("by_teacher", (q) => q.eq("teacherId", teacher._id));
  for await (const course of courses) {
    if (course.name !== name || course.archived) continue;
    if (classId) throw new Error("Select one active Business Math class.");
    classId = course._id;
  }
  classId ??= await ctx.db.insert("classes", {
    teacherId: teacher._id,
    name,
    archived: false,
    createdAt: now,
    updatedAt: now,
  });
  let added = 0;
  let inactive = 0;
  for (const studentId of studentIds) {
    const enrolled = await ctx.db
      .query("class_enrollments")
      .withIndex("by_class_and_student", (q) => q.eq("classId", classId).eq("studentId", studentId))
      .unique();
    if (enrolled) {
      if (enrolled.status !== "active") inactive++;
      continue;
    }
    await ctx.db.insert("class_enrollments", {
      classId,
      studentId,
      enrolledAt: now,
      status: "active",
      createdAt: now,
      updatedAt: now,
    });
    added++;
  }
  return { classId, added, inactive };
}
