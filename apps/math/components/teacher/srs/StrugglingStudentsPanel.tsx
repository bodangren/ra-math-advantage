"use client";

import { PracticeLoadError, memoryStrength } from "./SrsDashboardPanel";
import { rosterHref } from "../TeacherRosterFilter";
import Link from "next/link";
import { AlertCircle, TrendingDown, User } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StrugglingStudentView {
  studentId: string;
  displayName: string;
  overdueCount: number;
  avgStabilityDays: number;
  weakestObjective: string;
}

export interface StrugglingStudentsPanelProps {
  students: StrugglingStudentView[] | null;
  classId?: string;
  isLoading?: boolean;
  onStudentClick?: (studentId: string) => void;
}

/**
 * Renders a single struggling student card with urgency metrics.
 *
 * @param {{ student: StrugglingStudentView; rank: number; onClick?: (studentId: string) }} props - Student card configuration.
 * @returns {JSX.Element} A styled student card.
 */
function StudentCard({
  student,
  classId,
  rank,
  onClick,
}: {
  student: StrugglingStudentView;
  classId?: string;
  rank: number;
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
            {student.overdueCount > 0 && student.weakestObjective && (
              <p className="text-xs text-muted-foreground break-words">
                Lowest memory strength for {student.weakestObjective}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="text-right">
            <div className="flex items-center justify-end gap-1">
              {student.overdueCount > 0 && (
                <AlertCircle className="h-3.5 w-3.5 text-red-500" aria-hidden="true" />
              )}
              <span
                className={cn(
                  "text-lg font-bold font-mono-num",
                  student.overdueCount > 0 ? "text-red-600" : "text-foreground",
                )}
              >
                {student.overdueCount}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">overdue</p>
          </div>

          <div className="text-right">
            <p className="text-lg font-bold font-mono-num text-foreground">
              {memoryStrength.format(student.avgStabilityDays)}
            </p>
            <p className="text-xs text-muted-foreground">Memory strength</p>
          </div>
        </div>
      </div>

      {student.overdueCount > 0 && (
        <div className="mt-2 pt-2 border-t border-border">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <TrendingDown className="h-3 w-3" aria-hidden="true" />
            <span>Rank #{rank + 1} by urgency</span>
          </div>
        </div>
      )}
    </Link>
  );
}

/**
 * Renders a list of struggling students ranked by urgency.
 *
 * @param {StrugglingStudentsPanelProps} props - Struggling students panel configuration.
 * @returns {JSX.Element} A styled struggling students panel.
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

  const flagged = students?.filter((student) => student.overdueCount > 0).length;

  return (
    <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-foreground">Student practice</h2>
      {students === null ? (
        <PracticeLoadError />
      ) : (
        <p className="text-sm text-muted-foreground mb-4">
          {flagged ? `Showing ${flagged} with overdue cards.` : "No students flagged."}
        </p>
      )}

      <div className="space-y-3">
        {students?.map((student, index) => (
          <StudentCard
            key={student.studentId}
            student={student}
            classId={classId}
            rank={index}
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
