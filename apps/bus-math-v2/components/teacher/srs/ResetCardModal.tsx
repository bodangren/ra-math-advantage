"use client";

import { PracticeTopicDialog } from "./BumpPriorityModal";

interface ResetCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentId: string;
  studentName: string;
  families: readonly { problemFamilyId: string; displayName: string }[];
  onReset: (problemFamilyId: string) => Promise<void>;
}

export function ResetCardModal({
  isOpen,
  onClose,
  studentName,
  families,
  onReset,
}: ResetCardModalProps) {
  if (!isOpen) return null;
  return (
    <PracticeTopicDialog
      title="Restart this topic"
      description={
        "Start a new practice schedule for " +
        studentName +
        ". This replaces the current schedule for the selected topic. The first review is due now."
      }
      families={families}
      onConfirm={onReset}
      onClose={onClose}
    />
  );
}
