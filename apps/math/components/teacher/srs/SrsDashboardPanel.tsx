"use client";

import { Users, TrendingUp, AlertCircle, Flame } from "lucide-react";
import { cn } from "@/lib/utils";

export const memoryStrength = new Intl.NumberFormat("en-US", {
  style: "unit",
  unit: "day",
  unitDisplay: "long",
});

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
  avgStabilityDays: number;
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
 * Renders stat cards and practice streaks for the SRS class health overview.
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
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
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
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {showCards && (
          <>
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

            <article className="bg-muted/50 border border-border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                <span className="text-sm text-muted-foreground">Memory strength</span>
              </div>
              <p className="text-2xl font-bold text-foreground">
                {memoryStrength.format(classHealth.avgStabilityDays)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                across {classHealth.totalCards} {classHealth.totalCards === 1 ? "card" : "cards"}
              </p>
            </article>
          </>
        )}
        {showCards && overdueLoad && (
          <article
            className={cn(
              "border rounded-lg p-4",
              overdueLoad.totalOverdue > 0
                ? "bg-red-50 dark:bg-red-950 border-red-200"
                : "bg-muted/50 border-border",
            )}
          >
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle
                className={cn(
                  "h-5 w-5",
                  overdueLoad.totalOverdue > 0 ? "text-red-600" : "text-muted-foreground",
                )}
                aria-hidden="true"
              />
              <span className="text-sm text-muted-foreground">Overdue Cards</span>
            </div>
            <p
              className={cn(
                "text-2xl font-bold",
                overdueLoad.totalOverdue > 0 ? "text-red-600" : "text-foreground",
              )}
            >
              {overdueLoad.totalOverdue}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              across {overdueStudents} {overdueStudents === 1 ? "student" : "students"}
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
