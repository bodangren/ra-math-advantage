import { internalMutation, internalQuery } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import {
  scheduleNewTerm,
  processReview as processFsrsReview,
  proficiencyBand,
  updateMastery,
} from "../lib/study/srs";
import type { SerializedCardState } from "../lib/study/srs";
import { GLOSSARY, getGlossaryTermBySlug, getGlossaryTermsByUnit } from "../lib/study/glossary";

export const getStudyPreferences = internalQuery({
  args: { userId: v.id("profiles") },
  handler: async (ctx, args) => {
    const profile = await ctx.db.get(args.userId);
    if (!profile) throw new ConvexError("Profile not found");

    const preferences = await ctx.db
      .query("study_preferences")
      .withIndex("by_user", (q) => q.eq("userId", profile._id))
      .unique();

    return (
      preferences ?? {
        languageMode: "en_to_en",
      }
    );
  },
});

export const updatePreferences = internalMutation({
  args: {
    userId: v.id("profiles"),
    languageMode: v.union(
      v.literal("en_to_en"),
      v.literal("en_to_zh"),
      v.literal("zh_to_en"),
      v.literal("zh_to_zh"),
    ),
  },
  handler: async (ctx, args) => {
    const profile = await ctx.db.get(args.userId);
    if (!profile) throw new ConvexError("Profile not found");

    const now = Date.now();

    const existing = await ctx.db
      .query("study_preferences")
      .withIndex("by_user", (q) => q.eq("userId", profile._id))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        languageMode: args.languageMode,
        updatedAt: now,
      });
    } else {
      await ctx.db.insert("study_preferences", {
        userId: profile._id,
        languageMode: args.languageMode,
        createdAt: now,
        updatedAt: now,
      });
    }

    return { success: true };
  },
});

export const getTermMasteryByUnit = internalQuery({
  args: { userId: v.id("profiles"), unitNumber: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const profile = await ctx.db.get(args.userId);
    if (!profile) throw new ConvexError("Profile not found");

    const mastery = await ctx.db
      .query("term_mastery")
      .withIndex("by_user", (q) => q.eq("userId", profile._id))
      .collect();

    if (args.unitNumber === undefined) return mastery;

    const unitTerms = getGlossaryTermsByUnit(args.unitNumber);
    const unitSlugs = new Set(unitTerms.map((t) => t.slug));
    return mastery.filter((m) => unitSlugs.has(m.termSlug));
  },
});

export const getDueTerms = internalQuery({
  args: {
    userId: v.id("profiles"),
    now: v.number(),
    unitNumber: v.optional(v.number()),
    includeNew: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const profile = await ctx.db.get(args.userId);
    if (!profile) throw new ConvexError("Profile not found");
    const terms =
      args.unitNumber === undefined ? GLOSSARY : getGlossaryTermsByUnit(args.unitNumber);
    const eligible = new Set(terms.map((term) => term.slug));
    // Each rated glossary term has one schedule, even if it appears in several units.
    const reviews = await ctx.db
      .query("due_reviews")
      .withIndex("by_user", (q) => q.eq("userId", profile._id))
      .take(GLOSSARY.length);
    const due = reviews
      .filter((row) => eligible.has(row.termSlug) && row.scheduledFor <= args.now)
      .sort((a, b) => a.scheduledFor - b.scheduledFor)
      .map(({ termSlug, scheduledFor }) => ({ termSlug, scheduledFor }));
    if (due.length || !args.includeNew) return due;
    const seen = new Set(reviews.map((row) => row.termSlug));
    return terms
      .filter((term) => term.units.length && !seen.has(term.slug))
      .slice(0, 10)
      .map(({ slug }) => ({ termSlug: slug, scheduledFor: null }));
  },
});

export const getRecentSessions = internalQuery({
  args: { userId: v.id("profiles"), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const profile = await ctx.db.get(args.userId);
    if (!profile) throw new ConvexError("Profile not found");

    const sessions = await ctx.db
      .query("study_sessions")
      .withIndex("by_user_and_started", (q) => q.eq("userId", profile._id))
      .order("desc")
      .take(args.limit ?? 10);

    return sessions;
  },
});

export const processReview = internalMutation({
  args: {
    userId: v.id("profiles"),
    termSlug: v.string(),
    expectedDue: v.optional(v.union(v.number(), v.null())),
    finalSession: v.optional(
      v.object({
        activityType: v.union(v.literal("flashcards"), v.literal("srs_review")),
        unitNumber: v.optional(v.number()),
        itemsSeen: v.number(),
        itemsCorrect: v.number(),
        durationSeconds: v.number(),
      }),
    ),
    rating: v.union(v.literal("again"), v.literal("hard"), v.literal("good"), v.literal("easy")),
  },
  handler: async (ctx, args) => {
    const profile = await ctx.db.get(args.userId);
    if (!profile) throw new ConvexError("Profile not found");

    const now = Date.now();

    const mastery = await ctx.db
      .query("term_mastery")
      .withIndex("by_user_and_term", (q) =>
        q.eq("userId", profile._id).eq("termSlug", args.termSlug),
      )
      .unique();

    const dueReview = await ctx.db
      .query("due_reviews")
      .withIndex("by_user_and_term", (q) =>
        q.eq("userId", profile._id).eq("termSlug", args.termSlug),
      )
      .unique();

    const term = getGlossaryTermBySlug(args.termSlug);
    if (!term) throw new ConvexError("Unknown glossary term.");
    if (
      (args.expectedDue !== undefined && args.expectedDue !== (dueReview?.scheduledFor ?? null)) ||
      (dueReview && dueReview.scheduledFor > now)
    ) {
      throw new ConvexError("This review has changed. Open a new session.");
    }
    const session = args.finalSession;
    if (session) {
      const { itemsSeen, itemsCorrect, durationSeconds, unitNumber } = session;
      const recalled = args.rating !== "again";
      if (
        args.expectedDue === undefined ||
        (unitNumber !== undefined && !term.units.includes(unitNumber)) ||
        !Number.isInteger(itemsSeen) ||
        itemsSeen < 1 ||
        itemsSeen > GLOSSARY.length ||
        !Number.isInteger(itemsCorrect) ||
        itemsCorrect < Number(recalled) ||
        itemsCorrect > itemsSeen - Number(!recalled) ||
        !Number.isSafeInteger(durationSeconds) ||
        durationSeconds < 0 ||
        durationSeconds * 1000 > now
      )
        throw new ConvexError("Invalid glossary session.");
    }
    const scheduled = dueReview
      ? {
          termSlug: args.termSlug,
          fsrsState: dueReview.fsrsState as SerializedCardState,
          scheduledFor: dueReview.scheduledFor,
        }
      : scheduleNewTerm(args.termSlug);
    const fsrsResult = processFsrsReview(scheduled, args.rating);

    const delta = fsrsResult.masteryDelta;

    if (!mastery) {
      const newScore = updateMastery(0.5, delta);
      await ctx.db.insert("term_mastery", {
        userId: profile._id,
        termSlug: args.termSlug,
        masteryScore: newScore,
        proficiencyBand: proficiencyBand(newScore),
        seenCount: 1,
        correctCount: args.rating !== "again" ? 1 : 0,
        incorrectCount: args.rating === "again" ? 1 : 0,
        lastReviewedAt: now,
        createdAt: now,
        updatedAt: now,
      });
    } else {
      const newScore = updateMastery(mastery.masteryScore, delta);
      const newBand = proficiencyBand(newScore);

      await ctx.db.patch(mastery._id, {
        masteryScore: newScore,
        proficiencyBand: newBand,
        seenCount: mastery.seenCount + 1,
        correctCount: mastery.correctCount + (args.rating !== "again" ? 1 : 0),
        incorrectCount: mastery.incorrectCount + (args.rating === "again" ? 1 : 0),
        lastReviewedAt: now,
        updatedAt: now,
      });
    }

    if (!dueReview) {
      await ctx.db.insert("due_reviews", {
        userId: profile._id,
        termSlug: args.termSlug,
        scheduledFor: fsrsResult.scheduledFor,
        fsrsState: fsrsResult.fsrsState,
        isDue: false,
        createdAt: now,
        updatedAt: now,
      });
    } else {
      await ctx.db.patch(dueReview._id, {
        scheduledFor: fsrsResult.scheduledFor,
        fsrsState: fsrsResult.fsrsState,
        isDue: false,
        updatedAt: now,
      });
    }

    if (session) {
      const { itemsSeen, itemsCorrect, durationSeconds, unitNumber } = session;
      await ctx.db.insert("study_sessions", {
        userId: profile._id,
        activityType: session.activityType,
        curriculumScope:
          unitNumber === undefined ? { type: "all_units" } : { type: "unit", unitNumber },
        results: {
          itemsSeen,
          itemsCorrect,
          itemsIncorrect: itemsSeen - itemsCorrect,
          durationSeconds,
        },
        startedAt: now - durationSeconds * 1000,
        endedAt: now,
        createdAt: now,
      });
    }
    return { success: true };
  },
});

export const recordSession = internalMutation({
  args: {
    userId: v.id("profiles"),
    activityType: v.union(
      v.literal("flashcards"),
      v.literal("matching"),
      v.literal("matching_game"),
      v.literal("speed_round"),
      v.literal("srs_review"),
      v.literal("practice_test"),
    ),
    termCount: v.optional(v.number()),
    correctCount: v.optional(v.number()),
    totalCount: v.optional(v.number()),
    maxStreak: v.optional(v.number()),
    curriculumScope: v.optional(
      v.object({
        type: v.union(v.literal("all_units"), v.literal("unit")),
        unitNumber: v.optional(v.number()),
      }),
    ),
    results: v.optional(
      v.object({
        itemsSeen: v.number(),
        itemsCorrect: v.number(),
        itemsIncorrect: v.number(),
        durationSeconds: v.number(),
      }),
    ),
    startedAt: v.optional(v.number()),
    endedAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const profile = await ctx.db.get(args.userId);
    if (!profile) throw new ConvexError("Profile not found");

    const now = Date.now();
    const session = await ctx.db.insert("study_sessions", {
      userId: profile._id,
      activityType: args.activityType === "matching_game" ? "matching" : args.activityType,
      curriculumScope: args.curriculumScope ?? { type: "all_units" },
      results: args.results ?? {
        itemsSeen: args.termCount ?? args.totalCount ?? 0,
        itemsCorrect: args.correctCount ?? 0,
        itemsIncorrect: (args.totalCount ?? 0) - (args.correctCount ?? 0),
        durationSeconds: 0,
      },
      startedAt: args.startedAt ?? now,
      endedAt: args.endedAt ?? now,
      createdAt: now,
    });

    return { sessionId: session };
  },
});

export const getExportData = internalQuery({
  args: { userId: v.id("profiles") },
  handler: async (ctx, args) => {
    const profile = await ctx.db.get(args.userId);
    if (!profile) throw new ConvexError("Profile not found");

    const [preferences, termMastery, dueReviews, studySessions, practiceTestResults] =
      await Promise.all([
        ctx.db
          .query("study_preferences")
          .withIndex("by_user", (q) => q.eq("userId", profile._id))
          .unique(),
        ctx.db
          .query("term_mastery")
          .withIndex("by_user", (q) => q.eq("userId", profile._id))
          .collect(),
        ctx.db
          .query("due_reviews")
          .withIndex("by_user", (q) => q.eq("userId", profile._id))
          .collect(),
        ctx.db
          .query("study_sessions")
          .withIndex("by_user_and_started", (q) => q.eq("userId", profile._id))
          .order("desc")
          .collect(),
        ctx.db
          .query("practice_test_results")
          .withIndex("by_user", (q) => q.eq("userId", profile._id))
          .collect(),
      ]);

    return {
      preferences,
      termMastery,
      dueReviews,
      studySessions,
      practiceTestResults,
      exportedAt: Date.now(),
    };
  },
});

export const getPracticeTestResults = internalQuery({
  args: { userId: v.id("profiles"), unitNumber: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const profile = await ctx.db.get(args.userId);
    if (!profile) throw new ConvexError("Profile not found");

    let resultsQuery = ctx.db
      .query("practice_test_results")
      .withIndex("by_user", (q) => q.eq("userId", profile._id));

    if (args.unitNumber !== undefined) {
      const unitNumber = args.unitNumber;
      resultsQuery = ctx.db
        .query("practice_test_results")
        .withIndex("by_user_and_unit", (q) =>
          q.eq("userId", profile._id).eq("unitNumber", unitNumber),
        );
    }

    const results = await resultsQuery.order("desc").collect();
    return results;
  },
});

export const savePracticeTestResult = internalMutation({
  args: {
    userId: v.id("profiles"),
    unitNumber: v.number(),
    lessonsTested: v.array(v.string()),
    questionCount: v.number(),
    durationSeconds: v.optional(v.number()),
    score: v.number(),
    perLessonBreakdown: v.array(
      v.object({
        lessonId: v.string(),
        correct: v.number(),
        total: v.number(),
      }),
    ),
  },
  handler: async (ctx, args) => {
    const profile = await ctx.db.get(args.userId);
    if (!profile) throw new ConvexError("Profile not found");

    const now = Date.now();

    if (args.score < 0 || args.score > args.questionCount) {
      throw new ConvexError("Invalid score: must be between 0 and questionCount");
    }
    if (args.questionCount <= 0) {
      throw new ConvexError("Invalid question count: must be positive");
    }
    if (args.unitNumber < 1 || args.unitNumber > 8) {
      throw new ConvexError("Invalid unit number: must be between 1 and 8");
    }

    // Earlier clients record a separate session. New clients send both records together.
    const { durationSeconds, unitNumber, lessonsTested, perLessonBreakdown, questionCount, score } =
      args;
    if (durationSeconds !== undefined) {
      const ids = new Set(lessonsTested);
      const invalid =
        !Number.isSafeInteger(durationSeconds) ||
        durationSeconds < 0 ||
        !Number.isInteger(unitNumber) ||
        ids.size !== lessonsTested.length ||
        ids.size !== perLessonBreakdown.length ||
        perLessonBreakdown.some(
          ({ lessonId, total, correct }) =>
            !ids.delete(lessonId) ||
            !lessonId.startsWith(`unit-${unitNumber}-lesson-`) ||
            !Number.isSafeInteger(total) ||
            total < 1 ||
            !Number.isSafeInteger(correct) ||
            correct < 0 ||
            correct > total,
        ) ||
        perLessonBreakdown.reduce((sum, row) => sum + row.total, 0) !== questionCount ||
        perLessonBreakdown.reduce((sum, row) => sum + row.correct, 0) !== score;
      if (invalid) throw new ConvexError("The practice results do not match the test.");
      await ctx.db.insert("study_sessions", {
        userId: profile._id,
        activityType: "practice_test",
        curriculumScope: { type: "unit", unitNumber },
        results: {
          itemsSeen: questionCount,
          itemsCorrect: score,
          itemsIncorrect: questionCount - score,
          durationSeconds,
        },
        startedAt: now - durationSeconds * 1000,
        endedAt: now,
        createdAt: now,
      });
    }

    const resultId = await ctx.db.insert("practice_test_results", {
      userId: profile._id,
      unitNumber: args.unitNumber,
      lessonsTested: args.lessonsTested,
      questionCount: args.questionCount,
      score: args.score,
      perLessonBreakdown: args.perLessonBreakdown,
      completedAt: now,
      createdAt: now,
    });

    return { resultId };
  },
});
