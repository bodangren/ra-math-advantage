"use client";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useFormReady } from "@/components/student/AnswerFields";

const DraftOwner = createContext("");

/** Identifies the signed-in student, so a draft never opens for another student. */
export function LessonDraftOwner({
  learnerId,
  children,
}: {
  learnerId: string;
  children: ReactNode;
}) {
  useEffect(() => {
    // Client navigation skips beforeunload. Ask once for all responses on this page.
    const leave = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      const link = event.target instanceof Element && event.target.closest("a[href]");
      if (
        !(link instanceof HTMLAnchorElement) ||
        (link.target && link.target !== "_self") ||
        link.hasAttribute("download") ||
        link.origin !== window.location.origin ||
        (link.pathname === window.location.pathname && link.search === window.location.search) ||
        !document.querySelector("textarea[data-unsaved-response]")
      )
        return;
      if (!window.confirm("Leave this lesson? You will lose your unsaved work.")) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    document.addEventListener("click", leave, true);
    return () => document.removeEventListener("click", leave, true);
  }, []);
  return <DraftOwner.Provider value={learnerId}>{children}</DraftOwner.Provider>;
}

type Attempt = { body: string; key: string };

type Draft = { response: string; attempt?: Attempt };

function readDraft(draftKey: string): Draft | undefined {
  try {
    const draft = JSON.parse(localStorage.getItem(draftKey) ?? "null");
    return typeof draft?.response === "string" ? draft : undefined;
  } catch {
    // The student can still write and submit without device storage.
    return undefined;
  }
}

export function LessonResponse({ phaseId }: { phaseId: string }) {
  const ready = useFormReady();
  const owner = useContext(DraftOwner);
  const draftKey = owner && `precalc-draft:${owner}:${phaseId}`;
  return (
    <ResponseForm
      // The server cannot read the draft. Start again when the browser is ready.
      key={ready ? draftKey : "loading"}
      phaseId={phaseId}
      learnerId={owner}
      ready={ready}
      draftKey={draftKey}
      draft={ready && draftKey ? readDraft(draftKey) : undefined}
    />
  );
}

function ResponseForm({
  phaseId,
  learnerId,
  ready,
  draftKey,
  draft,
}: {
  phaseId: string;
  learnerId: string;
  ready: boolean;
  draftKey: string;
  draft?: Draft;
}) {
  const [response, setResponse] = useState(draft?.response ?? "");
  const [stored, setStored] = useState(Boolean(draft));
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const attempt = useRef<Attempt | null>(draft?.attempt ?? null);

  useEffect(() => {
    if (!response || stored) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [response, stored]);

  /** The submission key stays with the draft, so a retry after a reload is not a second submission. */
  function keepDraft(text: string) {
    try {
      if (!draftKey) return;
      if (text)
        localStorage.setItem(
          draftKey,
          JSON.stringify({ response: text, attempt: attempt.current ?? undefined }),
        );
      else localStorage.removeItem(draftKey);
      setStored(true);
    } catch {
      setStored(false);
    }
  }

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
            keepDraft(response);
          }
          const result = await fetch("/api/precalc/course/response", {
            method: "POST",
            signal: AbortSignal.timeout(30_000),
            headers: {
              "Content-Type": "application/json",
              "Idempotency-Key": attempt.current.key,
              "x-lesson-user": learnerId,
            },
            body,
          });
          if (result.status === 401) {
            setStatus(
              "Your response was not saved. Sign in with the same account in a new tab. Then try again here.",
            );
            return;
          }
          if (result.status === 403) {
            setStatus(
              "Your response was not saved. You need active AP Precalculus enrollment. Sign in with the same account in a new tab. If you still cannot submit, ask your teacher for help.",
            );
            return;
          }
          if (result.status === 409) {
            if ((await result.json()).error === "idempotency_conflict") {
              attempt.current = null;
              keepDraft(response);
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
          keepDraft("");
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
        data-unsaved-response={response && !stored ? "" : undefined}
        className="input-field min-h-32"
        required
        readOnly={!ready || saving}
        maxLength={10000}
        value={response}
        onChange={(event) => {
          setResponse(event.target.value);
          keepDraft(event.target.value);
          setStatus("");
        }}
      />
      {response && (
        <p className="text-sm text-muted-foreground">
          {stored
            ? "Draft saved on this device. Your teacher cannot see it until you submit it."
            : "This device cannot keep a draft. Submit your work before you leave this page."}
        </p>
      )}
      <button type="submit" className="btn-primary aria-disabled:opacity-60" aria-disabled={saving}>
        {saving ? "Saving..." : "Submit response"}
      </button>
      <p role="status">{status}</p>
    </form>
  );
}
