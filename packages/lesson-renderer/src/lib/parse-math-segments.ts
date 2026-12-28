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
 * Splits a content string into segments, extracting block and inline math.
 */
export function parseMathSegments(content: string): MathSegment[] {
  const segments: MathSegment[] = [];

  // Regex matching $$...$$ or \[...\] (display math), non-greedy
  const blockMathRe = /\$\$([\s\S]*?)\$\$|\\\[([\s\S]*?)\\\]/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = blockMathRe.exec(content)) !== null) {
    if (match.index > lastIndex) {
      const textBefore = content.slice(lastIndex, match.index);
      segments.push(...splitInlineMath(textBefore));
    }
    const mathContent = (match[1] ?? match[2] ?? "").trim();
    segments.push({ type: "block-math", content: mathContent });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    segments.push(...splitInlineMath(content.slice(lastIndex)));
  }

  return segments;
}

/**
 * Within a text string (no block math), splits by $...$ inline math.
 * Avoids matching $$...$$ (already handled by parseMathSegments).
 *
 * A price such as "$550" is text. Its dollar sign stays escaped in the output,
 * because the renderer parses the joined text for math again.
 */
function splitInlineMath(text: string): MathSegment[] {
  const segments: MathSegment[] = [];

  // Match $...$ but not $$ or an escaped \$: use negative lookahead/lookbehind.
  // Match a code span first, because a dollar sign in code is always text.
  const inlineMathRe =
    /(?<!`)(`+)(?!`)[\s\S]*?(?<!`)\1(?!`)|(?<![\\$])\$(?!\$)([\s\S]*?)(?<![\\$])\$(?!\$)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = inlineMathRe.exec(text)) !== null) {
    if (match[1]) continue;
    const math = match[2];
    // Math that starts with a number has no space or open parenthesis before its
    // closing sign and no digit after it. Otherwise the first dollar sign is a price.
    if (
      /^\.?\d/.test(math) &&
      (/[\s(]$/.test(math) || /^\.?\d/.test(text.slice(inlineMathRe.lastIndex)))
    ) {
      segments.push({ type: "markdown", content: text.slice(lastIndex, match.index) + "\\$" });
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
