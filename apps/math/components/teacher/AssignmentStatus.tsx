export interface AssignedWork {
  assignedLessons: number;
  completedAssignments: number;
}

export function unfinishedWork(work: AssignedWork) {
  const count = work.assignedLessons - work.completedAssignments;
  return count
    ? `${count} of ${work.assignedLessons} assigned lesson${work.assignedLessons === 1 ? "" : "s"} unfinished`
    : null;
}

export function AssignmentStatus({ work }: { work: AssignedWork }) {
  const unfinished = unfinishedWork(work);
  const complete = work.assignedLessons > 0 && !unfinished;
  return (
    <span
      className={`inline-block rounded-lg px-2 py-1 text-xs font-medium ${complete ? "bg-green-100 text-green-800" : "bg-muted text-muted-foreground"}`}
    >
      {unfinished ?? (complete ? "Assigned work complete" : "No assigned work")}
    </span>
  );
}
