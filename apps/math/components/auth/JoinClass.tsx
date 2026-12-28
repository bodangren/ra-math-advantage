"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** Lets a signed-in student join a class with the code from the teacher. */
export function JoinClass() {
  const [joined, setJoined] = useState<{ className: string; courseKey: string } | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const code = String(new FormData(form).get("code")).trim();
    setError("");
    setJoined(null);
    setPending(true);
    try {
      const response = await fetch("/api/users/join-class", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      if (response.status === 401) {
        setError("Sign in again to join a class.");
        return;
      }
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Could not join the class. Try again.");
        return;
      }
      setJoined(data);
      form.reset();
    } catch {
      setError("Could not join the class. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="space-y-2" aria-labelledby="join-class">
      <h2 id="join-class" className="text-xl font-semibold">
        Join a class
      </h2>
      <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
        <label className="min-w-0 flex-1 basis-48 font-medium">
          Class code
          <Input
            name="code"
            required
            maxLength={80}
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            aria-describedby="join-class-help"
            className="mt-1 min-h-11"
          />
        </label>
        <Button type="submit" disabled={pending} className="min-h-11">
          {pending ? "Joining…" : "Join class"}
        </Button>
      </form>
      <p id="join-class-help" className="text-sm">
        Get the code from your teacher. You keep your account and saved work.
      </p>
      <div role="status">
        {joined && (
          <p>
            You joined {joined.className}.{" "}
            <Link
              className="underline"
              href={`/student/dashboard?course=${encodeURIComponent(joined.courseKey)}`}
            >
              Open the course
            </Link>
          </p>
        )}
      </div>
      {error && (
        <p role="alert" className="font-semibold">
          {error}
        </p>
      )}
    </section>
  );
}
