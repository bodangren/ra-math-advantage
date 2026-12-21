import graphBlueprints from "../../curriculum/skill-graph/blueprints.json";
import graphNodes from "../../curriculum/skill-graph/nodes.json";
import {
  guidedPracticeSpecSchema,
  independentPracticeSpecSchema,
  workedExampleSpecSchema,
} from "@math-platform/knowledge-space-practice";
import { buildPublishedCurriculumManifest } from "../curriculum/published-manifest";
import { convexToJson } from "convex/values";
import {
  BM2_ACCOUNTING_EQUATION_EVENT_ACTIVITIES,
  BM2_ACCOUNTING_EQUATION_EVENT_COMPONENT_KEY,
  BM2_ACCOUNTING_EQUATION_EVENT_LESSON_SLUG,
  BM2_ACCOUNTING_EQUATION_EVENT_NODE_ID,
  getBm2AccountingEquationEventProps,
  type Bm2AccountingEquationEventActivity,
} from "./drafts/accounting-equation-event";
import { accountingEquationEventPropsSchema } from "../schemas/accounting-equation-event.schema";

export {
  BM2_ACCOUNTING_EQUATION_EVENT_ACTIVITIES,
  BM2_ACCOUNTING_EQUATION_EVENT_COMPONENT_KEY,
  BM2_ACCOUNTING_EQUATION_EVENT_LESSON_SLUG,
  BM2_ACCOUNTING_EQUATION_EVENT_NODE_ID,
  getBm2AccountingEquationEventActivity,
  getBm2AccountingEquationEventProps,
  type Bm2AccountingEquationEventActivity,
} from "./drafts/accounting-equation-event";

/** True when a stored row is the exact reviewed input for the private event grader. */
export function isBm2AccountingEquationEventStoredActivity(
  activity: Bm2AccountingEquationEventActivity,
  stored: { componentKey?: unknown; props?: unknown },
): boolean {
  if (stored.componentKey !== BM2_ACCOUNTING_EQUATION_EVENT_COMPONENT_KEY) return false;
  const parsed = accountingEquationEventPropsSchema.safeParse(stored.props);
  const expected = accountingEquationEventPropsSchema.safeParse(
    getBm2AccountingEquationEventProps(activity),
  );
  return (
    parsed.success &&
    expected.success &&
    // Convex sorts record keys during storage. Compare both sets of props in that order.
    JSON.stringify(convexToJson(parsed.data)) === JSON.stringify(convexToJson(expected.data))
  );
}

/** True only after the exact event blueprint and all three lesson rows are published. */
export function isBm2AccountingEquationEventPublished(): boolean {
  const node = graphNodes.nodes.find(
    (candidate) => candidate.id === BM2_ACCOUNTING_EQUATION_EVENT_NODE_ID,
  );
  const blueprint = graphBlueprints.blueprints.find(
    (candidate) => candidate.nodeId === BM2_ACCOUNTING_EQUATION_EVENT_NODE_ID,
  );
  const lesson = buildPublishedCurriculumManifest().lessons.find(
    (candidate) => candidate.slug === BM2_ACCOUNTING_EQUATION_EVENT_LESSON_SLUG,
  );

  return (
    node?.kind === "skill" &&
    node.reviewStatus === "reviewed" &&
    blueprint?.reviewStatus === "reviewed" &&
    blueprint.rendererKey === BM2_ACCOUNTING_EQUATION_EVENT_COMPONENT_KEY &&
    workedExampleSpecSchema.safeParse(blueprint.workedExampleSpec).success &&
    guidedPracticeSpecSchema.safeParse(
      "guidedPracticeSpec" in blueprint ? blueprint.guidedPracticeSpec : undefined,
    ).success &&
    independentPracticeSpecSchema.safeParse(blueprint.independentPracticeSpec).success &&
    lesson?.version.status === "published" &&
    blueprint.metadata.lessonVersion === lesson.version.version &&
    BM2_ACCOUNTING_EQUATION_EVENT_ACTIVITIES.every(
      (expected) =>
        blueprint.metadata.activityIds.some((id) => id === expected.stableActivityId) &&
        lesson.phases.some(
          (phase) =>
            phase.phaseKey ===
              (expected.mode === "worked_example" ? "instruction" : expected.mode) &&
            phase.sections.some(
              (section) =>
                section.sectionType === "activity" &&
                section.content.activityId === expected.stableActivityId &&
                section.content.required === true,
            ),
        ) &&
        lesson.activities.some(
          (activity) =>
            activity.key === expected.stableActivityId &&
            isBm2AccountingEquationEventStoredActivity(expected, activity),
        ),
    )
  );
}
