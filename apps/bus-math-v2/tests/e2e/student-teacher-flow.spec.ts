import { earlyCapstone } from "../../lib/curriculum/workbooks/capstone-early";
import { lateCapstone } from "../../lib/curriculum/workbooks/capstone-late";
import { presentationRecord } from "../../lib/curriculum/workbooks/capstone-presentation";
import { capstone } from "../../lib/curriculum/workbooks/units78";
import { capstoneWeeks } from "../../lib/curriculum/capstone-weeks";
import {
  capstoneSlug,
  finalPlanEvidence,
  weeklyJournals,
} from "../../lib/curriculum/capstone-calendar";
import { a1ToCoordinates } from "../../lib/activities/cell-address";
import { test, expect, type Page } from "@playwright/test";
import { getGlossaryTermsByUnit } from "../../lib/study/glossary";
import { normalBalanceFamily } from "../../lib/practice/engine/families/normal-balance";
import { classificationFamily } from "../../lib/practice/engine/families/classification";
import { practiceItems } from "../../lib/practice-tests/items";
import { ConvexHttpClient } from "convex/browser";
import { makeFunctionReference } from "convex/server";

// The teacher and student flows can show one-time login cards.
test.use({ trace: "off", screenshot: "off", video: "off" });

async function login(page: Page, username: string, password: string) {
  const loginResponse = await page.request.post("/api/auth/login", {
    data: { username, password },
  });
  expect(loginResponse.status()).toBe(200);
  const session = await page.request.get("/api/auth/session");
  expect((await session.json()).authenticated).toBe(true);
}

async function checkRosterCreation(teacher: Page) {
  expect(new URL(process.env.BM2_E2E_BASE_URL!).hostname).toBe("127.0.0.1");
  const page = await teacher.context().newPage();
  const stamp = Date.now();
  const single = "Local Learner " + stamp;
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const accounts = async () => {
    const summary = page.locator("summary").filter({ hasText: "Accounts" });
    if ((await summary.count()) && !(await button("Create Student").isVisible()))
      await summary.press("Enter");
  };
  const closeSheet = async (count: number) => {
    const sheet = page.getByRole("dialog", { name: "Student credentials" });
    await expect(sheet).toBeVisible({ timeout: 30000 });
    await expect(sheet.locator("section > p")).toContainText("Class Business Math");
    await expect(button("Print")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(sheet).toBeVisible();
    await expect(sheet.locator("article")).toHaveCount(count);
    expect(await sheet.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
    await button("Close").press("Enter");
    await expect(button("Keep sheet open")).toBeFocused();
    await button("Keep sheet open").press("Enter");
    await expect(button("Close")).toBeFocused();
    await button("Close").press("Enter");
    await button("Close sheet").press("Enter");
    await expect(sheet).toHaveCount(0);
  };
  try {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/teacher");
    const roster = page.getByRole("list", { name: "Students" }).getByRole("listitem");
    const previous = await roster.count();
    await accounts();
    await button("Create Student").press("Enter");
    await button("Create student account").press("Enter");
    await expect(page.getByText("Enter a first name or a display name.")).toBeVisible();
    await page.getByLabel("Display name", { exact: true }).fill(single);
    await button("Create student account").press("Enter");
    await closeSheet(1);
    await expect(page.getByRole("link", { name: single, exact: true })).toBeVisible();
    await accounts();
    await button("Bulk Import").press("Enter");
    const names = page.getByLabel("Student Names", { exact: true });
    await names.fill(Array(101).fill("Test Member").join("\n"));
    await button("Next: Review").press("Enter");
    await expect(page.getByText("Enter up to 100 names at a time.")).toBeVisible();
    const batch = Array.from({ length: 24 }, (_, index) => "Learner" + index + " Class" + stamp);
    await names.fill([...batch, "Remove Example"].join("\n"));
    await button("Next: Review").press("Enter");
    await button("Remove row 25 for Remove Example").press("Enter");
    await button("Create 24 Accounts").press("Enter");
    await closeSheet(24);
    await expect(roster).toHaveCount(previous + 25, { timeout: 15000 });
    for (const name of batch)
      await expect(page.getByRole("link", { name, exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      390,
    );
  } finally {
    await page.close({ runBeforeUnload: false });
  }
}

async function checkTeacherPlan(page: Page) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/teacher/units/1");
  await page.getByRole("link", { name: "L1", exact: true }).press("Enter");
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText(/Unit 1, Lesson 1:/);
  await expect(page.getByRole("button", { name: "Previous lesson" })).toBeDisabled();
  await expect(page.locator("main")).not.toContainText(/##|\*\*|Teaching Tips|Content coming soon/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.getByRole("combobox", { name: "Go to lesson" }).selectOption("3");
  await expect(heading).toHaveText(/Unit 1, Lesson 3:/);
  await expect(page.getByRole("table").first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("table").first()).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Go to lesson" })).toHaveCount(0);
  await expect(page.locator(".teacher-lesson-plan button:visible")).toHaveCount(0);
  await page.emulateMedia({ media: "screen" });
  await page.getByRole("combobox", { name: "Go to lesson" }).selectOption("11");
  await expect(heading).toHaveText(/Unit 1, Lesson 11:/);
  await expect(page.getByRole("button", { name: "Next lesson" })).toBeDisabled();
  await page.getByRole("button", { name: "Previous lesson" }).press("Enter");
  await expect(heading).toHaveText(/Unit 1, Lesson 10:/);
  await page.getByRole("combobox", { name: "Go to lesson" }).selectOption("3");
  await expect(heading).toHaveText(/Unit 1, Lesson 3:/);
  await page.getByRole("button", { name: "Next lesson" }).press("Enter");
  await expect(heading).toHaveText(/Unit 1, Lesson 4:/);
  const preview = page.locator('a[href="/student/lesson/unit-1-lesson-4?phase=3"]').first();
  await expect(preview).toHaveAccessibleName(/Preview as student.+/);
  await expect(page.locator("main a[download],main input[type=file]")).toHaveCount(0);
  await preview.press("Enter");
  await expect(page).toHaveURL(/unit-1-lesson-4[?]phase=3/);
  await page.setViewportSize({ width: 1280, height: 800 });
}

async function checkStandards(page: Page, studentId: string) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/teacher/competency");
  await expect(page.getByRole("heading", { name: "Class standards" })).toBeVisible();
  await expect(page.getByText(/85 course standards/)).toBeVisible();
  await expect(page.getByRole("link", { name: /56 individual skills/ })).toHaveAttribute(
    "href",
    "/teacher/skills",
  );
  const groups = page.locator("main details");
  await expect(groups).toHaveCount(9);
  const first = groups.first();
  if (!(await first.evaluate((el) => el.hasAttribute("open"))))
    await first.locator("summary").press("Enter");
  const unit = page.getByRole("table", { name: "Unit 1", exact: true });
  await expect(unit).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await unit.getByRole("button", { name: "Sort by student name" }).press("Enter");
  await expect(unit.locator("th").first()).toHaveAttribute("aria-sort", "descending");
  await unit.locator('a[href="/teacher/students/' + studentId + '/competency"]').press("Enter");
  await expect(page.getByRole("heading", { name: "Student standards" })).toBeVisible();
  await expect(page.getByRole("link", { name: /56 individual skills/ })).toHaveAttribute(
    "href",
    "/teacher/skills?studentId=" + studentId,
  );
  await expect(page.locator("main summary").filter({ hasText: "Capstone" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.setViewportSize({ width: 1280, height: 800 });
}

async function checkRosterStudent(
  page: Page,
  displayName: string,
  studentId: string,
  lessonId: string,
) {
  const target = "/teacher/students/" + studentId;
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/teacher/dashboard");
  const pending = page.getByRole("link", { name: /^\d+ workbooks? to review$/ });
  await expect(pending).toBeVisible();
  const count = Number.parseInt(await pending.innerText(), 10);
  expect(count).toBeGreaterThan(0);
  await page.getByRole("searchbox", { name: "Find a student" }).fill(displayName);
  const list = page.getByRole("list", { name: "Students" });
  await expect(list.getByRole("listitem")).toHaveCount(1);
  await expect(list.getByText("1 pending workbook", { exact: true })).toBeVisible();
  await expect(list.getByText("Recent progress", { exact: true })).toBeVisible();
  const student = list.getByRole("link", { name: displayName, exact: true });
  await expect(student).toHaveAttribute("href", target);
  await student.press("Enter");
  await expect(page).toHaveURL(target);
  await expect(page.getByRole("link", { name: "Open lesson plan", exact: true })).toHaveAttribute(
    "href",
    "/teacher/units/2/lessons/" + lessonId,
  );
  await expect(page.getByRole("link", { name: "Competency details" })).toHaveAttribute(
    "href",
    target + "/competency",
  );
  await expect(
    page
      .getByRole("navigation", { name: "Student reports" })
      .getByRole("link", { name: "Skill progress" }),
  ).toHaveAttribute("href", "/teacher/skills?studentId=" + studentId + "&unit=2");
  await expect(page.locator("main a[href^='/student/']")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.getByRole("link", { name: "Back to dashboard" }).press("Enter");
  await pending.press("Enter");
  await expect(page.getByRole("heading", { name: "Pending workbooks" })).toBeVisible();
  await expect(
    page
      .getByRole("navigation", { name: "Pending attempts" })
      .getByText(displayName, { exact: true }),
  ).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 800 });
  return count;
}

async function checkLessonSignIn(page: Page, student: { username: string; password: string }) {
  expect(new URL(process.env.BM2_E2E_BASE_URL!).hostname).toBe("127.0.0.1");
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/curriculum");
  const links = page.locator("section[id^='unit-'] a[href^='/student/lesson/']");
  await expect(links).toHaveCount(101);
  const destinations = await links.evaluateAll((nodes) =>
    nodes.map((node) => node.getAttribute("href")),
  );
  expect(new Set(destinations).size).toBe(101);
  expect(destinations.at(-1)).toBe("/student/lesson/capstone-investor-ready-plan");
  await expect(page.getByRole("navigation", { name: "Units" }).getByText("Capstone")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await links.nth(2).press("Enter");
  await expect(page).toHaveURL(/auth\/login\?redirect=/);
  const destination = new URL(page.url()).searchParams.get("redirect");
  expect(destination).toBe(destinations[2]);
  const phasePath = destination + "?phase=1";
  await page.goto(phasePath);
  await expect(page.getByRole("button", { name: "Login", exact: true })).toBeVisible();
  expect(new URL(page.url()).searchParams.get("redirect")).toBe(phasePath);
  await page.locator("#username").fill(student.username);
  await page.locator("#password").fill(student.password);
  await page.getByRole("button", { name: "Login", exact: true }).press("Enter");
  await expect(page).toHaveURL(phasePath);
  await expect(page.getByText("Phase complete", { exact: true })).toBeVisible();
  await expect(page.getByText("Lesson 3 of 11")).toBeVisible();
  await page
    .getByRole("navigation", { name: "Breadcrumb" })
    .getByRole("link", { name: "Unit 1" })
    .press("Enter");
  await expect(page.locator("#unit-1[open] summary")).toBeFocused();
  await expect(page.getByRole("link", { name: "Resume Lesson", exact: true })).toHaveAttribute(
    "href",
    destination!,
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await page.setViewportSize({ width: 1280, height: 800 });
}

async function checkLessonFinish(page: Page, resumeLesson: string) {
  const path = "/student/lesson/unit-2-lesson-1";
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/student/dashboard");
  await expect(page.getByRole("link", { name: "Resume Lesson", exact: true })).toHaveAttribute(
    "href",
    path,
  );
  await expect(page.locator("details[open]")).toHaveCount(1);
  await page.getByRole("link", { name: "Resume Lesson", exact: true }).press("Enter");
  await expect(page.getByText("Submit the activity above to continue.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Next Phase" })).toBeDisabled();
  await page.getByRole("textbox").fill("724");
  await page.getByRole("button", { name: "Submit answers", exact: true }).press("Enter");
  await expect(page.getByText("Passed.")).toBeVisible();
  const nextPhase = page.getByRole("button", { name: "Next Phase" });
  await expect(nextPhase).toBeEnabled();
  await nextPhase.press("Enter");
  await expect(page).toHaveURL(path + "?phase=6");
  await expect(page.getByText("Lesson complete", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Next Phase" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Resume lesson/i })).toHaveAttribute(
    "href",
    "/student/lesson/" + resumeLesson,
  );
  await expect(page.getByRole("link", { name: /Next lesson/i })).toHaveAttribute(
    "href",
    "/student/lesson/unit-2-lesson-2",
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await page
    .getByRole("navigation", { name: "Breadcrumb" })
    .getByRole("link", { name: "Unit 2" })
    .press("Enter");
  await expect(page.locator("#unit-2[open] summary")).toBeFocused();
  await expect(page.getByText("1 of 101 lessons complete")).toBeVisible();
  await page.locator("#unit-2 a").first().press("Enter");
  await expect(page.getByRole("heading", { name: "Hook", exact: true })).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 800 });
}

async function checkDailyPractice(teacher: Page, student: Page) {
  // Class assignments in this test are only for the disposable local class.
  expect(new URL(process.env.BM2_E2E_BASE_URL!).hostname).toBe("127.0.0.1");
  const fit = async (page: Page) =>
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      390,
    );
  const due = async () => (await (await student.request.get("/api/srs?summary=1")).json()).dueCount;
  const skills = async () => {
    const response = await student.request.get("/api/skills?unit=1");
    expect(response.status()).toBe(200);
    return (await response.json()).skills;
  };
  const initial = await skills();
  expect(initial).toHaveLength(7);
  await teacher.setViewportSize({ width: 390, height: 844 });
  await student.setViewportSize({ width: 390, height: 844 });
  await student.goto("/student/dashboard");
  await expect(student.getByRole("link", { name: /Daily Practice.*0 problems due/ })).toBeVisible();
  await teacher.goto("/teacher/srs");
  const assign = async (topic: string) => {
    await teacher
      .getByRole("combobox", { name: "Practice topic", exact: true })
      .selectOption(topic);
    const response = teacher.waitForResponse(
      (r) => r.url().endsWith("/api/teacher/srs") && r.request().method() === "POST",
    );
    await teacher.getByRole("button", { name: "Assign practice", exact: true }).press("Enter");
    const saved = await response;
    expect(saved.status()).toBe(200);
    return (await saved.json()).affectedCount;
  };
  expect(await assign("normal-balance")).toBeGreaterThan(0);
  expect(await assign("classification")).toBeGreaterThan(0);
  expect(await assign("normal-balance")).toBe(0);
  await expect(teacher.getByText(/Assigned to 0 students/)).toBeVisible();
  await fit(teacher);
  await student.reload();
  await student.getByRole("link", { name: /Daily Practice.*2 problems due/ }).press("Enter");
  await expect(student.getByText("Problem 1 of 2")).toBeVisible();
  const balance = normalBalanceFamily.generate(1, {});
  for (const [i, part] of balance.parts.entries()) {
    const side = i !== 0 ? part.targetId : part.targetId === "credit" ? "debit" : "credit";
    await student.getByTestId(part.id + "-" + side).press("Enter");
  }
  await student.getByRole("button", { name: "Submit Answer" }).press("Enter");
  await expect(student.getByText("Review saved.")).toBeVisible();
  await expect(student.getByText(/Incorrect.*11\/12/)).toBeVisible();
  await fit(student);
  expect(await due()).toBe(1);
  await student.getByTestId("next-problem-button").press("Enter");
  await expect(student.getByTestId("practice-card")).toBeFocused();
  const classify = classificationFamily.generate(1, {});
  for (const part of classify.parts)
    await student.getByTestId(part.id + "-select").selectOption(part.targetId);
  await student.getByRole("button", { name: "Submit Answer" }).press("Enter");
  await expect(student.getByText("Review saved.")).toBeVisible();
  await expect(student.getByText("Correct!", { exact: true })).toBeVisible();
  await fit(student);
  await student.getByTestId("next-problem-button").press("Enter");
  await expect(student.getByText("You finished 2 problems.")).toBeVisible();
  await student.getByRole("link", { name: "Back to Study Hub" }).press("Enter");
  await expect(student.getByRole("link", { name: /Daily Practice.*0 problems due/ })).toBeVisible();
  expect(await skills()).toEqual(initial);

  await teacher.reload();
  await teacher
    .getByRole("button", { name: /Make due now/i })
    .first()
    .press("Enter");
  const dialog = teacher.getByRole("dialog");
  await expect(dialog.getByRole("combobox", { name: "Topic", exact: true })).toHaveValue(
    "normal-balance",
  );
  await fit(teacher);
  await dialog.getByRole("button", { name: "Make due now", exact: true }).press("Enter");
  await expect(teacher.getByText(/Due now for [1-9]/)).toBeVisible();
  await fit(teacher);
  await student.reload();
  await student.getByRole("link", { name: /Daily Practice.*1 problem due/ }).press("Enter");
  await expect(student.getByText("Problem 1 of 1")).toBeVisible();
  const next = normalBalanceFamily.generate(2, {});
  for (const part of next.parts)
    await student.getByTestId(part.id + "-" + part.targetId).press("Enter");
  await student.getByRole("button", { name: "Submit Answer" }).press("Enter");
  await expect(student.getByText("Review saved.")).toBeVisible();
  expect(await due()).toBe(0);
  expect(await skills()).toEqual(initial);
  await teacher.setViewportSize({ width: 1280, height: 800 });
  await student.setViewportSize({ width: 1280, height: 800 });
}

async function checkGlossaryStudy(page: Page) {
  const terms = getGlossaryTermsByUnit(4);
  const fit = async () =>
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      390,
    );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/student/study");
  await page.getByRole("combobox", { name: "Glossary unit" }).selectOption("4");
  for (const mode of ["flashcards", "matching", "speed-round", "review"]) {
    await expect(page.locator('a[href="/student/study/' + mode + '?unit=4"]')).toBeVisible();
  }
  await page.getByRole("link", { name: /^Flashcards/ }).press("Enter");
  await expect(page.getByText("Gross Pay", { exact: true })).toBeVisible();
  const reveal = page.getByRole("button", { name: /Show answer/ });
  const study = async (count: number, missFirst: boolean) => {
    for (let i = 0; i < count; i++) {
      await expect(reveal).toBeVisible();
      await reveal.press("Enter");
      await page
        .getByRole("button", { name: i === 0 && missFirst ? "Again" : "Easy", exact: true })
        .press("Enter");
    }
    await expect(page.getByText("Session complete")).toBeVisible();
  };
  await study(10, true);
  await fit();
  await page.getByRole("link", { name: /Back to Study Hub/ }).press("Enter");
  await expect(page.getByRole("combobox", { name: "Glossary unit" })).toHaveValue("4");
  await page.getByRole("link", { name: /^Due review/ }).press("Enter");
  await expect(page.getByText(terms[10].term_en, { exact: true })).toBeVisible();
  await study(terms.length - 10, false);
  await page.reload();
  await expect(page.getByText(/No terms are due/)).toBeVisible();

  await page.goto("/student/study/matching?unit=4");
  const tiles = page.locator("button[aria-pressed]");
  await expect(tiles).toHaveCount(12);
  await fit();
  const labels = await tiles.allTextContents();
  const pairs = terms.filter((t) => labels.includes(t.term_en));
  expect(pairs).toHaveLength(6);
  for (const term of pairs) {
    await page.getByRole("button", { name: term.term_en, exact: true }).press("Enter");
    await page.getByRole("button", { name: term.def_en, exact: true }).press("Enter");
  }
  await expect(page.getByText("Results saved.")).toBeVisible();
  await page.goto("/student/study/speed-round?unit=4");
  await expect(page.getByRole("timer")).toHaveCount(0);
  await page.getByRole("button", { name: "Start", exact: true }).press("Enter");
  for (let i = 0; i < 3; i++) {
    const prompt = page.locator("h2[tabindex]").first();
    const text = await prompt.innerText();
    const term = terms.find((t) => t.term_en === text)!;
    expect(term).toBeDefined();
    const choices = prompt.locator("..").getByRole("button");
    const incorrect = (await choices.allTextContents()).find((option) => option !== term.def_en)!;
    await page.getByRole("button", { name: incorrect, exact: true }).press("Enter");
    await expect(page.getByText("Your answer was incorrect")).toBeVisible();
    await expect(page.getByText("Correct answer", { exact: true })).toBeVisible();
    await fit();
    if (i < 2) await page.getByRole("button", { name: "Next question" }).press("Enter");
  }
  await expect(page.getByText("Results saved.")).toBeVisible();
  await page.goto("/student/study/progress");
  await expect(page.getByText(/6 of 9 correct/)).toBeVisible();
  await expect(page.getByText(/11 of 12 recalled/)).toBeVisible();
  await fit();
  await expect
    .poll(
      async () => {
        const response = await page.request.get("/api/study", {
          params: {
            request: JSON.stringify({ operation: "getDueTerms", args: { unitNumber: 4 } }),
          },
        });
        return (await response.json()).map((row: { termSlug: string }) => row.termSlug);
      },
      { timeout: 75000, intervals: [2500, 5000] },
    )
    .toEqual(["gross-pay"]);
  await page.goto("/student/study/review?unit=4");
  await expect(page.getByText(/Due term/)).toBeVisible();
  await expect(page.getByText("Gross Pay", { exact: true })).toBeVisible();
  await study(1, false);
  await page.reload();
  await expect(page.getByText(/No terms are due/)).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 800 });
}

async function checkPracticeTest(page: Page) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/student/study/practice-tests");
  await expect(page.getByRole("link", { name: /^Unit [1-8] / })).toHaveCount(8);
  await page.getByRole("link", { name: /Unit 5.*Assets That Age/ }).press("Enter");
  const checkboxes = page.getByRole("checkbox");
  await expect(checkboxes).toHaveCount(7);
  await page.getByRole("button", { name: "Clear All" }).click();
  await checkboxes.nth(2).check();
  await page.getByRole("spinbutton", { name: "Number of questions" }).fill("1");
  await page.getByRole("button", { name: "Start Test" }).press("Enter");
  await expect(page.getByText("Question 1 of 1")).toBeVisible();
  const lesson = "unit-5-lesson-3";
  const prompt = await page.locator('h2[aria-describedby="question-number"]').innerText();
  const item = practiceItems[lesson].find((question) => question.prompt === prompt)!;
  await page.getByRole("button", { name: item.distractors[0], exact: true }).press("Enter");
  await expect(page.getByText("Your answer was incorrect")).toBeVisible();
  await expect(page.getByText("Correct answer", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.getByRole("button", { name: "Show results" }).press("Enter");
  await expect(page.getByText("Results saved.")).toBeVisible();
  const review = page.getByRole("link", { name: /Review Straight-Line Depreciation/ });
  await expect(review).toHaveAttribute("href", "/student/lesson/" + lesson);
  await review.press("Enter");
  await expect(page).toHaveURL(/student\/lesson\/unit-5-lesson-3/);
  await expect(page.getByText("Phase complete", { exact: true })).toBeVisible();
  await page.reload();
  const history = await page.request.get("/api/study", {
    params: {
      request: JSON.stringify({ operation: "getPracticeTestResults", args: { unitNumber: 5 } }),
    },
  });
  expect(await history.json()).toMatchObject([
    { lessonsTested: [lesson], score: 0, questionCount: 1 },
  ]);
  await page.setViewportSize({ width: 1280, height: 800 });
  return lesson;
}

test("public navigation works and teacher workbooks stay private", async ({ page }) => {
  for (const url of ["/search", "/backmatter/glossary"]) {
    const response = await page.goto(url);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toBeVisible();
  }
  const staticFile = await page.request.get("/workbooks/unit_01_lesson_04_teacher.xlsx");
  expect(staticFile.status()).toBe(404);
  const privateFile = await page.request.get("/api/workbooks/01/04/teacher");
  expect([401, 403]).toContain(privateFile.status());
  await page.goto("/auth/login");
  await expect(page.getByRole("heading", { name: "Login", exact: true })).toBeVisible();
});

async function loginLocalTeacher(page: Page) {
  expect(process.env.BM2_E2E_BASE_URL).toBe("https://127.0.0.1:35265");
  expect(process.env.NEXT_PUBLIC_CONVEX_URL).toBe("http://127.0.0.1:35260");
  await login(
    page,
    process.env.BM2_E2E_TEACHER ?? "demo_teacher",
    process.env.BM2_E2E_TEACHER_PASSWORD ?? "demo123",
  );
  await page.setViewportSize({ width: 390, height: 844 });
}

// Run after the local workbook rehearsal. Use only its synthetic review accounts.
if (process.env.BM2_E2E_RESTORE === "1") {
  test("teacher can cancel deactivation and restore the student with prior work", async ({
    page,
  }) => {
    await loginLocalTeacher(page);
    await page.goto("/teacher");
    const roster = page.getByRole("list", { name: "Students" });
    const student = roster.getByRole("link", { name: /^Business Math Review [0-9]+$/ }).first();
    await expect(student).toBeVisible();
    const name = await student.innerText();
    const target = await student.getAttribute("href");
    const record = roster.getByRole("listitem").filter({ hasText: name });
    const progress = await record.getByText(/^[0-9]+ of [0-9]+ phases$/).innerText();
    expect(Number.parseInt(progress, 10)).toBeGreaterThan(0);
    const updates: string[] = [];
    page.on("request", (r) => {
      if (r.url().endsWith("/api/users/update-student")) updates.push(r.method());
    });
    await page.goto("/teacher/gradebook");
    const row = page.getByRole("row").filter({ hasText: name });
    const actions = row.getByRole("button", { name: "Actions for " + name, exact: true });
    const dialog = page.getByRole("dialog", { name: "Deactivate " + name + "?" });
    const confirm = async () => {
      await actions.press("Enter");
      await page.getByRole("menuitem", { name: "Deactivate Student" }).press("Enter");
      await expect(dialog.getByRole("button", { name: "Cancel" })).toBeFocused();
    };
    await confirm();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(actions).toBeFocused();
    await confirm();
    await dialog.getByRole("button", { name: "Cancel" }).press("Enter");
    await expect(dialog).toHaveCount(0);
    expect(updates).toHaveLength(0);
    await confirm();
    await dialog.getByRole("button", { name: "Deactivate Student", exact: true }).press("Enter");
    await expect(row).toHaveCount(0);
    await page.goto("/teacher");
    await expect(record).toHaveCount(0);
    await page.locator("summary").filter({ hasText: "Deactivated students" }).press("Enter");
    await page.getByRole("button", { name: "Reactivate " + name, exact: true }).press("Enter");
    await page.getByRole("button", { name: "Restore access", exact: true }).press("Enter");
    await expect(record.getByRole("link", { name, exact: true })).toHaveAttribute("href", target!);
    await expect(record.getByText(progress, { exact: true })).toBeVisible();
    expect(updates).toEqual(["POST", "POST"]);
    await page.goto("/teacher/gradebook");
    await expect(row.getByRole("link", { name, exact: true })).toHaveAttribute("href", target!);
    await expect(row).toContainText("9/10");
  });
}

test("student submits a workbook and the assigned teacher sets the final grade", async ({
  page,
  browser,
  baseURL,
}) => {
  test.setTimeout(process.env.BM2_E2E_GLOSSARY === "1" ? 320_000 : 180_000);
  page.setDefaultTimeout(15_000);
  await login(
    page,
    process.env.BM2_E2E_TEACHER ?? "demo_teacher",
    process.env.BM2_E2E_TEACHER_PASSWORD ?? "demo123",
  );
  const checkRoster = process.env.BM2_E2E_ROSTER === "1";
  if (checkRoster) await checkRosterCreation(page);
  const progressRequests: string[] = [];
  const checkPreview = (request: import("@playwright/test").Request) => {
    const path = new URL(request.url()).pathname;
    if (
      path.endsWith("/progress") ||
      path.startsWith("/api/progress/") ||
      path.startsWith("/api/phases/") ||
      path.startsWith("/api/activities/spreadsheet/")
    )
      progressRequests.push(path);
  };
  page.on("request", checkPreview);
  if (checkRoster) await checkTeacherPlan(page);
  else await page.goto("/student/lesson/unit-1-lesson-4?phase=3");
  await expect(page.getByText("Teacher preview")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "B18", exact: true })).toHaveAttribute(
    "readonly",
    "",
  );
  await page.getByRole("button", { name: "Next Phase" }).press("Enter");
  await expect(page).toHaveURL(/unit-1-lesson-4[?]phase=4/);
  await expect(page.getByRole("textbox", { name: "B14", exact: true })).toHaveAttribute(
    "readonly",
    "",
  );
  await expect(page.getByRole("button", { name: "Submit for review" })).toHaveCount(0);
  page.off("request", checkPreview);
  expect(progressRequests).toEqual([]);

  const displayName = "Business Math Review " + Date.now();
  const created = await page.request.post("/api/users/create-student", {
    data: { username: `bm2_review_${Date.now()}`, displayName },
  });
  expect(created.status()).toBe(201);
  const student = await created.json();
  const teacherFile = await page.request.get("/api/workbooks/01/04/teacher");
  expect(teacherFile.status()).toBe(200);
  expect(teacherFile.headers()["cache-control"]).toContain("no-store");
  expect((await teacherFile.body()).subarray(0, 2).toString()).toBe("PK");

  const studentContext = await browser.newContext({
    baseURL,
    ignoreHTTPSErrors: process.env.BM2_E2E_LOCAL_HTTPS === "1",
  });
  const learner = await studentContext.newPage();
  learner.setDefaultTimeout(15_000);
  try {
    if (process.env.BM2_E2E_NAVIGATION === "1") await checkLessonSignIn(learner, student);
    else await login(learner, student.username, student.password);
    if (process.env.BM2_E2E_DAILY === "1") await checkDailyPractice(page, learner);
    if (process.env.BM2_E2E_GLOSSARY === "1") await checkGlossaryStudy(learner);
    const resumeLesson =
      process.env.BM2_E2E_PRACTICE_TESTS === "1"
        ? await checkPracticeTest(learner)
        : "unit-1-lesson-3";
    const queue = await learner.request.get("/api/srs");
    expect(queue.status()).toBe(200);
    const preferences = await learner.request.get("/api/study", {
      params: { request: JSON.stringify({ operation: "getStudyPreferences", args: {} }) },
    });
    expect(preferences.status()).toBe(200);
    expect((await learner.request.get("/api/workbooks/01/04/teacher")).status()).toBe(403);

    const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);
    const lesson = await client.query(makeFunctionReference<"query">("api:getLessonWithContent"), {
      slug: "unit-2-lesson-1",
    });
    const complete = (phaseNumber: number, lessonId = lesson.lesson._id) =>
      learner.request.post("/api/phases/complete", {
        data: {
          lessonId,
          phaseNumber,
          timeSpent: 1,
          idempotencyKey: crypto.randomUUID(),
        },
      });
    expect((await complete(3)).status()).toBe(403);
    expect((await complete(1)).status()).toBe(200);
    expect((await complete(2)).status()).toBe(200);
    expect((await complete(3)).status()).toBe(409);

    await learner.goto("/student/lesson/unit-2-lesson-1?phase=3");
    await expect(learner.getByRole("button", { name: "Submit answers", exact: true })).toBeVisible({
      timeout: 20000,
    });
    const enteredAmount = "＄３，５００．００";
    await learner.getByRole("textbox").fill(enteredAmount);
    const savePromise = learner.waitForResponse(
      (response) =>
        response.url().endsWith("/api/progress/assessment") &&
        response.request().method() === "POST",
    );
    await learner.getByRole("button", { name: "Submit answers", exact: true }).click();
    const save = await savePromise;
    expect(save.status()).toBe(200);
    const saved = await save.json();
    expect(saved).toMatchObject({ score: 1, maxScore: 1, percentage: 100, attemptOrdinal: 1 });
    await expect(learner.getByText("1/1 correct (100%)")).toBeVisible();
    await expect(learner.getByText("Passed.")).toBeVisible();
    const replay = await learner.request.post("/api/progress/assessment", {
      headers: { "Idempotency-Key": save.request().headers()["idempotency-key"] },
      data: save.request().postDataJSON(),
    });
    expect(replay.status()).toBe(200);
    expect(await replay.json()).toEqual(saved);
    await expect
      .poll(async () => {
        const response = await learner.request.get("/api/lessons/unit-2-lesson-1/progress");
        const progress = await response.json();
        return progress.phases.find((phase: { phaseNumber: number }) => phase.phaseNumber === 3)
          ?.status;
      })
      .toBe("completed");

    await learner.goto("/student/lesson/unit-2-lesson-1?phase=4");
    const cell = (address: string) => learner.getByRole("textbox", { name: address, exact: true });
    await expect(
      learner.getByRole("region", { name: "Grading criteria" }).getByRole("listitem"),
    ).toHaveCount(3);
    await expect(learner.getByRole("region", { name: "Teacher feedback" })).toHaveCount(0);
    const journal = [
      ["Cash", "Capital"],
      ["Rent Expense", "Cash"],
      ["Cash", "Service Revenue"],
      ["Cash", "Loan Payable"],
    ];
    for (const [i, [debit, credit]] of journal.entries()) {
      const row = i + 2;
      await cell("E" + row).fill(debit);
      await cell("G" + row).fill(credit);
      await cell("F" + row).fill("=D" + row);
      await cell("H" + row).fill("=D" + row);
    }
    await cell("F6").fill("=SUM(F2:F5)");
    await cell("H6").fill("=SUM(H2:H5)");
    const saveDraft = learner.getByRole("button", { name: "Save draft" });
    await saveDraft.click();
    await expect(learner.getByText("Draft saved")).toBeVisible();
    // The server saved this edit. The browser did not receive the receipt.
    const receipts: unknown[] = [];
    await learner.route(
      "**/api/activities/spreadsheet/*/draft",
      async (route) => {
        const receipt = await route.fetch();
        expect(receipt.ok()).toBeTruthy();
        receipts.push(await receipt.json());
        if (receipts.length === 1) await route.fulfill({ status: 503, json: {} });
        else await route.fulfill({ response: receipt });
      },
      { times: 2 },
    );
    await cell("F7").fill("=F6-H6");
    await expect(learner.getByText(/Select Save draft/)).toBeVisible();
    await cell("F7").focus();
    await expect(cell("F7")).toHaveValue("=F6-H6");
    const retryDraft = learner.waitForResponse(
      (r) => r.url().endsWith("/draft") && r.request().method() === "POST",
    );
    await saveDraft.click();
    const receiptAfterRetry = await retryDraft;
    expect(receiptAfterRetry.status()).toBe(200);
    expect(receipts).toHaveLength(2);
    expect(receipts[1]).toEqual(receipts[0]);
    await expect(learner.getByText("Draft saved")).toBeVisible();
    const conflicting = receiptAfterRetry.request().postDataJSON();
    conflicting.draftData[6][5].value = "=F6+H6";
    const denied = await learner.request.post(receiptAfterRetry.url(), { data: conflicting });
    expect(denied.status()).toBe(409);
    await learner.reload();
    await expect(learner.getByText("Draft restored")).toBeVisible();
    await expect(cell("F6")).toHaveValue("3700");
    await cell("F7").focus();
    await expect(cell("F7")).toHaveValue("=F6-H6");
    await cell("F7").press("F2");
    const formula = learner.getByRole("textbox", { name: "Formula for F7" });
    await expect(formula).toBeFocused();
    await formula.press("Enter");
    await expect(cell("F7")).toBeFocused();
    const sent = learner.waitForResponse(
      (response) => response.url().endsWith("/submit") && response.request().method() === "POST",
    );
    await learner.getByRole("button", { name: "Submit for review" }).click();
    const workbook = await sent;
    expect(workbook.status()).toBe(200);
    const receipt = await workbook.json();
    expect(receipt.review).toEqual({ status: "pending", maxScore: 10 });
    expect(receipt.validationResult).toBeUndefined();
    const retry = await learner.request.post(workbook.url(), {
      headers: { "Idempotency-Key": workbook.request().headers()["idempotency-key"] },
      data: workbook.request().postDataJSON(),
    });
    expect((await retry.json()).attemptId).toBe(receipt.attemptId);
    expect((await learner.request.get("/api/workbooks/02/04/student")).status()).toBe(403);
    const detailResponse = await page.request.get("/api/teacher/submission-detail", {
      params: { studentId: student.studentId, lessonId: lesson.lesson._id },
    });
    expect(detailResponse.status()).toBe(200);
    const detail = await detailResponse.json();
    const evidence = detail.phases.flatMap((phase: { evidence: unknown[] }) => phase.evidence);
    expect(JSON.stringify(evidence)).toContain(enteredAmount);
    expect(JSON.stringify(evidence)).toContain("=F6-H6");
    const grade = { attemptId: receipt.attemptId, decision: "override", score: 9 };
    expect(
      (await learner.request.post("/api/teacher/workbook-grades", { data: grade })).status(),
    ).toBe(403);
    if (checkRoster) await checkStandards(page, student.studentId);
    const pendingBefore = checkRoster
      ? await checkRosterStudent(page, displayName, student.studentId, lesson.lesson._id)
      : 0;
    await page.goto("/teacher/gradebook");
    const overviewRow = page.getByRole("row").filter({ hasText: displayName });
    if (checkRoster) {
      await page.getByRole("checkbox", { name: "Needs review" }).check();
      await expect(overviewRow).toBeVisible();
      await expect(page.getByRole("link", { name: /^Learner0 Class[0-9]+$/ })).toHaveCount(0);
    }
    await expect(overviewRow.getByText("1 workbook pending")).toBeVisible();
    if (checkRoster)
      await expect(
        overviewRow.getByRole("link", { name: displayName, exact: true }),
      ).toHaveAttribute("href", "/teacher/students/" + student.studentId);
    await overviewRow.getByRole("link", { name: /Skill progress for .*Unit 2$/ }).click();
    await expect(page.getByRole("combobox", { name: "Unit" })).toHaveValue("2");
    await expect(page.getByRole("combobox", { name: "Student" })).toHaveValue(student.studentId);
    if (checkRoster) {
      const review = "/teacher/workbooks?attempt=" + receipt.attemptId + "#review";
      await expect(page.getByRole("link", { name: "Review submission" }).first()).toHaveAttribute(
        "href",
        review,
      );
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto("/teacher/skills?unit=2");
      await expect(page.getByRole("combobox", { name: "Student" })).toHaveValue("");
      await expect(
        page.getByRole("region", { name: "Unit 2 skills" }).getByRole("heading", { level: 2 }),
      ).toHaveCount(7, { timeout: 20000 });
      const pending = page.getByRole("link", { name: "Review " + displayName, exact: true });
      await expect(pending).toHaveAttribute("href", review);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        390,
      );
      await pending.press("Enter");
      await expect(page.locator("#review")).toContainText(displayName);
      await page.setViewportSize({ width: 1280, height: 800 });
    }
    if (checkRoster) {
      const summaryUrl = "/api/teacher/error-summary?lessonId=" + lesson.lesson._id;
      expect((await learner.request.get(summaryUrl)).status()).toBe(403);
      const reports = page.waitForResponse((r) => r.url().endsWith(summaryUrl));
      await page.goto("/teacher/units/2/lessons/" + lesson.lesson._id);
      const report = await reports;
      expect(report.status()).toBe(200);
      expect(report.headers()["cache-control"]).toContain("no-store");
      const summary = await report.json();
      expect(summary.pendingCount).toBeGreaterThan(0);
      expect(summary.averageAccuracy).toBe(1);
      expect(summary.partSummaries[0].totalAttempts).toBe(summary.studentCount);
      await expect(page.getByText(/submissions? awaits? review[.]/)).toBeVisible();
    }
    await page.goto("/teacher/units/2");
    await page.waitForLoadState("networkidle");
    const row = page.getByRole("row").filter({ hasText: displayName });
    if (checkRoster)
      await expect(row.getByRole("link", { name: displayName, exact: true })).toHaveAttribute(
        "href",
        "/teacher/students/" + student.studentId,
      );
    const submitted = row.getByRole("button").filter({ hasText: "Pending teacher review" });
    const dialog = page.getByRole("dialog", { name: new RegExp(displayName) });
    const filter = page.getByRole("checkbox", { name: "Needs review" });
    if (checkRoster) {
      await filter.check();
      await expect(page.getByRole("link", { name: /^Learner0 Class[0-9]+$/ })).toHaveCount(0);
      await page.setViewportSize({ width: 390, height: 844 });
      await submitted.press("Enter");
      await expect(dialog.getByRole("button", { name: "Close submission detail" })).toBeFocused();
      await expect(dialog.getByRole("heading", { name: "Submitted workbook" })).toBeVisible();
      expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
      await page.keyboard.press("Tab");
      await expect(dialog.getByRole("button", { name: "All", exact: true })).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Shift+Tab");
      expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
      await expect(submitted).toBeFocused();
      await page.setViewportSize({ width: 1280, height: 800 });
    }
    await submitted.press("Enter");
    await expect(page.getByRole("heading", { name: "Submitted workbook" })).toBeVisible({
      timeout: 20000,
    });
    if (checkRoster) {
      await expect(dialog.getByRole("heading", { name: "Submitted workbook" })).toBeInViewport();
      await expect(
        dialog.getByText(/Submission Snapshot|spreadsheet-evaluator|raw answers/),
      ).toHaveCount(0);
    }
    if (process.env.BM2_E2E_PROPOSAL === "1")
      await expect(page.getByRole("button", { name: "Approve", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Enter a total only" }).click();
    await page.getByLabel("Teacher score").fill("9");
    const comment = page.getByLabel("Grade feedback for the student");
    await comment.fill("Check the totals for both columns.");
    await page.getByRole("button", { name: "Save grade" }).click();
    await expect(page.getByText("Final grade 9 / 10")).toBeVisible();
    await dialog.getByRole("button", { name: "Close submission detail" }).press("Enter");
    if (checkRoster) {
      await expect(row).toHaveCount(0);
      await expect(filter).toBeFocused();
      await filter.uncheck();
    }
    await expect(row).toContainText("9/10");
    if (checkRoster) {
      await page.goto("/teacher");
      const remaining = pendingBefore - 1;
      await expect(
        page.getByRole("link", {
          name: remaining + (remaining === 1 ? " workbook" : " workbooks") + " to review",
          exact: true,
        }),
      ).toBeVisible();
    }
    await page.goto("/teacher/gradebook");
    const unitTwo = overviewRow
      .getByRole("cell")
      .filter({ has: page.locator('a[href="/teacher/units/2"]') });
    await expect(unitTwo).not.toContainText("workbook pending");
    await unitTwo.locator("summary").click();
    await expect(unitTwo.getByText(/: 9\/10$/)).toBeVisible();
    if (checkRoster) {
      await page.setViewportSize({ width: 980, height: 735 });
      await page.emulateMedia({ media: "print" });
      await expect(unitTwo.getByText(/: 9\/10$/)).toBeVisible();
      await expect(unitTwo.locator("summary")).toBeHidden();
      await expect(page.getByRole("checkbox", { name: "Needs review" })).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        980,
      );
      await page.emulateMedia({ media: "screen" });
    }
    const totals = page.getByRole("list", {
      name: "Grades without criterion scores for lesson 2.1",
    });
    if (checkRoster) {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto("/teacher/skills?unit=2");
      const gradeLink = totals.getByRole("link", {
        name: "Check grade for " + displayName,
        exact: true,
      });
      await expect(gradeLink).toBeVisible({ timeout: 20000 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        390,
      );
      await gradeLink.press("Enter");
      const gradeCell = page.locator("#review-" + student.studentId + "-1");
      await expect(gradeCell).toContainText("9/10");
      await expect(gradeCell).toBeFocused();
      await page.setViewportSize({ width: 980, height: 735 });
    } else await page.goto("/teacher/units/2");
    if (checkRoster) {
      await page.emulateMedia({ media: "print" });
      await expect(row.getByText("9/10", { exact: true }).first()).toBeVisible();
      await expect(page.getByRole("checkbox", { name: "Needs review" })).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        980,
      );
      await page.emulateMedia({ media: "screen" });
      await page.setViewportSize({ width: 1280, height: 800 });
    }
    await row.getByRole("button").filter({ hasText: "9/10" }).first().click();
    await expect(page.getByText("Final grade 9 / 10")).toBeVisible();
    const restoredWorkbook = learner.waitForResponse(
      (r) => r.request().method() === "GET" && r.url().endsWith("/submit"),
    );
    await learner.goto("/student/lesson/unit-2-lesson-1?phase=4");
    expect((await restoredWorkbook).status()).toBe(200);
    await expect(learner.getByText(/Teacher grade.*9.*10/)).toBeVisible();
    const confirmed = learner.getByRole("region", { name: "Teacher feedback" });
    await expect(confirmed).toContainText("Check the totals for both columns.");
    await expect(confirmed).toContainText("total score only");
    await expect(confirmed.getByRole("listitem")).toHaveCount(0);
    expect(
      (
        await learner.request.get("/api/teacher/submission-detail", {
          params: { studentId: student.studentId, lessonId: lesson.lesson._id },
        })
      ).status(),
    ).toBe(403);
    if (process.env.BM2_E2E_NAVIGATION === "1") await checkLessonFinish(learner, resumeLesson);
    if (process.env.BM2_SKILL_REVIEWS === "enabled") {
      const skillUrl = "/api/skills?unit=2";
      const loadSkill = async (teacher = false) => {
        const response = teacher
          ? await page.request.get(skillUrl + "&studentId=" + student.studentId)
          : await learner.request.get(skillUrl);
        expect(response.status()).toBe(200);
        return (await response.json()).skills[0];
      };
      expect(await loadSkill()).toMatchObject({ status: "unscored", history: [] });
      const correctGrade = page.getByRole("button", { name: "Correct grade" });
      await correctGrade.press("Enter");
      const scores = page.getByRole("spinbutton", { name: /^Points for/ });
      expect(await scores.count()).toBeGreaterThan(0);
      await expect(scores.first()).toBeFocused();
      await page.getByRole("button", { name: "Cancel correction" }).press("Enter");
      await expect(correctGrade).toBeFocused();
      await correctGrade.press("Enter");
      if (checkRoster) {
        for (const input of await scores.all()) await input.fill("0");
        await page.getByRole("button", { name: "Save grade" }).click();
        await expect(page.getByText("Final grade 0 / 10")).toBeVisible();
        expect(await loadSkill()).toMatchObject({ status: "revise", history: [] });
        const report = await page.context().newPage();
        await report.goto("/teacher/skills?unit=2");
        const revisions = report.getByRole("list", { name: "Revision for lesson 2.1" });
        const name = revisions.getByRole("link", { name: displayName, exact: true });
        await expect(name).toBeVisible({ timeout: 20000 });
        await expect(
          report.getByRole("link", { name: "Check grade for " + displayName, exact: true }),
        ).toHaveCount(0);
        await name.press("Enter");
        await expect(report.getByText("Revision needed", { exact: true }).first()).toBeVisible();
        await report.close();
        await correctGrade.press("Enter");
      }
      await expect(comment).toHaveValue("Check the totals for both columns.");
      await comment.fill("Both columns balance.");
      for (const input of await scores.all()) await input.fill((await input.getAttribute("max"))!);
      await page.getByRole("button", { name: "Save grade" }).click();
      await expect(page.getByText("Final grade 10 / 10")).toBeVisible();
      await expect(correctGrade).toBeFocused();
      const waiting = await loadSkill();
      expect(waiting.status).toBe("awaiting_instruction");
      expect(waiting.question).toBeUndefined();
      const teacherReport = await loadSkill(true);
      expect(waiting.criteria[0].description).toBe(
        "Identify the accounts and check each entry against its source.",
      );
      expect(teacherReport.criteria[0].description).toBe(
        "Select both accounts and place them on the correct sides of the entry.",
      );
      expect(JSON.stringify(waiting)).not.toContain(teacherReport.criteria[0].description);
      const confirmation = {
        nodeId: waiting.nodeId,
        version: teacherReport.teachingVersion,
        studentIds: [student.studentId],
      };
      expect(
        (await learner.request.post("/api/teacher/skills", { data: confirmation })).status(),
      ).toBe(403);
      await page.goto("/teacher/skills?unit=2");
      await page.waitForLoadState("networkidle");
      await expect(page.getByRole("region", { name: "Unit 2 skills" })).toBeVisible({
        timeout: 20000,
      });
      await expect(
        page
          .getByRole("list", { name: "Revision for lesson 2.1" })
          .getByRole("link", { name: displayName, exact: true }),
      ).toHaveCount(0);
      await page
        .getByRole("combobox", { name: "Student", exact: true })
        .selectOption(student.studentId);
      await page.getByRole("combobox", { name: "Unit", exact: true }).selectOption("2");
      await page
        .getByRole("button", { name: "Record instruction for lesson 2.1" })
        .click({ timeout: 15000 });
      await page.getByRole("checkbox", { name: displayName, exact: true }).check();
      await page.getByRole("button", { name: "Confirm instruction" }).click();
      await expect(page.getByText("Recorded instruction for 1 student.")).toBeVisible();
      const repeat = await page.request.post("/api/teacher/skills", { data: confirmation });
      expect(await repeat.json()).toEqual({ recorded: 0 });
      const intro = await loadSkill();
      expect(intro).toMatchObject({ status: "introduced", question: { ordinal: 1 }, history: [] });
      expect((await loadSkill(true)).question).toBeUndefined();
      const data = { nodeId: intro.nodeId, ordinal: 1, choice: 0 };
      await learner.goto("/student/skills");
      await learner.waitForLoadState("networkidle");
      await learner.getByRole("combobox", { name: "Unit", exact: true }).selectOption("2");
      const choice = learner.getByRole("radio").first();
      await choice.press("Space", { timeout: 15000 });
      const checked = learner.waitForResponse(
        (r) => r.url().endsWith("/api/skills") && r.request().method() === "POST",
      );
      await learner.getByRole("button", { name: "Check answer" }).press("Enter");
      const response = await checked;
      expect(response.status()).toBe(200);
      const feedback = await response.json();
      expect(feedback.correct).toBe(false);
      await expect(
        learner.getByRole("status").filter({ hasText: feedback.explanation }),
      ).toBeFocused();
      const checkMissedAnswer = async (viewer: Page) => {
        const row = viewer.locator('[id="math.bm2.skill.2.1"]');
        await expect(row.getByText(intro.question.prompt, { exact: true })).toBeVisible();
        await expect(row.getByText(intro.question.choices[0], { exact: true })).toBeVisible();
        await expect(row.getByText(feedback.explanation, { exact: true })).toBeVisible();
        await expect(row.getByRole("radio")).toHaveCount(0);
      };
      await checkMissedAnswer(learner);
      const replay = await learner.request.post("/api/skills", { data });
      expect(replay.status()).toBe(200);
      expect(await replay.json()).toEqual(await response.json());
      const changed = await learner.request.post("/api/skills", { data: { ...data, choice: 1 } });
      expect(changed.status()).toBe(409);
      const history = await loadSkill();
      expect(history).toMatchObject({
        status: "practicing",
        history: [{ correct: (await response.json()).correct }],
      });
      expect(history.dueAt).toBeGreaterThan(history.history[0].at);
      expect((await loadSkill(true)).history).toEqual(history.history);
      await page.goto("/teacher/skills?unit=2");
      const missed = page
        .getByRole("list", { name: "Missed checks for lesson 2.1" })
        .getByRole("link", { name: displayName, exact: true });
      await expect(missed).toBeVisible();
      await missed.press("Enter");
      await expect(page.locator('[id="math.bm2.skill.2.1"]')).toBeFocused();
      await checkMissedAnswer(page);
      await expect(page.getByRole("radio")).toHaveCount(0);
      await learner.reload();
      await learner.getByRole("combobox", { name: "Unit", exact: true }).selectOption("2");
      await checkMissedAnswer(learner);
      await expect(learner.getByRole("radio")).toHaveCount(0);
      for (const viewer of [learner, page]) {
        const unitPicker = viewer.getByRole("combobox", { name: "Unit", exact: true });
        for (const [unit, links] of [
          [
            "1",
            [
              ["3", "1.apply-accounting-equation"],
              ["3", "2"],
              ["4", "2"],
            ],
          ],
          ["2", [["3", "1"]]],
          ["4", [["7", "5"]]],
        ] as const) {
          await unitPicker.selectOption(unit);
          const row = (lesson: string) =>
            viewer.locator('[id="math.bm2.skill.' + unit + "." + lesson + '"]');
          for (const [from, target] of links) {
            const name = await row(target).getByRole("heading").innerText();
            await row(from).getByRole("button", { name, exact: true }).press("Enter");
            await expect(row(target)).toBeFocused();
          }
        }
      }
      await learner.goto("/student/lesson/unit-2-lesson-1?phase=4");
      await expect(confirmed).toContainText("Both columns balance.");
      await expect(confirmed.getByRole("listitem")).toHaveCount(3);
      await expect(confirmed).not.toContainText("Check the totals");
      await learner.getByRole("button", { name: "Revise workbook" }).press("Enter");
      await expect(confirmed).toHaveCount(0);
      await expect(cell("E2")).toBeFocused();
      await learner.keyboard.press("Enter");
      await expect(learner.getByRole("button", { name: "Submit for review" })).toBeEnabled();
      await cell("F7").fill("=SUM(F2:F5)-H6");
      const revision = learner.waitForResponse(
        (r) => r.url() === workbook.url() && r.request().method() === "POST",
      );
      await learner.getByRole("button", { name: "Submit for review" }).click();
      expect(await (await revision).json()).toMatchObject({
        attemptNumber: 2,
        review: { status: "pending" },
      });
      for (const teacher of [false, true]) {
        const pending = await loadSkill(teacher);
        expect(pending).toMatchObject({ status: "pending", history: [], retention: null });
        expect(pending.remediation).toBeUndefined();
        expect(pending.missedCheck).toBeUndefined();
        expect(pending.question).toBeUndefined();
      }
      await page.goto("/teacher/skills?unit=2");
      await expect(page.getByRole("region", { name: "Unit 2 skills" })).toBeVisible();
      await expect(missed).toHaveCount(0);
      await learner.goto("/student/lesson/unit-2-lesson-1?phase=4");
      await cell("F7").focus();
      await expect(formula).toHaveValue("=SUM(F2:F5)-H6");
      await learner.getByRole("combobox", { name: "Saved submissions" }).selectOption("1");
      await expect(learner.getByText(/Teacher grade.*10.*10/)).toBeVisible();
      await cell("F7").focus();
      await expect(cell("F7")).toHaveValue("0");
      await expect(formula).toHaveValue("=F6-H6");
      await expect(formula).toHaveAttribute("readonly", "");
    }
    const pilot = await client.query(makeFunctionReference<"query">("api:getLessonWithContent"), {
      slug: "unit-1-lesson-4",
    });
    for (const phase of [1, 2])
      expect((await complete(phase, pilot.lesson._id)).status()).toBe(200);
    await learner.goto("/student/lesson/unit-1-lesson-4?phase=3");
    await expect(cell("B2")).toHaveValue("$6,700.00");
    const codes = ["CA", "CA", "CA", "NA", "CL", "CL", "CL", "CL"];
    for (const [i, code] of codes.entries()) await cell("C" + (i + 3)).fill(code);
    for (const row of [13, 14, 15]) await cell("C" + row).fill("E");
    for (const row of [18, 19, 20, 21])
      await cell("B" + row).fill("=SUMIF(C2:C15,C" + row + ",B2:B15)");
    await expect(cell("B25")).toHaveValue("$0.00");
    await learner.getByRole("button", { name: "Check my work" }).click();
    await expect
      .poll(
        async () => {
          const response = await learner.request.get("/api/lessons/unit-1-lesson-4/progress");
          return (await response.json()).phases[2].status;
        },
        { timeout: 15000 },
      )
      .toBe("completed");
    await learner.goto("/student/lesson/unit-1-lesson-4?phase=4");
    for (const [i, code] of [
      "CA",
      "CL",
      "NA",
      "E",
      "CA",
      "NL",
      "CA",
      "CL",
      "E",
      "CA",
      "E",
    ].entries())
      await cell("C" + (i + 2)).fill(code);
    for (const row of [14, 15, 16, 17, 18])
      await cell("B" + row).fill("=SUMIF(C2:C12,C" + row + ",B2:B12)");
    for (const [i, formula] of ["=B15+B14", "=SUM(B16:B17)", "=B18+B20", "=B19-B21"].entries())
      await cell("B" + (i + 19)).fill(formula);
    await learner.setViewportSize({ width: 390, height: 844 });
    const firstColumn = learner.locator('[data-cell="A2"]');
    const start = await firstColumn.evaluate((el) => el.getBoundingClientRect().left);
    await cell("C2").evaluate((el) => el.scrollIntoView({ inline: "end" }));
    await expect
      .poll(() => firstColumn.evaluate((el) => el.getBoundingClientRect().left))
      .toBeCloseTo(start, 0);
    const responseText =
      "Assets rise by $100. Liabilities and equity stay fixed. The difference increases to $100.\nI checked the change by comparing the new total assets with the sum of liabilities and equity. I then restored the original cash amount to check the balance.";
    await learner.getByRole("button", { name: "Write in B23" }).press("Enter");
    await expect(cell("B23")).toBeFocused();
    await cell("B23").fill(responseText);
    await expect
      .poll(() => cell("B23").evaluate((el) => el.scrollHeight - el.clientHeight))
      .toBeLessThanOrEqual(1);
    expect(await learner.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      390,
    );
    await learner.getByRole("button", { name: "Save draft" }).click();
    await expect(learner.getByText("Draft saved")).toBeVisible();
    await learner.reload();
    await expect(cell("B23")).toHaveValue(responseText);
    await learner.setViewportSize({ width: 1280, height: 800 });
    await expect(cell("B22")).toHaveValue("$0.00");
    await learner.getByRole("button", { name: "Test a change" }).click();
    await cell("B2").fill("6100");
    await expect(cell("B2")).toHaveValue("6100");
    await expect(cell("B22")).toHaveValue("$100.00");
    await learner.getByRole("button", { name: "Restore workbook" }).click();
    await expect(cell("B22")).toHaveValue("$0.00");
    const pilotSubmission = learner.waitForResponse(
      (r) => r.url().endsWith("/submit") && r.request().method() === "POST",
    );
    await learner.getByRole("button", { name: "Submit for review" }).click();
    const savedPilot = await pilotSubmission;
    expect(savedPilot.status()).toBe(200);
    const report = await page.request.get("/api/teacher/submission-detail", {
      params: { studentId: student.studentId, lessonId: pilot.lesson._id },
    });
    const checked = (await report.json()).phases
      .flatMap((p: { evidence: unknown[] }) => p.evidence)
      .find((e: { review?: unknown }) => e.review);
    expect(checked.validationResult.correctCells).toBe(20);
    expect(checked.review.status).toBe("pending");
    if (process.env.BM2_E2E_PROPOSAL === "1") {
      await page.goto("/teacher/units/1");
      await page.waitForLoadState("networkidle");
      await row.getByRole("button").filter({ hasText: "Pending teacher review" }).click();
      await page.getByRole("button", { name: "Approve", exact: true }).click();
      await expect(page.getByText("Teacher approved the preliminary grade.")).toBeVisible();
      await learner.goto("/student/lesson/unit-1-lesson-4?phase=4");
      await expect(learner.getByText(/Teacher grade.*10.*10/)).toBeVisible();
    }
    // Open the actual project data as the student. Do not read a solution from the server.
    for (const slug of [
      "unit-3-lesson-8",
      "unit-4-lesson-8",
      "unit-5-lesson-8",
      "unit-6-lesson-8",
      "unit-7-lesson-8",
      "unit-8-lesson-8",
      "capstone-week-10",
      "capstone-investor-ready-plan",
    ]) {
      const project = await client.query(
        makeFunctionReference<"query">("api:getLessonWithContent"),
        { slug },
      );
      for (const phase of [1, 2])
        expect((await complete(phase, project.lesson._id)).status()).toBe(200);
      await learner.goto("/student/lesson/" + slug + "?phase=3");
      await expect(learner.getByRole("button", { name: "Submit for review" })).toBeVisible({
        timeout: 15000,
      });
      await expect(learner.getByRole("table")).toBeVisible();
      await expect(learner.locator("input[type=file], a[download]")).toHaveCount(0);
    }
    const sheet = (name: string) => learner.getByRole("button", { name, exact: true }).click();
    await sheet("Income");
    await cell("B1").fill("=Inputs!B3*Inputs!B1");
    await cell("B2").fill("=Inputs!B3*Inputs!B2");
    await cell("B3").fill("=B1-B2-Inputs!B4-Inputs!B5");
    await cell("B4").fill("=B3-Inputs!B16");
    await sheet("Funding");
    await cell("B2").fill("=Income!B4+Inputs!B16");
    await learner.getByRole("button", { name: "Save draft" }).click();
    await expect(learner.getByText("Draft saved")).toBeVisible();
    await learner.reload();
    await expect(learner.getByText("Draft restored")).toBeVisible();
    await sheet("Income");
    await expect(cell("B4")).toHaveValue("1555");
    await sheet("Funding");
    await expect(cell("B2")).toHaveValue("1575");
    const submission = learner.waitForResponse(
      (response) => response.url().endsWith("/submit") && response.request().method() === "POST",
    );
    await learner.getByRole("button", { name: "Submit for review" }).click();
    const capstone = await submission;
    expect(capstone.status()).toBe(200);
    const { attemptId } = await capstone.json();
    await page.goto("/teacher/workbooks?attempt=" + attemptId);
    await page.waitForLoadState("networkidle");
    await page.getByLabel("Observed outcome").selectOption("revise");
    const feedback = "Show how the change affects the cash balance.";
    await page.getByLabel("Defense feedback for the student").fill(feedback);
    await page.getByRole("button", { name: "Save observed defense" }).click({ timeout: 10000 });
    await expect(
      page.getByText("The student can see the saved outcome and feedback."),
    ).toBeVisible();
    await learner.goto("/student/lesson/capstone-investor-ready-plan?phase=3");
    await expect(learner.getByText(feedback)).toBeVisible();
    await expect(learner.getByText("Live defense · Try again")).toBeVisible();
    await page.goto("/teacher/units/9");
    await page.waitForLoadState("networkidle");
    const plan = row.getByRole("button").filter({ hasText: "Live defense" });
    await expect(plan).toContainText("Live defense · Try again");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/teacher/workbooks?attempt=" + attemptId);
    await page.waitForLoadState("networkidle");
    await expect(page.getByLabel("Observed outcome")).toHaveValue("revise");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    await page.getByRole("button", { name: "Enter a total only" }).press("Enter");
    await page.getByLabel("Teacher score").fill("3");
    await page.getByRole("button", { name: "Save grade" }).press("Enter");
    const confirmation = page.getByRole("status").filter({ hasText: displayName });
    await expect(confirmation).toHaveText(new RegExp("Attempt 1[.] Score 3 of "));
    await expect(confirmation).toBeFocused();
    await page.getByRole("link", { name: "Live capstone defense" }).press("Enter");
    await expect(page.getByRole("group", { name: "Live capstone defense" })).toBeFocused();
    await page.getByRole("link", { name: "Review saved grade" }).press("Enter");
    await expect(page.getByRole("button", { name: "Correct grade" })).toBeFocused();
    await page.getByRole("button", { name: "Next workbook" }).press("Enter");
    await expect(confirmation).toHaveCount(0);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/teacher/units/9");
    await page.waitForLoadState("networkidle");
    await expect(plan).toContainText("3/");
    await expect(plan).toContainText("Live defense · Try again");
    // A failed detail read must not replace or resubmit the saved defense.
    await page.route(
      "**/api/teacher/submission-detail?*",
      (route) => route.fulfill({ status: 500, json: { error: "Internal server error" } }),
      { times: 1 },
    );
    await plan.click();
    await expect(dialog.getByRole("alert")).toContainText("Internal server error");
    await expect(dialog.getByLabel("Observed outcome")).toHaveCount(0);
    await dialog.getByRole("button", { name: "Reload submissions" }).press("Enter");
    await expect(dialog.getByLabel("Observed outcome")).toHaveValue("revise");
    await expect(dialog.getByLabel("Defense feedback for the student")).toHaveValue(feedback);
    await dialog.getByLabel("Observed outcome").selectOption("met");
    const revisedFeedback = "You traced the change in cash and explained the risk.";
    await page.getByLabel("Defense feedback for the student").fill(revisedFeedback);
    await page.getByRole("button", { name: "Save defense correction" }).click();
    await expect(
      dialog.getByText("The student can see the saved outcome and feedback."),
    ).toBeVisible();
    await dialog.getByRole("button", { name: "Close submission detail" }).press("Enter");
    await expect(plan).toContainText("Live defense · Meets expectations");
    await expect(plan).toContainText("3/");
    await learner.reload();
    await expect(learner.getByText(revisedFeedback)).toBeVisible();
    await learner.getByRole("button", { name: "Revise workbook" }).click();
    await sheet("Income");
    await cell("B3").fill("=B1-(B2+Inputs!B4+Inputs!B5)");
    const nextPlan = learner.waitForResponse(
      (r) => r.url() === capstone.url() && r.request().method() === "POST",
    );
    await learner.getByRole("button", { name: "Submit for review" }).click();
    expect(await (await nextPlan).json()).toMatchObject({
      attemptNumber: 2,
      review: { status: "pending" },
    });
    await page.reload();
    await expect(plan).toContainText("Live defense · Not recorded");
    await expect(plan).toContainText("Pending teacher review");
    await learner.goto("/student/lesson/capstone-investor-ready-plan?phase=3");
    await expect(learner.getByText("Waiting for teacher review · Attempt 2")).toBeVisible();
    await expect(learner.getByText(revisedFeedback)).toHaveCount(0);
    await learner.getByRole("combobox", { name: "Saved submissions" }).selectOption("1");
    await expect(learner.getByText(revisedFeedback)).toBeVisible();
    const proposal = await client.query(
      makeFunctionReference<"query">("api:getLessonWithContent"),
      { slug: "capstone-week-1" },
    );
    for (const phase of [1, 2])
      expect((await complete(phase, proposal.lesson._id)).status()).toBe(200);
    for (const [viewer, role] of [
      [page, "teacher"],
      [learner, "student"],
    ] as const) {
      await viewer.goto(
        role === "teacher"
          ? "/teacher/units/9/lessons/" + proposal.lesson._id
          : "/student/lesson/capstone-week-1?phase=1",
      );
      const review = viewer.getByRole("navigation", { name: "Capstone review" });
      await review.locator("summary").press("Enter");
      const skill = review.getByRole("link", {
        name: "Define model inputs, calculations, and outputs",
      });
      const href = "/" + role + "/skills?unit=8#math.bm2.skill.8.1";
      await expect(skill).toHaveAttribute("href", href);
      await skill.press("Enter");
      await expect(viewer).toHaveURL(href);
      await expect(viewer.locator('[id="math.bm2.skill.8.1"]')).toBeFocused();
    }
    await learner.goto("/student/lesson/capstone-week-1?phase=3");
    await expect(learner.getByText("2 × 40 min")).toBeVisible();
    await cell("F2").fill("=IF(AND(F$1>=$C2,F$1<=$D2),1,0)");
    const proposalSubmit = learner.waitForResponse(
      (r) => r.url().endsWith("/submit") && r.request().method() === "POST",
    );
    await learner.getByRole("button", { name: "Submit for review" }).click();
    const savedProposal = await proposalSubmit;
    expect(savedProposal.status()).toBe(200);
    const weekly = await savedProposal.json();
    expect(weekly.review.status).toBe("pending");
    await page.goto("/teacher/workbooks?attempt=" + weekly.attemptId);
    await expect(page.getByLabel("Observed outcome")).toHaveCount(0);
    await expect(page.getByText(/Concept Proposal/).first()).toBeVisible();
    if (process.env.BM2_E2E_PROPOSAL === "1") {
      // The submission receipt can arrive before the proposal. Check the saved result without a paid retry.
      const approve = page.getByRole("button", { name: "Approve", exact: true });
      await expect(async () => {
        if (!(await approve.isVisible()))
          await page
            .getByRole("button", { name: "Check for preliminary grade" })
            .click({ timeout: 2000 });
        await expect(approve).toBeVisible({ timeout: 1500 });
      }).toPass({ timeout: 15000 });
      await expect(
        page.getByText("AI proposed full credit. A required cell is blank.").first(),
      ).toBeVisible();
      await expect(approve).toHaveAccessibleDescription(
        "Review the flagged evidence before you give full credit.",
      );
      await approve.click();
      await expect(page.getByText("Teacher approved the preliminary grade.")).toBeVisible();
    }
  } finally {
    await studentContext.close();
  }
});

// Use only a synthetic account from the BM2_E2E_ROSTER rehearsal above.
if (process.env.BM2_E2E_RESET === "1") {
  test.describe("Local account reset", () => {
    test.describe.configure({ retries: 0 });

    test("teacher can cancel a password reset and protect the new card", async ({ page }) => {
      await loginLocalTeacher(page);
      await page.goto("/teacher/gradebook");
      const sample = page.getByRole("link", { name: /^Learner0 Class[0-9]+$/ }).first();
      await expect(sample).toBeVisible();
      const name = await sample.innerText();
      const actions = page.getByRole("button", { name: "Actions for " + name, exact: true });
      const dialog = page.getByRole("dialog", { name: "Reset the password for " + name + "?" });
      const reset = async () => {
        await actions.press("Enter");
        await page.getByRole("menuitem", { name: "Reset Password" }).press("Enter");
        await expect(dialog.getByRole("button", { name: "Cancel" })).toBeFocused();
      };
      const updates: string[] = [];
      page.on("request", (request) => {
        if (request.url().endsWith("/api/users/reset-student-password"))
          updates.push(request.method());
      });
      for (const key of ["Escape", "Enter"]) {
        await reset();
        await page.keyboard.press(key);
        await expect(dialog).toHaveCount(0);
        await expect(actions).toBeFocused();
        expect(updates).toHaveLength(0);
      }
      await reset();
      await page.keyboard.press("Tab");
      await expect(dialog.getByRole("button", { name: "Reset Password" })).toBeFocused();
      const card = page.getByRole("dialog", { name: "Student credentials" });
      const button = (name: string) => card.getByRole("button", { name, exact: true });
      try {
        await page.keyboard.press("Enter");
        await expect(button("Print")).toBeFocused({ timeout: 15000 });
        await expect(card.locator("section > p")).toContainText("Class Business Math");
        await page.keyboard.press("Escape");
        await expect(card).toBeVisible();
        await button("Close").press("Enter");
        await expect(button("Keep sheet open")).toBeFocused();
        await page.keyboard.press("Enter");
        await expect(button("Close")).toBeFocused();
        await button("Close").press("Enter");
        await button("Close sheet").press("Enter");
        await expect(card).toHaveCount(0);
        await expect(actions).toBeFocused();
        expect(updates).toEqual(["POST"]);
      } finally {
        await page.close({ runBeforeUnload: false });
      }
    });
  });
}

// This rehearsal uses a disposable local class and synthetic scores. Keep all model calls off.
if (process.env.BM2_E2E_CAPSTONE === "1") {
  test("all capstone decisions reach the gradebook without granting skill credit", async ({
    page,
    browser,
    baseURL,
  }) => {
    test.setTimeout(180_000);
    await loginLocalTeacher(page);
    const displayName = "Capstone rehearsal " + Date.now();
    const created = await page.request.post("/api/users/create-student", {
      data: { username: "cap_grade_" + Date.now(), displayName },
    });
    expect(created.status()).toBe(201);
    const student = await created.json();
    const context = await browser.newContext({ baseURL, ignoreHTTPSErrors: true });
    const learner = await context.newPage();
    try {
      await login(learner, student.username, student.password);
      const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);
      const gradePath = "/api/teacher/workbook-grades";
      const grade = async (attemptId: string, score: number) => {
        const saved = await page.request.post(gradePath, {
          data: { attemptId, decision: "override", score },
        });
        expect(saved.status()).toBe(200);
      };
      const tasks = [...earlyCapstone, ...lateCapstone, capstone, presentationRecord];
      const attempts: string[] = [];
      let first = "";
      for (let i = 0; i < tasks.length; i++) {
        const task = tasks[i];
        const slug = capstoneSlug(Math.min(i + 1, 13));
        const lesson = await client.query(
          makeFunctionReference<"query">("api:getLessonWithContent"),
          { slug },
        );
        if (i < capstoneWeeks.length) {
          for (const [viewer, role] of [
            [page, "teacher"],
            [learner, "student"],
          ] as const) {
            await viewer.goto(
              role === "teacher"
                ? "/teacher/units/9/lessons/" + lesson.lesson._id
                : "/student/lesson/" + slug + "?phase=1",
            );
            // Wait for this lesson to be usable. Background requests can continue.
            const control =
              role === "teacher"
                ? viewer.getByRole("combobox", { name: "Go to lesson" })
                : viewer.getByRole("button", { name: "Next Phase" });
            await expect(control).toBeEnabled();
            if (i === 12) {
              await expect(viewer.getByText(/assigned presentation time/i).first()).toBeVisible();
              if (role === "teacher")
                await expect(
                  viewer.getByRole("heading", { name: "Presentation schedule" }),
                ).toBeVisible();
            }
            const review = viewer.getByRole("navigation", { name: "Capstone review" });
            await review.locator("summary").press("Enter");
            const links = review.locator("details a");
            await expect(links).toHaveCount(capstoneWeeks[i].skills.length);
            for (const [index, id] of capstoneWeeks[i].skills.entries()) {
              const unit = id.split(".")[3];
              await expect(links.nth(index)).toBeVisible();
              await expect(links.nth(index)).toHaveAttribute(
                "href",
                "/" + role + "/skills?unit=" + unit + "#" + id,
              );
            }
          }
        }
        const activityId = lesson.phases[i === 13 ? 3 : 2].sections.find(
          (s: { sectionType: string }) => s.sectionType === "activity",
        ).content.activityId;
        const response = await learner.request.get("/api/activities/" + activityId);
        expect(response.status(), slug).toBe(200);
        const { props } = await response.json();
        expect(props.rubric).toBeUndefined();
        const spreadsheetData = props.initialData;
        for (const target of task.targetCells) {
          const { row, col } = a1ToCoordinates(target.cell);
          spreadsheetData[row][col].value = target.expectedFormula ?? target.expectedValue;
        }
        for (const row of spreadsheetData)
          for (const cell of row) {
            if (!cell.readOnly && cell.value === "")
              cell.value = "Synthetic written evidence for the local rehearsal.";
          }
        if (i === 13) spreadsheetData[10][1].value = "reflection ".repeat(500).trim();
        const submit = async (attemptNumber: number) => {
          const result = await learner.request.post(
            "/api/activities/spreadsheet/" + activityId + "/submit",
            {
              headers: { "Idempotency-Key": crypto.randomUUID() },
              data: { attemptNumber, spreadsheetData },
            },
          );
          expect(result.status(), slug).toBe(200);
          const receipt = await result.json();
          expect(receipt.review.status).toBe("pending");
          return receipt.attemptId as string;
        };
        if (i === 0) first = await submit(0);
        const id = await submit(i === 0 ? 1 : 0);
        attempts.push(id);
        if (i === 9) {
          await page.goto("/teacher/workbooks?attempt=" + id);
          await page.waitForLoadState("networkidle");
          const passed = page.getByRole("button", { name: /^Show [0-9]+ passed checks/ });
          await expect(passed).toHaveCount(3);
          const firstGroup = page.getByRole("button", { name: "Show 97 passed checks" });
          await firstGroup.press("Enter");
          const expanded = page.getByRole("button", { name: "Hide 97 passed checks" });
          await expect(expanded).toHaveAttribute("aria-expanded", "true");
          await expect(
            page.getByRole("table", { name: /Passed checks for/ }).getByRole("row"),
          ).toHaveCount(97);
          await expanded.press("Space");
          await expect(firstGroup).toBeFocused();
        }
        if (i === 11) {
          await page.goto("/teacher/workbooks?attempt=" + id);
          await page.waitForLoadState("networkidle");
          await expect(
            page.getByText(/explain how you adapted the pitch after the rehearsal/i),
          ).toBeVisible();
          await page.getByRole("button", { name: "Enter a total only" }).press("Enter");
          await expect(page.getByLabel("Teacher score")).toHaveAccessibleDescription(
            /Week 12 journal/,
          );
        }
        if (i === 13) {
          const retry = await page.request.post(gradePath + "/retry", { data: { attemptId: id } });
          expect(retry.status()).toBe(409);
          expect((await retry.json()).error).toMatch(/observations/);
        }
        const detail = await page.request.get("/api/teacher/submission-detail", {
          params: { studentId: student.studentId, lessonId: lesson.lesson._id },
        });
        expect(detail.status()).toBe(200);
        const evidence = (await detail.json()).phases
          .flatMap((p: { evidence: unknown[] }) => p.evidence)
          .find((item: { activityId: string }) => item.activityId === activityId);
        expect(evidence.validationResult.correctCells, slug).toBe(task.targetCells.length);
        if (i < weeklyJournals.length) {
          expect(evidence.review.instructions, slug).toContain(weeklyJournals[i]);
        }
        if (i === 12) {
          expect(evidence.review.instructions).toContain(finalPlanEvidence);
          await page.goto("/teacher/workbooks?attempt=" + id);
          await expect(page.getByText(finalPlanEvidence, { exact: false }).first()).toBeVisible();
        }
        const maxPoints = task.rubric.reduce((n, r) => n + r.points, 0);
        await grade(id, i === 11 ? 0 : maxPoints);
        if (i === 6 || i === 11 || i === 12) {
          for (const phaseNumber of [1, 2]) {
            const result = await learner.request.post("/api/phases/complete", {
              data: {
                lessonId: slug,
                phaseNumber,
                timeSpent: 1,
                idempotencyKey: crypto.randomUUID(),
              },
            });
            expect(result.status()).toBe(200);
          }
          if (i === 6) {
            const workbook = "/api/activities/spreadsheet/" + activityId + "/submit";
            for (const path of ["/api/activities/" + activityId, workbook]) {
              await learner.route("**" + path, (route) => route.fulfill({ status: 500 }), {
                times: 1,
              });
            }
            await learner.goto("/student/lesson/" + slug + "?phase=3");
            await learner.getByRole("button", { name: "Retry activity" }).press("Enter");
            await learner.getByRole("button", { name: "Retry", exact: true }).press("Space");
            await expect(
              learner.getByText("Teacher grade · " + maxPoints + " / " + maxPoints),
            ).toBeVisible();
            const recovered = await learner.request.get(workbook);
            expect(await recovered.json()).toMatchObject({
              attempts: 1,
              review: { status: "final", score: maxPoints },
              attemptHistory: [{ attemptNumber: 1 }],
            });
            continue;
          }
          await learner.goto("/student/lesson/" + slug + "?phase=3");
          if (i === 12) {
            await expect(learner.getByRole("region", { name: "Grading criteria" })).toContainText(
              finalPlanEvidence,
            );
            continue;
          }
          await expect(
            learner.getByRole("figure", { name: "Profit before and after tax" }),
          ).toBeVisible();
          await expect(
            learner.getByRole("figure", { name: "Opening and closing cash" }),
          ).toBeVisible();
          await expect(
            learner.getByText(/teacher must score the journal separately/i),
          ).toBeVisible();
        }
      }
      const row = page.getByRole("row").filter({ hasText: displayName });
      const check = async (final: string) => {
        await page.goto("/teacher/units/9");
        await expect(row.getByRole("cell").last()).toHaveText(final);
      };
      await check("Pending");
      await expect(row).toContainText("Score the Week 12 reflection.");
      const corrected = await page.request.post(gradePath, {
        data: {
          attemptId: attempts[11],
          decision: "override",
          expectedRevision: 1,
          criteria: tasks[11].rubric.map((rule) => ({
            id: rule.id,
            points: rule.id === "reflection" ? 1 : 0,
            missingEvidence: false,
          })),
        },
      });
      expect(corrected.status()).toBe(200);
      await learner.goto("/student/lesson/" + capstoneSlug(12) + "?phase=3");
      await expect(learner.getByText(/Workbook total · 1 \/ 11/)).toBeVisible();
      await expect(learner.getByText(/teacher must score the journal separately/i)).toHaveCount(0);
      await check("Pending");
      await expect(row).toContainText("142/142");
      await expect(row).toContainText("25/25");
      await expect(row).toContainText("15/15");
      const observe = async (outcome: string, expectedRevision: number) => {
        const saved = await page.request.post(gradePath + "/defense", {
          data: {
            attemptId: attempts[12],
            outcome,
            expectedRevision,
            feedback: "Synthetic observation.",
          },
        });
        expect(saved.status()).toBe(200);
      };
      await observe("met", 0);
      await check("Pending");
      await grade(first, 0);
      await check("100.00%");
      await observe("revise", 1);
      await check("Pending");
      await observe("met", 2);
      await check("100.00%");
      let total = 0;
      for (let unit = 1; unit <= 8; unit++) {
        const result = await learner.request.get("/api/skills?unit=" + unit);
        expect(result.status()).toBe(200);
        const { skills } = await result.json();
        for (const skill of skills) expect(skill).toMatchObject({ status: "unseen", history: [] });
        total += skills.length;
      }
      expect(total).toBe(56);

      await learner.goto("/student/dashboard");
      const progress = learner.getByRole("link", { name: "Skill progress" });
      await expect(progress).toHaveAttribute("href", "/student/skills?unit=3");
      await progress.click();
      const unitSelect = learner.getByRole("combobox", { name: "Unit" });
      await expect(unitSelect).toHaveValue("3");
      await expect(learner.getByRole("link", { name: "Open lesson 3.7" })).toBeVisible();

      const started = await learner.request.post("/api/phases/complete", {
        data: {
          lessonId: "unit-6-lesson-1",
          phaseNumber: 1,
          timeSpent: 1,
          idempotencyKey: crypto.randomUUID(),
        },
      });
      expect(started.status()).toBe(200);
      await learner.goto("/student/skills");
      await expect(unitSelect).toHaveValue("6");
      await expect(learner.getByRole("link", { name: "Open lesson 6.1" })).toBeVisible();
      await learner.goto("/student/skills?unit=8");
      await expect(unitSelect).toHaveValue("8");
    } finally {
      await context.close();
    }
  });
}
