"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function DailyPracticeLink() {
  const [summary, setSummary] = useState("Loading…");

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function loadCount() {
      try {
        const response = await fetch("/api/srs?summary=1", { cache: "no-store", signal });
        const count = response.ok ? (await response.json())?.dueCount : undefined;
        if (!Number.isSafeInteger(count) || count < 0) throw new Error("Invalid practice count.");
        if (!signal.aborted) setSummary(count === 1 ? "1 problem due" : count + " problems due");
      } catch {
        if (!signal.aborted) setSummary("Count unavailable");
      }
    }
    void loadCount();
    return () => controller.abort();
  }, []);

  return (
    <Button
      asChild
      variant="outline"
      className="h-auto min-h-11 max-w-full flex-wrap gap-y-0 whitespace-normal focus-visible:ring-2"
    >
      <Link href="/student/practice">
        Daily Practice
        <span aria-live="polite" className="text-muted-foreground">
          {summary}
        </span>
      </Link>
    </Button>
  );
}
