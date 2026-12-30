"use client";

import { useCallback, useId, useState } from "react";
import { getAccountById } from "@/lib/practice/engine/accounts";
import { Button } from "@/components/ui/button";
import type { GradeResult } from "@/lib/practice/engine/types";
import type { DailyPracticeAnswerInputProps } from "@/lib/srs/answer-inputs/registry";
import type {
  NormalBalanceDefinition,
  NormalBalanceResponse,
} from "@/lib/practice/engine/families/normal-balance";

const sideLabels = { debit: "Debit", credit: "Credit" };

function reason(part: NormalBalanceDefinition["parts"][number]) {
  const { accountType, contraOf } = part.details;
  if (contraOf)
    return `This contra account uses the opposite side from ${getAccountById(contraOf)?.label ?? "the related account"}.`;
  if (accountType === "equity" && part.targetId === "debit")
    return "This account reduces equity. A debit records that reduction.";
  return {
    asset: "Assets increase on the debit side.",
    liability: "Liabilities increase on the credit side.",
    equity: "Equity increases on the credit side.",
    revenue: "Revenue increases equity on the credit side.",
    expense: "Expenses increase on the debit side.",
  }[accountType];
}

/**
 * Renders an answer input for normal balance problems, showing accounts
 * with debit/credit toggle buttons.
 *
 * @param props - Component props.
 * @param props.family - The practice family object with grade/toEnvelope methods.
 * @param props.definition - The normal balance problem definition.
 * @param props.onSubmit - Callback to submit the graded practice envelope.
 * @returns A problem display with debit/credit buttons and submit/grade result.
 */
export function NormalBalanceInput({
  family,
  definition,
  onSubmit,
}: DailyPracticeAnswerInputProps) {
  const focusResult = useCallback((node: HTMLElement | null) => node?.focus(), []);
  const def = definition as NormalBalanceDefinition;
  const id = useId();
  const [selections, setSelections] = useState<NormalBalanceResponse>({});
  const [gradeResult, setGradeResult] = useState<GradeResult>();
  const submitted = Boolean(gradeResult);
  const allSelected = def.parts.every((part) => selections[part.id]);

  const handleSubmit = async () => {
    if (submitted || !allSelected) return;
    const result = family.grade(def, selections);
    const envelope = family.toEnvelope(def, selections, result);
    setGradeResult(result);
    try {
      await onSubmit(envelope);
    } catch {
      // The session handles the error and retries this exact submission.
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-muted/50 p-4 rounded-lg">
        <h3 className="font-medium mb-3 text-sm text-muted-foreground">Problem</h3>
        <p className="text-sm mb-4">
          {def.prompt?.stem ?? "Choose debit or credit for each account."}
        </p>
        <div className="space-y-3">
          {def.parts.map((part) => {
            const result = gradeResult?.parts.find((item) => item.partId === part.id);
            const fieldId = `${id}-${part.id}`;
            const feedbackId = `${fieldId}-feedback`;
            return (
              <div
                key={part.id}
                role="group"
                aria-labelledby={fieldId}
                aria-describedby={result ? feedbackId : undefined}
                className="space-y-2 rounded border bg-background p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span id={fieldId} className="font-medium">
                    {part.label}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {(["debit", "credit"] as const).map((side) => (
                      <Button
                        key={side}
                        type="button"
                        variant={selections[part.id] === side ? "default" : "outline"}
                        aria-pressed={selections[part.id] === side}
                        className="disabled:opacity-100"
                        size="sm"
                        onClick={() => setSelections({ ...selections, [part.id]: side })}
                        disabled={submitted}
                        data-testid={`${part.id}-${side}`}
                      >
                        {sideLabels[side]}
                      </Button>
                    ))}
                  </div>
                </div>
                {result && (
                  <div id={feedbackId} className="space-y-1 text-sm">
                    <strong className={result.isCorrect ? "text-primary" : "text-destructive"}>
                      {part.label}: {result.isCorrect ? "Correct" : "Incorrect"}
                    </strong>
                    <p>
                      You chose {sideLabels[selections[part.id]]}. Expected{" "}
                      {sideLabels[part.targetId]}.
                    </p>
                    <p>{reason(part)}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {gradeResult ? (
        <p
          role="status"
          tabIndex={-1}
          ref={focusResult}
          className={
            gradeResult.score === gradeResult.maxScore
              ? "text-primary font-medium"
              : "text-destructive font-medium"
          }
        >
          {gradeResult.score === gradeResult.maxScore
            ? "Correct!"
            : `Incorrect — ${gradeResult.score}/${gradeResult.maxScore} points`}
        </p>
      ) : (
        <Button onClick={handleSubmit} disabled={submitted || !allSelected}>
          Submit Answer
        </Button>
      )}
    </div>
  );
}
