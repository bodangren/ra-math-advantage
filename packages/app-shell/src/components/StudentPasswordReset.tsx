"use client";
import { useEffect, useRef, useState } from "react";

type Props = { studentId: string; username: string; classId?: string };

export function StudentPasswordReset(props: Props) {
  return (
    <ResetControl
      key={JSON.stringify([props.studentId, props.classId, props.username])}
      {...props}
    />
  );
}

function ResetControl({ studentId, username, classId }: Props) {
  const [state, setState] = useState<"idle" | "confirm" | "saving" | "error">("idle");
  const [password, setPassword] = useState("");
  const control = useRef<HTMLButtonElement>(null);
  const started = useRef(false);
  useEffect(() => {
    if (started.current && state !== "saving") control.current?.focus();
  }, [state, password]);

  async function reset() {
    if (state !== "confirm") return;
    setState("saving");
    try {
      const response = await fetch("/api/teacher/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId, classId }),
        cache: "no-store",
      });
      if (response.ok) {
        const body = await response.json();
        if (typeof body.password === "string" && body.password) {
          setPassword(body.password);
          setState("idle");
          return;
        }
      }
    } catch {
      // A lost response does not prove that the password stayed unchanged.
    }
    setState("error");
  }
  const button =
    "min-h-11 rounded-md border px-3 py-2 text-sm font-semibold underline underline-offset-4";
  if (password)
    return (
      <div className="my-2 space-y-2 break-words rounded-md border p-3">
        <p role="status">
          Password reset for {username}. Give this password privately to the student. You can see it
          only once.
        </p>
        <code className="block select-all break-all">{password}</code>
        <button ref={control} type="button" className={button} onClick={() => setPassword("")}>
          Hide password
        </button>
      </div>
    );
  if (state === "confirm" || state === "saving")
    return (
      <div className="my-2 space-y-2 break-words rounded-md border p-3">
        <p>
          Reset the password for <strong>{username}</strong>? The old password will stop working.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            ref={control}
            type="button"
            className={button}
            disabled={state === "saving"}
            onClick={() => setState("idle")}
          >
            Cancel
          </button>
          <button type="button" className={button} disabled={state === "saving"} onClick={reset}>
            {state === "saving" ? "Saving…" : "Confirm reset"}
          </button>
        </div>
      </div>
    );
  return (
    <div className="my-2">
      {state === "error" && (
        <p role="alert">
          Could not confirm the reset. Check the class and the student account before you try again.
        </p>
      )}
      <button
        ref={control}
        type="button"
        className={button}
        aria-label={"Reset password for " + username}
        onClick={() => {
          started.current = true;
          setState("confirm");
        }}
      >
        Reset password
      </button>
    </div>
  );
}
