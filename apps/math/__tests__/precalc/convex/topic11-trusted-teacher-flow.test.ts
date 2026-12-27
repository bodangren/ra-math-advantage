import { beforeEach, describe, expect, it, vi } from "vitest";
const N = "math.precalc.skill.1.1.identify-intervals-of-increase-decrease-from-graphs";
vi.mock("@/curriculum/precalc/skill-graph/nodes.json", async (importOriginal) => {
  const source = await importOriginal<{ default: { nodes: Array<Record<string, unknown>> } }>();
  return {
    default: {
      ...source.default,
      nodes: source.default.nodes.map((node) =>
        String(node.id).startsWith("math.precalc.skill.1.1.")
          ? { ...node, kind: "skill", reviewStatus: "approved" }
          : node,
      ),
    },
  };
});
vi.mock("@/curriculum/precalc/skill-graph/blueprints.json", async (importOriginal) => {
  const source = await importOriginal<{
    default: { blueprints: Array<Record<string, unknown>> };
  }>();
  return {
    default: {
      ...source.default,
      blueprints: source.default.blueprints.map((blueprint) =>
        String(blueprint.nodeId).startsWith("math.precalc.skill.1.1.")
          ? { ...blueprint, reviewStatus: "approved" }
          : blueprint,
      ),
    },
  };
});
import {
  createTopic11DailySubmission,
  PRECALCULUS_TOPIC_11_SOURCE_COMPONENT_KEY,
} from "@/convex/precalc/activities";
import { getTeacherData } from "@/convex/precalc/course";
import map from "@/curriculum/precalc/skill-graph/projection/practice-v1-activity-map.json";
import {
  PRECALCULUS_PHYSICAL_CONTEXT_NODE_ID as physical,
  PRECALCULUS_TOPIC_12_NODE_ID as rates,
} from "@/lib/precalc/learning-evidence/precalc-pilot";
import { PRECALCULUS_PHYSICAL_CONTEXT_WORKED_GRADING_CONFIG } from "@/convex/precalc/activities";
import {
  submitDashboardTeacherSubmission,
  submitPhysicalContextWorkedSubmission,
  getPracticeReadiness,
  getPrecalculusTopic12KnowledgeState,
  submitTopic11TeacherSubmission,
} from "@/convex/precalc/learningEvidence";
import { evaluateLearningEvidenceV1 } from "@math-platform/practice-core";
const S = `${N}.worked_example`,
  h = (x: unknown) => Reflect.get(x as object, "_handler") as (c: any, a: any) => Promise<any>;
function db() {
  const profiles = [
    { _id: "t", role: "teacher", organizationId: "org" },
    { _id: "o", role: "teacher", organizationId: "org" },
    { _id: "s", role: "student", organizationId: "org" },
  ].map((profile) => ({ ...profile, username: profile._id + "-name" }));
  const r: any = {
    profiles,
    auth_credentials: profiles.map(({ _id, ...profile }) => ({
      ...profile,
      _id: _id + "-credential",
      profileId: _id,
      isActive: true,
    })),
    classes: [{ _id: "c", teacherId: "t", courseKey: "precalc", archived: false }],
    class_enrollments: [
      {
        _id: "e",
        classId: "c",
        studentId: "s",
        status: "active",
        enrolledAt: 1,
      },
    ],
    lessons: [{ _id: "l", courseKey: "precalc", unitNumber: 1, orderIndex: 1 }],
    class_lessons: [{ _id: "a", classId: "c", lessonId: "l", assignedAt: 1 }],
    lesson_versions: [{ _id: "lv", lessonId: "l", version: 1, createdAt: 1, status: "published" }],
    phase_versions: [
      {
        _id: "pv",
        lessonVersionId: "lv",
        phaseType: "worked_example",
        phaseNumber: 4,
        createdAt: 1,
      },
    ],
    phase_sections: [
      {
        _id: "ps",
        phaseVersionId: "pv",
        sectionType: "activity",
        sequenceOrder: 2,
        createdAt: 1,
        content: { activityId: "x", componentKey: PRECALCULUS_TOPIC_11_SOURCE_COMPONENT_KEY },
      },
    ],
    activities: [
      {
        _id: "x",
        stableActivityId: S,
        componentKey: PRECALCULUS_TOPIC_11_SOURCE_COMPONENT_KEY,
        displayName: "Topic 1.1: Identify Graph Intervals with Your Teacher",
        description:
          "Worked-example source activity for classifying increasing, decreasing, and constant intervals.",
        createdAt: 1,
        gradingConfig: { variantSeed: 0 },
        approval: { status: "approved", reviewedAt: 1 },
        props: { nodeId: N, mode: "worked_example", source: "teacher_led" },
      },
    ],
    lesson_responses: [],
    activity_submissions: [],
    learning_evidence: [],
    learning_evidence_receipts: [],
    srs_cards: [],
    srs_review_log: [],
  };
  const d: any = {
    get: async (...a: any[]) =>
      Object.values(r)
        .flat()
        .find((v: any) => v._id === a.at(-1)) ?? null,
    insert: async (t: string, v: any) => {
      const id = `${t}:${r[t].length + 1}`;
      r[t].push({ _id: id, ...v });
      return id;
    },
    query: (t: string) => {
      let a = [...r[t]],
        dir = "asc";
      const q: any = {
        eq(f: string, v: any) {
          a = a.filter((x: any) => x[f] === v);
          return q;
        },
        lte(f: string, v: any) {
          a = a.filter((x: any) => x[f] <= v);
          return q;
        },
      };
      const z: any = {
        unique: async () => a[0] ?? null,
        collect: async () => a,
        first: async () => (dir === "desc" ? (a.at(-1) ?? null) : (a[0] ?? null)),
        order: (x: string) => ((dir = x), z),
        take: async (limit: number) => a.slice(0, limit),
      };
      return { withIndex: (_n: string, f: any) => (f?.(q), z) };
    },
  };
  return { ctx: { db: d }, r };
}
const ack = {
  userId: "s",
  activityId: S,
  idempotencyKey: "k",
  submissionData: {
    contractVersion: "practice.v1",
    activityId: S,
    mode: "worked_example",
    status: "submitted",
    answers: {},
    parts: [],
  },
};
describe("trusted Topic 1.1 teacher flow", () => {
  beforeEach(() => vi.spyOn(Date, "now").mockReturnValue(2));
  it("ack then teacher then replay", async () => {
    const { ctx, r } = db(),
      m = await h(createTopic11DailySubmission)(ctx, ack);
    expect(r.learning_evidence).toHaveLength(0);
    const a = {
      teacherId: "t",
      learnerId: "s",
      classId: "c",
      submissionId: m.submissionId,
    };
    expect(await h(submitTopic11TeacherSubmission)(ctx, a)).toMatchObject({
      persisted: true,
    });
    expect(await h(submitTopic11TeacherSubmission)(ctx, a)).toMatchObject({
      delivery: "replay",
    });
  });
  it("changes later independent eligibility", async () => {
    const { ctx, r } = db(),
      m = await h(createTopic11DailySubmission)(ctx, ack),
      e: any = {
        contractVersion: "learning-evidence.v1",
        nodeId: N,
        activityId: `${N}.independent_practice`,
        attemptOrdinal: 1,
        origin: "mastery_advantage",
        mode: "independent_practice",
        occurredAt: "2026-01-01T00:00:00.000Z",
        gradedEvidence: { isCorrect: true, score: 1, maxScore: 1 },
        idempotencyKey: "i",
      };
    expect(
      evaluateLearningEvidenceV1({
        evidence: e,
        acceptedEvidence: [],
        enabledNodeIds: [N],
      }).eligible,
    ).toBe(false);
    await h(submitTopic11TeacherSubmission)(ctx, {
      teacherId: "t",
      learnerId: "s",
      classId: "c",
      submissionId: m.submissionId,
    });
    const a = r.learning_evidence.map(
      ({ occurredAt, _id, learnerId: _learnerId, createdAt: _createdAt, ...x }: any) => ({
        contractVersion: "learning-evidence.v1",
        ...x,
        occurredAt: new Date(occurredAt).toISOString(),
      }),
    );
    expect(
      evaluateLearningEvidenceV1({
        evidence: e,
        acceptedEvidence: a,
        enabledNodeIds: [N],
      }).eligible,
    ).toBe(true);
  });
  it.each([
    ["wrong teacher", (_r: any) => {}, { teacherId: "o" }, "unauthorized_exposure"],
    [
      "inactive teacher",
      (r: any) => (r.auth_credentials[0].isActive = false),
      {},
      "unauthorized_exposure",
    ],
    [
      "inactive learner",
      (r: any) => (r.auth_credentials[2].isActive = false),
      {},
      "unauthorized_exposure",
    ],
    [
      "late approval",
      (r: any) => (r.activities[0].approval.reviewedAt = 3),
      {},
      "invalid_source_submission",
    ],
    [
      "stable ID in place of the physical ID",
      (r: any) => (r.phase_sections[0].content.activityId = S),
      {},
      "invalid_source_assignment",
    ],
    ["wrong class", (_r: any) => {}, { classId: "z" }, "unauthorized_exposure"],
    [
      "inactive enrollment",
      (r: any) => (r.class_enrollments[0].status = "withdrawn"),
      {},
      "unauthorized_exposure",
    ],
    ["missing assignment", (r: any) => (r.class_lessons = []), {}, "invalid_source_assignment"],
    [
      "late enrollment",
      (r: any) => (r.class_enrollments[0].enrolledAt = 3),
      {},
      "invalid_source_assignment",
    ],
    [
      "late assignment",
      (r: any) => (r.class_lessons[0].assignedAt = 3),
      {},
      "invalid_source_assignment",
    ],
  ])("rejects %s", async (_n, mut, over, reason) => {
    const { ctx, r } = db(),
      m = await h(createTopic11DailySubmission)(ctx, ack);
    mut(r);
    await expect(
      h(submitTopic11TeacherSubmission)(ctx, {
        teacherId: "t",
        learnerId: "s",
        classId: "c",
        submissionId: m.submissionId,
        ...over,
      }),
    ).rejects.toThrow(reason);
    expect(r.learning_evidence).toEqual([]);
    expect(r.learning_evidence_receipts).toEqual([]);
  });
});

describe("AP dashboard teacher confirmation", () => {
  const args = { teacherId: "t", learnerId: "s", classId: "c", submissionId: "review" };
  beforeEach(() => vi.spyOn(Date, "now").mockReturnValue(20));
  async function setup() {
    const { ctx, r } = db();
    const activityId = physical + ".worked_example";
    const projection = map.activities.find((a) => a.stableActivityId === activityId)!;
    const activity = r.activities[0];
    Object.assign(activity, {
      stableActivityId: activityId,
      componentKey: projection.rendererKey,
      props: projection.props,
      gradingConfig: PRECALCULUS_PHYSICAL_CONTEXT_WORKED_GRADING_CONFIG,
      updatedAt: 1,
    });
    r.classes[0].name = "AP 1";
    r.student_competency = [];
    r.competency_standards = [];
    r.phase_sections[0].content.componentKey = activity.componentKey;
    r.activity_submissions.push({
      _id: "review",
      userId: "s",
      activityId: "x",
      stableActivityId: activityId,
      attemptOrdinal: 1,
      submittedAt: 10,
      updatedAt: 10,
      createdAt: 10,
      createIdempotencyKey: "worked",
      submissionData: {
        contractVersion: "practice.v1",
        activityId,
        mode: "worked_example",
        status: "submitted",
        attemptNumber: 1,
        submittedAt: new Date(10).toISOString(),
        answers: { selectedOptionId: "D" },
        parts: [{ partId: "selectedOptionId", rawAnswer: "D" }],
      },
    });
    expect(
      await h(submitPhysicalContextWorkedSubmission)(ctx, {
        learnerId: "s",
        submissionId: "review",
      }),
    ).toMatchObject({ persisted: true, masteryApplied: false });
    const view = async () =>
      (await h(getTeacherData)(ctx, { teacherId: "t", view: "review", reviewIds: ["s"] }))
        .students[0].submissions[0].dashboardIntroduction;
    const ready = (now: number) => getPracticeReadiness(ctx as never, "s" as never, physical, now);
    return { ctx, r, ready, view };
  }
  it("projects a draft without a confirmation control and keeps practice separate", async () => {
    const { ctx, r, view } = await setup();
    r.activity_submissions[0].stableActivityId =
      r.activity_submissions[0].submissionData.activityId = rates + ".worked_example";
    expect(await view()).toMatchObject({ topic: "1.2", status: "draft", classChoices: [] });
    expect(
      await h(getPrecalculusTopic12KnowledgeState)(ctx, { learnerId: "s", now: 20 }),
    ).toMatchObject({ practiceOnly: true, readiness: "awaiting_teacher_exposure" });
    await expect(h(submitDashboardTeacherSubmission)(ctx, args)).rejects.toThrow();
    expect(r.learning_evidence).toHaveLength(1);
  });
  it("requires a real teacher decision for the reviewed skill, without backdating or awarding mastery", async () => {
    const { ctx, r, view, ready } = await setup();
    expect(await ready(20)).toBe("awaiting_teacher_exposure");
    expect(await view()).toMatchObject({
      topic: "1.1",
      status: "pending",
      classChoices: [{ classId: "c", className: "AP 1" }],
    });
    const write = h(submitDashboardTeacherSubmission);
    expect(await write(ctx, args)).toMatchObject({
      delivery: "new",
      persisted: true,
      masteryApplied: false,
      kstApplied: false,
      decision: { reason: "teacher_led", eligible: false },
    });
    expect(await ready(19)).toBe("awaiting_teacher_exposure");
    expect(await ready(20)).not.toBe("awaiting_teacher_exposure");
    expect(await getPracticeReadiness(ctx as never, "s" as never, N, 20)).toBe(
      "awaiting_teacher_exposure",
    );
    expect(await view()).toMatchObject({ status: "confirmed", classChoices: [] });
    vi.mocked(Date.now).mockReturnValue(35);
    expect(await write(ctx, args)).toMatchObject({ delivery: "replay", persisted: false });
    expect(r.learning_evidence).toHaveLength(2);
    expect(r.learning_evidence[1]).toMatchObject({
      learnerId: "s",
      nodeId: physical,
      mode: "teaching",
      occurredAt: 20,
      origin: "teacher_led",
    });
    expect(r.srs_cards).toHaveLength(0);
    expect(r.srs_review_log).toHaveLength(0);
  });
  it("rejects a confirmation before the review record existed", async () => {
    const { ctx, r, view } = await setup();
    await h(submitDashboardTeacherSubmission)(ctx, args);
    r.learning_evidence[1].occurredAt = 19;
    expect(await view()).toMatchObject({ status: "unavailable", classChoices: [] });
    await expect(h(submitDashboardTeacherSubmission)(ctx, args)).rejects.toThrow();
    expect(r.learning_evidence).toHaveLength(2);
  });
  it.each([
    ["different teacher", "classes", { teacherId: "o" }],
    ["archived class", "classes", { courseKey: "precalc", archived: true }],
    ["late assignment", "class_lessons", { assignedAt: 11 }],
    ["other lesson", "class_lessons", { lessonId: "other" }],
    ["late enrollment", "class_enrollments", { enrolledAt: 11 }],
    ["withdrawn student", "class_enrollments", { status: "withdrawn" }],
    ["other organization", "profiles", { organizationId: "elsewhere" }],
    ["admin", "profiles", { role: "admin" }],
    ["inactive teacher", "auth_credentials", { isActive: false }],
    ["unapproved activity", "activities", { approval: undefined }],
    ["changed content", "activities", { updatedAt: 3 }],
    ["unrelated renderer", "activities", { componentKey: "other" }],
    ["other props", "activities", { props: { presentationMode: "worked_example" } }],
    [
      "wrong seed",
      "activities",
      { gradingConfig: { ...PRECALCULUS_PHYSICAL_CONTEXT_WORKED_GRADING_CONFIG, variantSeed: 2 } },
    ],
    [
      "other review",
      "learning_evidence",
      { idempotencyKey: "precalc:physical-context:teacher-led:submission:other" },
    ],
    ["legacy review", "learning_evidence", { origin: "teacher_led" }],
    ["other submission", "learning_evidence", { submissionId: "other" }],
    ["future review", "learning_evidence", { createdAt: 21 }],
    ["premature review", "learning_evidence", { createdAt: 9 }],
    ["graded by", "activity_submissions", { gradedBy: "t" }],
    ["wrong attempt", "learning_evidence", { attemptOrdinal: 2 }],
    ["different learner", "activity_submissions", { userId: "other" }],
    ["graded acknowledgement", "activity_submissions", { score: 1 }],
    ["wrong item", "activity_submissions", { stableActivityId: S }],
    ["missing source", "phase_sections", { content: {} }],
    ["misplaced link", "phase_versions", { phaseType: "guided_practice" }],
    ["new version", "lesson_versions", { createdAt: 15 }],
    ["unpublished lesson", "lesson_versions", { status: "draft" }],
  ] as const)("denies %s without a teacher event", async (_, table, change) => {
    const { ctx, r } = await setup();
    Object.assign(r[table][0], change);
    await expect(h(submitDashboardTeacherSubmission)(ctx, args)).rejects.toThrow();
    expect(r.learning_evidence).toHaveLength(1);
  });
  it.each([
    "learning_evidence",
    "class_enrollments",
    "class_lessons",
    "activities",
    "phase_sections",
    "lesson_versions",
  ])("rejects ambiguous %s", async (table) => {
    const { ctx, r, view } = await setup();
    r[table].push({ ...r[table][0], _id: "duplicate" });
    expect(await view()).toMatchObject({ status: "unavailable", classChoices: [] });
    await expect(h(submitDashboardTeacherSubmission)(ctx, args)).rejects.toThrow();
  });
});
