import { expect, it } from "vitest";
import { getNextLesson } from "@/convex/student";

// The lesson index is ordered by unit and position. Version reads use descending order.
async function next(
  unitNumber: number,
  lessonNumber: number,
  states: Record<string, string> = {},
  userId = "student",
  assignedLessonId?: string,
  startUnit?: number,
) {
  const lessons = [
    { _id: "first", unitNumber: 1, orderIndex: 1, slug: "first" },
    { _id: "draft", unitNumber: 1, orderIndex: 2, slug: "draft" },
    { _id: "empty", unitNumber: 1, orderIndex: 3, slug: "empty" },
    {
      _id: "second",
      courseKey: "im3",
      unitNumber: 2,
      orderIndex: 1,
      slug: "quadratics",
      title: "Old title",
    },
    { _id: "last", unitNumber: 2, orderIndex: 2, slug: "last", title: "Last lesson" },
  ];
  const versions = [
    { _id: "d", lessonId: "draft", status: "draft" },
    { _id: "e", lessonId: "empty", status: "published" },
    { _id: "hidden", lessonId: "second", status: "draft", title: "Draft" },
    { _id: "v", lessonId: "second", status: "published", title: "Quadratic functions" },
    { _id: "older", lessonId: "second", status: "published", title: "Earlier version" },
    { _id: "z", lessonId: "last", status: "published" },
  ];
  const rows: Record<string, Record<string, unknown>[]> = {
    lessons,
    class_enrollments: [{ classId: "class", studentId: "student", status: "active" }],
    class_lessons: assignedLessonId ? [{ classId: "class", lessonId: assignedLessonId }] : [],
    lesson_versions: versions,
    phase_versions: [
      { _id: "intro", lessonVersionId: "v", phaseType: "explore" },
      { _id: "work", lessonVersionId: "v", phaseType: "independent_practice" },
      { _id: "old", lessonVersionId: "older", phaseType: "learn" },
      { _id: "end", lessonVersionId: "z", phaseType: "learn" },
    ],
    student_progress: Object.entries(states).map(([phaseId, status]) => ({
      phaseId,
      status,
      userId: "student",
    })),
  };
  const db = {
    get: async (_table: string, _id: string) => ({ _id, courseKey: "im3", startUnit }),
    query: (table: string) => ({
      withIndex(name: string, configure: (q: unknown) => unknown) {
        if (name === "by_user_and_phase") {
          let matches = rows[table];
          const index = {
            eq(field: string, value: string) {
              matches = matches.filter((row) => row[field] === value);
              return index;
            },
          };
          configure(index);
          return { unique: async () => matches[0] ?? null };
        }
        const index = {
          gte: (field: string, value: number) =>
            rows[table].filter((r) => Number(r[field]) >= value),
          eq: (field: string, value: unknown) => rows[table].filter((r) => r[field] === value),
        };
        const selected = configure(index) as (typeof rows)[string];
        // A class opens the lesson together. Read each index range in one batch.
        if (name === "by_course_unit_order") return { collect: async () => selected };
        if (name === "by_lesson_and_version")
          return {
            order: (order: string) => {
              expect(order).toBe("desc");
              return selected;
            },
          };
        if (name === "by_student") return { collect: async () => selected };
        expect(name).toBe("by_lesson_version");
        return selected;
      },
    }),
  };
  return Reflect.get(getNextLesson, "_handler")({ db }, { unitNumber, lessonNumber, userId });
}

it("crosses units, skipping drafts and empty lessons", async () => {
  await expect(next(1, 1)).resolves.toEqual({
    slug: "quadratics",
    number: "2.1",
    title: "Quadratic functions",
  });
});
it("continues at the class start after an earlier review lesson", async () => {
  await expect(next(1, 1, {}, "student", undefined, 2)).resolves.toMatchObject({ number: "2.1" });
  await expect(next(1, 1, {}, "student", undefined, 3)).resolves.toBeNull();
});
it("uses the lesson title when the published version has none", async () => {
  await expect(next(2, 1)).resolves.toEqual({ slug: "last", number: "2.2", title: "Last lesson" });
});
it.each([
  [2, 2],
  [0, 1],
])("does not suggest a lesson after %i.%i", async (unit, lesson) => {
  await expect(next(unit, lesson)).resolves.toBeNull();
});

it("advances past a lesson the same student completed first, without reopening an older version", async () => {
  const done = { intro: "completed", work: "completed" };
  await expect(next(1, 1, done)).resolves.toMatchObject({ slug: "last" });
  await expect(next(1, 1, done, "another")).resolves.toMatchObject({ slug: "quadratics" });
  await expect(next(1, 1, { ...done, end: "completed" })).resolves.toBeNull();
});

it("keeps earlier unfinished work ahead of later completions and uses only the current edition", async () => {
  const earlier = { old: "completed", end: "completed", intro: "completed" };
  for (const work of ["not_started", "in_progress", "skipped"]) {
    await expect(next(1, 1, { ...earlier, work })).resolves.toMatchObject({ slug: "quadratics" });
  }
  await expect(next(1, 1, { work: "completed" })).resolves.toMatchObject({ slug: "quadratics" });
});

it("accepts an optional skip with all required work complete", async () => {
  await expect(next(1, 1, { intro: "skipped", work: "completed" })).resolves.toMatchObject({
    slug: "last",
  });
});

it("keeps the next unfinished lesson first when the class assigns a later lesson", async () => {
  const progress = { intro: "completed", work: "in_progress" };
  await expect(next(1, 1, progress, "student", "last")).resolves.toEqual({
    slug: "quadratics",
    number: "2.1",
    title: "Quadratic functions",
  });
});

it("registers getNextLesson as an internal query", () => {
  expect(getNextLesson).toHaveProperty("isInternal", true);
});
