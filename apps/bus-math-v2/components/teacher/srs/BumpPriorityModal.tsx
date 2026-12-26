"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { DAILY_PRACTICE_TOPICS } from "@/lib/srs/contract";

interface FamilyOption {
  problemFamilyId: string;
  displayName: string;
}

interface BumpPriorityModalProps {
  isOpen: boolean;
  onClose: () => void;
  families: readonly FamilyOption[];
  affectedStudentCount?: number;
  initialFamilyId?: string;
  onBump: (problemFamilyId: string) => Promise<void>;
}

export function PracticeTopicDialog({
  title,
  description,
  families,
  initialFamilyId = "",
  onConfirm,
  onClose,
}: {
  title: string;
  description: string;
  families: readonly FamilyOption[];
  initialFamilyId?: string;
  onConfirm: (id: string) => Promise<void>;
  onClose: () => void;
}) {
  const topics = DAILY_PRACTICE_TOPICS.filter((topic) =>
    families.some((f) => f.problemFamilyId === topic.problemFamilyId),
  );
  const [selected, setSelected] = useState(initialFamilyId);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const select = useRef<HTMLSelectElement>(null);
  const id = useId();
  useLayoutEffect(() => {
    const element = dialog.current!;
    const trigger = document.activeElement;
    element.showModal();
    select.current?.focus();
    return () => {
      element.close();
      if (trigger instanceof HTMLElement) trigger.focus();
    };
  }, []);

  const valid = topics.some((t) => t.problemFamilyId === selected);
  return (
    <dialog
      ref={dialog}
      aria-labelledby={id}
      aria-describedby={id + "-description"}
      onCancel={(event) => {
        event.preventDefault();
        if (!saving) onClose();
      }}
      className="m-auto w-full max-w-md rounded-lg bg-background p-5 text-foreground shadow-lg backdrop:bg-black/50"
    >
      <form
        className="space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          if (!valid || saving) return;
          setSaving(true);
          setFailed(false);
          try {
            await onConfirm(selected);
            onClose();
          } catch {
            setSaving(false);
            setFailed(true);
          }
        }}
      >
        <h2 id={id} className="text-lg font-semibold">
          {title}
        </h2>
        <p id={id + "-description"} className="break-words text-sm text-muted-foreground">
          {description}
        </p>
        <label className="block text-sm font-medium">
          Topic
          <select
            ref={select}
            value={selected}
            onChange={(e) => {
              setSelected(e.target.value);
              setFailed(false);
            }}
            disabled={saving}
            className="mt-1 min-h-11 w-full rounded-md border border-input bg-background px-3"
          >
            <option value="">Select a topic</option>
            {topics.map((t) => (
              <option key={t.problemFamilyId} value={t.problemFamilyId}>
                {t.displayName}
              </option>
            ))}
          </select>
        </label>
        {failed && (
          <p role="alert">
            Could not confirm the change. Check the class results before trying again.
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            disabled={saving}
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button type="submit" className="min-h-11" disabled={!valid || saving}>
            {saving ? "Saving…" : title}
          </Button>
        </div>
      </form>
    </dialog>
  );
}

export function BumpPriorityModal({
  isOpen,
  onClose,
  families,
  initialFamilyId,
  onBump,
}: BumpPriorityModalProps) {
  if (!isOpen) return null;
  return (
    <PracticeTopicDialog
      title="Make due now"
      description="Only students who already have this topic will receive a review now. Their previous results stay the same."
      families={families}
      initialFamilyId={initialFamilyId}
      onConfirm={onBump}
      onClose={onClose}
    />
  );
}
