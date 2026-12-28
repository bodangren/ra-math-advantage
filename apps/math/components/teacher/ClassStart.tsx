"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ClassStart({
  classId,
  startUnit,
  units,
  unitLabel,
}: {
  classId: string;
  startUnit: number;
  units: number[];
  unitLabel: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState(startUnit);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; failed: boolean } | null>(null);

  async function save() {
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch("/api/teacher/class-start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ classId, startUnit: value }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok)
        throw Error(typeof result?.error === "string" ? result.error : "Could not save.");
      setMessage({ text: `The class starts at ${unitLabel} ${value}.`, failed: false });
      router.refresh();
    } catch (error) {
      setMessage({
        text: error instanceof Error ? error.message : "Could not save.",
        failed: true,
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
    >
      <label className="grid gap-1">
        <span className="font-semibold">First {unitLabel.toLowerCase()} for this class</span>
        <select
          className="min-h-11 rounded-md border bg-background px-3"
          value={value}
          disabled={busy}
          onChange={(event) => setValue(Number(event.target.value))}
        >
          {units.map((unit) => (
            <option key={unit} value={unit}>
              {unitLabel} {unit}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        className="min-h-11 rounded-md border px-4 py-2 text-sm font-semibold hover:bg-muted disabled:opacity-60"
        disabled={busy}
      >
        Save class start
      </button>
      {message && <p role={message.failed ? "alert" : "status"}>{message.text}</p>}
    </form>
  );
}
