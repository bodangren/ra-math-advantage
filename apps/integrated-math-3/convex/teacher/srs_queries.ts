import { internalQuery, type QueryCtx } from "../_generated/server";
import { v } from "convex/values";
import { Id, type Doc } from "../_generated/dataModel";
import { currentReviewVariant, getTeacherClassProficiencyHandler } from "../objectiveProficiency";
import type { ObjectivePriority, TeacherProficiencyView } from "@math-platform/srs-engine";

/**
 * Retrieves an authorized teacher profile for a user.
 * @param {QueryCtx} ctx - The query context
 * @param {Id<"profiles">} userId - The profile ID to check
 * @returns {Promise<Doc<"profiles"> | null>} The teacher/admin profile, or null if not authorized
 */
async function getAuthorizedTeacher(
  ctx: QueryCtx,
  userId: Id<"profiles">,
): Promise<Doc<"profiles"> | null> {
  const teacher = await ctx.db.get(userId);
  if (!teacher || (teacher.role !== "teacher" && teacher.role !== "admin")) {
    return null;
  }
  return teacher;
}

/**
 * Internal query that returns aggregated class-level SRS health (total
 * active students, students who practiced today, average stability in days, total
 * cards) for a teacher-owned class.
 * @returns {Promise<{ totalActiveStudents: number; practicedToday: number; avgStabilityDays: number; totalCards: number } | null>} Class SRS health summary, or null when the caller is not authorized
 */
export const getClassSrsHealth = internalQuery({
  args: {
    userId: v.id("profiles"),
    classId: v.id("classes"),
  },
  handler: async (ctx, args) => {
    const teacher = await getAuthorizedTeacher(ctx, args.userId);
    if (!teacher) {
      return null;
    }

    const classDoc = await ctx.db.get(args.classId);
    if (!classDoc) {
      return null;
    }

    if (classDoc.teacherId !== teacher._id) {
      return null;
    }

    const enrollments = await ctx.db
      .query("class_enrollments")
      .withIndex("by_class", (q) => q.eq("classId", args.classId))
      .collect();

    const activeStudents = enrollments.filter((e) => e.status === "active");

    const now = Date.now();
    const todayStart = new Date(now);
    todayStart.setUTCHours(0, 0, 0, 0);
    const todayStartMs = todayStart.getTime();

    let totalActiveStudents = 0;
    let practicedToday = 0;
    let totalStability = 0;
    let cardCount = 0;

    const studentIds = activeStudents.map((e) => e.studentId);
    const [cardArrays, sessionArrays] = await Promise.all([
      Promise.all(
        studentIds.map((studentId) =>
          ctx.db
            .query("srs_cards")
            .withIndex("by_student", (q) => q.eq("studentId", studentId))
            .collect(),
        ),
      ),
      Promise.all(
        studentIds.map((studentId) =>
          ctx.db
            .query("srs_sessions")
            .withIndex("by_student", (q) => q.eq("studentId", studentId))
            .collect(),
        ),
      ),
    ]);

    for (let i = 0; i < studentIds.length; i++) {
      const cards = cardArrays[i].filter(currentReviewVariant);
      if (cards.length > 0) {
        totalActiveStudents++;
        for (const card of cards) {
          totalStability += card.stability;
          cardCount++;
        }
      }

      const completedToday = sessionArrays[i].some(
        (s) => s.completedAt && s.completedAt >= todayStartMs,
      );
      if (completedToday) {
        practicedToday++;
      }
    }

    const avgStabilityDays = cardCount > 0 ? totalStability / cardCount : 0;

    return {
      totalActiveStudents,
      practicedToday,
      avgStabilityDays,
      totalCards: cardCount,
    };
  },
});

/**
 * Internal query that returns aggregate and per-student overdue card counts
 * for a teacher-owned class. "Overdue" means `dueDate < now` in ISO format.
 * @returns {Promise<{ totalOverdue: number; perStudent: Array<{ studentId: Id<"profiles">; overdueCount: number }> } | null>} Overdue-load summary, or null when the caller is not authorized
 */
export const getOverdueLoad = internalQuery({
  args: {
    userId: v.id("profiles"),
    classId: v.id("classes"),
  },
  handler: async (ctx, args) => {
    const teacher = await getAuthorizedTeacher(ctx, args.userId);
    if (!teacher) {
      return null;
    }

    const classDoc = await ctx.db.get(args.classId);
    if (!classDoc) {
      return null;
    }

    if (classDoc.teacherId !== teacher._id) {
      return null;
    }

    const enrollments = await ctx.db
      .query("class_enrollments")
      .withIndex("by_class", (q) => q.eq("classId", args.classId))
      .collect();

    const activeStudents = enrollments.filter((e) => e.status === "active");

    const now = new Date().toISOString();

    const perStudent: Array<{ studentId: string; overdueCount: number }> = [];
    let totalOverdue = 0;

    const cardArrays = await Promise.all(
      activeStudents.map((enrollment) =>
        ctx.db
          .query("srs_cards")
          .withIndex("by_student", (q) => q.eq("studentId", enrollment.studentId))
          .collect(),
      ),
    );

    for (let i = 0; i < activeStudents.length; i++) {
      const overdueCards = cardArrays[i].filter((c) => c.dueDate < now && currentReviewVariant(c));
      const overdueCount = overdueCards.length;
      totalOverdue += overdueCount;
      perStudent.push({ studentId: activeStudents[i].studentId, overdueCount });
    }

    return {
      totalOverdue,
      perStudent,
    };
  },
});

/**
 * Internal query that returns the top practice streaks (consecutive days
 * of completed sessions) for active students in a teacher-owned class.
 * @returns {Promise<Array<{ studentId: Id<"profiles">; displayName: string; streak: number }>>} Top-N streak entries (default 5), or [] when the caller is not authorized
 */
export const getPracticeStreaks = internalQuery({
  args: {
    userId: v.id("profiles"),
    classId: v.id("classes"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const teacher = await getAuthorizedTeacher(ctx, args.userId);
    if (!teacher) {
      return [];
    }

    const classDoc = await ctx.db.get(args.classId);
    if (!classDoc) {
      return [];
    }

    if (classDoc.teacherId !== teacher._id) {
      return [];
    }

    const limit = args.limit ?? 5;

    const enrollments = await ctx.db
      .query("class_enrollments")
      .withIndex("by_class", (q) => q.eq("classId", args.classId))
      .collect();

    const activeStudents = enrollments.filter((e) => e.status === "active");

    const now = Date.now();
    const todayStart = new Date(now);
    todayStart.setUTCHours(0, 0, 0, 0);
    const todayMs = todayStart.getTime();
    const yesterdayMs = todayMs - 24 * 60 * 60 * 1000;

    const studentStreaks: Array<{
      studentId: string;
      displayName: string;
      streak: number;
    }> = [];

    const [profiles, sessionArrays] = await Promise.all([
      Promise.all(activeStudents.map((enrollment) => ctx.db.get("profiles", enrollment.studentId))),
      Promise.all(
        activeStudents.map((enrollment) =>
          ctx.db
            .query("srs_sessions")
            .withIndex("by_student", (q) => q.eq("studentId", enrollment.studentId))
            .collect(),
        ),
      ),
    ]);

    for (let i = 0; i < activeStudents.length; i++) {
      const profile = profiles[i];
      if (!profile) continue;

      const completedSessions = sessionArrays[i].filter((s) => s.completedAt !== undefined);

      if (completedSessions.length === 0) continue;

      const uniqueDays = Array.from(
        new Set(
          completedSessions.map((s) => {
            const d = new Date(s.completedAt!);
            return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
          }),
        ),
      ).sort((a, b) => b - a);

      const mostRecent = uniqueDays[0];
      let streak = 0;

      if (mostRecent === todayMs || mostRecent === yesterdayMs) {
        streak = 1;
        let checkDay = mostRecent;
        for (let i = 1; i < uniqueDays.length; i++) {
          const expected = checkDay - 24 * 60 * 60 * 1000;
          if (uniqueDays[i] === expected) {
            streak++;
            checkDay = uniqueDays[i];
          } else if (uniqueDays[i] < expected) {
            break;
          }
        }
      }

      if (streak > 0) {
        studentStreaks.push({
          studentId: activeStudents[i].studentId,
          displayName: profile.displayName ?? profile.username,
          streak,
        });
      }
    }

    studentStreaks.sort((a, b) => b.streak - a.streak);
    return studentStreaks.slice(0, limit);
  },
});

export type WeakObjectiveView = {
  objectiveId: string;
  standardCode: string;
  standardDescription: string;
  proficientPercent: number;
  evidenceCount: number;
  studentCount: number;
  avgRetention: number;
  strugglingStudentCount: number;
  priority: ObjectivePriority;
};

const PRIORITY_ORDER: Record<ObjectivePriority, number> = {
  essential: 0,
  supporting: 1,
  extension: 2,
  triaged: 3,
};

// Only the authorized dashboard supplies a group. Direct queries load the class.
type PracticeScope = { classId: string; studentIds?: Id<"profiles">[]; now?: number };
async function practiceStudentIds(ctx: QueryCtx, args: PracticeScope) {
  if (args.studentIds) return args.studentIds;
  const rows = await ctx.db
    .query("class_enrollments")
    .withIndex("by_class", (q) => q.eq("classId", args.classId as Id<"classes">))
    .collect();
  return [...new Set(rows.filter((e) => e.status === "active").map((e) => e.studentId))];
}

/**
 * Retrieves objectives with proficiency below 50% for a class.
 * @param {QueryCtx} ctx - The query context
 * @param {{ classId: string }} args - The class ID and optional proficiency provider
 * @returns {Promise<WeakObjectiveView[]>} Array of weak objective views sorted by priority
 */
export async function getWeakObjectivesHandler(
  ctx: QueryCtx,
  args: PracticeScope,
  proficiencyProvider: (
    ctx: QueryCtx,
    args: PracticeScope,
  ) => Promise<TeacherProficiencyView[]> = getTeacherClassProficiencyHandler,
): Promise<WeakObjectiveView[]> {
  const totalStudents = (await practiceStudentIds(ctx, args)).length;

  if (totalStudents === 0) {
    return [];
  }

  const proficiencyData = await proficiencyProvider(ctx, args);

  const weakObjectives: WeakObjectiveView[] = [];

  for (const obj of proficiencyData) {
    const evidenceCount = obj.classProficientCount + obj.classStrugglingStudents.length;
    if (!evidenceCount) continue;
    const proficientPercent = (100 * obj.classProficientCount) / evidenceCount;
    // Combine all groups before applying the class threshold.
    if (args.studentIds || proficientPercent < 50) {
      weakObjectives.push({
        objectiveId: obj.objectiveId,
        standardCode: obj.standardCode,
        standardDescription: obj.standardDescription,
        proficientPercent,
        evidenceCount,
        studentCount: totalStudents,
        avgRetention: obj.classAvgRetention,
        strugglingStudentCount: obj.classStrugglingStudents.length,
        priority: obj.priority,
      });
    }
  }

  weakObjectives.sort((a, b) => {
    const priorityDiff = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
    if (priorityDiff !== 0) return priorityDiff;
    return a.proficientPercent - b.proficientPercent;
  });

  return weakObjectives;
}

/**
 * Internal query that returns objectives with class-wide proficiency
 * below 50% for a teacher-owned class. Sorted by objective priority and
 * proficiency.
 * @returns {Promise<WeakObjectiveView[] | null>} Array of weak-objective views, or null when the caller is not authorized
 */
export const getWeakObjectives = internalQuery({
  args: {
    userId: v.id("profiles"),
    classId: v.id("classes"),
  },
  handler: async (ctx, args) => {
    const teacher = await getAuthorizedTeacher(ctx, args.userId);
    if (!teacher) {
      return null;
    }

    const classDoc = await ctx.db.get(args.classId);
    if (!classDoc) {
      return null;
    }

    if (classDoc.teacherId !== teacher._id) {
      return null;
    }

    return getWeakObjectivesHandler(ctx, { classId: args.classId });
  },
});

export type StrugglingStudentView = {
  studentId: string;
  displayName: string;
  overdueCount: number;
  avgStabilityDays: number;
  weakestObjective: string;
};

/**
 * Retrieves students with high overdue counts and low retention for a class.
 * @param {QueryCtx} ctx - The query context
 * @param {{ classId: string; limit?: number }} args - The class ID and optional result limit
 * @returns {Promise<StrugglingStudentView[]>} Array of struggling student views sorted by overdue count
 */
export async function getStrugglingStudentsHandler(
  ctx: QueryCtx,
  args: PracticeScope & { limit?: number },
): Promise<StrugglingStudentView[]> {
  const studentIds = await practiceStudentIds(ctx, args);
  const limit = args.limit ?? 10;
  const now = new Date(args.now ?? Date.now()).toISOString();

  const results: StrugglingStudentView[] = [];

  const [cardArrays, profiles] = await Promise.all([
    Promise.all(
      studentIds.map((studentId) =>
        ctx.db
          .query("srs_cards")
          .withIndex("by_student", (q) => q.eq("studentId", studentId))
          .collect(),
      ),
    ),
    Promise.all(studentIds.map((studentId) => ctx.db.get("profiles", studentId))),
  ]);

  for (let i = 0; i < studentIds.length; i++) {
    const cards = cardArrays[i].filter(currentReviewVariant);

    if (cards.length === 0) {
      continue;
    }

    const overdueCount = cards.filter((c) => c.dueDate < now).length;
    const avgStabilityDays = cards.reduce((sum, c) => sum + c.stability, 0) / cards.length;

    const objectiveStats = new Map<
      string,
      { totalStability: number; count: number; overdue: number }
    >();

    for (const card of cards) {
      const stats = objectiveStats.get(card.objectiveId) ?? {
        totalStability: 0,
        count: 0,
        overdue: 0,
      };
      stats.totalStability += card.stability;
      stats.count++;
      if (card.dueDate < now) {
        stats.overdue++;
      }
      objectiveStats.set(card.objectiveId, stats);
    }

    let weakestObjective = "";
    let weakestAvgStability = Infinity;
    let weakestOverdue = -1;

    for (const [objectiveId, stats] of objectiveStats) {
      const avgStability = stats.totalStability / stats.count;
      if (
        avgStability < weakestAvgStability ||
        (avgStability === weakestAvgStability && stats.overdue > weakestOverdue)
      ) {
        weakestAvgStability = avgStability;
        weakestObjective = objectiveId;
        weakestOverdue = stats.overdue;
      }
    }

    const profile = profiles[i];

    results.push({
      studentId: studentIds[i],
      displayName: profile?.displayName ?? profile?.username ?? "Unknown",
      overdueCount,
      avgStabilityDays,
      weakestObjective,
    });
  }

  results.sort((a, b) => {
    if (b.overdueCount !== a.overdueCount) {
      return b.overdueCount - a.overdueCount;
    }
    return a.avgStabilityDays - b.avgStabilityDays;
  });

  return results.slice(0, limit);
}

/**
 * Internal query that returns the top-N students with the highest overdue
 * card counts and lowest average stability in days in a teacher-owned class.
 * @returns {Promise<StrugglingStudentView[] | null>} Array of struggling-student views (default limit 10), or null when the caller is not authorized
 */
export const getStrugglingStudents = internalQuery({
  args: {
    userId: v.id("profiles"),
    classId: v.id("classes"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const teacher = await getAuthorizedTeacher(ctx, args.userId);
    if (!teacher) {
      return null;
    }

    const classDoc = await ctx.db.get(args.classId);
    if (!classDoc) {
      return null;
    }

    if (classDoc.teacherId !== teacher._id) {
      return null;
    }

    return getStrugglingStudentsHandler(ctx, {
      classId: args.classId,
      limit: args.limit,
    });
  },
});

export type MisconceptionView = {
  tag: string;
  count: number;
  affectedObjectives: string[];
};

/**
 * Retrieves misconception tags from recent reviews for a class.
 * @param {QueryCtx} ctx - The query context
 * @param {{ classId: string; sinceDays?: number }} args - The class ID and optional lookback period in days
 * @returns {Promise<MisconceptionView[]>} Array of misconception views sorted by count
 */
export async function getMisconceptionSummaryHandler(
  ctx: QueryCtx,
  args: PracticeScope & { sinceDays?: number },
): Promise<MisconceptionView[]> {
  const studentIds = await practiceStudentIds(ctx, args);
  if (!studentIds.length) return [];

  const sinceDays = args.sinceDays ?? 7;
  const now = args.now ?? Date.now();
  const sinceMs = now - sinceDays * 24 * 60 * 60 * 1000;

  const tagMap = new Map<string, { count: number; objectives: Set<string> }>();

  const reviewArrays = await Promise.all(
    studentIds.map((studentId) =>
      ctx.db
        .query("srs_review_log")
        .withIndex("by_student_and_reviewed_at", (q) =>
          q.eq("studentId", studentId).gte("reviewedAt", sinceMs).lte("reviewedAt", now),
        )
        .collect(),
    ),
  );

  const allRecentReviews = reviewArrays.flat().filter((r) => {
    const tags = (r.evidence as { misconceptionTags?: unknown })?.misconceptionTags;
    return Array.isArray(tags) && tags.length > 0;
  });

  const cardIds = [...new Set(allRecentReviews.map((r) => r.cardId))];
  const cards = await Promise.all(cardIds.map((cardId) => ctx.db.get("srs_cards", cardId)));
  const cardMap = new Map(
    cards.filter((c): c is NonNullable<typeof c> => c !== null).map((c) => [c._id, c]),
  );

  for (const review of allRecentReviews) {
    const evidence = review.evidence as { misconceptionTags?: string[] };
    const misconceptionTags = evidence?.misconceptionTags;

    if (!misconceptionTags || !Array.isArray(misconceptionTags)) {
      continue;
    }

    const card = cardMap.get(review.cardId);
    if (card && !currentReviewVariant(card)) continue;
    const objectiveId = card?.objectiveId ?? "unknown";

    for (const tag of misconceptionTags) {
      const existing = tagMap.get(tag);
      if (existing) {
        existing.count++;
        existing.objectives.add(objectiveId);
      } else {
        tagMap.set(tag, { count: 1, objectives: new Set([objectiveId]) });
      }
    }
  }

  const results: MisconceptionView[] = Array.from(tagMap.entries())
    .map(([tag, data]) => ({
      tag,
      count: data.count,
      affectedObjectives: Array.from(data.objectives),
    }))
    .sort((a, b) => b.count - a.count);

  return results;
}

/**
 * Internal query that aggregates misconception tags from recent SRS reviews
 * (default lookback: 7 days) across active students in a teacher-owned
 * class. Sorted by occurrence count descending.
 * @returns {Promise<MisconceptionView[] | null>} Array of misconception views, or null when the caller is not authorized
 */
export const getMisconceptionSummary = internalQuery({
  args: {
    userId: v.id("profiles"),
    classId: v.id("classes"),
    sinceDays: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const teacher = await getAuthorizedTeacher(ctx, args.userId);
    if (!teacher) {
      return null;
    }

    const classDoc = await ctx.db.get(args.classId);
    if (!classDoc) {
      return null;
    }

    if (classDoc.teacherId !== teacher._id) {
      return null;
    }

    return getMisconceptionSummaryHandler(ctx, {
      classId: args.classId,
      sinceDays: args.sinceDays,
    });
  },
});
