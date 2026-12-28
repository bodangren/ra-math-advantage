"use client";
import { coursePath } from "@/lib/courses/paths";
import { useFormReady } from "@/components/student/AnswerFields";

import { useState, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { MatchingGame } from "@/components/student/MatchingGame";
import type { GlossaryTerm } from "@/lib/study/types";
import { getGlossaryTermsByModule } from "@/lib/study/glossary";
import { useStudySession } from "../useStudySession";

interface MatchingPageClientProps {
  userId: string;
  allTerms: GlossaryTerm[];
  moduleNumbers: number[];
}

/**
 * Client-side matching game page where students match glossary terms to
 * their definitions within a timed challenge.
 *
 * @returns {JSX.Element} The rendered MatchingPageClient JSX.
 */
export function MatchingPageClient({ userId, allTerms, moduleNumbers }: MatchingPageClientProps) {
  const ready = useFormReady();
  const searchParams = useSearchParams();
  const [selectedModule, setSelectedModule] = useState<number | null>(() => {
    const moduleParam = searchParams.get("module");
    if (moduleParam) {
      const moduleNumber = parseInt(moduleParam, 10);
      if (!isNaN(moduleNumber) && moduleNumbers.includes(moduleNumber)) {
        return moduleNumber;
      }
    }
    return null;
  });
  const [sessionTerms, setSessionTerms] = useState<GlossaryTerm[]>(() => {
    const moduleParam = searchParams.get("module");
    if (moduleParam) {
      const moduleNumber = parseInt(moduleParam, 10);
      if (!isNaN(moduleNumber) && moduleNumbers.includes(moduleNumber)) {
        return getGlossaryTermsByModule(moduleNumber);
      }
    }
    return allTerms;
  });
  const [showGame, setShowGame] = useState(false);

  const handleModuleSelect = useCallback(
    (moduleNumber: number | null) => {
      setSelectedModule(moduleNumber);
      if (moduleNumber === null) {
        setSessionTerms(allTerms);
      } else {
        setSessionTerms(getGlossaryTermsByModule(moduleNumber));
      }
    },
    [allTerms],
  );

  const handleStartGame = () => {
    setShowGame(true);
  };

  const { onComplete, status, round } = useStudySession("matching", userId, selectedModule);
  if (showGame) {
    return (
      <div>
        {!status && (
          <div className="mb-6 max-w-2xl mx-auto px-4">
            <Link
              href={coursePath("student", "im3", "study")}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              ← Back to Study Hub
            </Link>
          </div>
        )}
        <MatchingGame terms={sessionTerms} onComplete={onComplete} key={round} />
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
        <h1 className="text-3xl font-display font-bold text-foreground mt-2">Matching Game</h1>
        <p className="text-muted-foreground">
          Match each term with its definition. {Math.min(6, sessionTerms.length)} pairs per game.
        </p>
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
        onClick={handleStartGame}
        disabled={!ready || sessionTerms.length === 0}
        className="rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Start Matching Game
      </button>
    </div>
  );
}
