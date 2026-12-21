/// <reference types="vite/client" />

// Only the authorized teacher page imports these source files.
const guides = import.meta.glob<string>("../../../../curriculum/topics/unit-*-topic-*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});
const lessons = import.meta.glob<string>("../../../../curriculum/modules/*/lesson-*/lesson.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

export function teacherKey(row: {
  topic: string | null;
  version: number | null;
  phaseTitle: string;
  prompts: string[];
}) {
  if (!row.topic || !row.version || row.prompts.length !== 1) return null;
  const phase = ["Guided Practice", "Independent Practice", "Reflection"].indexOf(row.phaseTitle);
  if (phase < 0) return null;
  const base = "../../../../curriculum/";
  const guide = guides[base + "topics/unit-" + row.topic[0] + "-topic-" + row.topic + ".md"];
  const link = guide?.match(
    /## Lesson answers\n\nUse these answers only for \[Version (\d+)\]\(\.\.\/([^)]+)\)/,
  );
  if (!link || Number(link[1]) !== row.version) return null;
  const lesson = lessons[base + link[2]];
  if (!lesson || !lesson.includes("\nTopic: " + row.topic + "\n")) return null;
  const original = lesson
    .split("## " + row.phaseTitle + "\n\n### Section: text\n\n")[1]
    ?.split("\n## ")[0]
    .trim();
  if (!original || original !== row.prompts[0]) return null;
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
