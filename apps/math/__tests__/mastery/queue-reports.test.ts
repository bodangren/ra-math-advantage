// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { getTeacherClassProficiencyHandler } from "@/convex/objectiveProficiency";
import { resolveDailyPracticeQueueResult } from "@/convex/queue/queue";
import { getSkill } from "@/lib/mastery/graph";
import { isInLessons } from "@/lib/mastery/questions";
import { at, world, type Course, type Student } from "./world";

// The full seed is slow under load.
vi.setConfig({ testTimeout: 60_000 });

type World = Awaited<ReturnType<typeof world>>;

afterEach(() => {
  vi.useRealTimers();
});

/** The mastery views of one student. The student ID is removed, so that two students can be compared. */
async function views(w: World, courseKey: Course, name: Student) {
  const studentId = w.students[name];
  const courses = await w.run("parent/visualization:projectParentVisualizationQuery", {
    studentId,
    parentProfileId: w.parent,
  });
  const result = {
    student: await w.run("mastery:getObjectives", { studentId, courseKey, now: Date.now() }),
    parent: courses.find((item: { courseKey: string }) => item.courseKey === courseKey).objectives,
    teacher: await w.run(getTeacherClassProficiencyHandler, {
      classId: w.classes[courseKey],
      studentIds: [studentId],
      now: Date.now(),
    }),
    practice: await w.run("mastery:getPractice", { studentId, courseKey, now: Date.now() }),
  };
  return JSON.parse(JSON.stringify(result).replaceAll(studentId, "student")) as typeof result;
}

type Objective = { name: string; lessons: string[]; state: string; results: number };

it("keeps the assigned IM3 objectives and partial evidence after the class closes", async () => {
  at(0);
  const w = await world();
  const studentId = w.students.Ana;
  const classId = w.classes.im3;
  await w.lesson("im3", "1.1");
  await w.ctx.db.patch(classId, { startUnit: 6 });
  await w.answer("Ana", "im3", "6.4", 9);
  const scope = { studentId, courseKey: "im3", now: Date.now() };
  const student = () => w.run("mastery:getObjectives", scope);
  const parent = async () =>
    (
      await w.run("parent/visualization:projectParentVisualizationQuery", {
        studentId,
        parentProfileId: w.parent,
      })
    ).find((row: { courseKey: string }) => row.courseKey === "im3")?.objectives;
  const before = await student();
  expect(before.map((o: Objective) => o.name.split(".")[0])).toEqual(["6c", "6g", "6h"]);
  expect(before[1]).toMatchObject({ results: 1, state: "not enough evidence" });
  expect(await parent()).toEqual(before);
  expect(await w.run("auth:closeClass", { teacherProfileId: w.teacher, classId })).toEqual({
    ok: true,
  });
  expect(await student()).toEqual(before);
  expect(await parent()).toEqual(before);
  // A new class in the same course controls current work.
  const nextClass = await w.ctx.db.insert("classes", {
    teacherId: w.teacher,
    courseKey: "im3",
    createdAt: Date.now(),
    updatedAt: Date.now(),
    archived: false,
    startUnit: 1,
    name: "New class",
  });
  await w.ctx.db.insert("class_enrollments", {
    studentId,
    classId: nextClass,
    status: "active",
    createdAt: Date.now(),
    updatedAt: Date.now(),
    enrolledAt: Date.now(),
  });
  const current = await student();
  expect(current.map((o: Objective) => o.name.split(".")[0])).toEqual(["1a", "1b"]);
  expect(await parent()).toEqual(current);
  expect(
    await w.run("auth:closeClass", { teacherProfileId: w.teacher, classId: nextClass }),
  ).toEqual({ ok: true });
  expect(await student()).toEqual(before);
  expect(await parent()).toEqual(before);
});

it("reads one learning history when a parent opens four school years", async () => {
  at(0);
  const w = await world();
  const studentId = w.students.Ana;
  await w.answer("Ana", "im1", "1.1");
  at(365);
  await w.answer("Ana", "im2", "1.1");
  at(730);
  await w.answer("Ana", "im3", "1.1", 1);
  at(1095);
  await w.skillCheck("Ana", "3.1", 843);
  for (const row of w.rows.class_enrollments)
    if (row.studentId === studentId && row.classId !== w.classes.precalc)
      await w.ctx.db.patch(row._id, { status: "completed" });

  const read = vi.spyOn(w.ctx.db, "query");
  const parent = await w.run("parent/visualization:projectParentVisualizationQuery", {
    studentId,
    parentProfileId: w.parent,
  });
  const histories = read.mock.calls.filter(([name]) => name === "skill_answers").length;
  read.mockRestore();
  expect(parent).toHaveLength(4);
  expect(parent[0].courseKey).toBe("precalc");
  for (const { courseKey, objectives } of parent) {
    const student = await w.run("mastery:getObjectives", { studentId, courseKey, now: Date.now() });
    expect(objectives, courseKey).toEqual(student);
    expect(
      student.some((o: Objective) => o.results > 0),
      courseKey,
    ).toBe(true);
  }
  expect(histories).toBe(1);
});

it(
  "shows the standards for the assigned lesson in each course without awarding standard mastery",
  { timeout: 60000 },
  async () => {
    at(0);
    const w = await world();
    await w.run("seed:seedAll");
    for (const [courseKey, number, codes] of [
      ["im1", "4.6", ["HSF-IF.C.7", "HSA-CED.A.2"]],
      ["im2", "8.6", ["HSF-IF.C.7b", "HSF-IF.A.2"]],
      ["im3", "6.3", ["HSF-LE.A.4", "HSF-BF.B.5"]],
      ["precalc", "3.14", ["HSF-IF.B.5", "HSF-IF.A.2"]],
    ] as const) {
      const [unit, order] = number.split(".").map(Number);
      const lesson = w.rows.lessons.find(
        (l) => l.courseKey === courseKey && l.unitNumber === unit && l.orderIndex === order,
      )!;
      const scope = { userId: w.teacher, classId: w.classes[courseKey], courseKey };
      await w.run("teacher/lessonAssignment:assignLessonToClass", {
        ...scope,
        lessonId: lesson._id,
      });
      const detail = await w.run("teacher:getTeacherStudentDetail", {
        ...scope,
        studentId: w.students.Ana,
        now: Date.now(),
      });
      expect(detail.lessonStandards?.[number], courseKey).toEqual(
        expect.arrayContaining([...codes]),
      );
      expect(detail.objectives.some((o: Objective) => o.lessons.includes(number))).toBe(true);
      expect(detail.objectives.every((o: Objective) => o.state === "not measured")).toBe(true);
      expect(w.rows.student_competency ?? []).toHaveLength(0);
    }
  },
);

it("shows IM2 lesson standards without creating an objective for indirect proof or parabolas", async () => {
  at(0);
  const w = await world();
  const detail = (classId: string) =>
    w.run("teacher:getTeacherStudentDetail", {
      userId: w.teacher,
      studentId: w.students.Ana,
      courseKey: "im2",
      classId,
      now: Date.now(),
    });
  await w.lesson("im2", "1.5");
  const first = await detail(w.classes.im2);
  expect(first.objectives).toEqual([]);
  expect(first.lessonStandards).toEqual({ "1.5": ["HSN-RN.B.3"] });

  await w.lesson("im2", "5.8");
  const both = await detail(w.classes.im2);
  expect(both.objectives).toEqual([]);
  expect(both.lessonStandards).toEqual({
    "1.5": ["HSN-RN.B.3"],
    "5.8": ["HSG-GPE.A.2", "HSG-GPE.B.4"],
  });
  expect(w.rows.student_competency ?? []).toHaveLength(0);
  expect(await detail(w.classes.im1)).toEqual({ status: "not_found" });
});

it("shows the missing midpoint skill to the student, teacher and parent in IM2 Lesson 4.3", async () => {
  at(0);
  const w = await world();
  await w.lesson("im2", "4.3");
  const scope = { studentId: w.students.Ana, courseKey: "im2" };
  const distance = "math.us-hs.skill.graph-a-rectangular-solid-and-find-the-distance-between-two";
  const midpoint = "math.us-hs.skill.find-the-midpoint-of-a-segment-in-three-dimensional-space-an";
  // Twelve earlier distance answers. The student has never plotted a midpoint.
  for (let form = 0, n = 0; n < 12; form++) {
    if (isInLessons(distance, form)) continue;
    at(Math.floor(n / 4), n++);
    await w.ctx.db.insert("skill_answers", {
      ...scope,
      skillId: distance,
      form,
      reason: "class",
      version: 2,
      correct: [true],
      answers: ["12"],
      submittedAt: Date.now(),
    });
  }
  const now = Date.now();
  const student = await w.run("mastery:getObjectives", { ...scope, now });
  const classReport = await w.run("mastery:getPractice", { ...scope, now });
  expect(student).toMatchObject(classReport.objectives);
  expect(classReport.objectives[0]).not.toHaveProperty("skills");
  const teacher = await w.run("teacher:getTeacherStudentDetail", {
    ...scope,
    userId: w.teacher,
    classId: w.classes.im2,
    now,
  });
  const parent = await w.run("parent/visualization:projectParentVisualizationQuery", {
    studentId: scope.studentId,
    parentProfileId: w.parent,
  });
  expect(teacher.objectives).toEqual(student);
  expect(parent.find((row: { courseKey: string }) => row.courseKey === "im2").objectives).toEqual(
    student,
  );
  const objective = student.find((row: Objective) => row.lessons.includes("4.3"));
  expect(objective).toMatchObject({ state: "not enough evidence", results: 12 });
  expect(objective.skills).toMatchObject([
    { title: getSkill(midpoint)!.title, results: 0 },
    { title: getSkill(distance)!.title, results: 12, lastCorrect: true },
  ]);
  expect(objective.skills[0].prerequisites.flat()).toContainEqual({
    title: getSkill(distance)!.title,
    state: "met",
  });
});
it("counts two missed AP checks once each while showing both skills in all three reports", async () => {
  at(0);
  const w = await world();
  for (const [lesson, row] of [
    ["1.5", 870],
    ["2.13", 906],
  ] as const) {
    await w.skillCheck("Ana", lesson, row, { wrong: true });
    await w.skillCheck("Ana", lesson, row, { wrong: true });
  }
  const scope = { studentId: w.students.Ana, courseKey: "precalc", now: Date.now() };
  const student = await w.run("mastery:getObjectives", scope);
  const teacher = await w.run("teacher:getTeacherStudentDetail", {
    ...scope,
    classId: w.classes.precalc,
    userId: w.teacher,
  });
  const parent = await w.run("parent/visualization:projectParentVisualizationQuery", {
    studentId: scope.studentId,
    parentProfileId: w.parent,
  });
  expect(teacher.objectives).toEqual(student);
  expect(parent.find((c: { courseKey: string }) => c.courseKey === "precalc").objectives).toEqual(
    student,
  );
  for (const code of ["1.5.A", "2.13.A"]) {
    const objective = student.find((o: { name: string }) => o.name.startsWith(code));
    expect(objective).toMatchObject({ state: "not enough evidence", results: 2 });
    expect(objective.skills.filter((s: { results: number }) => s.results)).toMatchObject([
      { results: 2, lastCorrect: false },
      { results: 2, lastCorrect: false },
    ]);
  }
});

const stateOf = (rows: Objective[], lesson: string) =>
  rows
    .filter(({ lessons }) => lessons.includes(lesson))
    .map(({ state, results }) => ({ state, results }));

describe("Scenario 5: a proven skill passes its review date", () => {
  async function overdue() {
    at(0);
    const w = await world();
    // The full seed supplies the Daily Practice questions. Without it, an empty queue proves nothing.
    await w.run("seed:seedAll");
    const answers = [];
    for (const example of [1, 2, 4]) answers.push(await w.answer("Ana", "im3", "7.1", example));
    const before = await views(w, "im3", "Ana");
    at(30);
    const dashboard = await w.run("teacher:getTeacherSrsDashboardData", {
      userId: w.teacher,
      classId: w.classes.im3,
      courseKey: "im3",
    });
    const teacherCount: number = dashboard.overdueLoad.perStudent.find(
      (row: { studentId: string }) => row.studentId === w.students.Ana,
    ).overdueCount;
    const queue: Awaited<ReturnType<typeof resolveDailyPracticeQueueResult>> = await w.run(
      resolveDailyPracticeQueueResult,
      { studentId: w.students.Ana },
    );
    // The queue can also hold new work. Count only the reviews that are due.
    const dueItems = queue.items.filter(
      ({ card }) => card.state !== "new" && Date.parse(card.dueDate) < Date.now(),
    );
    return { w, answers, before, teacherCount, queue, dueItems };
  }

  it("today: the teacher sees three overdue reviews and the old queue has no question", async () => {
    const { w, answers, before, teacherCount, queue } = await overdue();
    expect(answers.map(({ score, maxScore }) => [score, maxScore])).toEqual([
      [6, 6],
      [7, 7],
      [6, 6],
    ]);
    expect(answers.flatMap(({ jobs }) => jobs)).toMatchObject([
      { ok: true },
      { ok: true },
      { ok: true },
    ]);
    // Three answers are evidence. The time without practice makes a review due, but it removes nothing.
    const evidence = [
      { state: "not enough evidence", results: 2 },
      { state: "not measured", results: 0 },
    ];
    expect(stateOf(before.student, "7.1")).toEqual(evidence);
    expect(before.practice.reviews).toBe(0);
    const now = await views(w, "im3", "Ana");
    expect(now.student).toEqual(before.student);
    expect(now.parent).toEqual(before.student);
    // Exercise 4 proves an earlier skill, which has its own review.
    expect(now.practice.reviews).toBe(2);
    expect(teacherCount).toBe(3);
    expect(queue).toMatchObject({ items: [], dueReviewCount: 0 });
  });
});

describe("Scenario 6: one student is all correct and one is all wrong", () => {
  /**
   * Both students do the same work in one course. The two IM1 lessons share the elimination skills and
   * the two IM2 lessons share the factoring skills. Thus one skill can have four results, and rule 4
   * can separate the students. Ana is all correct. Ben is all wrong.
   */
  async function sameWork(courseKey: Course) {
    at(0);
    const w = await world();
    const points = { Ana: [0, 0], Ben: [0, 0] };
    for (const name of ["Ana", "Ben"] as const) {
      const wrong = name === "Ben";
      const add = ({ score, maxScore }: { score: number; maxScore: number }) => {
        points[name][0] += score;
        points[name][1] += maxScore;
      };
      if (courseKey === "im3")
        for (const example of [1, 2, 3, 4, 5, 6])
          add(await w.answer(name, courseKey, "7.1", example, { wrong }));
      else if (courseKey === "precalc")
        for (let question = 0; question < 4; question++)
          add(await w.skillCheck(name, "1.2", 859, { wrong }));
      else
        for (const lesson of courseKey === "im1" ? ["10.3", "10.4"] : ["5.2", "5.3"]) {
          add(await w.answer(name, courseKey, lesson, 0, { wrong }));
          add(await w.checkpoint(name, courseKey, lesson, { wrong }));
        }
    }
    return {
      w,
      points,
      Ana: await views(w, courseKey, "Ana"),
      Ben: await views(w, courseKey, "Ben"),
    };
  }

  it.each([
    ["im1", 10],
    ["im2", 10],
    ["precalc", 16],
  ] as const)("the practice report names the skills of Ben in %s", async (courseKey, total) => {
    const { w, points, Ana, Ben } = await sameWork(courseKey);
    expect(points).toEqual({ Ana: [total, total], Ben: [0, total] });
    expect(w.rows.srs_review_log ?? []).toEqual([]);
    expect(Ana.practice.help).toEqual([]);
    expect(Ben.practice.help).not.toEqual([]);
    // The old class report reads only the review cards, which these courses do not make.
    expect([Ana.teacher, Ben.teacher]).toEqual([[], []]);
  });

  it.each([
    ["im1", "10.4", 5],
    ["im2", "5.3", 5],
    ["im3", "7.1", 3],
    ["precalc", "1.2", 4],
  ] as const)(
    "the student and parent objectives differ in %s Lesson %s",
    async (courseKey, lesson, results) => {
      const { Ana, Ben } = await sameWork(courseKey);
      for (const view of ["student", "parent"] as const) {
        expect(stateOf(Ana[view], lesson)).toContainEqual({
          state: "not enough evidence",
          results,
        });
        expect(stateOf(Ben[view], lesson)).toContainEqual({ state: "difficulty", results });
      }
    },
  );

  // The lists of saved work do differ today. They report results, not mastery.
  it("today: the lists of saved work differ in im1, im2 and precalc", async () => {
    for (const courseKey of ["im1", "im2"] as const) {
      const { w } = await sameWork(courseKey);
      const summary = (name: Student) =>
        w.run("integrated:parentCheckpoints", {
          parentProfileId: w.parent,
          studentId: w.students[name],
        });
      expect(await summary("Ana")).toEqual([{ courseKey, first: 2, recovered: 0, open: 0 }]);
      expect(await summary("Ben")).toEqual([{ courseKey, first: 0, recovered: 0, open: 2 }]);
    }
    const { w } = await sameWork("precalc");
    const scores = async (name: Student) => {
      const { page } = await w.run("precalc/course:getTeacherPractice", {
        teacherId: w.teacher,
        learnerId: w.students[name],
        paginationOpts: { numItems: 50, cursor: null },
      });
      return page.map((row: { score: number }) => row.score);
    };
    expect(await scores("Ana")).toEqual([4, 4, 4, 4]);
    expect(await scores("Ben")).toEqual([0, 0, 0, 0]);
  });

  it("the class report calls Ana's skill proficient and Ben's skills not proficient in im3", async () => {
    const { points, Ana, Ben } = await sameWork("im3");
    expect(points).toEqual({ Ana: [52, 52], Ben: [0, 52] });
    const proficient = (rows: { isProficient: boolean }[]) => rows.map((row) => row.isProficient);
    expect(proficient(Ana.teacher)).toEqual([true, false, false]);
    expect(proficient(Ben.teacher)).toEqual([false, false, false]);
  });
});

describe("Scenario 8: a student is perfect in Lesson 9.1", () => {
  // module-9-class-period-plan.md: Examples 1 to 3 teach 9a and Examples 4 to 6 teach 9b.
  const examples = { "9a": [1, 2, 3], "9b": [4, 5, 6] };

  /** Ana does the exercises. Ben does nothing. */
  async function perfect(numbers: number[]) {
    at(0);
    const w = await world();
    const answers = [];
    for (const example of numbers) answers.push(await w.answer("Ana", "im3", "9.1", example));
    return { w, answers, Ana: await views(w, "im3", "Ana"), Ben: await views(w, "im3", "Ben") };
  }

  it("six perfect exercises give evidence for the two objectives of the lesson", async () => {
    const { w, answers } = await perfect([...examples["9a"], ...examples["9b"]]);
    expect(answers.map(({ score, maxScore }) => [score, maxScore])).toEqual([
      [1, 1],
      [3, 3],
      [2, 2],
      [1, 1],
      [1, 1],
      [5, 5],
    ]);
    expect(w.rows.activity_submissions).toHaveLength(6);
    expect(answers.flatMap(({ jobs }) => jobs)).toEqual(
      Array(6).fill({ ok: false, skipped: true, reason: "no_blueprint" }),
    );
    const counts = async (name: Student) =>
      Object.fromEntries(
        (
          await w.run("mastery:getObjectives", {
            studentId: w.students[name],
            courseKey: "im3",
            now: Date.now(),
          })
        )
          .filter((row: { lessons: string[] }) => row.lessons.includes("9.1"))
          .map((row: { name: string; results: number }) => [row.name, row.results]),
      );
    expect(await counts("Ana")).toEqual({
      "9a. Draw angles in standard position and identify coterminal angles": 2,
      "9b. Convert between degree and radian measures and find arc lengths by using central angles": 3,
    });
    expect(await counts("Ben")).toEqual({
      "9a. Draw angles in standard position and identify coterminal angles": 0,
      "9b. Convert between degree and radian measures and find arc lengths by using central angles": 0,
    });
  });
});
