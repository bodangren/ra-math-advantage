import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  generateIM1VerbalToNumericalOutput,
  projectIM1VerbalToNumerical,
} from "@math-platform/math-content/knowledge-space";
import * as activities from "@/convex/activities";
import {
  getApprovedTranslationPilotHandler,
  IM1_TRANSLATION_NODE_ID,
  nextTranslationQuestion,
  recordTeacherTranslationExposureHandler,
  submitTranslationPilotHandler,
} from "@/convex/activities";
import { resolveDailyPracticeQueue } from "@/convex/queue/queue";

const studentId = "profiles_student";
const activityId = "activities_guided";

function context(overrides: Record<string, unknown> = {}) {
  const tables: Record<string, Array<Record<string, unknown>>> = {
    profiles: [{ _id: studentId, role: "student" }],
    auth_credentials: [{ _id: "credential", profileId: studentId, isActive: true }],
    activities: [
      {
        _id: activityId,
        stableActivityId: `${IM1_TRANSLATION_NODE_ID}.guided_practice`,
        masteryNodeId: IM1_TRANSLATION_NODE_ID,
        learningEvidenceMode: "guided_practice",
        componentKey: "fill-in-the-blank",
        generatorSeed: overrides.learningEvidenceMode === "independent_practice" ? 1103 : 1110,
        generatorDifficulty: 1,
        srsEligible: true,
        approval: { status: "approved" },
        ...overrides,
      },
    ],
    activity_submissions: [],
    learning_evidence: [],
    srs_cards: [],
    srs_review_log: [],
    classes: [],
    class_enrollments: [],
    class_lessons: [],
    lessons: [],
  };
  let sequence = 0;
  const db = {
    get: async (id: string) =>
      Object.values(tables)
        .flat()
        .find((row) => row._id === id) ?? null,
    query: (table: string) => {
      let selected = [...tables[table]];
      const chain = {
        eq(field: string, value: unknown) {
          selected = selected.filter((row) => row[field] === value);
          return chain;
        },
      };
      const result = {
        unique: async () => selected[0] ?? null,
        first: async () => selected[0] ?? null,
        collect: async () => selected,
        take: async (count: number) => selected.slice(0, count),
        async *[Symbol.asyncIterator]() {
          yield* selected;
        },
        order(direction: string) {
          if (direction === "desc") selected.reverse();
          return result;
        },
      };
      return {
        withIndex(_name: string, callback: (q: typeof chain) => unknown) {
          callback(chain);
          return result;
        },
      };
    },
    insert: async (table: string, value: Record<string, unknown>) => {
      const id = `${table}_${++sequence}`;
      tables[table].push({ _id: id, ...value });
      return id;
    },
    patch: async (id: string, value: Record<string, unknown>) => {
      const row = Object.values(tables)
        .flat()
        .find((item) => item._id === id);
      if (row) Object.assign(row, value);
    },
  };
  return { ctx: { db }, tables };
}

const args = (rawResponse: string, extra: Record<string, unknown> = {}) => ({
  userId: studentId,
  activityId,
  idempotencyKey: "attempt-1",
  rawResponse,
  hintsUsed: 0,
  revealStepsSeen: 0,
  ...extra,
});
function independent(seed = 1103, attemptNumber = 1) {
  const input = { nodeId: IM1_TRANSLATION_NODE_ID, seed, difficulty: 1 };
  const { template } = projectIM1VerbalToNumerical(
    input,
    "independent_practice",
    `${IM1_TRANSLATION_NODE_ID}.independent_practice`,
  ).props;
  return {
    ...args(String(generateIM1VerbalToNumericalOutput(input).data.expression)),
    idempotencyKey: `attempt-${attemptNumber}`,
    prompt: template,
    attemptNumber,
  };
}
const approvedPublication = {
  nodes: [
    {
      id: IM1_TRANSLATION_NODE_ID,
      kind: "skill",
      reviewStatus: "approved",
      independentPracticeReady: true,
    },
  ],
  blueprints: [{ nodeId: IM1_TRANSLATION_NODE_ID, reviewStatus: "approved" }],
};
const submit = (
  ctx: unknown,
  input: unknown,
  publication: Parameters<typeof submitTranslationPilotHandler>[2] = approvedPublication,
) => submitTranslationPilotHandler(ctx as never, input as never, publication);

describe("IM1 translation pilot durable submission", () => {
  let correct: string;
  beforeEach(() => {
    correct = (
      generateIM1VerbalToNumericalOutput({
        nodeId: IM1_TRANSLATION_NODE_ID,
        seed: 1110,
        difficulty: 1,
      }).data.acceptedExpressions as string[]
    )[0];
  });

  it("records one trusted teacher exposure and rejects an unrelated teacher", async () => {
    const { ctx, tables } = context();
    tables.profiles.push(
      { _id: "teacher", role: "teacher" },
      { _id: "other-teacher", role: "teacher" },
    );
    tables.classes.push({ _id: "class", teacherId: "teacher", archived: false });
    tables.class_enrollments.push({
      _id: "enrollment",
      classId: "class",
      studentId,
      status: "active",
      enrolledAt: 0,
    });
    tables.lessons.push({ _id: "lesson", slug: "module-1-lesson-1" });
    tables.class_lessons.push({
      _id: "assignment",
      classId: "class",
      lessonId: "lesson",
      assignedAt: 0,
    });
    tables.activity_submissions.push({
      _id: "source",
      userId: studentId,
      activityId,
      attemptOrdinal: 1,
      gradedAt: 1,
      submittedAt: 1,
    });
    tables.learning_evidence.push({
      _id: "guided-history",
      learnerId: studentId,
      nodeId: IM1_TRANSLATION_NODE_ID,
      submissionId: "source",
      activityId: "guided",
      attemptOrdinal: 1,
      origin: "mastery_advantage",
      mode: "guided_practice",
      occurredAt: "2026-01-01T00:00:00.000Z",
      idempotencyKey: "guided",
    });
    const input = {
      teacherId: "teacher",
      studentId,
      classId: "class",
      submissionId: "source",
      idempotencyKey: "exposure",
    };
    const first = await recordTeacherTranslationExposureHandler(
      ctx as never,
      input as never,
      approvedPublication,
    );
    const replay = await recordTeacherTranslationExposureHandler(
      ctx as never,
      input as never,
      approvedPublication,
    );
    expect(first.replay).toBe(false);
    expect(replay).toMatchObject({ evidenceId: first.evidenceId, replay: true });
    expect(tables.learning_evidence).toHaveLength(2);
    expect(tables.learning_evidence[1]).toMatchObject({
      learnerId: studentId,
      nodeId: IM1_TRANSLATION_NODE_ID,
      origin: "teacher_led",
      masteryBearing: false,
    });
    await expect(
      recordTeacherTranslationExposureHandler(
        ctx as never,
        { ...input, teacherId: "other-teacher", idempotencyKey: "other" } as never,
        approvedPublication,
      ),
    ).rejects.toThrow("unauthorized_exposure");
  });

  it("grades from the server seed and writes exact-node evidence once", async () => {
    const { ctx, tables } = context({
      stableActivityId: `${IM1_TRANSLATION_NODE_ID}.independent_practice`,
      learningEvidenceMode: "independent_practice",
    });
    const first = await submit(ctx, independent());
    const replay = await submit(ctx, independent());
    expect(first).toMatchObject({ score: 1, maxScore: 1, evidencePersisted: true });
    expect(replay).toEqual(first);
    expect(tables.activity_submissions).toHaveLength(1);
    expect(tables.learning_evidence).toHaveLength(1);
    expect(tables.learning_evidence[0]).toMatchObject({
      learnerId: studentId,
      nodeId: IM1_TRANSLATION_NODE_ID,
      origin: "mastery_advantage",
      mode: "independent_practice",
    });
    expect(tables.srs_cards).toEqual([]);
    expect(tables.srs_review_log).toEqual([]);
  });

  it("keeps pre-exposure grades historical and permits later same-node teacher exposure", async () => {
    const { ctx, tables } = context({
      stableActivityId: `${IM1_TRANSLATION_NODE_ID}.independent_practice`,
      learningEvidenceMode: "independent_practice",
    });
    const first = await submit(ctx, independent());
    expect(first).toMatchObject({ evidencePersisted: true, masteryBearing: false });
    tables.learning_evidence.push({
      learnerId: studentId,
      nodeId: IM1_TRANSLATION_NODE_ID,
      activityId: "teacher-source",
      attemptOrdinal: 1,
      origin: "teacher_led",
      mode: "teaching",
      occurredAt: "2020-01-01T00:00:00.000Z",
      idempotencyKey: "teacher-exposure",
    });
    const later = await submit(ctx, { ...independent(1121, 2), rawResponse: "wrong grouping" });
    expect(later).toMatchObject({ score: 0, evidencePersisted: true, masteryBearing: true });
    expect(tables.learning_evidence.at(-1)).toMatchObject({
      gradedEvidence: { isCorrect: false, score: 0 },
      masteryBearing: true,
    });
    expect(tables.srs_cards).toHaveLength(1);
    expect(tables.srs_review_log).toHaveLength(1);
    expect(tables.srs_review_log[0]).toMatchObject({ rating: "Again" });
    const correction = await submit(ctx, independent(1121, 3));
    expect(correction).toMatchObject({ score: 1, masteryBearing: false, evidencePersisted: true });
    expect(tables.activity_submissions.at(-1)?.submissionData).toMatchObject({
      correction: true,
      seed: 1121,
      difficulty: 1,
    });
    expect(tables.srs_review_log).toHaveLength(1);
    expect(await submit(ctx, independent(1121, 3))).toEqual(correction);
    expect(await submit(ctx, independent())).toEqual(first);
    const fresh = await submit(ctx, independent(1126, 4));
    expect(fresh).toMatchObject({ score: 1, masteryBearing: true });
    expect(tables.srs_cards).toHaveLength(1);
    expect(tables.srs_review_log).toHaveLength(2);
    expect(tables.srs_review_log[1]).not.toMatchObject({ rating: "Again" });
  });

  it.each([
    ["another node", "math.im1.skill.other", "2020-01-01T00:00:00.000Z", studentId],
    ["future exposure", IM1_TRANSLATION_NODE_ID, "2999-01-01T00:00:00.000Z", studentId],
    ["another learner", IM1_TRANSLATION_NODE_ID, "2020-01-01T00:00:00.000Z", "other-student"],
  ])("does not grant eligibility from %s", async (_label, nodeId, occurredAt, learnerId) => {
    const { ctx, tables } = context({
      stableActivityId: `${IM1_TRANSLATION_NODE_ID}.independent_practice`,
      learningEvidenceMode: "independent_practice",
    });
    tables.learning_evidence.push({
      learnerId,
      nodeId,
      activityId: "teacher-source",
      attemptOrdinal: 1,
      origin: "teacher_led",
      mode: "teaching",
      occurredAt,
      idempotencyKey: "teacher-exposure",
    });
    expect(await submit(ctx, independent())).toMatchObject({ masteryBearing: false });
  });

  it.each([{ hintsUsed: 1 }, { revealStepsSeen: 1 }])(
    "keeps assisted Independent work historical after teacher exposure: %j",
    async (assistance) => {
      const { ctx, tables } = context({
        stableActivityId: `${IM1_TRANSLATION_NODE_ID}.independent_practice`,
        learningEvidenceMode: "independent_practice",
      });
      tables.learning_evidence.push({
        learnerId: studentId,
        nodeId: IM1_TRANSLATION_NODE_ID,
        activityId: "teacher-source",
        attemptOrdinal: 1,
        origin: "teacher_led",
        mode: "teaching",
        occurredAt: "2020-01-01T00:00:00.000Z",
        idempotencyKey: "teacher-exposure",
      });
      expect(await submit(ctx, { ...independent(), ...assistance })).toMatchObject({
        score: 1,
        evidencePersisted: true,
        masteryBearing: false,
      });
      await expect(submit(ctx, independent(1103, 2))).rejects.toThrow("stale_question");
      expect(tables.srs_review_log).toEqual([]);
      expect(await submit(ctx, independent(1121, 2))).toMatchObject({
        score: 1,
        masteryBearing: true,
      });
    },
  );

  it("does not infer graph readiness from an approved activity", async () => {
    const { ctx, tables } = context({
      stableActivityId: `${IM1_TRANSLATION_NODE_ID}.independent_practice`,
      learningEvidenceMode: "independent_practice",
    });
    const notReady = {
      ...approvedPublication,
      nodes: approvedPublication.nodes.map((node) => ({
        ...node,
        independentPracticeReady: false,
      })),
    };
    const result = await submit(ctx, independent(), notReady);
    expect(result).toMatchObject({ score: 1, evidencePersisted: true, masteryBearing: false });
    expect(tables.activity_submissions).toHaveLength(1);
    expect(tables.learning_evidence).toHaveLength(1);
    expect(tables.learning_evidence[0]).toMatchObject({ masteryBearing: false });
  });

  it("stores assisted guided work without clean evidence", async () => {
    const { ctx, tables } = context();
    const result = await submit(ctx, args(correct, { hintsUsed: 1 }));
    expect(result).toMatchObject({ evidencePersisted: true, masteryBearing: false });
    expect(tables.activity_submissions).toHaveLength(1);
    expect(tables.learning_evidence).toHaveLength(1);
    expect(tables.learning_evidence[0]).toMatchObject({ masteryBearing: false });
  });

  it("stores Worked as an acknowledgement without a false grade", async () => {
    const { ctx, tables } = context({
      stableActivityId: `${IM1_TRANSLATION_NODE_ID}.worked_example`,
      learningEvidenceMode: "worked_example",
      srsEligible: false,
    });
    const submission = args("");
    const first = await submit(ctx, submission);
    const replay = await submit(ctx, submission);
    expect(first).toMatchObject({ kind: "acknowledged", evidencePersisted: false });
    expect(replay).toEqual(first);
    expect(tables.activity_submissions).toHaveLength(1);
    expect(tables.activity_submissions[0]).not.toHaveProperty("score");
    expect(tables.activity_submissions[0]).not.toHaveProperty("maxScore");
    expect(tables.activity_submissions[0]).not.toHaveProperty("gradedAt");
    expect(tables.learning_evidence).toEqual([]);
  });

  it("stores an incorrect independent response without mastery evidence", async () => {
    const { ctx, tables } = context({
      stableActivityId: `${IM1_TRANSLATION_NODE_ID}.independent_practice`,
      learningEvidenceMode: "independent_practice",
    });
    const result = await submit(ctx, { ...independent(), rawResponse: "wrong grouping" });
    expect(result).toMatchObject({ score: 0, evidencePersisted: true, masteryBearing: false });
    expect(tables.activity_submissions).toHaveLength(1);
    expect(tables.learning_evidence).toHaveLength(1);
    expect(tables.learning_evidence[0]).toMatchObject({ masteryBearing: false });
  });

  it.each([
    ["inactive learner", { credential: false }],
    ["unapproved activity", { approval: { status: "needs_changes" } }],
    ["mismatched node", { masteryNodeId: "math.im1.skill.forged" }],
    ["mismatched mode identity", { learningEvidenceMode: "independent_practice" }],
  ])("rejects %s", async (_label, change) => {
    const options = change as Record<string, unknown>;
    const { ctx, tables } = context(options.credential === false ? {} : options);
    if (options.credential === false) tables.auth_credentials[0].isActive = false;
    await expect(submit(ctx, args(correct))).rejects.toThrow();
    expect(tables.activity_submissions).toEqual([]);
  });

  it("rejects a changed retry and does not add a second write", async () => {
    const { ctx, tables } = context();
    await submit(ctx, args(correct));
    await expect(submit(ctx, args(`(${correct})`))).rejects.toThrow("idempotency_conflict");
    expect(tables.activity_submissions).toHaveLength(1);
  });

  it.each([
    [
      "draft node",
      {
        nodes: [{ id: IM1_TRANSLATION_NODE_ID, kind: "skill", reviewStatus: "draft" }],
        blueprints: approvedPublication.blueprints,
      },
    ],
    [
      "rejected blueprint",
      {
        nodes: approvedPublication.nodes,
        blueprints: [{ nodeId: IM1_TRANSLATION_NODE_ID, reviewStatus: "rejected" }],
      },
    ],
  ])("does not let an approved activity bypass a %s", async (_label, publication) => {
    const { ctx, tables } = context();
    await expect(submit(ctx, args(correct), publication)).rejects.toThrow("unpublished_curriculum");
    expect(
      await getApprovedTranslationPilotHandler(ctx as never, { studentId } as never, publication),
    ).toEqual([]);
    expect(tables.activity_submissions).toEqual([]);
  });

  function assignedPilot() {
    const { ctx, tables } = context();
    tables.activities = (
      ["worked_example", "guided_practice", "independent_practice"] as const
    ).map((mode, index) => ({
      _id: `activity-${index}`,
      stableActivityId: `${IM1_TRANSLATION_NODE_ID}.${mode}`,
      masteryNodeId: IM1_TRANSLATION_NODE_ID,
      learningEvidenceMode: mode,
      componentKey: "fill-in-the-blank",
      generatorSeed: [1101, 1110, 1103][index],
      generatorDifficulty: 1,
      srsEligible: false,
      approval: { status: "approved" },
    }));
    const input = { ...independent(), activityId: "activity-2" };
    const load = () =>
      getApprovedTranslationPilotHandler(ctx as never, { studentId } as never, approvedPublication);
    return { ctx, tables, input, load };
  }

  it("returns all three activities when curriculum and activity reviews are approved", async () => {
    const { load } = assignedPilot();
    expect((await load()).map((row) => row.mode)).toEqual([
      "worked_example",
      "guided_practice",
      "independent_practice",
    ]);
  });

  it("resumes the first unfinished translation without awarding credit for instruction", async () => {
    const { ctx, load, input, tables } = assignedPilot();
    const all = await load();
    await submit(ctx, args("", { activityId: "activity-0" }));
    expect(await load()).toEqual(all.slice(1));
    await submit(ctx, args("wrong", { activityId: "activity-1" }));
    expect(await load()).toEqual(all.slice(1));
    await submit(
      ctx,
      args(correct, { activityId: "activity-1", idempotencyKey: "fix", hintsUsed: 1 }),
    );
    expect(await load()).toEqual(all.slice(2));
    await submit(ctx, { ...input, rawResponse: "wrong", hintsUsed: 1 });
    expect(await load()).toMatchObject([{ mode: "independent_practice", attemptNumber: 2 }]);
    expect(tables.activity_submissions).toHaveLength(4);
    expect(tables.learning_evidence.every((row) => row.masteryBearing === false)).toBe(true);
    expect(tables.srs_cards).toEqual([]);
  });

  it("requires the current acknowledgement, a correct Guided answer and matching evidence", async () => {
    const { ctx, load, tables } = assignedPilot();
    const all = await load();
    await submit(ctx, args("", { activityId: "activity-0" }));
    await submit(ctx, args(correct, { activityId: "activity-1" }));
    expect(await load()).toEqual(all.slice(2));
    const [worked, guided] = tables.activity_submissions;
    worked.userId = "another";
    expect(await load()).toEqual(all);
    worked.userId = studentId;
    tables.activities[0].generatorSeed = 1110;
    expect(await load()).toHaveLength(3);
    tables.activities[0].generatorSeed = 1101;
    const data = guided.submissionData;
    guided.submissionData = { ...(data as object), rawResponse: "wrong" };
    expect(await load()).toEqual(all.slice(1));
    guided.submissionData = data;
    tables.learning_evidence.length = 0;
    expect(await load()).toEqual(all.slice(1));
  });

  it("binds the displayed prompt and ordinal to the learner and the saved receipt", async () => {
    const { ctx, input, load, tables } = assignedPilot();
    const save = (changes: Record<string, unknown>) => submit(ctx, { ...input, ...changes });
    const first = (await load())[2];
    expect(first).toMatchObject({ attemptNumber: 1, props: { template: input.prompt } });
    expect(first).not.toHaveProperty("seed");
    expect(first.props.blanks[0]).not.toHaveProperty("correctAnswer");
    await expect(save({ attemptNumber: undefined, prompt: undefined })).rejects.toThrow(
      "stale_question",
    );
    await expect(save({ prompt: independent(1121).prompt })).rejects.toThrow("stale_question");
    const miss = await save({ rawResponse: "wrong", hintsUsed: 1 });
    const next = (await load())[2];
    expect(next).toMatchObject({ attemptNumber: 2, props: { template: independent(1121).prompt } });
    expect(await load()).toEqual(await load());
    expect(await save({ rawResponse: "wrong", hintsUsed: 1 })).toEqual(miss);
    await expect(save({ idempotencyKey: "stale" })).rejects.toThrow("stale_question");
    for (const change of [{ attemptNumber: 2 }, { prompt: next.props.template }]) {
      await expect(save({ rawResponse: "wrong", hintsUsed: 1, ...change })).rejects.toThrow(
        "idempotency_conflict",
      );
    }
    const correction = await save({ idempotencyKey: "correction", attemptNumber: 2 });
    expect(correction).toMatchObject({ score: 1, masteryBearing: false });
    expect((await load())[2]).toMatchObject({
      attemptNumber: 3,
      props: { template: next.props.template },
    });
    expect(tables.activity_submissions).toHaveLength(2);
    expect(tables.learning_evidence).toHaveLength(2);
  });

  it("saves split digits as a miss and keeps its correction separate from fresh credit", async () => {
    const { ctx, input, tables } = assignedPilot();
    const miss = { ...input, rawResponse: "1 7(2 5 − 7)" };
    const result = await submit(ctx, miss);
    expect(result.score).toBe(0);
    expect(await submit(ctx, miss)).toEqual(result);
    const correction = await submit(ctx, {
      ...input,
      rawResponse: "17 ( 25 − 7 )",
      attemptNumber: 2,
      idempotencyKey: "correction",
    });
    expect(correction).toMatchObject({ score: 1, masteryBearing: false });
    expect(tables.activity_submissions).toMatchObject([
      { score: 0, submissionData: { rawResponse: miss.rawResponse } },
      { score: 1, submissionData: { correction: true } },
    ]);
  });

  it("accepts the sum in either order without changing a saved guided score", async () => {
    const { ctx, tables } = context();
    const expression = "(11 + 9) ÷ 10";
    const miss = await submit(ctx, args("2"));
    const data = tables.activity_submissions[0].submissionData as Record<string, unknown>;
    delete data.allowReordering;
    data.rawResponse = expression;
    expect(await submit(ctx, args(expression))).toEqual(miss);
    const fresh = args(expression, { idempotencyKey: "new-order" });
    const result = await submit(ctx, fresh);
    expect(result).toMatchObject({ score: 1, masteryBearing: false });
    expect(await submit(ctx, fresh)).toEqual(result);
    expect(tables.activity_submissions).toHaveLength(2);
  });

  it("keeps an earlier keyboard miss and saves the original input on a fresh attempt", async () => {
    const { ctx, input, tables } = assignedPilot();
    const rawResponse = "１７×（２５－７）";
    const miss = await submit(ctx, { ...input, rawResponse: "7" });
    const data = tables.activity_submissions[0].submissionData as Record<string, unknown>;
    delete data.allowFullWidth;
    data.rawResponse = rawResponse;
    expect(await submit(ctx, { ...input, rawResponse })).toEqual(miss);
    const correction = { ...input, rawResponse, attemptNumber: 2, idempotencyKey: "keyboard" };
    const result = await submit(ctx, correction);
    expect(result).toMatchObject({ score: 1, evidencePersisted: true, masteryBearing: false });
    expect(await submit(ctx, correction)).toEqual(result);
    expect(tables.activity_submissions[1].submissionData).toMatchObject({ rawResponse });
    expect(tables.learning_evidence).toHaveLength(2);
  });

  it("keeps the original factor order rule on replay and grades new work in either order", async () => {
    const { ctx, input, tables } = assignedPilot();
    const attempt = { ...input, rawResponse: "(25 − 7) ⋅ 17" };
    const result = await submit(ctx, attempt);
    expect(result).toMatchObject({ score: 1, evidencePersisted: true });
    expect(await submit(ctx, attempt)).toEqual(result);
    expect(tables.learning_evidence).toHaveLength(1);
    const earlier = assignedPilot();
    const miss = await submit(earlier.ctx, { ...earlier.input, rawResponse: "7" });
    const data = earlier.tables.activity_submissions[0].submissionData as Record<string, unknown>;
    delete data.allowReordering;
    data.rawResponse = attempt.rawResponse;
    expect(await submit(earlier.ctx, attempt)).toEqual(miss);
    const correction = { ...attempt, attemptNumber: 2, idempotencyKey: "correction" };
    expect(await submit(earlier.ctx, correction)).toMatchObject({
      score: 1,
      masteryBearing: false,
    });
  });

  it.each(["·", "⋅"])("accepts %s on fresh work and keeps the earlier miss", async (dot) => {
    const rawResponse = `17 ${dot} (25 − 7)`;
    const { ctx, input, tables, load } = assignedPilot();
    const attempt = { ...input, rawResponse };
    const result = await submit(ctx, attempt);
    expect(result).toMatchObject({ score: 1, evidencePersisted: true });
    expect(await submit(ctx, attempt)).toEqual(result);
    expect(tables.activity_submissions).toMatchObject([
      { score: 1, submissionData: { rawResponse } },
    ]);
    expect(tables.learning_evidence).toHaveLength(1);
    expect(await load()).toEqual([]);

    const earlier = assignedPilot();
    const miss = await submit(earlier.ctx, { ...earlier.input, rawResponse: "7" });
    const data = earlier.tables.activity_submissions[0].submissionData as Record<string, unknown>;
    delete data.allowMultiplicationDots;
    data.rawResponse = rawResponse;
    expect(await submit(earlier.ctx, attempt)).toEqual(miss);
    const correction = { ...attempt, attemptNumber: 2, idempotencyKey: "correction" };
    expect(await submit(earlier.ctx, correction)).toMatchObject({
      score: 1,
      masteryBearing: false,
    });
    expect(earlier.tables.activity_submissions).toMatchObject([
      { score: 0 },
      { score: 1, submissionData: { correction: true } },
    ]);
  });

  it("preserves the original score for implicit multiplication on an earlier attempt", async () => {
    const { ctx, input, tables } = assignedPilot();
    const result = await submit(ctx, { ...input, rawResponse: "7" });
    expect(result.score).toBe(0);
    const data = tables.activity_submissions[0].submissionData as Record<string, unknown>;
    delete data.difficulty;
    data.rawResponse = "17(25 - 7)";
    expect(
      await submit(ctx, {
        ...input,
        rawResponse: data.rawResponse,
        attemptNumber: undefined,
        prompt: undefined,
      }),
    ).toEqual(result);
    expect(tables.activity_submissions).toHaveLength(1);
    const fresh = assignedPilot();
    const current = { ...fresh.input, rawResponse: data.rawResponse };
    const accepted = await submit(fresh.ctx, current);
    expect(accepted.score).toBe(1);
    expect(await submit(fresh.ctx, current)).toEqual(accepted);
  });

  it("replays an older fixed-seed submission without treating it as a new question", async () => {
    const { ctx, input, load, tables } = assignedPilot();
    const miss = { ...input, rawResponse: "7" };
    const result = await submit(ctx, miss);
    const data = tables.activity_submissions[0].submissionData as Record<string, unknown>;
    delete data.difficulty;
    expect(await submit(ctx, { ...miss, attemptNumber: undefined, prompt: undefined })).toEqual(
      result,
    );
    expect((await load())[2].props.template).toBe(independent(1121).prompt);
    expect(tables.activity_submissions).toHaveLength(1);
  });

  it.each([
    { attemptOrdinal: 0 },
    { attemptOrdinal: undefined },
    { attemptOrdinal: 1.5 },
    { attemptOrdinal: Number.MAX_SAFE_INTEGER },
    { submissionData: { mode: "guided_practice", seed: 1103, difficulty: 1 } },
    { submissionData: { mode: "independent_practice", seed: 1103, difficulty: 0 } },
    { submissionData: { mode: "independent_practice", seed: 1121 } },
    { submissionData: { mode: "independent_practice", seed: 1123, difficulty: 1 } },
  ])("does not start a new sequence from malformed Independent history %j", async (change) => {
    const { ctx, input, load, tables } = assignedPilot();
    await submit(ctx, { ...input, rawResponse: "0" });
    Object.assign(tables.activity_submissions[0], change);
    expect(await load()).toEqual([]);
    await expect(
      submit(ctx, { ...independent(1121, 2), activityId: input.activityId }),
    ).rejects.toThrow("stale_question");
    expect(tables.activity_submissions).toHaveLength(1);
  });

  it("hands a clean first miss to the schedule and keeps later corrections out of reviews", async () => {
    const { ctx, tables, input, load } = assignedPilot();
    tables.activities[2].srsEligible = true;
    tables.learning_evidence.push({
      learnerId: studentId,
      nodeId: IM1_TRANSLATION_NODE_ID,
      activityId: "teacher-source",
      attemptOrdinal: 1,
      origin: "teacher_led",
      mode: "teaching",
      occurredAt: "2020-01-01T00:00:00.000Z",
      idempotencyKey: "teacher-exposure",
    });
    await submit(ctx, { ...input, rawResponse: "wrong" });
    expect(await load()).toEqual([]);
    expect(tables.srs_review_log[0]).toMatchObject({ rating: "Again" });
    const card = structuredClone(tables.srs_cards);
    await submit(ctx, {
      ...input,
      rawResponse: "wrong",
      attemptNumber: 2,
      idempotencyKey: "help",
      hintsUsed: 1,
    });
    const correction = { ...input, attemptNumber: 3, idempotencyKey: "correction" };
    expect(await submit(ctx, correction)).toMatchObject({ score: 1, masteryBearing: false });
    expect(tables.srs_cards).toEqual(card);
    expect(tables.srs_review_log).toHaveLength(1);
    expect(await load()).toEqual([]);
  });

  it("schedules the saved skill card without a standard and keeps corrections separate", async () => {
    const { ctx, tables, input } = assignedPilot();
    const activity = tables.activities[2];
    activity.srsEligible = true;
    tables.learning_evidence.push({
      _id: "exposure",
      learnerId: studentId,
      nodeId: IM1_TRANSLATION_NODE_ID,
      activityId: "teacher-source",
      attemptOrdinal: 1,
      origin: "teacher_led",
      mode: "teaching",
      occurredAt: "2020-01-01T00:00:00.000Z",
      idempotencyKey: "teacher-exposure",
    });
    tables.objective_policies = [
      {
        courseKey: "integrated-math-1",
        masteryNodeId: IM1_TRANSLATION_NODE_ID,
        policy: "supporting",
        priority: 1,
      },
    ];
    tables.practice_items = [
      {
        activityId: input.activityId,
        practiceItemId: activity.stableActivityId,
        problemFamilyId: activity.stableActivityId,
        variantLabel: "independent_practice",
      },
    ];
    await submit(ctx, { ...input, rawResponse: "wrong" });
    const { _id, dueDate } = tables.srs_cards[0];
    const due = String(dueDate);
    const queue = (asOfDate: string) =>
      resolveDailyPracticeQueue(ctx as never, { studentId, asOfDate });
    const ready = vi
      .spyOn(activities, "isTranslationPilotReady")
      .mockReturnValue(activities.isTranslationPilotReady(approvedPublication));
    try {
      expect(await queue(new Date(Date.parse(due) - 1).toISOString())).toEqual([]);
      const fresh = independent(1121, 3);
      expect(await queue(due)).toMatchObject([
        {
          card: { cardId: _id, objectiveId: IM1_TRANSLATION_NODE_ID },
          objectivePriority: "supporting",
          attemptNumber: 2,
          props: { template: fresh.prompt },
        },
      ]);
      await submit(ctx, { ...input, attemptNumber: 2, idempotencyKey: "correction" });
      expect(tables.srs_review_log).toHaveLength(1);
      expect(await queue(due)).toMatchObject([
        { card: { cardId: _id }, attemptNumber: 3, props: { template: fresh.prompt } },
      ]);
      await submit(ctx, { ...fresh, activityId: input.activityId });
      expect(tables.srs_cards).toMatchObject([{ _id }]);
      expect(tables.srs_review_log).toHaveLength(2);
    } finally {
      ready.mockRestore();
    }
  });

  it("uses distinct grouped questions and still accepts a correction on the last one", async () => {
    const { ctx, input, tables, load } = assignedPilot();
    const seen = new Set<string>();
    for (let attemptNumber = 1; attemptNumber <= 96; attemptNumber++) {
      const next = await nextTranslationQuestion(
        ctx as never,
        studentId as never,
        tables.activities[2] as never,
      );
      expect(next?.attemptNumber).toBe(attemptNumber);
      const item = independent(next!.seed, attemptNumber);
      expect(item.rawResponse).toMatch(/^\d+ \* \(\d+ - \d+\)$/);
      expect(item.rawResponse).not.toBe("3 * (11 - 4)");
      expect(seen.has(item.prompt)).toBe(false);
      seen.add(item.prompt);
      if (attemptNumber === 96) {
        expect((await load())[2]).toMatchObject({
          lastQuestion: true,
          props: { template: item.prompt },
        });
      }
      await submit(ctx, { ...item, rawResponse: "0", activityId: input.activityId });
    }
    expect(await load()).toEqual([]);
    const correction = { ...independent(1846, 97), activityId: input.activityId };
    expect(await submit(ctx, correction)).toMatchObject({ score: 1, masteryBearing: false });
    await expect(
      submit(ctx, { ...input, attemptNumber: 98, idempotencyKey: "recycled" }),
    ).rejects.toThrow("stale_question");
    expect(await load()).toEqual([]);
  });

  it("finishes a clean current Independent exercise without awarding pre-exposure mastery", async () => {
    const { ctx, tables, input, load } = assignedPilot();
    expect(await submit(ctx, input)).toMatchObject({
      score: 1,
      maxScore: 1,
      masteryBearing: false,
    });
    expect(await load()).toEqual([]);
    expect(tables.srs_cards).toEqual([]);
    tables.activities[2].generatorSeed = 1110;
    expect(await load()).toEqual([]);
    await expect(submit(ctx, input)).rejects.toThrow("idempotency_conflict");
  });

  it.each([{ hintsUsed: 1 }, { revealStepsSeen: 1 }])(
    "requires a clean retry after assisted Independent work %j",
    async (assistance) => {
      const { ctx, tables, input, load } = assignedPilot();
      const assisted = { ...input, ...assistance };
      const receipt = await submit(ctx, assisted);
      expect(receipt).toMatchObject({ score: 1, evidencePersisted: true, masteryBearing: false });
      expect(await submit(ctx, assisted)).toEqual(receipt);
      expect(await load()).toHaveLength(3);
      await expect(submit(ctx, { ...input, idempotencyKey: "retry" })).rejects.toThrow(
        "stale_question",
      );
      await submit(ctx, { ...independent(1121, 2), activityId: input.activityId });
      expect(await load()).toEqual([]);
      expect(tables.srs_cards).toEqual([]);
    },
  );

  it.each([
    { score: 0, maxScore: 0 },
    { score: -1, maxScore: -1 },
    { score: Infinity, maxScore: Infinity },
    { score: 2, maxScore: 2 },
    { gradedAt: undefined },
    { gradedAt: NaN },
    { masteryContractVersion: undefined },
    { submissionData: { mode: "independent_practice", seed: 1103 } },
  ])("keeps the assignment open for an invalid grade %j", async (change) => {
    const { ctx, tables, input, load } = assignedPilot();
    await submit(ctx, input);
    Object.assign(tables.activity_submissions[0], change);
    expect(await load()).toHaveLength(3);
    await expect(submit(ctx, input)).rejects.toThrow("idempotency_conflict");
  });

  it("rechecks the saved expression against the server seed before accepting a full score", async () => {
    const { ctx, tables, input, load } = assignedPilot();
    const wrong = { ...input, rawResponse: "wrong grouping" };
    await submit(ctx, wrong);
    tables.activity_submissions[0].score = 1;
    tables.learning_evidence[0].gradedEvidence = { isCorrect: true, score: 1, maxScore: 1 };
    expect(await load()).toHaveLength(3);
    await expect(submit(ctx, wrong)).rejects.toThrow("idempotency_conflict");
  });

  it.each([
    null,
    { origin: "teacher_led" },
    { mode: "guided_practice" },
    { nodeId: "other" },
    { activityId: "other" },
    { idempotencyKey: "other" },
    { attemptOrdinal: 2 },
    { gradedEvidence: { isCorrect: false, score: 0, maxScore: 1 } },
  ])(
    "does not report persisted evidence or retire work for a missing or unrelated receipt %j",
    async (change) => {
      const { ctx, tables, input, load } = assignedPilot();
      await submit(ctx, input);
      if (change) Object.assign(tables.learning_evidence[0], change, { masteryBearing: true });
      else tables.learning_evidence.length = 0;
      expect(await submit(ctx, input)).toMatchObject({
        evidencePersisted: false,
        masteryBearing: false,
      });
      expect(await load()).toHaveLength(3);
      expect(tables.activity_submissions).toHaveLength(1);
      expect(tables.learning_evidence).toHaveLength(change ? 1 : 0);
    },
  );

  it.each([{ hintsUsed: -1 }, { revealStepsSeen: 0.5 }, { rawResponse: "  " }])(
    "rejects invalid graded input before storing a submission %j",
    async (change) => {
      const { ctx, tables, input } = assignedPilot();
      await expect(submit(ctx, { ...input, ...change })).rejects.toThrow("invalid_submission");
      expect(tables.activity_submissions).toEqual([]);
      expect(tables.learning_evidence).toEqual([]);
    },
  );
});
