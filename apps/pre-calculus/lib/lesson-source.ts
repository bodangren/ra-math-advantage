/// <reference types="vite/client" />
import { phaseTitleFor, writtenChecks } from "./written-checks";

const lessons = import.meta.glob<string>("../curriculum/modules/*/lesson-*/lesson.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

export function originalPrompt(topic: string, phase: string, path?: string) {
  const sources = path
    ? [lessons["../curriculum/" + path]]
    : Object.values(lessons).filter((text) => text.includes("\nTopic: " + topic + "\n"));
  if (sources.length !== 1 || !sources[0]?.includes("\nTopic: " + topic + "\n")) return null;
  const parts = sources[0].split("## " + phase + "\n\n### Section: text\n\n");
  return parts.length === 2 ? parts[1].split("\n## ")[0].trim() : null;
}

export function writtenPrompt(topic: string) {
  const check = writtenChecks[topic];
  return check?.target ? originalPrompt(topic, phaseTitleFor(check.target)) : null;
}
