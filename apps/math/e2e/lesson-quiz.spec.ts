import { expect, test } from "./fixtures";

test("IM3 8.3 keeps the answer after a failed save and rejects a different account", async ({
  studentPage: page,
}) => {
  test.setTimeout(120000);
  await page.goto("/student/im3/lesson/module-8-lesson-3", { timeout: 70000 });
  // Choose an incorrect answer so that a new attempt stays available after reload.
  const choice = page.getByRole("radio", { name: "5", exact: true });
  await expect(choice).toBeVisible({ timeout: 20000 });
  await choice.click();
  const submit = page.getByRole("button", { name: "Submit All Answers" });
  const saves: { key: string; student: string }[] = [];
  let mismatch = 0;
  await page.route("**/api/activities/submit", async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    const headers = route.request().headers();
    saves.push({ key: headers["idempotency-key"], student: headers["x-lesson-user"] });
    if (saves.length === 1) {
      mismatch = (
        await route.fetch({ headers: { ...headers, "x-lesson-user": "different-account" } })
      ).status();
      await route.fulfill({ status: 503, json: { error: "Could not save." } });
    } else await route.continue();
  });
  await submit.click();
  await expect(page.getByText(/The quiz could not confirm the save/)).toBeVisible({
    timeout: 18000,
  });
  await expect(choice).toBeChecked();
  expect(mismatch).toBe(401);
  await submit.click();
  await expect(page.getByText(/Not correct yet\. Check the marked questions\./)).toBeVisible({
    timeout: 18000,
  });
  await page.reload();
  await expect(page.getByText(/Saved result · Not correct yet/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Mark Complete" })).toBeEnabled();
  expect(saves.length).toBe(2);
  expect(Boolean(saves[0].student && saves[0].key)).toBe(true);
  expect(saves[1].student === saves[0].student && saves[1].key === saves[0].key).toBe(true);
});
