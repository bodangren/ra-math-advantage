"use client";

import { outcomeText } from "@/lib/practice/outcome";
import { useState, type FormEvent } from "react";
import { formatSchoolTime } from "@math-platform/app-shell/components";
import type { StudentCompetencyDetail } from "@math-platform/teacher-reporting-core";
import { Button } from "@/components/ui/button";

type Rating = { standardId: string; rating: number; updatedAt: number };

export function PrecalcRating({
  studentId,
  classId,
  standards,
  ratings,
}: {
  studentId: string;
  classId?: string;
  standards: StudentCompetencyDetail["competencies"];
  ratings: Rating[];
}) {
  const [saved, setSaved] = useState(ratings);
  const [standardId, setStandardId] = useState("");
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const standard = standards.find((s) => s.standardId === standardId);
  const current = saved.find((s) => s.standardId === standardId);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!standard || pending) return;
    const value = new FormData(event.currentTarget).get("rating");
    if (!value) return;
    const rating = Number(value);
    setPending(true);
    setFailed(false);
    try {
      const response = await fetch("/api/precalc/teacher/course", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "recordCompetency",
          studentId,
          classId,
          standardId,
          rating,
        }),
      });
      if (!response.ok) throw new Error();
      const { updatedAt } = await response.json();
      if (!Number.isFinite(updatedAt)) throw new Error();
      setSaved((rows) => [
        ...rows.filter((row) => row.standardId !== standardId),
        { standardId, rating, updatedAt },
      ]);
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }
  return (
    <form onSubmit={save} className="space-y-3 rounded-xl border p-4" aria-label="AP rubric">
      <h2 className="font-display text-xl font-semibold">AP rubric</h2>
      <p>
        Your rating replaces your previous rating for this standard. It does not change student
        evidence or mastery.
      </p>
      <fieldset disabled={pending} className="flex flex-wrap items-end gap-3">
        <label className="grid gap-1">
          AP standard
          <select
            className="min-h-11 rounded-md border bg-card p-2"
            required
            value={standardId}
            onChange={(e) => {
              setStandardId(e.target.value);
              setFailed(false);
            }}
          >
            <option value="" disabled>
              Select a standard
            </option>
            {standards.map((row) => {
              const entry = saved.find((s) => s.standardId === row.standardId);
              return (
                <option key={row.standardId} value={row.standardId}>
                  {row.standardCode}
                  {entry ? " · " + outcomeText(entry.rating, 4) : ""}
                </option>
              );
            })}
          </select>
        </label>
        <label className="grid gap-1">
          Teacher rating
          <select
            name="rating"
            key={standardId}
            required
            // Show an earlier rating of 1 or 3 as "Partly correct".
            defaultValue={
              current ? (current.rating > 0 && current.rating < 4 ? 2 : current.rating) : ""
            }
            disabled={!standard}
            className="min-h-11 rounded-md border bg-card p-2"
          >
            <option value="" disabled>
              Select a result
            </option>
            {[4, 2, 0].map((r) => (
              <option key={r} value={r}>
                {outcomeText(r, 4)}
              </option>
            ))}
          </select>
        </label>
        <Button type="submit" disabled={!standard}>
          {pending ? "Saving…" : "Save rating"}
        </Button>
      </fieldset>
      {standard && <p>{standard.standardDescription}</p>}
      <p role="status">
        {standard &&
          (current
            ? `Saved · ${outcomeText(current.rating, 4)} · ${formatSchoolTime(current.updatedAt)}`
            : "No rating yet.")}
      </p>
      {failed && (
        <p role="alert">Could not save the rating. Check the class, student and standard.</p>
      )}
    </form>
  );
}
