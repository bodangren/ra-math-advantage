import type { FunctionReturnType } from "convex/server";
import type { TeacherData } from "@/components/precalc/course/TeacherCourse";
import { fetchInternalQuery, internal } from "@/lib/convex/server";

export async function teacherReview(teacherId: string) {
  const asOf = Date.now();
  const read = (reviewIds: string[]): Promise<TeacherData> =>
    fetchInternalQuery(internal.precalc.course.getTeacherData, {
      teacherId,
      view: "review",
      asOf,
      reviewIds,
    });
  const data = await read([]);
  const ids = [
    ...new Set(data.enrollments.filter((e) => e.status === "active").map((e) => e.studentId)),
  ];
  if (!ids.length) return data;

  const roster = ({ classes, enrollments }: TeacherData) => JSON.stringify([classes, enrollments]);
  const initial = roster(data);
  const checkRoster = (page: TeacherData) => {
    if (roster(page) !== initial) throw new Error("The class roster changed. Reload the page.");
  };
  // Each student can have 58 long reflections, plus feedback and practice history.
  const groups = [];
  for (let i = 0; i < ids.length; i += 2) groups.push(ids.slice(i, i + 2));
  const pages = await Promise.all(
    groups.map(async (group) => {
      const page = await read(group);
      checkRoster(page);
      if (
        page.students.length !== group.length ||
        page.students.some((student, i) => student.id !== group[i])
      )
        throw new Error("The class roster changed. Reload the page.");
      return page.students;
    }),
  );
  data.students = pages.flat();
  await Promise.all(
    data.students.map(async (student) => {
      if (student.pending !== null) return;
      const pending = [];
      let cursor: string | null = null;
      do {
        const result: FunctionReturnType<typeof internal.precalc.course.getPendingResponses> =
          await fetchInternalQuery(internal.precalc.course.getPendingResponses, {
            teacherId,
            learnerId: student.id,
            paginationOpts: { cursor, numItems: 50 },
          });
        pending.push(...result.page);
        cursor = result.isDone ? null : result.continueCursor;
      } while (cursor !== null);
      student.pending = pending;
    }),
  );
  checkRoster(await read([]));
  return data;
}
