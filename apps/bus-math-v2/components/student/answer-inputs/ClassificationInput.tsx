"use client";

import { useCallback, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import type { GradeResult } from "@/lib/practice/engine/types";
import type { DailyPracticeAnswerInputProps } from "@/lib/srs/answer-inputs/registry";
import type {
  ClassificationDefinition,
  ClassificationResponse,
} from "@/lib/practice/engine/families/classification";

function reason(part: ClassificationDefinition["parts"][number]) {
  switch (part.targetId) {
    case "asset":
      return part.details.normalBalance === "credit"
        ? "This account reduces the value of an asset."
        : "The business controls a resource with future value.";
    case "liability":
      return "The business still owes money, goods or services.";
    case "equity":
      return part.details.normalBalance === "debit"
        ? "This account reduces equity."
        : "This account represents the owners’ claim on the business.";
    case "revenue":
      return part.details.normalBalance === "debit"
        ? "This account reduces sales revenue."
        : "This account records income the business earns.";
    case "expense":
      return "This cost reduces profit for the period.";
    case "balance-sheet":
      return "This statement shows assets and liabilities on a specific date.";
    case "income-statement":
      return "This account affects profit for the period.";
    case "equity-statement":
      return "This statement tracks changes in the owners’ claim.";
    case "permanent":
      return "The balance carries forward to the next period.";
    case "temporary":
      return "The business closes this account at the end of the period.";
  }
}

/**
 * Renders an answer input for classification problems, showing items to
 * classify into categories via select dropdowns.
 *
 * @param props - Component props.
 * @param props.family - The practice family object with grade/toEnvelope methods.
 * @param props.definition - The classification problem definition.
 * @param props.onSubmit - Callback to submit the graded practice envelope.
 * @returns A problem display with category selects and submit/grade result.
 */
export function ClassificationInput({
  family,
  definition,
  onSubmit,
}: DailyPracticeAnswerInputProps) {
  const focusResult = useCallback((node: HTMLElement | null) => node?.focus(), []);
  const def = definition as ClassificationDefinition;
  const id = useId();
  const [selections, setSelections] = useState<ClassificationResponse>({});
  const [gradeResult, setGradeResult] = useState<GradeResult>();
  const submitted = Boolean(gradeResult);
  const allSelected = def.parts.every((part) =>
    def.categories.some((category) => category.id === selections[part.id]),
  );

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
          {def.prompt?.stem ?? "Classify each item into the correct category."}
        </p>
        <div className="space-y-3">
          {def.parts.map((part) => {
            const result = gradeResult?.parts.find((item) => item.partId === part.id);
            const fieldId = `${id}-${part.id}`;
            const feedbackId = `${fieldId}-feedback`;
            const selected = def.categories.find((category) => category.id === selections[part.id]);
            const expected = def.categories.find((category) => category.id === part.targetId);
            return (
              <div key={part.id} className="space-y-2 rounded border bg-background p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor={fieldId} className="font-medium">
                    {part.label}
                  </label>
                  <select
                    id={fieldId}
                    aria-describedby={result ? feedbackId : undefined}
                    value={selections[part.id] ?? ""}
                    onChange={(event) =>
                      setSelections({ ...selections, [part.id]: event.target.value })
                    }
                    disabled={submitted}
                    data-testid={`${part.id}-select`}
                    className="h-10 w-full min-w-0 rounded-md border border-input bg-background px-2 py-1 text-sm shadow-sm disabled:opacity-100 sm:w-auto"
                  >
                    <option value="">Select category</option>
                    {def.categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                </div>
                {result && expected && selected && (
                  <div id={feedbackId} className="space-y-1 text-sm">
                    <strong className={result.isCorrect ? "text-primary" : "text-destructive"}>
                      {part.label}: {result.isCorrect ? "Correct" : "Incorrect"}
                      {!result.isCorrect && result.score > 0 && " (partial credit)"}
                    </strong>
                    <p>
                      You chose {selected.label}. Expected {expected.label}.
                    </p>
                    <p>{reason(part) ?? expected.description}</p>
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
