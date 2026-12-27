import { expect, it } from "vitest";

import { getTeacherData } from "@/convex/precalc/course";
import {
  PRECALCULUS_PILOT_NODE_ID,
  PRECALCULUS_TOPIC_11_SOURCE_ACTIVITY_ID,
} from "@/lib/precalc/learning-evidence/precalc-pilot";

const handler = Reflect.get(getTeacherData as object, "_handler") as (
  context: unknown,
  args: { teacherId: string; view: "review"; reviewIds: string[] },
) => Promise<{
  students: Array<{ submissions: Array<{ _id: string; topic11TeacherConfirmed: boolean }> }>;
}>;

function context(evidence: Record<string, unknown> = {}, submission: Record<string, unknown> = {}) {
  const acknowledgement = {
    userId: "student",
    activityId: "source",
    stableActivityId: PRECALCULUS_TOPIC_11_SOURCE_ACTIVITY_ID,
    masteryContractVersion: "learning-evidence.v1",
    attemptOrdinal: 1,
    submittedAt: 50,
    submissionData: {
      attemptNumber: 1,
      submittedAt: new Date(50).toISOString(),
      contractVersion: "practice.v1",
      activityId: PRECALCULUS_TOPIC_11_SOURCE_ACTIVITY_ID,
      mode: "worked_example",
      status: "submitted",
      answers: {},
      parts: [],
    },
  };
  const tables: Record<string, Array<Record<string, unknown> & { _id: string }>> = {
    profiles: [
      { _id: "teacher", role: "teacher", username: "teacher", organizationId: "org" },
      {
        _id: "student",
        role: "student",
        username: "student",
        displayName: "Student",
        organizationId: "org",
      },
    ],
    auth_credentials: [
      {
        _id: "credential",
        profileId: "teacher",
        role: "teacher",
        username: "teacher",
        organizationId: "org",
        isActive: true,
      },
    ],
    classes: [{ _id: "class", teacherId: "teacher", courseKey: "precalc", archived: false }],
    class_enrollments: [
      { _id: "enrollment", classId: "class", studentId: "student", status: "active" },
    ],
    lesson_responses: [],
    activity_submissions: [
      { _id: "confirmed", ...acknowledgement, ...submission },
      { _id: "wrong-node", ...acknowledgement },
      {
        _id: "independent",
        userId: "student",
        stableActivityId: PRECALCULUS_PILOT_NODE_ID + ".independent_practice",
      },
    ],
    learning_evidence: [
      ...Array.from({ length: 201 }, (_, index) => ({
        _id: `historical-${index}`,
        learnerId: "student",
        submissionId: `old-${index}`,
        nodeId: PRECALCULUS_PILOT_NODE_ID,
        activityId: "historical",
        origin: "mastery_advantage",
      })),
      {
        _id: "evidence-confirmed",
        learnerId: "student",
        idempotencyKey: "precalc:teacher-led:submission:confirmed",
        mode: "teaching",
        occurredAt: 50,
        attemptOrdinal: 1,
        nodeId: PRECALCULUS_PILOT_NODE_ID,
        activityId: PRECALCULUS_TOPIC_11_SOURCE_ACTIVITY_ID,
        origin: "teacher_led",
        ...evidence,
      },
      {
        _id: "evidence-wrong",
        learnerId: "student",
        idempotencyKey: "precalc:teacher-led:submission:wrong-node",
        mode: "teaching",
        occurredAt: 50,
        attemptOrdinal: 1,
        nodeId: "another-node",
        activityId: PRECALCULUS_TOPIC_11_SOURCE_ACTIVITY_ID,
        origin: "teacher_led",
      },
    ],
    student_competency: [],
    class_lessons: [],
    lessons: [],
    competency_standards: [],
  };
  return {
    db: {
      get: async (id: string) =>
        Object.values(tables)
          .flat()
          .find((row) => row._id === id) ?? null,
      query: (table: string) => {
        let selected = [...tables[table]!];
        const index = {
          eq(field: string, value: unknown) {
            selected = selected.filter((row) => row[field] === value);
            return index;
          },
        };
        const result = {
          take: async (limit: number) => selected.slice(0, limit),
          collect: async () => selected,
          unique: async () => selected[0] ?? null,
          first: async () => selected[0] ?? null,
          order: () => result,
        };
        return {
          withIndex: (_name: string, configure?: (query: typeof index) => unknown) => {
            configure?.(index);
            return result;
          },
        };
      },
    },
  };
}

it("projects durable Topic 1.1 teacher confirmation only for exact stored evidence", async () => {
  const result = await handler(context(), {
    teacherId: "teacher",
    view: "review",
    reviewIds: ["student"],
  });
  expect(result.students[0]!.submissions).toEqual([
    expect.objectContaining({ _id: "confirmed", topic11TeacherConfirmed: true }),
    expect.objectContaining({ _id: "wrong-node", topic11TeacherConfirmed: false }),
    expect.objectContaining({ _id: "independent", topic11TeacherConfirmed: false }),
  ]);
});

it.each([
  { learnerId: "other" },
  { submissionId: "other" },
  { idempotencyKey: "precalc:teacher-led:submission:other" },
  { mode: "worked_example" },
  { origin: "mastery_advantage" },
  { attemptOrdinal: 2 },
  { occurredAt: 51 },
  { activityId: "another-source" },
  { gradedEvidence: { isCorrect: true, score: 1, maxScore: 1 } },
])("rejects mismatched teacher evidence %o even with a submission link", async (damage) => {
  const result = await handler(context({ submissionId: "confirmed", ...damage }), {
    teacherId: "teacher",
    view: "review",
    reviewIds: ["student"],
  });
  expect(result.students[0]!.submissions[0]!.topic11TeacherConfirmed).toBe(false);
});

it("rejects graded work in place of an acknowledgement", async () => {
  const result = await handler(context({}, { score: 1 }), {
    teacherId: "teacher",
    view: "review",
    reviewIds: ["student"],
  });
  expect(result.students[0]!.submissions[0]!.topic11TeacherConfirmed).toBe(false);
});
