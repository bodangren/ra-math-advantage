"use client";

import { useActionState, useRef } from "react";

interface LessonAssignmentToggleProps {
  classId: string;
  lessonId: string;
  isAssigned: boolean;
  titleId?: string;
  action: (previous: string | null, formData: FormData) => Promise<string | null>;
}

export function LessonAssignmentToggle({
  classId,
  lessonId,
  isAssigned,
  titleId,
  action,
}: LessonAssignmentToggleProps) {
  const [error, submit, pending] = useActionState(action, null);
  return (
    <form
      action={submit}
      onSubmit={(event) => pending && event.preventDefault()}
      className="flex flex-wrap items-center justify-end gap-2"
    >
      <input type="hidden" name="classId" value={classId} />
      <input type="hidden" name="lessonId" value={lessonId} />
      <input type="hidden" name="isAssigned" value={String(isAssigned)} />
      {isAssigned && <span className="text-sm font-semibold text-primary">Assigned</span>}
      <button
        type="submit"
        aria-disabled={pending}
        aria-describedby={titleId}
        data-testid="teacher-assign-toggle"
        className={`px-3 py-2 rounded-md border text-sm font-medium transition-colors aria-disabled:opacity-60 ${
          isAssigned
            ? "border-border text-foreground hover:bg-muted"
            : "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
        }`}
      >
        {pending ? "Saving…" : isAssigned ? "Unassign" : "Assign"}
      </button>
      {error && (
        <p role="alert" className="basis-full text-sm text-destructive">
          {error}
        </p>
      )}
    </form>
  );
}

export function ModuleAssignment({
  classId,
  unitNumber,
  label,
  remaining,
  action,
}: {
  classId: string;
  unitNumber: number;
  label: string;
  remaining: number;
  action: LessonAssignmentToggleProps["action"];
}) {
  const [error, submit, pending] = useActionState(action, null);
  const submitted = useRef(false);
  if (!remaining)
    return (
      <p
        tabIndex={-1}
        // The button disappears after the last assignment. Keep the keyboard position here.
        ref={(status) => {
          if (submitted.current && document.activeElement === document.body) status?.focus();
          submitted.current = false;
        }}
        className="text-sm font-semibold text-primary"
      >
        All lessons assigned
      </p>
    );
  return (
    <form
      action={submit}
      onSubmit={(event) => {
        if (pending) event.preventDefault();
        else submitted.current = true;
      }}
    >
      <input type="hidden" name="classId" value={classId} />
      <input type="hidden" name="unitNumber" value={unitNumber} />
      <button
        type="submit"
        aria-disabled={pending}
        className="min-h-11 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground aria-disabled:opacity-60"
      >
        {pending ? "Saving…" : `Assign ${label}`}
      </button>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </form>
  );
}
