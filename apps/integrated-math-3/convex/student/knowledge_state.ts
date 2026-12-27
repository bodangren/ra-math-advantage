/**
 * Student Knowledge State — Phase 4 KST production wiring.
 *
 * Convex internalQuery that composes:
 *   SRS cards + review logs → DefaultSrsToKstBridge.convert()
 *   → getKnowledgeState → getOuterFringe → projectStudentVisualization
 *
 * All DB reads are batched via Promise.all (no N+1).
 * Authorization is at the server-component level (requireStudentSessionClaims);
 * this is an internal query called with admin credentials.
 *
 * Return value is a serializable StudentVisualizationV1 payload (no Map/Dates).
 */

import { internalQuery, type QueryCtx } from "../_generated/server";
import { v } from "convex/values";
import { Id } from "../_generated/dataModel";
import {
  includeHistoricalEvidenceNodes,
  loadFullCurriculumGraph,
  projectApprovedReadinessGraph,
} from "../../lib/curriculum/skill-graph-loader";
import prereleaseSkillTitles from "../../curriculum/skill-graph/prerelease-skill-titles.json";
import { IM3_QF_NODE } from "../../lib/activities/server-grading";
import {
  DefaultSrsToKstBridge,
  getOuterFringe,
  type SrsCardState,
} from "@math-platform/knowledge-space-core";
import {
  projectStudentVisualization,
  type StudentVisualizationV1,
} from "@math-platform/knowledge-space-practice";
import { independentPhaseReady } from "../student";
import {
  recentIndependentReview,
  unusedIndependentExercises,
  independentProgress,
} from "../lib/independent_history";
import { getKnowledgeProficiencyInputs } from "../objectiveProficiency";

/**
 * Converts a Convex SRS card document into the bridge's SrsCardState shape.
 */
function toSrsCardState(card: {
  _id: Id<"srs_cards">;
  objectiveId: string;
  stability: number;
  state: "new" | "learning" | "review" | "relearning";
  lastReview?: string;
}): SrsCardState {
  return {
    cardId: String(card._id),
    objectiveId: card.objectiveId,
    stability: card.stability,
    state: card.state,
    lastReviewedAt: card.lastReview ? new Date(card.lastReview).getTime() : undefined,
  };
}

/** Add stored skills to the history without adding readiness edges. */
export function includePracticedSkills(
  curriculum: ReturnType<typeof loadFullCurriculumGraph>,
  practiced: ReadonlySet<string>,
) {
  const prereleaseNodes = Object.entries(prereleaseSkillTitles)
    .filter(([id]) => practiced.has(id) && !curriculum.nodes.some((node) => node.id === id))
    .map(([id, title]) => ({
      id,
      title,
      kind: "skill" as const,
      domain: "math.us-hs",
      reviewStatus: "draft" as const,
      metadata: {},
    }));
  return { nodes: [...curriculum.nodes, ...prereleaseNodes], edges: curriculum.edges };
}

/**
 * Computes the KST-derived student knowledge state.
 *
 * Batches srs_cards + srs_review_log reads, runs the full SRS→KST pipeline,
 * and returns a validated StudentVisualizationV1 payload.
 *
 * Exported as a named function for mock-ctx testing.
 *
 * @param ctx - Convex query context
 * @param args - { studentId: Id<"profiles"> }
 * @returns StudentVisualizationV1 — validated, serializable
 */
export async function getStudentKnowledgeStateHandler(
  ctx: QueryCtx,
  args: { studentId: Id<"profiles"> },
): Promise<StudentVisualizationV1> {
  // 1. Load the full IM3 knowledge-space graph from rollout artifacts
  const curriculum = loadFullCurriculumGraph();
  const readinessGraph = projectApprovedReadinessGraph(curriculum);

  // 2. Batch-read SRS data (no N+1)
  const [savedCards, srsReviewLogs] = await Promise.all([
    ctx.db
      .query("srs_cards")
      .withIndex("by_student", (q) => q.eq("studentId", args.studentId))
      .collect(),
    ctx.db
      .query("srs_review_log")
      .withIndex("by_student", (q) => q.eq("studentId", args.studentId))
      .collect(),
  ]);

  const now = Date.now();
  const proficiency = await getKnowledgeProficiencyInputs(
    ctx,
    args.studentId,
    savedCards,
    srsReviewLogs,
    now,
  );
  const srsCards = proficiency.cards;
  const graph = includePracticedSkills(
    curriculum,
    new Set(srsCards.map((card) => card.objectiveId)),
  );

  // 3. Build a map of most recent review timestamp per card from review logs
  const lastReviewByCardId = new Map<string, number>();
  for (const log of srsReviewLogs) {
    const cardId = String(log.cardId);
    const existing = lastReviewByCardId.get(cardId);
    if (existing === undefined || log.reviewedAt > existing) {
      lastReviewByCardId.set(cardId, log.reviewedAt);
    }
  }

  // 4. (cont'd) Convert DB rows to bridge input shapes, supplementing lastReviewedAt
  //    from review logs when the card record lacks it.
  const cardStates: SrsCardState[] = srsCards.map((card) => {
    const state = toSrsCardState(card);
    if (state.lastReviewedAt == null) {
      const logTimestamp = lastReviewByCardId.get(String(card._id));
      if (logTimestamp != null) {
        state.lastReviewedAt = logTimestamp;
      }
    }
    return state;
  });
  // 5. Run the SRS→KST bridge → engine → fringe pipeline
  const bridge = new DefaultSrsToKstBridge();
  const previousState = bridge.convert({
    cards: cardStates,
    proficiencies: proficiency.assessed,
    graph,
    now,
  });
  const state = bridge.convert({
    cards: cardStates,
    proficiencies: proficiency.current,
    previousState,
    graph,
    now,
  });

  const fringe = getOuterFringe(state, readinessGraph);

  // 5. Convert KnowledgeStateEntry map → visualization learnerState record
  const learnerState: Record<
    string,
    "mastered" | "ready" | "nearly_ready" | "blocked" | "review_due"
  > = {};

  for (const [nodeId, entry] of state) {
    if (entry.state === "mastered") {
      learnerState[nodeId] = "mastered";
    } else if (entry.state === "decaying") {
      learnerState[nodeId] = "review_due";
    }
  }

  // Mark fringe-ready nodes that are not already covered
  for (const f of fringe) {
    if (!learnerState[f.nodeId]) {
      if (f.readinessState === "ready") {
        learnerState[f.nodeId] = "ready";
      } else if (f.readinessState === "nearly_ready") {
        learnerState[f.nodeId] = "nearly_ready";
      }
    }
  }

  // 6. Keep the approved readiness boundary. Show a practiced draft node as history only.
  const historicalIds = new Set(Object.keys(learnerState));
  if (srsCards.some((card) => card.objectiveId === IM3_QF_NODE)) historicalIds.add(IM3_QF_NODE);
  const presentationGraph = includeHistoricalEvidenceNodes(readinessGraph, graph, historicalIds);
  return projectStudentVisualization(
    presentationGraph.nodes,
    presentationGraph.edges,
    learnerState,
  );
}

/**
 * Convex internalQuery exposing KST-derived student knowledge state.
 *
 * Called from the server component at `app/student/knowledge-state/page.tsx`
 * via `fetchInternalQuery(internal.student.getStudentKnowledgeState, ...)`.
 */
export const getStudentKnowledgeState = internalQuery({
  args: { studentId: v.id("profiles") },
  handler: getStudentKnowledgeStateHandler,
});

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
      .withIndex("by_user", (q) => q.eq("userId", studentId))
      .order("desc")
      .take(40);
    const scores = recent.filter((row) => row.submissionData.mode === "independent_practice");
    const [tasks, review] = await Promise.all([
      unusedIndependentExercises(ctx, studentId, scores[0]),
      recentIndependentReview(ctx, scores),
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
    if (!review) return fresh;
    const { activity, ...question } = review;
    const ready = await independentPhaseReady(
      ctx,
      studentId,
      question.lesson,
      question.example,
      activity,
      true,
    );
    return ready ? [{ ...question, ready }, ...fresh] : fresh;
  },
});
