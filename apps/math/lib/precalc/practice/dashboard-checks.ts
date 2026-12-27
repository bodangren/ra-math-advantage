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

// Only these parts use the earlier method. A suggestion never changes either score.
export const earlierPractice: Partial<
  Record<number, [topic: string, earlier: number, earlierTopic: string, parts: string[]]>
> = {
  760: ["1.5", 753, "1.5", ["lower", "upper"]],
  862: ["1.2", 859, "1.2", ["rate1", "rate2", "rate3", "rate4", "least"]],
  866: ["1.4", 853, "1.1", ["sign"]],
  867: ["1.4", 868, "1.4", ["coefficient"]],
  870: ["1.5", 776, "1.5", ["imaginary", "multiplicity"]],
  872: ["1.5", 753, "1.5", ["lower", "upper"]],
  878: ["1.7", 868, "1.4", ["a", "b", "c"]],
  880: ["1.8", 879, "1.8", ["first", "middle", "last"]],
  883: ["1.10", 818, "1.10", ["denominator"]],
  911: ["3.2", 942, "3.2", ["tangent", "axis"]],
  913: ["3.3", 911, "3.2", ["sine", "cosine", "tangent"]],
  919: ["3.8", 942, "3.2", ["slope", "axes"]],
  926: ["3.15", 860, "1.2", ["rate"]],
  929: ["4.3", 860, "1.2", ["horizontal", "vertical"]],
  940: ["4.13", 939, "4.12", ["column", "image", "reversed"]],
  968: ["4.14", 937, "4.10", ["first", "next"]],
};

// Use the same return destination before sign-in and when opening a lesson or check.
export function practiceOrigin(
  lessonSlug: string,
  exercise?: string | string[],
  row?: string,
  from?: string | string[],
) {
  const topic = lessonSlug.replace(/^([1-4])-([1-9]\d?)-[a-z0-9-]+$/, "$1.$2");
  const pair =
    typeof from === "string" && /^[1-9]\d*$/.test(from) ? earlierPractice[Number(from)] : undefined;
  const source =
    topic === "3.3" && row === "912" && from === "3.13"
      ? from
      : pair && pair[1] === Number(row) && pair[2] === topic
        ? Number(from)
        : undefined;
  const origin =
    !source &&
    typeof exercise === "string" &&
    practiceReturn(topic, exercise, row ? Number(row) : undefined)
      ? exercise
      : undefined;
  const query = source ? "?from=" + source : origin ? "?exercise=" + origin : "";
  return { pair, source, origin, query };
}
