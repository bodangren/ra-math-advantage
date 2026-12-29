import { isCourseKey } from "../lib/courses/registry";
import { isAcademicYear } from "../lib/courses/academic-year";
import { activeCourseKeys, courseOf, courseRow } from "./lib/courses";
import { normalizeClassCode } from "@math-platform/core-auth/class-code";
import { generateClassCode } from "@math-platform/core-auth/session";
import { matchesVerifiedCredential } from "@math-platform/core-auth/password-policy";
import {
  internalMutation,
  internalQuery,
  type MutationCtx,
  type QueryCtx,
} from "./_generated/server";
import { v, type Infer } from "convex/values";
import { clearLoginAttempts } from "./rateLimits";
import { STUDENT_ALIAS, MAX_ALIASES } from "../lib/roster/csv-contract";
import { type Doc, type Id } from "./_generated/dataModel";

const roleValidator = v.union(
  v.literal("student"),
  v.literal("teacher"),
  v.literal("admin"),
  v.literal("parent"),
);
const PASSWORD_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

const passwordCredential = v.object({
  id: v.id("auth_credentials"),
  profileId: v.id("profiles"),
  username: v.string(),
  role: roleValidator,
  organizationId: v.id("organizations"),
  passwordHash: v.string(),
  passwordSalt: v.string(),
  passwordHashIterations: v.number(),
  isActive: v.boolean(),
  sessionsValidFrom: v.optional(v.number()),
});

/** A session from before the last password reset or change is no longer valid. */
function lastPasswordUpdate(profile: Doc<"profiles"> | null) {
  const times = [profile?.metadata?.lastPasswordResetAt, profile?.metadata?.lastPasswordChangedAt]
    .map((date) => Date.parse(String(date)))
    .filter(Number.isFinite);
  return times.length ? { sessionsValidFrom: Math.max(...times) } : {};
}

/**
 * Internal query that looks up an active auth credential by username.
 * Returns `null` when the credential is missing or inactive.
 * @returns {Promise<{ id: Id<"auth_credentials">; profileId: Id<"profiles">; username: string; role: 'student'|'teacher'|'admin'|'parent'; organizationId: Id<"organizations">; passwordHash: string; passwordSalt: string; passwordHashIterations: number } | null>} The credential payload, or null
 */
export const getCredentialByUsername = internalQuery({
  returns: v.union(v.null(), passwordCredential),
  args: {
    username: v.string(),
  },
  handler: async (ctx, args) => {
    const credential = await ctx.db
      .query("auth_credentials")
      .withIndex("by_username", (q) => q.eq("username", args.username))
      .unique();

    if (!credential || !credential.isActive) {
      return null;
    }

    return {
      ...lastPasswordUpdate(await ctx.db.get(credential.profileId)),
      isActive: credential.isActive,
      id: credential._id,
      profileId: credential.profileId,
      username: credential.username,
      role: credential.role,
      organizationId: credential.organizationId,
      passwordHash: credential.passwordHash,
      passwordSalt: credential.passwordSalt,
      passwordHashIterations: credential.passwordHashIterations,
    };
  },
});

/**
 * Internal query that looks up an auth credential by username regardless
 * of active state. Used by admin tooling and account-recovery flows that
 * need to inspect disabled accounts.
 * @returns {Promise<{ id: Id<"auth_credentials">; profileId: Id<"profiles">; username: string; role: 'student'|'teacher'|'admin'|'parent'; organizationId: Id<"organizations">; passwordHash: string; passwordSalt: string; passwordHashIterations: number; isActive: boolean } | null>} The credential payload (including `isActive`), or null when missing
 */
export const getCredentialByUsernameIncludingInactive = internalQuery({
  args: {
    username: v.string(),
  },
  handler: async (ctx, args) => {
    const credential = await ctx.db
      .query("auth_credentials")
      .withIndex("by_username", (q) => q.eq("username", args.username))
      .unique();

    if (!credential) {
      return null;
    }

    return {
      id: credential._id,
      profileId: credential.profileId,
      username: credential.username,
      role: credential.role,
      organizationId: credential.organizationId,
      passwordHash: credential.passwordHash,
      passwordSalt: credential.passwordSalt,
      passwordHashIterations: credential.passwordHashIterations,
      isActive: credential.isActive,
    };
  },
});

/**
 * Internal query that returns the profile + organization context needed to
 * render the account-settings page. Returns `null` when the profile is
 * missing.
 * @returns {Promise<{ id: Id<"profiles">; username: string; role: 'student'|'teacher'|'admin'|'parent'; displayName: string; organizationId: Id<"organizations">; organizationName: string } | null>} Account-settings context payload, or null
 */
export const getAccountSettingsContext = internalQuery({
  args: {
    profileId: v.id("profiles"),
  },
  handler: async (ctx, args) => {
    const profile = await ctx.db.get(args.profileId);
    if (!profile) {
      return null;
    }

    const organization = await ctx.db.get(profile.organizationId);

    return {
      id: profile._id,
      username: profile.username,
      role: profile.role,
      displayName: profile.displayName ?? profile.username,
      organizationId: profile.organizationId,
      organizationName: organization?.name ?? "Your organization",
    };
  },
});

/**
 * Internal mutation that upserts an auth credential row keyed by username.
 * Patches existing rows in place; inserts a new row when none exists.
 * The username must already have a matching `profiles` row — otherwise the
 * mutation returns `{ ok: false, reason: 'profile_not_found' }`.
 * @returns {Promise<{ ok: true; updated: boolean } | { ok: false; reason: 'profile_not_found' }>} Result discriminator — `updated: true` means an existing row was patched, `updated: false` means a new row was inserted
 */
export const upsertCredentialByUsername = internalMutation({
  args: {
    username: v.string(),
    role: roleValidator,
    passwordHash: v.string(),
    passwordSalt: v.string(),
    passwordHashIterations: v.number(),
    isActive: v.boolean(),
  },
  handler: async (ctx, args) => {
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_username", (q) => q.eq("username", args.username))
      .unique();

    if (!profile) {
      return { ok: false as const, reason: "profile_not_found" as const };
    }

    const now = Date.now();

    const existing = await ctx.db
      .query("auth_credentials")
      .withIndex("by_username", (q) => q.eq("username", args.username))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        role: args.role,
        organizationId: profile.organizationId,
        passwordHash: args.passwordHash,
        passwordSalt: args.passwordSalt,
        passwordHashIterations: args.passwordHashIterations,
        isActive: args.isActive,
        updatedAt: now,
      });
      return { ok: true as const, updated: true as const };
    }

    await ctx.db.insert("auth_credentials", {
      profileId: profile._id,
      username: args.username,
      role: args.role,
      organizationId: profile.organizationId,
      passwordHash: args.passwordHash,
      passwordSalt: args.passwordSalt,
      passwordHashIterations: args.passwordHashIterations,
      isActive: args.isActive,
      createdAt: now,
      updatedAt: now,
    });

    return { ok: true as const, updated: false as const };
  },
});

/**
 * Internal mutation that ensures a `profiles` row exists for a username.
 * Returns the existing row's IDs when one already exists; otherwise
 * creates the row and bootstraps a "Demo Organization" if no organization
 * is found in the database.
 * @returns {Promise<{ ok: true; created: boolean; profileId: Id<"profiles">; organizationId: Id<"organizations"> } | { ok: false; reason: 'organization_not_found' }>} Result discriminator — `created: true` means a new profile + organization was bootstrapped
 */
export const ensureProfileByUsername = internalMutation({
  args: {
    username: v.string(),
    role: roleValidator,
    displayName: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existingProfile = await ctx.db
      .query("profiles")
      .withIndex("by_username", (q) => q.eq("username", args.username))
      .unique();

    if (existingProfile) {
      return {
        ok: true as const,
        created: false as const,
        profileId: existingProfile._id,
        organizationId: existingProfile.organizationId,
      };
    }

    const now = Date.now();
    const demoOrgSlug = "demo-org";
    const demoOrgName = "Demo Organization";

    let organization = await ctx.db
      .query("organizations")
      .withIndex("by_slug", (q) => q.eq("slug", demoOrgSlug))
      .unique();

    if (!organization) {
      const organizationId = await ctx.db.insert("organizations", {
        name: demoOrgName,
        slug: demoOrgSlug,
        settings: {},
        createdAt: now,
        updatedAt: now,
      });
      organization = await ctx.db.get(organizationId);
    }

    if (!organization) {
      return { ok: false as const, reason: "organization_not_found" as const };
    }

    const profileId = await ctx.db.insert("profiles", {
      organizationId: organization._id,
      username: args.username,
      role: args.role,
      displayName: args.displayName,
      metadata: {},
      createdAt: now,
      updatedAt: now,
    });

    return {
      ok: true as const,
      created: true as const,
      profileId,
      organizationId: organization._id,
    };
  },
});

type TeacherProfile = Doc<"profiles">;

/**
 * Normalizes a string input by trimming and limiting to 50 characters.
 * @param {string | undefined} value - The string to normalize
 * @returns {string | undefined} The normalized string, or undefined if empty/invalid
 */
function normalizeInput(value?: string): string | undefined {
  if (!value || typeof value !== "string") {
    return undefined;
  }

  const normalized = value.trim().slice(0, 50);
  return normalized.length > 0 ? normalized : undefined;
}

/**
 * Converts a value to a URL-safe slug.
 * @param {string | undefined} value - The string to slugify
 * @returns {string} The slugified string (max 24 chars, lowercase, underscores)
 */
function slugify(value?: string): string {
  if (!value) return "";
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .replace(/_+/g, "_")
    .slice(0, 24);
}

/**
 * Builds a display name from first name, last name, and fallback.
 * @param {string | undefined} firstName - The first name
 * @param {string | undefined} lastName - The last name
 * @param {string} fallback - The fallback name if both are empty
 * @returns {string} The display name string
 */
function buildDisplayName(
  firstName: string | undefined,
  lastName: string | undefined,
  fallback: string,
): string {
  const capitalize = (v: string) => (v ? v.charAt(0).toUpperCase() + v.slice(1) : "");
  const combined = [capitalize(firstName ?? ""), capitalize(lastName ?? "")]
    .filter(Boolean)
    .join(" ");
  return combined || fallback;
}

/**
 * Type guard that validates a value is a plain metadata record object.
 * @param {unknown} value - The value to check
 * @returns {Record<string, unknown>} The value cast as a metadata record, or empty object if invalid
 */
function asMetadataRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return {};
  }
  return value as Record<string, unknown>;
}

/**
 * Retrieves an authorized teacher profile for a user.
 * @param {QueryCtx} ctx - The query context
 * @param {Id<'profiles'>} userId - The profile ID to check
 * @returns {Promise<Doc<"profiles"> | null>} The teacher/admin profile, or null if not authorized
 */
export async function getAuthorizedTeacher(ctx: QueryCtx, userId: Id<"profiles">) {
  const teacher = await ctx.db.get(userId);
  if (!teacher) {
    return null;
  }

  if (teacher.role !== "teacher" && teacher.role !== "admin") {
    return null;
  }

  return teacher;
}

/**
 * Retrieves a student profile if found in the teacher's organization.
 * @param {QueryCtx} ctx - The database reader
 * @param {Id<'profiles'>} studentProfileId - The student's profile ID
 * @param {TeacherProfile} teacher - The teacher profile to check org membership
 * @returns {Promise<Doc<"profiles"> | null>} The student profile, or null if not found/invalid
 */
export async function getStudentInTeacherOrg(
  ctx: QueryCtx,
  studentProfileId: Id<"profiles">,
  teacher: TeacherProfile,
) {
  const student = await ctx.db.get(studentProfileId);
  if (!student || student.role !== "student" || student.organizationId !== teacher.organizationId) {
    return null;
  }

  return student;
}

/**
 * Retrieves a teacher profile if authorized, or an error result.
 * @param {MutationCtx} ctx - The mutation context
 * @param {Id<'profiles'>} teacherProfileId - The profile ID to check
 * @returns {Promise<{ ok: true; teacher: Doc<"profiles"> } | { ok: false; reason: string }>} Object with ok=true and teacher, or ok=false with reason
 */
async function getTeacherProfile(ctx: MutationCtx, teacherProfileId: Id<"profiles">) {
  const teacher = await ctx.db.get(teacherProfileId);
  if (!teacher) {
    return { ok: false as const, reason: "teacher_not_found" as const };
  }

  if (teacher.role !== "teacher" && teacher.role !== "admin") {
    return { ok: false as const, reason: "forbidden" as const };
  }

  return { ok: true as const, teacher };
}

/**
 * Retrieves a student profile if found in the teacher's organization.
 * @param {MutationCtx} ctx - The mutation context
 * @param {Id<'profiles'>} studentProfileId - The student's profile ID
 * @param {TeacherProfile} teacher - The teacher profile to check org membership
 * @returns {Promise<{ ok: true; student: Doc<"profiles"> } | { ok: false; reason: string }>} Object with ok=true and student, or ok=false with reason
 */
async function getStudentInTeacherOrgInternal(
  ctx: MutationCtx,
  studentProfileId: Id<"profiles">,
  teacher: TeacherProfile,
) {
  const student = await ctx.db.get(studentProfileId);
  if (!student || student.role !== "student" || student.organizationId !== teacher.organizationId) {
    return { ok: false as const, reason: "student_not_found" as const };
  }

  return { ok: true as const, student };
}

// Scalability note: this function does up to 50 sequential index reads per student.
// In low-collision environments (unique names) it typically resolves on attempt 1.
// In high-collision environments (e.g., 100 students all named "john_smith") worst-case
// is 50 reads/student → ~5,000 reads for a full batch. Convex does not support
// multi-key index reads so sequential probing is currently unavoidable.
/**
 * Generates a unique username by sequential probing with slugified base.
 * @param {MutationCtx} ctx - The mutation context
 * @param {{ preferredUsername?: string; firstName?: string; lastName?: string }} opts - Username preferences and name components
 * @param {Set<string>} reserved - Set of already-reserved usernames
 * @returns {Promise<string>} A unique username string
 */
async function generateUniqueUsername(
  ctx: MutationCtx,
  opts: { preferredUsername?: string; firstName?: string; lastName?: string },
  reserved: Set<string>,
) {
  const base =
    slugify(opts.preferredUsername) ||
    slugify(`${opts.firstName ?? ""}_${opts.lastName ?? ""}`) ||
    `student_${randomToken(4)}`;

  for (let attempt = 0; attempt < 50; attempt += 1) {
    const candidate = attempt === 0 ? base : `${base}_${(attempt + 1).toString().padStart(2, "0")}`;
    if (reserved.has(candidate)) continue;

    const existing = await ctx.db
      .query("profiles")
      .withIndex("by_username", (q) => q.eq("username", candidate))
      .unique();

    if (!existing) {
      reserved.add(candidate);
      return candidate;
    }
  }

  const fallback = `student_${randomToken(6)}`;
  reserved.add(fallback);
  return fallback;
}

/**
 * Generates a cryptographically random token string.
 * @param {number} length - The number of characters in the token (default 8)
 * @returns {string} Random string from the password-safe alphabet
 */
function randomToken(length = 8): string {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (byte) => PASSWORD_ALPHABET[byte % PASSWORD_ALPHABET.length]).join("");
}

export async function teachesStudent(
  ctx: QueryCtx,
  teacherId: Id<"profiles">,
  studentId: Id<"profiles">,
  includeClosedClasses = false,
) {
  const enrollments = ctx.db
    .query("class_enrollments")
    .withIndex("by_student", (q) => q.eq("studentId", studentId));
  for await (const enrollment of enrollments) {
    if (enrollment.status === "withdrawn") continue;
    const classroom = await ctx.db.get(enrollment.classId);
    if (classroom?.teacherId !== teacherId) continue;
    if (enrollment.status === "active" ? !classroom.archived : includeClosedClasses) return true;
  }
  return false;
}

async function sharedWithAnotherTeacher(
  ctx: QueryCtx,
  teacherId: Id<"profiles">,
  studentId: Id<"profiles">,
) {
  const enrollments = ctx.db
    .query("class_enrollments")
    .withIndex("by_student", (q) => q.eq("studentId", studentId));
  for await (const enrollment of enrollments) {
    if (enrollment.status !== "active") continue;
    const classroom = await ctx.db.get(enrollment.classId);
    if (classroom && !classroom.archived && classroom.teacherId !== teacherId) return true;
  }
  return false;
}

async function matchingCredential(ctx: QueryCtx, profile: Doc<"profiles">) {
  const credential = await ctx.db
    .query("auth_credentials")
    .withIndex("by_profile", (q) => q.eq("profileId", profile._id))
    .unique();
  if (
    !credential ||
    credential.role !== profile.role ||
    credential.username !== profile.username ||
    credential.organizationId !== profile.organizationId
  )
    return null;
  return credential;
}

async function activeCredential(ctx: QueryCtx, profile: Doc<"profiles">) {
  const credential = await matchingCredential(ctx, profile);
  return credential?.isActive && !profile.metadata?.isDeactivated ? credential : null;
}

async function ownsOpenClass(ctx: MutationCtx, teacherId: Id<"profiles">, classId: Id<"classes">) {
  const section = await ctx.db.get(classId);
  return section?.teacherId === teacherId && !section.archived;
}

export const listActiveCourses = internalQuery({
  args: { teacherProfileId: v.id("profiles") },
  returns: v.array(v.string()),
  handler: async (ctx, { teacherProfileId }) => {
    const teacher = await getAuthorizedTeacher(ctx, teacherProfileId);
    if (!teacher || teacher.metadata?.isDeactivated) return [];
    return activeCourseKeys(ctx);
  },
});

export const createClass = internalMutation({
  args: {
    teacherProfileId: v.id("profiles"),
    name: v.string(),
    courseKey: v.string(),
    academicYear: v.string(),
  },
  returns: v.union(
    v.object({ ok: v.literal(true), classId: v.id("classes") }),
    v.object({ ok: v.literal(false) }),
  ),
  handler: async (ctx, { teacherProfileId, name, courseKey, academicYear }) => {
    const teacher = await getAuthorizedTeacher(ctx, teacherProfileId);
    const title = name.trim();
    if (!teacher || teacher.metadata?.isDeactivated || !title || title.length > 80)
      return { ok: false as const };
    if (!isAcademicYear(academicYear)) throw new Error("Use two consecutive years.");
    if (!isCourseKey(courseKey) || !(await courseRow(ctx, courseKey))?.isActive)
      throw new Error("Select an active course.");
    const sections = ctx.db
      .query("classes")
      .withIndex("by_teacher", (q) => q.eq("teacherId", teacherProfileId));
    for await (const section of sections) {
      if (!section.archived && section.name.toLowerCase() === title.toLowerCase())
        return { ok: false as const };
    }
    const now = Date.now();
    const classId = await ctx.db.insert("classes", {
      courseKey,
      academicYear,
      teacherId: teacherProfileId,
      name: title,
      archived: false,
      createdAt: now,
      updatedAt: now,
    });
    return { ok: true as const, classId };
  },
});

async function enroll(ctx: MutationCtx, classId: Id<"classes">, studentId: Id<"profiles">) {
  const now = Date.now();
  await ctx.db.insert("class_enrollments", {
    classId,
    studentId,
    status: "active",
    enrolledAt: now,
    createdAt: now,
    updatedAt: now,
  });
}

export const enrollStudent = internalMutation({
  args: { teacherProfileId: v.id("profiles"), classId: v.id("classes"), username: v.string() },
  returns: v.object({ ok: v.boolean() }),
  handler: async (ctx, { teacherProfileId, classId, username }) => {
    const teacher = await getAuthorizedTeacher(ctx, teacherProfileId);
    if (!teacher || !(await ownsOpenClass(ctx, teacherProfileId, classId))) return { ok: false };
    const student = await ctx.db
      .query("profiles")
      .withIndex("by_username", (q) => q.eq("username", username))
      .unique();
    if (!student || student.role !== "student" || student.organizationId !== teacher.organizationId)
      return { ok: false };
    const credential = await matchingCredential(ctx, student);
    if (!credential) return { ok: false };
    // The teacher who disabled a returning account can put it on the roster. Sign-in stays disabled.
    if (!credential.isActive || student.metadata?.isDeactivated) {
      if (
        credential.isActive ||
        !student.metadata?.isDeactivated ||
        student.metadata.deactivatedBy !== teacherProfileId ||
        !(await teachesStudent(ctx, teacherProfileId, student._id, true)) ||
        (await sharedWithAnotherTeacher(ctx, teacherProfileId, student._id))
      )
        return { ok: false };
    }
    const prior = await ctx.db
      .query("class_enrollments")
      .withIndex("by_class_and_student", (q) =>
        q.eq("classId", classId).eq("studentId", student._id),
      )
      .first();
    if (prior) return { ok: false };
    // A username alone does not authorize access to another teacher's students.
    // The class join code gives that authorization. See joinClass.
    if (
      teacher.role !== "admin" &&
      !(await teachesStudent(ctx, teacherProfileId, student._id)) &&
      // A closed class gives it only while no other teacher has the student.
      (!(await teachesStudent(ctx, teacherProfileId, student._id, true)) ||
        (await sharedWithAnotherTeacher(ctx, teacherProfileId, student._id)))
    )
      return { ok: false };
    await enroll(ctx, classId, student._id);
    return { ok: true };
  },
});

const rosterScope = {
  teacherProfileId: v.id("profiles"),
  classId: v.id("classes"),
  courseKey: v.string(),
};
const membershipStatus = v.union(v.literal("active"), v.literal("withdrawn"));

async function classOwner(
  ctx: QueryCtx,
  {
    teacherProfileId,
    classId,
    courseKey,
  }: { teacherProfileId: Id<"profiles">; classId: Id<"classes">; courseKey: string },
) {
  const teacher = await getAuthorizedTeacher(ctx, teacherProfileId);
  const section = await ctx.db.get(classId);
  if (
    !teacher ||
    !section ||
    section.teacherId !== teacherProfileId ||
    section.archived ||
    !isCourseKey(courseKey) ||
    courseOf(section) !== courseKey ||
    !(await courseRow(ctx, courseKey))?.isActive ||
    !(await activeCredential(ctx, teacher))
  )
    return null;
  return teacher;
}

async function currentStudent(ctx: QueryCtx, studentId: Id<"profiles">, teacher: TeacherProfile) {
  const student = await getStudentInTeacherOrg(ctx, studentId, teacher);
  return student && (await activeCredential(ctx, student)) ? student : null;
}

export const getClassRoster = internalQuery({
  args: rosterScope,
  returns: v.union(
    v.null(),
    v.array(
      v.object({
        studentId: v.id("profiles"),
        enrollmentId: v.id("class_enrollments"),
        username: v.string(),
        displayName: v.string(),
        deactivated: v.boolean(),
        status: membershipStatus,
      }),
    ),
  ),
  handler: async (ctx, args) => {
    const teacher = await classOwner(ctx, args);
    if (!teacher) return null;
    const rows = await ctx.db
      .query("class_enrollments")
      .withIndex("by_class", (q) => q.eq("classId", args.classId))
      .collect();
    const students = await Promise.all(
      rows.map(async ({ status, studentId, _id }) => {
        if (status === "completed") return null;
        const student = await getStudentInTeacherOrg(ctx, studentId, teacher);
        const credential = student && (await matchingCredential(ctx, student));
        return credential
          ? {
              studentId,
              enrollmentId: _id,
              username: student.username,
              displayName: student.displayName ?? student.username,
              deactivated: !credential.isActive || Boolean(student.metadata?.isDeactivated),
              status,
            }
          : null;
      }),
    );
    return students.filter((row) => row !== null);
  },
});

export const setEnrollmentStatus = internalMutation({
  args: {
    ...rosterScope,
    enrollmentId: v.id("class_enrollments"),
    studentId: v.id("profiles"),
    status: membershipStatus,
  },
  returns: v.object({ ok: v.boolean() }),
  handler: async (ctx, args) => {
    const teacher = await classOwner(ctx, args);
    const { classId, studentId, enrollmentId, status } = args;
    if (!teacher || !(await currentStudent(ctx, studentId, teacher))) return { ok: false };
    const [row, duplicate] = await ctx.db
      .query("class_enrollments")
      .withIndex("by_class_and_student", (q) => q.eq("classId", classId).eq("studentId", studentId))
      .take(2);
    if (
      duplicate ||
      row?._id !== enrollmentId ||
      row.status === "completed" ||
      row.status === status
    )
      return { ok: false };
    // A withdrawn enrollment alone cannot restore access to another teacher's student.
    if (
      status === "active" &&
      !(await teachesStudent(ctx, teacher._id, studentId)) &&
      (await sharedWithAnotherTeacher(ctx, teacher._id, studentId))
    )
      return { ok: false };
    // Keep the original enrollment date. AP reflection checks use updatedAt for reactivation.
    await ctx.db.patch(row._id, { status, updatedAt: Date.now() });
    return { ok: true };
  },
});

/** Show the class join code to the class teacher. Make a new code when none exists or on request. */
export const classJoinCode = internalMutation({
  args: { ...rosterScope, renew: v.boolean() },
  returns: v.union(v.null(), v.string()),
  handler: async (ctx, { renew, ...scope }) => {
    if (!(await classOwner(ctx, scope))) return null;
    const metadata = asMetadataRecord((await ctx.db.get(scope.classId))?.metadata);
    if (!renew && typeof metadata.joinCode === "string") return metadata.joinCode;
    const joinCode = generateClassCode();
    const now = Date.now();
    await ctx.db.patch(scope.classId, {
      metadata: { ...metadata, joinCode, joinCodeIssuedAt: now },
      updatedAt: now,
    });
    return joinCode;
  },
});

/** A signed-in student joins one class of the same school. The code proves consent. */
export const joinClass = internalMutation({
  args: { studentProfileId: v.id("profiles"), code: v.string() },
  returns: v.union(
    v.object({ ok: v.literal(false) }),
    v.object({ ok: v.literal(true), className: v.string(), courseKey: v.string() }),
  ),
  handler: async (ctx, { studentProfileId, code }) => {
    const student = await ctx.db.get(studentProfileId);
    const joinCode = normalizeClassCode(code);
    if (!joinCode || student?.role !== "student" || !(await activeCredential(ctx, student)))
      return { ok: false as const };
    // One school has few classes. Add an indexed field before this table has thousands of rows.
    for await (const section of ctx.db.query("classes")) {
      if (section.archived || section.metadata?.joinCode !== joinCode) continue;
      const teacher = await classOwner(ctx, {
        teacherProfileId: section.teacherId,
        classId: section._id,
        courseKey: courseOf(section),
      });
      if (!teacher || teacher.organizationId !== student.organizationId) break;
      const [prior, duplicate] = await ctx.db
        .query("class_enrollments")
        .withIndex("by_class_and_student", (q) =>
          q.eq("classId", section._id).eq("studentId", student._id),
        )
        .take(2);
      if (duplicate) break;
      if (prior?.status === "withdrawn") {
        // A transfer needs a new invitation and the student's own signed-in request.
        const issued = section.metadata.joinCodeIssuedAt;
        if (
          typeof issued !== "number" ||
          issued <= prior.updatedAt ||
          !(await sharedWithAnotherTeacher(ctx, teacher._id, student._id))
        )
          break;
        await ctx.db.patch(prior._id, { status: "active", updatedAt: Date.now() });
      } else if (prior?.status === "completed") break;
      else if (!prior) await enroll(ctx, section._id, student._id);
      return { ok: true as const, className: section.name, courseKey: courseOf(section) };
    }
    return { ok: false as const };
  },
});

/** Close a class. Its students can read their saved work and cannot submit new work. */
export const closeClass = internalMutation({
  args: { teacherProfileId: v.id("profiles"), classId: v.id("classes") },
  returns: v.object({ ok: v.boolean() }),
  handler: async (ctx, { teacherProfileId, classId }) => {
    const teacher = await getAuthorizedTeacher(ctx, teacherProfileId);
    if (
      !teacher ||
      !(await activeCredential(ctx, teacher)) ||
      !(await ownsOpenClass(ctx, teacherProfileId, classId))
    )
      return { ok: false };
    const updatedAt = Date.now();
    await ctx.db.patch(classId, { archived: true, updatedAt });
    const enrollments = await ctx.db
      .query("class_enrollments")
      .withIndex("by_class", (q) => q.eq("classId", classId))
      .collect();
    for (const { _id, status } of enrollments)
      if (status === "active") await ctx.db.patch(_id, { status: "completed", updatedAt });
    return { ok: true };
  },
});

const createStudentArgsValidator = v.object({
  preferredUsername: v.optional(v.string()),
  firstName: v.optional(v.string()),
  lastName: v.optional(v.string()),
  displayName: v.optional(v.string()),
  passwordHash: v.string(),
  passwordSalt: v.string(),
  passwordHashIterations: v.number(),
});

async function insertAccount(
  ctx: MutationCtx,
  teacher: Doc<"profiles">,
  username: string,
  student: Infer<typeof createStudentArgsValidator>,
  classId?: Id<"classes">,
  role: "student" | "teacher" = "student",
) {
  const now = Date.now();
  const firstName = normalizeInput(student.firstName);
  const lastName = normalizeInput(student.lastName);
  const requestedDisplayName = normalizeInput(student.displayName);
  const displayName = requestedDisplayName ?? buildDisplayName(firstName, lastName, username);

  const profileId = await ctx.db.insert("profiles", {
    organizationId: teacher.organizationId,
    username,
    role,
    displayName,
    metadata: {
      firstName: firstName ?? null,
      lastName: lastName ?? null,
      createdBy: teacher._id,
      isDeactivated: false,
      accountStatus: "active",
    },
    createdAt: now,
    updatedAt: now,
  });

  await ctx.db.insert("auth_credentials", {
    profileId,
    username,
    role,
    organizationId: teacher.organizationId,
    passwordHash: student.passwordHash,
    passwordSalt: student.passwordSalt,
    passwordHashIterations: student.passwordHashIterations,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  });

  if (classId) await enroll(ctx, classId, profileId);
  return {
    ok: true as const,
    studentId: profileId,
    username,
    displayName,
    organizationId: teacher.organizationId,
  };
}

/**
 * Internal mutation that creates a single student account under a teacher's
 * organization. Generates a unique username, creates the `profiles` and
 * `auth_credentials` rows, and stamps the creator teacher into the
 * metadata. Returns the new student identity.
 * @returns {Promise<{ ok: true; studentId: Id<"profiles">; username: string; displayName: string; organizationId: Id<"organizations"> } | { ok: false; reason: 'teacher_not_found' | 'forbidden' }>} Result discriminator with the created student identity
 */
export const createStudentAccount = internalMutation({
  args: {
    teacherProfileId: v.id("profiles"),
    student: createStudentArgsValidator,
    classId: v.optional(v.id("classes")),
  },
  handler: async (ctx, args) => {
    const teacherResult = await getTeacherProfile(ctx, args.teacherProfileId);
    if (!teacherResult.ok) {
      return teacherResult;
    }

    const teacher = teacherResult.teacher;
    if (args.classId && !(await ownsOpenClass(ctx, teacher._id, args.classId)))
      return { ok: false as const, reason: "forbidden" as const };
    const firstName = normalizeInput(args.student.firstName);
    const lastName = normalizeInput(args.student.lastName);
    const preferredUsername = normalizeInput(args.student.preferredUsername);
    const username = await generateUniqueUsername(
      ctx,
      { preferredUsername, firstName, lastName },
      new Set<string>(),
    );
    if (
      args.classId &&
      (!preferredUsername ||
        username !== preferredUsername ||
        (await ctx.db
          .query("auth_credentials")
          .withIndex("by_username", (q) => q.eq("username", username))
          .first()))
    ) {
      return { ok: false as const, reason: "username_unavailable" as const };
    }
    return insertAccount(ctx, teacher, username, args.student, args.classId);
  },
});

export const bulkCreateStudentAccounts = internalMutation({
  args: {
    teacherProfileId: v.id("profiles"),
    classId: v.id("classes"),
    courseKey: v.string(),
    students: v.array(createStudentArgsValidator),
  },
  returns: v.union(
    v.object({
      ok: v.literal(false),
      reason: v.union(
        v.literal("forbidden"),
        v.literal("invalid_batch"),
        v.literal("username_unavailable"),
      ),
    }),
    v.object({ ok: v.literal(true), totalCreated: v.number() }),
  ),
  handler: async (ctx, { teacherProfileId, classId, courseKey, students }) => {
    if (!students.length || students.length > MAX_ALIASES)
      return { ok: false as const, reason: "invalid_batch" as const };
    const teacher = await getAuthorizedTeacher(ctx, teacherProfileId);
    const section = await ctx.db.get(classId);
    if (
      !teacher ||
      !section ||
      section.teacherId !== teacherProfileId ||
      section.archived ||
      !isCourseKey(courseKey) ||
      courseOf(section) !== courseKey ||
      !(await courseRow(ctx, courseKey))?.isActive ||
      !(await activeCredential(ctx, teacher))
    )
      return { ok: false as const, reason: "forbidden" as const };

    // A returned error commits prior writes. Check every alias before inserting any account.
    const batch = new Map<string, Infer<typeof createStudentArgsValidator>>();
    for (const student of students) {
      const username = student.preferredUsername;
      if (!username || username.length > 24 || !STUDENT_ALIAS.test(username) || batch.has(username))
        return { ok: false as const, reason: "invalid_batch" as const };
      batch.set(username, student);
    }
    for (const username of batch.keys()) {
      if (
        (await ctx.db
          .query("profiles")
          .withIndex("by_username", (q) => q.eq("username", username))
          .first()) ||
        (await ctx.db
          .query("auth_credentials")
          .withIndex("by_username", (q) => q.eq("username", username))
          .first())
      )
        return { ok: false as const, reason: "username_unavailable" as const };
    }
    for (const [username, student] of batch)
      await insertAccount(ctx, teacher, username, student, classId);
    return { ok: true as const, totalCreated: batch.size };
  },
});

/** A teacher or admin adds a teacher to the same school. This gives no access to other classes. */
export const createTeacherAccount = internalMutation({
  args: { teacherProfileId: v.id("profiles"), teacher: createStudentArgsValidator },
  returns: v.object({
    ok: v.boolean(),
    reason: v.optional(v.union(v.literal("forbidden"), v.literal("username_unavailable"))),
  }),
  handler: async (ctx, { teacherProfileId, teacher }) => {
    const creator = await getAuthorizedTeacher(ctx, teacherProfileId);
    if (!creator || !(await activeCredential(ctx, creator)))
      return { ok: false, reason: "forbidden" as const };
    const username = teacher.preferredUsername;
    if (!username || username.length > 24 || !STUDENT_ALIAS.test(username))
      return { ok: false, reason: "username_unavailable" as const };
    for (const table of ["profiles", "auth_credentials"] as const) {
      if (
        await ctx.db
          .query(table)
          .withIndex("by_username", (q) => q.eq("username", username))
          .first()
      )
        return { ok: false, reason: "username_unavailable" as const };
    }
    await insertAccount(ctx, creator, username, teacher, undefined, "teacher");
    return { ok: true };
  },
});

/**
 * Internal mutation that updates an existing student account (display name
 * and/or active status). The caller must teach the student in an open class.
 * A teacher cannot deactivate a student who is also in another teacher's class. Empty updates (no displayName, no deactivate flag) are
 * rejected with `invalid_input`. Returns the updated student identity
 * along with the new `deactivated` flag.
 * @returns {Promise<{ ok: true; studentId: Id<"profiles">; username: string; displayName: string; deactivated: boolean } | { ok: false; reason: 'invalid_input' | 'teacher_not_found' | 'forbidden' | 'shared_student' | 'student_not_found' | 'credential_not_found' }>} Result discriminator with updated student identity
 */
export const updateStudentAccount = internalMutation({
  args: {
    teacherProfileId: v.id("profiles"),
    studentProfileId: v.id("profiles"),
    displayName: v.optional(v.string()),
    deactivate: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    if (args.displayName === undefined && args.deactivate === undefined) {
      return { ok: false as const, reason: "invalid_input" as const };
    }

    const teacherResult = await getTeacherProfile(ctx, args.teacherProfileId);
    if (!teacherResult.ok) {
      return teacherResult;
    }
    const teacher = teacherResult.teacher;

    const studentResult = await getStudentInTeacherOrgInternal(ctx, args.studentProfileId, teacher);
    if (!studentResult.ok) {
      return studentResult;
    }
    const student = studentResult.student;
    if (
      !(await activeCredential(ctx, teacher)) ||
      !(await teachesStudent(ctx, teacher._id, student._id))
    )
      return { ok: false as const, reason: "forbidden" as const };
    if (args.deactivate && (await sharedWithAnotherTeacher(ctx, teacher._id, student._id)))
      return { ok: false as const, reason: "shared_student" as const };

    const now = Date.now();
    const credential = await ctx.db
      .query("auth_credentials")
      .withIndex("by_profile", (q) => q.eq("profileId", student._id))
      .unique();

    if (args.deactivate !== undefined) {
      if (!credential) {
        return { ok: false as const, reason: "credential_not_found" as const };
      }

      await ctx.db.patch(credential._id, {
        isActive: !args.deactivate,
        updatedAt: now,
      });
    }

    const requestedDisplayName = normalizeInput(args.displayName);
    const nextDisplayName = requestedDisplayName ?? student.displayName ?? student.username;
    const existingMetadata = asMetadataRecord(student.metadata);
    const nextDeactivated =
      args.deactivate ??
      (credential ? !credential.isActive : Boolean(existingMetadata.isDeactivated));

    const nextMetadata: Record<string, unknown> = {
      ...existingMetadata,
      isDeactivated: nextDeactivated,
      accountStatus: nextDeactivated ? "deactivated" : "active",
      lastStudentProfileUpdateAt: new Date(now).toISOString(),
      lastStudentProfileUpdateBy: teacher._id,
    };

    if (args.deactivate === true) {
      nextMetadata.deactivatedAt = new Date(now).toISOString();
      nextMetadata.deactivatedBy = teacher._id;
    }

    if (args.deactivate === false) {
      nextMetadata.reactivatedAt = new Date(now).toISOString();
      nextMetadata.reactivatedBy = teacher._id;
    }

    await ctx.db.patch(student._id, {
      displayName: nextDisplayName,
      metadata: nextMetadata,
      updatedAt: now,
    });

    return {
      ok: true as const,
      studentId: student._id,
      username: student.username,
      displayName: nextDisplayName,
      deactivated: nextDeactivated,
    };
  },
});

/** Reset only an active student's credential for a currently assigned teacher. */
export const resetStudentPassword = internalMutation({
  args: {
    teacherProfileId: v.id("profiles"),
    studentProfileId: v.id("profiles"),
    passwordHash: v.string(),
    passwordSalt: v.string(),
    passwordHashIterations: v.number(),
  },
  returns: v.union(
    v.object({ ok: v.literal(false), reason: v.string() }),
    v.object({
      ok: v.literal(true),
      studentId: v.id("profiles"),
      username: v.string(),
      displayName: v.string(),
    }),
  ),
  handler: async (ctx, args) => {
    const teacherResult = await getTeacherProfile(ctx, args.teacherProfileId);
    if (!teacherResult.ok) {
      return teacherResult;
    }
    const teacher = teacherResult.teacher;

    const studentResult = await getStudentInTeacherOrgInternal(ctx, args.studentProfileId, teacher);
    if (!studentResult.ok) {
      return studentResult;
    }
    const student = studentResult.student;
    const now = Date.now();

    if (
      !(await teachesStudent(ctx, teacher._id, student._id)) ||
      !(await activeCredential(ctx, teacher))
    )
      return { ok: false as const, reason: "forbidden" as const };
    const existingCredential = await activeCredential(ctx, student);
    if (!existingCredential) return { ok: false as const, reason: "forbidden" as const };
    await ctx.db.patch(existingCredential._id, {
      passwordHash: args.passwordHash,
      passwordSalt: args.passwordSalt,
      passwordHashIterations: args.passwordHashIterations,
      updatedAt: now,
    });
    // A student who forgot the password can be locked out. The new password must work now.
    await clearLoginAttempts(ctx, student.username);

    const existingMetadata = asMetadataRecord(student.metadata);
    await ctx.db.patch(student._id, {
      metadata: {
        ...existingMetadata,
        lastPasswordResetAt: new Date(now).toISOString(),
        lastPasswordResetBy: teacher._id,
      },
      updatedAt: now,
    });

    return {
      ok: true as const,
      studentId: student._id,
      username: student.username,
      displayName: student.displayName ?? student.username,
    };
  },
});

export const changeOwnPassword = internalMutation({
  args: {
    expected: passwordCredential,
    passwordHash: v.string(),
    passwordSalt: v.string(),
    passwordHashIterations: v.number(),
  },
  returns: v.object({ ok: v.boolean() }),
  handler: async (ctx, { expected, ...fields }) => {
    const profile = await ctx.db.get(expected.profileId);
    const [credential, duplicate] = await ctx.db
      .query("auth_credentials")
      .withIndex("by_profile", (q) => q.eq("profileId", expected.profileId))
      .take(2);
    if (
      !profile ||
      !credential ||
      duplicate ||
      !matchesVerifiedCredential(profile, credential, expected) ||
      !(await ctx.db.get(profile.organizationId))
    )
      return { ok: false };
    const now = Date.now();
    await ctx.db.patch(credential._id, { ...fields, updatedAt: now });
    await ctx.db.patch(profile._id, {
      metadata: {
        ...asMetadataRecord(profile.metadata),
        lastPasswordChangedAt: new Date(now).toISOString(),
      },
      updatedAt: now,
    });
    return { ok: true };
  },
});

export const listCourseAccess = internalQuery({
  args: { profileId: v.id("profiles") },
  returns: v.array(
    v.object({
      courseKey: v.string(),
      status: v.union(v.literal("active"), v.literal("completed")),
    }),
  ),
  handler: async (ctx, { profileId }) => {
    const profile = await ctx.db.get(profileId);
    if (!profile || !(await activeCredential(ctx, profile))) return [];
    const active = await activeCourseKeys(ctx);
    const access = new Map<string, "active" | "completed">();
    if (profile.role === "admin") {
      for (const key of active) access.set(key, "active");
    } else if (profile.role === "teacher") {
      const sections = ctx.db
        .query("classes")
        .withIndex("by_teacher", (q) => q.eq("teacherId", profileId));
      for await (const section of sections)
        if (!section.archived) access.set(courseOf(section), "active");
    } else if (profile.role === "student") {
      const enrollments = ctx.db
        .query("class_enrollments")
        .withIndex("by_student", (q) => q.eq("studentId", profileId));
      for await (const enrollment of enrollments) {
        if (enrollment.status === "withdrawn") continue;
        const section = await ctx.db.get(enrollment.classId);
        if (!section || (section.archived && enrollment.status === "active")) continue;
        const owner = await getAuthorizedTeacher(ctx, section.teacherId);
        if (
          !owner ||
          owner.organizationId !== profile.organizationId ||
          owner.metadata?.isDeactivated
        )
          continue;
        const key = courseOf(section);
        if (access.get(key) !== "active") access.set(key, enrollment.status);
      }
    }
    return active.flatMap((courseKey) => {
      const status = access.get(courseKey);
      return status ? [{ courseKey, status }] : [];
    });
  },
});
