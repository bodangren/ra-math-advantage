import { internalMutation } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";
import { lesson1_1Slug } from "./precalc/seed_lesson_1_1";
import { courseOf, lessonByCourseAndSlug } from "../lib/courses";

const PASSWORD_HASH_ITERATIONS = 120000;

/**
 * Converts an ArrayBuffer to a URL-safe base64 string.
 * @param {ArrayBuffer} buffer - The ArrayBuffer to encode
 * @returns {string} URL-safe base64 string without padding
 */
function arrayBufferToBase64Url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
}

/**
 * Hashes a password with a salt using PBKDF2-SHA256.
 * @param {string} password - The plaintext password
 * @param {string} salt - The salt string
 * @returns {Promise<string>} The derived key as a URL-safe base64 string
 */
async function hashPassword(password: string, salt: string): Promise<string> {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );

  const derived = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: encoder.encode(salt),
      iterations: PASSWORD_HASH_ITERATIONS,
    },
    keyMaterial,
    256,
  );

  return arrayBufferToBase64Url(derived);
}

/**
 * Generates a cryptographically random salt.
 * @returns {string} URL-safe base64 string of 16 random bytes
 */
function generateSalt(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return arrayBufferToBase64Url(bytes.buffer);
}

interface SeedDemoUser {
  username: string;
  displayName: string;
  role: "teacher" | "student";
  password: string;
  profileId?: Id<"profiles">;
  authCredentialId?: string;
}

interface SeedDemoResult {
  organizationId: Id<"organizations">;
  teacher: SeedDemoUser;
  students: SeedDemoUser[];
  classId: Id<"classes">;
  enrollmentIds: Id<"class_enrollments">[];
}

export const DEMO_ORG_SLUG = "demo";

export function checkDemoProfile(
  profile: Doc<"profiles"> | null,
  organizationId: Id<"organizations">,
  role: "teacher" | "student",
) {
  if (profile && (profile.organizationId !== organizationId || profile.role !== role)) {
    throw new Error("The profile does not match the demo organization and role.");
  }
}

function checkDemoAccount(
  account: Doc<"auth_credentials"> | null,
  profileId: Id<"profiles">,
  organizationId: Id<"organizations">,
  role: "teacher" | "student",
) {
  if (
    account &&
    (account.profileId !== profileId ||
      account.organizationId !== organizationId ||
      account.role !== role)
  ) {
    throw new Error("The demo account does not match the profile, organization and role.");
  }
}

export function demoSeedEnabled() {
  return process.env.IM3_SEED_DEMO === "true";
}

/**
 * Convex internalMutation wrapper: seed demo env.
 * @returns {Promise<unknown>} The wrapper result.
 */
export const seedDemoEnv = internalMutation({
  args: {},
  handler: async (ctx): Promise<SeedDemoResult> => {
    if (!demoSeedEnabled()) throw new Error("IM3 demo seeding is disabled.");
    const now = Date.now();
    const orgName = "Demo Organization";

    const existingOrg = await ctx.db
      .query("organizations")
      .withIndex("by_slug", (q) => q.eq("slug", DEMO_ORG_SLUG))
      .unique();

    const organizationId: Id<"organizations"> = existingOrg
      ? existingOrg._id
      : await ctx.db.insert("organizations", {
          name: orgName,
          slug: DEMO_ORG_SLUG,
          settings: {},
          createdAt: now,
          updatedAt: now,
        });

    const teacherPassword = "Demo1234!";
    const teacherSalt = generateSalt();
    const teacherPasswordHash = await hashPassword(teacherPassword, teacherSalt);

    const existingTeacherProfile = await ctx.db
      .query("profiles")
      .withIndex("by_username", (q) => q.eq("username", "teacher@demo"))
      .unique();

    checkDemoProfile(existingTeacherProfile, organizationId, "teacher");
    const teacherProfileId: Id<"profiles"> = existingTeacherProfile
      ? existingTeacherProfile._id
      : await ctx.db.insert("profiles", {
          organizationId,
          username: "teacher@demo",
          role: "teacher",
          displayName: "Demo Teacher",
          metadata: {},
          createdAt: now,
          updatedAt: now,
        });

    const existingTeacherAuth = await ctx.db
      .query("auth_credentials")
      .withIndex("by_username", (q) => q.eq("username", "teacher@demo"))
      .unique();

    checkDemoAccount(existingTeacherAuth, teacherProfileId, organizationId, "teacher");
    if (!existingTeacherAuth) {
      await ctx.db.insert("auth_credentials", {
        profileId: teacherProfileId,
        username: "teacher@demo",
        role: "teacher",
        organizationId,
        passwordHash: teacherPasswordHash,
        passwordSalt: teacherSalt,
        passwordHashIterations: PASSWORD_HASH_ITERATIONS,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      });
    }

    const teacher: SeedDemoUser = {
      username: "teacher@demo",
      displayName: "Demo Teacher",
      role: "teacher",
      password: teacherPassword,
      profileId: teacherProfileId,
    };

    const studentUsernames = [
      "student1@demo",
      "student2@demo",
      "student3@demo",
      "student4@demo",
      "student5@demo",
    ];
    const studentDisplayNames = [
      "Student One",
      "Student Two",
      "Student Three",
      "Student Four",
      "Student Five",
    ];

    const students: SeedDemoUser[] = [];

    for (let i = 0; i < studentUsernames.length; i++) {
      const username = studentUsernames[i];
      const displayName = studentDisplayNames[i];
      const password = "Demo1234!";
      const salt = generateSalt();
      const passwordHash = await hashPassword(password, salt);

      const existingStudentProfile = await ctx.db
        .query("profiles")
        .withIndex("by_username", (q) => q.eq("username", username))
        .unique();

      checkDemoProfile(existingStudentProfile, organizationId, "student");
      const studentProfileId: Id<"profiles"> = existingStudentProfile
        ? existingStudentProfile._id
        : await ctx.db.insert("profiles", {
            organizationId,
            username,
            role: "student",
            displayName,
            metadata: {},
            createdAt: now,
            updatedAt: now,
          });

      const existingStudentAuth = await ctx.db
        .query("auth_credentials")
        .withIndex("by_username", (q) => q.eq("username", username))
        .unique();

      checkDemoAccount(existingStudentAuth, studentProfileId, organizationId, "student");
      if (!existingStudentAuth) {
        await ctx.db.insert("auth_credentials", {
          profileId: studentProfileId,
          username,
          role: "student",
          organizationId,
          passwordHash,
          passwordSalt: salt,
          passwordHashIterations: PASSWORD_HASH_ITERATIONS,
          isActive: true,
          createdAt: now,
          updatedAt: now,
        });
      }

      students.push({
        username,
        displayName,
        role: "student",
        password,
        profileId: studentProfileId,
      });
    }

    // Seed deactivated student for E2E auth tests
    const deactivatedUsername = "deactivated@demo";
    const deactivatedDisplayName = "Deactivated Student";
    const deactivatedPassword = "Demo1234!";
    const deactivatedSalt = generateSalt();
    const deactivatedPasswordHash = await hashPassword(deactivatedPassword, deactivatedSalt);

    const existingDeactivatedProfile = await ctx.db
      .query("profiles")
      .withIndex("by_username", (q) => q.eq("username", deactivatedUsername))
      .unique();

    checkDemoProfile(existingDeactivatedProfile, organizationId, "student");
    const deactivatedProfileId: Id<"profiles"> = existingDeactivatedProfile
      ? existingDeactivatedProfile._id
      : await ctx.db.insert("profiles", {
          organizationId,
          username: deactivatedUsername,
          role: "student",
          displayName: deactivatedDisplayName,
          metadata: { isDeactivated: true },
          createdAt: now,
          updatedAt: now,
        });

    const existingDeactivatedAuth = await ctx.db
      .query("auth_credentials")
      .withIndex("by_username", (q) => q.eq("username", deactivatedUsername))
      .unique();

    checkDemoAccount(existingDeactivatedAuth, deactivatedProfileId, organizationId, "student");
    if (!existingDeactivatedAuth) {
      await ctx.db.insert("auth_credentials", {
        profileId: deactivatedProfileId,
        username: deactivatedUsername,
        role: "student",
        organizationId,
        passwordHash: deactivatedPasswordHash,
        passwordSalt: deactivatedSalt,
        passwordHashIterations: PASSWORD_HASH_ITERATIONS,
        isActive: false,
        createdAt: now,
        updatedAt: now,
      });
    }

    async function ensureClass(courseKey: "im3" | "precalc", name: string) {
      const sections = ctx.db
        .query("classes")
        .withIndex("by_teacher", (q) => q.eq("teacherId", teacherProfileId));
      let existingClass: Doc<"classes"> | undefined;
      for await (const section of sections) {
        if (section.name !== name || courseOf(section) !== courseKey || section.archived) continue;
        if (existingClass) throw new Error(`Duplicate demo class for ${name}.`);
        existingClass = section;
      }
      if (
        existingClass &&
        (existingClass.courseKey === undefined || existingClass.academicYear === undefined)
      ) {
        await ctx.db.patch(existingClass._id, {
          courseKey,
          academicYear: existingClass.academicYear ?? "2026-2027",
        });
      }
      const classId: Id<"classes"> =
        existingClass?._id ??
        (await ctx.db.insert("classes", {
          courseKey,
          academicYear: "2026-2027",
          teacherId: teacherProfileId,
          name,
          archived: false,
          createdAt: now,
          updatedAt: now,
        }));

      const enrollmentIds: Id<"class_enrollments">[] = [];

      for (const student of students) {
        if (!student.profileId) continue;

        const existingEnrollment = await ctx.db
          .query("class_enrollments")
          .withIndex("by_class_and_student", (q) =>
            q.eq("classId", classId).eq("studentId", student.profileId!),
          )
          .unique();

        if (!existingEnrollment) {
          const enrollmentId = await ctx.db.insert("class_enrollments", {
            classId,
            studentId: student.profileId,
            enrolledAt: now,
            status: "active",
            createdAt: now,
            updatedAt: now,
          });
          enrollmentIds.push(enrollmentId);
        } else {
          enrollmentIds.push(existingEnrollment._id);
        }
      }

      for (const key of courseKey === "im3" ? [courseKey, undefined] : [courseKey]) {
        const lessons = ctx.db
          .query("lessons")
          .withIndex("by_course_unit_order", (q) =>
            courseKey === "precalc"
              ? q.eq("courseKey", key).eq("unitNumber", 1)
              : q.eq("courseKey", key),
          );
        for await (const lesson of lessons) {
          if (lesson.unitNumber === 0 || lesson.metadata?.authoringTeacherId !== undefined)
            continue;
          const existingClassLesson = await ctx.db
            .query("class_lessons")
            .withIndex("by_class_and_lesson", (q) =>
              q.eq("classId", classId).eq("lessonId", lesson._id),
            )
            .unique();

          if (!existingClassLesson) {
            await ctx.db.insert("class_lessons", {
              classId,
              lessonId: lesson._id,
              assignedAt: now,
              createdAt: now,
            });
          }
        }
      }
      return { classId, enrollmentIds };
    }
    const { classId, enrollmentIds } = await ensureClass("im3", "IM3 Period 1");
    const firstTopic = await lessonByCourseAndSlug(ctx, "precalc", lesson1_1Slug);
    if (firstTopic && firstTopic.metadata?.authoringTeacherId === undefined) {
      await ensureClass("precalc", "AP Precalculus Demo");
    }
    return {
      organizationId,
      teacher,
      students,
      classId,
      enrollmentIds,
    };
  },
});
