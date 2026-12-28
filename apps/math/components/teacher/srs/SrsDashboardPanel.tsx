"use client";

import { CalendarClock, Users, Flame } from "lucide-react";

export function PracticeLoadError() {
  return (
    <p role="alert" className="text-sm">
      <span>Could not load.</span>{" "}
      <button type="button" className="underline" onClick={() => window.location.reload()}>
        Try again
      </button>
      .
    </p>
  );
}

export interface ClassHealth {
  totalActiveStudents: number;
  practicedToday: number | null;
  totalCards: number;
}

export interface OverdueLoad {
  totalOverdue: number;
  perStudent: Array<{ studentId: string; overdueCount: number }>;
}

export interface PracticeStreak {
  studentId: string;
  displayName: string;
  streak: number;
}

export interface SrsDashboardPanelProps {
  classHealth: ClassHealth | null;
  overdueLoad: OverdueLoad | null;
  streaks: PracticeStreak[] | null;
  isLoading?: boolean;
}

/**
 * Renders practice counts and practice streaks for a class.
 *
 * @param {SrsDashboardPanelProps} props - SRS dashboard panel configuration.
 * @returns {JSX.Element} A styled SRS dashboard panel.
 */
export function SrsDashboardPanel({
  classHealth,
  overdueLoad,
  streaks,
  isLoading = false,
}: SrsDashboardPanelProps) {
  if (isLoading) {
    return (
      <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-foreground mb-4">Class practice</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 bg-muted/50 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const showCards = classHealth && classHealth.totalCards > 0;
  const hasError = !classHealth || !overdueLoad || !streaks || classHealth.practicedToday === null;
  const sessionOnly = !showCards && (classHealth?.practicedToday ?? 0) > 0;
  if (!hasError && !showCards && !sessionOnly && !streaks?.length) return null;
  const overdueStudents = overdueLoad?.perStudent.filter((s) => s.overdueCount > 0).length ?? 0;

  return (
    <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-foreground mb-4">Class practice</h2>

      {hasError && <PracticeLoadError />}
      {sessionOnly && <p className="text-sm">{classHealth?.practicedToday} practiced today</p>}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {showCards && (
          <article className="bg-blue-50 dark:bg-blue-950 border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Users className="h-5 w-5 text-blue-600" aria-hidden="true" />
              <span className="text-sm text-muted-foreground">Students with cards</span>
            </div>
            <p className="text-2xl font-bold text-blue-600">{classHealth.totalActiveStudents}</p>
            {classHealth.practicedToday !== null && (
              <p className="text-xs text-muted-foreground mt-1">
                {classHealth.practicedToday} practiced today
              </p>
            )}
          </article>
        )}
        {showCards && overdueLoad && (
          <article className="bg-muted/50 border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <CalendarClock className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
              <span className="text-sm text-muted-foreground">
                Cards with a planned time before now
              </span>
            </div>
            <p className="text-2xl font-bold text-foreground">{overdueLoad.totalOverdue}</p>
            <p className="text-xs text-muted-foreground mt-1">
              for {overdueStudents} {overdueStudents === 1 ? "student" : "students"}
            </p>
          </article>
        )}

        {streaks && (showCards || streaks.length > 0) && (
          <article className="bg-orange-50 dark:bg-orange-950 border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Flame className="h-5 w-5 text-orange-600" aria-hidden="true" />
              <span className="text-sm text-muted-foreground">Top Streak</span>
            </div>
            <p className="text-2xl font-bold text-orange-600">
              {streaks.length > 0 ? streaks[0].streak : 0}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {streaks.length > 0 ? streaks[0].displayName : "No active streaks"}
            </p>
          </article>
        )}
      </div>

      {streaks && streaks.length > 1 && (
        <div className="mt-4 pt-4 border-t border-border">
          <h3 className="text-sm font-medium text-foreground mb-2">Practice Streaks</h3>
          <div className="flex flex-wrap gap-2">
            {streaks.slice(0, 5).map((streak) => (
              <div
                key={streak.studentId}
                className="flex items-center gap-1.5 bg-muted/50 px-2.5 py-1 rounded-full text-xs"
              >
                <Flame className="h-3.5 w-3.5 text-orange-500" aria-hidden="true" />
                <span className="font-medium">{streak.displayName}</span>
                <span className="text-muted-foreground">{streak.streak}d</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
