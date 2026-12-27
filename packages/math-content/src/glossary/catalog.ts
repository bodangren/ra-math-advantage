import { getGlossaryTermsByCourse } from "./helpers";
import { GLOSSARY as original } from "./im3";
import { lessonTerms } from "./lesson-terms";

export const GLOSSARY = [...original, ...lessonTerms];

function normalize(text: string) {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replaceAll("’", "'")
    .replace(/[‐‑–]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

export function searchGlossary(query: string, course?: string) {
  const words = course ? getGlossaryTermsByCourse(GLOSSARY, course) : GLOSSARY;
  const q = normalize(query);
  return words
    .filter(
      (entry) =>
        !q ||
        [entry.term, entry.zhHans, ...entry.synonyms].some((word) => normalize(word).includes(q)),
    )
    .sort((a, b) => a.term.localeCompare(b.term, "en"));
}

function phrase(text: string) {
  return (
    " " +
    normalize(
      text
        .replaceAll("\\theta", "θ")
        .replaceAll("\\sin^n", "sinⁿ")
        .replace(/\\Delta\s+([xy])\b/g, "Δ$1"),
    )
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim() +
    " "
  );
}

// Match visible words, including a phrase split across Markdown emphasis or a line break.
export function matchGlossaryTerms(course: string, content: string, topic?: string) {
  const text = phrase(content.replace(/!?\[([^\]]*)\]\([^)]+\)/g, "$1"));
  if (!text.trim()) return [];
  const found = getGlossaryTermsByCourse(GLOSSARY, course).filter((entry) =>
    text.includes(phrase(entry.term)),
  );
  if (!topic) return found;
  const fits = (entry: (typeof found)[number]) =>
    entry.topics.includes(topic) || entry.modules?.includes(Number(topic.split(".")[0]));
  return found.filter(
    (entry) =>
      fits(entry) ||
      !found.some((other) => normalize(other.term) === normalize(entry.term) && fits(other)),
  );
}
