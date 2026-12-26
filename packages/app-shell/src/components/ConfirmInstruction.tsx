"use client";

import { useEffect, useRef, useState } from "react";

type Status = "idle" | "saving" | "saved" | "rejected" | "unknown";

export function ConfirmInstruction({ status, savedFor }: { status: Status; savedFor?: string }) {
  if (status === "saved")
    return (
      <p role="status">
        <span>Saved</span>
        {savedFor && <> · {savedFor}</>}
      </p>
    );
  return (
    <>
      <button
        type="submit"
        disabled={status === "saving"}
        className="min-h-11 rounded-md border border-current px-4 py-2 font-semibold disabled:opacity-60"
      >
        {status === "saving" ? "Saving…" : "Confirm that you taught this"}
      </button>
      {status === "rejected" && <p role="alert">Not saved. Try again.</p>}
      {status === "unknown" && <p role="alert">Could not confirm the save. Try again.</p>}
    </>
  );
}

export function InstructionTime({ submittedAt }: { submittedAt: number }) {
  // Use the same time zone on the server and the first client render.
  const [local, setLocal] = useState(false);
  useEffect(() => setLocal(true), []);
  const date = new Date(submittedAt);
  if (!Number.isFinite(date.getTime())) return <>Submission date unavailable.</>;
  return (
    <time dateTime={date.toISOString()}>{local ? date.toLocaleString() : date.toUTCString()}</time>
  );
}

type Submission = { classId: string; studentId: string; submissionId: string };

export function useInstructionConfirmation(endpoint: string) {
  const [status, setStatus] = useState<Status>("idle");
  const [confirmed, setConfirmed] = useState<string[]>([]);
  const pending = useRef(false);
  const retry = useRef<{ body: string; key: string } | null>(null);

  async function confirm({ classId, studentId, submissionId }: Submission) {
    if (pending.current || confirmed.includes(submissionId)) return false;
    const body = JSON.stringify({ classId, studentId, submissionId });
    pending.current = true;
    setStatus("saving");
    try {
      if (retry.current?.body !== body) retry.current = { body, key: crypto.randomUUID() };
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json", "Idempotency-Key": retry.current.key },
        body,
      });
      if (!response.ok) {
        setStatus(response.status >= 400 && response.status < 500 ? "rejected" : "unknown");
        return false;
      }
      const receipt = await response.json();
      if (
        typeof receipt?.evidenceId !== "string" ||
        !receipt.evidenceId.trim() ||
        typeof receipt.replay !== "boolean"
      ) {
        setStatus("unknown");
        return false;
      }
      retry.current = null;
      setConfirmed((ids) => [...ids, submissionId]);
      setStatus("saved");
      return true;
    } catch {
      setStatus("unknown");
      return false;
    } finally {
      pending.current = false;
    }
  }
  return { status, confirmed, confirm, clear: () => setStatus("idle") };
}
