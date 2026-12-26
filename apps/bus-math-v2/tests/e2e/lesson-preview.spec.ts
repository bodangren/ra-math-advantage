import { expect, test } from "@playwright/test";

test.use({ trace: "off", screenshot: "off", video: "off" });

for (const role of ["teacher", "admin"]) {
  test(`${role} can preview the peer critique and workbook in Lesson 1.8 without saving`, async ({
    page,
    baseURL,
  }) => {
    test.skip(process.env.BM2_E2E_PREVIEW !== "1", "Use the local demo class.");
    expect(baseURL).toBe("https://127.0.0.1:35265");
    expect(process.env.NEXT_PUBLIC_CONVEX_URL).toBe("http://127.0.0.1:35260");
    const password = process.env[`BM2_E2E_${role.toUpperCase()}_PASSWORD`];
    if (!password) throw new Error(`Set the local demo password for the ${role}.`);
    const login = await page.request.post("/api/auth/login", {
      data: { username: "demo_" + role, password },
      maxRedirects: 0,
    });
    expect(login.status()).toBe(200);
    const session = await page.request.get("/api/auth/session", { maxRedirects: 0 });
    expect((await session.json()).profile?.role).toBe(role);

    const blocked: string[] = [];
    await page.route("**/*", (route) => {
      const request = route.request();
      const { origin, pathname } = new URL(request.url());
      if (origin !== baseURL) return route.abort();
      if (
        pathname.endsWith("/progress") ||
        pathname.startsWith("/api/progress/") ||
        pathname.startsWith("/api/phases/") ||
        pathname.startsWith("/api/activities/spreadsheet/") ||
        (pathname.startsWith("/api/") && request.method() !== "GET")
      ) {
        blocked.push(pathname);
        return route.abort();
      }
      return route.continue();
    });

    await page.goto("/student/lesson/unit-1-lesson-8?phase=3");
    await expect(page.getByText("Teacher preview", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Workbook Structure" })).toBeVisible();
    await expect(page.getByRole("button", { name: /rating [1-5]$/ })).toHaveCount(20);
    await expect(page.getByRole("button", { name: "Balance Check rating 5" })).toBeDisabled();
    await expect(page.locator("textarea[readonly]")).toHaveCount(5);
    await expect(page.getByLabel("Your name (optional)")).toHaveAttribute("readonly", "");
    await expect(page.getByRole("button", { name: "Submit feedback" })).toHaveCount(0);

    const cell = (name: string) => page.getByRole("textbox", { name, exact: true });
    await expect(cell("B18")).toHaveAttribute("readonly", "");
    await cell("B21").press("ArrowDown");
    await expect(cell("B22")).toBeFocused();
    await expect(cell("Formula for B22")).toHaveAttribute("readonly", "");
    await expect(page.getByRole("button", { name: "Submit for review" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Save draft" })).toHaveCount(0);
    await page.getByRole("button", { name: "Next Phase" }).press("Enter");
    await expect(page).toHaveURL(/unit-1-lesson-8\?phase=4$/);
    await expect(page.getByRole("heading", { name: "Review the evidence" })).toBeVisible();
    await page.getByRole("button", { name: /^Phase 1:/ }).press("Enter");
    await expect(page).toHaveURL(/unit-1-lesson-8\?phase=1$/);
    await expect(page.getByRole("heading", { name: "Project brief" })).toBeVisible();
    expect(blocked).toEqual([]);
  });
}
