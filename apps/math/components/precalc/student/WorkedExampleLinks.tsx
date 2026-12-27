import Link from "next/link";
import type { ReactNode } from "react";
import graph from "@/curriculum/precalc/skill-graph/nodes.json";
import {
  PRECALCULUS_LEARNING_EVIDENCE_PILOT_NODE_IDS,
  PRECALCULUS_PILOT_NODE_ID,
} from "@/lib/precalc/learning-evidence/precalc-pilot";

export function topicExamples(topic: string) {
  return PRECALCULUS_LEARNING_EVIDENCE_PILOT_NODE_IDS.filter(
    (id) => id !== PRECALCULUS_PILOT_NODE_ID && id.startsWith(`math.precalc.skill.${topic}.`),
  ).flatMap((id) => graph.nodes.filter((node) => node.id === id));
}

export function WorkedExampleLinks({ topic }: { topic: string }) {
  const examples = topicExamples(topic);
  if (!examples.length) return null;
  return (
    <nav id="worked-examples" tabIndex={-1} aria-label="Optional worked examples" className="my-6">
      <h3>Optional worked examples</h3>
      <p>Practice only. Each example opens in a new tab. Close that tab to return to your work.</p>
      <ul className="mt-2 space-y-2">
        {examples.map(({ id, title }) => (
          <li key={id}>
            <Link
              className="underline"
              href={`/student/precalc/lesson/${topic}#${id}.worked_example`}
              target="_blank"
              rel="noopener"
              prefetch={false}
            >
              {title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function LessonExample({
  activityId,
  hasExampleIndex,
  children,
}: {
  activityId: string;
  hasExampleIndex: boolean;
  children: ReactNode;
}) {
  const topic = activityId.split(".").slice(3, 5).join(".");
  return (
    <div id={activityId} tabIndex={-1} className="mx-auto max-w-2xl">
      {children}
      <Link
        className="inline-block mt-2 underline"
        href={`/student/precalc/lesson/${topic}#${hasExampleIndex ? "worked-examples" : "lesson-phases"}`}
        prefetch={false}
      >
        Return to Topic {topic}
      </Link>
    </div>
  );
}
