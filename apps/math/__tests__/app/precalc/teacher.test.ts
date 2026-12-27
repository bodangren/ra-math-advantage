import { getFunctionName } from "convex/server";
import { it, expect, vi } from "vitest";
import { POST } from "@/app/api/precalc/teacher/course/route";
import { getTeacherData } from "@/convex/precalc/course";
import { createHarness } from "../../convex/precalc/lesson-seed-harness";
const { query, mutate } = vi.hoisted(() => ({ query: vi.fn(), mutate: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({
  requireTeacherRequestClaims: async () => ({ sub: "teacher", role: "teacher" }),
}));
vi.mock("@/lib/convex/server", async () => ({
  ...(await import("@/convex/_generated/api")),
  fetchInternalQuery: query,
  fetchInternalMutation: mutate,
}));
function post(data: Record<string, unknown>) {
  return POST(
    new Request("http://localhost/api/precalc/teacher/course", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  );
}
it("uses the AP teacher's session for written grades and confirms introductions without giving credit", async () => {
  const request = {
    action: "recordTopic11Exposure",
    classId: "section",
    studentId: "learner",
    submissionId: "submission",
  };
  query.mockResolvedValue([{ courseKey: "im3", status: "active" }]);
  expect((await post(request)).status).toBe(403);
  expect(mutate).not.toHaveBeenCalled();
  query.mockResolvedValue([{ courseKey: "precalc", status: "active" }]);
  mutate.mockResolvedValue({
    persisted: true,
    masteryApplied: false,
    kstApplied: false,
    delivery: "new",
    decision: {
      idempotency: "new",
      exposureState: "introduced",
      eligible: false,
      reason: "teacher_led",
      masteryBearing: false,
    },
  });
  expect(await (await post(request)).json()).toEqual({ delivery: "new" });
  expect(getFunctionName(mutate.mock.calls[0][0])).toBe(
    "precalc/learningEvidence:submitTopic11TeacherSubmission",
  );
  expect(mutate.mock.calls[0][1]).toEqual({
    teacherId: "teacher",
    classId: "section",
    learnerId: "learner",
    submissionId: "submission",
  });
  const grade = { score: 1, maxScore: 2, responseId: "response", feedback: "Check the sign." };
  expect((await post({ action: "gradeResponse", teacherId: "another", ...grade })).status).toBe(
    200,
  );
  expect(getFunctionName(mutate.mock.calls[1][0])).toBe("precalc/course:gradeResponse");
  expect(mutate.mock.calls[1][1]).toEqual({ ...grade, teacherId: "teacher" });
  expect((await post({ action: "createClass", name: "Example" })).status).toBe(400);
});
it("excludes other courses and inactive students from the AP class review", async () => {
  const { db } = createHarness();
  const teacher = { organizationId: "org", role: "teacher", username: "teacher" };
  const teacherId = await db.insert("profiles", teacher);
  await db.insert("auth_credentials", { ...teacher, profileId: teacherId, isActive: true });
  const classId = await db.insert("classes", { teacherId, archived: false, courseKey: "precalc" });
  await db.insert("classes", { teacherId, archived: false, courseKey: "im3" });
  for (const isDeactivated of [false, true]) {
    const studentId = await db.insert("profiles", {
      organizationId: "org",
      role: "student",
      username: "student",
      metadata: { isDeactivated },
    });
    await db.insert("class_enrollments", { classId, studentId, status: "active" });
    for (const key of ["precalc", "im3"])
      await db.insert("activity_submissions", {
        userId: studentId,
        stableActivityId: "math." + key + ".skill.test",
        submittedAt: 1,
        precalcSharedSteps: [],
      });
  }
  const read = Reflect.get(getTeacherData, "_handler");
  const initial = await read({ db }, { teacherId, view: "review", asOf: 2, reviewIds: [] });
  expect(initial.enrollments).toHaveLength(1);
  const review = await read(
    { db },
    { teacherId, view: "review", asOf: 2, reviewIds: [initial.enrollments[0].studentId] },
  );
  expect(review.classes).toHaveLength(1);
  expect(review.students).toHaveLength(1);
  expect(review.students[0].submissions).toMatchObject([
    { stableActivityId: "math.precalc.skill.test" },
  ]);
  expect(review.students[0].submissions[0]).not.toHaveProperty("precalcSharedSteps");
});
