/** The IM3 practice steps and the next exercise of the page "My skills". */

import { internalQuery } from "../_generated/server";
import { v } from "convex/values";
import { independentPhaseReady } from "../student";
import {
  recentIndependentReview,
  unusedIndependentExercises,
  independentProgress,
} from "../lib/independent_history";

// My skills uses the same first attempts and follow-up counts as the saved exercise.
// Keep responses, answer keys and submission identifiers out of this list.
export const getPracticeSteps = internalQuery({
  args: { studentId: v.id("profiles") },
  returns: v.array(
    v.object({
      lesson: v.string(),
      example: v.number(),
      title: v.string(),
      correct: v.number(),
      nextExample: v.optional(v.number()),
    }),
  ),
  handler: async (ctx, { studentId }) => {
    const { stepProgress = [] } = await independentProgress(ctx, studentId);
    return stepProgress
      .filter((step) => step.correct < 3)
      .map(({ lesson, example, title, correct, nextExample }) => ({
        lesson,
        example,
        title,
        correct,
        ...(nextExample && { nextExample }),
      }));
  },
});

// My skills checks dashboard locks after this query. Keep all eligible alternatives
// in the same skill, with ready questions first. Omit activities and answer keys.
export const getNextIndependent = internalQuery({
  args: { studentId: v.id("profiles") },
  returns: v.array(
    v.object({
      skill: v.string(),
      lesson: v.string(),
      example: v.number(),
      ready: v.boolean(),
      reviewStep: v.optional(v.string()),
    }),
  ),
  handler: async (ctx, { studentId }) => {
    const recent = await ctx.db
      .query("activity_submissions")
      .withIndex("by_user_and_course", (q) => q.eq("userId", studentId).eq("courseKey", undefined))
      .order("desc")
      .take(40);
    const scores = recent.filter((row) => row.submissionData.mode === "independent_practice");
    const [tasks, review] = await Promise.all([
      unusedIndependentExercises(ctx, studentId, scores),
      recentIndependentReview(ctx, scores, (lesson, example, activity) =>
        independentPhaseReady(ctx, studentId, lesson, example, activity, true),
      ),
    ]);
    const options = await Promise.all(
      tasks.map(async ({ skill, lesson, example, activity }) => {
        const ready = await independentPhaseReady(ctx, studentId, lesson, example, activity);
        if (ready !== undefined) return { skill, lesson, example, ready };
      }),
    );
    const fresh = options
      .filter((option) => option !== undefined)
      .sort((a, b) => Number(b.ready) - Number(a.ready));
    return review ? [review, ...fresh] : fresh;
  },
});
