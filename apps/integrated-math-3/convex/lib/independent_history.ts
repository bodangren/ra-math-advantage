import credit from "../../curriculum/skill-graph/im3-independent-practice-credit.json";
import titles from "../../curriculum/skill-graph/prerelease-skill-titles.json";
import { AUTHORED_LESSON_EXAMPLES } from "../../lib/activities/server-grading";
import {
  gradeLesson11Practice,
  LESSON11_COMPONENT,
} from "../../lib/activities/lesson-1-1-practice";
import type { Id, Doc } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { quadraticReview } from "./quadratic_review";

// Read a page of submitted work. A practice score never changes standard mastery.
// The standards are the reviewed skill links from the shared graph at 9d4950d.
const assignments: Readonly<Record<string, string>> = credit.assigned;
const standards: Readonly<Record<string, { code: string; scope: string; plus?: boolean }[]>> =
  credit.standards;
const skillTitles: Readonly<Record<string, string>> = titles;

function validIndependentScore(row: Doc<"activity_submissions">) {
  const { submissionData: data, score, maxScore, attemptOrdinal, gradedAt } = row;
  return (
    data.contractVersion === "practice.v1" &&
    data.status === "graded" &&
    data.mode === "independent_practice" &&
    data.activityId === row.activityId &&
    attemptOrdinal !== undefined &&
    Number.isSafeInteger(attemptOrdinal) &&
    attemptOrdinal > 0 &&
    data.attemptNumber === attemptOrdinal &&
    gradedAt !== undefined &&
    Number.isFinite(gradedAt) &&
    gradedAt >= 0 &&
    gradedAt <= 8640000000000000 &&
    data.parts.length > 0 &&
    maxScore === data.parts.length &&
    new Set(data.parts.map((p) => p.partId)).size === maxScore &&
    data.parts.every(
      (p) =>
        (typeof p.rawAnswer === "string"
          ? p.rawAnswer.trim().length > 0
          : Array.isArray(p.rawAnswer)
            ? p.rawAnswer.length > 0
            : typeof p.rawAnswer === "number" && Number.isFinite(p.rawAnswer)) &&
        typeof p.isCorrect === "boolean" &&
        p.score === Number(p.isCorrect) &&
        p.maxScore === 1 &&
        !p.hintsUsed &&
        !p.revealStepsSeen,
    ) &&
    score === data.parts.filter((p) => p.isCorrect).length
  );
}

export async function independentHistory(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  cursor: string | null,
) {
  const submissions = await ctx.db
    .query("activity_submissions")
    .withIndex("by_user", (q) => q.eq("userId", studentId))
    .order("desc")
    .paginate({ numItems: 40, cursor });
  const rows = submissions.page.filter(validIndependentScore);
  const ids = [...new Set(rows.map((row) => row.activityId))];
  const bindings = new Map(
    await Promise.all(
      ids.map(async (id) => {
        const [activity, items] = await Promise.all([
          ctx.db.get(id),
          ctx.db
            .query("practice_items")
            .withIndex("by_activityId", (q) => q.eq("activityId", id))
            .take(2),
        ]);
        const stable = activity?.stableActivityId;
        const match =
          stable && /^math\.im3\.lesson\.(\d+\.\d+)\.example-([1-9]\d*)\.independent$/.exec(stable);
        const item = items[0];
        if (
          !match ||
          activity?.componentKey !== LESSON11_COMPONENT ||
          activity.learningEvidenceMode !== undefined ||
          activity.srsEligible !== false ||
          items.length !== 1 ||
          item.practiceItemId !== stable ||
          item.variantKey !== stable ||
          (item.legacyProblemFamilyId ?? stable) !== stable
        )
          return [id, null] as const;
        const skillId = assignments[match[1] + "-" + match[2]];
        if (
          !skillId ||
          !skillTitles[skillId] ||
          !standards[skillId] ||
          (activity.masteryNodeId ?? skillId) !== skillId
        )
          return [id, null] as const;
        const practice = AUTHORED_LESSON_EXAMPLES[match[1]]?.find(
          (example) => example.number === Number(match[2]),
        )?.independent;
        if (!practice) return [id, null] as const;
        const [variants, activities, linkedItems] = await Promise.all([
          ctx.db
            .query("practice_variants")
            .withIndex("by_variantKey", (q) => q.eq("variantKey", stable))
            .take(2),
          ctx.db
            .query("activities")
            .withIndex("by_stable_activity_id", (q) => q.eq("stableActivityId", stable))
            .take(2),
          ctx.db
            .query("practice_items")
            .withIndex("by_variantKey", (q) => q.eq("variantKey", stable))
            .take(2),
        ]);
        const variant = variants[0];
        if (
          activities.length !== 1 ||
          activities[0]._id !== id ||
          linkedItems.length !== 1 ||
          linkedItems[0]._id !== item._id ||
          variants.length !== 1 ||
          variant.componentKey !== LESSON11_COMPONENT ||
          (variant.legacyProblemFamilyId ?? stable) !== stable ||
          variant.objectiveIds.length !== 1 ||
          variant.objectiveIds[0] !== skillId
        )
          return [id, null] as const;
        return [
          id,
          {
            stable,
            // Use the grading rubric for fields, tables and graph inputs. Never regrade old answers.
            expected: new Set(gradeLesson11Practice(practice, {}, true).map((part) => part.partId)),
            lesson: match[1],
            example: Number(match[2]),
            skill: skillTitles[skillId],
            standards: standards[skillId],
          },
        ] as const;
      }),
    ),
  );
  const history = rows.flatMap((row) => {
    const binding = bindings.get(row.activityId);
    if (!binding) return [];
    const { stable, expected, ...detail } = binding;
    if (
      expected.size !== row.maxScore ||
      !row.submissionData.parts.every((p) => expected.has(p.partId))
    )
      return [];
    const review = quadraticReview(stable, row.submissionData, row.score, row.maxScore);
    return [
      {
        ...detail,
        at: row.gradedAt!,
        attempt: row.attemptOrdinal!,
        score: row.score!,
        maxScore: row.maxScore!,
        ...(review ? { review } : {}),
      },
    ];
  });
  return { history, nextCursor: submissions.isDone ? null : submissions.continueCursor };
}
