import { CircleCheck, CircleX } from "lucide-react";

export function FieldVerdict({
  id,
  correct,
  advice,
}: {
  id: string;
  correct?: boolean;
  advice?: string;
}) {
  if (correct === undefined) return null;
  const Icon = correct ? CircleCheck : CircleX;
  const colors = correct
    ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
    : "bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-200";
  return (
    <span
      id={id}
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-semibold ${colors}`}
    >
      <Icon className="size-5 shrink-0" aria-hidden="true" />
      {correct ? "Correct" : advice || "Not correct"}
    </span>
  );
}
