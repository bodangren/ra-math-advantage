import type { PhaseSection } from "./PhaseRenderer";

// Keep a graph and its caption with the preceding step. A part heading
// introduces the next step, even when the steps use nested headings.
export function groupWorkedSteps(sections: PhaseSection[]): PhaseSection[][] {
  const groups: PhaseSection[][] = [[]];
  let hasStep = false;
  for (const section of sections) {
    if (section.sectionType !== "text") {
      groups[groups.length - 1].push(section);
      continue;
    }
    const parts = section.content.markdown.split(/(?=^#{3,4} (?:Step \d+\.|Part [a-z]\.))/im);
    for (const part of parts) {
      const step = /^#{3,4} Step \d+\./i.test(part);
      if (hasStep && (step || /^### Part [a-z]\./i.test(part))) {
        groups.push([]);
        hasStep = false;
      }
      if (step) hasStep = true;
      const group = groups[groups.length - 1];
      const previous = group[group.length - 1];
      if (previous?.sectionType === "text" && previous.id === section.id) {
        previous.content.markdown += part;
      } else {
        group.push({ ...section, content: { markdown: part } });
      }
    }
  }
  return groups;
}
