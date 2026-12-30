"use client";

import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getPracticeFamily } from "@/lib/practice/engine/family-registry";
import * as answerInputRegistry from "@/lib/srs/answer-inputs/registry";
import type { PracticeSubmissionEnvelope } from "@/lib/practice/contract";
import type { AccountingEquationDefinition } from "@/lib/practice/engine/families/accounting-equation";
import Link from "next/link";
import { BM2_PILOT_MODES } from "@/lib/srs/contract";
import { StudyHeader } from "./StudyHeader";

interface FlatSrsCard {
  cardId: string;
  problemFamilyId: string;
  reps: number;
  available: boolean;
}

interface DailyPracticeSessionProps {
  studentId: string;
}

/**
 * Renders a daily SRS practice session that presents due cards one at a time
 * with family-specific answer inputs and review submission.
 *
 * @param props - Component props.
 * @param props.studentId - The student's unique ID.
 * @returns A practice session page with card display and answer submission.
 */
export function DailyPracticeSession({ studentId }: DailyPracticeSessionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sessionCompleted, setSessionCompleted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [cachedSubmissionId, setCachedSubmissionId] = useState<string | null>(null);
  const [pilotModeIndex, setPilotModeIndex] = useState(0);
  const submittedRef = useRef(false);
  const retrying = useRef(false);
  const errorRef = useRef<HTMLDivElement>(null);
  const savedRef = useRef<HTMLParagraphElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const submissionIdRef = useRef<string | null>(null);
  const createIdempotencyKeyRef = useRef<string | null>(null);
  const submissionEnvelopeRef = useRef<PracticeSubmissionEnvelope | null>(null);

  const [dueCards, setDueCards] = useState<FlatSrsCard[] | null>();
  const [guidedFeedback, setGuidedFeedback] = useState(false);
  const [reload, setReload] = useState(0);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const refreshRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    let active = true;
    void fetch("/api/srs", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("queue_unavailable");
        const cards = await response.json();
        if (!Array.isArray(cards)) throw new Error("queue_unavailable");
        if (active) setDueCards(cards);
      })
      .catch(() => {
        if (active) setDueCards(null);
      });
    return () => {
      active = false;
    };
  }, [studentId, reload]);

  useEffect(() => {
    if (sessionCompleted) summaryRef.current?.focus();
    else if (currentIndex || pilotModeIndex || reload)
      (cardRef.current ?? refreshRef.current)?.focus();
  }, [sessionCompleted, currentIndex, pilotModeIndex, reload, dueCards]);

  // The answer inputs focus their own feedback on the first try. On retry it is already mounted.
  useEffect(() => {
    if (submissionError) errorRef.current?.focus();
    else if (showNext && retrying.current) {
      savedRef.current?.focus();
      retrying.current = false;
    }
  }, [showNext, submissionError]);

  const available =
    dueCards?.filter(
      (card) =>
        card.available &&
        Object.hasOwn(answerInputRegistry.dailyPracticeInputRegistry, card.problemFamilyId),
    ) ?? [];
  const sessionCards = available.slice(0, 10);
  const excludedCount = (dueCards?.length ?? 0) - available.length;
  const remaining = available.length - sessionCards.length;
  const currentCard = sessionCards[currentIndex];
  const header = (
    <StudyHeader
      title="Daily Practice"
      description="Review account problems. Check Skill progress for your individual skill reviews."
    />
  );
  const notice =
    excludedCount > 0 ? (
      <p role="status" className="mb-4 text-muted-foreground">
        {excludedCount} {excludedCount === 1 ? "problem is" : "problems are"} unavailable. Ask your
        teacher for the lesson activity.
      </p>
    ) : null;

  if (!currentCard || sessionCompleted) {
    return (
      <main className="mx-auto max-w-2xl space-y-5 px-4 py-6">
        {header}
        {notice}
        {dueCards === undefined ? (
          <p role="status">Loading your practice queue…</p>
        ) : dueCards === null ? (
          <p role="alert">Unable to load daily practice. Try again.</p>
        ) : sessionCompleted ? (
          <h2 className="text-xl font-semibold" tabIndex={-1} ref={summaryRef}>
            You finished {sessionCards.length} {sessionCards.length === 1 ? "problem" : "problems"}.
          </h2>
        ) : !excludedCount ? (
          <p>No problems are due.</p>
        ) : null}
        {dueCards !== undefined && (
          <div className="flex flex-wrap gap-3">
            <Button
              ref={refreshRef}
              variant="outline"
              onClick={() => {
                setDueCards(undefined);
                setSessionCompleted(false);
                setCurrentIndex(0);
                setReload((n) => n + 1);
              }}
            >
              {remaining ? "Continue practice" : dueCards === null ? "Try again" : "Refresh"}
            </Button>
            <Button asChild>
              <Link href="/student/skills">Skill progress</Link>
            </Button>
          </div>
        )}
      </main>
    );
  }
  const familyKey = currentCard.problemFamilyId;
  const isBm2MasteryAdvantage = familyKey === "accounting-equation";
  const pilotMode = BM2_PILOT_MODES[pilotModeIndex] ?? "independent_practice";
  const family = getPracticeFamily(familyKey);
  if (!family)
    return (
      <main className="mx-auto max-w-2xl px-4 py-6">
        {header}
        <p role="alert">This problem is unavailable.</p>
      </main>
    );

  const deliverBm2Evidence = async (submissionId: string) => {
    const progressionResponse = await fetch("/api/learning-evidence/bm2-pilot", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ submissionId }),
    });
    if (!progressionResponse.ok) {
      throw new Error("Unable to record BM2 learning evidence");
    }
  };

  /**
   * Processes a practice submission envelope, grades the answer, records
   * the SRS review, and shows the next button.
   *
   * @param envelope - The practice submission envelope with answers and timing.
   */
  const handleSubmit = async (envelope: PracticeSubmissionEnvelope) => {
    if (submittedRef.current) return;
    if (isBm2MasteryAdvantage && envelope.mode === "guided_practice") {
      setGuidedFeedback(true);
      return;
    }
    submittedRef.current = true;
    setIsSubmitting(true);
    setSubmissionError(null);
    submissionEnvelopeRef.current = envelope;

    try {
      if (isBm2MasteryAdvantage) {
        const idempotencyKey = createIdempotencyKeyRef.current ?? crypto.randomUUID();
        createIdempotencyKeyRef.current = idempotencyKey;
        let submissionId = submissionIdRef.current;

        if (!submissionId) {
          const createResponse = await fetch("/api/progress/assessment", {
            method: "POST",
            headers: {
              "content-type": "application/json",
              "Idempotency-Key": idempotencyKey,
            },
            body: JSON.stringify(envelope),
          });
          const created = (await createResponse.json()) as { submissionId?: unknown };
          if (!createResponse.ok || typeof created.submissionId !== "string") {
            throw new Error("Unable to create BM2 activity submission");
          }
          submissionId = created.submissionId;
          submissionIdRef.current = submissionId;
          setCachedSubmissionId(submissionId);
        }

        await deliverBm2Evidence(submissionId);
      } else {
        const idempotencyKey = createIdempotencyKeyRef.current ?? crypto.randomUUID();
        createIdempotencyKeyRef.current = idempotencyKey;
        const response = await fetch("/api/srs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            cardId: currentCard.cardId,
            activityId: envelope.activityId,
            answers: envelope.answers,
            idempotencyKey,
          }),
        });
        if (!response.ok) throw new Error("Unable to save this review.");
      }
      setShowNext(true);
    } catch {
      submittedRef.current = false;
      setSubmissionError("The app could not confirm the save. Retry this submission.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetry = () => {
    const pending = submissionEnvelopeRef.current;
    if (pending) {
      retrying.current = true;
      void handleSubmit(pending);
    }
  };

  /**
   * Advances to the next card or marks the session as complete.
   */
  const handleAdvance = () => {
    setShowNext(false);
    submittedRef.current = false;
    setSubmissionError(null);
    setCachedSubmissionId(null);
    setPilotModeIndex(0);
    setGuidedFeedback(false);
    submissionIdRef.current = null;
    createIdempotencyKeyRef.current = null;
    submissionEnvelopeRef.current = null;
    if (currentIndex < sessionCards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setSessionCompleted(true);
    }
  };

  const seed = currentCard.reps + 1 + (isBm2MasteryAdvantage ? pilotModeIndex : 0);
  const AnswerInputComponent = answerInputRegistry.dailyPracticeInputRegistry[familyKey];
  const problemDef = family.generate(seed, isBm2MasteryAdvantage ? { mode: pilotMode } : undefined);
  const accountingDefinition = isBm2MasteryAdvantage
    ? (problemDef as AccountingEquationDefinition)
    : null;
  const title = (problemDef as { prompt?: { title?: string } }).prompt?.title ?? "Account practice";
  return (
    <main className="mx-auto max-w-4xl space-y-5 px-4 py-6">
      {header}
      {notice}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p>
          Problem {currentIndex + 1} of {sessionCards.length}
        </p>
        {remaining > 0 && (
          <Badge variant="outline">
            {remaining} more {remaining === 1 ? "problem" : "problems"} after this session
          </Badge>
        )}
      </div>
      <Card ref={cardRef} tabIndex={-1} data-testid="practice-card">
        <CardHeader>
          <CardTitle className="text-lg">
            <h2>{title}</h2>
          </CardTitle>
        </CardHeader>
        <CardContent className="relative">
          {isSubmitting && (
            <div className="absolute inset-0 bg-background/70 flex items-center justify-center z-10 rounded">
              <div className="text-muted-foreground font-medium">Saving result...</div>
            </div>
          )}
          {pilotMode === "worked_example" && accountingDefinition ? (
            <div className="space-y-6" data-testid="bm2-worked-example">
              <div className="rounded-lg bg-muted/50 p-4">
                <h3 className="font-medium">Worked example</h3>
                <p className="mt-2 text-sm">{accountingDefinition.scaffolding.formula}</p>
                {accountingDefinition.facts.map((fact) => (
                  <p className="mt-2 text-sm" key={fact.id}>
                    {fact.label}: {fact.value.toLocaleString("en-US")}
                  </p>
                ))}
                <p className="mt-2 text-sm">
                  {accountingDefinition.terms[accountingDefinition.equation.hiddenTermId].label}:{" "}
                  {accountingDefinition.equation[
                    accountingDefinition.equation.hiddenTermId
                  ].toLocaleString("en-US")}
                </p>
                <p className="mt-2 text-sm">
                  Check: {accountingDefinition.equation.assets.toLocaleString("en-US")} ={" "}
                  {accountingDefinition.equation.liabilities.toLocaleString("en-US")} +{" "}
                  {accountingDefinition.equation.equity.toLocaleString("en-US")}
                </p>
              </div>
              <Button type="button" onClick={() => setPilotModeIndex(1)}>
                Continue to guided practice
              </Button>
            </div>
          ) : AnswerInputComponent ? (
            <AnswerInputComponent
              key={`${currentCard.cardId}:${currentCard.reps}:${pilotMode}`}
              family={family}
              definition={problemDef}
              onSubmit={handleSubmit}
            />
          ) : (
            <p className="text-muted-foreground" role="status">
              Daily practice is not available for this problem family.
            </p>
          )}
          {guidedFeedback && (
            <Button
              type="button"
              className="mt-4 h-auto max-w-full whitespace-normal"
              onClick={() => {
                setGuidedFeedback(false);
                setPilotModeIndex(2);
              }}
            >
              Continue to independent practice
            </Button>
          )}
          {submissionError && (
            <div
              ref={errorRef}
              tabIndex={-1}
              className="mt-6 rounded border border-destructive/50 bg-destructive/10 p-4"
              role="alert"
            >
              <p className="text-sm text-destructive">{submissionError}</p>
              <Button
                type="button"
                variant="outline"
                className="mt-3"
                onClick={handleRetry}
                disabled={isSubmitting}
              >
                {cachedSubmissionId ? "Retry evidence delivery" : "Retry submission"}
              </Button>
            </div>
          )}
          {showNext && (
            <div className="mt-6 pt-4 border-t">
              <p ref={savedRef} tabIndex={-1} className="mb-3" role="status">
                Review saved.
              </p>
              <Button onClick={handleAdvance} className="w-full" data-testid="next-problem-button">
                Next Problem
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
