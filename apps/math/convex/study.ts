import { internal } from "./_generated/api";
import schema from "./schema";
import {
  pairFor,
  recentPrerequisiteLimit,
  stageFields,
  stages,
  type Stage,
} from "../lib/practice/prerequisite-fields";
import { checkFields } from "../lib/practice/check-fields";
import { links } from "../curriculum/prerequisite-practice.json";
import type { Doc } from "./_generated/dataModel";
import "../lib/practice-tests/modules";
import { checkProblem, IM3_SKILL_VERSION } from "../lib/practice/im3-skills";
import { gradePracticeTest } from "../lib/practice-tests/question-banks";
import { internalMutation, internalQuery } from "./_generated/server";
import { v } from "convex/values";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { proficiencyBand, updateMastery, processReview as scheduleReview } from "../lib/study/srs";
import { getGlossaryTermBySlug } from "../lib/study/glossary";

type SavePracticeTestResultArgs = {
  userId: Id<"profiles">;
  moduleNumber: number;
  lessonsTested: string[];
  questionCount: number;
  score: number;
  perLessonBreakdown: Array<{
    lessonId: string;
    lessonTitle: string;
    correct: number;
    total: number;
  }>;
};

type GetPracticeTestResultsArgs = {
  userId: Id<"profiles">;
  moduleNumber?: number;
};

type RecordStudySessionArgs = {
  attemptId?: string;
  userId: Id<"profiles">;
  activityType: "flashcards" | "matching" | "speed_round" | "srs_review" | "practice_test";
  curriculumScope?: {
    type: "all_units" | "module";
    moduleNumber?: number;
  };
  results: {
    itemsSeen: number;
    itemsCorrect: number;
    itemsIncorrect: number;
    durationSeconds: number;
  };
  startedAt?: number;
  endedAt?: number;
};

type GetRecentStudySessionsArgs = {
  userId: Id<"profiles">;
  limit?: number;
};

type ProcessReviewArgs = {
  userId: Id<"profiles">;
  termSlug: string;
  rating: "again" | "hard" | "good" | "easy";
  attemptId?: string;
  masteryDelta: number;
  fsrsState: {
    due: string | number;
    stability: number;
    difficulty: number;
    elapsed_days: number;
    scheduled_days: number;
    reps: number;
    lapses: number;
    learning_steps?: number;
    state: number;
    last_review?: string | number | null;
  };
  scheduledFor: number;
  now?: number;
};

type GetDueTermsArgs = {
  userId: Id<"profiles">;
  now?: number;
};

type GetTermMasteryByUnitArgs = {
  userId: Id<"profiles">;
  moduleNumber: number;
};

/**
 * Processes a spaced-repetition review for a glossary term.
 * @param {MutationCtx} ctx - The mutation context
 * @param input - The student, term and rating. The mutation computes the schedule on the server.
 * @returns {{ success: boolean }} Object with success status
 */
export async function processReviewHandler(
  ctx: MutationCtx,
  input:
    | ProcessReviewArgs
    | Required<Pick<ProcessReviewArgs, "termSlug" | "rating" | "userId" | "attemptId">>,
) {
  const existingReview = await ctx.db
    .query("due_reviews")
    .withIndex("by_user_and_term", (q) =>
      q.eq("userId", input.userId).eq("termSlug", input.termSlug),
    )
    .first();

  // Earlier schedules stored only the most recent rating ID.
  const appliedReviewIds =
    existingReview?.appliedReviewIds ??
    (existingReview?.lastRatingId ? [existingReview.lastRatingId] : []);
  if (input.attemptId && appliedReviewIds.includes(input.attemptId)) return { success: true };
  const ratingHistory = input.attemptId
    ? { appliedReviewIds: [...appliedReviewIds, input.attemptId].slice(-20) }
    : {};

  const args: ProcessReviewArgs =
    "fsrsState" in input ? input : { ...input, ...scheduleReview(existingReview, input.rating) };

  const now = args.now ?? Date.now();
  const isCorrect = args.rating !== "again";

  const existingMastery = await ctx.db
    .query("term_mastery")
    .withIndex("by_user_and_term", (q) => q.eq("userId", args.userId).eq("termSlug", args.termSlug))
    .first();

  if (existingMastery) {
    const newMasteryScore = updateMastery(existingMastery.masteryScore, args.masteryDelta);
    await ctx.db.patch(existingMastery._id, {
      masteryScore: newMasteryScore,
      proficiencyBand: proficiencyBand(newMasteryScore),
      seenCount: existingMastery.seenCount + 1,
      correctCount: existingMastery.correctCount + (isCorrect ? 1 : 0),
      incorrectCount: existingMastery.incorrectCount + (isCorrect ? 0 : 1),
      updatedAt: now,
    });
  } else {
    const initialMasteryScore = updateMastery(0, args.masteryDelta);
    await ctx.db.insert("term_mastery", {
      userId: args.userId,
      termSlug: args.termSlug,
      masteryScore: initialMasteryScore,
      proficiencyBand: proficiencyBand(initialMasteryScore),
      seenCount: 1,
      correctCount: isCorrect ? 1 : 0,
      incorrectCount: isCorrect ? 0 : 1,
      createdAt: now,
      updatedAt: now,
    });
  }

  const isDue = args.scheduledFor <= now;

  if (existingReview) {
    await ctx.db.patch(existingReview._id, {
      ...ratingHistory,
      ...(input.attemptId && existingReview.lastRatingId && { lastRatingId: undefined }),
      fsrsState: args.fsrsState,
      scheduledFor: args.scheduledFor,
      isDue,
      updatedAt: now,
    });
  } else {
    await ctx.db.insert("due_reviews", {
      userId: args.userId,
      termSlug: args.termSlug,
      ...ratingHistory,
      fsrsState: args.fsrsState,
      scheduledFor: args.scheduledFor,
      isDue,
      createdAt: now,
      updatedAt: now,
    });
  }

  return { success: true };
}

/**
 * Retrieves all due glossary terms for a user's study session.
 * @param {QueryCtx} ctx - The query context
 * @param {GetDueTermsArgs} args - The user ID and optional current timestamp
 * @returns {Promise<{ termSlug: string; fsrsState: object; scheduledFor: number }[]>} Array of due term reviews with FSRS state and schedule
 */
export async function getDueTermsHandler(ctx: QueryCtx, args: GetDueTermsArgs) {
  const now = args.now ?? Date.now();

  const reviews = await ctx.db
    .query("due_reviews")
    .withIndex("by_user", (q) => q.eq("userId", args.userId))
    .order("asc")
    .collect();

  const dueTerms = reviews
    .filter((review) => review.scheduledFor <= now)
    .map((review) => ({
      termSlug: review.termSlug,
      fsrsState: review.fsrsState,
      scheduledFor: review.scheduledFor,
    }));

  return dueTerms;
}

/**
 * Retrieves term mastery records for a specific module.
 * @param {QueryCtx} ctx - The query context
 * @param {GetTermMasteryByUnitArgs} args - The user ID and module number
 * @returns {Promise<Doc<"term_mastery">[]>} Array of mastery records for terms in the module
 */
export async function getTermMasteryByUnitHandler(ctx: QueryCtx, args: GetTermMasteryByUnitArgs) {
  const masteryRecords = await ctx.db
    .query("term_mastery")
    .withIndex("by_user", (q) => q.eq("userId", args.userId))
    .collect();

  const filtered = masteryRecords.filter((record) => {
    const term = getGlossaryTermBySlug(record.termSlug);
    return term && term.modules?.includes(args.moduleNumber);
  });

  return filtered;
}

/**
 * Retrieves practice test results for a user, optionally filtered by module.
 * @param {QueryCtx} ctx - The query context
 * @param {GetPracticeTestResultsArgs} args - The user ID and optional module number filter
 * @returns {Promise<Doc<"practice_test_results">[]>} Array of practice test result documents
 */
export async function getPracticeTestResultsHandler(
  ctx: QueryCtx,
  args: GetPracticeTestResultsArgs,
) {
  let resultsQuery = ctx.db
    .query("practice_test_results")
    .withIndex("by_user", (q) => q.eq("userId", args.userId));

  if (args.moduleNumber !== undefined) {
    const moduleNum = args.moduleNumber;
    resultsQuery = ctx.db
      .query("practice_test_results")
      .withIndex("by_user_and_module", (q) =>
        q.eq("userId", args.userId).eq("moduleNumber", moduleNum),
      );
  }

  const results = await resultsQuery.order("desc").collect();
  return results;
}

/**
 * Retrieves recent study sessions for a user.
 * @param {QueryCtx} ctx - The query context
 * @param {GetRecentStudySessionsArgs} args - The user ID and optional limit
 * @returns {Promise<Doc<"study_sessions">[]>} Array of study session documents
 */
export async function getRecentStudySessionsHandler(
  ctx: QueryCtx,
  args: GetRecentStudySessionsArgs,
) {
  const sessions = await ctx.db
    .query("study_sessions")
    .withIndex("by_user_and_started", (q) => q.eq("userId", args.userId))
    .order("desc")
    .take(args.limit ?? 10);

  return sessions;
}

/**
 * Saves a practice test result for a user.
 * @param {MutationCtx} ctx - The mutation context
 * @param {SavePracticeTestResultArgs} args - The test result data
 * @returns {{ resultId: Id<"practice_test_results"> }} Object with the result ID
 * @throws Error if `score` is negative or exceeds `questionCount`, if `questionCount` is non-positive, or if `moduleNumber` is outside 1..9
 */
export async function savePracticeTestResultHandler(
  ctx: MutationCtx,
  args: SavePracticeTestResultArgs,
) {
  const now = Date.now();

  if (args.score < 0 || args.score > args.questionCount) {
    throw new Error("Invalid score: must be between 0 and questionCount");
  }
  if (args.questionCount <= 0) {
    throw new Error("Invalid question count: must be positive");
  }
  if (args.moduleNumber < 1 || args.moduleNumber > 9) {
    throw new Error("Invalid module number: must be between 1 and 9");
  }

  const resultId = await ctx.db.insert("practice_test_results", {
    userId: args.userId,
    moduleNumber: args.moduleNumber,
    lessonsTested: args.lessonsTested,
    questionCount: args.questionCount,
    score: args.score,
    perLessonBreakdown: args.perLessonBreakdown,
    completedAt: now,
    createdAt: now,
  });

  return { resultId };
}

/**
 * Records a study session for a user.
 * @param {MutationCtx} ctx - The mutation context
 * @param {RecordStudySessionArgs} args - The session data including activity type and results
 * @returns {{ sessionId: Id<"study_sessions"> }} Object with the session ID
 */
export async function recordStudySessionHandler(ctx: MutationCtx, args: RecordStudySessionArgs) {
  const now = Date.now();

  if (args.attemptId) {
    const existing = await ctx.db
      .query("study_sessions")
      .withIndex("by_user_and_attempt", (q) =>
        q.eq("userId", args.userId).eq("attemptId", args.attemptId),
      )
      .unique();
    if (existing) return { sessionId: existing._id };
  }
  const sessionId = await ctx.db.insert("study_sessions", {
    ...(args.attemptId && { attemptId: args.attemptId }),
    userId: args.userId,
    activityType: args.activityType,
    curriculumScope: args.curriculumScope ?? { type: "all_units" },
    results: args.results,
    startedAt: args.startedAt ?? now,
    endedAt: args.endedAt ?? now,
    createdAt: now,
  });

  return { sessionId };
}

/**
 * Retrieves a single study session by its ID.
 * @param {QueryCtx} ctx - The query context
 * @param {{ sessionId: Id<"study_sessions"> }} args - The session ID
 * @returns {Promise<Doc<"study_sessions"> | null>} The study session document, or null if not found
 */
export async function getStudySessionByIdHandler(
  ctx: QueryCtx,
  args: { sessionId: Id<"study_sessions"> },
) {
  const session = await ctx.db.get(args.sessionId);
  return session;
}

/**
 * Retrieves a single practice test result by its ID.
 * @param {QueryCtx} ctx - The query context
 * @param {{ resultId: Id<"practice_test_results"> }} args - The result ID
 * @returns {Promise<Doc<"practice_test_results"> | null>} The practice test result document, or null if not found
 */
export async function getPracticeTestResultByIdHandler(
  ctx: QueryCtx,
  args: { resultId: Id<"practice_test_results"> },
) {
  const result = await ctx.db.get(args.resultId);
  return result;
}

/**
 * Retrieves practice test results for a specific student, for teacher view.
 * @param {QueryCtx} ctx - The query context
 * @param {{ studentId: Id<"profiles">; moduleNumber?: number }} args - The student ID and optional module number filter
 * @returns {Promise<Doc<"practice_test_results">[]>} Array of practice test result documents
 */
export async function getPracticeTestResultsForTeacherHandler(
  ctx: QueryCtx,
  args: { studentId: Id<"profiles">; moduleNumber?: number },
) {
  let resultsQuery = ctx.db
    .query("practice_test_results")
    .withIndex("by_user", (q) => q.eq("userId", args.studentId));

  if (args.moduleNumber !== undefined) {
    const moduleNum = args.moduleNumber;
    resultsQuery = ctx.db
      .query("practice_test_results")
      .withIndex("by_user_and_module", (q) =>
        q.eq("userId", args.studentId).eq("moduleNumber", moduleNum),
      );
  }

  const results = await resultsQuery.order("desc").collect();
  return results;
}

/**
 * Retrieves study sessions for a specific student, for teacher view.
 * @param {QueryCtx} ctx - The query context
 * @param {{ studentId: Id<"profiles">; activityType?: "flashcards" | "matching" | "speed_round" | "srs_review" | "practice_test" }} args - The student ID and optional activity type filter
 * @returns {Promise<Doc<"study_sessions">[]>} Array of study session documents
 */
export async function getStudySessionsForTeacherHandler(
  ctx: QueryCtx,
  args: {
    studentId: Id<"profiles">;
    activityType?: "flashcards" | "matching" | "speed_round" | "srs_review" | "practice_test";
  },
) {
  if (args.activityType !== undefined) {
    const activityType = args.activityType;
    const sessions = await ctx.db
      .query("study_sessions")
      .withIndex("by_user_and_activity", (q) =>
        q.eq("userId", args.studentId).eq("activityType", activityType),
      )
      .order("desc")
      .collect();
    return sessions;
  }

  const sessions = await ctx.db
    .query("study_sessions")
    .withIndex("by_user", (q) => q.eq("userId", args.studentId))
    .order("desc")
    .collect();
  return sessions;
}

/**
 * Internal query that returns practice test results for a user, optionally
 * filtered by module number.
 * @returns {Promise<Array<Doc<"practice_test_results">>>} Array of practice test result documents
 */
export const getPracticeTestResults = internalQuery({
  args: {
    userId: v.id("profiles"),
    moduleNumber: v.optional(v.number()),
  },
  handler: getPracticeTestResultsHandler,
});

/**
 * Internal query that returns the user's most-recent study sessions
 * (newest first), capped at `limit` (default 10).
 * @returns {Promise<Array<Doc<"study_sessions">>>} Array of study session documents
 */
export const getRecentStudySessions = internalQuery({
  args: {
    userId: v.id("profiles"),
    limit: v.optional(v.number()),
  },
  handler: getRecentStudySessionsHandler,
});

/**
 * Internal mutation that records a practice test result for a user. The
 * `score`, `questionCount`, and `moduleNumber` arguments are validated and
 * the result is persisted to `practice_test_results`.
 * @returns {Promise<{ resultId: Id<"practice_test_results"> }>} The new practice-test-result row ID
 * @throws Error if `score` is negative or exceeds `questionCount`, if `questionCount` is non-positive, or if `moduleNumber` is outside 1..9
 */
export const savePracticeTestResult = internalMutation({
  args: {
    userId: v.id("profiles"),
    moduleNumber: v.number(),
    lessonsTested: v.array(v.string()),
    questionCount: v.number(),
    score: v.number(),
    perLessonBreakdown: v.array(
      v.object({
        lessonId: v.string(),
        lessonTitle: v.string(),
        correct: v.number(),
        total: v.number(),
      }),
    ),
  },
  handler: savePracticeTestResultHandler,
});

/**
 * Internal mutation that records a study session (flashcards, matching,
 * speed round, SRS review, or practice test) for a user. Stores the
 * activity type, scope, and aggregate results.
 * @returns {Promise<{ sessionId: Id<"study_sessions"> }>} The new study-session row ID
 */
export const recordStudySession = internalMutation({
  args: {
    attemptId: v.string(),
    userId: v.id("profiles"),
    activityType: v.union(
      v.literal("flashcards"),
      v.literal("matching"),
      v.literal("speed_round"),
      v.literal("srs_review"),
      v.literal("practice_test"),
    ),
    curriculumScope: v.optional(
      v.object({
        type: v.union(v.literal("all_units"), v.literal("module")),
        moduleNumber: v.optional(v.number()),
      }),
    ),
    results: v.object({
      itemsSeen: v.number(),
      itemsCorrect: v.number(),
      itemsIncorrect: v.number(),
      durationSeconds: v.number(),
    }),
    startedAt: v.optional(v.number()),
    endedAt: v.optional(v.number()),
  },
  handler: recordStudySessionHandler,
});

/**
 * Internal query that returns a single study session by its row ID.
 * @returns {Promise<Doc<"study_sessions"> | null>} The session document, or null if not found
 */
export const getStudySessionById = internalQuery({
  args: {
    sessionId: v.id("study_sessions"),
  },
  handler: getStudySessionByIdHandler,
});

/**
 * Internal query that returns a single practice test result by its row ID.
 * @returns {Promise<Doc<"practice_test_results"> | null>} The result document, or null if not found
 */
export const getPracticeTestResultById = internalQuery({
  args: {
    resultId: v.id("practice_test_results"),
  },
  handler: getPracticeTestResultByIdHandler,
});

/**
 * Internal query that returns practice test results for a specific student
 * (teacher view), optionally filtered by module number.
 * @returns {Promise<Array<Doc<"practice_test_results">>>} Array of practice test result documents
 */
export const getPracticeTestResultsForTeacher = internalQuery({
  args: {
    studentId: v.id("profiles"),
    moduleNumber: v.optional(v.number()),
  },
  handler: getPracticeTestResultsForTeacherHandler,
});

/**
 * Internal query that returns study sessions for a specific student
 * (teacher view), optionally filtered by activity type. Sorted newest first.
 * @returns {Promise<Array<Doc<"study_sessions">>>} Array of study session documents
 */
export const getStudySessionsForTeacher = internalQuery({
  args: {
    studentId: v.id("profiles"),
    activityType: v.optional(
      v.union(
        v.literal("flashcards"),
        v.literal("matching"),
        v.literal("speed_round"),
        v.literal("srs_review"),
        v.literal("practice_test"),
      ),
    ),
  },
  handler: getStudySessionsForTeacherHandler,
});

/**
 * Internal mutation that processes a spaced-repetition review for a
 * glossary term. Updates `term_mastery` (mastery delta + proficiency band)
 * and upserts the `due_reviews` row with the new FSRS state.
 * @returns {Promise<{ success: boolean }>} Confirmation
 */
export const processReview = internalMutation({
  args: {
    userId: v.id("profiles"),
    termSlug: v.string(),
    rating: v.union(v.literal("again"), v.literal("hard"), v.literal("good"), v.literal("easy")),
    attemptId: v.string(),
  },
  handler: async (ctx, args) => {
    if (!getGlossaryTermBySlug(args.termSlug)) throw new Error("Unknown glossary term");
    return processReviewHandler(ctx, args);
  },
});

/**
 * Internal query that returns every due glossary term (FSRS-state, term
 * slug, and scheduledFor timestamp) for a user's study session.
 * @returns {Promise<Array<{ termSlug: string; fsrsState: object; scheduledFor: number }>>} Array of due term reviews
 */
export const getDueTerms = internalQuery({
  args: {
    userId: v.id("profiles"),
    now: v.optional(v.number()),
  },
  handler: getDueTermsHandler,
});

/**
 * Internal query that returns term-mastery rows for a user's terms in a
 * specific module.
 * @returns {Promise<Array<Doc<"term_mastery">>>} Array of mastery records for terms in the module
 */
export const getTermMasteryByUnit = internalQuery({
  args: {
    userId: v.id("profiles"),
    moduleNumber: v.number(),
  },
  handler: getTermMasteryByUnitHandler,
});
/** Grades and saves a completed attempt in one transaction. Retries return the saved result. */
export const completePracticeTest = internalMutation({
  args: {
    userId: v.id("profiles"),
    attemptId: v.string(),
    moduleNumber: v.number(),
    answers: v.array(v.object({ questionId: v.string(), answer: v.string() })),
    durationSeconds: v.number(),
  },
  handler: async (ctx, args) => {
    if (
      !args.attemptId ||
      args.attemptId.length > 100 ||
      !Number.isInteger(args.durationSeconds) ||
      args.durationSeconds < 0 ||
      args.durationSeconds > 86400
    )
      throw new Error("Invalid attempt");
    const existing = await ctx.db
      .query("practice_test_results")
      .withIndex("by_user_and_attempt", (q) =>
        q.eq("userId", args.userId).eq("attemptId", args.attemptId),
      )
      .unique();
    if (existing)
      return {
        resultId: existing._id,
        score: existing.score,
        questionCount: existing.questionCount,
      };
    const result = gradePracticeTest(args.moduleNumber, args.answers);
    const saved = await savePracticeTestResultHandler(ctx, { userId: args.userId, ...result });
    await ctx.db.patch(saved.resultId, { attemptId: args.attemptId });
    await recordStudySessionHandler(ctx, {
      userId: args.userId,
      activityType: "practice_test",
      curriculumScope: { type: "module", moduleNumber: result.moduleNumber },
      results: {
        itemsSeen: result.questionCount,
        itemsCorrect: result.score,
        itemsIncorrect: result.questionCount - result.score,
        durationSeconds: args.durationSeconds,
      },
    });
    return { ...saved, score: result.score, questionCount: result.questionCount };
  },
});

/** Record only the student's answers and the server's evaluation. */
export async function recordIm3SkillAttempt(
  ctx: MutationCtx,
  args: Pick<
    Doc<"im3_skill_attempts">,
    "userId" | "attemptId" | "id" | "form" | "version" | "answers"
  >,
) {
  const { userId, attemptId, id, form, answers } = args;
  if (
    args.version !== IM3_SKILL_VERSION ||
    !attemptId.trim() ||
    attemptId.length > 100 ||
    answers.length > 16 ||
    answers.some((a) => a.length > 100)
  )
    return null;
  const result = checkProblem(id, form, answers);
  if (!result) return null;
  const prior = await ctx.db
    .query("im3_skill_attempts")
    .withIndex("by_user_and_attempt", (q) => q.eq("userId", userId).eq("attemptId", attemptId))
    .unique();
  if (
    prior &&
    (prior.id !== id ||
      prior.form !== form ||
      prior.version !== IM3_SKILL_VERSION ||
      prior.answers.length !== answers.length ||
      prior.answers.some((value, index) => value !== answers[index]))
  )
    return null;
  const submittedAt = prior?.submittedAt ?? Date.now();
  if (!prior)
    await ctx.db.insert("im3_skill_attempts", {
      userId,
      id,
      form,
      version: IM3_SKILL_VERSION,
      answers,
      attemptId,
      correct: result.correct,
      submittedAt,
    });
  return { ...result, correct: prior?.correct ?? result.correct, submittedAt };
}
export const saveIm3SkillAttempt = internalMutation({
  args: schema
    .doc("im3_skill_attempts")
    .pick("userId", "attemptId", "id", "form", "answers")
    .extend({ version: v.number() }),
  returns: v.union(
    v.null(),
    v.object({
      correct: v.array(v.boolean()),
      hint: v.optional(v.string()),
      submittedAt: v.number(),
    }),
  ),
  handler: recordIm3SkillAttempt,
});
export async function recentIm3SkillAttempts(
  ctx: QueryCtx,
  { userId, question }: { userId: Id<"profiles">; question?: { id: string; form: number } },
) {
  const rows = await ctx.db
    .query("im3_skill_attempts")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .order("desc")
    .take(24);
  // A prerequisite return can refer to a question outside the recent list.
  if (
    question &&
    rows.length === 24 &&
    !rows.some((row) => row.id === question.id && row.form === question.form)
  ) {
    const latest = await ctx.db
      .query("im3_skill_attempts")
      .withIndex("by_user_and_id_and_form", (q) =>
        q.eq("userId", userId).eq("id", question.id).eq("form", question.form),
      )
      .order("desc")
      .first();
    if (latest?.correct.includes(false)) rows.push(latest);
  }
  return rows.map(({ id, form, answers, attemptId, correct, submittedAt }) => ({
    id,
    form,
    answers,
    attemptId,
    correct,
    submittedAt,
  }));
}
export const getIm3SkillAttempts = internalQuery({
  args: {
    userId: v.id("profiles"),
    question: v.optional(v.object({ id: v.string(), form: v.number() })),
  },
  returns: v.array(
    schema
      .doc("im3_skill_attempts")
      .pick("id", "form", "answers", "attemptId", "correct", "submittedAt"),
  ),
  handler: recentIm3SkillAttempts,
});

// A prerequisite check belongs to the target course. Earlier enrollment is optional.
const prerequisiteScope = { userId: v.id("profiles"), courseKey: v.string() };
type Scope = { userId: Id<"profiles">; courseKey: string };
async function prerequisiteAccess(ctx: QueryCtx, userId: Id<"profiles">) {
  const access = new Map<string, "active" | "completed">();
  const profile = await ctx.db.get(userId);
  if (profile?.role !== "student") return access;
  const courses: { courseKey: string; status: string }[] = await ctx.runQuery(
    internal.auth.listCourseAccess,
    { profileId: userId },
  );
  for (const { courseKey, status } of courses) {
    if (status === "active" || status === "completed") access.set(courseKey, status);
  }
  return access;
}

function validPrerequisiteInput(attemptId: string, answers: string[]) {
  return (
    attemptId.trim().length > 0 &&
    attemptId.length <= 100 &&
    answers.length > 0 &&
    answers.every((answer) => answer.length <= 100)
  );
}

export async function recordPrerequisite(
  ctx: MutationCtx,
  args: Scope & {
    pair: string;
    stage: Stage;
    attemptId: string;
    answers: string[];
  },
) {
  const { userId, courseKey, pair, stage, attemptId, answers } = args;
  if (!validPrerequisiteInput(attemptId, answers) || !pairFor(courseKey, pair)) return null;
  const correct = checkFields(stageFields(pair, stage), answers);
  if (!correct || (await prerequisiteAccess(ctx, userId)).get(courseKey) !== "active") return null;
  const prior = await ctx.db
    .query("prerequisite_attempts")
    .withIndex("by_user_and_attempt", (q) => q.eq("userId", userId).eq("attemptId", attemptId))
    .unique();
  if (prior) {
    if (
      prior.courseKey !== courseKey ||
      prior.pair !== pair ||
      prior.stage !== stage ||
      prior.answers.length !== answers.length ||
      prior.answers.some((a, i) => a !== answers[i])
    )
      return null;
    return { correct: prior.correct, submittedAt: prior.submittedAt };
  }
  const submittedAt = Date.now();
  await ctx.db.insert("prerequisite_attempts", {
    userId,
    courseKey,
    pair,
    stage,
    attemptId,
    answers,
    correct,
    submittedAt,
  });
  return { correct, submittedAt };
}
export const savePrerequisite = internalMutation({
  args: {
    ...prerequisiteScope,
    pair: v.string(),
    stage: v.union(v.literal("check"), v.literal("practice"), v.literal("retry")),
    attemptId: v.string(),
    answers: v.array(v.string()),
  },
  handler: recordPrerequisite,
});
function prerequisiteResult({
  pair,
  stage,
  attemptId,
  answers,
  correct,
  submittedAt,
}: Doc<"prerequisite_attempts">) {
  return { pair, stage, attemptId, answers, correct, submittedAt };
}

function latestPrerequisite(
  ctx: QueryCtx,
  userId: Id<"profiles">,
  courseKey: string,
  pair: string,
  stage: Stage,
) {
  return ctx.db
    .query("prerequisite_attempts")
    .withIndex("by_user_and_course_and_pair_and_stage", (q) =>
      q.eq("userId", userId).eq("courseKey", courseKey).eq("pair", pair).eq("stage", stage),
    )
    .order("desc")
    .first();
}

// The teacher and student use the same latest attempt for each step.
async function latestPrerequisites(
  ctx: QueryCtx,
  userId: Id<"profiles">,
  courseKey: string,
  pairs: string[],
  recent: Doc<"prerequisite_attempts">[] = [],
) {
  const rows = await Promise.all(
    pairs.flatMap((pair) =>
      stages
        .filter((stage) => !recent.some((row) => row.pair === pair && row.stage === stage))
        .map((stage) => latestPrerequisite(ctx, userId, courseKey, pair, stage)),
    ),
  );
  return rows.filter((row) => row !== null);
}

export async function recentPrerequisites(
  ctx: QueryCtx,
  userId: Id<"profiles">,
  courseKey: string,
) {
  const rows = await ctx.db
    .query("prerequisite_attempts")
    .withIndex("by_user_and_course", (q) => q.eq("userId", userId).eq("courseKey", courseKey))
    .order("desc")
    .take(recentPrerequisiteLimit + 1);
  if (rows.length <= recentPrerequisiteLimit) return rows.map(prerequisiteResult);

  // Keep all recent corrections. Read at most one older answer per remaining course step.
  const recent = rows.slice(0, recentPrerequisiteLimit);
  const pairs = links
    .map(({ from, to }) => from + ">" + to)
    .filter((pair) => pairFor(courseKey, pair));
  const older = await latestPrerequisites(ctx, userId, courseKey, pairs, recent);
  older.sort((a, b) => b._creationTime - a._creationTime);
  return recent.concat(older).map(prerequisiteResult);
}

export const getPrerequisiteAnswers = internalQuery({
  args: { ...prerequisiteScope, target: v.string() },
  returns: v.union(
    v.null(),
    v.object({
      canSubmit: v.boolean(),
      results: v.array(
        schema
          .doc("prerequisite_attempts")
          .pick("pair", "stage", "attemptId", "answers", "correct", "submittedAt"),
      ),
      relatedChecks: v.array(
        schema
          .doc("prerequisite_attempts")
          .pick("pair", "courseKey", "submittedAt", "correct")
          .extend({ otherPair: v.string() }),
      ),
    }),
  ),
  handler: async (ctx, { userId, courseKey, target }) => {
    const questions = links.filter((link) => link.target === target);
    const pairs = questions.map((link) => link.from + ">" + link.to);
    if (!pairs.length || !pairFor(courseKey, pairs[0])) return null;
    const access = await prerequisiteAccess(ctx, userId);
    if (!access.has(courseKey)) return null;
    const rows = await latestPrerequisites(ctx, userId, courseKey, pairs);
    const otherCourses = [...access.keys()].filter((key) => key !== courseKey);
    const reads = [];
    for (const other of links) {
      if (other.target === target) continue;
      const otherPair = other.from + ">" + other.to;
      // The same prompt can ask for different fields in another course.
      const matches = pairs.filter(
        (pair, i) =>
          questions[i].from === other.from &&
          questions[i].check === other.check &&
          JSON.stringify(stageFields(pair, "check")) ===
            JSON.stringify(stageFields(otherPair, "check")),
      );
      if (!matches.length) continue;
      const key = otherCourses.find((key) => pairFor(key, otherPair));
      if (!key) continue;
      reads.push(
        latestPrerequisite(ctx, userId, key, otherPair, "check").then((row) => ({ matches, row })),
      );
    }
    const checks = await Promise.all(reads);
    const relatedChecks = pairs.flatMap((pair) => {
      // Choose the newest attempt before validation. A stale success must not replace it.
      const latest = checks
        .filter(({ matches }) => matches.includes(pair))
        .map(({ row }) => row)
        .filter((row) => row !== null)
        .sort((a, b) => b._creationTime - a._creationTime)[0];
      if (!latest) return [];
      const { answers, correct, submittedAt, attemptId } = latest;
      if (
        !validPrerequisiteInput(attemptId, answers) ||
        !Number.isFinite(new Date(submittedAt).getTime()) ||
        submittedAt <= 0
      )
        return [];
      const verified = checkFields(stageFields(pair, "check"), answers);
      if (
        !verified ||
        verified.length !== correct.length ||
        verified.some((ok, i) => ok !== correct[i])
      )
        return [];
      return [{ pair, otherPair: latest.pair, courseKey: latest.courseKey, submittedAt, correct }];
    });
    return {
      canSubmit: access.get(courseKey) === "active",
      results: rows.map(prerequisiteResult),
      relatedChecks,
    };
  },
});

// Use the same most recent result per question as the teacher. A correction
// clears that question only. No submitted answers are needed on the index.
export const getPrerequisiteReview = internalQuery({
  args: prerequisiteScope,
  returns: v.union(
    v.null(),
    v.array(schema.doc("prerequisite_attempts").pick("pair", "stage", "correct")),
  ),
  handler: async (ctx, scope) => {
    const access = await prerequisiteAccess(ctx, scope.userId);
    if (!access.has(scope.courseKey)) return null;
    const rows = await recentPrerequisites(ctx, scope.userId, scope.courseKey);
    const seen = new Set<string>();
    return rows.flatMap(({ pair, stage, correct }) => {
      const key = pair + ":" + stage;
      if (seen.has(key)) return [];
      seen.add(key);
      if (
        !correct.includes(false) ||
        !pairFor(scope.courseKey, pair) ||
        correct.length !== stageFields(pair, stage).length
      )
        return [];
      return [{ pair, stage, correct }];
    });
  },
});
