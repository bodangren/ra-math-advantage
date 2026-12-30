"use client";

import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { DailyPracticeAnswerInputProps } from "@/lib/srs/answer-inputs/registry";
import type {
  AccountingEquationDefinition,
  AccountingEquationResponse,
} from "@/lib/practice/engine/families/accounting-equation";

/**
 * Renders an answer input for accounting equation problems, showing visible
 * facts and a numeric input for the hidden term.
 *
 * @param props - Component props.
 * @param props.family - The practice family object with grade/toEnvelope methods.
 * @param props.definition - The accounting equation problem definition.
 * @param props.onSubmit - Callback to submit the graded practice envelope.
 * @returns A problem display with numeric input and submit/grade result.
 */
export function AccountingEquationInput({
  family,
  definition,
  onSubmit,
}: DailyPracticeAnswerInputProps) {
  const focusResult = useCallback((node: HTMLElement | null) => node?.focus(), []);
  const def = definition as AccountingEquationDefinition;
  const [submitted, setSubmitted] = useState(false);
  const [value, setValue] = useState("");
  const [correct, setCorrect] = useState<boolean>();
  const hiddenTermId = def.equation.hiddenTermId;
  const hiddenTermLabel = def.terms[hiddenTermId].label;
  const expected = def.equation[hiddenTermId].toLocaleString("en-US");
  const operation = hiddenTermId === "assets" ? " + " : " − ";
  const calculation = def.facts.map((fact) => fact.value.toLocaleString("en-US")).join(operation);
  const amount = Number(value);
  const valid =
    /^-?(?:\d+|\d*\.\d{1,2})$/.test(value) && Number.isSafeInteger(Math.round(amount * 100));

  const handleSubmit = async () => {
    if (submitted || !valid) return;
    setSubmitted(true);
    const response: AccountingEquationResponse = { [hiddenTermId]: amount };
    const result = family.grade(def, response);
    const envelope = family.toEnvelope(def, response, result);
    try {
      await onSubmit(envelope);
    } catch {
      // The session handles the error and retries this exact submission.
    }
    setCorrect(result.parts[0].isCorrect);
  };

  return (
    <div className="space-y-6">
      <div className="bg-muted/50 p-4 rounded-lg">
        <h3 className="font-medium mb-3 text-sm text-muted-foreground">Problem</h3>
        <div className="space-y-2">
          {def.facts.map((fact) => (
            <div key={fact.id} className="flex flex-wrap gap-2">
              <span className="font-medium">{fact.label}:</span>
              <span className="font-mono">{fact.value.toLocaleString("en-US")}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        {def.mode === "guided_practice" ? (
          <p className="text-sm text-muted-foreground">{def.scaffolding.helperText}</p>
        ) : null}
        <label htmlFor="accounting-equation-input" className="text-sm font-medium">
          Enter {hiddenTermLabel}
        </label>
        <Input
          id="accounting-equation-input"
          type="number"
          inputMode="decimal"
          step="0.01"
          className="disabled:opacity-100"
          aria-describedby="accounting-equation-format"
          aria-invalid={value !== "" && !valid}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          disabled={submitted}
          placeholder={`Enter ${hiddenTermLabel.toLowerCase()}`}
        />
        <p id="accounting-equation-format" className="text-sm text-muted-foreground">
          Enter a number with up to two decimal places.
        </p>
      </div>

      {correct !== undefined ? (
        <div
          role="status"
          tabIndex={-1}
          ref={focusResult}
          className="rounded-lg bg-muted/50 p-4 text-sm space-y-2"
        >
          <strong className={correct ? "text-primary" : "text-destructive"}>
            {correct ? "Correct" : "Incorrect"}
          </strong>
          {!correct && <p>You entered {value}.</p>}
          <p>Expected: {expected}</p>
          <p className="font-mono">
            {hiddenTermLabel} = {calculation} = {expected}
          </p>
        </div>
      ) : (
        <Button onClick={handleSubmit} disabled={submitted || !valid}>
          Submit Answer
        </Button>
      )}
    </div>
  );
}
