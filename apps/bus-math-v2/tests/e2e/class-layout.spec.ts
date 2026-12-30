import { expect, test, type APIRequestContext, type Locator, type Page } from "@playwright/test";
import { getGlossaryTermsByUnit } from "../../lib/study/glossary";

test.use({ trace: "off", screenshot: "off", video: "off", serviceWorkers: "block" });
test.describe.configure({ retries: 0 });

test.beforeEach(async ({ baseURL, page }) => {
  test.skip(process.env.BM2_E2E_LAYOUT !== "1", "Use a disposable local class.");
  if (
    !baseURL ||
    baseURL !== process.env.BM2_E2E_BASE_URL ||
    !/^https:\/\/127\.0\.0\.1:\d+$/.test(baseURL) ||
    !/^http:\/\/127\.0\.0\.1:\d+$/.test(process.env.NEXT_PUBLIC_CONVEX_URL ?? "")
  ) {
    throw new Error("Use the local Worker and the local Convex fixture.");
  }
  await page.route("**/*", (route) =>
    new URL(route.request().url()).origin === baseURL ? route.continue() : route.abort(),
  );
});

async function login(request: APIRequestContext, account?: { username: string; password: string }) {
  const { username, password } = account ?? {
    username: process.env.BM2_E2E_TEACHER ?? "demo_teacher",
    password: process.env.BM2_E2E_TEACHER_PASSWORD,
  };
  if (!password) throw new Error("Set the local demo password.");
  const response = await request.post("/api/auth/login", {
    data: { username, password },
    maxRedirects: 0,
  });
  expect(response.status()).toBe(200);
}

async function checkLayout(page: Page, buttons: Locator, count: number) {
  await expect(buttons).toHaveCount(count);
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  for (const width of [390, 1366]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 768 });
    const issues = await buttons.evaluateAll((items) => {
      const root = document.documentElement;
      const errors: string[] = [];
      if (root.scrollWidth > root.clientWidth) errors.push("Page scrolls sideways");
      const boxes = items.map((item) => item.getBoundingClientRect());
      items.forEach((item, i) => {
        const box = boxes[i];
        const parent = (
          item.closest('[role="group"]') ?? item.parentElement!
        ).getBoundingClientRect();
        if (
          !box.width ||
          !box.height ||
          box.left < Math.max(0, parent.left) - 1 ||
          box.right > Math.min(root.clientWidth, parent.right) + 1
        )
          errors.push("Button " + i + " does not fit its container");
        if (
          boxes
            .slice(0, i)
            .some(
              (other) =>
                box.left < other.right &&
                other.left < box.right &&
                box.top < other.bottom &&
                other.top < box.bottom,
            )
        )
          errors.push("Button " + i + " overlaps another button");

        // A centered label can extend past the left edge without increasing scrollWidth.
        const range = document.createRange();
        range.selectNodeContents(item);
        if (
          Array.from(range.getClientRects()).some(
            (line) =>
              line.left < box.left - 1 ||
              line.right > box.right + 1 ||
              line.top < box.top - 1 ||
              line.bottom > box.bottom + 1,
          )
        )
          errors.push("Text extends past button " + i);
      });
      return errors;
    });
    expect.soft(issues, "Button layout at " + width + " px").toEqual([]);
  }
}

test("The four Strategic Actions fit the preface", async ({ page }) => {
  await page.goto("/preface");
  await expect(page.getByText("Strategic Actions", { exact: true })).toBeVisible();
  const actions = page.getByRole("button", {
    name: /^(Request Payment|Negotiate Terms|Line of Credit|Delay Expense)/,
  });
  await checkLayout(page, actions, 4);
});

test("Speed Round shows long definitions and feedback inside the buttons", async ({
  page,
  request,
}) => {
  await login(request);
  const created = await request.post("/api/users/create-student", {
    data: { username: "bm2_layout_" + Date.now(), displayName: "Layout learner" },
    maxRedirects: 0,
  });
  expect(created.status()).toBe(201);
  const student = await created.json();
  await login(page.request, student);

  // All Unit 5 definitions are long enough to wrap on a phone, in any shuffle.
  await page.goto("/student/study/speed-round?unit=5");
  await expect(
    page.locator("header details:has([data-testid=logout-button]) summary"),
  ).toBeVisible();
  await page.getByRole("button", { name: "Start", exact: true }).press("Enter");
  await expect(page.getByRole("timer")).toBeVisible();
  const prompt = page.locator("h2[tabindex]");
  const choices = prompt.locator("..").getByRole("button").filter({ hasText: /.{60}/ });
  await checkLayout(page, choices, 4);
  const text = await prompt.innerText();
  const term = getGlossaryTermsByUnit(5).find((item) => item.term_en === text);
  expect(term).toBeDefined();
  const wrong = (await choices.allTextContents()).findIndex((option) => option !== term!.def_en);
  await choices.nth(wrong).press("Enter");
  await expect(page.getByText("Your answer was incorrect")).toBeVisible();
  await expect(page.getByText("Correct answer", { exact: true })).toBeVisible();
  await checkLayout(page, choices, 4);
});

test("All Lesson 1.1 exit ticket options fit inside the quiz", async ({ page }) => {
  // Teacher preview opens the published quiz without writing student progress.
  await login(page.request);
  await page.goto("/student/lesson/unit-1-lesson-1?phase=5");
  await expect(page.getByText("Teacher preview", { exact: true })).toBeVisible();
  const questions = page.getByRole("group", { name: /^Question [1-5]$/ });
  await expect(questions).toHaveCount(5);
  const choices = questions.getByRole("button");
  const longAnswer = choices.filter({
    hasText: "Something the business owns or controls that has economic value",
  });
  await expect(longAnswer).toBeVisible();
  await checkLayout(page, choices, 18);
  await longAnswer.press("Enter");
  await expect(longAnswer).toHaveAttribute("aria-pressed", "true");
  await checkLayout(page, choices, 18);
});
