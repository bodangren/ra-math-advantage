import { v } from "convex/values";
import type { Doc } from "../_generated/dataModel";

// Worked examples permit no grade fields. Earlier records predate the course index.
export function hasTopic16WorkedFields(row: Doc<"activity_submissions">) {
  if (Object.hasOwn(row, "courseKey") && row.courseKey !== "precalc") return false;
  if (Object.hasOwn(row, "_creationTime") && !Number.isFinite(row._creationTime)) return false;
  return (
    Object.keys(row)
      .filter((field) => field !== "_creationTime" && field !== "courseKey")
      .sort()
      .join("|") ===
    "_id|activityId|attemptOrdinal|createIdempotencyKey|createdAt|stableActivityId|submissionData|submittedAt|updatedAt|userId"
  );
}

// Activity-specific grading also verifies the generated question and exact answer fields.
export const precalcProps = v.union(
  v.object({
    nodeId: v.string(),
    row: v.optional(v.number()),
    mode: v.string(),
    source: v.optional(v.string()),
  }),
  v.object({
    prompt: v.string(),
    presentationMode: v.union(
      v.literal("worked_example"),
      v.literal("guided_practice"),
      v.literal("independent_practice"),
    ),
    contextDescription: v.optional(v.string()),
    xLabel: v.optional(v.string()),
    yLabel: v.optional(v.string()),
    containerProfile: v.optional(v.string()),
    options: v.optional(v.array(v.record(v.string(), v.any()))),
    correctOptionId: v.optional(v.string()),
    steps: v.optional(v.array(v.string())),
    finalAnswer: v.optional(v.string()),
    guidedSteps: v.optional(v.array(v.string())),
    fieldHelp: v.optional(
      v.union(
        v.string(),
        v.record(v.string(), v.union(v.number(), v.string(), v.boolean(), v.array(v.string()))),
      ),
    ),
    inputLabel: v.optional(v.string()),
    outputLabel: v.optional(v.string()),
    rows: v.optional(v.array(v.record(v.string(), v.any()))),
    domain: v.optional(v.array(v.number())),
    range: v.optional(v.array(v.number())),
    graphPoints: v.optional(v.array(v.record(v.string(), v.any()))),
    functionName: v.optional(v.string()),
    constantTerm: v.optional(v.number()),
    linearCoefficient: v.optional(v.number()),
    quadraticCoefficient: v.optional(v.number()),
    labeledPoints: v.optional(v.array(v.record(v.string(), v.any()))),
    orderedPointIds: v.optional(v.array(v.string())),
    cases: v.optional(v.array(v.record(v.string(), v.any()))),
    correctClassifications: v.optional(
      v.record(v.string(), v.union(v.number(), v.string(), v.boolean(), v.array(v.string()))),
    ),
    xValues: v.optional(v.array(v.number())),
    yValues: v.optional(v.array(v.number())),
    correctClassification: v.optional(v.string()),
    items: v.optional(v.array(v.record(v.string(), v.any()))),
    correctAnswers: v.optional(v.record(v.string(), v.any())),
    coefficients: v.optional(v.array(v.number())),
    points: v.optional(v.array(v.record(v.string(), v.any()))),
    interval: v.optional(v.array(v.number())),
    leadingTerm: v.optional(
      v.record(v.string(), v.union(v.number(), v.string(), v.boolean(), v.array(v.string()))),
    ),
    givenNonrealZero: v.optional(v.string()),
    realZeroCount: v.optional(v.number()),
    correctAnswer: v.optional(v.number()),
    expression: v.optional(v.string()),
    operator: v.optional(v.string()),
    distinctRootCount: v.optional(v.number()),
  }),
);
export const precalcGrading = v.union(
  v.object({ generatorKey: v.string(), variantSeed: v.optional(v.number()) }),
  v.object({ variantSeed: v.number() }),
);
