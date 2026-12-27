import { describe, expect, it, vi } from "vitest";

import { confirmTopic11, topic11Db } from "./topic11Db";

const catalogs = vi.hoisted(() => ({
  nodes: {
    nodes: [
      {
        id: "math.precalc.skill.1.1.identify-intervals-of-increase-decrease-from-graphs",
        kind: "skill",
        reviewStatus: "approved",
      },
    ],
  },
}));
vi.mock("@/curriculum/precalc/skill-graph/nodes.json", () => ({
  default: catalogs.nodes,
}));
vi.mock("@/curriculum/precalc/skill-graph/blueprints.json", async (importOriginal) => {
  const { default: source } = await importOriginal<{
    default: { blueprints: Array<Record<string, unknown>> };
  }>();
  const blueprint = source.blueprints.find((row) => row.nodeId === catalogs.nodes.nodes[0].id)!;
  return { default: { blueprints: [{ ...blueprint, reviewStatus: "approved" }] } };
});
// Model published practice for the positive routing cases. The real map remains in draft.
vi.mock(
  "@/curriculum/precalc/skill-graph/projection/practice-v1-activity-map.json",
  async (importOriginal) => {
    const { default: source } = await importOriginal<{
      default: typeof import("@/curriculum/precalc/skill-graph/projection/practice-v1-activity-map.json");
    }>();
    return {
      default: {
        ...source,
        activities: source.activities.map((row) =>
          row.stableActivityId ===
          "math.precalc.skill.1.2.compare-rates-of-change-across-intervals.guided_practice"
            ? { ...row, srsEligible: true }
            : row,
        ),
      },
    };
  },
);

import {
  PRECALCULUS_TOPIC_12_GUIDED_ACTIVITY_ID,
  PRECALCULUS_TOPIC_12_NODE_ID,
} from "@/lib/precalc/learning-evidence/precalc-pilot";

const NODE = "math.precalc.skill.1.1.identify-intervals-of-increase-decrease-from-graphs";
const GUIDED = `${NODE}.guided_practice`;
const INDEPENDENT = `${NODE}.independent_practice`;
async function readyDb() {
  const db = topic11Db();
  await confirmTopic11(db);
  return db;
}

function envelope(activityId = GUIDED, mode = "guided_practice") {
  return {
    contractVersion: "practice.v1",
    activityId,
    mode,
    status: "submitted",
    attemptNumber: 99,
    submittedAt: "2020-01-01T00:00:00.000Z",
    answers: {
      increasingIntervals: "[0,3]U[7,9]",
      decreasingIntervals: "[3,7]",
      constantIntervals: "none",
    },
    parts: [
      { partId: "increasingIntervals", rawAnswer: "[0,3]U[7,9]", hintsUsed: 1 },
      { partId: "decreasingIntervals", rawAnswer: "[3,7]" },
      { partId: "constantIntervals", rawAnswer: "none" },
    ],
  };
}

async function readSaved(h: ReturnType<typeof topic11Db>) {
  const { getSavedTopic11Practice } = await import("@/convex/precalc/activities");
  return (getSavedTopic11Practice as any)._handler(h.ctx, { learnerId: "student" });
}

async function handler() {
  const activitiesModule = await import("@/convex/precalc/activities");
  return (activitiesModule.createServerOwnedSubmission as any)._handler as (
    ctx: any,
    args: any,
  ) => Promise<any>;
}

async function evidenceHandler() {
  const loadedModule = await import("@/convex/precalc/selectedLearningEvidence");
  return loadedModule.submitRoutedEvidenceHandler;
}

async function createStored(
  h: ReturnType<typeof topic11Db>,
  activityId: string,
  body: any,
  key: string,
) {
  return (await handler())(h.ctx as any, {
    userId: "student",
    activityId,
    submissionData: body,
    idempotencyKey: key,
  });
}

describe("selected Topic 1.1 writer to actual evidence stores", () => {
  it("returns the validated learner sequence and saved practice with Topic 1.1", async () => {
    const h = topic11Db();
    const { getLesson } = await import("@/convex/precalc/course");
    const lesson = () =>
      Reflect.get(getLesson, "_handler")(h.ctx, { learnerId: "student", unit: 1, topic: 1 });
    expect((await lesson()).topic11.deliveryState).toBe("needs_acknowledgement");
    await confirmTopic11(h);
    const { getApprovedTopic11WorkedSourceHandler, getApprovedPrecalculusPilotHandler } =
      await import("@/convex/precalc/activities");
    expect((await lesson()).topic11).toEqual({
      workedSource: await getApprovedTopic11WorkedSourceHandler(h.ctx as never),
      deliveryState: "ready_for_practice",
      approvedPilot: await getApprovedPrecalculusPilotHandler(h.ctx as never),
      savedPractice: await readSaved(h),
    });
    await createStored(h, GUIDED, envelope(), "guided");
    const saved = (await lesson()).topic11.savedPractice;
    expect(saved).toEqual(await readSaved(h));
    expect(saved.guidedPractice).toMatchObject({ mode: "guided_practice", score: 3 });
    expect(saved.guidedPractice).not.toHaveProperty("answers");
    h.rows.auth_credentials.find((row) => row.profileId === "student")!.isActive = false;
    await expect(lesson()).rejects.toThrow("Inactive student identity");
  });
  it("reads only the latest score for this learner after approval changes without writes", async () => {
    const h = await readyDb();
    await createStored(h, GUIDED, envelope(), "first");
    const latest = await createStored(h, GUIDED, envelope(), "second");
    h.rows.activities.find((row) => row.stableActivityId === GUIDED)!.approval = {
      status: "draft",
    };
    h.rows.activity_submissions.push({
      ...h.rows.activity_submissions[2],
      _id: "other",
      userId: "profiles:other",
      attemptOrdinal: 3,
    });
    const before = structuredClone(h.rows);
    expect(await readSaved(h)).toEqual({
      guidedPractice: {
        mode: "guided_practice",
        submissionId: latest.submissionId,
        attemptOrdinal: 2,
        submittedAt: h.rows.activity_submissions[2].submittedAt,
        score: latest.score,
        maxScore: latest.maxScore,
        feedback: latest.feedback,
        deliveryState: "delivery_unavailable",
      },
      independentPractice: null,
    });
    expect(h.rows).toEqual(before);
    h.rows.auth_credentials.find((row) => row.profileId === "student")!.isActive = false;
    await expect(readSaved(h)).rejects.toThrow("Inactive student identity");
  });

  it("requires a published source before offering to deliver a saved score", async () => {
    const h = await readyDb();
    const saved = await createStored(h, GUIDED, envelope(), "publication");
    expect((await readSaved(h)).guidedPractice.deliveryState).toBe("needs_delivery");
    const node = catalogs.nodes.nodes[0];
    const original = node.reviewStatus;
    try {
      node.reviewStatus = "draft";
      expect((await readSaved(h)).guidedPractice).toMatchObject({
        score: saved.score,
        submissionId: saved.submissionId,
        deliveryState: "delivery_unavailable",
      });
    } finally {
      node.reviewStatus = original;
    }
    expect((await readSaved(h)).guidedPractice.deliveryState).toBe("needs_delivery");
    expect(h.rows.learning_evidence_receipts).toHaveLength(0);
  });

  it.each([
    { score: 0 },
    { maxScore: 4 },
    { feedback: "Altered" },
    { gradedAt: NaN },
    { createdAt: 0 },
    { updatedAt: Infinity },
    { updatedAt: 0 },
    { stableActivityId: INDEPENDENT },
  ])("hides a damaged stored result %o", async (damage) => {
    const h = await readyDb();
    await createStored(h, GUIDED, envelope(), "damaged");
    Object.assign(h.rows.activity_submissions[1], damage);
    expect((await readSaved(h)).guidedPractice).toBeNull();
  });

  it("does not display scores from inconsistent parts or a different activity", async () => {
    const h = await readyDb();
    await createStored(h, GUIDED, envelope(), "damaged");
    const part = h.rows.activity_submissions[1].submissionData.parts[0];
    part.isCorrect = !part.isCorrect;
    expect((await readSaved(h)).guidedPractice).toBeNull();
    part.isCorrect = !part.isCorrect;
    h.rows.activities.find((row) => row.stableActivityId === GUIDED)!.gradingConfig = {
      variantSeed: 2,
    };
    expect((await readSaved(h)).guidedPractice).toBeNull();
  });

  it("stores Guided participation without an SRS row", async () => {
    const h = await readyDb();
    const created = await createStored(h, GUIDED, envelope(), "guided-flow");
    await expect(
      (await evidenceHandler())(h.ctx as any, {
        learnerId: "student" as any,
        submissionId: created.submissionId,
      }),
    ).resolves.toMatchObject({
      persisted: true,
      masteryApplied: false,
      decision: { reason: "ungraded_evidence" },
    });
    expect(h.rows.learning_evidence.at(-1)).not.toHaveProperty("gradedEvidence");
    expect(h.rows.srs_cards).toHaveLength(0);
    expect(h.rows.learning_evidence_receipts).toHaveLength(1);
    expect((await readSaved(h)).guidedPractice.deliveryState).toBe("delivered");
    h.rows.activities.find((row) => row.stableActivityId === GUIDED)!.approval = {
      status: "draft",
    };
    expect((await readSaved(h)).guidedPractice.deliveryState).toBe("delivered");
    const receipt = h.rows.learning_evidence_receipts[0];
    receipt.decision.extra = "unexpected";
    expect((await readSaved(h)).guidedPractice.deliveryState).toBe("invalid_receipt");
    delete receipt.decision.extra;
    h.rows.learning_evidence_receipts[0].masteryApplied = true;
    expect((await readSaved(h)).guidedPractice.deliveryState).toBe("invalid_receipt");
  });

  it("regrades and restores Form B without applying the approval of the first problem", async () => {
    const h = await readyDb();
    const generated = (
      await import("@/lib/precalc/practice/topic11-interval-graph")
    ).generateTopic11IntervalGraph(4);
    const answer = (value: readonly (readonly [number, number])[]) =>
      value.length ? value.map(([a, b]) => `[${a},${b}]`).join("U") : "none";
    const body = envelope(INDEPENDENT, "independent_practice");
    body.answers = {
      increasingIntervals: answer(generated.increasingIntervals),
      decreasingIntervals: answer(generated.decreasingIntervals),
      constantIntervals: answer(generated.constantIntervals),
    };
    body.parts = Object.entries(body.answers).map(([partId, rawAnswer]) => ({
      partId,
      rawAnswer,
      hintsUsed: 1,
    }));
    const create = await handler();
    const args = {
      userId: "student",
      activityId: INDEPENDENT,
      submissionData: body,
      idempotencyKey: "form-b",
    };
    const created = await create(h.ctx, { ...args, alternate: true });
    expect(created.score).toBe(3);
    expect(h.rows.activity_submissions[1].alternate).toBe(true);
    await expect(create(h.ctx, { ...args, alternate: true })).resolves.toEqual(created);
    await expect(create(h.ctx, args)).rejects.toThrow("idempotency_conflict");
    const consume = await evidenceHandler();
    const input = { learnerId: "student" as any, submissionId: created.submissionId };
    const receipt = await consume(h.ctx as any, input);
    expect(receipt).toMatchObject({
      persisted: true,
      masteryApplied: false,
      decision: { reason: "ungraded_evidence", masteryBearing: false },
    });
    await expect(consume(h.ctx as any, input)).resolves.toEqual({ ...receipt, delivery: "replay" });
    expect((await readSaved(h)).independentPractice).toMatchObject({
      alternate: true,
      score: 3,
      deliveryState: "delivered",
    });
    expect(h.rows.srs_cards).toHaveLength(0);
    expect(h.rows.srs_review_log).toHaveLength(0);
    delete h.rows.activity_submissions[1].alternate;
    expect((await readSaved(h)).independentPractice).toBeNull();
  });

  it("creates one Independent SRS effect and replays its receipt", async () => {
    const h = await readyDb();
    const generated = (
      await import("@/lib/precalc/practice/topic11-interval-graph")
    ).generateTopic11IntervalGraph(2);
    const answer = (value: readonly (readonly [number, number])[]) =>
      value.length ? value.map(([a, b]) => `[${a},${b}]`).join("U") : "none";
    const body = envelope(INDEPENDENT, "independent_practice");
    body.answers = {
      increasingIntervals: answer(generated.increasingIntervals),
      decreasingIntervals: answer(generated.decreasingIntervals),
      constantIntervals: answer(generated.constantIntervals),
    };
    body.parts = Object.entries(body.answers).map(([partId, rawAnswer]) => ({
      partId,
      rawAnswer,
      hintsUsed: 1,
    }));
    const created = await createStored(h, INDEPENDENT, body, "independent-flow");
    const consume = await evidenceHandler();
    const first = await consume(h.ctx as any, {
      learnerId: "student" as any,
      submissionId: created.submissionId,
    });
    expect(first).toMatchObject({ persisted: true, masteryApplied: true, delivery: "new" });
    expect((await readSaved(h)).independentPractice).toMatchObject({
      submissionId: created.submissionId,
      deliveryState: "delivered",
      mode: "independent_practice",
    });
    const effectCounts = {
      evidence: h.rows.learning_evidence.length,
      receipts: h.rows.learning_evidence_receipts.length,
      cards: h.rows.srs_cards.length,
      reviews: h.rows.srs_review_log.length,
    };
    await expect(
      consume(h.ctx as any, {
        learnerId: "student" as any,
        submissionId: created.submissionId,
      }),
    ).resolves.toEqual({ ...first, delivery: "replay" });
    expect({
      evidence: h.rows.learning_evidence.length,
      receipts: h.rows.learning_evidence_receipts.length,
      cards: h.rows.srs_cards.length,
      reviews: h.rows.srs_review_log.length,
    }).toEqual(effectCounts);
    expect(h.rows.srs_review_log[0]).toMatchObject({
      rating: "Hard",
      evidence: {
        baseRating: "Hard",
      },
    });
  });

  it("withholds evidence if teacher confirmation is missing after the score was saved", async () => {
    const h = await readyDb();
    const body = envelope(INDEPENDENT, "independent_practice");
    body.answers = {
      increasingIntervals: "[0,2]",
      decreasingIntervals: "[4,8]",
      constantIntervals: "[2,4]",
    };
    body.parts = Object.entries(body.answers).map(([partId, rawAnswer]) => ({ partId, rawAnswer }));
    const created = await createStored(h, INDEPENDENT, body, "awaiting-flow");
    h.rows.learning_evidence.length = 0;
    await expect(
      (await evidenceHandler())(h.ctx as any, {
        learnerId: "student" as any,
        submissionId: created.submissionId,
      }),
    ).resolves.toMatchObject({
      persisted: false,
      decision: { reason: "awaiting_teacher_exposure" },
    });
    expect(h.rows.learning_evidence).toHaveLength(0);
    expect(h.rows.learning_evidence_receipts).toHaveLength(0);
    expect(h.rows.srs_cards).toHaveLength(0);
  });

  it("does not use a legacy student Worked save to unlock an Independent review", async () => {
    const h = await readyDb();
    const body = envelope(INDEPENDENT, "independent_practice");
    body.answers = {
      increasingIntervals: "[0,2]",
      decreasingIntervals: "[4,8]",
      constantIntervals: "[2,4]",
    };
    body.parts = Object.entries(body.answers).map(([partId, rawAnswer]) => ({ partId, rawAnswer }));
    const created = await createStored(h, INDEPENDENT, body, "awaiting-flow");
    h.rows.learning_evidence[0].mode = "worked_example";
    await expect(
      (await evidenceHandler())(h.ctx as any, {
        learnerId: "student" as any,
        submissionId: created.submissionId,
      }),
    ).resolves.toMatchObject({
      persisted: false,
      decision: { reason: "awaiting_teacher_exposure" },
    });
    expect(h.rows.learning_evidence).toHaveLength(1);
    expect(h.rows.learning_evidence_receipts).toHaveLength(0);
    expect(h.rows.srs_cards).toHaveLength(0);
  });

  it("rejects inactive learner authority before receipt replay", async () => {
    const h = await readyDb();
    const created = await createStored(h, GUIDED, envelope(), "inactive-flow");
    const consume = await evidenceHandler();
    await expect(
      consume(h.ctx as any, {
        learnerId: "student" as any,
        submissionId: created.submissionId,
      }),
    ).resolves.toMatchObject({ persisted: true, delivery: "new" });
    expect(h.rows.learning_evidence_receipts).toHaveLength(1);
    h.rows.auth_credentials.find((row) => row.profileId === "student")!.isActive = false;
    await expect(
      consume(h.ctx as any, {
        learnerId: "student" as any,
        submissionId: created.submissionId,
      }),
    ).rejects.toThrow(/identity/i);
    expect(h.rows.learning_evidence_receipts).toHaveLength(1);
  });

  it.each([
    [
      "deleted",
      (h: ReturnType<typeof topic11Db>) => {
        h.rows.activity_submissions.pop();
      },
    ],
    [
      "identity-damaged",
      (h: ReturnType<typeof topic11Db>) => {
        h.rows.activity_submissions[1].stableActivityId = "changed.activity";
      },
    ],
  ])(
    "authenticates a durable selected replay after the physical row is %s",
    async (_label, damage) => {
      const h = await readyDb();
      const created = await createStored(h, GUIDED, envelope(), `durable-${_label}`);
      const consume = await evidenceHandler();
      const first = await consume(h.ctx as any, {
        learnerId: "student" as any,
        submissionId: created.submissionId,
      });
      expect(first).toMatchObject({ persisted: true, delivery: "new" });
      const counts = {
        evidence: h.rows.learning_evidence.length,
        receipts: h.rows.learning_evidence_receipts.length,
        reviews: h.rows.srs_review_log.length,
      };

      damage(h);
      h.rows.auth_credentials.find((row) => row.profileId === "student")!.isActive = false;
      await expect(
        consume(h.ctx as any, {
          learnerId: "student" as any,
          submissionId: created.submissionId,
        }),
      ).rejects.toThrow(/identity/i);
      expect(h.rows.learning_evidence).toHaveLength(counts.evidence);
      expect(h.rows.learning_evidence_receipts).toHaveLength(counts.receipts);
      expect(h.rows.srs_review_log).toHaveLength(counts.reviews);
    },
  );

  it("uses an incorrect assisted Independent server grade", async () => {
    const h = await readyDb();
    const body = envelope(INDEPENDENT, "independent_practice");
    body.answers = {
      increasingIntervals: "none",
      decreasingIntervals: "[4,8]",
      constantIntervals: "[2,4]",
    };
    body.parts = Object.entries(body.answers).map(([partId, rawAnswer]) => ({
      partId,
      rawAnswer,
      hintsUsed: 2,
    }));
    const created = await createStored(h, INDEPENDENT, body, "wrong-assisted");
    expect(created.score).toBe(2);
    await expect(
      (await evidenceHandler())(h.ctx as any, {
        learnerId: "student" as any,
        submissionId: created.submissionId,
      }),
    ).resolves.toMatchObject({ persisted: true, masteryApplied: true });
    expect(h.rows.learning_evidence.at(-1)?.gradedEvidence).toEqual({
      isCorrect: false,
      score: 2,
      maxScore: 3,
    });
    expect(h.rows.activity_submissions[1].submissionData.parts).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ hintsUsed: 2 }),
        expect.objectContaining({ hintsUsed: 2 }),
        expect.objectContaining({ hintsUsed: 2 }),
      ]),
    );
    expect(h.rows.srs_review_log).toHaveLength(1);
    expect(h.rows.srs_review_log[0]).toMatchObject({
      rating: "Again",
      evidence: { baseRating: "Again" },
    });
  });

  it("routes a stored Topic 1.2 submission through the real later-topic stores and replays its receipt", async () => {
    const h = topic11Db();
    const submittedAt = Date.parse("2026-08-19T10:00:00.000Z");
    h.rows.activity_submissions.push({
      _id: "activity_submissions:topic12",
      userId: "student",
      activityId: "activities:topic12",
      stableActivityId: PRECALCULUS_TOPIC_12_GUIDED_ACTIVITY_ID,
      masteryContractVersion: "learning-evidence.v1",
      attemptOrdinal: 2,
      submissionData: {
        contractVersion: "practice.v1",
        activityId: PRECALCULUS_TOPIC_12_GUIDED_ACTIVITY_ID,
        attemptNumber: 2,
        mode: "guided_practice",
        status: "graded",
        submittedAt: new Date(submittedAt).toISOString(),
        answers: { firstRate: 2, secondRate: 3 },
        parts: [
          { partId: "firstRate", rawAnswer: 2, isCorrect: true, score: 1, maxScore: 1 },
          { partId: "secondRate", rawAnswer: 3, isCorrect: true, score: 1, maxScore: 1 },
        ],
      },
      score: 2,
      maxScore: 2,
      submittedAt,
      gradedAt: submittedAt,
      createdAt: submittedAt,
      updatedAt: submittedAt,
    });
    h.rows.learning_evidence.push({
      _id: "learning_evidence:topic12-teacher",
      learnerId: "student",
      nodeId: PRECALCULUS_TOPIC_12_NODE_ID,
      activityId: `${PRECALCULUS_TOPIC_12_NODE_ID}.worked_example`,
      attemptOrdinal: 1,
      origin: "teacher_led",
      mode: "teaching",
      occurredAt: submittedAt - 1,
      idempotencyKey: "teacher:topic12",
      createdAt: submittedAt - 1,
    });
    const consume = await evidenceHandler();
    const args = {
      learnerId: "student" as any,
      submissionId: "activity_submissions:topic12" as any,
    };

    await expect(consume(h.ctx as any, args)).resolves.toMatchObject({
      persisted: true,
      masteryApplied: true,
      delivery: "new",
      decision: { reason: "eligible", masteryBearing: true },
    });
    expect(h.rows.learning_evidence).toHaveLength(2);
    expect(h.rows.learning_evidence.at(-1)).toMatchObject({
      submissionId: "activity_submissions:topic12",
      nodeId: PRECALCULUS_TOPIC_12_NODE_ID,
      activityId: PRECALCULUS_TOPIC_12_GUIDED_ACTIVITY_ID,
      mode: "guided_practice",
      origin: "mastery_advantage",
    });
    expect(h.rows.learning_evidence_receipts).toHaveLength(1);
    expect(h.rows.srs_review_log).toHaveLength(1);

    await expect(consume(h.ctx as any, args)).resolves.toMatchObject({
      persisted: true,
      masteryApplied: true,
      delivery: "replay",
    });
    expect(h.rows.learning_evidence).toHaveLength(2);
    expect(h.rows.learning_evidence_receipts).toHaveLength(1);
    expect(h.rows.srs_review_log).toHaveLength(1);
  });

  it("fails closed when the approved physical source changes after grading", async () => {
    const h = await readyDb();
    const created = await createStored(h, GUIDED, envelope(), "changed-source");
    h.rows.activities.find((row) => row.stableActivityId === GUIDED)!.description =
      "Changed content";
    await expect(
      (await evidenceHandler())(h.ctx as any, {
        learnerId: "student" as any,
        submissionId: created.submissionId,
      }),
    ).resolves.toEqual({ accepted: false, reason: "submission_not_found" });
    expect(h.rows.learning_evidence_receipts).toHaveLength(0);
  });
});
