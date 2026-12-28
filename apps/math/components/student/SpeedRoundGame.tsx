"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import type { GlossaryTerm } from "@/lib/study/types";
import { shuffleArray } from "@math-platform/study-hub-core";

interface SpeedRoundGameProps {
  terms: GlossaryTerm[];
  onComplete: (results: {
    itemsSeen: number;
    itemsCorrect: number;
    itemsIncorrect: number;
    durationSeconds: number;
  }) => void;
}

interface Question {
  termSlug: string;
  term: string;
  correctDef: string;
  options: string[];
}

const GAME_DURATION = 90;
const INITIAL_LIVES = 3;
const OPTIONS_COUNT = 4;

/**
 * Generates shuffled multiple-choice questions from glossary terms.
 *
 * @param {GlossaryTerm[]} terms - Glossary terms to use.
 * @param {number} count - Number of questions to generate.
 * @returns {Question[]} Array of shuffled questions with options.
 */
function generateQuestions(terms: GlossaryTerm[], count: number): Question[] {
  const shuffledTerms = shuffleArray(terms);
  const selectedTerms = shuffledTerms.slice(0, Math.min(count, shuffledTerms.length));

  return selectedTerms.map((term) => {
    const otherDefs = terms.filter((t) => t.slug !== term.slug).map((t) => t.definition);

    const wrongOptions = shuffleArray(otherDefs).slice(0, OPTIONS_COUNT - 1);
    const options = shuffleArray([term.definition, ...wrongOptions]);

    return {
      termSlug: term.slug,
      term: term.term,
      correctDef: term.definition,
      options,
    };
  });
}

/**
 * Renders a timed speed-round quiz with lives, streaks, and 4-option multiple choice.
 *
 * @param {SpeedRoundGameProps} props - Speed round game configuration.
 * @returns {JSX.Element} An interactive speed round game.
 */
export function SpeedRoundGame({ terms, onComplete }: SpeedRoundGameProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [timed, setTimed] = useState(true);
  const [missed, setMissed] = useState<Question[]>([]);
  const lives = INITIAL_LIVES - missed.length;
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [itemsSeen, setItemsSeen] = useState(0);
  const [itemsCorrect, setItemsCorrect] = useState(0);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [startTime] = useState(() => Date.now());
  const [durationSeconds, setDurationSeconds] = useState<number | null>(null);
  const isComplete = durationSeconds !== null;

  const feedbackTimerRef = useRef<NodeJS.Timeout | null>(null);
  const reported = useRef(false);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const gameTerms = useMemo(() => {
    return shuffleArray(terms).slice(0, Math.min(20, terms.length));
  }, [terms]);

  const questions = useMemo(() => {
    return generateQuestions(gameTerms, gameTerms.length);
  }, [gameTerms]);

  const finish = useCallback(() => {
    setDurationSeconds(Math.max(1, Math.floor((Date.now() - startTime) / 1000)));
  }, [startTime]);

  useEffect(() => {
    if (isComplete || !timed) return;

    let remaining = GAME_DURATION;
    const timer = setInterval(() => {
      remaining -= 1;
      setTimeLeft(remaining);
      if (remaining === 0) {
        clearInterval(timer);
        finish();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [isComplete, timed, finish]);

  useEffect(() => {
    if (!isComplete || reported.current) return;
    reported.current = true;

    onComplete({
      itemsSeen,
      itemsCorrect,
      itemsIncorrect: missed.length,
      durationSeconds,
    });
  }, [isComplete, itemsSeen, itemsCorrect, missed.length, durationSeconds, onComplete]);

  const nextQuestion = useCallback(() => {
    setFeedback(null);
    setCurrentIndex((prev) => prev + 1);
  }, []);

  const handleAnswer = useCallback(
    (selectedDef: string) => {
      if (feedback !== null || isComplete || currentIndex >= questions.length) return;

      const question = questions[currentIndex];
      const isCorrect = selectedDef === question.correctDef;

      setItemsSeen((prev) => prev + 1);

      if (isCorrect) {
        setItemsCorrect((prev) => prev + 1);
        setStreak((prev) => {
          const next = prev + 1;
          setBestStreak((bs) => Math.max(bs, next));
          return next;
        });
        setFeedback("correct");
      } else {
        setMissed((prev) => [...prev, question]);
        setStreak(0);
        setFeedback("wrong");
      }

      if (currentIndex + 1 === questions.length || (!isCorrect && lives === 1)) {
        finish();
        return;
      }

      if (isCorrect) feedbackTimerRef.current = setTimeout(nextQuestion, 800);
    },
    [feedback, isComplete, currentIndex, questions, lives, finish, nextQuestion],
  );

  if (questions.length === 0) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 text-center">
        <p className="text-lg text-muted-foreground">Loading questions...</p>
      </div>
    );
  }

  if (isComplete) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 text-center space-y-6">
        <h2 className="text-3xl font-display font-bold text-foreground">
          {lives <= 0 ? "Game Over!" : timeLeft === 0 ? "Time's Up!" : "All questions answered"}
        </h2>
        <div className="text-5xl">{lives <= 0 ? "💔" : "⏱️"}</div>
        <div className="space-y-2">
          <p className="text-lg text-muted-foreground">
            Final Score: <span className="font-semibold text-foreground">{itemsCorrect}</span>{" "}
            correct
          </p>
          <p className="text-sm text-muted-foreground">
            You saw {itemsSeen} question{itemsSeen === 1 ? "" : "s"} in {durationSeconds}s
          </p>
          <p className="text-sm text-muted-foreground">
            Best streak: <span className="font-semibold text-foreground">{bestStreak}</span>
          </p>
        </div>
        {missed.length > 0 && (
          <section className="space-y-3 text-left">
            <h3 className="text-xl font-semibold">Missed terms</h3>
            <dl className="space-y-3">
              {missed.map(({ termSlug, term, correctDef }) => (
                <div key={termSlug}>
                  <dt className="font-semibold">{term}</dt>
                  <dd>{correctDef}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 space-y-6">
      <div className="flex items-center justify-between text-sm font-medium">
        <div className="flex items-center gap-1">
          <span className="text-muted-foreground">Time:</span>
          <span
            className={`font-mono-num ${timed && timeLeft <= 10 ? "text-red-500 animate-pulse" : "text-foreground"}`}
          >
            {timed ? `${timeLeft}s` : "No limit"}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-muted-foreground">Lives:</span>
          <span className="text-foreground">
            {"❤️".repeat(lives)}
            {"🖤".repeat(INITIAL_LIVES - lives)}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-muted-foreground">Streak:</span>
          <span className="text-foreground font-mono-num">{streak}🔥</span>
        </div>
      </div>

      {timed && (
        <button
          type="button"
          className="min-h-11 rounded-md border px-3 py-2 text-sm"
          onClick={() => setTimed(false)}
        >
          Turn off the time limit
        </button>
      )}

      <div className="h-2 bg-secondary rounded-full overflow-hidden">
        <div
          className="h-full bg-primary transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
        />
      </div>

      <div className="text-center space-y-4">
        <p className="text-sm text-muted-foreground">What is the definition of:</p>
        <h3 className="text-2xl font-display font-bold text-foreground">{currentQuestion.term}</h3>
      </div>

      {feedback === "wrong" ? (
        <div className="space-y-4">
          <div role="status" className="rounded-xl border border-border bg-card p-4">
            <p className="mb-2 font-semibold">Not correct. Read the correct definition.</p>
            <p>{currentQuestion.correctDef}</p>
          </div>
          <button
            className="rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground"
            onClick={nextQuestion}
          >
            Next
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {currentQuestion.options.map((option, idx) => (
            <button
              key={idx}
              onClick={() => handleAnswer(option)}
              disabled={feedback !== null}
              className={`rounded-xl border p-4 text-left font-medium transition-all duration-200 ${feedback && option === currentQuestion.correctDef ? "bg-green-100 border-green-300 text-green-800" : "bg-card border-border text-foreground hover:border-primary/40"}`}
            >
              {option}
            </button>
          ))}
          {feedback === "correct" && (
            <p role="status" className="font-semibold">
              Correct!
            </p>
          )}
        </div>
      )}
    </div>
  );
}
