import Link from "next/link";
import { requireStudentSessionClaims } from "@/lib/auth/server";

const modes = [
  ["practice-tests", "Practice Tests", "Try ungraded questions from a module."],
  ["flashcards", "Flashcards", "Review terms and definitions."],
  ["matching", "Matching Game", "Match each term to its definition."],
  ["review", "Review", "Practice the terms due for review."],
  ["speed-round", "Speed Round", "Match terms before time runs out."],
];

export default async function StudyHubPage() {
  await requireStudentSessionClaims("/student/study");

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6 py-8">
      <h1 className="text-3xl font-display font-bold text-foreground">Study Hub</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {modes.map(([path, title, description]) => (
          <Link
            key={path}
            href={`/student/study/${path}`}
            className="rounded-xl border border-border bg-card p-4 hover:border-primary focus-visible:ring-2"
          >
            <h2 className="font-display text-lg font-semibold text-primary underline underline-offset-4">
              {title}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">{description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
