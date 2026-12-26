import Link from "next/link";

export function StudyHeader({
  title,
  description,
  unit,
}: {
  title: string;
  description: string;
  unit?: number;
}) {
  return (
    <header className="space-y-2">
      <Link
        className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4"
        href={unit ? `/student/study?unit=${unit}` : "/student/study"}
      >
        Back to Study Hub
      </Link>
      {unit !== undefined && <p className="text-sm font-medium">Unit {unit}</p>}
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-muted-foreground">{description}</p>
    </header>
  );
}
