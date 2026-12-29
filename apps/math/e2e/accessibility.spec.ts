import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { SEL } from "./selectors";

/**
 * WCAG 2.1 AA Accessibility Audit — Phase 1 Baseline
 *
 * Runs axe-core against key routes and logs all violations by severity.
 * Tests FAIL if any critical or serious violations are found.
 *
 * The signed-in checks use the login form and verify the destination before each scan.
 */

// ── Types ──────────────────────────────────────────────────────────────────────

interface AxeViolation {
  id: string;
  impact: "critical" | "serious" | "moderate" | "minor" | null;
  description: string;
  helpUrl: string;
  nodes: { html: string; failureSummary: string }[];
}

// ── Helpers ────────────────────────────────────────────────────────────────────

/**
 * Formats a list of axe-core violations into a human-readable string
 * grouped by severity, including help URLs and affected node HTML snippets.
 *
 * @param violations - The array of axe-core violation objects.
 * @returns A formatted multi-line string for console output.
 */
function formatViolations(violations: AxeViolation[]): string {
  if (violations.length === 0) return "  (none)";
  return violations
    .map(
      (v) =>
        `  [${v.impact?.toUpperCase() ?? "UNKNOWN"}] ${v.id}: ${v.description}\n` +
        `    Help: ${v.helpUrl}\n` +
        `    Nodes: ${v.nodes.length}\n` +
        v.nodes
          .slice(0, 3)
          .map((n) => `      - ${n.html.slice(0, 120)}`)
          .join("\n"),
    )
    .join("\n\n");
}

/**
 * Logs a structured accessibility audit summary to the console, breaking
 * violations down by severity level (critical, serious, moderate, minor).
 *
 * @param route - The route path being audited.
 * @param violations - The array of axe-core violation objects.
 */
function logResults(route: string, violations: AxeViolation[]) {
  const bySeverity = {
    critical: violations.filter((v) => v.impact === "critical"),
    serious: violations.filter((v) => v.impact === "serious"),
    moderate: violations.filter((v) => v.impact === "moderate"),
    minor: violations.filter((v) => v.impact === "minor"),
  };

  console.log(`\n${"═".repeat(60)}`);
  console.log(`  AXE AUDIT: ${route}`);
  console.log(`${"═".repeat(60)}`);
  console.log(`  Critical: ${bySeverity.critical.length}`);
  console.log(`  Serious:  ${bySeverity.serious.length}`);
  console.log(`  Moderate: ${bySeverity.moderate.length}`);
  console.log(`  Minor:    ${bySeverity.minor.length}`);
  console.log(`${"─".repeat(60)}`);

  if (bySeverity.critical.length) {
    console.log("\n  CRITICAL:");
    console.log(formatViolations(bySeverity.critical));
  }
  if (bySeverity.serious.length) {
    console.log("\n  SERIOUS:");
    console.log(formatViolations(bySeverity.serious));
  }
  if (bySeverity.moderate.length) {
    console.log("\n  MODERATE:");
    console.log(formatViolations(bySeverity.moderate));
  }
  if (bySeverity.minor.length) {
    console.log("\n  MINOR:");
    console.log(formatViolations(bySeverity.minor));
  }
  console.log("");
}

/**
 * Runs an axe-core WCAG 2.1 AA accessibility audit on the current page,
 * logs the results, and returns violations filtered to critical/serious.
 *
 * @param page - The Playwright Page instance to audit.
 * @param route - The route path being audited (for logging).
 * @returns An object containing all violations and the critical/serious subset.
 */
async function runAxeAudit(page: Page, route: string) {
  const accessibilityScanResults = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"])
    .analyze();

  const violations = accessibilityScanResults.violations as AxeViolation[];
  logResults(route, violations);

  const criticalOrSerious = violations.filter(
    (v) => v.impact === "critical" || v.impact === "serious",
  );

  return { violations, criticalOrSerious };
}

// ── Unauthenticated Routes ─────────────────────────────────────────────────────

test.describe("Accessibility Audit — Unauthenticated Routes", () => {
  test("/auth/login — zero critical/serious violations", async ({ page }) => {
    await openPage(page, "/auth/login", "Sign In");
    await checkPage(page);
  });

  test("/auth/forgot-password — zero critical/serious violations", async ({ page }) => {
    await openPage(page, "/auth/forgot-password", "Forgot Password?");
    await checkPage(page);
  });

  test("/ — landing page zero critical/serious violations", async ({ page }) => {
    await openPage(page, "/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("High school math");
    await checkPage(page);
  });
});

async function openPage(page: Page, path: string, heading?: string) {
  const response = await page.goto(path);
  expect(response?.ok(), path).toBe(true);
  await page.waitForLoadState("networkidle");
  await expect(page).toHaveURL((url) => url.pathname === path);
  if (heading) {
    await expect(page.getByRole("heading", { level: 1, name: heading, exact: true })).toBeVisible();
  }
}

async function signIn(page: Page, role: "student" | "teacher") {
  const prefix = `TEST_${role.toUpperCase()}`;
  const username = process.env[`${prefix}_USERNAME`];
  const password = process.env[`${prefix}_PASSWORD`];
  if (!username || !password) {
    test.skip(true, `Set the ${role} test account variables.`);
    return;
  }
  await openPage(page, "/auth/login", "Sign In");
  await page.getByTestId(SEL.loginUsername).fill(username);
  await page.getByTestId(SEL.loginPassword).fill(password);
  await page.getByTestId(SEL.loginSubmit).click();
  await expect(page).toHaveURL((url) => url.pathname === `/${role}/dashboard`, { timeout: 15000 });
  const heading = role === "student" ? "Dashboard" : "Teacher dashboard";
  await expect(page.getByRole("heading", { level: 1, name: heading, exact: true })).toBeVisible();
}

async function checkPage(page: Page) {
  const path = new URL(page.url()).pathname;
  const { criticalOrSerious } = await runAxeAudit(page, path);
  expect(criticalOrSerious, `Critical or serious accessibility issues on ${path}`).toHaveLength(0);
}

test.describe("Accessibility Audit — Student Routes", () => {
  let page: Page;
  test.beforeAll(async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL });
    page = await context.newPage();
    await signIn(page, "student");
  });
  test.afterAll(async () => page?.context().close());

  test("/student/dashboard — zero critical/serious violations", async () => {
    await openPage(page, "/student/dashboard", "Dashboard");
    await expect(page.getByTestId(SEL.studentDashboardLessonList)).toBeVisible();
    await checkPage(page);
  });

  test("/student/im3/practice — zero critical/serious violations", async () => {
    await openPage(page, "/student/im3/practice");
    await expect(page.getByRole("heading", { level: 1, name: "Daily Practice" })).toBeVisible();
    await checkPage(page);
  });

  test("/student/im3/study — zero critical/serious violations", async () => {
    await openPage(page, "/student/im3/study", "Study Hub");
    await checkPage(page);
  });

  test("/student/im3/lesson/[slug] — zero critical/serious violations", async () => {
    await openPage(page, "/student/dashboard", "Dashboard");
    const lesson = page
      .getByTestId(SEL.studentDashboardLessonList)
      .locator('a[href^="/student/im3/lesson/"]')
      .first();
    await expect(lesson).toBeVisible();
    const href = await lesson.getAttribute("href");
    if (!href) throw new Error("Missing lesson path");
    await openPage(page, href);
    await expect(page.locator("#lesson-work")).toBeVisible();
    await expect(page.getByRole("main")).toHaveCount(1);
    await checkPage(page);
  });
});

test.describe("Accessibility Audit — Teacher Routes", () => {
  let page: Page;
  test.beforeAll(async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL });
    page = await context.newPage();
    await signIn(page, "teacher");
  });
  test.afterAll(async () => page?.context().close());

  test("/teacher/dashboard — zero critical/serious violations", async () => {
    await openPage(page, "/teacher/dashboard", "Teacher dashboard");
    await checkPage(page);
  });

  test("/teacher/im3/competency — zero critical/serious violations", async () => {
    await openPage(page, "/teacher/dashboard", "Teacher dashboard");
    await page.getByRole("link", { name: "Class mastery" }).click();
    await expect(page).toHaveURL((url) => url.pathname === "/teacher/im3/competency");
    await expect(page.getByRole("heading", { level: 1, name: "Class mastery" })).toBeVisible();
    await expect(page.getByRole("list", { name: "Objectives" })).toBeVisible();
    await page.getByText("Work by standard").click();
    await expect(
      page
        .getByRole("table", { name: /recorded scores by standard/i })
        .or(page.getByText("No scores yet.")),
    ).toBeVisible();
    await checkPage(page);
  });

  test("/teacher/gradebook — zero critical/serious violations", async () => {
    await openPage(page, "/teacher/gradebook", "Lesson progress");
    await expect(page.locator('tbody a[href*="reviewLesson="]').first()).toBeVisible();
    await checkPage(page);
  });

  for (const scored of [true, false]) {
    test(`the keyboard opens the selected student's ${scored ? "scored" : "unscored"} standard`, async () => {
      await openPage(page, "/teacher/im3/competency", "Class mastery");
      await page.getByText("Work by standard").click();
      const table = page.getByRole("table", { name: /recorded scores by standard/i });
      const scoreLink = page.getByRole("link", { name: scored ? /%$/ : /, no score$/ });
      const row = table.locator("tbody tr").filter({ has: scoreLink }).first();
      const student = await row.getByRole("rowheader").innerText();
      const link = row.getByRole("cell").filter({ has: scoreLink }).first().getByRole("link");
      const column = await link.evaluate((el) => el.closest("td")!.cellIndex);
      const heading = await table.getByRole("columnheader").nth(column).innerText();
      const code = heading.split("\n")[0];
      const value = await link.innerText();
      const href = await link.getAttribute("href");
      expect(href).toContain("#standard-");
      await link.focus();
      await link.press("Enter");
      await expect(page).toHaveURL((url) => url.pathname + url.search + url.hash === href);
      const detail = page.getByRole("table", {
        name: scored ? "Student competency detail" : "Standards without scores",
      });
      const target = detail.locator("tr:target");
      await expect(target.getByRole("rowheader")).toContainText(code);
      if (scored) await expect(target.getByRole("cell")).toHaveText(value);
      else await expect(target.getByRole("cell")).toHaveCount(0);
      await expect(target).toBeInViewport();
      await expect(page.getByRole("heading", { level: 1 })).toContainText(student.split("\n")[0]);
    });
  }
});

test("each published course passes the contrast check", async ({ page }) => {
  await openPage(page, "/curriculum", "Curriculum");
  const links = await page
    .locator('main a[href^="/curriculum/"]')
    .evaluateAll((items) => items.map((link) => link.getAttribute("href")));
  expect(links).toContain("/curriculum/im3");
  for (const href of links) {
    if (!href) throw new Error("Missing course path");
    await openPage(page, href, "Curriculum");
    const course = href.split("/")[2];
    await expect(page.locator(`[data-course="${course}"]`)).toBeVisible();
    const results = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
    expect(results.violations, href).toHaveLength(0);
  }
});
