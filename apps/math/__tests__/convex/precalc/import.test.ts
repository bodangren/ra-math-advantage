/// <reference types="vite/client" />
import { getFunctionName } from "convex/server";
import { expect, it } from "vitest";
import { PRECALC_PROBLEM_FAMILIES } from "@math-platform/math-content/problem-families/precalc";
import { createHarness } from "./lesson-seed-harness";
import { seedPrecalc } from "@/convex/seed/precalc/index";
import {
  getPracticeIndex,
  getTeacherData,
  getTeacherTopicProgress,
  getLesson,
  getTransferPractice,
  submitTransferPractice,
} from "@/convex/precalc/course";
import { transferLinks, transferTask } from "@/convex/precalc/transferPractice";
import { OBJECTIVE_POLICIES } from "@/convex/seed/precalc/objective_policies";
const seeds = import.meta.glob<Record<string, object>>("../../../convex/seed/precalc/*.ts", {
  eager: true,
});
function fixture() {
  const { db, rows } = createHarness();
  const runMutation = async (ref: Parameters<typeof getFunctionName>[0]) => {
    const [path, name] = getFunctionName(ref).split(":");
    return Reflect.get(seeds["../../../convex/" + path + ".ts"][name], "_handler")({ db }, {});
  };
  return { db, rows, seed: () => Reflect.get(seedPrecalc, "_handler")({ runMutation }, {}) };
}
it.each([
  "seed_lesson_1_4:seedLesson1_4",
  "seed_lesson_standards:seedLessonStandards",
  "seed_objective_policies:seedObjectivePolicies",
])("reports a required AP seed failure in %s", async (step) => {
  const runMutation = async (ref: Parameters<typeof getFunctionName>[0]) => {
    if (getFunctionName(ref) !== "seed/precalc/" + step) return [];
    if (step.includes(":seedLesson1_4")) throw new Error("Lesson unavailable");
    return [{ success: false, error: "Standard unavailable" }];
  };
  await expect(Reflect.get(seedPrecalc, "_handler")({ runMutation }, {})).rejects.toThrow(
    /^(Lesson|Standard) unavailable$/,
  );
});

it("seeds every published unit twice without changing another course or resetting progress", async () => {
  const { db, rows, seed } = fixture();
  const variantKey = PRECALC_PROBLEM_FAMILIES[0].variantKey;
  const im3 = await db.insert("lessons", {
    courseKey: "im3",
    slug: "1-1-change-in-tandem",
    title: "Original",
    unitNumber: 1,
    orderIndex: 1,
  });
  const shared = await db.insert("competency_standards", {
    code: "HSF-IF.B.4",
    description: "Existing shared standard",
    isActive: true,
  });
  await db.insert("objective_policies", { courseKey: "im3", standardId: shared, priority: 99 });
  await db.insert("practice_variants", {
    courseKey: "im3",
    variantKey,
    description: "Existing practice",
  });
  const before = structuredClone(rows);
  await seed();
  const ap = rows.lessons.filter((l) => l.courseKey === "precalc");
  expect(rows.courses).toMatchObject([{ courseKey: "precalc", sequence: 4 }]);
  expect(ap).toHaveLength(58);
  expect([1, 2, 3, 4].map((unit) => ap.filter((l) => l.unitNumber === unit).length)).toEqual([
    14, 15, 15, 14,
  ]);
  expect(rows.lesson_versions).toHaveLength(58);
  expect(rows.phase_versions).toHaveLength(58 * 7);
  expect(rows.lesson_versions.every((v) => v.status === "published" && v.lessonId !== im3)).toBe(
    true,
  );
  expect(rows.competency_standards.filter((r) => r.code === "HSF-IF.B.4")).toHaveLength(1);
  expect(rows.lesson_standards.some((l) => l.standardId === shared)).toBe(true);
  expect(rows.objective_policies.filter((r) => r.courseKey === "precalc")).toHaveLength(
    new Set(OBJECTIVE_POLICIES.map((p) => p.standardId)).size,
  );
  expect(rows.practice_variants.filter((v) => v.courseKey === "precalc")).toHaveLength(
    PRECALC_PROBLEM_FAMILIES.length,
  );
  expect(
    rows.practice_variants.find((v) => v.courseKey === "precalc" && v.variantKey === variantKey),
  ).toMatchObject({ objectiveIds: PRECALC_PROBLEM_FAMILIES[0].objectiveIds });
  for (const name of Object.keys(before))
    expect(rows[name].slice(0, before[name].length)).toEqual(before[name]);
  await db.insert("student_progress", {
    userId: "learner",
    phaseId: rows.phase_versions[0]._id,
    status: "completed",
  });
  const ids = Object.fromEntries(
    Object.entries(rows).map(([k, list]) => [k, list.map((item) => item._id)]),
  );
  await seed();
  expect(
    Object.fromEntries(Object.entries(rows).map(([k, list]) => [k, list.map((item) => item._id)])),
  ).toEqual(ids);
  expect(rows.student_progress[0]).toMatchObject({
    phaseId: rows.phase_versions[0]._id,
    status: "completed",
  });
  expect(rows.organizations).toBeUndefined();
  expect(rows.profiles).toBeUndefined();
});
it("opens all topics and their real practice links without matching an IM3 unit", async () => {
  const { db, rows, seed } = fixture();
  await db.insert("lessons", {
    courseKey: "im3",
    slug: "1-1-change-in-tandem",
    unitNumber: 1,
    orderIndex: 1,
    title: "Unrelated",
  });
  await seed();
  const learnerId = await db.insert("profiles", {
    username: "student",
    role: "student",
    organizationId: "school",
  });
  await db.insert("auth_credentials", {
    profileId: learnerId,
    username: "student",
    role: "student",
    organizationId: "school",
    isActive: true,
  });
  const ctx = { db };
  const checks = new Set<number>();
  for (const lesson of rows.lessons.filter((l) => l.courseKey === "precalc")) {
    const { unitNumber: unit, orderIndex: topic } = lesson;
    const page = await Reflect.get(getLesson, "_handler")(ctx, { learnerId, unit, topic });
    expect(page?.phases).toHaveLength(7);
    if (unit === 1 && topic === 1) {
      expect(page.topic11).toEqual({
        workedSource: null,
        deliveryState: null,
        approvedPilot: [],
        savedPractice: { guidedPractice: null, independentPractice: null },
      });
    } else expect(page).not.toHaveProperty("topic11");
    expect(page.title).not.toBe("Unrelated");
    const links = await transferLinks(ctx as never, unit + "." + topic);
    for (const link of links) checks.add(link.row);
  }
  expect(checks.size).toBe(
    rows.activities.filter((a) => a.componentKey === "precalculus-transfer").length,
  );
  expect(checks.size).toBeGreaterThan(0);
  const practice = () =>
    Reflect.get(getPracticeIndex, "_handler")(ctx, { learnerId, asOf: Date.now() });
  const index = await practice();
  expect(index).toHaveLength(58);
  expect(index.flatMap((topic: { checks: unknown[] }) => topic.checks)).toHaveLength(112);
  const hidden = rows.activities.find((a) => a.componentKey === "precalculus-transfer")!;
  const approval = hidden.approval;
  await db.patch(hidden._id, { approval: { status: "rejected" } });
  expect((await practice()).flatMap((topic: { checks: unknown[] }) => topic.checks)).toHaveLength(
    111,
  );
  await db.patch(hidden._id, { approval });
  for (const row of checks) {
    const read = () => Reflect.get(getTransferPractice, "_handler")(ctx, { learnerId, row });
    const first = await read();
    expect(first?.attempt).toBe(1);
    expect(first.parts[0]).not.toHaveProperty("answer");
    const question = transferTask(row, 1);
    const answers = Object.fromEntries(question.parts.map((p) => [p.id, String(p.answer)]));
    const submit = () =>
      Reflect.get(submitTransferPractice, "_handler")(ctx, {
        learnerId,
        row,
        answers,
        attempt: 1,
        version: 1,
      });
    const score = await submit();
    expect(score).toMatchObject({
      attempt: 1,
      score: question.parts.length,
      maxScore: question.parts.length,
    });
    expect(await submit()).toEqual(score);
    expect((await read()).last).toMatchObject({
      submissionId: score.submissionId,
      score: question.parts.length,
    });
  }
  expect(rows.activity_submissions).toHaveLength(checks.size);
  const teacher = { username: "teacher", role: "teacher", organizationId: "school" };
  const teacherId = await db.insert("profiles", teacher);
  await db.insert("auth_credentials", { ...teacher, profileId: teacherId, isActive: true });
  const classId = await db.insert("classes", { teacherId, archived: false, courseKey: "precalc" });
  await db.insert("class_enrollments", { classId, studentId: learnerId, status: "active" });
  const review = await Reflect.get(getTeacherData, "_handler")(ctx, {
    teacherId,
    view: "review",
    reviewIds: [learnerId],
  });
  expect(review.students[0].submissions).toHaveLength(Math.min(checks.size, 100));
  expect(
    review.students[0].submissions.every(
      (row: { transferReview?: { row: number } }) =>
        row.transferReview && checks.has(row.transferReview.row),
    ),
  ).toBe(true);
  const progress = () =>
    Reflect.get(getTeacherTopicProgress, "_handler")(ctx, { teacherId, learnerId });
  const initial = await progress();
  expect(initial.topics).toHaveLength(58);
  expect(initial.topics[0].reflection).toBe("Not started");
  const phaseId = rows.phase_versions.find((p) => p.phaseType === "reflection")!._id;
  const id = await db.insert("lesson_responses", {
    learnerId,
    phaseId,
    response: "private reflection",
    createdAt: Date.now() - 1,
  });
  const submitted = await progress();
  expect(submitted.topics).toContainEqual(expect.objectContaining({ reflection: "Submitted" }));
  expect(JSON.stringify(submitted)).not.toContain("private reflection");
  await db.patch(id, { score: 0, maxScore: 1 });
  expect((await progress()).topics).toContainEqual(
    expect.objectContaining({ reflection: "Reviewed" }),
  );
  await db.patch(classId, { courseKey: "im3" });
  await expect(progress()).rejects.toThrow("Forbidden");
});
