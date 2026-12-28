"use client";

import { useState } from "react";
import { FieldVerdict } from "./FieldVerdict";

import {
  calculatePopulationStatistics,
  readPopulationList,
  type PopulationStatisticsList,
} from "@/lib/activities/population-statistics";

const numberFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 4 });

function StatisticsList({
  id,
  label,
  value,
  canEdit,
  restored,
  correct,
  onChange,
  onCalculate,
}: {
  id: string;
  label: string;
  value: string;
  canEdit: boolean;
  restored: boolean;
  correct?: boolean;
  onChange: (value: string) => void;
  onCalculate: (ready: boolean) => void;
}) {
  const [ran, setRan] = useState(false);
  const values = readPopulationList(value);
  const result = values && (restored || ran) ? calculatePopulationStatistics(values) : undefined;

  return (
    <div className="min-w-0 space-y-2 rounded-md border p-3">
      <label htmlFor={id} className="block text-sm font-semibold">
        {label}
      </label>
      <textarea
        id={id}
        aria-describedby={correct === undefined ? undefined : id + "-grade"}
        className="w-full rounded-md border bg-background p-2 text-sm"
        rows={3}
        maxLength={800}
        disabled={!canEdit}
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
          if (ran) {
            setRan(false);
            onCalculate(false);
          }
        }}
      />
      <FieldVerdict id={id + "-grade"} correct={correct} />
      <button
        type="button"
        className="min-h-11 rounded-md border px-3 py-2 text-sm disabled:opacity-50"
        aria-label={`Run 1-Var Stats for ${label}`}
        disabled={!canEdit || !values}
        onClick={() => {
          setRan(true);
          onCalculate(true);
        }}
      >
        Run 1-Var Stats
      </button>
      {result && (
        <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-sm" role="status">
          <dt>Number of values, n</dt>
          <dd>{result.size}</dd>
          <dt>Mean, x̄</dt>
          <dd>{numberFormat.format(result.mean)}</dd>
          <dt>Population standard deviation, σ</dt>
          <dd>{numberFormat.format(result.deviation)}</dd>
        </dl>
      )}
    </div>
  );
}

export function PopulationStatisticsTool({
  idPrefix,
  lists,
  answers,
  canEdit,
  restored,
  grades,
  onChange,
  onCalculate,
}: {
  idPrefix: string;
  lists: PopulationStatisticsList[];
  answers: Record<string, string>;
  canEdit: boolean;
  restored: boolean;
  grades: Map<string, boolean | undefined>;
  onChange: (id: string, value: string) => void;
  onCalculate: (id: string, ready: boolean) => void;
}) {
  return (
    <section
      aria-label="Population statistics calculator"
      className="space-y-3 rounded-lg border p-3"
    >
      <p className="text-sm">
        Enter the data from each list. Use commas, spaces, or new lines between values.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {lists.map(({ id, label }) => (
          <div key={id} className="min-w-0">
            <StatisticsList
              id={idPrefix + "-" + id}
              label={label}
              value={answers[id] ?? ""}
              canEdit={canEdit}
              restored={restored}
              correct={grades.get(id)}
              onChange={(value) => onChange(id, value)}
              onCalculate={(ready) => onCalculate(id, ready)}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
