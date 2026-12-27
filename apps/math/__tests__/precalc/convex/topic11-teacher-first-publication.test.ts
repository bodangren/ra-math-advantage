import { describe, expect, it } from "vitest";
import { createTopic11DailySubmission, hasCurrentTopic11Source } from "@/convex/precalc/activities";
import { submitTopic11TeacherSubmission } from "@/convex/precalc/learningEvidence";
import { PRECALCULUS_TOPIC_11_SOURCE_ACTIVITY_ID } from "@/lib/precalc/learning-evidence/precalc-pilot";
import { topic11Db } from "./topic11Db";

const handler = (mutation: object) =>
  Reflect.get(mutation, "_handler") as (
    ctx: unknown,
    args: Record<string, unknown>,
  ) => Promise<unknown>;

const sourceAcknowledgement = {
  contractVersion: "practice.v1",
  activityId: PRECALCULUS_TOPIC_11_SOURCE_ACTIVITY_ID,
  mode: "worked_example",
  status: "submitted",
  answers: {},
  parts: [],
};

describe("Topic 1.1 draft gate", () => {
  it("rejects a new student acknowledgement and writes no records", async () => {
    const { ctx, rows } = topic11Db();
    const before = structuredClone(rows);

    await expect(
      handler(createTopic11DailySubmission)(ctx, {
        userId: "student",
        activityId: PRECALCULUS_TOPIC_11_SOURCE_ACTIVITY_ID,
        idempotencyKey: "draft-source",
        submissionData: sourceAcknowledgement,
      }),
    ).rejects.toThrow("Precalculus pilot curriculum is not approved");
    expect(rows).toEqual(before);
  });

  it("rejects a teacher confirmation for the current assigned source and writes no evidence", async () => {
    const { ctx, rows } = topic11Db();
    const submittedAt = 100;
    rows.activity_submissions!.push({
      _id: "submission",
      userId: "student",
      activityId: "source-activity",
      stableActivityId: PRECALCULUS_TOPIC_11_SOURCE_ACTIVITY_ID,
      masteryContractVersion: "learning-evidence.v1",
      createIdempotencyKey: "acknowledgement",
      attemptOrdinal: 1,
      submissionData: {
        ...sourceAcknowledgement,
        attemptNumber: 1,
        submittedAt: new Date(submittedAt).toISOString(),
      },
      submittedAt,
      createdAt: submittedAt,
      updatedAt: submittedAt,
    });
    const before = structuredClone(rows);
    expect(
      await hasCurrentTopic11Source(
        ctx as never,
        "lesson" as never,
        "source-activity" as never,
        submittedAt,
      ),
    ).toBe(true);

    await expect(
      handler(submitTopic11TeacherSubmission)(ctx, {
        teacherId: "teacher",
        learnerId: "student",
        classId: "class",
        submissionId: "submission",
      }),
    ).rejects.toThrow("invalid_source_assignment");
    expect(rows).toEqual(before);
  });
});
