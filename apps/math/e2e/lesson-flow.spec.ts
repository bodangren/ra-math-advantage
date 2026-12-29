import { test, expect } from "./fixtures";

// Phase 2 SEL keys live inline in this spec file (test code) to keep the
// Red-phase boundary clean. The shared apps/math/e2e/selectors.ts
// is also imported by convex/seed/seed_demo_e2e.ts, and any new file under
// e2e/ is treated as a shared module by the supervisor gate. Inlining here
// keeps the Phase 2 selector contract inside the test files (the .spec.ts
// files ARE test files per the Red-phase boundary).
const SEL_PHASE2_LESSON = {
  lessonRenderer: "lesson-renderer",
  lessonHeader: "lesson-header",
  lessonTitle: "lesson-title",
  phaseCompleteButton: "phase-complete-button",
  phaseCompleteStatus: "phase-complete-status",
  lessonCompleteScreen: "lesson-complete-screen",
  lessonCompleteContinueBtn: "lesson-complete-continue-btn",
} as const;

const KEBAB_CASE_PATTERN = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

test.describe("Phase 2 lesson SEL contract", () => {
  test("every SEL_PHASE2_LESSON value is a non-empty kebab-case token", () => {
    const entries = Object.entries(SEL_PHASE2_LESSON);
    expect(entries.length).toBeGreaterThan(0);
    for (const [name, value] of entries) {
      expect(typeof value, `SEL_PHASE2_LESSON.${name} should be a string`).toBe("string");
      expect(
        (value as string).length,
        `SEL_PHASE2_LESSON.${name} should be a non-empty string`,
      ).toBeGreaterThan(0);
      expect(
        KEBAB_CASE_PATTERN.test(value as string),
        `SEL_PHASE2_LESSON.${name} = "${value}" should be kebab-case`,
      ).toBe(true);
    }
  });

  test("SEL_PHASE2_LESSON values are unique", () => {
    const values = Object.values(SEL_PHASE2_LESSON) as string[];
    const unique = new Set(values);
    expect(unique.size, "duplicate selector values found in SEL_PHASE2_LESSON").toBe(values.length);
  });
});

test.describe("Lesson progress", () => {
  test("completing a phase unlocks the next phase and resumes there on reload", async ({
    studentPage: page,
  }) => {
    await page.goto("/student/dashboard");
    await expect(page.getByTestId("student-dashboard-heading")).toBeVisible();

    // Both browser projects share the demo student. Find a fresh multi-phase lesson
    // with a first phase that the student can complete without an activity.
    const lessons = await page
      .locator('a[data-testid="student-dashboard-lesson-link"][aria-disabled="false"]')
      .filter({ has: page.getByText(/^0 of (?:[2-9]|\d{2,}) phases$/) })
      .evaluateAll((links) => links.map((link) => link.getAttribute("href")!));
    for (const lesson of lessons) {
      await page.goto(lesson);
      await expect(page.getByTestId(SEL_PHASE2_LESSON.lessonRenderer)).toBeVisible();
      const button = page.getByTestId(SEL_PHASE2_LESSON.phaseCompleteButton);
      // The button is ready when it is enabled or when it names the missing activity.
      await expect(button.and(page.locator(":enabled, [aria-describedby]"))).toBeVisible();
      if (await button.isEnabled()) break;
    }
    await expect(page.getByTestId(SEL_PHASE2_LESSON.lessonTitle)).toBeVisible();

    const phases = page.getByRole("navigation", { name: "Lesson outline" }).getByRole("button");
    const first = phases.nth(0);
    const second = phases.nth(1);
    const progress = page.getByRole("progressbar", { name: "Lesson progress" });
    const completeButton = page.getByTestId(SEL_PHASE2_LESSON.phaseCompleteButton);
    const status = page.getByTestId(SEL_PHASE2_LESSON.phaseCompleteStatus);
    await expect(first).toHaveAttribute("aria-current", "step");
    await expect(second).toBeDisabled();
    await expect(progress).toHaveAttribute("aria-valuenow", "0");
    await expect(completeButton).toBeEnabled();

    const saved = page.waitForResponse(
      (response) =>
        response.request().method() === "POST" && response.url().endsWith("/api/phases/complete"),
    );
    await completeButton.click();
    expect((await saved).ok()).toBe(true);
    const percent = String(Math.round(100 / (await phases.count())));
    await expect(first).toHaveAttribute("data-completed", "true");
    await expect(progress).toHaveAttribute("aria-valuenow", percent);
    await expect(second).toHaveAttribute("aria-current", "step");
    await expect(second).toBeEnabled();

    // The status and button belong to the selected phase.
    await first.click();
    await expect(status).toHaveAttribute("data-status", "completed");
    await expect(completeButton).toBeDisabled();
    await page
      .getByRole("navigation", { name: "Review phases" })
      .getByRole("button", { name: "Next" })
      .click();
    await expect(second).toHaveAttribute("aria-current", "step");
    await expect(status).toHaveAttribute("data-status", "not_started");

    await page.reload();
    await expect(second).toHaveAttribute("aria-current", "step");
    await expect(first).toHaveAttribute("data-completed", "true");
    await expect(progress).toHaveAttribute("aria-valuenow", percent);
    await first.click();
    await expect(status).toHaveAttribute("data-status", "completed");
    await expect(completeButton).toBeDisabled();

    // No localStorage phase-progress key — persistence must be server-side.
    const phaseProgressKeys = await page.evaluate(() => {
      const keys: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && /phase|progress|completion/i.test(key)) {
          keys.push(key);
        }
      }
      return keys;
    });
    expect(phaseProgressKeys, "no localStorage keys for phase progress").toEqual([]);
  });
});
