import type { SubmissionExportRow } from "@/convex/exports";

export const submissionExportFixture: SubmissionExportRow[] = [
  {
    submissionId: "sub_001",
    studentId: "student_001",
    studentName: "Alice Johnson",
    activityId: "activity_quiz_1",
    componentKey: "comprehension-quiz",
    result: "Partly correct",
    submittedAt: 1700000000000,
  },
  {
    submissionId: "sub_002",
    studentId: "student_001",
    studentName: "Alice Johnson",
    activityId: "activity_solver_1",
    componentKey: "step-by-step-solver",
    result: "Partly correct",
    submittedAt: 1700000010000,
  },
  {
    submissionId: "sub_003",
    studentId: "student_002",
    studentName: "Bob Smith",
    activityId: "activity_quiz_1",
    componentKey: "comprehension-quiz",
    result: null,
    submittedAt: 1700000020000,
  },
];
