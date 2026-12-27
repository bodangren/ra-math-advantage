import { expect, it } from "vitest";
import { getTeacherData } from "@/convex/course";
import { topic11Db } from "./topic11Db";

const day = 86400000;
const now = Date.UTC(2026, 11, 22);

function fixture() {
  const { ctx, rows } = topic11Db();
  Object.assign(rows.classes![0]!, { name: "Morning" });
  Object.assign(rows.class_enrollments![0]!, {
    enrolledAt: now - 8 * day,
    updatedAt: now - 8 * day,
  });
  rows.class_lessons![0]!.assignedAt = now - day;
  rows.phase_versions!.push({
    _id: "exit",
    lessonVersionId: "lesson-version",
    phaseNumber: 7,
    phaseType: "reflection",
  });
  rows.lesson_responses = [];
  const read = async () => {
    const query = Reflect.get(getTeacherData, "_handler");
    return (await query(ctx, { teacherId: "teacher", view: "review", asOf: now })).students[0]
      .checkIns;
  };
  const write = (createdAt: number, phaseId = "exit") => {
    rows.lesson_responses!.push({
      _id: "writing",
      learnerId: "student",
      phaseId,
      response: "4",
      createdAt,
    });
  };
  return { ctx, rows, read, write };
}

it("checks roster membership before reading a bounded group of student work", async () => {
  const { rows, ctx, write } = fixture();
  const query = Reflect.get(getTeacherData, "_handler");
  const review = (reviewIds: string[]) =>
    query(ctx, { teacherId: "teacher", view: "review", asOf: now, reviewIds });
  for (const id of ["second", "third"]) {
    rows.profiles!.push({ ...rows.profiles![1], _id: id, username: id });
    rows.class_enrollments!.push({ ...rows.class_enrollments![0], _id: id, studentId: id });
  }
  write(now);
  const roster = await review([]);
  expect(roster.students).toEqual([]);
  expect(roster.enrollments).toHaveLength(3);
  const first = await review(["student", "second"]);
  expect(first.students).toMatchObject([
    { id: "student", pending: [{ id: "writing" }], checkIns: [] },
    { id: "second", pending: [], checkIns: [{ remaining: ["1.1"], inactive: true }] },
  ]);
  expect(first.enrollments).toEqual(roster.enrollments);
  expect((await review(["third"])).students).toMatchObject([{ id: "third" }]);
  await expect(review(["student", "second", "third"])).rejects.toThrow();
  await expect(review(["student", "student"])).rejects.toThrow();
  await expect(review(["unknown"])).rejects.toThrow();
  rows.class_enrollments![0].status = "withdrawn";
  await expect(review(["student"])).rejects.toThrow();
});

it("returns all 58 pending reflection links in a bounded review and pages longer histories", async () => {
  const { rows, ctx } = fixture();
  const review = async () =>
    (
      await Reflect.get(getTeacherData, "_handler")(ctx, {
        teacherId: "teacher",
        view: "review",
        reviewIds: ["student"],
        asOf: now,
      })
    ).students[0].pending;
  const reflections = Array.from({ length: 58 }, (_, i) => ({
    _id: "answer-" + i,
    phaseId: "reflection-" + i,
    learnerId: "student",
    response: "答".repeat(10000),
    createdAt: now - i,
  }));
  rows.lesson_responses = [...reflections];
  expect(await review()).toEqual(reflections.map(({ _id, createdAt }) => ({ id: _id, createdAt })));
  rows.lesson_responses.push({ ...reflections[0], _id: "another" });
  expect(await review()).toBeNull();
});

it("distinguishes an assigned reflection from inactivity and from another phase", async () => {
  const { rows, read, write } = fixture();
  const waiting = { classId: "class", remaining: ["1.1"], inactive: true };
  expect(await read()).toEqual([waiting]);
  write(now - day, "phase");
  expect(await read()).toEqual([{ ...waiting, inactive: false }]);
  write(now);
  expect(await read()).toEqual([]);
  expect(rows.lesson_responses![1]!.score).toBeUndefined();
  expect(rows.student_competency).toBeUndefined();
  rows.lesson_versions![0]!.status = "archived";
  rows.lesson_versions!.push({ _id: "new", lessonId: "lesson", version: 3, status: "published" });
  rows.phase_versions!.push({
    _id: "exit-3",
    lessonVersionId: "new",
    phaseNumber: 7,
    phaseType: "reflection",
  });
  expect(await read()).toEqual([{ ...waiting, inactive: false }]);
});

it("does not label new enrollments, bad dates or future assignments as missed work", async () => {
  const { rows, read, write } = fixture();
  rows.class_enrollments![0]!.enrolledAt = 0;
  expect(await read()).toEqual([]);
  rows.class_enrollments![0]!.enrolledAt = now - 8 * day;
  rows.class_lessons![0]!.assignedAt = now + 1;
  rows.class_enrollments![0]!.updatedAt = now - 7 * day + 1;
  expect(await read()).toEqual([]);
  rows.class_enrollments![0]!.updatedAt = now - 7 * day;
  expect(await read()).toEqual([{ classId: "class", remaining: [], inactive: true }]);
  rows.class_enrollments![0]!.enrolledAt = Number.NaN;
  expect(await read()).toEqual([]);
  rows.class_enrollments![0]!.enrolledAt = now - 9 * day;
  write(Number.MAX_VALUE);
  expect(await read()).toEqual([]);
});

it("uses the last student work, not a new grade, and counts recent practice", async () => {
  const { rows, read, write } = fixture();
  rows.class_lessons![0]!.assignedAt = now - 7 * day;
  write(now - 7 * day);
  Object.assign(rows.lesson_responses![0]!, { gradedAt: now, score: 0, maxScore: 4 });
  expect(await read()).toEqual([{ classId: "class", remaining: [], inactive: true }]);
  rows.activity_submissions!.push({ _id: "practice", userId: "student", submittedAt: now - day });
  expect(await read()).toEqual([]);
  rows.activity_submissions![0]!.submittedAt = now + day;
  expect(await read()).toEqual([]);
});

it("separates earlier work from missing reflections for each class and enrollment", async () => {
  const { rows, read, write } = fixture();
  const classId = "afternoon";
  rows.classes!.push({ ...rows.classes![0], _id: classId });
  const enrollment = { ...rows.class_enrollments![0], classId };
  rows.class_enrollments!.push(enrollment);
  const assignment = { ...rows.class_lessons![0], classId, assignedAt: now };
  rows.class_lessons!.push(assignment);
  write(now - day);
  Object.assign(rows.lesson_responses![0]!, { gradedAt: now, score: 0, maxScore: 2 });
  const earlier = [{ classId, remaining: [], earlier: ["1.1"], inactive: false }];
  expect(await read()).toEqual(earlier);
  assignment.assignedAt = now - day;
  Object.assign(enrollment, { enrolledAt: now, updatedAt: now });
  expect(await read()).toEqual(earlier);
  Object.assign(enrollment, { enrolledAt: now - 8 * day, updatedAt: now });
  expect(await read()).toEqual(earlier);
  write(now);
  expect(await read()).toEqual([]);
});

it("excludes future enrollments and does not accept invalid or future reflection dates", async () => {
  const { rows, read, write } = fixture();
  const enrollment = rows.class_enrollments![0]!;
  enrollment.enrolledAt = now + 1;
  expect(await read()).toEqual([]);
  enrollment.enrolledAt = now - day;
  enrollment.updatedAt = now + 1;
  expect(await read()).toEqual([]);
  enrollment.updatedAt = now - day;
  for (const invalid of [0, 1.5, Number.NaN, now + 1]) {
    write(invalid);
    expect(await read()).toEqual([{ classId: "class", remaining: ["1.1"], inactive: false }]);
  }
});

it("only checks current, accessible assignments in each active class", async () => {
  const { rows, read, write } = fixture();
  write(now, "phase");
  for (const [i, status] of ["active", "withdrawn", "active", "active"].entries()) {
    const classId = "other-" + i;
    rows.classes!.push({
      _id: classId,
      teacherId: i === 2 ? "other" : "teacher",
      archived: i === 3,
    });
    rows.class_enrollments!.push({ ...rows.class_enrollments![0], classId, status });
    rows.class_lessons!.push({ ...rows.class_lessons![0], classId });
  }
  expect(await read()).toEqual([
    { classId: "class", remaining: ["1.1"], inactive: false },
    { classId: "other-0", remaining: ["1.1"], inactive: false },
  ]);
  rows.phase_versions!.push({
    _id: "duplicate",
    lessonVersionId: "lesson-version",
    phaseNumber: 7,
    phaseType: "reflection",
  });
  expect(await read()).toEqual([]);
});

it("keeps a current reflection outside the most recent page of work", async () => {
  const { rows, read, write } = fixture();
  rows.class_lessons![0]!.assignedAt = now - 7 * day;
  write(now - 6 * day);
  for (let i = 0; i < 251; i++) write(now - day + i, "phase");
  rows.lesson_responses!.push({
    learnerId: "another",
    phaseId: "exit",
    response: "",
    createdAt: now,
  });
  expect(await read()).toEqual([]);
});

it("does not restart the activity clock when a teacher submits the same enrollment again", async () => {
  const { ctx, rows, read } = fixture();
  const before = rows.class_enrollments![0]!.updatedAt;
  const { enrollStudent, setEnrollmentStatus } = await import("@/convex/course");
  await Reflect.get(enrollStudent, "_handler")(ctx, {
    teacherId: "teacher",
    username: "student",
    classId: "class",
  });
  await Reflect.get(setEnrollmentStatus, "_handler")(ctx, {
    teacherId: "teacher",
    enrollmentId: "enrollment",
    status: "active",
  });
  expect(rows.class_enrollments![0]!.updatedAt).toBe(before);
  expect((await read())[0].inactive).toBe(true);
});
