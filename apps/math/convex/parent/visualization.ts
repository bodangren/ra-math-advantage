/**
 * Parent Portal — Parent-safe projection query.
 *
 * Track: parent_portal_prod_wiring_remediation_20260621
 * Spec: FR-3 (add the missing `convex/parent/visualization.ts` query or the
 * current equivalent backend module and expose it through generated Convex
 * APIs) + FR-5 (parent projection data must exclude teacher-only fields and
 * fail closed for non-parent sessions).
 *
 * Why this file exists:
 *   The archived `parent-portal_20260605` track shipped the parent-facing
 *   UI components and the `convex/parent/links.ts` backend, but never added
 *   the read-side projection that turns the student's placement data into a
 *   parent-safe `ParentVisualizationV1` payload. The 2026-06-21 completion
 *   audit flagged that `/parent` rendered a static stub because no live
 *   caller existed for the parent projection.
 *
 * Boundary:
 *   - This query is reachable only from other Convex functions
 *     (`internalQuery`). The page-level guard
 *     (`requireParentServerSessionClaims`) already verifies the caller is a
 *     parent, but this query ALSO re-verifies an active parent_link row for
 *     `(parentProfileId, studentId)` so a future caller that bypasses the
 *     page guard still fails closed.
 *   - It calls `projectParentVisualization` (domain-neutral projection) on
 *     the student's canonical proficiency to derive a parent-safe payload.
 *     Teacher-only fields (heatmap, bottleneckNodes, etc.) never enter the
 *     response — the projection's own schema (`parentVisualizationV1Schema`)
 *     makes them unreachable.
 *
 * Hand-rolled (mock-ctx-friendly) handler:
 *   The handler is exported as a named async function so the unit tests can
 *   invoke it directly with a mock `QueryCtx` (no `convex-test` runtime).
 *   The Convex wrapper (`internalQuery`) just delegates to the handler.
 */

import { activeParentLinks } from "./links";
import { internal } from "../_generated/api";
import { isCourseKey } from "../../lib/courses/registry";
import { objectiveReports } from "../mastery";
import type { ObjectiveRow } from "../../components/courses/ObjectiveStates";
import { internalQuery } from "../_generated/server";
import { v } from "convex/values";
import type { QueryCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";
import {
  projectParentVisualization,
  parentVisualizationV1Schema,
  type ParentVisualizationV1,
} from "@math-platform/knowledge-space-practice";
import type { KnowledgeSpaceNode, KnowledgeSpaceEdge } from "@math-platform/knowledge-space-core";
import {
  getStudentKnowledgeStateHandler,
  includePracticedSkills,
} from "../student/knowledge_state";
import {
  loadMathGraph,
  courseView,
  includeHistoricalEvidenceNodes,
  projectApprovedReadinessGraph,
} from "../../lib/curriculum/skill-graph-loader";

/**
 * Pure projection step — given a learner state and the canonical full
 * curriculum knowledge graph, return a validated `ParentVisualizationV1`
 * payload.
 *
 * Split out from the handler so unit tests can verify the projection
 * without setting up a Convex context.
 */
export function buildParentProjectionPayload(
  learnerState: Record<string, "mastered" | "ready" | "nearly_ready" | "blocked" | "review_due">,
  nodes: KnowledgeSpaceNode[],
  edges: KnowledgeSpaceEdge[],
): ParentVisualizationV1 {
  const payload = projectParentVisualization(nodes, edges, learnerState, []);
  return parentVisualizationV1Schema.parse(payload);
}

export interface ParentCourseProjection {
  courseKey: string;
  projection: ParentVisualizationV1;
  objectives: ObjectiveRow[] | null;
}

/** Verify the parent link before reading any course or progress data. */
export async function projectParentVisualizationHandler(
  ctx: QueryCtx,
  args: { studentId: Id<"profiles">; parentProfileId: Id<"profiles"> },
): Promise<ParentCourseProjection[]> {
  const links = await activeParentLinks(ctx, args.parentProfileId, args.studentId);
  if (!links.length) {
    throw new Error("parent.visualization: no active parent link for (parentProfileId, studentId)");
  }

  const [parent, student] = await Promise.all([
    ctx.db.get(args.parentProfileId),
    ctx.db.get(args.studentId),
  ]);
  if (
    parent?.role !== "parent" ||
    student?.role !== "student" ||
    parent.metadata?.isDeactivated ||
    student.metadata?.isDeactivated ||
    parent.organizationId !== student.organizationId ||
    !links.some((row) => row.organizationId === student.organizationId)
  ) {
    throw new Error("parent.visualization: unavailable");
  }

  const access: { courseKey: string; status: string }[] = await ctx.runQuery(
    internal.auth.listCourseAccess,
    { profileId: args.studentId },
  );
  const courses = access
    .filter(
      ({ courseKey, status }) =>
        isCourseKey(courseKey) && (status === "active" || status === "completed"),
    )
    .sort((a, b) => Number(a.status === "completed") - Number(b.status === "completed"));
  return Promise.all(
    courses.map(async ({ courseKey }) => ({
      courseKey,
      projection: await projectCourse(ctx, args.studentId, courseKey),
      objectives: await objectiveReports(ctx, args.studentId, courseKey, Date.now()),
    })),
  );
}

async function projectCourse(
  ctx: QueryCtx,
  studentId: Id<"profiles">,
  courseKey: string,
): Promise<ParentVisualizationV1> {
  const progress = await getStudentKnowledgeStateHandler(ctx, { studentId, courseKey });
  const learnerState: Record<
    string,
    "mastered" | "ready" | "nearly_ready" | "blocked" | "review_due"
  > = {};
  for (const node of progress.mastered) learnerState[node.nodeId] = "mastered";
  for (const node of progress.ready) learnerState[node.nodeId] = "ready";
  for (const node of progress.nearlyReady) learnerState[node.nodeId] = "nearly_ready";
  for (const node of progress.blocked) learnerState[node.nodeId] = "blocked";
  for (const node of progress.reviewDue) learnerState[node.nodeId] = "review_due";

  // Compute readiness across courses before selecting the student's course.
  const fullGraph = loadMathGraph();
  const approved = projectApprovedReadinessGraph(fullGraph);
  const course = courseView(fullGraph, courseKey);
  const members = new Set(course.nodes.map((node) => node.id));
  const history = new Set([...progress.mastered, ...progress.reviewDue].map((node) => node.nodeId));
  const { nodes, edges } = includeHistoricalEvidenceNodes(
    {
      nodes: approved.nodes.filter((n) => members.has(n.id)),
      edges: approved.edges.filter((e) => members.has(e.sourceId) && members.has(e.targetId)),
    },
    courseKey === "im3" ? includePracticedSkills(course, history) : course,
    history,
  );
  return buildParentProjectionPayload(learnerState, nodes, edges);
}

export const projectParentVisualizationQuery = internalQuery({
  args: {
    studentId: v.id("profiles"),
    parentProfileId: v.id("profiles"),
  },
  handler: projectParentVisualizationHandler,
});
