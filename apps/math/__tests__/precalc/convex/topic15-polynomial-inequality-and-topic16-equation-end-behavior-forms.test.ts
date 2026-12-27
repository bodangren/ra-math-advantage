import { describe, expect, it, vi } from "vitest";
import {
  generateTopic15PolynomialInequalityOutput,
  generateTopic16EquationEndBehaviorOutput,
} from "@math-platform/math-content/knowledge-space";
import type { MutationCtx } from "@/convex/_generated/server";
import type { Id } from "@/convex/_generated/dataModel";
import * as activities from "@/convex/precalc/activities";
import { submitRoutedEvidenceHandler } from "@/convex/precalc/selectedLearningEvidence";
import {
  PRECALCULUS_TOPIC_15_POLYNOMIAL_INEQUALITY_NODE_ID,
  PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_NODE_ID,
} from "@/lib/precalc/learning-evidence/precalc-pilot";

// Simulate a published original question. Its approval cannot give credit for a new form.
vi.mock(
  "@/curriculum/precalc/skill-graph/projection/practice-v1-activity-map.json",
  async (importOriginal) => {
    const { default: map } = await importOriginal<{
      default: typeof import("@/curriculum/precalc/skill-graph/projection/practice-v1-activity-map.json");
    }>();
    return {
      default: {
        ...map,
        activities: map.activities.map((row) =>
          row.mode === "independent_practice" ? { ...row, srsEligible: true } : row,
        ),
      },
    };
  },
);

const learnerId = "profiles:student" as Id<"profiles">;
const mode = "independent_practice";
const questions = [
  {
    nodeId: PRECALCULUS_TOPIC_15_POLYNOMIAL_INEQUALITY_NODE_ID,
    componentKey: activities.PRECALCULUS_TOPIC_15_POLYNOMIAL_INEQUALITY_COMPONENT_KEY,
    gradingConfig: activities.PRECALCULUS_TOPIC_15_POLYNOMIAL_INEQUALITY_INDEPENDENT_GRADING_CONFIG,
    writer: activities.createTopic15PolynomialInequalitySubmission,
    answers: generateTopic15PolynomialInequalityOutput(6).expectedAnswer,
    max: 3,
  },
  {
    nodeId: PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_NODE_ID,
    componentKey: activities.PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_COMPONENT_KEY,
    gradingConfig:
      activities.PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_INDEPENDENT_GRADING_CONFIG,
    writer: activities.createTopic16EquationEndBehaviorSubmission,
    answers: generateTopic16EquationEndBehaviorOutput(3).expectedAnswer,
    max: 12,
  },
];

type Row = Record<string, unknown>;
function setup({
  nodeId,
  componentKey,
  gradingConfig,
  writer,
  answers,
}: (typeof questions)[number]) {
  const activityId = nodeId + ".independent_practice";
  const rows: Record<string, Row[]> = {
    activities: [
      {
        _id: "activities:original",
        stableActivityId: activityId,
        componentKey,
        props: { presentationMode: mode },
        gradingConfig,
        approval: { status: "approved" },
      },
    ],
    activity_submissions: [],
    learning_evidence: [
      {
        _id: "learning_evidence:teacher",
        learnerId,
        nodeId,
        activityId: nodeId + ".worked_example",
        origin: "teacher_led",
        mode: "teaching",
        occurredAt: 1,
        attemptOrdinal: 1,
        idempotencyKey: "teacher-confirmed",
      },
    ],
    learning_evidence_receipts: [],
  };
  const db = {
    get: async (table: string, id: string) => rows[table].find((row) => row._id === id) ?? null,
    query: (table: string) => ({
      withIndex: (_name: string, configure: (query: unknown) => unknown) => {
        let matches = rows[table];
        const query = {
          eq(key: string, value: unknown) {
            matches = matches.filter((row) => row[key] === value);
            return query;
          },
          lte(key: string, value: number) {
            matches = matches.filter((row) => Number(row[key]) <= value);
            return query;
          },
        };
        configure(query);
        const first = async () => matches[0] ?? null;
        return { unique: first, order: () => ({ first }) };
      },
    }),
    insert: async (table: string, data: Row) => {
      const id = table + ":" + rows[table].length;
      rows[table].push({ _id: id, ...data });
      return id;
    },
  };
  const ctx = { db } as unknown as MutationCtx;
  const write = Reflect.get(writer, "_handler") as (
    ctx: MutationCtx,
    args: Row,
  ) => Promise<{ submissionId: Id<"activity_submissions">; score: number }>;
  const create = (alternate = true) =>
    write(ctx, {
      userId: learnerId,
      activityId,
      idempotencyKey: "same-create-key",
      ...(alternate ? { alternate: true } : {}),
      submissionData: {
        contractVersion: "practice.v1",
        mode,
        status: "submitted",
        attemptNumber: 20,
        submittedAt: "2026-08-30T00:00:00.000Z",
        activityId,
        answers,
        parts: Object.entries(answers).map(([partId, rawAnswer]) => ({ partId, rawAnswer })),
      },
    });
  return {
    rows,
    create,
    deliver: (submissionId: Id<"activity_submissions">) =>
      submitRoutedEvidenceHandler(ctx, { learnerId, submissionId }),
  };
}

describe.each(questions)("Independent Form B $nodeId", (question) => {
  it("grades and replays Form B, and rejects the same key for the original", async () => {
    const { rows, create } = setup(question);
    const result = await create();
    expect(result).toMatchObject({
      score: question.max,
      maxScore: question.max,
      attemptOrdinal: 1,
    });
    expect(rows.activity_submissions[0]).toMatchObject({ alternate: true });
    await expect(create()).resolves.toEqual(result);
    await expect(create(false)).rejects.toThrow("idempotency_conflict");
    expect(rows.activity_submissions).toHaveLength(1);
  });

  it("regrades Form B without inheriting mastery from the original form", async () => {
    const { rows, create, deliver } = setup(question);
    const { submissionId } = await create();
    const result = await deliver(submissionId);
    expect(result).toMatchObject({
      persisted: true,
      delivery: "new",
      masteryApplied: false,
      kstApplied: false,
      decision: {
        reason: "ungraded_evidence",
        exposureState: "introduced",
        eligible: false,
        masteryBearing: false,
      },
    });
    await expect(deliver(submissionId)).resolves.toEqual({ ...result, delivery: "replay" });
    expect(rows.learning_evidence).toHaveLength(2);
    expect(rows.learning_evidence[1]?.gradedEvidence).toBeUndefined();
    expect(rows.learning_evidence_receipts).toHaveLength(1);
  });

  it("rejects the alternate score when the stored form is missing", async () => {
    const { rows, create, deliver } = setup(question);
    const { submissionId } = await create();
    delete rows.activity_submissions[0]!.alternate;
    await expect(deliver(submissionId)).resolves.toEqual({
      accepted: false,
      reason: "submission_not_found",
    });
    expect(rows.learning_evidence).toHaveLength(1);
    expect(rows.learning_evidence_receipts).toHaveLength(0);
  });

  it("rejects a changed grade before any evidence write", async () => {
    const { rows, create, deliver } = setup(question);
    const { submissionId } = await create();
    rows.activity_submissions[0]!.score = question.max - 1;
    await expect(deliver(submissionId)).resolves.toEqual({
      accepted: false,
      reason: "submission_not_found",
    });
    expect(rows.learning_evidence).toHaveLength(1);
    expect(rows.learning_evidence_receipts).toHaveLength(0);
  });
});
