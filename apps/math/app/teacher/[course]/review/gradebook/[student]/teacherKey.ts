/// <reference types="vite/client" />

import { matchesWrittenPrompt } from "@/lib/precalc/written-checks";
import { originalPrompt } from "@/lib/precalc/lesson-source";
import exploreAnswers from "@/curriculum/precalc/topics/unit-3-explore-answers.md?raw";

// Only the authorized teacher pages import these source files.
const guides = import.meta.glob<string>(
  "../../../../../../curriculum/precalc/topics/unit-*-topic-*.md",
  {
    query: "?raw",
    import: "default",
    eager: true,
  },
);

// The lesson preview has no version. The exact prompt then identifies the edition.
export function teacherKey(row: {
  topic: string | null;
  version?: number | null;
  phaseTitle: string;
  prompts: string[];
}) {
  if (!row.topic || row.prompts.length !== 1) return null;
  const phase = ["Guided Practice", "Independent Practice", "Reflection"].indexOf(row.phaseTitle);
  if (phase < 0 && row.phaseTitle !== "Explore") return null;
  const base = "../../../../../../curriculum/precalc/";
  const guide = guides[base + "topics/unit-" + row.topic[0] + "-topic-" + row.topic + ".md"];
  const link = guide?.match(
    /## Lesson answers\n\nUse these answers only for \[Version (\d+)\]\(\.\.\/([^)]+)\)/,
  );
  if (!link || (row.version !== undefined && Number(link[1]) !== row.version)) return null;
  const original = originalPrompt(row.topic, row.phaseTitle, link[2]);
  if (!matchesWrittenPrompt(row.topic, row.phaseTitle, row.prompts[0], original)) return null;
  if (phase < 0)
    return (
      exploreAnswers
        .split("\n## " + row.topic + "\n")[1]
        ?.split("\n## ")[0]
        .trim() ?? null
    );
  const answers = guide.split("## Lesson answers")[1].split(/^## .+\n/gm);
  const solution = answers[1 + phase]?.trim();
  const check = answers[4]?.trim();
  if (!solution || !check) return null;
  const target = phase === 2 ? "exit ticket" : row.phaseTitle.toLowerCase();
  const review = check.split("**Return.**")[1]?.toLowerCase().includes(target);
  const answer = review ? solution + "\n\n### Prerequisite check\n\n" + check : solution;
  if (row.phaseTitle !== "Independent Practice") return answer;
  const objectives = guide.match(/^- (?:Learning Objective \(LO\)|LO) \d+\.\d+\.[A-Z]: .+$/gm);
  if (!objectives) return answer;
  return [
    "### Objectives for this work",
    "Use the numbers from the student lesson. Check each objective separately. The total score alone cannot show mastery.",
    objectives.join("\n"),
    answer,
  ].join("\n\n");
}
