import {
  PRECALCULUS_TOPIC_12_NODE_ID,
  PRECALCULUS_TOPIC_12_GRAPH_AVERAGE_RATE_NODE_ID,
  PRECALCULUS_TOPIC_15_REAL_ZEROS_AND_MULTIPLICITIES_NODE_ID,
  PRECALCULUS_TOPIC_15_LEAST_POLYNOMIAL_DEGREE_NODE_ID,
  PRECALCULUS_PILOT_NODE_ID,
  PRECALCULUS_PHYSICAL_CONTEXT_NODE_ID,
  PRECALCULUS_TOPIC_12_POINTWISE_LEAST_RATE_NODE_ID,
  PRECALCULUS_TOPIC_12_POINTWISE_COMPARISON_NODE_ID,
  PRECALCULUS_TOPIC_12_QUADRATIC_NEGATIVE_RATE_INTERVAL_NODE_ID,
  PRECALCULUS_TOPIC_12_NEGATIVE_RATE_CONTEXT_NODE_ID,
  PRECALCULUS_TOPIC_13_RATE_PATTERN_CLASSIFICATION_NODE_ID,
  PRECALCULUS_TOPIC_13_CONCAVITY_NODE_ID,
  PRECALCULUS_TOPIC_14_POLYNOMIAL_DEGREE_LEADING_COEFFICIENT_NODE_ID,
  PRECALCULUS_TOPIC_14_POLYNOMIAL_END_BEHAVIOR_NODE_ID,
  PRECALCULUS_TOPIC_14_POLYNOMIAL_EXTREMA_NODE_ID,
  PRECALCULUS_TOPIC_14_RATE_SIGN_AND_TREND_NODE_ID,
  PRECALCULUS_TOPIC_15_POLYNOMIAL_INEQUALITY_NODE_ID,
  PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_NODE_ID,
} from "../learning-evidence/precalc-pilot";

// Skill, maximum score, earlier topic and zero-based check index.
// The optional last item opens a separate problem for the prerequisite in that topic.
export const dashboardChecks = [
  [PRECALCULUS_TOPIC_12_NODE_ID, 1, "1.2", 0],
  [PRECALCULUS_TOPIC_12_GRAPH_AVERAGE_RATE_NODE_ID, 1, "1.2", 0],
  [PRECALCULUS_TOPIC_15_REAL_ZEROS_AND_MULTIPLICITIES_NODE_ID, 2, "1.5", 0],
  [
    PRECALCULUS_TOPIC_15_LEAST_POLYNOMIAL_DEGREE_NODE_ID,
    1,
    "1.5",
    1,
    { row: 776, title: "Check conjugate zeros and multiplicity" },
  ],
  [PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_NODE_ID, 12, "1.4", 1],
  [PRECALCULUS_PILOT_NODE_ID, 3, "1.1", 0],
  [PRECALCULUS_PHYSICAL_CONTEXT_NODE_ID, 1, "1.1", 1],
  [
    PRECALCULUS_TOPIC_12_POINTWISE_LEAST_RATE_NODE_ID,
    1,
    "1.2",
    5,
    { row: 859, title: "Compare three signed rates" },
  ],
  [PRECALCULUS_TOPIC_12_POINTWISE_COMPARISON_NODE_ID, 1, "1.2", 2],
  [PRECALCULUS_TOPIC_12_QUADRATIC_NEGATIVE_RATE_INTERVAL_NODE_ID, 1, "1.2", 3],
  [PRECALCULUS_TOPIC_12_NEGATIVE_RATE_CONTEXT_NODE_ID, 1, "1.2", 4],
  [PRECALCULUS_TOPIC_13_RATE_PATTERN_CLASSIFICATION_NODE_ID, 3, "1.3", 0],
  [PRECALCULUS_TOPIC_13_CONCAVITY_NODE_ID, 1, "1.3", 1],
  [PRECALCULUS_TOPIC_14_POLYNOMIAL_DEGREE_LEADING_COEFFICIENT_NODE_ID, 6, "1.4", 0],
  [
    PRECALCULUS_TOPIC_14_POLYNOMIAL_END_BEHAVIOR_NODE_ID,
    2,
    "1.4",
    1,
    { row: 868, title: "Find the degree and leading coefficient" },
  ],
  [PRECALCULUS_TOPIC_14_POLYNOMIAL_EXTREMA_NODE_ID, 3, "1.4", 2],
  [PRECALCULUS_TOPIC_14_RATE_SIGN_AND_TREND_NODE_ID, 2, "1.4", 4],
  [PRECALCULUS_TOPIC_15_POLYNOMIAL_INEQUALITY_NODE_ID, 3, "1.5", 2],
] as const;

// Use the known exercise and its own topic. The earlier check may be in another topic.
export function practiceReturn(topic: string, exercise?: string | string[], row?: number) {
  if (typeof exercise !== "string") return;
  const route = dashboardChecks.find(
    ([node]) =>
      exercise === node + "-guided_practice" || exercise === node + "-independent_practice",
  );
  if (!route || topic !== route[2] || (row !== undefined && row !== route[4]?.row)) return;
  const sourceTopic = route[0].split(".").slice(3, 5).join(".");
  return { index: route[3], href: `/student/precalc/lesson/${sourceTopic}#${exercise}` };
}
