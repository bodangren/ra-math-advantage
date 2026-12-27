import { describe, expect, it, vi } from "vitest";

vi.mock("@/curriculum/precalc/skill-graph/nodes.json", async (importOriginal) => {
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
vi.mock("@/curriculum/precalc/skill-graph/blueprints.json", async (importOriginal) => {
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
import { submitTopic11TeacherSubmission } from "@/convex/precalc/learningEvidence";
import { PRECALCULUS_TOPIC_11_SOURCE_ACTIVITY_ID } from "@/lib/precalc/learning-evidence/precalc-pilot";
import { topic11Db } from "./topic11Db";

const handler = Reflect.get(submitTopic11TeacherSubmission as object, "_handler") as (
  context: unknown,
  args: Record<string, string>,
) => Promise<unknown>;

function harness() {
  const { ctx: context, rows } = topic11Db();
  rows.activity_submissions.push({
    _id: "submission",
    userId: "student",
    activityId: "source-activity",
    stableActivityId: PRECALCULUS_TOPIC_11_SOURCE_ACTIVITY_ID,
    masteryContractVersion: "learning-evidence.v1",
    attemptOrdinal: 1,
    submittedAt: 100,
    submissionData: {
      attemptNumber: 1,
      submittedAt: new Date(100).toISOString(),
      contractVersion: "practice.v1",
      activityId: PRECALCULUS_TOPIC_11_SOURCE_ACTIVITY_ID,
      mode: "worked_example",
      status: "submitted",
      answers: {},
      parts: [],
    },
  });
  return { context, rows };
}

async function rejectSource(
  { context, rows }: ReturnType<typeof harness>,
  reason = "invalid_source_assignment",
) {
  const before = structuredClone(rows);
  await expect(handler(context, args)).rejects.toThrow(reason);
  expect(rows).toEqual(before);
}

const args = {
  teacherId: "teacher",
  learnerId: "student",
  classId: "class",
  submissionId: "submission",
};

describe("Topic 1.1 teacher publication authorization", () => {
  it("rejects a learner from a different organization", async () => {
    const { context, rows } = harness();
    rows.profiles[1]!.organizationId = "org-b";
    rows.auth_credentials[1]!.organizationId = "org-b";
    await rejectSource({ context, rows }, "unauthorized_exposure");
  });

  it.each([
    [
      "draft lesson version",
      (rows: ReturnType<typeof harness>["rows"]) => {
        rows.lesson_versions[0]!.status = "draft";
      },
    ],
    [
      "source absent from phase",
      (rows: ReturnType<typeof harness>["rows"]) => {
        rows.phase_sections[0]!.content.activityId = "other";
      },
    ],
  ])("rejects a %s", async (_name, change) => {
    const { context, rows } = harness();
    change(rows);
    await rejectSource({ context, rows });
  });

  it("accepts the exact source in a published assigned lesson phase", async () => {
    const { context } = harness();
    expect(await handler(context, args)).toMatchObject({
      persisted: true,
      decision: { reason: "teacher_led" },
    });
  });

  it.each([
    ["a stable name in place of a physical link", PRECALCULUS_TOPIC_11_SOURCE_ACTIVITY_ID],
    ["an array containing the physical link", ["source-activity"]],
  ])("rejects %s", async (_, value) => {
    const { context, rows } = harness();
    rows.phase_sections[0]!.content.activityId = value;
    await rejectSource({ context, rows });
  });

  it("rejects a source that exists only in an older published version", async () => {
    const { context, rows } = harness();
    rows.lesson_versions.push({
      ...rows.lesson_versions[0]!,
      _id: "version-2",
      lessonId: "lesson",
      version: 3,
      status: "published",
    });
    rows.phase_versions.push({
      ...rows.phase_versions[0]!,
      _id: "phase-2",
      lessonVersionId: "version-2",
    });
    rows.phase_sections.push({
      ...rows.phase_sections[0]!,
      _id: "section-2",
      phaseVersionId: "phase-2",
      sectionType: "activity",
      content: { activityId: "other" },
    });
    await rejectSource({ context, rows });
  });

  it("rejects duplicate physical activities for the canonical stable source ID", async () => {
    const { context, rows } = harness();
    rows.activities.push({ ...rows.activities[0]!, _id: "activity-duplicate" });
    await rejectSource({ context, rows });
  });
});
