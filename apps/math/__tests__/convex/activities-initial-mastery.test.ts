import { describe, expect, it, vi } from "vitest";
import { submitActivity } from "@/convex/activities";
import type { MutationCtx } from "@/convex/_generated/server";
import type { Id } from "@/convex/_generated/dataModel";

const activityId = "activities:initial-mastery" as Id<"activities">;
const studentId = "profiles:initial-mastery" as Id<"profiles">;

async function grade(
  answer: string,
  existing?: { masteryLevel: number; updatedBy?: string },
  mode = "independent_practice",
  hintsUsed = 0,
  secondAnswer?: string,
  phaseType?: string,
) {
  const patch = vi.fn();
  const blanks = [{ id: "answer", correctAnswer: "2" }];
  if (secondAnswer) blanks.push({ id: "second", correctAnswer: "4" });
  const insert = vi.fn(async (table: string) => `${table}:saved`);
  const query = {
    withIndex: () => query,
    order: () => query,
    unique: async () => null,
    first: async () => null,
  };
  const ctx = {
    db: {
      get: async (id: string) =>
        id === "phase"
          ? { phaseType }
          : {
              _id: activityId,
              componentKey: "fill-in-the-blank",
              standardId: "competency_standards:initial-mastery",
              props: {
                blanks,
                gradingRules: blanks.map(({ id }) => ({
                  partId: id,
                  ruleType: "exact_match",
                  maxScore: 1,
                })),
              },
            },
      query: (table: string) => {
        if (table === "phase_sections")
          return { withIndex: () => (phaseType ? [{ phaseVersionId: "phase" }] : []) };
        if (table !== "student_competency") return query;
        return {
          withIndex: () => ({ unique: async () => existing && { _id: "score", ...existing } }),
        };
      },
      patch,
      insert,
    },
    scheduler: { runAfter: vi.fn(async () => "scheduled") },
  } as unknown as MutationCtx;
  // Convex exposes the registered handler for isolated mutation tests.
  const handler = (
    submitActivity as unknown as {
      _handler: (
        ctx: MutationCtx,
        args: {
          userId: Id<"profiles">;
          activityId: Id<"activities">;
          idempotencyKey: string;
          submissionData: Record<string, unknown>;
        },
      ) => Promise<{ score: number; maxScore: number }>;
    }
  )._handler;
  const result = await handler(ctx, {
    userId: studentId,
    activityId,
    idempotencyKey: "first-submission",
    submissionData: {
      contractVersion: "practice.v1",
      activityId,
      mode,
      status: "submitted",
      attemptNumber: 1,
      submittedAt: "2026-09-07T00:00:00.000Z",
      answers: { answer, ...(secondAnswer ? { second: secondAnswer } : {}) },
      parts: [{ partId: "answer", rawAnswer: answer, hintsUsed }],
    },
  });
  return { insert, patch, result };
}

describe("competency from server grading", () => {
  it.each([
    ["999", 0],
    ["2", 100],
  ] as const)("records the server score for first answer %s", async (answer, masteryLevel) => {
    const { result, insert } = await grade(answer);
    expect(result).toMatchObject({ score: masteryLevel / 100, maxScore: 1 });
    expect(insert).toHaveBeenCalledWith(
      "student_competency",
      expect.objectContaining({
        studentId,
        masteryLevel,
      }),
    );
  });

  it("keeps two half scores at 50 percent", async () => {
    const { patch, result } = await grade(
      "2",
      { masteryLevel: 50, updatedBy: studentId },
      "independent_practice",
      0,
      "0",
    );
    expect(result).toMatchObject({ score: 1, maxScore: 2 });
    expect(patch).toHaveBeenCalledWith("score", expect.objectContaining({ masteryLevel: 50 }));
  });

  it("preserves teacher decisions and records without a known author", async () => {
    for (const updatedBy of ["profiles:teacher", undefined]) {
      const { patch } = await grade("2", { masteryLevel: 70, updatedBy });
      expect(patch).not.toHaveBeenCalled();
    }
  });

  it.each([
    ["guided_practice", false],
    ["worked_example", false],
    ["independent_practice", true],
  ] as const)("checks an Independent request against its %s phase", async (phase, credited) => {
    const { result, insert } = await grade("2", undefined, undefined, 0, undefined, phase);
    expect(result.score).toBe(1);
    expect(insert.mock.calls.some(([table]) => table === "student_competency")).toBe(credited);
  });

  it.each([
    ["guided_practice", 0],
    ["independent_practice", 1],
  ] as const)("keeps %s with %i hints out of independent scores", async (mode, hints) => {
    const { result, insert } = await grade("2", undefined, mode, hints);
    expect(result.score).toBe(1);
    expect(insert).toHaveBeenCalledWith("activity_submissions", expect.anything());
    expect(insert).not.toHaveBeenCalledWith("student_competency", expect.anything());
  });
});
