import { lessonChecks } from "@/lib/lesson-checks";

type Props = {
  topic: "1.1" | "1.2" | "1.3" | "1.4" | "1.5" | "1.6";
  index: number;
  blocked: boolean;
  savedScore: { score: number; maxScore: number } | null;
};

export function OptionalPracticeLink({ topic, index, blocked, savedScore }: Props) {
  if (!blocked && !(savedScore && savedScore.score < savedScore.maxScore)) return null;

  return (
    <p className="mt-4">
      <a
        className="underline"
        href={`/student/lessons/${topic}#optional-practice-${index + 1}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        Optional practice in Topic {topic} · {lessonChecks[topic][index].title} (opens in a new tab)
      </a>
    </p>
  );
}
