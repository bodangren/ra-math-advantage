import type { FunctionReturnType } from "convex/server";
import type { TeacherData } from "@/components/course/TeacherCourse";
import { fetchInternalQuery, internal } from "@/lib/convex/server";

export async function teacherReview(teacherId: string) {
  const data: TeacherData = await fetchInternalQuery(internal.course.getTeacherData, {
    teacherId,
    view: "review",
    asOf: Date.now(),
  });
  await Promise.all(
    data.students.map(async (student) => {
      if (student.pending !== null) return;
      const pending = [];
      let cursor: string | null = null;
      do {
        const result: FunctionReturnType<typeof internal.course.getPendingResponses> =
          await fetchInternalQuery(internal.course.getPendingResponses, {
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
  return data;
}
