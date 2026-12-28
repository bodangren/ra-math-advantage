// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import { getClassStarts, setClassStart } from "@/convex/classStart";
import { getDashboardData, getNextLesson } from "@/convex/student";
import { topic11Db } from "../precalc/convex/topic11Db";

type Call = (context: unknown, args: unknown) => Promise<any>;
let db: ReturnType<typeof topic11Db>;
let ctx: any;
let rows: Record<string, any[]>;
const run = (fn: unknown, args: object) =>
  (Reflect.get(fn as object, "_handler") as Call)(ctx, args);

const one = { teacherId: "teacher", classId: "class" };
const two = { teacherId: "teacher-2", classId: "class-2" };

beforeEach(() => {
  db = topic11Db();
  rows = db.rows as Record<string, any[]>;
  ctx = {
    db: {
      ...db.ctx.db,
      delete: async (...args: unknown[]) => {
        for (const table of Object.values(rows)) {
          const index = table.findIndex((row) => row._id === args.at(-1));
          if (index >= 0) table.splice(index, 1);
        }
      },
    },
  };
  // The shared test database counts rows for a new ID. Keep IDs unique after a delete.
  let next = 0;
  ctx.db.insert = async (table: string, value: object) => {
    const _id = `${table}#${++next}`;
    (rows[table] ??= []).push({ _id, ...value });
    return _id;
  };
  rows.profiles.push(
    { _id: "teacher-2", username: "teacher-2", role: "teacher", organizationId: "org" },
    { _id: "student-2", username: "student-2", role: "student", organizationId: "org" },
  );
  rows.classes.push({
    _id: "class-2",
    name: "Two",
    courseKey: "precalc",
    teacherId: "teacher-2",
    archived: false,
  });
  rows.classes[0].name = "One";
  rows.class_enrollments.push({
    _id: "enrollment-2",
    classId: "class-2",
    studentId: "student-2",
    status: "active",
    enrolledAt: 1,
  });
  rows.lessons = [1, 2, 3].map((unit) => ({
    _id: `lesson-${unit}`,
    courseKey: "precalc",
    unitNumber: unit,
    orderIndex: 1,
    slug: `${unit}-1-lesson`,
    title: `Lesson ${unit}`,
  }));
});

describe("class start", () => {
  it("accepts an existing unit from the class teacher only", async () => {
    const start = (scope: object, startUnit: number) => run(setClassStart, { ...scope, startUnit });
    expect(await start(one, 3)).toBe(true);
    expect(rows.classes[0].startUnit).toBe(3);
    expect(rows.classes[1].startUnit).toBeUndefined();
    for (const unit of [0, 4, 2.5, NaN]) expect(await start(one, unit)).toBe(false);
    expect(await start({ ...one, teacherId: "teacher-2" }, 2)).toBe(false);
    expect(await start({ ...two, teacherId: "teacher" }, 2)).toBe(false);
    expect(await start({ ...one, teacherId: "student" }, 2)).toBe(false);
    expect(rows.classes[0].startUnit).toBe(3);
    expect(await start(one, 1)).toBe(true);
    expect(rows.classes[0].startUnit).toBeUndefined();
    rows.classes[0].archived = true;
    expect(await start(one, 3)).toBe(false);
  });

  it("lists only the open classes of the teacher in the course", async () => {
    rows.classes[0].startUnit = 3;
    const read = (teacherId: string, courseKey = "precalc") =>
      run(getClassStarts, { teacherId, courseKey });
    expect(await read("teacher")).toEqual({
      classes: [{ classId: "class", name: "One", startUnit: 3 }],
      units: [1, 2, 3],
    });
    expect((await read("teacher-2")).classes).toEqual([
      { classId: "class-2", name: "Two", startUnit: 1 },
    ]);
    expect((await read("teacher", "im3")).classes).toEqual([]);
    expect(await read("student")).toBeNull();
    rows.classes[0].archived = true;
    expect((await read("teacher")).classes).toEqual([]);
  });

  it("moves the next lesson and the dashboard, and changes nothing without a value", async () => {
    rows.lesson_versions = rows.lessons.map((lesson) => ({
      _id: `version-${lesson._id}`,
      lessonId: lesson._id,
      version: 1,
      status: "published",
    }));
    rows.phase_versions = rows.lesson_versions.map((version) => ({
      _id: `phase-${version._id}`,
      lessonVersionId: version._id,
      phaseNumber: 1,
      phaseType: "learn",
    }));
    const query = ctx.db.query;
    ctx.db.query = (table: string) => {
      const base = query(table);
      return {
        ...base,
        collect: async () => [...(rows[table] ?? [])],
        withIndex: base.withIndex,
      };
    };
    const next = () =>
      run(getNextLesson, {
        userId: "student",
        unitNumber: 1,
        lessonNumber: 1,
        courseKey: "precalc",
      });
    const units = () => run(getDashboardData, { userId: "student", courseKey: "precalc" });
    expect((await next()).number).toBe("2.1");
    expect((await units()).map((unit: any) => unit.beforeStart)).toEqual([
      undefined,
      undefined,
      undefined,
    ]);
    rows.classes[0].startUnit = 3;
    expect((await next()).number).toBe("3.1");
    expect((await units()).map((unit: any) => unit.beforeStart)).toEqual([true, true, undefined]);
    // The start of another class has no effect.
    rows.classes[0].startUnit = undefined;
    rows.classes[1].startUnit = 3;
    expect((await next()).number).toBe("2.1");
  });
});
