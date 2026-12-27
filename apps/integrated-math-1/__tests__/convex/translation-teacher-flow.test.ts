import { afterEach, describe, expect, it, vi } from "vitest";
import type { MutationCtx, QueryCtx } from "@/convex/_generated/server";
import type { Id } from "@/convex/_generated/dataModel";
import {
  generateIM1VerbalToNumericalOutput,
  projectIM1VerbalToNumerical,
} from "@math-platform/math-content/knowledge-space";

vi.mock("@/curriculum/skill-graph/nodes.json", () => ({
  default: {
    nodes: [
      {
        id: "math.im1.skill.1.1.translate-verbal-descriptions-into-correct-numerical-express",
        kind: "skill",
        reviewStatus: "approved",
        independentPracticeReady: true,
      },
    ],
  },
}));
vi.mock("@/curriculum/skill-graph/blueprints.json", () => ({
  default: {
    blueprints: [
      {
        nodeId: "math.im1.skill.1.1.translate-verbal-descriptions-into-correct-numerical-express",
        reviewStatus: "approved",
      },
    ],
  },
}));
import {
  getApprovedTranslationPilotHandler,
  getTeacherTranslationExposureCandidates,
  IM1_TRANSLATION_NODE_ID as nodeId,
  recordTeacherTranslationExposureHandler,
  submitTranslationPilotHandler,
} from "@/convex/activities";

import items from "@/curriculum/lesson-practice.json";
import { getTeacherDashboardData } from "@/convex/teacher";
import { invoke } from "../helpers/database";

type Row = Record<string, unknown>;
function store() {
  const rows: Record<string, Row[]> = {
    profiles: [
      { _id: "teacher", role: "teacher", username: "teacher", organizationId: "school" },
      {
        _id: "student",
        role: "student",
        displayName: "Ari",
        username: "student",
        organizationId: "school",
      },
    ],
    auth_credentials: ["student", "teacher"].map((role) => ({
      profileId: role,
      username: role,
      role,
      organizationId: "school",
      isActive: true,
    })),
    classes: [{ _id: "class", teacherId: "teacher", name: "Algebra", archived: false }],
    lessons: [{ _id: "lesson", slug: "module-1-lesson-1", title: "Expressions" }],
    class_lessons: [{ classId: "class", lessonId: "lesson", assignedAt: 0 }],
    class_enrollments: [
      { classId: "class", studentId: "student", status: "active", enrolledAt: 0 },
    ],
    activities: ["guided_practice", "independent_practice"].map((mode, index) => ({
      _id: mode,
      stableActivityId: `${nodeId}.${mode}`,
      masteryNodeId: nodeId,
      learningEvidenceMode: mode,
      componentKey: "fill-in-the-blank",
      approval: { status: "approved" },
      generatorSeed: index ? 1103 : 1110,
      generatorDifficulty: 1,
      srsEligible: true,
    })),
    activity_submissions: [],
    learning_evidence: [],
    srs_cards: [],
    srs_review_log: [],
  };
  let sequence = 0;
  const db = {
    get: async (id: string) =>
      Object.values(rows)
        .flat()
        .find((row) => row._id === id) ?? null,
    query: (table: string) => ({
      withIndex(_name: string, build: (query: unknown) => void) {
        let matches = [...rows[table]];
        const query = {
          eq(field: string, value: unknown) {
            matches = matches.filter((row) => row[field] === value);
            return query;
          },
        };
        build(query);
        const result = {
          async *[Symbol.asyncIterator]() {
            yield* matches;
          },
          collect: async () => matches,
          take: async (count: number) => matches.slice(0, count),
          unique: async () => {
            if (matches.length > 1) throw new Error("Not unique");
            return matches[0] ?? null;
          },
          first: async () => matches[0] ?? null,
          order: (order: string) => {
            matches.sort(
              (a, b) =>
                (Number(a.attemptOrdinal ?? 0) - Number(b.attemptOrdinal ?? 0)) *
                (order === "desc" ? -1 : 1),
            );
            return result;
          },
        };
        return result;
      },
    }),
    insert: async (table: string, value: Row) => {
      const id = `${table}_${++sequence}`;
      rows[table].push({ _id: id, _creationTime: Date.now(), ...value });
      return id;
    },
    patch: async (id: string, value: Row) => {
      Object.assign(
        Object.values(rows)
          .flat()
          .find((row) => row._id === id)!,
        value,
      );
    },
  };
  return { rows, ctx: { db } as unknown as MutationCtx };
}
const candidates = (ctx: MutationCtx) =>
  (
    getTeacherTranslationExposureCandidates as unknown as {
      _handler: (
        ctx: QueryCtx,
        args: { teacherId: Id<"profiles">; classId: Id<"classes"> },
      ) => Promise<Array<{ submissionId: string; answer: string }>>;
    }
  )._handler(ctx, { teacherId: "teacher" as Id<"profiles">, classId: "class" as Id<"classes"> });
const attempt = (
  ctx: MutationCtx,
  mode: "guided_practice" | "independent_practice",
  key: string,
  changes: { hintsUsed?: number; rawResponse?: string; seed?: number; attemptNumber?: number } = {},
) => {
  const {
    seed = mode === "guided_practice" ? 1110 : 1103,
    attemptNumber = 1,
    ...response
  } = changes;
  const input = { nodeId, seed, difficulty: 1 };
  return submitTranslationPilotHandler(ctx, {
    userId: "student" as Id<"profiles">,
    activityId: mode as Id<"activities">,
    idempotencyKey: key,
    rawResponse: (
      generateIM1VerbalToNumericalOutput(input).data.acceptedExpressions as string[]
    )[0],
    ...(mode === "independent_practice" && {
      attemptNumber,
      prompt: projectIM1VerbalToNumerical(input, mode, `${nodeId}.${mode}`).props.template,
    }),
    hintsUsed: 0,
    revealStepsSeen: 0,
    ...response,
  });
};
afterEach(() => vi.useRealTimers());

describe("real IM1 Guided and teacher history flow", () => {
  async function completedBeforeConfirmation() {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-09-07T00:00:00Z"));
    const { ctx, rows } = store();
    const studentId = "student" as Id<"profiles">;
    const load = () => getApprovedTranslationPilotHandler(ctx, { studentId });
    rows.activities.push({
      ...rows.activities[0],
      _id: "worked_example",
      stableActivityId: `${nodeId}.worked_example`,
      learningEvidenceMode: "worked_example",
      generatorSeed: 1101,
      srsEligible: false,
    });
    const guided = await attempt(ctx, "guided_practice", "guided");
    const early = await attempt(ctx, "independent_practice", "before");
    expect(early).toMatchObject({ score: 1, masteryBearing: false });
    expect(await load()).toEqual([]);
    vi.setSystemTime(new Date("2026-09-07T00:01:00Z"));
    await recordTeacherTranslationExposureHandler(ctx, {
      teacherId: "teacher" as Id<"profiles">,
      studentId,
      classId: "class" as Id<"classes">,
      submissionId: guided.submissionId,
      idempotencyKey: "teacher",
    });
    vi.setSystemTime(new Date("2026-09-07T00:02:00Z"));
    return { ctx, rows, load, early };
  }

  it("offers Independent alone after confirmation without changing the earlier exercise", async () => {
    const { ctx, rows, load, early } = await completedBeforeConfirmation();
    expect(await load()).toMatchObject([
      { mode: "independent_practice", activityId: "independent_practice" },
    ]);
    expect(await attempt(ctx, "independent_practice", "before")).toEqual(early);
    expect(rows.srs_cards).toEqual([]);
    expect(rows.learning_evidence).toHaveLength(3);
    expect(
      await attempt(ctx, "independent_practice", "assisted", {
        hintsUsed: 1,
        seed: 1121,
        attemptNumber: 2,
      }),
    ).toMatchObject({
      masteryBearing: false,
    });
    expect(await load()).toMatchObject([{ mode: "independent_practice" }]);
    await expect(
      attempt(ctx, "independent_practice", "same", { seed: 1121, attemptNumber: 3 }),
    ).rejects.toThrow("stale_question");
    expect(
      await attempt(ctx, "independent_practice", "clean", { seed: 1126, attemptNumber: 3 }),
    ).toMatchObject({
      masteryBearing: true,
    });
    expect(await load()).toEqual([]);
    expect(rows.srs_cards).toHaveLength(1);
    expect(rows.srs_review_log).toHaveLength(1);
  });

  it.each([
    { mode: "worked_example" },
    { activityId: "other" },
    { attemptOrdinal: 2 },
    { submissionId: "missing" },
    { masteryBearing: true },
    { gradedEvidence: { score: 1 } },
    { occurredAt: "2026-09-06T00:00:00Z" },
    { occurredAt: "2026-09-07T00:01:00+00:00" },
  ])(
    "rejects an invalid teacher record for a new Independent grade and replay %j",
    async (change) => {
      const { ctx, rows, load } = await completedBeforeConfirmation();
      Object.assign(rows.learning_evidence[2], change);
      expect(await load()).toEqual([]);
      const fresh = () =>
        attempt(ctx, "independent_practice", "fresh", { seed: 1121, attemptNumber: 2 });
      expect(await fresh()).toMatchObject({ score: 1, masteryBearing: false });
      expect(rows.srs_cards).toEqual([]);
      expect(rows.srs_review_log).toEqual([]);
      rows.learning_evidence[3].masteryBearing = true;
      expect(await fresh()).toMatchObject({ score: 1, masteryBearing: false });
    },
  );

  it.each(["guided_practice", "independent_practice"] as const)(
    "blocks conflicting evidence keys before writing a new %s submission",
    async (mode) => {
      const { ctx, rows } = await completedBeforeConfirmation();
      Object.assign(rows.learning_evidence[2], { mode: "worked_example", occurredAt: "invalid" });
      const before = structuredClone(rows);
      const options = mode === "independent_practice" ? { seed: 1121, attemptNumber: 2 } : {};
      const other = mode === "independent_practice" ? "guided" : "before";
      for (const key of ["teacher", other]) {
        await expect(attempt(ctx, mode, key, options)).rejects.toThrow("idempotency_conflict");
        expect(rows).toEqual(before);
      }
    },
  );

  it("keeps a Guided answer available for confirmation after an old acknowledgement", async () => {
    const { ctx, rows, load } = await completedBeforeConfirmation();
    const legacy = rows.learning_evidence[2];
    legacy.mode = "worked_example";
    const request = {
      teacherId: "teacher" as Id<"profiles">,
      studentId: "student" as Id<"profiles">,
      classId: "class" as Id<"classes">,
      submissionId: legacy.submissionId as Id<"activity_submissions">,
      idempotencyKey: "teacher",
    };
    const confirm = (idempotencyKey: string) =>
      recordTeacherTranslationExposureHandler(ctx, { ...request, idempotencyKey });
    expect(await candidates(ctx)).toMatchObject([{ submissionId: request.submissionId }]);
    await expect(confirm("teacher")).rejects.toThrow("idempotency_conflict");
    const saved = await confirm("new-confirmation");
    expect(saved.replay).toBe(false);
    expect(await confirm("new-confirmation")).toEqual({ ...saved, replay: true });
    expect(await confirm("another-key")).toEqual({ ...saved, replay: true });
    expect(await candidates(ctx)).toEqual([]);
    expect(await load()).toMatchObject([{ mode: "independent_practice" }]);
    expect(await attempt(ctx, "guided_practice", "guided")).toMatchObject({
      evidencePersisted: true,
    });
    const fresh = () =>
      attempt(ctx, "independent_practice", "fresh", { seed: 1121, attemptNumber: 2 });
    expect(await fresh()).toMatchObject({ score: 1, masteryBearing: true });
    expect(await fresh()).toMatchObject({ score: 1, masteryBearing: true });
    expect(rows.srs_review_log).toHaveLength(1);
  });

  it("reopens Independent after a later confirmation despite an old credit flag", async () => {
    const { ctx, rows, load, early } = await completedBeforeConfirmation();
    rows.learning_evidence[1].masteryBearing = true;
    expect(await attempt(ctx, "independent_practice", "before")).toEqual(early);
    expect(await load()).toMatchObject([{ mode: "independent_practice", attemptNumber: 2 }]);
    expect(rows.srs_cards).toEqual([]);
    expect(
      await attempt(ctx, "independent_practice", "fresh", { seed: 1121, attemptNumber: 2 }),
    ).toMatchObject({ masteryBearing: true });
    expect(await load()).toEqual([]);
    rows.srs_cards.length = 0;
    expect(await load()).toEqual([]);
  });

  it("leaves the next review to the schedule after a clean miss", async () => {
    const { ctx, rows, load } = await completedBeforeConfirmation();
    expect(await load()).toHaveLength(1);
    await attempt(ctx, "independent_practice", "miss", {
      rawResponse: "wrong",
      seed: 1121,
      attemptNumber: 2,
    });
    expect(rows.srs_review_log[0]).toMatchObject({ rating: "Again" });
    expect(await load()).toEqual([]);
  });

  it.each([
    ["activities", 1, { srsEligible: false }],
    ["activities", 1, { approval: { status: "unreviewed" } }],
    ["learning_evidence", 2, { nodeId: "other" }],
    ["learning_evidence", 2, { learnerId: "other" }],
    ["learning_evidence", 2, { submissionId: "missing" }],
    ["learning_evidence", 2, { occurredAt: "2999-01-01T00:00:00.000Z" }],
    ["activity_submissions", 0, { userId: "other" }],
  ] as const)("keeps the completed exercise closed for %s %i %j", async (table, index, change) => {
    const { load, rows } = await completedBeforeConfirmation();
    Object.assign(rows[table][index], change);
    expect(await load()).toEqual([]);
    expect(rows.srs_cards).toEqual([]);
  });

  it("keeps student history, lists the actual source, attests once, and applies later Independent evidence", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-09-07T00:00:00Z"));
    const { rows, ctx } = store();
    const guided = await attempt(ctx, "guided_practice", "guided");
    expect(rows.learning_evidence).toHaveLength(1);
    expect((await candidates(ctx)).map((row) => row.submissionId)).toEqual([guided.submissionId]);
    const teacherArgs = {
      teacherId: "teacher" as Id<"profiles">,
      studentId: "student" as Id<"profiles">,
      classId: "class" as Id<"classes">,
      submissionId: guided.submissionId,
      idempotencyKey: "teacher",
    };
    await recordTeacherTranslationExposureHandler(ctx, teacherArgs);
    expect(rows.learning_evidence.map((row) => row.origin)).toEqual([
      "mastery_advantage",
      "teacher_led",
    ]);
    expect(await candidates(ctx)).toEqual([]);
    expect(await attempt(ctx, "guided_practice", "guided")).toEqual(guided);
    expect((await recordTeacherTranslationExposureHandler(ctx, teacherArgs)).replay).toBe(true);
    vi.setSystemTime(new Date("2026-09-07T00:01:00Z"));
    expect(await attempt(ctx, "independent_practice", "independent")).toMatchObject({
      masteryBearing: true,
    });
    expect(rows.srs_cards).toMatchObject([{ problemFamilyId: `${nodeId}.independent_practice` }]);
    expect(rows.srs_review_log).toHaveLength(1);
    await attempt(ctx, "independent_practice", "independent");
    expect(rows.srs_review_log).toHaveLength(1);
  });

  it.each([
    { masteryNodeId: "other-node" },
    { learningEvidenceMode: "independent_practice" },
    { componentKey: "other-component" },
  ])("does not list a stored source with mismatched identity: %j", async (mismatch) => {
    const { rows, ctx } = store();
    await attempt(ctx, "guided_practice", "guided");
    Object.assign(rows.activities[0], mismatch);
    expect(await candidates(ctx)).toEqual([]);
  });
});

it.each([
  ["profiles", 1, { organizationId: "other" }],
  ["auth_credentials", 0, { isActive: false }],
  ["auth_credentials", 1, { isActive: false }],
  ["class_enrollments", 0, { enrolledAt: NaN }],
  ["class_lessons", 0, { assignedAt: Date.now() + 600000 }],
  ["activity_submissions", 0, { submittedAt: Date.now() + 600000 }],
  ["activity_submissions", 0, { score: 77 }],
  ["classes", 0, { teacherId: "other" }],
  ["classes", 0, { _id: "other" }],
] as const)("does not list ineligible confirmations for %s %i %j", async (table, index, change) => {
  const { rows, ctx } = store();
  await attempt(ctx, "guided_practice", "guided");
  Object.assign(rows[table][index], change);
  expect(await candidates(ctx)).toEqual([]);
});

it("distinguishes students with matching names in a pending confirmation", async () => {
  const { rows, ctx } = store();
  await attempt(ctx, "guided_practice", "guided");
  expect(await candidates(ctx)).toMatchObject([{ studentName: "Ari (@student)" }]);
  rows.class_enrollments.push({ ...rows.class_enrollments[0], status: "withdrawn" });
  expect(await candidates(ctx)).toEqual([]);
});

it.each(["guided_practice", "independent_practice"] as const)(
  "uses dated %s work for the assigned class and current enrollment only",
  async (mode) => {
    const { ctx, rows } = store();
    const week = 7 * 24 * 60 * 60 * 1000;
    vi.useFakeTimers();
    const now = Date.now();
    vi.setSystemTime(now);
    rows.class_enrollments[0].enrolledAt = now - week;
    Object.assign(rows.class_lessons[0], { _id: "task", assignedAt: now - week });
    rows.lesson_versions = [
      {
        _id: "v1",
        lessonId: "lesson",
        version: 1,
        title: items["module-1-lesson-1"].title,
        status: "published",
      },
    ];
    const checks = async () =>
      (
        await invoke<unknown, { selected: { checkIns: unknown[] } }>(getTeacherDashboardData, ctx, {
          teacherId: "teacher",
        })
      ).selected.checkIns;
    const row = { studentId: "student", inactive: true, unfinished: "task" };
    expect(await checks()).toEqual([row]);
    const saved = await attempt(ctx, mode, "new");
    expect(await checks()).toEqual([{ ...row, inactive: false }]);
    vi.setSystemTime(now + week);
    if (mode === "guided_practice")
      await recordTeacherTranslationExposureHandler(ctx, {
        teacherId: "teacher" as Id<"profiles">,
        studentId: "student" as Id<"profiles">,
        classId: "class" as Id<"classes">,
        submissionId: saved.submissionId,
        idempotencyKey: "confirmed",
      });
    expect(await checks()).toEqual([row]);
    vi.setSystemTime(now + week + 500);
    rows.class_enrollments[0].enrolledAt = now + 100;
    expect(await checks()).toEqual([row]);
    rows.class_lessons = [];
    expect(await checks()).toEqual([{ studentId: "student", inactive: true }]);
  },
);
