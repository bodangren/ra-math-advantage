import Link from "next/link";
import { coursePath } from "@/lib/courses/paths";

/** The dashboard entry to Daily Practice. `today` is the number of answers on this school day. */
export function DailyPracticeCard({
  courseKey,
  daily,
}: {
  courseKey: string;
  /** Null if the practice state could not be loaded. */
  daily: { today: number; question: { reason?: string } | null } | null;
}) {
  const finished = daily && !daily.question;
  return (
    <section
      aria-labelledby="daily-practice"
      className="space-y-3 rounded-xl border border-border bg-card p-4 sm:p-6"
      data-testid="daily-practice-card"
    >
      <h2 id="daily-practice" className="font-display text-xl font-semibold text-foreground">
        Daily Practice
      </h2>
      <p>
        {finished
          ? "You finished the practice that is due now. Come back tomorrow."
          : daily?.question?.reason === "review"
            ? "Your next question is a review."
            : "Practice the class skills, the earlier skills that they need, and your due reviews."}
      </p>
      {!!daily?.today && <p>Questions answered today: {daily.today}</p>}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        {!finished && (
          <Link
            href={coursePath("student", courseKey, "practice")}
            className="inline-flex min-h-11 items-center rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
            data-testid="practice-link"
          >
            {daily?.today ? "Continue practice" : "Start practice"}
          </Link>
        )}
        {courseKey === "im3" && (
          <Link
            href={coursePath("student", courseKey, "practice/skills")}
            className="inline-flex min-h-11 items-center text-primary underline underline-offset-4"
          >
            Practice a specific skill
          </Link>
        )}
      </div>
    </section>
  );
}
