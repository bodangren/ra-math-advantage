import { dashboardChecks, practiceReturn } from "@/lib/precalc/practice/dashboard-checks";
import { lessonChecks } from "@/lib/precalc/lesson-checks";

type Props = {
  exerciseId?: string;
  targetNodeId?: string;
  earlierCheckRows?: readonly number[];
  topic: "1.1" | "1.2" | "1.3" | "1.4" | "1.5" | "1.6";
  index: number;
  blocked: boolean;
  savedScore: { score: number; maxScore: number } | null;
};

export function OptionalPracticeLink({
  topic,
  index,
  blocked,
  savedScore,
  exerciseId,
  targetNodeId,
  earlierCheckRows,
}: Props) {
  if (!blocked && !(savedScore && savedScore.score < savedScore.maxScore)) return null;

  const route = targetNodeId ? dashboardChecks.find(([id]) => id === targetNodeId) : undefined;
  const check = route?.[4];
  const source =
    practiceReturn(topic, exerciseId)?.index === index ? `?exercise=${exerciseId}` : "";
  return (
    <>
      <p className="mt-4">
        <a
          className="underline"
          href={`/student/precalc/lesson/${topic}${source}#optional-practice-${index + 1}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Optional practice in Topic {topic} · {lessonChecks[topic][index].title} (opens in a new
          tab)
        </a>
      </p>
      {route && check && earlierCheckRows?.includes(check.row) && (
        <p className="mt-2">
          <a
            className="underline"
            href={`/student/precalc/lesson/${route[2]}/checks/${check.row}${source}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Independent check · {check.title} (opens in a new tab)
          </a>{" "}
          Your teacher can see this result. It is evidence for your objectives. Return to this tab
          to try the original skill again.
        </p>
      )}
    </>
  );
}
