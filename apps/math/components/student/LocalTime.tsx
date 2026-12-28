"use client";
import { useFormReady } from "@math-platform/lesson-renderer/components";

/** Show UTC in the server page. Then show the time zone of the reader. */
export function LocalTime({ at }: { at: number }) {
  const ready = useFormReady();
  const iso = new Date(at).toISOString();
  return (
    <time dateTime={iso}>
      {ready
        ? new Date(at).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })
        : iso.slice(0, 16).replace("T", " ") + " UTC"}
    </time>
  );
}
