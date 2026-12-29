import { expect, test } from "./fixtures";

test("Daily Practice saves one answer and gives a different next question", async ({
  studentPage: page,
}) => {
  await page.goto("/student/im3/practice");
  await expect(page.getByRole("heading", { level: 1, name: "Daily Practice" })).toBeVisible();
  const form = page.locator("main form");
  const question = await form.innerText();
  // An older page can submit the same form number with a different answer key.
  const statuses: number[] = [];
  await page.route("**/api/practice/daily", async (route) => {
    const { version, ...attempt } = route.request().postDataJSON();
    for (const postData of [attempt, { ...attempt, version: version + 1 }]) {
      statuses.push((await route.fetch({ postData })).status());
    }
    await route.continue();
  });
  await page.getByRole("button", { name: "I do not know this yet" }).click();
  await expect(page.getByText(/^Not correct yet/)).toBeVisible();
  expect(statuses).toEqual([409, 409]);
  await page.getByRole("button", { name: "Next question" }).click();
  await expect(page.getByRole("button", { name: "Check answer" })).toBeVisible();
  expect(await form.innerText()).not.toBe(question);
  await expect(page.getByText(/Questions answered today: \d+/)).toBeVisible();
});
