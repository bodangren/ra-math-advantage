/**
 * Parses a markdown string into segments of type 'markdown', 'block-math', or 'inline-math'.
 *
 * Supported math delimiters:
 *   Display math: $$...$$ or \[...\]
 *   Inline math:  $...$  (not $$)
 */

export type MathSegment =
  | { type: "markdown"; content: string }
  | { type: "block-math"; content: string }
  | { type: "inline-math"; content: string };

/**
 * Keep escaped prices for Markdown. Direct text renderers need literal dollar signs.
 */
export function parseMathSegments(
  content: string,
  output: "markdown" | "text" = "markdown",
): MathSegment[] {
  const segments: MathSegment[] = [];

  // Regex matching $$...$$ or \[...\] (display math), non-greedy
  const blockMathRe = /\$\$([\s\S]*?)\$\$|\\\[([\s\S]*?)\\\]/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = blockMathRe.exec(content)) !== null) {
    if (match.index > lastIndex) {
      const textBefore = content.slice(lastIndex, match.index);
      segments.push(...splitInlineMath(textBefore, output));
    }
    const mathContent = (match[1] ?? match[2] ?? "").trim();
    segments.push({ type: "block-math", content: mathContent });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    segments.push(...splitInlineMath(content.slice(lastIndex), output));
  }

  return segments;
}

/**
 * Within a text string (no block math), splits by $...$ inline math.
 * Avoids matching $$...$$ (already handled by parseMathSegments).
 *
 * A price such as "$550" is text. Markdown parses the joined text for math again.
 */
function splitInlineMath(text: string, output: "markdown" | "text"): MathSegment[] {
  const segments: MathSegment[] = [];

  // Match $...$ but not $$ or an escaped \$: use negative lookahead/lookbehind.
  // Match a code span first, because a dollar sign in code is always text.
  const inlineMathRe =
    /(?<!`)(`+)(?!`)[\s\S]*?(?<!`)\1(?!`)|\\\$|(?<![\\$])\$(?!\$)([\s\S]*?)(?<![\\$])\$(?!\$)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = inlineMathRe.exec(text)) !== null) {
    if (match[1]) continue;
    if (match[0] === "\\$") {
      if (output === "text") {
        segments.push({ type: "markdown", content: text.slice(lastIndex, match.index) + "$" });
        lastIndex = inlineMathRe.lastIndex;
      }
      continue;
    }
    const math = match[2];
    // A price can precede another price or a formula, as in "$5 for $x$".
    // A space before a closing dollar sign is valid in math such as "$2x + 3 $."
    const after = text.slice(inlineMathRe.lastIndex);
    const nextFormula = /[\s(]$/.test(math) && /^[^\s.,:;!?)]/.test(after);
    if (/^\.?\d/.test(math) && (/^\.?\d/.test(after) || nextFormula || math.includes("`"))) {
      const dollar = output === "text" ? "$" : "\\$";
      segments.push({ type: "markdown", content: text.slice(lastIndex, match.index) + dollar });
      lastIndex = match.index + 1;
      inlineMathRe.lastIndex = lastIndex;
      continue;
    }
    if (match.index > lastIndex) {
      segments.push({ type: "markdown", content: text.slice(lastIndex, match.index) });
    }
    segments.push({ type: "inline-math", content: math.trim() });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    segments.push({ type: "markdown", content: text.slice(lastIndex) });
  }

  return segments;
}
