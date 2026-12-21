import { afterEach, expect, it, vi } from "vitest";
import graph from "@/curriculum/skill-graph/nodes.json";
import catalog from "@/curriculum/skill-graph/blueprints.json";
import projection from "@/curriculum/skill-graph/projection/practice-v1-activity-map.json";
import { seedLesson1_1 } from "@/convex/seed/seed_lesson_1_1";
import { seedLesson1_2 } from "@/convex/seed/seed_lesson_1_2";
import { seedLesson1_3 } from "@/convex/seed/seed_lesson_1_3";
import { seedLesson1_4 } from "@/convex/seed/seed_lesson_1_4";
import { seedLesson1_5 } from "@/convex/seed/seed_lesson_1_5";
import { seedLesson1_6 } from "@/convex/seed/seed_lesson_1_6";
import {
  PRECALCULUS_LEARNING_EVIDENCE_PILOT_NODE_IDS,
  PRECALCULUS_PILOT_NODE_ID,
  PRECALCULUS_TOPIC_11_SOURCE_ACTIVITY_ID,
} from "@/lib/learning-evidence/precalc-pilot";
import { createHarness } from "./lesson-seed-harness";

const skills = new Set<string>(
  PRECALCULUS_LEARNING_EVIDENCE_PILOT_NODE_IDS.filter((id) => id !== PRECALCULUS_PILOT_NODE_ID),
);

afterEach(() => {
  vi.doUnmock("@/curriculum/skill-graph/nodes.json");
  vi.doUnmock("@/curriculum/skill-graph/blueprints.json");
  vi.resetModules();
});

async function seededLessons() {
  const { db, rows } = createHarness();
  for (const seed of [
    seedLesson1_1,
    seedLesson1_2,
    seedLesson1_3,
    seedLesson1_4,
    seedLesson1_5,
    seedLesson1_6,
  ]) {
    await Reflect.get(seed, "_handler")({ db }, {});
  }
  return { db, rows };
}

it("keeps the 17 seeded dashboard reviews separate from the assigned Topic 1.1 interval example", async () => {
  const { dashboardSource } = await import("@/convex/dashboardIntroduction");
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
    const { dashboardSource } = await import("@/convex/dashboardIntroduction");
    for (const nodeId of skills) {
      expect(dashboardSource(`${nodeId}.worked_example`), nodeId).toMatchObject({
        nodeId,
        approved: nodeApproved && blueprintApproved,
      });
    }
  },
);

function mockReview(nodeApproved: boolean, blueprintApproved: boolean) {
  vi.doMock("@/curriculum/skill-graph/nodes.json", () => ({
    default: {
      nodes: graph.nodes.map((node) =>
        nodeApproved && skills.has(node.id) ? { ...node, reviewStatus: "approved" } : node,
      ),
    },
  }));
  vi.doMock("@/curriculum/skill-graph/blueprints.json", () => ({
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
  const { dashboardIntroduction } = await import("@/convex/dashboardIntroduction");
  const { db, rows } = await seededLessons();
  const at = Date.now() + 10;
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
  const classes = [{ _id: "class", teacherId: "teacher", name: "AP", archived: false }];
  for (const nodeId of skills) {
    const stableActivityId = nodeId + ".worked_example";
    const activity = rows.activities.find((a) => a.stableActivityId === stableActivityId)!;
    activity.approval = { status: "approved", reviewedAt: at };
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
    expect((await check())?.status, nodeId).toBe("unavailable");
    await db.insert("phase_sections", {
      phaseVersionId: phase._id,
      sectionType: "activity",
      sequenceOrder: rows.phase_sections.length + 1,
      createdAt: at,
      content: { activityId: activity._id, componentKey: activity.componentKey },
    });
    expect(await check(), nodeId).toMatchObject({
      status: "pending",
      classChoices: [{ classId: "class", className: "AP" }],
      evidence: { nodeId, activityId: stableActivityId },
    });
  }
});
