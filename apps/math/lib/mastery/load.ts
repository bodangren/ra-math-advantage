import type { ObjectiveRow } from "@/components/courses/ObjectiveStates";
import type { DailyQuestion } from "@/components/student/DailyPractice";
import { fetchInternalQuery, internal } from "@/lib/convex/server";

// Convex queries cannot read the clock, so the server page sends the time.
export const loadDailyPractice = (
  studentId: string,
  courseKey: string,
): Promise<{ today: number; question: DailyQuestion | null } | null> =>
  fetchInternalQuery(internal.mastery.getNext, { studentId, courseKey, now: Date.now() });

export const loadObjectives = (
  studentId: string,
  courseKey: string,
): Promise<ObjectiveRow[] | null> =>
  fetchInternalQuery("mastery:getObjectives", { studentId, courseKey, now: Date.now() });
