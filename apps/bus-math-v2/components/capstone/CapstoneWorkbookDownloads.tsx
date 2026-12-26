import Link from "next/link";
import { capstoneSlug } from "@/lib/curriculum/capstone-calendar";
import { capstoneWeeks } from "@/lib/curriculum/capstone-weeks";

export function CapstoneWeekList({ publishedWeeks }: { publishedWeeks: string[] }) {
  return (
    <ol aria-label="Capstone weeks" className="divide-y divide-border">
      {capstoneWeeks.map(({ title, summary, feedback }, index) => {
        const week = index + 1;
        if (!publishedWeeks.includes(capstoneSlug(week))) return null;
        return (
          <li key={week} className="py-5 grid gap-2 md:grid-cols-[15rem_1fr] md:gap-6">
            <Link
              href={`/student/lesson/${capstoneSlug(week)}`}
              className="self-start font-display text-lg font-semibold text-primary hover:underline focus-visible:ring-2"
            >
              <span className="block font-mono-num text-sm text-muted-foreground">Week {week}</span>
              {title}
            </Link>
            <div className="space-y-2">
              <p>{summary}</p>
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">Feedback</strong> · {feedback}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
