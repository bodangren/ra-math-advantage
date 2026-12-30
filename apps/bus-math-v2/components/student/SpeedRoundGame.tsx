"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StudyHeader } from "@/components/student/StudyHeader";
import { useStudyPreferences, useRecordSession, getGlossaryTermDisplay } from "@/hooks/useStudy";
import { getGlossaryTermsByUnit, GLOSSARY, type GlossaryTerm } from "@/lib/study/glossary";
import type { LanguageMode } from "@/lib/study/types";
import { shuffleArray } from "@/lib/study/utils";

type Question = { prompt: string; answer: string; options: string[] };
const ROUND_SECONDS = 90;

export function SpeedRoundGame() {
  const { languageMode } = useStudyPreferences();
  const parameter = useSearchParams().get("unit");
  const unit = parameter === null ? undefined : Number(parameter);
  const terms = unit === undefined ? GLOSSARY : getGlossaryTermsByUnit(unit);
  return (
    <main className="mx-auto min-h-screen max-w-2xl space-y-5 px-4 py-6">
      <StudyHeader
        title="Speed Round"
        description="Choose the correct match. Start gives you 90 seconds. The timer stops while you read feedback. Choose Untimed to try each term once. Both rounds stop after three mistakes."
        unit={terms.length ? unit : undefined}
      />
      {terms.length < 2 ? (
        <p>Select a unit with at least two terms.</p>
      ) : (
        <Round key={`${unit}-${languageMode}`} terms={terms} unit={unit} mode={languageMode} />
      )}
    </main>
  );
}

function Round({
  terms,
  unit,
  mode,
}: {
  terms: GlossaryTerm[];
  unit?: number;
  mode: LanguageMode;
}) {
  const record = useRecordSession();
  const [startedAt, setStartedAt] = useState<number>();
  const [timed, setTimed] = useState(true);
  const [pausedMs, setPausedMs] = useState(0);
  const [seconds, setSeconds] = useState(ROUND_SECONDS);
  const [question, setQuestion] = useState<Question>();
  const [answered, setAnswered] = useState<{ option: string; at: number }>();
  const choice = answered?.option;
  const [score, setScore] = useState({ correct: 0, wrong: 0, streak: 0, best: 0 });
  const [save, setSave] = useState<"saving" | "saved" | "failed">();
  const deck = useRef<GlossaryTerm[]>([]);
  const saved = useRef(false);
  const prompt = useRef<HTMLHeadingElement>(null);
  const summary = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLParagraphElement>(null);
  const total = score.correct + score.wrong;
  const finished = score.wrong === 3 || (timed ? seconds === 0 : total === terms.length);
  const deadline = (startedAt ?? 0) + ROUND_SECONDS * 1000 + pausedMs;

  useEffect(() => {
    if (!timed || startedAt === undefined || finished || answered) return;
    let timer: number;
    function tick() {
      const remaining = Math.max(0, deadline - Date.now());
      setSeconds(Math.ceil(remaining / 1000));
      if (remaining) timer = window.setTimeout(tick, remaining % 1000 || 1000);
    }
    tick();
    return () => window.clearTimeout(timer);
  }, [deadline, startedAt, finished, timed, answered]);

  useEffect(() => {
    (summary.current ?? feedback.current ?? prompt.current)?.focus();
  }, [question, choice, finished]);

  useEffect(() => {
    if (!finished || startedAt === undefined || !total || saved.current) return;
    saved.current = true;
    const endedAt = answered?.at ?? deadline;
    setSave("saving");
    void record({
      activityType: "speed_round",
      curriculumScope:
        unit === undefined ? { type: "all_units" } : { type: "unit", unitNumber: unit },
      results: {
        itemsSeen: total,
        itemsCorrect: score.correct,
        itemsIncorrect: score.wrong,
        durationSeconds: Math.max(0, Math.floor((endedAt - startedAt - pausedMs) / 1000)),
      },
      startedAt,
      endedAt,
    }).then(
      () => setSave("saved"),
      () => setSave("failed"),
    );
  }, [finished, total, startedAt, score, deadline, unit, record, answered, pausedMs]);

  function next() {
    if (!deck.current.length) deck.current = shuffleArray(terms);
    const term = deck.current.shift()!;
    const { prompt, answer } = getGlossaryTermDisplay(term, mode);
    const others = new Set(terms.map((item) => getGlossaryTermDisplay(item, mode).answer));
    others.delete(answer);
    setQuestion({
      prompt,
      answer,
      options: shuffleArray([answer, ...shuffleArray([...others]).slice(0, 3)]),
    });
    setAnswered(undefined);
  }

  function start(useTimer = timed) {
    saved.current = false;
    deck.current = [];
    setSave(undefined);
    setScore({ correct: 0, wrong: 0, streak: 0, best: 0 });
    setSeconds(ROUND_SECONDS);
    setTimed(useTimer);
    setPausedMs(0);
    setStartedAt(Date.now());
    next();
  }

  function answer(option: string, now: number) {
    if (!question || choice !== undefined || finished) return;
    if (timed) {
      setSeconds(Math.max(0, Math.ceil((deadline - now) / 1000)));
      if (now >= deadline) return;
    }
    setAnswered({ option, at: now });
    if (option === question.answer) {
      const streak = score.streak + 1;
      setScore({
        ...score,
        correct: score.correct + 1,
        streak,
        best: Math.max(streak, score.best),
      });
    } else {
      setScore({ ...score, wrong: score.wrong + 1, streak: 0 });
    }
  }

  if (!question)
    return (
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => start()}>Start</Button>
        <Button variant="outline" onClick={() => start(false)}>
          Untimed
        </Button>
      </div>
    );
  return (
    <>
      {!finished && (
        <div className="flex flex-wrap justify-between gap-3 text-sm">
          {timed ? (
            <span role="timer" className="font-semibold tabular-nums">
              {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
            </span>
          ) : (
            <span>Untimed</span>
          )}
          <span>{score.wrong} of 3 mistakes</span>
          <span>{score.streak} correct in a row</span>
          <span>
            {score.correct} of {total} correct
          </span>
        </div>
      )}
      {(!finished || choice !== undefined) && (
        <div className="space-y-3">
          <h2 tabIndex={-1} ref={prompt} className="text-xl font-semibold">
            {question.prompt}
          </h2>
          {question.options.map((option) => {
            const correct = choice !== undefined && option === question.answer;
            const wrong = choice === option && !correct;
            return (
              <Button
                key={option}
                id={correct ? "correct-choice" : undefined}
                variant="outline"
                disabled={choice !== undefined || finished}
                onClick={() => answer(option, Date.now())}
                className={`h-auto min-h-12 w-full flex-wrap justify-start whitespace-normal px-3 py-3 text-left text-foreground [overflow-wrap:anywhere] disabled:opacity-100 ${wrong ? "border-2 border-red-600 bg-red-500/10" : correct ? "border-2 border-emerald-600 bg-emerald-500/10" : ""}`}
              >
                <span>{option}</span>
                {wrong && (
                  <span className="flex items-center gap-1 font-semibold">
                    <X aria-hidden="true" />
                    Your answer was incorrect
                  </span>
                )}
                {correct && (
                  <span className="flex items-center gap-1 font-semibold">
                    <Check aria-hidden="true" />
                    Correct answer
                  </span>
                )}
              </Button>
            );
          })}
          {choice !== undefined && (
            <p
              ref={feedback}
              tabIndex={-1}
              aria-describedby="correct-choice"
              className="font-semibold"
            >
              {choice === question.answer ? "Correct." : "Incorrect."}
            </p>
          )}
          {!finished && answered && (
            <Button
              onClick={() => {
                setPausedMs(pausedMs + (Date.now() - answered.at));
                next();
              }}
            >
              Next question
            </Button>
          )}
        </div>
      )}
      {!finished && (
        <Button variant="outline" onClick={() => start()}>
          Reset Game
        </Button>
      )}
      {finished && (
        <section className="space-y-3">
          <h2
            ref={summary}
            tabIndex={-1}
            aria-describedby={choice === undefined ? undefined : "correct-choice"}
            className="text-xl font-semibold"
          >
            {total ? `${score.correct} of ${total} correct.` : "You did not answer any questions."}
          </h2>
          {total > 0 && <p>Your longest streak was {score.best}.</p>}
          {save === "failed" && <p role="alert">The app could not confirm the save.</p>}
          {save === "saved" && <p role="status">Results saved.</p>}
          <Button disabled={save === "saving"} onClick={() => start()}>
            Play Again
          </Button>
        </section>
      )}
    </>
  );
}
