import { test, expect } from "./fixtures";

test.describe("Lesson Navigation", () => {
  test("dashboard shows lesson cards", async ({ studentPage: page }) => {
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();

    const lessonLinks = page.locator('a[href*="/student/im3/lesson/"]');
    await expect(lessonLinks.first()).toBeVisible();
  });

  test("clicking lesson opens lesson page", async ({ studentPage: page }) => {
    const lessonLink = page
      .locator('a[href*="/student/im3/lesson/"]:not([aria-disabled="true"])')
      .first();
    await expect(lessonLink).toBeVisible();

    await lessonLink.click();
    await page.waitForURL(/\/student\/im3\/lesson\/.+/);
    await expect(page.locator('main, [data-testid="lesson-renderer"]').first()).toBeVisible();
  });

  test("phase navigation is present", async ({ studentPage: page }) => {
    const lessonLink = page
      .locator('a[href*="/student/im3/lesson/"]:not([aria-disabled="true"])')
      .first();
    await lessonLink.click();
    await page.waitForURL(/\/student\/im3\/lesson\/.+/);

    const phaseButtons = page.locator(
      '[data-testid="phase-tab"], button:has-text("Phase"), [class*="phase"]',
    );
    await expect(phaseButtons.first()).toBeVisible();
  });
});

test("only the course lesson route opens the lesson", async ({ studentPage: page }) => {
  const response = await page.goto("/student/lesson/module-1-lesson-1");
  expect(response?.status()).toBe(404);
  await page.goto("/student/im3/lesson/module-1-lesson-1");
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
});
