"use client";

import { useActionState } from "react";

interface LessonAssignmentToggleProps {
  classId: string;
  lessonId: string;
  isAssigned: boolean;
  action: (previous: string | null, formData: FormData) => Promise<string | null>;
}

export function LessonAssignmentToggle({
  classId,
  lessonId,
  isAssigned,
  action,
}: LessonAssignmentToggleProps) {
  const [error, submit, pending] = useActionState(action, null);
  return (
    <form action={submit} className="flex flex-wrap items-center justify-end gap-2">
      <input type="hidden" name="classId" value={classId} />
      <input type="hidden" name="lessonId" value={lessonId} />
      <input type="hidden" name="isAssigned" value={String(isAssigned)} />
      {isAssigned && <span className="text-sm font-semibold text-primary">Assigned</span>}
      <button
        type="submit"
        disabled={pending}
        data-testid="teacher-assign-toggle"
        className={`px-3 py-2 rounded-md border text-sm font-medium transition-colors disabled:opacity-60 ${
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
