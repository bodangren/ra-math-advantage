"use client";

import { useContext, useId, useState } from "react";
import { PaperExport } from "./PaperReview";
import { useFormReady } from "./useFormReady";

export function EvidenceRows({
  label,
  value,
  rows,
  className,
  copy = false,
}: {
  label: string;
  value: string;
  rows: number;
  className: string;
  copy?: boolean;
}) {
  const hint = useId();
  const ready = useFormReady();
  const [paper = "ready"] = useContext(PaperExport) ?? [];
  const [alias, setAlias] = useState("");
  const [result, setResult] = useState<{ text: string; message: string } | null>(null);
  const invalid = alias !== "" && !/^[A-Za-z0-9_-]+$/.test(alias);
  const text =
    !ready || invalid || paper !== "ready"
      ? ""
      : alias
        ? value
            .split("\n")
            .map((line) => "@" + alias + "\t" + line)
            .join("\n")
        : value;

  async function copyEvidence() {
    if (!text) return;
    let message = "Evidence text copied.";
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      message = "Select and copy the evidence text below.";
    }
    setResult({ text, message });
  }
  return (
    <div className="min-w-0 space-y-2">
      <label className="block">
        Temporary review key (optional)
        <input
          className="mt-1 block w-full rounded-md border p-2"
          type="text"
          disabled={!ready}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-describedby={hint}
          aria-invalid={invalid}
          value={alias}
          onChange={(event) => {
            setAlias(event.target.value);
            setResult(null);
          }}
        />
      </label>
      <p className="text-sm" id={hint}>
        Check the student against the school records. Use the same temporary key for this student in
        each course. Omit names and school identifiers.
      </p>
      {invalid && <p role="alert">Use only letters A to Z, numbers, underscores or hyphens.</p>}
      {paper !== "ready" && (
        <p role="status">
          {paper === "saving"
            ? "Wait for the paper result to save."
            : "Reload the saved answers before you export."}
        </p>
      )}
      {copy && (
        <>
          <button
            type="button"
            className="rounded-md border border-border px-3 py-1.5 text-sm font-medium"
            disabled={!text}
            onClick={copyEvidence}
          >
            Copy evidence text
          </button>
          <p aria-live="polite" className="text-sm">
            {result?.text === text ? result.message : ""}
          </p>
        </>
      )}
      <label className="block">
        {label}
        <textarea
          className={className}
          rows={rows}
          readOnly
          spellCheck={false}
          autoComplete="off"
          value={text}
          onFocus={(event) => event.currentTarget.select()}
        />
      </label>
    </div>
  );
}
