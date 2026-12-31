import { clampTeacherProgressPercentage } from "./progress";

export interface StudentDashboardRow {
  id: string;
  username: string;
  displayName: string | null;
  completedPhases: number;
  totalPhases: number;
  progressPercentage: number;
  lastActive: string | null;
  classes?: { id: string; name: string }[];
  pendingWorkbooks?: number;
}

export type InterventionStatus = "no_activity" | "inactive" | "recent" | "completed";
export type InterventionFilter = "all" | InterventionStatus;

export interface DerivedStudentIntervention extends StudentDashboardRow {
  status: InterventionStatus;
  needsAttention: boolean;
  sortName: string;
  lastActiveTimestamp: number | null;
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const priority = { inactive: 0, no_activity: 1, recent: 2, completed: 3 };
const labels = {
  no_activity: "No progress yet",
  inactive: "No progress in 7 days",
  recent: "Recent progress",
  completed: "All phases complete",
};

export function interventionStatusLabel(status: InterventionStatus) {
  return labels[status];
}

/** Compare saved phase counts and dates. The course has no fixed pace per student. */
export function deriveStudentIntervention(
  student: StudentDashboardRow,
  asOf = Date.now(),
): DerivedStudentIntervention {
  const savedAt = Date.parse(student.lastActive ?? "");
  let status: InterventionStatus;
  if (student.totalPhases > 0 && student.completedPhases === student.totalPhases) {
    status = "completed";
  } else if (!Number.isFinite(savedAt)) {
    status = "no_activity";
  } else {
    status = asOf - savedAt >= WEEK_MS ? "inactive" : "recent";
  }

  return {
    ...student,
    progressPercentage: clampTeacherProgressPercentage(student.progressPercentage),
    status,
    needsAttention: status === "inactive",
    sortName: (student.displayName ?? student.username).toLowerCase(),
    lastActiveTimestamp: Number.isFinite(savedAt) ? savedAt : null,
  };
}

export function prioritizeInterventionRows(
  students: StudentDashboardRow[],
  asOf = Date.now(),
): DerivedStudentIntervention[] {
  return students
    .map((s) => deriveStudentIntervention(s, asOf))
    .sort(
      (a, b) =>
        priority[a.status] - priority[b.status] ||
        (a.lastActiveTimestamp ?? 0) - (b.lastActiveTimestamp ?? 0) ||
        a.sortName.localeCompare(b.sortName),
    );
}

export function applyInterventionFilter(
  students: StudentDashboardRow[],
  filter: InterventionFilter,
  asOf = Date.now(),
): DerivedStudentIntervention[] {
  const rows = prioritizeInterventionRows(students, asOf);
  return filter === "all" ? rows : rows.filter((row) => row.status === filter);
}

export function buildInterventionSummary(students: StudentDashboardRow[], asOf = Date.now()) {
  const counts = { total: students.length, no_activity: 0, inactive: 0, recent: 0, completed: 0 };
  for (const student of students) counts[deriveStudentIntervention(student, asOf).status]++;
  return counts;
}
