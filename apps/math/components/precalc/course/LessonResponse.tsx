"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
export function LessonResponse({ phaseId }: { phaseId: string }) {
  const [response, setResponse] = useState("");
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const attempt = useRef<{ body: string; key: string } | null>(null);
  return (
    <form
      className="mt-6 grid gap-3"
      onSubmit={async (event) => {
        event.preventDefault();
        if (saving) return;
        setSaving(true);
        setStatus("");
        try {
          const body = JSON.stringify({ phaseId, response: response.trim() });
          if (attempt.current?.body !== body) {
            const key =
              crypto.randomUUID?.() ??
              `precalc-written-${Date.now()}-${Math.random().toString(36).slice(2)}`;
            attempt.current = { body, key };
          }
          const result = await fetch("/api/precalc/course/response", {
            method: "POST",
            signal: AbortSignal.timeout(30_000),
            headers: { "Content-Type": "application/json", "Idempotency-Key": attempt.current.key },
            body,
          });
          if (result.status === 409) {
            if ((await result.json()).error === "idempotency_conflict") {
              attempt.current = null;
              setStatus(
                "This attempt already contains different work. Check your submitted work before you try again.",
              );
            } else {
              setStatus(
                "This lesson version is no longer available. Copy your work. Reopen the lesson and check the question.",
              );
            }
            return;
          }
          const receipt = result.ok ? await result.json() : null;
          if (typeof receipt?.id !== "string" || !receipt.id.trim())
            throw new Error("Missing receipt");
          attempt.current = null;
          setResponse("");
          setStatus("Response saved for teacher review.");
          router.refresh();
        } catch {
          setStatus("The app could not confirm your submission. Try again.");
        } finally {
          setSaving(false);
        }
      }}
    >
      <label htmlFor={`response-${phaseId}`}>Your work and explanation</label>
      <textarea
        id={`response-${phaseId}`}
        className="input-field min-h-32"
        required
        readOnly={saving}
        maxLength={10000}
        value={response}
        onChange={(event) => {
          setResponse(event.target.value);
          setStatus("");
        }}
      />
      <button type="submit" className="btn-primary" disabled={saving}>
        {saving ? "Saving..." : "Submit response"}
      </button>
      <p role="status">{status}</p>
    </form>
  );
}
