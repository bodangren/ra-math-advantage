/// <reference types="vite/client" />
import { matchesWrittenPrompt, phaseTitleFor, writtenChecks } from "./written-checks";

const lessons = import.meta.glob<string>("../../curriculum/precalc/modules/*/lesson-*/lesson.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

export function originalPrompt(topic: string, phase: string, path?: string) {
  const sources = path
    ? [lessons["../../curriculum/precalc/" + path]]
    : Object.values(lessons).filter((text) => text.includes("\nTopic: " + topic + "\n"));
  if (sources.length !== 1 || !sources[0]?.includes("\nTopic: " + topic + "\n")) return null;
  const parts = sources[0].split("## " + phase + "\n\n### Section: text\n\n");
  return parts.length === 2 ? parts[1].split("\n## ")[0].trim() : null;
}

export function writtenPrompt(topic: string) {
  const check = writtenChecks[topic];
  return check?.target ? originalPrompt(topic, phaseTitleFor(check.target)) : null;
}

// Older publications keep their saved sections. Only show the revised copy on an exact match.
export function studentLessonText(topic: string | null, phase: string, stored: string) {
  if (!topic || !/authored|\*\*(?:Objective |Essential knowledge |EK |4\.14\.)/i.test(stored))
    return stored;
  const current = originalPrompt(topic, phase);
  if (!current) return stored;
  if (topic === "1.1") {
    if (phase === "Explore" && stored === "**Authored extension:** " + current) return current;
    if (
      phase === "Learn" &&
      stored ===
        current +
          "\n\nThe local table activities are authored extensions. They are not Passwater examples."
    )
      return current;
    if (
      phase === "Worked Example" &&
      stored === current.replaceAll("**Worked example ", "**Authored worked example ")
    )
      return current;
    return matchesWrittenPrompt(topic, phase, stored, current) ? current : stored;
  }
  if (phase !== "Learn") return stored;
  const text = stored
    .replace(/^\*\*(?:Objective|Essential knowledge|EK) 1\.\d+\.A(?:\.\d+)?[:.]\*\* /gm, "")
    .replace(
      "### Passwater's 7-Step Method for Rational Inequalities",
      "### Seven steps for rational inequalities",
    )
    .replace(/^\*\*4\.14\.[AB]\. /gm, "**");
  return text === current ? current : stored;
}
