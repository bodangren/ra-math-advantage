"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { getGlossaryTermDisplay, loadReviewCards, useProcessReview } from "@/hooks/useStudy";
import { getGlossaryTermBySlug, getGlossaryTermsByUnit } from "@/lib/study/glossary";
import { StudyHeader } from "./StudyHeader";

type Session = Awaited<ReturnType<typeof loadReviewCards>>;
const ratings = ["Again", "Hard", "Good", "Easy"] as const;
type Rating = Lowercase<(typeof ratings)[number]>;

export function BaseReviewSession({
  activityType,
  unit,
}: {
  activityType: "flashcards" | "srs_review";
  unit?: number;
}) {
  const processReview = useProcessReview();
  const [session, setSession] = useState<Session | null>();
  const [run, setRun] = useState(0);
  const [index, setIndex] = useState(0);
  const [recalled, setRecalled] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const started = useRef(0);
  const inFlight = useRef(false);
  const focusTarget = useRef<HTMLButtonElement>(null);
  const complete = useRef<HTMLHeadingElement>(null);
  const hasTerms = unit === undefined || getGlossaryTermsByUnit(unit).length > 0;

  useEffect(() => {
    if (!hasTerms) return;
    let active = true;
    void loadReviewCards(unit)
      .then((data) => {
        if (active) {
          started.current = performance.now();
          setSession(data);
        }
      })
      .catch(() => {
        if (active) setSession(null);
      });
    return () => {
      active = false;
    };
  }, [unit, run, hasTerms]);
  useEffect(() => {
    if (index > 0) (complete.current ?? focusTarget.current)?.focus();
  }, [index]);

  function restart() {
    setSession(undefined);
    setFailed(false);
    setIndex(0);
    setRecalled(0);
    setRevealed(false);
    setRun((value) => value + 1);
  }
  const card = session?.cards[index];
  const term = card && getGlossaryTermBySlug(card.termSlug);
  const display = term && session && getGlossaryTermDisplay(term, session.languageMode);
  const total = session?.cards.length ?? 0;
  async function rate(rating: Rating, now: number) {
    if (!card || inFlight.current || !revealed) return;
    inFlight.current = true;
    setSaving(true);
    setFailed(false);
    const correct = recalled + Number(rating !== "again");
    try {
      await processReview({
        termSlug: card.termSlug,
        rating,
        expectedDue: card.scheduledFor,
        finalSession:
          index + 1 === total
            ? {
                activityType,
                unitNumber: unit,
                itemsSeen: total,
                itemsCorrect: correct,
                durationSeconds: Math.floor((now - started.current) / 1000),
              }
            : undefined,
      });
      setRecalled(correct);
      setRevealed(false);
      setIndex(index + 1);
    } catch {
      setFailed(true);
    } finally {
      inFlight.current = false;
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-muted/20 px-4 py-6">
      <div className="mx-auto max-w-2xl space-y-6">
        <StudyHeader
          unit={unit}
          title={activityType === "flashcards" ? "Flashcards" : "Due review"}
          description="Review due terms first. If none are due, study up to 10 new terms. Your ratings do not affect grades or skill mastery."
        />
        {!hasTerms ? (
          <p>No glossary terms match this unit. Choose another unit in the Study Hub.</p>
        ) : session === undefined ? (
          <p role="status">Loading terms…</p>
        ) : session === null || (card && !display) ? (
          <div className="space-y-3">
            <p role="alert">The app could not load the review terms.</p>
            <Button onClick={restart}>Try again</Button>
          </div>
        ) : total === 0 ? (
          <p>No terms are due. You have seen all terms in this selection.</p>
        ) : index === total ? (
          <div className="space-y-4">
            <h2 tabIndex={-1} ref={complete} className="text-2xl font-semibold">
              Session complete
            </h2>
            <p>
              You marked {recalled} of {total} as recalled. You selected Again for{" "}
              {total - recalled}.
            </p>
            <Button onClick={restart}>Check for more terms</Button>
          </div>
        ) : (
          display && (
            <section className="space-y-5">
              <p id="card-number" className="text-sm font-medium">
                {card.scheduledFor === null ? "New term" : "Due term"} · {index + 1} of {total}
              </p>
              <button
                ref={focusTarget}
                aria-describedby="card-number"
                aria-expanded={revealed}
                type="button"
                className="flex min-h-44 w-full flex-col items-center justify-center gap-4 rounded-xl border bg-card p-6 text-card-foreground focus-visible:outline-2 focus-visible:outline-offset-4"
                onClick={() => setRevealed(!revealed)}
                disabled={saving}
              >
                <span className="text-2xl font-semibold">{display.prompt}</span>
                <span className="font-medium text-primary underline underline-offset-4">
                  {revealed ? "Hide answer" : "Show answer"}
                </span>
              </button>
              {revealed && (
                <>
                  <p className="text-lg" role="status">
                    {display.answer}
                  </p>
                  <fieldset className="space-y-3" disabled={saving}>
                    <legend>How well did you recall the answer?</legend>
                    <p className="text-sm text-muted-foreground">
                      Select Again if you missed it. Otherwise, rate how hard it was to remember.
                    </p>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {ratings.map((label) => (
                        <Button
                          key={label}
                          className="min-h-11"
                          variant="outline"
                          onClick={() =>
                            void rate(label.toLowerCase() as Rating, performance.now())
                          }
                        >
                          {label}
                        </Button>
                      ))}
                    </div>
                  </fieldset>
                  {saving && <p role="status">Saving rating…</p>}
                  {failed && (
                    <div className="space-y-3">
                      <p role="alert">
                        The app could not confirm this rating. Try the rating again or reload the
                        saved schedule.
                      </p>
                      <Button variant="secondary" onClick={restart}>
                        Reload schedule
                      </Button>
                    </div>
                  )}
                </>
              )}
            </section>
          )
        )}
      </div>
    </main>
  );
}
