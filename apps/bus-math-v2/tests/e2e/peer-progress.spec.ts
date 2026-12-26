import { expect, test, type APIRequestContext, type Locator, type Page } from "@playwright/test";

import { coordinatesToA1 } from "../../components/activities/spreadsheet/SpreadsheetHelpers";

test.use({ trace: "off", screenshot: "off", video: "off" });

let student: { username: string; password: string };
async function login(request: APIRequestContext, username: string, password: string) {
  const response = await request.post("/api/auth/login", {
    data: { username, password },
    maxRedirects: 0,
  });
  expect(response.status()).toBe(200);
}

test.beforeAll(async ({ request, baseURL }) => {
  test.skip(process.env.BM2_E2E_PEER !== "1", "Use the local demo class with manual grading.");
  expect(baseURL).toBe("https://127.0.0.1:35265");
  expect(process.env.NEXT_PUBLIC_CONVEX_URL).toBe("http://127.0.0.1:35260");
  const password = process.env.BM2_E2E_TEACHER_PASSWORD;
  if (!password) throw new Error("Set the local demo teacher password.");
  await login(request, "demo_teacher", password);
  const created = await request.post("/api/users/create-student", {
    data: { username: "bm2_peer_" + Date.now(), displayName: "Peer review learner" },
  });
  expect(created.status()).toBe(201);
  student = await created.json();
});
test.beforeEach(async ({ page }) => {
  await login(page.request, student.username, student.password);
});

async function openProject(page: Page, lessonId: string, phase = 3) {
  for (let phaseNumber = 1; phaseNumber < phase; phaseNumber++) {
    const response = await page.request.post("/api/phases/complete", {
      data: { lessonId, phaseNumber, timeSpent: 1, idempotencyKey: crypto.randomUUID() },
    });
    expect(response.status()).toBe(200);
  }

  const checkpoint = async () => {
    const response = await page.request.get("/api/lessons/" + lessonId + "/progress");
    expect(response.status()).toBe(200);
    const { phases } = await response.json();
    return phases.find((row: { phaseNumber: number }) => row.phaseNumber === phase).status;
  };

  const writes: string[] = [];
  const track = (request: import("@playwright/test").Request) => {
    if (request.method() !== "POST") return;
    const path = new URL(request.url()).pathname;
    if (path === "/api/progress/assessment") writes.push("response");
    if (path.endsWith("/submit")) writes.push("workbook");
    if (path === "/api/phases/complete") writes.push("progress");
  };
  page.on("request", track);
  return {
    writes,
    checkpoint,
    stop: () => page.off("request", track),
    url: "/student/lesson/" + lessonId + "?phase=" + phase,
  };
}

async function submitWorkbook(page: Page, lesson = 8) {
  for (const [name, code] of Object.entries({ C5: "A", C10: "L", C14: "E" })) {
    await page.getByRole("combobox", { name, exact: true }).selectOption(code);
  }
  const entries = {
    B15: "=SUMIF(C2:C14,C15,B2:B14)",
    B16: "=SUMIF(C2:C14,C16,B2:B14)",
    B17: "=SUMIF(C2:C14,C17,B2:B14)",
    B18: "=B15-B16-B17",
    B19: "=B15",
    B20: "=B16",
    B21: "Both bars stay the same. Cash increases and receivables decrease by $100.",
    ...(lesson >= 9 ? { B23: "I used the suggestion to label both bars." } : {}),
    ...(lesson === 10 ? { B24: "The sides agree. B18 is the difference." } : {}),
    B22: "I classified prepaid rent in C5 as an asset and checked the SUMIF total in B15.",
  };
  for (const [name, value] of Object.entries(entries)) {
    await page.getByRole("textbox", { name, exact: true }).fill(value);
  }
  await page.getByRole("button", { name: "Submit for review" }).click();
  const pending = page.getByText("Waiting for teacher review · Attempt 1", { exact: true });
  await expect(pending).toBeVisible();
  return pending;
}

// Let Chrome resolve the theme colors, including OKLCH, to sRGB.
async function checkContrast(text: Locator) {
  const ratio = await text.evaluate((el) => {
    const ctx = document.createElement("canvas").getContext("2d")!;
    const light = (color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data, (v) => {
        const c = v / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return r * 0.2126 + g * 0.7152 + b * 0.0722;
    };
    let box = el;
    while (box.parentElement && getComputedStyle(box).backgroundColor === "rgba(0, 0, 0, 0)")
      box = box.parentElement;
    const fg = light(getComputedStyle(el).color),
      bg = light(getComputedStyle(box).backgroundColor);
    return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
  });
  expect(ratio).toBeGreaterThanOrEqual(4.5);
}

test("Lesson 1.2 waits for Submit and marks each misplaced note", async ({ page }) => {
  const { writes, url } = await openProject(page, "unit-1-lesson-2");
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto(url);
  await expect(page.locator("html")).toHaveClass(/dark/);
  const notes = page.getByRole("group", { name: /^Place / });
  await expect(notes).toHaveCount(11);
  for (let i = 0; i < 11; i++) {
    await notes
      .first()
      .getByRole("button", { name: /^asset$/i })
      .press("Enter");
  }
  const submit = page.getByRole("button", { name: "Submit", exact: true });
  await expect(submit).toBeEnabled();
  await page.getByRole("button", { name: "Remove Accounts Payable" }).press("Enter");
  await expect(submit).toBeDisabled();
  await notes
    .first()
    .getByRole("button", { name: /^liability$/i })
    .press("Enter");
  const sorted = page.locator("[data-rfd-drag-handle-draggable-id]");
  await expect(sorted).toHaveCount(11);
  for (const width of [1366, 390]) {
    await page.setViewportSize({ width, height: 844 });
    expect(
      await sorted.evaluateAll((items) =>
        items.every((item) => {
          const [label, amount] = item.querySelectorAll("span");
          return (
            label.getBoundingClientRect().bottom <= amount.getBoundingClientRect().top &&
            item.scrollWidth <= item.clientWidth + 1
          );
        }),
      ),
    ).toBe(true);
    await checkContrast(sorted.first().locator("span").first());
  }
  expect(writes).toEqual([]);
  await submit.press("Enter");
  await expect(page.getByRole("button", { name: "Submitted", exact: true })).toBeDisabled();
  await expect(page.getByText("Incorrect", { exact: true })).toHaveCount(6);
  expect(writes.filter((x) => x === "response")).toHaveLength(1);
});

test("Lesson 1.8 saves both activities once and retries only the progress update", async ({
  page,
}) => {
  const { writes, checkpoint, url } = await openProject(page, "unit-1-lesson-8");
  await page.route(
    "**/api/phases/complete",
    (route) => route.fulfill({ status: 503, json: { error: "Internal server error" } }),
    { times: 1 },
  );
  await page.emulateMedia({ colorScheme: "dark" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url);
  await expect(page.locator("html")).toHaveClass(/dark/);
  await checkContrast(page.locator("label[for=r1-comment]"));
  const comments = [
    "The chart uses both totals.",
    "B18 shows a zero difference.",
    "Check the negative balance in B7.",
    "Label the bars and link B19 to B15.",
  ];
  const ratings = page.getByRole("button", { name: / rating 5$/ });
  await expect(ratings).toHaveCount(4);
  for (const [index, comment] of comments.entries()) {
    await ratings.nth(index).press("Enter");
    await page.locator("#r" + (index + 1) + "-comment").fill(comment);
  }
  await page.getByRole("button", { name: "Submit feedback" }).click();
  const saved = page.getByRole("button", { name: "Feedback saved" });
  await expect(saved).toBeDisabled();
  expect(writes).toEqual(["response"]);
  expect(await checkpoint()).not.toBe("completed");
  await page.reload();
  await expect(saved).toBeDisabled();
  await expect(page.locator("#r2-comment")).toHaveValue(comments[1]);
  await expect(ratings.nth(1)).toHaveAttribute("aria-pressed", "true");
  const pending = await submitWorkbook(page);
  const failure = page.getByText("Your work is saved. We could not update your progress.");
  await expect(failure).toBeVisible();
  await expect(page.getByText("Internal server error")).toHaveCount(0);
  expect(writes).toEqual(["response", "workbook", "progress"]);
  expect(await checkpoint()).not.toBe("completed");
  await page.getByRole("button", { name: "Update progress" }).press("Enter");
  await expect.poll(checkpoint).toBe("completed");
  await expect(failure).toHaveCount(0);
  await page.reload();
  await expect(saved).toBeDisabled();
  await expect(pending).toBeVisible();
  expect(await checkpoint()).toBe("completed");
  expect(writes).toEqual(["response", "workbook", "progress", "progress"]);
});

for (const lesson of [9, 10]) {
  test(
    "Lesson 1." + lesson + " restores the workbook first and waits for a complete reflection",
    async ({ page }) => {
      const { writes, checkpoint, url } = await openProject(page, "unit-1-lesson-" + lesson);
      await page.goto(url);
      const pending = await submitWorkbook(page, lesson);
      const claim = "Assets cover liabilities.";
      await page.locator("#p1").fill(claim);
      const save = page.getByRole("button", { name: "Save Reflection" });
      await save.click();
      await expect(page.getByRole("button", { name: "Draft saved" })).toBeDisabled();
      expect(writes).toEqual(["workbook", "response"]);
      expect(await checkpoint()).not.toBe("completed");
      await page.reload();
      await expect(pending).toBeVisible();
      await expect(page.locator("#p1")).toHaveValue(claim);
      await expect(page.getByText("1 of 2 required activities complete.")).toBeVisible();
      await page.locator("#p2").fill("B15 exceeds B16 by the amount of equity.");
      await page.locator("#p3").fill("The owner has a positive stake.");
      await save.click();
      await expect.poll(checkpoint).toBe("completed");
      await page.reload();
      await expect(page.locator("#p3")).toHaveValue("The owner has a positive stake.");
      await expect(pending).toBeVisible();
      expect(writes).toEqual(["workbook", "response", "response", "progress"]);
    },
  );
}

// Run with NODE_OPTIONS="--import tsx" to load the local curriculum JSON.
// The test runner reads the offline examples. The student receives the normal lesson.
test("all eight unit assessments wait for every quiz and the submitted workbook", async ({
  page,
}) => {
  test.setTimeout(240000);
  const { buildPublishedCurriculumManifest } =
    await import("../../lib/curriculum/published-manifest");
  const { prepareGradingCase } = await import("../../scripts/check-workbook-grading");
  const { lessons } = buildPublishedCurriculumManifest();
  for (let unit = 1; unit <= 8; unit++) {
    await test.step("Unit " + unit, async () => {
      const lesson = lessons.find((item) => item.unitNumber === unit && item.orderIndex === 11)!;
      const { url, checkpoint, writes, stop } = await openProject(page, lesson.slug, 2);
      await page.goto(url);
      const quizzes = lesson.activities.filter(
        (a) => a.componentKey === "comprehension-quiz" || a.componentKey === "tiered-assessment",
      );
      expect(quizzes).toHaveLength(unit === 1 ? 3 : 1);
      const groups = page.getByRole("group", { name: /^Question [0-9]+$/ });
      const passed = page.getByText("Passed.", { exact: true });
      const questions = quizzes.map(
        (a) => a.props.questions as { text: string; correctAnswer: string | number }[],
      );
      await expect(groups).toHaveCount(questions.flat().length);
      for (const [i, quiz] of questions.entries()) {
        for (const question of quiz) {
          const group = groups.filter({ hasText: question.text });
          const field = group.getByRole("textbox");
          const value = String(question.correctAnswer);
          if (await field.count()) await field.fill(value);
          else await group.getByRole("button", { name: value, exact: true }).click();
        }
        await page.getByRole("button", { name: "Submit answers", exact: true }).first().click();
        await expect(passed).toHaveCount(i + 1);
      }
      expect(writes).toEqual(quizzes.map(() => "response"));
      await page.reload();
      await expect(passed).toHaveCount(quizzes.length);
      expect(await checkpoint()).not.toBe("completed");
      const { input } = prepareGradingCase((unit - 1) * 3, lessons);
      let row = 0;
      for (const sheet of input.sheets ?? [{ name: "", rows: input.spreadsheetData.length }]) {
        if (sheet.name) await page.getByRole("button", { name: sheet.name, exact: true }).click();
        for (let r = 0; r < sheet.rows; r++, row++) {
          for (const [c, cell] of input.spreadsheetData[row].entries()) {
            if (!cell || cell.readOnly || cell.value === input.initialData[row][c]?.value) continue;
            const name = coordinatesToA1(r, c);
            const value = String(cell.value);
            if (cell.className === "category")
              await page.getByRole("combobox", { name, exact: true }).selectOption(value);
            else await page.getByRole("textbox", { name, exact: true }).fill(value);
          }
        }
      }
      await page.getByRole("button", { name: "Submit for review" }).click();
      await expect(
        page.getByText("Waiting for teacher review · Attempt 1", { exact: true }),
      ).toBeVisible();
      await expect.poll(checkpoint).toBe("completed");
      expect(writes).toEqual([...quizzes.map(() => "response"), "workbook", "progress"]);
      stop();
    });
  }
});
