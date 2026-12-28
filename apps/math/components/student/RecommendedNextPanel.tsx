import { coursePath } from "@/lib/courses/paths";
import Link from "next/link";
import type { ReadySkill } from "@/lib/student/skill-lessons.server";

export function SkillTitle({ skill }: { skill: ReadySkill }) {
  if (!skill.lessonSlug) return <span>{skill.title}</span>;
  return (
    <Link
      href={coursePath("student", skill.courseKey ?? "im3", `lesson/${skill.lessonSlug}`)}
      className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4"
    >
      {skill.title}
    </Link>
  );
}

export function RecommendedNextPanel({ recommendedNext }: { recommendedNext: ReadySkill[] }) {
  if (recommendedNext.length === 0) return null;

  return (
    <section
      data-testid="recommended-next-panel"
      className="rounded-xl border border-border bg-card p-4 sm:p-6 space-y-3"
    >
      <h2 className="font-display text-xl font-semibold text-foreground">
        Recommended next skills
      </h2>
      <ul className="divide-y divide-border text-sm">
        {recommendedNext.map((item) => (
          <li key={item.nodeId} data-testid="recommended-next-item" className="py-2">
            <SkillTitle skill={item} />
            {item.description && item.description !== item.title && (
              <p className="text-muted-foreground">{item.description}</p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
