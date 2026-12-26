"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StudyHeader } from "@/components/student/StudyHeader";
import { useStudyPreferences, useRecordSession, getGlossaryTermDisplay } from "@/hooks/useStudy";
import { getGlossaryTermsByUnit, GLOSSARY, type GlossaryTerm } from "@/lib/study/glossary";
import type { LanguageMode } from "@/lib/study/types";
import { seededShuffle } from "@/lib/study/utils";

type Tile = { id: string; pair: string; side: "prompt" | "answer"; text: string };

export function MatchingGame() {
  const { languageMode } = useStudyPreferences();
  const parameter = useSearchParams().get("unit");
  const unit = parameter === null ? undefined : Number(parameter);
  const terms = unit === undefined ? GLOSSARY : getGlossaryTermsByUnit(unit);
  const [round, setRound] = useState(0);
  return (
    <main className="mx-auto min-h-screen max-w-4xl space-y-5 px-4 py-6">
      <StudyHeader
        title="Matching Game"
        description="Choose a card on each side to make a pair."
        unit={terms.length ? unit : undefined}
      />
      {terms.length ? (
        <Board
          key={`${unit}-${languageMode}-${round}`}
          terms={terms}
          unit={unit}
          mode={languageMode}
          round={round}
          reset={() => setRound(round + 1)}
        />
      ) : (
        <p>No terms are available for this unit.</p>
      )}
    </main>
  );
}

function Board({
  terms,
  unit,
  mode,
  round,
  reset,
}: {
  terms: GlossaryTerm[];
  unit?: number;
  mode: LanguageMode;
  round: number;
  reset: () => void;
}) {
  const record = useRecordSession();
  // Use the same order for the initial server markup and the browser.
  const [tiles] = useState(() => {
    const pairs = seededShuffle(terms, `terms-${round}`).slice(0, 6);
    const answers = seededShuffle(pairs, `answers-${round}`);
    function tile(term: GlossaryTerm, side: Tile["side"]): Tile {
      return {
        id: side + "-" + term.slug,
        pair: term.slug,
        side,
        text: getGlossaryTermDisplay(term, mode)[side],
      };
    }
    return pairs.flatMap((term, i) => [tile(term, "prompt"), tile(answers[i], "answer")]);
  });
  const [selected, setSelected] = useState<Tile>();
  const [wrong, setWrong] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [misses, setMisses] = useState(0);
  const [startedAt, setStartedAt] = useState<number>();
  const [seconds, setSeconds] = useState(0);
  const [save, setSave] = useState<"saving" | "saved" | "failed">();
  const first = useRef<HTMLButtonElement>(null);
  const summary = useRef<HTMLHeadingElement>(null);
  const pairs = tiles.length / 2;
  const finished = matched.length === pairs;

  useEffect(() => {
    if (startedAt === undefined || finished) return;
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - startedAt) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [startedAt, finished]);

  useEffect(() => {
    if (finished) summary.current?.focus();
    else if (round || matched.length) first.current?.focus();
  }, [matched, round, finished]);

  async function choose(tile: Tile, now: number) {
    if (startedAt === undefined) setStartedAt(now);
    setWrong([]);
    if (!selected || selected.side === tile.side) {
      setSelected(selected?.id === tile.id ? undefined : tile);
      return;
    }
    setSelected(undefined);
    if (selected.pair !== tile.pair) {
      setWrong([selected.id, tile.id]);
      setMisses(misses + 1);
      return;
    }
    const count = matched.length + 1;
    setMatched([...matched, tile.pair]);
    if (count !== pairs || startedAt === undefined) return;
    const endedAt = now;
    const durationSeconds = Math.max(0, Math.floor((endedAt - startedAt) / 1000));
    setSeconds(durationSeconds);
    setSave("saving");
    try {
      await record({
        activityType: "matching",
        curriculumScope:
          unit === undefined ? { type: "all_units" } : { type: "unit", unitNumber: unit },
        results: {
          itemsSeen: count + misses,
          itemsCorrect: count,
          itemsIncorrect: misses,
          durationSeconds,
        },
        startedAt,
        endedAt,
      });
      setSave("saved");
    } catch {
      setSave("failed");
    }
  }

  const next = tiles.find((tile) => !matched.includes(tile.pair));
  const attempts = pairs + misses;
  return finished ? (
    <section className="space-y-4">
      <h2 ref={summary} tabIndex={-1} className="text-xl font-semibold">
        {pairs} {pairs === 1 ? "match" : "matches"} in {attempts}{" "}
        {attempts === 1 ? "attempt" : "attempts"}.
      </h2>
      <p>
        You took {seconds} {seconds === 1 ? "second" : "seconds"}.
      </p>
      {save === "failed" ? (
        <p role="alert">The app could not confirm the save.</p>
      ) : (
        <p role="status">{save === "saved" ? "Results saved." : "Saving results…"}</p>
      )}
      <Button onClick={reset}>Play Again</Button>
    </section>
  ) : (
    <>
      <div className="flex flex-wrap justify-between gap-2 text-sm">
        <p role="status">
          {wrong.length
            ? "These cards do not match. Try again."
            : `${matched.length} of ${pairs} pairs matched.`}
        </p>
        <span role="timer" className="tabular-nums">
          {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
        </span>
      </div>
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-2 sm:gap-3">
        {tiles.map((tile) => {
          const done = matched.includes(tile.pair);
          const active = selected?.id === tile.id;
          const missed = wrong.includes(tile.id);
          return (
            <button
              type="button"
              ref={tile === next ? first : undefined}
              key={tile.id}
              disabled={done}
              aria-pressed={active || done}
              className={`min-h-16 min-w-0 whitespace-normal rounded-lg border-2 p-2 text-left text-sm text-foreground [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:p-4 ${done ? "border-emerald-600 bg-emerald-500/10" : active ? "border-primary bg-primary/10" : missed ? "border-red-600 bg-red-500/10" : "border-input bg-card hover:bg-muted"}`}
              onClick={() => void choose(tile, Date.now())}
            >
              {done && (
                <>
                  <Check className="inline size-4" aria-hidden="true" />
                  <span className="sr-only">Matched </span>
                </>
              )}
              {missed && <X className="inline size-4" aria-hidden="true" />}
              {tile.text}
            </button>
          );
        })}
      </div>
      <Button variant="outline" onClick={reset}>
        Reset Game
      </Button>
    </>
  );
}
