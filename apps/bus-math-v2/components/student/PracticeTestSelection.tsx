import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BookOpen } from "lucide-react";
import type { PracticeTestUnitConfig } from "@/lib/practice-tests/types";

export function PracticeTestSelection({ units }: { units: PracticeTestUnitConfig[] }) {
  return (
    <main className="min-h-screen bg-muted/20 px-4 py-10">
      <div className="mx-auto max-w-4xl space-y-8">
        <header>
          <h1 className="mb-2 text-3xl font-semibold tracking-tight md:text-4xl">Practice Tests</h1>
          <p className="text-muted-foreground">
            {units.length
              ? "Select a unit. These tests do not change your grades or skill progress."
              : "Practice tests are not available. Select another activity in the Study Hub."}
          </p>
        </header>
        <div className="grid gap-4 sm:grid-cols-2">
          {units.map(({ unitNumber, unitTitle, lessons, questions }) => (
            <Link
              href={`/student/study/practice-tests/${unitNumber}`}
              key={unitNumber}
              className="block space-y-2 rounded-lg border border-primary/20 bg-background p-5 hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              <span className="flex items-center gap-2 font-medium text-primary">
                <BookOpen aria-hidden="true" className="size-5" />
                Unit {unitNumber}
              </span>
              <h2 className="text-xl font-semibold">{unitTitle}</h2>
              <p className="text-muted-foreground">
                {lessons.length} {lessons.length === 1 ? "lesson" : "lessons"} · {questions.length}{" "}
                questions
              </p>
            </Link>
          ))}
        </div>
        <Button variant="secondary" asChild>
          <Link href="/student/study">Back to Study Hub</Link>
        </Button>
      </div>
    </main>
  );
}
