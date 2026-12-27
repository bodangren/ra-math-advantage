import type { FunctionReturnType } from "convex/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";

export function readStudentLessons(
  learnerId: string,
): Promise<FunctionReturnType<typeof internal.course.getLessons>> {
  return fetchInternalQuery(internal.course.getLessons, { learnerId, asOf: Date.now() });
}
