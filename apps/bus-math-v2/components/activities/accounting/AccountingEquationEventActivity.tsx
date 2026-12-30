"use client";

import { useCallback, useRef, useState } from "react";

import { AccountingEquationLayout } from "@/components/activities/shared/AccountingEquationLayout";
import { SelectionMatrix } from "@/components/activities/shared/SelectionMatrix";
import { parseAmount } from "@/lib/assessments/numeric-answer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  buildPracticeSubmissionEnvelope,
  type PracticeSubmissionEnvelope,
} from "@/lib/practice/contract";
import type { AccountingEquationEventDraft } from "@/lib/practice/drafts/accounting-equation-event";

export interface AccountingEquationEventActivityProps extends AccountingEquationEventDraft {
  onSubmit: (submission: PracticeSubmissionEnvelope) => void | Promise<void>;
  onComplete?: () => void;
  savedAnswers?: Record<string, unknown>;
  onRetry?: () => void;
  onEdit?: () => void;
}

const directionColumns = [
  { id: "increase", label: "Increase" },
  { id: "decrease", label: "Decrease" },
  { id: "no-effect", label: "No effect" },
];

const categoryColumns = [
  { id: "Asset", label: "Asset" },
  { id: "Liability", label: "Liability" },
  { id: "Equity", label: "Equity" },
];

export function AccountingEquationEventActivity({
  activityId,
  mode,
  title,
  description,
  cases,
  onSubmit,
  onComplete,
  savedAnswers = {},
  onRetry,
  onEdit,
}: AccountingEquationEventActivityProps) {
  // A saved submission contains numbers, while form inputs require text.
  const restore = (part: string) =>
    Object.fromEntries(
      cases.map(({ id, accountRows }) => {
        const value = savedAnswers[`${id}.${part}`];
        const fields: Record<string, string> = {};
        if (value && typeof value === "object") {
          for (const row of accountRows) {
            const answer = (value as Record<string, unknown>)[row.id];
            if (typeof answer === "string" || typeof answer === "number")
              fields[row.id] = String(answer);
          }
        }
        return [id, fields];
      }),
    );
  const [effects, setEffects] = useState<Record<string, Record<string, string | string[]>>>(() =>
    restore("account_effects"),
  );
  const [categories, setCategories] = useState<Record<string, Record<string, string | string[]>>>(
    () => restore("account_categories"),
  );
  const [accountAmounts, setAccountAmounts] = useState(() => restore("account_amounts"));
  const [totals, setTotals] = useState<Record<string, Record<string, string>>>(() =>
    Object.fromEntries(
      cases.map(({ id }) => [
        id,
        {
          assets: String(savedAnswers[`${id}.ending_assets`] ?? ""),
          liabilities: String(savedAnswers[`${id}.ending_liabilities`] ?? ""),
          equity: String(savedAnswers[`${id}.ending_equity`] ?? ""),
        },
      ]),
    ),
  );
  const [differences, setDifferences] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      cases.map(({ id }) => [id, String(savedAnswers[`${id}.equation_difference`] ?? "")]),
    ),
  );
  const [explanation, setExplanation] = useState(String(savedAnswers.explanation ?? ""));
  const [issues, setIssues] = useState<string[]>([]);
  const form = useRef<HTMLDivElement>(null);
  const focusRetry = useCallback((button: HTMLButtonElement | null) => button?.focus(), []);
  const [hintCounts, setHintCounts] = useState<Record<string, number>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [saved, setSaved] = useState(false);
  const savingRef = useRef(false);
  const pendingEnvelopeRef = useRef<PracticeSubmissionEnvelope | null>(null);
  const validate = () => {
    const missing: string[] = [];
    const fieldsets = form.current?.querySelectorAll("fieldset");
    cases.forEach(({ id, accountRows }, index) => {
      const flag = (field: string, selector: string) => {
        if (!missing.length) fieldsets?.[index]?.querySelector<HTMLElement>(selector)?.focus();
        missing.push(`Event ${index + 1} — ${field}`);
      };
      for (const row of accountRows) {
        if (!categories[id]?.[row.id])
          flag(`${row.label} category`, `[aria-label="${row.label}: Asset"]`);
      }
      for (const row of accountRows) {
        if (!effects[id]?.[row.id])
          flag(`${row.label} direction`, `[aria-label="${row.label}: Increase"]`);
      }
      for (const row of accountRows) {
        const amount = parseAmount(accountAmounts[id]?.[row.id] ?? "");
        if (amount === undefined || amount < 0)
          flag(`${row.label} change amount (zero or more)`, `[name="${row.id}"]`);
      }
      for (const label of ["Assets", "Liabilities", "Equity"]) {
        if (parseAmount(totals[id]?.[label.toLowerCase()] ?? "") === undefined)
          flag(`Ending ${label}`, `[aria-label="Ending ${label} amount"]`);
      }
      if (parseAmount(differences[id] ?? "") === undefined)
        flag("Equation difference", '[name="difference"]');
    });
    if (!explanation.trim()) {
      if (!missing.length) form.current?.querySelector("textarea")?.focus();
      missing.push("Explanation");
    }
    setIssues(missing);
    return !missing.length;
  };

  const buildEnvelope = () => {
    if (mode === "worked_example") {
      return buildPracticeSubmissionEnvelope({
        activityId,
        mode,
        status: "submitted",
        attemptNumber: 1,
        answers: {},
        parts: [],
        artifact: { kind: "accounting-equation-event-acknowledgement" },
      });
    }
    const answers: Record<string, unknown> = {};
    const parts: PracticeSubmissionEnvelope["parts"] = [];
    for (const eventCase of cases) {
      const caseEffects = effects[eventCase.id] ?? {};
      const caseCategories = categories[eventCase.id] ?? {};
      const caseAmounts = accountAmounts[eventCase.id] ?? {};
      const caseTotals = totals[eventCase.id] ?? {};
      const prefix = eventCase.id;
      const values = {
        [`${prefix}.account_categories`]: caseCategories,
        [`${prefix}.account_effects`]: caseEffects,
        [`${prefix}.account_amounts`]: Object.fromEntries(
          Object.entries(caseAmounts).map(([accountId, amount]) => [
            accountId,
            parseAmount(amount),
          ]),
        ),
        [`${prefix}.ending_assets`]: parseAmount(caseTotals.assets),
        [`${prefix}.ending_liabilities`]: parseAmount(caseTotals.liabilities),
        [`${prefix}.ending_equity`]: parseAmount(caseTotals.equity),
        [`${prefix}.equation_difference`]: parseAmount(differences[eventCase.id]),
      };
      Object.assign(answers, values);
      for (const [partId, rawAnswer] of Object.entries(values)) {
        parts.push({
          partId,
          rawAnswer,
          ...(hintCounts[eventCase.id] ? { hintsUsed: hintCounts[eventCase.id] } : {}),
        });
      }
    }
    answers.explanation = explanation;
    parts.push({ partId: "explanation", rawAnswer: explanation });
    return buildPracticeSubmissionEnvelope({
      activityId,
      mode,
      status: "submitted",
      attemptNumber: 1,
      answers,
      parts,
      artifact: {
        kind: "accounting-equation-event-analysis",
        cases: cases.map((eventCase) => ({
          id: eventCase.id,
          eventNarrative: eventCase.eventNarrative,
          eventAmount: eventCase.eventAmount,
          startingTotals: eventCase.startingTotals,
          accountCategories: categories[eventCase.id] ?? {},
          accountEffects: effects[eventCase.id] ?? {},
          accountAmounts: accountAmounts[eventCase.id] ?? {},
          endingTotals: totals[eventCase.id] ?? {},
          equationDifference: differences[eventCase.id] ?? "",
        })),
        explanation,
      },
    });
  };

  const save = async () => {
    if (savingRef.current || saved) return;
    if (mode !== "worked_example" && !validate()) return;
    const envelope = pendingEnvelopeRef.current ?? buildEnvelope();
    pendingEnvelopeRef.current = envelope;
    savingRef.current = true;
    setIsSaving(true);
    setSaveError(false);
    try {
      await onSubmit(envelope);
      pendingEnvelopeRef.current = null;
      setSaved(true);
      onComplete?.();
    } catch {
      setSaveError(true);
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  };

  if (mode === "worked_example") {
    const eventCase = cases[0]!;
    return (
      <Card className="w-full border-primary/30">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p>{eventCase.eventNarrative}</p>
          <p className="font-mono">
            {eventCase.startingTotals.assets} = {eventCase.startingTotals.liabilities} +{" "}
            {eventCase.startingTotals.equity}
          </p>
          <ul className="space-y-1">
            {eventCase.accountRows.map((row) => (
              <li key={row.id}>
                {row.label} ({row.category}): {eventCase.workedSolution?.accountEffects[row.id]} by{" "}
                {eventCase.eventAmount}
              </li>
            ))}
          </ul>
          <p>{eventCase.workedSolution?.explanation}</p>
          <p className="font-mono">{eventCase.workedSolution?.equation}</p>
          {saveError && (
            <p role="alert" className="text-destructive">
              Your response could not be saved. Try again.
            </p>
          )}
          <Button
            aria-disabled={isSaving || saved}
            aria-busy={isSaving}
            onClick={() => void save()}
          >
            {saved ? "Saved" : saveError ? "Try again" : "Continue"}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div ref={form} className="space-y-6">
      <header className="space-y-2">
        <h2 tabIndex={-1} className="font-serif text-2xl font-semibold">
          {title}
        </h2>
        <p>{description}</p>
      </header>
      {cases.map((eventCase) => {
        const hintCount = hintCounts[eventCase.id] ?? 0;
        return (
          <fieldset
            key={eventCase.id}
            className="min-w-0 space-y-4 rounded-lg border bg-card p-2 sm:p-4"
          >
            <legend className="font-serif text-xl font-semibold">{eventCase.eventNarrative}</legend>
            <p className="font-mono text-sm">Event amount: {eventCase.eventAmount}</p>
            <SelectionMatrix
              title="Account categories"
              description="Select the category for each account."
              rows={eventCase.accountRows.map((row) => ({ id: row.id, label: row.label }))}
              columns={categoryColumns}
              mode={mode}
              value={categories[eventCase.id] ?? {}}
              readOnly={isSaving || saveError || saved}
              onValueChange={(value) => {
                onEdit?.();
                setCategories((current) => ({ ...current, [eventCase.id]: value }));
              }}
            />
            <SelectionMatrix
              title="Account effects"
              description="Select the direction for each affected account."
              rows={eventCase.accountRows.map((row) => ({ id: row.id, label: row.label }))}
              columns={directionColumns}
              mode={mode}
              value={effects[eventCase.id] ?? {}}
              readOnly={isSaving || saveError || saved}
              onValueChange={(value) => {
                onEdit?.();
                setEffects((current) => ({ ...current, [eventCase.id]: value }));
              }}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <p className="text-sm text-muted-foreground sm:col-span-2">
                Enter a positive change amount or zero. Choose the direction separately.
              </p>
              {eventCase.accountRows.map((row) => (
                <label key={row.id} className="block space-y-1 font-medium">
                  {row.label} change amount
                  <Input
                    name={row.id}
                    inputMode="decimal"
                    disabled={isSaving || saveError || saved}
                    value={accountAmounts[eventCase.id]?.[row.id] ?? ""}
                    onChange={(event) =>
                      setAccountAmounts((current) => ({
                        ...current,
                        [eventCase.id]: { ...current[eventCase.id], [row.id]: event.target.value },
                      }))
                    }
                  />
                </label>
              ))}
            </div>
            <AccountingEquationLayout
              title="Ending accounting equation"
              facts={[
                { id: "assets", label: "Starting Assets", value: eventCase.startingTotals.assets },
                {
                  id: "liabilities",
                  label: "Starting Liabilities",
                  value: eventCase.startingTotals.liabilities,
                },
                { id: "equity", label: "Starting Equity", value: eventCase.startingTotals.equity },
              ]}
              terms={{
                assets: { id: "assets", label: "Ending Assets", editable: true },
                liabilities: { id: "liabilities", label: "Ending Liabilities", editable: true },
                equity: { id: "equity", label: "Ending Equity", editable: true },
              }}
              mode={mode}
              readOnly={isSaving || saveError || saved}
              values={totals[eventCase.id] ?? {}}
              onValueChange={(value) =>
                setTotals((current) => ({ ...current, [eventCase.id]: value }))
              }
            />
            <label className="block space-y-1 font-medium">
              Equation difference (Assets − Liabilities − Equity)
              <Input
                name="difference"
                inputMode="decimal"
                disabled={isSaving || saveError || saved}
                value={differences[eventCase.id] ?? ""}
                onChange={(event) =>
                  setDifferences((current) => ({ ...current, [eventCase.id]: event.target.value }))
                }
              />
            </label>
            {mode === "guided_practice" && eventCase.guidedHints && (
              <div className="space-y-2">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={
                    isSaving || saveError || saved || hintCount >= eventCase.guidedHints.length
                  }
                  onClick={() =>
                    setHintCounts((current) => ({ ...current, [eventCase.id]: hintCount + 1 }))
                  }
                >
                  Use hint
                </Button>
                {eventCase.guidedHints.slice(0, hintCount).map((hint) => (
                  <p key={hint}>{hint}</p>
                ))}
              </div>
            )}
          </fieldset>
        );
      })}
      <label className="block space-y-1 font-medium">
        Explanation
        <textarea
          aria-label="Explanation"
          className="min-h-24 w-full rounded-md border bg-background px-3 py-2"
          value={explanation}
          disabled={isSaving || saveError || saved}
          onChange={(event) => setExplanation(event.target.value)}
        />
      </label>
      {saveError && (
        <p role="alert" className="text-destructive">
          Your response could not be saved. Try again.
        </p>
      )}
      {issues.length > 0 && (
        <div role="alert" className="text-destructive">
          <p>Complete these fields. Use numbers such as 7,000 for amounts.</p>
          <ul>
            {issues.map((issue) => (
              <li key={issue}>{issue}</li>
            ))}
          </ul>
        </div>
      )}
      {saved ? (
        <Button
          ref={focusRetry}
          onClick={() => {
            setSaved(false);
            onRetry?.();
            form.current?.querySelector<HTMLElement>("h2")?.focus();
          }}
        >
          Try again
        </Button>
      ) : (
        <Button aria-disabled={isSaving} aria-busy={isSaving} onClick={() => void save()}>
          {saveError ? "Try again" : "Submit event analysis"}
        </Button>
      )}
    </div>
  );
}
