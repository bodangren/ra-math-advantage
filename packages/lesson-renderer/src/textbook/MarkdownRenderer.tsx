"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { Components } from "react-markdown";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { cn } from "../lib/cn";
import { parseMathSegments } from "../lib/parse-math-segments";

export interface MarkdownRendererProps {
  content: string;
  className?: string;
}

const PROSE_CLASSES = [
  // Base
  "prose prose-base max-w-none dark:prose-invert",

  // Headings
  "prose-headings:text-primary prose-headings:tracking-tight",
  "prose-h2:text-xl prose-h2:font-bold prose-h2:border-b prose-h2:border-border prose-h2:pb-2 prose-h2:mt-8 prose-h2:mb-4",
  "prose-h3:text-lg prose-h3:font-semibold prose-h3:mt-6 prose-h3:mb-3",
  "prose-h4:text-base prose-h4:font-semibold prose-h4:mt-4 prose-h4:mb-2",

  // Body text
  "prose-p:text-foreground/90 prose-p:leading-relaxed",

  // Links
  "prose-a:text-primary prose-a:font-medium prose-a:underline-offset-2",

  // Lists
  "prose-li:text-foreground/90 prose-li:marker:text-primary/60",
  "prose-ol:pl-6 prose-ul:pl-6",

  // Inline code — accent-colored chip
  "prose-code:before:content-none prose-code:after:content-none",
  "prose-code:bg-primary/10 prose-code:text-foreground prose-code:font-semibold",
  "prose-code:rounded prose-code:px-1.5 prose-code:py-0.5 prose-code:text-[0.85em]",
  "prose-code:[overflow-wrap:anywhere]",

  // Keep the hidden KaTeX text inside its equation, so it cannot widen the page
  "[&_.katex]:relative",
  "[&_.katex-display]:overflow-x-auto [&_.katex-display]:overflow-y-hidden",

  // Blockquotes
  "prose-blockquote:border-l-primary prose-blockquote:bg-primary/5",
  "prose-blockquote:rounded-r-lg prose-blockquote:py-1 prose-blockquote:px-4",
  "prose-blockquote:not-italic prose-blockquote:text-foreground/80",

  // Strong
  "prose-strong:text-foreground prose-strong:font-bold",

  // Horizontal rules
  "prose-hr:border-border",
].join(" ");

/** Report when a scroll area is wider than its space, so the keyboard can reach it. */
function useOverflow<T extends HTMLElement>() {
  const viewport = useRef<T>(null);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const area = viewport.current;
    if (!area) return;
    const measure = () => setOverflows(area.scrollWidth > area.clientWidth);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(area);
    // A change to the lesson or its fonts can resize only the content.
    if (area.firstElementChild) observer.observe(area.firstElementChild);
    return () => observer.disconnect();
  }, []);

  return { viewport, overflows };
}

/** A wide display equation scrolls like a wide table. */
function DisplayMath({ className, children }: { className: string; children?: ReactNode }) {
  const { viewport, overflows } = useOverflow<HTMLSpanElement>();
  const cue = useId();

  return (
    <>
      {overflows && (
        <span id={cue} className="block text-sm print:hidden">
          Scroll left or right to see the full equation.
        </span>
      )}
      <span
        ref={viewport}
        role={overflows ? "region" : undefined}
        aria-labelledby={overflows ? cue : undefined}
        tabIndex={overflows ? 0 : undefined}
        className={className}
      >
        {children}
      </span>
    </>
  );
}

function LessonTable({ children }: { children?: ReactNode }) {
  const { viewport, overflows } = useOverflow<HTMLDivElement>();
  const cue = useId();

  return (
    <div className="my-5">
      {overflows && (
        <p id={cue} className="mb-2 text-sm print:hidden">
          Scroll left or right to see all columns.
        </p>
      )}
      <div
        ref={viewport}
        role={overflows ? "region" : undefined}
        aria-labelledby={overflows ? cue : undefined}
        tabIndex={overflows ? 0 : undefined}
        className="overflow-x-auto rounded-lg border border-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <table className="m-0 w-full text-sm">{children}</table>
      </div>
    </div>
  );
}

const mdComponents: Components = {
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm"
    >
      {children}
    </a>
  ),
  span: ({ node: _node, className, ...props }) =>
    className?.split(" ").includes("katex-display") ? (
      <DisplayMath className={className}>{props.children}</DisplayMath>
    ) : (
      <span className={className} {...props} />
    ),
  table: LessonTable,
  thead: ({ children }) => <thead className="bg-primary/10 text-foreground">{children}</thead>,
  th: ({ children }) => (
    <th className="px-4 py-2.5 text-left font-semibold text-xs border-b border-border">
      {children}
    </th>
  ),
  td: ({ children }) => <td className="px-4 py-2.5 border-b border-border/50">{children}</td>,
  tr: ({ children }) => (
    <tr className="even:bg-muted/30 hover:bg-muted/50 transition-colors">{children}</tr>
  ),
};

/**
 * Renders markdown content with automatic KaTeX math detection.
 *
 * Supported math delimiters:
 *   Display math: $$...$$ or \[...\]
 *   Inline math:  $...$
 *
 * All other content is rendered via react-markdown with GFM support.
 */
export function MarkdownRenderer({ content, className }: MarkdownRendererProps) {
  // Normalize legacy delimiters while preserving one Markdown document.
  // Splitting at inline math breaks paragraphs, lists, and table cells.
  const markdown = parseMathSegments(content)
    .map((segment) => {
      if (segment.type === "block-math") return `\n$$\n${segment.content}\n$$\n`;
      if (segment.type === "inline-math")
        // KaTeX does not wrap a list of points. Let the line break after each point.
        // The Markdown parser ends the math at a "$", also after a backslash.
        return `$${segment.content
          .replace(/\),\s*(?=[A-Z]?\()/g, "), \\allowbreak ")
          .replace(/\\\$/g, "\\text{\\textdollar}")}$`;
      return segment.content;
    })
    .join("");
  return (
    <div className={cn(PROSE_CLASSES, className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={mdComponents}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
