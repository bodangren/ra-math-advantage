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

it("includes the shared account controls in the utility scan", () => {
  for (const control of ["AccountSettings", "ThemeSwitcher"]) {
    expect(css).toContain(`@source "../../../packages/app-shell/src/components/${control}.tsx";`);
  }
});
