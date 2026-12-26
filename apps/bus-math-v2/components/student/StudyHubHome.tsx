"use client";

import { useState } from "react";
import { BookOpen, Gamepad2, RotateCcw, TrendingUp, Zap } from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  useStudyPreferences,
  useTermMastery,
  useDueTerms,
  useRecentSessions,
  getGlossaryTermDisplay,
} from "@/hooks/useStudy";
import { getAllGlossaryUnits, getGlossaryTermBySlug } from "@/lib/study/glossary";
import { DailyPracticeLink } from "./DailyPracticeLink";

function DueCount({ unit }: { unit?: number }) {
  const due = useDueTerms(unit);
  return (
    <p role="status" className="text-sm text-muted-foreground">
      Due for review ·{" "}
      <span>{due ? (due.length === 1 ? "1 term" : due.length + " terms") : "Loading…"}</span>
    </p>
  );
}

function TermsToPractice({ unit }: { unit?: number }) {
  const { languageMode } = useStudyPreferences();
  const ratings = useTermMastery(unit);
  const terms = ratings
    ?.filter((row) => row.masteryScore < 0.5)
    .map((row) => getGlossaryTermBySlug(row.termSlug))
    .filter((term) => term !== undefined)
    .slice(0, 5);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Terms to practice</CardTitle>
        <CardDescription>These suggestions use your flashcard ratings.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {!ratings ? (
          <p role="status">Loading ratings…</p>
        ) : !ratings.length ? (
          <p>Rate a flashcard to see suggestions here.</p>
        ) : !terms?.length ? (
          <p>No terms need extra practice.</p>
        ) : (
          terms.map((term) => {
            const display = getGlossaryTermDisplay(term, languageMode);
            return (
              <div key={term.slug}>
                <p className="font-medium">{display.prompt}</p>
                <p className="text-sm text-muted-foreground">{display.answer}</p>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}

export function StudyHubHome({
  practiceTestsEnabled = false,
  initialUnit,
}: {
  practiceTestsEnabled?: boolean;
  initialUnit?: number;
}) {
  const units = getAllGlossaryUnits();
  const [unit, setUnit] = useState(
    initialUnit && units.includes(initialUnit) ? initialUnit : undefined,
  );
  const recentSessions = useRecentSessions(5);
  const query = unit ? "?unit=" + unit : "";
  const modes = [
    {
      path: "flashcards" + query,
      icon: BookOpen,
      title: "Flashcards",
      description: "Rate how well you recall each term.",
    },
    {
      path: "matching" + query,
      icon: Gamepad2,
      title: "Matching Game",
      description: "Match terms to definitions.",
    },
    {
      path: "speed-round" + query,
      icon: Zap,
      title: "Speed Round",
      description: "Answer questions before time runs out.",
    },
    {
      path: "review" + query,
      icon: RotateCcw,
      title: "Due review",
      description: "Review due terms first. If none are due, study new terms.",
    },
    {
      path: "progress",
      icon: TrendingUp,
      title: "Study progress",
      description: "See your recent results across all units.",
    },
  ];
  if (practiceTestsEnabled) {
    modes.push({
      path: "practice-tests",
      icon: BookOpen,
      title: "Practice Tests",
      description: "Check your work by unit and lesson. These tests do not affect your grades.",
    });
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-3xl font-semibold tracking-tight">Study Hub</h1>
          <DailyPracticeLink />
        </div>
        <p>Glossary practice and games do not change your grades or course mastery.</p>
      </header>
      <section aria-label="Study modes" className="space-y-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <label htmlFor="study-unit" className="font-medium">
            Glossary unit
          </label>
          <select
            id="study-unit"
            className="min-h-11 rounded-md border border-input bg-background px-3"
            value={unit ?? "all"}
            onChange={(event) =>
              setUnit(event.target.value === "all" ? undefined : Number(event.target.value))
            }
          >
            <option value="all">All units</option>
            {units.map((number) => (
              <option key={number} value={number}>
                Unit {number}
              </option>
            ))}
          </select>
          <DueCount key={unit} unit={unit} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {modes.map(({ path, icon: Icon, title, description }) => (
            <Link
              key={title}
              href={"/student/study/" + path}
              className="flex items-start gap-3 rounded-xl border border-primary/20 bg-card p-4 hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <Icon aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" />
              <div>
                <h2 className="font-semibold">{title}</h2>
                <p className="text-sm text-muted-foreground">{description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <div className="grid gap-6 md:grid-cols-2">
        <TermsToPractice key={unit} unit={unit} />
        <Card>
          <CardHeader>
            <CardTitle>Recent Study Sessions</CardTitle>
            <CardDescription>Up to five sessions across all units.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {!recentSessions ? (
              <p role="status">Loading sessions…</p>
            ) : !recentSessions.length ? (
              <p>No study sessions yet.</p>
            ) : (
              recentSessions.map((session) => (
                <div key={session._id} className="flex flex-wrap justify-between gap-2">
                  <span className="capitalize">
                    {session.activityType === "srs_review"
                      ? "Due review"
                      : session.activityType.replaceAll("_", " ")}
                  </span>
                  <span className="text-muted-foreground">
                    {new Date(session.endedAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
