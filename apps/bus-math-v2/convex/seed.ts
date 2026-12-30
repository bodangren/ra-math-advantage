import { beforeCorrection, previousParagraphs } from "../lib/curriculum/previous-lesson-text";
import { assignRoster, profileByUsername, schoolExists } from "./roster";
/**
 * Convex curriculum + demo account seed helpers.
 *
 * Usage:
 *   npx convex run seed:publishCurriculum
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
import { internal } from "./_generated/api";
import {
  internalAction,
  internalMutation,
  internalQuery,
  type MutationCtx,
  type QueryCtx,
} from "./_generated/server";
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
) {
  const cached = cache.get(code);
  if (cached) {
    return cached;
  }

  const stored = await ctx.db
    .query("competency_standards")
    .withIndex("by_code", (q) => q.eq("code", code))
    .collect();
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
 * @param cache - An in-memory map of previously resolved activity IDs.
 * @returns The Convex ID of the activity.
 */
async function ensureActivity(
  ctx: MutationCtx,
  activity: PublishedActivity,
  now: number,
  cache: Map<string, Id<"activities">>,
  isReferenced: (id: Id<"activities">) => Promise<boolean>,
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
  const byName = (name: string) =>
    ctx.db
      .query("activities")
      .withIndex("by_display_name", (q) => q.eq("displayName", name))
      .collect();
  const existingActivities = await byName(activity.displayName);
  let existing =
    (stableActivityId === undefined
      ? undefined
      : await ctx.db
          .query("activities")
          .withIndex("by_stable_activity_id", (q) => q.eq("stableActivityId", stableActivityId))
          .first()) ??
    existingActivities.find(
      (candidate) =>
        candidate.componentKey === activity.componentKey &&
        candidate.displayName === activity.displayName &&
        (candidate.description ?? null) === (activity.description ?? null),
    );

  let changed = existing && activitySignature(existing) !== signature;
  if (changed && !isPilot) {
    // A previous edition can have the same name and description.
    const exact = existingActivities.find(
      (candidate) =>
        candidate._id !== existing?._id &&
        candidate.componentKey === activity.componentKey &&
        activitySignature(candidate) === signature,
    );
    if (exact) {
      existing = exact;
      changed = false;
    }
  }
  const prior = (!existing || changed) && beforeCorrection(activity);
  if (prior) {
    const original = activitySignature(prior);
    const candidates =
      prior.displayName === activity.displayName
        ? existingActivities
        : await byName(prior.displayName);
    const match = candidates.find(
      (row) =>
        row.componentKey === prior.componentKey &&
        row.displayName === prior.displayName &&
        activitySignature(row) === original,
    );
    if (match) {
      const { displayName, description, props } = activity;
      await ctx.db.patch(match._id, { displayName, description, props, updatedAt: now });
      cache.set(signature, match._id);
      return match._id;
    }
  }
  const protectedContent =
    existing && changed && (event || isProject || (await isReferenced(existing._id)));
  if (protectedContent) {
    // The version 1 notebook predates the pilot. Keep it on its old lesson version.
    if (event || (isPilot && existing?.stableActivityId))
      throw new Error(
        "Changing the published pilot requires a new lesson version and an explicit pilot mapping.",
      );
    // Keep the earlier activity for saved work and the earlier lesson version.
    existing = undefined;
  }

  if (existing) {
    if (changed || (stableActivityId && existing.stableActivityId !== stableActivityId)) {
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

async function upsertPublishedLesson(
  ctx: MutationCtx,
  lesson: PublishedCurriculumLesson,
  now: number,
  standardCache: Map<string, Id<"competency_standards">>,
  activityCache: Map<string, Id<"activities">>,
  isReferenced: (id: Id<"activities">) => Promise<boolean>,
) {
  const savedLessons = await ctx.db
    .query("lessons")
    .withIndex("by_slug", (q) => q.eq("slug", lesson.slug))
    .collect();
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
  const versions = existingLesson
    ? await ctx.db
        .query("lesson_versions")
        .withIndex("by_lesson", (q) => q.eq("lessonId", existingLesson._id))
        .collect()
    : [];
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
    const standardId = await ensureCompetencyStandard(ctx, standard.code, now, standardCache);
    standardIds.push({ standardId, isPrimary: standard.isPrimary });
  }

  await replaceLessonStandards(
    ctx,
    lessonVersionId,
    standardIds,
    now,
    existingVersion
      ? await ctx.db
          .query("lesson_standards")
          .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", lessonVersionId))
          .collect()
      : [],
  );
  const existingPhases = existingVersion
    ? await ctx.db
        .query("phase_versions")
        .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", lessonVersionId))
        .collect()
    : [];
  if (new Set(existingPhases.map((p) => p.phaseNumber)).size !== existingPhases.length)
    throw new Error("Duplicate phase number for " + lesson.slug + ".");
  if (
    existingPhases.some(
      (phase) => !lesson.phases.some((planned) => planned.phaseNumber === phase.phaseNumber),
    )
  ) {
    throw new Error("Removing a published phase requires a new lesson version.");
  }

  const activityIdByLogicalKey = new Map<string, Id<"activities">>();
  for (const activity of lesson.activities) {
    const activityId = await ensureActivity(ctx, activity, now, activityCache, isReferenced);
    activityIdByLogicalKey.set(activity.key, activityId);
  }

  if (existingPhases.length > 0) {
    for (const phase of lesson.phases) {
      const savedPhase = existingPhases.find(
        (candidate) => candidate.phaseNumber === phase.phaseNumber,
      );
      if (!savedPhase) throw new Error("Adding published phases requires a new lesson version.");
      const savedSections = await ctx.db
        .query("phase_sections")
        .withIndex("by_phase_version", (q) => q.eq("phaseVersionId", savedPhase._id))
        .collect();
      savedSections.sort((a, b) => a.sequenceOrder - b.sequenceOrder);
      const savedContent = savedSections.map((section) => ({
        sectionType: section.sectionType,
        content: section.content,
      }));
      const plannedContent = phase.sections.map((section) => ({
        sectionType: section.sectionType,
        content: normalizeSectionContent(section, activityIdByLogicalKey),
      }));
      for (const [index, section] of savedContent.entries()) {
        const earlier =
          previousParagraphs[
            lesson.slug + "/" + lesson.version.version + "/" + phase.phaseNumber + "/" + index
          ];
        const planned = plannedContent[index];
        if (!earlier || !planned || planned.sectionType !== section.sectionType) continue;
        const field = section.sectionType === "callout" ? "content" : "markdown";
        if (
          (section.sectionType === "callout" || section.sectionType === "text") &&
          typeof planned.content[field] === "string" &&
          canonicalContent(section.content) ===
            canonicalContent({ ...planned.content, [field]: earlier })
        ) {
          await ctx.db.patch(savedSections[index]._id, { content: planned.content });
          section.content = planned.content;
        }
      }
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

/** Write one reviewed group. The caller selects the unit, never the content. */
export async function publishLessons(ctx: MutationCtx, lessons: PublishedCurriculumLesson[]) {
  const standardCache = new Map<string, Id<"competency_standards">>();
  const activityCache = new Map<string, Id<"activities">>();
  // Look up legacy references only if an activity changed. Share this read within the transaction.
  let references: Set<string> | undefined;
  async function isReferenced(id: Id<"activities">) {
    if (!references) {
      const sections = await ctx.db
        .query("phase_sections")
        .withIndex("by_section_type", (q) => q.eq("sectionType", "activity"))
        .collect();
      references = new Set(sections.map((s) => String(s.content.activityId)));
    }
    return references.has(id);
  }
  const lessonIds: Id<"lessons">[] = [];
  const now = Date.now();
  for (const lesson of lessons) {
    lessonIds.push(
      await upsertPublishedLesson(ctx, lesson, now, standardCache, activityCache, isReferenced),
    );
  }
  return lessonIds;
}

export const publishUnit = internalMutation({
  args: { unitNumber: v.number() },
  returns: v.array(v.id("lessons")),
  handler: async (ctx, { unitNumber }) => {
    const { lessons } = buildPublishedCurriculumSeedPlan(unitNumber);
    if (lessons.length !== (unitNumber === 9 ? 13 : 11))
      throw new Error("Incomplete unit " + unitNumber);
    return publishLessons(ctx, lessons);
  },
});

export const publishCurriculum = internalAction({
  args: {},
  handler: async (ctx) => {
    const lessonIds: Id<"lessons">[] = [];
    for (let unitNumber = 1; unitNumber <= 9; unitNumber++) {
      const ids: Id<"lessons">[] = await ctx.runMutation(internal.seed.publishUnit, { unitNumber });
      if (ids.length !== (unitNumber === 9 ? 13 : 11) || ids.some((id) => !id))
        throw new Error("Incomplete unit " + unitNumber);
      lessonIds.push(...ids);
    }
    if (new Set(lessonIds).size !== 101) throw new Error("Incomplete curriculum");
    return {
      status: "seeded",
      lessonCount: lessonIds.length,
      instructionalUnitCount: 8,
      capstoneLessonCount: 13,
      lessonIds,
    };
  },
});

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

// Read one more than the largest allowed set. Inactive accounts count too.
async function checkFirstTeacherAccounts(ctx: QueryCtx) {
  if (process.env.BM2_SEED_DEMO === "true") throw new Error("Disable demo seeding first.");
  const [organizations, profiles, credentials] = await Promise.all([
    ctx.db.query("organizations").take(2),
    ctx.db.query("profiles").take(4),
    ctx.db.query("auth_credentials").take(4),
  ]);
  const demo = organizations[0];
  if (
    organizations.length > 1 ||
    (demo && demo.slug !== "demo-org") ||
    profiles.length > 3 ||
    new Set(profiles.map((p) => p.username)).size !== profiles.length ||
    profiles.some(
      (p) => !demo || p.organizationId !== demo._id || p.username !== "demo_" + p.role,
    ) ||
    new Set(credentials.map((c) => c.profileId)).size !== credentials.length ||
    credentials.some(
      (c) =>
        !profiles.some(
          (p) =>
            p._id === c.profileId &&
            p.username === c.username &&
            p.role === c.role &&
            p.organizationId === c.organizationId,
        ),
    )
  ) {
    throw new Error("First teacher setup requires an empty school or only demo accounts.");
  }
  return credentials;
}

export const checkFirstTeacher = internalQuery({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    await checkFirstTeacherAccounts(ctx);
    return null;
  },
});

// This operation is separate from curriculum publication. Only a deployment operator can run it.
export const createFirstTeacher = internalAction({
  args: {},
  returns: v.null(),
  handler: async (ctx): Promise<null> => {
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
    await ctx.runQuery(internal.seed.checkFirstTeacher, {});
    const passwordSalt = generatePasswordSalt();
    const [passwordHash]: string[] = await ctx.runAction(internal.passwords.hashPasswords, {
      inputs: [{ password, salt: passwordSalt }],
    });
    return ctx.runMutation(internal.seed.saveFirstTeacher, {
      name,
      username,
      passwordHash,
      passwordSalt,
    });
  },
});

export const saveFirstTeacher = internalMutation({
  args: {
    name: v.string(),
    username: v.string(),
    passwordHash: v.string(),
    passwordSalt: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, { name, username, passwordHash, passwordSalt }) => {
    const demos = await checkFirstTeacherAccounts(ctx);
    const now = Date.now();
    for (const demo of demos) {
      await ctx.db.patch(demo._id, { isActive: false, updatedAt: now });
    }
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

export const seedPublishedCurriculum = publishCurriculum;

export const seedUnit1Lesson1 = seedPublishedCurriculum;

export const seedDemoAccounts = internalMutation({
  args: {},
  handler: async (ctx) => {
    if (process.env.BM2_SEED_DEMO !== "true" || (await schoolExists(ctx)))
      throw new Error("Demo seeding is disabled.");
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
