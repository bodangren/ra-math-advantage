import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const css = readFileSync("app/globals.css", "utf8");

it("uses local fonts without a request to Google Fonts", () => {
  expect(css).not.toMatch(/fonts\.(googleapis|gstatic)\.com/);
  expect(css).toContain("system-ui");
  expect(css).toContain("monospace");
});

it("uses the system palette unless the account has a saved theme", () => {
  const layout = readFileSync("app/layout.tsx", "utf8");
  expect(layout).toMatch(
    /<ThemeProvider\s+attribute="class"\s+defaultTheme="system"\s+enableSystem/,
  );
  expect(layout).not.toMatch(/<html[^>]*className="dark"/);
});

it("pairs the page background with a foreground that changes with the theme", () => {
  expect(css).toMatch(/body\s*\{\s*@apply bg-canvas text-foreground;/);
  expect(css).toMatch(/:root\s*\{[^}]*--foreground: 0\.[12]/);
  expect(css).toMatch(/\.dark\s*\{[^}]*--foreground: 0\.9/);
});

it("keeps the white navigation links on a dark surface in both palettes", () => {
  expect(css).toMatch(
    /header\.bg-panel,\s*footer\.bg-slate-dark\s*\{\s*background-color: #141820;/,
  );
});

it("uses the current palette for the card, input and secondary button", () => {
  for (const control of ["card-surface", "input-field", "btn-secondary"]) {
    expect(css).toContain(`.${control} {`);
    expect(css.split(`.${control} {`)[1].split("}")[0]).toContain("bg-surface");
  }
});
