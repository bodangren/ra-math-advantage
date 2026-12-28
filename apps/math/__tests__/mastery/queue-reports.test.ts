// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { getTeacherClassProficiencyHandler } from "@/convex/objectiveProficiency";
import { resolveDailyPracticeQueueResult } from "@/convex/queue/queue";
import { at, world, type Course, type Student } from "./world";

// The full seed is slow under load.
vi.setConfig({ testTimeout: 60_000 });

type World = Awaited<ReturnType<typeof world>>;
const skill7a = "math.us-hs.skill.simplify-rational-expressions";

afterEach(() => {
  vi.useRealTimers();
});

/** The mastery views of one student. The student ID is removed, so that two students can be compared. */
async function views(w: World, courseKey: Course, name: Student) {
  const studentId = w.students[name];
  const projections = await w.run("parent/visualization:projectParentVisualizationQuery", {
    studentId,
    parentProfileId: w.parent,
  });
  const result = {
    student: await w.run("student/knowledge_state:getStudentKnowledgeState", {
      studentId,
      courseKey,
    }),
    parent: projections.find((item: { courseKey: string }) => item.courseKey === courseKey)
      .projection,
    teacher: await w.run(getTeacherClassProficiencyHandler, {
      classId: w.classes[courseKey],
      studentIds: [studentId],
      now: Date.now(),
    }),
  };
  return JSON.parse(JSON.stringify(result).replaceAll(studentId, "student")) as typeof result;
}

const ids = (nodes: { nodeId: string }[]) => nodes.map((node) => node.nodeId);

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

  it("today: the teacher sees three overdue reviews and the student has no question", async () => {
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
    expect(ids(before.student.mastered)).toEqual([skill7a]);
    const now = await views(w, "im3", "Ana");
    expect(ids(now.student.mastered)).toEqual([]);
    expect(ids(now.student.reviewDue)).toEqual([skill7a]);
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
        for (const lesson of courseKey === "im1" ? ["7.3", "7.4"] : ["11.6", "11.7"]) {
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

  function expectDifferentViews({ Ana, Ben }: Awaited<ReturnType<typeof sameWork>>) {
    expect(Ana.student).not.toEqual(Ben.student);
    expect(Ana.parent).not.toEqual(Ben.parent);
    expect(Ana.teacher).not.toEqual(Ben.teacher);
  }

  it.each([
    ["im1", 10],
    ["im2", 10],
    ["precalc", 16],
  ] as const)("today: the three mastery views are equal in %s", async (courseKey, total) => {
    const { w, points, Ana, Ben } = await sameWork(courseKey);
    expect(points).toEqual({ Ana: [total, total], Ben: [0, total] });
    expect(w.rows.srs_review_log ?? []).toEqual([]);
    expect(Ana).toEqual(Ben);
    expect(Ana.student.mastered).toEqual([]);
    expect(Ana.parent.canDoSummary).toBe("No skills mastered yet");
    expect(Ana.teacher).toEqual([]);
  });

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

  it("required, passes today: the student, parent and teacher views differ in im3", async () => {
    const result = await sameWork("im3");
    expect(result.points).toEqual({ Ana: [52, 52], Ben: [0, 52] });
    expectDifferentViews(result);
  });

  it("today: im3 shows Ana's proven skill and calls Ben's skills not proficient", async () => {
    const { Ana, Ben } = await sameWork("im3");
    expect(ids(Ana.student.mastered)).toEqual([skill7a]);
    expect(ids(Ben.student.mastered)).toEqual([]);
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

  it("today: six perfect exercises are saved and give no evidence", async () => {
    const { w, answers, Ana, Ben } = await perfect([...examples["9a"], ...examples["9b"]]);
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
    expect(w.rows.srs_cards ?? []).toEqual([]);
    expect(w.rows.srs_review_log ?? []).toEqual([]);
    expect(Ana.teacher).toEqual([]);
    expect(Ana).toEqual(Ben);
  });
});
