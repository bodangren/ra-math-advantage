import type { FunctionReturnType } from "convex/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";

export function readStudentLessons(
  learnerId: string,
): Promise<FunctionReturnType<typeof internal.precalc.course.getLessons>> {
  return fetchInternalQuery(internal.precalc.course.getLessons, { learnerId, asOf: Date.now() });
}

export function readPracticeIndex(
  learnerId: string,
): Promise<FunctionReturnType<typeof internal.precalc.course.getPracticeIndex>> {
  return fetchInternalQuery(internal.precalc.course.getPracticeIndex, {
    learnerId,
    asOf: Date.now(),
  });
}
