"use client";

import { useId, useMemo, useState } from "react";
import { Lightbulb, RotateCcw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { QuizReview } from "@/lib/assessments/scoring";
import { type FillInTheBlankActivityProps } from "@/types/activities";
import { type Activity } from "@/lib/schemas/validators";
import {
  buildPracticeSubmissionEnvelope,
  buildPracticeSubmissionParts,
  normalizePracticeValue,
  type PracticeSubmissionCallbackPayload,
} from "@math-platform/practice-core/contract";

export type FillInTheBlankActivity = Omit<Activity, "componentKey" | "props"> & {
  componentKey: "fill-in-the-blank";
  props: FillInTheBlankActivityProps;
  quizReview?: QuizReview;
};

export const FILL_IN_THE_BLANK_SUPPORTED_MODES = [
  "guided_practice",
  "independent_practice",
  "assessment",
] as const;

interface FillInTheBlankProps {
  activity: FillInTheBlankActivity;
  onSubmit?: (payload: PracticeSubmissionCallbackPayload) => void;
}

/**
 * Sort words into a deterministic order using a seed-based scoring function.
 *
 * @param words - The words to sort.
 * @param seed - A seed string to produce stable ordering.
 * @returns A new array of words in deterministic order.
 */
function createDeterministicOrder(words: string[], seed: string): string[] {
  return [...words].sort((a, b) => {
    const scoreA = `${seed}:${a}`.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const scoreB = `${seed}:${b}`.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
    if (scoreA === scoreB) {
      return a.localeCompare(b);
    }
    return scoreA - scoreB;
  });
}

/**
 * Fill-in-the-blank activity where students complete sentences with correct
 * vocabulary or concepts.
 *
 * @param props - Activity configuration with sentences and optional word bank.
 * @returns A Card with sentence inputs, word bank, hints, and scoring.
 */
export function FillInTheBlank({ activity, onSubmit }: FillInTheBlankProps) {
  const { sentences, showWordList, randomizeWordOrder, showHints } = activity.props;
  const hasAnswerKeys = sentences.every((sentence) => typeof sentence.answer === "string");
  const safeWordBank = (activity.props as FillInTheBlankActivityProps & { wordBank?: string[] })
    .wordBank;
  const prefix = useId();
  const review = activity.quizReview;
  const [answers, setAnswers] = useState<Record<string, string>>(review?.answers ?? {});
  const [stage, setStage] = useState<"editing" | "pending" | "review">(
    review ? "review" : "editing",
  );
  const submitted = stage !== "editing";
  const [marks, setMarks] = useState<Record<string, boolean>>(review?.correct ?? {});
  const [hintsEnabled, setHintsEnabled] = useState(Boolean(showHints));
  const practiceMode = showHints || showWordList ? "guided_practice" : "independent_practice";
  const [prevSentences, setPrevSentences] = useState(sentences);
  if (sentences !== prevSentences) {
    setPrevSentences(sentences);
    setAnswers(review?.answers ?? {});
    setMarks(review?.correct ?? {});
    setStage(review ? "review" : "editing");
  }

  const wordBank = useMemo(() => {
    if (!showWordList) return [];
    const baseWords =
      safeWordBank ??
      (hasAnswerKeys
        ? sentences.flatMap((sentence) => [sentence.answer, ...(sentence.alternativeAnswers ?? [])])
        : []);
    const uniqueWords = Array.from(new Set(baseWords));
    if (!randomizeWordOrder) {
      return uniqueWords;
    }

    // Avoid hydration mismatches by using deterministic order for SSR+CSR.
    return createDeterministicOrder(uniqueWords, activity.id);
  }, [activity.id, sentences, showWordList, randomizeWordOrder, hasAnswerKeys, safeWordBank]);

  /**
   * Submit answers, evaluate correctness against accepted answers, and
   * build the practice submission envelope.
   */
  const handleSubmit = () => {
    const local: Record<string, boolean> = {};
    if (hasAnswerKeys) {
      for (const sentence of sentences) {
        local[sentence.id] = [sentence.answer, ...(sentence.alternativeAnswers ?? [])]
          .map(normalizePracticeValue)
          .includes(normalizePracticeValue(answers[sentence.id]));
      }
      setMarks(local);
    }
    try {
      // ActivityRenderer remounts the form with the saved review. Until then it owns retries.
      setStage(hasAnswerKeys ? "review" : "pending");
      onSubmit?.(
        buildPracticeSubmissionEnvelope({
          activityId: activity.id,
          mode: practiceMode,
          status: "submitted",
          attemptNumber: (review?.attempts ?? 0) + 1,
          submittedAt: new Date(),
          answers,
          parts: hasAnswerKeys
            ? buildPracticeSubmissionParts(answers).map((part) => ({
                ...part,
                isCorrect: local[part.partId],
                score: local[part.partId] ? 1 : 0,
                maxScore: 1,
              }))
            : undefined,
          analytics: {
            ...(hasAnswerKeys && { correctCount: Object.values(local).filter(Boolean).length }),
            totalSentences: sentences.length,
            wordListVisible: showWordList,
            randomizedWordOrder: randomizeWordOrder,
            hintsVisible: hintsEnabled,
          },
        }),
      );
    } catch (err) {
      console.error("FillInTheBlank submission failed:", err);
      setStage("editing");
    }
  };

  const retry = () => {
    setAnswers(Object.fromEntries(Object.entries(answers).filter(([id]) => marks[id])));
    setMarks({});
    setStage("editing");
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-2xl">
          {activity.props.title}
          <Badge variant="outline" className="uppercase">
            {practiceMode.replace("_", " ")}
          </Badge>
        </CardTitle>
        <CardDescription>{activity.props.description ?? activity.description}</CardDescription>
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground border-t pt-4">
          <div className="flex items-center gap-2">
            <span className="font-medium">Purpose:</span>
            <span>Practice key vocabulary and concepts</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-medium">Time:</span>
            <span>~3 minutes</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-medium">Save Progress:</span>
            <span>Saved when you submit</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4" />
            <label className="inline-flex items-center gap-1">
              <input
                type="checkbox"
                checked={hintsEnabled}
                onChange={() => setHintsEnabled((prev) => !prev)}
                className="h-4 w-4"
              />
              Show hints
            </label>
          </div>
          {stage === "review" && (
            <p role="status">
              {review?.savedTotal
                ? `Saved score ${review.savedTotal.score}/${review.savedTotal.maxScore}. Ask your teacher to review the answers.`
                : `${Object.values(marks).filter(Boolean).length}/${sentences.length} correct.`}
              {review &&
                (review.passingScore === undefined
                  ? " Ungraded practice."
                  : review.passed
                    ? " Passed."
                    : ` You need ${review.passingScore}% to continue.`)}
            </p>
          )}
        </div>

        {showWordList && (
          <div className="rounded-lg border bg-muted/30 p-4">
            <p className="text-sm font-medium text-muted-foreground mb-2">Word bank</p>
            <div className="flex flex-wrap gap-2">
              {wordBank.map((word) => (
                <Badge key={word} variant="secondary">
                  {word}
                </Badge>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-4">
          {sentences.map((sentence, index) => {
            const isCorrect = marks[sentence.id];
            const labelId = prefix + "-" + index;
            const [before, after] = sentence.text.split("{blank}");
            return (
              <div key={sentence.id} className="space-y-2">
                <p className="text-base" id={labelId}>
                  {before}
                  <span aria-hidden="true">_____</span>
                  <span className="sr-only">blank</span>
                  {after}
                </p>
                <Input
                  aria-labelledby={labelId}
                  aria-describedby={
                    submitted && isCorrect !== undefined ? labelId + "-mark" : undefined
                  }
                  value={answers[sentence.id] ?? ""}
                  onChange={(event) => {
                    const value = event.target.value;
                    setAnswers((prev) => ({ ...prev, [sentence.id]: value }));
                  }}
                  placeholder="Type your answer"
                  disabled={submitted}
                  className={
                    submitted && isCorrect !== undefined
                      ? isCorrect
                        ? "border-green-500"
                        : "border-destructive"
                      : undefined
                  }
                />
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{(answers[sentence.id] ?? "").length} characters</span>
                  {submitted && isCorrect !== undefined && (
                    <span
                      id={labelId + "-mark"}
                      className={isCorrect ? "text-primary" : "text-destructive"}
                    >
                      {isCorrect ? "Correct" : "Incorrect"}
                    </span>
                  )}
                </div>
                {hintsEnabled && sentence.hint && (
                  <p className="text-sm text-muted-foreground">Hint: {sentence.hint}</p>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex justify-end gap-2">
          {submitted ? (
            stage === "review" && (
              <Button onClick={retry} variant="outline" className="gap-2">
                <RotateCcw className="h-4 w-4" /> Try again
              </Button>
            )
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={sentences.some(({ id }) => !answers[id]?.trim())}
            >
              Submit answers
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
