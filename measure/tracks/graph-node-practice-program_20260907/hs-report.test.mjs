import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "@playwright/test";

// Generated numeric cases test the calculator. They contain no school records.
test("compare dated evidence separately for every integrated math area", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Score comparison" }).click();
  await page.locator("#match").click();
  const pick = page.locator("#pick");
  const labels = await pick.locator("option").allTextContents();
  assert.equal(new Set(labels).size, 12);
  for (const c of ["IM1", "IM2", "IM3"])
    assert.equal(labels.filter((l) => l.startsWith(c + " · ")).length, 4);
  async function calculate(rows, decisions) {
    await page.locator("#scores").fill(rows.join("\n"));
    await page.locator("#work").fill(decisions.join("\n"));
    await page.locator("#calc").click();
    return page.locator("output").innerText();
  }
  for (const label of labels) {
    await pick.selectOption({ label });
    const [course, area] = label.split(" · ");
    const codes = (await page.locator("#scope").inputValue()).trim().split(/\s+/);
    assert.ok(codes[0]);
    const rows = ["A", "B", "C", "D"].map((key, i) =>
      [key, "2026-10-15", course, "1.1", "Fall", area, i === 0 ? 180 : 210].join(","),
    );
    const work = codes.flatMap((code) => [
      "A,2026-09-01," + code + ",D",
      "B,2026-09-01," + code + ",M",
      "C,2026-09-01," + code + ",M",
      "D,2026-10-15," + code + ",M",
    ]);
    work.push("A,2026-08-01," + codes[0] + ",M", "A,2026-10-16," + codes[0] + ",M");
    const report = await calculate(rows, work);
    assert.ok(report.includes(label), report);
    assert.match(report, /1 excluded test .*3 pairs · Pearson r = 1.000/);
    assert.match(
      await calculate(rows, [...work, "B,2026-09-02," + codes[0] + ",U"]),
      /2 excluded tests .*2 pairs/,
    );
    assert.match(await calculate(rows, [...work, work[0]]), /Duplicate decision/);
    assert.match(await calculate([...rows, rows[0]], work), /Duplicate test/);
    for (const [column, badValue] of [
      [1, "2026-02-29"],
      [2, "APPC"],
      [3, "2.0"],
      [4, "Winter"],
      [5, "Overall"],
    ]) {
      const wrong = rows[2].split(",");
      wrong[column] = badValue;
      assert.match(await calculate([rows[0], rows[1], wrong.join(",")], work), /test row 3/);
    }
    await page.locator("#scope").fill(codes[0] + " " + codes[0]);
    assert.match(await calculate(rows, work), /scope/);
    await page.locator("#clear").click();
    assert.equal(await page.locator("#work").inputValue(), "");
    assert.equal(await page.locator("#scores").inputValue(), "");
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
});

test("isolate each component before returning to the target", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  const targets = await page.evaluate(() =>
    JSON.parse(document.querySelector("#data").textContent).skills.filter(
      (r) => r["Component rows"],
    ),
  );
  assert.equal(targets.length, 32);
  const tab = page.getByRole("button", { name: "Component checks" });
  assert.equal(await tab.count(), 1);
  await tab.click();
  let count = 0;
  for (const row of targets) {
    await page.selectOption("#target", row["Review row"]);
    const components = row["Component rows"].split(" | ");
    assert.deepEqual(
      await page
        .locator("[data-check]")
        .evaluateAll((items) => items.map((el) => el.dataset.check)),
      components,
    );
    assert.equal(await page.locator(".key:visible").count(), 0);
    await page.locator("#showKey").click();
    const answers = await page.locator(".key:visible").allTextContents();
    assert.equal(answers.length, components.length + 1);
    assert.ok(answers.every((a) => a.trim().length > 2));
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      true,
    );
    for (const id of components) {
      await page.selectOption("#component", id);
      assert.deepEqual(
        await page
          .locator("[data-check]")
          .evaluateAll((items) => items.map((el) => el.dataset.check)),
        [id],
      );
      assert.equal(await page.locator(".key:visible").count(), 0);
      assert.equal(await page.locator("#return").count(), 1);
    }
    count += components.length;
  }
  assert.equal(count, 74);
  await page.selectOption("#target", "831");
  await page.selectOption("#component", "356");
  assert.equal(await page.locator("[data-check]").count(), 1);
  assert.equal(await page.locator("[data-check]").getAttribute("data-check"), "356");
  await page.locator("#showKey").click();
  await page.emulateMedia({ media: "print" });
  assert.equal(await page.locator(".key:visible").count(), 0);
  assert.equal(await page.locator("#return:visible").count(), 1);
  await page.emulateMedia({ media: "screen" });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByRole("button", { name: "Skills", exact: true }).click();
  await page.locator("#search").fill("901");
  await page.locator("summary").click();
  await page.getByRole("button", { name: "Open component checks" }).click();
  assert.equal(await page.locator("#target").inputValue(), "901");
  assert.equal(await page.locator(".key:visible").count(), 0);
  assert.equal(await page.locator("[data-check]").count(), 2);
});
