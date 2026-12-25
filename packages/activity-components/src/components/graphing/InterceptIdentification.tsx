"use client";

import React, { useState } from "react";
import { GraphingCanvas } from "./GraphingCanvas";

export interface InterceptData {
  type: "intercept" | "no_intercepts";
  data: { x: number; y: number } | null;
  timestamp: number;
}

export interface InterceptIdentificationProps {
  functionExpression: string;
  domain?: [number, number];
  range?: [number, number];
  onChange: (intercepts: InterceptData[]) => void;
  readonly?: boolean;
  showSolution?: boolean;
  onAnnounce?: (message: string) => void;
}

/** Collect values without checking them or snapping to the solution before submission. */
export function InterceptIdentification({
  functionExpression,
  onChange,
  domain = [-10, 10],
  range = [-10, 10],
  readonly = false,
  showSolution = false,
  onAnnounce,
}: InterceptIdentificationProps) {
  const [entries, setEntries] = useState(["", ""]);
  const [roots, setRoots] = useState<number[]>([]);
  const [none, setNone] = useState(false);
  const [error, setError] = useState("");
  function update(values: number[], noRoots = false) {
    if (readonly) return;
    if (values.length > 2) {
      setError("Clear your answer before you add other values.");
      return;
    }
    setError("");
    setRoots(values);
    setNone(noRoots);
    setEntries(["", ""]);
    const timestamp = Date.now();
    onChange(
      noRoots
        ? [{ type: "no_intercepts", data: null, timestamp }]
        : values.map((x) => ({ type: "intercept", data: { x, y: 0 }, timestamp })),
    );
  }
  function add(values: number[]) {
    if (!values.length || !values.every(Number.isFinite)) {
      setError("Enter an x-intercept.");
      return;
    }
    update([...new Set([...roots, ...values])]);
  }
  const addEntries = () => add(entries.filter((value) => value.trim() !== "").map(Number));
  return (
    <div className="space-y-3">
      <p>Enter each x-intercept or select it on the x-axis. Use one box for a single intercept.</p>
      <div className="flex flex-wrap items-end gap-2">
        {entries.map((value, index) => (
          <label key={index} className="min-w-0 text-sm">
            x-intercept {index + 1}
            <input
              className="block min-h-11 w-32 max-w-full rounded border border-border bg-background px-2"
              type="number"
              step="any"
              disabled={readonly}
              value={value}
              onChange={(event) =>
                setEntries(entries.map((entry, i) => (i === index ? event.target.value : entry)))
              }
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addEntries();
                }
              }}
            />
          </label>
        ))}
        <button
          type="button"
          disabled={readonly}
          className="min-h-11 rounded bg-primary px-4 text-primary-foreground"
          onClick={addEntries}
        >
          Add
        </button>
        <button
          type="button"
          disabled={readonly}
          aria-pressed={none}
          className="min-h-11 rounded border border-border px-3 aria-pressed:bg-secondary"
          onClick={() => update([], true)}
        >
          No Real Solutions
        </button>
        <button
          type="button"
          disabled={readonly}
          className="min-h-11 px-2 underline"
          onClick={() => update([])}
        >
          Clear answer
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      <p aria-live="polite">
        {none
          ? "You selected no real solutions."
          : roots.length
            ? "Selected x-intercepts: " + roots.join(", ")
            : "No answer selected."}
      </p>
      <GraphingCanvas
        domain={domain}
        range={range}
        unitGrid
        readonly={readonly}
        onAnnounce={onAnnounce}
        functions={showSolution ? [{ expression: functionExpression }] : []}
        points={roots.map((x) => ({ x, y: 0, label: x.toFixed(1) + ", 0.0", type: "intercept" }))}
        onPointAdd={({ x, y }) => {
          if (Math.abs(y) > (range[1] - range[0]) * 0.04) {
            setError("Select a point on the x-axis.");
            return;
          }
          add([Number(x.toFixed(1))]);
        }}
        onPointRemove={(label) => update(roots.filter((x) => x.toFixed(1) + ", 0.0" !== label))}
      />
    </div>
  );
}
