import { describe, expect, it, vi } from "vitest";
import type { Id } from "@/convex/_generated/dataModel";
import type { MutationCtx } from "@/convex/_generated/server";

vi.mock("@/curriculum/skill-graph/nodes.json", async (importOriginal) => {
  const source = await importOriginal<{ default: { nodes: Array<Record<string, unknown>> } }>();
  return {
    default: {
      ...source.default,
      nodes: source.default.nodes.map((node) =>
        node.id === "math.precalc.skill.1.1.identify-intervals-of-increase-decrease-from-graphs"
          ? { ...node, kind: "skill", reviewStatus: "approved" }
          : node,
      ),
    },
  };
});
vi.mock("@/curriculum/skill-graph/blueprints.json", async (importOriginal) => {
  const source = await importOriginal<{
    default: { blueprints: Array<Record<string, unknown>> };
  }>();
  return {
    default: {
      ...source.default,
      blueprints: source.default.blueprints.map((blueprint) =>
        blueprint.nodeId ===
        "math.precalc.skill.1.1.identify-intervals-of-increase-decrease-from-graphs"
          ? { ...blueprint, reviewStatus: "approved" }
          : blueprint,
      ),
    },
  };
});
import {
  createServerOwnedSubmission,
  createTopic11DailySubmission,
  PRECALCULUS_PILOT_ACTIVITY_ID,
  PRECALCULUS_PILOT_INDEPENDENT_ACTIVITY_ID,
} from "@/convex/activities";
import {
  getPrecalculusPilotKnowledgeStateHandler,
  submit,
  submitPrecalculusLearningEvidenceHandler,
  submitTopic11TeacherSubmission,
} from "@/convex/learningEvidence";
import {
  PRECALCULUS_PILOT_NODE_ID,
  PRECALCULUS_TOPIC_11_SOURCE_ACTIVITY_ID,
} from "@/lib/learning-evidence/precalc-pilot";

import { topic11Db } from "./topic11Db";

const handler = (value: unknown) =>
  Reflect.get(value as object, "_handler") as (context: any, args: any) => Promise<any>;

const SEED_ZERO_ANSWERS = {
  increasingIntervals: "[0,3] U [7,9]",
  decreasingIntervals: "[3,7]",
  constantIntervals: "none",
};
const SEED_TWO_ANSWERS = {
  increasingIntervals: "[0,2]",
  decreasingIntervals: "[4,8]",
  constantIntervals: "[2,4]",
};

function rawSubmission(
  activityId: string,
  mode: "guided_practice" | "independent_practice",
  answers: typeof SEED_ZERO_ANSWERS,
) {
  return {
    contractVersion: "practice.v1",
    activityId,
    mode,
    status: "submitted",
    attemptNumber: 99,
    submittedAt: new Date(1).toISOString(),
    answers,
    parts: Object.entries(answers).map(([partId, rawAnswer]) => ({ partId, rawAnswer })),
  };
}

describe("Topic 1.1 real production flow", () => {
  it("uses the production writers, teacher action, evidence wrapper, and replay-safe SRS effects", async () => {
    vi.spyOn(Date, "now")
      .mockReturnValueOnce(10)
      .mockReturnValueOnce(20)
      .mockReturnValueOnce(30)
      .mockReturnValueOnce(40)
      .mockReturnValue(50);
    const { ctx, rows } = topic11Db();
    const worked = await handler(createTopic11DailySubmission)(ctx, {
      userId: "student",
      activityId: PRECALCULUS_TOPIC_11_SOURCE_ACTIVITY_ID,
      idempotencyKey: "worked-key",
      submissionData: {
        contractVersion: "practice.v1",
        activityId: PRECALCULUS_TOPIC_11_SOURCE_ACTIVITY_ID,
        mode: "worked_example",
        status: "submitted",
        answers: {},
        parts: [],
      },
    });
    expect(rows.learning_evidence).toHaveLength(0);
    const teacherArgs = {
      teacherId: "teacher",
      learnerId: "student",
      classId: "class",
      submissionId: worked.submissionId,
    };
    expect(await handler(submitTopic11TeacherSubmission)(ctx, teacherArgs)).toMatchObject({
      persisted: true,
      delivery: "new",
    });
    expect(await handler(submitTopic11TeacherSubmission)(ctx, teacherArgs)).toMatchObject({
      delivery: "replay",
    });
    expect(rows.learning_evidence.filter((row) => row.origin === "teacher_led")).toHaveLength(1);

    const guided = await handler(createServerOwnedSubmission)(ctx, {
      userId: "student",
      activityId: PRECALCULUS_PILOT_ACTIVITY_ID,
      idempotencyKey: "guided-key",
      submissionData: rawSubmission(
        PRECALCULUS_PILOT_ACTIVITY_ID,
        "guided_practice",
        SEED_ZERO_ANSWERS,
      ),
    });
    expect(guided).toMatchObject({ score: 3, maxScore: 3 });
    expect(
      await handler(submit)(ctx, { learnerId: "student", submissionId: guided.submissionId }),
    ).toMatchObject({ persisted: true, masteryApplied: false, delivery: "new" });
    expect(rows.srs_cards).toHaveLength(0);

    const wrongAnswers = { ...SEED_TWO_ANSWERS, increasingIntervals: "none" };
    const wrongInput = {
      userId: "student",
      activityId: PRECALCULUS_PILOT_INDEPENDENT_ACTIVITY_ID,
      idempotencyKey: "independent-wrong-key",
      submissionData: rawSubmission(
        PRECALCULUS_PILOT_INDEPENDENT_ACTIVITY_ID,
        "independent_practice",
        wrongAnswers,
      ),
    };
    const wrong = await handler(createServerOwnedSubmission)(ctx, wrongInput);
    expect(wrong.score).toBeLessThan(wrong.maxScore);
    const firstEvidence = await handler(submit)(ctx, {
      learnerId: "student",
      submissionId: wrong.submissionId,
    });
    expect(firstEvidence).toMatchObject({
      persisted: true,
      masteryApplied: true,
      delivery: "new",
      decision: { eligible: true },
    });
    expect(
      await handler(submit)(ctx, { learnerId: "student", submissionId: wrong.submissionId }),
    ).toMatchObject({ delivery: "replay" });
    await expect(
      handler(createServerOwnedSubmission)(ctx, {
        ...wrongInput,
        submissionData: rawSubmission(
          PRECALCULUS_PILOT_INDEPENDENT_ACTIVITY_ID,
          "independent_practice",
          SEED_TWO_ANSWERS,
        ),
      }),
    ).rejects.toThrow("idempotency_conflict");
    expect(
      rows.learning_evidence.find((row) => row.submissionId === wrong.submissionId)?.gradedEvidence,
    ).toMatchObject({ isCorrect: false, score: wrong.score, maxScore: 3 });
    expect(rows.srs_cards).toHaveLength(1);
    expect(rows.srs_review_log).toHaveLength(1);
    expect(rows.srs_review_log[0]).toMatchObject({ rating: "Again" });

    const historicalGuided = {
      ...rows.srs_cards[0]!,
      _id: "historical-guided-card",
      problemFamilyId: PRECALCULUS_PILOT_ACTIVITY_ID,
      stability: 30,
      reps: 20,
      lapses: 0,
      lastReview: new Date(49).toISOString(),
    };
    rows.srs_cards.push(historicalGuided);
    const savedGuided = structuredClone(historicalGuided);
    const readKnowledgeState = () =>
      getPrecalculusPilotKnowledgeStateHandler(ctx as never, {
        learnerId: "student" as Id<"profiles">,
        now: 50,
      });
    await expect(readKnowledgeState()).resolves.toMatchObject({ status: "in_progress" });

    const correct = await handler(createServerOwnedSubmission)(ctx, {
      userId: "student",
      activityId: PRECALCULUS_PILOT_INDEPENDENT_ACTIVITY_ID,
      idempotencyKey: "independent-correct-key",
      submissionData: rawSubmission(
        PRECALCULUS_PILOT_INDEPENDENT_ACTIVITY_ID,
        "independent_practice",
        SEED_TWO_ANSWERS,
      ),
    });
    expect(correct).toMatchObject({ score: 3, maxScore: 3, attemptOrdinal: 2 });
    const correctEvidence = await handler(submit)(ctx, {
      learnerId: "student",
      submissionId: correct.submissionId,
    });
    expect(correctEvidence).toMatchObject({
      persisted: true,
      masteryApplied: true,
      delivery: "new",
      decision: { eligible: true },
    });
    expect(
      rows.learning_evidence.find((row) => row.submissionId === correct.submissionId)
        ?.gradedEvidence,
    ).toMatchObject({ isCorrect: true, score: 3, maxScore: 3 });
    expect(rows.srs_cards).toHaveLength(2);
    expect(rows.srs_cards[0]).toMatchObject({
      studentId: "student",
      objectiveId: PRECALCULUS_PILOT_NODE_ID,
      reps: 2,
    });
    expect(rows.srs_review_log).toHaveLength(2);
    await expect(readKnowledgeState()).resolves.toMatchObject({ status: "in_progress" });
    expect(rows.srs_cards[1]).toEqual(savedGuided);
    expect(
      await handler(submit)(ctx, { learnerId: "student", submissionId: correct.submissionId }),
    ).toEqual({ ...correctEvidence, delivery: "replay" });
    expect(rows.srs_cards).toHaveLength(2);
    expect(rows.srs_cards[0]).toMatchObject({ reps: 2 });
    expect(rows.srs_review_log).toHaveLength(2);
  });

  it.each([
    ["node", "draft", "approved"],
    ["blueprint", "approved", "draft"],
  ] as const)(
    "rejects a stored Topic 1.1 submission after %s publication withdrawal without effects",
    async (_withdrawnPart, nodeStatus, blueprintStatus) => {
      const { ctx, rows } = topic11Db();
      const stored = await handler(createServerOwnedSubmission)(ctx, {
        userId: "student",
        activityId: PRECALCULUS_PILOT_INDEPENDENT_ACTIVITY_ID,
        idempotencyKey: "withdrawn-key",
        submissionData: rawSubmission(
          PRECALCULUS_PILOT_INDEPENDENT_ACTIVITY_ID,
          "independent_practice",
          SEED_TWO_ANSWERS,
        ),
      });
      const result = await submitPrecalculusLearningEvidenceHandler(
        ctx as unknown as MutationCtx,
        {
          learnerId: "student" as Id<"profiles">,
          submissionId: stored.submissionId as Id<"activity_submissions">,
        },
        {
          nodes: [{ id: PRECALCULUS_PILOT_NODE_ID, kind: "skill", reviewStatus: nodeStatus }],
          blueprints: [{ nodeId: PRECALCULUS_PILOT_NODE_ID, reviewStatus: blueprintStatus }],
        },
      );
      expect(result).toEqual({ accepted: false, reason: "submission_not_found" });
      expect(rows.learning_evidence).toHaveLength(0);
      expect(rows.learning_evidence_receipts).toHaveLength(0);
      expect(rows.srs_cards).toHaveLength(0);
      expect(rows.srs_review_log).toHaveLength(0);
    },
  );
});
