type Props = {
  topic: "1.2" | "1.5" | "1.6";
  title: string;
  blocked: boolean;
  savedScore: { score: number; maxScore: number } | null;
};

export function OptionalPracticeLink({ topic, title, blocked, savedScore }: Props) {
  if (!blocked && !(savedScore && savedScore.score < savedScore.maxScore)) return null;

  return (
    <p className="mt-4">
      <a
        className="underline"
        href={`/student/lessons/${topic}#optional-practice`}
        target="_blank"
        rel="noopener noreferrer"
      >
        Optional practice in Topic {topic} · {title} (opens in a new tab)
      </a>
    </p>
  );
}
