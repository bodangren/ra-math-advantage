import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { capstoneSlug } from "@/lib/curriculum/capstone-calendar";
import { capstoneWeeks } from "@/lib/curriculum/capstone-weeks";
import { isCapstoneUnitNumber } from "@/lib/curriculum/segment-labels";
import { businessSkills } from "@/lib/learning-evidence/skill-progress";
import { buildStudentDashboardViewModel, type StudentDashboardUnit } from "./dashboard";

export async function currentDashboard(userId: string) {
  const units = (await fetchInternalQuery(internal.student.getDashboardData, {
    userId: userId as never,
  })) as StudentDashboardUnit[];
  const dashboard = buildStudentDashboardViewModel(units);
  const lesson = dashboard.nextLesson;
  let skillUnit = lesson?.unitNumber.toString();
  if (lesson && isCapstoneUnitNumber(lesson.unitNumber)) {
    // The capstone reviews earlier skills. It has no skill unit of its own.
    const week = capstoneWeeks.find((_, index) => capstoneSlug(index + 1) === lesson.slug);
    skillUnit = businessSkills.find((skill) => skill.id === week?.skills[0])?.metadata.module;
  }
  return { ...dashboard, skillUnit: skillUnit ?? "1" };
}
