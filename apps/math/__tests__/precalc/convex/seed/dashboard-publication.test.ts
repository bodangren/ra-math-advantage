import { afterEach, expect, it, vi } from "vitest";
import graph from "@/curriculum/precalc/skill-graph/nodes.json";
import catalog from "@/curriculum/precalc/skill-graph/blueprints.json";
import projection from "@/curriculum/precalc/skill-graph/projection/practice-v1-activity-map.json";
import {
  PRECALCULUS_LEARNING_EVIDENCE_PILOT_NODE_IDS,
  PRECALCULUS_PILOT_NODE_ID,
  PRECALCULUS_TOPIC_11_SOURCE_ACTIVITY_ID,
} from "@/lib/precalc/learning-evidence/precalc-pilot";
import { createHarness } from "./lesson-seed-harness";

const skills = new Set<string>(
  PRECALCULUS_LEARNING_EVIDENCE_PILOT_NODE_IDS.filter((id) => id !== PRECALCULUS_PILOT_NODE_ID),
);

afterEach(() => {
  vi.restoreAllMocks();
  vi.doUnmock("@/curriculum/precalc/skill-graph/nodes.json");
  vi.doUnmock("@/curriculum/precalc/skill-graph/blueprints.json");
  vi.resetModules();
});

async function seededLessons({ db, rows } = createHarness()) {
  for (const seed of [
    (await import("@/convex/seed/precalc/seed_lesson_1_1")).seedLesson1_1,
    (await import("@/convex/seed/precalc/seed_lesson_1_2")).seedLesson1_2,
    (await import("@/convex/seed/precalc/seed_lesson_1_3")).seedLesson1_3,
    (await import("@/convex/seed/precalc/seed_lesson_1_4")).seedLesson1_4,
    (await import("@/convex/seed/precalc/seed_lesson_1_5")).seedLesson1_5,
    (await import("@/convex/seed/precalc/seed_lesson_1_6")).seedLesson1_6,
  ]) {
    await Reflect.get(seed, "_handler")({ db }, {});
  }
  return { db, rows };
}

it("leaves all 54 AP activities unchanged on a second setup and updates only a changed question", async () => {
  const clock = vi.spyOn(Date, "now").mockReturnValue(100);
  const { db, rows } = await seededLessons();
  expect(rows.activities).toHaveLength(54);
  // Convex can return the same fields in a different order.
  for (const a of rows.activities) {
    a.props = Object.fromEntries(Object.entries(a.props as object).reverse());
  }
  const before = structuredClone(rows.activities);
  clock.mockReturnValue(200);
  await seededLessons({ db, rows });
  expect(rows.activities).toEqual(before);

  const activity = rows.activities.find((a) =>
    String(a.stableActivityId).endsWith(".guided_practice"),
  )!;
  activity.displayName = "Earlier title";
  await seededLessons({ db, rows });
  expect(rows.activities.filter((a) => a.updatedAt === 200)).toEqual([activity]);
  expect(activity.displayName).toBe(before.find((a) => a._id === activity._id)?.displayName);
  expect(activity.createdAt).toBe(100);
});

it("does not replace an existing activity with lesson text", async () => {
  const { db, rows } = await seededLessons();
  const section = rows.phase_sections.find((s) => s.sectionType === "text")!;
  const content = { componentKey: "lesson-quiz", activityId: rows.activities[0]._id };
  Object.assign(section, { sectionType: "activity", content });
  await expect(seededLessons({ db, rows })).rejects.toThrow(/occupied/);
  expect(section).toMatchObject({ sectionType: "activity", content });
});

it("keeps the 17 seeded dashboard reviews separate from the assigned Topic 1.1 interval example", async () => {
  const { dashboardSource } = await import("@/convex/precalc/dashboardIntroduction");
  const { rows } = await seededLessons();
  expect(skills.size).toBe(17);
  expect(dashboardSource(PRECALCULUS_TOPIC_11_SOURCE_ACTIVITY_ID)).toBeNull();
  expect(dashboardSource("unrelated.worked_example")).toBeNull();
  const links = rows.phase_sections
    .filter((section) => section.sectionType === "activity")
    .map((section) => (section.content as { activityId: string }).activityId);
  const interval = rows.activities.find(
    (row) => row.stableActivityId === PRECALCULUS_TOPIC_11_SOURCE_ACTIVITY_ID,
  );
  expect(links).toContain(interval!._id);
  for (const nodeId of skills) {
    const stableActivityId = `${nodeId}.worked_example`;
    const topic = nodeId.split(".").slice(3, 5).join(".");
    const nodes = graph.nodes.filter((row) => row.id === nodeId);
    const specs = catalog.blueprints.filter((row) => row.nodeId === nodeId);
    const projected = projection.activities.filter(
      (row) => row.stableActivityId === stableActivityId,
    );
    const activities = rows.activities.filter((row) => row.stableActivityId === stableActivityId);
    for (const matches of [nodes, specs, projected, activities])
      expect(matches, nodeId).toHaveLength(1);
    const node = nodes[0]!;
    const spec = specs[0]!;
    const activity = activities[0]!;
    expect(node.reviewStatus).toBe("draft");
    expect(spec.reviewStatus).toBe("draft");
    expect(dashboardSource(stableActivityId)).toMatchObject({
      nodeId,
      topic,
      skillTitle: node.title,
      approved: false,
    });
    expect(dashboardSource(`${nodeId}.independent_practice`)).toBeNull();
    expect(dashboardSource(`${nodeId}.guided_practice`)).toBeNull();
    expect(projected[0]).toMatchObject({
      nodeId,
      mode: "worked_example",
      rendererKey: spec.rendererKey,
      srsEligible: false,
    });
    expect(projected[0]!.props).toEqual(spec.workedExampleSpec?.rendererProps);
    expect(activity.props).toEqual(projected[0]!.props);
    expect(activity.componentKey).toBe(spec.rendererKey);
    expect(activity.gradingConfig).toEqual({ generatorKey: spec.generatorKey, variantSeed: 0 });
    expect(activity).not.toMatchObject({ approval: { status: "approved" } });
    expect(links, stableActivityId).not.toContain(activity._id);
  }
});

it.each([
  [true, false],
  [false, true],
  [true, true],
])(
  "checks node approval %s and blueprint approval %s separately for each source",
  async (nodeApproved, blueprintApproved) => {
    mockReview(nodeApproved, blueprintApproved);
    const { dashboardSource } = await import("@/convex/precalc/dashboardIntroduction");
    for (const nodeId of skills) {
      expect(dashboardSource(`${nodeId}.worked_example`), nodeId).toMatchObject({
        nodeId,
        approved: nodeApproved && blueprintApproved,
      });
    }
  },
);

function mockReview(nodeApproved: boolean, blueprintApproved: boolean) {
  vi.doMock("@/curriculum/precalc/skill-graph/nodes.json", () => ({
    default: {
      nodes: graph.nodes.map((node) =>
        nodeApproved && skills.has(node.id) ? { ...node, reviewStatus: "approved" } : node,
      ),
    },
  }));
  vi.doMock("@/curriculum/precalc/skill-graph/blueprints.json", () => ({
    default: {
      blueprints: catalog.blueprints.map((spec) =>
        blueprintApproved && skills.has(spec.nodeId) ? { ...spec, reviewStatus: "approved" } : spec,
      ),
    },
  }));
}

// Model the release conditions in memory. Leave the shipped lessons and approvals unchanged.
it("requires the assigned Worked link for each of the 17 skills even after approval", async () => {
  mockReview(true, true);
  const { dashboardIntroduction } = await import("@/convex/precalc/dashboardIntroduction");
  const clock = vi.spyOn(Date, "now").mockReturnValue(100);
  const { db, rows } = await seededLessons();
  const at = 104;
  for (const row of rows.activities) {
    if (skills.has(String(row.stableActivityId).replace(/\.worked_example$/, "")))
      row.approval = { status: "approved", reviewedAt: 101 };
  }
  const original = structuredClone(rows.phase_sections);
  clock.mockReturnValue(102);
  await seededLessons({ db, rows });
  expect(rows.phase_sections).toHaveLength(original.length + 17);
  expect(rows.phase_sections.slice(0, original.length)).toEqual(original);
  const linked = structuredClone(rows.phase_sections);
  clock.mockReturnValue(103);
  await seededLessons({ db, rows });
  expect(rows.phase_sections).toEqual(linked);
  rows.profiles = ["teacher", "student"].map((role) => ({
    _id: role,
    username: role,
    role,
    organizationId: "school",
  }));
  rows.auth_credentials = rows.profiles.map((profile) => ({
    ...profile,
    profileId: profile._id,
    isActive: true,
  }));
  rows.class_enrollments = [
    { _id: "enrollment", classId: "class", studentId: "student", enrolledAt: at, status: "active" },
  ];
  const classes = [
    { _id: "class", teacherId: "teacher", name: "AP", courseKey: "precalc", archived: false },
  ];
  for (const nodeId of skills) {
    const stableActivityId = nodeId + ".worked_example";
    const activity = rows.activities.find((a) => a.stableActivityId === stableActivityId)!;
    expect(activity.updatedAt).toBe(100);
    const lesson = rows.lessons.find((l) => l.orderIndex === Number(nodeId.split(".")[4]))!;
    const version = rows.lesson_versions.find(
      (v) => v.lessonId === lesson._id && v.status === "published",
    )!;
    const phase = rows.phase_versions.find(
      (p) => p.lessonVersionId === version._id && p.phaseType === "worked_example",
    )!;
    rows.class_lessons = [
      { _id: "assignment", classId: "class", lessonId: lesson._id, assignedAt: at },
    ];
    rows.learning_evidence = [
      {
        _id: "receipt",
        learnerId: "student",
        nodeId,
        activityId: stableActivityId,
        origin: "mastery_advantage",
        mode: "worked_example",
        attemptOrdinal: 1,
        createdAt: at,
        occurredAt: at,
        idempotencyKey: "precalc:" + nodeId + ":teacher-led:submission:review",
      },
    ];
    const submission = {
      _id: "review",
      userId: "student",
      activityId: activity._id,
      stableActivityId,
      createdAt: at,
      submittedAt: at,
      updatedAt: at,
      createIdempotencyKey: "review",
      attemptOrdinal: 1,
      submissionData: {
        contractVersion: "practice.v1",
        activityId: stableActivityId,
        mode: "worked_example",
        status: "submitted",
        attemptNumber: 1,
        submittedAt: new Date(at).toISOString(),
      },
    };
    const check = () =>
      dashboardIntroduction(
        { db } as never,
        "teacher" as never,
        classes as never,
        submission as never,
        at + 1,
      );
    const matches = rows.phase_sections.filter(
      (section) => (section.content as { activityId?: string }).activityId === activity._id,
    );
    expect(matches, nodeId).toHaveLength(1);
    expect(matches[0]).toMatchObject({ phaseVersionId: phase._id, createdAt: 102 });
    expect(await check(), nodeId).toMatchObject({
      status: "pending",
      classChoices: [{ classId: "class", className: "AP" }],
      evidence: { nodeId, activityId: stableActivityId },
    });
  }
});

it("preserves partial approvals without shifting links or reusing a changed review", async () => {
  mockReview(true, true);
  const clock = vi.spyOn(Date, "now").mockReturnValue(100);
  const { db, rows } = await seededLessons();
  const examples = rows.activities.filter(
    (a) =>
      String(a.stableActivityId).includes(".skill.1.2.") &&
      String(a.stableActivityId).endsWith(".worked_example"),
  );
  expect(examples).toHaveLength(6);
  const approval = { status: "approved", reviewedAt: 101 };
  const [first, last, stale, future, changed] = examples;
  last!.approval = stale!.approval = changed!.approval = approval;
  stale!.updatedAt = 102;
  future!.approval = { status: "approved", reviewedAt: 105 };
  changed!.props = { newContent: true };
  const links = () =>
    rows.phase_sections.filter((section) =>
      examples.some((a) => a._id === (section.content as { activityId?: string }).activityId),
    );
  clock.mockReturnValue(103);
  await seededLessons({ db, rows });
  expect(changed!.approval).toEqual({ status: "unreviewed" });
  expect(links()).toHaveLength(1);
  const prior = structuredClone(links()[0]);
  expect(prior).toMatchObject({ content: { activityId: last!._id } });
  first!.approval = approval;
  clock.mockReturnValue(104);
  await seededLessons({ db, rows });
  expect(links()).toHaveLength(2);
  expect(links()).toContainEqual(prior);
  expect(links()).toContainEqual(
    expect.objectContaining({ content: expect.objectContaining({ activityId: first!._id }) }),
  );
});

it("does not replace another lesson section with an approved dashboard link", async () => {
  mockReview(true, true);
  const clock = vi.spyOn(Date, "now").mockReturnValue(100);
  const { db, rows } = await seededLessons();
  const example = rows.activities.find(
    (a) =>
      String(a.stableActivityId).includes(".skill.1.6.") &&
      String(a.stableActivityId).endsWith(".worked_example"),
  )!;
  const lesson = rows.lessons.find((l) => l.orderIndex === 6)!;
  const version = rows.lesson_versions.find((v) => v.lessonId === lesson._id)!;
  const phase = rows.phase_versions.find(
    (p) => p.lessonVersionId === version._id && p.phaseType === "worked_example",
  )!;
  const content = { markdown: "Existing teacher example" };
  await db.insert("phase_sections", {
    phaseVersionId: phase._id,
    sectionType: "text",
    sequenceOrder: 2,
    createdAt: 100,
    content,
  });
  const existing = rows.phase_sections.at(-1)!;
  example.approval = { status: "approved", reviewedAt: 101 };
  clock.mockReturnValue(102);
  await expect(seededLessons({ db, rows })).rejects.toThrow(/occupied/);
  expect(existing.content).toEqual(content);
});
