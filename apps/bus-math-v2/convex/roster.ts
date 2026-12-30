import type { Doc, Id } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";

export async function schoolExists(ctx: QueryCtx) {
  return !!(await ctx.db
    .query("organizations")
    .withIndex("by_slug", (q) => q.eq("slug", "school"))
    .first());
}

async function accountState(ctx: QueryCtx, id: Id<"profiles">) {
  const [profile, credential] = await Promise.all([
    ctx.db.get(id),
    ctx.db
      .query("auth_credentials")
      .withIndex("by_profile", (q) => q.eq("profileId", id))
      .unique(),
  ]);
  if (
    !profile ||
    !credential ||
    credential.role !== profile.role ||
    credential.organizationId !== profile.organizationId
  )
    return null;
  const deactivated = Boolean(
    profile.metadata?.isDeactivated || profile.metadata?.accountStatus === "deactivated",
  );
  // A disabled sign-in alone does not establish that a teacher can restore it.
  if (credential.isActive !== !deactivated) return null;
  return { profile, deactivated };
}

export async function activeProfile(ctx: QueryCtx, id: Id<"profiles">) {
  const account = await accountState(ctx, id);
  return account && !account.deactivated ? account.profile : null;
}

export async function getAuthorizedTeacher(ctx: QueryCtx, id: Id<"profiles">) {
  const profile = await activeProfile(ctx, id);
  return profile?.role === "teacher" ? profile : null;
}

/** Use the first active enrollment when a teacher has the same student in two classes. */
export async function assignedStudent(
  ctx: QueryCtx,
  teacher: Doc<"profiles">,
  studentId: Id<"profiles">,
  options: { reactivate?: boolean; asOf?: number } = {},
) {
  if (teacher.role !== "teacher") return null;
  const account = await accountState(ctx, studentId);
  if (!account || account.deactivated !== Boolean(options.reactivate)) return null;
  const student = account.profile;
  if (student?.role !== "student" || student.organizationId !== teacher.organizationId) return null;
  const enrollments = ctx.db
    .query("class_enrollments")
    .withIndex("by_student", (q) => q.eq("studentId", studentId));
  let first: (Doc<"class_enrollments"> & { className: string }) | undefined;
  for await (const row of enrollments) {
    if (row.status !== "active" || row.enrolledAt > (options.asOf ?? Date.now())) continue;
    const course = await ctx.db.get(row.classId);
    if (
      course &&
      !course.archived &&
      course.teacherId === teacher._id &&
      (!first || first.enrolledAt > row.enrolledAt)
    )
      first = { ...row, className: course.name };
  }
  return first
    ? {
        ...student,
        classId: first.classId,
        className: first.className,
        enrolledAt: first.enrolledAt,
      }
    : null;
}

export type AssignedStudent = NonNullable<Awaited<ReturnType<typeof assignedStudent>>>;

/** List students from the teacher's open classes. Exclude inactive and future memberships. */
export async function listAssignedStudents(
  ctx: QueryCtx,
  teacher: Doc<"profiles">,
  course?: Doc<"classes">,
) {
  return (await classRoster(ctx, teacher, course)).students;
}

export async function classRoster(
  ctx: QueryCtx,
  teacher: Doc<"profiles">,
  course?: Doc<"classes">,
  studentIds?: Id<"profiles">[],
) {
  const deactivated: { id: Id<"profiles">; username: string; displayName: string | null }[] = [];
  if (teacher.role !== "teacher") return { students: [], deactivated };
  const classes = course
    ? [course]
    : ctx.db.query("classes").withIndex("by_teacher", (q) => q.eq("teacherId", teacher._id));
  const first = new Map<
    Id<"profiles">,
    {
      classId: Id<"classes">;
      className: string;
      enrolledAt: number;
      classes: { id: Id<"classes">; name: string }[];
    }
  >();
  const now = Date.now();
  for await (const cls of classes) {
    if (cls.archived || cls.teacherId !== teacher._id) continue;
    const enrollments = ctx.db
      .query("class_enrollments")
      .withIndex("by_class", (q) => q.eq("classId", cls._id));
    for await (const row of enrollments) {
      if (row.status !== "active" || row.enrolledAt > now) continue;
      if (studentIds && !studentIds.includes(row.studentId)) continue;
      const existing = first.get(row.studentId);
      const memberships = existing?.classes ?? [];
      if (!memberships.some((item) => item.id === cls._id))
        memberships.push({ id: cls._id, name: cls.name });
      if (!existing || existing.enrolledAt > row.enrolledAt) {
        first.set(row.studentId, {
          classId: cls._id,
          className: cls.name,
          enrolledAt: row.enrolledAt,
          classes: memberships,
        });
      }
    }
  }
  const rows = await Promise.all(
    [...first].map(async ([studentId, membership]) => {
      const account = await accountState(ctx, studentId);
      if (
        !account ||
        account.profile.role !== "student" ||
        account.profile.organizationId !== teacher.organizationId
      )
        return null;
      const student = account.profile;
      if (account.deactivated) {
        deactivated.push({
          id: student._id,
          username: student.username,
          displayName: student.displayName ?? null,
        });
        return null;
      }
      return { ...student, ...membership };
    }),
  );
  const students = rows
    .filter((row) => row !== null)
    .sort((a, b) => (a.displayName ?? a.username).localeCompare(b.displayName ?? b.username));
  deactivated.sort((a, b) =>
    (a.displayName ?? a.username).localeCompare(b.displayName ?? b.username),
  );
  return { students, deactivated };
}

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
  return { classId, className: name, added, inactive };
}
