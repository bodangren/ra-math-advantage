"use client";

import Link from "next/link";
import { StudyHeader } from "./StudyHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useTermMastery, useRecentSessions } from "@/hooks/useStudy";
import { getAllGlossaryUnits, getGlossaryTermsByUnit } from "@/lib/study/glossary";

type Session = NonNullable<ReturnType<typeof useRecentSessions>>[number];

const labels = {
  flashcards: "Flashcards",
  srs_review: "Due review",
  matching: "Matching Game",
  speed_round: "Speed Round",
  practice_test: "Practice test",
};

function isFlashcard(session: Session) {
  return session.activityType === "flashcards" || session.activityType === "srs_review";
}

// Older sessions saved only the number of terms. A missing score is not a failed attempt.
function hasResults({ results }: Session) {
  return (
    results?.itemsSeen > 0 && results.itemsCorrect + results.itemsIncorrect === results.itemsSeen
  );
}

function sessionResult(session: Session) {
  const { results } = session;
  if (!results?.itemsSeen) return "No responses recorded";
  if (!hasResults(session))
    return results.itemsSeen === 1 ? "1 term reviewed" : results.itemsSeen + " terms reviewed";
  return (
    results.itemsCorrect +
    " of " +
    results.itemsSeen +
    (isFlashcard(session) ? " recalled" : " correct")
  );
}

function summary({ seen, correct }: { seen: number; correct: number }, result: string) {
  return correct + " of " + seen + " " + result + " (" + Math.round((100 * correct) / seen) + "%)";
}

export function ProgressDashboard() {
  const ratings = useTermMastery();
  const sessions = useRecentSessions(10);
  const ratedTerms = new Set(ratings?.map((rating) => rating.termSlug));
  const games = { seen: 0, correct: 0 };
  const cards = { seen: 0, correct: 0 };
  for (const session of sessions ?? []) {
    if (!hasResults(session) || session.activityType === "practice_test") continue;
    const total = isFlashcard(session) ? cards : games;
    total.seen += session.results.itemsSeen;
    total.correct += session.results.itemsCorrect;
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <StudyHeader
        title="Study progress"
        description="Glossary ratings and game results do not change your grades or course mastery."
      />
      <Card>
        <CardHeader>
          <CardTitle>Session history</CardTitle>
          <CardDescription>
            Results use only the last 10 saved sessions. Sessions without scores do not affect
            percentages.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!sessions ? (
            <p role="status">Loading sessions…</p>
          ) : !sessions.length ? (
            <p>No study sessions yet.</p>
          ) : (
            <>
              <p className="text-sm font-medium">
                {sessions.length === 1 ? "1 session shown" : sessions.length + " sessions shown"}
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1 rounded-lg bg-muted/40 p-4">
                  <h2 className="font-semibold">Game accuracy</h2>
                  <p>
                    {games.seen ? summary(games, "correct") : "No game scores in these sessions."}
                  </p>
                  <p className="text-sm text-muted-foreground">Matching Game and Speed Round</p>
                </div>
                <div className="space-y-1 rounded-lg bg-muted/40 p-4">
                  <h2 className="font-semibold">Flashcard self-ratings</h2>
                  <p>
                    {cards.seen
                      ? summary(cards, "recalled")
                      : "No saved ratings in these sessions."}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Again means missed. Hard, Good and Easy mean recalled.
                  </p>
                </div>
              </div>
              <ul className="divide-y">
                {sessions.map((session) => (
                  <li
                    key={session._id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium">{labels[session.activityType]}</p>
                      <p className="text-muted-foreground">
                        {new Date(session.endedAt).toLocaleDateString()}
                        {session.curriculumScope?.unitNumber &&
                          " · Unit " + session.curriculumScope.unitNumber}
                      </p>
                    </div>
                    <span>{sessionResult(session)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </CardContent>
      </Card>
      <section aria-label="Flashcards by unit" className="space-y-3">
        <h2 className="text-xl font-semibold">Flashcards by unit</h2>
        <p className="text-sm text-muted-foreground">
          Each bar shows the share of terms you have rated across all sessions. A term can appear in
          more than one unit.
        </p>
        {!ratings ? (
          <p role="status">Loading ratings…</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {getAllGlossaryUnits().map((unit) => {
              const terms = getGlossaryTermsByUnit(unit);
              const rated = terms.filter((term) => ratedTerms.has(term.slug)).length;
              return (
                <Card key={unit} className="space-y-3 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      className="font-medium text-primary underline underline-offset-4"
                      href={"/student/study?unit=" + unit}
                    >
                      Unit {unit}
                    </Link>
                    <span className="text-sm">
                      {rated}/{terms.length} terms rated
                    </span>
                  </div>
                  <Progress
                    aria-label={"Unit " + unit + " terms rated"}
                    value={terms.length ? (100 * rated) / terms.length : 0}
                  />
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
