import type { ClassExportRow } from "@/convex/exports";

export const classExportFixture: ClassExportRow[] = [
  {
    studentId: "student_001",
    studentName: "Alice Johnson",
    lessonsCompleted: 8,
    totalLessons: 10,
    phasesCompleted: 16,
    totalPhases: 20,
    result: "Partly correct",
  },
  {
    studentId: "student_002",
    studentName: 'Smith, "Bob"',
    lessonsCompleted: 5,
    totalLessons: 10,
    phasesCompleted: 10,
    totalPhases: 20,
    result: null,
  },
];
