import { expect, test, type Page } from "@playwright/test";
import { checkContrast } from "./contrast";

test.use({ trace: "off", screenshot: "off", video: "off" });

async function checkNavigation(page: Page, signedIn: boolean) {
  const header = page.getByRole("banner");
  const footer = page.getByRole("contentinfo");
  const signIn = header.getByRole("link", { name: "Sign in", exact: true });
  const account = header.locator("details:has([data-testid=logout-button]) summary");
  if (signedIn) await expect(account).toBeVisible();
  else await expect(signIn).toBeVisible();
  for (const width of [1366, 390, 768, 1024, 1152]) {
    await page.setViewportSize({ width, height: 844 });
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      await expect(page.locator("html")).toHaveClass(new RegExp(colorScheme));
      await page.mouse.move(0, 0);
      await expect(header).toBeVisible();
      expect(await header.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
      if (!signedIn) {
        await checkContrast(signIn);
        await signIn.hover();
        await checkContrast(signIn);
        await page.mouse.move(0, 0);
      }
      const menu = header.locator('summary[aria-label="Course menu"]');
      const mobile = width < 1152;
      if (mobile) {
        await expect(menu).toBeVisible();
        await menu.press("Enter");
      }
      const links = header
        .getByRole("navigation", { name: mobile ? "Course navigation" : "Main navigation" })
        .getByRole("link");
      await expect(links).toHaveCount(6);
      for (const link of await links.all()) {
        await expect(link).toBeVisible();
        await checkContrast(link);
      }
      if (mobile) {
        await links.first().press("Escape");
        await expect(menu).toBeFocused();
      }
      if (signedIn) {
        await account.press("Enter");
        const dashboard = header.getByRole("link", { name: "Dashboard", exact: true });
        await expect(dashboard).toHaveAttribute("href", "/teacher/dashboard");
        await checkContrast(dashboard);
        await dashboard.press("Escape");
        await expect(account).toBeFocused();
      }
      const quickLinks = footer.getByRole("link");
      await expect(quickLinks).toHaveCount(7);
      for (const link of await quickLinks.all()) await checkContrast(link);
    }
  }
}

test("public and teacher links stay readable in the course header and footer", async ({
  page,
  baseURL,
}) => {
  test.skip(process.env.BM2_E2E_LAYOUT !== "1", "Use the local classroom fixture.");
  expect(baseURL).toBe("https://127.0.0.1:35265");
  expect(process.env.NEXT_PUBLIC_CONVEX_URL).toBe("http://127.0.0.1:35260");
  const password = process.env.BM2_E2E_TEACHER_PASSWORD;
  if (!password) throw new Error("Set the local teacher password.");
  await page.goto("/search");
  await checkNavigation(page, false);
  const response = await page.request.post("/api/auth/login", {
    data: { username: process.env.BM2_E2E_TEACHER ?? "demo_teacher", password },
    maxRedirects: 0,
  });
  expect(response.status()).toBe(200);
  await page.goto("/teacher/dashboard");
  await checkNavigation(page, true);
});

test("the student can open each course destination from a lesson", async ({
  page,
  baseURL,
  request,
}) => {
  test.skip(process.env.BM2_E2E_LAYOUT !== "1", "Use the local classroom fixture.");
  expect(baseURL).toBe("https://127.0.0.1:35265");
  expect(process.env.NEXT_PUBLIC_CONVEX_URL).toBe("http://127.0.0.1:35260");
  const password = process.env.BM2_E2E_TEACHER_PASSWORD;
  if (!password) throw new Error("Set the local teacher password.");
  const setup = await request.post("/api/auth/login", {
    data: { username: process.env.BM2_E2E_TEACHER ?? "demo_teacher", password },
    maxRedirects: 0,
  });
  expect(setup.status()).toBe(200);
  const create = await request.post("/api/users/create-student", {
    data: { username: "bm2_links_" + Date.now(), displayName: "Course navigation learner" },
    maxRedirects: 0,
  });
  expect(create.status()).toBe(201);
  const student = await create.json();
  const login = await page.request.post("/api/auth/login", {
    data: { username: student.username, password: student.password },
    maxRedirects: 0,
  });
  expect(login.status()).toBe(200);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/student/lesson/unit-1-lesson-3?phase=1");
  const header = page.getByRole("banner");
  await expect(page.getByText("Lesson 3 of 11", { exact: true })).toBeVisible();
  const menu = header.locator('summary[aria-label="Course menu"]');
  await menu.press("Enter", { timeout: 5000 });
  const links = header.getByRole("navigation", { name: "Course navigation" }).getByRole("link");
  const targets = [
    "/",
    "/preface",
    "/curriculum",
    "/capstone",
    "/backmatter/glossary",
    "/search",
    "/student/dashboard",
    "/student/study",
  ];
  await expect(links).toHaveCount(targets.length);
  const paths = await links.evaluateAll((list) => list.map((el) => el.getAttribute("href")));
  expect(paths.sort()).toEqual(targets.sort());
  for (const link of await links.all()) await expect(link).toBeInViewport();
  await header.getByRole("link", { name: "Study", exact: true }).press("Enter");
  await expect(page).toHaveURL(/\/student\/study$/);
  await expect(links).toHaveCount(0);
  await page.setViewportSize({ width: 1366, height: 850 });
  await expect(
    header.getByRole("navigation", { name: "Main navigation" }).getByRole("link"),
  ).toHaveCount(8);
  expect(await header.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});
