"use client";

import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { paperOutcomes, type PaperResult } from "./paper-result";

type ExportState = "ready" | "saving" | "reload";
export const PaperExport = createContext<[ExportState, (state: ExportState) => void] | null>(null);

// A save can reach the server even if the response never reaches the teacher.
export function PaperReviewPage({ children }: { children: ReactNode }) {
  const state = useState<ExportState>("ready");
  return <PaperExport.Provider value={state}>{children}</PaperExport.Provider>;
}

export function PaperReview({
  classId,
  submissionId,
  paper,
}: {
  classId: string;
  submissionId: string;
  paper?: PaperResult;
}) {
  const [choice, setChoice] = useState("");
  const [status, setStatus] = useState<"ready" | "saving" | "error" | "stale">("ready");
  const [exportState, setExportState] = useContext(PaperExport) ?? [];
  const busy = useRef(false);
  const locked = exportState === "saving" || status === "saving" || status === "stale";
  const selected = choice && choice !== paper?.outcome;
  async function save() {
    if (!selected || locked || busy.current) return;
    busy.current = true;
    setStatus("saving");
    setExportState?.("saving");
    try {
      const signal = AbortSignal.timeout(30_000);
      const response = await fetch("/api/teacher/checkpoint-paper", {
        method: "POST",
        signal,
        redirect: "error",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classId,
          submissionId,
          outcome: choice,
          expectedAt: paper?.reviewedAt ?? null,
        }),
      });
      signal.throwIfAborted();
      if (response.status === 204) {
        // Refresh the visible result and export together.
        location.reload();
        return;
      }
      setStatus(response.status === 409 ? "stale" : "error");
    } catch {
      setStatus("error");
    } finally {
      setExportState?.("reload");
      busy.current = false;
    }
  }
  return (
    <div className="mt-3 space-y-1 border-t pt-3 text-sm print:hidden">
      {paper && (
        <p className="font-medium">
          {status === "ready" ? "Paper result" : "Previous paper result"} ·{" "}
          {paperOutcomes[paper.outcome]} · Recorded{" "}
          {new Date(paper.reviewedAt).toISOString().replace("T", " ").slice(0, 16)} UTC
        </p>
      )}
      <details>
        <summary className="cursor-pointer py-2 font-semibold">Independent paper result</summary>
        <p>
          Use a new problem for this attempt. Check the method. Record any help the student used.
        </p>
        <label className="my-2 block font-medium">
          Result for this attempt
          <select
            className="mt-1 block min-h-11 w-full rounded-md border bg-background p-2"
            disabled={locked}
            autoComplete="off"
            value={choice}
            onChange={(e) => setChoice(e.target.value)}
          >
            <option value="">Select a result</option>
            {Object.entries(paperOutcomes).map(([value, label]) =>
              value === "withdrawn" && (!paper || paper.outcome === "withdrawn") ? null : (
                <option key={value} value={value}>
                  {value === "withdrawn" ? "Withdraw the saved result" : label}
                </option>
              ),
            )}
          </select>
        </label>
        <p>
          Saving replaces the paper result for this attempt and reloads the page. It does not change
          grades or mastery.
        </p>
        <button
          type="button"
          className="mt-2 min-h-11 rounded-md border px-3 py-2 font-semibold disabled:opacity-60"
          disabled={!selected || locked}
          onClick={save}
        >
          {status === "saving" ? "Saving…" : "Save paper result"}
        </button>
        {(status === "stale" || status === "error") && (
          <>
            <p role="alert">
              {status === "stale"
                ? "Check your access and reload the saved answers before you try again."
                : "We could not confirm the result. Try again or reload to check the saved result."}
            </p>
            <button type="button" className="min-h-11 underline" onClick={() => location.reload()}>
              Reload saved answers
            </button>
          </>
        )}
      </details>
    </div>
  );
}
