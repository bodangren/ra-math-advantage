"use client";

import { PracticeLoadError } from "./SrsDashboardPanel";
import { rosterHref } from "../TeacherRosterFilter";
import Link from "next/link";
import { User } from "lucide-react";

export interface StrugglingStudentView {
  studentId: string;
  displayName: string;
  overdueCount: number;
}

export interface StrugglingStudentsPanelProps {
  students: StrugglingStudentView[] | null;
  classId?: string;
  isLoading?: boolean;
  onStudentClick?: (studentId: string) => void;
}

/**
 * Renders one student with the number of cards that have a planned time before now.
 *
 * @param {{ student: StrugglingStudentView; onClick?: (studentId: string) }} props - Student card configuration.
 * @returns {JSX.Element} A styled student card.
 */
function StudentCard({
  student,
  classId,
  onClick,
}: {
  student: StrugglingStudentView;
  classId?: string;
  onClick?: (studentId: string) => void;
}) {
  return (
    <Link
      href={rosterHref(`/teacher/students?id=${encodeURIComponent(student.studentId)}`, {
        classId,
      })}
      className="block rounded-lg border bg-card p-4 transition-colors hover:bg-muted/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      onClick={
        onClick
          ? (event) => {
              event.preventDefault();
              onClick(student.studentId);
            }
          : undefined
      }
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-muted flex items-center justify-center">
            <User className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="font-medium text-foreground underline break-words">
              {student.displayName}
            </p>
          </div>
        </div>

        <div className="flex-shrink-0 text-right">
          <p className="text-lg font-bold font-mono-num text-foreground">{student.overdueCount}</p>
          <p className="text-xs text-muted-foreground">
            {student.overdueCount === 1 ? "card" : "cards"} with a planned time before now
          </p>
        </div>
      </div>
    </Link>
  );
}

/**
 * Renders students in the given order, with links to their work.
 *
 * @param {StrugglingStudentsPanelProps} props - Student practice panel configuration.
 * @returns {JSX.Element} A styled student practice panel.
 */
export function StrugglingStudentsPanel({
  students,
  classId,
  isLoading = false,
  onStudentClick,
}: StrugglingStudentsPanelProps) {
  if (isLoading) {
    return (
      <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-foreground mb-4">Student practice</h2>
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 bg-muted/50 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const waiting = students?.filter((student) => student.overdueCount > 0).length;

  return (
    <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-foreground">Student practice</h2>
      {students === null ? (
        <PracticeLoadError />
      ) : (
        <p className="text-sm text-muted-foreground mb-4">
          {waiting
            ? `Showing ${waiting} ${waiting === 1 ? "student who has" : "students who have"} cards with a planned time before now.`
            : "No student has a card with a planned time before now."}
        </p>
      )}

      <div className="space-y-3">
        {students?.map((student) => (
          <StudentCard
            key={student.studentId}
            student={student}
            classId={classId}
            onClick={onStudentClick}
          />
        ))}
      </div>

      {students && students.length > 0 && onStudentClick && (
        <div className="mt-4 pt-4 border-t border-border">
          <p className="text-xs text-muted-foreground text-center">
            Select a student to review their practice.
          </p>
        </div>
      )}
    </div>
  );
}
