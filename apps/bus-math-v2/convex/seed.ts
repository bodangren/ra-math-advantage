import { assignRoster, profileByUsername } from "./roster";
/**
 * Convex curriculum + demo account seed helpers.
 *
 * Usage:
 *   npx convex run seed:seedPublishedCurriculum
 *   npx convex run seed:createFirstTeacher
 * See DEVELOPMENT.md for setup and demo restrictions.
 *
 * `seedUnit1Lesson1` is kept as a compatibility alias, but it now seeds the
 * full published curriculum manifest rather than a one-off lesson.
 *
 * Published activity props are sourced from the generated authored manifest in
 * `lib/curriculum/generated`, so reseeding should be run after regenerating
 * authored modules.
 */

import { v } from "convex/values";
import { PASSWORD_HASH_ITERATIONS } from "@math-platform/core-auth/constants";
import { validatePasswordForRole } from "@math-platform/core-auth/password-policy";
import { generatePasswordSalt, hashPassword } from "@math-platform/core-auth/session";
import { internalMutation, mutation, type MutationCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import {
  buildPublishedCurriculumSeedPlan,
  type PublishedActivity,
  type PublishedCurriculumLesson,
  type PublishedSection,
} from "../lib/curriculum/published-manifest";
import { getBm2AccountingEquationEventActivity } from "../lib/practice/drafts/accounting-equation-event";
import { BM2_LEARNING_EVIDENCE_PILOT } from "../lib/learning-evidence/bm2-pilot";
import { resolveLatestPublishedLessonVersion } from "../lib/progress/published-curriculum";
import capabilityGraph from "../curriculum/skill-graph/nodes.json";

function activitySignature(activity: Omit<PublishedActivity, "key">) {
  return canonicalContent([
    activity.componentKey,
    activity.displayName,
    activity.description,
    activity.props,
    activity.gradingConfig,
  ]);
}

/** Compare stored JSON values without depending on database object key order. */
function canonicalContent(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalContent).join(",")}]`;
  if (value && typeof value === "object")
    return `{${Object.entries(value)
      .filter(([, item]) => item !== undefined)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, item]) => `${JSON.stringify(key)}:${canonicalContent(item)}`)
      .join(",")}}`;
  return JSON.stringify(value ?? null);
}

/**
 * Upserts a competency standard by code, using an in-memory cache to avoid
 * redundant inserts within the same seed run.
 * @param ctx - The Convex mutation context.
 * @param code - The unique competency standard code.
 * @param now - The current timestamp in milliseconds.
 * @param cache - An in-memory map of previously resolved standard IDs.
 * @returns The Convex ID of the competency standard.
 */
async function ensureCompetencyStandard(
  ctx: MutationCtx,
  code: string,
  now: number,
  cache: Map<string, Id<"competency_standards">>,
  stored: Doc<"competency_standards">[],
) {
  const cached = cache.get(code);
  if (cached) {
    return cached;
  }

  if (stored.length > 1) throw new Error("Duplicate competency standard " + code + ".");
  const existing = stored[0];

  const capability = capabilityGraph.nodes.find((node) =>
    node.metadata.standardCodes.includes(code),
  );
  if (!capability) throw new Error(`Missing capability description for ${code}`);
  const descriptions = {
    description: capability.description,
    studentFriendlyDescription: capability.title,
  };

  if (existing) {
    if (
      existing.description !== descriptions.description ||
      existing.studentFriendlyDescription !== descriptions.studentFriendlyDescription
    )
      await ctx.db.patch(existing._id, descriptions);
    cache.set(code, existing._id);
    return existing._id;
  }

  const standardId = await ctx.db.insert("competency_standards", {
    code,
    ...descriptions,
    category: "Curriculum",
    isActive: true,
    createdAt: now,
  });

  cache.set(code, standardId);
  return standardId;
}

/**
 * Upserts an activity by component key and display name, patching existing
 * records or inserting new ones with an in-memory signature cache.
 * @param ctx - The Convex mutation context.
 * @param activity - The published activity to upsert.
 * @param now - The current timestamp in milliseconds.
 * @param existingActivities - The existing activity docs from the database.
 * @param cache - An in-memory map of previously resolved activity IDs.
 * @returns The Convex ID of the activity.
 */
async function ensureActivity(
  ctx: MutationCtx,
  activity: PublishedActivity,
  now: number,
  existingActivities: Omit<Doc<"activities">, "_creationTime">[],
  cache: Map<string, Id<"activities">>,
  referencedActivityIds: Set<string>,
) {
  const signature = activitySignature(activity);
  const cached = cache.get(signature);
  if (cached) {
    return cached;
  }

  const pilotSource = BM2_LEARNING_EVIDENCE_PILOT.mappings[0].source;
  const event = getBm2AccountingEquationEventActivity(activity.key);
  const isPilot = activity.key === pilotSource.activityKey || event !== null;
  const isProject =
    activity.componentKey === "spreadsheet-evaluator" &&
    activity.props.teacherReview === true &&
    activity.props.templateId === activity.key &&
    (activity.key.endsWith("-project-evidence") || activity.key === "capstone-presentation-record");
  const stableActivityId =
    event?.stableActivityId ??
    (isPilot ? pilotSource.activityId : isProject ? activity.key : undefined);
  let existing =
    (stableActivityId === undefined
      ? undefined
      : existingActivities.find((candidate) => candidate.stableActivityId === stableActivityId)) ??
    existingActivities.find(
      (candidate) =>
        candidate.componentKey === activity.componentKey &&
        candidate.displayName === activity.displayName &&
        (candidate.description ?? null) === (activity.description ?? null),
    );

  const changed = existing && activitySignature(existing) !== signature;
  const protectedContent =
    existing && (event || isProject || referencedActivityIds.has(existing._id));
  if (changed && protectedContent) {
    if (isPilot)
      throw new Error(
        "Changing the published pilot requires a new lesson version and an explicit pilot mapping.",
      );
    // Keep the earlier activity for saved work and the earlier lesson version.
    existing = existingActivities.find(
      (candidate) =>
        candidate.componentKey === activity.componentKey &&
        candidate.displayName === activity.displayName &&
        activitySignature(candidate) === signature,
    );
  }

  if (existing) {
    if (
      (changed && !protectedContent) ||
      (stableActivityId && existing.stableActivityId !== stableActivityId)
    ) {
      await ctx.db.patch(existing._id, {
        ...(stableActivityId
          ? {
              componentKey: activity.componentKey,
              displayName: activity.displayName,
              stableActivityId,
            }
          : {}),
        description: activity.description,
        props: activity.props,
        gradingConfig: activity.gradingConfig,
        updatedAt: now,
      });
    }
    cache.set(signature, existing._id);
    return existing._id;
  }

  const fields = {
    componentKey: activity.componentKey,
    ...(stableActivityId === undefined ? {} : { stableActivityId }),
    displayName: activity.displayName,
    description: activity.description,
    props: activity.props,
    gradingConfig: activity.gradingConfig,
    createdAt: now,
    updatedAt: now,
  };
  const activityId = await ctx.db.insert("activities", fields);
  existingActivities.push({ ...fields, _id: activityId });

  cache.set(signature, activityId);
  return activityId;
}

/**
 * Preserve the links when the published standards are unchanged.
 * @param ctx - The Convex mutation context.
 * @param lessonVersionId - The ID of the lesson version.
 * @param standardIds - The standard IDs and primary flags to link.
 * @param now - The current timestamp in milliseconds.
 */
async function replaceLessonStandards(
  ctx: MutationCtx,
  lessonVersionId: Id<"lesson_versions">,
  standardIds: Array<{ standardId: Id<"competency_standards">; isPrimary: boolean }>,
  now: number,
  existingLinks: Doc<"lesson_standards">[],
) {
  if (
    existingLinks.length === standardIds.length &&
    existingLinks.every(
      (link, i) =>
        link.standardId === standardIds[i].standardId &&
        link.isPrimary === standardIds[i].isPrimary,
    )
  )
    return;
  for (const link of existingLinks) {
    await ctx.db.delete!(link._id);
  }

  for (const standard of standardIds) {
    await ctx.db.insert("lesson_standards", {
      lessonVersionId,
      standardId: standard.standardId,
      isPrimary: standard.isPrimary,
      createdAt: now,
    });
  }
}

/**
 * Resolves activity references in section content by replacing logical activity
 * keys with their actual Convex IDs from the mapping.
 * @param section - The published section to normalize.
 * @param activityIdByLogicalKey - Map from logical activity key to Convex ID.
 * @returns The resolved section content object.
 * @throws If a referenced activity key is missing from the mapping.
 */
function normalizeSectionContent(
  section: PublishedSection,
  activityIdByLogicalKey: Map<string, Id<"activities">>,
) {
  if (section.sectionType === "activity" && typeof section.content.activityId === "string") {
    const resolvedActivityId = activityIdByLogicalKey.get(section.content.activityId);
    if (!resolvedActivityId) {
      throw new Error(`Missing activity mapping for ${section.content.activityId}`);
    }

    return {
      ...section.content,
      activityId: resolvedActivityId,
    };
  }

  return section.content;
}

/** Read the course tables once in the publication transaction. Never scan student work. */
async function readCourse(ctx: MutationCtx) {
  const [lessons, standards, activities, sections] = await Promise.all([
    ctx.db.query("lessons").collect(),
    ctx.db.query("competency_standards").collect(),
    ctx.db.query("activities").collect(),
    ctx.db.query("phase_sections").collect(),
  ]);
  const [versions, phases, links] = lessons.length
    ? await Promise.all([
        ctx.db.query("lesson_versions").collect(),
        ctx.db.query("phase_versions").collect(),
        ctx.db.query("lesson_standards").collect(),
      ])
    : [[], [], []];
  const referencedActivityIds = new Set<string>();
  for (const section of sections)
    if (section.sectionType === "activity")
      referencedActivityIds.add(String(section.content.activityId));
  return {
    lessons: Map.groupBy(lessons, (row) => row.slug),
    standards: Map.groupBy(standards, (row) => row.code),
    versions: Map.groupBy(versions, (row) => row.lessonId),
    phases: Map.groupBy(phases, (row) => row.lessonVersionId),
    links: Map.groupBy(links, (row) => row.lessonVersionId),
    sections: Map.groupBy(sections, (row) => row.phaseVersionId),
    activities,
    referencedActivityIds,
  };
}

async function upsertPublishedLesson(
  ctx: MutationCtx,
  lesson: PublishedCurriculumLesson,
  now: number,
  course: Awaited<ReturnType<typeof readCourse>>,
  standardCache: Map<string, Id<"competency_standards">>,
  activityCache: Map<string, Id<"activities">>,
) {
  const savedLessons = course.lessons.get(lesson.slug) ?? [];
  if (savedLessons.length > 1) throw new Error("Duplicate lesson slug " + lesson.slug + ".");
  const existingLesson = savedLessons[0];
  const fields = {
    unitNumber: lesson.unitNumber,
    title: lesson.title,
    slug: lesson.slug,
    description: lesson.description,
    learningObjectives: lesson.learningObjectives,
    orderIndex: lesson.orderIndex,
    metadata: lesson.metadata,
  };
  const versions = existingLesson ? (course.versions.get(existingLesson._id) ?? []) : [];
  const latest = resolveLatestPublishedLessonVersion(versions);
  if (latest && latest.version > lesson.version.version)
    throw new Error("A newer published lesson version already exists for " + lesson.slug + ".");
  const matches = versions.filter((row) => row.version === lesson.version.version);
  if (matches.length > 1) throw new Error("Duplicate lesson version for " + lesson.slug + ".");
  const existingVersion = matches[0];
  const lessonId =
    existingLesson?._id ??
    (await ctx.db.insert("lessons", { ...fields, createdAt: now, updatedAt: now }));
  if (
    existingLesson &&
    (Object.keys(fields) as (keyof typeof fields)[]).some(
      (key) => canonicalContent(existingLesson[key]) !== canonicalContent(fields[key]),
    )
  )
    await ctx.db.patch(lessonId, { ...fields, updatedAt: now });

  if (
    existingVersion?.status === "published" &&
    (existingVersion.title !== lesson.version.title ||
      existingVersion.description !== lesson.version.description)
  ) {
    throw new Error("Changing published lesson content requires a new lesson version.");
  }
  const lessonVersionId =
    existingVersion?._id ??
    (await ctx.db.insert("lesson_versions", {
      lessonId,
      ...lesson.version,
      createdAt: now,
    }));
  if (existingVersion && existingVersion.status !== "published") {
    await ctx.db.patch(lessonVersionId, lesson.version);
  }

  const standardIds = [];
  for (const standard of lesson.standards) {
    const standardId = await ensureCompetencyStandard(
      ctx,
      standard.code,
      now,
      standardCache,
      course.standards.get(standard.code) ?? [],
    );
    standardIds.push({ standardId, isPrimary: standard.isPrimary });
  }

  await replaceLessonStandards(
    ctx,
    lessonVersionId,
    standardIds,
    now,
    course.links.get(lessonVersionId) ?? [],
  );
  const existingPhases = course.phases.get(lessonVersionId) ?? [];
  if (
    existingPhases.some(
      (phase) => !lesson.phases.some((planned) => planned.phaseNumber === phase.phaseNumber),
    )
  ) {
    throw new Error("Removing a published phase requires a new lesson version.");
  }

  const activityIdByLogicalKey = new Map<string, Id<"activities">>();
  for (const activity of lesson.activities) {
    const activityId = await ensureActivity(
      ctx,
      activity,
      now,
      course.activities,
      activityCache,
      course.referencedActivityIds,
    );
    activityIdByLogicalKey.set(activity.key, activityId);
  }

  if (existingPhases.length > 0) {
    for (const phase of lesson.phases) {
      const savedPhase = existingPhases.find(
        (candidate) => candidate.phaseNumber === phase.phaseNumber,
      );
      if (!savedPhase) throw new Error("Adding published phases requires a new lesson version.");
      const savedSections = course.sections.get(savedPhase._id) ?? [];
      savedSections.sort((a, b) => a.sequenceOrder - b.sequenceOrder);
      const savedContent = savedSections.map((section) => ({
        sectionType: section.sectionType,
        content: section.content,
      }));
      const plannedContent = phase.sections.map((section) => ({
        sectionType: section.sectionType,
        content: normalizeSectionContent(section, activityIdByLogicalKey),
      }));
      if (
        savedPhase.title !== phase.title ||
        canonicalContent(savedContent) !== canonicalContent(plannedContent)
      ) {
        throw new Error("Changing published phase content requires a new lesson version.");
      }
      if (savedPhase.estimatedMinutes !== phase.estimatedMinutes) {
        // Keep existing phase IDs, guided completions and instruction records for the time correction only.
        const first = lesson.unitNumber === 1;
        const prior = {
          core_instruction: first
            ? [10, 15, 20, [4, 7].includes(lesson.orderIndex) ? 25 : 20, 10, 5]
            : [8, 8, 8, 8, 8, 8],
          project_sprint: first ? [10, 15, 15, 10] : [12, 12, 12, 12],
          summative_mastery: first ? [10, 35, 5] : [15, 15, 15],
          capstone: [],
        }[lesson.lessonType];
        if (
          lesson.metadata.duration !== 40 ||
          savedPhase.estimatedMinutes !== prior[phase.phaseNumber - 1]
        )
          throw new Error("Changing published timing requires a new lesson version.");
        await ctx.db.patch(savedPhase._id, { estimatedMinutes: phase.estimatedMinutes });
      }
    }
    return lessonId;
  }

  for (const phase of lesson.phases) {
    const phaseId = await ctx.db.insert("phase_versions", {
      lessonVersionId,
      phaseNumber: phase.phaseNumber,
      title: phase.title,
      estimatedMinutes: phase.estimatedMinutes,
      createdAt: now,
    });

    for (const [index, section] of phase.sections.entries()) {
      await ctx.db.insert("phase_sections", {
        phaseVersionId: phaseId,
        sequenceOrder: index + 1,
        sectionType: section.sectionType,
        content: normalizeSectionContent(section, activityIdByLogicalKey),
        createdAt: now,
      });
    }
  }

  return lessonId;
}

/**
 * Seeds the full published curriculum from the manifest by upserting every
 * lesson, its standards, activities, phases, and sections.
 * @param ctx - The Convex mutation context.
 * @returns A summary with status, lesson count, and seeded lesson IDs.
 */
async function seedPublishedCurriculumHandler(ctx: MutationCtx) {
  const now = Date.now();
  const seedPlan = buildPublishedCurriculumSeedPlan();
  const course = await readCourse(ctx);
  const standardCache = new Map<string, Id<"competency_standards">>();
  const activityCache = new Map<string, Id<"activities">>();

  const lessonIds: Id<"lessons">[] = [];
  for (const lesson of seedPlan.lessons) {
    lessonIds.push(
      await upsertPublishedLesson(ctx, lesson, now, course, standardCache, activityCache),
    );
  }

  return {
    status: "seeded",
    lessonCount: seedPlan.lessons.length,
    instructionalUnitCount: seedPlan.instructionalUnitCount,
    capstoneLessonCount: seedPlan.capstoneLessonCount,
    lessonIds,
  };
}

/**
 * Patches mismatched activity props for published lessons by comparing the
 * seed plan against the database and updating any drifted records.
 * @param ctx - The Convex mutation context.
 * @returns A summary with status and the number of repaired activities.
 */
async function repairPublishedActivityPropsHandler(ctx: MutationCtx) {
  const now = Date.now();
  const seedPlan = buildPublishedCurriculumSeedPlan();
  let repairedCount = 0;

  for (const lesson of seedPlan.lessons) {
    const lessonRow = await ctx.db
      .query("lessons")
      .withIndex("by_slug", (q) => q.eq("slug", lesson.slug))
      .unique();
    if (!lessonRow) {
      continue;
    }

    const versions = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson", (q) => q.eq("lessonId", lessonRow._id))
      .collect();
    const latestVersion = resolveLatestPublishedLessonVersion(versions);
    if (!latestVersion || latestVersion.version !== lesson.version.version) {
      continue;
    }

    const phaseRows = await ctx.db
      .query("phase_versions")
      .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", latestVersion._id))
      .collect();
    const phaseByNumber = new Map(phaseRows.map((phase) => [phase.phaseNumber, phase]));

    for (const plannedPhase of lesson.phases) {
      const phaseRow = phaseByNumber.get(plannedPhase.phaseNumber);
      if (!phaseRow) {
        continue;
      }

      const sectionRows = await ctx.db
        .query("phase_sections")
        .withIndex("by_phase_version", (q) => q.eq("phaseVersionId", phaseRow._id))
        .collect();
      sectionRows.sort((a, b) => a.sequenceOrder - b.sequenceOrder);

      for (let index = 0; index < plannedPhase.sections.length; index += 1) {
        const plannedSection = plannedPhase.sections[index];
        const sectionRow = sectionRows[index];

        if (
          plannedSection.sectionType !== "activity" ||
          sectionRow?.sectionType !== "activity" ||
          typeof plannedSection.content.activityId !== "string" ||
          typeof sectionRow.content.activityId !== "string"
        ) {
          continue;
        }

        const plannedActivity = lesson.activities.find(
          (activity) => activity.key === plannedSection.content.activityId,
        );
        if (!plannedActivity) {
          continue;
        }

        const activityRow = await ctx.db.get(sectionRow.content.activityId as Id<"activities">);
        if (!activityRow) {
          continue;
        }

        // Workbook changes require a new version. Preserve prior attempts and journal responses.
        if (
          getBm2AccountingEquationEventActivity(plannedActivity.key) ||
          activityRow.props.teacherReview === true ||
          plannedActivity.props.teacherReview === true
        )
          continue;
        const shouldPatch =
          activityRow.componentKey !== plannedActivity.componentKey ||
          activityRow.displayName !== plannedActivity.displayName ||
          (activityRow.description ?? null) !== (plannedActivity.description ?? null) ||
          JSON.stringify(activityRow.props) !== JSON.stringify(plannedActivity.props) ||
          JSON.stringify(activityRow.gradingConfig ?? null) !==
            JSON.stringify(plannedActivity.gradingConfig ?? null);

        if (!shouldPatch) {
          continue;
        }

        await ctx.db.patch(activityRow._id, {
          componentKey: plannedActivity.componentKey,
          displayName: plannedActivity.displayName,
          description: plannedActivity.description,
          props: plannedActivity.props,
          gradingConfig: plannedActivity.gradingConfig,
          updatedAt: now,
        });
        repairedCount += 1;
      }
    }
  }

  return {
    status: "repaired",
    repairedCount,
  };
}

/**
 * Throws if the current authenticated user is not an admin.
 * @param ctx - The Convex mutation context.
 * @throws If the user is unauthenticated or does not have admin role.
 */
async function requireAdmin(ctx: MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity?.email) throw new Error("Unauthenticated");
  const profile = await profileByUsername(ctx, identity.email);
  if (profile?.role !== "admin") throw new Error("Unauthorized: admin role required");
  return profile;
}

export const assignWorkbookRoster = internalMutation({
  args: { teacherUsername: v.string(), studentUsernames: v.array(v.string()) },
  handler: async (ctx, args) => {
    const admin = await requireAdmin(ctx);
    return assignRoster(ctx, admin.organizationId, args.teacherUsername, args.studentUsernames);
  },
});

// This operation is separate from curriculum publication. Only a deployment operator can run it.
export const createFirstTeacher = internalMutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    if (process.env.BM2_SEED_DEMO === "true") throw new Error("Disable demo seeding first.");
    const name = process.env.BM2_SCHOOL_NAME?.trim();
    const username = process.env.BM2_TEACHER_USERNAME?.trim();
    const password = process.env.BM2_TEACHER_PASSWORD;
    if (
      !name ||
      !username ||
      username.length > 255 ||
      /^demo_|@demo$/i.test(username) ||
      !password ||
      password.length > 255 ||
      validatePasswordForRole("teacher", password)
    ) {
      throw new Error("Check the school and teacher settings.");
    }
    for (const table of ["organizations", "profiles", "auth_credentials"] as const) {
      if (await ctx.db.query(table).first())
        throw new Error("This operation requires an empty school database.");
    }
    const passwordSalt = generatePasswordSalt();
    const passwordHash = await hashPassword(password, passwordSalt, PASSWORD_HASH_ITERATIONS);
    const now = Date.now();
    const dates = { createdAt: now, updatedAt: now };
    const organizationId = await ctx.db.insert("organizations", { name, slug: "school", ...dates });
    const teacher = { username, organizationId, role: "teacher" as const, ...dates };
    const profileId = await ctx.db.insert("profiles", teacher);
    await ctx.db.insert("auth_credentials", {
      ...teacher,
      profileId,
      isActive: true,
      passwordSalt,
      passwordHash,
      passwordHashIterations: PASSWORD_HASH_ITERATIONS,
    });
    return null;
  },
});

export const seedPublishedCurriculum = internalMutation({
  args: {},
  handler: seedPublishedCurriculumHandler,
});

export const seedUnit1Lesson1 = seedPublishedCurriculum;

export const repairPublishedActivityProps = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return repairPublishedActivityPropsHandler(ctx);
  },
});

export const seedDemoAccounts = internalMutation({
  args: {},
  handler: async (ctx) => {
    if (process.env.BM2_SEED_DEMO !== "true") throw new Error("Demo seeding is disabled.");
    await requireAdmin(ctx);
    const now = Date.now();
    const DEV_ITERATIONS = 10_000;

    let org = await ctx.db
      .query("organizations")
      .withIndex("by_slug", (q) => q.eq("slug", "demo-org"))
      .unique();

    if (!org) {
      const orgId = await ctx.db.insert("organizations", {
        name: "Demo Organization",
        slug: "demo-org",
        settings: {},
        createdAt: now,
        updatedAt: now,
      });
      org = await ctx.db.get(orgId);
    }

    if (!org) {
      throw new Error("Failed to create or retrieve demo-org");
    }

    const demoUsers = [
      {
        username: "demo_teacher",
        role: "teacher" as const,
        displayName: "Demo Teacher",
        password: "demo123",
      },
      {
        username: "demo_student",
        role: "student" as const,
        displayName: "Demo Student",
        password: "demo123",
      },
      {
        username: "demo_admin",
        role: "admin" as const,
        displayName: "Demo Admin",
        password: "demo123",
      },
    ];

    const results: Array<{ username: string; status: string }> = [];

    for (const user of demoUsers) {
      let profile = await profileByUsername(ctx, user.username);
      if (profile && (profile.organizationId !== org._id || profile.role !== user.role))
        throw new Error("Invalid demo account.");

      if (!profile) {
        const profileId = await ctx.db.insert("profiles", {
          organizationId: org._id,
          username: user.username,
          role: user.role,
          displayName: user.displayName,
          createdAt: now,
          updatedAt: now,
        });
        profile = await ctx.db.get(profileId);
      }

      if (!profile) {
        results.push({ username: user.username, status: "profile_error" });
        continue;
      }

      const salt = generatePasswordSalt();
      const passwordHash = await hashPassword(user.password, salt, DEV_ITERATIONS);

      const existingCredential = await ctx.db
        .query("auth_credentials")
        .withIndex("by_username", (q) => q.eq("username", user.username))
        .unique();

      if (existingCredential) {
        await ctx.db.patch(existingCredential._id, {
          passwordHash,
          passwordSalt: salt,
          passwordHashIterations: DEV_ITERATIONS,
          isActive: true,
          updatedAt: now,
        });
        results.push({ username: user.username, status: "updated" });
      } else {
        await ctx.db.insert("auth_credentials", {
          profileId: profile._id,
          username: user.username,
          role: user.role,
          organizationId: org._id,
          passwordHash,
          passwordSalt: salt,
          passwordHashIterations: DEV_ITERATIONS,
          isActive: true,
          createdAt: now,
          updatedAt: now,
        });
        results.push({ username: user.username, status: "created" });
      }
    }

    await assignRoster(ctx, org._id, "demo_teacher", ["demo_student"]);
    return {
      status: "seeded",
      orgId: org._id,
      results,
    };
  },
});
