import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "fs";
import path from "path";

const cssPath = path.resolve(__dirname, "../../app/globals.css");

describe("app/globals.css", () => {
  it("exists", () => {
    expect(existsSync(cssPath)).toBe(true);
  });

  it("contains Tailwind directives", () => {
    const content = readFileSync(cssPath, "utf-8");
    expect(content).toContain('@import "tailwindcss"');
  });

  it("defines oklch CSS custom properties for light and dark modes", () => {
    const content = readFileSync(cssPath, "utf-8");
    expect(content).toContain("--background:");
    expect(content).toContain("--foreground:");
    expect(content).toContain("--primary:");
    expect(content).toContain(".dark {");
  });

  it("uses local fonts without a request to Google Fonts", () => {
    const css = readFileSync(cssPath, "utf-8");
    const themes = readFileSync(path.resolve(__dirname, "../../app/themes/courses.css"), "utf-8");
    expect(css + themes).not.toMatch(
      /fonts\.(googleapis|gstatic)\.com|(?:@import\s+|url\(\s*)["']?(?:https?:)?\/\//i,
    );
    expect(css).toContain("system-ui");
    expect(css).toContain("monospace");
  });

  it("includes font family variables", () => {
    const content = readFileSync(cssPath, "utf-8");
    expect(content).toContain("--font-display");
    expect(content).toContain("--font-body");
    expect(content).toContain("--font-mono-num");
  });

  it("includes staggered fade-up animation classes", () => {
    const content = readFileSync(cssPath, "utf-8");
    expect(content).toContain("animate-fade-up");
    expect(content).toContain("@keyframes fadeUp");
  });
});

it("scans the shared UI packages used by IM3", () => {
  const css = readFileSync(cssPath, "utf8");
  for (const name of [
    "app-shell",
    "activity-components",
    "activity-runtime",
    "graphing-core",
    "knowledge-space-practice",
    "lesson-renderer",
    "practice-test-engine",
    "study-hub-core",
    "teacher-reporting-core",
  ]) {
    expect(css).toContain(`@source "../../../packages/${name}/src";`);
  }
});

it("imports KaTeX through the bundler so relative font URLs resolve", () => {
  expect(readFileSync(path.resolve(__dirname, "../../app/layout.tsx"), "utf8")).toContain(
    'import "katex/dist/katex.min.css"',
  );
  expect(readFileSync(cssPath, "utf8")).not.toContain("@import 'katex/dist/katex.min.css'");
});

it("keeps muted text light enough to read on dark settings cards", () => {
  const css = readFileSync(cssPath, "utf8");
  const muted = css.match(/\.dark\s*\{[^}]*--muted-foreground:\s*([\d.]+)/);
  expect(Number(muted?.[1])).toBeGreaterThanOrEqual(0.65);
});

it("uses dark text on the bright red buttons in dark mode", () => {
  const css = readFileSync(cssPath, "utf8");
  const text = css.match(/\.dark\s*\{[^}]*--destructive-foreground:\s*([\d.]+)/);
  expect(Number(text?.[1])).toBeLessThanOrEqual(0.15);
});

it("uses a darker teal for text on light surfaces than for chart marks", () => {
  const css = readFileSync(cssPath, "utf8");
  const accent = css.match(/--accent:\s*([\d.]+)/);
  const chart = css.match(/--chart-2:\s*([\d.]+)/);
  expect(Number(accent?.[1])).toBeLessThan(Number(chart?.[1]));
});

it("supplies the AP course controls and panels inside the selected course theme", () => {
  const css = readFileSync(path.resolve(__dirname, "../../app/themes/courses.css"), "utf8");
  for (const name of [
    "btn-primary",
    "btn-secondary",
    "input-field",
    "bg-panel",
    "bg-surface",
    "card-surface",
    "rounded-panel",
    "border-subtle",
    "border-strong",
    "text-text-secondary",
    "text-accent-light",
    "divide-subtle",
  ]) {
    expect(css).toContain(`[data-course="precalc"] .${name}`);
  }
});
