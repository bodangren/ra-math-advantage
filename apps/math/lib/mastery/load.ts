import type { ObjectiveRow } from "@/components/courses/ObjectiveStates";
import type { StudentPractice } from "@/components/teacher/ClassPractice";
import type { DailyQuestion } from "@/components/student/DailyPractice";
import { fetchInternalQuery } from "@/lib/convex/server";

// Convex queries cannot read the clock, so the server page sends the time.
export const loadDailyPractice = async (
  studentId: string,
  courseKey: string,
): Promise<{ today: number; question: DailyQuestion | null; usedUp: string[] } | null> =>
  fetchInternalQuery("dailyPractice:getNext", { studentId, courseKey, now: Date.now() });

export const loadObjectives = async (
  studentId: string,
  courseKey: string,
): Promise<ObjectiveRow[] | null> =>
  fetchInternalQuery("mastery:getObjectives", { studentId, courseKey, now: Date.now() });

export const loadPractice = async (
  studentId: string,
  courseKey: string,
  now: number,
): Promise<(StudentPractice & { objectives: ObjectiveRow[] }) | null> =>
  fetchInternalQuery("mastery:getPractice", { studentId, courseKey, now });
