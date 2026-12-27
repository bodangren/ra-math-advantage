import { describe, expect, it } from "vitest";
import { nodeId, generatePerpendicularBisector } from "@/lib/practice/perpendicular-bisector";
import {
  getApprovedPilotHandler,
  submitBoundedPracticeHandler,
  recordTeacherExposureHandler,
  submitPilotHandler,
} from "@/convex/activities";

const approved = {
  nodes: [{ id: nodeId, kind: "skill", reviewStatus: "approved", independentPracticeReady: true }],
  blueprints: [{ nodeId, reviewStatus: "approved", metadata: { independentPracticeReady: true } }],
};
function runtime(mode = "independent_practice") {
  const activityId = "activity",
    userId = "student";
  const tables: Record<string, Array<Record<string, any>>> = {
    profiles: [{ _id: userId, role: "student", organizationId: "school" }],
    auth_credentials: [
      {
        _id: "credential",
        profileId: userId,
        role: "student",
        organizationId: "school",
        isActive: true,
      },
    ],
    activities: [
      {
        _id: activityId,
        stableActivityId: `${nodeId}.${mode}`,
        masteryNodeId: nodeId,
        learningEvidenceMode: mode,
        componentKey: "im2-question",
        generatorSeed: 303,
        generatorDifficulty: 1,
        srsEligible: mode === "independent_practice",
        approval: { status: "approved" },
      },
    ],
    activity_submissions: [],
    learning_evidence: [],
    srs_cards: [],
    srs_review_log: [],
    classes: [],
    class_enrollments: [],
    lessons: [{ _id: "lesson", slug: "module-1-lesson-1" }],
    class_lessons: [],
  };
  if (mode === "independent_practice") {
    for (const [m, seed] of [
      ["worked_example", 60],
      ["guided_practice", 202],
    ] as const) {
      tables.activities.push({
        ...tables.activities[0],
        _id: m,
        stableActivityId: nodeId + "." + m,
        learningEvidenceMode: m,
        generatorSeed: seed,
        srsEligible: false,
      });
    }
  }
  let sequence = 0;
  const db = {
    get: async (id: string) =>
      Object.values(tables)
        .flat()
        .find((row) => row._id === id) ?? null,
    query: (table: string) => {
      let selected = [...tables[table]];
      const q = {
        eq(field: string, value: unknown) {
          selected = selected.filter((row) => row[field] === value);
          return q;
        },
      };
      const result = {
        async *[Symbol.asyncIterator]() {
          yield* selected;
        },
        collect: async () => selected,
        take: async (n: number) => selected.slice(0, n),
        unique: async () => {
          if (selected.length > 1) throw new Error("Non-unique query");
          return selected[0] ?? null;
        },
        first: async () => selected[0] ?? null,
        order(direction: string) {
          if (direction === "desc") selected.reverse();
          return result;
        },
      };
      return {
        collect: async () => {
          if (table === "learning_evidence")
            throw new Error("Evidence history must use a scoped index");
          return selected;
        },
        withIndex(_name: string, select: (value: typeof q) => unknown) {
          select(q);
          return result;
        },
      };
    },
    patch: async (id: string, value: Record<string, unknown>) => {
      const row = Object.values(tables)
        .flat()
        .find((item) => item._id === id);
      if (row) Object.assign(row, value);
    },
    insert: async (table: string, value: Record<string, unknown>) => {
      const id = `${table}-${++sequence}`;
      tables[table].push({ _id: id, ...value });
      return id;
    },
  };
  return {
    ctx: { db },
    tables,
    args: {
      userId,
      activityId,
      idempotencyKey: "key",
      ...(mode === "independent_practice"
        ? {
            attemptNumber: 1,
            prompt:
              "D lies on the perpendicular bisector of AB. DA = (3x + 4) cm and DB = (5x - 10) cm. Find x.",
          }
        : {}),
      rawResponse: String(
        generatePerpendicularBisector({ nodeId, seed: 303, difficulty: 1 }).expectedAnswer.response,
      ),
      hintsUsed: 0,
      revealStepsSeen: 0,
    },
  };
}
function savedIntroduction(t: ReturnType<typeof runtime>) {
  const createdAt = Date.parse("2026-01-01T00:00:00.000Z");
  const source = {
    _id: "teacher-submission",
    userId: "student",
    activityId: "guided_practice",
    lessonId: "lesson",
    submissionData: { mode: "guided_practice", seed: 202, difficulty: 1 },
    submittedAt: createdAt - 1,
    gradedAt: createdAt - 1,
    score: 1,
    maxScore: 1,
    attemptOrdinal: 1,
  };
  const receipt = {
    _id: "teacher-evidence",
    learnerId: source.userId,
    nodeId,
    submissionId: source._id,
    activityId: nodeId + ".guided_practice",
    attemptOrdinal: 1,
    origin: "teacher_led",
    mode: "guided_practice",
    occurredAt: new Date(createdAt).toISOString(),
    idempotencyKey: "teacher-key",
    createdAt,
    masteryBearing: false,
  };
  t.tables.activity_submissions.push(source);
  t.tables.learning_evidence.push(receipt);
  return { source, receipt };
}

async function readItems(t: ReturnType<typeof runtime>) {
  const result = await getApprovedPilotHandler(t.ctx as never, "student" as never, approved);
  if (!Array.isArray(result)) throw new Error("Unexpected practice completion");
  return result;
}

describe("IM2 perpendicular-bisector pilot", () => {
  it("credits the first x = 7 response once and preserves the exact response on replay", async () => {
    const t = runtime();
    savedIntroduction(t);
    const submit = (rawResponse: string) =>
      submitBoundedPracticeHandler(t.ctx as never, { ...t.args, rawResponse } as never, approved);
    const first = await submit("x = 7");
    expect(first).toMatchObject({ score: 1, evidencePersisted: true });
    expect(t.tables.activity_submissions.at(-1)?.submissionData.rawResponse).toBe("x = 7");
    expect(await submit("x = 7")).toEqual(first);
    await expect(submit("7")).rejects.toThrow("idempotency_conflict");
    expect(t.tables.activity_submissions).toHaveLength(2);
    expect(t.tables.learning_evidence).toHaveLength(2);
  });
  it.each([
    ["7.0000000001", 0, 1],
    ["x = 7", 1, 0],
  ] as const)("preserves the earlier score for %s on replay", async (rawResponse, score, prior) => {
    const t = runtime();
    const args = { ...t.args, rawResponse };
    const submit = () => submitPilotHandler(t.ctx as never, args as never, approved);
    expect(await submit()).toMatchObject({ score });
    const saved = t.tables.activity_submissions[0];
    expect(saved.submissionData.rawResponse).toBe(args.rawResponse);
    // Simulate a saved score from the earlier grader.
    saved.score = prior;
    saved.feedback = prior ? "Correct." : "Check your answer and try again.";
    expect(await submit()).toMatchObject({ score: prior, feedback: saved.feedback });
    expect(t.tables.activity_submissions).toHaveLength(1);
  });
  it("projects fresh equations after a miss, protects stale tabs, and replays exact receipts", async () => {
    const t = runtime();
    const read = () => readItems(t);
    const save = (changes: Record<string, unknown>) =>
      submitBoundedPracticeHandler(t.ctx as never, { ...t.args, ...changes } as never, approved);
    const first = (await read())[2];
    expect(first).toMatchObject({ attemptNumber: 1, prompt: t.args.prompt });
    const wrong = await save({ rawResponse: "8" });
    expect(wrong).toMatchObject({ score: 0, maxScore: 1 });
    const next = (await read())[2];
    expect(next).toMatchObject({
      attemptNumber: 2,
      prompt:
        "D lies on the perpendicular bisector of AB. DA = (1x + 5) cm and DB = (4x - 7) cm. Find x.",
    });
    expect(next).not.toHaveProperty("seed");
    expect(next).not.toHaveProperty("answer");
    expect(await read()).toEqual(await read());
    expect(await save({ rawResponse: "8" })).toEqual(wrong);
    await expect(save({ rawResponse: "8", prompt: next.prompt })).rejects.toThrow(
      "idempotency_conflict",
    );
    await expect(save({ rawResponse: "8", attemptNumber: 2 })).rejects.toThrow(
      "idempotency_conflict",
    );
    await expect(save({ idempotencyKey: "old-tab" })).rejects.toThrow("stale_question");
    await expect(
      save({ idempotencyKey: "unbound", attemptNumber: undefined, prompt: undefined }),
    ).rejects.toThrow("stale_question");
    await expect(
      save({ idempotencyKey: "edited", attemptNumber: 2, prompt: next.prompt + "0" }),
    ).rejects.toThrow("stale_question");
    expect(t.tables.activity_submissions).toHaveLength(1);
    const fresh = {
      rawResponse: "4",
      idempotencyKey: "new",
      attemptNumber: 2,
      prompt: next.prompt,
    };
    const result = await save(fresh);
    expect(result).toMatchObject({ score: 1, evidencePersisted: false });
    expect(t.tables.activity_submissions[1].submissionData).toMatchObject({
      seed: 440,
      difficulty: 1,
    });
    expect(t.tables.activities[0].generatorSeed).toBe(303);
    expect((await read())[2].prompt).not.toBe(next.prompt);
    expect(await save({ rawResponse: "8" })).toEqual(wrong);
    expect(await save(fresh)).toEqual(result);
    expect(t.tables.activity_submissions).toHaveLength(2);
    expect(t.tables.learning_evidence).toHaveLength(0);
    t.tables.activities[1].approval = undefined;
    expect(await read()).toEqual([]);
    await expect(save({ idempotencyKey: "withdrawn", attemptNumber: 3 })).rejects.toThrow(
      "unsupported_activity",
    );
  });

  it("restores only the latest missed equation alongside a fresh one", async () => {
    const t = runtime();
    const save = (changes: Record<string, unknown>) =>
      submitPilotHandler(t.ctx as never, { ...t.args, ...changes } as never, approved);
    const first = (await readItems(t))[2];
    await save({ rawResponse: "99" });
    const next = (await readItems(t))[2];
    expect(next).toMatchObject({ correctionPrompt: first.prompt, attemptNumber: 2 });
    expect(next.prompt).not.toBe(first.prompt);
    expect(next).not.toHaveProperty("answer");
    expect(next).not.toHaveProperty("seed");
    const missed = t.tables.activity_submissions[0];
    const saved = missed.gradedAt;
    delete missed.gradedAt;
    expect((await readItems(t))[2]).not.toHaveProperty("correctionPrompt");
    missed.gradedAt = saved;
    await save({
      rawResponse: "99",
      attemptNumber: 2,
      prompt: next.prompt,
      idempotencyKey: "second",
    });
    const resumed = (await readItems(t))[2];
    expect(resumed).toMatchObject({ correctionPrompt: next.prompt, attemptNumber: 3 });
    await expect(
      save({ attemptNumber: 3, prompt: first.prompt, idempotencyKey: "stale" }),
    ).rejects.toThrow("stale_question");
    expect(
      await save({
        attemptNumber: 3,
        prompt: next.prompt,
        idempotencyKey: "fix",
        rawResponse: "4",
        hintsUsed: 1,
      }),
    ).toMatchObject({ score: 1, evidencePersisted: false });
    const fresh = (await readItems(t))[2];
    expect(fresh).toMatchObject({ prompt: resumed.prompt, attemptNumber: 4 });
    expect(fresh).not.toHaveProperty("correctionPrompt");
    expect(t.tables.activity_submissions.at(-1)?.submissionData).toMatchObject({
      correction: true,
      hintsUsed: 1,
    });
    expect(t.tables.learning_evidence).toHaveLength(0);
  });

  it("skips repeated instructional equations, including aliases at another difficulty", async () => {
    const t = runtime();
    const read = () => readItems(t);
    t.tables.activities[1].generatorSeed = 305;
    t.tables.activities[1].generatorDifficulty = 0;
    t.tables.activities[2].generatorSeed = 440;
    const item = (await read())[2];
    expect(item.prompt).toBe(
      generatePerpendicularBisector({ nodeId, seed: 577, difficulty: 1 }).prompt,
    );
    await expect(submitPilotHandler(t.ctx as never, t.args as never, approved)).rejects.toThrow(
      "stale_question",
    );
    expect(t.tables.activity_submissions).toHaveLength(0);
  });

  it("keeps the first seed as the boundary and allows practice corrections on the last question", async () => {
    const t = runtime();
    const read = () => readItems(t);
    const save = (changes: Record<string, unknown>) =>
      submitPilotHandler(t.ctx as never, { ...t.args, ...changes } as never, approved);
    await save({ rawResponse: "0" });
    const original = t.tables.activity_submissions[0];
    t.tables.activities[0].generatorSeed = 440;
    // 29, 166 and 303 are consecutive positions in the same traversal.
    t.tables.activity_submissions.push({
      ...original,
      _id: "penultimate",
      attemptOrdinal: 957,
      submissionData: { ...original.submissionData, seed: 29 },
    });
    const last = (await read())[2];
    expect(last).toMatchObject({
      attemptNumber: 958,
      lastQuestion: true,
      prompt: generatePerpendicularBisector({ nodeId, seed: 166, difficulty: 1 }).prompt,
    });
    await save({
      prompt: last.prompt,
      attemptNumber: 958,
      idempotencyKey: "last",
      rawResponse: "0",
    });
    const retry = (await read())[2];
    expect(retry).toMatchObject({
      prompt: last.prompt,
      attemptNumber: 959,
      resume: "retry",
      lastQuestion: true,
    });
    expect(retry).not.toHaveProperty("correctionPrompt");
    const correction = {
      prompt: retry.prompt,
      attemptNumber: 959,
      idempotencyKey: "fix",
      rawResponse: "10",
    };
    expect(await save(correction)).toMatchObject({ score: 1, evidencePersisted: false });
    expect(t.tables.activity_submissions.at(-1)?.submissionData.correction).toBe(true);
    expect(await read()).toEqual([]);
    await expect(save({ attemptNumber: 960, idempotencyKey: "repeat" })).rejects.toThrow(
      "stale_question",
    );
    t.tables.activity_submissions.at(-1)!.submissionData.seed = -1;
    expect(await read()).toEqual([]);
  });

  it("does not count old retries as different questions or credit an unrelated receipt", async () => {
    const t = runtime();
    const first = await submitPilotHandler(t.ctx as never, t.args as never, approved);
    const submission = t.tables.activity_submissions[0];
    t.tables.learning_evidence.push({
      _id: "malformed",
      learnerId: "student",
      nodeId: "wrong-node",
      submissionId: first.submissionId,
      origin: "mastery_advantage",
      mode: "guided_practice",
      masteryBearing: true,
    });
    expect(await submitPilotHandler(t.ctx as never, t.args as never, approved)).toEqual(first);
    for (let i = 2; i <= 960; i++)
      t.tables.activity_submissions.push({
        ...submission,
        _id: "old" + i,
        attemptOrdinal: i,
        idempotencyKey: "old" + i,
      });
    const next = (await readItems(t))[2];
    expect(next).toMatchObject({
      attemptNumber: 961,
      prompt: generatePerpendicularBisector({ nodeId, seed: 440, difficulty: 1 }).prompt,
    });
  });

  it.each([
    { mode: "worked_example" },
    { activityId: nodeId + ".worked_example" },
    { submissionId: "missing" },
    { attemptOrdinal: 2 },
    { masteryBearing: true },
    { gradedEvidence: { isCorrect: true, score: 1, maxScore: 1 } },
    { occurredAt: "invalid" },
    { createdAt: 1, occurredAt: new Date(1).toISOString() },
    { idempotencyKey: " " },
  ])("grades without credit for an invalid teacher introduction %o", async (change) => {
    const t = runtime();
    const { receipt } = savedIntroduction(t);
    Object.assign(receipt, change);
    expect(await submitPilotHandler(t.ctx as never, t.args as never, approved)).toMatchObject({
      score: 1,
      evidencePersisted: false,
    });
    expect(t.tables.learning_evidence).toHaveLength(1);
    expect(t.tables.srs_cards).toEqual([]);
    expect(t.tables.srs_review_log).toEqual([]);
  });

  it("requires the same learner's graded Guided submission", async () => {
    for (const change of [
      { userId: "other" },
      { activityId: "worked_example" },
      { lessonId: "other" },
      { gradedAt: undefined },
      { submissionData: { mode: "worked_example" } },
    ]) {
      const t = runtime();
      Object.assign(savedIntroduction(t).source, change);
      expect(await submitPilotHandler(t.ctx as never, t.args as never, approved)).toMatchObject({
        score: 1,
        evidencePersisted: false,
      });
    }
  });

  it("lets an earlier teacher introduction qualify fresh work after many confirmations", async () => {
    const t = runtime();
    const { receipt } = savedIntroduction(t);
    t.tables.learning_evidence.unshift({
      ...receipt,
      _id: "worked",
      mode: "worked_example",
      occurredAt: "invalid",
    });
    for (let i = 0; i <= 1920; i++)
      t.tables.learning_evidence.push({
        _id: "teacher-" + i,
        learnerId: "student",
        nodeId,
        submissionId: "intro-" + i,
        activityId: nodeId + ".guided_practice",
        attemptOrdinal: i + 1,
        origin: "teacher_led",
        mode: "guided_practice",
        occurredAt: "2026-01-01T00:00:00.000Z",
        idempotencyKey: "teacher-" + i,
        masteryBearing: false,
      });
    expect(await submitPilotHandler(t.ctx as never, t.args as never, approved)).toMatchObject({
      score: 1,
      evidencePersisted: true,
    });
    expect(await getApprovedPilotHandler(t.ctx as never, "student" as never, approved)).toBe(
      "complete",
    );
  });

  it("preserves the perpendicular-bisector node identity", () => {
    expect(nodeId).toBe("math.im2.skill.1.1.perpendicular-bisector-equidistance");
  });
  it("records an authorized exact-source teacher exposure once", async () => {
    const t = runtime("guided_practice");
    t.tables.profiles.push(
      { _id: "teacher", role: "teacher", organizationId: "school" },
      { _id: "other", role: "teacher", organizationId: "school" },
    );
    t.tables.auth_credentials.push({
      _id: "teacher-credential",
      profileId: "teacher",
      role: "teacher",
      organizationId: "school",
      isActive: true,
    });
    t.tables.classes.push({ _id: "class", teacherId: "teacher", archived: false });
    t.tables.class_enrollments.push({
      _id: "enrollment",
      classId: "class",
      studentId: "student",
      status: "active",
      enrolledAt: 0,
    });
    t.tables.class_lessons.push({
      _id: "assignment",
      classId: "class",
      lessonId: "lesson",
      assignedAt: 0,
    });
    t.tables.activity_submissions.push({
      _id: "source",
      userId: "student",
      activityId: "activity",
      lessonId: "lesson",
      attemptOrdinal: 1,
      gradedAt: 1,
      submittedAt: 1,
    });
    t.tables.learning_evidence.push({
      _id: "guided-history",
      learnerId: "student",
      nodeId: nodeId,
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
      studentId: "student",
      classId: "class",
      submissionId: "source",
      idempotencyKey: "exposure",
    };
    const first = await recordTeacherExposureHandler(t.ctx as never, input as never, approved);
    expect(
      await recordTeacherExposureHandler(t.ctx as never, input as never, approved),
    ).toMatchObject({ evidenceId: first.evidenceId, replay: true });
    expect(t.tables.learning_evidence).toHaveLength(2);
    expect(t.tables.learning_evidence[1]).toMatchObject({
      nodeId,
      activityId: `${nodeId}.guided_practice`,
      masteryBearing: false,
    });
    await expect(
      recordTeacherExposureHandler(
        t.ctx as never,
        { ...input, teacherId: "other", idempotencyKey: "other" } as never,
        approved,
      ),
    ).rejects.toThrow("unauthorized_exposure");
  });
  it.each(["teacher", "student"])(
    "rejects new teacher evidence when the %s credential is disabled",
    async (disabledRole) => {
      const t = runtime("guided_practice");
      t.tables.profiles.push({ _id: "teacher", role: "teacher", organizationId: "school" });
      t.tables.auth_credentials.push({
        _id: "teacher-credential",
        profileId: "teacher",
        role: "teacher",
        organizationId: "school",
        isActive: disabledRole !== "teacher",
      });
      t.tables.auth_credentials[0].isActive = disabledRole !== "student";
      t.tables.classes.push({ _id: "class", teacherId: "teacher", archived: false });
      t.tables.class_enrollments.push({
        _id: "enrollment",
        classId: "class",
        studentId: "student",
        status: "active",
        enrolledAt: 0,
      });
      t.tables.class_lessons.push({
        _id: "assignment",
        classId: "class",
        lessonId: "lesson",
        assignedAt: 0,
      });
      t.tables.activity_submissions.push({
        _id: "source",
        userId: "student",
        activityId: "activity",
        lessonId: "lesson",
        attemptOrdinal: 1,
        gradedAt: 1,
        submittedAt: 1,
      });

      await expect(
        recordTeacherExposureHandler(
          t.ctx as never,
          {
            teacherId: "teacher",
            studentId: "student",
            classId: "class",
            submissionId: "source",
            idempotencyKey: "teacher",
          } as never,
          approved,
        ),
      ).rejects.toThrow("unauthorized_exposure");
      expect(t.tables.learning_evidence).toEqual([]);
    },
  );
  it("fails closed for the current draft curriculum", async () => {
    const t = runtime();
    await expect(submitPilotHandler(t.ctx as never, t.args as never)).rejects.toThrow(
      "unpublished_curriculum",
    );
    expect(await getApprovedPilotHandler(t.ctx as never)).toEqual([]);
  });
  it("rejects a student whose credential identity does not match the profile", async () => {
    const t = runtime();
    t.tables.auth_credentials[0].organizationId = "another-school";
    expect(await getApprovedPilotHandler(t.ctx as never, "student" as never, approved)).toEqual([]);
    await expect(submitPilotHandler(t.ctx as never, t.args as never, approved)).rejects.toThrow(
      "inactive_student",
    );
    expect(t.tables.activity_submissions).toEqual([]);
  });
  it("does not restore credit issued before a valid Guided confirmation", async () => {
    const t = runtime();
    const { receipt } = savedIntroduction(t);
    const submit = () => submitPilotHandler(t.ctx as never, t.args as never, approved);
    const first = await submit();
    expect(first.evidencePersisted).toBe(true);
    const original = structuredClone(receipt);
    const submittedAt = t.tables.activity_submissions[1].submittedAt;
    for (const invalid of [
      { mode: "worked_example" },
      { createdAt: submittedAt + 1, occurredAt: new Date(submittedAt + 1).toISOString() },
    ]) {
      Object.assign(receipt, original, invalid);
      const saved = structuredClone(t.tables);
      expect.soft(await submit()).toEqual({ ...first, evidencePersisted: false });
      expect
        .soft(await getApprovedPilotHandler(t.ctx as never, "student" as never, approved))
        .toHaveLength(3);
      expect(t.tables).toEqual(saved);
    }
    Object.assign(receipt, original);
    expect(await submit()).toEqual(first);
  });

  it("writes one exact-node receipt on replay and checks it again on reload", async () => {
    const t = runtime();
    savedIntroduction(t);
    const first = await submitPilotHandler(t.ctx as never, t.args as never, approved);
    const replay = await submitPilotHandler(t.ctx as never, t.args as never, approved);
    expect(first).toMatchObject({ kind: "graded", score: 1, evidencePersisted: true });
    expect(replay).toEqual(first);
    expect(t.tables.activity_submissions).toHaveLength(2);
    expect(t.tables.learning_evidence).toHaveLength(2);
    expect(t.tables.learning_evidence[1]).toMatchObject({
      learnerId: "student",
      nodeId,
      mode: "independent_practice",
    });
    const read = (publication = approved) =>
      getApprovedPilotHandler(t.ctx as never, "student" as never, publication);
    const saved = structuredClone(t.tables);
    expect(await read()).toBe("complete");
    expect(await read()).toBe("complete");
    expect(t.tables).toEqual(saved);
    expect(await getApprovedPilotHandler(t.ctx as never, "student" as never)).toEqual([]);
    expect(
      await read({
        ...approved,
        nodes: [{ ...approved.nodes[0], independentPracticeReady: false }],
      }),
    ).toEqual([]);
    expect(
      await read({
        ...approved,
        blueprints: [{ ...approved.blueprints[0], metadata: { independentPracticeReady: false } }],
      }),
    ).toEqual([]);
    t.tables.activities[1].approval.status = "rejected";
    expect(await read()).toEqual([]);
    t.tables.activities[1].approval.status = "approved";
    t.tables.activities[0].srsEligible = false;
    expect(await read()).toEqual([]);
    t.tables.activities[0].srsEligible = true;
    t.tables.auth_credentials[0].isActive = false;
    expect(await read()).toEqual([]);
    t.tables.auth_credentials[0].isActive = true;
    const receipt = t.tables.learning_evidence[1];
    for (const change of [
      { learnerId: "someone-else" },
      { activityId: nodeId + ".guided_practice" },
      { submissionId: "another-submission" },
      { idempotencyKey: "another-key" },
      { attemptOrdinal: 2 },
      { masteryBearing: false },
      { gradedEvidence: { score: 0, maxScore: 1, isCorrect: true } },
    ]) {
      t.tables.learning_evidence[1] = { ...receipt, ...change };
      expect(await read()).toHaveLength(3);
    }
    t.tables.learning_evidence[1] = receipt;
    const response = t.tables.activity_submissions[1].submissionData;
    for (const change of [{ hintsUsed: 1 }, { revealStepsSeen: 1 }, { correction: true }]) {
      t.tables.activity_submissions[1].submissionData = { ...response, ...change };
      expect(await read()).toHaveLength(3);
    }
    t.tables.activity_submissions[1].submissionData = response;
    response.seed = -1;
    expect(await read()).toEqual([]);
  });
  it("resumes only saved instruction for this learner and this edition without awarding mastery", async () => {
    const t = runtime();
    const save = (activityId: string, rawResponse: string, idempotencyKey: string) =>
      submitPilotHandler(
        t.ctx as never,
        {
          userId: t.args.userId,
          activityId,
          rawResponse,
          idempotencyKey,
          hintsUsed: Number(idempotencyKey === "help"),
          revealStepsSeen: 0,
        } as never,
        approved,
      );
    const resume = async () =>
      (await readItems(t)).map((item) => ("resume" in item ? item.resume : undefined));
    expect(await resume()).toEqual([undefined, undefined, undefined]);
    await save("worked_example", "", "worked");
    expect(await resume()).toEqual([undefined, "next", undefined]);
    await save("guided_practice", "-999", "miss");
    expect(await resume()).toEqual([undefined, "retry", undefined]);
    const answer = generatePerpendicularBisector({ nodeId, seed: 202, difficulty: 1 })
      .expectedAnswer.response;
    await save("guided_practice", String(answer), "help");
    expect(await resume()).toEqual([undefined, undefined, "next"]);
    expect((await readItems(t))[2]).toMatchObject({ attemptNumber: 1 });
    await save("guided_practice", "-999", "review");
    expect(await resume()).toEqual([undefined, undefined, "next"]);
    t.tables.activities[2].generatorSeed++;
    expect(await resume()).toEqual([undefined, "next", undefined]);
    t.tables.activities[2].generatorSeed--;
    t.tables.activity_submissions[0].userId = "other";
    expect(await resume()).toEqual([undefined, undefined, undefined]);
    expect(t.tables.learning_evidence).toEqual([]);
    expect(t.tables.srs_cards).toEqual([]);
  });

  it("stores guided assistance without mastery evidence", async () => {
    const t = runtime("guided_practice");
    const result = await submitPilotHandler(
      t.ctx as never,
      { ...t.args, hintsUsed: 1 } as never,
      approved,
    );
    expect(result.evidencePersisted).toBe(false);
    expect(t.tables.learning_evidence).toEqual([]);
  });
  it("rejects a conflicting retry", async () => {
    const t = runtime();
    await submitPilotHandler(t.ctx as never, t.args as never, approved);
    await expect(
      submitPilotHandler(t.ctx as never, { ...t.args, rawResponse: "99" } as never, approved),
    ).rejects.toThrow("idempotency_conflict");
  });
  it("keeps the missed attempt and the unassisted correction as separate evidence", async () => {
    const t = runtime();
    savedIntroduction(t);
    const wrong = await submitPilotHandler(
      t.ctx as never,
      { ...t.args, rawResponse: "99", idempotencyKey: "wrong" } as never,
      approved,
    );
    const same = await submitPilotHandler(
      t.ctx as never,
      { ...t.args, attemptNumber: 2, idempotencyKey: "correction" } as never,
      approved,
    );
    expect(same).toMatchObject({ score: 1, evidencePersisted: false });
    expect(t.tables.srs_review_log).toHaveLength(1);
    const right = await submitPilotHandler(
      t.ctx as never,
      {
        ...t.args,
        idempotencyKey: "right",
        attemptNumber: 3,
        prompt:
          "D lies on the perpendicular bisector of AB. DA = (1x + 5) cm and DB = (4x - 7) cm. Find x.",
        rawResponse: "4",
      } as never,
      approved,
    );
    expect(wrong).toMatchObject({ score: 0, evidencePersisted: true });
    expect(right).toMatchObject({ score: 1, evidencePersisted: true });
    expect(t.tables.activity_submissions.slice(1).map((row) => row.attemptOrdinal)).toEqual([
      1, 2, 3,
    ]);
    expect(t.tables.learning_evidence).toHaveLength(3);
  });
});

describe("IM2 real pilot evidence flow", () => {
  it.each(["guided_practice", "independent_practice"])(
    "does not invent evidence on replay for %s",
    async (mode) => {
      const t = runtime(mode);
      const first = await submitPilotHandler(t.ctx as never, t.args as never, approved);
      expect(first.evidencePersisted).toBe(false);
      expect(t.tables.learning_evidence).toEqual([]);
      const replay = await submitPilotHandler(t.ctx as never, t.args as never, approved);
      expect(replay).toEqual(first);
      expect(t.tables.learning_evidence).toEqual([]);
      expect(t.tables.srs_review_log).toEqual([]);
    },
  );

  it("uses actual writers and literal mathematics through teacher confirmation and SRS replay", async () => {
    const t = runtime("worked_example");
    t.tables.activities[0].generatorSeed = 60;
    t.tables.activities.push(
      ...["guided_practice", "independent_practice"].map((mode) => ({
        ...t.tables.activities[0],
        _id: mode,
        stableActivityId: `${nodeId}.${mode}`,
        learningEvidenceMode: mode,
        generatorSeed: mode === "independent_practice" ? 303 : 60,
        srsEligible: mode === "independent_practice",
      })),
    );
    t.tables.profiles.push({ _id: "teacher", role: "teacher", organizationId: "school" });
    t.tables.auth_credentials.push({
      _id: "teacher-credential",
      profileId: "teacher",
      role: "teacher",
      organizationId: "school",
      isActive: true,
    });
    t.tables.classes.push({ _id: "class", teacherId: "teacher", archived: false });
    t.tables.class_enrollments.push({
      _id: "enrollment",
      classId: "class",
      studentId: "student",
      status: "active",
      enrolledAt: 0,
    });
    t.tables.class_lessons.push({
      _id: "assignment",
      classId: "class",
      lessonId: "lesson",
      assignedAt: 0,
    });
    const ackArgs = { ...t.args, rawResponse: "", idempotencyKey: "worked" };
    const ack = await submitPilotHandler(t.ctx as never, ackArgs as never, approved);
    expect(ack.kind).toBe("acknowledged");
    expect(t.tables.learning_evidence).toEqual([]);
    expect(await submitPilotHandler(t.ctx as never, ackArgs as never, approved)).toEqual(ack);
    // DA = 3x + 2, DB = 5x - 6. Equal distances give x = 4 and DA = DB = 14 cm.
    const guidedArgs = {
      ...t.args,
      activityId: "guided_practice",
      idempotencyKey: "guided",
      rawResponse: "4",
    };
    const guided = await submitPilotHandler(t.ctx as never, guidedArgs as never, approved);
    expect(guided).toMatchObject({ score: 1, maxScore: 1, evidencePersisted: false });
    const teacherArgs = {
      teacherId: "teacher",
      studentId: "student",
      classId: "class",
      submissionId: guided.submissionId,
      idempotencyKey: "teacher",
    };
    const teacher = await recordTeacherExposureHandler(
      t.ctx as never,
      teacherArgs as never,
      approved,
    );
    expect(
      await recordTeacherExposureHandler(t.ctx as never, teacherArgs as never, approved),
    ).toEqual({ ...teacher, replay: true });
    expect(await submitPilotHandler(t.ctx as never, guidedArgs as never, approved)).toEqual(guided);
    const independentArgs = {
      ...t.args,
      activityId: "independent_practice",
      idempotencyKey: "independent-wrong",
      prompt:
        "D lies on the perpendicular bisector of AB. DA = (3x + 4) cm and DB = (5x - 10) cm. Find x.",
      attemptNumber: 1,
      rawResponse: "5",
    };
    const wrong = await submitPilotHandler(t.ctx as never, independentArgs as never, approved);
    expect(wrong).toMatchObject({ score: 0, maxScore: 1, evidencePersisted: true });
    expect(await submitPilotHandler(t.ctx as never, independentArgs as never, approved)).toEqual(
      wrong,
    );
    await expect(
      submitPilotHandler(
        t.ctx as never,
        { ...independentArgs, rawResponse: "4" } as never,
        approved,
      ),
    ).rejects.toThrow("idempotency_conflict");
    const assisted = {
      ...independentArgs,
      rawResponse: "7",
      hintsUsed: 1,
      attemptNumber: 2,
      idempotencyKey: "after-distance-review",
    };
    const beforeHelp = structuredClone(t.tables.srs_cards);
    const afterHelp = await submitBoundedPracticeHandler(
      t.ctx as never,
      assisted as never,
      approved,
    );
    expect(afterHelp).toMatchObject({ score: 1, maxScore: 1, evidencePersisted: false });
    expect(await submitBoundedPracticeHandler(t.ctx as never, assisted as never, approved)).toEqual(
      afterHelp,
    );
    await expect(
      submitBoundedPracticeHandler(
        t.ctx as never,
        { ...assisted, hintsUsed: 0 } as never,
        approved,
      ),
    ).rejects.toThrow("idempotency_conflict");
    expect(t.tables.activity_submissions.at(-1)).toMatchObject({
      attemptOrdinal: 2,
      submissionData: { hintsUsed: 1 },
    });
    expect(t.tables.srs_cards).toEqual(beforeHelp);
    expect(t.tables.srs_review_log).toHaveLength(1);
    expect(t.tables.learning_evidence).toHaveLength(2);
    expect(
      await getApprovedPilotHandler(t.ctx as never, "student" as never, approved),
    ).toHaveLength(3);
    const correctArgs = {
      ...independentArgs,
      rawResponse: "4",
      attemptNumber: 3,
      prompt:
        "D lies on the perpendicular bisector of AB. DA = (1x + 5) cm and DB = (4x - 7) cm. Find x.",
      idempotencyKey: "independent-correct",
    };
    const correct = await submitPilotHandler(t.ctx as never, correctArgs as never, approved);
    expect(correct).toMatchObject({ score: 1, maxScore: 1, evidencePersisted: true });
    expect(await submitPilotHandler(t.ctx as never, correctArgs as never, approved)).toEqual(
      correct,
    );
    expect(t.tables.activity_submissions).toHaveLength(5);
    expect(t.tables.learning_evidence.map((row) => row.origin)).toEqual([
      "teacher_led",
      "mastery_advantage",
      "mastery_advantage",
    ]);
    expect(t.tables.srs_cards).toHaveLength(1);
    expect(t.tables.srs_cards[0]).toMatchObject({
      studentId: "student",
      objectiveId: nodeId,
      reps: 2,
    });
    expect(t.tables.srs_review_log).toHaveLength(2);
  });

  it("keeps practice available until a correct Independent submission has accepted exact evidence", async () => {
    const t = runtime("worked_example");
    t.tables.activities[0].generatorSeed = 60;
    t.tables.activities.push(
      ...["guided_practice", "independent_practice"].map((mode) => ({
        ...t.tables.activities[0],
        _id: mode,
        stableActivityId: `${nodeId}.${mode}`,
        learningEvidenceMode: mode,
        generatorSeed: mode === "independent_practice" ? 303 : 60,
        srsEligible: mode === "independent_practice",
      })),
    );

    const early = await submitPilotHandler(
      t.ctx as never,
      {
        ...t.args,
        activityId: "independent_practice",
        idempotencyKey: "early",
        attemptNumber: 1,
        prompt:
          "D lies on the perpendicular bisector of AB. DA = (3x + 4) cm and DB = (5x - 10) cm. Find x.",
        rawResponse: "7",
      } as never,
      approved,
    );
    expect(early).toMatchObject({ score: 1, evidencePersisted: false });
    t.tables.learning_evidence.push({
      _id: "malformed",
      learnerId: "student",
      submissionId: early.submissionId,
      nodeId: "wrong-node",
      activityId: `${nodeId}.independent_practice`,
      attemptOrdinal: 1,
      origin: "mastery_advantage",
      mode: "guided_practice",
      occurredAt: new Date().toISOString(),
      idempotencyKey: "malformed",
      masteryBearing: true,
      createdAt: 1,
    });
    expect(
      await getApprovedPilotHandler(t.ctx as never, "student" as never, approved),
    ).toHaveLength(3);

    t.tables.profiles.push({ _id: "teacher", role: "teacher", organizationId: "school" });
    t.tables.auth_credentials.push({
      _id: "teacher-credential",
      profileId: "teacher",
      role: "teacher",
      organizationId: "school",
      isActive: true,
    });
    t.tables.classes.push({ _id: "class", teacherId: "teacher", archived: false });
    t.tables.class_enrollments.push({
      _id: "enrollment",
      classId: "class",
      studentId: "student",
      status: "active",
      enrolledAt: 0,
    });
    t.tables.class_lessons.push({
      _id: "assignment",
      classId: "class",
      lessonId: "lesson",
      assignedAt: 0,
    });
    const guided = await submitPilotHandler(
      t.ctx as never,
      {
        ...t.args,
        activityId: "guided_practice",
        idempotencyKey: "guided",
        rawResponse: "4",
      } as never,
      approved,
    );
    await recordTeacherExposureHandler(
      t.ctx as never,
      {
        teacherId: "teacher",
        studentId: "student",
        classId: "class",
        submissionId: guided.submissionId,
        idempotencyKey: "teacher",
      } as never,
      approved,
    );
    const accepted = await submitPilotHandler(
      t.ctx as never,
      {
        ...t.args,
        activityId: "independent_practice",
        idempotencyKey: "accepted",
        attemptNumber: 2,
        prompt:
          "D lies on the perpendicular bisector of AB. DA = (1x + 5) cm and DB = (4x - 7) cm. Find x.",
        rawResponse: "4",
      } as never,
      approved,
    );
    expect(accepted).toMatchObject({ score: 1, evidencePersisted: true });
    await expect(
      submitPilotHandler(
        t.ctx as never,
        {
          ...t.args,
          activityId: "independent_practice",
          rawResponse: "6",
          attemptNumber: 3,
          prompt:
            "D lies on the perpendicular bisector of AB. DA = (3x + 2) cm and DB = (5x - 10) cm. Find x.",
          idempotencyKey: "after-completion",
        } as never,
        approved,
      ),
    ).rejects.toThrow("stale_question");
    expect(await getApprovedPilotHandler(t.ctx as never, "student" as never, approved)).toBe(
      "complete",
    );
  });
});

describe("IM2 teacher source revalidation", () => {
  it.each(["organization", "component"])(
    "rejects invalid %s state after an actual Guided submission",
    async (invalid) => {
      const t = runtime("guided_practice");
      t.tables.profiles[0].organizationId = "school";
      t.tables.profiles.push({
        _id: "teacher",
        role: "teacher",
        organizationId: invalid === "organization" ? "another-school" : "school",
      });
      t.tables.auth_credentials.push({
        _id: "teacher-credential",
        profileId: "teacher",
        role: "teacher",
        organizationId: invalid === "organization" ? "another-school" : "school",
        isActive: true,
      });
      t.tables.classes.push({ _id: "class", teacherId: "teacher", archived: false });
      t.tables.class_enrollments.push({
        _id: "enrollment",
        classId: "class",
        studentId: "student",
        status: "active",
        enrolledAt: 0,
      });
      t.tables.class_lessons.push({
        _id: "assignment",
        classId: "class",
        lessonId: "lesson",
        assignedAt: 0,
      });
      const source = await submitPilotHandler(t.ctx as never, t.args as never, approved);
      if (invalid === "component") t.tables.activities[0].componentKey = "different-component";
      await expect(
        recordTeacherExposureHandler(
          t.ctx as never,
          {
            teacherId: "teacher",
            studentId: "student",
            classId: "class",
            submissionId: source.submissionId,
            idempotencyKey: "teacher",
          } as never,
          approved,
        ),
      ).rejects.toThrow(
        invalid === "organization" ? "unauthorized_exposure" : "invalid_source_submission",
      );
      expect(t.tables.learning_evidence).toEqual([]);
    },
  );

  it("rejects publication withdrawal after an actual Guided submission", async () => {
    const t = runtime("guided_practice");
    t.tables.profiles.push({ _id: "teacher", role: "teacher", organizationId: "school" });
    t.tables.auth_credentials.push({
      _id: "teacher-credential",
      profileId: "teacher",
      role: "teacher",
      organizationId: "school",
      isActive: true,
    });
    t.tables.classes.push({ _id: "class", teacherId: "teacher", archived: false });
    t.tables.class_enrollments.push({
      _id: "enrollment",
      classId: "class",
      studentId: "student",
      status: "active",
      enrolledAt: 0,
    });
    t.tables.class_lessons.push({
      _id: "assignment",
      classId: "class",
      lessonId: "lesson",
      assignedAt: 0,
    });
    const source = await submitPilotHandler(t.ctx as never, t.args as never, approved);
    const withdrawn = {
      ...approved,
      blueprints: [{ ...approved.blueprints[0], reviewStatus: "draft" }],
    };
    await expect(
      recordTeacherExposureHandler(
        t.ctx as never,
        {
          teacherId: "teacher",
          studentId: "student",
          classId: "class",
          submissionId: source.submissionId,
          idempotencyKey: "teacher",
        } as never,
        withdrawn as never,
      ),
    ).rejects.toThrow("unpublished_curriculum");
    expect(t.tables.learning_evidence).toEqual([]);
  });

  it.each(["lessonId", "assignmentId"])(
    "rejects teacher evidence for a Guided submission linked to another %s",
    async (field) => {
      const t = runtime("guided_practice");
      t.tables.profiles.push({ _id: "teacher", role: "teacher", organizationId: "school" });
      t.tables.auth_credentials.push({
        _id: "teacher-credential",
        profileId: "teacher",
        role: "teacher",
        organizationId: "school",
        isActive: true,
      });
      t.tables.classes.push({ _id: "class", teacherId: "teacher", archived: false });
      t.tables.class_enrollments.push({
        _id: "enrollment",
        classId: "class",
        studentId: "student",
        status: "active",
        enrolledAt: 0,
      });
      t.tables.class_lessons.push({
        _id: "assignment",
        classId: "class",
        lessonId: "lesson",
        assignedAt: 0,
      });
      const source = await submitPilotHandler(t.ctx as never, t.args as never, approved);
      t.tables.activity_submissions[0][field] = "another-record";

      await expect(
        recordTeacherExposureHandler(
          t.ctx as never,
          {
            teacherId: "teacher",
            studentId: "student",
            classId: "class",
            submissionId: source.submissionId,
            idempotencyKey: "teacher",
          } as never,
          approved,
        ),
      ).rejects.toThrow("invalid_source_assignment");
      expect(t.tables.learning_evidence).toEqual([]);
    },
  );

  it.each([
    ["nodeId", "wrong-node"],
    ["activityId", "wrong-activity"],
    ["attemptOrdinal", 2],
    ["mode", "worked_example"],
    ["masteryBearing", true],
  ])("rejects a same-source replay with a noncanonical %s", async (field, value) => {
    const t = runtime("guided_practice");
    t.tables.profiles.push({ _id: "teacher", role: "teacher", organizationId: "school" });
    t.tables.auth_credentials.push({
      _id: "teacher-credential",
      profileId: "teacher",
      role: "teacher",
      organizationId: "school",
      isActive: true,
    });
    t.tables.classes.push({ _id: "class", teacherId: "teacher", archived: false });
    t.tables.class_enrollments.push({
      _id: "enrollment",
      classId: "class",
      studentId: "student",
      status: "active",
      enrolledAt: 0,
    });
    t.tables.class_lessons.push({
      _id: "assignment",
      classId: "class",
      lessonId: "lesson",
      assignedAt: 0,
    });
    const source = await submitPilotHandler(t.ctx as never, t.args as never, approved);
    t.tables.learning_evidence.push({
      _id: "bad-teacher",
      learnerId: "student",
      submissionId: source.submissionId,
      nodeId,
      activityId: `${nodeId}.guided_practice`,
      attemptOrdinal: 1,
      origin: "teacher_led",
      mode: "guided_practice",
      occurredAt: new Date().toISOString(),
      idempotencyKey: "teacher",
      masteryBearing: false,
      createdAt: 1,
      [field]: value,
    });
    await expect(
      recordTeacherExposureHandler(
        t.ctx as never,
        {
          teacherId: "teacher",
          studentId: "student",
          classId: "class",
          submissionId: source.submissionId,
          idempotencyKey: "teacher",
        } as never,
        approved,
      ),
    ).rejects.toThrow("idempotency_conflict");
  });

  it("rejects a reused idempotency key before a valid same-source replay", async () => {
    const t = runtime("guided_practice");
    t.tables.profiles.push({ _id: "teacher", role: "teacher", organizationId: "school" });
    t.tables.auth_credentials.push({
      _id: "teacher-credential",
      profileId: "teacher",
      role: "teacher",
      organizationId: "school",
      isActive: true,
    });
    t.tables.classes.push({ _id: "class", teacherId: "teacher", archived: false });
    t.tables.class_enrollments.push({
      _id: "enrollment",
      classId: "class",
      studentId: "student",
      status: "active",
      enrolledAt: 0,
    });
    t.tables.class_lessons.push({
      _id: "assignment",
      classId: "class",
      lessonId: "lesson",
      assignedAt: 0,
    });
    const source = await submitPilotHandler(t.ctx as never, t.args as never, approved);
    t.tables.learning_evidence.push(
      {
        _id: "valid-teacher",
        learnerId: "student",
        submissionId: source.submissionId,
        nodeId,
        activityId: `${nodeId}.guided_practice`,
        attemptOrdinal: 1,
        origin: "teacher_led",
        mode: "guided_practice",
        occurredAt: new Date().toISOString(),
        idempotencyKey: "original",
        masteryBearing: false,
        createdAt: 1,
      },
      {
        _id: "other-source",
        learnerId: "student",
        submissionId: "another-submission",
        nodeId,
        activityId: `${nodeId}.guided_practice`,
        attemptOrdinal: 1,
        origin: "teacher_led",
        mode: "guided_practice",
        occurredAt: new Date().toISOString(),
        idempotencyKey: "reused",
        masteryBearing: false,
        createdAt: 1,
      },
    );
    await expect(
      recordTeacherExposureHandler(
        t.ctx as never,
        {
          teacherId: "teacher",
          studentId: "student",
          classId: "class",
          submissionId: source.submissionId,
          idempotencyKey: "reused",
        } as never,
        approved,
      ),
    ).rejects.toThrow("idempotency_conflict");
  });
});
