import { MathInline } from "@/components/textbook/MathInline";
import { parseMathSegments } from "@math-platform/lesson-renderer/textbook";

// Answer strings are also the grading keys. Keep the source intact, including
// the superscripts and subscripts used by the follow-up checks.
export function formatAnswer(answer: string) {
  // Keep prose (including "and", "only" and units) outside the math spans.
  const words = /((?<![a-z])(?!(?:log|ln|sin|cos|tan|csc|sec|cot|xy|ab|uv|cx)(?![a-z]))[a-z]{2,})/i;
  const expression =
    /[=+<>±≤≥≠≈√π∞°^_²³⁴⁵⁶⁷⁻ᵃᵇ₅×·]|\s[−-]\s|[a-z0-9]\s*\/|\d[xyztik]|\([^)]*\)|\[[^\]]*\]/;
  return answer
    .split(words)
    .map((part, index) => {
      if (index % 2 !== 0 || !expression.test(part)) return part;
      const math = part
        .trim()
        .replace(/\^\(([^()]+)\)/g, "^{$1}")
        .replace(/√\(([^()]+)\)/g, "\\sqrt{$1}")
        .replace(/√(\d+|x)/g, "\\sqrt{$1}")
        .replace(/(log|ln|sin|cos|tan|sec|csc|cot)/g, "\\$1")
        .replaceAll("°", "^\\circ")
        .replaceAll("*", "\\cdot ")
        .replaceAll("ᵃ", "^a")
        .replaceAll("ᵇ", "^b");
      return part.replace(part.trim(), () => "$" + math + "$");
    })
    .join("");
}

export function PracticeTestText({ text, answer = false }: { text: string; answer?: boolean }) {
  return parseMathSegments(answer ? formatAnswer(text) : text, "text").map((segment, index) =>
    segment.type === "markdown" ? (
      segment.content
    ) : (
      <MathInline
        key={index}
        math={segment.content}
        className="inline-block max-w-full overflow-x-auto align-middle py-0.5 [overflow-wrap:normal]"
      />
    ),
  );
}
