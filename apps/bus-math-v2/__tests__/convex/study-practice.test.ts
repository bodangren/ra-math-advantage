import { describe, expect, it, vi } from "vitest";
import { savePracticeTestResult } from "@/convex/study";

const save = (
  savePracticeTestResult as unknown as {
    _handler: (ctx: unknown, args: unknown) => Promise<unknown>;
  }
)._handler;
const attempt = {
  userId: "student",
  unitNumber: 5,
  lessonsTested: ["unit-5-lesson-1"],
  score: 1,
  questionCount: 2,
  perLessonBreakdown: [{ lessonId: "unit-5-lesson-1", correct: 1, total: 2 }],
  durationSeconds: 19,
};
function fixture() {
  const insert = vi.fn(async (table: string, _row: unknown) => table);
  return { db: { get: async () => ({ _id: "student" }), insert } };
}
describe("ungraded practice", () => {
  it("saves the score and the matching study session in one mutation without mastery or course progress", async () => {
    const ctx = fixture();
    await save(ctx, attempt);
    expect(ctx.db.insert).toHaveBeenCalledTimes(2);
    expect(ctx.db.insert).toHaveBeenCalledWith(
      "practice_test_results",
      expect.objectContaining({ score: 1, questionCount: 2, userId: "student" }),
    );
    expect(ctx.db.insert).toHaveBeenCalledWith(
      "study_sessions",
      expect.objectContaining({
        activityType: "practice_test",
        userId: "student",
        curriculumScope: { type: "unit", unitNumber: 5 },
        results: { itemsSeen: 2, itemsCorrect: 1, itemsIncorrect: 1, durationSeconds: 19 },
      }),
    );
  });
  it("keeps the old separate session request compatible", async () => {
    const ctx = fixture();
    await save(ctx, { ...attempt, durationSeconds: undefined });
    expect(ctx.db.insert).toHaveBeenCalledTimes(1);
  });
  it.each([
    { score: 0 },
    { unitNumber: 6 },
    { questionCount: 3 },
    { durationSeconds: -1 },
    { durationSeconds: NaN },
    { lessonsTested: [] },
    { score: 0.5 },
    { perLessonBreakdown: [] },
  ])("rejects inconsistent results before either write %j", async (patch) => {
    const ctx = fixture();
    await expect(save(ctx, { ...attempt, ...patch })).rejects.toThrow();
    expect(ctx.db.insert).not.toHaveBeenCalled();
  });
});
