export function PracticeHeading({ task, mode }: { task: string; mode: string }) {
  const label =
    mode === "worked_example"
      ? "Worked example"
      : mode === "guided_practice"
        ? "Guided practice"
        : "On your own";
  return (
    <h3 className="text-lg font-semibold">
      {task} · {label}
    </h3>
  );
}
