"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Link from "next/link";
import type { GlossaryTerm } from "@/lib/study/types";
import { shuffleArray } from "@math-platform/study-hub-core";

type CardType = "term" | "definition";

interface CardItem {
  id: string;
  content: string;
  pairId: string;
  type: CardType;
}

interface MatchingGameProps {
  terms: GlossaryTerm[];
  onReplay?: () => void;
  onComplete: (results: {
    itemsSeen: number;
    itemsCorrect: number;
    itemsIncorrect: number;
    durationSeconds: number;
  }) => void;
}

/**
 * Renders a memory-style matching game pairing glossary terms with definitions.
 *
 * @param {MatchingGameProps} props - Matching game configuration.
 * @returns {JSX.Element} An interactive matching game.
 */
export function MatchingGame({ terms, onComplete, onReplay }: MatchingGameProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<Set<string>>(new Set());
  const [wrongIds, setWrongIds] = useState<Set<string>>(new Set());
  const [isComplete, setIsComplete] = useState(false);
  const [endTime, setEndTime] = useState<number>(0);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const wrongTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [startTime] = useState(() => Date.now());

  useEffect(() => {
    return () => {
      if (wrongTimerRef.current) {
        clearTimeout(wrongTimerRef.current);
      }
    };
  }, []);

  const gameTerms = useMemo(() => {
    const shuffled = shuffleArray(terms);
    return shuffled.slice(0, 6);
  }, [terms]);

  const cards = useMemo(() => {
    const definitions = shuffleArray(gameTerms);
    return gameTerms.flatMap((term, i): CardItem[] => [
      { id: term.slug + "-term", content: term.term, pairId: term.slug, type: "term" },
      {
        id: definitions[i].slug + "-def",
        content: definitions[i].definition,
        pairId: definitions[i].slug,
        type: "definition",
      },
    ]);
  }, [gameTerms]);

  const checkCompletion = useCallback(
    (newMatchedPairIds: Set<string>) => {
      if (newMatchedPairIds.size === gameTerms.length && gameTerms.length > 0 && !isComplete) {
        const now = Date.now();
        setEndTime(now);
        setIsComplete(true);
        onComplete({
          itemsSeen: gameTerms.length,
          itemsCorrect: gameTerms.length,
          itemsIncorrect: wrongAttempts,
          durationSeconds: Math.floor((now - startTime) / 1000),
        });
      }
    },
    [gameTerms, wrongAttempts, isComplete, onComplete, startTime],
  );

  const handleCardClick = useCallback(
    (card: CardItem) => {
      if (matchedPairIds.has(card.pairId) || wrongIds.has(card.id) || isComplete) {
        return;
      }

      if (selectedId === null) {
        setSelectedId(card.id);
        return;
      }

      if (selectedId === card.id) {
        setSelectedId(null);
        return;
      }

      const selectedCard = cards.find((c) => c.id === selectedId);
      if (!selectedCard) {
        setSelectedId(null);
        return;
      }

      if (selectedCard.pairId === card.pairId && selectedCard.type !== card.type) {
        const next = new Set(matchedPairIds).add(card.pairId);
        setMatchedPairIds(next);
        checkCompletion(next);
        setSelectedId(null);
      } else {
        setWrongIds(new Set([selectedCard.id, card.id]));
        setWrongAttempts((prev) => prev + 1);
        setSelectedId(null);
        if (wrongTimerRef.current) clearTimeout(wrongTimerRef.current);
        wrongTimerRef.current = setTimeout(() => {
          setWrongIds(new Set());
        }, 800);
      }
    },
    [cards, selectedId, matchedPairIds, wrongIds, isComplete, checkCompletion],
  );

  if (isComplete) {
    const durationSeconds = Math.floor((endTime - startTime) / 1000);
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 text-center space-y-6">
        <h2 className="text-3xl font-display font-bold text-foreground">All pairs matched</h2>
        <p>
          Pairs: {gameTerms.length}. Wrong tries: {wrongAttempts}.
        </p>
        <p>Time: {durationSeconds} seconds.</p>
        <div className="flex flex-wrap justify-center gap-4">
          {onReplay && (
            <button
              className="rounded-lg bg-primary px-4 py-2 text-primary-foreground"
              onClick={onReplay}
            >
              Play again
            </button>
          )}
          <Link href="/student/study" className="rounded-lg border border-border px-4 py-2">
            Back to Study Hub
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <div className="mb-6 text-center">
        <p className="text-sm text-muted-foreground">
          Matched {matchedPairIds.size} of {gameTerms.length} pairs
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {cards.map((card) => {
          const isMatched = matchedPairIds.has(card.pairId);
          const isSelected = selectedId === card.id;
          const isWrong = wrongIds.has(card.id);
          let state = "idle";
          if (isMatched) state = "matched";
          else if (isWrong) state = "wrong";
          else if (isSelected) state = "selected";

          return (
            <button
              key={card.id}
              onClick={() => handleCardClick(card)}
              disabled={isMatched}
              data-state={state}
              aria-pressed={isSelected}
              className={[
                "relative min-w-0 rounded-xl border p-2 sm:p-3 text-left text-sm font-medium transition-all duration-200",
                "flex items-center justify-center text-center",
                isMatched
                  ? "bg-green-100 border-green-300 text-green-800 cursor-default"
                  : isWrong
                    ? "bg-red-100 border-red-300 text-red-800"
                    : isSelected
                      ? "bg-primary border-primary text-primary-foreground ring-2 ring-primary"
                      : "bg-card border-border text-foreground hover:border-primary/40",
              ].join(" ")}
            >
              <span className="[overflow-wrap:anywhere]">{card.content}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
