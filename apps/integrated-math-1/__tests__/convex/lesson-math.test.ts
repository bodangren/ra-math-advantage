// @vitest-environment node
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer/markdown";
import { expect, it } from "vitest";
import instructions from "../../curriculum/lesson-instructions.json";
import { database, invoke } from "../helpers/database";

it.each(Array.from({ length: 14 }, (_, i) => i + 1))(
  "renders seeded module %i without bare math",
  async (number) => {
    const { ctx, tables } = database();
    const seed = await import(`../../convex/seed/seed_module_${number}_lessons.ts`);
    await invoke(seed[`seedModule${number}Lessons`], ctx, {});
    const sections = tables.phase_sections
      .map((s) => (s.content as { markdown?: string }).markdown)
      .filter(Boolean);
    expect(sections.length).toBeGreaterThan(0);
    for (const [slug, notes] of Object.entries(instructions)) {
      if (slug.startsWith("module-" + number + "-")) sections.push(...Object.values(notes));
    }
    for (const content of sections) {
      if (!content) continue;
      expect(content).not.toMatch(/^[ \t]*[\[\]][ \t]*$/m);
      expect(content).not.toMatch(/\[\$[^$\n]+\$\]|\$\[[^$\n]+\]\$/);
      const html = renderToStaticMarkup(createElement(LessonMarkdownRenderer, { content }));
      const visible = html
        .replace(/<annotation\b[^>]*>[\s\S]*?<\/annotation>/g, "")
        .replace(/<[^>]*>/g, "");
      expect(html).not.toContain('class="katex-error"');
      expect(visible).not.toMatch(/\\[a-zA-Z]+|\$\$/);
      if (number === 9 && content.includes("\\text{dot count}")) {
        expect(html).toContain('class="katex-display"');
      }
    }
  },
);
