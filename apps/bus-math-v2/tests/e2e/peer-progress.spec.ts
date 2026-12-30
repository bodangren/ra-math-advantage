import { submitForReview } from "./submit-for-review";
import { checkContrast } from "./contrast";
import { expect, test, type APIRequestContext, type Page } from "@playwright/test";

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
  if (!password) throw new Error("Set the local teacher password.");
  await login(request, process.env.BM2_E2E_TEACHER ?? "demo_teacher", password);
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
    const data = { lessonId, phaseNumber, timeSpent: 1, idempotencyKey: crypto.randomUUID() };
    const complete = () => page.request.post("/api/phases/complete", { data });
    let response = await complete();
    // A full year of project setup can fill the per-minute window.
    if (response.status() === 429) {
      const delay = Number(response.headers()["retry-after"]);
      expect(delay).toBeGreaterThan(0);
      expect(delay).toBeLessThanOrEqual(60);
      await new Promise((resolve) => setTimeout(resolve, delay * 1000));
      response = await complete();
    }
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
  await submitForReview(page);
  const pending = page.getByText("Waiting for teacher review · Attempt 1", { exact: true });
  await expect(pending).toBeVisible();
  return pending;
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

test("Lesson 1.7 requires the explanation before independent practice", async ({ page }) => {
  const { checkpoint, url } = await openProject(page, "unit-1-lesson-7");
  await page.goto(url);
  for (const [name, code] of Object.entries({ C5: "A", C10: "L", C14: "E" })) {
    await page.getByRole("combobox", { name, exact: true }).selectOption(code);
  }
  for (const [name, value] of Object.entries({
    B16: "=SUMIF(C2:C14,C16,B2:B14)",
    B17: "=SUMIF(C2:C14,C17,B2:B14)",
    B18: "=B15-B16-B17",
    B19: "=B15",
    B20: "=B16",
  })) {
    await page.getByRole("textbox", { name, exact: true }).fill(value);
  }
  const check = page.getByRole("button", { name: "Check my work" });
  await check.press("Enter");
  await expect(page.getByText("Complete these cells before you continue. B21")).toBeVisible();
  expect(await checkpoint()).not.toBe("completed");
  const next = page.getByRole("button", { name: "Next Phase" });
  await expect(next).toBeDisabled();
  await page
    .getByRole("textbox", { name: "B21", exact: true })
    .fill("Both bars stay the same. Cash increases and receivables decrease by $100.");
  await check.press("Enter");
  await expect(page.getByText("The account codes and formula links are correct.")).toBeVisible();
  await expect.poll(checkpoint).toBe("completed");
  await expect(next).toBeEnabled();
  await next.press("Enter");
  await expect(page).toHaveURL(/unit-1-lesson-7\?phase=4/);
  await expect(page.getByRole("button", { name: "Submit for review" })).toBeVisible();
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
  const submit = page.getByRole("button", { name: "Submit feedback" });
  await expect(submit).toBeDisabled();
  const group = page.getByLabel("Group you review");
  await group.fill("Team 2");
  await submit.click();
  const saved = page.getByRole("button", { name: "Feedback saved" });
  await expect(saved).toBeDisabled();
  expect(writes).toEqual(["response"]);
  expect(await checkpoint()).not.toBe("completed");
  await page.reload();
  await expect(saved).toBeDisabled();
  await expect(group).toHaveValue("Team 2");
  await expect(group).not.toBeEditable();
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
      await submitForReview(page);
      await expect(
        page.getByText("Waiting for teacher review · Attempt 1", { exact: true }),
      ).toBeVisible();
      await expect.poll(checkpoint).toBe("completed");
      expect(writes).toEqual([...quizzes.map(() => "response"), "workbook", "progress"]);
      stop();
    });
  }
});

// Run with NODE_OPTIONS="--import tsx". Use the local fixture only.
test("all project stages restore this student's previous work without a grade", async ({
  page,
  request,
}) => {
  test.setTimeout(240000);
  const { buildPublishedCurriculumManifest } =
    await import("../../lib/curriculum/published-manifest");
  const { spreadsheetActivityPropsSchemas } =
    await import("../../lib/schemas/activities-spreadsheet");
  await login(
    request,
    process.env.BM2_E2E_TEACHER ?? "demo_teacher",
    process.env.BM2_E2E_TEACHER_PASSWORD!,
  );
  const created = await request.post("/api/users/create-student", {
    data: { username: "bm2_project_" + Date.now(), displayName: "Project learner" },
  });
  expect(created.status()).toBe(201);
  const learner = await created.json();
  await login(page.request, learner.username, learner.password);
  const feedback = "Explain how the supplies expense changed July income.";
  const { lessons } = buildPublishedCurriculumManifest();
  for (let unit = 1; unit <= 8; unit++) {
    let previous: (string | number)[][] = [];
    for (const lesson of lessons.filter(
      (l) => l.unitNumber === unit && l.lessonType === "project_sprint",
    )) {
      await test.step(lesson.slug, async () => {
        const { initialData, targetCells, sheets } = spreadsheetActivityPropsSchemas[
          "spreadsheet-evaluator"
        ].parse(lesson.activities.find((a) => a.props.teacherReview)!.props);
        if (!initialData) throw new Error("Missing project workbook for " + lesson.slug);
        const { url, stop, writes } = await openProject(page, lesson.slug);
        const loading = page.waitForResponse(
          (r) =>
            r.request().method() === "GET" &&
            r.url().endsWith("/submit") &&
            r.url().includes("/activities/spreadsheet/"),
        );
        await page.goto(url);
        const response = await loading;
        if (previous.length) {
          expect(response.ok()).toBe(true);
          const restored = await response.json();
          expect(restored).toMatchObject({ attempts: 0, attemptHistory: [], isCompleted: false });
          expect(restored.review).toBeUndefined();
          expect(
            restored.spreadsheetData.map((row: { value: string | number }[]) =>
              row.map((c) => c.value),
            ),
          ).toEqual([...previous, initialData.at(-1)!.map((c) => c.value)]);
          const link = page.getByRole("link", { name: /previous workbook/i });
          await expect(link).toHaveAttribute(
            "href",
            "/student/lesson/unit-" + unit + "-lesson-" + (lesson.orderIndex - 1) + "?phase=3",
          );
          await expect(link).toHaveAttribute("target", "_blank");
          if (unit === 2 && lesson.orderIndex === 9) {
            const opening = page.waitForEvent("popup");
            await link.click();
            const prior = await opening;
            await expect(prior.getByRole("region", { name: "Teacher feedback" })).toContainText(
              feedback,
            );
            await prior.close();
            await expect(page.getByRole("region", { name: "Teacher feedback" })).toHaveCount(0);
          }
        } else expect(response.status()).toBe(404);

        const next = initialData.map((row, r) => previous[r] ?? row.map((c) => c.value));
        let offset = 0;
        for (const sheet of sheets ?? [{ name: "", rows: initialData.length }]) {
          if (offset + sheet.rows > previous.length && sheet.name)
            await page.getByRole("button", { name: sheet.name, exact: true }).click();
          for (let r = 0; r < sheet.rows; r++, offset++) {
            if (offset < previous.length) continue;
            for (const [col, cell] of initialData[offset].entries()) {
              if (cell.readOnly) continue;
              const address = coordinatesToA1(offset, col);
              const t = targetCells.find((t) => t.cell === address);
              const value = String(
                t?.expectedFormula ??
                  t?.expectedValue ??
                  "My evidence for " + lesson.slug + " " + address,
              );
              const name = coordinatesToA1(r, col);
              const input = page.getByRole(cell.className === "category" ? "combobox" : "textbox", {
                name,
                exact: true,
              });
              if (cell.className === "category") await input.selectOption(value);
              else await input.fill(value);
              next[offset][col] = value;
            }
          }
        }
        const receipt = page.waitForResponse(
          (r) => r.request().method() === "POST" && r.url().endsWith("/submit"),
        );
        await submitForReview(page);
        const { attemptId } = await (await receipt).json();
        await expect(
          page.getByText("Waiting for teacher review · Attempt 1", { exact: true }),
        ).toBeVisible();
        expect(writes.filter((w) => w === "workbook")).toHaveLength(1);
        if (unit === 2 && lesson.orderIndex === 8) {
          const grade = await request.post("/api/teacher/workbook-grades", {
            data: { attemptId, decision: "override", score: 1, studentFeedback: feedback },
          });
          expect(grade.status()).toBe(200);
        }
        stop();
        previous = next;
      });
    }
  }
});
