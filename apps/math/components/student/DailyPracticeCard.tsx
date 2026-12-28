import { coursePath } from "@/lib/courses/paths";
import { SCHOOL_TIME_ZONE } from "@/lib/srs/school-day";
import Link from "next/link";

export interface DailyPracticeCardProps {
  dueCount: number;
  streak: number;
  lastPracticedAt: string | null;
  reviewLoadState?: "normal" | "elevated" | "saturated";
}

/**
 * Renders a dashboard card showing daily practice status, streak, and due items.
 *
 * @param {DailyPracticeCardProps} props - Daily practice card configuration.
 * @returns {JSX.Element} A styled practice card.
 */
export function DailyPracticeCard({
  dueCount,
  streak,
  lastPracticedAt,
  reviewLoadState = "normal",
}: DailyPracticeCardProps) {
  return (
    <div
      className="rounded-xl border border-border bg-card p-4 sm:p-6 space-y-4"
      data-testid="daily-practice-card"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-foreground">Daily Practice</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {dueCount > 0
              ? `You have ${dueCount} item${dueCount === 1 ? "" : "s"} to review today.`
              : "No practice due today. Come back tomorrow!"}
          </p>
          {reviewLoadState === "saturated" && (
            <p className="mt-2 text-sm font-medium text-primary" data-testid="review-day-message">
              Review day: clear your scheduled reviews before starting new skills.
            </p>
          )}
        </div>
        {streak > 0 && (
          <div className="text-right flex-shrink-0">
            <div
              className="font-mono-num text-3xl font-bold text-primary"
              data-testid="streak-value"
            >
              {streak}
            </div>
            <div className="text-xs text-muted-foreground uppercase tracking-wide">day streak</div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        {lastPracticedAt && (
          <p className="text-sm text-muted-foreground">
            Last practiced{" "}
            {new Date(lastPracticedAt).toLocaleDateString("en-US", { timeZone: SCHOOL_TIME_ZONE })}
          </p>
        )}
        <Link
          href={coursePath("student", "im3", dueCount > 0 ? "practice" : "practice/skills")}
          className={`inline-flex min-h-11 items-center gap-2 rounded-md px-5 py-2 text-sm font-medium flex-shrink-0 ${
            dueCount > 0
              ? "bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
              : "border border-input text-primary hover:bg-muted"
          }`}
          data-testid="practice-link"
        >
          {dueCount > 0 ? "Start Practice →" : "Practice a specific skill"}
        </Link>
      </div>
    </div>
  );
}
