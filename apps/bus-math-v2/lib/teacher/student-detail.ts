import {
  buildStudentDashboardViewModel,
  type StudentDashboardSummary,
  type StudentDashboardUnit,
} from "@/lib/student/dashboard";
import {
  deriveStudentIntervention,
  interventionStatusLabel,
  type InterventionStatus,
} from "@/lib/teacher/intervention";

export interface TeacherStudentIdentity {
  id: string;
  username: string;
  displayName: string | null;
}

export interface TeacherStudentDetailInput {
  student: TeacherStudentIdentity;
  snapshot: {
    completedPhases: number;
    totalPhases: number;
    progressPercentage: number;
    lastActive: string | null;
  };
  units: StudentDashboardUnit[];
}

export interface TeacherStudentDetailViewModel {
  student: TeacherStudentIdentity;
  studentLabel: string;
  summary: StudentDashboardSummary;
  status: {
    value: InterventionStatus;
    label: string;
    needsAttention: boolean;
    emphasisClassName: string;
  };
  guidance: string;
  nextLesson: ReturnType<typeof buildStudentDashboardViewModel>["nextLesson"];
  unitSummaries: Array<{
    unitNumber: number;
    unitTitle: string;
    completedLessons: number;
    totalLessons: number;
    progressPercentage: number;
    status: "not_started" | "in_progress" | "completed";
    nextLesson: ReturnType<typeof buildStudentDashboardViewModel>["nextLesson"];
  }>;
}

const statusStyles: Record<InterventionStatus, string> = {
  completed: "border-emerald-600 text-emerald-800 dark:text-emerald-300",
  inactive: "border-amber-600 text-amber-800 dark:text-amber-300",
  recent: "border-sky-600 text-sky-800 dark:text-sky-300",
  no_activity: "text-muted-foreground",
};

function buildGuidance(
  studentLabel: string,
  summary: StudentDashboardSummary,
  status: InterventionStatus,
) {
  if (summary.totalLessons === 0) return "No published lessons are available.";
  switch (status) {
    case "completed":
      return `${studentLabel} has completed all published lessons. Check the skill results before you plan a review.`;
    case "no_activity":
      return `${studentLabel} has not recorded progress yet. Check access to the first lesson.`;
    case "inactive":
      return `Ask ${studentLabel} about the last lesson and check if they need help.`;
    case "recent":
      return `Check the next lesson and the skill results for ${studentLabel}.`;
  }
}

/**
 * Builds the complete view model for the teacher student detail page.
 * @param input - Student identity, progress snapshot, and unit data
 * @returns Complete view model with student info, status, and unit summaries
 */
export function buildTeacherStudentDetailViewModel(
  input: TeacherStudentDetailInput,
): TeacherStudentDetailViewModel {
  const dashboard = buildStudentDashboardViewModel(input.units);
  const studentLabel = input.student.displayName ?? input.student.username;
  const intervention = deriveStudentIntervention({
    ...input.student,
    ...input.snapshot,
  });

  return {
    student: input.student,
    studentLabel,
    summary: dashboard.summary,
    status: {
      value: intervention.status,
      label: interventionStatusLabel(intervention.status),
      needsAttention: intervention.needsAttention,
      emphasisClassName: statusStyles[intervention.status],
    },
    guidance: buildGuidance(studentLabel, dashboard.summary, intervention.status),
    nextLesson: dashboard.nextLesson,
    unitSummaries: dashboard.units.map((unit) => ({
      unitNumber: unit.unitNumber,
      unitTitle: unit.unitTitle,
      completedLessons: unit.completedLessons,
      totalLessons: unit.lessons.length,
      progressPercentage: unit.progressPercentage,
      status: unit.status,
      nextLesson: unit.nextLesson,
    })),
  };
}
