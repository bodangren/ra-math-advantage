"use client";
import { coursePath } from "@/lib/courses/paths";
import { useFormReady } from "@/components/student/AnswerFields";

import { useState } from "react";
import Link from "next/link";
import { FlashcardPlayer } from "@/components/student/FlashcardPlayer";
import type { GlossaryTerm } from "@/lib/study/types";
import { getGlossaryTermsByModule } from "@/lib/study/glossary";
import { useStudySession } from "../useStudySession";

interface FlashcardsPageClientProps {
  userId: string;
  allTerms: GlossaryTerm[];
  moduleNumbers: number[];
}

/**
 * Client-side flashcard study page that lets students select a module,
 * flip through glossary term cards, and rate their recall.
 *
 * @returns {JSX.Element} The rendered FlashcardsPageClient JSX.
 */
export function FlashcardsPageClient({
  userId,
  allTerms,
  moduleNumbers,
}: FlashcardsPageClientProps) {
  const ready = useFormReady();
  const [selectedModule, setSelectedModule] = useState<number | null>(null);
  const [sessionTerms, setSessionTerms] = useState<GlossaryTerm[]>(allTerms);
  const [showPlayer, setShowPlayer] = useState(false);

  const handleModuleSelect = (moduleNumber: number | null) => {
    setSelectedModule(moduleNumber);
    if (moduleNumber === null) {
      setSessionTerms(allTerms);
    } else {
      setSessionTerms(getGlossaryTermsByModule(moduleNumber));
    }
  };

  const handleStartSession = () => {
    setShowPlayer(true);
  };

  const { onComplete, status, onRate, round, canLeave } = useStudySession(
    "flashcards",
    userId,
    selectedModule,
  );
  if (showPlayer) {
    return (
      <div>
        {canLeave && (
          <div className="mb-6 max-w-2xl mx-auto px-4">
            <Link
              href={coursePath("student", "im3", "study")}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              ← Back to Study Hub
            </Link>
          </div>
        )}
        <FlashcardPlayer key={round} terms={sessionTerms} onComplete={onComplete} onRate={onRate} />
        {status}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8 py-8">
      <div className="space-y-1">
        <Link
          href={coursePath("student", "im3", "study")}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          ← Back to Study Hub
        </Link>
        <h1 className="text-3xl font-display font-bold text-foreground mt-2">Flashcards</h1>
        <p className="text-muted-foreground">Select a module to review, or study all terms</p>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap gap-3">
          <button
            disabled={!ready}
            onClick={() => handleModuleSelect(null)}
            className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
              selectedModule === null
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-card text-foreground hover:border-primary/40"
            }`}
          >
            All Modules ({allTerms.length} terms)
          </button>
          {moduleNumbers.map((mod) => {
            const modTerms = getGlossaryTermsByModule(mod);
            return (
              <button
                key={mod}
                disabled={!ready}
                onClick={() => handleModuleSelect(mod)}
                className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                  selectedModule === mod
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card text-foreground hover:border-primary/40"
                }`}
              >
                Module {mod} ({modTerms.length} terms)
              </button>
            );
          })}
        </div>

        {selectedModule !== null && (
          <div className="rounded-xl border border-border bg-card p-4">
            <h3 className="font-medium text-foreground mb-2">
              Module {selectedModule} Terms Preview
            </h3>
            <ul className="space-y-1">
              {getGlossaryTermsByModule(selectedModule)
                .slice(0, 5)
                .map((term) => (
                  <li key={term.slug} className="text-sm text-muted-foreground">
                    • {term.term}
                  </li>
                ))}
              {getGlossaryTermsByModule(selectedModule).length > 5 && (
                <li className="text-sm text-muted-foreground">
                  ...and {getGlossaryTermsByModule(selectedModule).length - 5} more
                </li>
              )}
            </ul>
          </div>
        )}
      </div>

      <button
        onClick={handleStartSession}
        disabled={!ready || sessionTerms.length === 0}
        className="rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Start Flashcard Session ({sessionTerms.length} cards)
      </button>
    </div>
  );
}
