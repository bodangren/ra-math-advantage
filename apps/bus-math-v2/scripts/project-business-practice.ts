/** Rebuild the Business Math review documents from the published lesson activities. */
import { writeFileSync } from "node:fs";
import {
  BM2_ACCOUNTING_EQUATION_EVENT_NODE_ID,
  type AccountingEquationEventCase,
} from "../lib/practice/drafts/accounting-equation-event";
import { nodes } from "../curriculum/skill-graph/nodes.json";
import {
  buildPublishedCurriculumManifest,
  type PublishedPhaseKey,
} from "../lib/curriculum/published-manifest";

const { lessons } = buildPublishedCurriculumManifest();
const activities: Record<string, unknown>[] = [];
const blueprints = nodes.map((node) => {
  const lesson = lessons.find((l) => l.slug === node.metadata.lessonSlug)!;
  const phase = (key: PublishedPhaseKey) => lesson.phases.find((p) => p.phaseKey === key)!;
  const text = (key: PublishedPhaseKey) =>
    phase(key)
      .sections.map((s) => s.content.markdown ?? s.content.content)
      .filter(Boolean)
      .join("\n\n");
  const activity = (key: PublishedPhaseKey) =>
    lesson.activities.find(
      (a) =>
        a.key === phase(key).sections.find((s) => s.sectionType === "activity")?.content.activityId,
    )!;
  const alignmentNodeIds = node.metadata.standardCodes;
  const activityIds: string[] = [];
  const base = {
    nodeId: node.id,
    sourceNodeIds: [],
    alignmentNodeIds,
    rendererKey: lesson.activities[0].componentKey,
    rendererModeMap: {},
    reviewStatus: node.reviewStatus,
    metadata: {
      course: "bm2",
      lessonSlug: lesson.slug,
      activityIds,
      lessonVersion: lesson.version.version,
    },
  };
  // Project stages and assessments are not individual skill evidence.
  if (node.kind !== "skill") return { ...base, rendererKey: "spreadsheet-evaluator" };
  const explanation = text("instruction");
  const model = phase("instruction").sections.find((s) => s.content.variant === "example");
  const workedExampleSpec = {
    prompt: node.title,
    givens: [lesson.description],
    target: { objective: lesson.learningObjectives[0] },
    steps: [{ description: model ? String(model.content.content) : explanation }],
    explanation,
  };
  const event = node.id === BM2_ACCOUNTING_EQUATION_EVENT_NODE_ID;
  const modes = event
    ? (["worked_example", "guided_practice", "independent_practice"] as const)
    : (["guided_practice", "independent_practice", "assessment"] as const);
  for (const mode of modes) {
    const item = activity(mode === "worked_example" ? "instruction" : mode);
    activityIds.push(item.key);
    activities.push({
      stableActivityId: item.key,
      nodeId: node.id,
      sourceNodeIds: [],
      alignmentNodeIds,
      rendererKey: item.componentKey,
      mode,
      props: item.props,
      gradingConfig: item.gradingConfig ?? {},
      srsEligible: false,
    });
  }
  const guided = activity("guided_practice");
  const independent = activity("independent_practice");
  if (event) {
    const worked = activity("instruction");
    const [loan] = worked.props.cases as AccountingEquationEventCase[];
    const purchases = guided.props.cases as AccountingEquationEventCase[];
    const cases = independent.props.cases as AccountingEquationEventCase[];
    return {
      ...base,
      rendererKey: independent.componentKey,
      rendererModeMap: {
        workedExample: worked.componentKey,
        guidedPractice: guided.componentKey,
        independentPractice: independent.componentKey,
      },
      workedExampleSpec: {
        ...workedExampleSpec,
        givens: [loan.eventNarrative],
        steps: [...workedExampleSpec.steps, { description: loan.workedSolution!.equation }],
        rendererProps: { activityId: worked.key },
      },
      guidedPracticeSpec: {
        scaffoldedPrompt: text("guided_practice"),
        stepPrompts: purchases.map((item) => item.eventNarrative),
        hints: purchases.flatMap((item) => item.guidedHints!),
        checksPerStep: purchases.map((item) => ({ check: item.id + ".equation_difference" })),
        revealPolicy: "one_at_a_time",
        rendererProps: { activityId: guided.key },
      },
      independentPracticeSpec: {
        variantParameters: {},
        answerSchema: {
          activityId: independent.key,
          teacherReview: true,
          manualPartId: "explanation",
        },
        gradingRules: cases.flatMap((item) => [
          ...["account_categories", "account_effects", "account_amounts"].map((part) => ({
            partId: item.id + "." + part,
            ruleType: "custom",
            maxScore: item.accountRows.length,
          })),
          ...["ending_assets", "ending_liabilities", "ending_equity", "equation_difference"].map(
            (part) => ({
              partId: item.id + "." + part,
              ruleType: "exact_match",
              maxScore: 1,
            }),
          ),
        ]),
        replayPolicy: "any_seed",
        rendererProps: { activityId: independent.key },
      },
    };
  }
  const questions = guided.props.questions as { text: string }[] | undefined;
  const items = independent.props.items as { id: string }[] | undefined;
  const rubric = independent.props.rubric as
    | { id: string; points: number; description: string; cells: string[] }[]
    | undefined;
  const rules =
    rubric?.map((rule) => ({ partId: rule.id, ruleType: "custom", maxScore: rule.points })) ??
    items!.map((item) => ({ partId: item.id, ruleType: "exact_match", maxScore: 1 }));
  return {
    ...base,
    rendererKey: independent.componentKey,
    rendererModeMap: {
      guidedPractice: guided.componentKey,
      independentPractice: independent.componentKey,
      assessment: activity("assessment").componentKey,
    },
    workedExampleSpec,
    guidedPracticeSpec: {
      scaffoldedPrompt: text("guided_practice"),
      stepPrompts: questions?.map((q) => q.text) ?? [
        String(guided.props.description ?? guided.displayName),
      ],
      hints: [String(model?.content.content ?? lesson.learningObjectives[0])],
      checksPerStep: [{ check: guided.displayName }],
      revealPolicy: "after_attempt",
      rendererProps: { activityId: guided.key },
    },
    independentPracticeSpec: {
      variantParameters: {},
      answerSchema: {
        activityId: independent.key,
        teacherReview: !!rubric,
        ...(rubric && { criteria: rubric.map(({ id, cells }) => ({ id, cells })) }),
      },
      gradingRules: rules,
      replayPolicy: "any_seed",
      rendererProps: { activityId: independent.key },
    },
  };
});

for (const [name, document] of [
  ["blueprints", { blueprints }],
  ["projection/practice-v1-activity-map", { activities }],
] as const) {
  const json = JSON.stringify(document, null, 2).replace(
    /[^\x00-\x7f]/g,
    (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"),
  );
  writeFileSync("curriculum/skill-graph/" + name + ".json", json + "\n");
}
