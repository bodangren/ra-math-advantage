"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";

interface ClassInfo {
  classId: string;
  className: string;
}

interface ClassSelectorProps {
  classes: ClassInfo[];
  selectedClassId: string | null;
  children?: React.ReactNode;
}

export function ClassSelector({ classes, selectedClassId, children }: ClassSelectorProps) {
  const router = useRouter();
  const path = usePathname();
  const searchParams = useSearchParams();
  const [choice, setChoice] = useState(selectedClassId ?? "");
  const [pending, startTransition] = useTransition();
  const loaded = classes.find((cls) => cls.classId === selectedClassId);
  const changed = choice !== (selectedClassId ?? "");

  function showClass(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!choice || !changed || pending) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("classId", choice);
    startTransition(() => router.push(`${path}?${params.toString()}`));
  }

  return (
    <>
      <form
        onSubmit={showClass}
        className="flex flex-wrap items-center gap-2"
        data-testid="teacher-class-selector"
      >
        <label htmlFor="class-select" className="text-sm font-medium text-foreground">
          Select Class
        </label>
        <select
          id="class-select"
          className="min-h-11 min-w-0 w-full max-w-xs rounded-md border border-border px-3 py-2 text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          name="classId"
          required
          disabled={pending}
          value={choice}
          onChange={(event) => setChoice(event.target.value)}
        >
          {selectedClassId === null && (
            <option value="" disabled>
              Select a class
            </option>
          )}
          {classes.map((cls) => (
            <option
              key={cls.classId}
              value={cls.classId}
              data-testid={`teacher-class-option-${cls.classId}`}
            >
              {cls.className}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={pending}
          className="min-h-11 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Show class
        </button>
      </form>
      {pending || changed ? (
        <p role="status">{pending ? "Loading class…" : "Select Show class to load this class."}</p>
      ) : (
        <>
          {loaded && (
            <p className="break-words font-semibold">Current class · {loaded.className}</p>
          )}
          {children}
        </>
      )}
    </>
  );
}
